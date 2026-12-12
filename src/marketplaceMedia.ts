import { host } from './host';

const FRAME = 'liquify-readme-media';
const MIN_WIDTH = 120;

let observer: MutationObserver | null = null;
let pending = 0;

function frame(img: HTMLImageElement): void {
  if (img.parentElement?.classList.contains(FRAME)) return;
  const apply = () => {
    if (img.parentElement?.classList.contains(FRAME) || img.naturalWidth < MIN_WIDTH) return;
    const wrap = document.createElement('span');
    wrap.className = FRAME;
    img.replaceWith(wrap);
    wrap.appendChild(img);
  };
  if (img.complete) apply();
  else img.addEventListener('load', apply, { once: true });
}

function scan(readme: Element): void {
  readme.querySelectorAll('img').forEach(frame);
}

function watch(): void {
  observer?.disconnect();
  observer = null;
  window.clearTimeout(pending);
  if (!String(host.Navigation.path).startsWith('/marketplace')) return;
  let tries = 0;
  const find = () => {
    const readme = document.getElementById('marketplace-readme');
    if (!readme) {
      if (++tries < 40) pending = window.setTimeout(find, 250);
      return;
    }
    scan(readme);
    observer = new MutationObserver(() => scan(readme));
    observer.observe(readme, { childList: true, subtree: true });
  };
  find();
}

export function startMarketplaceMedia(): void {
  host.Platform?.History?.listen?.(watch);
  watch();
}
