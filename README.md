# Adir Assayag · Visualisations (pitch site)

Hebrew, right-to-left pitch site for Adir Assayag's studio: a scroll-driven palace film intro, then the render gallery, projects, about and contact.

- Stack: Vite 5 + React 18, self-hosted fonts (@fontsource), strict CSP.
- `npm ci` then `npm run dev` to work locally, `npm run build` for the static build in `dist/`.
- Deployed on Vercel (project `adir-assayag`), connected to this repo: every push to `main` goes live: build `npm run build`, output `dist`. Security headers live in `vercel.json`.
- `tools/video/` records and composes the desktop + mobile client video (see its README).
- The intro film frames (`public/rann`) are a Scrolltide sample render, not Adir's work: replace them before this becomes his real site.
