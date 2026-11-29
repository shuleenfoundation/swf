import { stripMongoOperators } from '../utils/sanitize.js';

/** Removes `$`-prefixed / dotted keys from body and params (NoSQL-injection hardening). */
export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') req.body = stripMongoOperators(req.body);
  if (req.params && typeof req.params === 'object') {
    for (const k of Object.keys(req.params)) if (typeof req.params[k] !== 'string') delete req.params[k];
  }
  next();
}
