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

/** A section's blocks; a grid or row of cards counts as its separate cards. */
function blocksIn(section: Element): HTMLElement[] {
  const container = section.childElementCount === 1 ? section.firstElementChild! : section;
  return Array.from(container.children).flatMap((child) => {
    if (child.matches(SKIP) || child.querySelector(SKIP)) return [];
    const isGrid = getComputedStyle(child).display === 'grid' && child.childElementCount > 1;
    return (isGrid ? Array.from(child.children) : [child]) as HTMLElement[];
  });
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const fold = window.innerHeight;
  const blocks = Array.from(document.querySelectorAll('main section'))
    .filter((s) => !s.parentElement?.closest('section') && !s.closest(SKIP))
    .flatMap(blocksIn)
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.top > fold;
    });

  const observer = new IntersectionObserver(
    (entries) => {
      // Cards of one row arrive together: stagger them, capped so nobody waits.
      const seen = new Map<Element | null, number>();
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const i = seen.get(target.parentElement) ?? 0;
        seen.set(target.parentElement, i + 1);
        target.classList.remove('reveal-pending');
        target.animate(
          { opacity: [0, 1], translate: ['0 18px', '0 0'] },
          { duration: 700, delay: Math.min(i, 5) * 70, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
        );
      }
    },
    // The huge top margin counts everything already scrolled past as seen, so
    // jumping to the end of the page never leaves blanks behind.
    { rootMargin: '1000000px 0px -8% 0px' },
  );

  for (const el of blocks) {
    el.classList.add('reveal-pending');
    observer.observe(el);
  }
}
