/* Interior del departamento. Coordenadas locales: x hacia la derecha entrando desde el balcón, z negativo hacia adentro. */
function luzInterior(e, M, o) {
  e.add(new THREE.HemisphereLight(col(o.cielo || '#fff6ea'), col(o.suelo || '#e0d0ba'), o.amb || .6));
  for (const [x, y, z, c, i, d] of o.puntos) { const p = new THREE.PointLight(col(c), i, d, 1.6); p.position.set(x, y, z); e.add(p); }
}
const cuadro = (l, M, tex, w, h, x, y, z, ry, marco = '#a47c55') => l.en(x, y, z, ry, () => { l.caja(M.madera, w + .06, h + .06, .03, 0, -h / 2 - .03, 0, marco); l.caja(M.pintura, w, h, .034, 0, -h / 2, 0, '#f4efe6'); l.plano(tex, w * .97, h * .97, 0, 0, .019); });
function cortina(l, M, w, h, x, y, z, ry, t = '#f4efe6') { const g = new THREE.PlaneGeometry(w, h, 90, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), k = p.getY(i) / h + .5; p.setZ(i, Math.sin(u * 44) * .045 * (1.1 - k * .35) + Math.sin(u * 17 + 1) * .02); } g.computeVertexNormals(); l.add(M.cortina, g, x, y + h / 2, z, 0, ry, 0, { t }); }
function sofa(l, M, w, t) {
  l.suave(M.tela, w, .3, .94, .05, 0, .1, 0, t); for (const s of [-1, 1]) l.suave(M.tela, .2, .52, .94, .07, s * (w / 2 - .1), .1, 0, t); l.suave(M.tela, w - .1, .72, .22, .09, 0, .1, -.38, t);
  const a = (w - .42) / 2; for (const s of [-1, 1]) { l.suave(M.tela, a - .01, .19, .72, .07, s * a / 2, .39, .1, t); l.suave(M.tela, a - .02, .46, .22, .1, s * a / 2, .54, -.2, t, 0, -.2); }
  l.apoyo(M, w, 1, 0, 0);
}
const almohadon = (l, M, a, x, y, z, ry, t, rx = -.35) => { const g = redondeada(a, a, .17, .08, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.abs(p.getX(i) / a * 2), v = Math.abs(p.getY(i) / a * 2); p.setZ(i, p.getZ(i) * (1.15 - .75 * Math.pow(Math.max(u, v), 3))); } g.computeVertexNormals(); l.add(M.tela, g, x, y, z, rx, ry, 0, { t }); };
const libros = (l, M, x, y, z, n, ry = 0) => { let h = y; for (let i = 0; i < n; i++) { const a = azar(.02, .035); l.caja(M.satinado, .24 - i * .012, a, .17, x, h, z, ['#e9e2d4', '#2b2c36', '#c0683f', '#8d8f86', '#d8c39d'][(i + n) % 5], ry + azar(-.12, .12)); h += a; } return h; };
function cama(l, M, w, t, manta) {
  l.suave(M.madera, w + .08, .22, 2.04, .03, 0, .06, 0, '#e8d2b3'); l.suave(M.tela, w, .24, 1.98, .09, 0, .26, 0, '#f6f2ea'); l.suave(M.tela, w + .1, .2, 1.4, .08, 0, .36, .33, t); l.suave(M.tela, w + .12, .07, .3, .03, 0, .52, -.32, '#fbf8f2'); l.suave(M.tela, w + .15, .2, .55, .07, 0, .385, .7, manta);
  const n = w > 1.2 ? 2 : 1; for (let i = 0; i < n; i++) { const x = n == 1 ? 0 : (i - .5) * w * .5; l.suave(M.tela, .66, .17, .42, .08, x, .5, -.72, '#fdfbf6', 0, -.35); almohadon(l, M, .42, x, .72, -.55, 0, i ? '#c9bba6' : '#b9c0b4', -.55); } l.apoyo(M, w + .1, 2.1, 0, 0);
}

function crearDepto(M) {
  const e = new THREE.Scene(), l = new Lote(e, y => .7 + .3 * rampa(-.05, .5, y - FY)), o = DEPTO;
  luzInterior(e, M, { amb: .46, puntos: [[o.x + 2.3, FY + 1.7, o.z - 4.75, '#ffd3a0', .55, 6], [o.x + 2.2, FY + 2.1, o.z - 7.6, '#ffe2bd', .5, 6], [o.x - 1.1, FY + 2.1, o.z - 5.2, '#ffdfb8', .75, 4.2], [o.x - 3.7, FY + 2.2, o.z - 3.35, '#ffd9ab', .35, 4], [o.x - 3.7, FY + 1.9, o.z - 6.4, '#ffe6c8', .5, 6]] });
  const s = new THREE.DirectionalLight(col('#ffcf97'), 2.9); s.target.position.set(o.x, FY, o.z - 3); s.position.set(-.34, .36, .87).normalize().multiplyScalar(30).add(s.target.position); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 50 }); s.shadow.bias = -.0006; s.shadow.normalBias = .025; s.shadow.radius = 2; e.add(s, s.target);

  const BL = '#efe8dc', h = 2.62, MD = '#cfa67c', W = '#f5f1e9';
  const arte1 = conDibujo(M, lienzo(512, 768, 0, 0, (c, w, H) => { c.fillStyle = '#efe7d8'; c.fillRect(0, 0, w, H); for (let i = 0; i < 11; i++) { const x = azar(30, 330), y = azar(30, 600), a = azar(90, 220), b = azar(80, 220); c.strokeStyle = '#cdbfa8'; c.lineWidth = 7; c.strokeRect(x, y, a, b); c.strokeStyle = '#fbf6ec'; c.lineWidth = 3; c.strokeRect(x - 4, y - 4, a, b); } grano(c, w, H, 5000, .05, 3); }));
  const arte2 = conDibujo(M, lienzo(512, 768, 0, 0, (c, w, H) => { c.fillStyle = '#f1e9da'; c.fillRect(0, 0, w, H); c.save(); c.beginPath(); c.rect(36, 36, w - 72, H - 150); c.clip(); for (let i = 0; i < 150; i++) { c.save(); c.translate(azar(w), azar(H)); c.rotate(azar(6.3)); c.fillStyle = ['#5f6f55', '#7d8a68', '#39495a', '#a9a07c'][i % 4]; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(18, 0, 0, 30); c.quadraticCurveTo(-18, 0, 0, -30); c.fill(); c.restore(); } for (let i = 0; i < 46; i++) { const x = azar(w), y = azar(H), r = azar(9, 20); for (let k = 0; k < 6; k++) { c.fillStyle = i % 3 ? '#b9502f' : '#d99a5b'; c.beginPath(); c.arc(x + Math.cos(k * 1.05) * r * .7, y + Math.sin(k * 1.05) * r * .7, r * .55, 0, 7); c.fill(); } c.fillStyle = '#f1dfb9'; c.beginPath(); c.arc(x, y, r * .35, 0, 7); c.fill(); } c.restore(); c.fillStyle = '#4b4a46'; c.textAlign = 'center'; c.font = '26px Montserrat, sans-serif'; c.fillText('Giardino', w / 2, H - 58); }));
  const arte3 = conDibujo(M, lienzo(768, 512, 0, 0, (c, w, H) => { c.fillStyle = '#ece2d0'; c.fillRect(0, 0, w, H); const g = [['#d8b98f', 250], ['#c08a5f', 320], ['#8f6a52', 390], ['#3b4256', 450]]; c.fillStyle = '#d98b54'; c.beginPath(); c.arc(520, 170, 62, 0, 7); c.fill(); g.forEach(([t, y], i) => { c.fillStyle = t; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * .008 + i * 1.7) * 34 + Math.sin(x * .021 + i) * 10); c.lineTo(w, H); c.fill(); }); grano(c, w, H, 6000, .07, 3); }));

  l.en(o.x, FY, o.z, 0, () => {
    // ---- cajas de los ambientes
    l.cuarto(0, 4.2, -9, 0, h, { muro: M.pintura, color: BL, piso: M.piso, zocalo: M.satinado, h: { frente: [[.3, 3.95, 0, 2.38]], izq: [[-3.8, -2.9, 0, 2.12]], fondo: [[1.0, 2.9, .98, 1.6]] } });
    l.cuarto(-5.2, -.12, -3.9, -2.82, h, { muro: M.pintura, color: BL, piso: M.piso, h: { der: [[-3.8, -2.9, 0, 2.12]], frente: [[-4.9, -4.0, 0, 2.12]], fondo: [[-1.6, -.75, 0, 2.12], [-4.8, -3.95, 0, 2.12]] } });
    l.cuarto(-5.2, -.12, -2.7, 1.55, h, { muro: M.pintura, color: BL, piso: M.madera, zocalo: M.satinado, h: { fondo: [[-4.9, -4.0, 0, 2.12]], frente: [[-4.42, -.98, .72, 2.45]] } });
    l.cuarto(-2.1, -.12, -6.6, -4.02, h, { muro: M.piedra, piso: M.piedra, techo: M.pintura, h: { frente: [[-1.6, -.75, 0, 2.12]] } });
    l.cuarto(-5.2, -2.22, -9, -4.02, h, { muro: M.pintura, color: '#efe9dd', piso: M.madera, zocalo: M.satinado, h: { frente: [[-4.8, -3.95, 0, 2.12]], fondo: [[-4.6, -2.8, .95, 2.2]] } });
    l.marco(M.madera, 'z', -3.84, -2.86, 2.16, -.06, .17, MD).marco(M.madera, 'x', -4.94, -3.96, 2.16, -2.76, .17, MD).marco(M.madera, 'x', -1.64, -.71, 2.16, -3.96, .17, MD).marco(M.madera, 'x', -4.84, -3.91, 2.16, -3.96, .17, MD);
    const hoja = (x, z, ry) => l.en(x, 0, z, ry, () => { l.caja(M.madera, .82, 2.08, .04, 0, .01, 0, MD); l.cil(M.negro, .012, .012, .12, .33, 1, .05, undefined, 10, 0, PI / 2); });
    hoja(-5.0, -2.25, PI / 2); hoja(-4.9, -4.48, PI / 2);

    // ---- balcón y ventanal
    l.add(M.piso, rejilla(4.15, 1.62, [], .2), .14, .012, 1.62, -PI / 2, 0, 0, { t: '#cfc4b4' }); l.add(M.pintura, rejilla(4.3, 1.7, [], .2), 0, 2.66, 0, PI / 2, 0, 0, { t: '#efeae2' });
    l.marco(M.negro, 'x', .3, 3.95, 2.38, .02, .1); for (const [a, b] of [[.35, 1.05], [2.95, 3.9]]) { l.caja(M.vidrio, b - a, 2.3, .012, (a + b) / 2, .04, .02); for (const x of [a, b]) l.caja(M.negro, .045, 2.34, .06, x, .02, .02); }
    l.caja(M.baranda, 4.12, 1.02, .025, 2.2, .04, 1.5); l.caja(M.negro, 4.12, .035, .05, 2.2, 1.06, 1.5);
    cortina(l, M, .75, 2.5, .42, .05, -.16, 0); cortina(l, M, .8, 2.5, 3.72, .05, -.16, 0); l.caja(M.negro, 4.1, .025, .025, 2.1, 2.55, -.16);
    for (const [x, r] of [[3.2, -2.5], [3.85, -2.75]]) if (x < 3.5) l.en(x, .01, .75, r, () => { l.suave(M.madera, .62, .05, .6, .02, 0, .3, 0, MD); l.suave(M.tela, .56, .11, .54, .05, 0, .35, 0, '#e4dccf'); l.suave(M.tela, .56, .46, .11, .05, 0, .42, -.24, '#e4dccf', 0, -.22); for (const a of [-.28, .28]) for (const b of [-.26, .26]) l.cil(M.negro, .013, .013, .5, a, 0, b, undefined, 8); l.apoyo(M, .7, .7, 0, 0, .02); });
    l.cil(M.negro, .2, .2, .02, 2.45, .46, 1.05); l.cil(M.negro, .012, .012, .46, 2.45, 0, 1.05); l.cil(M.brillo, .035, .028, .07, 2.45, .48, 1.05, '#f4f0e8');
    l.suave(M.hormigon, .34, .42, .34, .03, .5, .01, 1.15, '#a9a299'); mata(l, M, .5, .42, 1.15, .6, 46, '#6c8a50'); l.suave(M.hormigon, .28, .3, .28, .03, .5, .01, .7, '#c6beb3'); mata(l, M, .5, .3, .7, .36, 34, '#8c9c66');

    // ---- living
    l.caja(M.negro, .045, .95, 1.66, .06, 1.12, -1.95); l.add(M.satinado, new THREE.PlaneGeometry(1.62, .91), .0835, 1.595, -1.95, 0, PI / 2, 0, { t: '#0b0c10' });
    l.caja(M.madera, .42, .2, 2.5, .22, .56, -1.95, '#ecd2ad'); l.caja(M.satinado, .38, .36, 1.75, .2, .2, -2.32, W); for (const z of [-2.9, -2.32, -1.74]) l.caja(M.pintura, .004, .35, .006, .392, .205, z, '#9d9688');
    l.cil(M.pintura, .08, .07, .3, .24, .76, -.95, '#b9b2a8', 32); l.cil(M.satinado, .06, .045, .09, .25, .76, -1.25, '#efe9df'); mata(l, M, .25, .84, -1.25, .17, 26, '#5e9a45'); l.caja(M.negro, .02, .24, .18, .14, .76, -2.45); l.plano(arte1, .15, .2, .152, .88, -2.45, PI / 2); const yl = libros(l, M, .23, .76, -2.95, 4, PI / 2); l.cil(M.pintura, .07, .055, .1, .23, yl, -2.95, '#8b867d'); mata(l, M, .23, yl + .09, -2.95, .2, 30, '#4d7a44');
    l.suave(M.alfombra, 2.5, .018, 2.9, .008, 2, .003, -2.35);
    l.en(3.7, 0, -2.15, -PI / 2, () => { sofa(l, M, 2.45, '#c9c4bc'); almohadon(l, M, .46, -.72, .8, .02, .25, '#d8d3ca'); almohadon(l, M, .44, .68, .78, .04, -.3, '#cdbfaa'); almohadon(l, M, .4, .32, .75, .12, .1, '#b96a44'); });
    cuadro(l, M, arte1, .84, 1.22, 4.18, 1.72, -1.6, -PI / 2); cuadro(l, M, arte2, .84, 1.22, 4.18, 1.72, -2.62, -PI / 2);
    const mesita = (x, z, r, y) => { l.cil(M.madera, r, r * .97, .035, x, y, z, '#a87a50', 48); l.add(M.madera, new THREE.TorusGeometry(r, .018, 10, 56), x, y + .035, z, PI / 2, 0, 0, { t: '#9a6c44' }); for (let i = 0; i < 4; i++) l.cil(M.negro, .009, .009, y, x + Math.cos(i * PI / 2 + .6) * r * .86, 0, z + Math.sin(i * PI / 2 + .6) * r * .86, undefined, 8); l.apoyo(M, r * 1.8, r * 1.8, x, z, .03); };
    mesita(1.95, -2.05, .43, .38); mesita(2.2, -2.62, .3, .29); const ym = libros(l, M, 1.9, .42, -2.05, 3, .1); l.cil(M.brillo, .07, .04, .03, 1.94, ym, -2.03, '#e9d9b8'); l.cil(M.brillo, .032, .026, .06, 2.17, .42, -1.93, '#f7f3ea'); l.cil(M.satinado, .05, .06, .14, 2.2, .33, -2.62, '#8b6f55');
    l.en(1.75, 0, -3.5, .1, () => { const t = '#b0502f', m = '#8e5f38'; l.suave(M.tela, .62, .16, .64, .06, 0, .3, .04, t); l.suave(M.tela, .62, .56, .15, .06, 0, .42, -.27, t, 0, -.2); for (const s of [-1, 1]) { l.add(M.madera, tubo([[s * .36, 0, .32], [s * .36, .3, .33], [s * .36, .56, .32]], .02, 8, 8), 0, 0, 0, 0, 0, 0, { t: m }); l.add(M.madera, tubo([[s * .36, 0, -.42], [s * .36, .4, -.34], [s * .36, .88, -.44]], .02, 8, 12), 0, 0, 0, 0, 0, 0, { t: m }); l.suave(M.madera, .06, .03, .78, .014, s * .36, .55, -.02, m); l.caja(M.madera, .03, .05, .74, s * .36, .27, -.03, m); } l.caja(M.madera, .7, .05, .03, 0, .27, .33, m); l.caja(M.madera, .7, .05, .03, 0, .82, -.42, m); l.apoyo(M, .8, .8, 0, 0, .03); });
    l.cil(M.pintura, .2, .15, .34, 3.72, 0, -4.05, '#d8d1c6', 36); planta(l, M, 3.72, .3, -4.05, 1.65, 44, .34, '#3b6636'); l.apoyo(M, .5, .5, 3.72, -4.05);

    // ---- comedor
    l.cil(M.madera, .6, .58, .035, 2.25, .72, -4.85, '#b48658', 64); l.cil(M.madera, .05, .05, .7, 2.25, .03, -4.85, '#a9713f'); l.cil(M.madera, .26, .3, .03, 2.25, 0, -4.85, '#a9713f', 40); for (const [x, z, r] of [[1.42, -4.6, 1.35], [3.05, -4.55, -1.3], [1.8, -5.55, .3], [2.85, -5.5, -.4]]) silla(l, M, x, z, r); l.apoyo(M, 1.3, 1.3, 2.25, -4.85); l.cil(M.brillo, .13, .07, .06, 2.25, .757, -4.85, '#cbbfae', 40);
    l.esf(M.vidrio, .27, 2.25, 1.72, -4.85, '#cfd2d6', .8); l.esf(M.luz, .06, 2.25, 1.74, -4.85, '#ffe2b4'); l.cil(M.negro, .05, .05, .05, 2.25, 1.92, -4.85); l.cil(M.negro, .004, .004, .68, 2.25, 1.95, -4.85, undefined, 6);

    // ---- cocina
    l.caja(M.satinado, 2.5, .86, .55, 2.95, .04, -6.35, W); l.caja(M.piedra, 2.62, .035, .82, 2.9, .9, -6.25, '#e9e4db'); l.caja(M.madera, .05, .9, .82, 1.57, 0, -6.25, '#d9ad7c'); l.caja(M.madera, 2.62, .04, .82, 2.9, .862, -6.25, '#d9ad7c');
    for (const x of [2.15, 2.85, 3.55]) { l.en(x, 0, -5.78, PI, () => { l.suave(M.tela, .4, .07, .38, .03, 0, .62, 0, '#9b948a'); l.suave(M.tela, .38, .2, .05, .024, 0, .76, -.18, '#9b948a'); for (const a of [-.17, .17]) for (const b of [-.16, .16]) l.cil(M.negro, .011, .011, .64, a, 0, b, undefined, 8); l.caja(M.negro, .34, .015, .015, 0, .24, .16); l.apoyo(M, .4, .4, 0, 0); }); }
    for (const x of [2.1, 2.85, 3.6]) { l.cil(M.negro, .035, .04, .26, x, 1.68, -6.3); l.cil(M.negro, .003, .003, .68, x, 1.94, -6.3, undefined, 6); l.cil(M.luz, .028, .028, .006, x, 1.676, -6.3, '#ffe6bd', 14); }
    l.caja(M.pintura, 3.45, .08, .52, 1.75, 0, -8.72, '#4b4a49'); for (let i = 0; i < 5; i++) { const x = .03 + i * .69; l.caja(M.satinado, .682, .76, .58, x + .345, .09, -8.7, W); l.caja(M.madera, .682, .03, .02, x + .345, .855, -8.415, '#caa072'); }
    l.caja(M.piedra, 3.47, .035, .63, 1.74, .885, -8.68, '#5a5a5e'); l.add(M.piedra, rejilla(3.47, .62, [[1.0, 2.9, .06, .62]], .15), 0, .92, -8.985, 0, 0, 0, { t: '#cfc8bd' });
    l.marco(M.negro, 'x', .98, 2.92, .66, -8.99, .08, undefined, .96, .035); l.caja(M.negro, .035, .62, .08, 1.55, .98, -8.99); l.caja(M.vidrio, 1.9, .6, .01, 1.95, .98, -8.99);
    l.caja(M.satinado, .96, .8, .36, .49, 1.62, -8.8, W); l.caja(M.madera, .9, .04, .37, .49, 1.6, -8.8, MD); l.caja(M.negro, .5, .28, .3, .5, 1.27, -8.82); l.plano(M.brillo, .36, .2, .46, 1.41, -8.668, 0, [0, 0, 1, 1], 0, '#23242a');
    for (let i = 0; i < 3; i++) l.caja(M.satinado, .645, .78, .36, 1.3 + i * .65, 1.64, -8.8, W); l.caja(M.luz, 1.9, .012, .02, 1.95, 1.628, -8.68, '#ffe3b5');
    l.caja(M.metal, .56, .06, .48, 3.2, 1.62, -8.74, '#d2d4d6'); l.caja(M.metal, .26, .95, .26, 3.2, 1.67, -8.84, '#d2d4d6'); l.caja(M.brillo, .56, .008, .48, 3.2, .92, -8.68, '#0e0f12'); for (const a of [-.14, .14]) for (const b of [-.11, .11]) l.add(M.metal, new THREE.TorusGeometry(.065, .003, 6, 30), 3.2 + a, .93, -8.68 + b, PI / 2, 0, 0, { t: '#77787c' });
    l.caja(M.metal, .5, .012, .38, 1.95, .915, -8.68, '#9ea1a5'); l.add(M.metal, tubo([[0, 0, 0], [0, .3, 0], [0, .37, .07], [0, .34, .16], [0, .28, .17]], .011, 10, 30), 1.95, .92, -8.88, 0, 0, 0, { t: '#c9ccd0' });
    l.caja(M.metal, .7, 1.86, .64, 3.84, .02, -8.67, '#b9bcc0'); l.caja(M.negro, .69, .008, .01, 3.84, 1.2, -8.346); for (const y of [.55, 1.3]) l.caja(M.metal, .02, .48, .03, 3.56, y, -8.33, '#dfe1e3'); l.caja(M.satinado, .72, .54, .6, 3.84, 1.9, -8.69, W);
    l.cil(M.madera, .055, .05, .13, .3, .92, -8.7, '#a9713f'); for (let i = 0; i < 5; i++) l.cil(M.madera, .006, .009, .26, .3 + azar(-.03, .03), .95, -8.7 + azar(-.03, .03), '#c99b68', 8, azar(-.2, .2), azar(-.2, .2)); l.suave(M.madera, .26, .36, .02, .009, .68, .92, -8.93, '#b98555', 0, -.14); l.cil(M.brillo, .15, .08, .07, 2.4, .935, -6.25, '#e9e3d8', 40); for (const [a, b] of [[0, 0], [.07, .03], [-.06, .04], [0, -.07]]) l.esf(M.satinado, .042, 2.4 + a, 1.0, -6.25 + b, '#d28a2e');

    // ---- dormitorio principal
    l.caja(M.madera, .03, 1.25, 3.3, -.14, .12, -.55, '#d6ae82'); for (let z = -2.15; z < 1.1; z += .11) l.caja(M.madera, .02, 1.25, .07, -.165, .12, z, '#dcb78d');
    l.suave(M.alfombra, 2.5, .018, 2.6, .008, -1.7, .003, -.55); l.en(-1.22, 0, -.55, -PI / 2, () => cama(l, M, 1.62, '#ede6da', '#b9744e'));
    for (const z of [-1.78, .68]) { l.caja(M.madera, .4, .3, .46, -.36, .16, z, MD); l.caja(M.pintura, .004, .01, .42, -.562, .3, z, '#7b6650'); l.cil(M.negro, .004, .004, 1.4, -.36, 1.22, z, undefined, 6); l.cil(M.pintura, .05, .1, .16, -.36, 1.08, z, '#efe6d6', 28); l.esf(M.luz, .04, -.36, 1.09, z, '#ffdca8'); } libros(l, M, -.36, .46, .68, 2, 1.4); l.cil(M.vidrio, .035, .03, .1, -.33, .46, -1.72);
    for (let i = 0; i < 5; i++) { const z = -1.05 + i * .54; l.caja(M.satinado, .55, 2.5, .532, -4.92, .06, z, i % 2 ? W : '#f0eadf'); l.caja(M.madera, .02, .5, .02, -4.635, .95, z + (i % 2 ? -.22 : .22), MD); }
    l.marco(M.negro, 'x', -4.42, -.98, 1.73, 1.62, .08, undefined, .72, .045); l.caja(M.negro, .045, 1.7, .07, -2.7, .73, 1.62); l.caja(M.vidrio, 3.4, 1.68, .01, -2.7, .74, 1.62); cortina(l, M, .8, 2.5, -4.2, .05, 1.42, 0); cortina(l, M, .7, 2.5, -.62, .05, 1.42, 0); l.caja(M.negro, 4.2, .025, .025, -2.6, 2.55, 1.42);
    cuadro(l, M, arte3, 1.25, .8, -1.75, 1.62, -2.68, 0); l.en(-3.7, 0, .95, 2.5, () => { l.suave(M.tela, .66, .2, .62, .09, 0, .26, 0, '#cbb99e'); l.suave(M.tela, .7, .5, .18, .08, 0, .36, -.26, '#cbb99e', 0, -.18); for (const a of [-.24, .24]) for (const b of [-.22, .22]) l.cil(M.madera, .018, .012, .28, a, 0, b, '#a9713f', 10); almohadon(l, M, .36, 0, .62, -.08, 0, '#f2ece1'); l.apoyo(M, .75, .75, 0, 0); });
    l.cil(M.pintura, .16, .12, .3, -.5, 0, 1.12, '#c9bfae', 30); planta(l, M, -.5, .26, 1.12, .85, 20, .3, '#4d7443');

    // ---- baño
    l.caja(M.madera, .46, .26, 1.25, -1.86, .56, -5.1, '#d2a67a'); l.caja(M.piedra, .48, .03, 1.29, -1.86, .82, -5.1, '#f4efe7'); l.suave(M.brillo, .34, .12, .48, .055, -1.85, .85, -5.1, '#fbfaf7'); l.add(M.negro, tubo([[0, 0, 0], [0, .2, 0], [.05, .24, 0], [.13, .22, 0]], .011, 10, 24), -2.04, .85, -5.1);
    l.cil(M.espejo, .4, .4, .012, -2.085, 1.56, -5.1, undefined, 64, 0, PI / 2); l.add(M.negro, new THREE.TorusGeometry(.405, .012, 10, 72), -2.08, 1.566, -5.1, 0, PI / 2); for (const z of [-5.68, -4.52]) { l.cil(M.luz, .028, .028, .36, -2.03, 1.4, z, '#ffeacb'); l.cil(M.metal, .034, .034, .03, -2.03, 1.38, z, '#c9a96e'); l.cil(M.metal, .034, .034, .03, -2.03, 1.75, z, '#c9a96e'); }
    l.suave(M.tela, .28, .08, .2, .03, -1.86, .6, -4.7 + .9, '#f4f0e8'); l.cil(M.brillo, .03, .03, .15, -1.95, .85, -4.68, '#8a5a34'); mata(l, M, -1.95, .9, -5.58, .16, 20, '#6b8d53'); l.cil(M.pintura, .045, .035, .08, -1.95, .85, -5.58, '#cfc6b9');
    l.en(-.42, 0, -5.15, -PI / 2, () => { l.suave(M.brillo, .36, .34, .52, .12, 0, .08, .05, '#fbfaf7'); l.suave(M.brillo, .37, .035, .47, .016, 0, .42, .06, '#ffffff'); l.suave(M.brillo, .38, .4, .17, .04, 0, .4, -.2, '#fbfaf7'); l.apoyo(M, .4, .55, 0, .05); });
    l.caja(M.vidrio, 1.16, 2.05, .012, -.71, .02, -5.72); l.caja(M.negro, .025, 2.05, .025, -1.29, .02, -5.72); l.caja(M.negro, 1.96, .025, .025, -1.11, 2.07, -5.72); l.caja(M.negro, .7, .004, .07, -1.11, .008, -6.3); l.cil(M.negro, .14, .14, .015, -1.11, 2.12, -6.18, undefined, 40); l.cil(M.negro, .012, .012, .42, -1.11, 2.12, -6.38, undefined, 10, PI / 2); l.cil(M.negro, .012, .012, 1.1, -1.11, 1.05, -6.56); l.caja(M.negro, .16, .16, .02, -1.11, 1.02, -6.58); l.caja(M.madera, .5, .03, .12, -.45, 1.1, -6.52, '#caa072'); for (const [x, t] of [[-.6, '#3a3b41'], [-.5, '#b9744e'], [-.38, '#efe9df']]) l.cil(M.satinado, .028, .028, .15, x, 1.13, -6.52, t);
    l.caja(M.negro, .015, .015, .5, -.15, 1.35, -4.75 + .2); l.suave(M.tela, .04, .62, .4, .018, -.165, .76, -4.55, '#d9cbb7');

    // ---- segundo dormitorio
    l.suave(M.alfombra, 1.6, .018, 2.2, .008, -3.6, .003, -6.9, '#e6dfd3'); l.en(-4.68, 0, -7.1, 0, () => cama(l, M, .92, '#dfe0da', '#6f7f78')); l.caja(M.madera, .98, .95, .04, -4.68, .1, -8.16, '#d6ae82');
    l.caja(M.madera, 1.75, .04, .58, -3.18, .74, -8.68, '#dcb78d'); for (const x of [-4.0, -2.36]) l.caja(M.negro, .04, .74, .5, x, 0, -8.68); l.caja(M.negro, .5, .015, .34, -3.2, .78, -8.64); l.en(-3.2, .79, -8.78, 0, () => l.add(M.negro, new THREE.BoxGeometry(.5, .33, .012), 0, .16, 0, -.2)); l.add(M.brillo, new THREE.PlaneGeometry(.47, .29), -3.2, .955, -8.771, -.2, 0, 0, { t: '#39435a' });
    l.en(-3.2, 0, -8.0, PI, () => silla(l, M, 0, 0, 0, '#c9bfae')); l.cil(M.negro, .07, .08, .02, -2.5, .78, -8.75); l.add(M.negro, tubo([[0, 0, 0], [0, .32, 0], [-.16, .46, .05]], .009, 8, 20), -2.5, .79, -8.75); l.cil(M.negro, .03, .075, .1, -2.68, 1.18, -8.7, undefined, 24);
    l.marco(M.negro, 'x', -4.6, -2.8, 1.25, -9.03, .1, undefined, .95, .045); l.caja(M.vidrio, 1.75, 1.2, .01, -3.7, .97, -9.03); cortina(l, M, .5, 1.75, -4.72, .8, -8.92, 0, '#e9e2d5'); 
    for (let i = 0; i < 3; i++) l.caja(M.satinado, .5, 2.4, .62, -2.49, .06, -4.95 - i * .63, i % 2 ? W : '#ece5d8'); for (let i = 0; i < 3; i++) l.caja(M.madera, .015, .4, .015, -2.747, 1, -4.72 - i * .63, MD);
    for (const y of [1.35, 1.75]) { l.caja(M.madera, .2, .03, 1.1, -5.09, y, -5.75, MD); libros(l, M, -5.09, y + .03, -5.45, 3, PI / 2); } l.cil(M.pintura, .05, .04, .09, -5.09, 1.78, -6.05, '#b9744e'); mata(l, M, -5.09, 1.86, -6.05, .18, 22, '#6b8d53'); cuadro(l, M, arte1, .5, .68, -5.18, 1.62, -7.2, PI / 2);
    // luces embutidas
    for (const [x, z] of [[-1.2, -3.35], [-3.4, -3.35], [-1.1, -4.7], [-1.1, -6.2], [-3.7, -5.6], [1.2, -7.5], [3, -7.5]]) l.cil(M.luz, .045, .045, .006, x, h - .007, z, '#ffeccb', 20);
  });
  l.cerrar(); return e;
}
