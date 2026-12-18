# GST Invoice Checker

One HTML page (`index.html`) plus a small Node server (`server.js`) with no dependencies.

- Invoices, the activity log and comments are saved on the server in `data/state.json`, so everyone who opens the site sees the same data. Each open page checks for teammates' changes every 8 seconds.
- Uploaded bill photos and PDFs are read automatically when `ANTHROPIC_API_KEY` is set. Without it, people type the fields in by hand.

## Run locally

```
node server.js
```
Open http://localhost:3000

## Settings (environment variables)

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port to listen on |
| `DATA_FILE` | `./data/state.json` | Where the shared data is saved |
| `ANTHROPIC_API_KEY` | empty | Turns on automatic bill reading |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` | Model used to read bills |

## Deploy

Works on any host that runs Node 18+ (Render, Railway, Fly.io, a VPS). Use start command `npm start`.
Point `DATA_FILE` at a **persistent disk/volume**; on most free tiers the normal file system is wiped on every redeploy.

There is no login yet: anyone with the URL can see and change the data. Put it behind your host's password protection, or keep the URL private.
