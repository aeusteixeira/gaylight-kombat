import type { Scene } from 'phaser';
import type { Personagem } from '../config/personagens';
import type { Folha, Pose } from './folhas';

// Boneca provisoria: desenhada em baixa resolucao e ampliada, para combinar com o pixel art.
type P = [number, number]; // x para a frente, y para cima, a partir do meio dos pes
interface Osso { quadril: P; pescoco: P; cabeca: P; pernas: P[][]; bracos: P[][] }

const POSES: Record<Exclude<Pose, 'selfie' | 'furia' | 'muque' | 'bronze' | 'encanto' | 'andar' | 'conjura' | 'abalada' | 'entrada' | 'navalha' | 'show' | 'bafo' | 'cartao' | 'marmita' | 'ofendida' | 'pisao' | 'gata' | 'danca' | 'socao' | 'taco' | 'sopra' | 'bobe' | 'tropeco' | 'rata' | 'leque' | 'fecha'>, Osso> = {
  parada: { quadril: [-2, 42], pescoco: [2, 76], cabeca: [6, 95], pernas: [[[-10, 20], [-14, 3]], [[10, 20], [12, 3]]], bracos: [[[-8, 56], [8, 62]], [[18, 58], [28, 72]]] },
  soco: { quadril: [6, 40], pescoco: [18, 73], cabeca: [25, 91], pernas: [[[-10, 22], [-26, 3]], [[22, 22], [24, 3]]], bracos: [[[0, 58], [10, 66]], [[40, 72], [66, 75]]] },
  chute: { quadril: [0, 44], pescoco: [-14, 75], cabeca: [-15, 94], pernas: [[[-2, 22], [-6, 3]], [[36, 56], [74, 64]]], bracos: [[[-30, 60], [-20, 72]], [[4, 60], [16, 70]]] },
  especial: { quadril: [-2, 42], pescoco: [8, 75], cabeca: [15, 93], pernas: [[[-10, 20], [-16, 3]], [[10, 20], [16, 3]]], bracos: [[[-10, 58], [0, 48]], [[26, 70], [32, 90]]] },
  rasteira: { quadril: [-10, 16], pescoco: [-20, 46], cabeca: [-22, 64], pernas: [[[-2, 22], [-14, 3]], [[30, 10], [74, 5]]], bracos: [[[-34, 30], [-38, 4]], [[-4, 40], [8, 52]]] },
  defesa: { quadril: [-6, 38], pescoco: [-6, 70], cabeca: [-6, 87], pernas: [[[-16, 20], [-20, 3]], [[6, 20], [10, 3]]], bracos: [[[14, 58], [18, 82]], [[20, 66], [10, 88]]] },
  apanha: { quadril: [6, 42], pescoco: [-12, 72], cabeca: [-24, 86], pernas: [[[-4, 20], [-10, 3]], [[20, 24], [30, 8]]], bracos: [[[-24, 58], [-34, 70]], [[8, 78], [26, 92]]] },
  caida: { quadril: [-12, 14], pescoco: [26, 14], cabeca: [46, 15], pernas: [[[-34, 10], [-56, 5]], [[-32, 16], [-52, 8]]], bracos: [[[38, 6], [60, 5]], [[14, 8], [4, 4]]] },
  vitoria: { quadril: [0, 43], pescoco: [0, 78], cabeca: [0, 97], pernas: [[[-10, 20], [-14, 3]], [[10, 20], [14, 3]]], bracos: [[[-24, 86], [-32, 108]], [[24, 86], [32, 108]]] },
};

const LARG = 160;
const ALT = 128;
const MEIO = 74;
const CHAO = 124;
const ZOOM = 3;
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
const mistura = (c: number, alvo: number, t: number) => {
  const canal = (s: number) => Math.round(((c >> s) & 255) * (1 - t) + ((alvo >> s) & 255) * t) << s;
  return canal(16) | canal(8) | canal(0);
};

function desenha(c: CanvasRenderingContext2D, o: Osso, p: Personagem, engorda: number, corpo: string, detalhe: string) {
  const px = ([x, y]: P): P => [MEIO + x, CHAO - y];
  const linha = (pts: P[], grossura: number) => {
    c.lineWidth = grossura + engorda * 2;
    c.beginPath();
    pts.map(px).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };
  const bola = (pt: P, r: number) => {
    const [x, y] = px(pt);
    c.beginPath();
    c.arc(x, y, r + engorda, 0, 7);
    c.fill();
  };
  /** Contorno proprio, para a parte nao sumir em cima do corpo. */
  const separado = (pinta: () => void) => {
    const [antes, cor] = [engorda, c.fillStyle];
    engorda += 1.5;
    c.fillStyle = c.strokeStyle = '#150a1e';
    pinta();
    engorda = antes;
    c.fillStyle = c.strokeStyle = cor;
    pinta();
  };
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = c.strokeStyle = detalhe;
  linha([o.pescoco, ...o.bracos[0]], 10);
  linha([o.quadril, ...o.pernas[0]], 12);
  c.fillStyle = c.strokeStyle = corpo;
  linha([o.quadril, ...o.pernas[1]], 12);
  linha([o.quadril, o.pescoco], 28);
  bola(o.quadril, 16);
  if (p.silhueta.saia) {
    const [qx, qy] = o.quadril;
    const deitada = Math.abs(o.pescoco[1] - qy) < 5;
    const barra: P[] = deitada ? [[qx + 8, qy + 14], [qx - 22, qy + 12], [qx - 24, 2], [qx + 8, 0]] : [[qx - 15, qy + 8], [qx - 25, qy - 20], [qx + 23, qy - 20], [qx + 15, qy + 8]];
    c.lineWidth = 4 + engorda * 2;
    c.beginPath();
    barra.map(px).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fill();
    c.stroke();
  }
  separado(() => bola(o.cabeca, 16));
  if (p.silhueta.bobes) {
    c.fillStyle = detalhe;
    const giro = Math.atan2(o.cabeca[1] - o.pescoco[1], o.cabeca[0] - o.pescoco[0]);
    for (const a of [-1.15, -0.4, 0.35, 1.1]) bola([o.cabeca[0] + Math.cos(giro + a) * 17, o.cabeca[1] + Math.sin(giro + a) * 17], 5.5);
    c.fillStyle = corpo;
  }
  separado(() => {
    linha([[o.pescoco[0], o.pescoco[1] - 4], ...o.bracos[1]], 10);
    bola(o.bracos[1][1], 7);
  });
}

export function criaSilhueta(cena: Scene, p: Personagem): Folha {
  const nomes = Object.keys(POSES) as (keyof typeof POSES)[];
  const textura = cena.textures.createCanvas(p.id, LARG * ZOOM * 4, ALT * ZOOM * 2)!;
  const destino = textura.getContext();
  destino.imageSmoothingEnabled = false;
  const quadros: Folha['quadros'] = {};
  nomes.forEach((pose, i) => {
    const tela = document.createElement('canvas');
    [tela.width, tela.height] = [LARG, ALT];
    const c = tela.getContext('2d', { willReadFrequently: true })!;
    desenha(c, POSES[pose], p, 2, '#150a1e', '#150a1e');
    desenha(c, POSES[pose], p, 0, hex(p.cor), hex(mistura(p.cor, 0x2a0a3a, 0.4)));
    // Sombreado por cima do que ja foi pintado, e borda seca de pixel.
    c.globalCompositeOperation = 'source-atop';
    const luz = c.createLinearGradient(0, 10, 0, ALT);
    luz.addColorStop(0, 'rgba(255,240,200,.28)');
    luz.addColorStop(0.5, 'rgba(0,0,0,0)');
    luz.addColorStop(1, 'rgba(30,0,50,.55)');
    c.fillStyle = luz;
    c.fillRect(0, 0, LARG, ALT);
    const img = c.getImageData(0, 0, LARG, ALT);
    for (let k = 3; k < img.data.length; k += 4) img.data[k] = img.data[k] > 110 ? 255 : 0;
    c.putImageData(img, 0, 0);
    const [x, y, w, h] = [(i % 4) * LARG * ZOOM, Math.floor(i / 4) * ALT * ZOOM, LARG * ZOOM, ALT * ZOOM];
    destino.drawImage(tela, x, y, w, h);
    textura.add(`corpo_${pose}`, 0, x, y, w, h);
    quadros[`corpo_${pose}`] = { x, y, w, h, ox: (LARG / 2 - MEIO) * ZOOM, oy: (ALT / 2 - CHAO) * ZOOM };
  });
  textura.refresh();
  return { altura: 340, quadros };
}
