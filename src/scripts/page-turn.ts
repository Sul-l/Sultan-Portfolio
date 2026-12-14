// Direction and morphs for the page-turn transition (the look lives in global.css).
//
// Direction: going deeper into the booklet (home to a project, the Illustration
// page or About) turns forward; coming back out turns back. That holds for links
// too, so "All work" turns back like the browser's Back button. Between two pages
// at the same depth, the browser's own direction is kept.
//
// Morphs: every project image on the home grid has a view-transition name. Only the
// one being opened (or returned to) should morph; the rest must turn with the page
// instead of floating above it, so their names are switched off for the turn.
//
// Loaded once from Header.astro. All listeners are on the document, bound once.

import type { TransitionBeforePreparationEvent } from 'astro:transitions/client';

const isHome = (url: URL) => url.pathname.replace(/\/+$/, '') === '';
const projectOf = (url: URL) => url.pathname.match(/^\/work\/([^/]+)/)?.[1] ?? null;

// The project allowed to morph on this turn, or null for none
let keep: string | null = null;
// The project the incoming page is about, if any
let incoming: string | null = null;

// pageProject: the project a page is about. Images inside a link to a project (the
// home grid and hero) belong to that project; anything else, like a project page's
// own cover, belongs to the page.
function trimMorphs(pageProject: string | null) {
  document.querySelectorAll<HTMLElement>('[data-astro-transition-scope]').forEach((el) => {
    const href = el.closest('a[href^="/work/"]')?.getAttribute('href');
    const id = href ? projectOf(new URL(href, location.href)) : pageProject;
    if (keep !== null && id === keep) el.style.removeProperty('view-transition-name');
    else el.style.setProperty('view-transition-name', 'none');
  });
}

document.addEventListener('astro:before-preparation', (event) => {
  const e = event as TransitionBeforePreparationEvent;
  const fromHome = isHome(e.from);
  const toHome = isHome(e.to);
  if (fromHome !== toHome) e.direction = toHome ? 'back' : 'forward';

  // Only home and a project page share an image
  keep = fromHome && !toHome ? projectOf(e.to) : !fromHome && toHome ? projectOf(e.from) : null;
  incoming = projectOf(e.to);
  // Runs before the old page is captured, so the hidden names apply to it
  trimMorphs(projectOf(e.from));
});

// The new page is captured after the swap, so trim it here. This listener is added
// after Base.astro's, which needs the real names to tell which image just arrived.
document.addEventListener('astro:after-swap', () => {
  trimMorphs(incoming);
});
