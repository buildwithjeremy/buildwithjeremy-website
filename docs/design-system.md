# Design system: Build with Jeremy + Build My System

One design system, two sites. This is the only doc for it; both sites' CLAUDE.md files point here instead of repeating it. Brand voice, copy, pricing and page structure are per site and live in each CLAUDE.md.

## What is shared, and how

`src/styles/tokens.css` is byte-identical in `buildwithjeremy-website` (canonical) and `buildmysystem-website` (vendored copy). It holds:

- the palette (`:root` light, `.dark` dark) and layout variables
- the dark-mode mechanism: `@custom-variant dark` so Tailwind `dark:` follows the `.dark` class the theme toggle sets, not the OS
- the brand `@theme` block (colors, fonts)
- base, prose, buttons, card, theme-aware and inverse-section utilities, brand color utilities, the floating site header, `.kicker`, focus states, stat/testimonial/FAQ styles, motion, `.theme-toggle`, and a global reduced-motion guard

`src/scripts/motion.ts` is shared the same way (scroll fade-ins and the header's scrolled state)

Each site's `src/styles/global.css` is `@import "tailwindcss"`, then `@import "./tokens.css"`, then site-only rules (BMS: the hero animation stack).

**The rule:** edit `tokens.css` and `motion.ts` in buildwithjeremy-website only. Copy them to buildmysystem-website in the same sitting and ship both. `npm run check:shared` in either repo compares the shared files against the sibling clone at `../<sibling>` (or `SHARED_SIBLING_DIR`) and warns on drift. It never fails a build.

Not shared, on purpose: `pricing.ts`, copy and nav, brand voice, `schema.ts` entity facts, `llms.txt`, Keystatic/MDX (BWJ blog only), the BMS hero animation stack, `trailingSlash` (BWJ `always`, BMS `never`, each matching what Google indexed), GA ids. Components such as `ThemeToggle`, `QuickAnswer` and `BrandHandoff` exist in both repos with brand-specific copy; keep their markup on the shared classes below so they render the same way. Decision record: BWJ-Ops `website-design-system-sharing-2026-09-28.md`.

## Colors

| Name | Hex | Variable | Use |
|---|---|---|---|
| Brand Purple | #5565f1 | `--color-brand` | Primary brand color, links, nav active states, general accents |
| Primary Blue | #122fed | `--color-primary` | Authority and trust elements, headings |
| Accent Green | #4dfe43 | `--color-accent` | CTAs, highlights, success, stat numbers, checkmarks |

Rules:
1. Keep all icons and accents within one section the same color.
2. Accent Green for action and success. Primary Blue for authority. Brand Purple for identity.
3. Never hardcode Tailwind grays (`text-gray-900`, `bg-gray-50`) or raw `dark:` color pairs for surfaces and text. Use the theme classes, which already switch with the toggle.

Classes:
- Brand: `text-brand` / `bg-brand`, `text-primary-color` / `bg-primary-color`, `text-primary-light`, `text-accent` / `bg-accent`, `text-accent-dark` (icons on light backgrounds)
- Surfaces and text: `theme-bg-primary|secondary|tertiary`, `theme-text-primary|secondary|tertiary|muted`
- Inverse sections (dark in both themes, e.g. footers and dark CTA bands): `theme-bg-inverse`, `theme-text-inverse`, `theme-text-inverse-muted`, `theme-text-inverse-faint`, `theme-border-inverse`, `theme-bg-inverse-card`, `btn-outline-inverse`. Headings inside `theme-bg-inverse` pick up `--text-inverse` automatically.
- Borders: `style="border-color: var(--border-color);"` or the `card` class.

## Typography

Plus Jakarta Sans (the BWJ logo typeface, adopted on both sites 2026-12-13), self-hosted as a variable font (`@fontsource-variable/plus-jakarta-sans`, weights 200-800, imported and the latin file preloaded in each Layout). No Google Fonts request, no second family. Headings are `font-bold`, tightened and balanced in the base layer.

Type scale (tokens.css, components layer, fluid with the viewport): `type-display` (page heroes), `type-h1`, `type-h2` (section headings), `type-h3`, `type-lead` (the paragraph under a hero heading). Use these instead of choosing `text-4xl`/`text-5xl` per page. Prices and stats use `tabular` (fixed-width digits); `<Price>` already does.

- H3: `text-xl` or `text-lg`
- Stat values: `text-accent`, `text-3xl md:text-5xl font-bold`

- The short line above a heading: `.kicker`. Plain, gray, as typed.

## Keep it from looking generated

Removed from both sites 2026-12-07 (WI 262aecee). Do not bring them back:
- Labels above headings inside a chip, or in uppercase with wide letter-spacing. Use `.kicker`.
- Gradient or animated headline text. Emphasis is `text-brand`, one solid color. (`text-gradient` and `text-gradient-accent` still exist as solid-color aliases for old markup.)
- Blurred color glows behind images, purple-to-blue gradient bands, pulsing dots. Closing CTA bands are solid `bg-brand-dark`.
- Cards that lift on hover but go nowhere. `.card` tints its border; only `a.card` lifts.

Pills are for things you can click (buttons, nav, filter links) and for a plan badge such as "Recommended".

## Copy punctuation

No em dashes in paragraphs, subheadings, FAQ answers, meta descriptions or anything that is a full sentence (Jeremy, 2026-12-09). Use a period, comma, colon or parentheses. An em dash may stay only as a sparing separator in a short label, a title separator in `<title>`, or an attribution line ("— Name, Source").

## Logo (buildwithjeremy.com)

Locked 2026-12-13: lowercase "build with jeremy", outlined from Plus Jakarta Sans 700; the dot of the j is the only accent. Use `<BwjLogo>` (src/components/BwjLogo.astro), never live text. `variant="auto"` (header) follows the theme: ink #00031a with a purple #5565f1 dot in light, #f2f2f2 with a neon green #4dfe43 dot under `.dark`. `variant="on-dark"` (footer, any surface dark in both themes) is always the dark version. Neon green never sits on a light background. Minimum 120 px wide; below that use the icon (the j on a dark tile: favicon set in `public/`, sources and the full web kit in `src/assets/brand/bwj-logo-v1/`, guide PDF there too). Favicon is the dark tile in every theme; the default share image is `public/og-image.png` (dark). Colors are in global.css (`.bwj-logo`), not tokens.css, because buildmysystem.co has its own mark.

## Header

`.site-header` > `.site-header-bar` > `.site-header-row`: a floating, see-through outlined bar (blurred glass, 4rem tall, at most 68rem wide), that turns into a rounded panel when the mobile menu opens. Links are `.nav-link`, menu rows `.nav-panel-link`, both with `.is-active`. The header takes no space in the flow: the first element in `<main>` runs underneath it and gets a spacer of `--header-h`, so its background reaches the top of the window. If that first element is a flex container, give it `pt-(--header-h)` as well (see `checkout/`).

## Motion

One easing (`--ease-soft`), small distances, once per page view:
1. On load, the block holding the `h1` fades up line by line and the element beside it follows. CSS only, no markup needed.
2. On scroll, `motion.ts` fades in each section's heading block (a short rise) and its images (a slight settle from 97% scale), once, only if they started below the fold. Body copy and cards do not move. Articles, `.prose`, forms and anything inside a card are skipped. Opt out with `data-no-reveal`.
3. Between pages, a crossfade with the header held still (browsers without view transitions just navigate).

Nothing is hidden by CSS alone, so pages are complete without JavaScript, and all of it is off under `prefers-reduced-motion`.

## Primitives

- Buttons: `.btn` plus one of `.btn-primary` (purple, main CTA), `.btn-secondary` (blue), `.btn-accent` (green, use sparingly), `.btn-outline` (outlined purple), `.btn-outline-inverse` (on inverse sections).
- Cards: `.card`, or `rounded-xl` / `rounded-2xl` with a `--border-color` border and a subtle hover (`hover:border-accent`).
- Icons in sections: `bg-{color}/10` backgrounds, `h-12 w-12` small, `h-16 w-16` large.
- Images: `.webp`, hero images `rounded-2xl shadow-2xl`, descriptive `alt` always.

## Dark mode

The theme toggle (footer only, small) sets or removes `.dark` on `<html>`, defaulting to the OS preference until the visitor chooses. All variables flip under `.dark`; inverse sections stay dark. Tailwind `dark:` utilities follow the same class because of the `@custom-variant` in tokens.css.
