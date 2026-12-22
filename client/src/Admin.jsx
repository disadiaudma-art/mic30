import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiUrl } from './api.js';

const read = (store, key) => { try { return window[store].getItem(key) ?? ''; } catch { return ''; } };
const write = (store, key, v) => { try { window[store].setItem(key, v); } catch { /* storage blocked */ } };
const when = (d) => new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
// known places are stored as "English · Malayalam"; show the English part
const english = (place) => place.replace(/ · [\u0D00-\u0D7F\u200C\u200D ]+$/, '');
const sum = (rows) => rows.reduce((s, r) => s + r.count, 0);

function downloadCsv(rows) {
  // quote everything; prefix formula characters so Excel treats them as text
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const lines = [['Name', 'Place', 'People', 'Phone', 'Transport', 'Registered'],
    ...rows.map((r) => [r.name, english(r.place), r.count, r.phone, r.transport ? 'Yes' : 'No', when(r.createdAt)])];
  const blob = new Blob(['\ufeff' + lines.map((l) => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'registrations.csv' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function Admin() {
  const [key, setKey] = useState(() => read('sessionStorage', 'adminKey'));
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [place, setPlace] = useState('');
  const [query, setQuery] = useState('');
  const [view, setView] = useState(() => read('localStorage', 'view') || (innerWidth < 700 ? 'grid' : 'table'));

  useEffect(() => { document.title = 'Admin · MIC 30th Anniversary'; document.documentElement.lang = 'en'; }, []);

  const load = useCallback(async (k) => {
    try {
      const res = await fetch(apiUrl('/api/admin/registrations'), { headers: { 'x-admin-key': k } });
      if (!res.ok) {
        if (res.status === 401) setRows(null);
        const data = await res.json().catch(() => ({}));
        return setError(data.error?.en ?? 'Could not load');
      }
      setRows(await res.json()); setError(''); write('sessionStorage', 'adminKey', k);
    } catch { setError('Network problem'); }
  }, []);

  // sign back in after a page reload, then refresh every 20 seconds
  useEffect(() => { const k = read('sessionStorage', 'adminKey'); if (k) load(k); }, [load]);
  const signedIn = rows !== null;
  useEffect(() => {
    if (!signedIn) return;
    const t = setInterval(() => load(key), 20000);
    return () => clearInterval(t);
  }, [signedIn, key, load]);

  const places = useMemo(() => {
    const map = new Map();
    for (const r of rows ?? []) {
      const p = map.get(r.placeKey) ?? { key: r.placeKey, name: english(r.place), regs: 0, heads: 0 };
      p.regs += 1; p.heads += r.count; map.set(r.placeKey, p);
    }
    return [...map.values()].sort((a, b) => b.heads - a.heads);
  }, [rows]);

  const shown = (rows ?? []).filter((r) => (!place || r.placeKey === place)
    && `${r.name} ${r.place} ${r.phone ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()));

  async function remove(r) {
    if (!confirm(`Delete the registration of ${r.name} (${r.count})?`)) return;
    const res = await fetch(apiUrl(`/api/admin/registrations/${r._id}`), { method: 'DELETE', headers: { 'x-admin-key': key } });
    if (!res.ok) return setError('Could not delete');
    load(key);
  }

  function signOut() { write('sessionStorage', 'adminKey', ''); setKey(''); setRows(null); }
  const changeView = (v) => { setView(v); write('localStorage', 'view', v); };

  if (!signedIn) {
    return (
      <form className="card login" onSubmit={(e) => { e.preventDefault(); load(key); }}>
        <h1>Admin</h1>
        <label className="field"><span>Admin key</span>
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)} autoFocus />
        </label>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="submit">Sign in</button>
      </form>
    );
  }

  return (
    <div className="admin">
      <div className="bar"><h1>30th Anniversary · Admin</h1><button className="ghost" onClick={signOut}>Sign out</button></div>
      {error && <p className="alert" role="alert">{error}</p>}
      <div className="stats">
        {[['Head count', sum(shown)], ['Registrations', shown.length],
          ['Places', new Set(shown.map((r) => r.placeKey)).size],
          ['Need transport', sum(shown.filter((r) => r.transport))]].map(([label, value]) => (
          <div key={label}><b>{value}</b><span>{label}</span></div>
        ))}
      </div>

      <div className="chips">
        <button className={place ? '' : 'on'} onClick={() => setPlace('')}>All places ({sum(rows)})</button>
        {places.map((p) => (
          <button key={p.key} className={place === p.key ? 'on' : ''} onClick={() => setPlace(p.key)} title={`${p.regs} registrations`}>
            {p.name} ({p.heads})
          </button>
        ))}
      </div>

      <div className="tools">
        <input type="search" placeholder="Search name, place, phone" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search" />
        <div className="toggle">
          {['grid', 'table'].map((v) => <button key={v} className={view === v ? 'on' : ''} onClick={() => changeView(v)}>{v === 'grid' ? '▦ Grid' : '☰ Table'}</button>)}
        </div>
        <button className="ghost" onClick={() => load(key)}>↻ Refresh</button>
        <button className="ghost" onClick={() => downloadCsv(shown)} disabled={!shown.length}>⬇ CSV</button>
      </div>

      {!shown.length ? <p className="empty">No registrations to show</p> : view === 'grid' ? (
        <div className="grid">
          {shown.map((r) => (
            <article key={r._id}>
              <b className="num">{r.count}</b>
              <h3>{r.name}</h3>
              <p>📍 {english(r.place)}</p>
              {r.phone && <p>📞 <a href={`tel:${r.phone}`}>{r.phone}</a></p>}
              {r.transport && <p>🚌 Needs transport</p>}
              <footer><small>{when(r.createdAt)}</small><button onClick={() => remove(r)}>Delete</button></footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="scroll">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Place</th><th>People</th><th>Phone</th><th>Transport</th><th>Registered</th><th /></tr></thead>
            <tbody>
              {shown.map((r, i) => (
                <tr key={r._id}><td>{i + 1}</td><td>{r.name}</td><td>{english(r.place)}</td><td><b>{r.count}</b></td><td>{r.phone ?? '–'}</td>
                  <td>{r.transport ? 'Yes' : '–'}</td><td>{when(r.createdAt)}</td><td><button onClick={() => remove(r)}>Delete</button></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
