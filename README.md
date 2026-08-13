<div align="center">

# 🌑 Nocturne API

### Tiny backend that lets [Nocturne](https://github.com/codennomad/Nocturne) publish & sync sketchbook pages across devices.

*Fastify 5 + TypeScript · file-based storage · no database.*

<br />

[![Stars](https://img.shields.io/github/stars/codennomad/Nocturne-api?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne-api/stargazers)
[![Forks](https://img.shields.io/github/forks/codennomad/Nocturne-api?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne-api/network/members)
[![License](https://img.shields.io/badge/license-MIT-8B0000?style=for-the-badge)](./LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/codennomad/Nocturne-api?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne-api/commits)
[![Top Language](https://img.shields.io/github/languages/top/codennomad/Nocturne-api?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne-api)

<br />

[![Fastify](https://img.shields.io/badge/Fastify_5-000000?style=for-the-badge&logo=fastify&logoColor=white)](https://fastify.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-000000?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-000000?style=for-the-badge&logo=nodedotjs&logoColor=339933)](https://nodejs.org)

</div>

---

## 📖 What is this?

The companion backend for **[Nocturne](https://github.com/codennomad/Nocturne)**, an experimental
digital sketchbook. By default the sketchbook keeps its pages in the browser (`localStorage`) — this
tiny service lets it **publish & sync** those pages across devices instead.

There's no database. A personal sketchbook doesn't need one, and this deploys anywhere with a disk:

- 📄 Pages live in `data/pages.json`
- 🖼️ Images arrive as `data:` URLs, get decoded, written to `data/uploads/`, and served at `/uploads/<file>`
- 🔒 Writes (create / update / delete) require a bearer token when `NOCTURNE_TOKEN` is set; **reads are public**

## ✨ Features

- **🪶 Zero dependencies for storage** — plain JSON + the filesystem, no DB to run or migrate.
- **🖼️ Inline image handling** — a page posted with a base64 `data:image/...` URL is decoded to disk and the response keeps the hosted `/uploads/...` path.
- **🔐 Optional bearer-token auth** — set `NOCTURNE_TOKEN` to protect writes; leave it empty for open writes in local dev.
- **🌍 CORS enabled** — ready to be called from the Nocturne frontend on another origin.
- **📦 Portable deploy** — `data/` holds all state; back it up or mount a volume and it runs anywhere.

## 🛠️ Tech Stack

| Layer | Tech |
| --- | --- |
| Framework | **Fastify 5** |
| Language | **TypeScript** (ESM) |
| Runtime | **Node.js** |
| CORS | `@fastify/cors` |
| Static files | `@fastify/static` (serves `/uploads`) |
| Storage | filesystem — `data/pages.json` + `data/uploads/` |
| Dev | `tsx watch` |

## 🏗️ Architecture

```
Nocturne (React SPA)  ──HTTP──▶  Nocturne API (Fastify)
      localStorage                 ├── data/pages.json     (page records)
      ⇄ publish/sync               └── data/uploads/<file> (decoded images → /uploads/<file>)
```

- **`src/index.ts`** — Fastify server, routes, and the bearer-token guard on write routes.
- **`src/store.ts`** — dependency-free persistence: read/write `pages.json`, decode `data:` URLs to `data/uploads/`, clean up image files on update/delete.
- **`src/types.ts`** — the `Page` / `Postit` shapes shared with the frontend's page model.

## 🌐 API

| Method | Route              | Auth  | Notes                                         |
| ------ | ------------------ | ----- | --------------------------------------------- |
| GET    | `/api/health`      | —     | `{ ok, name }`                                |
| GET    | `/api/pages`       | —     | `{ pages: [...] }`, newest first              |
| GET    | `/api/pages/:slug` | —     | `{ page }` or `404`                           |
| POST   | `/api/pages`       | token | create; JSON page (image as data URL allowed) |
| PUT    | `/api/pages/:id`   | token | upsert                                        |
| DELETE | `/api/pages/:id`   | token | also deletes the stored image file            |
| GET    | `/uploads/<file>`  | —     | the stored images                             |

When `NOCTURNE_TOKEN` is set, write routes require `Authorization: Bearer <token>`.

## 🚀 Getting Started

```bash
# clone
git clone https://github.com/codennomad/Nocturne-api.git
cd Nocturne-api

# install
npm install

# configure — set NOCTURNE_TOKEN for protected writes (leave empty for open dev writes)
cp .env.example .env

# develop → http://localhost:8010 (tsx watch, hot reload)
npm run dev

# build + run production
npm run build
npm start
```

**Environment** (`.env` — see `.env.example`):

| Var | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8010` | listen port |
| `HOST` | `0.0.0.0` | bind host |
| `NOCTURNE_TOKEN` | *(empty)* | bearer token required for writes; empty = open writes (dev only) |

## 📁 Project Structure

```
Nocturne-api/
├── src/
│   ├── index.ts     # Fastify app, routes, token guard
│   ├── store.ts     # file-based persistence (pages.json + uploads/)
│   └── types.ts     # Page / Postit types
├── data/            # runtime state — pages.json + uploads/ (gitignored)
├── .env.example
└── tsconfig.json
```

> `data/` is created at runtime and holds user-written pages and uploaded images — it is **gitignored** and never committed.

## 🔌 Connecting the frontend

In the [Nocturne](https://github.com/codennomad/Nocturne) app, set `VITE_API_URL` to this server's
URL and rebuild. The app then loads, publishes, and deletes pages through the API (image upload
included), with a token field in the Studio for the author. Without `VITE_API_URL`, the app stays
local-first (`localStorage`).

## 📸 Screenshots

> Screenshots coming soon.

## 🔗 Related

- 📓 **[Nocturne](https://github.com/codennomad/Nocturne)** — the React sketchbook frontend this API serves.
- 🌐 **[Live demo](https://nocturne.codennomad.com)**

## 📝 License

Released under the [MIT License](./LICENSE) © 2026 **codennomad**.
