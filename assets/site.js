// Alignment Pro 2 — free-brief version behaviours. Only dependency: the vendored Lenis.
// Wrapped in an IIFE on purpose: the vendored lenis.min.js declares minified globals
// (one of them is literally named `T`), and a top-level `const T` here collided with it —
// a parse-time SyntaxError that killed this entire script and froze the intro on screen.
// Inside the IIFE, none of these names can ever collide with a vendor global again.
(() => {
const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- language: a stored choice wins; a first Spanish browser lands in Spanish ---------- */
try {
  const choice = localStorage.getItem('ap2-lang');
  const guard = sessionStorage.getItem('ap2-langredir');
  document.querySelector('.lang')?.addEventListener('click', () => {
    localStorage.setItem('ap2-lang', lang === 'es' ? 'en' : 'es');
  });
  if (!guard) {
    const wantsEs = choice === 'es' || (!choice && (navigator.language || '').toLowerCase().startsWith('es'));
    if (lang === 'en' && wantsEs) {
      sessionStorage.setItem('ap2-langredir', '1');
      location.replace('es/');
    } else if (lang === 'es' && choice === 'en') {
      sessionStorage.setItem('ap2-langredir', '1');
      location.replace('../');
    }
  }
} catch { /* private mode: the page still works */ }

/* ---------- open / closed, on the shop's own wall clock ---------- */
const STR = {
  en: {
    openUntil: (t) => `Open now · until ${t}`,
    closedOpens: (d, t) => `Closed · opens ${d} ${t}`,
    today: 'today',
    tomorrow: 'tomorrow',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  es: {
    openUntil: (t) => `Abierto ahora · hasta las ${t}`,
    closedOpens: (d, t) => `Cerrado · abre ${d} a las ${t}`,
    today: 'hoy',
    tomorrow: 'mañana',
    days: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
  },
}[lang];

const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const fmt = (s) => {
  let [h, m] = s.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return lang === 'es' ? `${h}:${String(m).padStart(2, '0')} ${ap}` : `${h}:${String(m).padStart(2, '0')} ${ap}`;
};

function shopNow(tz) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const get = (k) => parts.find((x) => x.type === k)?.value;
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  // calendar day `off` days from today at the shop, as MM-DD (UTC math: no DST surprises)
  const mdAt = (off) => new Date(Date.UTC(Number(get('year')), Number(get('month')) - 1, Number(get('day')) + off))
    .toISOString().slice(5, 10);
  return { wd, min: Number(get('hour')) * 60 + Number(get('minute')), mdAt };
}

function statusFor(data) {
  const now = shopNow(data.timeZone);
  const ruleFor = (wd) => data.hours.find((h) => h.days.includes(wd));
  const closedOn = (off) => data.closedDates.includes(now.mdAt(off));
  const today = ruleFor(now.wd);
  if (today && !closedOn(0) && now.min >= toMin(today.open) && now.min < toMin(today.close)) {
    return { open: true, text: STR.openUntil(fmt(today.close)) };
  }
  for (let off = 0; off < 14; off++) {
    const wd = (now.wd + off) % 7;
    const h = ruleFor(wd);
    if (!h || closedOn(off)) continue; // a holiday is never the next opening day
    if (off === 0 && now.min >= toMin(h.open)) continue;
    const day = off === 0 ? STR.today : off === 1 ? STR.tomorrow : STR.days[wd];
    return { open: false, text: STR.closedOpens(day, fmt(h.open)) };
  }
  return { open: false, text: '' };
}

document.querySelectorAll('[data-open-now]').forEach((el) => {
  try {
    const s = statusFor(JSON.parse(el.dataset.openNow));
    el.classList.toggle('is-open', s.open);
    el.querySelector('.status__text').textContent = s.text;
  } catch { /* status is decoration; the hours are printed beside it */ }
});

/* ---------- smooth scroll (Lenis, vendored; touch stays native) ---------- */
let lenis = null;
if (!reduce.matches && typeof window.Lenis === 'function') {
  lenis = new Lenis({ lerp: 0.1 });
  const rafLoop = (time) => { lenis.raf(time); requestAnimationFrame(rafLoop); };
  requestAnimationFrame(rafLoop);
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -64 });
    else target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
    // preventDefault also cancels the browser's own focus move: do it here, so the keyboard follows the jump
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});

/* ---------- intro: the real emblem, once per session, always skippable ---------- */
const intro = document.querySelector('[data-intro]');
if (intro) {
  let seen = false;
  try { seen = sessionStorage.getItem('ap2-intro-libre') === '1'; } catch { /* ignore */ }
  if (reduce.matches || seen) {
    intro.classList.add('gone');
  } else {
    try { sessionStorage.setItem('ap2-intro-libre', '1'); } catch { /* ignore */ }
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      intro.classList.add('done');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
      setTimeout(() => intro.classList.add('gone'), 680);
    };
    const skip = () => finish();
    setTimeout(finish, 1350);
    setTimeout(() => intro.classList.add('gone'), 2600); // failsafe, whatever happens
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, skip, { once: true, passive: true }),
    );
  }
}

/* ---------- reveals: transform/opacity only, strong ease-out, small stagger ---------- */
const rvEls = document.querySelectorAll('.rv');
if (!reduce.matches && 'IntersectionObserver' in window && rvEls.length) {
  document.documentElement.classList.add('rv');
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('in');
      io.unobserve(el);
      // once the entrance is over, let go: its rules outrank the cards' own hover lift
      setTimeout(() => el.classList.remove('rv', 'in'), 750 + (parseFloat(el.style.getPropertyValue('--d')) || 0));
    }),
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
  );
  rvEls.forEach((el) => io.observe(el));
}

/* ---------- the $100 counts up when its work order arrives ---------- */
const amount = document.querySelector('[data-countup]');
if (amount && !reduce.matches && 'IntersectionObserver' in window) {
  const target = Number(amount.dataset.countup);
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 950;
      const tick = (now) => {
        const k = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - k, 4);
        amount.textContent = String(Math.round(target * eased));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },
    { threshold: 0.5 },
  );
  io.observe(amount);
}

/* ---------- the bay light follows the cursor on every card; every button leans toward it ---------- */
if (!reduce.matches && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.svc, .review, .sign').forEach((card) => {
    let raf = 0;
    card.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      });
    });
  });
  document.documentElement.classList.add('mag');
  document.querySelectorAll('.svc__cta, .btn, .head__call').forEach((btn) => {
    let tx = 0, ty = 0, cx = 0, cy = 0, anim = 0;
    const step = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      btn.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        anim = requestAnimationFrame(step);
      } else {
        anim = 0;
        if (tx === 0 && ty === 0) btn.style.transform = '';
      }
    };
    const kick = () => { if (!anim) anim = requestAnimationFrame(step); };
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 10;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 7;
      kick();
    });
    btn.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
  });
}
})();
