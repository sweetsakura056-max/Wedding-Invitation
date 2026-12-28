/**
 * Save the Date Calendar Integrations
 * - Google Calendar URL (All-day event on 3 February 2027, no invented timings)
 * - Downloadable RFC 5545 .ics file
 */

function escapeIcsText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatUtcStamp(date = new Date()) {
  const iso = date.toISOString().replace(/[-:]/g, '');
  return `${iso.slice(0, 15)}Z`;
}

export function initCalendarButtons(config) {
  const googleBtn = document.getElementById('googleCalendarBtn');
  const icsBtn = document.getElementById('downloadIcsBtn');

  const title = `Wedding of ${config.couple.bride.en} & ${config.couple.groom.en}`;
  const location = config.venue.fullAddressQuery;
  const description =
    `॥ शुभ विवाह ॥ Celebrating the wedding of ${config.couple.bride.en} & ${config.couple.groom.en}. ` +
    `Hosted with love by the bride's family. Ceremony timings will be updated once finalized.`;

  const startDateCompact = (config.date.isoDate || '2027-02-03').replace(/-/g, '');
  const endDateCompact = (config.date.endDateIso || '2027-02-04').replace(/-/g, '');
  const timezone = config.date.timezone || 'Asia/Kolkata';

  // Google Calendar all-day range (end date is exclusive)
  if (googleBtn) {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${startDateCompact}/${endDateCompact}`,
      location,
      details: description,
      ctz: timezone,
    });
    googleBtn.href = `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  if (icsBtn) {
    icsBtn.addEventListener('click', () => {
      const uidSlug = `${config.couple.bride.en}-${config.couple.groom.en}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      const icsLines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        `PRODID:-//${config.couple.bride.en} and ${config.couple.groom.en} Wedding//Invitation//EN`,
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${uidSlug}-${startDateCompact}@wedding-invitation`,
        `DTSTAMP:${formatUtcStamp()}`,
        `DTSTART;VALUE=DATE:${startDateCompact}`,
        `DTEND;VALUE=DATE:${endDateCompact}`,
        `SUMMARY:${escapeIcsText(title)}`,
        `LOCATION:${escapeIcsText(location)}`,
        `DESCRIPTION:${escapeIcsText(description)}`,
        'STATUS:CONFIRMED',
        'TRANSP:TRANSPARENT',
        'END:VEVENT',
        'END:VCALENDAR',
      ];

      const blob = new Blob([`${icsLines.join('\r\n')}\r\n`], {
        type: 'text/calendar;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${config.couple.bride.en}-${config.couple.groom.en}-Wedding.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
}
