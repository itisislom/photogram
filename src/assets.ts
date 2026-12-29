import { ICON_JPG_BASE64 } from './iconJpgBase64';
import { FAVICON_PNG_BASE64 } from './faviconPngBase64';
import { ICON_PNG_BASE64 } from './iconPngBase64';

export const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="photogram-gradient" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4FB8FF"/>
      <stop offset="1" stop-color="#1F6BF0"/>
    </linearGradient>
    <radialGradient id="photogram-glow" cx="1" cy="1" r="1.05">
      <stop offset="0" stop-color="#FFC25C"/>
      <stop offset=".42" stop-color="#FF7A9C"/>
      <stop offset="1" stop-color="#FF7A9C" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="256" cy="256" r="256" fill="url(#photogram-gradient)"/>
  <circle cx="256" cy="256" r="256" fill="url(#photogram-glow)"/>
  <g fill="#FFFFFF" transform="translate(256 256) scale(0.86) translate(-256 -266)">
    <path fill-rule="evenodd" d="M203 132h106c13 0 25 7 32 18l13 22h18c35 0 60 25 60 60v108c0 35-25 60-60 60H140c-35 0-60-25-60-60V232c0-35 25-60 60-60h18l13-22c7-11 19-18 32-18zM256 206a78 78 0 1 0 0 156 78 78 0 0 0 0-156z"/>
    <circle cx="256" cy="284" r="42"/>
  </g>
</svg>`;

export const LOGO_MARK = `<svg viewBox="64 74 384 384" fill="#FFFFFF" aria-hidden="true"><path fill-rule="evenodd" d="M203 132h106c13 0 25 7 32 18l13 22h18c35 0 60 25 60 60v108c0 35-25 60-60 60H140c-35 0-60-25-60-60V232c0-35 25-60 60-60h18l13-22c7-11 19-18 32-18zM256 206a78 78 0 1 0 0 156 78 78 0 0 0 0-156z"/><circle cx="256" cy="284" r="42"/></svg>`;

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="72 82 368 368" width="192" height="192">
  <defs>
    <linearGradient id="photogram-gradient" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4FB8FF"/>
      <stop offset="1" stop-color="#1F6BF0"/>
    </linearGradient>
    <radialGradient id="photogram-glow" cx="1" cy="1" r="1.05">
      <stop offset="0" stop-color="#FFC25C"/>
      <stop offset=".42" stop-color="#FF7A9C"/>
      <stop offset="1" stop-color="#FF7A9C" stop-opacity="0"/>
    </radialGradient>
    <path id="photogram-camera" fill-rule="evenodd" d="M203 132h106c13 0 25 7 32 18l13 22h18c35 0 60 25 60 60v108c0 35-25 60-60 60H140c-35 0-60-25-60-60V232c0-35 25-60 60-60h18l13-22c7-11 19-18 32-18zM256 206a78 78 0 1 0 0 156 78 78 0 0 0 0-156zM256 242a42 42 0 1 0 0 84 42 42 0 0 0 0-84z"/>
  </defs>
  <use href="#photogram-camera" fill="url(#photogram-gradient)"/>
  <use href="#photogram-camera" fill="url(#photogram-glow)"/>
</svg>`;

export const LOGO_OUTLINE = `<svg viewBox="60 70 392 392" width="28" height="28" fill="none" stroke="currentColor" stroke-width="32" stroke-linejoin="round" aria-hidden="true"><path d="M203 132h106c13 0 25 7 32 18l13 22h18c35 0 60 25 60 60v108c0 35-25 60-60 60H140c-35 0-60-25-60-60V232c0-35 25-60 60-60h18l13-22c7-11 19-18 32-18z"/><circle cx="256" cy="284" r="64"/></svg>`;

export const PUSH_BADGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="64 74 384 384" width="96" height="96">
  <style>
    .pg-cam { fill: #111111; }
    @media (prefers-color-scheme: dark) {
      .pg-cam { fill: #FFFFFF; }
    }
  </style>
  <path class="pg-cam" fill-rule="evenodd" d="M203 132h106c13 0 25 7 32 18l13 22h18c35 0 60 25 60 60v108c0 35-25 60-60 60H140c-35 0-60-25-60-60V232c0-35 25-60 60-60h18l13-22c7-11 19-18 32-18zM256 206a78 78 0 1 0 0 156 78 78 0 0 0 0-156z"/>
  <circle class="pg-cam" cx="256" cy="284" r="42"/>
</svg>`;

function decodeBase64Bytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function getIconJpgBytes(): Uint8Array {
  return decodeBase64Bytes(ICON_JPG_BASE64);
}

export function getIconPngBytes(): Uint8Array {
  return decodeBase64Bytes(ICON_PNG_BASE64);
}

export function getFaviconPngBytes(): Uint8Array {
  return decodeBase64Bytes(FAVICON_PNG_BASE64);
}

export function getManifestJson(theme?: string): string {
  const bg = theme === 'light' ? '#FFFFFF' : '#000000';
  return JSON.stringify({
    name: "Photogram",
    short_name: "Photogram",
    description: "Photogram (Фотограм / Fotogram) — photos, stories, music & private E2EE messenger",
    categories: ["social", "photo"],
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone"],
    orientation: "portrait",
    background_color: bg,
    theme_color: bg,
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any"
      },
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any"
      },
      {
        src: "/icon.jpg",
        sizes: "192x192",
        type: "image/jpeg",
        purpose: "any maskable"
      },
      {
        src: "/icon.jpg",
        sizes: "512x512",
        type: "image/jpeg",
        purpose: "any maskable"
      }
    ]
  }, null, 2);
}

export const MANIFEST_JSON = getManifestJson('dark');

export const SW_JS = `const CACHE_NAME = 'photogram-v13';
const OFFLINE_URL = '/offline';

const PRECACHE_ASSETS = [
  '/icon.svg',
  '/icon.png',
  '/icon.jpg',
  '/push-badge.svg',
  '/manifest.webmanifest'
];

function refreshOfflineCache() {
  return fetch(new Request(OFFLINE_URL, { cache: 'reload', credentials: 'same-origin' }))
    .then(function(res) {
      if (!res || !res.ok) return;
      return caches.open(CACHE_NAME).then(function(cache) {
        return cache.put(OFFLINE_URL, res);
      });
    })
    .catch(function() {});
}

function isSafePushMediaPath(raw, kind) {
  if (typeof raw !== 'string' || !raw || raw.length > 512) return false;
  if (!raw.startsWith('/media/') || raw.startsWith('//')) return false;
  if (raw.indexOf('..') !== -1 || raw.indexOf('\\\\') !== -1 || /[\\x00-\\x1f\\x7f]/.test(raw)) return false;
  var lower = raw.toLowerCase();
  if (kind === 'avatar') {
    return lower.startsWith('/media/avatars/') || lower.startsWith('/media/avatars%2f');
  }
  if (kind === 'post') {
    return lower.startsWith('/media/posts/') || lower.startsWith('/media/posts%2f');
  }
  return false;
}

self.addEventListener('install', function(event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(function() {
      return refreshOfflineCache();
    })
  );
});

self.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'REFRESH_OFFLINE') {
    event.waitUntil(refreshOfflineCache());
  }
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.map(function(key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(event) {
  var req = event.request;
  if (req.method !== 'GET') {
    return;
  }

  var url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/media/')) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(function() {
        return fetch(req.url, { credentials: 'include' });
      }).catch(function() {
        return caches.match(OFFLINE_URL).then(function(cached) {
          return cached || new Response('Offline', {
            status: 503,
            headers: { 'Content-Type': 'text/plain' }
          });
        });
      })
    );
    return;
  }

  if (url.pathname === '/manifest.webmanifest' || url.pathname === '/manifest.json') {
    event.respondWith(
      fetch(req).then(function(res) {
        if (res.ok) {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(req, clone);
          });
        }
        return res;
      }).catch(function() {
        return caches.match(req);
      })
    );
    return;
  }

  if (url.pathname === '/icon.svg' || url.pathname === '/icon.png' || url.pathname === '/icon.jpg' || url.pathname === '/push-badge.svg') {
    event.respondWith(
      caches.match(req).then(function(cached) {
        return cached || fetch(req).then(function(res) {
          if (res.ok) {
            var clone = res.clone();
            caches.open(CACHE_NAME).then(function(cache) {
              cache.put(req, clone);
            });
          }
          return res;
        });
      })
    );
    return;
  }
});

self.addEventListener('push', function(event) {
  event.waitUntil((async function() {
    var data = {};
    try {
      data = event.data ? event.data.json() : {};
    } catch (e) {
      data = { title: 'Photogram', body: event.data ? event.data.text() : '' };
    }
    var windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    var isAppVisible = windowClients.some(function(c) {
      return Boolean(c.focused && c.visibilityState === 'visible');
    });
    if (isAppVisible) {
      return;
    }
    if (!data.title && !data.body) {
      return;
    }
    var notifOptions = {
      body: data.body || '',
      badge: '/push-badge.svg',
      tag: data.tag || 'photogram-notif',
      renotify: true,
      timestamp: (typeof data.ts === 'number' && data.ts > 0) ? data.ts : Date.now(),
      vibrate: [120, 60, 120],
      data: { url: data.url || '/' }
    };
    if (isSafePushMediaPath(data.icon, 'avatar')) {
      notifOptions.icon = data.icon;
    }
    if (isSafePushMediaPath(data.image, 'post')) {
      notifOptions.image = data.image;
    }
    await self.registration.showNotification(data.title || 'Photogram', notifOptions);
  })());
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var rawUrl = (event.notification && event.notification.data && event.notification.data.url) || '/';
  var targetUrl = '/';
  if (typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//') && rawUrl.indexOf('\\\\') === -1 && !/[\\x00-\\x1f\\x7f]/.test(rawUrl)) {
    try {
      var parsed = new URL(rawUrl, self.location.origin);
      if (parsed.origin === self.location.origin) {
        targetUrl = parsed.pathname + parsed.search + parsed.hash;
      }
    } catch (e) {}
  }
  event.waitUntil((async function() {
    var windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < windowClients.length; i++) {
      var client = windowClients[i];
      if (client && 'focus' in client) {
        await client.focus();
        if ('navigate' in client) {
          try { await client.navigate(targetUrl); } catch (e) {}
        }
        return;
      }
    }
    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }
  })());
});
`;
