import { ok } from '../utils/respond.js';
import { getSettings, saveSettings, getPublicSettings } from '../services/donationSettings.js';

export const publicSettings = async (_req, res) => ok(res, await getPublicSettings());
export const adminSettings = async (_req, res) => ok(res, await getSettings());
export const updateSettings = async (req, res) =>
  ok(res, await saveSettings(req.valid.body, req.admin), { message: 'Donation settings saved.' });
