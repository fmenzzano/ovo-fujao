// Bichos, chefes e personagem feitos de blocos. Cada peça vira uma malha só, com cor por vértice.
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const FORMAS = { b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.ConeGeometry(1, 1, 10), l: new THREE.CylinderGeometry(1, 1, 1, 14), s: new THREE.IcosahedronGeometry(1, 2), p: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2) };
for (const k in FORMAS) if (FORMAS[k].index) FORMAS[k] = FORMAS[k].toNonIndexed();
const peca = f => (w, h, d, x, y, z, cor, rx = 0, ry = 0, rz = 0) => ({ f, w, h, d, x, y, z, cor, rx, ry, rz });
const B = peca('b'), C = peca('c'), L = peca('l'), S = peca('s'), PL = peca('p');
// caixa com cantos chanfrados e normais suaves, para o visual de brinquedo
const caixas = {};
function caixa(w, h, d) {
  const k = w.toFixed(3) + h.toFixed(3) + d.toFixed(3); if (caixas[k]) return caixas[k];
  const r = Math.min(.16, .24 * Math.min(w, h, d)), a = [w / 2 - r, h / 2 - r, d / 2 - r], pos = [], nor = [], vert = (s, e) => ({ p: s.map((v, i) => v * a[i] + (i === e ? v * r : 0)), n: s.map((v, i) => i === e ? v : 0) });
  const tri = (x, y, z) => { const u = y.p.map((v, i) => v - x.p[i]), t = z.p.map((v, i) => v - x.p[i]), c = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], q = c.reduce((s, v, i) => s + v * (x.n[i] + y.n[i] + z.n[i]), 0); for (const v of q < 0 ? [x, z, y] : [x, y, z]) { pos.push(...v.p); nor.push(...v.n); } };
  const quad = (p, q, s, t) => { tri(p, q, s); tri(p, s, t); }, S2 = [-1, 1], em = (e, se, f, sf, g, sg) => { const s = []; s[e] = se; s[f] = sf; s[g] = sg; return s; };
  for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, g = (e + 2) % 3;
    for (const s of S2) quad(vert(em(e, s, f, -1, g, -1), e), vert(em(e, s, f, 1, g, -1), e), vert(em(e, s, f, 1, g, 1), e), vert(em(e, s, f, -1, g, 1), e));
    for (const s of S2) for (const t of S2) quad(vert(em(e, s, f, t, g, -1), e), vert(em(e, s, f, t, g, 1), e), vert(em(e, s, f, t, g, 1), f), vert(em(e, s, f, t, g, -1), f)); }
  for (const x of S2) for (const y of S2) for (const z of S2) tri(vert([x, y, z], 0), vert([x, y, z], 1), vert([x, y, z], 2));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return caixas[k] = g;
}
function geo(ps, fino = .06) {
  const redonda = p => p.f === 'b' && Math.min(p.w, p.h, p.d) >= fino, forma = p => redonda(p) ? caixa(p.w, p.h, p.d) : FORMAS[p.f];
  let n = 0; for (const p of ps) n += forma(p).attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cor = new Float32Array(n * 3);
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), um = new THREE.Vector3(), p0 = new THREE.Vector3(); let o = 0;
  for (const p of ps) {
    m.compose(p0.set(p.x, p.y, p.z), q.setFromEuler(e.set(p.rx, p.ry, p.rz)), redonda(p) ? um.set(1, 1, 1) : um.set(p.w, p.h, p.d)); nm.getNormalMatrix(m); c.set(p.cor).convertSRGBToLinear();
    const g = forma(p).attributes;
    for (let i = 0; i < g.position.count; i++, o += 3) {
      v.fromBufferAttribute(g.position, i).applyMatrix4(m).toArray(pos, o); v.fromBufferAttribute(g.normal, i).applyMatrix3(nm).normalize().toArray(nor, o); cor[o] = c.r; cor[o + 1] = c.g; cor[o + 2] = c.b;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); return g;
}
function malha(ps, x = 0, y = 0, z = 0, fino) { const m = new THREE.Mesh(geo(ps, fino), MAT); m.position.set(x, y, z); m.castShadow = true; return m; }
const PRETO = '#1c1826', OLHO = '#ffffff';
const olhos = (x, y, z, t = .1) => [-1, 1].flatMap(s => [B(t, t * 1.5, .05, s * x, y, z, PRETO), B(t * .4, t * .5, .06, s * x + t * .2, y + t * .35, z + .01, OLHO)]);
const ambos = f => [-1, 1].flatMap(f);

// monta um grupo com partes animáveis: pernaA, pernaB, asas
function montar(corpo, pernas = [[], []], asas) {
  const g = new THREE.Group(), c = new THREE.Group(); g.add(c); c.add(malha(corpo)); g.userData.corpo = c;
  g.userData.pernas = pernas.filter(p => p.length).map(p => { const m = malha(p, 0, p.eixo || .45, 0); g.add(m); return m; });
  if (asas) g.userData.asas = ambos(s => { const m = malha(asas(s), 0, asas.y, asas.z || 0); m.scale.x = 1; c.add(m); m.userData.s = s; return [m]; });
  return g;
}
function animarBicho(g, t, correndo) {
  const u = g.userData, a = correndo ? Math.sin(t * 14) * .75 : 0; u.pernas.forEach((p, i) => { p.rotation.x = i ? -a : a; });
  u.corpo.position.y = correndo ? Math.abs(Math.sin(t * 14)) * .09 : Math.sin(t * 2.4) * .025;
  if (u.asas) u.asas.forEach(m => { m.rotation.z = m.userData.s * (correndo ? .35 + Math.sin(t * 16) * .5 : .1 + Math.sin(t * 3) * .1); });
}
const perna = (l, eixo) => { l.eixo = eixo; return l; };
const CONSTRUIR = {
  quad(o) {
    const h = o.baixo ? .32 : .5, w = o.gordo ? .95 : .7, a = o.gordo ? .8 : .58, y = h + a / 2, cy = y + (o.baixo ? .12 : .42), cz = .72;
    const p = [B(w, a, 1.15, 0, y, 0, o.c), B(w * .8, .1, 1, 0, h - .01, 0, o.c2), B(.66, .58, .56, 0, cy, cz, o.c), ...olhos(.19, cy + .08, cz + .29)];
    if (o.bocao) p.push(B(.5, .22, .7, 0, cy - .14, cz + .55, o.c), B(.46, .08, .66, 0, cy - .28, cz + .5, o.c2), ...ambos(s => [C(.05, .12, .05, s * .18, cy - .27, cz + .8, '#fff', Math.PI)]));
    else if (o.tromba) p.push(B(.2, .24, .24, 0, cy - .08, cz + .36, o.c), B(.17, .5, .17, 0, cy - .36, cz + .46, o.c), ...ambos(s => [B(.07, .07, .3, s * .2, cy - .2, cz + .4, '#fff')]));
    else if (o.bicoQ) p.push(C(.16, .36, .16, 0, cy - .08, cz + .42, o.bicoQ, Math.PI / 2));
    else p.push(B(.36, .24, .18, 0, cy - .13, cz + .34, o.c2), B(.14, .09, .06, 0, cy - .05, cz + .44, PRETO));
    if (o.presa) p.push(...ambos(s => [C(.05, .2, .05, s * .2, cy - .1, cz + .42, '#fff')]));
    const or = { ponta: s => [C(.14, .3, .1, s * .21, cy + .4, cz, o.c), C(.08, .18, .08, s * .21, cy + .38, cz + .05, o.c2)], longa: s => [B(.16, .62, .1, s * .18, cy + .56, cz - .05, o.c, -.15, 0, s * -.12), B(.08, .46, .04, s * .18, cy + .56, cz + .02, o.c2, -.15, 0, s * -.12)], redonda: s => [S(.13, .13, .08, s * .27, cy + .3, cz, o.c), S(.07, .07, .05, s * .27, cy + .3, cz + .06, o.c2)], caida: s => [B(.12, .34, .22, s * .39, cy + .06, cz - .02, o.mancha || o.c2 === '#fff0d8' ? '#7a4a22' : o.c, 0, 0, s * .2)], aba: s => [B(.5, .56, .09, s * .54, cy + .06, cz - .12, o.c, 0, s * .4), B(.34, .38, .05, s * .55, cy + .06, cz - .06, o.c2, 0, s * .4)] }[o.orelha];
    if (or) p.push(...ambos(or));
    const zc = -.6; ({ fina: () => p.push(B(.09, .09, .5, 0, y + .22, zc - .16, o.c, .6), B(.14, .14, .14, 0, y + .36, zc - .38, o.c2)), longa: () => p.push(B(.17, .17, .6, 0, y + .05, zc - .26, o.c, .2), B(.12, .12, .4, 0, y + .22, zc - .68, o.c, .7)), bola: () => p.push(S(.16, .16, .16, 0, y + .14, zc - .08, o.c2)), felpuda: () => p.push(B(.28, .34, .5, 0, y + .24, zc - .2, o.crina || o.c, .7), B(.24, .28, .26, 0, y + .5, zc - .44, o.crina || o.c2, .7)) }[o.cauda] || (() => {}))();
    if (o.casco) p.push(S(.62, .5, .72, 0, y + .22, -.04, o.casco), S(.34, .28, .4, 0, y + .5, -.04, '#5fae62'));
    if (o.corcova) p.push(S(.3, .36, .26, 0, y + .36, .22, o.c), S(.3, .36, .26, 0, y + .36, -.28, o.c));
    if (o.mancha) p.push(...[[.36, .1, .25], [.36, -.08, -.2], [.2, .3, .1], [-.36, .02, .1], [-.36, .14, -.35], [-.14, .3, -.3]].map(([x, yy, z]) => Math.abs(x) > .3 ? B(.04, .22, .26, Math.sign(x) * w / 2, y + yy, z, o.mancha) : B(.26, .04, .24, x, y + a / 2, z, o.mancha)));
    if (o.listra) p.push(...[-.35, -.05, .25].map(z => B(w + .03, a * .6, .1, 0, y + a * .22, z, o.listra)), B(.68, .1, .1, 0, cy + .26, cz + .05, o.listra));
    if (o.chifre) p.push(...ambos(s => [C(.07, .28, .07, s * .22, cy + .4, cz - .12, o.chifre, -.3, 0, s * -.35)]));
    if (o.galhada) p.push(...ambos(s => [B(.07, .5, .07, s * .22, cy + .5, cz - .1, '#7a4d28', 0, 0, s * -.35), B(.06, .26, .06, s * .4, cy + .62, cz - .1, '#7a4d28', 0, 0, s * -1)]));
    if (o.crina) p.push(B(.16, .62, .3, 0, cy + .12, cz - .36, o.crina), B(.2, .16, .34, 0, cy + .36, cz - .02, o.crina));
    if (o.unicornio) p.push(C(.08, .46, .08, 0, cy + .54, cz + .16, '#ffc21f', .35));
    if (o.antena) p.push(B(.04, .3, .04, 0, cy + .42, cz, '#59616f'), S(.08, .08, .08, 0, cy + .6, cz, o.antena));
    if (o.coroa) p.push(...COROA(0, cy + .36, cz, .22));
    if (o.branquia) p.push(...ambos(s => [-.2, .02, .24].map(k => B(.32, .08, .06, s * .46, cy + k, cz - .12, o.branquia, 0, 0, s * k * 2))));
    const px = w / 2 - .12, lg = [[-px, .38], [px, -.38], [px, .38], [-px, -.38]].map(([x, z]) => B(.2, h, .22, x, -h / 2, z, o.casco ? o.c : o.c2 === '#ffffff' || o.gordo ? o.c : o.c2));
    let asas; if (o.asa) { asas = s => [B(.9, .06, .5, s * .5, 0, 0, o.asa), B(.5, .05, .36, s * 1.05, 0, -.12, o.asa)]; asas.y = y + a / 2; }
    return montar(p, [perna(lg.slice(0, 2), h), perna(lg.slice(2), h)], asas);
  },
  ave(o) {
    const p = [B(.62, .66, .72, 0, .66, 0, o.c), B(.5, .48, .48, 0, 1.14, .22, o.c), ...olhos(.15, 1.2, .47), C(.12, .28, .12, 0, 1.08, .58, o.bico, Math.PI / 2), B(.44, .3, .16, 0, .86, -.42, o.c2, -.5)];
    if (o.crista) p.push(B(.1, .16, .34, 0, 1.44, .2, o.c2), B(.1, .12, .12, 0, 1.54, .28, o.c2), B(.1, .16, .06, 0, .92, .48, o.c2)); if (o.barriga) p.push(B(.46, .52, .06, 0, .62, .37, o.c2), B(.36, .26, .05, 0, 1.08, .47, o.c2), ...olhos(.13, 1.16, .5));
    const asas = s => [B(.12, .44, .52, s * .06, -.2, 0, o.barriga ? o.c : o.c2)]; asas.y = .86; const a2 = s => asas(s).map(q => ({ ...q, x: s * .37 })); a2.y = .86;
    return montar(p, [perna([B(.09, .34, .09, -.16, -.17, 0, o.bico), B(.18, .06, .26, -.16, -.32, .06, o.bico)], .35), perna([B(.09, .34, .09, .16, -.17, 0, o.bico), B(.18, .06, .26, .16, -.32, .06, o.bico)], .35)], a2);
  },
  peixe(o) {
    const p = [B(.72, .62, 1.25, 0, .5, 0, o.c), B(.6, .12, 1.15, 0, .2, .02, o.c2), B(.52, .4, .3, 0, .46, .72, o.c), B(.34, .16, .26, 0, .38, .92, o.c2), ...olhos(.27, .6, .77, .09), C(.1, .4, .26, 0, .96, -.05, o.c, -.4), B(.36, .26, .4, 0, .54, -.76, o.c, .3), B(.84, .09, .32, 0, .68, -1.02, o.c, .3)];
    const asas = s => [B(.5, .08, .3, s * .55, 0, 0, o.c)]; asas.y = .3; asas.z = .2; return montar(p, [[], []], asas);
  },
  cobra: o => montar([B(.36, .3, .5, -.2, .16, -.9, o.c), B(.36, .3, .5, .15, .16, -.55, o.c2), B(.38, .32, .5, -.15, .17, -.2, o.c), B(.38, .34, .5, .1, .18, .15, o.c2), B(.34, .8, .34, 0, .5, .45, o.c, .15), B(.5, .34, .56, 0, 1, .6, o.c), ...olhos(.16, 1.06, .89), B(.06, .02, .26, 0, .9, 1, '#e8303a')]),
  siri: o => montar([B(1.05, .42, .72, 0, .5, 0, o.c), B(.8, .1, .6, 0, .27, 0, o.c2), ...ambos(s => [B(.07, .26, .07, s * .22, .8, .26, o.c), B(.2, .2, .2, s * .22, .98, .26, '#fff'), B(.1, .12, .06, s * .22, .98, .37, PRETO), B(.16, .16, .42, s * .62, .56, .36, o.c, 0, s * .4), B(.36, .32, .16, s * .74, .62, .66, o.c), B(.12, .3, .16, s * .62, .8, .74, o.c), B(.12, .3, .16, s * .86, .8, .74, o.c)])], [0, 1].map(k => perna(ambos(s => [B(.36, .1, .1, s * .66, -.12, k ? -.05 : -.3, o.c, 0, 0, s * -.6), B(.09, .3, .09, s * .8, -.24, k ? -.05 : -.3, o.c)]), .42))),
  sapo: o => montar([B(1, .52, .9, 0, .42, 0, o.c), B(.86, .14, .8, 0, .2, .04, o.c2), B(.94, .34, .5, 0, .66, .34, o.c), B(.8, .05, .04, 0, .56, .6, '#2f5a1c'), ...ambos(s => [B(.28, .28, .28, s * .28, .92, .36, o.c), B(.2, .2, .05, s * .28, .94, .51, '#fff'), B(.09, .15, .05, s * .28, .93, .54, PRETO), B(.26, .34, .56, s * .54, .24, -.2, o.c)])], [perna([B(.2, .36, .26, -.4, -.18, .34, o.c)], .36), perna([B(.2, .36, .26, .4, -.18, .34, o.c)], .36)]),
  bip(o) {
    const p = [B(.62, .66, .44, 0, .76, 0, o.c), B(.42, .46, .05, 0, .74, .23, o.c2), B(.66, .56, .54, 0, 1.36, .02, o.c), B(.5, .36, .05, 0, 1.3, .3, o.c2), ...olhos(.14, 1.38, .33), B(.2, .04, .03, 0, 1.2, .33, PRETO), ...ambos(s => [B(.17, .6, .2, s * .42, .74, .05, o.c, -.2, 0, s * .15)])];
    if (o.orelha) p.push(...ambos(s => [S(.16, .16, .08, s * .4, 1.42, 0, o.c2)])); if (o.cauda) p.push(B(.1, .1, .5, 0, .6, -.42, o.c, .4), B(.1, .4, .1, 0, .84, -.64, o.c));
    if (o.antena) p.push(...ambos(s => [B(.04, .3, .04, s * .16, 1.76, 0, o.c, 0, 0, s * -.25), S(.08, .08, .08, s * .21, 1.94, 0, o.antena)]));
    return montar(p, ambos(s => [perna([B(.2, .42, .24, s * .17, -.21, 0, o.c)], .43)]));
  }
};
function COROA(x, y, z, r) { return [L(r, r * .7, r, x, y, z, '#ffc21f'), ...[0, 1, 2, 3, 4].map(i => C(r * .3, r * .9, r * .3, x + Math.sin(i * 1.257) * r * .75, y + r * .7, z + Math.cos(i * 1.257) * r * .75, '#ffc21f')), S(r * .22, r * .22, r * .2, x, y, z + r, '#e8303a')]; }
const OURO = o => { const n = {}; for (const k in o) n[k] = typeof o[k] === 'string' && o[k][0] === '#' ? (k === 'c' ? '#ffc21f' : k === 'c2' ? '#fff0a0' : '#e08a00') : o[k]; return n; };
const criarBicho = b => CONSTRUIR[b.spec.t](b.g ? OURO(b.spec) : b.spec);

const bravo = (x, y, z, t) => ambos(s => [B(t, t * 1.2, .06, s * x, y, z, '#fff'), B(t * .45, t * .7, .08, s * x * .85, y - t * .1, z + .01, PRETO), B(t * 1.4, t * .34, .12, s * x, y + t * .75, z + .02, PRETO, 0, 0, s * .4)]);
const CHEFES = [
  () => { const g = CONSTRUIR.ave({ c: '#c23a22', c2: '#1f6a4a', bico: '#ffae2b', crista: 1 }); g.userData.corpo.add(malha([...bravo(.15, 1.2, .48, .15), B(.2, .7, .16, 0, 1.15, -.56, '#1f6a4a', -.4), B(.16, .7, .14, .2, 1.05, -.6, '#f5a800', -.6, 0, -.3), B(.16, .7, .14, -.2, 1.05, -.6, '#2a4fa8', -.6, 0, .3), B(.14, .3, .4, 0, 1.52, .2, '#ff3a2a')])); return g; },
  () => montar([B(1, 1, .8, 0, 1, 0, '#7a4a26'), B(.7, .7, .06, 0, .95, .41, '#c99a63'), B(.86, .7, .7, 0, 1.75, .08, '#7a4a26'), B(.4, .28, .24, 0, 1.6, .5, '#e0b98a'), B(.18, .12, .08, 0, 1.7, .64, PRETO), ...bravo(.22, 1.86, .44, .16), ...ambos(s => [S(.18, .18, .1, s * .36, 2.14, .05, '#7a4a26'), B(.3, .85, .34, s * .66, 1.05, .2, '#7a4a26', -.5), ...[-.09, 0, .09].map(k => C(.04, .16, .04, s * .66 + k, .72, .52, '#fff', 2.4))])], ambos(s => [perna([B(.36, .5, .44, s * .28, -.25, 0, '#64391b')], .5)])),
  () => { const g = CONSTRUIR.siri({ c: '#e8432c', c2: '#ffc9a8' }); g.userData.corpo.add(malha([...COROA(0, .86, -.05, .2), ...ambos(s => [B(.5, .44, .22, s * .86, .78, .72, '#c22c1a'), B(.26, .08, .1, s * .22, 1.12, .38, PRETO, 0, 0, s * .4)]), B(.3, .06, .04, 0, .46, .37, PRETO)])); return g; },
  () => montar([B(.8, .42, 1.3, 0, .55, 0, '#6b2a5e'), B(.62, .34, .4, 0, .52, .75, '#8a3a78'), ...bravo(.18, .64, .96, .13), ...ambos(s => [B(.16, .16, .7, s * .5, .5, .8, '#8a3a78', 0, s * -.3), B(.4, .3, .3, s * .56, .55, 1.24, '#a84a92'), B(.1, .22, .36, s * .44, .55, 1.5, '#a84a92'), B(.1, .22, .36, s * .7, .55, 1.5, '#a84a92')]), B(.34, .34, .4, 0, .8, -.75, '#8a3a78', .6), B(.32, .5, .32, 0, 1.25, -.95, '#6b2a5e'), B(.3, .42, .3, 0, 1.68, -.8, '#8a3a78', .6), S(.24, .24, .28, 0, 1.92, -.5, '#6b2a5e'), C(.09, .5, .09, 0, 1.86, -.14, '#b6f04a', 1.9)], [0, 1].map(k => perna(ambos(s => [0, 1].flatMap(j => [B(.5, .1, .1, s * .6, 0, (j - .5) * .7 + k * .3, '#8a3a78', 0, 0, s * .4), B(.1, .5, .1, s * .84, -.2, (j - .5) * .7 + k * .3, '#6b2a5e')])), .5))),
  () => montar([B(1.15, 1.15, .85, 0, 1.1, 0, '#eef6fc'), B(.92, .74, .74, 0, 1.95, .1, '#eef6fc'), B(.64, .5, .06, 0, 1.92, .48, '#6fb7dd'), ...bravo(.17, 2, .51, .15), B(.36, .1, .05, 0, 1.76, .52, PRETO), ...ambos(s => [C(.05, .14, .05, s * .11, 1.76, .55, '#fff', Math.PI), C(.1, .4, .1, s * .4, 2.42, .05, '#9fb4c4', 0, 0, s * -.5), B(.36, 1.15, .4, s * .78, 1, .1, '#d5e6f2', -.25, 0, s * .12), B(.32, .22, .34, s * .84, .42, .28, '#6fb7dd')])], ambos(s => [perna([B(.42, .5, .5, s * .3, -.25, .02, '#d5e6f2')], .52)])),
  () => montar([B(1.25, .95, .85, 0, 1.15, 0, '#35303c'), B(.9, .46, .06, 0, 1.25, .44, '#7a7484'), B(.7, .66, .62, 0, 1.86, .24, '#35303c'), B(.5, .36, .1, 0, 1.76, .56, '#8a8494'), ...bravo(.15, 1.96, .57, .14), B(.3, .05, .04, 0, 1.64, .62, PRETO), ...COROA(0, 2.28, .22, .24), ...ambos(s => [B(.38, 1.3, .42, s * .86, .9, .2, '#2a2630', -.2), B(.42, .3, .46, s * .86, .2, .34, '#5a5464')])], ambos(s => [perna([B(.4, .5, .46, s * .32, -.25, -.1, '#2a2630')], .6)])),
  () => { const g = CONSTRUIR.sapo({ c: '#4f9a2c', c2: '#e2f08a' }); g.userData.corpo.add(malha([B(.84, .16, .04, 0, .5, .62, '#a8283a'), ...[-.3, -.1, .1, .3].map(x => C(.05, .1, .05, x, .55, .64, '#fff', Math.PI)), ...ambos(s => [B(.32, .08, .3, s * .28, 1.08, .38, '#2f6a1c', 0, 0, s * .3), S(.09, .07, .09, s * .3, .7, -.2, '#9cc83a')]), S(.1, .08, .1, .05, .7, -.32, '#9cc83a')])); return g; },
  () => { const g = CONSTRUIR.quad({ c: '#a81f14', c2: '#ffb02b', asa: '#5a1216', chifre: '#ffe6b0', bocao: 1, cauda: 'longa', gordo: 1 }); g.userData.corpo.add(malha([...bravo(.19, 1.42, 1.03, .16), ...[-.4, -.1, .2].map(z => C(.12, .3, .16, 0, 1.4, z, '#ff6a1f'))])); return g; },
  () => montar([B(1, 1, .8, 0, 1.15, 0, '#8d9bb0'), B(.6, .5, .06, 0, 1.2, .42, '#2a3350'), S(.18, .18, .1, 0, 1.2, .46, '#4affe0'), B(.8, .6, .64, 0, 1.98, 0, '#b9c6d6'), B(.66, .24, .06, 0, 2, .33, '#1c2238'), B(.2, .1, .08, -.17, 2, .36, '#ff3a4a', 0, 0, -.3), B(.2, .1, .08, .17, 2, .36, '#ff3a4a', 0, 0, .3), B(.06, .4, .06, 0, 2.45, 0, '#59616f'), S(.12, .12, .12, 0, 2.7, 0, '#ff3a4a'), ...ambos(s => [L(.16, .3, .16, s * .62, 1.5, 0, '#59616f', 0, 0, 1.57), B(.26, .9, .3, s * .74, 1.05, .1, '#b9c6d6', -.25), B(.36, .28, .36, s * .74, .55, .26, '#59616f')])], ambos(s => [perna([B(.34, .5, .4, s * .27, -.25, 0, '#59616f'), B(.42, .14, .56, s * .27, -.5, .06, '#8d9bb0')], .58)])),
  () => montar([S(.95, 1.2, .9, 0, 1.55, 0, '#fff6df'), ...bravo(.28, 1.85, .84, .22), B(.5, .14, .08, 0, 1.4, .86, '#7a2430'), ...[-.15, 0, .15].map(x => C(.05, .1, .05, x, 1.44, .9, '#fff', Math.PI)), ...COROA(0, 2.76, 0, .44), S(.2, .2, .1, -.6, 1.2, .6, '#f5a800'), S(.16, .16, .1, .62, 1.05, .56, '#f5a800'), S(.14, .14, .1, .5, 2.2, .52, '#f5a800'), B(1.5, 1.7, .1, 0, 1.2, -.86, '#b01f3a', .15), ...ambos(s => [B(.24, .8, .26, s * 1.06, 1.3, .15, '#fff6df', -.3, 0, s * .3), S(.2, .2, .2, s * 1.18, .9, .34, '#ffc21f')])], ambos(s => [perna([B(.28, .5, .32, s * .32, -.25, 0, '#fff6df'), B(.34, .16, .48, s * .32, -.48, .08, '#b01f3a')], .56)]))
];

function criarJogador() {
  const pele = '#f0b98a', g = montar([B(.62, .66, .36, 0, .92, 0, '#ff7a1f'), B(.3, .3, .03, 0, .96, .19, '#fff6df'), B(.56, .52, .5, 0, 1.52, 0, pele), ...olhos(.13, 1.54, .26, .09), B(.2, .04, .03, 0, 1.4, .26, '#8a3a2a'), B(.62, .18, .56, 0, 1.8, -.02, '#2a4fa8'), B(.62, .3, .16, 0, 1.6, -.24, '#4a2a1a'), B(.5, .06, .26, 0, 1.75, .36, '#2a4fa8')], ambos(s => [perna([B(.25, .5, .3, s * .16, -.27, 0, '#2a3358'), B(.27, .12, .38, s * .16, -.54, .04, '#fff')], .6)]));
  g.userData.bracos = ambos(s => { const m = malha([B(.2, .56, .24, 0, -.24, 0, pele), B(.22, .24, .26, 0, -.06, 0, '#ff7a1f')], s * .42, 1.2, 0); g.userData.corpo.add(m); return [m]; }); return g;
}
const geoOvo = (() => { const g = new THREE.SphereGeometry(.5, 28, 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - y * .35; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.45); } } g.computeVertexNormals(); return g; })();
const matsOvo = {};
function criarOvo(area, ouro) {
  const k = area + (ouro ? 'o' : ''); if (!matsOvo[k]) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = ouro ? '#ffc21f' : '#fffaf0'; x.fillRect(0, 0, 128, 64); x.fillStyle = ouro ? '#fff3b0' : AREAS[area].cor;
    if (area % 3 === 0) for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(8 + i * 22 % 128, 14 + i * 17 % 40, 5, 0, 7); x.fill(); } else if (area % 3 === 1) { for (const y of [20, 40]) { x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(i * 8, y + (i % 2 ? 5 : -5)); for (let i = 16; i >= 0; i--) x.lineTo(i * 8, y + 7 + (i % 2 ? 5 : -5)); x.fill(); } } else { x.fillRect(0, 18, 128, 7); x.fillRect(0, 34, 128, 7); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; matsOvo[k] = new THREE.MeshLambertMaterial({ map: t, emissive: ouro ? '#6a4a00' : '#000' });
  }
  const m = new THREE.Mesh(geoOvo, matsOvo[k]); m.castShadow = true; return m;
}
