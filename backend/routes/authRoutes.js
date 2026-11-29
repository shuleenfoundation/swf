import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { loginSchema, changePasswordSchema, updateProfileSchema } from '../validators/adminValidators.js';
import * as c from '../controllers/authController.js';

const r = Router();
r.post('/login', loginLimiter, validate(loginSchema), c.login);
r.post('/logout', optionalAuth, c.logout);
r.get('/me', requireAuth, c.me);
r.get('/session', optionalAuth, c.session);
r.patch('/profile', requireAuth, validate(updateProfileSchema), c.updateProfile);
r.post('/change-password', requireAuth, loginLimiter, validate(changePasswordSchema), c.changePassword);
export default r;
