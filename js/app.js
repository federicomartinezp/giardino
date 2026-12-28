/* Cámara, scroll, puntos interactivos y recorrido 360. */
(() => {
const $ = s => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const barra = (k, t) => { $('#c-barra').style.width = k * 100 + '%'; if (t) $('#c-texto').textContent = t; };
if (!window.THREE) { $('#c-texto').textContent = 'No se pudo cargar el recorrido. Revisá la conexión y recargá la página.'; return; }
history.scrollRestoration = 'manual'; scrollTo(0, 0);

// ondas doradas de la marca
{ const n = 24, L = []; for (let i = 0; i < n; i++) { let d = ''; for (let k = 0; k <= 60; k++) { const u = k / 60, y = 680 - u * 640, a = 250 * Math.pow(1 - u, 1.5) + 60 * Math.sin(u * 7.2 + .4) * (1 - u * .5), x = (a + 40) * (1 - i / n * 1.15) + 34 * Math.sin(u * 9 + i * .16) - i * 2; d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } L.push(`<path d="${d}" opacity="${(.62 - i * .02).toFixed(2)}"/>`); } $('#ondas').setAttribute('viewBox', '0 0 560 680'); $('#ondas').setAttribute('preserveAspectRatio', 'xMinYMax meet'); $('#ondas').innerHTML = L.join(''); }

let R; try { R = new THREE.WebGLRenderer({ canvas: $('#lienzo'), antialias: true, powerPreference: 'high-performance' }); } catch (_) { $('#c-texto').textContent = 'Este navegador no puede mostrar la maqueta 3D.'; return; }
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.04; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.autoClear = false;
let dpr = Math.min(devicePixelRatio || 1, MOVIL ? 1.6 : 1.75);
const cam = new THREE.PerspectiveCamera(40, 1, .08, 1700); cam.rotation.order = 'YXZ';
const medir = () => { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; sucio = 3; };
let sucio = 3; addEventListener('resize', medir);

/* ---------- cámara exterior ---------- */
const bx = DEPTO.x + 1.95, by = FY + 1.6, alta = () => cam.aspect < .8;
// t del scroll, posición, hacia dónde mira, campo visual, corrimiento horizontal
const claves = [
  [0, [-31, 7, 60], [0, 21.5, 0], 40, .2], [.22, [-21, 13, 50], [0, 22, 2], 38, .14], [.45, [1, FY + 5, 34], [3.6, FY + .6, 4], 36, .06],
  [.66, [bx + 1.6, FY + 2.7, 19], [bx, FY + 1.5, 2], 38, 0], [.82, [bx + .1, by + .1, 9.6], [bx, by - .12, -2], 50, 0], [1, [bx, by, ZG - .35], [bx, by - .32, -5], 62, 0]
];
const cr = (a, b, c, d, k) => { const x = k * k, y = x * k; return .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * x + (3 * b - a - 3 * c + d) * y); };
function poseScroll(t) {
  let i = 0; while (i < claves.length - 2 && t > claves[i + 1][0]) i++; const b = claves[i], c = claves[i + 1], a = claves[Math.max(0, i - 1)], d = claves[Math.min(claves.length - 1, i + 2)], k = (t - b[0]) / (c[0] - b[0]);
  const v = j => new V3(...[0, 1, 2].map(q => cr(a[j][q], b[j][q], c[j][q], d[j][q], k))); const p = { pos: v(1), mira: v(2), fov: mezcla(b[3], c[3], k), dx: mezcla(b[4], c[4], k), dy: 0 };
  if (alta()) { const f = 1 - rampa(.4, .8, t); p.fov = mezcla(p.fov + rampa(.7, 1, t) * 10, 52, f); p.dx = -.1 * (1 - rampa(0, .4, t)); p.dy = -.13 * (1 - rampa(0, .5, t)); const e = p.pos.clone().sub(p.mira).multiplyScalar(1 + .12 * f); p.pos.copy(p.mira).add(e); }
  return p;
}
const anclas = { terraza: [3.3, TECHO + 2.9, 1.9], depto: [4.9, FY + 1.3, F], fachada: [0, yPiso(5) + .1, F + .35], balcones: [7, yPiso(4) + .9, F - .4], hall: [-2.4, 1.7, F - 2.4], cocheras: [5.6, 1.5, F - 2.4] };
const focos = { terraza: [[-9, TECHO + 11, 24], [1, TECHO + 1, 0]], depto: [[9, FY + 4, 25], [4, FY + 1.2, 4]], fachada: [[-6, yPiso(5) - 5, 21], [0, yPiso(5) + 2, 6]], balcones: [[14, yPiso(4) + 2.5, 19], [5, yPiso(4) + 1.4, 5]], hall: [[-7.5, 2.1, 20], [-1, 2.8, 4]], cocheras: [[11, 2.4, 21], [4.6, 2.5, 4]] };

/* ---------- estaciones del recorrido ---------- */
const loc = (x, y, z) => new V3(DEPTO.x + x, FY + y, DEPTO.z + z), W = (x, y, z) => new V3(x, y, z);
const N = { // posición de los ojos, hacia dónde se mira al llegar, campo visual, saltos visibles
  living: { p: W(bx, by, ZG - .35), m: W(bx, by - .32, -5), f: 62, s: { cocina: loc(1.0, 1.15, -6.3), dorm: loc(0, 1.35, -3.35), balcon: loc(1.95, 1.3, 1.2) } },
  cocina: { p: loc(.82, 1.6, -5.75), m: loc(2.45, 1.2, -9), f: 66, s: { living: loc(1.4, 1.2, -1.2), dorm: loc(0, 1.35, -3.35) } },
  dorm: { p: loc(-4.05, 1.55, -1.9), m: loc(-1.35, .95, -.2), f: 68, s: { dorm2: loc(-4.45, 1.3, -2.75) } },
  dorm2: { p: loc(-3.75, 1.55, -4.65), m: loc(-3.72, 1.1, -9), f: 68, s: { dorm: loc(-4.38, 1.3, -3.9) } },
  bano: { p: loc(-.95, 1.55, -4.3), m: loc(-1.35, 1.12, -6.4), f: 74, s: { living: loc(-1.18, 1.35, -3.9) } },
  balcon: { p: loc(1.75, 1.62, .15), m: loc(1.2, .75, 6), f: 62, s: { living: loc(1.9, 1.3, -.4) } },
  hall: { zona: 'hall', p: W(-.9, 1.62, 3.2), m: W(-2.5, 1.4, -4), f: 66, s: {} },
  cocheras: { zona: 'cocheras', p: W(-9.4, -2.0, .9), m: W(1, -2.45, -2.4), f: 62, s: {} },
  terraza: { zona: 'terraza', p: W(6.1, TECHO + 1.72, -3.1), m: W(-.6, TECHO + 1.15, 4.6), f: 68, s: {} }
};
const pasos = { L: loc(1.0, 1.6, -3.35), A: loc(-1.18, 1.6, -3.36), B: loc(-4.4, 1.6, -3.36), D: loc(-4.42, 1.6, -2.4) };
const red = { living: ['L', 'balcon'], balcon: ['living'], cocina: ['L'], L: ['living', 'cocina', 'A'], A: ['L', 'B', 'bano'], B: ['A', 'D', 'dorm2'], D: ['B', 'dorm'], dorm: ['D'], dorm2: ['B'], bano: ['A'] };
const punto = k => N[k] ? N[k].p : pasos[k];
function camino(a, b) { const de = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x == b) break; for (const y of red[x]) if (!(y in de)) { de[y] = x; q.push(y); } } const r = []; for (let x = b; x; x = de[x]) r.unshift(x); return r; }
const rumbo = (p, m) => { const d = m.clone().sub(p); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
const cerca = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));

/* ---------- estado ---------- */
let t = 0, ts = 0, foco = null, fk = 0, fp = null, giro = 0, giroV = 0, en = false, est = null, zona = 'depto', viaje = null, listo = false, ocupado = false;
const ojo = { p: new V3(), y: 0, x: 0, ty: 0, tx: 0, f: 62, tf: 62 };
const E = {}; let env = {};

const nombre = k => DATOS.ambientes[k][0];
const grupos = { depto: ['living', 'cocina', 'dorm', 'dorm2', 'bano', 'balcon'], edificio: ['hall', 'cocheras', 'terraza'] };
$('#n-consulta').href = DATOS.consulta;
$('#iconos').innerHTML = [].concat(...Object.values(grupos)).map(k => `<button data-k="${k}" aria-label="${nombre(k)}"><svg><use href="#i-${k}"/></svg><span>${nombre(k)}</span></button>`).join('');
const solapa = g => { document.querySelectorAll('.solapas button').forEach(b => b.classList.toggle('on', b.dataset.g == g)); document.querySelectorAll('#iconos button').forEach(b => b.hidden = !grupos[g].includes(b.dataset.k)); }; solapa('depto');
document.querySelectorAll('.solapas button').forEach(b => b.onclick = () => solapa(b.dataset.g));
document.querySelectorAll('#iconos button').forEach(b => b.onclick = () => ir(b.dataset.k));
const puntos = DATOS.puntos.map(d => { const b = document.createElement('button'); b.className = 'punto ' + d.lado; b.innerHTML = '<span><b></b></span>'; b.querySelector('b').textContent = d.nombre; b.onclick = () => abrir(d); $('#puntos').append(b); return { d, b, p: new V3(...anclas[d.id]) }; });
const saltos = Object.keys(N).map(k => { const b = document.createElement('button'); b.className = 'salto oculto'; b.setAttribute('aria-label', 'Ir a ' + nombre(k)); b.innerHTML = `<svg><use href="#i-${k}"/></svg><span>${nombre(k)}</span>`; b.onclick = () => ir(k); $('#saltos').append(b); return { k, b }; });

function abrir(d) { foco = d.id; const f = $('#ficha'); f.hidden = true; void f.offsetWidth; f.hidden = false; f.querySelector('h3').textContent = d.nombre; f.querySelector('.dato').textContent = d.dato || ''; f.querySelector('.texto').textContent = d.texto; const b = f.querySelector('.ir'); b.hidden = !d.ir; b.textContent = d.accion || ''; b.onclick = () => entrar(d.ir); puntos.forEach(p => p.b.classList.toggle('on', p.d == d)); }
function cerrar() { foco = null; $('#ficha').hidden = true; puntos.forEach(p => p.b.classList.remove('on')); }
$('.cerrar').onclick = cerrar;

const maxS = () => document.documentElement.scrollHeight - innerHeight;
let auto1 = null; // desplazamiento automático
function deslizar(a, ms) { cerrar(); if (calmo) { scrollTo(0, a * maxS()); return; } auto1 = { de: scrollY / maxS(), a, t0: performance.now(), ms }; }
const velo = f => { ocupado = true; $('#velo').classList.add('on'); setTimeout(async () => { await f(); sucio = 3; setTimeout(() => { $('#velo').classList.remove('on'); ocupado = false; }, 180); }, 520); };

function entrar(k) { if (k == 'living') return deslizar(1, 5200); velo(() => { cerrar(); scrollTo(0, maxS()); t = ts = 1; activar(); return colocar(k); }); }
function activar() { if (en) return; cerrar(); auto1 = null; en = true; est = 'living'; zona = 'depto'; Object.assign(ojo, { f: fovDe('living'), tf: fovDe('living') }); ojo.p.copy(N.living.p); [ojo.y, ojo.x] = rumbo(N.living.p, N.living.m); ojo.ty = ojo.y; ojo.tx = ojo.x; document.documentElement.classList.add('fijo'); document.body.classList.add('en360'); $('#recorrido').hidden = false; $('#ayuda').style.opacity = 1; solapa('depto'); marcar(); }
const fovDe = k => alta() ? Math.min(82, N[k].f + 10) : N[k].f;
function marcar() { $('#r-nombre').textContent = nombre(est); $('#r-dato').textContent = DATOS.ambientes[est][1]; document.querySelectorAll('#iconos button').forEach(b => { b.classList.toggle('on', b.dataset.k == est); b.setAttribute('aria-current', b.dataset.k == est); }); }
async function colocar(k) {
  const z = N[k].zona || 'depto'; if (z == 'hall' && !E.hall) E.hall = crearHall(materiales(env.casa, .62)); if (z == 'cocheras' && !E.cocheras) E.cocheras = crearCocheras(materiales(env.casa, .5)); if (E[z] && !E[z].userData.som) { E[z].userData.som = 1; R.shadowMap.needsUpdate = true; }
  zona = z; est = k; viaje = null; ojo.p.copy(N[k].p); [ojo.y, ojo.x] = rumbo(N[k].p, N[k].m); ojo.ty = ojo.y; ojo.tx = ojo.x; ojo.f = ojo.tf = fovDe(k); solapa(grupos.depto.includes(k) ? 'depto' : 'edificio'); marcar();
}
function ir(k) {
  if (k == est || ocupado || viaje) return; $('#ayuda').style.opacity = 0;
  if (zona != 'depto' || N[k].zona || calmo) return velo(() => colocar(k));
  const pts = camino(est, k).map(punto), c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = c.getLength(); viaje = { c, k: 0, dur: Math.max(1.5, L * .42), de: ojo.y, dex: ojo.x, f0: ojo.f, a: k, L }; est = k; marcar();
}
function salir(suave = true) { if (!en || ocupado) return; const f = () => { en = false; viaje = null; est = null; zona = 'depto'; document.documentElement.classList.remove('fijo'); document.body.classList.remove('en360'); $('#recorrido').hidden = true; saltos.forEach(s => s.b.classList.add('oculto')); };
  if (est == 'living' && suave && !viaje) { const [y, x] = rumbo(N.living.p, N.living.m); viaje = { vuelta: 1, k: 0, dur: .8, de: ojo.y, dex: ojo.x, y: cerca(ojo.y, y), x, fin: () => { f(); deslizar(.44, 3200); } }; } else velo(() => { f(); scrollTo(0, 0); t = ts = 0; }); }
$('#salir').onclick = () => salir(); $('#n-edificio').onclick = $('#inicio').onclick = e => { e.preventDefault(); en ? (est == 'living' ? salir() : salir(false)) : deslizar(0, 1800); }; $('#n-depto').onclick = () => en ? (zona != 'depto' || est != 'living') && ir('living') : deslizar(1, 5600); $('#bajar').onclick = () => deslizar(1, 7000);

/* ---------- gestos ---------- */
let dedo = null; const cv = $('#lienzo');
cv.addEventListener('pointerdown', e => { if (dedo) return; dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 0 }; cv.setPointerCapture(e.pointerId); cv.classList.add('tomado'); });
cv.addEventListener('pointermove', e => { if (!dedo || e.pointerId != dedo.id) return; const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y; dedo.x = e.clientX; dedo.y = e.clientY; dedo.m += Math.abs(dx) + Math.abs(dy);
  if (en) { if (viaje) return; const k = ojo.f * PI / 180 / innerHeight * 1.15; ojo.ty += dx * k; ojo.tx = Math.max(-1.15, Math.min(1.15, ojo.tx + dy * k)); if (dedo.m > 30) $('#ayuda').style.opacity = 0; } else giroV += dx * .00055; });
const suelta = () => { if (dedo && dedo.m < 5 && foco) cerrar(); dedo = null; cv.classList.remove('tomado'); }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
let acum = 0, tAc = 0; addEventListener('wheel', e => { auto1 = null; if (!en || viaje || ocupado) return; const h = performance.now(); if (h - tAc > 500) acum = 0; tAc = h; acum += e.deltaY; if (acum < -160 && h - tEntrada > 700) { acum = 0; if (est == 'living') { viaje = { vuelta: 1, k: 0, dur: .5, de: ojo.y, dex: ojo.x, ...(() => { const [y, x] = rumbo(N.living.p, N.living.m); return { y: cerca(ojo.y, y), x }; })(), fin: () => { en = false; est = null; document.documentElement.classList.remove('fijo'); document.body.classList.remove('en360'); $('#recorrido').hidden = true; saltos.forEach(s => s.b.classList.add('oculto')); scrollTo(0, .955 * maxS()); } }; } else ir('living'); } }, { passive: true });
addEventListener('touchstart', () => auto1 = null, { passive: true });
addEventListener('keydown', e => { if (e.key == 'Escape') { foco ? cerrar() : en && salir(); } if (en && !viaje) { const q = { ArrowLeft: [.25, 0], ArrowRight: [-.25, 0], ArrowUp: [0, .15], ArrowDown: [0, -.15] }[e.key]; if (q) { ojo.ty += q[0]; ojo.tx = Math.max(-1.15, Math.min(1.15, ojo.tx + q[1])); e.preventDefault(); } } else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) auto1 = null; });

/* ---------- cuadro ---------- */
let tEntrada = 0; const v = new V3(), ult = { p: new V3(), q: new THREE.Quaternion(), f: 0 }; let seg = 0;
function proyectar(p) { v.copy(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z < 1]; }
const op = (s, k, y = 0) => { const e = $(s); e.style.opacity = k; e.style.visibility = k < .01 ? 'hidden' : ''; if (y !== null) e.style.transform = `translateY(${y}px)`; };
function cuadro(dt) {
  seg += dt; const s1 = k => 1 - Math.exp(-dt * k);
  if (auto1) { const k = Math.min(1, (performance.now() - auto1.t0) / auto1.ms), q = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; scrollTo(0, mezcla(auto1.de, auto1.a, q) * maxS()); if (k == 1) auto1 = null; }
  if (!en) {
    t = Math.min(1, Math.max(0, scrollY / maxS())); ts += (t - ts) * (calmo ? 1 : s1(5)); if (Math.abs(t - ts) < .0004) ts = t;
    if (foco && t > .3) cerrar(); if (foco) { fp = focos[foco]; } fk += ((foco ? 1 : 0) - fk) * (calmo ? 1 : s1(3)); if (fk < .001) fk = 0;
    giro += giroV; giroV *= Math.exp(-dt * 5); giro = Math.max(-1.15, Math.min(.45, giro)); if (!dedo) giro *= Math.exp(-dt * .12);
    const p = poseScroll(ts), g = giro * (1 - rampa(.1, .5, ts)) * (1 - fk); p.pos.applyAxisAngle(new V3(0, 1, 0), -g);
    if (fk) { const q = fk * fk * (3 - 2 * fk), a = new V3(...fp[0]); if (alta()) a.sub(v.set(...fp[1])).multiplyScalar(1.35).add(v); p.pos.lerp(a, q); p.mira.lerp(new V3(...fp[1]), q); p.dy = mezcla(p.dy, alta() ? -.14 : 0, q); p.dx = mezcla(p.dx, alta() ? 0 : .12, q); }
    cam.position.copy(p.pos); cam.rotation.set(0, 0, 0); const [y, x] = rumbo(p.pos, p.mira); cam.rotation.y = y; cam.rotation.x = x; cam.fov = p.fov; const w = innerWidth, h = innerHeight;
    if (Math.abs(p.dx) > .001 || Math.abs(p.dy) > .001) cam.setViewOffset(w, h, -p.dx * w, -p.dy * h, w, h); else cam.clearViewOffset();
    if (listo && t > .9985 && ts > .9975 && !ocupado) { activar(); tEntrada = performance.now(); }
  } else {
    if (viaje) { const j = viaje; j.k = Math.min(1, j.k + dt / j.dur); const q = j.k * j.k * j.k * (j.k * (6 * j.k - 15) + 10);
      if (j.vuelta) { ojo.y = mezcla(j.de, j.y, q); ojo.x = mezcla(j.dex, j.x, q); }
      else { j.c.getPointAt(q, ojo.p); const ad = Math.min(1, q + 1.1 / j.L), pa = j.c.getPointAt(ad), [fy, fx] = rumbo(N[j.a].p, N[j.a].m); let meta = fy; const d = pa.clone().sub(ojo.p); const k2 = rampa(.55, 1, q); if (Math.hypot(d.x, d.z) > .08) j.ul = Math.atan2(-d.x, -d.z); meta = cerca(ojo.y, j.ul ?? fy); meta = mezcla(meta, cerca(meta, fy), k2); ojo.y += (cerca(ojo.y, meta) - ojo.y) * (j.k == 1 ? 1 : s1(2.5 + 9 * k2)); ojo.x = mezcla(j.dex * (1 - rampa(0, .3, q)), fx, k2); ojo.f = mezcla(j.f0, fovDe(j.a), q); ojo.tf = ojo.f; }
      ojo.ty = ojo.y; ojo.tx = ojo.x; if (j.k == 1) { viaje = null; if (j.fin) j.fin(); }
    } else { ojo.y += (ojo.ty - ojo.y) * s1(9); ojo.x += (ojo.tx - ojo.x) * s1(9); }
    cam.clearViewOffset(); cam.position.copy(ojo.p); cam.rotation.set(ojo.x, ojo.y, 0); cam.fov = ojo.f;
  }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();

  // textos y puntos
  const a = en ? 1 : ts; document.body.classList.toggle('arriba', !en && ts < .1 && !foco);
  const tapa = (1 - rampa(.03, .14, a)) * (1 - fk); op('#tapa', tapa, -a * 260); op('#noche', Math.max(1 - rampa(.05, .4, a), 0), null); op('#ondas', (1 - rampa(.05, .26, a)) * .95, a * 200);
  op('#f1', rampa(.27, .34, a) * (1 - rampa(.46, .53, a)), (.4 - a) * 160); op('#f2', rampa(.62, .69, a) * (1 - rampa(.82, .88, a)), (.75 - a) * 160); $('#bajar').classList.toggle('oculto', a > .12 || !!foco);
  $('#n-edificio').classList.toggle('on', a < .6); $('#n-depto').classList.toggle('on', a >= .6);
  const vp = !en && ts < .3; for (const p of puntos) { const [x, y, d] = proyectar(p.p), ok = vp && d && x > 10 && x < innerWidth - 10 && y > 70 && y < innerHeight - 20 && !(foco && p.d.id != foco); p.b.classList.toggle('oculto', !ok); if (ok) { p.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const an = p.b.firstChild.offsetWidth + 14; p.b.classList.toggle('izq', p.d.lado == 'izq' ? x - an > 4 : x + an > innerWidth - 4); } }
  if (en) for (const s of saltos) { const q = !viaje && N[est].s[s.k]; let ok = false; if (q) { const [x, y, d] = proyectar(q); ok = d && x > 30 && x < innerWidth - 30 && y > 80 && y < innerHeight - 130; if (ok) s.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } s.b.classList.toggle('oculto', !ok); }

  // dibujo: afuera e interior comparten cámara y profundidad, por eso el paso por la ventana no tiene corte
  const igual = ult.p.distanceToSquared(cam.position) < 1e-9 && Math.abs(ult.q.dot(cam.quaternion)) > .99999999 && ult.f == cam.fov; if (!igual) sucio = 2; ult.p.copy(cam.position); ult.q.copy(cam.quaternion); ult.f = cam.fov;
  const dentro = en && zona != 'terraza'; if (!sucio && (dentro || calmo)) return false; if (sucio) sucio--;
  cieloMat.uniforms.s.value = calmo ? 0 : seg; E.ext.userData.cielo.position.copy(cam.position);
  R.clear(); if (zona != 'cocheras') R.render(E.ext, cam); if (zona == 'depto') R.render(E.depto, cam); else if (E[zona]) R.render(E[zona], cam); return true;
}
let previo = 0, lentos = 0; function bucle(h) { const dt = Math.min(.05, (h - previo) / 1000 || .016), real = h - previo; previo = h; const dib = cuadro(dt); if (dib && real > 34 && real < 400) { if (++lentos > 40 && dpr > .9) { dpr = Math.max(.9, dpr * .82); lentos = 0; medir(); } } else lentos = Math.max(0, lentos - .5); requestAnimationFrame(bucle); }

/* ---------- armado por etapas ---------- */
const respiro = () => new Promise(r => setTimeout(r, 30));
(async () => {
  medir(); barra(.1); try { await Promise.race([Promise.all([document.fonts.load('600 40px Montserrat'), document.fonts.load('300 20px Poppins')]), new Promise(r => setTimeout(r, 2500))]); } catch (_) {}
  const pm = new THREE.PMREMGenerator(R); env.cielo = pm.fromScene(crearCielo(), .01, 1, 2000).texture;
  const sala = new THREE.Scene(), bm = (c, k = 1) => new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide }), cj = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); sala.add(q); }; sala.add(new THREE.Mesh(new THREE.BoxGeometry(8, 4, 12), bm('#cdbca4', .62))); cj(6, 3, .1, 0, .2, 5.9, bm('#e6f0ff', 4.2)); cj(5, .1, 7, 0, 1.95, -1, bm('#fff4e0', 1.1)); cj(8, .1, 12, 0, -1.95, 0, bm('#a98f6d', .6)); cj(.1, 1, 2, -3.9, .4, -3, bm('#ffdfae', 1.8)); env.casa = pm.fromScene(sala, .03).texture;
  barra(.25); await respiro(); E.ext = crearEdificio(materiales(env.cielo, .75)); barra(.6, 'Abriendo el departamento'); await respiro();
  E.depto = crearDepto(materiales(env.casa, .62)); barra(.85); await respiro();
  R.shadowMap.needsUpdate = true; cam.position.set(0, 20, 60); R.render(E.ext, cam); R.shadowMap.needsUpdate = true; R.render(E.depto, cam); barra(1); await respiro();
  listo = true; document.body.classList.remove('cargando'); requestAnimationFrame(bucle);
})().catch(e => { console.error(e); $('#c-texto').textContent = 'Algo falló al armar la maqueta. Recargá la página.'; });

window.G = { colocar: k => { if (!en) { scrollTo(0, maxS()); t = ts = 1; activar(); } return colocar(k); }, paso: (n = 1) => { for (let i = 0; i < n; i++) cuadro(.04); }, mirar: (y, x) => { ojo.y = ojo.ty = y; ojo.x = ojo.tx = x; }, ir, entrar, salir, abrir: id => abrir(DATOS.puntos.find(p => p.id == id)), al: k => { scrollTo(0, k * maxS()); t = ts = k; }, R, get estado() { return { t, ts, en, est, zona, viaje: !!viaje, dpr, info: R.info.render }; } };
})();
