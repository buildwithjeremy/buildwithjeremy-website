Last verified: 2026-12-14

# Build with Jeremy website (buildwithjeremy.com)

Jeremy's personal-brand site: Strategic Ops Partner / fractional COO for small service teams. Custom software is cross-sold to buildmysystem.co. Positioning, voice, ICP, fit criteria and page structure: `docs/agent-notes.md`.

## Stack and commands

Astro 7 (static) + React islands + MDX, Tailwind 4, Keystatic CMS for the blog (admin runs only under `npm run dev` at `/keystatic` locally and is not deployed; config `keystatic.config.ts`), hosted on Vercel (`vercel.json` holds redirects). API routes in `src/pages/api/`: Stripe checkout/subscribe/webhook (see `docs/stripe-integration.md`) and newsletter.

```bash
npm run dev
npm run typecheck      # astro check; CI runs it before the build
npm run build          # prebuild: check:claims; postbuild: check:routes + check:tracking
npm run check:shared   # tokens.css must match buildmysystem-website
```

A red guard script means the change is wrong, not the guard. `check:routes` fails the build when a page ships without one `<h1>`, a title, a description, a canonical, OG tags, or the right sitemap entry.

## Deploy and CI

- The Vercel project `buildwithjeremy-website` (BWJ team) deploys `main` to production on every merge; each PR gets a preview. Vercel Preview holds no MailerLite key on purpose (website standard, side effects rule 2).
- `.github/workflows/ci.yml`, job `build` (npm ci, typecheck, build with its guard scripts), runs on every PR and push to `main` on Node 24, the Vercel project's Node. Rulesets on `main`: `bwj-main` (squash only, required check `build`) and `bwj-main-review` (one approving review). Dependabot: `.github/dependabot.yml`.
- This repo is **public** (personal account `buildwithjeremy`): anything committed is world-readable, history included. Secrets live in Vercel env and 1Password; `.env*` is gitignored.
- Shared working tree: other Claude sessions and the `bwj-seo-weekly` scheduled task work in `~/Documents/buildwithjeremy-website`. Do your work in a `git worktree`, add files by path, never `git add -A`.

## Map

- Layout and SEO meta: `src/layouts/Layout.astro`; JSON-LD helpers `src/utils/schema.ts`
- Pages `src/pages/`, components `src/components/`, images `public/images/`
- Custom-software prices and Stripe price IDs: `src/config/pricing.ts`
- GA4 event contract: `src/config/tracking.mjs` (`docs/tracking.md`); update it with any CTA, service card, pricing control or page change
- Styles: `src/styles/tokens.css` is the canonical shared copy (edit here, copy to buildmysystem-website, run `check:shared`); site-only styles in `src/styles/global.css`; design doc `docs/design-system.md`

## Sources of truth

- Every claim and number: `~/Documents/BWJ-Marketing/proof/proof-points.md` (case studies in `proof/case-studies.md`). Not listed = not approved; `check:claims` enforces retired ones.
- Work status: Build Suite.

## Hard rules

- Changes go through a PR, never a direct push to main: one PR per piece of work (batch small tweaks), squash-merged. The Vercel preview on the PR is the review link.
- Never "BJ" as a monogram or acronym; short forms are "BUILD" or "BWJ".
- Every page: `<Layout>` with title, unique description and JSON-LD; one `<h1>`; descriptive link text; FAQ arrays feed both markup and `faqSchema()`. Full checklist in `docs/agent-notes.md`.

If this file is >60 days unverified, propose a diff at session start.
