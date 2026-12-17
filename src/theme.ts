import { installGlassDevtools, applyGlass, GlassTarget } from './glassSurface';
import { startBackground } from './background';
import { startPopupBounce } from './popupBounce';
import { startLiquifySettings } from './settings';
import { startMarketplaceMedia } from './marketplaceMedia';
import { startWindowControls } from './windowControls';
import { startVersionNotice } from './versionNotice';

const GLASS_TARGETS: GlassTarget[] = [
  { selector: '.Root__now-playing-bar', blur: 'var(--liquify-playbar-blur, var(--liquify-glass-blur, 2px))' },
  { selector: '.view-homeShortcutsGrid-shortcut' },
  { selector: '.Root__globalNav .main-globalNav-navLink' },
  { selector: '.main-globalNav-searchInputContainer .main-topBar-searchBar' },
  { selector: '.custom-navlink' },
  { selector: '.spicetify-popup-container', blur: 5, brightness: 0.8 },
  { selector: '.marketplace-header', before: true },
  { selector: '.marketplace-header .Dropdown-menu', blur: 5, brightness: 0.8 },
  { selector: '.W3LsSXwED0KxdwWffF_J' },
  { selector: '.vjotWZZxH86K6UH3VGdT' },
  { selector: '.Byp1BxVFY59xFQo0QW5X' },
  { selector: '.P6BGAboTj2KNCyEL9vJi' },
  { selector: '.XGKhLQC82StsMg8qMEh4' },
  { selector: '.Q0ln6_cJcq3NJsSe2Gtr' },
  { selector: '.ibtxxw2zF1QM1am1eZiw' },
  { selector: '.HTibJfGCrxEyCsN8nEh5' },
  { selector: '.AghbWDtmF94XAEQKPhJL :is(.e-10860-button-primary__inner, .e-101040-button-primary__inner, .e-101111-button-primary__inner)' },
  { selector: '.main-userWidget-box' },
  { selector: '.Root__globalNav .main-actionButtons-button' },
  { selector: 'html:not(.liquify-windows-controls) .theme-window-controls' },
  { selector: '.ATzSlFakPhgCcp6m2wgQ', blur: 5 },
  { selector: '.NknVk8hYvXI6ovbE8Zj0.YWvtYcp4OVsd4WMPoZOq' },
  { selector: '.iHJ6_yPvPOWhaNcXElNZ' },
  { selector: '.tMptdCSOI4gCghRCF74n' },
  { selector: '.main-nowPlayingView-headerContainerV2' },
  { selector: '.main-trackInfo-name' },
  { selector: 'dialog' },
  { selector: '.main-entityHeader-container' },
  { selector: '.main-actionBar-ActionBar' },
  { selector: '.main-trackList-trackListRow.cBaCr8a86htxgcL815Aw' },
  { selector: '.search-searchCategory-carouselButton' },
  { selector: 'button:is(.e-10860-legacy-button, .e-101040-legacy-button, .e-101111-legacy-button):is(.e-10860-legacy-button-tertiary, .e-101040-legacy-button-tertiary, .e-101111-legacy-button-tertiary):is(.e-10860-overflow-wrap-anywhere, .e-101040-overflow-wrap-anywhere, .e-101111-overflow-wrap-anywhere).encore-text-body-small-bold:is(.e-10860-legacy-button--small, .e-101040-legacy-button--small, .e-101111-legacy-button--small):is(.e-10860-button-tertiary--small, .e-101040-button-tertiary--small, .e-101111-button-tertiary--small):is(.e-10860-button--trailing, .e-101040-button--trailing, .e-101111-button--trailing):is(.e-10860-button-tertiary--condensed, .e-101040-button-tertiary--condensed, .e-101111-button-tertiary--condensed):is(.e-10860-button-tertiary--text-subdued, .e-101040-button-tertiary--text-subdued, .e-101111-button-tertiary--text-subdued).encore-internal-color-text-subdued' },
  { selector: '.x-filterBox-expandButton' },
  { selector: '.webE_oBiKCems7iUXKoY' },
  { selector: '.a7WUeqPLkgxululXtIps' },
  { selector: ':is(.e-10860-legacy-box--tinted, .e-101040-legacy-box--tinted, .e-101111-legacy-box--tinted)' },
  { selector: '.main-topBar-background' },
  { selector: '.main-trackList-trackListHeader' },
  { selector: '._dSZi9FspmLr7uYOFgbw' },
  { selector: '.ZtJJZN4FTrmJXqmPQIxg' },
  { selector: '.F8ysIAxyph0ZFOf51Aea' },
  { selector: '.main-nowPlayingView-headerContainer' },
  { selector: '.p_QEpDEAPtCBkfWFnS48' },
  { selector: '.DspQQQupKbehxUTv0rNz' },
  { selector: '.Xs0TpmfYo5kN8xJh8lOF' },
  { selector: '.os-scrollbar-handle ' },
  { selector: '.ja7i2XcswNyik1EeH7ET' },
  { selector: '.DrCaHsTcp0RuF3H4DVPK' },
  { selector: '.e6ssqE0uX8qNAFRRz8rV' },
  { selector: '.WLAk85ZDVJOveF8S8x2S' },
  { selector: '.hyx5YFpEioNNx7WSUJog.Y3tEwOHQVPkiKzpfHoG4' },
  { selector: '.main-home-filterChipsSection' },
  { selector: '.main-playlistEditDetailsModal-container' },
  { selector: '.H2O2Tw1x9d3OSDwJ3yU6' },
  { selector: '.main-playlistEditDetailsModal-imageDropDownButton' },
  { selector: '.main-contextMenu-tippy' },
  { selector: '.AN_Jg5L5weM0cDia6BJV' },
  { selector: '.xcQ3g_bmLuka2NNL_v1v' },
  { selector: '.qLRCOUHINaVfhHXdVtNi' },
  { selector: '.D8uRyOobEAEuRXg_R43p' },
  { selector: '.hoL3XVhjiRp6WjlHfhO4' },
  { selector: '.x-settings-section' },
  { selector: '.ZktgtTnbxRLefXbWsjBF.PxICDjgS7e2cXgG9rdoQ .Rk7hjr6LsJqpTTAooDAq' },
  { selector: '.Root__cinema-view', blur: 10 },
  { selector: '.LayvZgU4ToYAIUl3mdij' },
  { selector: '.yhXdEOJON0Yn6rcHRSAF' },
  { selector: '.b6DihOCSnT4Ac0oUxL43' },
  { selector: '._ZnH9lmh923t4tl8cMA3' },
  { selector: ':is(.e-10860-legacy-box, .e-101040-legacy-box, .e-101111-legacy-box):is(.e-10860-legacy-box--naked, .e-101040-legacy-box--naked, .e-101111-legacy-box--naked):is(.e-10860-legacy-box--interactive, .e-101040-legacy-box--interactive, .e-101111-legacy-box--interactive):is(.e-10860-legacy-box--padding-block-start-custom, .e-101040-legacy-box--padding-block-start-custom, .e-101111-legacy-box--padding-block-start-custom):is(.e-10860-legacy-box--padding-block-end-custom, .e-101040-legacy-box--padding-block-end-custom, .e-101111-legacy-box--padding-block-end-custom):is(.e-10860-legacy-box--hover-custom, .e-101040-legacy-box--hover-custom, .e-101111-legacy-box--hover-custom):is(.e-10860-legacy-box--min-size, .e-101040-legacy-box--min-size, .e-101111-legacy-box--min-size):is(.e-10860-legacy-list-row, .e-101040-legacy-list-row, .e-101111-legacy-list-row):is(.e-10860-legacy-list-row--wide, .e-101040-legacy-list-row--wide, .e-101111-legacy-list-row--wide):is(.e-10860-legacy-list-row--has-leading, .e-101040-legacy-list-row--has-leading, .e-101111-legacy-list-row--has-leading):is(.e-10860-legacy-list-row--has-body-footer, .e-101040-legacy-list-row--has-body-footer, .e-101111-legacy-list-row--has-body-footer):is(.e-10860-legacy-list-row--custom-gap, .e-101040-legacy-list-row--custom-gap, .e-101111-legacy-list-row--custom-gap)' },
  { selector: '.MEYLEPWYu5Yn7M2gSgux' },
  { selector: '.VYIT75i3BXtKa8g_vicQ' },
  { selector: '.Oqk00Bep1PZJJRqwUq49' },
  { selector: '.main-nowPlayingView-section.H8_cDjI80KYRYc3pEnDU' },
  { selector: '.fXD0Nh4ROJ5nTRlBkxvf button' },
  { selector: '.k6Eemhh4yu2n5Hcr1bXX' },
  { selector: '.O0RUL0ImkRrkZCAdt4mN' },
  { selector: '.zgG9WSeiO4h0v5UlYPDD' },
  { selector: '.artist-artistDiscography-topBar' },
  { selector: '.liquifySettingsPanel', blur: 5, brightness: 0.8},
  { selector: '.liquifyVersionNotice', blur: 5, brightness: 0.8 },
  { selector: '.liquifySelectMenu', brightness: 0.8 },
  { selector: '.liquifySectionNavScrollBtn', blur: 12 },
  { selector: '#liquify-next-song-card', blur: 'var(--liquify-nsc-blur, 5px)' },
  { selector: '.yp9K_GG6MgsoxKPtPMPE', blur: 5, brightness: 0.8, before: true },
  { selector: '.w3ZKsZqmWIEYbad3RN9N:not(.e-101111-menu)', blur: 5, brightness: 0.8, before: true },
  { selector: '.xBwudyWl0JKIQLuT1MCd', blur: 5, brightness: 0.8, before: true },
  { selector: 'div:has(> .e-101111-menu)', blur: 5, brightness: 0.8 },
  { selector: '.ixNu7Kll1pUsSiCYy539' },
  { selector: '.main-gridContainer-homepageContent > section' },
  { selector: '.main-shelf-shelf' },
  { selector: '.main-nowPlayingView-musicVideo' },
  { selector: ':is(.e-10860-legacy-box--elevated, .e-101040-legacy-box--elevated, .e-101111-legacy-box--elevated)' },
  { selector: ':is(.e-10860-legacy-overlay, .e-101040-legacy-overlay, .e-101111-legacy-overlay)' },
  { selector: '.R5e9_rCQqwmRORBEBLgO' }
];

function boot(): void {
  installGlassDevtools();
  applyGlass(GLASS_TARGETS);
  startBackground();
  startPopupBounce();
  startMarketplaceMedia();
  startWindowControls();
  startVersionNotice();
  void startLiquifySettings();
}

export default function start(): void {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
}
