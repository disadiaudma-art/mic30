import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { EVENT_END, EVENT_START, GUESTS, PROGRAMS } from './content.js';
import RegisterForm from './RegisterForm.jsx';

const Reveal = ({ children, delay = 0, x = 0, className }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 40, x }} whileInView={{ opacity: 1, y: 0, x: 0 }}
    viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, delay, ease: 'easeOut' }}>
    {children}
  </motion.div>
);

const Heading = ({ ml, en }) => (
  <Reveal><h2 className="heading">{ml}<small>{en}</small></h2></Reveal>
);

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (now >= Date.parse(EVENT_END)) return <p className="live">സമ്മേളനം സമാപിച്ചു · The event has ended</p>;
  const left = Date.parse(EVENT_START) - now;
  if (left <= 0) return <p className="live">സമ്മേളനം നടക്കുന്നു · Happening now</p>;
  const units = [
    [Math.floor(left / 864e5), 'ദിവസം', 'Days'], [Math.floor(left / 36e5) % 24, 'മണിക്കൂർ', 'Hours'],
    [Math.floor(left / 6e4) % 60, 'മിനിറ്റ്', 'Mins'], [Math.floor(left / 1e3) % 60, 'സെക്കൻഡ്', 'Secs'],
  ];
  return (
    <div className="countdown">
      {units.map(([v, ml, en]) => <div key={en}><b>{String(v).padStart(2, '0')}</b><span>{ml}</span><small>{en}</small></div>)}
    </div>
  );
}

export default function App() {
  const { scrollY, scrollYProgress } = useScroll();
  const leavesY = useTransform(scrollY, [0, 600], [0, -90]);
  const titleY = useTransform(scrollY, [0, 600], [0, 60]);

  return (
    <>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <a className="fab" href="#register">രജിസ്റ്റർ · Register</a>

      <header className="hero">
        <motion.div className="leaves" style={{ y: leavesY }} aria-hidden="true" />
        <p className="org">എം.ഐ.സി<br />ദാറുൽ ഇർശാദ് അക്കാദമി<small>MIC Darul Irshad Academy</small></p>
        <motion.h1 style={{ y: titleY }} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }}>
          <img src="/img/title.webp" alt="30-ാം വാർഷിക ഉദ്ഘാടന സമ്മേളനം — 30th Anniversary Inaugural Conference" />
        </motion.h1>
        <div className="when">
          <div className="date"><b>31</b><span>വ്യാഴം · 4–10 PM<br />2026 ഡിസംബർ<small>Thursday, 31 December 2026</small></span></div>
          <a className="venue" href="https://www.google.com/maps/search/?api=1&query=MIC+Darul+Irshad+Academy+Udma" target="_blank" rel="noreferrer">
            എം.ഐ.സി ഉദുമ കാമ്പസ്<small>MIC Udma Campus · 📍 Map</small>
          </a>
        </div>
        <Countdown />
      </header>

      <main>
        <section>
          <Heading ml="പരിപാടികൾ" en="Programmes" />
          <ul className="programs">
            {PROGRAMS.map(([icon, ml, en], i) => (
              <li key={en}><Reveal x={i % 2 ? 60 : -60}><div className="banner"><i aria-hidden="true">{icon}</i><span>{ml}<small>{en}</small></span></div></Reveal></li>
            ))}
          </ul>
        </section>

        <section>
          <Heading ml="വിശിഷ്ട വ്യക്തിത്വങ്ങൾ" en="Distinguished Guests" />
          <div className="faces">
            {Array.from({ length: 8 }, (_, i) => (
              <Reveal key={i} delay={(i % 4) * 0.1}><img src={`/img/p${i + 1}.webp`} alt="" loading="lazy" /></Reveal>
            ))}
          </div>
          <ol className="guests">
            {GUESTS.map(([ml, en], i) => <li key={en}><Reveal delay={(i % 2) * 0.1}><div>{ml}<small>{en}</small></div></Reveal></li>)}
          </ol>
        </section>

        <section id="register">
          <Heading ml="രജിസ്ട്രേഷൻ" en="Register" />
          <Reveal><RegisterForm /></Reveal>
          <ul className="notes">
            <li>അന്നദാനവും സ്ത്രീകൾക്ക് പ്രത്യേക സ്ഥല സൗകര്യവും ഉണ്ടായിരിക്കുന്നതാണ്.<small>Free food distribution (Annadanam) and a separate facility for women will be available.</small></li>
            <li>വാഹന സൗകര്യം ഉണ്ടായിരിക്കുന്നതാണ്<small>Vehicle facility available</small></li>
          </ul>
        </section>
      </main>

      <footer>
        <img src="/img/logos.webp" alt="Malabar Islamic Complex · MIC Darul Irshad Academy, Chattanchal and Udma West, Kasaragod" />
        <p>@micdiaudma</p>
      </footer>
    </>
  );
}
