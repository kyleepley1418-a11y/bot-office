/* Bot Office service worker.
   The app shell is cached so the office can open offline.
   status.json is always requested from the network and is never stored. */

const CACHE = "bot-office-shell-v3";

const SHELL = [
  "./index.html",
  "./css/office.css",
  "./js/office.js",
  "./roster.json",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function isStatusRequest(url) {
  return /(^|\/)status\.json$/.test(url.pathname) || /\/api\/status$/.test(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (isStatusRequest(url)) {
    event.respondWith(fetch(new Request(request, { cache: "no-store" })));
    return;
  }

  event.respondWith(handleShell(event, request));
});

async function handleShell(event, request) {
  const cache = await caches.open(CACHE);
  const cached = (await cache.match(request)) || (request.mode === "navigate" ? await cache.match("./index.html") : undefined);

  const refresh = fetch(request)
    .then((response) => {
      if (response && response.ok && response.type === "basic") {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);

  if (cached) {
    refresh.catch(() => undefined);
    return cached;
  }

  const fresh = await refresh;
  if (fresh) return fresh;
  if (request.mode === "navigate") {
    const fallback = await cache.match("./index.html");
    if (fallback) return fallback;
  }
  return new Response("Offline", { status: 503, statusText: "Offline" });
}
