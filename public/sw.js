// InstituteSathi service worker.
// - Static build files and icons: served from cache (they never change for a given URL).
// - Pages: always from the network, so nobody ever sees another person's or a stale signed-in
//   page. Only if the network is down, a small "you are offline" page is shown.
// - API calls and anything else: never touched.
// - Push: shows the pop-up notification and opens the right page when it is clicked.
const VERSION = "v2";
// Registered with ?dev=1 in development: push only, nothing served from cache.
const PUSH_ONLY = new URL(self.location.href).searchParams.has("dev");
const STATIC_CACHE = `static-${VERSION}`;
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll([OFFLINE_URL, "/icons/icon-192.png"]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (PUSH_ONLY || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages: network only, offline page when the network fails.
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  // Fingerprinted build files and icons: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return res;
          })
      )
    );
  }
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || "InstituteSathi", {
        body: data.body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        // A newer alert with the same tag replaces the old one, and still alerts.
        tag: data.tag || undefined,
        renotify: !!data.tag,
        data: { url: data.url || "/login" },
      }),
      // Open tabs refresh their unread count straight away.
      self.clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((tabs) => tabs.forEach((tab) => tab.postMessage({ type: "notification" }))),
    ])
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Only ever pages of this site.
  const target = new URL((event.notification.data && event.notification.data.url) || "/login", self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (tabs) => {
      const tab = tabs.find((t) => new URL(t.url).pathname.includes("/dashboard/"));
      if (tab) {
        try {
          const moved = new URL(tab.url).pathname === target.pathname ? tab : await tab.navigate(target.href);
          await (moved || tab).focus().catch(() => {});
          return;
        } catch {
          // A tab this worker doesn't control can't be moved: open a new one.
        }
      }
      await self.clients.openWindow(target.href);
    })
  );
});
