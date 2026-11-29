// Plain-text sanitation: we never store HTML from public forms.
const TAG_RE = /<\/?[a-z][^>]*>/gi;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanText(value) {
  if (typeof value !== 'string') return value;
  return value.replace(TAG_RE, '').replace(CONTROL_RE, '').replace(/[<>]/g, '').trim();
}

/** Recursively remove keys that could be interpreted as MongoDB operators or paths. */
export function stripMongoOperators(input) {
  if (Array.isArray(input)) return input.map(stripMongoOperators);
  if (input && typeof input === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(input)) {
      if (k.startsWith('$') || k.includes('.') || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = stripMongoOperators(v);
    }
    return out;
  }
  return input;
}

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
