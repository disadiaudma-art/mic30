import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { clean, normalisePlace } from './places.js';

const msg = (en, ml) => ({ en, ml });
const hash = (s) => crypto.createHash('sha256').update(s).digest();

export function createApp({ Registration, adminKey, closesAt, trustProxy = 0, distDir }) {
  const app = express();
  app.set('trust proxy', trustProxy);
  app.use(cors());
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
  app.use(express.json({ limit: '10kb' }));

  // Generous limit: many families may share one mobile network address
  const registerLimit = rateLimit({ windowMs: 10 * 60_000, limit: 60, standardHeaders: true, legacyHeaders: false,
    message: { error: msg('Too many attempts. Try again later.', 'അൽപ്പസമയം കഴിഞ്ഞ് ശ്രമിക്കുക.') } });
  // Only wrong admin keys count towards this limit
  const adminLimit = rateLimit({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true,
    message: { error: msg('Too many wrong attempts.', 'പലതവണ തെറ്റായി ശ്രമിച്ചു.') } });

  app.post('/api/register', registerLimit, async (req, res) => {
    if (Date.now() > closesAt) {
      return res.status(403).json({ error: msg('Registration is closed.', 'രജിസ്ട്രേഷൻ അവസാനിച്ചു.') });
    }
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? clean(body.name) : '';
    const rawPlace = typeof body.place === 'string' ? clean(body.place) : '';
    const count = Number(body.count);
    const phone = typeof body.phone === 'string' ? body.phone.replace(/[\s-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, '') : '';

    const errors = {};
    if (name.length < 2 || name.length > 80) errors.name = msg('Enter your name', 'പേര് എഴുതുക');
    if (rawPlace.length < 2 || rawPlace.length > 80) errors.place = msg('Enter your place', 'സ്ഥലം എഴുതുക');
    if (!Number.isInteger(count) || count < 1 || count > 50) errors.count = msg('Between 1 and 50 people', '1 മുതൽ 50 വരെ ആളുകൾ');
    if (phone && !/^\d{10}$/.test(phone)) errors.phone = msg('Enter a 10-digit number', '10 അക്ക നമ്പർ നൽകുക');
    if (Object.keys(errors).length) return res.status(400).json({ errors });

    try {
      const doc = await Registration.create({
        name, count, ...normalisePlace(rawPlace), ...(phone && { phone }), transport: body.transport === true,
      });
      res.status(201).json({ id: String(doc._id), name: doc.name, count: doc.count });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ error: msg('This phone number is already registered.', 'ഈ ഫോൺ നമ്പർ നേരത്തെ രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.') });
      }
      console.error(err);
      res.status(500).json({ error: msg('Could not save. Please try again.', 'സേവ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.') });
    }
  });

  const admin = express.Router();
  admin.use(adminLimit, (req, res, next) => {
    const given = req.get('x-admin-key') ?? '';
    if (!adminKey || !crypto.timingSafeEqual(hash(given), hash(adminKey))) {
      return res.status(401).json({ error: msg('Wrong admin key', 'അഡ്മിൻ കീ തെറ്റാണ്') });
    }
    res.set('Cache-Control', 'no-store');
    next();
  });
  admin.get('/registrations', async (_req, res) => {
    res.json(await Registration.find().sort({ createdAt: -1 }).lean());
  });
  admin.delete('/registrations/:id', async (req, res) => {
    const found = mongoose.isValidObjectId(req.params.id) && (await Registration.findByIdAndDelete(req.params.id));
    res.sendStatus(found ? 204 : 404);
  });
  app.use('/api/admin', admin);
  app.use('/api', (_req, res) => res.sendStatus(404));

  if (distDir && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((req, res, next) => (req.method === 'GET' ? res.sendFile(path.join(distDir, 'index.html')) : next()));
  }
  return app;
}
