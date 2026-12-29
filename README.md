# Photogram

> Live at **[https://photogramapp.com](https://photogramapp.com)** - a high-performance, edge-native, zero-framework social platform, real-time end-to-end encrypted messenger, and Progressive Web Application (PWA). Engineered with pure TypeScript, Cloudflare Pages & Workers, Durable Objects WebSocket Hibernation, Neon PostgreSQL, and Cloudflare R2.

---

## Executive Summary

**Photogram** is a full-stack social network and E2EE messenger built without heavy frontend frameworks:

- **Server-rendered edge HTML** paired with lightweight DOM micro-controllers and SPA-style in-place navigation.
- **Global edge execution** on **Cloudflare Pages Functions / Workers** with a dedicated **Cloudflare Durable Objects (`UserHub`)** WebSocket Hibernation realtime worker (`workers/realtime`).
- **Serverless relational persistence** on **Neon PostgreSQL** (`@neondatabase/serverless`, with local SQLite/D1 schema parity) and zero-egress media storage on **Cloudflare R2**.
- **Seamless End-to-End Encrypted (E2EE) Messenger** built on the Signal Protocol (`@privacyresearch/libsignal-protocol-typescript`), strict Trust On First Use (TOFU), an account-level encryption key that opens chats on every device you sign in to with your password, versioned signed device lists, official 60-digit Safety Numbers with QR verification, and AES-256-GCM encrypted photos and voice messages.
- **All common image formats**: chats, posts, Stories & avatars accept JPEG, PNG, WebP, GIF, HEIC/HEIF, AVIF, BMP, ICO, SVG, TIFF & JPEG XL. The browser converts what others may not be able to open to WebP/JPEG before upload; missing decoders load on demand in an isolated Web Worker (`src/client/decoders/`, `/imgdec-*.js`). GIFs stay animated in chats.
- **Personalized recommendation & telemetry pipeline** across Feed, Explore, Profile, and Pics Mode.

---

## Architecture Overview

```text
                       [ Browser / Mobile PWA ]
                        ├── Pages HTML + SPA nav + Service Worker (public/sw.js)
                        ├── Signal E2EE Client (dist/e2ee.js)
                        │     ├── IndexedDB (per-account isolated: pg_signal_e2ee_u_<id>)
                        │     ├── Web Locks API mutex + BroadcastChannel UI/cache sync
                        │     ├── AES-256-GCM media & voice encryption + Safety Number / QR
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

---

## Key Features & Subsystems

### 1. Seamless End-to-End Encrypted Messenger
- **Signal Protocol (`src/client/e2ee.ts`, `src/e2ee.ts`)**: X3DH + Double Ratchet encryption for text, photos, voice notes, KLIPY GIFs, replies, message edits, and shared posts. Private keys and plaintext never leave the client device.
- **Strict TOFU & Account Isolation**: `isTrustedIdentity` enforces Trust On First Use without silent key overwrites; per-account IndexedDB databases (`pg_signal_e2ee_u_<userId>`) isolate keys across saved accounts.
- **Account Encryption Key (`src/accountKey.ts`, `src/client/e2ee.ts`)**:
  - Each account owns an ECDSA P-256 signing key and an ECDH P-256 key. Their private halves are created in the browser, encrypted with a key derived from the `Account History Key` (itself locked with the password) and stored in `e2ee_account_keys`, so the server only ever holds ciphertext.
  - Signing in with the password on a new device unlocks the key, checks the current signed device list and joins it by itself (`/api/e2ee/account-key/join`), up to 10 devices, even while every other device is offline. Open sessions on other devices show a notice about the new login.
  - Every message also carries one envelope sealed to the recipient's account key (ephemeral ECDH + HKDF-SHA-256 + AES-256-GCM, signed by the sending device), so a new device can read messages that arrived while the older ones were switched off.
  - Contacts accept an account key only when a device they already trust has signed it, so a key swapped in the database is refused instead of receiving messages.
  - A stolen session alone cannot join or read chats without the password. Removing a device ends its login, and logins older than the removal must enter the password again before they can rejoin. Changing the password signs out every other session.
  - The password itself stays in the browser. The browser turns it into a separate login key (`PBKDF2-SHA256`, 600,000 iterations with a per-account salt, then `HKDF`), and only that key is sent for login, registration, password change, account deletion, lost-device recovery, chat unlock and password-based backup deletion. The login key cannot open the `Account History Key`. Accounts created before this change send the password one last time at their next login (or password prompt) and are then converted.
  - Limit: the site serves its own code, so whoever controls the hosting could still ship changed code. Message metadata (who, when, how much) stays visible to the server.
  - Trade-off: anyone who knows the account password can open its chats, so password strength matters. The account envelope has no forward secrecy, unlike the per-device Signal sessions.
- **Cryptographic Multi-Device Approval & Signed Device Lists**:
  - Atomic primary first-device registration enforced by partial unique index (`idx_e2ee_devices_one_primary`).
  - A device that cannot unlock the account key is approved manually: this requires proof-of-possession via an ECDSA P-256 signature over a single-use server challenge (`nonce`, 5-minute TTL, atomic `used_at` replay protection) from an already-trusted device, surfaced automatically via a global real-time 1-click approval modal (`#appDeviceApproveModal`) on any open page of an approved device while keeping emergency lost-device recovery secondary.
  - Monotonically versioned device lists (`e2ee_device_lists`) are dual-signed (ECDSA P-256 verified on the edge worker + Signal Curve25519 XEdDSA verified directly on peer clients against TOFU-pinned keys) and committed inside shared atomic database transactions (`DB.batch` / Neon `sql.transaction`) alongside approval, revocation, recovery, and unregister operations. A list left behind by a signed-out signer (`list_stale`) is re-signed by the next trusted device, and a client never signs own-device keys that differ from its pinned keys, the signed list, or the verification code shown on screen.
  - Server-side `approval_status = 'approved'` enforcement on `/api/messages/send` and `/api/messages/edit` (`403 DEVICE_PENDING`) plus ECDSA P-256 proof-of-possession on `/api/e2ee/keys/unregister`.
  - Existing legacy devices are preserved in-place (`trust_origin = 'legacy'`) without wiping keys or falsely marking them code-verified, while UI honestly distinguishes pre-device messages (`NOT_FOR_THIS_DEVICE`, `SENT_FROM_OTHER_DEVICE`), `KEY_CHANGED`, and `DECRYPT_ERROR`.
- **Safe Session Recovery & PreKey Auto-Refill**: PreKeys replenish automatically on startup and after `PreKeyWhisperMessage` decryption. A single `Bad MAC` or duplicate delivery never destroys working Double Ratchet keys; X3DH rebuild triggers only after repeated distinct failures from an unchanged trusted identity key.
- **Lost-Device Recovery**: Requires password re-authentication (`verifyPassword`) and a server-enforced 1-hour new-device session cooldown (`NEW_DEVICE_COOLDOWN`, `403`), atomically revokes all other devices, PreKeys, auth sessions, and WebSocket connections, notifies active sessions, and exposes the key change to contacts (`KEY_CHANGED`, with strict monotonic anti-rollback protection).
- **Optional Safety Number & QR Verification**: Uses `FingerprintGenerator(5200)` over the canonical sorted set of approved account identity keys (producing identical 60-digit Signal Safety Numbers and SVG QR codes via `qrcode-generator` across all approved devices of both accounts) with optional `BarcodeDetector` camera scanning.
- **Cross-Tab Mutual Exclusion**: Uses strict Web Locks API (`navigator.locks` with timeout `LOCK_TIMEOUT` and fail-closed `LOCK_UNAVAILABLE` in browsers without Web Locks) with a unified per-partner lock for both encryption and decryption; `BroadcastChannel` is used strictly for cross-tab cache and UI synchronization.
- **Zero-Knowledge Cloud Chat History Sync (`src/historySync.ts`, `src/client/e2ee.ts`)**:
  - Automatic per-account 256-bit `Account History Key` wrapped client-side with `PBKDF2-SHA256` (310,000 iterations) + `AES-256-GCM` (`e2ee_history_keys`) on login/register and automatically re-wrapped on password change - never stored in plaintext on the server.
  - Per-message `AES-256-GCM` encrypted copies (`message_history_copies`, AAD bound to `userId|msgId|editVersion`) automatically sync sent, edited, received, and previously cached messages so logging in on any new device immediately displays the complete chat history (text, edits, photos, voice notes, and sidebar previews) without losing E2EE.
- **Zero-Knowledge Encrypted Chat Backup (`src/backup.ts`, `src/client/e2ee.ts`)**:
  - Opt-in automatic client-side backup of decrypted local message history (including tombstones and `editVersion` edit state) encrypted with a randomly generated 256-bit Recovery Key (Crockford Base32 with 16-bit SHA-256 checksum), `HKDF-SHA-256`, `CompressionStream('gzip')`, and chained `AES-256-GCM` AAD (`pg-backup-chunk-v1|userId|epoch|seq|prevSha256`).
  - Recovery Key is saved once on enable and cached locally per account for seamless auto-backup without repeated prompts; plaintext and Recovery Key are never sent to the server.
  - Supports multi-chunk base backups (not capped to a single 2 MB chunk), incremental deltas with automatic compaction on every 10th delta chunk, atomic two-phase commit (`stage-chunk` -> `commit` -> post-commit R2 cleanup), concurrent multi-device `409 BACKUP_VERSION_CONFLICT` merge (preventing partial devices from overwriting full history), and `MEDIA_UNAVAILABLE` detection for expired/deleted R2 attachments. Every uploaded chunk has its own R2 object, so parallel or interrupted uploads never overwrite or block a committed backup; changing the Recovery Key re-encrypts the whole backup, and a key that does not open the existing backup is refused.
- **Authenticated Direct Device Transfer & Zero-Click Approval Handoff**:
  - Transfers available encrypted message cache and Account History Key (never active Signal sessions, PreKeys, or Identity KeyPair) between approved devices using ephemeral ECDH P-256 + `HKDF-SHA-256` + `AES-256-GCM` authenticated with both devices' ECDSA P-256 keys, `transferId`, QR payload (`PGX1:...`), and 6-digit verification code.
  - Approving a new device automatically triggers a zero-click encrypted history handoff scoped strictly to recently approved `device_id`s (persisted across reloads via `localStorage` ephemeral transfer session keys + deduplicated completion + `ensureHistorySyncOnApprovedDevice`), with instant in-place re-decryption of open chats/sidebar previews and automatic cloud `message_history_copies` backfill.
  - Verifies device membership against signed `e2ee_device_lists`, checks the receiving device's signature over its one-time ECDH key before encrypting history for it, enforces single-use completion, and removes expired R2 transfer blobs (`cleanupExpiredTransfers`).
- **Configurable Link Previews & Open Graph**: Enabled by default for new users (`users.link_previews_enabled = 1`) with an explicit Settings toggle and disclosure that enabled previews send URLs to the Photogram server. When disabled by the user, neither outgoing URL lookups nor incoming preview image fetches are made (enforced with HTTP `403` on the server). Bare-domain `photogramapp.com` links in DMs resolve localized in-process metadata (4 languages) and serve `/icon.jpg` alongside Open Graph/Twitter card tags.
- **Message Requests (`src/requests.ts`, `src/pages/requests.ts`)**: Instagram-style `/requests` inbox and `/requests/:username` preview for incoming messages from non-followed accounts (excluded from the main chat list, unread count, presence, Web Push notifications, and read receipts until accepted), configurable `always` / `never` policy modal directly from `/requests` and `/settings` (`users.message_requests_policy`), follow bypass, server-enforced 1-message sender lock (`403 REQUEST_PENDING` blocking extra sends, edits, and deletes until acceptance, with real-time `request.accepted` unlock), E2EE decryption with `history_copy`, sidebar previews, and pending-device status banners.
- **Rich Chat UX & Native SPA Navigation**: Voice messages with Telegram-proportioned `2px..18px` waveform bars (`getByteFrequencyData` fallback + `OverconstrainedError` mic fallback), tap-to-record, and cross-device listened synchronization (`persistMessageListened` queue + `message.listened` cache sync); KLIPY GIF picker (`#appGifPickerSheet`) with encrypted GIF sending and previews; Instagram-style E2EE `9:16` shared story cards (with author overlay, music subtitle, in-place viewer playback, and 24-hour expiration state); non-interactive E2EE status pill in chat headers; photo and GIF messages framed by the same bubble as text; global popup menu lock (`window.pgMenuLock`) across chat, comment, and story action menus that blocks background scroll, keeps a long-press menu open after the finger is lifted, and closes it on the next tap outside; emoji reactions; replies; photo editing/replacement; Telegram-style upward infinite scroll for older chat messages with anchor-locked scroll preservation; Telegram-style conversation history clearing (`POST /api/messages/conversation/clear`, self or both while keeping the chat in the list); read receipts (single/double checkmarks); real-time activity indicators (`typing`, `recording voice`, `choosing a photo`) and live `Online` / `Offline` partner presence; instant zero-flash bottom-tab switching with persistent stationary `.bottom-nav` (across every route including `/requests` and `/editprofile`), idle main-tab warming, GPU-composited child/thread slide transitions (`pgNavPushIn`, `dmThreadSlideIn`), chat `pointerdown` prefetching, and concurrent E2EE decryption; YouTube embed modal with clickable timecodes; shared posts that return directly to the originating chat and exact scroll position (including auto-loading older pages) on close or Back.

### 2. Real-Time Messaging via Durable Objects WebSocket Hibernation
- Dedicated worker (`workers/realtime`) hosting per-user `UserHub` Durable Objects using the Cloudflare WebSocket Hibernation API.
- CSWSH protection (`Origin` + `Sec-Fetch-Site`), per-user/per-IP connection rate limits, instant delivery of messages, edits, deletions, reactions, live online/offline presence (`presence.update` scoped to authorized conversation partners), chat activity indicators (`text`, `voice`, `photo`), read/listened receipts, and E2EE device events, with automatic fallback polling if WebSockets disconnect.

### 3. Personalized Recommendation Engine
- Dual-factor affinity graph (`user_affinity` + `user_tag_affinity`) combined with direct like-interest signals (`viewer_liked_authors`, `viewer_liked_tags`, `viewer_liked_music`) and multilingual Latin/Cyrillic tokenization (`src/recommendations.ts`).
- Bounded affinity (`compressSignal`), audience hold-rate quality (`engagementMultiplier` over dwell, opens, and skips, excluding authors' own views), repeat and skip fatigue (`repeatPenalty`), followed-feed author interleaving, and people suggestions boosted by follow-backs and recent chats while demoting empty accounts.
- Full-catalog "For You" (`explore:v4:all`) ranking prioritizing user like/interest signals and high-like top posts (`75%` personal/similar + `20%` top-liked + `5%` discovery) with seamless archive tail pagination (no hard cap), eager 18-post batch loading with an Instagram-style circular bottom loading spinner (`.explore-load-spinner`), real-origin Cloudflare Edge caching (`/__edge_cache/...`) for public media, iTunes covers, and 5-minute personalized lists + 1-hour Edge-cached tag backfill to protect Cloudflare Workers and Neon DB quotas, plus Related Posts, Similar Accounts, Who to Follow, and batched `IntersectionObserver` telemetry (`POST /api/telemetry`).

### 4. Social Feed, Profiles, Comments & Media
- Post music keeps playing when the user switches to another browser tab on desktop (one Photogram tab at a time, media keys supported); on phones it pauses when the app is hidden and resumes on return, and an open Story pauses together with its music.
- Hashtag and music pages (`/exploretag`, `/exploremusic`) always start with the very first post that used the tag or track, marked with an `ORIGINAL` badge translated into all 4 languages; the rest are ordered by popularity (likes + 2 × comments, newer first on a tie).
- Fast GIFs: the still frame (about 8 KB) appears first and the animation fades in over it, light files are chosen for sending, the picker shows skeleton tiles and opens instantly from the last trending list, and size + still-frame hints travel in the URL fragment (`#498x280/still.jpg`), so chats and comments do not jump.
- Ambient photo background (`window.pgAmbient`): photos that do not fill the frame in Pics Mode, the post modal, and Feed get a softly blurred, slowly drifting glow of the same photo instead of black bars (static with `prefers-reduced-motion`). The Story editor uses the same background around photos that do not fill the screen and saves it into the published Story.
- Optional iOS-style emoji on non-Apple devices, off by default and enabled with `IOS_EMOJI=on` (`src/pages/emoji.ts`, `/emoji/ios/*` proxy in `src/functions/emoji`) that keep the original text for copy and edit, falling back to native emoji; Apple emoji artwork is © Apple Inc. and is not covered by this repository's license.
- Mobile-first Instagram-grade UI in Light and Dark themes with consistent desktop vertical column borders across Feed, Profile, ExploreMusic, ExploreTag, and sublist views, instant page and chat switching without slide animations, universal exact-origin SPA Back navigation restoring open Pics Mode slides, Profile post modals, Comments sheets, loaded grids, and scroll positions, and a shared in-place post modal (`src/pages/postModal.ts`, backed by `GET /api/posts/get`) with flicker-free opening (the already loaded thumbnail stays until the full photo is decoded) and synchronous track cover resets (`setCoverSrcSafe`) so opening a post from Messages, Notifications, Activity, ExploreMusic, or ExploreTag renders directly over the current page without navigating away. Bottom sheets fade out smoothly when swiped down, post action icons share one 2px stroke in Feed, Pics, and the post modal, carousels, suggested accounts and Pics (mouse drag, wheel, arrow keys) glide with their own easing even when the OS turns browser smooth scrolling off, one swipe moves a carousel by exactly one photo, long track names scroll in every post header, the Story viewer and the Story editor, and lists, photos and pages load behind shared animated skeletons (`src/pages/motion.ts`).
- One sound choice for the whole app: muting music in Feed, Pics, a post or a Story keeps it muted everywhere until it is turned back on, and any open window freezes the page behind it, including mouse dragging and Pics arrow keys.
- Calm glass look: refreshed camera logo shared by the app icon, top bar, sign-in page and notification badge, one outline icon set in the navigation, and rounded photos with a compact action bar in Pics. The same look covers posting (photo and caption side by side on a computer), the camera, the messenger, the Story editor and viewer, settings, activity and lists.
- Soft iOS-like touch motion (`src/pages/motion.ts`): buttons, cards and messages sink under the finger and spring back, menus grow from the press point, Stories open from the tapped avatar, sheets and photo carousels stretch like rubber at their edges and leave at finger speed, and likes, reactions and new messages pop in.
- Double-tap heart reaction on posts, mobile two-finger pinch-to-zoom with snap-back animation, long-press circular profile avatar zoom preview (`#avatarZoomOverlay`), high-priority eager top feed & Explore grid images with async decoding (hover-only Explore likes/comments badge without image zoom), flicker-free fast-swipe comments sheet dismissal, and fullscreen vertical Pics Mode featuring instant cached-thumbnail display with background full-res upgrade (`upgradePicsImg`, `pointerdown` pre-hydration, `idx - 1 .. idx + 4` buffer) and separated heart vs. likes-list tap targets (`.pics-like-count-btn`).
- Threaded comments with replies, author likes, pinning, unified context-menu actions (long-press on mobile / right-click on desktop), `ADMIN_PERMISSIONS` (`comments.delete` / `*`) moderation delete support, Instagram-style `@username` mention autocomplete across comments, messenger chats, and post captions, KLIPY GIF comments (`src/functions/klipy/index.ts`, `src/pages/gifPicker.ts`) via server-proxied trending/search bottom sheet (`GET /api/klipy/trending`, `GET /api/klipy/search`) with touch + mouse swipe-down dismiss, and responsive like lists (`src/pages/likelist.ts` - centered desktop modal and mobile bottom sheet with tap/swipe-down grabber across Feed, Profile, Explore Pics Mode, and Comments).
- Hashtag discovery (`src/pages/exploretag.ts`): clickable `#hashtags` across Latin, Cyrillic, and Kazakh scripts in Feed, Profile, Explore Pics Mode, and comments opening `/exploretag?tag=<tag>` (`/hashtag`, `GET /api/exploretag`) with exact tag matching, cover preview, post count, empty state, and paginated 3-column grid.
- Client-side image compression/cropping to WebP stored in R2, adaptive aspect ratios (`Original`, `1:1`, `4:5`, `3:4`, `9:16`, `16:9` up to `1.91:1`), multi-photo Instagram/TikTok carousels (up to 10 photos per post in `post_media`, locked to slide 1's aspect ratio with per-slide zoom/pan and touch + mouse swipe across Feed, Profile modal, and Pics Mode), and full post editing (`/editpost/:id`, `POST /api/posts/update`) for both captions and photos with an `Edited` (`edited_at`) badge and `ADMIN_PERMISSIONS` support.
- Server-side 18+ image moderation (`src/functions/moderation/index.ts`) via Cloudflare Workers AI (`@cf/mistralai/mistral-small-3.1-24b-instruct` + `@cf/meta/llama-4-scout-17b-16e-instruct`) for post creation, post edits, and avatar uploads with 4-language localized rejections, rate limits, and SHA-256 Edge verdict caching.
- iTunes music integration (`src/functions/itunes/index.ts`, `src/pages/choosemusic.ts`, `src/pages/exploremusic.ts`): trending charts by default, live track search, interactive 44-bar waveform clip trimmer (`5-30 s`, saved as `music_start`/`music_end`), swipe-down sheet dismiss, clickable Instagram-style track subtitle under post headers opening `/exploremusic?trackId=<id>` (streaming preview player, `Download on iTunes`, `Provided courtesy of iTunes`, and paginated grid of posts using the track), dual-deck smooth `GainNode` crossfade on swipe/scroll across Pics Mode, Feed (`syncVisibleFeedMusic`), and Stories with silent-WAV mobile autoplay unlock (`prepareGesture`), adjacent track pre-resolution, in-flight lookup deduplication, CDN-cached immutable track covers (`/api/itunes/cover/:id`, 7-day `CDN-Cache-Control`), and direct Apple CDN media playback with same-origin fallback proxies.
- Mobile-only fullscreen in-browser camera (`src/pages/publishmenu.ts`, `/publishmenu`) with live format switching (`9:16` default, persisted in `localStorage`), rear-camera torch probing + screen-flash fallback, WYSIWYG capture crop, instant IndexedDB handoff into `/publishpost`, in-place opening, viewport-safe `inset` sizing with mode labels that fit narrow (`320px`) phones, and an in-session Camera/Gallery append modal for multi-photo shoots that opens only from the `+` tile (hidden overlays stay hidden during page changes).
- **Stories (`src/stories.ts`, `src/pages/publishstories.ts`, `src/pages/storyViewer.ts`, `src/pages/storyViewerList.ts`)**: Server-persisted 24-hour stories stored in PostgreSQL/D1 (`stories`, `story_views`, `story_likes`) and Cloudflare R2 (`/media/stories/*`) with Workers AI 18+ moderation, multi-device cross-sync (`/api/stories/feed`, `/api/stories/rings`, `/api/stories/user`), automatic expired story R2 + Edge Cache cleanup (`pruneExpiredStories`), `/feed` horizontal tray showing own story and active (`< 24h`) stories of followed users right next to "Your story", unseen authors first and then ranked by `scoreStoryAuthor` (time-decayed `user_affinity` including story likes, recent accepted DM activity, mutual follow, and freshness; newest 400 active stories kept), story camera mode (`/publishmenu?mode=story`), fullscreen `/publishstories` editor (opened in place) with magnetic center snap, 15-second iTunes music clip trimmer, and draggable/resizable text stickers baked to canvas; global Photogram-gradient avatar rings (`.pg-story-avatar-ring`, turning pure gray cross-device once all active stories of a user are seen until a newer story is published), 15-second fullscreen viewer with auto-advance, taps, arrow keys, and horizontal swipes between tray authors (next author preloaded) layered above post/Pics/comment modals (`z-index: 22200`) with instant post music stop on open, Instagram-style relative age (`s`/`m`/`h`) beside the author username, always-visible `iTunes` badge at the end of the music subtitle, frameless shadowed share and author viewers buttons, menu-dismiss playback resume (guarded against stray `pointerup` closes) with music truly paused and resumed from the same second (`pgPostMusic.hold` / `release`) while the viewers sheet, menus, replies, or press-and-hold are active, synchronized left-tap story & music restart (`forceRestart`), E2EE DM sharing (`#appShareSheet`), E2EE story replies (`window.sendStoryReply`: Enter or the in-field send button delivers the text with the story card to the author's chat or as a message request, the recipient is always taken from server story data, text is kept on failure, and nothing is ever sent unencrypted), DB-backed grouped `story_like` notifications without Web Push, IDOR-protected deletion (`POST /api/stories/delete` with Edge Cache purge) and author viewers bottom sheet (`GET /api/stories/viewers`, `storyViewerList.ts`) displaying viewer count and like state.
- **Technical & Multilingual SEO (`src/seo.ts`)**: `HTTP 200 OK` guest landing page (`/`), unified `Photogram` / `Фотограм` / `Fotogram` Schema.org JSON-LD (`WebSite`, `Organization`, `WebApplication`, `ProfilePage`), stateless `?hl=ru|en|uz|kz` and `<link rel="alternate" hreflang>` alternates, dynamic `/robots.txt` and `/sitemap.xml` (indexing public `/u/:username` profiles), `X-Robots-Tag: noindex, nofollow` on `/api/*` and `/auth/*`, and Google Search Console ownership verification (`public/google8204d54255a0546e.html`).
- Circular avatar crop modal (`#avatarCropModal`) across profile and edit-profile screens with pinch-to-zoom on mobile, wheel/middle-button/slider zoom on desktop, tap-on-avatar photo change, confirmation-guarded avatar deletion (`POST /api/profile/avatar/delete`), and `ADMIN_PERMISSIONS` (`users.edit` / `*`) support for editing other users' profiles and avatars.
- Instagram-style profile account switcher bottom sheet (`#accountSwitcherSheet` with touch + desktop mouse swipe-down grabber dismiss), dedicated `/accountlist`, 2-step password-verified account deletion (`POST /api/auth/delete-account`), Activity center (`/activity` with formatted GIF comments and reply quotes), Notifications center (`/notifications` with normalized GIF like labels, Instagram-style grouped story likes without Web Push, deep-linking directly to exact posts and highlighted comments/replies, and seamless Back return to `/notifications`), instant in-place 4-language switching in `/settings`, PWA App Permissions panel in `/settings` (Camera, Microphone, Media & persistent storage), and Instagram-style Web Push notifications (VAPID, `src/push.ts`, adaptive monochrome camera badge `/push-badge.svg`, actor avatars, post thumbnails, deep links to exact chats/posts/profiles, and zero duplicate app logos).

### 5. Progressive Web App (PWA) & 4-Language i18n
- Installable PWA (`public/manifest.webmanifest`, `public/sw.js`) with offline fallback (`/offline`) and versioned cache invalidation.
- Full localization across **Russian (`ru`)**, **English (`en`)**, **Uzbek (`uz`)**, and **Kazakh (`kz`)**.

### 6. Security Controls
- **Passwords, Telegram Login & Sessions**: `v2` password hashing (`HMAC-SHA256` with server-only `PASSWORD_PEPPER` + `PBKDF2-SHA256` `100,000` iterations, failing closed with HTTP `500` if `PASSWORD_PEPPER` is absent and transparently upgrading legacy `v1` hashes on login) with timing-safe verification, applied on top of the browser-derived login key (`src/passwordProof.ts`, `c1:` hash prefix with the browser salt, `POST /api/auth/password-kdf`, `POST /api/auth/upgrade-password`; unknown logins get a stable fake salt); new passwords need at least 10 characters and may not be common words, digits only, keyboard rows or the username (checked in the browser with a live hint, and on the server for clients that still send a raw password); race-free registration rate limiting (atomic per-IP attempt counter before `users` queries/hashing + atomic 5/hour success quota slot reservation with release on failure, strict unique-constraint vs. DB-error separation with secret-free logging, and explicit `503 SESSION_CREATE_FAILED` recovery prompt); optional Telegram Login Widget authentication (`src/telegramAuth.ts`, `/auth/telegram`, `/auth/telegram/complete`) with server-side `HMAC-SHA256` (`timingSafeEqual`) & 5-minute replay checks, signed `HttpOnly` pending cookie (`pg_tg_pending`), SSRF-hardened Telegram CDN avatar import with 18+ Workers AI moderation, best-effort `bio` import via Bot API `getChat`, mandatory User Agreement + password setup for E2EE history sync, and 1-click re-login for existing Telegram-linked accounts; `HttpOnly`, `Secure`, `SameSite=Lax` session cookies; session revocation on password change and lost-device recovery; server-enforced 1-hour new-device session cooldown (`NEW_DEVICE_COOLDOWN`, `403` + `Retry-After`) computed from `sessions.created_at` blocking password change, account deletion, E2EE lost-device recovery, and password-based backup deletion from fresh logins while preserving immediate control on older trusted sessions.
- **Request & Media Hardening**: Canonical domain enforcement (`301`/`308` redirect from `www.photogramapp.com` and `photogramapp.pages.dev` to `https://photogramapp.com` with leading-slash normalization), atomic rate limiting (`auth_rate_limits`), CSRF checks (`Origin` / `Sec-Fetch-Site`), strict allowlisted R2 `/media/*` access control with DM attachment membership verification (`private, no-store`), unified canonical public media Edge Cache URL (`buildPublicMediaEdgeCacheUrl` / `purgePublicMediaEdgeCache` covering posts, avatars, stories, and expired story pruning) with bounded non-immutable TTLs (`max-age=86400` for posts/avatars, `max-age=3600` for stories), SSRF-hardened Link Preview proxy with raster magic-byte verification, and security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and strict per-request trusted-only cryptographic nonce CSP with zero `'unsafe-inline'` in `script-src`).
- **Known Security Trade-offs & Threat Model**: Key Transparency is not implemented (first-contact verification relies on TOFU + optional Safety Number/QR comparison). Compromising the Neon DB or R2 storage alone yields only encrypted ciphertext and metadata, whereas compromising the web server delivering application JS executes within the web origin; leaking a Recovery Key exposes backed-up history but not active Double Ratchet session keys.

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Edge Compute** | [Cloudflare Pages](https://pages.cloudflare.com/) & [Workers](https://workers.cloudflare.com/) | SSR HTML, REST APIs, static assets |
| **Realtime** | [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/) | WebSocket Hibernation (`UserHub`) |
| **Database** | [Neon PostgreSQL](https://neon.tech/) (`@neondatabase/serverless`) | Primary relational store (with D1/SQLite parity) |
| **Object Storage** | [Cloudflare R2](https://developers.cloudflare.com/r2/) | Posts, avatars, AES-GCM encrypted DM media & voice |
| **Image decoders** | `libheif-js` (LGPL-3.0), `utif2` (MIT), `@jsquash/jxl` (Apache-2.0) | HEIC/HEIF, TIFF & JPEG XL in browsers that cannot open them |
| **E2EE & QR** | `@privacyresearch/libsignal-protocol-typescript`, `qrcode-generator` | Signal Protocol X3DH/Ratchet, Safety Numbers, QR |
| **Language & Build** | TypeScript (strict), [esbuild](https://esbuild.github.io/) | `dist/e2ee.js` (IIFE) + `dist/_worker.js` (ESM) |
| **Styling & PWA** | Vanilla CSS variables, Service Worker, Web Push (VAPID) | Light/Dark design system, offline support, notifications |

---

## Project Directory Map

```text
Photogram/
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
│   │   └── e2ee.ts                     # Browser Signal E2EE engine, TOFU, Web Locks, QR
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
│   │   │   └── 2026-12-28_account_keys.sql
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
│   ├── dbBackup.test.mjs               # Encrypted database backup & verified restore suite (PGlite)
│   └── authRegister.test.mjs           # Atomic registration quotas, v2 PASSWORD_PEPPER, weak passwords, browser login key, DB & session failure suite
├── tools/                              # Database backup & restore, list of recorded errors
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

---

## Quickstart & Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- [npm](https://www.npmjs.com/)
- [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

### 1. Install Dependencies
```bash
git clone https://github.com/itisislom/photogram.git
cd photogram
npm install
```

### 2. Configure Environment & Bindings
Copy `wrangler.toml.example` to `wrangler.toml` and configure your Cloudflare R2 bucket, service binding to `photogram-realtime`, and secrets (`DATABASE_URL` for Neon PostgreSQL, `PASSWORD_PEPPER` for `v2` password hashing, VAPID keys for Web Push, `KLIPY_API` for GIF search/trending, `TELEGRAM_BOT_TOKEN` & `TELEGRAM_BOT_USERNAME` for Telegram Login, optional `ALERT_TELEGRAM_CHAT_ID` for error alerts from the same bot, optional `IOS_EMOJI=on` to enable iOS-style emoji images; native system emoji are used by default) in `.dev.vars` locally or in Cloudflare Pages project settings.

### 3. Build, Test & Run Locally
Build the client E2EE bundle + Pages worker and run the automated E2EE & security test suite:
```bash
npm run build:pages
npm test
```
Start the realtime Durable Objects worker and the main Pages dev server in separate terminals:
```bash
npm run dev:realtime
npm run dev
```
Open `http://127.0.0.1:8787` in your browser.

### 4. Production Deployment
Apply any pending SQL migrations in `src/db/migrations/` to Neon PostgreSQL, then deploy:
```bash
npm run deploy:realtime
npm run deploy:pages
```

### 5. Errors & Backups
Server failures and uncaught browser errors are grouped in the `error_events` table for 30 days. Quoted text, links, emails, long codes and usernames in addresses are cut out before storing. `npm run errors` lists them.

```bash
npm run backup:key                 # once: adds BACKUP_KEY to .dev.vars
npm run backup                     # encrypted snapshot of the database in ~/Photogram-backups
npm run backup:check -- <file>     # verify a file
npm run backup:restore -- <file>   # into the empty database in RESTORE_DATABASE_URL
```
Keep `BACKUP_KEY` and `PASSWORD_PEPPER` in a password manager: without the first a backup cannot be opened, without the second nobody can sign in with a password after a restore. Media files in R2 are not part of the backup.

---

## License

Photogram is **Source-Available (All Rights Reserved)** - the code is publicly visible on GitHub for transparency and independent security inspection, while copying, modifying, redistributing, or hosting clones of the application, backend, UI, or Photogram branding is prohibited without written permission from the author.

The standalone client E2EE module (`src/client/e2ee.ts` / `/e2ee.js`), which integrates `@privacyresearch/libsignal-protocol-typescript`, is licensed separately under **GNU GPL v3.0 (`GPL-3.0-only`)** ([`src/client/LICENSE-GPL-3.0.txt`](src/client/LICENSE-GPL-3.0.txt)). Third-party open-source attribution notices are listed in [`THIRD_PARTY_LICENSES.txt`](THIRD_PARTY_LICENSES.txt).

See the [LICENSE](LICENSE) file for complete terms.

---

Made By Islom Sadriddinov
