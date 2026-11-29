import { ApiError } from '../utils/ApiError.js';

export const formatZodIssues = (issues) =>
  issues.map((i) => ({ field: i.path.join('.') || undefined, message: i.message }));

/**
 * Validates req[source] with a Zod schema. The parsed (clean, coerced) value is stored on
 * req.valid[source]; unknown keys are stripped, so only whitelisted fields reach the DB.
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    return next(ApiError.badRequest('Please check the highlighted fields and try again.', formatZodIssues(result.error.issues)));
  }
  req.valid = { ...(req.valid || {}), [source]: result.data };
  next();
};
