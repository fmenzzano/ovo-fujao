// Sons sintetizados, sem arquivos.
const Som = (() => {
  let c, g, mudo = false, passoM = 0, prox = 0, fuga = false;
  const CALMA = [0, 4, 7, 12, 7, 4, 9, 7, 5, 9, 12, 9, 7, 11, 14, 11], TENSA = [0, 0, 3, 0, 7, 0, 6, 3, 0, 0, 3, 0, 8, 7, 6, 3], hz = n => 220 * 2 ** (n / 12);
  function musica() { if (!c || mudo || document.hidden || c.state !== 'running') return; const p = fuga ? .115 : .2; if (prox < c.currentTime) prox = c.currentTime + .05; while (prox < c.currentTime + .3) { const k = passoM++ % 16, at = prox - c.currentTime; if (fuga) { nota(hz(TENSA[k]), .1, 'square', .035, undefined, at); if (k % 2 === 0) nota(hz(TENSA[k & 8] - 24), .1, 'sawtooth', .06, undefined, at); if (k % 4 === 0) nota(120, .09, 'triangle', .16, 45, at); } else { nota(hz(CALMA[k] + 12), .2, 'triangle', .035, undefined, at); if (k % 4 === 0) nota(hz([0, -3, 5, 7][k / 4] - 12), .5, 'triangle', .07, undefined, at); } prox += p; } }
  const nota = (f, d = .12, tipo = 'square', v = .12, f2 = f, at = 0) => { if (!c || mudo) return; const o = c.createOscillator(), a = c.createGain(), t = c.currentTime + at; o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(g); o.start(t); o.stop(t + d + .02); };
  const seq = (fs, p = .08, tipo, v) => fs.forEach((f, i) => nota(f, p * 1.8, tipo, v, f, i * p));
  return {
    ligar() { if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); g = c.createGain(); g.gain.value = .6; g.connect(c.destination); setInterval(musica, 120); } if (c.state === 'suspended') c.resume(); },
    mudo(v) { mudo = v; }, tensao(v) { if (v !== fuga) { fuga = v; passoM = 0; } }, bum: () => { nota(90, .3, 'triangle', .3, 35); nota(60, .3, 'square', .1, 30); }, passo: () => nota(150, .05, 'triangle', .05, 90), pegar: () => seq([440, 660, 880], .06), rugido: () => { nota(150, .5, 'sawtooth', .16, 60); nota(95, .5, 'square', .1, 45); },
    golpe: () => nota(320, .25, 'sawtooth', .07, 120), pego: () => seq([330, 247, 165], .13, 'sawtooth', .13), salvo: () => seq([523, 659, 784], .08), racha: () => nota(900, .07, 'square', .12, 300),
    nasce: r => seq([[523, 659, 784], [523, 659, 784, 1047], [523, 659, 784, 1047, 1319], [523, 784, 1047, 1319, 1568, 2093]][r], .1, 'triangle', .2), compra: () => seq([784, 1175], .07, 'square', .1), nao: () => nota(160, .15, 'square', .1, 110), abre: () => seq([392, 523, 659, 784, 1047], .09, 'triangle', .2)
  };
})();
