import crypto from 'node:crypto';
import { env } from '../config/env.js';

/** One-way hash of the submitter IP – lets us spot abuse without storing raw IPs. */
export const hashIp = (ip) =>
  ip ? crypto.createHmac('sha256', env.JWT_SECRET || 'swf').update(String(ip)).digest('hex').slice(0, 32) : undefined;
