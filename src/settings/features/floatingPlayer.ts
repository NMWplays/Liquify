import { updateStyle } from '../shared';
import { PLAYER_BAR } from './player';

const STYLE_ID = "liquify-floating-player-style";
export const FLOATING_PLAYER_KEY = "liquify-floating-player";
export const PLAYBAR_BLUR_KEY = "liquify-playbar-blur";

export const PLAYBAR_BLUR_DEFAULT = 5;

export function readPlaybarBlur(): number {
  const px = parseFloat(localStorage.getItem(PLAYBAR_BLUR_KEY) || "");
  return Number.isFinite(px) ? px : PLAYBAR_BLUR_DEFAULT;
}

function updateFloatingPlayerCss(on: boolean) {
  const blur = readPlaybarBlur();
  const css = on
    ? [
        `${PLAYER_BAR} { position: absolute; bottom: 0px; justify-self: center; z-index: var(--now-playing-bar-grid-area-z-index, 6); }`,
        ".main-yourLibraryX-libraryRootlist," +
          ".main-nowPlayingView-panel, .lltw8VcF9svT35P2uOsl," +
          ".main-gridContainer-home, .BNtmn81d3eXkOVoIhBmT, .PsxH0Uho1LFACNBHhc9c, .i_fdvtKhzSlX1Sc4uRy0, .Ro84BAdLqrkhwdX5peFX," +
          ".WR5GenzLiaISdAZBJZoa, .UqNCz3P4p0KhBvNFdz1F, .zG8zineD2JBh92fRQzHu, .Aq9kfRSAp_KH4hffk1Yh," +
          ".playlist-playlist-page, .ZjhrDEbHkmmRNmGPLWOC, .Ttlkf7PE8M7s5ra90hhC, .NH0t2tTyh4gSbg5Jd40w, .BzZwajlIOyQ0SRRQk2bJ," +
          ".Dve5RD3iNJDIvBcnJ32d, .QgKf3O0mK8oEeNcaWmPX, .sOWyTi28IuDGPSCtrKhl, .dSO3WdG6cLB10pQ2nsRG, .wODkGYX7Q1gSDugpf5X8," +
          ".fRJuF7ZL_aLKbJexazOg, .HP2J6H8QHoUJ2Jc3cVwH, .F958hIsvwIFGXpjm6RbA, .i9gi8mSlNfqNj7_rV1Cs," +
          ".I5gPGkX7nJaKDMRuOyf2, .i7gQgjcMoBOGtc8h2YQw, .i4VjcYlZSKbxJyHFVJVX, .qgYBvRxciF0JhRRXX4Ti, .o8Nh35dxI6IfcevKyV18," +
          ".GuxTAyuj827aK141jvgj, .tB4uv64JnYFSW5k2xV_g, .TmcwPGX6JMUJsYjiIytw," +
          ".wl4l8VReeS8XP9xdlDZA > div > .main-entityHeader-container ~ .contentSpacing:last-child { padding-bottom: 7rem !important; }",
        ":root .Root__cinema-view.Root__cinema-view--controls-hidden { margin-bottom: calc(0px - var(--bottom-bar-height) - var(--panel-gap)); }",
        'span.encore-inverted-light-set[class*="button-primary__inner"][class*="legacy-button--medium"] { margin-bottom: 7rem !important; }',
      ]
        .concat([`${PLAYER_BAR} { --liquify-playbar-blur: ${blur}px; }`])
        .join("\n")
    : "";
  updateStyle(STYLE_ID, css);
}

export function applyFloatingPlayer(mode: string) {
  const m = mode === "on" ? "on" : "off";
  localStorage.setItem(FLOATING_PLAYER_KEY, m);
  updateFloatingPlayerCss(m === "on");
}

export function setPlaybarBlur(px: number | null) {
  if (px === null) localStorage.removeItem(PLAYBAR_BLUR_KEY);
  else localStorage.setItem(PLAYBAR_BLUR_KEY, String(px));
  applySavedFloatingPlayer();
}

export function applySavedFloatingPlayer() {
  updateFloatingPlayerCss((localStorage.getItem(FLOATING_PLAYER_KEY) || "off") === "on");
}
