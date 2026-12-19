# Vinith — interactive developer portfolio

A Vite + React + TypeScript portfolio with Tailwind CSS, Motion, Lucide, Geist, and JetBrains Mono. The monochrome redesign uses three signature effects: a continuous Canvas starfield, interactive skill orbits, and a spring-magnified contact dock. All fonts and project images are served locally.

## Run locally

Use Node.js 22 LTS and npm:

```bash
npm ci
npm run dev
```

Production checks and preview:

```bash
npm run lint
npm run typecheck
npm run build
npm run preview -- --port 4173
```

## GitHub Pages

Repository: https://github.com/Vinithsaireddy/vinith

Site: https://vinithsaireddy.github.io/vinith/

Put this project's contents at the repository root. Under Settings → Pages, select **GitHub Actions**. Push to `main` to run `.github/workflows/deploy.yml`, which installs dependencies, builds, uploads `dist`, and deploys with the official Pages actions. No access token belongs in source or client-side environment variables.

Vite's `base: './'` keeps assets compatible with the `/vinith/` path. Navigation uses section anchors rather than a client-side router. The included robots.txt applies to root/custom-domain deployments; GitHub project sites share their account's root robots.txt.

## Editing

- `src/data/profile.ts`: personal information, experience, and education.
- `src/data/projects.ts`: project descriptions, verified links, screenshots.
- `src/data/skills.ts`: categories, descriptions, icons, orbital membership.
- `src/components/background/AnimatedBackground.tsx`: one fixed Canvas, three star depths, randomized meteors, pointer parallax, hidden-tab cleanup.
- `src/components/skills/`: orbital rotation and accessible filtering/details; static categorized alternative.
- `src/components/contact/FloatingDock.tsx`: pointer-distance spring magnification, keyboard tooltips, mobile static actions.
- `src/components/sections/GitHubSection.tsx`: public GitHub API metadata, lazy request, timeout and retry.
- `src/components/ui/`: reusable command palette and restrained reveal component.
- `src/index.css`: semantic tokens, responsive layout, animation and reduced-motion rules.

`components.json` follows shadcn conventions. Both Vite and TypeScript map `@` to `src`, so `@/components/ui` resolves to `src/components/ui`; no duplicate root `components` folder is needed. Tailwind is already installed via its Vite plugin.

The new brief intentionally replaces the earlier theme toggle, popup cards, and lanyard rail with the requested dark-only design and three motion systems. Cmd/Ctrl+K still opens the keyboard command palette: navigate, pause/resume animation, or copy contact details. The animation preference persists in localStorage and respects the OS reduced-motion preference. All features work without animation.

## Content provenance and limitations

The current brief supplies Vinith's name, role, phone, internship duration, and six requested projects. Email, LinkedIn, extra projects, educational results, screenshots and the downloadable résumé were checked against https://github.com/Vinithsaireddy/Portfolio. DocQuery's current repository provides the React/Node/Express/Pinecone/Groq architecture. No success metrics, unverified live-demo links, or proficiency percentages were invented.

Camera identification, driver monitoring, stock analysis, and diastema descriptions are limited to the user's brief: no independent source repository or screenshots were found. The downloaded résumé is the existing public PDF, unchanged; its older internship dates differ from the new brief's three-month duration. Replace `public/vinith-resume.pdf` when an updated résumé is available. The site uses the latest supplied duration.

GitHub metadata is fetched without authentication only near the GitHub section. Rate limits/offline errors show a retry action and retain the profile link. Star/fork counts are never fabricated. Dates and repository metadata may change after testing.

The adapted Magic UI components and bundled fonts have license notices in `THIRD_PARTY_NOTICES.md` and `public/licenses/`. The starfield is original Canvas code; no paid component is required.

## Browser tests

```bash
npx playwright install chromium
# Keep npm run preview -- --port 4173 running in another terminal.
npm run test:e2e
```

To use installed Chrome, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chrome`.

Tests cover 320, 390, 768, 1024, 1440 and 1920px; horizontal overflow; image loading; axe WCAG checks; keyboard commands; skill focus/filter/pause; motion preference persistence; clipboard success and failure; phone/email/resume actions; desktop dock magnification; reduced motion; mobile menu; and GitHub failure/retry. Deterministic tests mock repository metadata; visual review and deployment checks use the real API. See `verification.md` for measured results and limitations.
