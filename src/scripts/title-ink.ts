// "Ink" titles: letters near the cursor lift slightly and drift away from it, then
// settle back, like wet ink nudged by a breath. Only on elements marked data-ink
// (the homepage heading and the grid's project titles), never body text.
//
// - Mouse and trackpad only (hover: hover, pointer: fine), and off for reduced motion.
//   Otherwise the titles are never split and stay plain text.
// - Accessible: the heading gets an aria-label and card titles keep a visually hidden
//   copy (a span's aria-label is ignored by screen readers); letter spans are aria-hidden.
// - Splitting letters into boxes loses the font's kerning, so each letter's kerned
//   position is measured first and restored with a small margin. At rest the title
//   looks exactly as before.
// - One requestAnimationFrame loop, transforms only. Each frame reads all positions
//   first, then writes, so there is no layout thrashing. The loop sleeps when idle.
//
// Loaded once from Header.astro; sets up again on every astro:page-load.

// ---- Settings ----
const RADIUS = 80; // px around the cursor that letters react to
const LIFT = 3; // px a letter rises when the cursor is right on it
const PUSH = 2.5; // px it drifts away from the cursor
const SETTLE_MS = 110; // how quickly letters follow and settle; higher is lazier

const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

interface Letter {
  el: HTMLElement;
  x: number; // current offset
  y: number;
}
interface Title {
  el: HTMLElement;
  letters: Letter[];
  original: string;
}

let titles: Title[] = [];
let px = -1e5;
let py = -1e5;
let frame = 0;
let last = 0;
const moving = new Set<Letter>();

// ---------- Splitting ----------

function splitTitle(el: HTMLElement): Title {
  const original = el.innerHTML;
  const label = el.innerText.replace(/\s+/g, ' ').trim();

  // Read pass: every character's kerned left edge and line, before anything changes
  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
  const range = document.createRange();
  const kerned = textNodes.map((node) =>
    [...node.data].map((_, i) => {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      return { left: r.left, top: r.top };
    }),
  );

  // Write pass: words stay unbreakable (breaking still allowed after hyphens),
  // letters become boxes that can move
  const letters: Letter[] = [];
  const groups: HTMLElement[][] = [];
  textNodes.forEach((node, n) => {
    const frag = document.createDocumentFragment();
    let i = 0;
    node.data.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.append(part);
        i += part.length;
        return;
      }
      part.split(/(?<=-)/).forEach((chunk) => {
        const word = document.createElement('span');
        word.className = 'ink-word';
        word.setAttribute('aria-hidden', 'true');
        const group: HTMLElement[] = [];
        [...chunk].forEach((ch) => {
          const span = document.createElement('span');
          span.className = 'ink-letter';
          span.textContent = ch;
          span.dataset.k = `${n}:${i++}`;
          word.append(span);
          group.push(span);
          letters.push({ el: span, x: 0, y: 0 });
        });
        groups.push(group);
        frag.append(word);
      });
    });
    node.replaceWith(frag);
  });

  if (el.tagName === 'H1') {
    el.setAttribute('aria-label', label);
  } else {
    const copy = document.createElement('span');
    copy.className = 'visually-hidden';
    copy.textContent = label;
    el.prepend(copy);
  }

  // Read the split positions, then write the kerning fixes (in em, so they scale)
  const size = parseFloat(getComputedStyle(el).fontSize) || 16;
  const fixes = groups.map((group) =>
    group.map((span, j) => {
      if (j === 0) return 0;
      const [n, i] = span.dataset.k!.split(':').map(Number);
      const was = kerned[n][i];
      const before = kerned[n][i - 1];
      if (!was || !before || Math.abs(was.top - before.top) > 1) return 0;
      const now = span.getBoundingClientRect().left - group[j - 1].getBoundingClientRect().left;
      return (was.left - before.left - now) / size;
    }),
  );
  groups.forEach((group, g) =>
    group.forEach((span, j) => {
      if (Math.abs(fixes[g][j]) > 0.001) span.style.marginInlineStart = `${fixes[g][j].toFixed(4)}em`;
      delete span.dataset.k;
    }),
  );

  el.dataset.inkReady = '';
  el.dataset.inkOriginal = original;
  return { el, letters, original };
}

function unsplit(t: Title) {
  t.el.innerHTML = t.original;
  t.el.removeAttribute('aria-label');
  delete t.el.dataset.inkReady;
  delete t.el.dataset.inkOriginal;
}

// ---------- Motion ----------

function loop(now: number) {
  frame = 0;
  const dt = last ? Math.min(now - last, 50) : 16;
  last = now;
  const k = 1 - Math.exp(-dt / SETTLE_MS);

  // Read: which titles are near the cursor, and where their letters rest
  const targets = new Map<Letter, [number, number]>();
  for (const t of titles) {
    const r = t.el.getBoundingClientRect();
    if (px < r.left - RADIUS || px > r.right + RADIUS || py < r.top - RADIUS || py > r.bottom + RADIUS) continue;
    for (const l of t.letters) {
      const b = l.el.getBoundingClientRect();
      // Subtract the current offset to get the letter's resting centre
      const dx = b.left + b.width / 2 - l.x - px;
      const dy = b.top + b.height / 2 - l.y - py;
      const d = Math.hypot(dx, dy);
      if (d >= RADIUS) continue;
      let s = 1 - d / RADIUS;
      s = s * s * (3 - 2 * s); // smooth falloff toward the edge
      const ux = d > 0.5 ? dx / d : 0;
      const uy = d > 0.5 ? dy / d : 0;
      targets.set(l, [ux * PUSH * s, uy * PUSH * s - LIFT * s]);
      moving.add(l);
    }
  }

  // Write: ease every moving letter toward its target (or back to rest)
  for (const l of moving) {
    const [tx, ty] = targets.get(l) ?? [0, 0];
    l.x += (tx - l.x) * k;
    l.y += (ty - l.y) * k;
    if (!targets.has(l) && Math.abs(l.x) < 0.02 && Math.abs(l.y) < 0.02) {
      l.x = l.y = 0;
      l.el.style.removeProperty('transform');
      moving.delete(l);
    } else {
      l.el.style.transform = `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px)`;
    }
  }

  if (moving.size) frame = requestAnimationFrame(loop);
  else last = 0;
}

function wake() {
  if (!frame && titles.length) frame = requestAnimationFrame(loop);
}

function onMove(e: PointerEvent) {
  if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
  px = e.clientX;
  py = e.clientY;
  wake();
}

function onLeave() {
  px = py = -1e5;
  wake();
}

// ---------- Setup ----------

const enabled = () => canHover.matches && !calm.matches;
let listening = false;

function listen(on: boolean) {
  if (on === listening) return;
  listening = on;
  if (on) {
    document.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', wake, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  } else {
    document.removeEventListener('pointermove', onMove);
    window.removeEventListener('scroll', wake);
    document.documentElement.removeEventListener('pointerleave', onLeave);
  }
}

function teardown(restore: boolean) {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  last = 0;
  moving.clear();
  if (restore) titles.forEach(unsplit);
  titles = [];
}

// Setup can be called twice close together (first load, then page-load); only the
// latest call is allowed to finish, so the two never fight over the list.
let generation = 0;

async function setup() {
  const gen = ++generation;
  teardown(false);
  if (!enabled()) {
    listen(false);
    return;
  }
  // Kerning is measured, so wait for the real fonts
  await document.fonts.ready;
  if (gen !== generation || !enabled()) return;
  titles = [...document.querySelectorAll<HTMLElement>('[data-ink]')].map((el) =>
    el.dataset.inkReady === undefined ? splitTitle(el) : rebuild(el),
  );
  listen(true);
}

// A title split earlier on this same page: pick its letters back up
function rebuild(el: HTMLElement): Title {
  const letters = [...el.querySelectorAll<HTMLElement>('.ink-letter')].map((span) => {
    span.style.removeProperty('transform');
    return { el: span, x: 0, y: 0 };
  });
  return { el, letters, original: el.dataset.inkOriginal ?? el.innerHTML };
}

function sync() {
  if (enabled()) setup();
  else {
    teardown(true);
    listen(false);
  }
}

document.addEventListener('astro:page-load', setup);
setup();
document.addEventListener('astro:before-swap', () => teardown(false));
canHover.addEventListener('change', sync);
calm.addEventListener('change', sync);
