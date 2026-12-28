/* Exterior: edificio, calle, plaza, ciudad y cielo. Medidas en metros; el frente mira a +z. */
const F = 7, ZG = 5.4, ATRAS = -3.85, ALTO = 2.95, PB = 4.2;
const yPiso = n => PB + (n - 1) * ALTO, FY = yPiso(DATOS.pisoDestacado), TECHO = yPiso(DATOS.pisos + 1);
const DEPTO = new V3(2.7, FY, ZG); // origen del departamento
const SOL = new V3(-.42, .52, .74).normalize();

const cieloMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { s: { value: 0 }, sol: { value: SOL } },
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform float s;uniform vec3 sol;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return r;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);
  vec3 c=mix(vec3(.60,.70,.80),vec3(.05,.17,.42),pow(y,.52));
  float so=max(dot(v,sol),0.);c+=vec3(1.,.72,.42)*(pow(so,6.)*.16+pow(so,60.)*.3);
  vec2 q=v.xz/(y+.16)*1.25+vec2(s*.004,0.);float m=fb(q+fb(q*1.6)*.5),k=smoothstep(.52,.78,m)*smoothstep(.015,.2,y);
  float l=fb(q+sol.xz*.12);c=mix(c,mix(vec3(.62,.67,.76),vec3(1.,.97,.93),clamp(.75+(m-l)*3.,0.,1.)),k*.9);
  gl_FragColor=vec4(c,1.);
  #include <encodings_fragment>
  }` });

function crearCielo() { const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), cieloMat)); return e; }

function crearEdificio(M) {
  const e = new THREE.Scene(); e.fog = new THREE.Fog(col('#c3d0dc'), 170, 1250);
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), cieloMat); cielo.renderOrder = -1; e.add(cielo); e.userData.cielo = cielo;
  e.add(new THREE.HemisphereLight(col('#cfe0f2'), col('#a8927a'), .5));
  const s = new THREE.DirectionalLight(col('#ffdfb4'), 2.5), A = 48; s.position.copy(SOL).multiplyScalar(140).add(new V3(0, 18, 14)); s.target.position.set(0, 18, 14); s.castShadow = true;
  s.shadow.mapSize.set(MOVIL ? 2048 : 4096, MOVIL ? 2048 : 4096); Object.assign(s.shadow.camera, { left: -A, right: A, top: A, bottom: -A, near: 10, far: 270 }); s.shadow.bias = -.0004; s.shadow.normalBias = .05; e.add(s, s.target);

  const l = new Lote(e), H = M.hormigon, CL = '#ded9d2', OSC = '#3a3b41';
  const P = DATOS.pisos;
  // laterales, contrafrente y cubierta
  for (const x of [-7.2, 7.2]) { l.caja(H, .4, TECHO + .2, F - ATRAS, x, 0, (F + ATRAS) / 2, CL); for (let n = 1; n <= P + 1; n++) l.caja(H, .43, .05, F - ATRAS + .02, x, yPiso(n) - .16, (F + ATRAS) / 2, '#8f8a84'); }
  const atras = []; for (let n = 1; n <= P; n++) for (const x of [2.4, 5.6, 9.4, 12.4]) atras.push([x - .9, x + .9, yPiso(n) + .95, yPiso(n) + 2.2]);
  l.add(H, rejilla(14.8, TECHO, atras, 0, 9), 7.4, 0, ATRAS, 0, PI, 0, { t: CL });
  for (const q of atras) l.plano(M.ventana, 1.8, 1.25, 7.4 - (q[0] + q[1]) / 2, (q[2] + q[3]) / 2, ATRAS + .1, PI, [.02, 0, .22, 1]);
  l.caja(H, 14.8, .3, F - ATRAS + .3, 0, TECHO - .3, (F + ATRAS) / 2, CL);

  // frente
  const LV = [-1.72, 1.72], huecoL = [];
  for (let n = 1; n <= P; n++) huecoL.push([LV[0] + 2.6, LV[1] + 2.6, yPiso(n) + .72 - PB, yPiso(n) + 2.45 - PB]);
  l.add(M.ladrillo, rejilla(5.2, TECHO - PB + .9, huecoL, 0, 9), -2.6, PB, F + .3, 0, 0, 0, { t: '#c9b5a8' });
  l.add(M.ladrillo, rejilla(F + .3 - ZG, TECHO - PB + .9, [], 0, 9), 2.6, PB, F + .3, 0, PI / 2, 0, { t: '#c9b5a8' });
  l.add(M.ladrillo, rejilla(F + .3 - ZG, TECHO - PB + .9, [], 0, 9), -2.6, PB, ZG, 0, -PI / 2, 0, { t: '#c9b5a8' });
  for (let n = 1; n <= P; n++) {
    const y = yPiso(n), propio = n == DATOS.pisoDestacado;
    // ventana de la columna central
    l.marco(H, 'x', LV[0] - .1, LV[1] + .1, 1.93, F + .24, .34, '#e3ddd5', y + .62, .1);
    const b = [.62, 1, .8, .45, 1, .72][(n * 5) % 6] * 1.73; l.plano(M.persiana, 3.44, b, 0, y + 2.45 - b / 2, F + .17, 0, [0, 0, 3.44, b]);
    if (b < 1.7) l.plano(M.ventana, 3.44, 1.73 - b, 0, y + .72 + (1.73 - b) / 2, F + .14, 0, [.02, 0, .23, .5]);
    for (const L of [-1, 1]) {
      const cx = L * 4.8, mio = propio && L > 0;
      l.caja(H, 4.4, .26, F - ZG + .02, cx, y - .26, (F + ZG) / 2, CL); l.caja(H, .26, ALTO - .26, F - ZG, L * 2.73, y, (F + ZG) / 2, '#e2dcd5');
      if (mio) { l.add(H, rejilla(4.2, ALTO - .26, [[.2, 4, 0, 2.38]], 0, 9), 2.75, y, ZG + .1, 0, 0, 0, { t: CL }); continue; }
      l.add(H, rejilla(4.2, ALTO - .26, [[.35, 3.95, 0, 2.38]], 0, 9), cx - 2.1, y, ZG + .01, 0, 0, 0, { t: CL });
      const v = (n * 7 + (L > 0 ? 3 : 0)) % 9, k = [0, 2, 1, 0, 3, 2, 0, 1, 2][v] / 4; l.plano(M.ventana, 3.6, 2.38, cx, y + 1.19, ZG - .03, 0, [k + .004, 0, k + .246, 1]);
      for (const x of [-1.78, -.6, .6, 1.78]) l.caja(M.negro, .05, 2.38, .07, cx + x, y, ZG); l.caja(M.negro, 3.6, .05, .07, cx, y + 2.33, ZG);
      l.caja(M.baranda, 4.12, 1.02, .025, cx + L * .1, y + .04, F - .08); l.caja(M.negro, 4.12, .035, .05, cx + L * .1, y + 1.06, F - .08);
      if (v % 3 == 0) { l.suave(M.tela, .62, .4, .62, .1, cx + 1, y + .02, F - .75, '#cfc6b8'); l.suave(M.tela, .62, .5, .16, .07, cx + 1, y + .3, F - 1.02, '#cfc6b8'); }
      if (v % 4 == 1 || v == 6) { l.cil(M.pintura, .2, .15, .42, cx - 1.4, y, F - .45, '#8a8078'); mata(l, M, cx - 1.4, y + .4, F - .45, .55, 22); }
    }
  }
  // alero con el cartel
  l.caja(H, 15.4, .95, F + 2 - ATRAS, 0, PB - .98, (F + 2 + ATRAS) / 2, '#e9e4dd'); l.caja(M.negro, 14.9, .03, 6, 0, PB - 1.0, F - 1.1);
  for (let x = -6; x <= 6; x += 2) for (const z of [F + 1, F - 1]) l.cil(M.luz, .07, .07, .012, x, PB - 1.02, z, '#ffe9c4', 14);
  const cartel = lienzo(1024, 160, 0, 0, (c, w, h) => { c.font = '600 118px Montserrat, "Century Gothic", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; try { c.letterSpacing = '10px'; } catch (_) {} c.fillStyle = '#fff'; c.fillText(DATOS.cartel, w / 2, h / 2 + 6); });
  for (const [dz, dx, t] of [[.012, .025, '#8f8983'], [.03, 0, '#1b1c21']]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.3, .67), new THREE.MeshStandardMaterial({ map: cartel, color: col(t), transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -dz * 60 })); m.position.set(4.4 + dx, PB - .5 - dx, F + 2 + dz); m.renderOrder = 3; e.add(m); }
  // planta baja: hall vidriado y portón
  const zp = F - 2.5; l.add(H, rejilla(14, PB - 1, [[2.2, 8.4, 0, 2.95], [9.4, 13.4, 0, 2.7]], 0, 9), -7, 0, zp, 0, 0, 0, { t: '#8d8781' });
  l.plano(M.ventana, 6.2, 2.95, -1.7, 1.475, zp - .04, 0, [.77, .02, .98, 1]); for (let x = -4.8; x <= 1.5; x += 1.55) l.caja(M.negro, .06, 2.95, .09, x, 0, zp);
  for (let y = .05; y < 2.7; y += .13) l.caja(M.madera, 4, .1, .05, 4.4, y, zp - .02, '#b98f66');
  for (const x of [-6.6, 6.6]) l.caja(H, .7, PB - .98, .7, x, 0, F + .6, '#e2dcd5');
  for (const x of [-6, 2.2]) { l.caja(H, 1.5, .5, .7, x, 0, F + 1.3, '#cbc5bd'); for (let i = -1; i < 2; i++) mata(l, M, x + i * .42, .45, F + 1.3, .55, 34, '#66874c'); }

  // terraza
  const yt = TECHO; l.caja(M.piso, 14, .04, F - ATRAS - .2, 0, yt, (F + ATRAS) / 2, '#a0968a');
  for (const x of [-7.25, 7.25]) l.caja(H, .3, 1, F - ATRAS, x, yt, (F + ATRAS) / 2, CL); l.caja(H, 14.8, 1, .3, 0, yt, ATRAS + .15, CL); l.caja(H, 14.8, .35, .35, 0, yt, F - .15, CL); l.caja(M.baranda, 14.2, .75, .03, 0, yt + .35, F - .15);
  l.caja(H, 5, 3.1, 3.4, -4.4, yt, ATRAS + 2, '#d9d3cb'); l.plano(M.ventana, 4.2, 2.3, -4.4, yt + 1.25, ATRAS + 3.72, 0, [.76, 0, .99, 1]); l.caja(H, 5.5, .22, 4.4, -4.4, yt + 3.1, ATRAS + 2.3, '#55565c');
  for (const x of [.2, 6.4]) for (const z of [-2.6, 1.9]) l.caja(M.negro, .12, 2.7, .12, x, yt, z); for (const z of [-2.6, 1.9]) l.caja(M.negro, 6.5, .16, .12, 3.3, yt + 2.7, z); for (let x = .1; x < 6.6; x += .32) l.caja(M.madera, .07, .15, 5, x, yt + 2.86, -.35, '#a5825f');
  l.en(3.3, yt + .04, -.5, 0, () => { l.caja(M.madera, 2.6, .06, 1, 0, .7, 0); for (const x of [-1.1, 1.1]) l.caja(M.negro, .06, .7, .8, x, 0, 0); for (const x of [-.85, 0, .85]) for (const k of [-1, 1]) silla(l, M, x, k * .82, k > 0 ? PI : 0); mata(l, M, 0, .78, 0, .28, 22); });
  for (const x of [-5.4, -3.6, -1.8]) l.en(x, yt + .04, 3.7, 0, () => { l.caja(M.madera, .7, .07, 1.9, 0, .26, 0); for (const z of [-.8, .8]) l.caja(M.negro, .6, .26, .05, 0, 0, z); l.suave(M.tela, .66, .1, 1.35, .05, 0, .33, .25, '#efe9df'); l.suave(M.tela, .66, .1, .75, .05, 0, .5, -.68, '#efe9df', 0, .75); l.apoyo(M, .8, 2, 0, 0); });
  for (const [x, z, h] of [[-6.5, 5.6, 1.5], [6.4, 5.4, 1.3], [6.4, 3.4, 1.1], [-.7, 5.9, 1]]) { l.caja(H, .8, .6, .8, x, yt, z, '#b9b2a9'); for (let i = 0; i < 3; i++) mata(l, M, x + azar(-.2, .2), yt + .55, z + azar(-.2, .2), h * .8, 30, ['#6f8c52', '#85995f', '#5c7d49'][i]); }

  // vecino de ladrillo, como en la referencia
  const vec = []; for (let i = 0; i < 7; i++) for (let n = 0; n < 6; n++) vec.push([1.2 + i * 2.3, 2.5 + i * 2.3, 4 + n * 2.9, 5.6 + n * 2.9]);
  l.add(M.ladrillo, rejilla(17.4, 22.2, vec, 0, 40), -28.5, 0, -3.5, 0, 0, 0, { t: '#8f8079' }); for (const q of vec) l.plano(M.ventana, 1.3, 1.6, -28.5 + (q[0] + q[1]) / 2, (q[2] + q[3]) / 2, -3.68, 0, [[.02, .27, .52][Math.floor(azar(3))], 0, 0, 1].map((v, i, a) => i == 2 ? a[0] + .2 : v)); l.caja(M.ladrillo, 17.4, 22.2, 15, -19.8, 0, -11.3, '#8f8079'); l.caja(H, 17.8, .5, 15.6, -19.8, 22.2, -11, '#cfc8c0');
  l.caja(M.pintura, 13, 8.5, 12, 14.4, 0, -3, '#ddd3c5'); l.caja(H, 13.3, .3, 12.4, 14.4, 8.5, -3); for (const x of [10.6, 14.4, 18.2]) for (const y of [1, 5]) l.plano(M.ventana, 2.2, 1.9, x, y + 1, 3.02, 0, [.27, 0, .47, 1]);

  // calle, veredas y plaza
  l.caja(M.pintura, 2600, .1, 2600, 0, -.22, 0, '#a99f90');
  const calle = '#6d6c6d'; l.caja(M.pintura, 1000, .04, 11, 0, -.1, 21, calle); for (let x = -140; x < 140; x += 6) l.caja(M.pintura, 2.4, .005, .13, x, -.06, 21, '#e9e4da');
  l.caja(M.piedra, 110, .12, 24, 0, -.12, 3.4, '#efe9e0');
  l.caja(M.piedra, 112, .12, 4, 0, -.12, 28.6, '#efe9e0'); l.caja(M.planta, 112, .1, 84, 0, -.12, 72.5, '#7f9a5c'); for (const a of [.5, -.5]) l.caja(M.piedra, 3, .02, 100, 0, -.02, 72, '#e8dfcf', a);
  // ciudad
  for (let i = -5; i <= 5; i++) for (let j = -6; j <= 4; j++) {
    const X = i * 124, Z = -45.5 + j * 111 + 111; if (!(i == 0 && (j == 0))) l.caja(M.pintura, 110, .1, 97, X, -.13, Z, '#cbc2b4'); if (i == 0 && j == 0) continue;
    for (let a = 0; a < 6; a++) for (let b = 0; b < 5; b++) { const x = X - 45 + a * 18 + azar(-2, 2), z = Z - 38 + b * 19 + azar(-2, 2); if (Math.abs(x) < 34 && z > -18 && z < 118) continue; if (azar() < .1) continue;
      const alta = azar() < .075 && z < -25, h = alta ? azar(17, 40) : azar(3.2, 8), w = alta ? azar(11, 15) : azar(10, 17), t = ['#d6ccbd', '#cdbda8', '#c2ab92', '#ddd6cb', '#b8947a', '#c3bcb2'][Math.floor(azar(6))]; const dd = azar(10, 16); l.caja(h > 5 ? M.ciudad : M.pintura, w, h, dd, x, 0, z, t); l.caja(M.pintura, w + .3, .35, dd + .3, x, h, z, '#c4bbae'); if (!alta && azar() < .4) l.caja(M.pintura, w * .5, 1.4, 5, x + 1, h, z, '#ada295'); }
  }
  // río y horizonte
  l.caja(M.satinado, 2600, .1, 75, 0, -.05, 640, '#86aabd');
  for (const [z, w, al, t, inv] of [[-760, 2800, 92, '#c98f63', 0], [900, 2800, 34, '#b3a283', 1]]) { const g = new THREE.PlaneGeometry(w, 420, 160, 26); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), q = (p.getZ(i) + 210) / 420, k = inv ? q : 1 - q, on = Math.sin(x * .011) * .16 + Math.sin(x * .037 + 2) * .07 + Math.sin(x * .09) * .03; p.setY(i, rampa(.12 + on, .5 + on, k) * al * (1 + Math.sin(x * .006) * .12)); } g.computeVertexNormals(); l.add(M.pintura, g, 0, -1, z, 0, 0, 0, { t }); }
  auto(l, M, -13, -.06, 17.3, 0, '#e9e7e2'); auto(l, M, 12.5, -.06, 17.3, 0, '#2b3245'); auto(l, M, -28, -.06, 24, PI, '#8f2f27'); auto(l, M, 26, -.06, 24, PI, '#c9ccd0');
  for (const x of [-29.5, -13, 13.6, 30.5]) { l.cil(M.negro, .05, .08, 6, x, 0, 14.6); l.caja(M.negro, .12, .08, 1.5, x, 6, 15.1); l.caja(M.luz, .1, .02, .5, x, 5.98, 15.5, '#fff1d4'); }
  l.cerrar();

  // árboles con hojas recortadas
  const tr = new Lote(new THREE.Group()), hm = new THREE.MeshStandardMaterial({ map: T.hoja, alphaTest: .5, side: THREE.DoubleSide, roughness: .8, vertexColors: true }); hm.userData = {}; hm.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  const bola = [[0, 5.3, 0, 1.7], [1.3, 4.6, .4, 1.25], [-1.2, 4.8, -.5, 1.3], [.2, 4.5, 1.2, 1.15], [-.3, 4.7, -1.3, 1.2], [.4, 6.3, -.2, 1.1]];
  const N = MOVIL ? 260 : 620; for (let i = 0; i < N; i++) { const u = azar(-1, 1), a = azar(PI * 2), r = Math.cbrt(azar(.25, 1)), q = Math.sqrt(1 - u * u), d = new V3(q * Math.cos(a), u, q * Math.sin(a)), B = bola[i % 6], g = new THREE.PlaneGeometry(.95, .95); const nn = g.attributes.normal; g.rotateX(azar(PI)); g.rotateY(azar(PI)); for (let k = 0; k < 4; k++) nn.setXYZ(k, d.x, d.y * .8 + .3, d.z); const s = Math.min(1, .3 + .5 * r + u * .1 + (B[1] - 4.5) * .12); tr.add(hm, g, B[0] + d.x * r * B[3], B[1] + d.y * r * B[3], B[2] + d.z * r * B[3], 0, 0, 0, { uv: [0, 0, 1, 1], t: '#' + new THREE.Color(s, s, s * .92).getHexString() }); }
  tr.cerrar(); const copa = tr.padre.children[0].geometry, prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: T.hoja, alphaTest: .5, side: THREE.DoubleSide });
  const sitios = []; for (const x of [-34, -25, -16.5, -9.5, 10, 17, 26, 35, 44]) sitios.push([x, 13.2, azar(.8, 1.12)]); for (let i = 0; i < 90; i++) { const x = azar(-54, 54), z = azar(45, 112); if (Math.hypot(x, z) < 84) continue; sitios.push([x, z, azar(.9, 1.6)]); }
  const inst = (g, m, ls, f, som) => { const I = new THREE.InstancedMesh(g, m, ls.length), o = new THREE.Object3D(); ls.forEach((q, i) => { f(o, q); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.castShadow = som; I.receiveShadow = som; I.frustumCulled = false; e.add(I); return I; };
  inst(copa, hm, sitios, (o, q) => { o.position.set(q[0], 0, q[1]); o.rotation.y = q[0] * 3; o.scale.setScalar(q[2]); }, true).customDepthMaterial = prof;
  const tg = new THREE.CylinderGeometry(.09, .16, 4.4, 8); tg.translate(0, 2.2, 0); inst(tg, new THREE.MeshStandardMaterial({ color: col('#7a6653'), roughness: 1 }), sitios, (o, q) => { o.position.set(q[0], 0, q[1]); o.scale.setScalar(q[2]); }, true);
  // arbolado lejano y álamos
  const lej = []; for (let i = 0; i < 1500; i++) { const x = azar(-600, 600), z = azar(-600, 560); if (Math.abs(x) < 62 && z > -40 && z < 122) continue; lej.push([x, z, 0]); } for (let i = 0; i < 420; i++) lej.push([azar(-1000, 1000), azar(585, 598) + (i % 2) * 90, 1]); for (let i = 0; i < 36; i++) lej.push([-60 + (i % 2) * 120, 32 + i * 2.4, 1]);
  const ig = new THREE.IcosahedronGeometry(1, 2), ip = ig.attributes.position; for (let i = 0; i < ip.count; i++) { const k = 1 + .16 * Math.sin(ip.getX(i) * 7) * Math.cos(ip.getY(i) * 6 + ip.getZ(i) * 5); ip.setXYZ(i, ip.getX(i) * k, ip.getY(i) * k, ip.getZ(i) * k); } ig.computeVertexNormals();
  const L = inst(ig, new THREE.MeshStandardMaterial({ roughness: 1 }), lej, (o, q) => { const s = azar(1.6, 3.2); o.position.set(q[0], q[2] ? s * 2.6 : s + 1, q[1]); o.scale.set(q[2] ? s * .55 : s, q[2] ? s * 2.7 : s, q[2] ? s * .55 : s); }, false); lej.forEach((q, i) => L.setColorAt(i, col(['#6d8450', '#7d9058', '#5e7748', '#8b9660'][i % 4])));
  return e;
}
function silla(l, M, x, z, ry, t = '#e9e3d8') {
  l.en(x, 0, z, ry, () => { l.suave(M.tela, .46, .07, .44, .03, 0, .43, 0, t); for (const a of [-.2, .2]) for (const b of [-.18, .2]) l.cil(M.negro, .011, .011, .45, a, 0, b, undefined, 8); l.add(M.negro, tubo([[-.24, .45, .1], [-.25, .74, .06], [-.2, .77, -.2], [0, .78, -.26], [.2, .77, -.2], [.25, .74, .06], [.24, .45, .1]], .012, 6, 40)); l.suave(M.tela, .4, .17, .05, .024, 0, .62, -.24, t); l.apoyo(M, .5, .5, 0, 0); });
}
