# Architecture

[Back to README](../README.md)

```text
                       [ Browser / Mobile PWA ]
                        ├── Pages HTML + SPA nav + Service Worker (public/sw.js)
                        ├── Signal E2EE Client (dist/e2ee.js)
                        │     ├── IndexedDB (per-account isolated: pg_signal_e2ee_u_<id>)
                        │     ├── Web Locks API mutex + BroadcastChannel UI/cache sync
                        │     ├── AES-256-GCM media & voice encryption
                        │     └── Encrypted Chat Backup & ECDH/ECDSA Device Transfer
                        │
        HTTPS / API ────┴────────────────────────────────────── WSS /api/realtime/ws
             │                                                           │
             ▼                                                           ▼
  [ Cloudflare Pages Worker ]  ──── service binding ────▶  [ Realtime Worker (Durable Objects) ]
   (src/index.ts -> _worker.js)                             (workers/realtime/src/index.ts)
     ├── Auth (PBKDF2-SHA256, HttpOnly sessions, multi-account)    └── UserHub (WebSocket Hibernation)
     ├── Posts, Comments (replies/pins/likes), Likes, Follows            ├── Live messages, edits & presence (online/offline)
     ├── Recommendations & Telemetry batching                            ├── Activity indicators (typing, voice, photo) & read receipts
     ├── E2EE Key Directory, Signed Device Lists & Challenges            ├── Reactions & voice listened
     ├── Zero-Knowledge Cloud History Sync (src/historySync.ts)          └── Device approval / reset events
     ├── Encrypted Backup & Device Transfer API (src/backup.ts)
     ├── Opt-in Link Previews (SSRF-hardened proxy)
     └── Web Push (VAPID)
             │                                   │
             ▼                                   ▼
   [ Neon PostgreSQL ]                    [ Cloudflare R2 ]
    (@neondatabase/serverless)             (Posts, Avatars, E2EE Media, Voice, Backups & Transfers)
```

## Realtime

- Dedicated worker (`workers/realtime`) hosting per-user `UserHub` Durable Objects using the Cloudflare WebSocket Hibernation API.
- CSWSH protection (`Origin` + `Sec-Fetch-Site`), per-user/per-IP connection rate limits, instant delivery of messages, edits, deletions, reactions, live online/offline presence (`presence.update` scoped to authorized conversation partners), chat activity indicators (`text`, `voice`, `photo`), read/listened receipts, and E2EE device events, with automatic fallback polling if WebSockets disconnect.

## Security controls

- **Passwords, Telegram Login & Sessions**: `v2` password hashing (`HMAC-SHA256` with server-only `PASSWORD_PEPPER` + `PBKDF2-SHA256` `100,000` iterations, failing closed with HTTP `500` if `PASSWORD_PEPPER` is absent and transparently upgrading legacy `v1` hashes on login) with timing-safe verification, applied on top of the browser-derived login key (`src/passwordProof.ts`, `c1:` hash prefix with the browser salt, `POST /api/auth/password-kdf`, `POST /api/auth/upgrade-password`; unknown logins get a stable fake salt); new passwords need at least 10 characters and may not be common words, digits only, keyboard rows or the username (checked in the browser with a live hint, and on the server for clients that still send a raw password); race-free registration rate limiting (atomic per-IP attempt counter before `users` queries/hashing + atomic 5/hour success quota slot reservation with release on failure, strict unique-constraint vs. DB-error separation with secret-free logging, and explicit `503 SESSION_CREATE_FAILED` recovery prompt); optional Telegram Login Widget authentication (`src/telegramAuth.ts`, `/auth/telegram`, `/auth/telegram/complete`) with server-side `HMAC-SHA256` (`timingSafeEqual`) & 5-minute replay checks, signed `HttpOnly` pending cookie (`pg_tg_pending`), SSRF-hardened Telegram CDN avatar import with 18+ Workers AI moderation, best-effort `bio` import via Bot API `getChat`, mandatory User Agreement + password setup for E2EE history sync, and 1-click re-login for existing Telegram-linked accounts; `HttpOnly`, `Secure`, `SameSite=Lax` session cookies; session revocation on password change and lost-device recovery; server-enforced 1-hour new-device session cooldown (`NEW_DEVICE_COOLDOWN`, `403` + `Retry-After`) computed from `sessions.created_at` blocking password change, account deletion, E2EE lost-device recovery, and password-based backup deletion from fresh logins while preserving immediate control on older trusted sessions.
- **Request & Media Hardening**: Canonical domain enforcement (`301`/`308` redirect from `www.photogramapp.com` and `photogramapp.pages.dev` to `https://photogramapp.com` with leading-slash normalization), atomic rate limiting (`auth_rate_limits`), CSRF checks (`Origin` / `Sec-Fetch-Site`), strict allowlisted R2 `/media/*` access control with DM attachment membership verification (`private, no-store`), unified canonical public media Edge Cache URL (`buildPublicMediaEdgeCacheUrl` / `purgePublicMediaEdgeCache` covering posts, avatars, stories, and expired story pruning) with bounded non-immutable TTLs (`max-age=86400` for posts/avatars, `max-age=3600` for stories), SSRF-hardened Link Preview proxy with raster magic-byte verification, and security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and strict per-request trusted-only cryptographic nonce CSP with zero `'unsafe-inline'` in `script-src`).

Chat encryption and its limits: [ENCRYPTION.md](ENCRYPTION.md).

## Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| **Edge Compute** | [Cloudflare Pages](https://pages.cloudflare.com/) & [Workers](https://workers.cloudflare.com/) | SSR HTML, REST APIs, static assets |
| **Realtime** | [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/) | WebSocket Hibernation (`UserHub`) |
| **Database** | [Neon PostgreSQL](https://neon.tech/) (`@neondatabase/serverless`) | Primary relational store (with D1/SQLite parity) |
| **Object Storage** | [Cloudflare R2](https://developers.cloudflare.com/r2/) | Posts, avatars, AES-GCM encrypted DM media & voice |
| **Image decoders** | `libheif-js` (LGPL-3.0), `utif2` (MIT), `@jsquash/jxl` (Apache-2.0) | HEIC/HEIF, TIFF & JPEG XL in browsers that cannot open them |
| **E2EE** | `@privacyresearch/libsignal-protocol-typescript` | Signal Protocol X3DH/Ratchet |
| **Language & Build** | TypeScript (strict), [esbuild](https://esbuild.github.io/) | `dist/e2ee.js` (IIFE) + `dist/_worker.js` (ESM) |
| **Styling & PWA** | Vanilla CSS variables, Service Worker, Web Push (VAPID) | Light/Dark design system, offline support, notifications |

## Project map

```text
Photogram/
├── docs/                               # Encryption, features, architecture, development
├── public/
│   ├── _headers                        # Static security & cache headers
│   ├── google8204d54255a0546e.html     # Google Search Console verification file
│   ├── icon.png                        # 192x192 circular app icon PNG
│   ├── manifest.webmanifest            # PWA application manifest
│   ├── push-badge.svg                  # Adaptive monochrome camera badge for OS push status bar
│   └── sw.js                           # Service Worker & Web Push handler
├── src/
│   ├── client/
│   │   ├── decoders/                   # HEIC, TIFF & JPEG XL decoders (Web Workers)
│   │   └── e2ee.ts                     # Browser Signal E2EE engine, TOFU, Web Locks
│   ├── db/
│   │   ├── client.ts                   # Neon PostgreSQL adapter (D1-compatible API)
│   │   ├── schema.postgres.sql         # PostgreSQL base schema
│   │   ├── schema.sql                  # SQLite/D1 parity schema
│   │   ├── migrations/
│   │   │   ├── 2026-11-27_seamless_e2ee.sql
│   │   │   ├── 2026-11-27_encrypted_backup_transfer.sql
│   │   │   ├── 2026-11-29_cloud_history_sync.sql
│   │   │   ├── 2026-11-29_post_aspect_ratio.sql
│   │   │   ├── 2026-11-29_post_carousel.sql
│   │   │   ├── 2026-11-29_post_edited_at.sql
│   │   │   ├── 2026-11-29_post_music.sql
│   │   │   ├── 2026-11-29_post_music_trim.sql
│   │   │   ├── 2026-12-06_telegram_auth.sql
│   │   │   ├── 2026-12-06_link_previews_default_on.sql
│   │   │   ├── 2026-12-18_message_requests.sql
│   │   │   ├── 2026-12-20_stories.sql
│   │   │   ├── 2026-12-28_account_keys.sql
│   │   │   └── 2026-12-30_error_events.sql
│   ├── functions/
│   │   ├── itunes/
│   │   │   └── index.ts                # iTunes chart/search/lookup/stream/cover handlers
│   │   ├── klipy/
│   │   │   └── index.ts                # KLIPY GIF trending/search proxy, caching, rate limits & CDN allow-list
│   │   └── moderation/
│   │       └── index.ts                # Workers AI 18+ image moderation, Edge cache & limits
│   ├── languages/
│   │   ├── types.ts                    # Strongly-typed i18n dictionary contract
│   │   ├── ru.ts / en.ts / uz.ts / kz.ts
│   │   └── index.ts                    # Locale detection & date/number formatting
│   ├── pages/
│   │   ├── layout.ts                   # App shell, SPA router, realtime WS client, @mention autocomplete, post music player, avatar zoom/cropper, carousel & telemetry
│   │   ├── feed.ts / explore.ts / exploremusic.ts / exploretag.ts / profile.ts
│   │   ├── messages.ts                 # E2EE messenger UI, voice recorder, GIF picker, global menu lock
│   │   ├── requests.ts                 # Message Requests inbox, E2EE preview decryption & policy modal
│   │   ├── settings.ts                 # Theme, language, notifications, App Permissions, Link Previews, Devices, Backup & Delete Account
│   │   ├── activity.ts / accountlist.ts / notifications.ts
│   │   ├── choosemusic.ts / commentsModal.ts / postModal.ts / gifPicker.ts / likelist.ts / share.ts / publishmenu.ts / publishpost.ts / publishstories.ts / storyViewer.ts / storyViewerList.ts / editprofile.ts
│   │   ├── sublist.ts / subslist.ts / nav.ts / login.ts / register.ts / telegramComplete.ts / useraccept.ts / error.ts
│   ├── accountKey.ts                   # Account encryption key, password unlock & joining new devices
│   ├── passwordProof.ts                # Browser login key derivation & password strength rules
│   ├── activity.ts / auth.ts / telegramAuth.ts / backup.ts / blockedUsernames.ts / e2ee.ts / historySync.ts / seo.ts / stories.ts
│   ├── errorReports.ts                 # Error collection without private text & Telegram alerts
│   ├── index.ts                        # Main Cloudflare Pages Worker router
│   ├── linkPreview.ts                  # Opt-in SSRF-hardened link metadata & image proxy
│   ├── messages.ts / requests.ts / notifications.ts / posts.ts / profile.ts
│   ├── push.ts / realtime.ts / recommendations.ts / security.ts
│   ├── styles.ts / types.ts / assets.ts / iconJpgBase64.ts / iconPngBase64.ts
├── tests/
│   ├── e2ee.test.mjs                   # End-to-end E2EE, compatibility, transaction & CSP test suite
│   ├── backup.test.mjs                 # Encrypted backup, conflict merge, Device Transfer & SQL parity suite
│   ├── push.test.mjs                   # Web Push RFC 8291 encryption, adaptive badge SVG & Service Worker suite
│   ├── historySync.test.mjs            # Zero-knowledge cloud history sync, multi-device & hacker security suite
│   ├── recommendations.test.mjs        # Ranking signals, author interleaving & iOS emoji proxy suite
│   ├── storyReply.test.mjs             # E2EE story replies: delivery, single send, failure, request policy & D1 variable limit suite
│   ├── moderation.test.mjs             # Workers AI moderation, ADMIN_PERMISSIONS, account deletion, exploremusic, exploretag, KLIPY GIF, cooldown & recommendations suite
│   ├── telegramAuth.test.mjs           # Telegram Login, canonical redirects, link previews, media cache purge & Message Requests suite
│   ├── errorReports.test.mjs           # Error collection: privacy, limits & Telegram alerts suite
│   ├── localData.test.mjs              # Erasing local chats on sign-out, key objects, buffer wiping, file hash & clean logs suite
│   ├── dbBackup.test.mjs               # Encrypted database backup & verified restore suite (PGlite)
│   └── authRegister.test.mjs           # Atomic registration quotas, v2 PASSWORD_PEPPER, weak passwords, browser login key, DB & session failure suite
├── tools/                              # Worker build, database backup & restore, list of recorded errors
├── workers/
│   └── realtime/
│       ├── src/index.ts                # Durable Object UserHub (WebSocket Hibernation)
│       └── wrangler.toml
├── package.json
├── tsconfig.json
├── wrangler.toml.example
├── LICENSE
├── THIRD_PARTY_LICENSES.txt
└── README.md
```
