const CACHE_NAME = "crisfala-pwa-v13";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./duel-sync.js",
  "./app.js",
  "./manifest.json",
  "./data/lecciones.json",
  "./data/lecciones_en.json",
  "./data/professor_skill.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Nunca cachear llamadas externas a Gemini ni al Worker del duelo en vivo
  if (
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("workers.dev") ||
    url.hostname.includes("ntfy.sh")
  ) {
    return;
  }
  if (event.request.method !== "GET") {
    return;
  }
  // Network-First para recibir actualizaciones al instante en iPhone (y respaldo offline si no hay señal)
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});

// ==================== WEB PUSH NATIVO (iPhone iOS 16.4+ PWA & Android) ====================
self.addEventListener("push", (event) => {
  let data = {
    title: "👑 CrisFala · Duelo en Vivo",
    body: "¡Hubo un cambio en el #1 del ranking Cristian vs Jenni!",
    url: "./?tab=perfil&duel=1"
  };
  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        data = { ...data, ...parsed };
      }
    } catch (_) {
      const txt = event.data.text();
      if (txt) data.body = txt;
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png",
      vibrate: [180, 90, 180],
      tag: "crisfala-duel-overtake",
      renotify: true,
      data: { url: data.url || "./?tab=perfil&duel=1" }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification?.data?.url || "./?tab=perfil&duel=1", self.location.origin + self.location.pathname).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientsList) => {
      for (const client of clientsList) {
        if (client.url.includes("crisfala") && "focus" in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
