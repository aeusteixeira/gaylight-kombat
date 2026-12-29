import type { Scene } from 'phaser';

// Cenario desenhado por codigo em 1/3 do tamanho e ampliado: pesa zero no download.
const L = 580;
const A = 260;
export const BOTECO = { largura: L * 3, altura: A * 3, topo: -20 };
const PISO = 176;
const FONTE = '"Press Start 2P"';

export function criaBoteco(cena: Scene) {
  if (cena.textures.exists('boteco')) return;
  const tela = document.createElement('canvas');
  [tela.width, tela.height] = [L, A];
  const c = tela.getContext('2d', { willReadFrequently: true })!;
  // Sorteio com semente: o boteco e sempre o mesmo.
  let semente = 7;
  const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const r = (cor: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = cor;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const caixa = (cor: string, borda: string, x: number, y: number, w: number, h: number) => {
    r(borda, x - 1, y - 1, w + 2, h + 2);
    r(cor, x, y, w, h);
  };
  /** Texto sem borrado: escreve 8x maior e le o meio de cada pixel da fonte. */
  const texto = (s: string, x: number, y: number, cor: string) => {
    const t = document.createElement('canvas');
    [t.width, t.height] = [s.length * 64, 96];
    const k = t.getContext('2d', { willReadFrequently: true })!;
    k.font = `64px ${FONTE}`;
    k.textBaseline = 'alphabetic';
    k.fillText(s, 0, 80);
    const { data } = k.getImageData(0, 0, t.width, 96);
    for (let l = 0; l < 12; l++) {
      for (let q = 0; q < s.length * 8; q++) if (data[((l * 8 + 4) * t.width + q * 8 + 4) * 4 + 3] > 128) r(cor, x + q, y + l - 2, 1, 1);
    }
  };

  // Parede: tinta verde gasta em cima, azulejo embaixo.
  r('#1f5a4c', 0, 0, L, A);
  for (let i = 0; i < 260; i++) r(sorte() > 0.5 ? '#226353' : '#1a4f43', sorte() * L, sorte() * 112, 3 + sorte() * 16, 1 + sorte() * 3);
  r('#12382f', 0, 0, L, 9);
  r('#0d2923', 0, 9, L, 2);
  for (let y = 112; y < PISO; y += 11) {
    for (let x = 0; x < L; x += 11) {
      const azul = ((x + y - 112) / 11) % 2 === 0;
      r(azul ? '#2f6ea3' : '#c9d6d2', x, y, 10, 10);
      r(azul ? '#3f86bf' : '#e2ebe6', x, y, 10, 2);
      if (azul) r('#8fc1e3', x + 4, y + 4, 2, 2);
      if (sorte() > 0.95) r('#6d7d78', x + 2, y + 5, 5, 1);
    }
  }
  r('#5a2f16', 0, 109, L, 4);
  r('#7d4522', 0, 109, L, 1);

  // Prateleira de garrafas.
  const garrafas = ['#2f7d3a', '#8a4b16', '#d9b95b', '#b8322f', '#dfe8e4', '#3b5fa8', '#e07b1f'];
  const prateleira = (x: number, y: number, w: number) => {
    r('rgba(0,0,0,.28)', x + 2, y + 4, w, 5);
    for (let g = x + 3; g < x + w - 7; g += 8 + Math.floor(sorte() * 3)) {
      const cor = garrafas[Math.floor(sorte() * garrafas.length)];
      const h = 13 + Math.floor(sorte() * 6);
      r('#10231e', g - 1, y - h - 1, 7, h + 1);
      r(cor, g, y - h + 5, 5, h - 5);
      r(cor, g + 1, y - h, 3, 5);
      r('#f1e2b8', g, y - h + 8, 5, 4);
      r('rgba(255,255,255,.5)', g, y - h + 5, 1, h - 6);
    }
    r('#6b3a1b', x, y, w, 4);
    r('#8e5429', x, y, w, 1);
  };
  prateleira(196, 78, 188);
  prateleira(196, 104, 188);

  // Letreiro.
  caixa('#2a0d24', '#0f0610', 214, 34, 152, 21);
  for (const [cor, d] of [['#8c1746', 1], ['#ff4d8d', 0]] as const) texto('BAR DO BABADO', 238 + d, 41 + d, cor);
  for (let x = 216; x < 364; x += 8) {
    r(x % 16 ? '#ffd23f' : '#fff3b0', x, 35, 2, 2);
    r(x % 16 ? '#fff3b0' : '#ffd23f', x, 51, 2, 2);
  }

  // Lousa.
  c.save();
  c.translate(6, 10);
  caixa('#1c2723', '#6b3a1b', 88, 26, 92, 62);
  r('#8e5429', 87, 25, 94, 1);
  texto('FIADO', 113, 30, '#f4f1de');
  texto('SÓ AMANHÃ', 98, 41, '#f4f1de');
  r('#5b6b64', 96, 54, 76, 1);
  texto('PINGA  2', 101, 58, '#ffd23f');
  texto('OVO    1', 101, 68, '#ff9ec4');
  texto('ABRAÇO 0', 101, 78, '#9be08a');
  c.restore();

  // Geladeira.
  caixa('#c9322c', '#3d0d0b', 24, 62, 50, 122);
  r('#e4574f', 24, 62, 50, 3);
  r('#a3231e', 70, 62, 4, 122);
  caixa('#16323f', '#5e1310', 30, 80, 38, 72);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 5; x++) {
      r('#3f2410', 32 + x * 7, 84 + y * 17, 5, 13);
      r('#e8b23a', 32 + x * 7, 89 + y * 17, 5, 4);
    }
    r('#7fa3ad', 30, 97 + y * 17, 38, 1);
  }
  r('rgba(190,235,255,.16)', 30, 80, 14, 72);
  texto('GELA', 33, 68, '#ffffff');

  // Televisao no suporte, com o jogo passando.
  c.save();
  c.translate(0, 9);
  r('#222', 432, 0, 4, 36);
  caixa('#26262b', '#0b0b0d', 406, 32, 58, 40);
  r('#2f8f46', 411, 36, 48, 31);
  r('#37a552', 411, 36, 12, 31);
  r('#37a552', 435, 36, 12, 31);
  r('#e9f5e9', 434, 36, 1, 31);
  r('#ffd23f', 422, 48, 2, 5);
  r('#ffd23f', 428, 55, 2, 5);
  r('#d8342b', 444, 46, 2, 5);
  r('#ffffff', 437, 54, 2, 2);
  r('#0b0b0d', 411, 36, 20, 5);
  r('#fff', 413, 38, 5, 1);
  r('#fff', 422, 38, 5, 1);

  // Santo com luz vermelha.
  caixa('#3a1c4a', '#c79a3b', 490, 34, 26, 34);
  r('#f2d9a0', 499, 40, 8, 8);
  r('#c0392b', 496, 48, 14, 16);
  r('#fff1c1', 502, 36, 2, 3);
  r('#ff4030', 500, 72, 6, 4);
  r('#7a4a12', 494, 76, 18, 3);

  // Relogio parado na hora de beber.
  r('#0f0f12', 536, 38, 28, 28);
  r('#f5efdc', 538, 40, 24, 24);
  r('#0f0f12', 549, 44, 2, 9);
  r('#0f0f12', 550, 51, 7, 2);

  c.restore();

  // Balcao.
  r('#3a1d0d', 190, 128, 200, 52);
  for (let x = 194; x < 388; x += 24) {
    r('#5a2f16', x, 136, 20, 42);
    r('#6f3d1e', x, 136, 20, 2);
    r('#472410', x + 17, 138, 3, 40);
  }
  r('#a56a38', 184, 122, 212, 8);
  r('#c98b50', 184, 122, 212, 2);
  r('#59300f', 184, 130, 212, 2);
  // Estufa de salgado e copos.
  caixa('rgba(255,214,120,.55)', '#8a8f94', 336, 98, 44, 23);
  r('#b9bec2', 336, 109, 44, 1);
  for (let i = 0; i < 5; i++) {
    r('#c9791f', 339 + i * 8, 104, 6, 5);
    r('#e09a3a', 339 + i * 8, 115, 6, 5);
  }
  for (const x of [204, 212, 296]) {
    r('#e6f3f0', x, 113, 5, 9);
    r('#e8b23a', x + 1, 116, 3, 6);
  }

  // Piso de caquinho vermelho.
  r('#6e231c', 0, PISO, L, A - PISO);
  const tons = ['#8e3026', '#a33a2c', '#7c281f', '#b34a36', '#c9a04a', '#93332a', '#5a1a18'];
  for (let y = PISO + 2, h = 3; y < A; y += h + 1, h += 0.55) {
    const passo = h * 2.3;
    for (let x = -sorte() * passo; x < L; ) {
      const w = passo * (0.6 + sorte() * 0.8);
      r(tons[Math.floor(sorte() * (sorte() > 0.75 ? 7 : 4))], x, y, w - 1, h);
      x += w;
    }
  }
  r('#2b0c0c', 0, PISO, L, 2);

  // Mesas de plastico e engradados nas pontas.
  const mesa = (x: number, cor: string, escura: string) => {
    r('rgba(0,0,0,.35)', x - 4, 200, 66, 5);
    r(escura, x + 6, 158, 4, 44);
    r(escura, x + 48, 158, 4, 44);
    r(cor, x, 152, 58, 7);
    r('#fff6', x, 152, 58, 1);
    r(escura, x, 159, 58, 2);
    r('#4a2a10', x + 14, 134, 6, 18);
    r('#e8b23a', x + 14, 141, 6, 5);
    r('#4a2a10', x + 15, 129, 4, 6);
    r('#e6f3f0', x + 28, 143, 5, 9);
    r('#e8b23a', x + 29, 146, 3, 6);
    r('#e6f3f0', x + 38, 143, 5, 9);
  };
  mesa(96, '#ffd23f', '#c4931a');
  mesa(424, '#ffd23f', '#c4931a');
  for (const [x, y, cor] of [[516, 168, '#d8342b'], [516, 146, '#e8b23a'], [550, 168, '#e8b23a']] as const) {
    caixa(cor, '#2b0c0c', x, y, 32, 20);
    for (let i = 0; i < 4; i++) r('rgba(0,0,0,.4)', x + 3 + i * 7, y + 6, 5, 9);
    r('rgba(255,255,255,.35)', x, y, 32, 2);
  }

  // Varal de luzinhas e bandeirinhas.
  const bandeiras = ['#ff4d8d', '#ffd23f', '#4dc3ff', '#9be08a', '#ff8a3d', '#b86bff'];
  for (let x = 0; x < L; x += 11) {
    const y = 11 + Math.sin(((x % 145) / 145) * Math.PI) * 9;
    r('#0d2923', x, y, 11, 1);
    c.fillStyle = bandeiras[(x / 11) % 6];
    c.beginPath();
    c.moveTo(x + 1, y + 1);
    c.lineTo(x + 9, y + 1);
    c.lineTo(x + 9, y + 11);
    c.lineTo(x + 5, y + 7);
    c.lineTo(x + 1, y + 11);
    c.fill();
  }

  const textura = cena.textures.createCanvas('boteco', L * 3, A * 3)!;
  const k = textura.getContext();
  k.imageSmoothingEnabled = false;
  k.drawImage(tela, 0, 0, L * 3, A * 3);
  // Luz: quente no meio, escura nas pontas, para as lutadoras saltarem do fundo.
  const luz = k.createRadialGradient(L * 1.5, 420, 160, L * 1.5, 420, 1000);
  luz.addColorStop(0, 'rgba(60,20,50,.22)');
  luz.addColorStop(0.55, 'rgba(24,6,36,.5)');
  luz.addColorStop(1, 'rgba(10,2,20,.88)');
  k.fillStyle = luz;
  k.fillRect(0, 0, L * 3, A * 3);
  const poca = (x: number, y: number, raio: number, cor: string) => {
    const g = k.createRadialGradient(x, y, 0, x, y, raio);
    g.addColorStop(0, cor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    k.globalCompositeOperation = 'lighter';
    k.fillStyle = g;
    k.fillRect(x - raio, y - raio, raio * 2, raio * 2);
    k.globalCompositeOperation = 'source-over';
  };
  poca(870, 130, 420, 'rgba(255,60,140,.26)');
  poca(870, 640, 620, 'rgba(255,170,80,.2)');
  poca(1509, 249, 130, 'rgba(255,50,30,.4)');
  poca(1305, 183, 170, 'rgba(90,220,130,.2)');
  poca(147, 350, 190, 'rgba(120,200,255,.18)');
  textura.refresh();
}

/** Freguesia no balcao: vultos que pulam quando a pancada e boa. */
export function criaFregues(cena: Scene) {
  if (cena.textures.exists('fregues')) return;
  const t = cena.textures.createCanvas('fregues', 44 * 3, 46 * 3)!;
  const k = t.getContext();
  const r = (cor: string, x: number, y: number, w: number, h: number) => {
    k.fillStyle = cor;
    k.fillRect(x * 3, y * 3, w * 3, h * 3);
  };
  /** Forma redonda em pixel: uma faixa por linha. */
  const oval = (cor: string, cx: number, cy: number, rx: number, ry: number) => {
    for (let y = -ry; y <= ry; y++) {
      const m = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2));
      r(cor, cx - m, cy + y, m * 2, 1);
    }
  };
  oval('#160a1d', 17, 38, 16, 17);
  oval('#160a1d', 17, 14, 9, 10);
  oval('#33203a', 17, 39, 14, 16);
  oval('#4a3040', 17, 14, 7, 8);
  r('#160a1d', 7, 8, 21, 3); // bone
  oval('#5a2440', 16, 6, 8, 4);
  r('#160a1d', 28, 27, 9, 5);
  r('#33203a', 28, 28, 8, 3);
  r('#e6f3f0', 34, 18, 6, 11);
  r('#e8b23a', 35, 21, 4, 7);
  r('#fff', 34, 17, 6, 3);
  t.refresh();
}
