/**
 * Expandable & Editable Wedding Ceremonies Renderer
 */

const CEREMONY_ILLUSTRATIONS = {
  mehendi: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32,10 C42,18 46,30 42,42 C38,51 26,51 22,42 C18,30 22,18 32,10 Z" fill="#F6E7E7" stroke="#B88D38" stroke-width="1.6"/>
      <path d="M32,18 C36,24 37,33 32,42 C27,33 28,24 32,18 Z" fill="none" stroke="#B88D38" stroke-width="1.2"/>
      <circle cx="32" cy="30" r="3" fill="#C59B47"/>
      <path d="M18,46 C24,54 40,54 46,46" fill="none" stroke="#C59B47" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="20" cy="22" r="2.2" fill="#D3A3A8"/>
      <circle cx="44" cy="22" r="2.2" fill="#D3A3A8"/>
    </svg>
  `,
  haldi: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M14,34 C14,47 22,52 32,52 C42,52 50,47 50,34 Z" fill="#EFE0B9" stroke="#B88D38" stroke-width="1.6"/>
      <ellipse cx="32" cy="34" rx="18" ry="5" fill="#E8C772" stroke="#B88D38" stroke-width="1.4"/>
      <circle cx="25" cy="23" r="4.5" fill="#F2D5D8" stroke="#C59B47" stroke-width="1"/>
      <circle cx="38" cy="21" r="4" fill="#F8E7E9" stroke="#C59B47" stroke-width="1"/>
      <circle cx="32" cy="15" r="3.5" fill="#DFC484" stroke="#B88D38" stroke-width="1"/>
      <path d="M22,54 L42,54" stroke="#B88D38" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `,
  phera: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32,12 C38,22 39,30 32,35 C25,30 26,22 32,12 Z" fill="#F2B84B" stroke="#B88D38" stroke-width="1.2"/>
      <path d="M32,20 C35,25 35,30 32,34 C29,30 29,25 32,20 Z" fill="#FFF2C6"/>
      <polygon points="16,37 48,37 42,48 22,48" fill="#EFE2C7" stroke="#B88D38" stroke-width="1.5"/>
      <rect x="18" y="48" width="28" height="5" rx="2" fill="#E5D1AA" stroke="#B88D38" stroke-width="1.3"/>
      <circle cx="17" cy="26" r="3.2" fill="#F2D5D8" stroke="#C59B47" stroke-width="0.9"/>
      <circle cx="47" cy="26" r="3.2" fill="#F2D5D8" stroke="#C59B47" stroke-width="0.9"/>
    </svg>
  `,
  tilak: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="40" rx="22" ry="11" fill="#FFFDF8" stroke="#B88D38" stroke-width="1.6"/>
      <ellipse cx="32" cy="40" rx="16" ry="7" fill="none" stroke="#DFC484" stroke-width="1"/>
      <circle cx="24" cy="39" r="4" fill="#D4949B" stroke="#B88D38" stroke-width="1"/>
      <circle cx="40" cy="39" r="4" fill="#EFE2C7" stroke="#B88D38" stroke-width="1"/>
      <path d="M32,14 C35,21 35,27 32,30 C29,27 29,21 32,14 Z" fill="#F2B84B" stroke="#B88D38" stroke-width="1.1"/>
      <path d="M27,32 Q32,36 37,32 Z" fill="#C59B47"/>
    </svg>
  `,
  vidayi: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <line x1="6" y1="30" x2="58" y2="30" stroke="#B88D38" stroke-width="2" stroke-linecap="round"/>
      <path d="M18,30 Q32,12 46,30 Z" fill="#F6E7E7" stroke="#B88D38" stroke-width="1.6"/>
      <path d="M20,30 L44,30 L42,46 L22,46 Z" fill="#FFFDF8" stroke="#B88D38" stroke-width="1.5"/>
      <path d="M26,30 Q32,38 38,30" fill="#F2D5D8" stroke="#C59B47" stroke-width="1"/>
      <circle cx="32" cy="18" r="2.6" fill="#C59B47"/>
      <circle cx="14" cy="30" r="2" fill="#DFC484" stroke="#B88D38" stroke-width="0.9"/>
      <circle cx="50" cy="30" r="2" fill="#DFC484" stroke="#B88D38" stroke-width="0.9"/>
      <path d="M18,46 L46,46" stroke="#B88D38" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>
    </svg>
  `,
};

function resolveField(fieldValue, lang) {
  if (fieldValue == null || fieldValue === '') return null;
  if (typeof fieldValue === 'object') {
    return fieldValue[lang] || fieldValue.en || fieldValue.hi || null;
  }
  return String(fieldValue);
}

export class CeremoniesManager {
  constructor(config, i18n) {
    this.ceremonies = [...config.ceremonies].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    this.i18n = i18n;
    this.container = document.getElementById('ceremoniesList');
    this.expandedIds = new Set();
  }

  init() {
    this.render();
    this.i18n.onChange(() => this.render());
  }

  render() {
    if (!this.container) return;
    const lang = this.i18n.getLang();
    this.container.innerHTML = '';

    this.ceremonies.forEach((ceremony) => {
      const isExpanded = this.expandedIds.has(ceremony.id);
      const card = document.createElement('article');
      card.className = `ceremony-card reveal-item is-visible${isExpanded ? ' is-expanded' : ''}`;
      card.dataset.ceremonyId = ceremony.id;

      const titleDisplay =
        lang === 'hi'
          ? ceremony.title.hi
          : `${ceremony.title.en} / ${ceremony.title.hi}`;
      const subtitleDisplay = ceremony.subtitle[lang] || ceremony.subtitle.en;
      const descriptionDisplay = ceremony.description[lang] || ceremony.description.en;
      const dateValue = resolveField(ceremony.date, lang);
      const timeValue = ceremony.time ? resolveField(ceremony.time, lang) : null;

      const fields = [
        { label: this.i18n.t('fieldDate'), val: dateValue },
      ];
      if (timeValue) {
        fields.push({ label: this.i18n.t('fieldTime'), val: timeValue });
      }

      const panelId = `ceremony-panel-${ceremony.id}`;
      const iconMarkup = CEREMONY_ILLUSTRATIONS[ceremony.illustration] || CEREMONY_ILLUSTRATIONS.phera;

      card.innerHTML = `
        <button
          type="button"
          class="ceremony-trigger"
          aria-expanded="${isExpanded ? 'true' : 'false'}"
          aria-controls="${panelId}"
        >
          <span class="ceremony-front">
            <span class="ceremony-icon-wrap">${iconMarkup}</span>
            <h3 class="ceremony-title">${titleDisplay}</h3>
            <p class="ceremony-subtitle">${subtitleDisplay}</p>
            <span class="ceremony-date-pill${dateValue ? '' : ' is-placeholder'}">
              ${dateValue || this.i18n.t('detailsComingSoon')}
            </span>
            ${timeValue ? `<span class="ceremony-time-text">${timeValue}</span>` : ''}
          </span>

          <span id="${panelId}" class="ceremony-panel">
            <span class="ceremony-back-title">${titleDisplay}</span>
            <span class="ceremony-description">${descriptionDisplay}</span>
            <span class="ceremony-details-grid">
              ${fields
                .map(
                  (f) => `
                <span class="ceremony-field">
                  <span class="ceremony-field-label">${f.label}</span>
                  <span class="ceremony-field-value${f.val ? '' : ' is-placeholder'}">
                    ${f.val || this.i18n.t('detailsComingSoon')}
                  </span>
                </span>
              `
                )
                .join('')}
            </span>
          </span>
        </button>
      `;

      const triggerBtn = card.querySelector('.ceremony-trigger');
      triggerBtn.addEventListener('click', () => {
        const nextExpanded = !card.classList.contains('is-expanded');
        card.classList.toggle('is-expanded', nextExpanded);
        triggerBtn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
        if (nextExpanded) {
          this.expandedIds.add(ceremony.id);
        } else {
          this.expandedIds.delete(ceremony.id);
        }
      });

      this.container.appendChild(card);
    });
  }
}
