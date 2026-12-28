# Ram Prasad Remi | Portfolio

A Next.js App Router portfolio written in React and TypeScript, with responsive hybrid design, dark and light themes, interactive project/skill filters, a developer terminal, and a canvas-based 3D globe.

## Start developing
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Customize
Edit `data/portfolio.ts` with verified skills, projects, social links, email, profile image path, and resume PDF path. Add real image and resume files under `public/`. Update editorial sections in `app/page.tsx`. Interactive components are under `components/`, and styles are in `app/globals.css`.

Project entries are clearly marked placeholders. For real projects, set placeholder to false, add image, problem, contribution, lessons, stack, GitHub and demo. No invented qualifications or projects are shown. Contact prepares and copies a message without sending; with a configured email, it opens the visitor's email client. No email backend is connected.

## Build and deploy
```bash
npm run typecheck
npm run build
```
Use the Next.js preset for Vercel. The project includes server routes; do not configure the old static `out/` directory.

## RPR Career Agent

Private career administration at `/admin/career/`, with a scheduled GitHub Actions worker, owner-only Supabase Auth and storage, deterministic job matching, and optional Gemini/Gmail. No applications are sent by default. See [setup, safety controls and tests](docs/CAREER_AGENT.md).
