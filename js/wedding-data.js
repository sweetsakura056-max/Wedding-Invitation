/**
 * Wedding Configuration Loader
 * -------------------------------------------------------------------------
 * Loads all editable wedding content from `./data/wedding.json` and
 * normalizes it for the invitation modules.
 *
 * Edit `data/wedding.json` to update bride/groom details, family members,
 * wedding date/timings, functions, venue, media paths, contact, or RSVP.
 */

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_HI = [
  'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
];

const DEFAULT_FUNCTION_META = {
  tilak: {
    illustration: 'tilak',
    order: 1,
    subtitle: {
      en: 'Ceremonial Welcome & Honour',
      hi: 'पारंपरिक तिलक एवं सम्मान समारोह',
    },
    description: {
      en: 'A dignified traditional ceremony where the bride’s family honours the groom with sacred vermilion, rice, and heartfelt blessings.',
      hi: 'वधू पक्ष द्वारा वर का रोली, अक्षत, उपहार एवं हार्दिक आशीर्वाद के साथ गरिमामय पारंपरिक स्वागत एवं सम्मान।',
    },
  },
  haldi: {
    illustration: 'haldi',
    order: 2,
    subtitle: {
      en: 'Sacred Turmeric & Floral Blessings',
      hi: 'शुभ हल्दी लेपन एवं मंगल आशीर्वाद',
    },
    description: {
      en: 'A radiant ritual of auspicious turmeric paste, rose petals, and joyful blessings to shower grace and prosperity upon the couple.',
      hi: 'पवित्र हल्दी, गुलाब की पंखुड़ियों और स्नेहभरे आशीर्वाद से सुसज्जित एक पावन एवं आनंदमय पारंपरिक रस्म।',
    },
  },
  mehendi: {
    illustration: 'mehendi',
    order: 3,
    subtitle: {
      en: 'Henna, Folk Songs & Joyful Beginnings',
      hi: 'मेहंदी की रस्म, मंगल गीत एवं उल्लास',
    },
    description: {
      en: 'An intimate evening adorned with intricate henna art, traditional melodies, and warm family blessings as celebrations begin.',
      hi: 'सुंदर मेहंदी की कला, पारंपरिक मंगल गीतों और परिवार के स्नेहिल आशीर्वाद के साथ उत्सव की मधुर शुरुआत।',
    },
  },
  marriage: {
    illustration: 'phera',
    order: 4,
    subtitle: {
      en: 'The Sacred Union & Seven Vows',
      hi: 'पावन परिणय सूत्र एवं सप्तपदी फेरे',
    },
    description: {
      en: 'Beneath a canopy of ivory and blush blossoms, the couple takes the seven sacred vows around the ceremonial fire.',
      hi: 'श्वेत और गुलाबी फूलों के सजे मंडप की सुगंधित छांव में,मंत्रोच्चार और पावन अग्नि की दिव्य ज्योति के संग,सात फेरों और सात जन्मों के वचनों का यह पावन संगम होने जा रहा है।',
    },
  },
  'wedding-phera': {
    illustration: 'phera',
    order: 4,
    subtitle: {
      en: 'The Sacred Union & Seven Vows',
      hi: 'पावन परिणय सूत्र एवं सप्तपदी फेरे',
    },
    description: {
      en: 'Beneath a canopy of ivory and blush blossoms, the couple takes the seven sacred vows around the ceremonial fire.',
      hi: 'श्वेत और गुलाबी फूलों के सजे मंडप की सुगंधित छांव में,मंत्रोच्चार और पावन अग्नि की दिव्य ज्योति के संग,सात फेरों और सात जन्मों के वचनों का यह पावन संगम होने जा रहा है।',
    },
  },
  vidayi: {
    illustration: 'vidayi',
    order: 5,
    subtitle: {
      en: 'A Heartfelt Farewell & New Beginnings',
      hi: 'स्नेहिल आशीर्वाद एवं नव जीवन की मंगल शुरुआत',
    },
    description: {
      en: 'With tearful smiles, cherished memories, and endless blessings from her family, the bride steps forward into a beautiful new chapter.',
      hi: 'नम आँखों, मधुर स्मृतियों और परिवार के अनंत आशीर्वाद के संग वधू अपने नए जीवन की एक सुंदर और मंगलमय शुरुआत की ओर कदम बढ़ाती हैं।',
    },
  },
};

const RELATION_HINDI_DEFAULTS = {
  father: 'पिता',
  mother: 'माता',
  brother: 'भाई',
  sister: 'बहन',
  'elder brother': 'बड़े भाई',
  'younger brother': 'छोटे भाई',
  'elder sister': 'बड़ी बहन',
  'younger sister': 'छोटी बहन',
  grandfather: 'दादाजी',
  grandmother: 'दादीजी',
  uncle: 'चाचाजी / मामाजी',
  aunt: 'चाचीजी / मामीजी',
  cousin: 'भाई',
};

function parseIsoDateParts(isoDate) {
  const match = String(isoDate || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function formatDisplayDate(isoDate) {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) {
    const raw = String(isoDate || '').trim();
    return raw ? { en: raw, hi: raw } : null;
  }
  return {
    en: `${parts.day} ${MONTHS_EN[parts.month - 1]} ${parts.year}`,
    hi: `${parts.day} ${MONTHS_HI[parts.month - 1]} ${parts.year}`,
  };
}

function nextIsoDate(isoDate) {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return null;
  const next = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1));
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTimezoneOffset(timezone) {
  if (!timezone || timezone === 'Asia/Kolkata') return '+05:30';
  return '+05:30';
}

function normalizeTimeTo24h(timeStr) {
  const raw = String(timeStr || '').trim();
  if (!raw) return null;

  const hhmm = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (hhmm) {
    return `${String(hhmm[1]).padStart(2, '0')}:${hhmm[2]}:${hhmm[3] || '00'}`;
  }

  const ampm = raw.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (ampm) {
    let hour = Number(ampm[1]);
    const min = ampm[2] || '00';
    const isPm = ampm[3].toUpperCase() === 'PM';
    if (isPm && hour < 12) hour += 12;
    if (!isPm && hour === 12) hour = 0;
    return `${String(hour).padStart(2, '0')}:${min}:00`;
  }

  return null;
}

function normalizeFamilyMember(entry, defaultRelationEn = '', defaultRelationHi = '') {
  if (!entry) return null;

  if (typeof entry === 'string') {
    const trimmed = entry.trim();
    if (!trimmed) return null;
    return {
      name: trimmed,
      nameHindi: trimmed,
      relationship: defaultRelationEn,
      relationshipHindi: defaultRelationHi,
    };
  }

  const name = String(entry.name || '').trim();
  const nameHindi = String(entry.nameHindi || '').trim();
  if (!name && !nameHindi) return null;

  const relationship = String(entry.relationship || entry.relation || defaultRelationEn || '').trim();
  const relationKey = relationship.toLowerCase();
  const relationshipHindi = String(
    entry.relationshipHindi ||
      entry.relationHindi ||
      RELATION_HINDI_DEFAULTS[relationKey] ||
      defaultRelationHi ||
      ''
  ).trim();

  return {
    name: name || nameHindi,
    nameHindi: nameHindi || name,
    relationship,
    relationshipHindi: relationshipHindi || relationship,
  };
}

function mergeUniqueMembers(primaryList, secondaryList, defaultRelationEn = '', defaultRelationHi = '') {
  const byName = new Map();
  const combined = [];
  [...(Array.isArray(primaryList) ? primaryList : []), ...(Array.isArray(secondaryList) ? secondaryList : [])].forEach(
    (entry) => {
      const normalized = normalizeFamilyMember(entry, defaultRelationEn, defaultRelationHi);
      if (!normalized) return;
      const key = normalized.name.toLowerCase();
      if (byName.has(key)) {
        const existing = byName.get(key);
        if (!existing.relationship && normalized.relationship) existing.relationship = normalized.relationship;
        if (!existing.relationshipHindi && normalized.relationshipHindi) {
          existing.relationshipHindi = normalized.relationshipHindi;
        }
        if (existing.nameHindi === existing.name && normalized.nameHindi && normalized.nameHindi !== normalized.name) {
          existing.nameHindi = normalized.nameHindi;
        }
        return;
      }
      byName.set(key, normalized);
      combined.push(normalized);
    }
  );
  return combined;
}

const CONTACT_ROLE_LABELS = [
  { en: 'Father', hi: 'पिता' },
  { en: 'Mother', hi: 'माता' },
  { en: 'Brother', hi: 'भाई' },
];

function normalizeContactPhones(rawPhone) {
  const list = Array.isArray(rawPhone) ? rawPhone : rawPhone ? [rawPhone] : [];
  return list
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .map((number, idx) => ({
      number,
      label: CONTACT_ROLE_LABELS[idx] || null,
    }));
}

function buildMonogram(brideName, groomName) {
  const b = (brideName || 'P').trim().charAt(0).toUpperCase();
  const g = (groomName || 'A').trim().charAt(0).toUpperCase();
  return `${b} & ${g}`;
}

function normalizeWeddingConfig(raw) {
  const brideName = String(raw.bride?.name || 'Pallavi').trim();
  const brideNameHi = String(raw.bride?.nameHindi || brideName).trim();
  const groomName = String(raw.groom?.name || 'Awanish').trim();
  const groomNameHi = String(raw.groom?.nameHindi || groomName).trim();

  const weddingDate = String(raw.wedding?.date || '2027-02-03').trim();
  const timezone = String(raw.wedding?.timezone || 'Asia/Kolkata').trim();
  const tzOffset = getTimezoneOffset(timezone);
  const start24 = normalizeTimeTo24h(raw.wedding?.startTime) || '00:00:00';
  const end24 = normalizeTimeTo24h(raw.wedding?.endTime);
  const endDateIso = nextIsoDate(weddingDate) || weddingDate;
  const displayDate = formatDisplayDate(weddingDate) || { en: '3 February 2027', hi: '3 फरवरी 2027' };

  const venueName = String(raw.venue?.name || '').trim();
  const venueAddress = String(raw.venue?.address || '').trim();
  const fullAddressQuery = [venueName, venueAddress].filter(Boolean).join(', ');
  const googleMapsUrl =
    String(raw.venue?.googleMapsUrl || '').trim() ||
    (fullAddressQuery
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddressQuery)}`
      : '');

  const couplePhotoSrc = String(raw.media?.couplePhoto || './assets/images/couple-placeholder.svg').trim();
  const isPlaceholder = /placeholder/i.test(couplePhotoSrc);
  const musicSrc = String(raw.media?.backgroundMusic || '').trim() || null;

  const functions = Array.isArray(raw.functions) ? raw.functions : [];
  const ceremonies = functions.map((fn, index) => {
    const id = String(fn.id || `function-${index + 1}`).trim();
    const defaults = DEFAULT_FUNCTION_META[id] || {};
    const titleEn = String(fn.name || id).trim();
    const titleHi = String(fn.nameHindi || titleEn).trim();
    const subtitle =
      fn.subtitle && typeof fn.subtitle === 'object'
        ? fn.subtitle
        : fn.subtitle
          ? { en: fn.subtitle, hi: fn.subtitle }
          : defaults.subtitle || { en: 'Wedding Celebration', hi: 'शुभ विवाह समारोह' };

    const rawDesc =
      fn.description && typeof fn.description === 'object'
        ? fn.description
        : fn.description
          ? { en: fn.description, hi: fn.description }
          : defaults.description || {
              en: 'Join us in celebrating this auspicious wedding ceremony.',
              hi: 'इस शुभ विवाह समारोह में शामिल होकर हमें आशीर्वाद प्रदान करें।',
            };

    const description = {
      en: rawDesc.en.replace('the couple', `${brideName} and ${groomName}`),
      hi: rawDesc.hi.replace('वर-वधू', `${brideNameHi} और ${groomNameHi}`),
    };

    const timeStr = String(fn.time || '').trim();
    return {
      id,
      order: fn.order ?? defaults.order ?? index + 1,
      illustration: fn.illustration || defaults.illustration || 'phera',
      title: { en: titleEn, hi: titleHi },
      subtitle,
      description,
      date: formatDisplayDate(fn.date),
      time: timeStr || null,
    };
  });

  const brideParents = mergeUniqueMembers(raw.bride?.parents, raw.family?.brideParents);
  const brideGrandparents = mergeUniqueMembers(raw.bride?.grandparents, raw.family?.brideGrandparents);
  const brideRelatives = mergeUniqueMembers(raw.bride?.relatives, raw.family?.brideRelatives);
  const groomParents = mergeUniqueMembers(raw.groom?.parents, []);
  const groomGrandparents = mergeUniqueMembers(raw.groom?.grandparents, []);

  const familyTitleEn = String(raw.family?.title || "Bride's Family").trim();
  const familyTitleHi = String(raw.family?.titleHindi || 'वधू पक्ष').trim();

  const sortMotherFirst = (members) => {
    const rank = (m) => {
      const r = (m.relationship || '').toLowerCase();
      if (r.includes('mother') || r.includes('grandmother')) return 0;
      if (r.includes('father') || r.includes('grandfather')) return 1;
      return 2;
    };
    return [...members].sort((a, b) => rank(a) - rank(b));
  };

  const sortedBrideParents = sortMotherFirst(brideParents);

  const familyGroups = [
    { id: 'parents', label: { en: 'Parents', hi: 'माता-पिता' }, members: sortedBrideParents },
  ].filter((group) => group.members.length > 0);

  const formatNamesPair = (members, lang) =>
    sortMotherFirst(members)
      .map((m) => (lang === 'hi' ? m.nameHindi || m.name : m.name))
      .filter(Boolean)
      .join(lang === 'hi' ? ' एवं ' : ' & ');

  return {
    raw,
    couple: {
      bride: {
        en: brideName,
        hi: brideNameHi,
        parents: {
          en: formatNamesPair(brideParents, 'en'),
          hi: formatNamesPair(brideParents, 'hi'),
        },
        grandparents: {
          en: formatNamesPair(brideGrandparents, 'en'),
          hi: formatNamesPair(brideGrandparents, 'hi'),
        },
        address: {
          en: String(raw.bride?.address || '').trim(),
          hi: String(raw.bride?.addressHindi || raw.bride?.address || '').trim(),
        },
      },
      groom: {
        en: groomName,
        hi: groomNameHi,
        parents: {
          en: formatNamesPair(groomParents, 'en'),
          hi: formatNamesPair(groomParents, 'hi'),
        },
        grandparents: {
          en: formatNamesPair(groomGrandparents, 'en'),
          hi: formatNamesPair(groomGrandparents, 'hi'),
        },
        address: {
          en: String(raw.groom?.address || '').trim(),
          hi: String(raw.groom?.addressHindi || raw.groom?.address || '').trim(),
        },
      },
      monogram: buildMonogram(brideName, groomName),
      hostNote: {
        en: `Hosted with love by the ${familyTitleEn}`,
        hi: `${familyTitleHi} की ओर से स्नेहपूर्वक आमंत्रण`,
      },
      closingHostNote: {
        en: `With love, the ${familyTitleEn.toLowerCase()}.`,
        hi: `सस्नेह, ${familyTitleHi}।`,
      },
    },
    wedding: {
      date: weddingDate,
      startTime: String(raw.wedding?.startTime || '').trim(),
      endTime: String(raw.wedding?.endTime || '').trim(),
      timezone,
    },
    date: {
      isoDate: weddingDate,
      endDateIso,
      timezone,
      istTargetIso: `${weddingDate}T${start24}${tzOffset}`,
      istEndIso: end24 ? `${weddingDate}T${end24}${tzOffset}` : `${endDateIso}T00:00:00${tzOffset}`,
      display: displayDate,
    },
    venue: {
      name: { en: venueName, hi: raw.venue?.nameHindi || venueName },
      address: { en: venueAddress, hi: raw.venue?.addressHindi || venueAddress },
      fullAddressQuery,
      googleMapsUrl,
    },
    couplePhoto: {
      src: couplePhotoSrc,
      isPlaceholder,
      alt: {
        en: `${brideName} & ${groomName} — Wedding Portrait`,
        hi: `${brideNameHi} एवं ${groomNameHi} — शुभ विवाह चित्र`,
      },
    },
    music: {
      audioSrc: musicSrc,
      trackTitle: {
        en: 'Royal Shehnai & Tanpura Ambience',
        hi: 'मंगल शहनाई एवं तानपुरा वादन',
      },
    },
    family: {
      title: { en: familyTitleEn, hi: familyTitleHi },
      parents: sortedBrideParents,
      relatives: brideRelatives,
      groups: familyGroups,
    },
    contact: {
      phones: normalizeContactPhones(raw.contact?.phone),
    },
    rsvp: {
      enabled: raw.rsvp?.enabled !== false,
      deadline: raw.rsvp?.deadline || null,
      maxAttendees: raw.rsvp?.maxAttendees || null,
      provider: raw.rsvp?.provider || 'endpoint',
      formName: raw.rsvp?.formName || 'wedding-rsvp',
      endpointUrl: raw.rsvp?.endpointUrl || '',
      web3formsAccessKey: raw.rsvp?.web3formsAccessKey || '',
    },
    ceremonies,
  };
}

export async function loadWeddingConfig(url = './data/wedding.json') {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Failed to load wedding data from ${url} (HTTP ${response.status})`);
  }
  const raw = await response.json();
  return normalizeWeddingConfig(raw);
}
