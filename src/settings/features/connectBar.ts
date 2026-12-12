import { updateStyle } from '../shared';

const STYLE_ID = "liquify-connect-bar-style";
export const CONNECT_BAR_KEY = "liquify-connect-bar";

function updateConnectBarCss(show: boolean) {
  updateStyle(STYLE_ID, show ? "" : ".main-connectBar-connectBar { display: none !important; }");
}

export function applyConnectBar(mode: string) {
  const m = mode === "show" ? "show" : "hide";
  localStorage.setItem(CONNECT_BAR_KEY, m);
  updateConnectBarCss(m === "show");
}

export function applySavedConnectBar() {
  updateConnectBarCss((localStorage.getItem(CONNECT_BAR_KEY) || "show") === "show");
}
