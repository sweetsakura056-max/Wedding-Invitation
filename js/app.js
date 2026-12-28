/**
 * Main Application Entry Point
 * Pallavi & Awanish Royal Wedding Invitation
 */

import { loadWeddingConfig } from './wedding-data.js';
import { I18nManager } from './i18n.js';
import { PetalField } from './petals.js';
import { WeddingCountdown } from './countdown.js';
import { initCalendarButtons } from './calendar.js';
import { CeremoniesManager } from './ceremonies.js';
import { RsvpManager } from './rsvp.js';
import { WeddingMusicController } from './music.js';

function initLanguageHint() {
  const tooltip = document.getElementById('langHintTooltip');
  const langBtn = document.getElementById('langToggleBtn');
  const closeBtn = document.getElementById('langHintCloseBtn');
  if (!tooltip || !langBtn) {
    return { show() {}, hide() {} };
  }

  let autoHideTimer = null;
  let showTimer = null;
  let dismissed = false;

  const positionTooltip = () => {
    if (tooltip.hidden) return;
    const btnRect = langBtn.getBoundingClientRect();
    const tipWidth = tooltip.offsetWidth || 220;
    const vw = window.innerWidth;
    const pad = 12;

    const btnCenterX = btnRect.left + btnRect.width / 2;
    const minCenter = pad + tipWidth / 2;
    const maxCenter = vw - pad - tipWidth / 2;
    const clampedCenter = Math.max(minCenter, Math.min(maxCenter, btnCenterX));

    tooltip.style.top = `${Math.round(btnRect.bottom + 10)}px`;
    tooltip.style.left = `${Math.round(clampedCenter)}px`;

    const tipLeft = clampedCenter - tipWidth / 2;
    const arrowLeft = Math.max(14, Math.min(tipWidth - 14, btnCenterX - tipLeft));
    tooltip.style.setProperty('--hint-arrow-left', `${Math.round(arrowLeft)}px`);
  };

  const hide = (remember = false) => {
    window.clearTimeout(showTimer);
    window.clearTimeout(autoHideTimer);
    langBtn.classList.remove('is-hinted');
    tooltip.classList.add('is-entering');
    window.setTimeout(() => {
      tooltip.hidden = true;
    }, 280);
    if (remember) {
      dismissed = true;
    }
  };

  const show = () => {
    if (dismissed) return;
    window.clearTimeout(showTimer);
    showTimer = window.setTimeout(() => {
      if (dismissed) return;
      tooltip.hidden = false;
      tooltip.classList.add('is-entering');
      positionTooltip();
      langBtn.classList.add('is-hinted');
      window.requestAnimationFrame(() => {
        positionTooltip();
        window.requestAnimationFrame(() => {
          tooltip.classList.remove('is-entering');
        });
      });
      autoHideTimer = window.setTimeout(() => hide(true), 8000);
    }, 2650);
  };

  langBtn.addEventListener('click', () => hide(true));
  closeBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    hide(true);
  });
  window.addEventListener('resize', positionTooltip, { passive: true });
  window.addEventListener('scroll', positionTooltip, { passive: true });

  return { show, hide };
}

function initEnvelopeExperience({ petals, music, langHint }) {
  const overlay = document.getElementById('envelopeOverlay');
  const envelope = document.getElementById('royalEnvelope');
  const openBtn = document.getElementById('openInviteBtn');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const replayBtn = document.getElementById('replayEnvelopeBtn');

  if (!overlay || !envelope) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isTransitioning = false;

  const openInvitation = () => {
    if (isTransitioning) return;
    isTransitioning = true;

    // Start soft wedding music only after guest interaction
    music.startAfterInteraction();
    petals.triggerBurst(26);

    envelope.classList.add('is-opening');

    const revealDelay = reducedMotion ? 80 : 3000;
    window.setTimeout(() => {
      overlay.classList.add('is-dismissed');
      document.body.classList.remove('envelope-locked');
      isTransitioning = false;
      langHint?.show();
    }, revealDelay);
  };

  openBtn?.addEventListener('click', openInvitation);
  waxSealBtn?.addEventListener('click', openInvitation);

  replayBtn?.addEventListener('click', () => {
    music.stopAndReset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    envelope.classList.remove('is-opening');
    overlay.classList.remove('is-dismissed');
    document.body.classList.add('envelope-locked');
  });
}

function initMobileNavigation() {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!menuBtn || !drawer) return;

  const closeDrawer = () => {
    drawer.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', () => {
    const willOpen = drawer.hidden;
    drawer.hidden = !willOpen;
    menuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });
}

function initScrollReveal() {
  const items = Array.from(document.querySelectorAll('.reveal-item'));
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealPassedItems = () => {
    const thresholdY = window.innerHeight * 0.95;
    items.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          el.classList.add('is-visible');
        }
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
  );

  items.forEach((el) => observer.observe(el));
  window.addEventListener('scroll', revealPassedItems, { passive: true });
  revealPassedItems();
}

function initCouplePhoto(config, i18n) {
  const img = document.getElementById('couplePhotoImg');
  const note = document.getElementById('couplePlaceholderNote');

  if (img && config.couplePhoto?.src) {
    img.src = config.couplePhoto.src;
    const updateAlt = () => {
      const lang = i18n.getLang();
      img.alt = config.couplePhoto.alt[lang] || config.couplePhoto.alt.en;
    };
    updateAlt();
    i18n.onChange(updateAlt);
  }

  if (note) {
    note.hidden = !config.couplePhoto?.isPlaceholder;
  }
}

function initVenueDirections(config, i18n) {
  const btn = document.getElementById('directionsBtn');
  if (btn && config.venue.googleMapsUrl) {
    btn.href = config.venue.googleMapsUrl;
  }

  const venueNameEl = document.querySelector('.venue-name');
  const venueAddrEl = document.querySelector('.venue-address');
  const venueHindiEl = document.querySelector('.venue-hindi');

  const syncVenue = () => {
    const isHi = i18n.getLang() === 'hi';
    if (venueNameEl) {
      venueNameEl.textContent = isHi
        ? config.venue.name.hi || config.venue.name.en
        : config.venue.name.en;
      venueNameEl.classList.toggle('hindi-text', isHi);
    }
    if (venueAddrEl) {
      venueAddrEl.textContent = isHi
        ? config.venue.address.hi || config.venue.address.en
        : config.venue.address.en;
      venueAddrEl.classList.toggle('hindi-text', isHi);
    }
    if (venueHindiEl) {
      const hiLine = [config.venue.name.hi, config.venue.address.hi].filter(Boolean).join(' · ');
      venueHindiEl.textContent = hiLine;
      venueHindiEl.hidden = isHi || !hiLine;
    }
  };

  syncVenue();
  i18n.onChange(syncVenue);
}

function hydrateStaticDetails(config, i18n) {
  const brideEn = config.couple.bride.en;
  const groomEn = config.couple.groom.en;
  const brideHi = config.couple.bride.hi;
  const groomHi = config.couple.groom.hi;
  const pairEn = `${brideEn} & ${groomEn}`;
  const pairHi = `${brideHi} एवं ${groomHi}`;

  document.title = `${pairEn} — Royal Wedding Invitation | ${config.date.display.en}`;

  document.querySelectorAll('.monogram-emblem, .hero-monogram-text').forEach((el) => {
    el.textContent = config.couple.monogram;
  });

  const waxInitials = document.querySelectorAll('.wax-monogram .wax-initial');
  if (waxInitials.length >= 2) {
    waxInitials[0].textContent = (brideEn || 'P').trim().charAt(0).toUpperCase();
    waxInitials[1].textContent = (groomEn || 'A').trim().charAt(0).toUpperCase();
  }

  const innerNames = document.querySelector('.inner-card-names');
  const innerDate = document.querySelector('.inner-card-date');
  if (innerNames) {
    const syncInnerNames = () => {
      const isHi = i18n.getLang() === 'hi';
      innerNames.textContent = isHi ? pairHi : pairEn;
      innerNames.classList.toggle('hindi-text', isHi);
    };
    syncInnerNames();
    i18n.onChange(syncInnerNames);
  }
  if (innerDate) {
    const syncInnerDate = () => {
      const isHi = i18n.getLang() === 'hi';
      innerDate.textContent = isHi ? config.date.display.hi : config.date.display.en;
      innerDate.classList.toggle('hindi-text', isHi);
    };
    syncInnerDate();
    i18n.onChange(syncInnerDate);
  }

  const syncHeroDetails = () => {
    const lang = i18n.getLang();
    const isHi = lang === 'hi';

    const brideNameEl = document.getElementById('heroBrideName');
    const brideParentsEl = document.getElementById('heroBrideParents');
    const brideGrandparentsEl = document.getElementById('heroBrideGrandparents');
    const brideAddressEl = document.getElementById('heroBrideAddress');

    if (brideNameEl) {
      brideNameEl.textContent = isHi ? brideHi : brideEn;
      brideNameEl.classList.toggle('hindi-text', isHi);
    }
    if (brideParentsEl) {
      const pText = config.couple.bride.parents[lang] || config.couple.bride.parents.en;
      brideParentsEl.textContent = pText ? `${i18n.t('heroDaughterOf')} ${pText}` : '';
      brideParentsEl.hidden = !pText;
      brideParentsEl.classList.toggle('hindi-text', isHi);
    }
    if (brideGrandparentsEl) {
      const gText = config.couple.bride.grandparents[lang] || config.couple.bride.grandparents.en;
      brideGrandparentsEl.textContent = gText ? `${i18n.t('heroGranddaughterOf')} ${gText}` : '';
      brideGrandparentsEl.hidden = !gText;
      brideGrandparentsEl.classList.toggle('hindi-text', isHi);
    }
    if (brideAddressEl) {
      const addrText = config.couple.bride.address[lang] || config.couple.bride.address.en;
      brideAddressEl.textContent = addrText;
      brideAddressEl.hidden = !addrText;
      brideAddressEl.classList.toggle('hindi-text', isHi);
    }

    const groomNameEl = document.getElementById('heroGroomName');
    const groomParentsEl = document.getElementById('heroGroomParents');
    const groomGrandparentsEl = document.getElementById('heroGroomGrandparents');
    const groomAddressEl = document.getElementById('heroGroomAddress');

    if (groomNameEl) {
      groomNameEl.textContent = isHi ? groomHi : groomEn;
      groomNameEl.classList.toggle('hindi-text', isHi);
    }
    if (groomParentsEl) {
      const pText = config.couple.groom.parents[lang] || config.couple.groom.parents.en;
      groomParentsEl.textContent = pText ? `${i18n.t('heroSonOf')} ${pText}` : '';
      groomParentsEl.hidden = !pText;
      groomParentsEl.classList.toggle('hindi-text', isHi);
    }
    if (groomGrandparentsEl) {
      const gText = config.couple.groom.grandparents[lang] || config.couple.groom.grandparents.en;
      groomGrandparentsEl.textContent = gText ? `${i18n.t('heroGrandsonOf')} ${gText}` : '';
      groomGrandparentsEl.hidden = !gText;
      groomGrandparentsEl.classList.toggle('hindi-text', isHi);
    }
    if (groomAddressEl) {
      const addrText = config.couple.groom.address[lang] || config.couple.groom.address.en;
      groomAddressEl.textContent = addrText;
      groomAddressEl.hidden = !addrText;
      groomAddressEl.classList.toggle('hindi-text', isHi);
    }

    const heroDateEl = document.getElementById('heroWeddingDate');
    if (heroDateEl) {
      heroDateEl.textContent = isHi ? config.date.display.hi : config.date.display.en;
      heroDateEl.classList.toggle('hindi-text', isHi);
    }
  };
  syncHeroDetails();
  i18n.onChange(syncHeroDetails);

  const saveDateCouple = document.querySelector('.save-date-couple');
  const saveDateSpans = document.querySelectorAll('.save-date-couple > span');
  if (saveDateSpans.length >= 3) {
    const syncSaveDateCouple = () => {
      const isHi = i18n.getLang() === 'hi';
      saveDateSpans[0].textContent = isHi ? brideHi : brideEn;
      saveDateSpans[2].textContent = isHi ? groomHi : groomEn;
      saveDateSpans[0].classList.toggle('hindi-text', isHi);
      saveDateSpans[2].classList.toggle('hindi-text', isHi);
      if (saveDateCouple) saveDateCouple.classList.toggle('hindi-text', isHi);
    };
    syncSaveDateCouple();
    i18n.onChange(syncSaveDateCouple);
  }

  const dateNumeral = document.querySelector('.date-numeral');
  const dateHindi = document.querySelector('.date-hindi');
  if (dateNumeral) dateNumeral.textContent = config.date.display.en;
  if (dateHindi) dateHindi.textContent = config.date.display.hi;

  const captionNames = document.querySelector('.couple-caption-names');
  const captionSub = document.querySelector('.couple-caption-sub');
  if (captionNames) {
    const syncCaptionNames = () => {
      const isHi = i18n.getLang() === 'hi';
      captionNames.textContent = isHi ? pairHi : pairEn;
      captionNames.classList.toggle('hindi-text', isHi);
    };
    syncCaptionNames();
    i18n.onChange(syncCaptionNames);
  }
  if (captionSub) {
    const syncCaptionSub = () => {
      const isHi = i18n.getLang() === 'hi';
      const dateText = isHi ? config.date.display.hi : config.date.display.en;
      const addrText = isHi
        ? config.venue.address.hi || config.venue.address.en
        : config.venue.address.en;
      captionSub.textContent = [dateText, addrText].filter(Boolean).join(' · ');
      captionSub.classList.toggle('hindi-text', isHi);
    };
    syncCaptionSub();
    i18n.onChange(syncCaptionSub);
  }

  const closingCouple = document.querySelector('.closing-couple');
  if (closingCouple) {
    const syncCouple = () => {
      const isHi = i18n.getLang() === 'hi';
      closingCouple.textContent = isHi ? pairHi : pairEn;
      closingCouple.classList.toggle('hindi-text', isHi);
    };
    syncCouple();
    i18n.onChange(syncCouple);
  }
}

function initClosingFamily(config, i18n) {
  const titleEl = document.getElementById('closingFamilyTitle');
  const listEl = document.getElementById('brideFamilyList');
  const relativesBoard = document.getElementById('relativesBoard');
  const relativesBoardGrid = document.getElementById('relativesBoardGrid');
  const contactLine = document.getElementById('closingContactLine');
  const contactListEl = document.getElementById('closingContactList');

  const render = () => {
    const lang = i18n.getLang();
    if (titleEl) {
      titleEl.textContent = config.family.title[lang] || config.family.title.en || "Bride's Family";
      titleEl.classList.toggle('hindi-text', lang === 'hi');
    }

    if (listEl) {
      listEl.innerHTML = '';
      if (config.family.groups.length === 0) {
        listEl.hidden = true;
      } else {
        listEl.hidden = false;
        config.family.groups.forEach((group) => {
          const groupWrap = document.createElement('div');
          groupWrap.className = 'family-group';

          const heading = document.createElement('p');
          heading.className = `family-group-heading${lang === 'hi' ? ' hindi-text' : ''}`;
          heading.textContent = group.label[lang] || group.label.en;
          groupWrap.appendChild(heading);

          const ul = document.createElement('ul');
          ul.className = 'family-member-list';

          group.members.forEach((member) => {
            const li = document.createElement('li');
            li.className = 'family-member-item';

            const nameSpan = document.createElement('span');
            nameSpan.className = `family-member-name${lang === 'hi' ? ' hindi-text' : ''}`;
            nameSpan.textContent = lang === 'hi' ? member.nameHindi || member.name : member.name;
            li.appendChild(nameSpan);

            const relText = lang === 'hi' ? member.relationshipHindi || member.relationship : member.relationship;
            if (relText) {
              const relSpan = document.createElement('span');
              relSpan.className = `family-member-relation${lang === 'hi' ? ' hindi-text' : ''}`;
              relSpan.textContent = relText;
              li.appendChild(relSpan);
            }

            ul.appendChild(li);
          });

          groupWrap.appendChild(ul);
          listEl.appendChild(groupWrap);
        });
      }
    }

    const relatives = config.family.relatives || [];
    if (relativesBoard && relativesBoardGrid) {
      relativesBoardGrid.innerHTML = '';
      if (relatives.length === 0) {
        relativesBoard.hidden = true;
      } else {
        relativesBoard.hidden = false;
        relatives.forEach((relative) => {
          const card = document.createElement('div');
          card.className = 'relative-board-item';

          const nameEl = document.createElement('span');
          nameEl.className = `relative-board-name${lang === 'hi' ? ' hindi-text' : ''}`;
          nameEl.textContent = lang === 'hi' ? relative.nameHindi || relative.name : relative.name;
          card.appendChild(nameEl);

          const relText = lang === 'hi'
            ? relative.relationshipHindi || relative.relationship
            : relative.relationship;
          if (relText) {
            const relEl = document.createElement('span');
            relEl.className = `relative-board-relation${lang === 'hi' ? ' hindi-text' : ''}`;
            relEl.textContent = relText;
            card.appendChild(relEl);
          }

          relativesBoardGrid.appendChild(card);
        });
      }
    }

    const phones = config.contact?.phones || [];
    if (contactLine && contactListEl) {
      contactListEl.innerHTML = '';
      if (phones.length === 0) {
        contactLine.hidden = true;
      } else {
        contactLine.hidden = false;
        phones.forEach((entry) => {
          const link = document.createElement('a');
          link.className = 'closing-contact-pill';
          link.href = `tel:${entry.number.replace(/[^\d+]/g, '')}`;

          if (entry.label) {
            const roleSpan = document.createElement('span');
            roleSpan.className = `closing-contact-role${lang === 'hi' ? ' hindi-text' : ''}`;
            roleSpan.textContent = `${entry.label[lang] || entry.label.en}:`;
            link.appendChild(roleSpan);
          }

          const numSpan = document.createElement('span');
          numSpan.className = 'closing-contact-number';
          numSpan.textContent = entry.number;
          link.appendChild(numSpan);

          contactListEl.appendChild(link);
        });
      }
    }
  };

  render();
  i18n.onChange(render);
}

document.addEventListener('DOMContentLoaded', async () => {
  const i18n = new I18nManager('en');
  i18n.applyDomTranslations();

  const langBtn = document.getElementById('langToggleBtn');
  langBtn?.addEventListener('click', () => i18n.toggle());

  const langHint = initLanguageHint();
  const petals = new PetalField(document.getElementById('petalCanvas'));

  let config;
  try {
    config = await loadWeddingConfig();
  } catch (err) {
    console.error('Could not load ./data/wedding.json:', err);
    initMobileNavigation();
    initScrollReveal();
    initEnvelopeExperience({
      petals,
      music: { startAfterInteraction() {}, stopAndReset() {} },
      langHint,
    });
    return;
  }

  hydrateStaticDetails(config, i18n);

  const music = new WeddingMusicController(config, i18n);
  music.init();

  const countdown = new WeddingCountdown(config, i18n);
  countdown.start();

  initCalendarButtons(config);

  const ceremonies = new CeremoniesManager(config, i18n);
  ceremonies.init();

  const rsvp = new RsvpManager(config, i18n);
  rsvp.init();

  initCouplePhoto(config, i18n);
  initVenueDirections(config, i18n);
  initClosingFamily(config, i18n);
  initMobileNavigation();
  initScrollReveal();
  initEnvelopeExperience({ petals, music, langHint });
});
