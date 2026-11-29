# Portfolio — Muhamad Naufal Nazih

Static portfolio built with Next.js (App Router), TypeScript and Tailwind CSS. The hero is a "terminal decrypt" panel that scrambles and locks into one project; the full project list is always visible below it, with or without JavaScript.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # schema, content, hero logic, components
npm run build      # fails if any content file breaks its rules
```

## Edit content

All content lives in `content/` (no code changes needed):

- `content/projects/<slug>.json` — copy an existing file. Fields: `title`, `reelName` (A-Z, 0-9, space, max 16), `summary` (max 120 chars), `stack` (may be empty), `status`, `liveUrl`, `repoUrl`, `order`.
- `content/experience/<slug>.json` — `role`, `org`, `period`, `summary`, optional `certificate` (slug of a certificate), optional `order`.
- `content/certificates/<slug>.json` — `title`, `issuer`, `issued` (`YYYY-MM`), `image` (file in `public/certificates/`, path starting `/certificates/`), optional `pdf`.

Status rules (enforced at build):

| status | buttons | `liveUrl` | `repoUrl` |
| --- | --- | --- | --- |
| `live` | Live Demo + Repo | required | required |
| `repo` | Repo | forbidden | required |
| `demo` | Live Demo | required | forbidden |
| `private` | none | forbidden | forbidden |

Experience and Certificates sections (and their menu links) appear automatically once the first file exists.

## Certificates and privacy

Everything in `public/` is a public URL. Before adding a certificate image, cover the student ID (NIM), the certificate number and any QR code. Strip metadata from any PDF you add.

## Deploy

Push to GitHub, import the repo in Vercel (framework: Next.js, no environment variables needed). The site uses `*.vercel.app` until a custom domain is added.

Fonts (Inter, JetBrains Mono) are self-hosted in `src/app/fonts/` under the SIL Open Font License (see the license files there).
