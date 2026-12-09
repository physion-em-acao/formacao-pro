/*
 * Service worker da Formação PRO — offline leve: nenhuma página autenticada é armazenada.
 * Contrato de push: payload JSON { title: string, body?: string, url?: string, tag?: string }.
 * `url` (mesma origem, padrão "/admin") é focada/aberta no clique; `tag` agrupa/substitui notificações.
 */

const CACHE = "fp-shell-v1";
const OFFLINE_URL = "/offline";
// Mantenha em sincronia com src/lib/pwa/icons.ts.
const ICON_URL = "/icons/icon-192";
const BADGE_URL = "/icons/badge-96";
const SHELL_ICONS = [ICON_URL, "/icons/icon-512", BADGE_URL];
// Assets imutáveis (hash no nome) que a página /offline precisa para renderizar.
const STATIC_ASSET_RE = /\/_next\/static\/[^"'\s)\\]+\.(?:css|js)/g;

async function precacheShell() {
  const cache = await caches.open(CACHE);
  const response = await fetch(OFFLINE_URL, { cache: "no-store" });
  if (!response.ok) throw new Error(`Falha ao pré-carregar ${OFFLINE_URL}`);

  const html = await response.text();
  const assets = [...new Set(html.match(STATIC_ASSET_RE) ?? [])];

  await cache.put(
    OFFLINE_URL,
    new Response(html, { headers: response.headers }),
  );
  await cache.addAll(SHELL_ICONS);
  // Um chunk ausente não deve impedir a instalação; a página só perde estilo/JS.
  await Promise.allSettled(assets.map((asset) => cache.add(asset)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
      );
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })(),
  );
});

async function handleNavigation(event) {
  try {
    const preloaded = await event.preloadResponse;
    if (preloaded) return preloaded;
    return await fetch(event.request);
  } catch {
    const offline = await caches.match(OFFLINE_URL);
    return offline ?? Response.error();
  }
}

async function handleShellAsset(request) {
  try {
    return await fetch(request);
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true });
    return cached ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }

  // Só assets estáticos/ícones caem no cache quando a rede falha; o resto fica com o navegador.
  const url = new URL(request.url);
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith("/_next/static/") ||
      url.pathname.startsWith("/icons/"))
  ) {
    event.respondWith(handleShellAsset(request));
  }
});

function readPushPayload(event) {
  if (!event.data) return null;
  try {
    return event.data.json();
  } catch {
    return { title: "Formação PRO", body: event.data.text() };
  }
}

self.addEventListener("push", (event) => {
  const payload = readPushPayload(event);
  if (!payload) return;

  const title = payload.title || "Formação PRO";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: payload.body ?? "",
      icon: ICON_URL,
      badge: BADGE_URL,
      tag: payload.tag,
      renotify: Boolean(payload.tag),
      lang: "pt-BR",
      data: { url: payload.url || "/admin" },
    }),
  );
});

function resolveAppUrl(target) {
  try {
    const url = new URL(target, self.location.origin);
    if (url.origin === self.location.origin) return url.href;
  } catch {
    // URL inválida: cai no padrão abaixo.
  }
  return new URL("/admin", self.location.origin).href;
}

async function focusOrOpen(targetUrl) {
  const url = resolveAppUrl(targetUrl);
  const windows = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });

  const client =
    windows.find((item) => item.url === url) ??
    windows.find((item) => new URL(item.url).origin === self.location.origin);

  if (client) {
    await client.focus();
    if (client.url !== url && "navigate" in client) {
      await client.navigate(url);
    }
    return;
  }
  await self.clients.openWindow(url);
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(focusOrOpen(event.notification.data?.url || "/admin"));
});
