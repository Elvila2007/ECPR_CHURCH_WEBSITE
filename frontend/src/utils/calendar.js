const pad = (n) => String(n).padStart(2, '0');

const toIcsDate = (date, time) => {
  const d = new Date(date);
  if (time && /^\d{1,2}:\d{2}/.test(time)) {
    const [h, m] = time.split(':').map(Number);
    d.setHours(h, m, 0, 0);
  }
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
};

export const buildIcs = (event) => {
  const start = toIcsDate(event.eventDate, event.startTime);
  const endDate = event.endDate || event.eventDate;
  let end = toIcsDate(endDate, event.endTime || event.startTime);
  if (!event.endTime && !event.endDate) {
    const d = new Date(new Date(start).getTime() + 2 * 60 * 60 * 1000);
    end = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  }
  const esc = (s = '') => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ECPR//Church Events//EN',
    'BEGIN:VEVENT', `UID:${event._id}@ecpr.rw`, `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:${esc(event.title)}`,
    `DESCRIPTION:${esc(event.description || '')}`, `LOCATION:${esc(event.location || 'ECPR Rwanda')}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
};

export const downloadIcs = (event) => {
  const blob = new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`;
  a.click();
  URL.revokeObjectURL(url);
};

export const googleCalendarUrl = (event) => {
  const start = toIcsDate(event.eventDate, event.startTime);
  const fmt = (s) => `${s.slice(0, 8)}T${s.slice(9, 13)}Z`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title || 'ECPR Event',
    dates: `${fmt(start)}/${fmt(toIcsDate(event.endDate || event.eventDate, event.endTime || event.startTime))}`,
    details: event.description || '',
    location: event.location || 'ECPR Rwanda',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};
