import 'dotenv/config';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import Registration from './model.js';

const { MONGODB_URI, ADMIN_KEY, PORT = 5000, REG_CLOSES = '2026-12-31T22:00:00+05:30', TRUST_PROXY = 0 } = process.env;

if (!MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env');
if (!ADMIN_KEY || ADMIN_KEY.length < 8 || ADMIN_KEY.startsWith('change-this')) {
  throw new Error('Set your own ADMIN_KEY (8+ characters) in server/.env');
}

await mongoose.connect(MONGODB_URI);
await Registration.init(); // make sure the unique phone index exists

createApp({
  Registration,
  adminKey: ADMIN_KEY,
  closesAt: Date.parse(REG_CLOSES),
  trustProxy: Number(TRUST_PROXY),
  distDir: fileURLToPath(new URL('../../client/dist', import.meta.url)),
}).listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
