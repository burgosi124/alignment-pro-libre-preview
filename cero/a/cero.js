/* Alignment Pro 2, «Cero». Sin librerías. La película del inicio avanza con el scroll. */
(() => {
const doc = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const A = document.body.dataset.a, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lp = (a, b, t) => a + (b - a) * t, P = (t, a, b) => cl((t - a) / (b - a));
const io = x => x * x * x * (x * (6 * x - 15) + 10), s3 = x => x * x * (3 - 2 * x), o4 = x => 1 - (1 - x) ** 4, o5 = x => 1 - (1 - x) ** 5;
const spr = (t, f, d) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * (Math.cos(2 * Math.PI * f * t) + d / (2 * Math.PI * f) * Math.sin(2 * Math.PI * f * t));
const parar = x => x < .8 ? 1.012 * (1 - (1 - x / .8) ** 2.1) : 1.012 - .012 * io((x - .8) / .2); // llega, se pasa un pelo y asienta
const RAD = Math.PI / 180;
const img = s => new Promise(r => { const i = new Image; i.decoding = 'async'; i.onload = () => i.decode().then(() => r(i), () => r(i)); i.onerror = () => r(null); i.src = A + s; });
const pad = n => String(n).padStart(2, '0');

/* ---------- abierto o cerrado, con la hora del taller ---------- */
try {
  const S = JSON.parse(document.body.dataset.st), g = {};
  new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).forEach(p => g[p.type] = p.value);
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g.weekday), m = +g.hour * 60 + +g.minute;
  const cerrado = o => { const w = (wd + o) % 7, d = new Date(Date.UTC(+g.year, +g.month - 1, +g.day + o)).toISOString().slice(5, 10); return w === 0 || w === 6 || d === '12-25' || d === '01-01'; };
  let tx = '';
  if (!cerrado(0) && m >= 540 && m < 1020) tx = S.open;
  else for (let o = 0; o < 10; o++) if (!cerrado(o) && !(o === 0 && m >= 540)) { tx = S.closed.replace('{d}', o === 0 ? S.today : o === 1 ? S.tom : S.days[(wd + o) % 7]); break; }
  $('.es').textContent = tx;
} catch { /* el horario ya está escrito al lado */ }

/* ---------- la sección donde estás, marcada en el menú ---------- */
{ const o = new IntersectionObserver(es => es.forEach(e => { const a = $(`.cab nav a[href="#${e.target.id}"]`); if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -54% 0px' }); $$('.cab nav a').forEach(a => o.observe($(a.hash))); }

if (reduce) return;
const chico = Math.min(innerWidth, screen.width) <= 820, dirW = chico ? 'wm/' : 'w/';
let W = [];
const cuadrosW = Promise.all([...Array(18)].map((_, i) => img(`${dirW}${pad(i)}.webp`))).then(a => W = a.filter(Boolean).length === 18 ? a : []);

/* ---------- la llanta que hace de cero ---------- */
class Llanta {
  constructor(el, base = 0) { this.el = el; this.base = base; this.c = document.createElement('canvas'); this.x = this.c.getContext('2d'); this.medir(); }
  medir() { this.d = this.el.offsetWidth; const n = Math.min(Math.round(this.d * 1.0448 * Math.min(devicePixelRatio, 2)), chico ? 420 : 700); if (n !== this.c.width) { this.c.width = this.c.height = n; this.k = null; } }
  poner(dx) { // dx: píxeles que faltan para llegar; rueda sin patinar
    this.el.style.transform = `translate3d(${dx.toFixed(1)}px,0,0)`;
    if (!W.length) return;
    if (!this.c.isConnected) { $('img', this.el)?.remove(); this.el.append(this.c); }
    const a = ((this.base + dx / (this.d / 2) / RAD) % 72 + 72) % 72, k = Math.round(a / 4), key = a.toFixed(1);
    if (key === this.k) return; this.k = key;
    const n = this.c.width, c = this.x; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.translate(n / 2, n / 2); c.rotate((a - k * 4) * RAD); c.drawImage(W[k % 18], -n / 2, -n / 2, n, n);
  }
  rodar(desde, seg, espera = 0) { this.poner(desde); return new Promise(ok => { const t0 = performance.now() + espera * 1000; const f = n => { const u = cl((n - t0) / 1000 / seg); this.poner(desde * (1 - parar(u))); u < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); }
}
const alVer = (el, fn, umbral = .35) => { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: umbral }); o.observe(el); };

/* ---------- entrada: la llanta endereza las letras ---------- */
const hero = $('.hero'), hro = $('.hero .ro'), via = $('.hero .via'), letras = $$('.hero .l2 i'), lec = $('.lec span');
const hw = new Llanta(hro); let introT = 0, introFin = false, introDesde = null, cen = [], hx = 0, hy = 0, HD = 1;
const rectL = el => { let x = 0, y = 0, e = el; while (e && e !== pin) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; };
const pin = $('.pin');
function medirHero() {
  hw.medir(); HD = hw.d; const [x, y] = rectL(hro); hx = x + HD / 2; hy = y + HD / 2;
  cen = letras.map(l => { const c = rectL(l)[0] + l.offsetWidth / 2, d0 = -(hx + HD); let q = 0; while (q < 2.95 && hx + d0 * (1 - parar(q / 2.95)) < c - HD * .06) q += .01; return q; });
}
function intro(t) {
  const d0 = -(hx + HD), dx = d0 * (1 - parar(cl(t / 2.95))); hw.poner(dx);
  letras.forEach((l, i) => { const k = 1 - spr(t - cen[i], 2.1, 7.5), s = l.style; s.transform = Math.abs(k) < .002 && t > cen[i] + .3 ? 'none' : `translateY(calc(var(--y)*${k.toFixed(4)})) rotate(calc(var(--a)*${k.toFixed(4)}))`; });
  const w3 = innerWidth * 3, x = Math.max(0, hx + dx) / w3; via.style.setProperty('--x', lp(x, 1, io(P(t, 2.7, 3.7))).toFixed(4));
  lec.textContent = (3.4 * (1 - cl((hx + dx) / hx))).toFixed(2) + '°';
  if (t > 3.8) introFin = true;
}

/* ---------- película ---------- */
const TB = 7.6, TE = 11.3, TT = [14.6, 18, 21.4], TR = 24.8, TL = 27.3, TF = 30.6;
// [segundo de la película, pantallas de scroll acumuladas]
const MAPA = [[5.7, 0], [7.6, .5], [11.35, 1.25], [14, 1.85], [17.5, 2.5], [20.9, 3.15], [24.3, 3.8], [27.3, 4.4], [30.35, 5], [30.6, 5.05], [33.9, 5.75], [35.5, 6.1]];
const REC = 6.1, AZ = 50 * RAD, EL = 14 * RAD, R = .335;
const rt = [Math.cos(AZ), -Math.sin(AZ), 0], fw = [Math.sin(AZ) * Math.cos(EL), Math.cos(AZ) * Math.cos(EL), -Math.sin(EL)], up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const CAJ = { birlos: [.00125, .12187, -.07062, .04688], rin: [-.24938, .25625, -.26687, .2625], llanta: [-.29375, .29375, -.34625, .34625], disco: [-.105, .13688, -.17438, .16812], mordaza: [-.14187, .00812, -.05375, .12688], mangueta: [-.41687, .14375, -.21188, .21125], amort: [-.15438, .02188, .05563, .69625], terminal: [-.64312, -.13313, -.0625, .14562], brazo: [-.47313, -.02438, -.15812, -.02938], garra: [.01562, .43875, -.31812, .305] };
const ORD = ['amort', 'brazo', 'terminal', 'mangueta', 'disco', 'mordaza', 'llanta', 'rin', 'birlos', 'garra'];
const EXP = { mangueta: [0, 0, 0], amort: [0, 0, 0], brazo: [0, 0, 0], terminal: [0, 0, 0], disco: [0, -.2, 0], mordaza: [-.17, -.2, .13], llanta: [0, -.47, 0], rin: [0, -.8, 0], birlos: [0, -1, 0] };
const ST = { birlos: 0, rin: .1, llanta: .22, disco: .36, mordaza: .42 }, SALE = ['birlos', 'rin', 'llanta', 'disco', 'mordaza'];
const FOC = [['terminal'], ['amort'], ['amort', 'mangueta', 'brazo']], VAL = [.42, 1.3, .65];
// cámara: [segundo, u, v, escala]; una para pantallas anchas y otra para el teléfono
const KA = [[TE, 0, 0, 1290], [TE + 2.4, .10, .07, 1120], [TT[0] - .35, .12, .07, 1090], [TT[0] + .75, .13, .03, 1560], [TT[1] - .35, .12, .03, 1600], [TT[1] + .75, .22, .42, 1420], [TT[2] - .35, .21, .43, 1460], [TT[2] + .75, .26, .2, 1240], [TR - .2, .25, .2, 1270], [TR + 1.5, -.25, .08, 1160], [TL + 3.4, -.24, .07, 1230]];
const KP = [[TE, 0, 0, 520], [TE + 2.4, .13, .1, 370], [TT[0] - .35, .13, .1, 364], [TT[0] + .75, -.46, .03, 640], [TT[1] - .35, -.46, .03, 655], [TT[1] + .75, -.06, .26, 356], [TT[2] - .35, -.06, .265, 364], [TT[2] + .75, -.13, .17, 372], [TR - .2, -.13, .17, 380], [TR + 1.5, .07, .02, 415], [TL + 3.4, .07, .02, 430]];
const NG = chico ? 34 : 67, CROP = [384, 1148, 156, 844];
const c2 = $('#c2'), glc = $('#gl'), fot = $('.fot'), las = $$('.las'), caps = $$('.tx .t'), ans = $$('.tx .an'), dv = ans.map(a => $('.mono span', a));
let gl, pr, U = {}, LY = {}, G = [], hi, tyre, w, X2, VW = 1, VH = 1, dpr = 1, KC = KA, ks = 1, ox = 0, oy = 0, port = false, listo = false, fz, fp, ff, fr, fk, ph = {};

function crearGL() {
  gl = glc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); };
  pr = gl.createProgram();
  sh(gl.VERTEX_SHADER, `#version 300 es
uniform vec4 b,c;uniform vec2 s,m;out vec2 q,uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);q=vec2(p.x,1.-p.y);uv=vec2(mix(b.x,b.y,p.x),mix(b.z,b.w,p.y));vec2 e=(uv+s-c.xy)*c.z;gl_Position=vec4(e/m,0.,1.);}`);
  sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;precision highp sampler2D;in vec2 q,uv;uniform sampler2D T,Z;uniform float dz,lx,lon,an;uniform vec3 ax;uniform vec4 tin;out vec4 o;
float D(ivec2 p){vec2 z=texelFetch(Z,clamp(p,ivec2(0),textureSize(Z,0)-1),0).rg*255.;return (z.r*16.+z.g/16.)/4095.*2.-1.;}
void main(){vec4 t=texture(T,q);if(t.a<.01)discard;vec2 f=q*vec2(textureSize(Z,0))-.5;ivec2 i=ivec2(floor(f+.5));gl_FragDepth=clamp((D(i)+dz)*.25+.5,0.,1.);vec3 c=mix(t.rgb,tin.rgb*t.a,tin.a);
if(lon>0.){ivec2 j=ivec2(floor(f));vec2 r=fract(f);float z=mix(mix(D(j),D(j+ivec2(1,0)),r.x),mix(D(j+ivec2(0,1)),D(j+ivec2(1,1)),r.x),r.y);float X=uv.x*ax.x+uv.y*ax.y+z*ax.z;float px=fwidth(uv.x);float g=length(vec2(dFdx(X),dFdy(X)));float on=smoothstep(.12,.35,g/px);g=min(g,px*1.6);float w=abs(X-lx)/max(g,1e-6)/an;c=mix(c,vec3(.94,.10,.13)*t.a,(1.-smoothstep(3.,4.4,w))*on);}
o=vec4(c,t.a);}`);
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  gl.useProgram(pr); for (const n of ['b', 'c', 's', 'm', 'T', 'Z', 'dz', 'lx', 'lon', 'an', 'ax', 'tin']) U[n] = gl.getUniformLocation(pr, n);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
}
async function textura(s, z) {
  const r = await fetch(A + s), b = await createImageBitmap(await r.blob(), { premultiplyAlpha: z ? 'none' : 'premultiply', colorSpaceConversion: 'none' });
  const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !z);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); if (!z) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, z ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, z ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x;
}
function capas(cam, S, lx, T) {
  gl.viewport(0, 0, glc.width, glc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(U.c, cam[0], cam[1], cam[2], 0); gl.uniform2f(U.m, VW / 2, VH / 2); gl.uniform1i(U.T, 0); gl.uniform1i(U.Z, 1); gl.uniform3f(U.ax, rt[0], up[0], fw[0]); gl.uniform1f(U.lx, lx ?? 9); gl.uniform1f(U.lon, lx == null ? 0 : 1); gl.uniform1f(U.an, glc.width / VW * (port ? .75 : ks));
  for (const k of ORD) { const s = S[k], L = LY[k]; if (!s || !L) continue; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, L[1]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, L[0]); gl.uniform4f(U.b, ...CAJ[k]); gl.uniform2f(U.s, dot(s, rt), dot(s, up)); gl.uniform1f(U.dz, dot(s, fw)); gl.uniform4f(U.tin, .867, .871, .855, T[k] || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
}
function medir() {
  VW = pin.clientWidth; VH = pin.clientHeight; port = VW / VH < .85; ks = port ? Math.min(VW / 390, VH / (VH < 700 ? 780 : 720)) : Math.min(VW / 1920, VH / 1000);
  dpr = Math.min(devicePixelRatio, port ? 2.5 : 1.75); c2.width = VW * dpr; c2.height = VH * dpr; const g = Math.min(devicePixelRatio, port ? 2 : 1.5); glc.width = VW * g; glc.height = VH * g;
  oy = port ? -VH * (VH < 700 ? .1 : .07) : 0; { const e = port ? Math.max(0, VW / ks - 390) / 1280 : 0; KC = port ? KP.map((k, i) => i === 3 || i === 4 ? [k[0], k[1] - e, k[2], k[3]] : k) : KA; } // en el teléfono la pieza va un poco arriba del centro
  const tf = hero.style.transform; hero.style.transform = ''; medirHero(); hero.style.transform = tf;
  const bar = parseFloat(getComputedStyle(doc).getPropertyValue('--bar')) || 72, s = port ? Math.max((VH - bar) / 1447, .5) * 1.02 : Math.max(VW / 1920, (VH - bar) / 1000);
  ph = { s, top: port ? bar : bar - 78 * s, left: port ? -90 * s : (VW - 1920 * s) / 2, pan: port ? 330 * s : 0 };
  if (fz) { fz.style.cssText = `width:${1920 * s}px;height:${1447 * s}px;top:${ph.top}px;left:${ph.left}px`; fk.style.height = 586 * s + 'px'; const e = fp.style; e.fontSize = '100px'; const an = fp.offsetWidth / 100; const f = port ? (VW * .9) / an : 336 * s; e.fontSize = f + 'px'; e.left = (port ? 90 * s + VW * .05 : Math.max(84 * s, VW * .03 - ph.left)) + 'px'; e.top = (port ? 395 * s - f * .87 : 86 * s) + 'px'; }
}
function camara(t) {
  let i = 0; while (i < KC.length - 2 && t > KC[i + 1][0]) i++; const a = KC[i], b = KC[i + 1], f = io(P(t, a[0], b[0]));
  const e = a[3] * (b[3] / a[3]) ** f * ks; return [lp(a[1], b[1], f), lp(a[2], b[2], f) + oy / e, e];
}
const sombra = (x, y, d, k) => { w.save(); w.translate(x, y); w.scale(1, .07); for (const [r, a] of [[.62, .26], [.3, .42]]) { const g = w.createRadialGradient(0, 0, 0, 0, 0, d * r); g.addColorStop(0, `rgba(25,29,32,${a * k})`); g.addColorStop(1, 'rgba(25,29,32,0)'); w.fillStyle = g; w.fillRect(-d, -d, 2 * d, 2 * d); } w.restore(); };
const ver = (e, v) => { v = v ? 'visible' : 'hidden'; if (e.style.visibility !== v) e.style.visibility = v; };

function pintar(t) {
  w.setTransform(dpr, 0, 0, dpr, 0, 0); w.clearRect(0, 0, VW, VH);
  const S0 = KC[0][3] * ks, mx = VW / 2, my = VH / 2 + oy, z = t < TB - 1.899 ? 0 : io(P(t, TB - 1.9, TB));
  // del titular a la llanta
  const s1 = S0 * 2 * R / HD, s = s1 ** z, q = z > 0 ? (1 - s1 ** -z) / (1 - 1 / s1) : 0, cx = lp(hx, mx, q), cy = lp(hy, my, q), he = t < TB + 1.6;
  ver(hero, he); if (he) { hero.style.transform = z > 0 ? `translate(${cx - hx * s}px,${cy - hy * s}px) scale(${s})` : ''; const u = io(P(t, TB, TB + 1.5)); hero.firstElementChild.style.transform = u ? `translateX(${-u * VW * .7 / s1}px)` : ''; const y = io(P(t, TB, TB + 1)); via.style.opacity = y > .98 ? 0 : 1; if (introFin) via.style.setProperty('--x', 1 - y); }
  const nit = z > 0 && hi && introFin; ver(hro, !nit && introDesde != null); hero.inert = t > 6.4;
  if (nit && t < TB) { sombra(cx, cy + HD * s / 2 + 1, HD * s, 1); const d = HD * s * 1.0448; w.drawImage(hi, cx - d / 2, cy - d / 2, d, d); }
  if (t >= TB && t < TE + .45) { // la cámara le da la vuelta
    const k0 = t < TE ? null : camara(t), e = (k0 ? k0[2] : S0) / 1000, x0 = k0 ? mx - k0[0] * k0[2] : mx, y0 = k0 ? VH / 2 + k0[1] * k0[2] : my, g = io(P(t, TB + .02, TE - .55)) * (NG - 1), i = Math.min(Math.floor(g), NG - 1), f = g - i;
    if (t < TB + .7) sombra(mx, my + R * S0 + 1, 2 * R * S0, 1 - io(P(t, TB, TB + .7)));
    const d = (m, a) => { if (!m) return; w.globalAlpha = a; w.drawImage(m, x0 + (CROP[0] - 800) * e, y0 + (CROP[2] - 500) * e, (CROP[1] - CROP[0]) * e, (CROP[3] - CROP[2]) * e); w.globalAlpha = 1; };
    const al = t < TE ? 1 : 1 - io(P(t, TE, TE + .45)); d(G[i] || hi, al); if (f > .04 && t < TE) d(G[i + 1], f);
  }
  // despiece
  const de = t >= TE - .6 && t < TF + 1.8; ver(glc, de);
  if (de) {
    const S = {}, T = {}, ab = t - TE, cam = camara(Math.max(t, TE)), corto = port ? .58 : 1;
    for (const k of ORD) { if (k === 'garra') continue; let f = 0; if (ST[k] != null) { f = io(P(ab, .4 + ST[k], 1.8 + ST[k])); if (t > TR) { const a = TR + (.42 - ST[k]) * .8; f = 1 - s3(P(t, a, a + .75)); } } S[k] = EXP[k].map(v => v * f * corto); if (SALE.includes(k) && f > 0) S[k][1] -= 2.1 * io(P(t, TT[0] - .5, TT[0] + .55)) * (1 - io(P(t, TR - .35, TR + .45))); }
    const en = a => 1 - o5(P(t, TE - .6 + a, TE + .75 + a)); if (en(0) > 0) S.amort = [0, 0, .62 * en(0)]; if (en(.12) > 0) S.terminal = [0, .75 * en(.12), 0]; if (en(.2) > 0) S.brazo = [0, .8 * en(.2), -.05 * en(.2)];
    if (t < TE) for (const k of ['birlos', 'rin', 'llanta', 'disco', 'mordaza', 'mangueta']) S[k] = null;
    for (let i = 0; i < 3; i++) { const b = TT[i + 1] || TR, a = io(P(t, TT[i] - .2, TT[i] + .5)) * (1 - io(P(t, b - .35, b + .15))); for (const k of ORD) if (!FOC[i].includes(k) && k !== 'garra') T[k] = (T[k] || 0) + a * .62; }
    const gm = P(t, TL - 1, TL - .1); if (gm > 0) S.garra = [0, -1.1 * (1 - (gm < .86 ? .985 * (1 - (1 - gm / .86) ** 4) : .985 + .015 * io((gm - .86) / .14))), 0];
    capas(cam, S, t > TL + .25 && t < TL + 3 ? lp(-.37, .4, s3(P(t, TL + .25, TL + 2.95))) : null, T);
    // los tres ángulos, con la llanta enderezándose
    for (let i = 0; i < 3; i++) {
      const a = TT[i], b = (TT[i + 1] || TR) - .45, k = 1 - io(P(t, a + 1, a + 2.1)), vo = P(t, b, b + .5) ** 3; const tx = (VAL[i] * k).toFixed(2) + '°'; if (dv[i].textContent !== tx) dv[i].textContent = tx;
      if (t < a || vo >= 1) continue; const h = port ? Math.min(VH * .235, 200) : 430 * ks, x = port ? VW / 2 : VW * .765, y = (port ? VH - Math.max(innerWidth <= 820 ? 88 : 24, 24) - h * .62 : VH / 2 + 235 * ks) + ((1 - o5(P(t, a + .05, a + .95))) + vo) * h * 1.8, sep = h * .44, lg = h * 1.26;
      const giro = (x, r, f) => { w.save(); w.translate(x, y); w.rotate(r * RAD); f(); w.restore(); };
      const ll = (x, r) => giro(x, r, () => { w.shadowColor = 'rgba(31,36,40,.3)'; w.shadowBlur = h * .09 * dpr; w.shadowOffsetY = h * .06 * dpr; const a = h * tyre.width / tyre.height; w.drawImage(tyre, -a / 2, -h / 2, a, h); });
      const roja = (x, r) => giro(x, r, () => { const g = port ? 5 : 9 * ks; w.fillStyle = '#e01a22'; w.fillRect(-g / 2, -lg / 2, g, lg); });
      const gris = x => giro(x, 0, () => { w.strokeStyle = '#1f2428'; w.lineWidth = Math.max(1.5, 2 * ks); w.setLineDash([lg / 54, lg / 68]); w.beginPath(); w.moveTo(0, -lg / 2); w.lineTo(0, lg / 2); w.stroke(); });
      if (i === 0) for (const d of [-1, 1]) { ll(x + d * sep, -d * 9 * k); gris(x + d * sep); roja(x + d * sep, -d * 9 * k); }
      if (i === 1) { ll(x, -11 * k); gris(x); roja(x, -11 * k); }
      if (i === 2) { sombra(x, y + h / 2, h, 1); const d = h * 1.0448; w.drawImage(hi, x - d / 2, y - d / 2, d, d); gris(x); roja(x, -(5 + 9 * k)); }
    }
  }
  caps[0].classList.toggle('on', t > TE + 1.8 && t < TT[0] - .55); caps[1].classList.toggle('on', t > TL - .3 && t < TF - .2);
  ans.forEach((a, i) => a.classList.toggle('on', t > TT[i] + .05 && t < (TT[i + 1] || TR) - .45));
  // el láser descubre la foto
  const f = t >= TF - .02; ver(fot, f);
  const a = lp(-16, VW + 16, io(P(t, TF, TF + 1.7))), c = lp(-16, VW + 16, io(P(t, TF + .75, TF + 2.65))); [a, c].forEach((x, i) => { ver(las[i], f && x > -14 && x < VW + 14); las[i].style.transform = `translateX(${x + 2}px)`; });
  if (f) {
    fot.style.clipPath = `inset(0 ${Math.max(0, VW - a)}px 0 0)`; const e = lp(1.13, 1, o4(P(t, TF, TF + 4.9))), pan = -ph.pan * (1 - s3(P(t, TF + 1, TF + 3.6)));
    fz.style.transform = `translateX(${pan}px) scale(${port ? 1 : e})`;
    const ox = port ? 0 : .42 * 1920 * ph.s, l = port ? c - ph.left - pan : (c - ph.left - ox) / e + ox; ff.style.clipPath = `inset(0 ${Math.max(0, 1920 * ph.s - l)}px 0 0)`;
    const y = o5(P(t, TF + 2.72, TF + 4)); ver(fp, y > 0); ver(fr, t > TF + 2.7); fp.style.transform = `translateY(${((1 - y) * 128).toFixed(2)}%)`; fot.classList.toggle('on', t > TF + 3);
  }
}

/* el scroll mueve el tiempo de la película; el suavizado quita los escalones de la rueda del ratón */
const esc = $('.esc'); let cur = null, vivo = false, ult = 0, prev = null;
const meta = () => { const y = cl(-esc.getBoundingClientRect().top / (innerHeight || 1), 0, REC); let i = 0; while (i < MAPA.length - 2 && y > MAPA[i + 1][1]) i++; const [a, p] = MAPA[i], [b, q] = MAPA[i + 1]; return lp(a, b, P(y, p, q)); };
function ciclo(n) {
  if (!vivo) return; const dt = Math.min(.05, (n - ult) / 1000 || .016); ult = n;
  if (!introFin && introDesde != null) { introT += dt * (scrollY > 40 ? 4 : 1); intro(introT); }
  if (listo) { const m = meta(); cur = cur == null ? m : cur + (m - cur) * (1 - Math.exp(-dt * 11)); if (Math.abs(m - cur) < .0008) cur = m; if (cur !== prev) { pintar(cur); prev = cur; } }
  requestAnimationFrame(ciclo);
}
const arrancar = () => { if (!vivo) { vivo = true; ult = performance.now(); requestAnimationFrame(ciclo); } };
new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v) arrancar(); else vivo = false; }, { rootMargin: '20% 0px' }).observe(esc);

const cargarCapas = () => Promise.all(ORD.map(async k => { const d = chico ? 'pm/' : 'p/'; try { LY[k] = await Promise.all([textura(d + k + '.webp', 0), textura(d + k + '_z.webp', 1)]); prev = null; } catch { /* esa pieza no se dibuja */ } }));
async function pelicula() {
  if (innerHeight < 480 || navigator.connection?.saveData || !window.createImageBitmap || !crearGL()) return;
  glc.addEventListener('webglcontextlost', e => { e.preventDefault(); LY = {}; });
  glc.addEventListener('webglcontextrestored', () => { LY = {}; if (crearGL()) cargarCapas(); });
  doc.style.setProperty('--rec', REC * 100 + 'svh'); doc.classList.add('cine'); requestAnimationFrame(() => requestAnimationFrame(() => doc.classList.add('lista'))); w = c2.getContext('2d');
  fz = $('.capas', fot); ff = $('.f', fz); fp = $('.pal', fz); const g = ff.cloneNode(); g.className = 'g'; g.alt = ''; fz.prepend(g); fr = new Image; fr.className = 'r'; fr.alt = ''; fr.src = A + (chico ? 'img/carro-m.webp' : 'img/carro.webp'); fz.append(fr); fk = document.createElement('div'); fk.className = 'cp'; fp.replaceWith(fk); fk.append(fp); [ff, g].forEach(i => i.loading = 'eager');
  medir(); if (introFin) via.style.setProperty('--x', 1);
  [hi, tyre] = await Promise.all([img(chico ? 'w/him.webp' : 'w/hi.webp'), img('img/frente.webp')]);
  if (!hi || !tyre) return; listo = true; prev = null; arrancar();
  const gd = chico ? 'gm/' : 'g/'; // el giro llega de grueso a fino: aunque la red sea lenta, siempre hay algo que mostrar
  const orden = [...new Set([0, NG - 1, ...[8, 4, 2, 1].flatMap(s => [...Array(NG).keys()].filter(i => i % s === 0))])];
  const cap = cargarCapas();
  let j = 0; await Promise.all([cap, ...[...Array(6)].map(async () => { while (j < orden.length) { const i = orden[j++]; G[i] = await img(`${gd}${pad(i)}.webp`); if (i && i % 8 === 0) prev = null; } })]);
}

document.fonts.ready.then(async () => {
  clearTimeout(window.__red); doc.className = 'js'; medirHero();
  const pel = pelicula();
  await Promise.race([cuadrosW, new Promise(r => setTimeout(r, 2500))]);
  medirHero(); introDesde = 0; if (scrollY > 200) introT = 9; intro(introT); doc.classList.add('va'); arrancar();
  let aw = innerWidth, ah = innerHeight; addEventListener('resize', () => { if (innerWidth === aw && Math.abs(innerHeight - ah) < 130) return; aw = innerWidth; ah = innerHeight; if (w) { medir(); prev = null; } else medirHero(); if (introFin) intro(9); otras.forEach(l => { l.medir(); l.poner(l.ya ? 0 : l.lejos()); }); });
  await pel;
});

/* ---------- las otras llantas, el volante y la línea que se desvía ---------- */
const otras = [];
const cero = (el, base, seg, espera, lejos) => { const l = new Llanta(el, base); l.lejos = lejos; otras.push(l); el.style.transform = `translate3d(${lejos()}px,0,0)`; alVer(el.parentElement, async () => { await cuadrosW; l.ya = true; l.medir(); l.rodar(lejos(), seg, espera); }); };
const [p1, p2] = $$('.pre .ro'), r1 = $('.res .ro'); cero(p1, 0, 1.9, .1, () => innerWidth * .95); cero(p2, 36, 2.1, .28, () => innerWidth * .95); cero(r1, 0, 1.7, 0, () => -innerWidth * .8);
$$('.sen .it').forEach(i => alVer(i, () => i.classList.add('on'), .3));
const vo = $('.vis .vo img'), vl = $('.vis .vo .mono'); vo.style.transform = 'rotate(-64deg)'; vl.textContent = '4.57°';
alVer(vo, () => { const t0 = performance.now(); const f = n => { const g = (n - t0) / 1000, a = -64 * Math.exp(-1.35 * g) * Math.cos(2.5 * g) * (1 - io(P(g, 2.6, 3.6))); vo.style.transform = `rotate(${a.toFixed(2)}deg)`; vl.textContent = (Math.abs(a) / 14).toFixed(2) + '°'; if (g < 3.6) requestAnimationFrame(f); }; requestAnimationFrame(f); }, .45);
window.__cero = { ir: t => { cur = t; prev = t; introFin || (introT = 9, intro(9)); pintar(t); }, get listo() { return listo && Object.keys(LY).length === 10 && G.filter(Boolean).length === NG; }, MAPA };
})();
