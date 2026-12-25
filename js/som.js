// Sons sintetizados, sem arquivos.
const Som = (() => {
  let c, g, mudo = false;
  const nota = (f, d = .12, tipo = 'square', v = .12, f2 = f, at = 0) => { if (!c || mudo) return; const o = c.createOscillator(), a = c.createGain(), t = c.currentTime + at; o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(g); o.start(t); o.stop(t + d + .02); };
  const seq = (fs, p = .08, tipo, v) => fs.forEach((f, i) => nota(f, p * 1.8, tipo, v, f, i * p));
  return {
    ligar() { if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); g = c.createGain(); g.gain.value = .6; g.connect(c.destination); } if (c.state === 'suspended') c.resume(); },
    mudo(v) { mudo = v; }, passo: () => nota(150, .05, 'triangle', .05, 90), pegar: () => seq([440, 660, 880], .06), rugido: () => { nota(150, .5, 'sawtooth', .16, 60); nota(95, .5, 'square', .1, 45); },
    golpe: () => nota(320, .25, 'sawtooth', .07, 120), pego: () => seq([330, 247, 165], .13, 'sawtooth', .13), salvo: () => seq([523, 659, 784], .08), racha: () => nota(900, .07, 'square', .12, 300),
    nasce: r => seq([[523, 659, 784], [523, 659, 784, 1047], [523, 659, 784, 1047, 1319], [523, 784, 1047, 1319, 1568, 2093]][r], .1, 'triangle', .2), compra: () => seq([784, 1175], .07, 'square', .1), nao: () => nota(160, .15, 'square', .1, 110), abre: () => seq([392, 523, 659, 784, 1047], .09, 'triangle', .2)
  };
})();
