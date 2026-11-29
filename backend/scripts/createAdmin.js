// Creates (or resets the password of) an administrator.
// Usage:  npm run create-admin
//   Reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_ROLE from the environment,
//   or prompts interactively for anything missing.
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { assertEnv } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/index.js';
import { createAdminSchema } from '../validators/adminValidators.js';

async function ask(rl, label, fallback) {
  if (fallback) return fallback;
  return (await rl.question(`${label}: `)).trim();
}

async function run() {
  assertEnv();
  const rl = readline.createInterface({ input: stdin, output: stdout });
  const input = {
    name: await ask(rl, 'Full name', process.env.ADMIN_NAME),
    email: await ask(rl, 'Email', process.env.ADMIN_EMAIL),
    password: await ask(rl, 'Password (min 10 chars, upper, lower, number)', process.env.ADMIN_PASSWORD),
    role: process.env.ADMIN_ROLE || 'superadmin',
  };
  rl.close();

  const parsed = createAdminSchema.safeParse(input);
  if (!parsed.success) {
    for (const i of parsed.error.issues) console.error(` - ${i.path.join('.')}: ${i.message}`);
    process.exit(1);
  }

  await connectDB();
  const existing = await Admin.findOne({ email: parsed.data.email }).select('+password +tokenVersion');
  if (existing) {
    existing.set({ ...parsed.data, isActive: true, tokenVersion: (existing.tokenVersion || 0) + 1 });
    await existing.save();
    console.log(`[admin] Updated existing administrator ${parsed.data.email} (role: ${parsed.data.role}).`);
  } else {
    await Admin.create(parsed.data);
    console.log(`[admin] Created administrator ${parsed.data.email} (role: ${parsed.data.role}).`);
  }
  await disconnectDB();
}

run().catch(async (e) => {
  console.error('[admin] failed:', e.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
