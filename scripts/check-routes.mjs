#!/usr/bin/env node
/**
 * Route and head check. Runs after every build (postbuild), so CI's `npm run build`
 * fails when a page ships without the head Google reads.
 *
 * WHY THIS EXISTS
 * The website standard (bwj-dev-standards `website-engineering-standard`, check 6)
 * asks CI to prove that every public route ships its h1 in the server HTML and a
 * complete head. This site's CI only built. This script reads what is actually
 * published (dist/client), so file names and component wiring do not matter.
 * buildmysystem-website runs the same rules in its own scripts/check-routes.mjs.
 *
 * THE RULES (every built page except 404)
 * 1. No route may contain whitespace. That is always a stray duplicate file
 *    ("about 2.astro") that a `git add -A` picked up.
 * 2. Every page has a non-empty <title>.
 * 3. Nothing in the sitemap is noindex, and every sitemap URL is a page this build
 *    emitted.
 * Indexable pages (no robots noindex) also need:
 * 4. Exactly one <h1> in the server HTML (CLAUDE.md: one h1 per page).
 * 5. A meta description.
 * 6. A canonical link: absolute, on SITE, trailing-slash form (trailingSlash 'always').
 * 7. og:title, og:description, og:image and og:url.
 * 8. A sitemap entry.
 * 9. A title and description no other indexable page uses.
 *
 * Run: npm run check:routes   (also runs automatically via postbuild)
 */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://buildwithjeremy.com';
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = [path.join(ROOT, 'dist', 'client'), path.join(ROOT, 'dist')].find((d) => fs.existsSync(d));
if (!OUT) {
  console.error('check-routes: no dist/ output found. Run `npm run build` first.');
  process.exit(1);
}

// "about/index.html" -> "/about/", "index.html" -> "/", "404.html" -> "/404/"
const toRoute = (file) => {
  const p = '/' + file.split(path.sep).join('/');
  const r = p.replace(/index\.html$/, '').replace(/\.html$/, '/');
  return r.endsWith('/') ? r : r + '/';
};
const attr = (html, re) => {
  const m = html.match(re);
  return m ? m[1].trim() : '';
};
const meta = (html, key, name) =>
  attr(html, new RegExp(`<meta[^>]+${key}=["']${name}["'][^>]+content=["']([^"']*)["']`, 'i')) ||
  attr(html, new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+${key}=["']${name}["']`, 'i'));
const isNoindex = (html) => /noindex/i.test(meta(html, 'name', 'robots'));

const pages = new Map(); // route -> html
for (const f of fs.readdirSync(OUT, { recursive: true }).map(String)) {
  if (!f.endsWith('.html') || f.startsWith('_astro')) continue;
  const route = toRoute(f);
  if (route === '/404/') continue;
  pages.set(route, fs.readFileSync(path.join(OUT, f), 'utf8'));
}

const sitemap = new Set();
for (const f of fs.readdirSync(OUT).filter((f) => /^sitemap-\d+\.xml$/.test(f))) {
  const xml = fs.readFileSync(path.join(OUT, f), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemap.add(m[1].trim());
}

const failures = [];
const seen = { title: new Map(), description: new Map() };
for (const [route, html] of pages) {
  const fail = (msg) => failures.push(`${route}: ${msg}`);
  if (/\s|%20/.test(route)) {
    fail('route contains whitespace, almost certainly a stray duplicate file ("name 2.astro"). Delete or rename it.');
    continue;
  }
  const title = attr(html, /<title[^>]*>([^<]*)<\/title>/i);
  if (!title) fail('missing <title>.');
  const url = SITE + route;
  if (isNoindex(html)) {
    if (sitemap.has(url)) fail('listed in the sitemap but noindex. Pick one.');
    continue;
  }

  const h1s = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1s !== 1) fail(`${h1s} <h1> elements in the server HTML; every page needs exactly one.`);
  const description = meta(html, 'name', 'description');
  if (!description) fail('missing meta description.');

  const canonical = attr(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
  if (!canonical) fail('missing canonical link.');
  else if (!canonical.startsWith(SITE + '/')) fail(`canonical ${canonical} is not on ${SITE}.`);
  else if (!new URL(canonical).pathname.endsWith('/')) fail(`canonical ${canonical} lacks the trailing slash (trailingSlash is 'always').`);

  for (const og of ['og:title', 'og:description', 'og:image', 'og:url']) {
    if (!meta(html, 'property', og)) fail(`missing ${og}.`);
  }

  if (!sitemap.has(url)) fail('indexable but missing from the sitemap. Add noindex or fix the sitemap filter in astro.config.mjs.');
  for (const [k, v] of [['title', title], ['description', description]]) {
    if (!v) continue;
    if (seen[k].has(v)) fail(`same ${k} as ${seen[k].get(v)}: "${v}".`);
    else seen[k].set(v, route);
  }
}
for (const url of sitemap) {
  const route = url.startsWith(SITE) ? url.slice(SITE.length) || '/' : url;
  if (!pages.has(route)) failures.push(`sitemap lists ${url}, but the build emitted no such page.`);
}

if (failures.length) {
  console.error(`\ncheck-routes: ${failures.length} problem(s) in the built site:\n`);
  for (const f of failures) console.error('  - ' + f);
  console.error('\nSee scripts/check-routes.mjs for the rules.\n');
  process.exit(1);
}
const indexable = [...pages.values()].filter((h) => !isNoindex(h)).length;
console.log(`check-routes: OK (${pages.size} pages, ${indexable} indexable, ${sitemap.size} in sitemap; head, h1 and sitemap rules met)`);
