/* CrisFala PWA v8.0 — Portugués de Brasil & Inglés (EE.UU.)
 * 100% estática para GitHub Pages + iPhone Safari (PWA)
 * SEGURIDAD: Ninguna API Key está incluida en el código; el usuario la guarda
 * manualmente en su propio dispositivo (localStorage).
 */

(() => {
  "use strict";

  const STORAGE_KEY = "crisfala_progress_v4";
  const API_KEY_STORAGE = "crisfala_gemini_api_key";
  const SKILL_STORAGE = "crisfala_professor_skill";
  const SKILL_EN_STORAGE = "crisfala_professor_skill_en";
  const GEMINI_MODELS = [
    "gemini-3.1-flash-lite-preview",
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.1-flash-lite",
    "gemini-3-flash-preview"
  ];

  const LEAGUES = [
    { name: "Bronce", icon: "🥉", minXp: 0, color: "#CD7F32" },
    { name: "Plata", icon: "🥈", minXp: 150, color: "#CBD5E1" },
    { name: "Oro", icon: "🥇", minXp: 400, color: "#F59E0B" },
    { name: "Rubí", icon: "♦️", minXp: 800, color: "#E63946" },
    { name: "Escarlata Real", icon: "👑", minXp: 1500, color: "#FF4D6D" }
  ];

  const CALL_SCENARIOS = [
    {
      id: "libre",
      icono: "☕",
      titulo: "Conversación Libre (Día a día)",
      nivel: "Todos los niveles",
      desc: "Charla relajada sobre tu día, gustos y rutina en portugués natural.",
      prompt: "Escenario: Llamada amistosa libre sobre el día a día. Saluda con energía brasileña y haz una pregunta fácil."
    },
    {
      id: "padaria",
      icono: "🥐",
      titulo: "En una Padaria en São Paulo",
      nivel: "A1 · Inicial",
      desc: "Pide café, pão de queijo, jugos y practica números y cortesía.",
      prompt: "Escenario: Roleplay en una padaria de São Paulo. Tú eres el barista simpático y el estudiante es el cliente."
    },
    {
      id: "rio",
      icono: "🏖️",
      titulo: "Viaje y Playa en Río de Janeiro",
      nivel: "A2 · Viajero",
      desc: "Pregunta direcciones, transporte, hotel y planes en la playa.",
      prompt: "Escenario: Roleplay en Río de Janeiro cerca de Copacabana. Eres un local carioca amable ayudando al estudiante."
    },
    {
      id: "trabajo",
      icono: "💻",
      titulo: "Reunión de Trabajo y Tecnología",
      nivel: "B1 · Profesional",
      desc: "Habla de proyectos, software, IA y entrevistas en portugués corporativo.",
      prompt: "Escenario: Videollamada profesional amigable con un colega brasileño de tecnología y proyectos."
    },
    {
      id: "falsos_amigos",
      icono: "🎭",
      titulo: "Reto de Falsos Amigos y Gírias",
      nivel: "A2–B1 · Divertido",
      desc: "Practica evitar trampas del portuñol y usa expresiones 100% brasileñas.",
      prompt: "Escenario: Juego rápido por llamada sobre falsos amigos (copo, esquisito, escritório) y gírias (beleza, valeu, massa)."
    },
    {
      id: "pronunciacion",
      icono: "🎤",
      titulo: "Entrenador de Pronunciación",
      nivel: "Especial Voz",
      desc: "El profesor te dicta frases con sonidos nasales (ão, nh, di/ti) para repetir.",
      prompt: "Escenario: Entrenamiento guiado de pronunciación brasileña. Propón una frase corta con sonidos típicos de Brasil para repetir."
    }
  ];

  const CALL_SCENARIOS_EN = [
    {
      id: "libre",
      icono: "☕",
      titulo: "Conversación Libre (Everyday Talk)",
      nivel: "Todos los niveles",
      desc: "Charla relajada sobre tu día, gustos y rutina en inglés natural.",
      prompt: "Scenario: Friendly casual call about the student's day. Greet warmly in American English and ask an easy icebreaker question."
    },
    {
      id: "coffee_nyc",
      icono: "🥐",
      titulo: "Coffee Shop en Nueva York",
      nivel: "A1 · Inicial",
      desc: "Pide café, desayuno, tamaños y practica cortesía en EE.UU.",
      prompt: "Scenario: Roleplay in a cozy New York coffee shop. You are the friendly barista and the student is the customer."
    },
    {
      id: "travel_us",
      icono: "✈️",
      titulo: "Aeropuerto, Hotel y Viaje",
      nivel: "A2 · Viajero",
      desc: "Check-in, direcciones, transporte y planes turísticos en inglés.",
      prompt: "Scenario: Travel roleplay at a hotel front desk in New York/Miami. Welcome the student and help them check in."
    },
    {
      id: "tech_work",
      icono: "💻",
      titulo: "Reunión Tech y Trabajo Remoto",
      nivel: "B1 · Profesional",
      desc: "Habla de apps, IA, plazos y entrevistas en inglés corporativo.",
      prompt: "Scenario: Friendly tech video call with a US software colleague. Ask what projects the student is working on."
    },
    {
      id: "false_friends_en",
      icono: "🎭",
      titulo: "Falsos Amigos y Phrasal Verbs",
      nivel: "A2–B1 · Divertido",
      desc: "Evita el Spanglish (actually, library, sensible) y usa phrasal verbs.",
      prompt: "Scenario: Fun quick call challenge about English false friends (actually, library, embarrassed) and phrasal verbs (figure out, catch up)."
    },
    {
      id: "pronunciation_en",
      icono: "🎤",
      titulo: "Entrenador de Pronunciación EN",
      nivel: "Especial Voz",
      desc: "Practica sonidos clave del inglés (th, r americana, -ed, vocales).",
      prompt: "Scenario: Guided American English pronunciation coaching. Propose a short sentence focusing on 'th' or American 'r' to repeat out loud."
    }
  ];

  // ==================== STATE ====================
  let curricula = { pt: { unidades: [] }, en: { unidades: [] } };
  let curriculum = { unidades: [] };
  let defaultSkillText = "Eres @professor-portugues-br, profesor nativo de Portugués de Brasil.";
  let defaultSkillTextEn = "Eres @professor-english-us, profesor nativo de Inglés de Estados Unidos.";
  let progress = loadProgress();
  let activeLang = progress.idiomaActivo === "en" ? "en" : "pt";
  let activeTab = "mapa";
  let expandedUnitId = null;
  let studioState = { unitIdx: 0, phraseIdx: 0 };
  let lessonSession = null;
  let callSession = null;
  let activeMicSession = null;
  let audioCtx = null;
  let pendingAutoSpeakTimer = null;
  let preferMediaRecorderStt = false;

  function isEn() { return activeLang === "en"; }
  function langCode() { return isEn() ? "en-US" : "pt-BR"; }
  function langName() { return isEn() ? "Inglés (EE.UU.)" : "Portugués de Brasil"; }
  function langShort() { return isEn() ? "inglés" : "portugués"; }
  function langFlag() { return isEn() ? "🇺🇸" : "🇧🇷"; }
  function profHandle() { return isEn() ? "@professor-english-us" : "@professor-portugues-br"; }
  function getActiveScenarios() { return isEn() ? CALL_SCENARIOS_EN : CALL_SCENARIOS; }

  function completedCountForLang(code) {
    const cur = curricula[code] || { unidades: [] };
    let n = 0;
    for (const u of (cur.unidades || [])) {
      for (const l of (u.lecciones || [])) {
        if (progress.leccionesCompletadas[l.id]) n += 1;
      }
    }
    return n;
  }

  function syncThemeForLang() {
    document.documentElement.setAttribute("data-lang", activeLang);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", isEn() ? "#1D4ED8" : "#C41E3A");
  }

  function updateLangButtonHud() {
    const b = document.getElementById("btn-lang-switch");
    if (b) b.textContent = isEn() ? "🇺🇸 EN ▾" : "🇧🇷 PT ▾";
    syncThemeForLang();
  }

  function switchLanguage(code) {
    const clean = code === "en" ? "en" : "pt";
    activeLang = clean;
    progress.idiomaActivo = clean;
    curriculum = curricula[clean] || { unidades: [] };
    expandedUnitId = null;
    studioState = { unitIdx: 0, phraseIdx: 0 };
    saveProgress();
    updateLangButtonHud();
    document.getElementById("modal-root")?.classList.add("hidden");
    showTab(activeTab);
    showToast(clean === "en" ? "🇺🇸 Curso cambiado a Inglés" : "🇧🇷 Curso cambiado a Portugués");
  }

  function openLanguagePickerModal() {
    const ptDone = completedCountForLang("pt");
    const enDone = completedCountForLang("en");
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.classList.remove("hidden");
    root.innerHTML = `
      <div class="modal-box">
        <h3 style="margin:0 0 6px">🌍 Elegir Idioma</h3>
        <p style="font-size:12px;color:var(--text-sec);margin:0 0 14px">Selecciona qué curso quieres continuar. Tu progreso se guarda por separado en cada idioma.</p>
        <div style="display:flex;flex-direction:column;gap:10px">
          <button id="pick-lang-pt" class="lang-seg-btn ${!isEn() ? "active-pt" : ""}" style="padding:14px">
            <span>🇧🇷 Portugués de Brasil</span>
            <span class="lang-seg-count">${ptDone}/90 niveles</span>
          </button>
          <button id="pick-lang-en" class="lang-seg-btn ${isEn() ? "active-en" : ""}" style="padding:14px">
            <span>🇺🇸 Inglés (EE.UU.)</span>
            <span class="lang-seg-count">${enDone}/90 niveles</span>
          </button>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px">
          <button id="pick-lang-close" class="btn-ghost">Cerrar</button>
        </div>
      </div>
    `;
    document.getElementById("pick-lang-pt").onclick = () => switchLanguage("pt");
    document.getElementById("pick-lang-en").onclick = () => switchLanguage("en");
    document.getElementById("pick-lang-close").onclick = () => root.classList.add("hidden");
  }

  // ==================== PERSISTENCE ====================
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function yesterdayISO() {
    const d = new Date(Date.now() - 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function defaultProgress() {
    return {
      usuario: "Cristian",
      xp: 0,
      xpHoy: 0,
      metaDiaria: 50,
      fechaXpHoy: todayISO(),
      rachaDias: 0,
      ultimaFecha: "",
      corazones: 5,
      ultimoHeartTs: Date.now(),
      leccionesCompletadas: {},
      erroresFrecuentes: {},
      totalEjercicios: 0,
      totalAciertos: 0,
      pronunciacionesOk: 0,
      idiomaActivo: "pt",
      sfxEnabled: true
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const merged = { ...defaultProgress(), ...JSON.parse(raw) };
        refreshDailyAndHearts(merged);
        return merged;
      }
    } catch (_) {}
    return defaultProgress();
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
    updateHud();
  }

  function refreshDailyAndHearts(p = progress) {
    const today = todayISO();
    if (p.fechaXpHoy !== today) {
      p.fechaXpHoy = today;
      p.xpHoy = 0;
    }
    if (p.ultimaFecha && p.ultimaFecha !== today && p.ultimaFecha !== yesterdayISO()) {
      p.rachaDias = 0;
    }
    if (p.corazones < 5) {
      const baseTs = p.ultimoHeartTs || Date.now();
      const elapsed = Math.max(0, Date.now() - baseTs);
      const gained = Math.floor(elapsed / 600000);
      if (gained > 0) {
        p.corazones = Math.min(5, p.corazones + gained);
        p.ultimoHeartTs = p.corazones >= 5 ? Date.now() : (baseTs + gained * 600000);
      }
    }
  }

  function minutesUntilNextHeart() {
    if (progress.corazones >= 5) return 0;
    const elapsed = Math.max(0, Date.now() - (progress.ultimoHeartTs || Date.now()));
    const remMs = Math.max(0, 600000 - (elapsed % 600000));
    return Math.max(1, Math.ceil(remMs / 60000));
  }

  function addXpAndTouchStreak(amount) {
    refreshDailyAndHearts();
    progress.xp += amount;
    progress.xpHoy += amount;
    const today = todayISO();
    if (progress.ultimaFecha !== today) {
      progress.rachaDias = progress.ultimaFecha === yesterdayISO() ? progress.rachaDias + 1 : 1;
      progress.ultimaFecha = today;
    }
    saveProgress();
  }

  function getApiKey() {
    return (localStorage.getItem(API_KEY_STORAGE) || "").trim();
  }

  function setApiKey(key) {
    const clean = (key || "").trim();
    if (clean) localStorage.setItem(API_KEY_STORAGE, clean);
    else localStorage.removeItem(API_KEY_STORAGE);
  }

  function getSkillPrompt() {
    if (isEn()) return (localStorage.getItem(SKILL_EN_STORAGE) || defaultSkillTextEn).trim();
    return (localStorage.getItem(SKILL_STORAGE) || defaultSkillText).trim();
  }

  function setSkillPrompt(text) {
    const clean = (text || "").trim();
    if (!clean) return;
    localStorage.setItem(isEn() ? SKILL_EN_STORAGE : SKILL_STORAGE, clean);
  }

  // ==================== AUDIO & SFX (iOS COMPATIBLE) ====================
  let sfxSuspendTimer = null;

  function releaseAudioCtx() {
    clearTimeout(sfxSuspendTimer);
    sfxSuspendTimer = null;
    if (audioCtx) {
      const ctx = audioCtx;
      audioCtx = null;
      try { ctx.close().catch(() => {}); } catch (_) {}
    }
  }

  function playSfx(kind) {
    if (!progress.sfxEnabled || activeMicSession) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx || audioCtx.state === "closed") audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const seq = {
        tap: [[520, 0.04]],
        match: [[740, 0.07]],
        correct: [[660, 0.07], [880, 0.12]],
        wrong: [[300, 0.09], [220, 0.14]],
        complete: [[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.18]]
      }[kind] || [];

      let offset = 0;
      for (const [freq, dur] of seq) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(0.08, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur);
        offset += dur * 0.9;
      }
      // Cerrar completamente AudioContext tras el tono para liberar AVAudioSession en iPhone Safari
      clearTimeout(sfxSuspendTimer);
      sfxSuspendTimer = setTimeout(() => {
        releaseAudioCtx();
      }, Math.max(260, Math.round((offset + 0.12) * 1000)));
    } catch (_) {}
  }

  function pickPortugueseVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (isEn()) {
      return (
        voices.find((v) => /en[-_]US/i.test(v.lang) && /samantha|ava|nicky|alex|jenny|google/i.test(v.name)) ||
        voices.find((v) => /en[-_]US/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        null
      );
    }
    return (
      voices.find((v) => /pt[-_]BR/i.test(v.lang) && /luciana|francisca|antonio|felipe|google/i.test(v.name)) ||
      voices.find((v) => /pt[-_]BR/i.test(v.lang)) ||
      voices.find((v) => /^pt/i.test(v.lang)) ||
      null
    );
  }

  function unlockIosSpeech() {
    // En iOS Safari, speechSynthesis debe activarse dentro de un toque del usuario
    // para que las respuestas asíncronas del Profesor suenen en voz alta.
    if (!("speechSynthesis" in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.lang = langCode();
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function cancelAutoSpeak() {
    clearTimeout(pendingAutoSpeakTimer);
    pendingAutoSpeakTimer = null;
  }

  function speakPt(text, slow = false, onStateChange = null) {
    cancelAutoSpeak();
    const clean = (text || "").trim();
    if (!clean || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = langCode();
      utter.rate = slow ? 0.68 : 0.96;
      const v = pickPortugueseVoice();
      if (v) utter.voice = v;
      utter.onstart = () => { if (onStateChange) onStateChange(true); };
      utter.onend = () => { if (onStateChange) onStateChange(false); };
      utter.onerror = () => { if (onStateChange) onStateChange(false); };
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  // ==================== MICROPHONE (BLINDADO PARA iPHONE SAFARI / PWA Y DESKTOP) ====================
  function supportsSpeechRecognition() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function canUseMediaRecorderStt() {
    return Boolean(
      getApiKey() &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === "function" &&
      typeof window.MediaRecorder !== "undefined"
    );
  }

  function stopRecognition(forceAbort = false) {
    const sess = activeMicSession;
    if (!sess) return false;
    if (forceAbort) {
      activeMicSession = null;
      try { sess.abort(); } catch (_) {}
      return true;
    }
    try {
      sess.stop();
      return true;
    } catch (_) {
      activeMicSession = null;
      try { sess.abort(); } catch (__) {}
      return false;
    }
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || "");
        const idx = res.indexOf(",");
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = () => reject(new Error("No se pudo leer el audio grabado"));
      reader.readAsDataURL(blob);
    });
  }

  async function transcribeAudioWithGemini(blob, mimeType, expectedHint = "") {
    const key = getApiKey();
    if (!key) throw new Error("NO_API_KEY");
    const b64 = await blobToBase64(blob);
    if (!b64 || b64.length < 180) throw new Error("AUDIO_EMPTY");
    const cleanMime = (mimeType || blob.type || "audio/mp4").split(";")[0].trim() || "audio/mp4";
    const langHint = isEn() ? "American English (en-US)" : "Brazilian Portuguese (pt-BR)";
    const promptText = [
      `Transcribe verbatim what the speaker says in ${langHint}.`,
      expectedHint ? `Context phrase being practiced (only as phonetic hint; transcribe what was ACTUALLY spoken): "${expectedHint}".` : "",
      "Return ONLY the exact spoken words without quotes, labels, or explanations. If only silence/noise is heard, return EMPTY."
    ].filter(Boolean).join(" ");

    for (const model of GEMINI_MODELS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [
                { text: promptText },
                { inline_data: { mime_type: cleanMime, data: b64 } }
              ]
            }],
            generationConfig: { temperature: 0.0, maxOutputTokens: 120 }
          })
        });
        clearTimeout(timer);
        if (!resp.ok) continue;
        const data = await resp.json();
        const raw = (data?.candidates?.[0]?.content?.parts || [])
          .map((p) => p.text || "")
          .join(" ")
          .replace(/^["'«»\s]+|["'«»\s]+$/g, "")
          .trim();
        if (!raw || /^empty$/i.test(raw)) return "";
        return raw;
      } catch (_) {
        clearTimeout(timer);
      }
    }
    throw new Error("GEMINI_STT_FAILED");
  }

  function startMediaRecorderStt({ onInterim, onFinal, onError, expectedHint = "" }) {
    let stream = null;
    let recorder = null;
    let chunks = [];
    let delivered = false;
    let aborted = false;
    let stopping = false;
    let maxTimer = null;
    let startedAt = Date.now();

    const releaseStream = () => {
      clearTimeout(maxTimer);
      maxTimer = null;
      if (stream) {
        try { stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} }); } catch (_) {}
        stream = null;
      }
    };

    const sess = {
      mode: "mediarecorder",
      stop() {
        if (delivered || stopping) return;
        stopping = true;
        if (onInterim) onInterim("⏳ Transcribiendo tu voz (HD)...");
        if (recorder && recorder.state === "recording") {
          try { recorder.stop(); } catch (_) {
            releaseStream();
            if (activeMicSession === sess) activeMicSession = null;
            if (!delivered) { delivered = true; onError("No se pudo finalizar la grabación. Intenta de nuevo."); }
          }
        } else {
          aborted = true;
          releaseStream();
          if (activeMicSession === sess) activeMicSession = null;
          if (!delivered) { delivered = true; onError("Habla durante al menos 1 segundo antes de detener."); }
        }
      },
      abort() {
        aborted = true;
        delivered = true;
        if (activeMicSession === sess) activeMicSession = null;
        try { if (recorder && recorder.state === "recording") recorder.stop(); } catch (_) {}
        releaseStream();
      }
    };
    activeMicSession = sess;

    navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => {
      if (aborted || activeMicSession !== sess) {
        try { s.getTracks().forEach((t) => t.stop()); } catch (_) {}
        return;
      }
      stream = s;
      startedAt = Date.now();
      const candidates = [
        "audio/mp4",
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus"
      ];
      let chosenMime = "";
      if (typeof MediaRecorder.isTypeSupported === "function") {
        chosenMime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      }
      try {
        recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
      } catch (_) {
        recorder = new MediaRecorder(stream);
      }
      chunks = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onerror = () => {
        releaseStream();
        if (activeMicSession === sess) activeMicSession = null;
        if (!delivered) {
          delivered = true;
          onError("Error capturando el micrófono. Intenta de nuevo.");
        }
      };
      recorder.onstop = async () => {
        const elapsedMs = Date.now() - startedAt;
        const mimeUsed = (recorder && recorder.mimeType) || chosenMime || "audio/mp4";
        releaseStream();
        if (activeMicSession === sess) activeMicSession = null;
        if (aborted || delivered) return;
        if (elapsedMs < 280 || !chunks.length) {
          delivered = true;
          onError("Audio muy corto. Habla un segundo más y luego pulsa Detener.");
          return;
        }
        const blob = new Blob(chunks, { type: mimeUsed });
        try {
          if (onInterim) onInterim("⏳ Transcribiendo tu voz (HD)...");
          const spoken = await transcribeAudioWithGemini(blob, mimeUsed, expectedHint);
          if (delivered) return;
          delivered = true;
          if (spoken) onFinal(spoken);
          else onError("No escuché palabras claras. Habla un poco más cerca del micrófono.");
        } catch (_) {
          if (!delivered) {
            delivered = true;
            onError("No se pudo transcribir el audio. Verifica tu conexión o usa el 🎙️ del teclado.");
          }
        }
      };

      recorder.start(250);
      if (onInterim) onInterim(`🎙️ Grabando en modo HD (${langShort()})... pulsa Detener al terminar`);
      maxTimer = setTimeout(() => {
        if (!delivered && !stopping) sess.stop();
      }, 14000);
    }).catch((err) => {
      releaseStream();
      if (activeMicSession === sess) activeMicSession = null;
      if (delivered) return;
      delivered = true;
      const isDenied = err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
      onError(isDenied
        ? "Permiso de micrófono bloqueado. En iPhone ve a Ajustes → Safari → Micrófono (Permitir) o usa el 🎙️ del teclado."
        : "No se pudo abrir el micrófono. Intenta de nuevo o usa el 🎙️ del teclado.");
    });

    return sess;
  }

  function startPtRecognition({ onInterim, onFinal, onError, expectedHint = "" }) {
    // Liberar cualquier sesión previa, AudioContext y TTS antes de abrir el micrófono
    cancelAutoSpeak();
    stopRecognition(true);
    releaseAudioCtx();
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if ((!SR || preferMediaRecorderStt) && canUseMediaRecorderStt()) {
      return startMediaRecorderStt({ onInterim, onFinal, onError, expectedHint });
    }
    if (!SR) {
      onError("Reconocimiento directo no disponible aquí. Toca el cuadro de abajo y usa el micrófono 🎙️ del teclado de tu iPhone.");
      return null;
    }

    const rec = new SR();
    rec.lang = langCode();
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    const startedAt = Date.now();
    let finalTranscript = "";
    let latestTranscript = "";
    let delivered = false;
    let ended = false;
    let manualStopRequested = false;
    let manualFallbackTimer = null;
    let stopGuardTimer = null;

    const cleanup = (shouldAbort) => {
      clearTimeout(manualFallbackTimer);
      clearTimeout(stopGuardTimer);
      manualFallbackTimer = null;
      stopGuardTimer = null;
      try { rec.onresult = null; } catch (_) {}
      try { rec.onerror = null; } catch (_) {}
      try { rec.onend = null; } catch (_) {}
      if (activeMicSession === sess) activeMicSession = null;
      // NUNCA llamar rec.abort() si onend ya se disparó: en iPhone Safari corrompe el siguiente intento
      if (shouldAbort && !ended) {
        try { rec.abort(); } catch (_) {}
      }
    };

    const finishSuccess = (txt) => {
      if (delivered) return;
      delivered = true;
      cleanup(false);
      onFinal(txt);
    };

    const finishError = (code, fallbackMsg) => {
      if (delivered) return;
      const elapsed = Date.now() - startedAt;
      // Si WebKit/iOS Safari falló al instante en un 2.º+ intento y hay Gemini API Key, pasar automáticamente a modo HD (MediaRecorder)
      const recoverableIosFail = (
        code === "audio-capture" ||
        code === "service-not-allowed" ||
        code === "start-failed" ||
        (code === "empty-end" && elapsed < 1100 && !manualStopRequested) ||
        (code === "aborted" && elapsed < 1100 && !manualStopRequested)
      );
      if (recoverableIosFail && canUseMediaRecorderStt()) {
        delivered = true;
        cleanup(true);
        preferMediaRecorderStt = true;
        startMediaRecorderStt({ onInterim, onFinal, onError, expectedHint });
        return;
      }
      delivered = true;
      cleanup(true);
      onError(fallbackMsg);
    };

    const sess = {
      mode: "webspeech",
      stop() {
        if (delivered) return;
        manualStopRequested = true;
        clearTimeout(stopGuardTimer);
        try { rec.stop(); } catch (_) {}
        // Respaldo: si Safari no dispara onend tras stop(), entregar lo capturado o liberar el botón en <= 950ms
        stopGuardTimer = setTimeout(() => {
          if (delivered) return;
          const out = (finalTranscript || latestTranscript).trim();
          if (out) finishSuccess(out);
          else finishError("empty-end", "No se detectó voz. Toca el micrófono, habla claro y espera un segundo antes de detener.");
        }, 950);
      },
      abort() {
        if (delivered) return;
        delivered = true;
        cleanup(true);
      }
    };

    rec.onresult = (ev) => {
      let allText = "";
      let finals = "";
      for (let i = 0; i < ev.results.length; i++) {
        const t = (ev.results[i][0]?.transcript || "").trim();
        if (!t) continue;
        allText += (allText ? " " : "") + t;
        if (ev.results[i].isFinal) finals += (finals ? " " : "") + t;
      }
      if (finals) finalTranscript = finals;
      if (allText) latestTranscript = allText;
      if (onInterim && latestTranscript) onInterim(latestTranscript);
    };

    rec.onerror = (ev) => {
      const code = ev.error || "unknown";
      const captured = (finalTranscript || latestTranscript).trim();
      if ((code === "aborted" || code === "no-speech") && captured) {
        finishSuccess(captured);
        return;
      }
      const map = {
        "not-allowed": "Permiso de micrófono bloqueado. En iPhone ve a Ajustes → Safari → Micrófono (Permitir) o usa el 🎙️ del teclado.",
        "service-not-allowed": "Dictado de Siri/Safari ocupado. Toca de nuevo para hablar o usa el 🎙️ del teclado.",
        "no-speech": "No escuché voz. Habla un poco más fuerte o acerca el micrófono.",
        "audio-capture": "El micrófono estaba ocupado. Toca de nuevo para hablar.",
        "network": "Error de red en el dictado. Verifica tu señal e intenta de nuevo."
      };
      finishError(code, map[code] || `No se pudo captar voz (${code}). Intenta de nuevo o usa el 🎙️ del teclado.`);
    };

    rec.onend = () => {
      ended = true;
      if (delivered) {
        cleanup(false);
        return;
      }
      const out = (finalTranscript || latestTranscript).trim();
      if (out) {
        finishSuccess(out);
      } else {
        finishError("empty-end", "No se escuchó ninguna palabra. Habla claro cerca del micrófono e intenta otra vez.");
      }
    };

    // Respaldo de seguridad si iOS Safari se queda colgado más de 16s sin disparar onend
    manualFallbackTimer = setTimeout(() => {
      if (!delivered) {
        const out = (finalTranscript || latestTranscript).trim();
        try { rec.stop(); } catch (_) {}
        if (out) finishSuccess(out);
        else finishError("timeout", "Se agotó el tiempo de escucha. Toca de nuevo para hablar.");
      }
    }, 16000);

    activeMicSession = sess;
    try {
      // Llamar start() 100% síncrono dentro del toque del usuario (requisito estricto de iOS Safari)
      rec.start();
      return sess;
    } catch (_) {
      finishError("start-failed", "El micrófono se estaba reiniciando. Toca de nuevo para hablar.");
      return null;
    }
  }

  // ==================== TEXT & PRONUNCIATION SCORING ====================
  function stripAccents(str) {
    return (str || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  }

  function normPt(str, keepAccents = false) {
    let s = (str || "").toLowerCase().trim();
    // Normalizar comillas tipográficas de iPhone Safari (I’m -> I'm)
    s = s.replace(/[\u2018\u2019\u2032`]/g, "'").replace(/[\u201C\u201D]/g, '"');
    if (!keepAccents) s = stripAccents(s);
    // Preservar contracciones inglesas equivalentes quitando apóstrofe sin romper palabras (don't -> dont)
    s = s.replace(/([a-z0-9])'([a-z0-9])/g, "$1$2");
    return s.replace(/[¿?¡!.,;:()"'«»\-]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function levenshteinDist(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }

  function levenshteinSim(a, b) {
    if (a === b) return 1;
    if (!a.length || !b.length) return 0;
    return 1 - levenshteinDist(a, b) / Math.max(a.length, b.length);
  }

  function expandFlexibleVariants(raw) {
    const out = [raw];
    const swaps = [
      [/\bobrigado\b/gi, "obrigada"],
      [/\bobrigada\b/gi, "obrigado"],
      [/\bbem[- ]vindo\b/gi, "bem-vinda"],
      [/\bbem[- ]vinda\b/gi, "bem-vindo"],
      [/\bpronto\b/gi, "pronta"],
      [/\bpronta\b/gi, "pronto"],
      [/\bcansado\b/gi, "cansada"],
      [/\bcansada\b/gi, "cansado"]
    ];
    for (const [re, rep] of swaps) {
      if (re.test(raw)) out.push(raw.replace(re, rep));
    }
    return out;
  }

  function evaluateTextAnswer(userText, ex) {
    const expected = String(ex.respuesta_correcta || "");
    const baseAccepted = [expected, ...(ex.respuestas_aceptadas || [])].filter(Boolean);
    const accepted = [];
    for (const item of baseAccepted) {
      for (const v of expandFlexibleVariants(item)) accepted.push(v);
    }
    const uExact = normPt(userText, true);
    const uPlain = normPt(userText, false);
    if (!uPlain) return { ok: false, accentWarn: false, typoWarn: false };

    // 1. Coincidencia exacta con tildes
    for (const t of accepted) {
      if (uExact === normPt(t, true)) return { ok: true, accentWarn: false, typoWarn: false };
    }
    // 2. Coincidencia exacta sin tildes/puntuación
    for (const t of accepted) {
      if (uPlain === normPt(t, false)) {
        return { ok: true, accentWarn: normPt(expected, true) !== normPt(expected, false), typoWarn: false };
      }
    }
    // 3. Tolerancia amigable de escritura (1 letra en palabras >=5, o hasta 2 letras en frases largas >=12)
    for (const t of accepted) {
      const tPlain = normPt(t, false);
      if (!tPlain) continue;
      const dist = levenshteinDist(uPlain, tPlain);
      const sim = levenshteinSim(uPlain, tPlain);
      if ((tPlain.length >= 5 && dist <= 1) || (tPlain.length >= 12 && dist <= 2 && sim >= 0.84)) {
        return { ok: true, accentWarn: false, typoWarn: true };
      }
    }
    return { ok: false, accentWarn: false, typoWarn: false };
  }

  function scorePronunciation(expected, spoken) {
    const expWordsDisp = (expected || "").trim().split(/\s+/).filter(Boolean);
    const spkWords = normPt(spoken, false).split(" ").filter(Boolean);
    if (!expWordsDisp.length || !spkWords.length) {
      return { score: 0, passed: false, transcript: spoken, wordResults: expWordsDisp.map((w) => [w, false]) };
    }
    let matched = 0;
    const wordResults = expWordsDisp.map((orig) => {
      const nw = normPt(orig, false);
      let best = 0;
      for (const sw of spkWords) best = Math.max(best, levenshteinSim(nw, sw));
      const ok = best >= 0.72;
      if (ok) matched++;
      return [orig, ok];
    });
    const wordRatio = matched / expWordsDisp.length;
    const fullSim = levenshteinSim(normPt(expected, false), normPt(spoken, false));
    const score = Math.min(100, Math.max(0, Math.round(100 * (0.55 * wordRatio + 0.45 * fullSim))));
    return { score, passed: score >= 68, transcript: spoken.trim(), wordResults };
  }

  // ==================== MASCOT SVG (CRIS TECKEL — CAMISA REACTIVA BRASIL / USA #10) ====================
  function renderMascotSVG(size = 86, state = "idle", idAttr = "") {
    const usa = isEn();
    const bgFill = state === "happy" || state === "celebrate" ? "#102E1C" : (usa ? "#13213A" : "#28131A");
    const jerseyFill = usa ? "#2563EB" : "#FFDF00";
    const jerseyStroke = usa ? "#1D4ED8" : "#EAB308";
    const trimColor = usa ? "#EF4444" : "#009C3B";
    const numColor = usa ? "#FFFFFF" : "#009C3B";
    const wave1 = usa ? "#60A5FA" : "#FFDF00";
    const wave2 = usa ? "#EF4444" : "#009C3B";
    const badgeSvg = usa
      ? `<polygon points="56,77 57.6,80.4 61.4,80.8 58.6,83.3 59.3,87 56,85.1 52.7,87 53.4,83.3 50.6,80.8 54.4,80.4" fill="#FFFFFF" />`
      : `<polygon points="56,77 62,82 56,87 50,82" fill="#009C3B" stroke="#FFFFFF" stroke-width="0.9" /><circle cx="56" cy="82" r="2.6" fill="#002776" />`;

    return `
      <span class="mascot-wrap" style="width:${size}px;height:${size}px">
        <svg ${idAttr ? `id="${idAttr}"` : ""} class="mascot-svg state-${state}" viewBox="0 0 128 128" width="${size}" height="${size}" aria-label="${usa ? "Cris teckel con camisa USA" : "Cris teckel con camisa de Brasil"}">
          <circle cx="64" cy="70" r="52" fill="${bgFill}" />
          <ellipse cx="62" cy="110" rx="40" ry="5" fill="#080A0E" />
          <g class="teckel-body">
            <!-- Colita -->
            <g class="teckel-tail">
              <path d="M96 76 Q106 67 112 58" stroke="#3D1E10" stroke-width="7" stroke-linecap="round" fill="none" />
              <path d="M100 72 Q107 65 112 58" stroke="#E3A05B" stroke-width="2.5" stroke-linecap="round" fill="none" />
            </g>
            <!-- Patita trasera -->
            <ellipse cx="90" cy="95" rx="8" ry="8" fill="#E3A05B" stroke="#3D1E10" stroke-width="1.5" />
            <!-- Cuerpo salchicha -->
            <ellipse cx="72" cy="83" rx="30" ry="16" fill="#542A17" stroke="#7A4024" stroke-width="1.8" />
            <!-- Camisa reactiva (Brasil #10 / USA #10) -->
            <ellipse cx="69" cy="82.5" rx="26" ry="15.5" fill="${jerseyFill}" stroke="${jerseyStroke}" stroke-width="1.8" />
            <path d="M89 72 Q97 82 89 93" stroke="${trimColor}" stroke-width="4.5" stroke-linecap="round" fill="none" />
            <line x1="54" y1="72" x2="86" y2="72" stroke="${trimColor}" stroke-width="2.5" stroke-linecap="round" />
            <!-- Escudo / Estrella -->
            ${badgeSvg}
            <!-- Número 10 -->
            <text x="75" y="87" text-anchor="middle" fill="${numColor}" font-size="13" font-weight="900" font-family="sans-serif">10</text>
            <!-- Patitas delanteras -->
            <ellipse cx="53" cy="96" rx="7" ry="7.5" fill="#F4BE7E" stroke="#3D1E10" stroke-width="1.5" />
            <ellipse cx="66" cy="96" rx="7" ry="7.5" fill="#F4BE7E" stroke="#3D1E10" stroke-width="1.5" />
            <path d="M59 91 Q66 96 73 91" fill="${jerseyFill}" stroke="${trimColor}" stroke-width="2" />
            <!-- Cuello camisa -->
            <line x1="44" y1="74" x2="66" y2="76" stroke="${trimColor}" stroke-width="8" stroke-linecap="round" />
            <line x1="46" y1="75" x2="64" y2="77" stroke="${jerseyFill}" stroke-width="2.5" stroke-linecap="round" />
            <!-- Oreja trasera -->
            <g class="teckel-ears">
              <ellipse cx="69" cy="60" rx="10" ry="17" fill="#3D1E10" stroke="#7A4024" stroke-width="1.5" />
            </g>
            <!-- Cabeza -->
            <ellipse cx="52" cy="57" rx="22" ry="21" fill="#542A17" stroke="#7A4024" stroke-width="2" />
            <!-- Oreja delantera -->
            <g class="teckel-ears">
              <ellipse cx="34" cy="61" rx="9.5" ry="17.5" fill="#3D1E10" stroke="#7A4024" stroke-width="1.5" />
            </g>
            <!-- Mejillas + Hocico -->
            <ellipse cx="50" cy="67" rx="14" ry="8.5" fill="#E3A05B" />
            <ellipse cx="38" cy="63" rx="14.5" ry="9.5" fill="#F4BE7E" stroke="#3D1E10" stroke-width="1.4" />
            <!-- Nariz brillante -->
            <ellipse cx="26" cy="60" rx="5.5" ry="4.3" fill="#111827" />
            <circle cx="24.5" cy="58.8" r="1.4" fill="#FFFFFF" />
            <!-- Boca cerrada / abierta -->
            <path class="mouth-closed" d="M31 65 Q36 70 43 66" stroke="#3D1E10" stroke-width="2" stroke-linecap="round" fill="none" />
            <g class="mouth-open">
              <ellipse cx="37" cy="68" rx="5.5" ry="4.5" fill="#7F1D1D" />
              <ellipse cx="37" cy="69.5" rx="3.8" ry="3.4" fill="#FB7185" />
            </g>
            <!-- Cejitas caramelo clásicas -->
            <ellipse cx="42" cy="46" rx="3.8" ry="2.2" fill="#F4BE7E" />
            <ellipse cx="58" cy="46" rx="3.8" ry="2.2" fill="#F4BE7E" />
            <!-- Ojos -->
            <circle cx="42" cy="53" r="5.8" fill="#0F172A" />
            <circle cx="40.3" cy="51.2" r="2.1" fill="#FFFFFF" />
            <circle cx="43.8" cy="54.8" r="1" fill="#FFFFFF" />
            <circle cx="58" cy="53" r="5.8" fill="#0F172A" />
            <circle cx="56.3" cy="51.2" r="2.1" fill="#FFFFFF" />
            <circle cx="59.8" cy="54.8" r="1" fill="#FFFFFF" />
            <!-- Gorro de Navidad -->
            <g class="santa-hat">
              <path d="M33 43 C36 22, 55 12, 74 20 C81 23, 85 29, 83 36 C76 31, 70 33, 69 43 Z" fill="#DC2626" stroke="#991B1B" stroke-width="1.6" stroke-linejoin="round" />
              <path d="M39 38 C42 25, 55 18, 69 23" stroke="#F87171" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.7" />
              <circle cx="83" cy="36" r="6.2" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2" />
              <circle cx="36" cy="42" r="5.2" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
              <circle cx="44" cy="41" r="5.8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
              <circle cx="52" cy="40.5" r="6.0" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
              <circle cx="60" cy="41" r="5.8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
              <circle cx="67.5" cy="42" r="5.2" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1" />
            </g>
            <!-- Ondas de voz -->
            <g class="sound-waves">
              <path d="M16 52 Q10 60 16 68" stroke="${wave1}" stroke-width="2.5" stroke-linecap="round" fill="none" />
              <path d="M10 47 Q2 60 10 73" stroke="${wave2}" stroke-width="2.5" stroke-linecap="round" fill="none" />
            </g>
          </g>
        </svg>
      </span>`;
  }

  function setMascotState(elId, state) {
    const svg = document.getElementById(elId);
    if (!svg) return;
    svg.classList.remove("state-idle", "state-speaking", "state-happy", "state-sad", "state-celebrate");
    svg.classList.add(`state-${state}`);
  }

  // ==================== HELPERS ====================
  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  function allLessonsFlat() {
    const out = [];
    for (const u of curriculum.unidades || []) {
      for (const l of u.lecciones || []) out.push({ unit: u, lesson: l });
    }
    return out;
  }

  function nextUnlockedLessonId() {
    const flat = allLessonsFlat();
    for (const item of flat) {
      if (!progress.leccionesCompletadas[item.lesson.id]) return item.lesson.id;
    }
    return flat.length ? flat[flat.length - 1].lesson.id : "";
  }

  function currentLeague() {
    let cur = LEAGUES[0];
    for (const l of LEAGUES) if (progress.xp >= l.minXp) cur = l;
    return cur;
  }

  function updateHud() {
    refreshDailyAndHearts();
    document.getElementById("hud-streak").textContent = `🔥 ${progress.rachaDias}`;
    document.getElementById("hud-xp").textContent = `⚡ ${progress.xp}`;
    document.getElementById("hud-hearts").textContent = `❤️ ${progress.corazones}`;
  }

  // ==================== NAVIGATION ====================
  function showTab(tab) {
    stopRecognition(true);
    activeTab = tab;
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    const main = document.getElementById("main-view");
    main.scrollTop = 0;
    main.classList.remove("view-animate");
    void main.offsetWidth;
    main.classList.add("view-animate");
    if (tab === "mapa") renderMapView(main);
    else if (tab === "llamada") renderCallLobby(main);
    else if (tab === "hablar") renderVoiceStudio(main);
    else if (tab === "glosario") renderGlossaryView(main);
    else if (tab === "perfil") renderProfileView(main);
  }

  function renderDailyGoalRing() {
    const goal = Math.max(10, progress.metaDiaria || 50);
    const ratio = Math.min(1, (progress.xpHoy || 0) / goal);
    const radius = 26;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - ratio);
    const met = ratio >= 1;
    return `
      <div class="daily-ring-wrap ${met ? "goal-met" : ""}" title="Meta diaria: ${progress.xpHoy}/${goal} XP">
        <svg class="daily-ring-svg" viewBox="0 0 64 64" aria-hidden="true">
          <circle class="daily-ring-bg" cx="32" cy="32" r="${radius}" />
          <circle class="daily-ring-fg" cx="32" cy="32" r="${radius}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" />
        </svg>
        <div class="daily-ring-label">
          <span class="daily-ring-val">${met ? "✓" : `${progress.xpHoy}`}</span>
          <span class="daily-ring-sub">${met ? "META" : `/${goal}`}</span>
        </div>
      </div>
    `;
  }

  const BRAZIL_ZONES = [
    "🏖️ Río de Janeiro · Playa de Copacabana",
    "✝️ Corcovado · Cristo Redentor",
    "⚽ Estadio Maracanã · Fútbol Playa",
    "🏔️ Pan de Azúcar · Bahía de Guanabara",
    "🌴 Salvador de Bahía · Pelourinho",
    "🦜 Selva Amazónica · Manaos",
    "🌊 Florianópolis · Isla de la Magia",
    "🎭 Carnaval de Río · Sambódromo",
    "☕ São Paulo · Avenida Paulista",
    "🏆 Gran Final · Costa de Brasil"
  ];

  const USA_ZONES = [
    "🗽 Nueva York · Estatua de la Libertad",
    "🏙️ Manhattan · Times Square & Central Park",
    "🌉 San Francisco · Puente Golden Gate",
    "🏀 Chicago & NBA · Cancha de Basket",
    "🛣️ Ruta 66 · Gran Cañón de Arizona",
    "🏛️ Washington D.C. · Capitolio & Obelisco",
    "🎬 Hollywood Hills · Paseo de la Fama",
    "🤠 Texas & Nashville · Música en Vivo",
    "🚀 Cabo Cañaveral · Centro Espacial NASA",
    "🏆 Gran Final · Costa a Costa USA"
  ];

  function renderBrazilSceneHeader(unitNum) {
    const zone = BRAZIL_ZONES[(Math.max(1, unitNum) - 1) % BRAZIL_ZONES.length];
    return `
      <div class="world-scene-header scene-br" aria-hidden="true">
        <svg class="scene-sky-svg" viewBox="0 0 420 156" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="br-sky-${unitNum}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0284C7"/>
              <stop offset="55%" stop-color="#38BDF8"/>
              <stop offset="100%" stop-color="#FEF3C7"/>
            </linearGradient>
            <linearGradient id="br-sea-${unitNum}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#06B6D4"/>
              <stop offset="100%" stop-color="#0284C7"/>
            </linearGradient>
          </defs>
          <rect width="420" height="156" fill="url(#br-sky-${unitNum})"/>

          <!-- Sol tropical animado -->
          <g class="anim-sun-spin" style="transform-origin: 62px 36px">
            <circle cx="62" cy="36" r="24" fill="#FDE047" opacity="0.28"/>
            <g stroke="#FDE047" stroke-width="2.5" stroke-linecap="round" opacity="0.85">
              <line x1="62" y1="6" x2="62" y2="12"/><line x1="62" y1="60" x2="62" y2="66"/>
              <line x1="32" y1="36" x2="38" y2="36"/><line x1="86" y1="36" x2="92" y2="36"/>
              <line x1="41" y1="15" x2="45" y2="19"/><line x1="79" y1="53" x2="83" y2="57"/>
              <line x1="83" y1="15" x2="79" y2="19"/><line x1="45" y1="53" x2="41" y2="57"/>
            </g>
          </g>
          <circle cx="62" cy="36" r="15" fill="#FACC15"/>
          <circle cx="58" cy="32" r="5" fill="#FEF9C3" opacity="0.7"/>

          <!-- Nubes suaves -->
          <g class="anim-cloud-slow" fill="#FFFFFF" opacity="0.88">
            <ellipse cx="132" cy="28" rx="22" ry="9"/><ellipse cx="148" cy="25" rx="16" ry="8"/>
            <ellipse cx="328" cy="32" rx="24" ry="9"/><ellipse cx="346" cy="29" rx="16" ry="8"/>
          </g>

          <!-- Gaviotas volando -->
          <g class="anim-bird" stroke="#0F172A" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.55">
            <path d="M108 54 Q113 48 118 54 Q123 48 128 54"/>
            <path d="M265 44 Q269 39 273 44 Q277 39 281 44"/>
          </g>

          <!-- Montañas de fondo + Pan de Azúcar -->
          <path d="M0 128 Q60 76 126 112 Q165 92 215 118 L420 118 L420 156 L0 156 Z" fill="#15803D" opacity="0.72"/>
          <!-- Pan de Azúcar (derecha) -->
          <path d="M286 124 Q314 58 344 58 Q372 58 394 124 Z" fill="#16A34A"/>
          <path d="M338 58 Q364 60 388 124 L350 124 Z" fill="#15803D" opacity="0.55"/>
          <!-- Cable del teleférico Bondinho -->
          <line x1="252" y1="92" x2="342" y2="62" stroke="#1E293B" stroke-width="1.3" opacity="0.65"/>
          <g class="anim-cablecar">
            <rect x="292" y="76" width="14" height="9" rx="2.5" fill="#FACC15" stroke="#1E293B" stroke-width="1.1"/>
            <rect x="295" y="78" width="8" height="3.5" rx="1" fill="#38BDF8"/>
            <line x1="299" y1="73" x2="299" y2="76" stroke="#1E293B" stroke-width="1.2"/>
          </g>

          <!-- Cerro del Corcovado + CRISTO REDENTOR (Cristo Rey) -->
          <path d="M138 126 Q188 54 224 54 Q260 54 298 126 Z" fill="#15803D"/>
          <path d="M224 54 Q256 56 292 126 L236 126 Z" fill="#14532D" opacity="0.45"/>
          <!-- Halo luminoso detrás del Cristo -->
          <circle cx="224" cy="34" r="22" fill="#FEF08A" opacity="0.34"/>
          <!-- Estatua del Cristo Redentor -->
          <g class="cristo-statue">
            <!-- Pedestal -->
            <rect x="216" y="48" width="16" height="8" rx="1.5" fill="#CBD5E1"/>
            <rect x="219" y="45" width="10" height="4" rx="1" fill="#E2E8F0"/>
            <!-- Túnica / cuerpo -->
            <path d="M220 45 L221.5 23 L226.5 23 L228 45 Z" fill="#F8FAFC"/>
            <path d="M224 23 L226.5 23 L228 45 L224 45 Z" fill="#E2E8F0"/>
            <!-- Brazos extendidos -->
            <rect x="204" y="24" width="40" height="4.2" rx="2" fill="#F8FAFC"/>
            <!-- Cabeza -->
            <circle cx="224" cy="19.5" r="3.4" fill="#F8FAFC"/>
          </g>

          <!-- Mar turquesa + olas animadas -->
          <rect x="0" y="118" width="420" height="24" fill="url(#br-sea-${unitNum})"/>
          <path class="anim-wave-1" d="M-20 128 Q15 123 50 128 T120 128 T190 128 T260 128 T330 128 T400 128 T460 128" fill="none" stroke="#E0F2FE" stroke-width="2.6" stroke-linecap="round" opacity="0.78"/>
          <!-- Orilla de arena dorada -->
          <path d="M0 136 Q105 128 210 136 T420 134 L420 156 L0 156 Z" fill="#FDE68A"/>
          <path d="M0 144 Q110 139 220 145 T420 143 L420 156 L0 156 Z" fill="#FCD34D"/>

          <!-- Palmera izquierda en la playa -->
          <g class="anim-palm" style="transform-origin: 32px 144px">
            <path d="M32 146 Q28 122 38 98" stroke="#92400E" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M38 98 Q18 90 10 102" stroke="#16A34A" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M38 98 Q22 80 14 84" stroke="#22C55E" stroke-width="4.5" fill="none" stroke-linecap="round"/>
            <path d="M38 98 Q56 84 66 94" stroke="#16A34A" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M38 98 Q58 98 64 110" stroke="#22C55E" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          </g>
        </svg>
        <div class="world-zone-pill pill-br">${escHtml(zone)}</div>
      </div>
    `;
  }

  function renderUsaSceneHeader(unitNum) {
    const zone = USA_ZONES[(Math.max(1, unitNum) - 1) % USA_ZONES.length];
    return `
      <div class="world-scene-header scene-us" aria-hidden="true">
        <svg class="scene-sky-svg" viewBox="0 0 420 156" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="us-sky-${unitNum}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1D4ED8"/>
              <stop offset="55%" stop-color="#60A5FA"/>
              <stop offset="100%" stop-color="#FED7AA"/>
            </linearGradient>
            <linearGradient id="us-bay-${unitNum}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0284C7"/>
              <stop offset="100%" stop-color="#0369A1"/>
            </linearGradient>
          </defs>
          <rect width="420" height="156" fill="url(#us-sky-${unitNum})"/>

          <!-- Sol cálido californiano -->
          <circle cx="358" cy="36" r="24" fill="#FDE047" opacity="0.25"/>
          <circle cx="358" cy="36" r="15" fill="#FBBF24"/>

          <!-- Nubes + Avión volando -->
          <g class="anim-cloud-slow" fill="#FFFFFF" opacity="0.86">
            <ellipse cx="96" cy="30" rx="22" ry="8"/><ellipse cx="114" cy="27" rx="15" ry="7"/>
            <ellipse cx="268" cy="26" rx="20" ry="7"/>
          </g>
          <g class="anim-plane">
            <line x1="150" y1="42" x2="184" y2="42" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.7"/>
            <path d="M184 42 L194 40 L198 42 L194 44 Z M188 42 L185 37 L190 42 L185 47 Z" fill="#FFFFFF"/>
          </g>

          <!-- Skyline de Nueva York (izquierda-centro) -->
          <g fill="#1E3A8A" opacity="0.72">
            <rect x="20" y="76" width="18" height="48" rx="1"/>
            <rect x="42" y="64" width="20" height="60" rx="1"/>
            <rect x="66" y="50" width="18" height="74" rx="1"/>
            <rect x="73" y="36" width="4" height="14"/>
            <rect x="88" y="72" width="16" height="52" rx="1"/>
            <rect x="108" y="82" width="18" height="42" rx="1"/>
          </g>
          <!-- Ventanitas iluminadas NYC -->
          <g fill="#FEF08A" opacity="0.75">
            <rect x="46" y="70" width="3" height="3"/><rect x="53" y="70" width="3" height="3"/>
            <rect x="46" y="78" width="3" height="3"/><rect x="53" y="86" width="3" height="3"/>
            <rect x="70" y="58" width="3" height="3"/><rect x="76" y="66" width="3" height="3"/>
            <rect x="70" y="74" width="3" height="3"/><rect x="76" y="82" width="3" height="3"/>
          </g>

          <!-- ESTATUA DE LA LIBERTAD (centro) -->
          <g>
            <!-- Isla / pedestal -->
            <rect x="164" y="96" width="28" height="28" rx="2" fill="#94A3B8"/>
            <rect x="168" y="86" width="20" height="11" rx="1.5" fill="#CBD5E1"/>
            <!-- Túnica verde-turquesa -->
            <path d="M170 86 L173 48 L183 48 L186 86 Z" fill="#14B8A6"/>
            <path d="M178 48 L183 48 L186 86 L178 86 Z" fill="#0D9488"/>
            <!-- Brazo levantado con antorcha -->
            <path d="M181 54 L189 30" stroke="#14B8A6" stroke-width="4" stroke-linecap="round"/>
            <circle cx="189" cy="24" r="9" fill="#FDE047" opacity="0.35" class="anim-torch"/>
            <path d="M186 28 L192 28 L190 20 Z" fill="#F59E0B" class="anim-torch"/>
            <circle cx="189" cy="23" r="3" fill="#FEF08A"/>
            <!-- Cabeza + corona de rayos -->
            <circle cx="178" cy="43" r="4.5" fill="#2DD4BF"/>
            <g stroke="#2DD4BF" stroke-width="1.5" stroke-linecap="round">
              <line x1="173" y1="39" x2="170" y2="35"/>
              <line x1="176" y1="38" x2="175" y2="33"/>
              <line x1="180" y1="38" x2="181" y2="33"/>
              <line x1="183" y1="39" x2="186" y2="35"/>
            </g>
          </g>

          <!-- Puente Golden Gate (derecha) -->
          <g>
            <!-- Montañas / Cañón al fondo -->
            <path d="M236 126 Q295 88 358 102 Q392 92 420 108 L420 126 Z" fill="#B45309" opacity="0.55"/>
            <!-- Torres rojas -->
            <rect x="256" y="56" width="7" height="70" fill="#DC2626"/>
            <rect x="348" y="56" width="7" height="70" fill="#DC2626"/>
            <rect x="254" y="68" width="11" height="3" fill="#B91C1C"/>
            <rect x="254" y="84" width="11" height="3" fill="#B91C1C"/>
            <rect x="346" y="68" width="11" height="3" fill="#B91C1C"/>
            <rect x="346" y="84" width="11" height="3" fill="#B91C1C"/>
            <!-- Cables colgantes -->
            <path d="M220 98 Q242 94 259 58 Q305 104 351 58 Q376 94 415 98" fill="none" stroke="#EF4444" stroke-width="2.6"/>
            <!-- Tablero -->
            <rect x="220" y="97" width="200" height="5" fill="#B91C1C"/>
          </g>

          <!-- Río Hudson / Parque Central y Avenida Americana (sin playa) -->
          <rect x="0" y="120" width="420" height="14" fill="url(#us-bay-${unitNum})" opacity="0.88"/>
          <path d="M0 132 Q105 126 210 133 T420 130 L420 156 L0 156 Z" fill="#2F855A"/>
          <path d="M0 143 L420 143 L420 156 L0 156 Z" fill="#334155"/>
          <line x1="8" y1="150" x2="412" y2="150" stroke="#FACC15" stroke-width="2.4" stroke-dasharray="14 10" opacity="0.9"/>
        </svg>
        <div class="world-zone-pill pill-us">${escHtml(zone)}</div>
      </div>
    `;
  }

  function renderBrazilScenicProp(slotIdx) {
    const props = [
      // 0: Futbolista Brasileño #10 dominando el balón
      `
      <div class="scenic-prop anim-float-soft" title="¡Fútbol brasileño!">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <ellipse cx="42" cy="86" rx="22" ry="6" fill="rgba(120,53,15,0.22)"/>
          <!-- Cuerpo futbolista #10 -->
          <g class="anim-char-bounce" style="transform-origin:40px 76px">
            <!-- Pierna apoyo -->
            <line x1="36" y1="64" x2="34" y2="82" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="32" cy="83" rx="5.5" ry="3" fill="#1E293B"/>
            <!-- Pierna pateando -->
            <g class="anim-kick" style="transform-origin:44px 62px">
              <line x1="44" y1="62" x2="56" y2="74" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>
              <ellipse cx="58" cy="75" rx="5.5" ry="3" fill="#1E293B"/>
            </g>
            <!-- Short azul Brasil -->
            <rect x="29" y="53" width="22" height="14" rx="5" fill="#1D4ED8"/>
            <line x1="30" y1="59" x2="50" y2="59" stroke="#FFFFFF" stroke-width="1.5" opacity="0.7"/>
            <!-- Camiseta amarilla #10 -->
            <rect x="27" y="32" width="26" height="24" rx="7" fill="#FACC15" stroke="#16A34A" stroke-width="2"/>
            <text x="40" y="48" text-anchor="middle" font-size="11" font-weight="900" fill="#15803D">10</text>
            <!-- Brazos celebrando -->
            <line x1="27" y1="38" x2="16" y2="46" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>
            <line x1="53" y1="38" x2="63" y2="30" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>
            <!-- Cabeza alegre -->
            <circle cx="40" cy="21" r="11" fill="#A16207"/>
            <path d="M29 19 Q34 8 46 10 Q52 13 51 20 Q45 14 35 15 Z" fill="#1E293B"/>
            <circle cx="36.5" cy="21" r="1.6" fill="#0F172A"/>
            <circle cx="43.5" cy="21" r="1.6" fill="#0F172A"/>
            <path d="M36 25.5 Q40 29 44 25.5" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"/>
          </g>
          <!-- Balón de fútbol rebotando -->
          <g class="anim-ball-bounce">
            <circle cx="72" cy="64" r="10" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.8"/>
            <polygon points="72,58 76,61 74.5,66 69.5,66 68,61" fill="#1E293B"/>
            <line x1="72" y1="54" x2="72" y2="58" stroke="#1E293B" stroke-width="1.3"/>
            <line x1="76" y1="61" x2="81" y2="60" stroke="#1E293B" stroke-width="1.3"/>
            <line x1="68" y1="61" x2="63" y2="60" stroke="#1E293B" stroke-width="1.3"/>
          </g>
        </svg>
        <span class="prop-tag">⚽ Futebol</span>
      </div>`,

      // 1: Sombrilla de playa + Palmera + Coco verde
      `
      <div class="scenic-prop" title="Playa de Copacabana">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <ellipse cx="48" cy="84" rx="30" ry="7" fill="rgba(120,53,15,0.2)"/>
          <!-- Palmera que se mece -->
          <g class="anim-palm" style="transform-origin:24px 82px">
            <path d="M24 82 Q18 56 30 30" stroke="#92400E" stroke-width="6" fill="none" stroke-linecap="round"/>
            <path d="M30 30 Q10 22 4 34" stroke="#15803D" stroke-width="6" fill="none" stroke-linecap="round"/>
            <path d="M30 30 Q18 12 8 18" stroke="#22C55E" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M30 30 Q48 16 58 26" stroke="#16A34A" stroke-width="5.5" fill="none" stroke-linecap="round"/>
            <path d="M30 30 Q50 32 54 44" stroke="#22C55E" stroke-width="5" fill="none" stroke-linecap="round"/>
            <circle cx="28" cy="34" r="3.5" fill="#78350F"/>
            <circle cx="34" cy="35" r="3.5" fill="#78350F"/>
          </g>
          <!-- Sombrilla playera colorida -->
          <g class="anim-float-soft">
            <line x1="64" y1="42" x2="60" y2="82" stroke="#E2E8F0" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M38 46 Q64 20 88 50 Z" fill="#EF4444"/>
            <path d="M51 47 Q64 24 76 48 Z" fill="#FACC15"/>
            <path d="M62 47 Q68 30 74 49 Z" fill="#22C55E"/>
          </g>
          <!-- Agua de coco -->
          <circle cx="46" cy="77" r="7.5" fill="#16A34A"/>
          <line x1="47" y1="70" x2="53" y2="60" stroke="#F43F5E" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <span class="prop-tag">🏖️ Praia</span>
      </div>`,

      // 2: Tucán animado + Bandera de Brasil
      `
      <div class="scenic-prop" title="Fauna y Bandera de Brasil">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <!-- Bandera ondeando -->
          <g class="anim-flag" style="transform-origin:20px 44px">
            <line x1="20" y1="18" x2="20" y2="82" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
            <rect x="22" y="20" width="38" height="25" rx="3" fill="#16A34A"/>
            <polygon points="41,23 56,32.5 41,42 26,32.5" fill="#FACC15"/>
            <circle cx="41" cy="32.5" r="5.5" fill="#1D4ED8"/>
            <path d="M36 32 Q41 30 46 33.5" stroke="#FFFFFF" stroke-width="1.3" fill="none"/>
          </g>
          <!-- Tucán simpático -->
          <g class="anim-char-bounce" style="transform-origin:64px 72px">
            <ellipse cx="62" cy="64" rx="13" ry="16" fill="#0F172A"/>
            <ellipse cx="60" cy="59" rx="7" ry="9" fill="#FACC15"/>
            <circle cx="59" cy="54" r="2.2" fill="#38BDF8"/>
            <circle cx="59" cy="54" r="1.1" fill="#0F172A"/>
            <!-- Pico naranja grande -->
            <path d="M64 51 Q84 51 87 59 Q75 61 64 58 Z" fill="#F97316"/>
            <path d="M81 54 Q86 56 87 59 L81 59 Z" fill="#1E293B"/>
            <!-- Rama -->
            <line x1="44" y1="79" x2="82" y2="79" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>
          </g>
        </svg>
        <span class="prop-tag">🦜 Brasil</span>
      </div>`,

      // 3: Bailarina de Carnaval animada con notas musicales
      `
      <div class="scenic-prop" title="Carnaval y Samba">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <ellipse cx="48" cy="86" rx="20" ry="5.5" fill="rgba(120,53,15,0.22)"/>
          <!-- Notas musicales flotando -->
          <text x="14" y="28" font-size="14" class="anim-note-1">🎵</text>
          <text x="72" y="24" font-size="13" class="anim-note-2">🎶</text>
          <g class="anim-samba" style="transform-origin:48px 80px">
            <!-- Plumas traseras de carnaval -->
            <ellipse cx="26" cy="40" rx="12" ry="22" transform="rotate(-32 26 40)" fill="#22C55E"/>
            <ellipse cx="70" cy="40" rx="12" ry="22" transform="rotate(32 70 40)" fill="#FACC15"/>
            <ellipse cx="48" cy="24" rx="14" ry="18" fill="#EC4899"/>
            <!-- Piernas -->
            <line x1="43" y1="68" x2="40" y2="83" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="53" y1="68" x2="58" y2="82" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
            <!-- Vestido brillante -->
            <path d="M38 46 L58 46 L64 68 L32 68 Z" fill="#F43F5E"/>
            <path d="M36 58 L60 58" stroke="#FACC15" stroke-width="3" stroke-dasharray="4 3"/>
            <!-- Brazos bailando -->
            <line x1="38" y1="49" x2="24" y2="38" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="58" y1="49" x2="72" y2="38" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
            <!-- Cabeza + corona -->
            <circle cx="48" cy="36" r="10" fill="#A16207"/>
            <path d="M39 30 Q48 20 57 30 Z" fill="#FACC15"/>
            <circle cx="45" cy="36" r="1.4" fill="#0F172A"/><circle cx="51" cy="36" r="1.4" fill="#0F172A"/>
            <path d="M44.5 40 Q48 43 51.5 40" stroke="#FFFFFF" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          </g>
        </svg>
        <span class="prop-tag">🎭 Samba</span>
      </div>`,

      // 4: Segundo Jugador de Fútbol Playa (cabeceando / celebrando gol)
      `
      <div class="scenic-prop" title="¡Gol en la playa!">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <ellipse cx="50" cy="86" rx="22" ry="5.5" fill="rgba(120,53,15,0.22)"/>
          <!-- Balón volando arriba -->
          <g class="anim-ball-bounce">
            <circle cx="28" cy="24" r="9.5" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.8"/>
            <polygon points="28,19 32,22 30.5,27 25.5,27 24,22" fill="#1E293B"/>
          </g>
          <!-- Jugador camiseta verde Brasil #9 -->
          <g class="anim-char-bounce" style="transform-origin:54px 76px">
            <line x1="48" y1="64" x2="43" y2="82" stroke="#D97706" stroke-width="5.5" stroke-linecap="round"/>
            <line x1="58" y1="64" x2="65" y2="81" stroke="#D97706" stroke-width="5.5" stroke-linecap="round"/>
            <rect x="42" y="54" width="22" height="13" rx="4.5" fill="#FACC15"/>
            <rect x="40" y="34" width="26" height="23" rx="7" fill="#16A34A" stroke="#FACC15" stroke-width="2"/>
            <text x="53" y="49" text-anchor="middle" font-size="11" font-weight="900" fill="#FEF08A">9</text>
            <line x1="40" y1="40" x2="28" y2="34" stroke="#D97706" stroke-width="4.8" stroke-linecap="round"/>
            <line x1="66" y1="40" x2="77" y2="32" stroke="#D97706" stroke-width="4.8" stroke-linecap="round"/>
            <circle cx="53" cy="23" r="10.5" fill="#F59E0B"/>
            <path d="M43 20 Q53 10 63 20 Z" fill="#1E293B"/>
            <circle cx="49.5" cy="23" r="1.5" fill="#0F172A"/><circle cx="56.5" cy="23" r="1.5" fill="#0F172A"/>
            <path d="M49 27.5 Q53 30.5 57 27.5" stroke="#FFFFFF" stroke-width="1.9" fill="none" stroke-linecap="round"/>
          </g>
        </svg>
        <span class="prop-tag">⚽ Golaço!</span>
      </div>`,

      // 5: Surfista en tabla + olas turquesa
      `
      <div class="scenic-prop" title="Surf en Río">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <!-- Ola turquesa -->
          <path class="anim-wave-2" d="M8 76 Q30 62 52 74 T90 72 L90 88 L8 88 Z" fill="#06B6D4" opacity="0.85"/>
          <path class="anim-wave-1" d="M12 78 Q32 70 52 78 T88 76" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round"/>
          <g class="anim-surf" style="transform-origin:48px 66px">
            <!-- Tabla de surf -->
            <ellipse cx="48" cy="70" rx="28" ry="7" fill="#FACC15" stroke="#EF4444" stroke-width="2.2"/>
            <!-- Surfista -->
            <line x1="42" y1="54" x2="38" y2="68" stroke="#D97706" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="54" y1="54" x2="58" y2="68" stroke="#D97706" stroke-width="4.5" stroke-linecap="round"/>
            <rect x="39" y="45" width="18" height="11" rx="4" fill="#0284C7"/>
            <rect x="38" y="30" width="20" height="18" rx="6" fill="#EC4899"/>
            <line x1="38" y1="35" x2="23" y2="38" stroke="#D97706" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="58" y1="35" x2="73" y2="30" stroke="#D97706" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="48" cy="21" r="9" fill="#F59E0B"/>
            <!-- Gafas de sol -->
            <rect x="41" y="18" width="6" height="4" rx="1.5" fill="#0F172A"/>
            <rect x="49" y="18" width="6" height="4" rx="1.5" fill="#0F172A"/>
            <line x1="47" y1="20" x2="49" y2="20" stroke="#0F172A" stroke-width="1.5"/>
          </g>
        </svg>
        <span class="prop-tag">🏄 Surf BR</span>
      </div>`
    ];
    return props[slotIdx % props.length];
  }

  function renderUsaScenicProp(slotIdx) {
    const props = [
      // 0: Jugador de Basketball USA #23 botando balón
      `
      <div class="scenic-prop" title="Basketball USA">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <ellipse cx="42" cy="86" rx="22" ry="5.5" fill="rgba(30,58,138,0.22)"/>
          <g class="anim-char-bounce" style="transform-origin:42px 76px">
            <line x1="37" y1="64" x2="34" y2="82" stroke="#78350F" stroke-width="5.5" stroke-linecap="round"/>
            <line x1="47" y1="64" x2="51" y2="82" stroke="#78350F" stroke-width="5.5" stroke-linecap="round"/>
            <ellipse cx="33" cy="83" rx="5.5" ry="3" fill="#EF4444"/>
            <ellipse cx="52" cy="83" rx="5.5" ry="3" fill="#EF4444"/>
            <!-- Short y camiseta USA -->
            <rect x="31" y="53" width="22" height="14" rx="5" fill="#1D4ED8"/>
            <rect x="29" y="32" width="26" height="24" rx="7" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.8"/>
            <text x="42" y="48" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">23</text>
            <line x1="29" y1="38" x2="18" y2="46" stroke="#78350F" stroke-width="4.8" stroke-linecap="round"/>
            <line x1="55" y1="38" x2="68" y2="48" stroke="#78350F" stroke-width="4.8" stroke-linecap="round"/>
            <circle cx="42" cy="21" r="10.5" fill="#92400E"/>
            <rect x="32" y="13" width="20" height="4" rx="2" fill="#FFFFFF"/>
            <circle cx="38.5" cy="21" r="1.5" fill="#0F172A"/><circle cx="45.5" cy="21" r="1.5" fill="#0F172A"/>
            <path d="M38 25.5 Q42 28.5 46 25.5" stroke="#FFFFFF" stroke-width="1.9" fill="none" stroke-linecap="round"/>
          </g>
          <!-- Balón de básquet rebotando -->
          <g class="anim-ball-bounce">
            <circle cx="72" cy="64" r="10" fill="#F97316" stroke="#7C2D12" stroke-width="1.8"/>
            <path d="M62 64 Q72 60 82 64" stroke="#7C2D12" stroke-width="1.3" fill="none"/>
            <path d="M72 54 Q75 64 72 74" stroke="#7C2D12" stroke-width="1.3" fill="none"/>
          </g>
        </svg>
        <span class="prop-tag">🏀 Hoops</span>
      </div>`,

      // 1: Taxi Amarillo NYC + Señal Route 66
      `
      <div class="scenic-prop" title="NYC Taxi & Route 66">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <!-- Señal Route 66 -->
          <g class="anim-float-soft">
            <path d="M56 16 L84 16 L84 36 Q70 46 56 36 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.2"/>
            <text x="70" y="25" text-anchor="middle" font-size="6.5" font-weight="900" fill="#0F172A">US</text>
            <text x="70" y="36" text-anchor="middle" font-size="11" font-weight="900" fill="#0F172A">66</text>
          </g>
          <!-- Taxi Amarillo NYC -->
          <g class="anim-car">
            <ellipse cx="42" cy="83" rx="30" ry="5" fill="rgba(15,23,42,0.22)"/>
            <rect x="14" y="58" width="58" height="19" rx="6" fill="#FACC15" stroke="#1E293B" stroke-width="2"/>
            <path d="M24 58 L31 44 L55 44 L62 58 Z" fill="#FACC15" stroke="#1E293B" stroke-width="2"/>
            <rect x="33" y="47" width="10" height="9" rx="1.5" fill="#BAE6FD"/>
            <rect x="45" y="47" width="10" height="9" rx="1.5" fill="#BAE6FD"/>
            <rect x="39" y="39" width="10" height="5" rx="1.5" fill="#FEF08A" stroke="#1E293B" stroke-width="1.2"/>
            <!-- Franja ajedrezada -->
            <line x1="18" y1="68" x2="68" y2="68" stroke="#0F172A" stroke-width="3" stroke-dasharray="4 4"/>
            <circle cx="27" cy="78" r="6.5" fill="#1E293B"/><circle cx="27" cy="78" r="2.5" fill="#CBD5E1"/>
            <circle cx="58" cy="78" r="6.5" fill="#1E293B"/><circle cx="58" cy="78" r="2.5" fill="#CBD5E1"/>
          </g>
        </svg>
        <span class="prop-tag">🚕 NYC 66</span>
      </div>`,

      // 2: Músico Cowboy / Country de EE.UU. con guitarra y sombrero
      `
      <div class="scenic-prop" title="Música y Cultura USA">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <ellipse cx="46" cy="86" rx="22" ry="5.5" fill="rgba(15,23,42,0.28)"/>
          <text x="12" y="28" font-size="14" class="anim-note-1">🎵</text>
          <text x="72" y="24" font-size="13" class="anim-note-2">🎸</text>
          <g class="anim-samba" style="transform-origin:46px 80px">
            <!-- Botas y jeans -->
            <line x1="40" y1="64" x2="36" y2="81" stroke="#1D4ED8" stroke-width="6" stroke-linecap="round"/>
            <line x1="52" y1="64" x2="56" y2="81" stroke="#1D4ED8" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="35" cy="83" rx="6" ry="3.2" fill="#78350F"/>
            <ellipse cx="57" cy="83" rx="6" ry="3.2" fill="#78350F"/>
            <!-- Camisa americana a cuadros + chaleco -->
            <rect x="33" y="36" width="26" height="28" rx="7" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.6"/>
            <path d="M35 37 L42 54 L35 58 Z M57 37 L50 54 L57 58 Z" fill="#92400E"/>
            <!-- Guitarra acústica -->
            <ellipse cx="54" cy="54" rx="10" ry="8" fill="#F59E0B" stroke="#78350F" stroke-width="1.6"/>
            <circle cx="54" cy="54" r="2.6" fill="#78350F"/>
            <line x1="62" y1="49" x2="78" y2="39" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
            <!-- Cabeza + sombrero cowboy -->
            <circle cx="46" cy="26" r="10" fill="#FDBA74"/>
            <ellipse cx="46" cy="18" rx="18" ry="4" fill="#92400E"/>
            <path d="M35 18 Q40 7 46 11 Q52 7 57 18 Z" fill="#B45309"/>
            <rect x="36" y="15.5" width="20" height="2.6" rx="1" fill="#FACC15"/>
            <circle cx="42.5" cy="26" r="1.4" fill="#0F172A"/><circle cx="49.5" cy="26" r="1.4" fill="#0F172A"/>
            <path d="M42.5 30.5 Q46 33.5 49.5 30.5" stroke="#7C2D12" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          </g>
        </svg>
        <span class="prop-tag">🤠 USA Live</span>
      </div>`,

      // 3: Letrero HOLLYWOOD + Estrella dorada
      `
      <div class="scenic-prop" title="Hollywood California">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <path d="M6 74 Q48 34 90 74 L90 86 L6 86 Z" fill="#16A34A"/>
          <path d="M12 74 Q50 44 88 74" fill="none" stroke="#15803D" stroke-width="3" opacity="0.5"/>
          <rect x="14" y="42" width="68" height="17" rx="4" fill="#0F172A" opacity="0.72"/>
          <text x="48" y="54" text-anchor="middle" font-size="10.5" font-weight="900" letter-spacing="0.8" fill="#FFFFFF">HOLLYWOOD</text>
          <!-- Estrella brillante -->
          <g class="anim-torch" style="transform-origin:48px 22px">
            <polygon points="48,10 51.5,18 60,18.5 53.5,24 55.5,32 48,27.5 40.5,32 42.5,24 36,18.5 44.5,18" fill="#FACC15" stroke="#B45309" stroke-width="1.3"/>
          </g>
        </svg>
        <span class="prop-tag">🎬 Hollywood</span>
      </div>`,

      // 4: Jugador de Fútbol Americano
      `
      <div class="scenic-prop" title="American Football">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <ellipse cx="46" cy="86" rx="22" ry="5.5" fill="rgba(30,58,138,0.22)"/>
          <g class="anim-char-bounce" style="transform-origin:46px 76px">
            <line x1="40" y1="64" x2="36" y2="82" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
            <line x1="52" y1="64" x2="57" y2="82" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
            <rect x="33" y="53" width="26" height="13" rx="5" fill="#1E3A8A"/>
            <!-- Hombreras y jersey -->
            <rect x="28" y="33" width="36" height="22" rx="8" fill="#2563EB" stroke="#FFFFFF" stroke-width="2"/>
            <text x="46" y="48" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">7</text>
            <!-- Casco -->
            <circle cx="46" cy="22" r="11" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.8"/>
            <rect x="40" y="20" width="14" height="7" rx="3" fill="#1E293B"/>
            <line x1="41" y1="23.5" x2="53" y2="23.5" stroke="#CBD5E1" stroke-width="1.5"/>
          </g>
          <!-- Balón ovalado volando -->
          <g class="anim-ball-bounce">
            <ellipse cx="75" cy="40" rx="11" ry="6.5" transform="rotate(-24 75 40)" fill="#92400E" stroke="#FFFFFF" stroke-width="1.5"/>
            <line x1="71" y1="41" x2="79" y2="38" stroke="#FFFFFF" stroke-width="1.8"/>
          </g>
        </svg>
        <span class="prop-tag">🏈 Touchdown</span>
      </div>`,

      // 5: Cohete NASA + Bandera USA
      `
      <div class="scenic-prop" title="NASA Space & USA">
        <svg viewBox="0 0 96 96" class="scenic-svg">
          <!-- Bandera USA -->
          <g class="anim-flag" style="transform-origin:16px 46px">
            <line x1="16" y1="22" x2="16" y2="82" stroke="#64748B" stroke-width="3.2" stroke-linecap="round"/>
            <rect x="18" y="24" width="34" height="22" rx="2.5" fill="#FFFFFF"/>
            <rect x="18" y="24" width="34" height="3.5" fill="#DC2626"/>
            <rect x="18" y="31" width="34" height="3.5" fill="#DC2626"/>
            <rect x="18" y="38" width="34" height="3.5" fill="#DC2626"/>
            <rect x="18" y="24" width="15" height="12" fill="#1D4ED8"/>
          </g>
          <!-- Cohete animado -->
          <g class="anim-rocket">
            <path d="M68 20 Q78 36 78 58 L58 58 Q58 36 68 20 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="1.8"/>
            <path d="M68 20 Q73 28 75 33 L61 33 Q63 28 68 20 Z" fill="#EF4444"/>
            <circle cx="68" cy="43" r="5" fill="#38BDF8" stroke="#1E293B" stroke-width="1.5"/>
            <polygon points="58,52 50,64 58,60" fill="#DC2626"/>
            <polygon points="78,52 86,64 78,60" fill="#DC2626"/>
            <!-- Llama -->
            <path d="M63 58 L68 74 L73 58 Z" fill="#F97316" class="anim-torch"/>
            <path d="M65 58 L68 68 L71 58 Z" fill="#FDE047"/>
          </g>
        </svg>
        <span class="prop-tag">🚀 USA</span>
      </div>`
    ];
    return props[slotIdx % props.length];
  }

  function renderWorldWaterBackdrop() {
    if (isEn()) {
      // Estados Unidos: mapa urbano estilo Manhattan + Central Park + edificios iluminados (sin playa)
      return `
        <div class="world-usa-decor" aria-hidden="true">
          <svg class="usa-decor-svg" viewBox="0 0 360 800" preserveAspectRatio="none">
            <rect x="0" y="0" width="26" height="800" fill="rgba(15, 23, 42, 0.28)"/>
            <rect x="334" y="0" width="26" height="800" fill="rgba(15, 23, 42, 0.28)"/>
            <!-- Árboles estilizados de Central Park -->
            <g fill="#22C55E" opacity="0.52">
              <circle cx="16" cy="95" r="14"/><circle cx="24" cy="112" r="11"/>
              <circle cx="344" cy="220" r="15"/><circle cx="336" cy="240" r="11"/>
              <circle cx="18" cy="390" r="15"/><circle cx="28" cy="408" r="10"/>
              <circle cx="342" cy="540" r="14"/><circle cx="334" cy="560" r="11"/>
              <circle cx="16" cy="690" r="15"/>
            </g>
            <!-- Edificios icónicos al margen -->
            <g fill="#1E293B" opacity="0.62">
              <rect x="336" y="70" width="22" height="54" rx="2"/>
              <rect x="4" y="230" width="20" height="62" rx="2"/>
              <rect x="336" y="370" width="22" height="58" rx="2"/>
              <rect x="4" y="520" width="20" height="64" rx="2"/>
              <rect x="336" y="660" width="22" height="60" rx="2"/>
            </g>
            <!-- Ventanas iluminadas -->
            <g fill="#FDE047" opacity="0.78">
              <rect x="342" y="80" width="4" height="4"/><rect x="349" y="92" width="4" height="4"/>
              <rect x="10" y="244" width="4" height="4"/><rect x="16" y="260" width="4" height="4"/>
              <rect x="342" y="384" width="4" height="4"/><rect x="349" y="400" width="4" height="4"/>
              <rect x="10" y="536" width="4" height="4"/><rect x="16" y="552" width="4" height="4"/>
            </g>
          </svg>
        </div>
      `;
    }
    return `
      <div class="world-water-edge" aria-hidden="true">
        <svg class="water-edge-svg" viewBox="0 0 80 800" preserveAspectRatio="none">
          <path d="M80 0 L34 0 Q10 65 36 130 T32 260 T38 390 T28 520 T36 650 T30 800 L80 800 Z" fill="#06B6D4" opacity="0.92"/>
          <path class="anim-surf-line" d="M34 0 Q10 65 36 130 T32 260 T38 390 T28 520 T36 650 T30 800" fill="none" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round" opacity="0.88"/>
          <path class="anim-surf-line-2" d="M48 0 Q26 65 50 130 T46 260 T52 390 T42 520 T50 650 T44 800" fill="none" stroke="#22D3EE" stroke-width="4" stroke-dasharray="18 14" stroke-linecap="round" opacity="0.72"/>
        </svg>
      </div>
    `;
  }

  function buildPathSvgTrail(lecciones, offsets, nextId) {
    if (!lecciones || lecciones.length < 2) return "";
    const rowStep = 148;
    const startY = 72;
    const pts = lecciones.map((l, idx) => {
      const ox = idx === lecciones.length - 1 ? 0 : offsets[idx % offsets.length];
      return {
        x: 160 + ox,
        y: startY + idx * rowStep,
        done: Boolean(progress.leccionesCompletadas[l.id]),
        isNext: l.id === nextId
      };
    });
    const totalH = startY + (lecciones.length - 1) * rowStep + 72;
    const baseSegments = [];
    const litSegments = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const midY = (a.y + b.y) / 2;
      const d = `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
      const lit = a.done && (b.done || b.isNext);
      if (isEn()) {
        // Carretera escénica Ruta 66
        baseSegments.push(`<path d="${d}" fill="none" stroke="rgba(30,41,59,0.72)" stroke-width="22" stroke-linecap="round" />`);
        baseSegments.push(`<path d="${d}" fill="none" stroke="rgba(254,240,138,0.82)" stroke-width="3" stroke-dasharray="10 10" stroke-linecap="round" />`);
      } else {
        // Paseo marítimo / sendero de playa Copacabana
        baseSegments.push(`<path d="${d}" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="22" stroke-linecap="round" />`);
        baseSegments.push(`<path d="${d}" fill="none" stroke="rgba(180,83,9,0.34)" stroke-width="4" stroke-dasharray="9 9" stroke-linecap="round" />`);
      }
      if (lit) {
        litSegments.push(`<path d="${d}" fill="none" stroke="url(#trail-lit)" stroke-width="8" stroke-linecap="round" opacity="0.96" />`);
      }
    }
    return `
      <svg class="path-svg-trail" viewBox="0 0 320 ${totalH}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="trail-lit" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F59E0B" />
            <stop offset="100%" stop-color="${isEn() ? "#2563EB" : "#E63946"}" />
          </linearGradient>
        </defs>
        ${baseSegments.join("")}
        ${litSegments.join("")}
      </svg>
    `;
  }

  // ==================== TAB 1: MAPA (10 UNIDADES · 90 NIVELES) ====================
  function renderMapView(container) {
    const units = curriculum.unidades || [];
    const flat = allLessonsFlat();
    const nextId = nextUnlockedLessonId();
    const nextObj = flat.find((x) => x.lesson.id === nextId)?.lesson || flat[0]?.lesson;
    const doneCount = completedCountForLang(activeLang);
    const pct = Math.round((100 * doneCount) / Math.max(1, flat.length));
    const ptDone = completedCountForLang("pt");
    const enDone = completedCountForLang("en");

    if (!expandedUnitId && units.length) {
      const owner = units.find((u) => u.lecciones.some((l) => l.id === nextId));
      expandedUnitId = owner ? owner.id : units[0].id;
    }

    const greet = isEn() ? `Hi, ${escHtml(progress.usuario)}! 🇺🇸` : `¡Olá, ${escHtml(progress.usuario)}! 🇧🇷`;

    let html = `
      <div class="lang-segmented">
        <button id="seg-lang-pt" class="lang-seg-btn ${!isEn() ? "active-pt" : ""}" type="button">
          <span>🇧🇷 Portugués</span>
          <span class="lang-seg-count">${ptDone}/90</span>
        </button>
        <button id="seg-lang-en" class="lang-seg-btn ${isEn() ? "active-en" : ""}" type="button">
          <span>🇺🇸 Inglés</span>
          <span class="lang-seg-count">${enDone}/90</span>
        </button>
      </div>

      ${renderDuelMiniBarHtml()}

      <section class="card hero-card">
        <div class="hero-top">
          ${renderMascotSVG(82, "idle", "hero-mascot")}
          <div style="flex:1;min-width:0">
            <h2 class="hero-title">${greet}</h2>
            <p class="hero-sub">Progreso: <strong>${doneCount}/${flat.length} niveles</strong> (${pct}%)</p>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
          ${renderDailyGoalRing()}
        </div>
        <div class="hero-actions" style="grid-template-columns:1fr auto auto">
          <button id="btn-hero-start" class="btn-3d" type="button">▶ CONTINUAR: ${escHtml(nextObj ? nextObj.titulo.toUpperCase() : "NIVEL 1")}</button>
          <button id="btn-hero-locate" class="btn-3d slate" type="button" title="Ir a mi nivel actual">🎯</button>
          <button id="btn-hero-call" class="btn-3d green" type="button" title="Llamada IA en vivo">📞</button>
        </div>
      </section>

      <div class="unit-strip">
        ${units.map((u) => {
          const d = u.lecciones.filter((l) => progress.leccionesCompletadas[l.id]).length;
          const act = u.id === expandedUnitId;
          return `<button class="unit-chip ${act ? "active" : ""}" data-uid="${u.id}" type="button" style="${act ? `background:${u.color}` : ""}">
            ${u.icono} U${u.numero} (${d}/${u.lecciones.length})
          </button>`;
        }).join("")}
      </div>
    `;

    const offsets = [-58, -30, 58, 30, -58, -30, 58, 30, -44, 0];

    for (const u of units) {
      const doneU = u.lecciones.filter((l) => progress.leccionesCompletadas[l.id]).length;
      const isExp = u.id === expandedUnitId;
      const pctU = Math.round((100 * doneU) / Math.max(1, u.lecciones.length));

      html += `
        <div class="unit-banner" style="background:${u.color}">
          <div class="unit-banner-top">
            <div>
              <h3>${u.icono} UNIDAD ${u.numero} · ${escHtml(u.titulo)} <span class="unit-lvl-badge">${escHtml(u.nivel || "")}</span></h3>
              <p>${escHtml(u.descripcion)}</p>
            </div>
            <button class="unit-toggle-btn" data-toggle-uid="${u.id}" type="button">
              ${isExp ? "▲ Abierta" : `▼ ${u.lecciones.length} niveles`}
            </button>
          </div>
          <div class="unit-mini-bar"><div style="width:${pctU}%"></div></div>
        </div>
      `;

      if (isExp) {
        const worldCls = isEn() ? "world-usa" : "world-brazil";
        const sceneHeader = isEn() ? renderUsaSceneHeader(u.numero) : renderBrazilSceneHeader(u.numero);
        html += `
          <div class="world-map-board ${worldCls}">
            ${sceneHeader}
            <div class="path-container">
              ${renderWorldWaterBackdrop()}
              ${buildPathSvgTrail(u.lecciones, offsets, nextId)}
        `;
        u.lecciones.forEach((l, idx) => {
          const isDone = Boolean(progress.leccionesCompletadas[l.id]);
          const isNext = l.id === nextId;
          const ox = idx === u.lecciones.length - 1 ? 0 : offsets[idx % offsets.length];
          const cls = isDone ? "done-node" : (isNext ? "active-node" : "locked-node");
          const ico = (isDone || isNext) ? l.icono : "🔒";
          const sub = isDone
            ? `⭐ ${progress.leccionesCompletadas[l.id].bestAccuracy}% · +${l.xp_recompensa} XP`
            : `${l.ejercicios.length} ejercicios · 🎙️ Voz`;
          const showProp = idx % 2 === 0 || idx === u.lecciones.length - 1;
          const propSide = ox <= 0 ? "side-right" : "side-left";
          const propHtml = showProp
            ? `<div class="row-prop-slot ${propSide}">${isEn() ? renderUsaScenicProp(u.numero + idx) : renderBrazilScenicProp(u.numero + idx)}</div>`
            : "";
          html += `
            <div class="path-node-row">
              ${propHtml}
              <div class="node-cluster" style="transform:translateX(${ox}px)">
                ${isNext ? `<div class="start-pill">★ EMPEZAR</div>` : ""}
                <button class="node-btn ${cls}" data-lesson-id="${l.id}" type="button">
                  <span class="node-ico">${ico}</span>
                  <span class="node-num">${isDone ? "✓" : `N${l.numero}`}</span>
                </button>
                <div class="node-label">
                  <div class="node-title">${l.numero}. ${escHtml(l.titulo)}</div>
                  <div class="node-meta">${sub}</div>
                </div>
              </div>
            </div>
          `;
        });
        html += `</div></div>`;
      }
    }

    container.innerHTML = html;

    document.getElementById("seg-lang-pt")?.addEventListener("click", () => { if (isEn()) switchLanguage("pt"); });
    document.getElementById("seg-lang-en")?.addEventListener("click", () => { if (!isEn()) switchLanguage("en"); });
    document.getElementById("btn-duel-mini-open")?.addEventListener("click", () => showTab("perfil"));
    document.getElementById("btn-hero-start")?.addEventListener("click", () => {
      if (nextObj) startLesson(nextObj);
    });
    document.getElementById("btn-hero-locate")?.addEventListener("click", () => {
      const owner = units.find((u) => u.lecciones.some((l) => l.id === nextId));
      if (owner && expandedUnitId !== owner.id) {
        expandedUnitId = owner.id;
        renderMapView(container);
      }
      setTimeout(() => {
        container.querySelector(".node-btn.active-node")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    });
    document.getElementById("btn-hero-call")?.addEventListener("click", () => showTab("llamada"));
    container.querySelectorAll("[data-uid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        expandedUnitId = btn.dataset.uid;
        renderMapView(container);
      });
    });
    container.querySelectorAll("[data-toggle-uid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.toggleUid;
        expandedUnitId = expandedUnitId === uid ? null : uid;
        renderMapView(container);
      });
    });
    container.querySelectorAll("[data-lesson-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = flat.find((x) => x.lesson.id === btn.dataset.lessonId);
        if (found) startLesson(found.lesson);
      });
    });
  }

  // ==================== TAB 2: LLAMADA LIVE ====================
  function renderCallLobby(container) {
    const hasKey = Boolean(getApiKey());
    const scenarios = getActiveScenarios();
    container.innerHTML = `
      <section class="card hero-card" style="border-color:#166534">
        <div class="hero-top">
          ${renderMascotSVG(84, "idle", "call-lobby-mascot")}
          <div style="flex:1">
            <div style="font-size:11px;font-weight:900;color:#22C55E;margin-bottom:4px">● EN LÍNEA · ${profHandle()}</div>
            <h2 class="hero-title">Llamada en Vivo en ${isEn() ? "Inglés" : "Portugués"} ${langFlag()}</h2>
            <p class="hero-sub">Conversa por micrófono o texto y recibe correcciones de acento y fluidez en tiempo real.</p>
          </div>
        </div>
        ${!hasKey ? `
          <div style="margin-top:12px;padding:10px 12px;border-radius:12px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);font-size:12px;color:#FDE68A">
            🔑 Falta tu <strong>Gemini API Key</strong>. Agrégala una sola vez; se guarda de forma privada solo en tu iPhone.
            <div style="margin-top:8px"><button id="btn-lobby-key" class="btn-ghost" style="border-color:#F59E0B;color:#FDE68A">Configurar API Key ahora</button></div>
          </div>
        ` : ""}
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:12px">
          <button id="btn-quick-call" class="btn-3d green">📞 LLAMAR AHORA (LIBRE)</button>
          <button id="btn-edit-skill" class="btn-3d slate" title="Editar Skill">⚙️</button>
        </div>
      </section>

      <h3 style="margin:6px 4px 10px;font-size:15px">🎬 Elige un escenario</h3>
      <div class="scenario-grid">
        ${scenarios.map((s) => `
          <div class="card scenario-card" style="margin-bottom:0">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <strong>${s.icono} ${escHtml(s.titulo)}</strong>
              <span class="scenario-badge">${escHtml(s.nivel)}</span>
            </div>
            <p style="margin:7px 0 12px;font-size:12.5px;color:var(--text-sec);line-height:1.4">${escHtml(s.desc)}</p>
            <button class="btn-3d slate full" data-scenario-id="${s.id}" type="button">📞 Iniciar llamada aquí</button>
          </div>
        `).join("")}
      </div>
    `;

    document.getElementById("btn-lobby-key")?.addEventListener("click", () => showTab("perfil"));
    document.getElementById("btn-edit-skill")?.addEventListener("click", openSkillEditorModal);
    document.getElementById("btn-quick-call")?.addEventListener("click", () => startLiveCall(scenarios[0]));
    container.querySelectorAll("[data-scenario-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const scen = scenarios.find((x) => x.id === btn.dataset.scenarioId);
        if (scen) startLiveCall(scen);
      });
    });
  }

  function openSkillEditorModal() {
    const root = document.getElementById("modal-root");
    root.classList.remove("hidden");
    root.innerHTML = `
      <div class="modal-box">
        <h3 style="margin:0 0 6px">🧠 Skill ${profHandle()}</h3>
        <p style="margin:0 0 12px;font-size:12px;color:var(--text-sec)">Pega aquí las instrucciones de tu Gem/Skill de Gemini. Se guardan localmente en tu iPhone.</p>
        <textarea id="skill-textarea" style="width:100%;height:220px;background:var(--bg-card);border:1px solid var(--border);border-radius:12px;padding:10px;font-size:13px">${escHtml(getSkillPrompt())}</textarea>
        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:12px">
          <button id="skill-cancel" class="btn-ghost">Cancelar</button>
          <button id="skill-save" class="btn-3d">💾 Guardar Skill</button>
        </div>
      </div>
    `;
    document.getElementById("skill-cancel").onclick = () => root.classList.add("hidden");
    document.getElementById("skill-save").onclick = () => {
      setSkillPrompt(document.getElementById("skill-textarea").value);
      root.classList.add("hidden");
      showToast(`✅ Skill ${profHandle()} guardada`);
    };
  }

  async function callGeminiProfessor(historyContents, systemInstruction) {
    const key = getApiKey();
    if (!key) {
      return {
        habla_pt: isEn()
          ? "Hi! Before we chat, please add your Gemini API Key in the Profile tab."
          : "Oi! Antes de conversar, adicione sua Gemini API Key na aba Perfil do seu iPhone.",
        traduccion_es: "¡Hola! Antes de conversar, agrega tu Gemini API Key en la pestaña Perfil de tu iPhone.",
        correccion: "Ve a 🏆 Perfil → Clave API de Gemini y pégala (se guarda solo en tu teléfono).",
        sugerencia_pt: isEn() ? "Got it, I'll set it up now!" : "Tudo bem, vou configurar agora!"
      };
    }

    // Garantizar que el historial SIEMPRE empiece con role: "user" (requisito estricto de Gemini)
    let cleanHistory = Array.isArray(historyContents) ? [...historyContents] : [];
    while (cleanHistory.length > 0 && cleanHistory[0].role !== "user") {
      cleanHistory.shift();
    }
    if (!cleanHistory.length) {
      cleanHistory = [{ role: "user", parts: [{ text: isEn() ? "Hi teacher! Let's start." : "Oi professor! Vamos começar." }] }];
    }

    let lastErrDetail = "";
    for (const model of GEMINI_MODELS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: cleanHistory,
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 640,
              responseMimeType: "application/json"
            }
          })
        });
        clearTimeout(timer);
        if (resp.status === 400) {
          const errJson = await resp.json().catch(() => ({}));
          const msg = errJson?.error?.message || "Solicitud inválida";
          if (/api key/i.test(msg)) throw new Error("API_KEY_INVALID");
          lastErrDetail = `HTTP 400 (${model}): ${msg.slice(0, 80)}`;
          continue;
        }
        if (resp.status === 401 || resp.status === 403) {
          throw new Error("API_KEY_INVALID");
        }
        if (!resp.ok) {
          lastErrDetail = `HTTP ${resp.status} en ${model}`;
          continue;
        }
        const data = await resp.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const raw = parts.map((p) => p.text || "").join("").trim();
        if (raw) return parseProfessorJson(raw);
      } catch (err) {
        clearTimeout(timer);
        if (String(err?.message).includes("API_KEY_INVALID")) {
          return {
            habla_pt: isEn()
              ? "Oops! Your Gemini API key seems invalid. Please check it in the Profile tab."
              : "Ops! A sua chave da API Gemini parece inválida. Verifique na aba Perfil.",
            traduccion_es: "¡Ups! Tu clave de Gemini parece inválida. Verifícala en la pestaña Perfil.",
            correccion: "Asegúrate de pegar una clave válida de Google AI Studio (AIza...) sin espacios.",
            sugerencia_pt: isEn() ? "I'll check it right now!" : "Vou verificar agora!"
          };
        }
        lastErrDetail = err?.name === "AbortError" ? `Timeout en ${model}` : String(err?.message || "Error de red");
      }
    }

    return {
      habla_pt: isEn()
        ? "Sorry, I had a quick connection hiccup. Could you try again?"
        : "Desculpa, tive um pequeno problema de conexão agora. Pode tentar de novo?",
      traduccion_es: "Disculpa, tuve un pequeño problema de conexión ahora. ¿Puedes intentar de nuevo?",
      correccion: `Detalle técnico: ${lastErrDetail || "sin respuesta del servidor"}. Prueba tu clave en 🏆 Perfil.`,
      sugerencia_pt: isEn() ? "Hi teacher, how are you?" : "Oi professor, tudo bem?"
    };
  }

  async function testGeminiApiKey() {
    const key = getApiKey();
    if (!key) return { ok: false, msg: "No hay ninguna clave guardada." };
    for (const model of GEMINI_MODELS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: "Responde solo: OK CrisFala" }] }],
            generationConfig: { maxOutputTokens: 20 }
          })
        });
        clearTimeout(timer);
        if (resp.status === 200) {
          return { ok: true, msg: `✅ Conectado correctamente (${model})` };
        }
        const err = await resp.json().catch(() => ({}));
        if (resp.status === 400 && /api key/i.test(err?.error?.message || "")) {
          return { ok: false, msg: "❌ API Key inválida. Revísala en Google AI Studio." };
        }
        if (resp.status === 401 || resp.status === 403) {
          return { ok: false, msg: "❌ API Key sin permisos o revocada." };
        }
      } catch (_) {
        clearTimeout(timer);
      }
    }
    return { ok: false, msg: "⚠️ No hubo respuesta de Gemini. Revisa tu conexión a internet." };
  }

  function parseProfessorJson(raw) {
    let txt = (raw || "").trim();
    const m = txt.match(/\{[\s\S]*\}/);
    if (m) txt = m[0];
    try {
      const obj = JSON.parse(txt);
      return {
        habla_pt: String(obj.habla_pt || "").trim(),
        traduccion_es: String(obj.traduccion_es || "").trim(),
        correccion: String(obj.correccion || "").trim(),
        sugerencia_pt: String(obj.sugerencia_pt || "").trim()
      };
    } catch (_) {
      return {
        habla_pt: txt.replace(/[*#`]/g, "").trim() || (isEn() ? "Hi! How are you? Let's practice English!" : "Oi! Tudo bem? Vamos praticar português!"),
        traduccion_es: "",
        correccion: "",
        sugerencia_pt: isEn() ? "I'm doing great, thanks!" : "Tudo bem, obrigado!"
      };
    }
  }

  function startLiveCall(scenario) {
    if (!getApiKey()) {
      showToast("🔑 Primero pega tu Gemini API Key en Perfil");
      showTab("perfil");
      return;
    }
    if (callSession && callSession.timerId) {
      clearInterval(callSession.timerId);
    }
    // Desbloquear audio de síntesis de voz en iOS Safari dentro del clic del usuario
    unlockIosSpeech();

    const targetDesc = isEn() ? "inglés americano natural" : "portugués de Brasil natural";
    const sysPrompt =
      `${getSkillPrompt()}\n\nEstudiante: ${progress.usuario}.\n${scenario.prompt}\n\n` +
      `RESPONDE SIEMPRE EN JSON VÁLIDO CON ESTAS 4 CLAVES:\n` +
      `{"habla_pt":"1-3 frases cortas habladas en ${targetDesc} sin emojis","traduccion_es":"traducción al español","correccion":"corrección breve y amable en español si hubo error o cadena vacía","sugerencia_pt":"frase corta sugerida en ${langShort()} para que el estudiante responda"}`;

    callSession = {
      scenario,
      sysPrompt,
      contents: [],
      messages: [],
      corrections: [],
      lastSuggestion: "",
      showSubtitles: true,
      slow: false,
      busy: true,
      recording: false,
      turns: 0,
      xp: 0,
      startTs: Date.now(),
      timerId: null
    };

    const ov = document.getElementById("overlay-screen");
    ov.classList.remove("hidden");
    ov.innerHTML = `
      <div class="call-top-bar">
        <span id="call-timer" class="call-live-dot">🟢 EN LLAMADA · 00:00</span>
        <div style="display:flex;gap:6px">
          <button id="call-btn-sub" class="btn-ghost" style="padding:5px 9px;font-size:11px">💬 ES: ON</button>
          <button id="call-btn-spd" class="btn-ghost" style="padding:5px 9px;font-size:11px">🐇 Normal</button>
        </div>
      </div>

      <div class="call-stage-mini">
        ${renderMascotSVG(68, "idle", "call-live-mascot")}
        <div style="flex:1">
          <div style="font-weight:800;font-size:14px">${scenario.icono} ${profHandle()}</div>
          <div id="call-status" style="font-size:12px;color:var(--cyan);font-weight:700;margin-top:2px">📞 Conectando llamada...</div>
          <div id="call-wave" class="wave-box processing" style="height:26px;margin:4px 0 0;justify-content:flex-start">
            ${Array.from({ length: 12 }, (_, i) => `<span class="wave-bar" style="animation-delay:${i * 0.06}s"></span>`).join("")}
          </div>
        </div>
      </div>

      <div id="call-coach" class="coach-banner">💡 Escucha al profesor y pulsa 🎙️ para responder hablando en ${langShort()}.</div>
      <div id="call-chat" class="call-chat"></div>

      <div class="call-input-bar">
        <input id="call-text-in" class="pt-input" style="padding:10px 12px;font-size:14px" placeholder="O escribe en ${langShort()}..." />
        <button id="call-text-send" class="btn-3d" style="padding:10px 14px;font-size:13px">Enviar</button>
      </div>

      <div class="call-dock">
        <button id="call-hint" class="btn-ghost">💡 Pista</button>
        <button id="call-mic" class="btn-3d" style="flex:1" disabled>🎙️ PULSAR PARA HABLAR</button>
        <button id="call-hangup" class="btn-3d red-dark" style="padding:13px 14px">📵</button>
      </div>
    `;

    callSession.timerId = setInterval(() => {
      if (!callSession) return;
      const el = document.getElementById("call-timer");
      if (!el) return;
      const s = Math.floor((Date.now() - callSession.startTs) / 1000);
      el.textContent = `🟢 EN LLAMADA · ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    }, 1000);

    document.getElementById("call-btn-sub").onclick = () => {
      callSession.showSubtitles = !callSession.showSubtitles;
      document.getElementById("call-btn-sub").textContent = `💬 ES: ${callSession.showSubtitles ? "ON" : "OFF"}`;
      renderCallMessages();
    };
    document.getElementById("call-btn-spd").onclick = () => {
      callSession.slow = !callSession.slow;
      document.getElementById("call-btn-spd").textContent = callSession.slow ? "🐢 Lento" : "🐇 Normal";
    };
    document.getElementById("call-hint").onclick = () => {
      if (!callSession.lastSuggestion) return;
      document.getElementById("call-coach").textContent = `💡 Sugerencia: «${callSession.lastSuggestion}»`;
      speakPt(callSession.lastSuggestion, true);
    };
    document.getElementById("call-text-send").onclick = () => sendCallText();
    document.getElementById("call-text-in").addEventListener("keydown", (e) => {
      if (e.key === "Enter") sendCallText();
    });
    document.getElementById("call-mic").onclick = () => toggleCallMic();
    document.getElementById("call-hangup").onclick = () => hangUpCall();

    // Primer saludo del profesor (guardamos también el turno inicial user para que el turno 2 sea válido!)
    const initTurn = { role: "user", parts: [{ text: "Inicia la llamada saludando según el escenario." }] };
    callSession.contents.push(initTurn);
    callGeminiProfessor(callSession.contents, sysPrompt).then((reply) => {
      if (!callSession) return;
      callSession.contents.push({ role: "model", parts: [{ text: JSON.stringify(reply) }] });
      applyProfessorReply(reply, true);
    });
  }

  function renderCallMessages() {
    const box = document.getElementById("call-chat");
    if (!box || !callSession) return;
    box.innerHTML = callSession.messages.map((m, idx) => `
      <div class="bubble ${m.role}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:3px">
          <span style="font-size:10px;font-weight:900;color:${m.role === "prof" ? "#22C55E" : "var(--accent-glow)"}">
            ${m.role === "prof" ? `${langFlag()} ${profHandle()}` : "🎙️ Tú"}
          </span>
          ${m.role === "prof" ? `
            <span style="display:flex;gap:4px">
              <button class="btn-ghost" data-rep="${idx}" style="padding:2px 6px;font-size:11px">🔊</button>
              <button class="btn-ghost" data-slow="${idx}" style="padding:2px 6px;font-size:11px">🐢</button>
            </span>
          ` : ""}
        </div>
        <div><strong>${escHtml(m.pt)}</strong></div>
        ${m.role === "prof" && m.es && callSession.showSubtitles ? `<div class="bubble-es">🇪🇸 ${escHtml(m.es)}</div>` : ""}
      </div>
    `).join("");

    box.querySelectorAll("[data-rep]").forEach((b) => {
      b.onclick = () => speakPt(callSession.messages[Number(b.dataset.rep)].pt, false);
    });
    box.querySelectorAll("[data-slow]").forEach((b) => {
      b.onclick = () => speakPt(callSession.messages[Number(b.dataset.slow)].pt, true);
    });
    box.scrollTop = box.scrollHeight;
  }

  function applyProfessorReply(reply, isGreeting = false) {
    if (!callSession) return;
    callSession.busy = false;
    callSession.lastSuggestion = reply.sugerencia_pt || "";
    callSession.messages.push({ role: "prof", pt: reply.habla_pt, es: reply.traduccion_es });
    renderCallMessages();

    const wave = document.getElementById("call-wave");
    const st = document.getElementById("call-status");
    const mic = document.getElementById("call-mic");
    const coach = document.getElementById("call-coach");

    wave.className = "wave-box";
    st.textContent = "🔊 Professor hablando · Tu turno al terminar";
    st.style.color = "var(--success)";
    mic.disabled = false;
    mic.textContent = "🎙️ PULSAR PARA HABLAR";

    if (reply.correccion) {
      callSession.corrections.push(reply.correccion);
      coach.textContent = `💡 Coach: ${reply.correccion}`;
    } else if (isGreeting && callSession.lastSuggestion) {
      coach.textContent = `💡 Sugerencia para responder: «${callSession.lastSuggestion}»`;
    }

    speakPt(reply.habla_pt, callSession.slow, (speaking) => {
      setMascotState("call-live-mascot", speaking ? "speaking" : "idle");
    });
  }

  function toggleCallMic() {
    if (!callSession || callSession.busy) return;
    const mic = document.getElementById("call-mic");
    const wave = document.getElementById("call-wave");
    const st = document.getElementById("call-status");

    if (callSession.recording) {
      callSession.recording = false;
      mic.disabled = true;
      mic.textContent = "⏳ PROCESANDO...";
      const stopped = stopRecognition(false);
      if (!stopped) {
        mic.disabled = false;
        mic.textContent = "🎙️ PULSAR PARA HABLAR";
        wave.className = "wave-box";
      }
      return;
    }

    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    callSession.recording = true;
    wave.className = "wave-box recording";
    st.textContent = `🎙️ Te escucho... habla en ${langShort()}`;
    st.style.color = "var(--scarlet-glow)";
    mic.textContent = "⏹️ DETENER Y ENVIAR";

    startPtRecognition({
      expectedHint: callSession.lastSuggestion || "",
      onInterim: (txt) => {
        if (st) st.textContent = txt.startsWith("🎙️") || txt.startsWith("⏳") ? txt : `🎙️ «${txt}»`;
      },
      onFinal: (spoken) => {
        if (!callSession) return;
        callSession.recording = false;
        submitCallTurn(spoken);
      },
      onError: (msg) => {
        if (!callSession) return;
        callSession.recording = false;
        wave.className = "wave-box error";
        st.textContent = `⚠️ ${msg}`;
        st.style.color = "var(--error)";
        mic.disabled = false;
        mic.textContent = "🎙️ PULSAR PARA HABLAR";
      }
    });
  }

  function sendCallText() {
    if (!callSession || callSession.busy) return;
    const inp = document.getElementById("call-text-in");
    const val = inp.value.trim();
    if (!val) return;
    inp.value = "";
    submitCallTurn(val);
  }

  function submitCallTurn(text) {
    if (!callSession) return;
    callSession.busy = true;
    callSession.turns += 1;
    callSession.xp += 15;
    progress.pronunciacionesOk += 1;
    addXpAndTouchStreak(15);

    callSession.messages.push({ role: "user", pt: text });
    callSession.contents.push({ role: "user", parts: [{ text }] });
    if (callSession.contents.length > 20) {
      callSession.contents = [callSession.contents[0], ...callSession.contents.slice(-16)];
    }
    if (callSession.contents.length > 16) {
      callSession.contents = callSession.contents.slice(-16);
      while (callSession.contents.length && callSession.contents[0].role !== "user") {
        callSession.contents.shift();
      }
    }
    renderCallMessages();

    const mic = document.getElementById("call-mic");
    const wave = document.getElementById("call-wave");
    const st = document.getElementById("call-status");
    mic.disabled = true;
    mic.textContent = "🧠 PENSANDO...";
    wave.className = "wave-box processing";
    st.textContent = `🧠 ${profHandle()} respondiendo...`;
    st.style.color = "var(--cyan)";

    callGeminiProfessor(callSession.contents, callSession.sysPrompt).then((reply) => {
      if (!callSession) return;
      callSession.contents.push({ role: "model", parts: [{ text: JSON.stringify(reply) }] });
      applyProfessorReply(reply);
    });
  }

  function hangUpCall() {
    stopRecognition(true);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    if (!callSession) return;
    clearInterval(callSession.timerId);
    const snap = { ...callSession };
    callSession = null;
    playSfx(snap.turns > 0 ? "complete" : "tap");

    const secs = Math.max(1, Math.floor((Date.now() - snap.startTs) / 1000));
    if (snap.xp > 0 && window.CrisFalaDuel && window.CrisFalaDuel.isConfigured()) {
      window.CrisFalaDuel.submitXpEvent({
        eventId: window.CrisFalaDuel.genEventId(),
        source: "call",
        lessonId: `call_${snap.scenario.id}`,
        lessonTitle: `Llamada · ${snap.scenario.titulo}`,
        accuracyPct: 100,
        errorsCount: 0,
        perfectRun: false,
        rawXp: snap.xp,
        streakDays: progress.rachaDias
      });
    }
    const ov = document.getElementById("overlay-screen");
    ov.innerHTML = `
      <div style="flex:1;overflow-y:auto;padding:28px 20px;text-align:center">
        ${renderMascotSVG(124, snap.turns > 0 ? "celebrate" : "idle")}
        <h2 style="color:var(--gold);margin:10px 0 4px">📞 Llamada Finalizada</h2>
        <p style="color:var(--text-sec);font-size:13px;margin:0 0 18px">${escHtml(snap.scenario.titulo)} · ${profHandle()}</p>
        <div class="stats-grid">
          <div class="stat-tile"><div class="stat-lbl">DURACIÓN</div><div class="stat-val" style="color:var(--gold)">${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</div></div>
          <div class="stat-tile"><div class="stat-lbl">XP GANADO</div><div class="stat-val" style="color:var(--cyan)">+${snap.xp} XP</div></div>
        </div>
        ${snap.corrections.length ? `
          <div class="card" style="text-align:left">
            <strong style="color:var(--gold);font-size:13px">📝 Notas del Profesor:</strong>
            <ul style="padding-left:18px;margin:8px 0 0;font-size:12px;color:var(--text-sec);line-height:1.5">
              ${snap.corrections.slice(-6).map((c) => `<li>${escHtml(c)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}
        <button id="call-close-summary" class="btn-3d full" style="margin-top:12px">VOLVER A CRISFALA</button>
      </div>
    `;
    document.getElementById("call-close-summary").onclick = () => {
      ov.classList.add("hidden");
      showTab("llamada");
    };
  }

  // ==================== TAB 3: ESTUDIO DE PRONUNCIACIÓN ====================
  function speakingPhrases(unitIdx) {
    const units = curriculum.unidades || [];
    const target = unitIdx === 0 ? units : [units[unitIdx - 1]].filter(Boolean);
    const out = [];
    const seen = new Set();
    for (const u of target) {
      for (const l of u.lecciones) {
        for (const ex of l.ejercicios) {
          if (ex.tipo !== "hablar") continue;
          const pt = (ex.audio_pt || "").trim();
          if (!pt || seen.has(pt.toLowerCase())) continue;
          seen.add(pt.toLowerCase());
          out.push({
            pt,
            es: ex.traduccion || "",
            fon: ex.fonetica || "",
            tip: ex.tip_cultural || "",
            unit: `U${u.numero} · ${l.titulo}`
          });
        }
      }
    }
    return out;
  }

  function renderVoiceStudio(container) {
    const units = curriculum.unidades || [];
    const phrases = speakingPhrases(studioState.unitIdx);
    if (!phrases.length) return;
    studioState.phraseIdx = ((studioState.phraseIdx % phrases.length) + phrases.length) % phrases.length;
    const p = phrases[studioState.phraseIdx];

    const totalAllPhrases = speakingPhrases(0).length;
    container.innerHTML = `
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">
        <select id="studio-unit" class="pt-input" style="padding:10px;font-size:13px">
          <option value="0" ${studioState.unitIdx === 0 ? "selected" : ""}>Todas las unidades (${totalAllPhrases} frases)</option>
          ${units.map((u, i) => `<option value="${i + 1}" ${studioState.unitIdx === i + 1 ? "selected" : ""}>U${u.numero}: ${escHtml(u.titulo)}</option>`).join("")}
        </select>
        <span style="font-size:12px;font-weight:800;color:var(--text-sec);white-space:nowrap">${studioState.phraseIdx + 1}/${phrases.length}</span>
      </div>

      <section class="card" style="text-align:center;border-color:var(--accent-border)">
        <div style="font-size:11px;font-weight:900;color:var(--accent-glow);letter-spacing:0.35px;margin-bottom:8px">${langFlag()} ${escHtml(p.unit.toUpperCase())}</div>
        ${renderMascotSVG(98, "idle", "studio-mascot")}
        <h2 style="margin:10px 0 6px;font-size:20px;line-height:1.3">${escHtml(p.pt)}</h2>
        <div style="font-size:13px;color:var(--text-sec)">🇪🇸 ${escHtml(p.es)}</div>
        ${p.fon ? `<div class="prompt-phonetic" style="margin-top:8px">🗣️ ${escHtml(p.fon)}</div>` : ""}

        <div style="display:flex;justify-content:center;gap:8px;margin-top:14px">
          <button id="st-play" class="btn-ghost accent-btn" type="button">🔊 Escuchar</button>
          <button id="st-slow" class="btn-ghost" type="button">🐢 Lento</button>
        </div>

        <div id="st-wave" class="wave-box">
          ${Array.from({ length: 15 }, (_, i) => `<span class="wave-bar" style="animation-delay:${i * 0.05}s"></span>`).join("")}
        </div>
        <div id="st-status" style="font-size:12px;color:var(--text-sec);min-height:20px">Pulsa el micrófono y pronuncia la frase 🎙️</div>
        <div id="st-words" class="word-pills"></div>

        <button id="st-mic" class="btn-3d full" style="margin-top:12px" type="button">🎙️ PULSAR PARA HABLAR</button>

        <div style="display:flex;justify-content:space-between;gap:10px;margin-top:12px">
          <button id="st-prev" class="btn-ghost" style="flex:1" type="button">← Anterior</button>
          <button id="st-next" class="btn-ghost" style="flex:1" type="button">Siguiente →</button>
        </div>
        ${p.tip ? `<p style="margin:12px 0 0;font-size:12px;color:var(--text-sec);line-height:1.4">💡 ${escHtml(p.tip)}</p>` : ""}
      </section>
    `;

    document.getElementById("studio-unit").onchange = (e) => {
      stopRecognition(true);
      studioState.unitIdx = Number(e.target.value);
      studioState.phraseIdx = 0;
      renderVoiceStudio(container);
    };
    document.getElementById("st-play").onclick = () => {
      stopRecognition(true);
      speakPt(p.pt, false, (s) => setMascotState("studio-mascot", s ? "speaking" : "idle"));
    };
    document.getElementById("st-slow").onclick = () => {
      stopRecognition(true);
      speakPt(p.pt, true, (s) => setMascotState("studio-mascot", s ? "speaking" : "idle"));
    };
    document.getElementById("st-prev").onclick = () => { stopRecognition(true); studioState.phraseIdx--; renderVoiceStudio(container); };
    document.getElementById("st-next").onclick = () => { stopRecognition(true); studioState.phraseIdx++; renderVoiceStudio(container); };

    let recording = false;
    document.getElementById("st-mic").onclick = () => {
      const btn = document.getElementById("st-mic");
      const wave = document.getElementById("st-wave");
      const st = document.getElementById("st-status");
      const words = document.getElementById("st-words");

      if (recording) {
        recording = false;
        btn.disabled = true;
        btn.textContent = "⏳ Evaluando...";
        const stopped = stopRecognition(false);
        if (!stopped) {
          btn.disabled = false;
          btn.textContent = "🎙️ PULSAR PARA HABLAR";
          wave.className = "wave-box";
        }
        return;
      }
      recording = true;
      wave.className = "wave-box recording";
      st.textContent = `🎙️ Escuchando tu ${langShort()}...`;
      st.style.color = "var(--scarlet-glow)";
      btn.textContent = "⏹️ DETENER Y EVALUAR";

      startPtRecognition({
        expectedHint: p.pt,
        onInterim: (t) => { st.textContent = t.startsWith("🎙️") || t.startsWith("⏳") ? t : `🎙️ «${t}»`; },
        onFinal: (spoken) => {
          recording = false;
          btn.disabled = false;
          btn.textContent = "🎙️ HABLAR DE NUEVO";
          const res = scorePronunciation(p.pt, spoken);
          words.innerHTML = res.wordResults.map(([w, ok]) => `<span class="w-pill ${ok ? "ok" : "bad"}">${escHtml(w)}</span>`).join("");
          if (res.passed) {
            wave.className = "wave-box success";
            playSfx("correct");
            setMascotState("studio-mascot", "happy");
            progress.pronunciacionesOk += 1;
            const day = todayISO();
            if (progress.voiceDay !== day) {
              progress.voiceDay = day;
              progress.voicePhrasesDone = [];
            }
            const phraseKey = `${activeLang}:${p.pt.toLowerCase()}`;
            const alreadyDone = (progress.voicePhrasesDone || []).includes(phraseKey);
            if (!alreadyDone) {
              progress.voicePhrasesDone = [...(progress.voicePhrasesDone || []), phraseKey];
              st.textContent = `✅ ¡Excelente! ${res.score}% (+10 XP) · «${res.transcript}»`;
              addXpAndTouchStreak(10);
              if (window.CrisFalaDuel && window.CrisFalaDuel.isConfigured()) {
                window.CrisFalaDuel.submitXpEvent({
                  eventId: window.CrisFalaDuel.genEventId(),
                  source: "voice",
                  lessonId: phraseKey.slice(0, 60),
                  lessonTitle: `Voz: ${p.pt.slice(0, 40)}`,
                  accuracyPct: res.score,
                  errorsCount: 0,
                  perfectRun: false,
                  rawXp: 10,
                  streakDays: progress.rachaDias
                });
              }
            } else {
              saveProgress();
              st.textContent = `✅ ¡Excelente! ${res.score}% (Ya practicada hoy · 0 XP extra) · «${res.transcript}»`;
            }
            st.style.color = "var(--success)";
          } else {
            wave.className = "wave-box error";
            st.textContent = `🔁 ${res.score}% · Escuché: «${res.transcript}» · Intenta de nuevo`;
            st.style.color = "var(--gold)";
            setMascotState("studio-mascot", "sad");
            btn.disabled = false;
            btn.textContent = "🎙️ HABLAR DE NUEVO";
          }
        },
        onError: (msg) => {
          recording = false;
          wave.className = "wave-box error";
          st.textContent = `⚠️ ${msg}`;
          st.style.color = "var(--error)";
          btn.disabled = false;
          btn.textContent = "🎙️ PULSAR PARA HABLAR";
        }
      });
    };
  }

  // ==================== TAB 4: GLOSARIO ====================
  function renderGlossaryView(container) {
    const units = curriculum.unidades || [];
    const entries = [];
    const seen = new Set();
    for (const { unit, lesson } of allLessonsFlat()) {
      for (const ex of lesson.ejercicios) {
        if (ex.tipo === "parejas") {
          for (const pair of ex.parejas || []) {
            const k = pair.pt.toLowerCase();
            if (!seen.has(k)) {
              seen.add(k);
              entries.push({ pt: pair.pt, es: pair.es, uNum: unit.numero, unit: `U${unit.numero} · ${lesson.titulo}` });
            }
          }
        } else if (ex.audio_pt) {
          const k = ex.audio_pt.toLowerCase();
          if (!seen.has(k)) {
            seen.add(k);
            const es = ex.traduccion || ex.texto_origen || ex.respuesta_correcta || "";
            entries.push({ pt: ex.audio_pt, es: es.toLowerCase() === k ? (ex.respuesta_correcta || "") : es, uNum: unit.numero, unit: `U${unit.numero} · ${lesson.titulo}` });
          }
        }
      }
    }

    const sampleTerms = isEn() ? "coffee, flight, thanks" : "pix, praia, saudade";
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
        <input id="gl-search" class="pt-input" style="padding:11px 14px;font-size:14px" placeholder="🔍 Buscar entre ${entries.length} frases (ej: ${sampleTerms})..." />
        <select id="gl-unit" class="pt-input" style="padding:10px;font-size:13px">
          <option value="0">Todas las unidades (${entries.length})</option>
          ${units.map((u) => `<option value="${u.numero}">Unidad ${u.numero}: ${escHtml(u.titulo)}</option>`).join("")}
        </select>
      </div>
      <div id="gl-list"></div>
    `;

    let limit = 30;
    const renderList = () => {
      const q = document.getElementById("gl-search").value.trim().toLowerCase();
      const uNum = Number(document.getElementById("gl-unit").value);
      const filtered = entries.filter((e) =>
        (uNum === 0 || e.uNum === uNum) &&
        (!q || e.pt.toLowerCase().includes(q) || e.es.toLowerCase().includes(q) || e.unit.toLowerCase().includes(q))
      );
      const shown = filtered.slice(0, limit);
      const list = document.getElementById("gl-list");
      if (!filtered.length) {
        list.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-ico">🔎</div>
            <h4 class="empty-state-title">No se encontraron frases</h4>
            <p class="empty-state-sub">Prueba con otra palabra o selecciona todas las unidades.</p>
            <button id="gl-reset" class="btn-ghost" type="button">Limpiar búsqueda</button>
          </div>
        `;
        document.getElementById("gl-reset")?.addEventListener("click", () => {
          document.getElementById("gl-search").value = "";
          document.getElementById("gl-unit").value = "0";
          limit = 30;
          renderList();
        });
        return;
      }
      list.innerHTML = shown.map((item, i) => `
        <div class="gl-card">
          <div style="flex:1;min-width:0">
            <div style="font-size:14px;font-weight:800">${langFlag()} ${escHtml(item.pt)}</div>
            <div style="font-size:12px;color:var(--text-sec);margin-top:3px">${escHtml(item.es)} · <span style="color:var(--text-muted)">${escHtml(item.unit)}</span></div>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0">
            <button class="btn-ghost accent-btn" data-gl-play="${i}" type="button" title="Escuchar">🔊</button>
            <button class="btn-ghost" data-gl-slow="${i}" type="button" title="Escuchar lento">🐢</button>
          </div>
        </div>
      `).join("") + (filtered.length > shown.length ? `<button id="gl-more" class="btn-3d slate full" type="button">Mostrar más (${filtered.length - shown.length} restantes)</button>` : "");

      list.querySelectorAll("[data-gl-play]").forEach((b) => { b.onclick = () => speakPt(shown[Number(b.dataset.glPlay)].pt, false); });
      list.querySelectorAll("[data-gl-slow]").forEach((b) => { b.onclick = () => speakPt(shown[Number(b.dataset.glSlow)].pt, true); });
      document.getElementById("gl-more")?.addEventListener("click", () => { limit += 30; renderList(); });
    };

    document.getElementById("gl-search").oninput = () => { limit = 30; renderList(); };
    document.getElementById("gl-unit").onchange = () => { limit = 30; renderList(); };
    renderList();
  }

  // ==================== DUELO EN VIVO: CRISTIAN VS JENNI + CAMPEÓN DEL MES ====================
  const MONTH_NAMES_ES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  function formatMonthLabel(monthKey) {
    const m = String(monthKey || "").match(/^(\d{4})-(\d{2})$/);
    if (!m) return monthKey || "Mes";
    const idx = Math.max(0, Math.min(11, Number(m[2]) - 1));
    return `${MONTH_NAMES_ES[idx]} ${m[1]}`;
  }

  function getDuelXpByMode(player, mode) {
    if (!player) return 0;
    if (mode === "day") return Number(player.xpToday || 0);
    if (mode === "month") return Number(player.xpMonth || 0);
    if (mode === "total") return Number(player.xpTotal || 0);
    return Number(player.xpWeek || 0);
  }

  async function syncLocalTodayXpIfNeeded(board) {
    const D = window.CrisFalaDuel;
    if (!D || !D.isConfigured()) return;
    const localToday = Number(progress.xpHoy || 0);
    if (localToday <= 0) return;
    const cfg = D.getConfig();
    const me = (board?.players || []).find((x) => x.slot === cfg.slot);
    if (me && Number(me.xpToday || 0) >= localToday) return;
    const day = todayISO();
    const seedKey = `seed_day_${day}_${cfg.slot}_${localToday}`;
    if (progress.lastDuelDaySeed === seedKey) return;
    progress.lastDuelDaySeed = seedKey;
    saveProgress();
    await D.submitXpEvent({
      eventId: `seed_day_${day}_${cfg.slot}`,
      source: "sync",
      lessonId: `sync_${day}`,
      lessonTitle: "XP de hoy sincronizado",
      accuracyPct: 100,
      errorsCount: 0,
      perfectRun: false,
      rawXp: localToday,
      streakDays: progress.rachaDias
    });
  }

  function renderDuelMiniBarHtml() {
    const D = window.CrisFalaDuel;
    if (!D || !D.isConfigured()) {
      return `
        <button id="btn-duel-mini-open" class="duel-mini-bar" type="button">
          <div>
            <div style="font-size:12.5px;font-weight:900;color:#FDE047">⚔️ Duelo Cristian vs Jenni</div>
            <div style="font-size:11px;color:var(--text-sec);margin-top:2px">Toca para conectar el ranking en vivo y notificaciones iPhone</div>
          </div>
          <span style="font-size:18px">🏆</span>
        </button>
      `;
    }
    const board = D.getCachedBoard();
    const players = board?.players || [];
    const p1 = players.find((x) => x.slot === "p1") || { displayName: "Cristian", xpToday: 0, xpWeek: 0, xpMonth: 0, xpTotal: 0 };
    const p2 = players.find((x) => x.slot === "p2") || { displayName: "Jenni", xpToday: 0, xpWeek: 0, xpMonth: 0, xpTotal: 0 };
    // La barra EN VIVO del mapa muestra siempre el duelo de HOY (XP del día)
    const s1 = Number(p1.xpToday || 0);
    const s2 = Number(p2.xpToday || 0);
    const lead1 = s1 > s2;
    const lead2 = s2 > s1;
    const diff = Math.abs(s1 - s2);

    return `
      <button id="btn-duel-mini-open" class="duel-mini-bar" type="button">
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">
            <span class="duel-live-badge"><span class="duel-live-dot"></span>EN VIVO</span>
            <span style="font-size:10.5px;font-weight:800;color:var(--text-sec)">☀️ Hoy · ${diff === 0 ? "Empate" : `+${diff} XP`}</span>
          </div>
          <div style="font-size:13px;font-weight:900;color:#FFFFFF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            ${lead1 ? "👑 " : ""}${escHtml(p1.displayName)} <span style="color:#FDE047">${s1} XP</span>
            <span style="color:var(--text-muted);margin:0 5px">vs</span>
            ${lead2 ? "👑 " : ""}${escHtml(p2.displayName)} <span style="color:#38BDF8">${s2} XP</span>
          </div>
        </div>
        <span style="font-size:18px">⚔️</span>
      </button>
    `;
  }

  function openChampionCeremonyModal(champ, { isPreview = false } = {}) {
    if (!champ) return;
    const root = document.getElementById("modal-root");
    if (!root) return;

    playSfx("complete");
    const confettiColors = ["#FDE047", "#F59E0B", "#22C55E", "#FF5C7A", "#38BDF8", "#FFFFFF"];
    const confettiHtml = Array.from({ length: 34 }, (_, i) => {
      const left = ((i * 17) % 94) + 3;
      const delay = ((i % 9) * 0.12).toFixed(2);
      const color = confettiColors[i % confettiColors.length];
      return `<span class="confetti-dot" style="left:${left}%;background:${color};animation-delay:${delay}s"></span>`;
    }).join("");

    const isTie = champ.winner_slot === "tie";
    const headline = isTie
      ? "¡EMPATE ÉPICO DEL MES!"
      : `¡${String(champ.winner_name || "Campeón").toUpperCase()} ES #1 DEL MES!`;

    root.classList.remove("hidden");
    root.innerHTML = `
      <div class="modal-box champion-modal-box">
        <div class="confetti-layer" aria-hidden="true">${confettiHtml}</div>
        <div style="position:relative;z-index:2">
          <span class="champ-month-pill">🏆 CAMPEÓN DE ${escHtml(formatMonthLabel(champ.month_key))}${isPreview ? " · VISTA PREVIA" : ""}</span>
          <div class="champ-trophy-stage">
            <div class="champ-crown-float">👑</div>
            <div class="champ-trophy-glow">🏆</div>
          </div>
          <div style="margin:-6px 0 4px">${renderMascotSVG(98, "celebrate", "champ-mascot")}</div>
          <h2 class="champ-title">${escHtml(headline)}</h2>
          <p style="margin:0 0 14px;font-size:12.5px;color:var(--text-sec)">
            ${isTie
              ? "Ambos terminaron en la cima este mes. ¡Gran constancia!"
              : "La corona mensual de CrisFala es tuya. ¡Arranca el nuevo mes desde cero!"}
          </p>
          <div class="duel-vs-grid" style="margin-bottom:14px">
            <div class="duel-player-box ${champ.winner_slot === "p1" ? "leader" : ""}">
              ${champ.winner_slot === "p1" ? `<div class="duel-crown">👑</div>` : ""}
              <div class="duel-name">${escHtml(champ.p1_name || "Cristian")}</div>
              <div class="duel-xp-big">${Number(champ.p1_xp || 0)} XP</div>
              <div class="duel-meta-mini">💎 ${Number(champ.p1_perfect || 0)} perfectas</div>
            </div>
            <div class="duel-vs-badge">VS</div>
            <div class="duel-player-box ${champ.winner_slot === "p2" ? "leader" : ""}">
              ${champ.winner_slot === "p2" ? `<div class="duel-crown">👑</div>` : ""}
              <div class="duel-name">${escHtml(champ.p2_name || "Jenni")}</div>
              <div class="duel-xp-big">${Number(champ.p2_xp || 0)} XP</div>
              <div class="duel-meta-mini">💎 ${Number(champ.p2_perfect || 0)} perfectas</div>
            </div>
          </div>
          <button id="btn-champ-close" class="btn-3d full" type="button">🔥 ¡A POR EL NUEVO MES!</button>
        </div>
      </div>
    `;

    document.getElementById("btn-champ-close").onclick = () => {
      if (!isPreview && window.CrisFalaDuel && champ.month_key) {
        window.CrisFalaDuel.markChampionSeen(champ.month_key);
      }
      root.classList.add("hidden");
    };
  }

  function maybeShowMonthlyChampion(board) {
    if (!window.CrisFalaDuel || !board) return;
    if (!document.getElementById("overlay-screen")?.classList.contains("hidden")) return;
    const unseen = window.CrisFalaDuel.hasUnseenChampion(board);
    if (unseen) {
      openChampionCeremonyModal(unseen, { isPreview: false });
    }
  }

  function renderDuelProfileHtml() {
    const D = window.CrisFalaDuel;
    if (!D) return "";
    const cfg = D.getConfig();
    const configured = D.isConfigured();
    const board = D.getCachedBoard();
    const players = board?.players || [];
    const p1 = players.find((x) => x.slot === "p1") || {
      slot: "p1", displayName: "Cristian", avatar: "🐶", xpToday: 0, xpWeek: 0, xpMonth: 0, xpTotal: 0, avgAccuracy: 100, perfectMonth: 0, perfectTotal: 0, streakDays: 0, pushDevices: 0
    };
    const p2 = players.find((x) => x.slot === "p2") || {
      slot: "p2", displayName: "Jenni", avatar: "✨", xpToday: 0, xpWeek: 0, xpMonth: 0, xpTotal: 0, avgAccuracy: 100, perfectMonth: 0, perfectTotal: 0, streakDays: 0, pushDevices: 0
    };
    const mode = cfg.mode === "week" ? "week" : "day";
    const s1 = getDuelXpByMode(p1, mode);
    const s2 = getDuelXpByMode(p2, mode);
    const sum = Math.max(1, s1 + s2);
    const pct1 = s1 === 0 && s2 === 0 ? 50 : Math.round((100 * s1) / sum);
    const pct2 = 100 - pct1;
    const lead1 = s1 > s2;
    const lead2 = s2 > s1;
    const diff = Math.abs(s1 - s2);
    const leaderName = lead1 ? p1.displayName : (lead2 ? p2.displayName : "");
    const pending = D.getPendingCount();
    const champs = board?.champions || [];
    const events = board?.recentEvents || [];
    const curMonthLabel = formatMonthLabel(board?.periods?.monthKey || todayISO().slice(0, 7));

    // Carrera del Mes Actual para la vitrina Salón de la Fama
    const m1 = Number(p1.xpMonth || 0);
    const m2 = Number(p2.xpMonth || 0);
    const mSum = Math.max(1, m1 + m2);
    const mPct1 = m1 === 0 && m2 === 0 ? 50 : Math.round((100 * m1) / mSum);
    const mPct2 = 100 - mPct1;
    const mLead = m1 > m2 ? p1.displayName : (m2 > m1 ? p2.displayName : "");
    const mDiff = Math.abs(m1 - m2);

    return `
      <section id="duel-section" class="card duel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <h3 style="margin:0;font-size:16px">⚔️ Duelo: ${escHtml(p1.displayName)} vs ${escHtml(p2.displayName)}</h3>
            <div style="font-size:11px;color:var(--text-sec);margin-top:2px">
              ${configured ? `Sala <strong>${escHtml(cfg.roomCode)}</strong> · ${mode === "day" ? "Ranking de Hoy" : "Ranking Semanal"}${pending ? ` · ⏳ ${pending} pendiente(s)` : ""}` : "Conecta tu Cloudflare Worker gratuito para activar el ranking en vivo"}
            </div>
          </div>
          ${configured ? `<button id="btn-duel-refresh" class="btn-ghost" style="padding:6px 10px" type="button" title="Actualizar ahora">🔄</button>` : ""}
        </div>

        <div class="duel-mode-tabs duel-mode-two">
          <button class="duel-mode-btn ${mode === "day" ? "active" : ""}" data-duel-mode="day" type="button">☀️ Hoy (En Vivo)</button>
          <button class="duel-mode-btn ${mode === "week" ? "active" : ""}" data-duel-mode="week" type="button">📅 Semanal</button>
        </div>

        <div class="duel-vs-grid">
          <div class="duel-player-box ${lead1 ? "leader" : ""}">
            ${lead1 ? `<div class="duel-crown">👑</div>` : ""}
            <div class="duel-avatar">${escHtml(p1.avatar || "🐶")}</div>
            <div class="duel-name">${escHtml(p1.displayName)}${cfg.slot === "p1" ? " (Tú)" : ""}</div>
            <div class="duel-xp-big">${s1} XP</div>
            <div class="duel-meta-mini">🎯 ${p1.avgAccuracy}% · 💎 ${p1.perfectMonth}<br/>🔥 ${p1.streakDays}d · ${p1.pushDevices > 0 ? "🔔 ON" : "🔕 OFF"}</div>
          </div>
          <div class="duel-vs-badge">VS</div>
          <div class="duel-player-box ${lead2 ? "leader" : ""}">
            ${lead2 ? `<div class="duel-crown">👑</div>` : ""}
            <div class="duel-avatar">${escHtml(p2.avatar || "✨")}</div>
            <div class="duel-name">${escHtml(p2.displayName)}${cfg.slot === "p2" ? " (Tú)" : ""}</div>
            <div class="duel-xp-big">${s2} XP</div>
            <div class="duel-meta-mini">🎯 ${p2.avgAccuracy}% · 💎 ${p2.perfectMonth}<br/>🔥 ${p2.streakDays}d · ${p2.pushDevices > 0 ? "🔔 ON" : "🔕 OFF"}</div>
          </div>
        </div>

        <div class="duel-tug-bar" aria-hidden="true">
          <div class="duel-tug-p1" style="width:${pct1}%"></div>
          <div class="duel-tug-p2" style="width:${pct2}%"></div>
        </div>
        <div class="duel-gap-line">
          ${diff === 0
            ? (mode === "day" ? "🤝 Empate hoy · ¡El próximo nivel toma el #1 del día!" : "🤝 Empate semanal · ¡El próximo nivel define la semana!")
            : `👑 ${escHtml(leaderName)} va #1 ${mode === "day" ? "hoy" : "esta semana"} (+${diff} XP)`}
        </div>

        <!-- Notificaciones iPhone + Invitación -->
        ${configured ? `
          <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:12px">
            <button id="btn-duel-push" class="btn-3d green" type="button">🔔 Activar notificaciones iPhone</button>
            <button id="btn-duel-push-test" class="btn-ghost" type="button" title="Enviar notificación de prueba">🧪 Probar</button>
          </div>
          <div id="duel-push-status" style="font-size:11.5px;color:var(--text-sec);margin-top:6px"></div>
          <div style="display:flex;gap:8px;margin-top:8px">
            <button id="btn-duel-invite" class="btn-ghost" style="flex:1" type="button">📲 Copiar enlace para ${cfg.slot === "p1" ? escHtml(p2.displayName) : escHtml(p1.displayName)}</button>
            <button id="btn-champ-preview" class="btn-ghost" type="button" title="Ver animación de campeón del mes">🏆 Demo Campeón</button>
          </div>
        ` : `
          <div style="display:flex;justify-content:flex-end;margin-top:10px">
            <button id="btn-champ-preview" class="btn-ghost" type="button">🏆 Vista previa animación Campeón del Mes</button>
          </div>
        `}

        <!-- SALÓN DE LA FAMA · CAMPEONES DEL MES (MENSUAL) -->
        <div class="hall-of-fame-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
            <strong style="font-size:13px;color:#FDE047">🏛️ Salón de la Fama · Campeones del Mes</strong>
            <span class="hof-badge">🗓️ ${escHtml(curMonthLabel)}</span>
          </div>

          <!-- Carrera Mensual en Curso -->
          <div class="hof-current-race">
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800">
              <span>${m1 > m2 ? "👑 " : ""}${escHtml(p1.displayName)}: <span style="color:#FDE047">${m1} XP</span> <span style="font-size:10.5px;color:var(--text-sec)">(💎${p1.perfectMonth})</span></span>
              <span>${m2 > m1 ? "👑 " : ""}${escHtml(p2.displayName)}: <span style="color:#38BDF8">${m2} XP</span> <span style="font-size:10.5px;color:var(--text-sec)">(💎${p2.perfectMonth})</span></span>
            </div>
            <div class="duel-tug-bar" style="height:8px;margin:7px 0 5px">
              <div class="duel-tug-p1" style="width:${mPct1}%"></div>
              <div class="duel-tug-p2" style="width:${mPct2}%"></div>
            </div>
            <div style="font-size:11px;color:#FEF08A;text-align:center;font-weight:700">
              ${mDiff === 0
                ? "✨ Trofeo del mes en juego · ¡Empate mensual!"
                : `🏆 ${escHtml(mLead)} va camino al título de ${escHtml(curMonthLabel)} (+${mDiff} XP)`}
            </div>
          </div>

          <!-- Placas de Campeones Históricos por Mes -->
          ${champs.length ? `
            <div class="hof-plaques">
              ${champs.slice(0, 12).map((c, idx) => `
                <div class="champ-history-row">
                  <div style="display:flex;align-items:center;gap:9px;min-width:0">
                    <span class="hof-medal">🏆</span>
                    <div style="min-width:0">
                      <div style="font-weight:900;color:#FEF08A;font-size:12.5px">👑 ${escHtml(c.winner_name)} · ${escHtml(formatMonthLabel(c.month_key))}</div>
                      <div style="font-size:11px;color:var(--text-sec)">${escHtml(c.p1_name)} ${c.p1_xp} XP (💎${c.p1_perfect || 0}) vs ${escHtml(c.p2_name)} ${c.p2_xp} XP (💎${c.p2_perfect || 0})</div>
                    </div>
                  </div>
                  <button class="btn-ghost" style="padding:5px 9px;font-size:11px;flex-shrink:0" data-replay-champ="${idx}" type="button">▶ Ver</button>
                </div>
              `).join("")}
            </div>
          ` : `
            <div class="hof-empty-plaque">
              ✨ Al cerrar <strong>${escHtml(curMonthLabel)}</strong> se grabará aquí la primera placa oficial de Campeón del Mes con su animación.
            </div>
          `}
        </div>

        <!-- Actividad reciente -->
        ${events.length ? `
          <div class="duel-feed">
            <strong style="font-size:12px;color:var(--text-sec)">⚡ Últimas jugadas del duelo</strong>
            ${events.slice(0, 6).map((ev) => {
              const who = ev.slot === "p2" ? p2.displayName : p1.displayName;
              const perfTag = ev.perfect_run ? " 💎" : "";
              return `
                <div class="duel-feed-item">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><strong>${escHtml(who)}</strong> · ${escHtml(ev.lesson_title || ev.source)}${perfTag}</span>
                  <span style="font-weight:900;color:${ev.xp_awarded > 0 ? "#4ADE80" : "var(--text-muted)"};white-space:nowrap">+${ev.xp_awarded} XP</span>
                </div>
              `;
            }).join("")}
          </div>
        ` : ""}

        <!-- Configuración de Sala (colapsable si ya está conectada) -->
        <details ${configured ? "" : "open"} style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border)">
          <summary style="font-size:12.5px;font-weight:800;cursor:pointer;color:var(--text-sec)">⚙️ Configurar sala Cloudflare Worker</summary>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <button id="duel-pick-p1" class="lang-seg-btn ${cfg.slot === "p1" ? "active-pt" : ""}" style="justify-content:center" type="button">🐶 Soy Cristian</button>
              <button id="duel-pick-p2" class="lang-seg-btn ${cfg.slot === "p2" ? "active-en" : ""}" style="justify-content:center" type="button">✨ Soy Jenni</button>
            </div>
            <input id="duel-worker-url" class="pt-input" style="padding:10px;font-size:13px" placeholder="URL Worker: https://crisfala-duel.tu-usuario.workers.dev" value="${escHtml(cfg.workerUrl)}" autocomplete="off" />
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input id="duel-room-code" class="pt-input" style="padding:10px;font-size:13px" placeholder="Código sala (ej. CRISJENNI)" value="${escHtml(cfg.roomCode)}" autocomplete="off" />
              <input id="duel-room-pin" type="password" class="pt-input" style="padding:10px;font-size:13px" placeholder="PIN (4+ dígitos)" value="${escHtml(cfg.pin)}" autocomplete="off" />
            </div>
            <button id="btn-duel-connect" class="btn-3d full" type="button">🚀 Conectar / Crear Sala</button>
            <div id="duel-connect-status" style="font-size:11.5px;color:var(--text-sec)"></div>
          </div>
        </details>
      </section>
    `;
  }

  function bindDuelProfileEvents(container) {
    const D = window.CrisFalaDuel;
    if (!D) return;
    let selectedSlot = D.getConfig().slot || "p1";

    container.querySelectorAll("[data-duel-mode]").forEach((btn) => {
      btn.onclick = () => {
        D.saveConfig({ mode: btn.dataset.duelMode });
        renderProfileView(container);
      };
    });

    const p1Btn = document.getElementById("duel-pick-p1");
    const p2Btn = document.getElementById("duel-pick-p2");
    if (p1Btn && p2Btn) {
      p1Btn.onclick = () => {
        selectedSlot = "p1";
        p1Btn.classList.add("active-pt");
        p2Btn.classList.remove("active-en");
      };
      p2Btn.onclick = () => {
        selectedSlot = "p2";
        p2Btn.classList.add("active-en");
        p1Btn.classList.remove("active-pt");
      };
    }

    document.getElementById("btn-duel-connect")?.addEventListener("click", async () => {
      const workerUrl = document.getElementById("duel-worker-url")?.value.trim() || "";
      const roomCode = document.getElementById("duel-room-code")?.value.trim() || "";
      const pin = document.getElementById("duel-room-pin")?.value.trim() || "";
      const st = document.getElementById("duel-connect-status");
      if (!workerUrl || !roomCode || pin.length < 4) {
        if (st) { st.textContent = "⚠️ Completa URL del Worker, código de sala y PIN (mín. 4 dígitos)."; st.style.color = "var(--gold-bright)"; }
        return;
      }
      if (st) { st.textContent = "⏳ Conectando con Cloudflare Worker..."; st.style.color = "var(--cyan)"; }
      try {
        const displayName = selectedSlot === "p2" ? "Jenni" : "Cristian";
        const partnerName = selectedSlot === "p2" ? "Cristian" : "Jenni";
        const joinRes = await D.joinRoom({
          workerUrl,
          roomCode,
          pin,
          slot: selectedSlot,
          displayName,
          partnerName,
          avatar: selectedSlot === "p2" ? "✨" : "🐶"
        });
        progress.usuario = displayName;
        saveProgress();
        await syncLocalTodayXpIfNeeded(joinRes.board);
        showToast(`✅ ¡Conectado como ${displayName}!`);
        renderProfileView(container);
      } catch (err) {
        if (st) { st.textContent = `❌ ${err.message}`; st.style.color = "var(--error)"; }
      }
    });

    document.getElementById("btn-duel-refresh")?.addEventListener("click", async () => {
      showToast("🔄 Actualizando marcador...");
      try {
        const b = await D.fetchBoard(false);
        renderProfileView(container);
        maybeShowMonthlyChampion(b);
      } catch (err) {
        showToast(`⚠️ ${err.message}`);
      }
    });

    document.getElementById("btn-duel-push")?.addEventListener("click", async () => {
      const st = document.getElementById("duel-push-status");
      if (st) { st.textContent = "⏳ Activando notificaciones en este iPhone..."; st.style.color = "var(--cyan)"; }
      try {
        await D.subscribeWebPush();
        if (st) { st.textContent = "✅ ¡Notificaciones activas! Te avisaremos al instante si te quitan el #1."; st.style.color = "var(--success)"; }
        showToast("🔔 Notificaciones activadas");
      } catch (err) {
        if (st) { st.textContent = `⚠️ ${err.message}`; st.style.color = "var(--gold-bright)"; }
      }
    });

    document.getElementById("btn-duel-push-test")?.addEventListener("click", async () => {
      const st = document.getElementById("duel-push-status");
      if (st) { st.textContent = "⏳ Enviando notificación de prueba..."; st.style.color = "var(--cyan)"; }
      try {
        const res = await D.sendTestPush();
        if (res.ok) {
          if (st) { st.textContent = "✅ Notificación enviada a tu iPhone. ¡Revísala arriba!"; st.style.color = "var(--success)"; }
        } else {
          if (st) { st.textContent = `⚠️ ${res.error || "Primero pulsa Activar notificaciones."}`; st.style.color = "var(--gold-bright)"; }
        }
      } catch (err) {
        if (st) { st.textContent = `⚠️ ${err.message}`; st.style.color = "var(--error)"; }
      }
    });

    document.getElementById("btn-duel-invite")?.addEventListener("click", async () => {
      const link = D.buildInviteUrl();
      try {
        await navigator.clipboard.writeText(link);
        showToast("📲 Enlace copiado · Compártelo por WhatsApp");
      } catch (_) {
        window.prompt("Copia este enlace y envíaselo a Jenni:", link);
      }
    });

    document.getElementById("btn-champ-preview")?.addEventListener("click", () => {
      const board = D.getCachedBoard();
      const players = board?.players || [];
      const p1 = players.find((x) => x.slot === "p1") || { displayName: "Cristian", xpMonth: 620, perfectMonth: 5 };
      const p2 = players.find((x) => x.slot === "p2") || { displayName: "Jenni", xpMonth: 590, perfectMonth: 4 };
      const s1 = Number(p1.xpMonth || 0) || 620;
      const s2 = Number(p2.xpMonth || 0) || 590;
      const winnerSlot = s1 >= s2 ? "p1" : "p2";
      openChampionCeremonyModal(
        {
          month_key: board?.periods?.monthKey || todayISO().slice(0, 7),
          winner_slot: winnerSlot,
          winner_name: winnerSlot === "p1" ? p1.displayName : p2.displayName,
          p1_name: p1.displayName,
          p2_name: p2.displayName,
          p1_xp: s1,
          p2_xp: s2,
          p1_perfect: Number(p1.perfectMonth || 0) || 5,
          p2_perfect: Number(p2.perfectMonth || 0) || 4
        },
        { isPreview: true }
      );
    });

    const cachedChamps = D.getCachedBoard()?.champions || [];
    container.querySelectorAll("[data-replay-champ]").forEach((btn) => {
      btn.onclick = () => {
        const c = cachedChamps[Number(btn.dataset.replayChamp)];
        if (c) openChampionCeremonyModal(c, { isPreview: false });
      };
    });
  }

  // ==================== TAB 5: PERFIL + DUELO + GEMINI API KEY PRIVADA ====================
  function renderProfileView(container) {
    const lg = currentLeague();
    const lgIdx = LEAGUES.indexOf(lg);
    const nextLg = LEAGUES[lgIdx + 1] || null;
    const lgPct = nextLg
      ? Math.min(100, Math.round((100 * (progress.xp - lg.minXp)) / Math.max(1, nextLg.minXp - lg.minXp)))
      : 100;
    const acc = progress.totalEjercicios > 0 ? Math.round((100 * progress.totalAciertos) / progress.totalEjercicios) : 100;
    const savedKey = getApiKey();
    const masked = savedKey ? `${savedKey.slice(0, 6)}••••••••${savedKey.slice(-4)}` : "No configurada aún";

    container.innerHTML = `
      ${renderDuelProfileHtml()}

      <div class="stats-grid">
        <div class="stat-tile"><div class="stat-lbl">🔥 RACHA</div><div class="stat-val" style="color:#FB923C">${progress.rachaDias} días</div></div>
        <div class="stat-tile"><div class="stat-lbl">⚡ XP TOTAL</div><div class="stat-val" style="color:var(--cyan)">${progress.xp}</div></div>
        <div class="stat-tile"><div class="stat-lbl">🎯 PRECISIÓN</div><div class="stat-val" style="color:var(--success)">${acc}%</div></div>
        <div class="stat-tile"><div class="stat-lbl">${lg.icon} LIGA</div><div class="stat-val" style="color:${lg.color};font-size:17px">${lg.name}</div></div>
      </div>

      <!-- Tarjeta Segura de API Key para iPhone -->
      <section class="card" style="border-color:var(--accent-border)">
        <h3 style="margin:0 0 6px;font-size:15px">🔑 Clave API de Gemini (Privada en tu dispositivo)</h3>
        <p style="margin:0 0 10px;font-size:12px;color:var(--text-sec);line-height:1.45">
          Para proteger tu cuenta, el código público en GitHub <strong>no contiene ninguna clave</strong>. Pégala aquí manualmente: se guarda únicamente en la memoria local de este dispositivo para habilitar las llamadas con <strong>${profHandle()}</strong>.
        </p>
        <div style="font-size:12px;margin-bottom:9px;color:${savedKey ? "var(--success)" : "var(--gold-bright)"}">
          Estado actual: <strong>${escHtml(masked)}</strong>
        </div>
        <div class="input-with-action">
          <input id="api-key-input" type="password" class="pt-input" style="padding:11px 44px 11px 13px;font-size:14px" placeholder="Pega tu clave AIza... aquí" value="" autocomplete="off" />
          <button id="btn-toggle-key-vis" class="input-eye-btn" type="button" title="Mostrar u ocultar clave" aria-label="Mostrar u ocultar clave">👁️</button>
        </div>
        <div id="api-test-status" style="font-size:12px;margin-top:8px;color:var(--text-sec)"></div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button id="btn-save-key" class="btn-3d" style="flex:1" type="button">💾 Guardar</button>
          <button id="btn-test-key" class="btn-3d green" type="button">🧪 Probar</button>
          <button id="btn-clear-key" class="btn-ghost" type="button" title="Eliminar clave">🗑️</button>
        </div>
      </section>

      <!-- Repaso Inteligente y Recarga de Corazones -->
      <section class="card">
        <h3 style="margin:0 0 6px;font-size:15px">🔁 Repaso Inteligente & Corazones</h3>
        <p style="margin:0 0 12px;font-size:12px;color:var(--text-sec)">
          Errores acumulados por reforzar: <strong>${Object.keys(progress.erroresFrecuentes).length}</strong> · Corazones: <strong>❤️ ${progress.corazones}/5</strong>${progress.corazones < 5 ? ` · Próximo en ~${minutesUntilNextHeart()} min` : " (llenos)"}
        </p>
        <button id="btn-start-review" class="btn-3d green full" type="button">❤️ Practicar Repaso (+2 Corazones)</button>
      </section>

      <!-- Ajustes, Meta Diaria, Respaldo & Ligas -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:14px;font-weight:700">🔔 Efectos de sonido</span>
          <button id="btn-toggle-sfx" class="btn-ghost" type="button">${progress.sfxEnabled ? "Activados ✓" : "Silenciados"}</button>
        </div>

        <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <span style="font-size:13px;font-weight:700">🎯 Meta diaria de XP</span>
            <span style="font-size:11.5px;color:var(--gold-bright);font-weight:800">${progress.metaDiaria || 50} XP/día</span>
          </div>
          <div class="goal-pills-grid">
            ${[30, 50, 100, 150].map((g) => `<button class="btn-ghost ${(progress.metaDiaria || 50) === g ? "accent-btn" : ""}" data-goal-xp="${g}" type="button">${g} XP</button>`).join("")}
          </div>
        </div>

        <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border)">
          <div style="font-size:13px;font-weight:700;margin-bottom:8px">💾 Respaldo de progreso (180 niveles)</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button id="btn-export-prog" class="btn-ghost" type="button">📤 Copiar respaldo</button>
            <button id="btn-import-prog" class="btn-ghost" type="button">📥 Restaurar</button>
          </div>
        </div>

        <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border)">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px">
            <strong style="font-size:13px">🏆 Escalera de Ligas</strong>
            <span style="font-size:11px;color:var(--text-sec)">${nextLg ? `Faltan ${Math.max(0, nextLg.minXp - progress.xp)} XP para ${nextLg.icon} ${nextLg.name}` : "👑 ¡Liga máxima alcanzada!"}</span>
          </div>
          <div class="progress-track" style="margin:6px 0 10px"><div class="progress-fill" style="width:${lgPct}%"></div></div>
          ${LEAGUES.map((l) => `
            <div class="league-row ${l.name === lg.name ? "current" : ""}" style="color:${progress.xp >= l.minXp ? l.color : "var(--text-muted)"}">
              <span>${l.icon} ${l.name}</span>
              <span>Desde ${l.minXp} XP ${progress.xp >= l.minXp ? "✓" : ""}</span>
            </div>
          `).join("")}
        </div>
      </section>
    `;

    bindDuelProfileEvents(container);

    document.getElementById("btn-toggle-key-vis").onclick = () => {
      const inp = document.getElementById("api-key-input");
      const btn = document.getElementById("btn-toggle-key-vis");
      if (!inp || !btn) return;
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      btn.textContent = show ? "🙈" : "👁️";
    };

    document.getElementById("btn-save-key").onclick = async () => {
      const val = document.getElementById("api-key-input").value.trim();
      if (!val) { showToast("⚠️ Pega tu clave primero"); return; }
      setApiKey(val);
      showToast("✅ Clave guardada. Probando conexión...");
      renderProfileView(container);
      const st = document.getElementById("api-test-status");
      if (st) {
        st.textContent = "⏳ Probando conexión con Gemini...";
        const res = await testGeminiApiKey();
        if (st) {
          st.textContent = res.msg;
          st.style.color = res.ok ? "var(--success)" : "var(--error)";
        }
      }
    };
    document.getElementById("btn-test-key").onclick = async () => {
      const st = document.getElementById("api-test-status");
      if (st) { st.textContent = "⏳ Probando conexión con Gemini..."; st.style.color = "var(--cyan)"; }
      const res = await testGeminiApiKey();
      if (st) { st.textContent = res.msg; st.style.color = res.ok ? "var(--success)" : "var(--error)"; }
    };
    document.getElementById("btn-clear-key").onclick = () => {
      setApiKey("");
      showToast("🗑️ Clave eliminada de este dispositivo");
      renderProfileView(container);
    };
    document.getElementById("btn-start-review").onclick = () => startSmartReview();
    document.getElementById("btn-toggle-sfx").onclick = () => {
      progress.sfxEnabled = !progress.sfxEnabled;
      saveProgress();
      renderProfileView(container);
    };
    container.querySelectorAll("[data-goal-xp]").forEach((btn) => {
      btn.onclick = () => {
        progress.metaDiaria = Number(btn.dataset.goalXp) || 50;
        saveProgress();
        showToast(`🎯 Meta diaria ajustada a ${progress.metaDiaria} XP`);
        renderProfileView(container);
      };
    });
    document.getElementById("btn-export-prog")?.addEventListener("click", async () => {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(progress))));
      try {
        await navigator.clipboard.writeText(encoded);
        showToast("📤 Código de respaldo copiado al portapapeles");
      } catch (_) {
        window.prompt("Copia y guarda tu código de respaldo:", encoded);
      }
    });
    document.getElementById("btn-import-prog")?.addEventListener("click", () => {
      const raw = window.prompt("Pega aquí tu código de respaldo de CrisFala:");
      if (!raw || !raw.trim()) return;
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(raw.trim()))));
        if (!parsed || typeof parsed !== "object" || typeof parsed.xp !== "number") {
          throw new Error("Formato inválido");
        }
        progress = { ...defaultProgress(), ...parsed };
        refreshDailyAndHearts(progress);
        saveProgress();
        showToast("✅ Progreso restaurado correctamente");
        renderProfileView(container);
      } catch (_) {
        showToast("❌ Código de respaldo inválido");
      }
    });
  }

  function startSmartReview() {
    const allEx = [];
    const byId = {};
    for (const { lesson } of allLessonsFlat()) {
      for (const ex of lesson.ejercicios) {
        allEx.push(ex);
        byId[ex.id] = ex;
      }
    }
    const errIds = Object.keys(progress.erroresFrecuentes);
    const chosen = errIds.map((id) => byId[id]).filter(Boolean).slice(0, 5);
    while (chosen.length < 5 && allEx.length) {
      const pick = allEx[Math.floor(Math.random() * allEx.length)];
      if (!chosen.some((x) => x.id === pick.id)) chosen.push(pick);
    }
    startLesson({ id: "__review__", titulo: "Repaso Inteligente", xp_recompensa: 20, ejercicios: chosen }, true);
  }

  // ==================== FULLSCREEN LESSON PLAYER (5 TIPOS) ====================
  function startLesson(lesson, practiceMode = false) {
    refreshDailyAndHearts();
    if (!practiceMode && progress.corazones <= 0) {
      showToast("💔 Sin corazones. ¡Haz un Repaso en Perfil para recargar!");
      showTab("perfil");
      return;
    }
    lessonSession = {
      lesson,
      practiceMode,
      sessionEventId: window.CrisFalaDuel ? window.CrisFalaDuel.genEventId() : `ev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      queue: [...lesson.ejercicios],
      initialTotal: lesson.ejercicios.length,
      completed: 0,
      correctFirst: 0,
      errorsCount: 0,
      skippedSpeaking: 0,
      combo: 0,
      maxCombo: 0,
      baseXp: 0,
      comboXp: 0,
      retryXp: 0,
      penaltyXp: 0,
      xpEarned: 0,
      requeued: new Set(),
      startTs: Date.now(),
      checked: false,
      selectedOpt: null,
      wbPool: [],
      wbChosen: [],
      matchState: null,
      speakRes: null
    };
    document.getElementById("overlay-screen").classList.remove("hidden");
    renderCurrentExercise();
  }

  function closeLesson() {
    cancelAutoSpeak();
    stopRecognition(true);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    lessonSession = null;
    document.getElementById("overlay-screen").classList.add("hidden");
    showTab(activeTab);
  }

  function renderCurrentExercise() {
    const s = lessonSession;
    if (!s) return;
    if (!s.queue.length) {
      renderVictoryScreen();
      return;
    }

    const ex = s.queue[0];
    s.checked = false;
    s.selectedOpt = null;
    s.wbChosen = [];
    s.matchState = null;
    s.speakRes = null;

    const pct = Math.min(100, Math.round((100 * s.completed) / Math.max(1, s.initialTotal)));
    const langUp = isEn() ? "INGLÉS" : "PORTUGUÉS";
    const badgeMap = {
      opcion_multiple: "ELIGE LA TRADUCCIÓN CORRECTA",
      banco_palabras: `ARMA LA FRASE EN ${langUp}`,
      parejas: `UNE ${langUp} CON ESPAÑOL`,
      hablar: "🎙️ PRONUNCIACIÓN CON MICRÓFONO",
      escucha_escribe: "🎧 ESCUCHA Y ESCRIBE",
      escribir: `✍️ ESCRIBE EN ${langUp}`
    };
    const isRetry = s.requeued.has(ex.id);
    const badge = (isRetry ? "🔁 INTÉNTALO DE NUEVO · " : "") + (badgeMap[ex.tipo] || "EJERCICIO");

    const promptMain = ex.tipo === "escucha_escribe"
      ? `🎧 Escucha el audio en ${langShort()}`
      : ex.tipo === "parejas"
        ? `Toca cada pareja ${langShort()} ↔ español`
        : (ex.texto_origen || "");

    const ov = document.getElementById("overlay-screen");
    ov.innerHTML = `
      <div class="lesson-header">
        <button id="ex-close" class="close-circle" type="button" aria-label="Salir de la lección">✕</button>
        <div class="progress-track" style="flex:1;margin:0;height:12px">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        ${s.combo >= 2 ? `<span class="combo-pill">🔥 x${s.combo}</span>` : ""}
        <span id="ex-hearts" style="font-size:14px;font-weight:900;color:#FB7185">${s.practiceMode ? "♾️" : `❤️ ${progress.corazones}`}</span>
      </div>

      <div class="lesson-body">
        <div class="ex-badge ${isRetry ? "retry" : ""}">${badge}</div>
        <h2 class="ex-question">${escHtml(ex.instruccion)}</h2>

        <div class="prompt-bubble">
          ${renderMascotSVG(68, "idle", "ex-mascot")}
          <div style="flex:1;min-width:0">
            <div class="prompt-main">${escHtml(promptMain)}</div>
            ${ex.traduccion ? `<div class="prompt-sub">🇪🇸 ${escHtml(ex.traduccion)}</div>` : ""}
            ${ex.fonetica ? `<div class="prompt-phonetic">🗣️ ${escHtml(ex.fonetica)}</div>` : ""}
            ${ex.audio_pt ? `
              <div class="audio-btns">
                <button id="ex-play" class="btn-ghost accent-btn" type="button">🔊 Escuchar</button>
                <button id="ex-slow" class="btn-ghost" type="button">🐢 Lento</button>
              </div>
            ` : ""}
          </div>
        </div>

        <div id="ex-area"></div>
      </div>

      <div id="ex-footer" class="lesson-footer">
        <div class="footer-row">
          <button id="ex-skip" class="btn-ghost" style="min-width:110px" type="button">${ex.tipo === "hablar" ? "🔇 No puedo hablar" : "Saltar"}</button>
          <button id="ex-check" class="btn-3d" style="flex:1" type="button" disabled>COMPROBAR</button>
        </div>
      </div>
    `;

    document.getElementById("ex-close").onclick = closeLesson;
    if (ex.audio_pt) {
      document.getElementById("ex-play").onclick = () => {
        stopRecognition(true);
        speakPt(ex.audio_pt, false, (sp) => setMascotState("ex-mascot", sp ? "speaking" : "idle"));
      };
      document.getElementById("ex-slow").onclick = () => {
        stopRecognition(true);
        speakPt(ex.audio_pt, true, (sp) => setMascotState("ex-mascot", sp ? "speaking" : "idle"));
      };
    }
    document.getElementById("ex-skip").onclick = () => {
      cancelAutoSpeak();
      if (ex.tipo === "hablar") {
        stopRecognition(true);
        s.completed++;
        s.skippedSpeaking += 1;
        s.combo = 0;
        s.queue.shift();
        renderCurrentExercise();
      } else {
        applyLessonResult(false, false, true);
      }
    };
    document.getElementById("ex-check").onclick = () => checkCurrentAnswer();

    const area = document.getElementById("ex-area");
    if (ex.tipo === "opcion_multiple") mountMultipleChoice(area, ex);
    else if (ex.tipo === "banco_palabras") mountWordBank(area, ex);
    else if (ex.tipo === "parejas") mountMatchPairs(area, ex);
    else if (ex.tipo === "hablar") mountSpeakingEx(area, ex);
    else mountTextInput(area, ex);

    cancelAutoSpeak();
    if ((ex.tipo === "escucha_escribe" || ex.tipo === "hablar") && ex.audio_pt) {
      pendingAutoSpeakTimer = setTimeout(() => {
        pendingAutoSpeakTimer = null;
        if (activeMicSession) return;
        speakPt(ex.audio_pt, false, (sp) => setMascotState("ex-mascot", sp ? "speaking" : "idle"));
      }, 220);
    }
  }

  function setCheckEnabled(on) {
    const b = document.getElementById("ex-check");
    if (b) b.disabled = !on;
  }

  function mountMultipleChoice(area, ex) {
    area.innerHTML = `<div class="opt-list">${(ex.opciones || []).map((o, i) => `
      <button class="opt-card" data-opt-idx="${i}">${escHtml(o)}</button>
    `).join("")}</div>`;
    area.querySelectorAll("[data-opt-idx]").forEach((btn) => {
      btn.onclick = () => {
        if (lessonSession.checked) return;
        playSfx("tap");
        const val = ex.opciones[Number(btn.dataset.optIdx)];
        lessonSession.selectedOpt = val;
        area.querySelectorAll(".opt-card").forEach((c) => c.classList.remove("selected"));
        btn.classList.add("selected");
        setCheckEnabled(true);
      };
    });
  }

  function mountWordBank(area, ex) {
    const shuffled = [...(ex.palabras || [])].sort(() => Math.random() - 0.5);
    lessonSession.wbPool = shuffled;
    lessonSession.wbChosen = [];
    area.innerHTML = `<div id="wb-tray" class="wb-tray"></div><div id="wb-pool" class="wb-pool"></div>`;

    const redraw = () => {
      const tray = document.getElementById("wb-tray");
      const pool = document.getElementById("wb-pool");
      const usedIdx = new Set(lessonSession.wbChosen.map((x) => x.idx));
      tray.innerHTML = lessonSession.wbChosen.length
        ? lessonSession.wbChosen.map((x, pos) => `<button class="wb-pill chosen" data-rm="${pos}">${escHtml(x.word)}</button>`).join("")
        : `<span style="font-size:13px;color:var(--text-muted);margin:auto">Toca las palabras abajo para armar la frase...</span>`;
      pool.innerHTML = lessonSession.wbPool.map((w, i) => `<button class="wb-pill ${usedIdx.has(i) ? "used" : ""}" data-add="${i}">${escHtml(w)}</button>`).join("");
      tray.querySelectorAll("[data-rm]").forEach((b) => {
        b.onclick = () => { if (!lessonSession.checked) { playSfx("tap"); lessonSession.wbChosen.splice(Number(b.dataset.rm), 1); redraw(); } };
      });
      pool.querySelectorAll("[data-add]").forEach((b) => {
        b.onclick = () => { if (!lessonSession.checked) { playSfx("tap"); const i = Number(b.dataset.add); lessonSession.wbChosen.push({ idx: i, word: lessonSession.wbPool[i] }); redraw(); } };
      });
      setCheckEnabled(lessonSession.wbChosen.length > 0);
    };
    redraw();
  }

  function mountMatchPairs(area, ex) {
    const pairs = ex.parejas || [];
    const lookup = Object.fromEntries(pairs.map((p) => [p.pt, p.es]));
    const left = pairs.map((p) => p.pt).sort(() => Math.random() - 0.5);
    const right = pairs.map((p) => p.es).sort(() => Math.random() - 0.5);
    lessonSession.matchState = { lookup, selL: null, selR: null, matchedL: new Set(), matchedR: new Set() };

    area.innerHTML = `
      <div class="match-grid">
        <div class="match-col" id="m-left">${left.map((t) => `<button class="match-btn" data-side="L" data-val="${escHtml(t)}">${escHtml(t)}</button>`).join("")}</div>
        <div class="match-col" id="m-right">${right.map((t) => `<button class="match-btn" data-side="R" data-val="${escHtml(t)}">${escHtml(t)}</button>`).join("")}</div>
      </div>
    `;

    area.querySelectorAll(".match-btn").forEach((btn) => {
      btn.onclick = () => {
        if (lessonSession.checked) return;
        const ms = lessonSession.matchState;
        const side = btn.dataset.side;
        const val = btn.dataset.val;
        if (side === "L") { ms.selL = val; speakPt(val, false); }
        else { ms.selR = val; playSfx("tap"); }

        area.querySelectorAll(".match-btn").forEach((b) => {
          b.classList.toggle("sel", (b.dataset.side === "L" && b.dataset.val === ms.selL) || (b.dataset.side === "R" && b.dataset.val === ms.selR));
        });

        if (ms.selL && ms.selR) {
          const pt = ms.selL, es = ms.selR;
          ms.selL = null; ms.selR = null;
          const bL = [...area.querySelectorAll('[data-side="L"]')].find((b) => b.dataset.val === pt);
          const bR = [...area.querySelectorAll('[data-side="R"]')].find((b) => b.dataset.val === es);
          if (ms.lookup[pt] === es) {
            playSfx("match");
            ms.matchedL.add(pt); ms.matchedR.add(es);
            bL?.classList.remove("sel"); bR?.classList.remove("sel");
            bL?.classList.add("matched"); bR?.classList.add("matched");
            if (ms.matchedL.size === Object.keys(ms.lookup).length) checkCurrentAnswer();
          } else {
            playSfx("wrong");
            setMascotState("ex-mascot", "sad");
            bL?.classList.add("wrong-flash"); bR?.classList.add("wrong-flash");
            setTimeout(() => { bL?.classList.remove("sel", "wrong-flash"); bR?.classList.remove("sel", "wrong-flash"); }, 420);
          }
        }
      };
    });
  }

  function mountSpeakingEx(area, ex) {
    area.innerHTML = `
      <div class="card" style="text-align:center">
        <div id="ex-wave" class="wave-box">
          ${Array.from({ length: 15 }, (_, i) => `<span class="wave-bar" style="animation-delay:${i * 0.05}s"></span>`).join("")}
        </div>
        <div id="ex-spk-status" style="font-size:13px;color:var(--text-sec)">Pulsa el botón y lee la frase en voz alta 🎙️</div>
        <div id="ex-spk-words" class="word-pills"></div>
        <button id="ex-spk-btn" class="btn-3d full" style="margin-top:12px" type="button">🎙️ PULSAR PARA HABLAR</button>
        <div id="ex-spk-fallback" class="hidden" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border)">
          <div style="font-size:11px;color:var(--text-sec);margin-bottom:6px">⌨️ Respaldo iPhone: toca aquí y usa el 🎙️ de tu teclado</div>
          <div style="display:flex;gap:6px">
            <input id="ex-spk-dict-in" class="pt-input" style="padding:9px 11px;font-size:14px" placeholder="Dicta con el teclado..." autocomplete="off" />
            <button id="ex-spk-dict-go" class="btn-ghost accent-btn" type="button">Evaluar</button>
          </div>
        </div>
      </div>
    `;
    let recording = false;
    const targetPhrase = ex.respuesta_correcta || ex.audio_pt;

    const evaluateSpoken = (spoken) => {
      const btn = document.getElementById("ex-spk-btn");
      const wave = document.getElementById("ex-wave");
      const st = document.getElementById("ex-spk-status");
      const words = document.getElementById("ex-spk-words");
      if (!btn || !wave || !st || !words || lessonSession?.checked) return;

      const res = scorePronunciation(targetPhrase, spoken);
      lessonSession.speakRes = res;
      words.innerHTML = res.wordResults.map(([w, ok]) => `<span class="w-pill ${ok ? "ok" : "bad"}">${escHtml(w)}</span>`).join("");
      if (res.passed) {
        wave.className = "wave-box success";
        st.textContent = `✅ ¡Genial! ${res.score}% · «${res.transcript}»`;
        st.style.color = "var(--success)";
        progress.pronunciacionesOk += 1;
        applyLessonResult(true, false, false);
      } else {
        // No disparar playSfx("wrong") aquí para no despertar AudioContext y bloquear el 2.º intento del micrófono en iOS
        wave.className = "wave-box error";
        st.textContent = `🔁 ${res.score}% · Escuché: «${res.transcript}» · Intenta de nuevo`;
        st.style.color = "var(--gold)";
        setMascotState("ex-mascot", "sad");
        btn.disabled = false;
        btn.textContent = "🎙️ INTENTAR DE NUEVO";
      }
    };

    document.getElementById("ex-spk-dict-go").onclick = () => {
      const val = (document.getElementById("ex-spk-dict-in")?.value || "").trim();
      if (val) evaluateSpoken(val);
    };
    document.getElementById("ex-spk-dict-in").onkeydown = (e) => {
      if (e.key === "Enter") {
        const val = e.target.value.trim();
        if (val) evaluateSpoken(val);
      }
    };

    document.getElementById("ex-spk-btn").onclick = () => {
      if (lessonSession.checked) return;
      const btn = document.getElementById("ex-spk-btn");
      const wave = document.getElementById("ex-wave");
      const st = document.getElementById("ex-spk-status");

      if (recording) {
        recording = false;
        btn.disabled = true;
        btn.textContent = "⏳ Evaluando...";
        const stopped = stopRecognition(false);
        if (!stopped && !lessonSession?.checked) {
          btn.disabled = false;
          btn.textContent = "🎙️ INTENTAR DE NUEVO";
          wave.className = "wave-box";
        }
        return;
      }
      recording = true;
      wave.className = "wave-box recording";
      st.textContent = "🎙️ Escuchando...";
      st.style.color = "var(--accent-glow)";
      btn.textContent = "⏹️ DETENER Y EVALUAR";

      startPtRecognition({
        expectedHint: targetPhrase,
        onInterim: (t) => { st.textContent = t.startsWith("🎙️") || t.startsWith("⏳") ? t : `🎙️ «${t}»`; },
        onFinal: (spoken) => {
          recording = false;
          btn.disabled = false;
          evaluateSpoken(spoken);
        },
        onError: (msg) => {
          recording = false;
          wave.className = "wave-box error";
          st.textContent = `⚠️ ${msg}`;
          st.style.color = "var(--error)";
          document.getElementById("ex-spk-fallback")?.classList.remove("hidden");
          btn.disabled = false;
          btn.textContent = "🎙️ INTENTAR DE NUEVO";
        }
      });
    };
  }

  function buildMaskedHint(answer, level) {
    const words = String(answer || "").trim().split(/\s+/).filter(Boolean);
    return words
      .map((w) => {
        const chars = [...w];
        if (chars.length <= 1) return w;
        const keep = level === 1 ? 1 : Math.max(2, Math.ceil(chars.length * 0.55));
        return chars
          .map((ch, idx) => (idx < keep || /[¿?¡!.,;:()'«»\-]/.test(ch) ? ch : "•"))
          .join("");
      })
      .join("   ");
  }

  function mountTextInput(area, ex) {
    const expected = String(ex?.respuesta_correcta || "").trim();
    const expWords = expected.split(/\s+/).filter(Boolean);
    const shuffledWords = [...expWords].sort(() => Math.random() - 0.5);
    let hintLevel = 0;

    const accents = isEn()
      ? ["'", "I'm", "don't", "can't", "it's", "you're", "I'll"]
      : ["ã", "õ", "ç", "á", "é", "ê", "í", "ó", "ô", "ú", "â"];

    area.innerHTML = `
      <div class="write-hint-toolbar">
        <span id="ex-write-live" class="write-live-pill">✍️ ${expWords.length} ${expWords.length === 1 ? "palabra" : "palabras"} · Sin tildes ni errores leves te cuenta bien</span>
        <button id="ex-hint-btn" class="btn-ghost write-hint-btn" type="button">💡 Pista (1/3)</button>
      </div>
      <div id="ex-hint-box" class="write-hint-box hidden"></div>
      <input id="ex-text" class="pt-input" placeholder="Escribe tu respuesta en ${langShort()}..." autocomplete="off" autocapitalize="sentences" />
      <div class="accent-bar">${accents.map((c) => `<button class="accent-key" data-ch="${c}" type="button">${c}</button>`).join("")}</div>
    `;

    const inp = document.getElementById("ex-text");
    const liveEl = document.getElementById("ex-write-live");
    const hintBtn = document.getElementById("ex-hint-btn");
    const hintBox = document.getElementById("ex-hint-box");

    const updateLiveMatch = () => {
      const val = inp.value.trim();
      setCheckEnabled(val.length > 0);
      if (!val || !expWords.length) {
        liveEl.textContent = `✍️ ${expWords.length} ${expWords.length === 1 ? "palabra" : "palabras"} · Tolerante a tildes y 1 letra`;
        liveEl.classList.remove("match-good");
        return;
      }
      const typedWords = normPt(val, false).split(" ").filter(Boolean);
      const targetPlainWords = expWords.map((w) => normPt(w, false)).filter(Boolean);
      let hits = 0;
      targetPlainWords.forEach((tw, idx) => {
        const uw = typedWords[idx] || "";
        if (uw && (uw === tw || (tw.length >= 4 && levenshteinDist(uw, tw) <= 1))) hits++;
      });
      if (hits > 0) {
        liveEl.textContent = `✨ ${hits}/${targetPlainWords.length} ${targetPlainWords.length === 1 ? "palabra coincide" : "palabras coinciden"}`;
        liveEl.classList.add("match-good");
      } else {
        liveEl.textContent = `✍️ ${expWords.length} ${expWords.length === 1 ? "palabra" : "palabras"} · Usa 💡 Pista si lo necesitas`;
        liveEl.classList.remove("match-good");
      }
    };

    const renderHint = () => {
      if (!expected || hintLevel === 0) return;
      hintBox.classList.remove("hidden");
      if (hintLevel === 1) {
        hintBox.innerHTML = `
          <div class="write-hint-title">💡 Pista 1 · Iniciales (${expWords.length} ${expWords.length === 1 ? "palabra" : "palabras"})</div>
          <div class="write-hint-mask">${escHtml(buildMaskedHint(expected, 1))}</div>
        `;
        hintBtn.textContent = "💡 Más pista (2/3)";
      } else if (hintLevel === 2) {
        hintBox.innerHTML = `
          <div class="write-hint-title">💡 Pista 2 · Letras clave</div>
          <div class="write-hint-mask">${escHtml(buildMaskedHint(expected, 2))}</div>
        `;
        hintBtn.textContent = "🧩 Ver palabras (3/3)";
        if (ex?.audio_pt) speakPt(ex.audio_pt, true);
      } else {
        hintBox.innerHTML = `
          <div class="write-hint-title">🧩 Pista 3 · Toca las palabras para armar la respuesta</div>
          <div class="write-hint-chips">
            ${shuffledWords.map((w, i) => `<button class="write-word-chip" data-hint-word="${i}" type="button">${escHtml(w)}</button>`).join("")}
          </div>
        `;
        hintBtn.textContent = "💡 Pista activa ✓";
        hintBtn.disabled = true;
        hintBox.querySelectorAll("[data-hint-word]").forEach((btn) => {
          btn.onclick = () => {
            if (lessonSession?.checked) return;
            playSfx("tap");
            const word = shuffledWords[Number(btn.dataset.hintWord)];
            const cur = inp.value.trim();
            inp.value = cur ? `${cur} ${word}` : word;
            btn.classList.add("used");
            inp.focus();
            updateLiveMatch();
          };
        });
      }
    };

    hintBtn.onclick = () => {
      if (lessonSession?.checked || hintLevel >= 3) return;
      playSfx("tap");
      hintLevel += 1;
      renderHint();
    };

    inp.oninput = updateLiveMatch;
    inp.onkeydown = (e) => { if (e.key === "Enter" && inp.value.trim()) checkCurrentAnswer(); };
    area.querySelectorAll("[data-ch]").forEach((b) => {
      b.onclick = () => {
        inp.value += b.dataset.ch;
        inp.focus();
        updateLiveMatch();
      };
    });
  }

  function checkCurrentAnswer() {
    const s = lessonSession;
    if (!s || s.checked) return;
    const ex = s.queue[0];
    let ok = false, accentWarn = false, typoWarn = false;

    if (ex.tipo === "opcion_multiple") ok = s.selectedOpt === ex.respuesta_correcta;
    else if (ex.tipo === "banco_palabras") ({ ok, accentWarn, typoWarn } = evaluateTextAnswer(s.wbChosen.map((x) => x.word).join(" "), ex));
    else if (ex.tipo === "parejas") ok = s.matchState && s.matchState.matchedL.size === Object.keys(s.matchState.lookup).length;
    else if (ex.tipo === "hablar") ok = Boolean(s.speakRes && s.speakRes.passed);
    else ({ ok, accentWarn, typoWarn } = evaluateTextAnswer(document.getElementById("ex-text")?.value || "", ex));

    applyLessonResult(ok, accentWarn, false, typoWarn);
  }

  function applyLessonResult(ok, accentWarn, skipped, typoWarn = false) {
    const s = lessonSession;
    const ex = s.queue[0];
    s.checked = true;
    progress.totalEjercicios += 1;

    if (ok) {
      progress.totalAciertos += 1;
      if (progress.erroresFrecuentes[ex.id]) {
        progress.erroresFrecuentes[ex.id] -= 1;
        if (progress.erroresFrecuentes[ex.id] <= 0) delete progress.erroresFrecuentes[ex.id];
      }
      s.completed += 1;
      const isFirstTry = !s.requeued.has(ex.id);
      if (isFirstTry) {
        s.correctFirst += 1;
        s.combo += 1;
        s.maxCombo = Math.max(s.maxCombo, s.combo);
        const comboBonus = s.combo >= 4 ? 8 : (s.combo === 3 ? 5 : (s.combo === 2 ? 2 : 0));
        s.baseXp += 10;
        s.comboXp += comboBonus;
        s.xpEarned += 10 + comboBonus;
      } else {
        // Reintento tras error: recompensa reducida (+3 XP) sin racha limpia
        s.retryXp += 3;
        s.xpEarned += 3;
      }
      playSfx("correct");
      setMascotState("ex-mascot", "happy");
      if (ex.audio_pt && ex.tipo !== "parejas" && ex.tipo !== "hablar") setTimeout(() => speakPt(ex.audio_pt, false), 220);
    } else {
      progress.erroresFrecuentes[ex.id] = (progress.erroresFrecuentes[ex.id] || 0) + 1;
      s.combo = 0;
      s.errorsCount += 1;
      s.penaltyXp += 3;
      playSfx("wrong");
      setMascotState("ex-mascot", "sad");
      if (!s.practiceMode) {
        progress.corazones = Math.max(0, progress.corazones - 1);
        progress.ultimoHeartTs = Date.now();
        const hEl = document.getElementById("ex-hearts");
        if (hEl) hEl.textContent = `❤️ ${progress.corazones}`;
      }
      s.requeued.add(ex.id);
      s.queue.push(ex);
    }
    saveProgress();

    const footer = document.getElementById("ex-footer");
    footer.className = `lesson-footer ${ok ? "fb-ok" : "fb-bad"}`;
    const praise = isEn() ? "Awesome!" : "¡Muito bem!";
    const title = ok
      ? (typoWarn
          ? `✅ ${praise} (Pequeño detalle: «${ex.respuesta_correcta}»)`
          : (accentWarn
              ? `✅ ${praise} (Ojo con la tilde: ${ex.respuesta_correcta})`
              : (s.combo >= 3 ? `✅ ${praise} 🔥 Racha x${s.combo}` : `✅ ${praise} Correcto`)))
      : (skipped ? `❌ Saltado · Respuesta: ${ex.respuesta_correcta || ""}` : `❌ Respuesta correcta: ${ex.respuesta_correcta || ""}`);

    footer.innerHTML = `
      <div class="fb-title">${escHtml(title)}</div>
      ${ex.tip_cultural ? `<div class="fb-tip">💡 ${escHtml(ex.tip_cultural)}</div>` : ""}
      <button id="ex-next" class="btn-3d ${ok ? "green" : "red-dark"} full">CONTINUAR →</button>
    `;
    document.getElementById("ex-next").onclick = () => {
      s.queue.shift();
      if (!s.practiceMode && progress.corazones <= 0 && s.queue.length) {
        showToast("💔 Sin corazones. ¡Haz un Repaso en Perfil!");
        closeLesson();
        showTab("perfil");
        return;
      }
      renderCurrentExercise();
    };
  }

  function renderVictoryScreen() {
    const s = lessonSession;
    const acc = Math.round((100 * s.correctFirst) / Math.max(1, s.initialTotal));
    const perfectRun = s.errorsCount === 0 && s.skippedSpeaking === 0 && acc === 100;
    const mult = perfectRun ? 1.25 : (acc >= 80 ? 1.0 : 0.7);
    const perfectBonus = perfectRun ? 25 : 0;
    const completionReward = s.lesson.xp_recompensa || 20;
    const netExerciseXp = Math.max(0, s.baseXp + s.comboXp + s.retryXp - s.penaltyXp);
    const totalXp = Math.max(5, Math.round((netExerciseXp + completionReward + perfectBonus) * mult));
    const secs = Math.max(1, Math.floor((Date.now() - s.startTs) / 1000));

    if (s.lesson.id !== "__review__") {
      const prev = progress.leccionesCompletadas[s.lesson.id] || { bestAccuracy: 0, count: 0 };
      progress.leccionesCompletadas[s.lesson.id] = {
        bestAccuracy: Math.max(prev.bestAccuracy, acc),
        count: prev.count + 1
      };
    } else {
      progress.corazones = Math.min(5, progress.corazones + 2);
    }
    addXpAndTouchStreak(totalXp);
    playSfx("complete");
    speakPt(isEn() ? "Awesome! Lesson completed!" : "Parabéns! Lição concluída com sucesso!", false);

    const confettiColors = ["#FBBF24", "#22C55E", "#38BDF8", "#FF5C7A", "#A855F7", "#FFFFFF"];
    const confettiHtml = Array.from({ length: 24 }, (_, i) => {
      const left = ((i * 19) % 94) + 3;
      const delay = ((i % 7) * 0.14).toFixed(2);
      const color = confettiColors[i % confettiColors.length];
      return `<span class="confetti-dot" style="left:${left}%;background:${color};animation-delay:${delay}s"></span>`;
    }).join("");

    const duelConfigured = Boolean(window.CrisFalaDuel && window.CrisFalaDuel.isConfigured());

    const ov = document.getElementById("overlay-screen");
    ov.innerHTML = `
      <div class="victory-stage">
        <div class="confetti-layer" aria-hidden="true">${confettiHtml}</div>
        ${renderMascotSVG(138, "celebrate")}
        <h2 style="color:var(--gold-bright);font-size:25px;letter-spacing:-0.4px;margin:12px 0 4px">${perfectRun ? "💎 ¡LECCIÓN PERFECTA!" : (isEn() ? "🎉 AWESOME!" : "🎉 ¡PARABÉNS!")}</h2>
        <p style="color:var(--text-sec);font-size:13.5px;margin:0 0 12px">${escHtml(s.lesson.titulo)} completada${s.practiceMode ? " · ❤️ +2 Corazones" : ""}</p>
        <div class="xp-breakdown">
          <span class="xp-chip">Base +${s.baseXp + completionReward}</span>
          ${s.comboXp > 0 ? `<span class="xp-chip good">🔥 Racha limpia +${s.comboXp}</span>` : ""}
          ${perfectRun ? `<span class="xp-chip gold">💎 Perfecta +25 (×1.25)</span>` : `<span class="xp-chip">Precisión ×${mult}</span>`}
          ${s.penaltyXp > 0 ? `<span class="xp-chip bad">Errores -${s.penaltyXp}</span>` : ""}
          ${s.retryXp > 0 ? `<span class="xp-chip">Reintentos +${s.retryXp}</span>` : ""}
        </div>
        ${duelConfigured ? `<div id="vic-duel-banner" style="width:100%;margin-bottom:12px;padding:8px 12px;border-radius:12px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);font-size:12px;font-weight:700;color:#BAE6FD">⏳ Enviando puntaje al duelo en vivo...</div>` : ""}
        <div class="stats-grid" style="width:100%">
          <div class="stat-tile"><div class="stat-lbl">XP NETO</div><div class="stat-val" style="color:var(--cyan)">+${totalXp}</div></div>
          <div class="stat-tile"><div class="stat-lbl">PRECISIÓN</div><div class="stat-val" style="color:var(--success)">${acc}%</div></div>
          <div class="stat-tile"><div class="stat-lbl">TIEMPO</div><div class="stat-val" style="color:var(--gold-bright)">${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</div></div>
          <div class="stat-tile"><div class="stat-lbl">RACHA</div><div class="stat-val" style="color:#FB923C">🔥 ${progress.rachaDias}</div></div>
        </div>
        <button id="vic-done" class="btn-3d full" style="margin-top:8px" type="button">VOLVER AL MAPA →</button>
      </div>
    `;
    document.getElementById("vic-done").onclick = closeLesson;

    if (duelConfigured) {
      window.CrisFalaDuel.submitXpEvent({
        eventId: s.sessionEventId,
        source: s.lesson.id === "__review__" ? "review" : "lesson",
        lessonId: s.lesson.id,
        lessonTitle: s.lesson.titulo,
        accuracyPct: acc,
        errorsCount: s.errorsCount,
        perfectRun,
        rawXp: totalXp,
        streakDays: progress.rachaDias
      }).then((res) => {
        const b = document.getElementById("vic-duel-banner");
        if (!b) return;
        if (res.offline) {
          b.textContent = "📡 Sin conexión: puntaje guardado y se sincronizará automáticamente.";
        } else if (res.overtaken) {
          b.style.background = "rgba(250, 204, 21, 0.18)";
          b.style.borderColor = "rgba(250, 204, 21, 0.65)";
          b.style.color = "#FEF08A";
          b.textContent = `👑 ¡TOMASTE EL #1 (${res.overtakenScope})!${res.pushSent ? " 🔔 Alerta enviada al otro iPhone." : ""}`;
        } else if (res.antiFarmNote) {
          b.textContent = `⚔️ Duelo: +${res.xpAwarded} XP · ${res.antiFarmNote}`;
        } else {
          b.style.background = "rgba(34, 197, 94, 0.14)";
          b.style.borderColor = "rgba(34, 197, 94, 0.45)";
          b.style.color = "#86EFAC";
          b.textContent = `⚔️ +${res.xpAwarded} XP sumados al duelo Cristian vs Jenni`;
        }
      });
    }
  }

  // ==================== BOOT ====================
  async function init() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => showTab(btn.dataset.tab));
    });
    document.getElementById("btn-lang-switch")?.addEventListener("click", openLanguagePickerModal);
    document.getElementById("hud-streak")?.addEventListener("click", () => {
      showToast(`🔥 Racha: ${progress.rachaDias}d · Hoy: ${progress.xpHoy}/${progress.metaDiaria || 50} XP`);
    });
    document.getElementById("hud-xp")?.addEventListener("click", () => showTab("perfil"));
    document.getElementById("hud-hearts")?.addEventListener("click", () => {
      refreshDailyAndHearts();
      updateHud();
      showToast(
        progress.corazones >= 5
          ? "❤️ Tienes los 5 corazones llenos"
          : `❤️ ${progress.corazones}/5 · Próximo corazón en ~${minutesUntilNextHeart()} min (o haz Repaso en Perfil)`
      );
    });
    document.getElementById("modal-root")?.addEventListener("click", (e) => {
      if (e.target.id === "modal-root") e.currentTarget.classList.add("hidden");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.getElementById("modal-root")?.classList.add("hidden");
      }
    });

    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    const urlDuel = window.CrisFalaDuel ? window.CrisFalaDuel.consumeUrlInviteParams() : { openDuelTab: false, hadInvite: false };
    if (window.CrisFalaDuel) {
      const duelCfg = window.CrisFalaDuel.getConfig();
      if (duelCfg.displayName && (urlDuel.hadInvite || window.CrisFalaDuel.isConfigured())) {
        progress.usuario = duelCfg.displayName;
        saveProgress();
      }
      window.CrisFalaDuel.subscribe((type, data) => {
        if (type === "board" && document.getElementById("overlay-screen")?.classList.contains("hidden")) {
          if (activeTab === "mapa") {
            const oldBar = document.getElementById("btn-duel-mini-open");
            if (oldBar) {
              const tmp = document.createElement("div");
              tmp.innerHTML = renderDuelMiniBarHtml().trim();
              const fresh = tmp.firstElementChild;
              if (fresh) {
                oldBar.replaceWith(fresh);
                fresh.addEventListener("click", () => showTab("perfil"));
              }
            }
          } else if (activeTab === "perfil") {
            // Actualizar marcador en vivo en Perfil solo si el usuario no está escribiendo dentro de un campo
            const activeTag = document.activeElement?.tagName || "";
            const detailsOpen = Boolean(document.querySelector("#duel-section details[open]"));
            if (!["INPUT", "TEXTAREA"].includes(activeTag) && !detailsOpen) {
              const mainEl = document.getElementById("main-view");
              const oldSec = document.getElementById("duel-section");
              if (mainEl && oldSec) {
                const tmp = document.createElement("div");
                tmp.innerHTML = renderDuelProfileHtml().trim();
                const freshSec = tmp.firstElementChild;
                if (freshSec) {
                  oldSec.replaceWith(freshSec);
                  bindDuelProfileEvents(mainEl);
                }
              }
            }
          }
          maybeShowMonthlyChampion(data);
        }
      });
    }

    try {
      const [ptResp, enResp, sResp] = await Promise.all([
        fetch("./data/lecciones.json"),
        fetch("./data/lecciones_en.json"),
        fetch("./data/professor_skill.json")
      ]);
      curricula.pt = await ptResp.json();
      curricula.en = await enResp.json();
      curriculum = curricula[activeLang] || curricula.pt;
      const sData = await sResp.json();
      if (sData?.default_skill) defaultSkillText = sData.default_skill;
      if (sData?.default_skill_en) defaultSkillTextEn = sData.default_skill_en;
    } catch (err) {
      document.getElementById("main-view").innerHTML = `<div class="card">⚠️ Error cargando lecciones: ${escHtml(err.message)}</div>`;
      return;
    }

    updateLangButtonHud();
    updateHud();
    showTab(urlDuel.openDuelTab ? "perfil" : "mapa");
    if (urlDuel.hadInvite) {
      showToast("💌 Invitación recibida · Escribe el PIN y pulsa Conectar");
    }
    if (window.CrisFalaDuel && window.CrisFalaDuel.isConfigured()) {
      window.CrisFalaDuel.startPolling();
      window.CrisFalaDuel.flushQueue();
      window.CrisFalaDuel.fetchBoard(true).then(async (b) => {
        await syncLocalTodayXpIfNeeded(b);
        maybeShowMonthlyChampion(b);
      });
    }
  }

  init();
})();
