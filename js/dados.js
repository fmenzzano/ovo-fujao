// Tudo que define o equilíbrio do jogo fica aqui.
const COMP = 75, LARG = 20; // comprimento e meia largura de cada área
const RARIDADES = [
  { nome: 'Comum', cor: '#5f6b7a', peso: 60, vale: 1 }, { nome: 'Raro', cor: '#1769d2', peso: 27, vale: 2.5 },
  { nome: 'Épico', cor: '#8a2fd0', peso: 10, vale: 7 }, { nome: 'Lendário', cor: '#c2570c', peso: 3, vale: 25 }
];
// golpes: bote (corrida), bola (projétil), pulo, poca (zonas no chão), some (teleporte)
const AREAS = [
  { nome: 'Fazendinha', g: 'a', vel: 0, renda: 1, chao: '#7cc552', lado: '#5aa53c', ceu: '#9fdcff', cor: '#e8503a', chefe: 'Galo Zangado', golpes: ['bote'], cd: 3.4, dica: 'Dá botes. Desvie para o lado.',
    bichos: [['Galinha', { t: 'ave', c: '#ffffff', c2: '#e8503a', bico: '#ffae2b', crista: 1 }], ['Cachorro', { t: 'quad', c: '#c98a4b', c2: '#fff0d8', orelha: 'caida', cauda: 'fina' }], ['Gato', { t: 'quad', c: '#f59a3c', c2: '#fff0d8', orelha: 'ponta', cauda: 'longa', listra: '#c96f1c' }], ['Vaca', { t: 'quad', c: '#ffffff', c2: '#ffb3b8', orelha: 'caida', mancha: '#33303a', chifre: '#e8dcc0', cauda: 'fina' }]] },
  { nome: 'Floresta', g: 'a', vel: 40, renda: 6, chao: '#4c9a4a', lado: '#357a3c', ceu: '#b5e6c8', cor: '#8b5a2b', chefe: 'Urso Comilão', golpes: ['bote', 'pulo'], cd: 2.6, dica: 'Dá botes e pula em cima de você.',
    bichos: [['Coelho', { t: 'quad', c: '#e9e2da', c2: '#ffb3c7', orelha: 'longa', cauda: 'bola' }], ['Esquilo', { t: 'quad', c: '#b5602c', c2: '#ffe0b8', orelha: 'ponta', cauda: 'felpuda' }], ['Raposa', { t: 'quad', c: '#ee6b22', c2: '#ffffff', orelha: 'ponta', cauda: 'felpuda' }], ['Veado', { t: 'quad', c: '#a8713f', c2: '#ffe9c9', orelha: 'caida', galhada: 1, cauda: 'bola' }]] },
  { nome: 'Praia', g: 'a', vel: 250, renda: 36, chao: '#f2d68c', lado: '#35b4d8', ceu: '#8fe3f7', cor: '#ef5a3c', chefe: 'Caranguejo Rei', golpes: ['bola', 'bote'], cd: 3.3, tiro: '#8fe9ff', dica: 'Atira bolhas que deixam você lento e avança.',
    bichos: [['Tartaruga', { t: 'quad', c: '#7cc46a', c2: '#d9f0b0', casco: '#2f7d4f' }], ['Siri', { t: 'siri', c: '#ef5a3c', c2: '#ffd2b8' }], ['Gaivota', { t: 'ave', c: '#ffffff', c2: '#8c9bab', bico: '#ffb52b' }], ['Golfinho', { t: 'peixe', c: '#4c9fd8', c2: '#dff3ff' }]] },
  { nome: 'Deserto', g: 'o', vel: 1200, renda: 210, chao: '#e8b565', lado: '#cf8f42', ceu: '#ffd9a0', cor: '#7a2f6b', chefe: 'Escorpião Gigante', golpes: ['poca', 'bote', 'bola'], cd: 2.6, tiro: '#9b4fd0', dica: 'Espalha veneno no chão, atira e avança.',
    bichos: [['Lagarto', { t: 'quad', c: '#8fbf4a', c2: '#e6f2a8', cauda: 'longa', baixo: 1 }], ['Camelo', { t: 'quad', c: '#d5a05c', c2: '#f3dcb0', corcova: 1, orelha: 'redonda', cauda: 'fina' }], ['Cobra', { t: 'cobra', c: '#d8573c', c2: '#ffd76a' }], ['Feneco', { t: 'quad', c: '#f3d3a0', c2: '#ffffff', orelha: 'longa', cauda: 'felpuda' }]] },
  { nome: 'Geleira', g: 'a', vel: 6000, renda: 1250, chao: '#e8f4fb', lado: '#a9d6ee', ceu: '#cfeaff', cor: '#6fb7dd', chefe: 'Ieti das Neves', golpes: ['bola', 'pulo'], cd: 1.6, tiro: '#ffffff', dica: 'Joga neve sem parar e pula longe.',
    bichos: [['Pinguim', { t: 'ave', c: '#2b3550', c2: '#ffffff', bico: '#ffae2b', barriga: 1 }], ['Foca', { t: 'peixe', c: '#8d9cb0', c2: '#e6edf5' }], ['Lobo', { t: 'quad', c: '#7d8a9c', c2: '#eef3f8', orelha: 'ponta', cauda: 'felpuda' }], ['Urso polar', { t: 'quad', c: '#f8fbff', c2: '#cfe0ec', orelha: 'redonda', gordo: 1, cauda: 'bola' }]] },
  { nome: 'Selva', g: 'a', vel: 30000, renda: 7500, chao: '#3f8f3a', lado: '#1f6a37', ceu: '#a5e39a', cor: '#3a3440', chefe: 'Gorila Rei', golpes: ['pulo', 'bote'], cd: 1.8, tiro: '#ff7a2b', dica: 'Pula em cima de você. Saia do círculo.',
    bichos: [['Macaco', { t: 'bip', c: '#8a5430', c2: '#f3cd9f', orelha: 'redonda', cauda: 'longa' }], ['Papagaio', { t: 'ave', c: '#2fb457', c2: '#f0392f', bico: '#ffce3a' }], ['Onça', { t: 'quad', c: '#f2ab32', c2: '#fff0cf', orelha: 'redonda', mancha: '#5a3410', cauda: 'longa' }], ['Elefante', { t: 'quad', c: '#8f9cb3', c2: '#c9d2e0', orelha: 'aba', tromba: 1, gordo: 1, cauda: 'fina' }]] },
  { nome: 'Pântano', g: 'o', vel: 150000, renda: 45000, chao: '#6d8a4a', lado: '#4a6a52', ceu: '#c0cf9a', cor: '#58a532', chefe: 'Sapo Bocudo', golpes: ['pulo', 'bola'], cd: 1.35, tiro: '#b6f04a', dica: 'Pula longe e cospe três gosmas.',
    bichos: [['Sapo', { t: 'sapo', c: '#5fb53a', c2: '#e2f5a8' }], ['Capivara', { t: 'quad', c: '#9a6a3c', c2: '#6f4826', orelha: 'redonda', gordo: 1 }], ['Jacaré', { t: 'quad', c: '#3f8a4a', c2: '#cfe89a', baixo: 1, bocao: 1, cauda: 'longa' }], ['Axolote', { t: 'quad', c: '#ffa3c4', c2: '#ffe0ec', branquia: '#e84a86', baixo: 1, cauda: 'longa' }]] },
  { nome: 'Vulcão', g: 'o', vel: 500000, renda: 270000, chao: '#5a4248', lado: '#ff6a1f', ceu: '#ffa477', cor: '#d8301c', chefe: 'Dragão de Lava', golpes: ['poca', 'bola', 'bote'], cd: 1.75, tiro: '#ff6a1f', dica: 'Cospe fogo, avança e deixa lava no chão.',
    bichos: [['Salamandra', { t: 'quad', c: '#f2552c', c2: '#ffd23a', baixo: 1, cauda: 'longa' }], ['Javali de brasa', { t: 'quad', c: '#5a3238', c2: '#ff8a3a', crina: '#ff6a1f', presa: 1, cauda: 'fina' }], ['Fênix', { t: 'ave', c: '#ff7a1f', c2: '#ffd23a', bico: '#8a2a12', crista: 1 }], ['Dragãozinho', { t: 'quad', c: '#d8301c', c2: '#ffc93a', asa: '#8a1a1a', chifre: '#ffe6b0', cauda: 'longa' }]] },
  { nome: 'Espaço', g: 'o', vel: 1800000, renda: 1.6e6, chao: '#5b4e92', lado: '#2a2258', ceu: '#241c52', cor: '#38d6c4', chefe: 'Robô Guardião', golpes: ['some', 'bola'], cd: 1.05, tiro: '#4affe0', dica: 'Aparece na sua frente e atira três raios.',
    bichos: [['Alien', { t: 'bip', c: '#6fe06a', c2: '#d8ffd0', antena: '#ff5ad0' }], ['Robocão', { t: 'quad', c: '#b9c6d6', c2: '#38d6c4', orelha: 'ponta', antena: '#ff5a4a', cauda: 'fina' }], ['Gato cósmico', { t: 'quad', c: '#5a3fc0', c2: '#ff9af0', orelha: 'ponta', listra: '#ff9af0', cauda: 'longa' }], ['Baleia estelar', { t: 'peixe', c: '#2f3fae', c2: '#ffe27a' }]] },
  { nome: 'Reino Dourado', g: 'o', vel: 8000000, renda: 1e7, chao: '#ffe08a', lado: '#fff6da', ceu: '#ffd1ec', cor: '#f5a800', chefe: 'Rei dos Ovos', golpes: ['bote', 'bola', 'pulo', 'some', 'poca'], cd: 0.8, tiro: '#ffd23a', dica: 'Usa os golpes de todos os outros.',
    bichos: [['Unicórnio', { t: 'quad', c: '#ffffff', c2: '#ffd6f2', unicornio: 1, crina: '#e86ad0', orelha: 'ponta', cauda: 'felpuda' }], ['Pégaso', { t: 'quad', c: '#dff0ff', c2: '#ffffff', asa: '#ffffff', crina: '#5aa8ff', orelha: 'ponta', cauda: 'felpuda' }], ['Grifo', { t: 'quad', c: '#c98a3a', c2: '#ffffff', asa: '#f3dcb0', bicoQ: '#ffb52b', orelha: 'ponta', cauda: 'fina' }], ['Dragão dourado', { t: 'quad', c: '#ffc21f', c2: '#fff2b0', asa: '#ff8a1f', chifre: '#ffffff', coroa: 1, cauda: 'longa' }]] }
];
const TRILHAS = [
  { nome: 'Poeira', x: 1, preco: 0, cores: ['#d9c7a3'] }, { nome: 'Folhas', x: 2, preco: 200, cores: ['#5cc24a', '#a6e05a'] },
  { nome: 'Bolhas', x: 5, preco: 3000, cores: ['#6fd9ff', '#e2faff'] }, { nome: 'Areia', x: 12, preco: 28000, cores: ['#ffc75a', '#ff9a3a'] },
  { nome: 'Gelo', x: 30, preco: 220000, cores: ['#bfeaff', '#ffffff'] }, { nome: 'Flores', x: 70, preco: 1600000, cores: ['#ff7ab8', '#ffe05a', '#7ae08a'] },
  { nome: 'Gosma', x: 170, preco: 12000000, cores: ['#9cf03a', '#4aa81f'] }, { nome: 'Fogo', x: 400, preco: 80000000, cores: ['#ff4a1f', '#ffc21f'] },
  { nome: 'Cometa', x: 1000, preco: 500000000, cores: ['#7a5aff', '#4affe0', '#ffffff'] }, { nome: 'Arco-íris', x: 2500, preco: 3500000000, cores: ['#ff4a4a', '#ffb52b', '#ffe94a', '#4ad46a', '#4aa8ff', '#b05aff'] }
];
const ATRIBUTOS = {
  dinheiro: { nome: 'Dinheiro', cor: '#1f9d4d', max: 20, preco: n => 80 * 5 ** n, efeito: n => 1 + n * .5, texto: e => `Bichos rendem ×${fmt(e)}` },
  sorte: { nome: 'Sorte', cor: '#1769d2', max: 15, preco: n => 120 * 5.5 ** n, efeito: n => 1 + n * .3, texto: e => `Chance de bicho raro ×${fmt(e)}` },
  esteira: { nome: 'Esteira', cor: '#c2570c', max: 20, preco: n => 100 * 5 ** n, efeito: n => 1 + n * .5, texto: e => `Velocidade por segundo ×${fmt(e)}` },
  ninhos: { nome: 'Ninhos', cor: '#8a2fd0', max: 8, preco: n => 250 * 9 ** n, efeito: n => 4 + n, texto: e => `${e} bichos rendendo ao mesmo tempo` }
};
const DOURADO = 5; // bicho dourado rende 5 vezes mais
// código do bicho: área * 4 + raridade, +100 se for dourado
const bicho = c => { const g = c >= 100, k = c % 100, a = Math.floor(k / 4), r = k % 4, [nome, spec] = AREAS[a].bichos[r]; return { c, a, r, g, nome: nome + (g ? ' de ouro' : ''), spec, renda: AREAS[a].renda * RARIDADES[r].vale * (g ? DOURADO : 1) }; };
const chances = s => { const p = RARIDADES.map((r, i) => r.peso * s ** [0, .5, 1, 1.25][i]), t = p.reduce((a, b) => a + b); return p.map(x => x / t); };
const sortear = (s, rnd = Math.random()) => { const p = chances(s); let r = 3; for (let i = 0; i < 4; i++) { if (rnd < p[i]) { r = i; break; } rnd -= p[i]; } return r; };
const passada = v => 9 + 3 * Math.log10(1 + v / 10); // velocidade do número para o mundo 3D
function fmt(n) {
  if (n < 1000) return (n % 1 && n < 100 ? Math.round(n * 10) / 10 : Math.floor(n)).toLocaleString('pt-BR');
  const u = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx']; let i = -1; while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
  return (Math.floor(n * 10) / 10).toLocaleString('pt-BR') + u[i];
}
