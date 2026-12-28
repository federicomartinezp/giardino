/* Hall de planta baja y cocheras del subsuelo. Se construyen recién cuando alguien entra. */
function crearHall(M) {
  const e = new THREE.Scene(), l = new Lote(e, y => .72 + .28 * rampa(0, .5, y)), h = 3.15, x0 = -5.6, x1 = 2.6, z0 = ATRAS + .2, z1 = 4.42;
  luzInterior(e, M, { amb: .36, puntos: [[-1.5, 2.5, 1, '#ffd9a8', .8, 9], [-4.2, 2.3, -2.2, '#ffcf98', .7, 6], [1.2, 2.4, -2.2, '#ffd9a8', .6, 6]] });
  const s = new THREE.DirectionalLight(col('#ffe0b4'), 1.5); s.position.copy(SOL).multiplyScalar(30); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 50 }); s.shadow.bias = -.0006; s.shadow.normalBias = .03; e.add(s);
  l.cuarto(x0, x1, z0, z1, h, { muro: M.pintura, color: '#ddd2c0', piso: M.piedra, colorPiso: '#a89f94', colorTecho: '#e6dfd3', h: { frente: [[-4.8, 1.4, 0, 2.95]] } });
  for (let x = -4.8; x <= 1.5; x += 1.55) l.caja(M.negro, .06, 2.95, .09, x, 0, z1 + .05); l.caja(M.vidrio, 6.2, 2.95, .012, -1.7, 0, z1 + .05); l.caja(M.negro, 6.2, .06, .09, -1.7, 2.92, z1 + .05); for (const x of [-1.85, -1.55]) l.caja(M.metal, .025, 1.1, .05, x, .85, z1 - .03, '#c9a96e');
  // revestimiento de madera y logo
  l.caja(M.madera, .03, h, z1 - z0, x0 + .02, 0, (z0 + z1) / 2, '#8a6242'); for (let z = z0 + .06; z < z1; z += .115) l.caja(M.madera, .05, h, .062, x0 + .06, 0, z, '#d0a273');
  const logo = conDibujo(M, lienzo(1024, 400, 0, 0, (c, w) => { c.fillStyle = '#1c1e2d'; c.fillRect(0, 0, w, 400); c.strokeStyle = '#d3b47c'; for (let i = 0; i < 13; i++) { c.globalAlpha = .3; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, 330 + i * 8 - Math.sin(x * .006 + i * .09) * (30 + i * 3) - Math.sin(x * .013) * 14); c.stroke(); } c.globalAlpha = 1; c.textAlign = 'center'; c.fillStyle = '#f5f1e8'; c.font = '600 92px Montserrat, sans-serif'; try { c.letterSpacing = '16px'; } catch (_) {} c.fillText('GIARDINO', w / 2 + 8, 190); c.font = '300 27px Poppins, sans-serif'; try { c.letterSpacing = '8px'; } catch (_) {} c.fillStyle = '#d3b47c'; c.fillText('DESARROLLOS INMOBILIARIOS', w / 2 + 4, 246); }), .5);
  l.caja(M.luz, 3.5, 1.5, .02, -3, 1.15, z0 + .03, '#e8bd7e'); l.caja(M.negro, 3.42, 1.42, .05, -3, 1.19, z0 + .04); l.plano(logo, 3.4, 1.33, -3, 1.9, z0 + .07);
  l.caja(M.madera, 2.5, 1, .6, -3, 0, -2.2, '#d0a273'); l.caja(M.piedra, 2.7, .06, .76, -3, 1, -2.2, '#f3ede3'); l.caja(M.luz, 2.4, .02, .02, -3, .03, -1.88, '#ffd9a0'); l.cil(M.brillo, .09, .06, .26, -2.1, 1.06, -2.2, '#2c2f3e', 32); mata(l, M, -2.1, 1.3, -2.2, .42, 30, '#7d9560'); libros(l, M, -3.6, 1.06, -2.2, 3); l.apoyo(M, 2.7, .8, -3, -2.2);
  // ascensores
  for (const x of [.25, 1.75]) { l.caja(M.piedra, 1.35, 2.5, .05, x, 0, z0 + .02, '#8c867e'); for (const k of [-.24, .24]) l.caja(M.metal, .47, 2.15, .04, x + k, .02, z0 + .05, '#c6b28c'); l.caja(M.luz, .22, .06, .01, x, 2.3, z0 + .05, '#ffcf8a'); } l.caja(M.metal, .08, .18, .02, 1, 1.05, z0 + .02, '#c9a96e');
  // estar
  l.suave(M.alfombra, 2.6, .018, 3, .008, 1, .003, 1.4); l.en(1.95, 0, 1.4, -PI / 2, () => { sofa(l, M, 2.3, '#4a5063'); almohadon(l, M, .44, -.6, .78, .04, .2, '#c9a96e'); almohadon(l, M, .44, .6, .78, .04, -.2, '#ded5c6'); }); l.cil(M.piedra, .42, .4, .3, .55, 0, 1.4, '#e9e2d6', 48); libros(l, M, .5, .3, 1.4, 3, .4); l.apoyo(M, .9, .9, .55, 1.4, .03);
  for (const [x, z] of [[-5, 3.6], [2.1, 3.6]]) { l.cil(M.pintura, .26, .2, .5, x, 0, z, '#2c2f3e', 36); planta(l, M, x, .46, z, 1.6, 40, .4, '#406a3b'); l.apoyo(M, .6, .6, x, z); }
  for (let i = 0; i < 7; i++) { const y = 2 + (i * .37) % .7; l.cil(M.metal, .003, .003, h - y, -1.6 + Math.cos(i * 2.4) * .5, y, .9 + Math.sin(i * 2.4) * .5, '#c9a96e', 6); l.esf(M.luz, .075, -1.6 + Math.cos(i * 2.4) * .5, y, .9 + Math.sin(i * 2.4) * .5, '#ffe4b8'); }
  l.caja(M.luz, .02, .02, z1 - z0 - .2, x0 + .16, h - .05, (z0 + z1) / 2, '#ffd9a0'); l.cerrar(); return e;
}

function crearCocheras(M) {
  const e = new THREE.Scene(); e.background = col('#1a1c2b'); const Y = -3.6, l = new Lote(e, y => .7 + .3 * rampa(Y, Y + .5, y)), h = 2.9;
  luzInterior(e, M, { amb: .42, cielo: '#eef2fa', suelo: '#8d857b', puntos: [[-7, Y + 2.5, 0, '#fff0da', .6, 11], [0, Y + 2.5, 0, '#fff0da', .6, 11], [7, Y + 2.5, 0, '#fff0da', .6, 11]] });
  const s = new THREE.DirectionalLight(col('#fff3e2'), .55); s.position.set(3, Y + 20, 2); s.target.position.set(0, Y, 0); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 }); s.shadow.radius = 6; s.shadow.normalBias = .04; e.add(s, s.target);
  l.en(0, Y, 0, 0, () => {
    const pulido = M.piedra.clone(); pulido.map = T.hormigon; pulido.roughness = .22; pulido.userData = { sinSombra: 1 };
    l.cuarto(-12, 12, -8, 8, h, { muro: M.hormigon, piso: pulido, colorPiso: '#77756f', color: '#d6d1ca', sinTecho: 1 }); l.add(pulido.clone(), rejilla(24, 16, [], .3), -12, h, -8, PI / 2, 0, 0, { t: '#b9b4ad' });
    // zócalo de color de marca
    for (const [w, d, x, z] of [[24, .02, 0, -7.99], [24, .02, 0, 7.99], [.02, 16, -11.99, 0], [.02, 16, 11.99, 0]]) { l.caja(M.satinado, w, 1.05, d, x, 0, z, '#23263a'); l.caja(M.satinado, w + .005, .035, d + .005, x, 1.05, z, '#c9a96e'); }
    let n = 1; for (const L of [-1, 1]) for (let i = 0; i <= 8; i++) { const x = -10.8 + i * 2.7; l.caja(M.satinado, .09, .004, 5, x, .003, L * 5.5, '#f0ece4'); if (i == 8) continue; const k = n++, m = conDibujo(M, lienzo(256, 128, 0, 0, (c, w, H) => { c.fillStyle = '#23263a'; c.fillRect(0, 0, w, H); c.fillStyle = '#e2c793'; c.font = '500 78px Montserrat, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k).padStart(2, '0'), w / 2, H / 2 + 4); }), .5); l.plano(m, .8, .4, x + 1.35, .72, L * 7.975, L > 0 ? PI : 0); l.suave(M.pintura, 1.7, .1, .16, .03, x + 1.35, 0, L * 7.3, '#c9a96e'); }
    for (const x of [-8.1, -2.7, 2.7, 8.1]) for (const z of [-3, 3]) { l.caja(M.hormigon, .42, h, .42, x, 0, z, '#e9e4dc'); l.caja(M.satinado, .43, 1.05, .43, x, 0, z, '#23263a'); l.caja(M.satinado, .435, .035, .435, x, 1.05, z, '#c9a96e'); }
    for (const z of [-3, 3]) l.caja(M.hormigon, 24, .3, .4, 0, h - .3, z, '#d6d1ca'); for (const x of [-9, -4.5, 0, 4.5, 9]) { l.caja(M.luz, 2.6, .03, .07, x, h - .12, 0, '#fff6e6'); l.caja(M.negro, 2.7, .04, .11, x, h - .09, 0); } for (const z of [-7.9, 7.9]) l.caja(M.luz, 23.6, .02, .03, 0, h - .06, z, '#ffd9a0');
    auto(l, M, -4.05, 0, 5.4, PI / 2, '#3c4a5e'); auto(l, M, 4.05, 0, 5.4, -PI / 2, '#a9acaf'); auto(l, M, 9.45, 0, -5.4, PI / 2, '#cfc6b6'); auto(l, M, -6.75, 0, -5.4, PI / 2, '#d9dadb'); auto(l, M, 1.35, 0, -5.4, -PI / 2, '#8f3a26'); auto(l, M, 6.75, 0, -5.4, PI / 2, '#262b3d'); auto(l, M, -1.35, 0, 5.4, PI / 2, '#efece6'); auto(l, M, 9.45, 0, 5.4, -PI / 2, '#5c6660');
    // bauleras
    for (let i = 0; i < 5; i++) { l.caja(M.madera, .05, 2.2, .95, -11.95, .02, -2 + i, '#cda277'); l.caja(M.negro, .02, .16, .03, -11.91, 1, -1.65 + i); }
    l.caja(M.metal, .04, 2.2, 1.1, 11.96, 0, 0, '#c6b28c'); l.caja(M.luz, .03, .07, .3, 11.95, 2.35, 0, '#ffcf8a'); l.caja(M.piedra, .03, 2.7, 2, 11.975, 0, 0, '#8c867e');
  });
  l.cerrar(); return e;
}
