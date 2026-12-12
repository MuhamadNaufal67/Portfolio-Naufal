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

- `content/projects/<slug>.json` — copy an existing file. Fields: `title`, `reelName` (A-Z, 0-9, space, max 16), `summary` (max 120 chars), optional `role` (what you did, 2–60 chars, e.g. `Full-stack developer (solo)`; shown under the title on the Work card), `stack` (may be empty), `status`, `liveUrl`, `repoUrl`, `order`, optional `image` + `imageAlt` (a screenshot in `public/projects/`, path like `/projects/<name>.png`; allowed for every status, including `private`, but a screenshot of a private project must have institution names and logos removed first; the build fails if the file is missing).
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

### Optional files

Each of these shows up on its own once the file exists, and stays hidden until then (rebuild after adding one):

| file | where it appears |
| --- | --- |
| `public/photo.jpg` / `.webp` / `.png` | round portrait beside your name in the hero |
| `public/avatar.png` / `.webp` / `.jpg` | illustrated avatar in the Contact panel |
| `public/cv.pdf` | "Download CV" button in the hero and the Contact panel |

Before adding `cv.pdf`, remove anything you would not post publicly (NIK, home address, ID numbers) and strip the PDF metadata.

## Certificates and privacy

Everything in `public/` is a public URL. Before adding a certificate image, cover the student ID (NIM), the certificate number and any QR code. Also cover the signer's NIP or any other personal ID printed under their name or signature.

Do not put a certificate PDF in `public/` if it contains a QR code or any number (certificate number, NIM, NIP): a PDF keeps that data even when the page looks covered. Publish the redacted image instead. Strip metadata from any PDF you do add.

Do not leave a certificate pack or its extracted folder in `public/` either: extract it at the repo root so the images land in `public/certificates/` and the JSON in `content/certificates/`, then remove the archive.

## Deploy

Push to GitHub, import the repo in Vercel (framework: Next.js, no environment variables needed). The site uses `*.vercel.app` until a custom domain is added.

The link preview image, `sitemap.xml` and `robots.txt` use the production domain Vercel provides. After adding a custom domain, set `NEXT_PUBLIC_SITE_URL` (for example `https://your-domain.dev`) in the Vercel project settings and redeploy.

Fonts (Inter, JetBrains Mono, Instrument Serif Italic) are self-hosted in `src/app/fonts/` under the SIL Open Font License (see the license files there).
