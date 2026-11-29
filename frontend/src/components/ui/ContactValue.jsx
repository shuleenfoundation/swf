import { PLACEHOLDERS } from '../../content/defaults.js';

/** Renders an official contact detail, or a clearly-marked placeholder when not yet supplied. */
export default function ContactValue({ field, value, href }) {
  if (!value) return <span className="placeholder">{PLACEHOLDERS[field] || '[To be added]'}</span>;
  return href ? <a href={href}>{value}</a> : <span>{value}</span>;
}

export const telHref = (v) => (v ? `tel:${v.replace(/[^\d+]/g, '')}` : undefined);
export const mailHref = (v) => (v ? `mailto:${v}` : undefined);
