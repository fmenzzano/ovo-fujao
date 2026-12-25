// Cenário: base, 10 áreas, portões, ninhos. Cada área é uma malha estática só.
const cena = new THREE.Scene(), BASE_Z = 34, ESTEIRA = { x: 11, z: 14, w: 2.2, d: 3.4 };
const fimDe = i => -(i + 1) * COMP, portaoDe = i => -i * COMP, areaEm = z => z > 0 ? -1 : Math.min(9, Math.floor(-z / COMP));
cena.fog = new THREE.Fog('#9fdcff', 55, 125);
const hemi = new THREE.HemisphereLight('#eaf4ff', '#7d749c', .66), sol = new THREE.DirectionalLight('#ffe9c4', .86);
sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 34, bottom: -34, near: 1, far: 90 }); sol.shadow.bias = -.0015; sol.shadow.normalBias = .05;
cena.add(hemi, sol, sol.target);

let semente = 7; const rnd = () => (semente = semente * 16807 % 2147483647) / 2147483647, entre = (a, b) => a + rnd() * (b - a);
function texto(linhas, w, h, fundo, cor = '#fff') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512 * h / w; const x = c.getContext('2d'), desenha = () => {
    x.fillStyle = fundo; x.fillRect(0, 0, c.width, c.height); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor;
    linhas.forEach((l, i) => { let t = (i ? .56 : 1) * c.height / (linhas.length > 1 ? 2.3 : 1.7); x.font = `700 ${t}px Fredoka, sans-serif`; const m = x.measureText(l).width; if (m > 470) { t *= 470 / m; x.font = `700 ${t}px Fredoka, sans-serif`; } x.fillText(l, 256, c.height * (linhas.length > 1 ? [.36, .76][i] : .54)); }); if (tx) tx.needsUpdate = true; };
  let tx; desenha(); tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; if (document.fonts) document.fonts.load('700 40px Fredoka').then(desenha).catch(() => {});
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
}
const arvore = (x, z, k, copa, tronco = '#7a4d28') => [B(.6 * k, 2 * k, .6 * k, x, k, z, tronco), B(2.6 * k, 1.5 * k, 2.6 * k, x, 2.6 * k, z, copa), B(1.7 * k, 1.1 * k, 1.7 * k, x, 3.8 * k, z, copa)];
const pinheiro = (x, z, k, cor, neve) => [B(.5 * k, 1.2 * k, .5 * k, x, .6 * k, z, '#6b4423'), C(1.7 * k, 2.4 * k, 1.7 * k, x, 2.2 * k, z, cor), C(1.3 * k, 2 * k, 1.3 * k, x, 3.5 * k, z, neve || cor), C(.8 * k, 1.5 * k, .8 * k, x, 4.7 * k, z, cor)];
const palmeira = (x, z, k) => [B(.4 * k, 2.2 * k, .4 * k, x, 1.1 * k, z, '#a87642', 0, 0, .1), B(.36 * k, 2.2 * k, .36 * k, x - .3 * k, 3.1 * k, z, '#a87642', 0, 0, .18), ...[0, 1, 2, 3, 4, 5].map(i => B(2.3 * k, .12 * k, .6 * k, x - .5 * k + Math.cos(i * 1.047) * k, 4.1 * k, z - Math.sin(i * 1.047) * k, i % 2 ? '#3fa845' : '#5cc24a', 0, i * 1.047, -.35))];
const casa = (x, z, s) => [B(6, 4, 6, x, 2, z, '#c23a22'), C(5.4, 3, 5.4, x, 5.5, z, '#5a3a2a', 0, Math.PI / 7), B(.1, 2.6, 2.2, x + s * 3.02, 1.3, z, '#fff6df')];
// enfeite lateral e obstáculo de cada área
const LATERAL = [
  (x, z, s) => rnd() < .16 ? casa(x + s * 2, z, -s) : rnd() < .4 ? [L(1.1, 1.4, 1.1, x, 1.1, z, '#f2c84a', 0, 0, 1.57)] : arvore(x, z, entre(.8, 1.3), '#6fbf4a'),
  (x, z) => pinheiro(x, z, entre(1, 1.7), ['#2f7a45', '#3c8f4c', '#27683f'][Math.floor(rnd() * 3)]),
  (x, z) => rnd() < .6 ? palmeira(x, z, entre(.9, 1.3)) : [C(2.2, .2, 2.2, x, 2.7, z, '#ff5a4a'), B(.14, 2.6, .14, x, 1.3, z, '#fff'), B(1.2, .16, 2.4, x + 1.6, .2, z, '#4aa8ff')],
  (x, z) => rnd() < .6 ? [B(.9, 3.4, .9, x, 1.7, z, '#3f8f55'), B(1.3, .6, .6, x + .9, 1.6, z, '#3f8f55'), B(.6, 1.4, .6, x + 1.4, 2.3, z, '#3f8f55'), B(1.2, .6, .6, x - .8, 2.2, z, '#3f8f55'), B(.6, 1, .6, x - 1.2, 2.8, z, '#3f8f55')] : [B(4, 3, 4, x, 1.5, z, '#d08a4a', 0, rnd()), B(3, 2, 3, x, 4, z, '#c0723a', 0, rnd())],
  (x, z) => rnd() < .6 ? pinheiro(x, z, entre(1, 1.6), '#3a7f77', '#ffffff') : [C(1.6, entre(4, 7), 1.6, x, 2.4, z, '#8fd0f0'), C(1, 3, 1, x + 1.3, 1.4, z + .6, '#bfe8ff')],
  (x, z) => rnd() < .7 ? [...arvore(x, z, entre(1.4, 2), '#2f8f3a', '#5a3a22'), B(.14, 3, .14, x + 1.6, 3, z + 1.2, '#7ac24a')] : [B(3, 1.2, 3, x, .6, z, '#8a8f7a'), B(2.2, 1.2, 2.2, x, 1.8, z, '#9a9f8a'), B(1.4, 1.2, 1.4, x, 3, z, '#8a8f7a')],
  (x, z) => rnd() < .5 ? [L(.5, 1.8, .5, x, .9, z, '#f0e6c8'), L(1.7, .7, 1.7, x, 2, z, '#c04a6a'), S(.3, .2, .3, x + .8, 2.4, z + .4, '#fff')] : arvore(x, z, entre(1, 1.6), '#5a7a3a', '#4a3a2a'),
  (x, z) => rnd() < .5 ? [C(3.4, entre(4, 8), 3.4, x, 2.6, z, '#3a2a30'), S(.9, .5, .9, x, 5.2, z, '#ff6a1f')] : [B(1.4, 3.6, 1.4, x, 1.8, z, '#4a363c', .1, .4, .1), B(1, .3, 1, x, 3.7, z, '#ff8a2a')],
  (x, z) => rnd() < .5 ? [C(1, entre(2.5, 5), 1, x, 1.8, z, '#4affe0', .15, 0, .15), C(.7, 2, .7, x + 1, 1, z, '#ff5ad0', 0, 0, -.3)] : [S(2, 2, 2, x + 3 * Math.sign(x), entre(5, 9), z, ['#ff9a5a', '#8a7aff', '#5ad0c0'][Math.floor(rnd() * 3)]), L(3, .12, 3, x + 3 * Math.sign(x), 6.5, z, '#ffe27a', .3)],
  (x, z) => rnd() < .5 ? [L(.8, 5, .8, x, 2.5, z, '#ffffff'), L(1.1, .5, 1.1, x, 5.1, z, '#ffc21f'), S(.9, 1.1, .9, x, 6.3, z, '#ffc21f')] : [S(2, 1.2, 2, x, .9, z, '#ffffff'), S(1.5, 1, 1.5, x + 1.6, .8, z + .5, '#ffeaf6')]
];
const PEDRA = [['#d9b13c', 'l'], ['#7a5a3a', 'b'], ['#e8c9a0', 's'], ['#c0723a', 's'], ['#a5dcf5', 'c'], ['#8a8f7a', 'b'], ['#c04a6a', 'l'], ['#3a2a30', 's'], ['#8a7ad0', 's'], ['#ffc21f', 'b']];
// chão em ladrilhos com pequenas variações de cor
const piso = (cor, z0, comp) => { const l = [], n = Math.round(comp / 3.5), d = comp / n, claro = new THREE.Color('#ffffff'), escuro = new THREE.Color('#2b2350'); for (let i = 0; i < 12; i++) for (let k = 0; k < n; k++) { const c = new THREE.Color(cor), v = rnd() * .07 + ((i + k) % 2 ? .05 : 0); l.push(PL(3.5, 1, d, -19.25 + i * 3.5, 0, z0 - (k + .5) * d, c.lerp(k % 5 && rnd() < .5 ? claro : escuro, v))); } return l; };
const tufo = (x, z, c, flor) => [...[-.16, 0, .16].map(k => C(.09, .5 + rnd() * .3, .09, x + k, .28, z + k * rnd(), c, k, 0, -k * 2)), ...(flor ? [S(.13, .1, .13, x, .62, z, flor)] : [])];
const pedras = [], grupos = [], placas = [], portoes = [], ninhos = [];
AREAS.forEach((a, i) => {
  const g = new THREE.Group(), z0 = portaoDe(i), zm = z0 - COMP / 2, ps = [...piso(a.chao, z0, COMP), B(60, 1, COMP, -51, -.9, zm, a.lado), B(60, 1, COMP, 51, -.9, zm, a.lado), B(7, .04, COMP, 0, .02, zm, new THREE.Color(a.chao).lerp(new THREE.Color('#fff'), .28))];
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) for (const l of [24, 33]) ps.push(...LATERAL[i](s * (l + rnd() * 5), z0 - 5 - k * 7.6 - rnd() * 3, s));
  for (let k = 0; k < 60; k++) { const x = entre(4, 19.5) * (k % 2 ? 1 : -1), z = z0 - entre(3, COMP - 3); ps.push(...tufo(x, z, a.lado, k % 3 ? 0 : a.cor)); }
  for (let k = 0; k < 6; k++) { // obstáculos no caminho
    const x = entre(4.5, 16) * (k % 2 ? 1 : -1), z = z0 - 11 - k * 7, r = entre(1.1, 1.7), [cor, f] = PEDRA[i]; pedras.push({ x, z, r }); ps.push(peca(f)(f === 'b' ? r * 1.8 : r, r * (f === 's' ? 1 : 1.8), f === 'b' ? r * 1.8 : r, x, r * (f === 's' ? .6 : .9), z, cor, 0, rnd()));
  }
  const ze = fimDe(i) + 13; ps.push(L(17, .12, 6, 0, .06, ze, a.cor));
  ninhos[i] = [-11, 0, 11].map(x => { ps.push(L(1.5, .5, 1.5, x, .3, ze, '#8a5a2b'), L(1.1, .1, 1.1, x, .56, ze, '#e0b05a')); return { x, z: ze, ovo: null, ouro: false, volta: 0 }; });
  for (const s of [-1, 1]) for (let k = 0; k < 15; k++) ps.push(B(.5, 1.3, .5, s * 20.6, .65, z0 - 2.5 - k * 5, '#fff'), B(.25, .3, 5, s * 20.6, .9, z0 - 2.5 - k * 5, a.cor));
  for (const s of [-1, 1]) ps.push(B(1.2, 6.4, 1.2, s * 8.1, 3.2, z0, a.cor), B(15, 3.2, 1, s * 16, 1.6, z0, a.cor), B(15, .5, 1.3, s * 16, 3.4, z0, '#fff'), S(1, 1.3, 1, s * 8.1, 7.4, z0, '#fffaf0'));
  ps.push(B(16, .5, .8, 0, 6.2, z0, a.cor));
  const m = malha(ps, 0, 0, 0, .45); m.receiveShadow = true; g.add(m);
  const placa = texto([a.nome, i ? 'Velocidade ' + fmt(a.vel) : 'Aberta'], 9.6, 2.1, a.cor); placa.position.set(0, 6.6, z0 + .62); g.add(placa); placa.material.transparent = true; placas.push(placa);
  const tras = texto(['Base'], 6, 1.5, '#2b2350'); tras.position.set(0, 6.4, z0 - .62); tras.rotation.y = Math.PI; g.add(tras);
  const barra = new THREE.Mesh(new THREE.BoxGeometry(15.4, 5.8, .3), new THREE.MeshBasicMaterial({ color: '#ff3a5a', transparent: true, opacity: .42, depthWrite: false })); barra.position.set(0, 2.9, z0); g.add(barra); portoes.push(barra);
  cena.add(g); grupos.push({ g, z: zm });
});
{ // base
  const ps = [...piso('#8fd35f', BASE_Z, BASE_Z), B(60, 1, BASE_Z + 60, -51, -.9, 40, '#5aa53c'), B(60, 1, BASE_Z + 60, 51, -.9, 40, '#5aa53c'), B(44, 1, 50, 0, -.9, 59, '#5aa53c'), B(6, .04, BASE_Z, 0, .02, BASE_Z / 2, '#f0dca8'), B(15, .06, 22, -11.5, .03, 15, '#c9a05a')];
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) ps.push(...arvore(s * entre(25, 34), i * 5 - 2, entre(.9, 1.5), '#6fbf4a'));
  for (let i = -5; i <= 5; i++) ps.push(...arvore(i * 5, 40 + rnd() * 5, entre(1, 1.5), '#5fae42'));
  for (let i = 0; i < 9; i++) { const z = 4 + i * 2.75; ps.push(B(.3, 1.1, .3, -19.2, .55, z, '#fff'), B(.3, 1.1, .3, -3.8, .55, z, '#fff')); }
  ps.push(B(.16, .24, 22, -19.2, .8, 15, '#fff'), B(.16, .24, 22, -3.8, .8, 15, '#fff'));
  const { x, z, w, d } = ESTEIRA; ps.push(B(w * 2 + .8, .5, d * 2, x, .2, z, '#2b2350'), ...[-1, 1].flatMap(s => [B(.3, 2.4, .3, x + s * w, 1.5, z - d + .3, '#ffb800'), B(.24, .24, d * 1.2, x + s * w, 1.6, z - d * .5, '#ffb800')]), B(w * 2 + .6, 1.3, .3, x, 3, z - d + .2, '#ffb800'), B(9.6, .05, 11, x, .03, z, '#ffd98a'));
  for (let k = 0; k < 30; k++) ps.push(...tufo(entre(4, 19), entre(22, 32), '#5aa53c', k % 2 ? ['#ff7ab8', '#ffffff', '#ffce3a'][k % 3] : 0));
  const m = malha(ps, 0, 0, 0, .2); m.receiveShadow = true; cena.add(m); const t = texto(['Esteira'], 4.6, 1.1, '#ffb800', '#2b2350'); t.position.set(x, 3, z - d + .37); cena.add(t);
}
const faixa = new THREE.InstancedMesh(new THREE.BoxGeometry(ESTEIRA.w * 2 - .3, .04, .22), new THREE.MeshLambertMaterial({ color: '#8f86c8' }), 7); cena.add(faixa);
const POUSOS = Array.from({ length: 12 }, (_, i) => ({ x: -17 + (i % 3) * 5.5, z: 24 - Math.floor(i / 3) * 5.8 })), ninhosBase = [];
POUSOS.forEach(p => { const m = malha([L(1.5, .4, 1.5, 0, .2, 0, '#8a5a2b'), L(1.15, .1, 1.15, 0, .42, 0, '#ffe08a')], p.x, 0, p.z); m.receiveShadow = true; cena.add(m); ninhosBase.push(m); });

// céu em degradê, nuvens e clima (folhas, neve, brasas...)
const ceu = new THREE.Mesh(new THREE.SphereGeometry(170, 20, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { alto: { value: new THREE.Color('#4aa8f0') }, baixo: { value: new THREE.Color('#9fdcff') } }, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 alto, baixo; varying float h; void main(){ gl_FragColor = vec4(mix(baixo, alto, smoothstep(.0, .55, h)), 1.); }' })); ceu.renderOrder = -1; ceu.frustumCulled = false; cena.add(ceu);
const nuvens = new THREE.Mesh(geo(Array.from({ length: 14 }, (_, i) => { const x = (i - 7) * 17 + rnd() * 8, y = 34 + rnd() * 22, z = -100 - rnd() * 25; return [S(7, 3.4, 4, x, y, z, '#fff'), S(5, 3, 3.6, x + 6, y - .8, z, '#fff'), S(4.6, 2.6, 3.4, x - 6, y - 1, z, '#fff')]; }).flat()), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: .85 })); cena.add(nuvens);
const CLIMA = [['#ffffff', .4, 1], ['#f0a93a', -1.6, 1], ['#ffffff', .3, 2], ['#ffe2a8', .2, 9], ['#ffffff', -4, 1.5], ['#e9ff70', .3, .4], ['#c4ff5a', 1, .3], ['#ff8a2a', 3, .8], ['#bfefff', .1, .3], ['#ffd23a', -1.2, .5]], N_CLIMA = 110;
const clima = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.arc(16, 16, 15, 0, 7); x.fill(); return new THREE.CanvasTexture(c); })(), size: .3, transparent: true, opacity: .85, depthWrite: false })); clima.geometry.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: N_CLIMA * 3 }, (_, i) => rnd() * [40, 18, 50][i % 3]), 3)); clima.frustumCulled = false; cena.add(clima);
const altoCeu = AREAS.map((a, i) => new THREE.Color(a.ceu).lerp(new THREE.Color(i === 8 ? '#05030f' : i === 7 ? '#7a1f2a' : i === 9 ? '#a86af0' : '#1f7fe6'), .62));
const corA = new THREE.Color(), corB = new THREE.Color('#9fdcff'), M4 = new THREE.Matrix4();
function animarCenario(t, dt, z, correndo, x = 0) {
  const ia = Math.max(0, areaEm(z - 8)), [cc, vy, vx] = CLIMA[ia], pc = clima.geometry.attributes.position; clima.material.color.set(cc).convertSRGBToLinear(); clima.position.set(x - 20, 0, z - 34);
  for (let i = 0; i < N_CLIMA; i++) { pc.setY(i, (pc.getY(i) + vy * dt + 18) % 18); pc.setX(i, (pc.getX(i) + (vx + Math.sin(t + i) * .6) * dt + 40) % 40); pc.setZ(i, (i * 7.3 - z % 50 + 100) % 50); } pc.needsUpdate = true;
  ceu.position.set(x, 0, z); nuvens.position.set(x + Math.sin(t * .02) * 20, 0, z); nuvens.visible = ia < 7 || ia === 9; ceu.material.uniforms.alto.value.lerp(altoCeu[ia], Math.min(1, dt * 2)); ceu.material.uniforms.baixo.value.copy(corB);
  placas.forEach((p, i) => { const d = z - p.position.z; p.material.opacity = Math.max(.12, Math.min(1, (d - 7) / 9)); p.visible = d > 0; });
  for (const { g, z: zz } of grupos) g.visible = Math.abs(zz - z) < 165;
  corA.set(AREAS[Math.max(0, areaEm(z - 8))].ceu); corB.lerp(corA, Math.min(1, dt * 2)); cena.fog.color.copy(corB).convertSRGBToLinear();
  for (let i = 0; i < 7; i++) { const k = (i / 7 + (correndo ? t * 1.6 : 0)) % 1; M4.setPosition(ESTEIRA.x, .47, ESTEIRA.z - ESTEIRA.d + .3 + k * (ESTEIRA.d * 2 - .6)); faixa.setMatrixAt(i, M4); } faixa.instanceMatrix.needsUpdate = true;
}
