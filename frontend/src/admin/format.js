const dtf = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const fmtDate = (d) => (d ? dtf.format(new Date(d)) : '—');
// Calendar dates stored as UTC midnight (e.g. payment date) – format without a time-zone shift.
const dayFmt = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const fmtDay = (d) => (d ? dayFmt.format(new Date(d)) : '—');
