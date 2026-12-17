import { host } from './host';
import { getEffectiveLanguage } from './settings/i18n/translations';

const MIN_SPOTIFY = '1.3.14';
const DISMISS_KEY = 'liquify-version-notice-dismissed';
const STYLE_ID = 'liquify-version-notice-style';
const SHOW_DELAY_MS = 2500;

type Copy = { title: string; body: string; how: string; later: string; dismiss: string };

const COPY: Record<string, Copy> = {
  en: {
    title: "Your Spotify version is too old",
    body: "Liquify needs Spotify {min} or newer, but you are on {current}. Some parts of the theme may look broken until you update.",
    how: "Spotify updates itself on its next start, unless you blocked updates. In that case unblock them and update. Run \"spicetify backup apply\" afterwards so Spicetify is applied again.",
    later: "Remind me later",
    dismiss: "Don't show again"
  },
  de: {
    title: "Deine Spotify-Version ist zu alt",
    body: "Liquify braucht Spotify {min} oder neuer, du hast {current}. Bis du updatest, können Teile des Themes kaputt aussehen.",
    how: "Spotify updatet sich beim nächsten Start selbst, außer du hast Updates blockiert. Dann heb die Sperre auf und update. Führe danach \"spicetify backup apply\" aus, damit Spicetify wieder drauf ist.",
    later: "Später erinnern",
    dismiss: "Nicht mehr anzeigen"
  },
  ru: {
    title: "Ваша версия Spotify слишком старая",
    body: "Для Liquify нужен Spotify {min} или новее, а у вас {current}. Пока вы не обновитесь, некоторые части темы могут выглядеть сломанными.",
    how: "Spotify обновится сам при следующем запуске, если вы не заблокировали обновления. Если заблокировали, разблокируйте их и обновитесь. После этого выполните \"spicetify backup apply\", чтобы снова применить Spicetify.",
    later: "Напомнить позже",
    dismiss: "Больше не показывать"
  },
  es: {
    title: "Tu versión de Spotify es demasiado antigua",
    body: "Liquify necesita Spotify {min} o posterior, pero tienes {current}. Algunas partes del tema pueden verse rotas hasta que actualices.",
    how: "Spotify se actualiza solo en el próximo inicio, salvo que hayas bloqueado las actualizaciones. En ese caso, desbloquéalas y actualiza. Después ejecuta \"spicetify backup apply\" para volver a aplicar Spicetify.",
    later: "Recordármelo más tarde",
    dismiss: "No volver a mostrar"
  },
  pt: {
    title: "Sua versão do Spotify é muito antiga",
    body: "O Liquify precisa do Spotify {min} ou mais recente, mas você está no {current}. Algumas partes do tema podem parecer quebradas até você atualizar.",
    how: "O Spotify se atualiza sozinho na próxima vez que abrir, a menos que você tenha bloqueado as atualizações. Nesse caso, desbloqueie e atualize. Depois rode \"spicetify backup apply\" para aplicar o Spicetify de novo.",
    later: "Lembrar depois",
    dismiss: "Não mostrar novamente"
  },
  tr: {
    title: "Spotify sürümün çok eski",
    body: "Liquify için Spotify {min} veya daha yenisi gerekiyor, sende {current} var. Güncelleyene kadar temanın bazı kısımları bozuk görünebilir.",
    how: "Güncellemeleri engellemediysen Spotify bir sonraki açılışta kendini günceller. Engellediysen engeli kaldırıp güncelle. Ardından Spicetify'ı tekrar uygulamak için \"spicetify backup apply\" komutunu çalıştır.",
    later: "Sonra hatırlat",
    dismiss: "Bir daha gösterme"
  },
  hi: {
    title: "आपका Spotify वर्ज़न बहुत पुराना है",
    body: "Liquify के लिए Spotify {min} या नया चाहिए, लेकिन आपके पास {current} है। अपडेट करने तक थीम के कुछ हिस्से टूटे हुए दिख सकते हैं।",
    how: "Spotify अगली बार शुरू होने पर खुद अपडेट हो जाता है, जब तक आपने अपडेट ब्लॉक न किए हों। ऐसा है तो उन्हें अनब्लॉक करें और अपडेट करें। उसके बाद Spicetify को फिर से लागू करने के लिए \"spicetify backup apply\" चलाएँ।",
    later: "बाद में याद दिलाएँ",
    dismiss: "फिर से न दिखाएँ"
  },
  sv: {
    title: "Din Spotify-version är för gammal",
    body: "Liquify kräver Spotify {min} eller nyare, men du har {current}. Vissa delar av temat kan se trasiga ut tills du uppdaterar.",
    how: "Spotify uppdaterar sig själv vid nästa start, om du inte har blockerat uppdateringar. Avblockera dem i så fall och uppdatera. Kör sedan \"spicetify backup apply\" så att Spicetify tillämpas igen.",
    later: "Påminn mig senare",
    dismiss: "Visa inte igen"
  },
  ja: {
    title: "Spotifyのバージョンが古すぎます",
    body: "LiquifyにはSpotify {min}以降が必要ですが、現在のバージョンは{current}です。アップデートするまで、テーマの一部が崩れて表示されることがあります。",
    how: "Spotifyは次回起動時に自動でアップデートされます。アップデートをブロックしている場合は、ブロックを解除してからアップデートしてください。その後「spicetify backup apply」を実行してSpicetifyを再適用してください。",
    later: "後で通知",
    dismiss: "今後表示しない"
  },
  zh: {
    title: "你的 Spotify 版本太旧了",
    body: "Liquify 需要 Spotify {min} 或更高版本，但你当前是 {current}。在更新之前，主题的某些部分可能显示异常。",
    how: "Spotify 会在下次启动时自动更新，除非你屏蔽了更新。如果是这样，请先解除屏蔽再更新。之后运行 \"spicetify backup apply\" 重新应用 Spicetify。",
    later: "稍后提醒",
    dismiss: "不再显示"
  },
  ko: {
    title: "Spotify 버전이 너무 오래되었습니다",
    body: "Liquify에는 Spotify {min} 이상이 필요하지만 현재 버전은 {current}입니다. 업데이트하기 전까지 테마 일부가 깨져 보일 수 있습니다.",
    how: "업데이트를 차단하지 않았다면 Spotify는 다음 실행 시 자동으로 업데이트됩니다. 차단했다면 차단을 해제한 뒤 업데이트하세요. 그런 다음 \"spicetify backup apply\"를 실행해 Spicetify를 다시 적용하세요.",
    later: "나중에 알림",
    dismiss: "다시 표시 안 함"
  }
};

const CSS = `.liquifyVersionNotice {
  position: fixed;
  right: 24px;
  bottom: 120px;
  z-index: 2147483000;
  width: min(340px, calc(100vw - 48px));
  box-sizing: border-box;
  padding: 18px;
  border-radius: 20px;
  color: #fff;
  text-align: center;
  background: transparent;
  box-shadow: var(--liquify-shadow);
  animation: liquifyVersionIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.liquifyVersionNotice.is-closing {
  opacity: 0;
  transform: translateY(12px) scale(0.96);
}
.liquifyVersionNotice p {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.75);
}
.liquifyVersionTitle {
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 700;
}
.liquifyVersionActions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 14px;
}
.liquifyVersionButton {
  height: 34px;
  padding: 0 14px;
  border: 0;
  border-radius: 12px;
  cursor: pointer;
  color: #fff;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  background: transparent;
  box-shadow: var(--liquify-shadow);
  transition: transform 0.28s cubic-bezier(0.3, 2.25, 0.32, 1), background-color 0.2s ease;
}
.liquifyVersionButton.is-primary {
  background-color: var(--liquify-accent, var(--spice-button, #1ed760));
  color: var(--liquify-on-accent, #000);
}
.liquifyVersionButton:hover {
  transform: scale(1.05);
}
.liquifyVersionButton:active {
  transform: scale(0.95);
}
@keyframes liquifyVersionIn {
  from { opacity: 0; transform: translateY(24px) scale(0.92); }
}`;

function spotifyVersion(): string {
  return String(host.Platform?.version || '').match(/^\d+(?:\.\d+)*/)?.[0] ?? '';
}

function isOlder(version: string, min: string): boolean {
  const a = version.split('.').map(Number);
  const b = min.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x < y;
  }
  return false;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function show(version: string): void {
  if (document.querySelector('.liquifyVersionNotice')) return;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  const t = COPY[getEffectiveLanguage()] ?? COPY.en;
  const card = el('div', 'liquifyVersionNotice');
  card.setAttribute('role', 'alert');
  card.appendChild(el('div', 'liquifyVersionTitle', t.title));
  card.appendChild(el('p', '', t.body.replace('{min}', MIN_SPOTIFY).replace('{current}', version)));
  card.appendChild(el('p', '', t.how));

  const close = () => {
    card.classList.add('is-closing');
    window.setTimeout(() => card.remove(), 250);
  };
  const actions = el('div', 'liquifyVersionActions');
  const later = el('button', 'liquifyVersionButton', t.later);
  later.type = 'button';
  later.addEventListener('click', close);
  const dismiss = el('button', 'liquifyVersionButton is-primary', t.dismiss);
  dismiss.type = 'button';
  dismiss.addEventListener('click', () => {
    try {
      localStorage.setItem(DISMISS_KEY, version);
    } catch {}
    close();
  });
  actions.append(later, dismiss);
  card.appendChild(actions);
  document.body.appendChild(card);
}

export function startVersionNotice(): void {
  const version = spotifyVersion();
  if (!version || !isOlder(version, MIN_SPOTIFY)) return;
  try {
    if (localStorage.getItem(DISMISS_KEY) === version) return;
  } catch {}
  window.setTimeout(() => show(version), SHOW_DELAY_MS);
}
