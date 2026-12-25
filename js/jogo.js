const $ = id => document.getElementById(id), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- Progresso salvo ----------
const CHAVE = 'ovofujao.v1', prog = { din: 0, vel: 0, trilha: 0, trilhas: 1, at: { dinheiro: 0, sorte: 0, esteira: 0, ninhos: 0 }, bichos: [], vistos: [], mudo: false, ovo: null, hora: 0 };
try {
  const s = JSON.parse(localStorage.getItem(CHAVE)) || {}, num = (v, max = 1e300) => Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0, cod = c => Number.isInteger(c) && c >= 0 && c % 100 < 40 && c < 140;
  prog.din = num(s.din); prog.vel = num(s.vel); prog.trilhas = Math.max(1, Math.floor(num(s.trilhas, 10))); prog.trilha = Math.floor(num(s.trilha, prog.trilhas - 1)); prog.hora = num(s.hora);
  for (const k in prog.at) prog.at[k] = Math.floor(num(s.at && s.at[k], ATRIBUTOS[k].max));
  if (Array.isArray(s.bichos)) prog.bichos = s.bichos.filter(cod); if (Array.isArray(s.vistos)) prog.vistos = s.vistos.filter(cod);
  prog.mudo = s.mudo === true;
  if (s.ovo && AREAS[s.ovo.a]) prog.ovo = { a: s.ovo.a, ouro: !!s.ovo.ouro };
} catch {}
const salvar = () => { prog.hora = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(prog)); } catch {} };
const ef = k => ATRIBUTOS[k].efeito(prog.at[k]);
let ativos = [], rendaTotal = 0;
function recontar() { ativos = prog.bichos.map(bicho).sort((a, b) => b.renda - a.renda).slice(0, ef('ninhos')); rendaTotal = ativos.reduce((s, b) => s + b.renda, 0) * ef('dinheiro'); }
const abertas = () => AREAS.filter(a => prog.vel >= a.vel).length, ganhoEsteira = () => TRILHAS[prog.trilha].x * ef('esteira');

// ---------- 3D ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const cam = new THREE.PerspectiveCamera(56, 1, .5, 190); let fovBase = 68, escala = Math.min(devicePixelRatio || 1, 2);
function medir() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(escala); renderer.setSize(w, h, false); cam.aspect = w / h; fovBase = w < h ? 68 : 50; cam.fov = fovBase; cam.updateProjectionMatrix(); camOvo.aspect = w / h; camOvo.position.z = w < h ? 7 : 5.4; camOvo.updateProjectionMatrix(); }
const camOvo = new THREE.PerspectiveCamera(45, 1, .1, 50); camOvo.position.set(0, 1.5, 7);
const eu = criarJogador(); cena.add(eu); eu.position.set(0, 0, 9); eu.rotation.y = Math.PI;
const basico = (cor, op = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).convertSRGBToLinear(), transparent: op < 1, opacity: op, depthWrite: op === 1 });
const seta = new THREE.Mesh(geo([C(.55, 1, .3, 0, 0, .5, '#ffb800', Math.PI / 2), B(.4, .2, .8, 0, 0, -.35, '#ffb800')]), MAT); cena.add(seta);

const matSusto = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const x = c.getContext('2d'); x.font = '900 92px Fredoka, sans-serif'; x.textAlign = 'center'; x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = '#2b2350'; x.fillStyle = '#ff2a4a'; x.strokeText('!', 32, 80); x.fillText('!', 32, 80); return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, fog: false }); })();
// poeira, faíscas e estilhaços
const N_PO = 90, po = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshBasicMaterial(), N_PO), graos = Array.from({ length: N_PO }, () => ({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, t: 1, s: 0 })), corPo = new THREE.Color(); let iPo = 0; po.frustumCulled = false; for (let i = 0; i < N_PO; i++) po.setColorAt(i, corPo.set('#fff')); cena.add(po);
function estouro(x, y, z, cor, n, f = 5) { corPo.set(cor).convertSRGBToLinear(); for (let k = 0; k < n; k++) { const i = iPo++ % N_PO, a = Math.random() * 6.283; Object.assign(graos[i], { x, y, z, vx: Math.cos(a) * f * Math.random(), vy: (.3 + Math.random()) * f * .8, vz: Math.sin(a) * f * Math.random(), t: 0, s: .25 + Math.random() * .4 }); po.setColorAt(i, corPo); } po.instanceColor.needsUpdate = true; }
function moverPo(dt) { graos.forEach((g, i) => { g.t += dt * 1.7; g.vy -= 14 * dt; g.x += g.vx * dt; g.y = Math.max(.1, g.y + g.vy * dt); g.z += g.vz * dt; const s = Math.max(0, 1 - g.t) * g.s; M4.makeScale(s, s, s); M4.setPosition(g.x, g.y, g.z); po.setMatrixAt(i, M4); }); po.instanceMatrix.needsUpdate = true; }
const chefes = AREAS.map((a, i) => {
  const m = CHEFES[i](); m.scale.setScalar(2 + i * .06); const anel = new THREE.Mesh(new THREE.RingGeometry(7.7, 8.1, 48), basico('#ff2a4a', .6)); anel.rotation.x = -Math.PI / 2; anel.position.y = .14; cena.add(m, anel);
  const mat = MAT.clone(); m.traverse(o => { if (o.isMesh) o.material = mat; }); const susto = new THREE.Sprite(matSusto); susto.scale.set(1.6, 2.4, 1); susto.visible = false; cena.add(susto);
  const z = fimDe(i) + 23; m.position.set(0, 0, z); anel.position.z = z; return { i, m, anel, mat, exc: susto, raiva: 0, z0: z, modo: 'ronda', t: i * 2, cd: 2, prep: 0, bote: 0, pulo: null };
});
function porOvo(i, n) { if (n.ovo) cena.remove(n.ovo); n.ouro = Math.random() < Math.min(.3, .04 * ef('sorte')); n.ovo = criarOvo(i, n.ouro); n.ovo.scale.setScalar(1.9); n.ovo.position.set(n.x, 1.35, n.z); n.ovo.visible = Math.abs(n.z - eu.position.z) < 130; cena.add(n.ovo); }
ninhos.forEach((l, i) => l.forEach(n => porOvo(i, n)));

let bichosBase = [], amigo = null;
function arrumarBase() {
  bichosBase.forEach(b => { cena.remove(b); b.traverse(o => o.geometry && o.geometry.dispose()); }); const q = ef('ninhos'); ninhosBase.forEach((n, i) => { n.visible = i < q; });
  if (amigo) { cena.remove(amigo); amigo.traverse(o => o.geometry && o.geometry.dispose()); amigo = null; } if (ativos[0]) { amigo = criarBicho(ativos[0]); amigo.scale.setScalar(.8); amigo.position.copy(eu.position); cena.add(amigo); }
  bichosBase = ativos.map((b, i) => { const m = criarBicho(b), p = POUSOS[i]; m.scale.setScalar(1.35); m.position.set(p.x, .45, p.z); m.rotation.y = 2.4; cena.add(m); return m; });
}
// rastro da trilha
const N_RASTRO = 30, rastro = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .5, .5), new THREE.MeshBasicMaterial(), N_RASTRO), pontos = Array.from({ length: N_RASTRO }, () => ({ x: 0, y: -9, z: 0, t: 9 })); let iRastro = 0, cRastro = 0; cena.add(rastro); rastro.frustumCulled = false;
function pintarRastro() { const c = new THREE.Color(), cs = TRILHAS[prog.trilha].cores; for (let i = 0; i < N_RASTRO; i++) rastro.setColorAt(i, c.set(cs[i % cs.length]).convertSRGBToLinear()); rastro.instanceColor.needsUpdate = true; }

// ---------- Golpes dos chefes ----------
const perigos = [], discos = {}, geoDisco = new THREE.CircleGeometry(1, 28), geoBola = new THREE.IcosahedronGeometry(.75, 1);
function zona(x, z, r, espera, dura, cor) { const m = new THREE.Mesh(geoDisco, basico(cor, .35)); m.rotation.x = -Math.PI / 2; m.position.set(x, .16, z); m.scale.setScalar(r); cena.add(m); perigos.push({ m, r, espera, dura, zona: true }); }
function limparPerigos() { perigos.splice(0).forEach(p => { cena.remove(p.m); p.m.material.dispose(); }); }
const vaiEstar = s => ({ x: Math.max(-19, Math.min(19, eu.position.x + vx * s)), z: eu.position.z + vz * s });
function golpear(c) {
  const a = AREAS[c.i], g = a.golpes[Math.floor(Math.random() * a.golpes.length)], p = c.m.position; Som.golpe();
  if (g === 'bote') { c.bote = .7; estouro(p.x, .4, p.z, '#ffffff', 8, 5); }
  if (g === 'bola') { const v = 27 + c.i * 1.4, d = Math.hypot(eu.position.x - p.x, eu.position.z - p.z), q = vaiEstar(d / v * .8), ang = Math.atan2(q.x - p.x, q.z - p.z); for (const o of c.i >= 6 ? [-.24, 0, .24] : [0]) { const m = new THREE.Mesh(geoBola, basico(a.tiro)); m.position.set(p.x, 1.5, p.z); cena.add(m); perigos.push({ m, vx: Math.sin(ang + o) * v, vz: Math.cos(ang + o) * v, r: 1.3, dura: 2.2, cor: a.tiro }); } }
  if (g === 'poca') for (let k = 0; k < 3; k++) { const q = vaiEstar(.7 + k * .35); zona(q.x + (k - 1) * 4, q.z, 2.4, .8, 1.8, a.tiro); }
  if (g === 'pulo') { const q = vaiEstar(.55); c.pulo = { x0: p.x, z0: p.z, x: q.x, z: q.z, t: 0 }; zona(q.x, q.z, 3.6, .8, .15, a.tiro); }
  if (g === 'some') { const q = vaiEstar(.4), lado = Math.random() < .5 ? -1 : 1; c.some = { x: Math.max(-18, Math.min(18, q.x + lado * 5)), z: Math.max(fimDe(c.i) + 3, q.z - 7), t: .6 }; zona(c.some.x, c.some.z, 2, .6, .1, a.tiro); }
}
let lento = 0, invul = 0;
function moverPerigos(dt) {
  for (let i = perigos.length - 1; i >= 0; i--) {
    const p = perigos[i], m = p.m; let bate = false;
    if (p.zona && p.espera > 0) { p.espera -= dt; m.material.opacity = .25 + Math.abs(Math.sin(p.espera * 14)) * .25; if (p.espera <= 0) m.material.opacity = .85; }
    else { p.dura -= dt; if (!p.zona) { m.position.x += p.vx * dt; m.position.z += p.vz * dt; } bate = Math.hypot(m.position.x - eu.position.x, m.position.z - eu.position.z) < p.r + .4; }
    if (bate && lento < -.35) { lento = 1; estouro(eu.position.x, 1.2, eu.position.z, p.cor || '#b05aff', 10, 5); if (!p.zona) p.dura = 0; Som.pego(); avisar('Você ficou lento!', 900); }
    if (p.dura <= 0) { cena.remove(m); m.material.dispose(); perigos.splice(i, 1); }
  }
}
const velChefe = i => passada(AREAS[i].vel) * [.9, .98, .96, .97, .98, .98, 1, .98, 1.04, 1.04][i];
function moverChefe(c, dt, t) {
  const p = c.m.position, z0 = portaoDe(c.i), dentro = eu.position.z < z0 && eu.position.z > fimDe(c.i), dx = eu.position.x - p.x, dz = eu.position.z - p.z, d = Math.hypot(dx, dz); let alvo, v = velChefe(c.i), anda = true;
  if (c.modo === 'caca') {
    if (!dentro) { c.modo = 'volta'; c.pulo = c.some = null; if (carga && carga.a === c.i && !carga.salvo) { carga.salvo = true; limparPerigos(); Som.salvo(); avisar('Você escapou! Leve o ovo para a base.', 2200); } }
    else {
      alvo = eu.position; c.cd -= dt; c.raiva += dt; v *= 1 + Math.min(.08, c.raiva * .015); if (c.susto > 0) { c.susto -= dt; v = 0; }
      if (c.cd <= 0 && !c.prep) { c.cd = AREAS[c.i].cd * (.85 + Math.random() * .3); c.prep = .4; }
      if (c.prep > 0) { c.prep -= dt; v *= .55; c.m.scale.y = (2 + c.i * .06) * (1 + Math.sin(c.prep * 30) * .12); if (c.prep <= 0) { c.prep = 0; c.m.scale.setScalar(2 + c.i * .06); golpear(c); } }
      if (c.bote > 0) { c.bote -= dt; v *= 1.55; }
      if (d < 2.3 && invul <= 0 && !c.pulo) return pego(c);
    }
  }
  if (c.modo === 'ronda') { c.t += dt; alvo = { x: Math.sin(c.t * .75) * 12, z: c.z0 }; v = 13; if (dentro && d < 8.1 && invul <= 0) acordar(c); }
  if (c.modo === 'volta') { alvo = { x: 0, z: c.z0 }; v *= .8; if (Math.hypot(p.x, p.z - c.z0) < 1.5) { c.modo = 'ronda'; c.t = 0; } }
  if (c.pulo) { const q = c.pulo; q.t += dt / .8; const k = Math.min(1, q.t); p.set(q.x0 + (q.x - q.x0) * k, Math.sin(k * Math.PI) * 7, q.z0 + (q.z - q.z0) * k); if (k === 1) { p.y = 0; c.pulo = null; c.susto = .55; tremor = .5; Som.bum(); estouro(p.x, .3, p.z, AREAS[c.i].chao, 16, 9); } }
  else if (c.some) { c.some.t -= dt; c.m.scale.setScalar((2 + c.i * .06) * Math.max(.05, Math.min(1, c.some.t / .4))); if (c.some.t <= 0) { p.x = c.some.x; p.z = c.some.z; c.some = null; c.m.scale.setScalar(2 + c.i * .06); } }
  else { const ax = alvo.x - p.x, az = alvo.z - p.z, k = Math.hypot(ax, az), s = Math.min(k, v * dt); anda = k > .3; if (k > .01) { p.x += ax / k * s; p.z += az / k * s; if (anda) girar(c.m, Math.atan2(ax, az), dt * 9); } p.z = Math.min(z0 - 1.5, p.z); }
  const br = c.modo === 'caca' ? c.prep > 0 ? .6 : c.bote > 0 ? .4 : Math.min(.18, c.raiva * .03) : 0; c.mat.emissive.setRGB(br, br * .08, br * .04); c.exc.visible = c.modo === 'caca' && (c.raiva < .5 || c.prep > 0); c.exc.position.set(p.x, p.y + 7.4, p.z); if (c.bote > 0 && Math.random() < .5) estouro(p.x, .3, p.z, '#ffffff', 1, 3);
  animarBicho(c.m, t, anda); c.anel.visible = c.modo === 'ronda'; c.anel.position.x = p.x; c.anel.position.z = p.z;
}
function girar(m, a, k) { let d = (a - m.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; m.rotation.y += d * Math.min(1, k); }
function acordar(c) { if (c.modo === 'caca') return; c.modo = 'caca'; c.susto = .4; c.raiva = 0; c.cd = 1; c.prep = c.bote = 0; Som.rugido(); tremor = .3; }
function pego(c) {
  Som.pego(); Som.bum(); estouro(eu.position.x, 1.4, eu.position.z, carga ? '#fffaf0' : '#ffb800', 24, 9); tremor = 1; if (navigator.vibrate) navigator.vibrate(120); const tinha = carga; largar(); limparPerigos(); c.modo = 'volta'; lento = 0; invul = 1.5; eu.position.set(0, 0, portaoDe(c.i) + 4); eu.rotation.y = Math.PI;
  avisar(`${AREAS[c.i].chefe} pegou você!${tinha ? ' O ovo voltou para o ninho.' : ''}`, 2400);
}
let carga = null;
function pegar(i, n) { carga = { a: i, ouro: n.ouro, salvo: false }; cena.remove(n.ovo); n.ovo = null; n.volta = 5; carga.m = criarOvo(i, n.ouro); carga.m.scale.setScalar(1.3); carga.m.position.set(0, 2.5, 0); eu.add(carga.m); Som.pegar(); estouro(n.x, 1.6, n.z, n.ouro ? '#ffc21f' : AREAS[i].cor, 14, 6); acordar(chefes[i]); avisar(n.ouro ? 'Ovo de ouro! Fuja até o portão!' : 'Fuja até o portão!', 1600); }
function largar() { if (carga) { eu.remove(carga.m); carga = null; } }

// ---------- Interface ----------
let tela = 'intro', tAviso; const irPara = t => { tela = t; document.body.dataset.tela = t; if (t !== 'jogo') { soltar(); $('aviso').classList.remove('on'); } };
function avisar(s, ms = 1800) { const a = $('aviso'); a.textContent = s; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), ms); }
function flutuar(s) { if ($('ganhos').childElementCount > 5) return; const e = document.createElement('span'); e.textContent = s; e.style.marginLeft = (Math.random() * 110 - 70) + 'px'; e.onanimationend = () => e.remove(); $('ganhos').append(e); }
let alvoSeta = null;
function objetivo() {
  const n = abertas(), p = AREAS[n], temN = prog.bichos.filter(c => Math.floor(c % 100 / 4) === n - 1).length, ida = i => ({ x: 0, z: fimDe(i) + 13 });
  if (carga) { alvoSeta = { x: 0, z: carga.salvo ? 4 : portaoDe(carga.a) }; return carga.salvo ? 'Leve o ovo para a base' : `Fuja para o portão! Chefe a ${Math.max(0, Math.round(chefes[carga.a].m.position.distanceTo(eu.position) - 2))} m`; }
  const bravo = chefes.find(c => c.modo === "caca"); if (bravo) { alvoSeta = { x: 0, z: portaoDe(bravo.i) }; return `Fuja! ${AREAS[bravo.i].chefe} viu você`; }
  if (temN < 3) { alvoSeta = ida(n - 1); return `Roube ovos n${AREAS[n - 1].g} ${AREAS[n - 1].nome}: ${temN} de 3`; }
  if (!p) { alvoSeta = null; const v = new Set(prog.vistos.map(c => c % 100)).size; return v < 40 ? `Complete a coleção: ${v} de 40 bichos` : 'Coleção completa! Agora busque os de ouro'; }
  alvoSeta = naEsteira ? null : ESTEIRA; const prox = TRILHAS[prog.trilhas];
  return prox && prog.din >= prox.preco ? `Compre a trilha ${prox.nome} na Loja` : `Corra na esteira: ${fmt(prog.vel)} de ${fmt(p.vel)} para abrir ${p.g} ${p.nome}`;
}
const escrever = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
const podeComprar = () => (TRILHAS[prog.trilhas] && prog.din >= TRILHAS[prog.trilhas].preco) || Object.keys(prog.at).some(k => prog.at[k] < ATRIBUTOS[k].max && prog.din >= ATRIBUTOS[k].preco(prog.at[k]));
function atualizarHud() {
  escrever('din', fmt(prog.din)); escrever('renda', `+${fmt(rendaTotal)}/s`); escrever('vel', fmt(prog.vel)); escrever('meta', objetivo()); $('avisoLoja').classList.toggle('on', podeComprar());
  const fuga = chefes.some(c => c.modo === 'caca'); document.body.classList.toggle('fuga', fuga && tela === 'jogo'); Som.tensao(fuga && tela === 'jogo'); $('paraBase').hidden = fuga || eu.position.z > -2; $('correr').hidden = !naEsteira;
  portoes.forEach((b, i) => { b.visible = prog.vel < AREAS[i].vel; });
}
// miniaturas
const fotos = {}, cenaFoto = new THREE.Scene(), camFoto = new THREE.PerspectiveCamera(30, 1, .1, 30), alvoFoto = new THREE.WebGLRenderTarget(160, 160); alvoFoto.texture.encoding = THREE.sRGBEncoding; cenaFoto.add(new THREE.HemisphereLight('#fff', '#aab', .85)); { const l = new THREE.DirectionalLight('#fff', .6); l.position.set(2, 4, 5); cenaFoto.add(l); } camFoto.position.set(2.6, 2.1, 4.6); camFoto.lookAt(0, .82, 0);
function foto(b) {
  if (fotos[b.c]) return fotos[b.c]; const m = criarBicho(b), buf = new Uint8Array(160 * 160 * 4), cx = document.createElement('canvas'); cx.width = cx.height = 160; cenaFoto.add(m); renderer.setRenderTarget(alvoFoto); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(cenaFoto, camFoto); renderer.readRenderTargetPixels(alvoFoto, 0, 0, 160, 160, buf); renderer.setRenderTarget(null); cenaFoto.remove(m); m.traverse(o => o.geometry && o.geometry.dispose());
  const x = cx.getContext('2d'), im = x.createImageData(160, 160); for (let y = 0; y < 160; y++) im.data.set(buf.subarray((159 - y) * 640, (160 - y) * 640), y * 640); x.putImageData(im, 0, 0); return fotos[b.c] = cx.toDataURL();
}
let painel = '';
const btn = (acao, preco, txt) => `<button class="compra" data-acao="${acao}" data-preco="${preco}" ${prog.din < preco ? 'disabled' : ''}>${txt || fmt(preco)}</button>`;
const PAINEIS = {
  loja: ['Loja', () => `<h3>Trilhas</h3><p>Multiplicam a velocidade que você ganha na esteira.</p>` + TRILHAS.map((t, i) => i > prog.trilhas ? '' : `<div class="linha"><div class="marca listras" style="background:linear-gradient(135deg,${t.cores.length > 1 ? t.cores.join() : t.cores[0] + ',' + t.cores[0]});color:#2b2350"></div><div><b>${t.nome}</b><span>Esteira ×${fmt(t.x)}</span></div>${i < prog.trilhas ? `<button class="compra" data-acao="usar${i}" ${i === prog.trilha ? 'disabled' : ''}>${i === prog.trilha ? 'Em uso' : 'Usar'}</button>` : btn('trilha', t.preco)}</div>`).reverse().join('') + '<h3>Atributos</h3>' + Object.entries(ATRIBUTOS).map(([k, a]) => { const n = prog.at[k], cheio = n >= a.max; return `<div class="linha"><div class="marca" style="background:${a.cor}">${n}</div><div><b>${a.nome}</b><span>${a.texto(a.efeito(n))}${cheio ? '' : `, depois ${k === 'ninhos' ? a.efeito(n + 1) : '×' + fmt(a.efeito(n + 1))}`}</span></div>${cheio ? '<button class="compra" disabled>Máximo</button>' : btn(k, a.preco(n))}</div>`; }).join('')],
  bichos: ['Bichos', () => {
    if (!prog.bichos.length) return '<p>Você ainda não tem bichos. Roube um ovo na Fazendinha e leve até a base para abrir.</p>';
    const q = {}; prog.bichos.forEach(c => { q[c] = (q[c] || 0) + 1; }); const us = {}; ativos.forEach(b => { us[b.c] = (us[b.c] || 0) + 1; }); const v = sobra();
    return `<p>Os ${ef('ninhos')} que mais rendem ficam nos ninhos da base, em amarelo aqui.</p><div class="grade">` + Object.keys(q).map(c => bicho(+c)).sort((a, b) => b.renda - a.renda).map(b => `<div class="carta${us[b.c] ? ' usa' : ''}" style="--r:${RARIDADES[b.r].cor}">${q[b.c] > 1 ? `<span class="qt">${q[b.c]}</span>` : ''}<img src="${foto(b)}" alt=""><em>${b.nome}</em><span style="color:${RARIDADES[b.r].cor}">${RARIDADES[b.r].nome}</span><br>${fmt(b.renda * ef('dinheiro'))}/s</div>`).join('') + `</div><button class="vender" data-acao="vender" ${v ? '' : 'disabled'}>${v ? `Vender os que estão fora dos ninhos: ${fmt(v)}` : 'Todos os bichos estão nos ninhos'}</button>`;
  }],
  areas: ['Áreas', () => { const ch = chances(ef('sorte')); return AREAS.map((a, i) => { const ok = prog.vel >= a.vel; return `<div class="area${ok ? '' : ' fechada'}" style="--cor:color-mix(in srgb,${a.cor} 62%,#1c1638)"><div class="cab"><div><b>${i + 1}. ${a.nome}</b><span>${ok ? `Chefe: ${a.chefe}` : `Precisa de ${fmt(a.vel)} de velocidade`}</span></div>${ok ? `<button class="compra" data-acao="ir${i}">Ir</button>` : ''}</div><p>${ok ? a.dica : `Chefe: ${a.chefe}`}</p><div class="quatro">${a.bichos.map((_, r) => { const b = bicho(i * 4 + r), viu = prog.vistos.some(c => c % 100 === b.c); return `<div class="carta${viu ? '' : ' oculto'}"><img src="${foto(b)}" alt=""><em>${viu ? b.nome : '?'}</em>${(ch[r] * 100).toFixed(ch[r] < .1 ? 1 : 0).replace('.', ',')}%</div>`; }).join('')}</div></div>`; }).join(''); }]
};
const sobra = () => { const r = prog.bichos.map(bicho).sort((a, b) => b.renda - a.renda).slice(ef('ninhos')); return r.reduce((s, b) => s + b.renda * 20, 0); };
function abrir(p) { painel = p; $('pTitulo').textContent = PAINEIS[p][0]; $('pCorpo').innerHTML = PAINEIS[p][1](); $('pCorpo').scrollTop = 0; irPara('painel'); }
function redesenhar() { const y = $('pCorpo').scrollTop; $('pCorpo').innerHTML = PAINEIS[painel][1](); $('pCorpo').scrollTop = y; atualizarHud(); }
$('pCorpo').addEventListener('click', e => {
  const b = e.target.closest('[data-acao]'); if (!b || b.disabled) return; const a = b.dataset.acao;
  if (a.startsWith('ir')) { largar(); limparPerigos(); chefes.forEach(c => { if (c.modo === 'caca') c.modo = 'volta'; }); eu.position.set(0, 0, portaoDe(+a.slice(2)) + 5); eu.rotation.y = Math.PI; return irPara('jogo'); }
  if (a.startsWith('usar')) prog.trilha = +a.slice(4);
  else if (a === 'vender') { prog.din += sobra(); prog.bichos = ativos.map(x => x.c); }
  else { const preco = a === 'trilha' ? TRILHAS[prog.trilhas].preco : ATRIBUTOS[a].preco(prog.at[a]); if (prog.din < preco) return Som.nao(); prog.din -= preco; if (a === 'trilha') prog.trilha = prog.trilhas++; else prog.at[a]++; }
  Som.compra(); recontar(); if (a === 'ninhos' || a === 'vender') arrumarBase(); pintarRastro(); salvar(); redesenhar();
});
document.querySelectorAll('[data-abrir]').forEach(b => b.addEventListener('click', () => { Som.ligar(); abrir(b.dataset.abrir); }));
const pintarSom = () => { Som.mudo(prog.mudo); $('som').lastChild.textContent = prog.mudo ? 'Mudo' : 'Som'; $('som').setAttribute('aria-pressed', prog.mudo); }; $('som').addEventListener('click', () => { prog.mudo = !prog.mudo; Som.ligar(); pintarSom(); salvar(); }); pintarSom();
$('fechar').addEventListener('click', () => irPara('jogo')); $('painel').addEventListener('click', e => { if (e.target === $('painel')) irPara('jogo'); });
$('paraBase').addEventListener('click', () => { eu.position.set(0, 0, carga ? 1.5 : 9); eu.rotation.y = 0; });

// ---------- Abrir ovo ----------
const cenaOvo = new THREE.Scene(); cenaOvo.add(new THREE.HemisphereLight('#fff', '#99a', .8)); { const l = new THREE.DirectionalLight('#fff', .6); l.position.set(2, 5, 6); cenaOvo.add(l); }
const raios = new THREE.Mesh(new THREE.CircleGeometry(9, 32), basico('#ffffff', .25)); { const g = new THREE.BufferGeometry(), v = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = a + .26; v.push(0, 0, 0, Math.cos(a) * 14, Math.sin(a) * 14, 0, Math.cos(b) * 14, Math.sin(b) * 14, 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); raios.geometry = g; } raios.position.set(0, 1.4, -4); cenaOvo.add(raios);
let aberto = null; const cascas = [];
function mostrarOvo() {
  const o = prog.ovo; irPara('ovo'); if (aberto) cenaOvo.remove(aberto.m); aberto = { m: criarOvo(o.a, o.ouro), toques: 0, sacode: 0, t: 0 }; aberto.m.scale.setScalar(2.4); aberto.m.position.y = 1.5; cenaOvo.add(aberto.m); cenaOvo.background = new THREE.Color(AREAS[o.a].cor).lerp(new THREE.Color('#1c1638'), .5);
  $('oRar').textContent = ''; $('oNome').textContent = o.ouro ? 'Ovo de ouro!' : `Ovo d${AREAS[o.a].g} ${AREAS[o.a].nome}`; $('oTexto').textContent = 'Toque 3 vezes para quebrar a casca'; $('oBotao').textContent = 'Quebrar';
}
function tocarOvo() {
  if (tela !== 'ovo' || !aberto) return; Som.ligar();
  if (aberto.b) { if (aberto.t < .5) return; cenaOvo.remove(aberto.m); aberto = null; irPara('jogo'); return; }
  aberto.toques++; aberto.sacode = .35; Som.racha(); if (aberto.toques < 3) { $('oTexto').textContent = aberto.toques === 1 ? 'Está rachando...' : 'Só mais um!'; return; }
  const o = prog.ovo, b = bicho(o.a * 4 + sortear(ef('sorte')) + (o.ouro ? 100 : 0)), novo = !prog.vistos.includes(b.c); prog.ovo = null; prog.bichos.push(b.c); if (novo) prog.vistos.push(b.c); recontar(); arrumarBase(); salvar();
  cenaOvo.remove(aberto.m); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(geoBola, basico(i % 2 ? '#fffaf0' : AREAS[o.a].cor)); m.scale.setScalar(.12 + Math.random() * .16); m.position.set(0, 1.5, 0); m.userData = { x: Math.random() * 6 - 3, y: Math.random() * 5 + 1, z: Math.random() * 3 }; cenaOvo.add(m); cascas.push(m); }
  aberto = { m: criarBicho(b), b, t: 0, sacode: 0 }; cenaOvo.add(aberto.m); Som.nasce(b.r); const r = RARIDADES[b.r]; $('oRar').textContent = r.nome; $('oRar').style.background = r.cor; $('oNome').textContent = b.nome; $('oTexto').textContent = `${novo ? 'Bicho novo! ' : ''}Rende ${fmt(b.renda * ef('dinheiro'))} por segundo${ativos.some(x => x.c === b.c) ? '' : ', mas seus ninhos já têm melhores'}`; $('oBotao').textContent = 'Continuar';
}
$('ovo').addEventListener('click', tocarOvo);

// ---------- Entradas ----------
let dedo = null, ox = 0, oy = 0, jx = 0, jy = 0; const teclas = {}, bola = $('bola');
function soltar() { dedo = null; jx = jy = 0; bola.style.cssText = ''; bola.firstElementChild.style.transform = ''; }
const manche = e => { let x = e.clientX - ox, y = e.clientY - oy; const d = Math.hypot(x, y), k = Math.min(1, 50 / (d || 1)); x *= k; y *= k; bola.firstElementChild.style.transform = `translate(${x}px,${y}px)`; jx = Math.abs(d) < 8 ? 0 : x / 50; jy = Math.abs(d) < 8 ? 0 : y / 50; };
$('c').addEventListener('pointerdown', e => { Som.ligar(); if (tela !== 'jogo' || dedo !== null) return; dedo = e.pointerId; try { $('c').setPointerCapture(dedo); } catch {} ox = e.clientX; oy = e.clientY; bola.style.cssText = `left:${ox}px;top:${oy}px;bottom:auto`; });
$('c').addEventListener('pointermove', e => { if (e.pointerId === dedo) manche(e); }); for (const n of ['pointerup', 'pointercancel']) $('c').addEventListener(n, e => { if (e.pointerId === dedo) soltar(); });
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k === 'escape' && tela === 'painel') irPara('jogo'); if (k.startsWith('arrow') && tela === 'jogo') e.preventDefault(); if (k === ' ' && naEsteira && tela === 'jogo' && !e.repeat) { e.preventDefault(); impulso(); } teclas[k] = true; }); addEventListener('keyup', e => { teclas[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; soltar(); });
let naEsteira = false, extra = 0, ultimo = 0;
function impulso() { const a = performance.now(); if (a - ultimo < 110) return; ultimo = a; extra = Math.min(1, extra + .3); prog.vel += ganhoEsteira() * .2; Som.passo(); }
$('correr').addEventListener('pointerdown', e => { e.preventDefault(); impulso(); });

// ---------- Laço ----------
let vx = 0, vz = 0, tremor = 0, tempo = 0, tHud = 0, tGanho = 0, tSalvar = 0, antesAreas = 0, tPasso = 0; const camPos = new THREE.Vector3(0, 13, 24), olhar = new THREE.Vector3(0, 1, 4), v3 = new THREE.Vector3();
function mover(dt) {
  let x = jx + (teclas.d || teclas.arrowright ? 1 : 0) - (teclas.a || teclas.arrowleft ? 1 : 0), z = jy + (teclas.s || teclas.arrowdown ? 1 : 0) - (teclas.w || teclas.arrowup ? 1 : 0); const f = Math.hypot(x, z); if (f > 1) { x /= f; z /= f; }
  const p = eu.position, anda = f > .1, v = passada(prog.vel) * (lento > 0 ? .56 : 1); lento -= dt; invul -= dt; vx = anda ? x * v : 0; vz = anda ? z * v : 0;
  let nx = p.x + vx * dt, nz = p.z + vz * dt; nx = Math.max(-19.4, Math.min(19.4, nx)); nz = Math.min(BASE_Z - 3, Math.max(-COMP * 10 + 2, nz));
  for (let i = 0; i < 10; i++) { const g = portaoDe(i), fechado = prog.vel < AREAS[i].vel || (carga && !carga.salvo && i > carga.a); // portões e muros
    if (Math.abs(nz - g) < 1.1) { if (Math.abs(nx) > 7) { if (Math.abs(p.z - g) >= 1.1) nz = g + Math.sign(p.z - g) * 1.1; else nx = Math.sign(nx) * 7; } if (fechado && p.z > g && nz < g + 1.1) { nz = g + 1.1; if (i && anda && prog.vel < AREAS[i].vel) avisar(`${AREAS[i].nome} precisa de ${fmt(AREAS[i].vel)} de velocidade`, 1500); } } }
  for (const o of pedras) { const dx = nx - o.x, dz = nz - o.z, d = Math.hypot(dx, dz), r = o.r + .6; if (d < r && d > .001) { nx = o.x + dx / d * r; nz = o.z + dz / d * r; } }
  p.x = nx; p.z = nz; if (anda) girar(eu, Math.atan2(vx, vz), dt * 14);
  naEsteira = !carga && Math.abs(p.x - ESTEIRA.x) < ESTEIRA.w && Math.abs(p.z - ESTEIRA.z) < ESTEIRA.d; p.y = naEsteira ? .45 : 0; if (naEsteira && !anda) { girar(eu, Math.PI, dt * 9); p.x += (ESTEIRA.x - p.x) * dt * 4; p.z += (ESTEIRA.z - p.z) * dt * 4; }
  const corre = anda || naEsteira; animarBicho(eu, tempo * (1 + extra * .6), corre); eu.userData.bracos.forEach((b, i) => { b.rotation.x = carga ? -2.9 : corre ? Math.sin(tempo * 14) * (i ? .9 : -.9) : 0; });
  if (anda && (tPasso -= dt) < 0) { tPasso = .24; Som.passo(); if (!naEsteira) estouro(p.x, .2, p.z, '#ffffff', 2, 1.6); }
  if (corre && (cRastro -= dt) < 0) { cRastro = .035; const q = pontos[iRastro++ % N_RASTRO]; q.x = p.x + Math.random() * .5 - .25; q.y = p.y + .4 + Math.random() * .7; q.z = p.z + (naEsteira && !anda ? .8 : 0); q.t = 0; q.vz = naEsteira && !anda ? 7 : 0; }
  const a = areaEm(p.z);
  if (!carga && a >= 0) for (const n of ninhos[a]) if (n.ovo && Math.hypot(n.x - p.x, n.z - p.z) < 2.3) { pegar(a, n); break; }
  if (carga && p.z > .6) { prog.ovo = { a: carga.a, ouro: carga.ouro }; largar(); salvar(); mostrarOvo(); }
}
function passo(dt) {
  tempo += dt; prog.din += rendaTotal * dt;
  if (naEsteira) { const g = ganhoEsteira() * dt; prog.vel += g; }
  extra = Math.max(0, extra - dt * 1.5);
  if (tela === 'jogo') {
    mover(dt); if (tela === 'jogo') { const a = areaEm(eu.position.z); for (const c of chefes) if (Math.abs(c.i - Math.max(0, a)) <= 1 || c.modo !== 'ronda') moverChefe(c, dt, tempo + c.i); moverPerigos(dt); }
    if (naEsteira && (tGanho -= dt) < 0) { tGanho = .7; flutuar('+' + fmt(ganhoEsteira() * (.7 + extra * 1.2))); }
    const n = abertas(); if (n > antesAreas && antesAreas) { Som.abre(); avisar(`${AREAS[n - 1].nome} abriu! Você já é rápido o bastante.`, 3200); salvar(); } antesAreas = n;
  }
  ninhos.forEach((l, i) => l.forEach(n => { if (!n.ovo && (n.volta -= dt) <= 0) porOvo(i, n); else if (n.ovo) { n.ovo.visible = Math.abs(n.z - eu.position.z) < 130; n.ovo.rotation.y = tempo; n.ovo.position.y = 1.35 + Math.sin(tempo * 2 + n.x) * .1; } })); chefes.forEach(c => { c.m.visible = Math.abs(c.m.position.z - eu.position.z) < 130; if (!c.m.visible) c.anel.visible = c.exc.visible = false; });
  bichosBase.forEach((b, i) => { b.visible = eu.position.z > -90; animarBicho(b, tempo + i * 1.7, false); b.rotation.y = 2.4 + Math.sin(tempo * .5 + i) * .6; });
  pontos.forEach((q, i) => { q.t += dt * 1.8; if (q.vz) q.z += q.vz * dt; const s = Math.max(0, 1 - q.t); M4.makeScale(s, s, s); M4.setPosition(q.x, q.y, q.z); rastro.setMatrixAt(i, M4); }); rastro.instanceMatrix.needsUpdate = true;
  moverPo(dt); eu.userData.corpo.rotation.x += ((vx || vz ? .16 : 0) - eu.userData.corpo.rotation.x) * Math.min(1, dt * 10);
  if (amigo) { const p = eu.position, a = eu.rotation.y, q = amigo.position, ax = p.x - Math.sin(a) * 2 + Math.cos(a) * 1.5 - q.x, az = p.z - Math.cos(a) * 2 - Math.sin(a) * 1.5 - q.z, d = Math.hypot(ax, az); if (d > 25) q.copy(p); else { q.x += ax * Math.min(1, dt * 6); q.z += az * Math.min(1, dt * 6); } animarBicho(amigo, tempo, d > .6); girar(amigo, d > .6 ? Math.atan2(ax, az) : a, dt * 8); }
  { const f = fovBase + (document.body.classList.contains('fuga') ? 7 : 0); if (Math.abs(f - cam.fov) > .05) { cam.fov += (f - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); } }
  if ((tHud -= dt) < 0) { tHud = .12; atualizarHud(); if (tela === 'painel') document.querySelectorAll('#pCorpo [data-preco]').forEach(b => { b.disabled = prog.din < +b.dataset.preco; }); }
  if ((tSalvar -= dt) < 0) { tSalvar = 5; if (tela !== 'intro') salvar(); }
  animarCenario(tempo, dt, eu.position.z, naEsteira, eu.position.x);
  // seta e câmera
  const p = eu.position, d = alvoSeta && tela === 'jogo' ? Math.hypot(alvoSeta.x - p.x, alvoSeta.z - p.z) : 0; seta.visible = d > 6; if (seta.visible) { const a = Math.atan2(alvoSeta.x - p.x, alvoSeta.z - p.z); seta.position.set(p.x + Math.sin(a) * 2.6, .5 + Math.sin(tempo * 6) * .12, p.z + Math.cos(a) * 2.6); seta.rotation.y = a; }
  const volta = carga ? 1 : 0; if (tela === 'intro') { camPos.set(Math.sin(tempo * .2) * 4, 7, 22); olhar.set(0, 3.5, 0); } else { v3.set(p.x * .85, 14.5 + volta * 4, p.z + 14 - volta * 2); camPos.lerp(v3, Math.min(1, dt * (camPos.distanceTo(v3) > 40 ? 99 : 6))); v3.set(p.x * .85, 1, p.z - 4 + volta * 7); olhar.lerp(v3, Math.min(1, dt * (olhar.distanceTo(v3) > 40 ? 99 : 6))); }
  cam.position.copy(camPos); tremor = Math.max(0, tremor - dt * 1.6); if (tremor && !calmo) { cam.position.x += (Math.random() - .5) * tremor; cam.position.y += (Math.random() - .5) * tremor; } cam.lookAt(olhar); sol.position.set(p.x * .5 + 14, 34, p.z + 12); sol.target.position.set(p.x * .5, 0, p.z - 4);
  if (tela === 'ovo' && aberto) { aberto.t += dt; aberto.sacode = Math.max(0, aberto.sacode - dt); raios.rotation.z = tempo * .3; if (aberto.b) { aberto.m.rotation.y = .5 + Math.sin(aberto.t * 1.3) * .5; aberto.m.scale.setScalar((camOvo.aspect < 1 ? .95 : 1.5) * Math.min(1, aberto.t * 4) * (1 + Math.max(0, .3 - aberto.t) * .6)); aberto.m.position.y = camOvo.aspect < 1 ? 1.1 : .5; animarBicho(aberto.m, tempo, false); } else { aberto.m.rotation.z = Math.sin(aberto.sacode * 50) * aberto.sacode * .8 + Math.sin(tempo * 3) * .04; aberto.m.rotation.y = tempo * .4; } }
  for (let i = cascas.length - 1; i >= 0; i--) { const m = cascas[i], u = m.userData; u.y -= 12 * dt; m.position.x += u.x * dt; m.position.y += u.y * dt; m.position.z += u.z * dt; if (m.position.y < -5) { cenaOvo.remove(m); m.material.dispose(); cascas.splice(i, 1); } }
}
let antes = 0, lentos = 0, quadros = 0;
function quadro(t) {
  requestAnimationFrame(quadro); const real = (t - antes) / 1000; antes = t; const dt = Math.min(.05, real || 0); passo(dt);
  // rendimento e esteira continuam mesmo com quadro lento
  if (real > .05 && real < 5) prog.din += rendaTotal * (real - dt);
  if (tela === 'ovo') renderer.render(cenaOvo, camOvo); else renderer.render(cena, cam);
  if (real < .2) { quadros++; if (real > .024) lentos++; if (quadros >= 90) { if (lentos > 50 && escala > 1) { escala = Math.max(1, escala - .35); medir(); } quadros = lentos = 0; } }
}
$('jogar').addEventListener('click', () => {
  Som.ligar(); irPara('jogo'); const seg = prog.hora ? Math.min(14400, (Date.now() - prog.hora) / 1000) : 0, g = seg > 60 ? rendaTotal * seg * .25 : 0;
  if (prog.ovo) mostrarOvo(); else if (g) avisar(`Seus bichos renderam ${fmt(g)} enquanto você estava fora`, 3500); prog.din += g; salvar();
});
addEventListener('resize', medir); document.addEventListener('visibilitychange', () => { if (document.hidden && tela !== 'intro') salvar(); });
medir(); recontar(); arrumarBase(); pintarRastro(); antesAreas = abertas(); atualizarHud(); requestAnimationFrame(quadro);
window.ovo = { prog, eu, chefes, passo, ninhos, perigos, abrir, mostrarOvo, tocarOvo, recontar, arrumarBase, get carga() { return carga; }, get tela() { return tela; }, get naEsteira() { return naEsteira; }, joy(x, y) { jx = x; jy = y; }, render: () => renderer.info.render };
