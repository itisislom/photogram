# Photogram

A social network for photos, Stories and music with a private messenger inside.
Live at **[photogramapp.com](https://photogramapp.com)**, works in the browser and installs as an app on a phone or computer.

## What it is

Photogram puts two things in one place: a public side, where people share photos, and a private side, where chats are encrypted before they leave the device.

- **Posts and Stories** - up to 10 photos per post, 24-hour Stories, music with a chosen fragment, a built-in camera on phones.
- **Private chats** - text, photos, GIFs, voice messages, replies and shared posts, all end-to-end encrypted.
- **Discovery** - a personal feed, hashtag and music pages, and suggestions based on what you like.
- **Four languages** - English, Russian, Uzbek and Kazakh, with light and dark themes.

## What makes it different

- **Chats open on every device you sign in to.** No codes to copy: your password unlocks the chat key in the browser, and old messages are there. The server stores messages only as ciphertext.
- **The password stays in the browser.** The server receives a derived login key that cannot open your chats.
- **Photos just open.** HEIC from an iPhone, AVIF, TIFF, JPEG XL and other common formats are converted in the browser before upload. Camera RAW is not supported.
- **No frontend framework.** Pages are rendered on Cloudflare's edge and use plain TypeScript.

## What encryption does not cover

- The site serves its own code, so whoever controls the hosting could ship changed code.
- The server sees who writes to whom and when, and which emoji reactions they leave.
- Link previews are on by default and send the address of a link to the server. They can be turned off in Settings.
- Anyone who knows your password can open your chats. Choose a strong one.
- Posts, comments and profiles are not encrypted.
- There has been no independent security audit yet.

Details: [docs/ENCRYPTION.md](docs/ENCRYPTION.md).

## Run it locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/itisislom/photogram.git
cd photogram
npm install
npm run build:pages
npm test
```

Settings, the dev server, deployment and backups: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Documentation

| File | What is inside |
|---|---|
| [ENCRYPTION.md](docs/ENCRYPTION.md) | How chats, devices and backups are protected, and the known limits |
| [FEATURES.md](docs/FEATURES.md) | Every feature in detail |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the parts fit together, security controls, project map |
| [DEVELOPMENT.md](docs/DEVELOPMENT.md) | Setup, tests, deployment, error reports, database backups |

Built with TypeScript, Cloudflare Workers, Durable Objects and R2, Neon PostgreSQL and the Signal Protocol.

## License

Photogram is **Source-Available (All Rights Reserved)** - the code is publicly visible on GitHub for transparency and independent security inspection, while copying, modifying, redistributing, or hosting clones of the application, backend, UI, or Photogram branding is prohibited without written permission from the author.

The standalone client E2EE module (`src/client/e2ee.ts` / `/e2ee.js`), which integrates `@privacyresearch/libsignal-protocol-typescript`, is licensed separately under **GNU GPL v3.0 (`GPL-3.0-only`)** ([`src/client/LICENSE-GPL-3.0.txt`](src/client/LICENSE-GPL-3.0.txt)). Third-party open-source attribution notices are listed in [`THIRD_PARTY_LICENSES.txt`](THIRD_PARTY_LICENSES.txt).

See the [LICENSE](LICENSE) file for complete terms.

---

Made By Islom Sadriddinov
