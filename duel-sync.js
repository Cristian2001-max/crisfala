/* CrisFala Duel Sync v1.0 — Cristian vs Jenni (Cloudflare Worker + D1 + Web Push iOS/Android)
 * 100% cliente estático sin secretos: la URL del Worker y la sala+PIN se guardan en localStorage.
 */
(() => {
  "use strict";

  const CONFIG_KEY = "crisfala_duel_config_v1";
  const BOARD_KEY = "crisfala_duel_board_cache_v1";
  const QUEUE_KEY = "crisfala_duel_queue_v1";
  const DEFAULT_WORKER_URL = "https://crisfala-duel.crisfala-dev.workers.dev";

  const listeners = new Set();
  let pollTimer = null;
  let flushing = false;

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function normalizeWorkerUrl(raw) {
    let u = String(raw || "").trim().replace(/\/+$/, "");
    if (u && !/^https?:\/\//i.test(u)) u = `https://${u}`;
    return u;
  }

  function getConfig() {
    const def = {
      workerUrl: DEFAULT_WORKER_URL,
      roomCode: "CRISJENNI",
      pin: "",
      slot: "p1",
      displayName: "Cristian",
      partnerName: "Jenni",
      avatar: "🐶",
      mode: "day", // "day" | "week"
      lastSeenChampionMonth: ""
    };
    const saved = safeParse(localStorage.getItem(CONFIG_KEY), null);
    if (saved && typeof saved === "object") {
      const merged = { ...def, ...saved };
      if (!merged.workerUrl) merged.workerUrl = DEFAULT_WORKER_URL;
      if (!["day", "week"].includes(merged.mode)) merged.mode = "day";
      return merged;
    }
    return def;
  }

  function saveConfig(patch) {
    const next = { ...getConfig(), ...patch };
    next.workerUrl = normalizeWorkerUrl(next.workerUrl);
    next.roomCode = String(next.roomCode || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 32);
    localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
    emit("config", next);
    return next;
  }

  function getCachedBoard() {
    return safeParse(localStorage.getItem(BOARD_KEY), null);
  }

  function saveCachedBoard(board) {
    if (!board || typeof board !== "object") return;
    localStorage.setItem(BOARD_KEY, JSON.stringify(board));
    emit("board", board);
  }

  function getQueue() {
    const q = safeParse(localStorage.getItem(QUEUE_KEY), []);
    return Array.isArray(q) ? q : [];
  }

  function saveQueue(q) {
    localStorage.setItem(QUEUE_KEY, JSON.stringify((q || []).slice(-40)));
  }

  function isConfigured() {
    const c = getConfig();
    return Boolean(c.workerUrl && c.roomCode && c.pin && c.pin.length >= 4);
  }

  function emit(type, data) {
    for (const fn of listeners) {
      try {
        fn(type, data);
      } catch (_) {}
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  async function apiPost(path, payload, customWorkerUrl = "") {
    const cfg = getConfig();
    const base = normalizeWorkerUrl(customWorkerUrl || cfg.workerUrl);
    if (!base) throw new Error("Falta la URL de tu Cloudflare Worker.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);
    try {
      const resp = await fetch(`${base}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(payload)
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data.ok === false) {
        throw new Error(data.error || `Error HTTP ${resp.status}`);
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  async function apiGet(path, customWorkerUrl = "") {
    const cfg = getConfig();
    const base = normalizeWorkerUrl(customWorkerUrl || cfg.workerUrl);
    if (!base) throw new Error("Falta la URL de tu Cloudflare Worker.");
    const resp = await fetch(`${base}${path}`, { method: "GET" });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data.error || `Error HTTP ${resp.status}`);
    return data;
  }

  function urlBase64ToUint8Array(base64String) {
    const clean = String(base64String || "").trim();
    const padding = "=".repeat((4 - (clean.length % 4)) % 4);
    const base64 = (clean + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function genEventId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `ev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }

  async function joinRoom({ workerUrl, roomCode, pin, slot, displayName, partnerName, avatar }) {
    const prev = getConfig();
    const cleanSlot = slot === "p2" ? "p2" : "p1";
    const defName = cleanSlot === "p2" ? "Jenni" : "Cristian";
    const defPartner = cleanSlot === "p2" ? "Cristian" : "Jenni";
    const cleanAvatar = avatar || (cleanSlot === "p2" ? "✨" : "🐶");
    const saved = saveConfig({
      workerUrl,
      roomCode,
      pin,
      slot: cleanSlot,
      displayName: (displayName || "").trim() || defName,
      partnerName: (partnerName || "").trim() || defPartner,
      avatar: cleanAvatar
    });

    if (prev.roomCode !== saved.roomCode || prev.slot !== saved.slot) {
      localStorage.removeItem(BOARD_KEY);
    }

    const res = await apiPost("/api/join", {
      roomCode: saved.roomCode,
      pin: saved.pin,
      slot: saved.slot,
      displayName: saved.displayName,
      partnerName: saved.partnerName,
      avatar: saved.avatar
    }, saved.workerUrl);

    if (res.board) saveCachedBoard(res.board);
    flushQueue();
    startPolling();
    return res;
  }

  async function fetchBoard(silent = true) {
    if (!isConfigured()) return null;
    const cfg = getConfig();
    try {
      const res = await apiPost("/api/board", { roomCode: cfg.roomCode, pin: cfg.pin });
      if (res.board) saveCachedBoard(res.board);
      return res.board || null;
    } catch (err) {
      if (!silent) throw err;
      return getCachedBoard();
    }
  }

  async function flushQueue() {
    if (flushing || !isConfigured() || !navigator.onLine) return;
    const q = getQueue();
    if (!q.length) return;
    flushing = true;
    const cfg = getConfig();
    const remaining = [];
    let lastRes = null;
    try {
      for (let i = 0; i < q.length; i++) {
        const item = q[i];
        try {
          lastRes = await apiPost("/api/xp", {
            roomCode: cfg.roomCode,
            pin: cfg.pin,
            slot: cfg.slot,
            ...item
          });
          if (lastRes.board) saveCachedBoard(lastRes.board);
        } catch (err) {
          // Si es error de PIN/400, descartar solo si es 400; si es red, reintentar luego
          const msg = String(err?.message || "");
          if (!/PIN incorrecto|Falta eventId/i.test(msg)) {
            remaining.push(...q.slice(i));
          }
          break;
        }
      }
      saveQueue(remaining);
    } finally {
      flushing = false;
    }
    return lastRes;
  }

  async function submitXpEvent(evt) {
    if (!isConfigured()) return { synced: false, offline: false, reason: "not_configured" };
    const cfg = getConfig();
    const payload = {
      eventId: evt.eventId || genEventId(),
      source: evt.source || "lesson",
      lessonId: evt.lessonId || "",
      lessonTitle: evt.lessonTitle || "",
      accuracyPct: Math.max(0, Math.min(100, Math.round(Number(evt.accuracyPct ?? 100)))),
      errorsCount: Math.max(0, Math.round(Number(evt.errorsCount ?? 0))),
      perfectRun: Boolean(evt.perfectRun),
      rawXp: Math.max(0, Math.round(Number(evt.rawXp ?? 0))),
      streakDays: Math.max(0, Math.round(Number(evt.streakDays ?? 0)))
    };

    try {
      const res = await apiPost("/api/xp", {
        roomCode: cfg.roomCode,
        pin: cfg.pin,
        slot: cfg.slot,
        ...payload
      });
      if (res.board) saveCachedBoard(res.board);
      emit("xp_synced", res);
      return { synced: true, ...res };
    } catch (_) {
      const q = getQueue();
      if (!q.some((x) => x.eventId === payload.eventId)) {
        q.push(payload);
        saveQueue(q);
        emit("queue", q.length);
      }
      return { synced: false, offline: true, queued: q.length };
    }
  }

  async function subscribeWebPush() {
    if (!isConfigured()) throw new Error("Primero conecta la sala del duelo.");
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      throw new Error("En iPhone debes abrir CrisFala desde el ícono de tu Pantalla de Inicio (iOS 16.4+).");
    }

    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      throw new Error("Permiso de notificaciones denegado. Actívalo en Ajustes → CrisFala → Notificaciones.");
    }

    const { publicKey } = await apiGet("/api/vapid-public-key");
    if (!publicKey) {
      throw new Error("Tu Cloudflare Worker aún no tiene configurada VAPID_PUBLIC_KEY.");
    }

    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
    }

    const subJson = sub.toJSON ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
    const cfg = getConfig();
    const res = await apiPost("/api/push/subscribe", {
      roomCode: cfg.roomCode,
      pin: cfg.pin,
      slot: cfg.slot,
      subscription: {
        endpoint: subJson.endpoint,
        keys: {
          p256dh: subJson.keys?.p256dh || "",
          auth: subJson.keys?.auth || ""
        }
      }
    });
    if (res.board) saveCachedBoard(res.board);
    return res;
  }

  async function sendTestPush() {
    if (!isConfigured()) throw new Error("Primero conecta la sala del duelo.");
    const cfg = getConfig();
    return apiPost("/api/push/test", {
      roomCode: cfg.roomCode,
      pin: cfg.pin,
      slot: cfg.slot
    });
  }

  function hasUnseenChampion(board) {
    const latest = board?.latestChampion;
    if (!latest || !latest.month_key) return null;
    const cfg = getConfig();
    if (cfg.lastSeenChampionMonth === latest.month_key) return null;
    return latest;
  }

  function markChampionSeen(monthKey) {
    if (!monthKey) return;
    saveConfig({ lastSeenChampionMonth: monthKey });
  }

  function buildInviteUrl() {
    const cfg = getConfig();
    const base = `${window.location.origin}${window.location.pathname}`;
    const otherSlot = cfg.slot === "p1" ? "p2" : "p1";
    const params = new URLSearchParams();
    params.set("tab", "perfil");
    params.set("duel", "1");
    if (cfg.workerUrl) params.set("worker", cfg.workerUrl);
    if (cfg.roomCode) params.set("room", cfg.roomCode);
    params.set("slot", otherSlot);
    return `${base}?${params.toString()}`;
  }

  function consumeUrlInviteParams() {
    const params = new URLSearchParams(window.location.search);
    const worker = params.get("worker");
    const room = params.get("room");
    const slot = params.get("slot");
    const duelTab = params.get("tab") === "perfil" || params.get("duel") === "1";
    if (worker || room) {
      const cleanSlot = slot === "p2" ? "p2" : "p1";
      saveConfig({
        workerUrl: worker || getConfig().workerUrl,
        roomCode: room || getConfig().roomCode,
        slot: cleanSlot,
        displayName: cleanSlot === "p2" ? "Jenni" : "Cristian",
        partnerName: cleanSlot === "p2" ? "Cristian" : "Jenni"
      });
    }
    return { openDuelTab: duelTab, hadInvite: Boolean(worker || room) };
  }

  function startPolling() {
    if (pollTimer) clearInterval(pollTimer);
    if (!isConfigured()) return;
    pollTimer = setInterval(() => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        flushQueue();
        fetchBoard(true);
      }
    }, 22000);
  }

  window.addEventListener("online", () => {
    flushQueue();
    fetchBoard(true);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && isConfigured()) {
      flushQueue();
      fetchBoard(true);
    }
  });

  window.CrisFalaDuel = {
    getConfig,
    saveConfig,
    getCachedBoard,
    getPendingCount: () => getQueue().length,
    isConfigured,
    genEventId,
    subscribe,
    joinRoom,
    fetchBoard,
    flushQueue,
    submitXpEvent,
    subscribeWebPush,
    sendTestPush,
    hasUnseenChampion,
    markChampionSeen,
    buildInviteUrl,
    consumeUrlInviteParams,
    startPolling
  };
})();
