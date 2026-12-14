# Build with Jeremy logo v1 (locked 2026-12-13)

Web subset of the brand kit, staged here for work item 0405e4a9 (https://build-suite.vercel.app/dev/work-items/0405e4a9). Nothing here is wired into the site yet; that PR moves the favicon set into `public/`, builds `BwjLogo.astro` from `logo/bwj-wordmark-color-on-light.svg`, and sets the share image.

- `logo/`: outlined wordmark SVGs (color on light, color on dark, black, white, purple, green-on-dark-only). Path 1 = letters, path 2 = the j-dot.
- `favicon/`: dark tile set (the site default), head snippet, web manifest.
- `social/`: 1200x630 share images (dark is the default).
- `bwj-brand-guide.pdf`, `colors.json`: rules and colors.

Rules: the dot is the only accent (purple #5565f1 on light, neon green #4dfe43 on dark only); never retype or recolor the letters. Full kit (EPS, PDF, all PNG sizes, avatars): Google Drive "Build with Jeremy · Brand Kit · Logo v1". Regenerate from `projects/bwj/brand_kit.py` in buildwithjeremy/bwj-design.
