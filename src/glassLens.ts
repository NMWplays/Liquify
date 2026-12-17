const SVG_NS = 'http://www.w3.org/2000/svg';
const STORAGE_KEY = 'liquify-full-glass';
const ROOT_CLASS = 'liquify-full-glass';
const HOST_ID = 'liquify-lens-host';
const PROP = '--liquify-lens';
const MAX_FILTERS = 160;
const MAP_PIXELS = 40000;
const BORDER_WIDTH = 0.07;
const BRIGHTNESS = 50;
const OPACITY = 0.93;
const SOFTNESS = 11;
const DISTORTION = -180;

const BATCH = 6;
const SYNC_BUDGET = 4;
const SETTLE_MS = 120;

let enabled = readEnabled();
let selector = '';
let baseSelector = '';
const extraSelectors: string[] = [];
let available: () => boolean = () => false;
let active = false;
let mutations: MutationObserver | null = null;
let resizes: ResizeObserver | null = null;
let defs: SVGDefsElement | null = null;
let frame = 0;
let settleTimer = 0;
let pruneAt = 0;
let budget = 0;

const tracked = new Map<Element, string>();
const sizes = new Map<Element, [number, number]>();
const queued = new Set<Element>();
const filters = new Map<string, { id: string; users: number }>();

function readEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function isFullGlassEnabled(): boolean {
  return enabled;
}

export function setFullGlassEnabled(on: boolean): void {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
  }
  syncGlassLens();
}

export function startGlassLens(targets: string, isAvailable: () => boolean): void {
  baseSelector = targets;
  selector = [baseSelector, ...extraSelectors].filter(Boolean).join(',');
  available = isAvailable;
  try {
    CSS.registerProperty({ name: PROP, syntax: '*', inherits: false });
  } catch {
  }
  syncGlassLens();
}

export function addGlassLensSelector(extra: string): void {
  extraSelectors.push(extra);
  selector = [baseSelector, ...extraSelectors].filter(Boolean).join(',');
  if (!active) return;
  budget = SYNC_BUDGET;
  document.querySelectorAll(extra).forEach(track);
}

export function syncGlassLens(): void {
  enabled = readEnabled();
  const next = enabled && !!selector && available();
  document.documentElement.classList.toggle(ROOT_CLASS, next);
  if (next === active) return;
  active = next;
  if (next) start();
  else stop();
}

function start(): void {
  const host = document.createElementNS(SVG_NS, 'svg');
  host.id = HOST_ID;
  host.setAttribute('width', '0');
  host.setAttribute('height', '0');
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'absolute';
  defs = document.createElementNS(SVG_NS, 'defs') as SVGDefsElement;
  host.appendChild(defs);
  document.body.appendChild(host);

  resizes = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const box = entry.borderBoxSize?.[0];
      const w = box ? box.inlineSize : entry.contentRect.width;
      const h = box ? box.blockSize : entry.contentRect.height;
      sizes.set(entry.target, [w, h]);
      queued.add(entry.target);
    }
    settle();
  });

  mutations = new MutationObserver((records) => {
    budget = SYNC_BUDGET;
    for (const record of records) {
      if (record.type === 'attributes') {
        const el = record.target as Element;
        if (!tracked.has(el) && el.matches(selector)) track(el);
        continue;
      }
      record.addedNodes.forEach((node) => {
        if (node.nodeType !== 1) return;
        const el = node as Element;
        if (el.matches(selector)) track(el);
        el.querySelectorAll(selector).forEach(track);
      });
    }
  });
  mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  budget = SYNC_BUDGET;
  document.querySelectorAll(selector).forEach(track);
}

function stop(): void {
  mutations?.disconnect();
  resizes?.disconnect();
  mutations = resizes = null;
  cancelAnimationFrame(frame);
  clearTimeout(settleTimer);
  frame = settleTimer = 0;
  for (const el of tracked.keys()) (el as HTMLElement).style?.removeProperty(PROP);
  tracked.clear();
  sizes.clear();
  queued.clear();
  filters.clear();
  document.getElementById(HOST_ID)?.remove();
  defs = null;
}

function track(el: Element): void {
  if (tracked.has(el)) return;
  tracked.set(el, '');
  resizes?.observe(el);
  if (!(el instanceof HTMLElement) || !el.offsetWidth) return;
  sizes.set(el, [el.offsetWidth, el.offsetHeight]);
  if (budget > 0) {
    if (assign(el)) budget--;
  } else {
    queued.add(el);
    schedule();
  }
}

function settle(): void {
  clearTimeout(settleTimer);
  settleTimer = window.setTimeout(() => {
    settleTimer = 0;
    schedule();
  }, SETTLE_MS);
}

function schedule(): void {
  if (!frame) frame = requestAnimationFrame(flush);
}

function flush(): void {
  frame = 0;
  if (!active) return;
  let built = 0;
  for (const el of queued) {
    if (built >= BATCH) break;
    queued.delete(el);
    if (!el.isConnected) {
      untrack(el);
      continue;
    }
    if (assign(el)) built++;
  }
  if (queued.size) schedule();
  if (performance.now() > pruneAt) prune();
}

function prune(): void {
  pruneAt = performance.now() + 5000;
  for (const el of tracked.keys()) if (!el.isConnected) untrack(el);
}

function untrack(el: Element): void {
  release(tracked.get(el));
  tracked.delete(el);
  sizes.delete(el);
  resizes?.unobserve(el);
}

function release(key: string | undefined): void {
  const entry = key ? filters.get(key) : undefined;
  if (entry) entry.users--;
}

function assign(el: Element): boolean {
  const size = sizes.get(el);
  if (!size) return false;
  const w = Math.round(size[0] / 2) * 2;
  const h = Math.round(size[1] / 2) * 2;
  if (w < 8 || h < 8) return false;
  const r = Math.round(cornerRadius(el, w, h));
  const key = `${w}x${h}r${r}`;
  const previous = tracked.get(el);
  if (previous === key) return false;

  let entry = filters.get(key);
  const fresh = !entry;
  if (!entry) {
    entry = { id: `liquify-fullglass-${w}-${h}-${r}`, users: 0 };
    defs?.appendChild(buildFilter(entry.id, w, h, r));
    filters.set(key, entry);
    evict();
  } else {
    filters.delete(key);
    filters.set(key, entry);
  }
  release(previous);
  entry.users++;
  tracked.set(el, key);
  (el as HTMLElement).style.setProperty(PROP, `url(#${entry.id})`);
  return fresh;
}

function evict(): void {
  if (filters.size <= MAX_FILTERS) return;
  for (const [key, entry] of filters) {
    if (filters.size <= MAX_FILTERS) break;
    if (entry.users > 0) continue;
    document.getElementById(entry.id)?.remove();
    filters.delete(key);
  }
}

function cornerRadius(el: Element, w: number, h: number): number {
  const raw = getComputedStyle(el).borderTopLeftRadius.split(' ')[0];
  const value = parseFloat(raw) || 0;
  const px = raw.endsWith('%') ? (value / 100) * Math.min(w, h) : value;
  return Math.max(0, Math.min(px, Math.min(w, h) / 2));
}

function buildFilter(id: string, w: number, h: number, r: number): SVGElement {
  const filter = svg('filter', { id, 'color-interpolation-filters': 'sRGB', x: '0%', y: '0%', width: '100%', height: '100%' });
  filter.appendChild(
    svg('feImage', { x: '0', y: '0', width: String(w), height: String(h), preserveAspectRatio: 'none', result: 'map', href: lensMap(w, h, r) })
  );
  filter.appendChild(
    svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: String(DISTORTION), xChannelSelector: 'R', yChannelSelector: 'G' })
  );
  return filter;
}

function svg(name: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function lensMap(w: number, h: number, r: number): string {
  const ratio = Math.min(1, Math.max(0.25, Math.sqrt(MAP_PIXELS / (w * h))));
  const cw = Math.max(2, Math.round(w * ratio));
  const ch = Math.max(2, Math.round(h * ratio));
  const radius = r * ratio;
  const edge = Math.min(cw, ch) * (BORDER_WIDTH * 0.5);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, cw, ch);

  const red = ctx.createLinearGradient(cw, 0, 0, 0);
  red.addColorStop(0, 'rgba(0,0,0,0)');
  red.addColorStop(1, '#f00');
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.roundRect(0, 0, cw, ch, radius);
  ctx.fill();

  const blue = ctx.createLinearGradient(0, 0, 0, ch);
  blue.addColorStop(0, 'rgba(0,0,0,0)');
  blue.addColorStop(1, '#00f');
  ctx.globalCompositeOperation = 'difference';
  ctx.fillStyle = blue;
  ctx.beginPath();
  ctx.roundRect(0, 0, cw, ch, radius);
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = `blur(${SOFTNESS * ratio}px)`;
  ctx.fillStyle = `hsl(0 0% ${BRIGHTNESS}% / ${OPACITY})`;
  ctx.beginPath();
  ctx.roundRect(edge, edge, cw - edge * 2, ch - edge * 2, radius);
  ctx.fill();

  return canvas.toDataURL('image/png');
}
