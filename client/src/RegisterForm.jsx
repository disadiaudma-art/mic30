import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PLACE_SUGGESTIONS } from './content.js';
import { apiUrl } from './api.js';

const empty = { name: '', place: '', count: 1, phone: '', transport: false };

function Field({ ml, en, error, children }) {
  return (
    <label className={error ? 'field bad' : 'field'}>
      <span>{ml} <em>{en}</em></span>
      {children}
      {error && <small role="alert">{error.ml} · {error.en}</small>}
    </label>
  );
}

export default function RegisterForm() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const step = (d) => set('count', Math.min(50, Math.max(1, (Number(form.count) || 0) + d)));

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(null); setErrors({});
    try {
      const res = await fetch(apiUrl('/api/register'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (res.ok) { setDone(data); setForm(empty); }
      else { setErrors(data.errors ?? {}); setError(data.error ?? null); }
    } catch {
      setError({ ml: 'നെറ്റ്‌വർക്ക് പ്രശ്നം. വീണ്ടും ശ്രമിക്കുക.', en: 'Network problem. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div key="done" className="success" role="status" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="tick">✓</div>
            <h3>രജിസ്ട്രേഷൻ പൂർത്തിയായി!</h3>
            <p>Thank you, <b>{done.name}</b>. {done.count} {done.count === 1 ? 'person' : 'people'} registered.</p>
            <p>{done.count} പേർ രജിസ്റ്റർ ചെയ്തു. ഇൻശാ അല്ലാഹ്, 31-ന് കാണാം.</p>
            <button type="button" className="ghost" onClick={() => setDone(null)}>മറ്റൊരാൾ · Register another</button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Field ml="പേര്" en="Name" error={errors.name}>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={80} placeholder="നിങ്ങളുടെ പേര് · Your name" />
            </Field>
            <Field ml="സ്ഥലം" en="Place" error={errors.place}>
              <input value={form.place} onChange={(e) => set('place', e.target.value)} list="places" maxLength={80} placeholder="നിങ്ങളുടെ സ്ഥലം · Your place" />
              <datalist id="places">{PLACE_SUGGESTIONS.map((p) => <option key={p} value={p} />)}</datalist>
            </Field>
            <Field ml="വരുന്നവരുടെ എണ്ണം" en="People coming" error={errors.count}>
              <div className="stepper">
                <button type="button" onClick={() => step(-1)} aria-label="Less">−</button>
                <input type="number" inputMode="numeric" min="1" max="50" value={form.count} onChange={(e) => set('count', e.target.value)} />
                <button type="button" onClick={() => step(1)} aria-label="More">+</button>
              </div>
            </Field>
            <Field ml="ഫോൺ (നിർബന്ധമില്ല)" en="Phone (optional)" error={errors.phone}>
              <input type="tel" inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="10-digit mobile" />
            </Field>
            <label className="check">
              <input type="checkbox" checked={form.transport} onChange={(e) => set('transport', e.target.checked)} />
              <span>വാഹന സൗകര്യം വേണം <em>I need transport</em></span>
            </label>
            {error && <p className="alert" role="alert">{error.ml}<br />{error.en}</p>}
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="submit" disabled={busy}>
              {busy ? 'കാത്തിരിക്കൂ… · Saving…' : 'രജിസ്റ്റർ ചെയ്യുക · Register'}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
