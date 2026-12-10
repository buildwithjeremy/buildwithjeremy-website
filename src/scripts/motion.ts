/**
 * Shared motion: scroll fade-ins and the header's scrolled state.
 * Identical in buildwithjeremy-website (canonical) and buildmysystem-website;
 * see docs/design-system.md, "Motion".
 *
 * Only blocks that start below the fold are touched, and only from here, so
 * nothing above the fold flashes and the page is complete without JavaScript.
 */

const header = document.querySelector<HTMLElement>('.site-header');
if (header) {
  const update = () => header.toggleAttribute('data-scrolled', window.scrollY > 12);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/** Long reading and forms stay put. */
const SKIP = 'article, .prose, form, [data-no-reveal]';

const MEDIA = 'img, picture, video, svg[role="img"]';

/**
 * What moves in a section: the block that holds its heading, and its images.
 * Body copy and cards stay still, so the page reads calmly and motion only
 * marks where a new section starts.
 */
function blocksIn(section: Element): { el: HTMLElement; media: boolean }[] {
  const heading = section.querySelector('h2');
  const head = heading?.closest(':is(div, header, hgroup):has(> h2)') ?? heading;
  const out: { el: HTMLElement; media: boolean }[] = [];
  if (head && !head.closest(SKIP)) out.push({ el: head as HTMLElement, media: false });
  for (const m of section.querySelectorAll<HTMLElement>(MEDIA)) {
    if (m.closest(SKIP) || m.closest('a.card, .card') || head?.contains(m)) continue;
    // Animate the frame (picture or link) rather than the bare img when there is one.
    const frame = (m.parentElement?.matches('picture, a') ? m.parentElement : m) as HTMLElement;
    out.push({ el: frame, media: true });
  }
  return out;
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const fold = window.innerHeight;
  const blocks = Array.from(document.querySelectorAll('main section'))
    .filter((s) => !s.parentElement?.closest('section') && !s.closest(SKIP))
    .flatMap(blocksIn)
    .filter(({ el }) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top > fold;
    });
  const isMedia = new WeakSet<Element>(blocks.filter((b) => b.media).map((b) => b.el));

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.classList.remove('reveal-pending');
        // Headings rise a little; images settle from a slight zoom. Different
        // shapes for different things, so it never reads as one effect on repeat.
        const frames = isMedia.has(target)
          ? { opacity: [0, 1], scale: [0.97, 1] }
          : { opacity: [0, 1], translate: ['0 12px', '0 0'] };
        target.animate(frames, { duration: isMedia.has(target) ? 900 : 600, easing: EASE, fill: 'backwards' });
      }
    },
    // The huge top margin counts everything already scrolled past as seen, so
    // jumping to the end of the page never leaves blanks behind.
    { rootMargin: '1000000px 0px -8% 0px' },
  );

  for (const { el } of blocks) {
    el.classList.add('reveal-pending');
    observer.observe(el);
  }
}
