# Font policy (100% Free Commercial-Use Open-Source Fonts)

This project strictly uses **SIL Open Font License 1.1 (OFL 1.1)** free commercial-use fonts only and avoids declaring proprietary system fonts in CSS or static assets.

## Web UI Fonts (Self-hosted via `next/font/google` in `app/layout.tsx`)

All fonts are downloaded at build time and self-hosted by Next.js / Vercel (zero runtime dependency on external font CDNs):

- **Inter** (`--font-inter`, weights 400 / 500 / 600 / 700) — SIL OFL 1.1 (Latin / numerals)
- **Noto Sans TC** (`--font-noto-sans-tc`, weights 400 / 500 / 600 / 700) — SIL OFL 1.1 (Primary for `zh-TW` / `zh-HK`)
- **Noto Sans JP** (`--font-noto-sans-jp`, weights 400 / 500 / 600 / 700) — SIL OFL 1.1 (Primary for `ja`)
- **Noto Sans SC** (`--font-noto-sans-sc`, weights 400 / 500 / 600 / 700) — SIL OFL 1.1 (Primary for `zh-CN`)

`app/globals.css` binds `--font-site-sans` according to `html[lang]` so every language renders authentic glyph shapes using 100% SIL OFL 1.1 fonts without falling back to proprietary system fonts (`PingFang`, `Microsoft YaHei`, `Hiragino`, `SimSun`, `Yu Gothic`, `Meiryo`, `MS PGothic`, `Times New Roman`, `Georgia`).

## Server-side PDF Generation

- `public/fonts/NotoSansSC-Regular.ttf` — **SIL OFL 1.1** (used by `app/api/kaiyaku/route.ts` and `pages/api/send-form.ts` via `pdf-lib` + `fontkit`).
