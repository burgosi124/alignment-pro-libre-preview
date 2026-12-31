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
      return; // leaving: do not spend the once-per-session intro here
    } else if (lang === 'es' && choice === 'en') {
      sessionStorage.setItem('ap2-langredir', '1');
      location.replace('../');
      return;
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
let wake = () => {};
if (!reduce.matches && typeof window.Lenis === 'function') {
  // The loop runs only while the page is moving. Each wake restarts Lenis's clock first, or the
  // idle time would count as one giant frame and the scroll would jump. Registered before Lenis's own listener.
  let running = false, until = 0;
  const loop = (time) => {
    lenis.raf(Math.max(time, lenis.time || 0));
    running = lenis.isScrolling || time < until;
    if (running) requestAnimationFrame(loop);
  };
  wake = () => {
    until = performance.now() + 200;
    if (running) return;
    running = true;
    lenis.raf(performance.now());
    requestAnimationFrame(loop);
  };
  window.addEventListener('wheel', () => wake(), { passive: true, capture: true });
  lenis = new Lenis({ lerp: 0.14 });
}
const easeInOut = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2); // same shape as --ease-io
let keyJumpAt = -1e4;
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    // detail 0 = fired from the keyboard: jump at once, no travel to wait for
    const byKey = e.detail === 0;
    if (byKey) keyJumpAt = performance.now();
    if (lenis) {
      wake();
      // farther takes a little longer, never more than 0.9s
      const far = Math.abs(target.getBoundingClientRect().top - 64);
      lenis.scrollTo(target, byKey ? { offset: -64, immediate: true }
        : { offset: -64, duration: Math.min(0.9, 0.5 + far / 10000), easing: easeInOut });
    }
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
    const finish = (now) => {
      if (finished) return;
      finished = true;
      intro.classList.add(now === true ? 'gone' : 'done');
      if (now !== true) document.querySelector('.hero__h1')?.classList.add('is-pulling');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
      setTimeout(() => intro.classList.add('gone'), 440);
    };
    const skip = (e) => finish(e.type === 'keydown'); // a key press never waits for the curtain
    setTimeout(finish, 700);
    setTimeout(() => intro.classList.add('gone'), 2000); // failsafe, whatever happens
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, skip, { once: true, passive: true }),
    );
  }
}

/* ---------- phone bar: steps aside while the hero shows the same two buttons ---------- */
const heroCtas = document.querySelector('.hero__ctas');
if (heroCtas && 'IntersectionObserver' in window) {
  const root = document.documentElement;
  new IntersectionObserver(([e]) => {
    root.classList.toggle('bar-away', e.intersectionRatio >= 0.6);
    // the first placement is instant; only later changes slide
    if (!root.classList.contains('bar-live')) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('bar-live')));
  }, { threshold: 0.6 }).observe(heroCtas);
}

/* ---------- the $100 trues up when its work order arrives (motion lives in site.css) ---------- */
const price = document.querySelector('.price');
const figure = price?.querySelector('.price__amount');
if (figure && 'IntersectionObserver' in window) {
  const root = document.documentElement;
  // everything from the figure down is watched, so arriving from below never meets a blank block
  const parts = [...figure.parentElement.children].slice([...figure.parentElement.children].indexOf(figure));
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    root.classList.remove('price-armed');
    if (performance.now() - keyJumpAt < 400) return; // arrived by keyboard: already in place
    price.classList.add('is-in');
    setTimeout(() => price.classList.remove('is-in'), 1400);
  }, { threshold: 0.6 });
  root.classList.add('price-armed');
  parts.forEach((el) => io.observe(el));
}

/* ---------- the bay light trails the cursor on every card; the big buttons lean toward it ---------- */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  // Eases a point toward its target with a time constant, so it feels the same at 60 and 120 Hz,
  // writes only that element's transform, and stops asking for frames once it arrives.
  const follow = (el, tau) => {
    const p = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0, last = 0;
    const draw = () => { el.style.transform = p.x || p.y ? `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)` : ''; };
    const step = (now) => {
      const k = 1 - Math.exp(-Math.min(Math.max(now - last, 1), 50) / tau);
      last = now;
      p.x += (p.tx - p.x) * k;
      p.y += (p.ty - p.y) * k;
      if (Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.05) raf = requestAnimationFrame(step);
      else { raf = 0; p.x = p.tx; p.y = p.ty; }
      draw();
    };
    p.to = (x, y, snap) => {
      p.tx = x; p.ty = y;
      if (snap && !raf) { p.x = x; p.y = y; draw(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    return p;
  };

  document.querySelectorAll('.svc, .review, .sign').forEach((card) => {
    const glow = document.createElement('i');
    glow.className = 'glow';
    glow.setAttribute('aria-hidden', 'true');
    card.prepend(glow);
    if (reduce.matches) return; // the light still fades in, it just stays centred
    const light = follow(glow, 60);
    const aim = (e) => {
      const r = card.getBoundingClientRect();
      light.to(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, e.type === 'pointerenter');
    };
    card.addEventListener('pointerenter', aim);
    card.addEventListener('pointermove', aim, { passive: true });
  });

  if (!reduce.matches) {
    document.querySelectorAll('.btn').forEach((btn) => {
      const lean = follow(btn, 67);
      btn.addEventListener('pointermove', (e) => {
        // measured from where the button rests, not from where the lean has already carried it
        const r = btn.getBoundingClientRect();
        lean.to(((e.clientX - r.left + lean.x) / r.width - 0.5) * 10, ((e.clientY - r.top + lean.y) / r.height - 0.5) * 7);
      }, { passive: true });
      btn.addEventListener('pointerleave', () => lean.to(0, 0));
    });
  }
}
})();
