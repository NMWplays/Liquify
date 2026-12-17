import { host } from './host';

type ControlSub = { type?: string; onSuccess: (response: string) => void };

const isWindows = /Windows/.test(navigator.userAgent);
const CONTROL = 'sp://messages/v1/container/control';
const STATES: Record<number, string> = { 1: 'normal', 2: 'maximized', 3: 'minimized', 4: 'hidden' };
const CODES = { normal: 1, maximized: 2, minimized: 3, hidden: 4 };
const SEEK_STEP = 5000;
const controlSubs = new Map<number, ControlSub>();

const GLYPHS = {
  minimize: 'M0,5 L10,5',
  maximize: 'M0.5,0.5 L9.5,0.5 L9.5,9.5 L0.5,9.5 Z',
  restore: 'M0.5,2.5 L7.5,2.5 L7.5,9.5 L0.5,9.5 Z M2.5,2.5 L2.5,0.5 L9.5,0.5 L9.5,7.5 L7.5,7.5',
  close: 'M0,0 L10,10 M10,0 L0,10',
};
const CHECK_ICON = 'M15.53 2.47a.75.75 0 0 1 0 1.06L4.907 14.153.47 9.716a.75.75 0 0 1 1.06-1.06l3.377 3.376L14.47 2.47a.75.75 0 0 1 1.06 0z';
const MORE_ICON = 'M3 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm6.5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z';

const CSS = `
.theme-window-controls {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 2147483000;
  display: flex;
  height: 64px;
  color: var(--text-base, #fff);
  -webkit-app-region: no-drag;
}
.theme-window-controls[hidden],
.theme-window-menu[hidden] {
  display: none;
}
.theme-window-button {
  width: 46px;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  display: grid;
  place-items: center;
  color: inherit;
  background: transparent;
  outline: none;
  transition: background-color 0.15s;
}
.theme-window-button:hover {
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.theme-window-button:active {
  background: color-mix(in srgb, currentColor 20%, transparent);
}
.theme-window-button--close:hover {
  color: #fff;
  background: #c42b1c;
}
.theme-window-button--close:active {
  color: #fff;
  background: color-mix(in srgb, #c42b1c 80%, transparent);
}
.theme-window-button svg {
  width: 10px;
  height: 10px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1;
}
.main-globalNav-historyButtonsSpacer:has(> .theme-window-menu) {
  display: flex;
  align-items: center;
  justify-content: center;
}
.theme-window-menu-button {
  flex: none;
  width: 32px;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--text-subdued, #b3b3b3);
  background: transparent;
  cursor: pointer;
  -webkit-app-region: no-drag;
}
.theme-window-menu-button:hover {
  color: var(--text-base, #fff);
}
.theme-window-menu-button svg {
  width: 20px;
  height: 20px;
  fill: currentColor;
}
`;

const LABELS: Record<string, Record<string, string>> = {
  en: {
    menu: 'Menu', file: 'File', newPlaylist: 'New Playlist', newFolder: 'New Playlist Folder', privateSession: 'Private Session',
    offlineMode: 'Offline Mode', logOut: 'Log Out', edit: 'Edit', undo: 'Undo', redo: 'Redo', cut: 'Cut', copy: 'Copy',
    paste: 'Paste', delete: 'Delete', selectAll: 'Select All', search: 'Search', filter: 'Filter', preferences: 'Preferences…',
    view: 'View', zoomIn: 'Zoom In', zoomOut: 'Zoom Out', resetZoom: 'Reset Zoom', playback: 'Playback', play: 'Play',
    pause: 'Pause', next: 'Next', previous: 'Previous', seekForward: 'Seek Forward', seekBackward: 'Seek Backward',
    shuffle: 'Shuffle', repeat: 'Repeat', volumeUp: 'Volume Up', volumeDown: 'Volume Down', develop: 'Develop',
    debugWindow: 'Show Debug Window', help: 'Help', spotifyHelp: 'Spotify Help', community: 'Spotify Community',
    account: 'Your Account', licensing: 'Licensing Information', thirdParty: 'Third-party Software',
    reportIssue: 'Report Issue…', about: 'About Spotify',
  },
  de: {
    menu: 'Menü', file: 'Datei', newPlaylist: 'Neue Playlist', newFolder: 'Neuer Playlist-Ordner', privateSession: 'Private Session',
    offlineMode: 'Offline-Modus', logOut: 'Abmelden', edit: 'Bearbeiten', undo: 'Rückgängig', redo: 'Wiederholen',
    cut: 'Ausschneiden', copy: 'Kopieren', paste: 'Einfügen', delete: 'Löschen', selectAll: 'Alles auswählen', search: 'Suchen',
    filter: 'Filtern', preferences: 'Einstellungen …', view: 'Ansicht', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern',
    resetZoom: 'Zoom zurücksetzen', playback: 'Wiedergabe', play: 'Abspielen', pause: 'Pause', next: 'Weiter',
    previous: 'Zurück', seekForward: 'Vorspulen', seekBackward: 'Zurückspulen', shuffle: 'Zufallswiedergabe',
    repeat: 'Wiederholen', volumeUp: 'Lauter', volumeDown: 'Leiser', develop: 'Entwickeln',
    debugWindow: 'Debug-Fenster anzeigen', help: 'Hilfe', spotifyHelp: 'Spotify-Hilfe', community: 'Spotify Community',
    account: 'Dein Konto', licensing: 'Lizenzinformationen', thirdParty: 'Software von Drittanbietern',
    reportIssue: 'Problem melden …', about: 'Über Spotify',
  },
};

function label(key: string): string {
  const table = LABELS[String(host.Locale.language || 'en').split('-')[0]] || LABELS.en;
  return table[key] || LABELS.en[key] || key;
}

function assign(target: any, key: string, value: any): void {
  try {
    const d = Object.getOwnPropertyDescriptor(target, key);
    if (d && !d.writable && !d.set) return;
    target[key] = value;
  } catch {}
}

function wrapCosmos(): void {
  const w = window as any;
  const send = w.sendCosmosRequest;
  if (typeof send === 'function' && !send.__themeControl) {
    const wrapped = function (this: any, args: any) {
      const id = send.apply(this, arguments as any);
      try {
        const request = args?.persistent && JSON.parse(args.request);
        if (request?.uri === CONTROL) {
          const body = request.body ? JSON.parse(request.body) : {};
          controlSubs.set(id, { type: body?.type, onSuccess: args.onSuccess });
        }
      } catch {}
      return id;
    };
    (wrapped as any).__themeControl = true;
    assign(w, 'sendCosmosRequest', wrapped);
  }
  const cancel = w.cancelCosmosRequest;
  if (typeof cancel === 'function' && !cancel.__themeControl) {
    const wrapped = function (this: any, id: number) {
      controlSubs.delete(id);
      return cancel.apply(this, arguments as any);
    };
    (wrapped as any).__themeControl = true;
    assign(w, 'cancelCosmosRequest', wrapped);
  }
}

if (isWindows) wrapCosmos();

function sendControl(type: string): number {
  const response = JSON.stringify({ status: 200, headers: {}, body: JSON.stringify({ type }) });
  let reached = 0;
  controlSubs.forEach((sub) => {
    if (sub.type && sub.type !== type) return;
    reached++;
    try {
      sub.onSuccess(response);
    } catch (error) {
      console.error(error);
    }
  });
  return reached;
}

let reduxStore: any = null;

function findStore(): any {
  if (reduxStore) return reduxStore;
  const root = document.getElementById('main');
  let start: any = null;
  if (root) for (const key in root) if (key.startsWith('__reactContainer$')) start = (root as any)[key];
  const stack = [start];
  for (let count = 0; stack.length && count < 200000; count++) {
    const fiber = stack.pop();
    if (!fiber) continue;
    const props = fiber.memoizedProps;
    const store = props?.store || props?.value?.store;
    if (typeof store?.dispatch === 'function' && typeof store?.getState === 'function') return (reduxStore = store);
    if (fiber.sibling) stack.push(fiber.sibling);
    if (fiber.child) stack.push(fiber.child);
  }
  return null;
}

const isEditable = (el: Element | null): boolean =>
  !!el && ((el as HTMLElement).isContentEditable || /^(INPUT|TEXTAREA)$/.test(el.tagName));

const shortcut = (combo: string) => () => host.Mousetrap?.trigger(combo);

const dispatch = (type: string) => () => findStore()?.dispatch({ type });

function edit(command: string, combo?: string): () => void {
  return () => {
    if (isEditable(document.activeElement)) {
      if (command === 'paste') {
        navigator.clipboard?.readText().then((text) => document.execCommand('insertText', false, text), () => {});
      } else {
        document.execCommand(command);
      }
    } else if (combo) {
      host.Mousetrap?.trigger(combo);
    }
  };
}

function focusSearch(): void {
  const input = document.querySelector<HTMLInputElement>('input.main-topBar-searchBar, form[role="search"] input, [data-testid="search-input"]');
  if (!input) return void host.Navigation.go('/search');
  input.focus();
  input.select();
}

const DIRECT: Record<string, () => void> = {
  create_new_playlist: shortcut('alt+shift+p'),
  create_new_folder: shortcut('mod+alt+shift+p'),
  logout: shortcut('alt+shift+f6'),
  undo: edit('undo'),
  redo: edit('redo'),
  cut: edit('cut', 'meta+x'),
  copy: edit('copy', 'meta+c'),
  paste: edit('paste'),
  delete: edit('delete', 'del'),
  select_all: edit('selectAll', 'mod+a'),
  filter: shortcut('mod+f'),
  show_search: focusSearch,
  show_preferences: () => host.Navigation.go('/preferences'),
  show_help: () => window.open('https://support.spotify.com/'),
  show_community: () => window.open('https://community.spotify.com/'),
  show_account: () => window.open('https://www.spotify.com/account/overview/'),
  show_licensing_information: () => window.open('https://www.spotify.com/legal/'),
  show_licenses: dispatch('SHOW_LICENSES_MODAL'),
  show_report_issue: dispatch('SHOW_REPORT_ISSUE_MODAL'),
  show_about: dispatch('SHOW_ABOUT_SPOTIFY_MODAL'),
};

const NEEDS_STORE = new Set(['show_licenses', 'show_report_issue', 'show_about']);

function hasControl(type: string): boolean {
  for (const sub of controlSubs.values()) if (sub.type === type) return true;
  return false;
}

let state = 'normal';
let custom = false;
let spotifyShows = true;
let element: HTMLElement | null = null;
let nativeApi: any = null;
let nativeSet: ((show: boolean) => Promise<void>) | null = null;
let uiClient: any = null;
let nativeTitlebar: ((request: any) => Promise<void>) | null = null;
let titlebarHeight = 64;

const windowClient = (): any => host.Platform?.FocusMainWindowAPI?._windowStateClient;

function setState(code: number): Promise<void> {
  const client = windowClient();
  return client ? client.setWindowState({ state: code }) : Promise.resolve();
}

const Window = {
  minimize: () => setState(CODES.minimized),
  toggleMaximize: () => setState(state === 'maximized' ? CODES.normal : CODES.maximized),
  close: async () => {
    let minimize = false;
    try {
      minimize = !!(await host.Platform?.SettingsAPI?.startupBehaviour?.closeToTray?.getValue?.());
    } catch {}
    return minimize ? setState(CODES.hidden) : windowClient()?.closeWindow({});
  },
};

function button(kind: keyof typeof GLYPHS, text: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `theme-window-button theme-window-button--${kind}`;
  b.setAttribute('aria-label', text);
  b.tabIndex = -1;
  b.innerHTML = `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="${GLYPHS[kind]}"/></svg>`;
  b.addEventListener('click', onClick);
  return b;
}

function render(): void {
  if (!element) {
    const style = document.createElement('style');
    style.id = 'theme-window-controls-style';
    style.textContent = CSS;
    document.head.insertBefore(style, document.head.firstChild);
    element = document.createElement('div');
    element.className = 'theme-window-controls';
    element.append(
      button('minimize', 'Minimize', Window.minimize),
      button('maximize', 'Maximize', Window.toggleMaximize),
      button('close', 'Close', Window.close),
    );
    document.body.appendChild(element);
  }
  const max = element.querySelector('.theme-window-button--maximize, .theme-window-button--restore')!;
  const maximized = state === 'maximized';
  max.className = `theme-window-button theme-window-button--${maximized ? 'restore' : 'maximize'}`;
  max.setAttribute('aria-label', maximized ? 'Restore' : 'Maximize');
  max.querySelector('path')!.setAttribute('d', maximized ? GLYPHS.restore : GLYPHS.maximize);
  element.hidden = !spotifyShows || document.fullscreenElement !== null;
  showMenu();
  placeMenu();
}

let privateSession = false;
let forcedOffline = false;
let focusBeforeMenu: Element | null = null;

const connectivity = (): any => host.Platform?.OfflineAPI?._events?._connectivityPolicy;

function watchMenuState(): void {
  const privacy = host.Platform?.PrivateSessionAPI;
  if (typeof privacy?.subscribeToPrivateSession === 'function') {
    privacy.subscribeToPrivateSession((on: boolean) => {
      privateSession = !!on;
    });
  }
  const policy = connectivity();
  if (typeof policy?.subState === 'function') {
    policy.subState({}, (s: any) => {
      forcedOffline = !!s && s.status === 'forced_offline';
    });
  }
}

function run(action: () => void): void {
  const focus = focusBeforeMenu as HTMLElement | null;
  setTimeout(() => {
    if (focus?.isConnected && typeof focus.focus === 'function') focus.focus({ preventScroll: true });
    try {
      action();
    } catch (error) {
      console.error(error);
    }
  }, 0);
}

function icon(path: string, size = 16): any {
  const h = host.React.createElement;
  return h('svg', { viewBox: '0 0 16 16', width: size, height: size, fill: 'currentColor', 'aria-hidden': true }, h('path', { d: path }));
}

function MenuContent(): any {
  const h = host.React.createElement;
  const C = host.Components;
  const P = host.Platform;
  const Player = host.Player;

  const item = (key: string, onSelect: () => void, options: { disabled?: boolean; divider?: string; checked?: boolean; label?: string } = {}) =>
    h(
      C.MenuItem,
      {
        key,
        role: 'menuitem',
        disabled: !!options.disabled,
        divider: options.divider,
        textValue: label(options.label || key),
        trailingIcon: options.checked ? icon(CHECK_ICON) : undefined,
        onClick: () => run(onSelect),
      },
      label(options.label || key),
    );
  const control = (key: string, type: string, options: { divider?: string } = {}) => {
    if (hasControl(type)) return item(key, () => sendControl(type), options);
    const direct = DIRECT[type];
    if (NEEDS_STORE.has(type) && !findStore()) return null;
    return direct ? item(key, direct, options) : null;
  };
  const submenu = (key: string, children: any[]) => {
    const visible = children.filter(Boolean);
    if (!visible.length) return null;
    if (visible[0].props?.divider === 'before') visible[0] = host.React.cloneElement(visible[0], { divider: undefined });
    return h(
      C.SubMenuItem,
      { key, displayText: label(key), depth: 1, placement: 'right-start', onOpenChange: () => {}, onClick: () => {} },
      visible,
    );
  };

  const zoom = P.ZoomAPI;
  const policy = connectivity();
  const repeat = Player.repeat;

  return h(
    C.Menu,
    null,
    submenu('file', [
      control('newPlaylist', 'create_new_playlist'),
      control('newFolder', 'create_new_folder'),
      P.PrivateSessionAPI && item('privateSession', () => P.PrivateSessionAPI.setPrivateSession(!privateSession), { checked: privateSession, divider: 'before' }),
      policy && item('offlineMode', () => policy.setForceOffline({ forceOffline: !forcedOffline }), { checked: forcedOffline }),
      control('logOut', 'logout', { divider: 'before' }),
    ]),
    submenu('edit', [
      control('undo', 'undo'),
      control('redo', 'redo'),
      control('cut', 'cut', { divider: 'before' }),
      control('copy', 'copy'),
      control('paste', 'paste'),
      control('delete', 'delete'),
      control('selectAll', 'select_all', { divider: 'before' }),
      control('search', 'show_search'),
      control('filter', 'filter'),
      control('preferences', 'show_preferences', { divider: 'before' }),
    ]),
    zoom &&
      submenu('view', [
        item('zoomIn', () => zoom.zoomIn()),
        item('zoomOut', () => zoom.zoomOut()),
        item('resetZoom', () => zoom.setZoomLevel(0)),
      ]),
    submenu('playback', [
      item('play', () => Player.toggle(), { label: Player.isPlaying ? 'pause' : 'play' }),
      item('next', () => Player.next()),
      item('previous', () => Player.previous()),
      item('seekForward', () => Player.seekBy(SEEK_STEP), { divider: 'before' }),
      item('seekBackward', () => Player.seekBy(-SEEK_STEP)),
      item('shuffle', () => Player.setShuffle(!Player.shuffle), { checked: Player.shuffle, divider: 'before' }),
      item('repeat', () => Player.setRepeat(repeat === 'off' ? 'context' : repeat === 'context' ? 'track' : 'off'), { checked: repeat !== 'off' }),
      item('volumeUp', () => Player.volumeUp(), { divider: 'before' }),
      item('volumeDown', () => Player.volumeDown()),
    ]),
    P.isDeveloperMode && submenu('develop', [control('debugWindow', 'show_debug_window')]),
    submenu('help', [
      control('spotifyHelp', 'show_help'),
      control('community', 'show_community'),
      control('account', 'show_account'),
      control('licensing', 'show_licensing_information', { divider: 'before' }),
      control('thirdParty', 'show_licenses'),
      control('reportIssue', 'show_report_issue', { divider: 'before' }),
      control('about', 'show_about'),
    ]),
  );
}

function AppMenu(): any {
  const h = host.React.createElement;
  return h(
    host.Components.ContextMenu,
    { trigger: 'click', action: 'toggle', placement: 'bottom-start', offset: [0, 8], menu: h(MenuContent) },
    (isOpen: boolean, toggle: (event: any) => void, ref: any) =>
      h(
        'button',
        {
          ref,
          type: 'button',
          className: 'theme-window-menu-button',
          'aria-label': label('menu'),
          'aria-expanded': !!isOpen,
          onPointerDown: () => {
            focusBeforeMenu = document.activeElement;
          },
          onClick: (event: any) => toggle(event),
        },
        icon(MORE_ICON, 20),
      ),
  );
}

let menuHost: HTMLElement | null = null;
let menuMounted = false;

function fiberOf(node: Element | null): any {
  if (!node) return null;
  for (const key in node) if (key.startsWith('__reactFiber$')) return (node as any)[key];
  return null;
}

function withSpotifyContexts(anchor: Element, element: any): any {
  const React = host.React;
  let fiber = fiberOf(anchor) || fiberOf(anchor.querySelector('*'));
  for (let i = 0; fiber && i < 2000; i++, fiber = fiber.return) {
    const type = fiber.type;
    if (type?._context && fiber.memoizedProps && 'value' in fiber.memoizedProps) {
      element = React.createElement(type._context.Provider, { value: fiber.memoizedProps.value }, element);
    }
  }
  return element;
}

function mount(target: HTMLElement, anchor: Element): void {
  const ReactDOM = host.ReactDOM;
  const node = withSpotifyContexts(anchor, host.React.createElement(AppMenu));
  if (typeof ReactDOM.createRoot === 'function') ReactDOM.createRoot(target).render(node);
  else ReactDOM.render(node, target);
}

function placeMenu(): void {
  if (!menuHost) return;
  const spacer = document.querySelector('.main-globalNav-historyButtonsSpacer');
  if (spacer && menuHost.parentNode !== spacer) spacer.appendChild(menuHost);
  if (spacer && !menuMounted) {
    mount(menuHost, spacer);
    menuMounted = true;
  }
  menuHost.hidden = !spotifyShows || document.fullscreenElement !== null;
}

function menuReady(): boolean {
  const C = host.Components;
  return !!(host.React && host.ReactDOM && C.ContextMenu && C.Menu && C.MenuItem && C.SubMenuItem);
}

function showMenu(): void {
  if (menuHost || !menuReady()) return;
  menuHost = document.createElement('div');
  menuHost.className = 'theme-window-menu';
  watchMenuState();
  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      placeMenu();
    });
  }).observe(document.body, { childList: true, subtree: true });
}

function syncTitlebar(): void {
  nativeTitlebar?.call(uiClient, { height: custom ? 1 : titlebarHeight }).catch(() => {});
}

function enable(): void {
  if (custom || !nativeSet) return;
  custom = true;
  nativeSet.call(nativeApi, false);
  syncTitlebar();
  render();
}

export function startWindowControls(): void {
  if (!isWindows) return;
  nativeApi = host.Platform?.NativeAPI || null;
  const proto = nativeApi && Object.getPrototypeOf(nativeApi);
  if (typeof proto?.setWindowButtonsVisibility === 'function') {
    nativeSet = proto.setWindowButtonsVisibility;
    proto.setWindowButtonsVisibility = function (show: boolean) {
      spotifyShows = !!show;
      if (custom) {
        render();
        return Promise.resolve();
      }
      return nativeSet!.call(this, show);
    };
  }
  uiClient = nativeApi?._updateUiClient;
  const uiProto = uiClient && Object.getPrototypeOf(uiClient);
  if (typeof uiProto?.updateTitlebarHeight === 'function') {
    nativeTitlebar = uiProto.updateTitlebarHeight;
    uiProto.updateTitlebarHeight = function (request: any) {
      if (typeof request?.height === 'number') titlebarHeight = request.height;
      if (custom) return nativeTitlebar!.call(this, { ...request, height: 1 });
      return nativeTitlebar!.apply(this, arguments as any);
    };
  }
  document.addEventListener('fullscreenchange', () => {
    if (!custom) return;
    render();
    for (const ms of [0, 300, 1000]) setTimeout(() => custom && nativeSet?.call(nativeApi, false), ms);
  });
  const client = windowClient();
  if (client) {
    const take = (message: any) => {
      const next = STATES[message?.state];
      if (next && next !== state) {
        state = next;
        if (custom) render();
      }
    };
    client.getWindowState({}).then(take, () => {});
    client.subscribeWindowState({}, take);
  }
  enable();
}
