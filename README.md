# Zsigmondy Set Explorable Explanation

## Artifact Structure
- `src/` — TypeScript source code and CSS for the interactives.
- `public/` — Static assets served by the website.
- `index.html` — Main webpage and educational content.
- `package.json` — Project dependencies and build scripts.
- `pnpm-lock.yaml` — Locked dependency versions.


## System Requirements
- Node.js (22.12 or later)
- pnpm
- macOS or Linux

## Running Locally
Install dependencies:
```bash
pnpm install
```

Start the local development server:
```bash
pnpm dev
```

Open http://localhost:5173 in your browser.

## Build for Production
```bash
pnpm setup
pnpm build
```