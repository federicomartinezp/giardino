/* Herramientas: texturas dibujadas, materiales y un "lote" que une muchas piezas en pocas mallas. */
const V3 = THREE.Vector3, PI = Math.PI;
let semilla = 11; const azar = (a = 1, b) => { semilla = (semilla * 16807) % 2147483647; const r = semilla / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const rampa = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const mezcla = (a, b, k) => a + (b - a) * k;
const col = h => new THREE.Color(h).convertSRGBToLinear();
const MOVIL = Math.min(screen.width, screen.height) < 600;

/* ---------- texturas ---------- */
function lienzo(w, h, metrosX, metrosY, dibujo, dato) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; dibujo(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (metrosX) t.repeat.set(1 / metrosX, 1 / metrosY); if (!dato) t.encoding = THREE.sRGBEncoding; return t;
}
const grano = (c, w, h, n, a, max = 2) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${azar() < .5 ? '0,0,0' : '255,255,255'},${azar(a)})`; c.fillRect(azar(w), azar(h), azar(1, max), azar(1, max)); } };
const manchas = (c, w, h, n, a, r) => { for (let i = 0; i < n; i++) { const x = azar(w), y = azar(h), R = azar(r * .3, r), g = c.createRadialGradient(x, y, 0, x, y, R), k = azar() < .5 ? '0,0,0' : '255,255,255'; g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); } };
const vetas = (c, x, y, w, h, n, a) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { const y0 = y + azar(h), am = azar(h * .05), f = azar(1, 3); c.strokeStyle = `rgba(${azar() < .65 ? '88,52,22' : '255,236,205'},${azar(a)})`; c.lineWidth = azar(.5, 2.2); c.beginPath(); for (let u = 0; u <= 24; u++) c.lineTo(x + w * u / 24, y0 + Math.sin(u / 24 * PI * 2 * f + i) * am); c.stroke(); } c.restore(); };

const T = {
  madera: lienzo(1024, 512, 2, 1, (c, w, h) => { c.fillStyle = '#e6d9c8'; c.fillRect(0, 0, w, h); vetas(c, 0, 0, w, h, 260, .15); }),
  porcelanato: lienzo(1024, 1024, 2.4, 2.4, (c, w) => {
    const p = w / 2.4; c.fillStyle = '#b9a88c'; c.fillRect(0, 0, w, w);
    for (let f = 0; f < 8; f++) for (let k = -1; k < 2; k++) { const x = (k * 1.2 + (f % 2) * .6) * p, y = f * .3 * p, l = azar(-5, 5); c.fillStyle = `rgb(${217 + l},${201 + l},${176 + l})`; c.fillRect(x + 1, y + 1, 1.2 * p - 2, .3 * p - 2); vetas(c, x, y, 1.2 * p, .3 * p, 16, .06); }
  }),
  ladrillo: lienzo(1024, 1024, 1.5, 1.5, (c, w) => {
    c.fillStyle = '#b79d88'; c.fillRect(0, 0, w, w); const a = w / 6, h = w / 20;
    for (let f = 0; f < 20; f++) for (let k = -1; k < 6; k++) { const l = azar(-13, 13); c.fillStyle = `rgb(${158 + l},${128 + l},${110 + l})`; c.fillRect(k * a + (f % 2) * a / 2 + 3, f * h + 3, a - 6, h - 6); }
    grano(c, w, w, 9000, .09, 3);
  }),
  hormigon: lienzo(1024, 1024, 4, 4, (c, w) => { c.fillStyle = '#d3cfca'; c.fillRect(0, 0, w, w); manchas(c, w, w, 90, .035, 190); grano(c, w, w, 9000, .05, 2); }),
  tela: lienzo(256, 256, .16, .16, (c, w) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 4) { c.fillStyle = `rgba(0,0,0,${azar(.1)})`; c.fillRect(i, 0, 2, w); c.fillStyle = `rgba(0,0,0,${azar(.1)})`; c.fillRect(0, i, w, 2); } }),
  piedra: lienzo(1024, 1024, 1.8, 1.8, (c, w) => {
    c.fillStyle = '#cfcac2'; c.fillRect(0, 0, w, w); manchas(c, w, w, 120, .05, 200);
    for (let i = 0; i < 16; i++) { let x = azar(w), y = azar(w); c.strokeStyle = `rgba(255,252,245,${azar(.1, .4)})`; c.lineWidth = azar(.6, 2.4); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 14; k++) c.lineTo(x += azar(12, 58), y += azar(-34, 44)); c.stroke(); }
    c.strokeStyle = 'rgba(105,98,90,.5)'; c.lineWidth = 2; for (const y of [0, w / 3, w * 2 / 3]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.beginPath(); c.moveTo(1, 0); c.lineTo(1, w); c.stroke();
  }),
  persiana: lienzo(64, 256, 1, 1, (c, w, h) => { for (let y = 0; y < h; y += 16) { const g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#d8cbb9'); g.addColorStop(.8, '#c6b8a5'); g.addColorStop(1, '#897d6e'); c.fillStyle = g; c.fillRect(0, y, w, 16); } }),
  // cuatro estados de ventana: cortinas abiertas, cerradas, a medias y luz encendida
  ventana: lienzo(2048, 512, 0, 0, (c, w, h) => {
    const k = w / 4; for (let i = 0; i < 4; i++) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, i == 3 ? '#8d7656' : '#3a434f'); g.addColorStop(1, i == 3 ? '#5b4a37' : '#222831'); c.fillStyle = g; c.fillRect(i * k, 0, k, h);
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(i * k + k * .3, h * .62, k * .42, h * .38);
      const cort = (x, a) => { for (let u = 0; u < a; u += 12) { const s = 172 + 40 * Math.sin(u * .22 + i); c.fillStyle = `rgba(${s + 18},${s + 10},${s - 6},.88)`; c.fillRect(i * k + x + u, 0, 12, h); } };
      if (i == 0) { cort(0, k * .18); cort(k * .84, k * .16); } if (i == 1) cort(0, k); if (i == 2) cort(k * .45, k * .55); if (i == 3) { cort(0, k * .14); cort(k * .88, k * .12); }
    }
  }),
  ciudad: lienzo(256, 256, 7, 6, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); for (const x of [26, 154]) for (const y of [36, 164]) { c.fillStyle = '#78879a'; c.fillRect(x, y, 76, 60); c.fillStyle = '#5b687a'; c.fillRect(x, y, 76, 12); } }),
  sombra: lienzo(256, 256, 0, 0, (c, w) => { c.filter = 'blur(26px)'; c.fillStyle = '#000'; c.fillRect(58, 58, 140, 140); }),
  hoja: lienzo(256, 256, 0, 0, (c, w) => { for (let i = 0; i < 46; i++) { const a = azar(PI * 2), r = Math.sqrt(azar()) * 96; c.save(); c.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); c.rotate(azar(PI * 2)); const l = azar(-24, 24); c.fillStyle = `rgb(${112 + l},${138 + l},${72 + l * .6})`; c.beginPath(); c.ellipse(0, 0, 21, 9.5, 0, 0, PI * 2); c.fill(); c.restore(); } }),
  alfombra: lienzo(512, 512, 1, 1, (c, w) => { c.fillStyle = '#d9cfbf'; c.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 5) { c.fillStyle = `rgba(${azar() < .5 ? '110,92,70' : '255,250,240'},${azar(.2)})`; c.fillRect(0, y, w, 3); } grano(c, w, w, 7000, .12, 3); })
};

/* Cada espacio tiene su propio juego de materiales porque su luz ambiente es distinta. */
function materiales(env, fuerza = 1) {
  const m = (color, rug, met, o = {}) => { const { env: e = 1, veta, sinSombra, ...r } = o; const x = new THREE.MeshStandardMaterial({ color: col(color), roughness: rug, metalness: met, envMap: env, envMapIntensity: fuerza * e, vertexColors: true, shadowSide: THREE.DoubleSide, ...r }); x.userData = { veta, sinSombra }; return x; };
  return {
    pintura: m('#ffffff', .85, 0), satinado: m('#ffffff', .38, 0), brillo: m('#ffffff', .1, .05),
    madera: m('#ffffff', .58, 0, { map: T.madera, veta: 1 }), piso: m('#ffffff', .4, 0, { map: T.porcelanato, env: .8 }),
    ladrillo: m('#ffffff', .92, 0, { map: T.ladrillo, bumpMap: T.ladrillo, bumpScale: .012 }), hormigon: m('#ffffff', .86, 0, { map: T.hormigon }),
    piedra: m('#ffffff', .32, 0, { map: T.piedra }), tela: m('#ffffff', .96, 0, { map: T.tela, bumpMap: T.tela, bumpScale: .0015, env: .8 }), alfombra: m('#ffffff', 1, 0, { map: T.alfombra, env: .7 }),
    metal: m('#ffffff', .3, .9), negro: m('#17181c', .42, .3), espejo: m('#f4f6f8', .03, 1, { env: 1.3 }),
    vidrio: m('#a9c9dc', .04, .2, { transparent: true, opacity: .17, depthWrite: false, sinSombra: 1, side: THREE.DoubleSide }),
    baranda: m('#7fa8c9', .05, .35, { transparent: true, opacity: .36, depthWrite: false, sinSombra: 1, side: THREE.DoubleSide }),
    ventana: m('#ffffff', .07, .35, { map: T.ventana, env: 1.2 }), persiana: m('#ffffff', .7, 0, { map: T.persiana }), ciudad: m('#ffffff', .9, 0, { map: T.ciudad }),
    planta: m('#ffffff', .5, 0, { side: THREE.DoubleSide }), cortina: m('#ffffff', .95, 0, { side: THREE.DoubleSide, transparent: true, opacity: .86, sinSombra: 1 }),
    luz: Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), { userData: { sinSombra: 1 } }),
    sombra: Object.assign(new THREE.MeshBasicMaterial({ map: T.sombra, transparent: true, opacity: .5, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 }), { userData: { sinSombra: 1, encima: 1 } })
  };
}
const conDibujo = (M, tex, rug = .8) => { const x = M.pintura.clone(); x.map = tex; x.roughness = rug; x.userData = { sinSombra: 1 }; return x; };

/* ---------- geometrías ---------- */
function redondeada(w, h, d, r, s = 3) {
  r = Math.min(r, w / 2, h / 2, d / 2); const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, N = g.attributes.normal, v = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = v.clone(); v.normalize(); N.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, (w / 2 - r) * Math.sign(q.x) + v.x * r, (h / 2 - r) * Math.sign(q.y) + v.y * r, (d / 2 - r) * Math.sign(q.z) + v.z * r); }
  return g;
}
/* Superficie plana con huecos y oscurecida en los encuentros (sombra de rincón). */
function rejilla(w, h, huecos = [], ao = .34, paso = .22, bordes = [1, 1, 1, 1]) {
  const cortes = (L, k) => { const s = new Set([0, L]); const n = Math.max(1, Math.round(L / paso)); for (let i = 1; i < n; i++) s.add(L * i / n); for (const q of huecos) { s.add(q[k]); s.add(q[k + 1]); } return [...s].filter(x => x >= 0 && x <= L).sort((a, b) => a - b); };
  const X = cortes(w, 0), Y = cortes(h, 2), P = [], C = [], sh = (u, v) => { let k = 1; [u, w - u, v, h - v].forEach((d, i) => { if (bordes[i]) k *= 1 - ao * Math.exp(-Math.max(0, d) / .28); }); return k; };
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
    const a = X[i], b = X[i + 1], c = Y[j], d = Y[j + 1], mx = (a + b) / 2, my = (c + d) / 2; if (b - a < 1e-5 || d - c < 1e-5 || huecos.some(q => mx > q[0] && mx < q[1] && my > q[2] && my < q[3])) continue;
    for (const [u, v] of [[a, c], [b, c], [b, d], [a, c], [b, d], [a, d]]) { P.push(u, v, 0); const k = sh(u, v); C.push(k, k, k); }
  }
  const g = new THREE.BufferGeometry(), N = new Float32Array(P.length); for (let i = 2; i < N.length; i += 3) N[i] = 1;
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
function tubo(pts, r, s = 8, n = 24) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), n, r, s); }

class Lote {
  constructor(padre, ao) { this.padre = padre; this.m = new Map(); this.pila = [new THREE.Matrix4()]; this.ao = ao; }
  en(x, y, z, ry, f, e = 1) { const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry), new V3(e, e, e)); this.pila.push(this.pila[this.pila.length - 1].clone().multiply(m)); f(this); this.pila.pop(); return this; }
  add(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o = {}) {
    if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, c0 = g.attributes.color, uv0 = g.attributes.uv, N = p.count, P = new Float32Array(N * 3), Q = new Float32Array(N * 3), U = new Float32Array(N * 2), C = new Float32Array(N * 3);
    let eje = 0, des = 0; if (mat.userData.veta) { g.computeBoundingBox(); const s = g.boundingBox.getSize(new V3()); eje = s.y > s.x && s.y > s.z ? 1 : s.z > s.x ? 2 : 0; des = azar(7); }
    const M = this.pila[this.pila.length - 1].clone().multiply(new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(1, 1, 1)));
    const NM = new THREE.Matrix3().getNormalMatrix(M), v = new V3(), t = o.t ? col(o.t) : { r: 1, g: 1, b: 1 };
    for (let i = 0; i < N; i++) {
      const a = [p.getX(i), p.getY(i), p.getZ(i)], b = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
      if (o.uv && uv0) { U[2 * i] = mezcla(o.uv[0], o.uv[2], uv0.getX(i)); U[2 * i + 1] = mezcla(o.uv[1], o.uv[3], uv0.getY(i)); }
      else { const k = b[0] > b[1] && b[0] > b[2] ? 0 : b[1] > b[2] ? 1 : 2; let e = k == 0 ? [2, 1] : k == 1 ? [0, 2] : [0, 1]; if (mat.userData.veta && e[1] == eje) e = [e[1], e[0]]; U[2 * i] = a[e[0]] + des; U[2 * i + 1] = a[e[1]] + des * .37; }
      v.set(...a).applyMatrix4(M); v.toArray(P, 3 * i); const s = c0 ? 1 : this.ao ? this.ao(v.y) : 1;
      C[3 * i] = t.r * s * (c0 ? c0.getX(i) : 1); C[3 * i + 1] = t.g * s * (c0 ? c0.getY(i) : 1); C[3 * i + 2] = t.b * s * (c0 ? c0.getZ(i) : 1);
      v.fromBufferAttribute(n, i).applyMatrix3(NM).normalize().toArray(Q, 3 * i);
    }
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push([P, Q, U, C]); return this;
  }
  /* y es siempre la base de la pieza; x y z, su centro */
  caja(mat, w, h, d, x, y, z, t, ry = 0) { return this.add(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, 0, ry, 0, { t }); }
  suave(mat, w, h, d, r, x, y, z, t, ry = 0, rx = 0, rz = 0) { return this.add(mat, redondeada(w, h, d, r), x, y + h / 2, z, rx, ry, rz, { t }); }
  cil(mat, r1, r2, h, x, y, z, t, s = 24, rx = 0, rz = 0) { return this.add(mat, new THREE.CylinderGeometry(r1, r2, h, s), x, y + h / 2, z, rx, 0, rz, { t }); }
  esf(mat, r, x, y, z, t, ey = 1) { const g = new THREE.SphereGeometry(r, 24, 16); g.scale(1, ey, 1); return this.add(mat, g, x, y, z, 0, 0, 0, { t }); }
  plano(mat, w, h, x, y, z, ry = 0, uv = [0, 0, 1, 1], rx = 0, t) { return this.add(mat, new THREE.PlaneGeometry(w, h), x, y, z, rx, ry, 0, { uv, t }); }
  apoyo(M, w, d, x, z, y = .014) { return this.plano(M.sombra, w * 1.75, d * 1.75, x, y, z, 0, [0, 0, 1, 1], -PI / 2, '#241a10'); }
  /* habitación vista desde adentro. huecos: {fondo,frente:[xa,xb,ya,yb]; izq,der:[za,zb,ya,yb]} */
  cuarto(x0, x1, z0, z1, h, o) {
    const w = x1 - x0, d = z1 - z0, H = o.h || {}, f = (l, g) => (l || []).map(g), t = { t: o.color }, mu = o.muro;
    const pared = { fondo: [w, x0, z0, 0, q => q.map((v, i) => i < 2 ? v - x0 : v)], frente: [w, x1, z1, PI, q => [x1 - q[1], x1 - q[0], q[2], q[3]]], izq: [d, x0, z1, PI / 2, q => [z1 - q[1], z1 - q[0], q[2], q[3]]], der: [d, x1, z0, -PI / 2, q => [q[0] - z0, q[1] - z0, q[2], q[3]]] };
    for (const k in pared) { if ((o.sin || []).includes(k)) continue; const [L, x, z, ry, g] = pared[k]; this.add((o.muros || {})[k] || mu, rejilla(L, h, f(H[k], g)), x, 0, z, 0, ry, 0, (o.muros || {})[k] ? {} : t); }
    this.add(o.piso, rejilla(w, d), x0, .002, z1, -PI / 2, 0, 0, { t: o.colorPiso }); if (!o.sinTecho) this.add(o.techo || mu, rejilla(w, d, [], .26), x0, h, z0, PI / 2, 0, 0, { t: o.colorTecho || '#fbf8f2' });
    if (o.zocalo) for (const [L, x, z, ry, k] of [[w, (x0 + x1) / 2, z0 + .008, 0, 'fondo'], [d, x0 + .008, (z0 + z1) / 2, 1, 'izq'], [d, x1 - .008, (z0 + z1) / 2, 1, 'der'], [w, (x0 + x1) / 2, z1 - .008, 0, 'frente']]) if (!H[k]) this.caja(o.zocalo, ry ? .014 : L, .07, ry ? L : .014, x, 0, z, '#f4efe6');
    return this;
  }
  /* marco de una abertura; eje 'x' = la pared corre a lo largo de x */
  marco(mat, eje, a, b, h, c, prof, t, y0 = 0, g = .05) {
    const p = (L, H, u, y) => eje == 'x' ? this.caja(mat, L, H, prof, u, y, c, t) : this.caja(mat, prof, H, L, c, y, u, t);
    p(g, h, a + g / 2, y0); p(g, h, b - g / 2, y0); p(b - a, g, (a + b) / 2, y0 + h - g); if (y0) p(b - a, g, (a + b) / 2, y0); return this;
  }
  cerrar() {
    for (const [mat, l] of this.m) {
      const n = l.reduce((s, q) => s + q[0].length / 3, 0), g = new THREE.BufferGeometry(); ['position', 'normal', 'uv', 'color'].forEach((k, i) => { const e = i == 2 ? 2 : 3, A = new Float32Array(n * e); let o = 0; for (const q of l) { A.set(q[i], o); o += q[i].length; } g.setAttribute(k, new THREE.BufferAttribute(A, e)); });
      const me = new THREE.Mesh(g, mat); me.castShadow = !mat.userData.sinSombra; me.receiveShadow = !mat.isMeshBasicMaterial; if (mat.userData.encima) me.renderOrder = 1; if (mat.transparent && !mat.userData.encima) me.renderOrder = 2; me.matrixAutoUpdate = false; this.padre.add(me);
    } this.m.clear();
  }
}

/* ---------- piezas compartidas ---------- */
function hojaGeo(l, a, curva = .3) { const g = new THREE.PlaneGeometry(a, l, 2, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = Math.min(1, Math.max(0, p.getY(i) / l + .5)), s = Math.pow(Math.max(0, Math.sin(PI * Math.pow(v, .8))), .7); p.setXYZ(i, p.getX(i) * s, v * l * (1 - curva * v * .3), curva * l * v * v + Math.abs(p.getX(i)) * .35 * s); } g.computeVertexNormals(); return g; }
function planta(l, M, x, y, z, alto, n, tam, t = '#3f6b3a') {
  l.add(M.madera, tubo([[0, 0, 0], [.03, alto * .5, .02], [-.02, alto, 0]], .012 + alto * .006, 6, 8), x, y, z, 0, 0, 0, { t: '#8a7a66' });
  for (let i = 0; i < n; i++) { const k = i / n, q = new THREE.Color(t).offsetHSL(azar(-.02, .02), azar(-.05, .05), azar(-.05, .07)); l.add(M.planta, hojaGeo(tam * azar(.75, 1.15), tam * .62), x + Math.sin(i * 2.4) * tam * .16, y + alto * (.25 + .77 * k) + azar(-.04, .04), z + Math.cos(i * 2.4) * tam * .16, azar(.75, 1.35) * (1.1 - k * .6), i * 2.4, 0, { t: '#' + q.getHexString() }); }
}
function mata(l, M, x, y, z, r, n, t = '#5d8a45') { for (let i = 0; i < n; i++) l.add(M.planta, hojaGeo(r * azar(.8, 1.3), r * .32, .6), x, y, z, azar(.05, .95), azar(PI * 2), 0, { t }); }
function autoGeo() {
  const f = (p, w, b) => { const s = new THREE.Shape(); s.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) p[i].length == 2 ? s.lineTo(...p[i]) : s.quadraticCurveTo(...p[i]); const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -(w - 2 * b) / 2); return g; };
  return { cuerpo: f([[-2.05, .34], [-2.12, .62, -2.02, .86], [-1.75, .93, -1.2, .95], [1, .95], [1.7, .9, 2, .72], [2.14, .5, 2.05, .32], [1.72, .3], [1.4, .78, 1.0, .3], [-.98, .3], [-1.36, .78, -1.72, .3]], 1.78, .1), cabina: f([[-1.75, .9], [-1.3, 1.36, -.75, 1.4], [-.1, 1.47, .3, 1.38], [.75, 1.2, 1.15, .9]], 1.5, .14) };
}
let _auto;
function auto(l, M, x, y, z, ry, t) {
  _auto = _auto || autoGeo(); l.en(x, y, z, ry, () => {
    l.add(M.brillo, _auto.cuerpo, 0, 0, 0, 0, 0, 0, { t }); l.add(M.brillo, _auto.cabina, 0, 0, 0, 0, 0, 0, { t: '#1b2027' }); l.suave(M.brillo, 1.3, .06, 1.24, .03, -.25, 1.4, 0, t);
    for (const u of [-1.36, 1.38]) for (const w of [-.78, .78]) { l.cil(M.pintura, .33, .33, .22, u, .22, w, '#15161a', 28, PI / 2); l.cil(M.metal, .2, .2, .235, u, .22, w, '#b9bcc2', 20, PI / 2); }
    for (const w of [-.6, .6]) { l.suave(M.luz, .06, .09, .34, .03, 2.03, .62, w, '#f6f4ea'); l.suave(M.luz, .06, .08, .36, .03, -2.05, .7, w, '#8c2320'); } l.apoyo(M, 3.4, 1.5, 0, 0, .02);
  });
}
