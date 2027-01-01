import { type FX, type GameObjects, Scene } from 'phaser';
import { type Pose, corpoDe, imagemDoEfeito, preparaFolha, quadrosDaPose } from '../arte/folhas';
import { CENAS, REPLAY, type IdDaCena } from '../config/cenas';
import type { Camada, Cena, Curva, DeAte, Mundo, Plano } from '../config/cenas/tipos';
import type { Personagem } from '../config/personagens';
import { medoDe } from '../config/medos';
import { type Peca, Palco3d } from './palco3d';
import { Novela } from './novela';
import { pintaOlho } from '../arte/olhos';
import { calaCanto, fala, preparaCanto, repete, tocaMusica } from '../som/musicas';
import { silencia, toca, tocaDe } from '../som/som';

const FONTE = '"Press Start 2P"';
const FAIXA = 84; // altura padrao das faixas pretas
const imagens = import.meta.glob<string>('../gerado/cenas/*.webp', { eager: true, query: '?url', import: 'default' });
export const chaveDe = (imagem: string) => `cena-${imagem.replace('/', '-')}`;

/** Pede uma imagem de assets/cenas, se ainda nao estiver carregada. */
export function carregaImagem(cena: Scene, nome: string) {
  const url = imagens[`../gerado/cenas/${nome.replace('/', '-')}.webp`];
  if (url && !cena.textures.exists(chaveDe(nome))) cena.load.image(chaveDe(nome), url);
}

/** Pede o que sobra dela numa fatality; quem nao tem o desenho proprio usa a pose daquela morte. */
export function carregaSobra(cena: Scene, qual: string, ela: string) {
  if (imagens[`../gerado/cenas/objetos-${qual}-${ela}.webp`]) return carregaImagem(cena, `objetos/${qual}-${ela}`);
  if (qual !== 'garrafa' && qual !== 'formada' && qual !== 'buraco') return;
  carregaImagem(cena, `poses/${ela}`);
  if (qual === 'garrafa') carregaImagem(cena, 'objetos/garrafa-matilda');
}

/** Monta na hora a sobra que falta: ela boiando na garrafa, ou soterrada de folheto. */
export function montaSobra(cena: Scene, qual: string, ela: string) {
  const [chave, poses, vidro] = [`objetos/${qual}-${ela}`, `poses/${ela}`, 'objetos/garrafa-matilda'].map(chaveDe);
  if (cena.textures.exists(chave) || !cena.textures.exists(poses)) return;
  const folha = cena.textures.get(poses).getSourceImage() as HTMLImageElement;
  const casa = folha.width / 3;
  const pose = (k: CanvasRenderingContext2D, n: number, x: number, y: number, lado: number) => k.drawImage(folha, (n % 3) * casa, Math.floor(n / 3) * casa, casa, casa, x, y, lado, lado);
  if (qual === 'formada') {
    const t = cena.textures.createCanvas(chave, 520, 400)!;
    pose(t.getContext(), 7, 0, -120, 520);
    return void t.refresh();
  }
  if (qual === 'buraco') { // o formato dela afundado no chao: a beirada de terra e o escuro por dentro
    const t = cena.textures.createCanvas(chave, 560, 170)!;
    const k = t.getContext();
    const forma = document.createElement('canvas');
    forma.width = forma.height = 520;
    const f = forma.getContext('2d')!;
    pose(f, 4, 0, 0, 520); // de pernas abertas e punhos no alto: o formato se le bem
    f.globalCompositeOperation = 'source-in';
    for (const [cor, y, cresce] of [['#7a4a26', 0, 24], ['#c98a4e', 5, 12], ['#120a08', 9, 0]] as const) {
      f.fillStyle = cor;
      f.fillRect(0, 0, 520, 520);
      k.drawImage(forma, 20 - cresce / 2, 8 + y - cresce / 4, 520 + cresce, 140 + cresce / 2);
    }
    return void t.refresh();
  }
  if (qual !== 'garrafa' || !cena.textures.exists(vidro)) return;
  const g = cena.textures.get(vidro).getSourceImage() as HTMLImageElement;
  const { width: w, height: h } = g;
  const t = cena.textures.createCanvas(chave, w, h)!;
  const k = t.getContext();
  k.drawImage(g, 0, 0);
  // Troca quem esta dentro: pinga nova por cima, ela boiando, e o rotulo volta para a frente.
  const pinga = k.createRadialGradient(w * 0.44, h * 0.42, 10, w * 0.5, h * 0.56, w * 0.44);
  pinga.addColorStop(0, '#f2b83c');
  pinga.addColorStop(1, '#a8640f');
  k.fillStyle = pinga;
  k.beginPath();
  k.ellipse(w * 0.505, h * 0.565, w * 0.425, h * 0.29, 0, 0, Math.PI * 2);
  k.fill();
  pose(k, 6, w * 0.13, h * 0.24, w * 0.74);
  k.fillStyle = 'rgba(255,196,70,.16)';
  k.fill();
  k.strokeStyle = 'rgba(255,255,255,.6)';
  k.lineWidth = 9;
  k.lineCap = 'round';
  k.beginPath();
  k.ellipse(w * 0.505, h * 0.565, w * 0.38, h * 0.25, 0, Math.PI * 1.05, Math.PI * 1.32);
  k.stroke();
  const [rx, ry, rl, ra] = [w * 0.215, h * 0.775, w * 0.58, h * 0.145];
  k.drawImage(g, rx, ry, rl, ra, rx, ry, rl, ra);
  t.refresh();
}

/** Qual arquivo de assets/cenas a camada usa. As que mudam com a adversaria dependem do id dela. */
function imagemDa(c: Camada, ela: string): string | undefined {
  if (c.rosto) return `rostos/${ela}${c.arte ? `-${c.arte}` : ''}`;
  if (c.tipo === 'olhar') return `olhares/${ela}`;
  if (c.tipo === 'medo') return medoDe(ela).imagem;
  if (c.tipo === 'planta') return 'planta/vaso';
  if (c.tipo === 'copos') return 'objetos/copo1';
  if (c.tipo === 'carimbo') return 'objetos/carimbo';
  if (c.tipo === 'mandala') return 'matilda/mandala';
  return c.imagem?.replace('{ela}', ela);
}

/** O fatality acaba com o melhor pedaco de novo, em camera lenta, filmado do outro lado pelo Thaluxo. */
function comReplay(cena: Cena): Cena {
  const qual = REPLAY[cena.id];
  if (qual === undefined) return cena;
  const { texto: _a, textoDela: _b, deNovo: _c, titulo: _d, musica: _e, calaMusica: _f, silencio: _g, borrao: _h, ...p } = cena.planos[qual];
  return { ...cena, planos: [...cena.planos, { ...p, replay: true, fala: 'n-denovo', lenta: { de: 0, ate: p.dura, vel: 0.6 } }] };
}

/** Cena com sorteio: escolhe os planos da vez e acerta o relogio de cada um. Contra o Thaluxo nao ha replay: e ele quem filma. */
function monta(cena: Cena, ela: string): Cena {
  if (!cena.sorteia) return ela === 'thaluxo' ? cena : comReplay(cena);
  const { depoisDo, opcoes, horas } = cena.sorteia;
  const baralho = [...opcoes];
  const escolhidos = horas.map((h) => {
    const [p] = baralho.splice(Math.floor(Math.random() * baralho.length), 1);
    return { ...p, camadas: p.camadas.map((c) => (c.tipo === 'relogio' ? { ...c, horas: h } : c)) };
  });
  const planos = [...cena.planos];
  planos.splice(depoisDo + 1, 0, ...escolhidos);
  return { ...cena, planos };
}

/** Onde a cara entra na planta: fracao do vaso, e altura da cara em relacao a ele. */
const CARA_NA_PLANTA = { x: 0.5, y: 0.325, altura: 0.42 };

/** A cara dela no meio das folhas. Sem assets/cenas/caras/<id>.png, recorta a cabeca da folha. */
export function criaCaraDaPlanta(cena: Scene, ela: Personagem) {
  const chave = chaveDe(`caras/${ela.id}`);
  if (cena.textures.exists(chave)) return cena.add.image(0, 0, chave);
  const folha = preparaFolha(cena, ela);
  const nome = quadrosDaPose(folha, 'parada')[0];
  const q = folha.quadros[nome];
  const pes = q.h / 2 - q.oy; // da borda de cima ate a base do corpo, no recorte
  const [topo, queixo] = [Math.max(0, pes - folha.altura), Math.min(q.h, pes - ela.nariz.y + 46)];
  const meio = q.w / 2 - q.ox + ela.nariz.x * 0.5;
  const img = cena.add.image(0, 0, corpoDe(ela), nome).setCrop(meio - 75, topo, 150, queixo - topo);
  return img.setOrigin(meio / q.w, (topo + queixo) / 2 / q.h).setData('altura', queixo - topo).setFlipX(false);
}

/** Vaso com a base em x, y e a cara encaixada. `cresce` de 0 a 1 revela de baixo para cima. */
export function poePlanta(vaso: GameObjects.Image, cara: GameObjects.Image, x: number, y: number, altura: number, cresce = 1, amassa = 0, giro = 0) {
  const k = altura / vaso.height;
  const [sx, sy] = [k * (1 + amassa * 0.5), k * (1 - amassa)];
  vaso.setOrigin(0.5, 1).setPosition(x, y).setScale(sx, sy).setRotation(giro);
  const visivel = Math.min(1, cresce / 0.62);
  vaso.setCrop(0, vaso.height * (1 - visivel), vaso.width, vaso.height * visivel);
  const sai = Math.min(1, Math.max(0, (cresce - 0.6) / 0.22));
  const pula = sai < 1 ? sai * (1 + Math.sin(sai * Math.PI) * 0.5) : 1;
  const alto = (1 - CARA_NA_PLANTA.y) * vaso.height * sy;
  const kc = ((CARA_NA_PLANTA.altura * altura) / ((cara.getData('altura') as number | undefined) ?? cara.height)) * pula;
  cara.setVisible(sai > 0).setPosition(x + (CARA_NA_PLANTA.x - 0.5) * vaso.width * sx + Math.sin(giro) * alto, y - Math.cos(giro) * alto).setScale(kc * (1 + amassa * 0.5), kc * (1 - amassa)).setRotation(giro);
}

/** Caixinha da Pepe: fundo, a boneca, o brilho do plastico e a frente por cima. Origem na base. */
export const ALTO_DA_CAIXINHA = 400;
const JANELA = { x0: 0.1663, y0: 0.2472, x1: 0.8306, y1: 0.7912, etiqueta: 0.888 }; // em fracao da frente
export function criaCaixinha(cena: Scene, ela: Personagem) {
  const chave = chaveDe('pepe/caixinha');
  const caixa = cena.add.container(0, 0);
  if (!cena.textures.exists(chave)) return caixa;
  const frente = cena.add.image(0, 0, chave).setOrigin(0.5, 1);
  frente.setScale(ALTO_DA_CAIXINHA / frente.height);
  const [L, A] = [frente.displayWidth, ALTO_DA_CAIXINHA];
  const [x, y, l, alt] = [(JANELA.x0 - 0.5) * L, (JANELA.y0 - 1) * A, (JANELA.x1 - JANELA.x0) * L, (JANELA.y1 - JANELA.y0) * A];
  const g = cena.add.graphics().fillStyle(0x2a1650).fillRect(x - 3, y - 3, l + 6, alt + 6);
  for (let i = 0; i < 9; i++) g.fillStyle(0x4a2a86, 0.8).fillTriangle(0, y + alt * 0.6, x + (l * i) / 9, y, x + (l * (i + 0.5)) / 9, y);
  const folha = preparaFolha(cena, ela);
  const nome = quadrosDaPose(folha, 'parada')[0];
  const q = folha.quadros[nome];
  const k = Math.min((alt * 0.94) / q.h, (l * 0.94) / q.w);
  const boneca = cena.add.image(0, y + alt - 4, corpoDe(ela), nome).setOrigin(0.5, 1).setScale(-k, k);
  const brilho = cena.add.graphics();
  for (const [em, larg] of [[0.16, 0.13], [0.36, 0.05]]) brilho.fillStyle(0xffffff, 0.2).fillPoints([[em + larg, 0], [em, 0], [em - 0.16, 1], [em - 0.16 + larg, 1]].map(([px, py]) => ({ x: x + Math.max(0, px) * l, y: y + py * alt })), true);
  const etiqueta = cena.add.text(0, (JANELA.etiqueta - 1) * A, 'NUNCA TIRAR\nDA EMBALAGEM', { fontFamily: FONTE, fontSize: '32px', color: '#5a1030', align: 'center', lineSpacing: 6 }).setOrigin(0.5);
  etiqueta.setScale((L * 0.6) / etiqueta.width);
  return caixa.add([g, boneca, brilho, frente, etiqueta]).setData('boneca', boneca);
}

/** Bola em degraus, para combinar com o desenho em pixel. */
function bola(g: GameObjects.Graphics, x: number, y: number, r: number, cor: number, ponto: number) {
  g.fillStyle(cor);
  for (let d = -r; d < r; d += ponto) {
    const meia = Math.round(Math.sqrt(Math.max(0, r * r - (d + ponto / 2) ** 2)) / ponto) * ponto;
    if (meia > 0) g.fillRect(x - meia, y + d, meia * 2, ponto + 0.5);
  }
}

/** Mesa do bar: onde cada copo pousa e em que ordem. Os tres primeiros ficam no meio, na frente. */
const COPOS = (() => {
  const lugares = [0, 1, 2, 3].flatMap((f) => Array.from({ length: 9 - f }, (_, n) => ({
    x: 0.5 + ((n - (8 - f) / 2) / (8 - f)) * (0.86 + f * 0.06) + (((n * 7 + f * 3) % 5) - 2) * 0.006,
    y: 0.665 + f * 0.085 + ((n * 5 + f) % 3) * 0.008, tam: 0.17 + f * 0.035, em: 0,
  })));
  const primeiros = [...lugares].sort((a, b) => Math.hypot(a.x - 0.5, a.y - 0.84) - Math.hypot(b.x - 0.5, b.y - 0.84)).slice(0, 3);
  lugares.forEach((l, i) => (l.em = primeiros.includes(l) ? [0.06, 0.2, 0.26][primeiros.indexOf(l)] : 0.38 + (((i * 11) % 31) / 31) * 0.5));
  return lugares;
})();
/** Chuva: onde cada peca pousa (em larguras dela), em que altura da pilha, quando e com que giro. A primeira e a certeira. */
const PILHA = [[0, 0, 0.1, 0.03], [-1.15, 0, 0.17, -0.1], [1.2, 0, 0.23, 0.12], [-0.55, 0.78, 0.3, 0.14], [0.6, 0.8, 0.35, -0.12], [-2.3, 0, 0.39, 0.08], [2.35, 0, 0.42, -0.06], [0.05, 1.56, 0.46, 0.05], [-1.7, 0.76, 0.5, -0.16], [1.75, 0.78, 0.53, 0.16], [-0.6, 2.2, 0.57, -0.2], [0.62, 2.25, 0.6, 0.2]];
const anda = (a: number, curva: Curva = 'suave') => (curva === 'bate' ? 1 - (1 - a) ** 4 : curva === 'acelera' ? a ** 2.6 : a * a * (3 - 2 * a));
const BORRAO = 130; // ms
/** Saraivada de cofres. Partes do plano: chegam juntos do ceu, tudo quieto, abrem, e um atrasado ainda cai na cabeca dela. */
const SARAIVA = { desce: -0.04, bate: 0.045, fim: 0.27, abre: 0.38, atrasado: 0.74, cabeca: 0.88 };
/** Ceu em camadas, do fundo para a frente. z e a distancia: quanto maior, mais perto e mais depressa passa. */
const CEU = [
  ...Array.from({ length: 19 }, (_, i) => ({ nuvem: i % 3, x: ((i * 61) % 97) / 97, y: 0.1 + ((i * 37) % 89) / 89 * 1.25, z: 0.22 + (i / 19) ** 2 * 2.1, em: 0 })),
  // Um, depois tres, depois o ceu todo.
  ...[[0.5, 0.5, 1.15, 0.4], [0.27, 0.36, 0.8, 0.51], [0.74, 0.4, 0.85, 0.525], [0.4, 0.76, 0.75, 0.54],
    [0.1, 0.62, 1.2, 0.62], [0.89, 0.68, 1.3, 0.632], [0.62, 0.22, 0.5, 0.64], [0.38, 0.2, 0.45, 0.648], [0.16, 0.25, 0.6, 0.656], [0.86, 0.22, 0.6, 0.664], [0.65, 0.78, 0.9, 0.672],
    [0.02, 0.36, 0.9, 0.7], [0.98, 0.4, 0.95, 0.706], [0.28, 0.6, 0.5, 0.712], [0.72, 0.6, 0.55, 0.718], [0.5, 0.17, 0.35, 0.724], [0.2, 0.86, 1, 0.73], [0.8, 0.9, 1.05, 0.736], [0.56, 0.34, 0.32, 0.742], [0.44, 0.33, 0.3, 0.748], [0.33, 0.47, 0.35, 0.754], [0.67, 0.48, 0.35, 0.76], [0.93, 0.14, 0.4, 0.766], [0.07, 0.15, 0.4, 0.772], [0.03, 0.95, 2.1, 0.79], [0.97, 1, 2.3, 0.81]]
    .map(([x, y, z, em]) => ({ nuvem: -1, x, y, z, em })),
].sort((a, b) => a.z - b.z);
/** Onde cada cofre pousa, da fila do fundo para a da frente: x e y em telas, tamanho e a ordem (0 a 1; os do meio primeiro). */
const COFRES = [11, 10, 11, 10, 9].flatMap((n, f) => Array.from({ length: n }, (_, i) => {
  const x = 0.5 + ((i - (n - 1) / 2) / n) * 1.08 + (((i * 7 + f * 3) % 5) - 2) * 0.008;
  return { x, y: 0.7 + f * 0.065 + ((i * 5 + f) % 3) * 0.008, tam: 0.72 + f * 0.1, vez: Math.min(1, Math.abs(x - 0.5) * 1.1 + ((i * 11 + f * 17) % 23) / 50), sorte: ((i * 37 + f * 53) % 89) / 89 };
}));
const PECAS: Record<string, readonly [number, number]> = { 'bearbie-pista-a': [4, 4], 'bearbie-pista-b': [4, 4], 'bearbie-turma': [4, 4], 'bearbie-coisas': [4, 4], 'noite-papa': [4, 4], 'noite-ursas': [4, 4], 'noite-abraco': [2, 2], 'noite-piso': [1, 7], 'noite-cacos': [4, 1], noitada: [5, 1], pinga: [5, 2], 'pinga-casal': [4, 4], 'pinga-velha': [4, 4], 'pinga-guita': [4, 4], 'pinga-moveis': [4, 4], 'pinga-coisas': [4, 4], 'pinga-focinho': [2, 2], 'pinga-gente': [2, 2], pil: [4, 4], pilcoisas: [4, 4], pmolas: [2, 6], estica: [3, 10], elastica: [4, 1], orbita: [4, 3], 'milita-papa': [4, 4], 'milita-praca': [5, 5], 'milita-letras': [6, 4], 'milita-chao': [1, 18], militada: [3, 2], 'multi-papa': [4, 4], 'multi-closes': [4, 2], 'multi-olho': [4, 1], 'multi-coisas': [4, 4], 'multi-chao-mata': [1, 18], 'multi-chao-cristal': [1, 18], 'multi-chao-bloco': [1, 18], multida: [4, 2], puxa: [4, 2], vcenas: [4, 4], vcoisas: [4, 4], vmonstro: [4, 4], vlugar: [6, 5], vporre: [4, 4], vestrago: [4, 4], vfrente: [4, 4], porre: [5, 2], vninja: [4, 4], vtombo: [4, 4], vperigo: [4, 4], vcidade: [4, 4], vbeco: [4, 4], sumida: [4, 2], sombrinha: [2, 1], bafo: [4, 4], susto: [4, 1], poses: [3, 3], taxi: [4, 3], cofre: [4, 3], nuvem: [3, 3], explosao: [3, 2], ursa: [4, 2], ursao: [2, 1], esmagadas: [2, 1], arrasto: [5, 1], cha: [4, 1], xama: [3, 1], eras1: [4, 3], eras2: [4, 3], seres: [4, 3], vidas: [4, 2], bebem: [3, 2], queda: [3, 2], fantasia: [3, 2], sombra: [4, 1], clareira: [4, 2], fogo: [4, 2], ancestrais: [4, 2], velhinha: [4, 1], punho: [2, 1], chama: [3, 1], rio: [1, 1], final: [3, 2], giro: [4, 1], caretas: [5, 1], sonhos: [4, 2], fumo: [4, 4], corre: [6, 3], travessia: [4, 3], olhinhos: [3, 1], roupas1: [6, 3], augusto: [6, 3], sinuca: [5, 1], mesao: [4, 2], duelo: [4, 4], sino: [3, 1], metrao: [4, 3], metrao2: [4, 4], malva: [4, 4], furo: [3, 1], pisa: [3, 3], show: [4, 3], elenco: [4, 4], noite: [4, 3], ninja: [4, 4], dojo: [6, 4], ninja2: [4, 4], novelo: [4, 3], cinema: [4, 4], tecno: [4, 4], pangare: [4, 2], pangare2: [4, 4], miau: [2, 1], roupas2: [6, 3] }; // colunas e linhas de cada folha de pecas
/** Frota: o lugar de cada taxi atras do primeiro (em larguras) e a faixa da rua (-1 no fundo, 1 na frente). Ja na ordem de pintar, menos o primeiro. */
const BANDO = [[0, 0], [-0.55, -1], [-1.75, -1], [-2.95, -1], [-1.2, 0], [-2.35, 0], [-0.62, 1], [-1.85, 1], [-3, 1]];
/** Explosao: casa da folha, para onde vai (em telas), quanto sobe, tamanho e giro. */
const DESTROCOS = [[5, -0.42, 0.85, 1.05, -2.2], [7, 0.4, 0.95, 1.05, 2.6], [6, -0.2, 1.1, 0.8, 4], [0, 0.2, 1.15, 0.75, -4.4], [8, -0.55, 0.6, 1.2, 9], [8, 0.3, 0.75, 0.9, -8], [9, 0.55, 0.55, 1.4, 6], [10, -0.08, 1.25, 1.1, -5], [8, -0.3, 0.95, 0.7, 7], [9, -0.12, 0.7, 0.9, -7]];
const BATE = 0.3; // carimbo: parte do plano em que ele encosta

/** Pede as imagens de uma cena. A luta chama antes, para a cena entrar sem espera. */
export function carregaCena(cena: Scene, qual: IdDaCena | Cena, ela: string) {
  const roteiro: Cena = typeof qual === 'string' ? CENAS[qual] : qual;
  for (const p of [...roteiro.planos, ...(roteiro.sorteia?.opcoes ?? []), ...(roteiro.duelo ? [...roteiro.duelo.ganha, ...roteiro.duelo.perde] : [])]) for (const c of p.camadas) {
    const nome = imagemDa(c, ela);
    if (c.imagem?.endsWith('-{ela}')) carregaSobra(cena, c.imagem.slice(8, -6), ela);
    else if (nome) carregaImagem(cena, nome);
    if (c.tipo === 'planta') carregaImagem(cena, `caras/${ela}`);
    if (c.tipo === 'copos') carregaImagem(cena, 'objetos/copo2');
    if (c.tipo === 'ceu' || c.tipo === 'saraivada' || c.tipo === 'dinheiro' || c.cai === 'cofre') {
      carregaImagem(cena, 'pecas/cofre');
      carregaImagem(cena, 'pecas/nuvem');
    }
    for (const o of c.mundo?.atores ?? []) {
      const nome = o.imagem?.replace('{ela}', ela) ?? (o.peca ? (o.peca[0].includes('/') ? o.peca[0].replace('{ela}', ela) : `pecas/${o.peca[0]}`) : o.cara !== undefined ? `cha/${ela}` : o.vida !== undefined ? `vidas/${ela}` : o.esmagada !== undefined ? `esmagadas/${ela}` : o.vitima !== undefined ? `poses/${ela}` : '');
      if (nome) carregaImagem(cena, nome);
    }
    if (c.casa) carregaImagem(cena, `pecas/${c.casa[0]}`);
    if (c.tipo === 'caixinha') carregaImagem(cena, 'pepe/caixinha');
    if (c.cai === 'taxi') carregaImagem(cena, 'pecas/taxi');
    if (c.tipo === 'frota' || c.tipo === 'explosao') for (const n of ['taxi', 'explosao']) carregaImagem(cena, `pecas/${n}`);
  }
}

const jaViu = (id: string) => {
  try {
    return localStorage.getItem(`gk-viu-${id}`) === '1';
  } catch {
    return false;
  }
};

/** fim: `inteira` = chegou ao fim sem apertar PULAR. */
export interface PedidoDeCena { id: IdDaCena; roteiro?: Cena; // roteiro: cena montada na hora, no lugar da de `id`
  eu: Personagem; ela: Personagem; deNovo?: boolean;
  maquina?: boolean; // quem soltou o golpe e a maquina: no duelo, quem joga e a outra
  fim: (inteira: boolean, perdeu: boolean) => void }

/** Duelo, em ms: quando sai o JA!, quanto a maquina demora, e o que ainda nao vale no comeco do plano. */
const TOQUE = () => matchMedia('(pointer: coarse)').matches;
const DUELO = { ja: [2200, 4400], maquina: [750, 1150], surdo: 450, mostra: 1000 } as const;
const sorteado = ([de, ate]: readonly [number, number]) => de + Math.random() * (ate - de);

/** Toca qualquer cena de config/cenas por cima da luta congelada. */
export class Cinema extends Scene {
  private pedido!: PedidoDeCena;
  private roteiro!: Cena;
  private plano = -1;
  private t = 0;
  private total = 0;
  private saindo = 0;
  private calou = false;
  private gelo = 0; // ms ja parados no impacto deste plano
  private frente!: GameObjects.Graphics;
  private atras!: GameObjects.Graphics;
  private tocados = 0;
  private falou = false;
  private calaMusica: ((segundos?: number) => void) | null = null;
  private ambiente: { nome: string; cala: () => void } | null = null;
  private palco!: GameObjects.Container;
  private vivas: { c: Camada; pecas: GameObjects.Image[]; sorte: number[]; matiz?: FX.ColorMatrix; tinta?: GameObjects.Graphics; caixa?: GameObjects.Container; mundo?: Palco3d; placa?: GameObjects.Text; topo?: GameObjects.Text }[] = [];
  private veu!: GameObjects.Rectangle;
  private fundo!: GameObjects.Rectangle;
  private faixas!: GameObjects.Rectangle[];
  private texto!: GameObjects.Text;
  private faixa = FAIXA;
  private titulo!: GameObjects.Text;

  constructor() {
    super('cinema');
  }

  init(pedido: PedidoDeCena) {
    this.pedido = pedido;
    this.roteiro = pedido.roteiro ?? monta(CENAS[pedido.id], pedido.ela.id);
    this.faixa = this.roteiro.faixa ?? FAIXA;
  }

  preload() {
    carregaCena(this, this.roteiro, this.pedido.ela.id);
    if (this.roteiro.planos.some((p) => p.novela)) carregaImagem(this, 'pecas/novela');
  }

  create() {
    const { width: w, height: h } = this.scale;
    for (const p of this.roteiro.planos) for (const c of p.camadas) if (c.imagem?.endsWith('-{ela}')) montaSobra(this, c.imagem.slice(8, -6), this.pedido.ela.id);
    this.plano = -1;
    this.duelo = null;
    this.perdeu = false;
    this.t = this.total = this.saindo = 0;
    this.vivas = [];
    this.fundo = this.add.rectangle(w / 2, h / 2, w * 1.2, h * 1.2, 0x000000).setAlpha(0);
    this.atras = this.add.graphics();
    this.palco = this.add.container(0, 0);
    this.veu = this.add.rectangle(w / 2, h / 2, w * 1.2, h * 1.2, 0x000000).setAlpha(0);
    this.frente = this.add.graphics();
    if (this.roteiro.vinheta) this.add.image(w / 2, h / 2, this.beiras()).setDisplaySize(w * 1.02, h * 1.02).setAlpha(this.roteiro.vinheta);
    this.faixas = [0, 1].map(() => this.add.rectangle(w / 2, 0, w * 1.2, h, 0x000000));
    this.texto = this.add.text(w / 2, h - this.faixa - 58, '', { fontFamily: FONTE, fontSize: '46px', color: this.roteiro.texto?.cor ?? '#d8ff9a', stroke: this.roteiro.texto?.contorno ?? '#0b2413', strokeThickness: 14, align: 'center', lineSpacing: 12 }).setOrigin(0.5);
    this.titulo = this.add.text(w / 2, h * 0.36, '', { fontFamily: FONTE, fontSize: '104px', color: '#ff3b3b', stroke: '#1a0408', strokeThickness: 26 }).setOrigin(0.5);
    this.placa = this.add.graphics();
    this.nome = this.add.text(0, 0, '', { fontFamily: FONTE, fontSize: '20px', color: '#ffffff', stroke: '#150a1e', strokeThickness: 6 }).setOrigin(0, 0.5);
    this.lugar = this.add.text(w - 52, this.faixa + 44, '', { fontFamily: FONTE, fontSize: '20px', color: '#ffe9b0', stroke: '#150a1e', strokeThickness: 6 }).setOrigin(1, 0.5);
    this.children.bringToTop(this.texto);
    this.novela = null;
    this.puxou = this.surdaAte = 0;
    this.criaCelular();
    const { id } = this.pedido;
    if (this.roteiro.livre || jaViu(id)) {
      const pula = this.add.text(w - 24, this.roteiro.livre ? 34 : h - 42, 'PULAR >', { fontFamily: FONTE, fontSize: '20px', color: '#ffffff', stroke: '#000000', strokeThickness: 6, padding: { x: 26, y: 24 } }).setOrigin(1, 0.5).setInteractive();
      pula.on('pointerup', () => this.acaba());
      const adianta = () => { if (this.puxa() || this.total < this.surdaAte) return; if (this.novela) this.novela.fim(); else if (this.t > 350) { calaCanto(); this.proximo(); } };
      if (this.roteiro.livre) this.input.on('pointerup', (_: unknown, embaixo: unknown[]) => !embaixo.includes(pula) && adianta());
      this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
        if (this.duelo && e.code !== 'Escape') return; // no duelo, toda tecla e tiro
        if (e.code !== 'Escape' && !e.repeat && this.puxa()) return;
        if (this.roteiro.livre && !e.repeat && ['Enter', 'Space', 'ArrowRight'].includes(e.code)) adianta();
        else if (['Enter', 'Space', 'Escape'].includes(e.code)) this.acaba();
      });
    }
    if (this.roteiro.duelo) {
      this.input.on('pointerdown', () => this.atira());
      this.input.keyboard?.on('keydown', (e: KeyboardEvent) => !e.repeat && e.code !== 'Escape' && this.atira());
    }
    for (const p of this.roteiro.planos) {
      if (p.fala) preparaCanto(`fala-${p.fala}`);
      if (p.musica) preparaCanto(p.musica);
    }
    if (!this.roteiro.livre) this.tweens.add({ targets: this.cameras.main.setZoom(1.16), zoom: 1, duration: 260, ease: 'Cubic.Out' }); // continua o mergulho da luta
    this.calaMusica = this.roteiro.musica ? tocaMusica(this.roteiro.musica) : null;
    this.proximo();
    this.update(0, 0);
  }

  private perdeu = false; // no duelo, quem soltou o golpe foi mais devagar
  /** O duelo correndo: ms ate agora, a hora do JA!, quanto a maquina demora, e o ms em que se decidiu. */
  private duelo: { ms: number; ja: number; maquina: number; saiu: boolean; acabou: number; avisou?: number; bate?: number } | null = null;

  /** Quem joga apertou. Antes do JA! e queimar a largada. */
  private atira() {
    const d = this.duelo;
    if (!d || d.acabou || d.ms < DUELO.surdo) return;
    // A primeira vez antes da hora so avisa; a segunda queima a largada.
    if (!d.saiu && !d.avisou) {
      d.avisou = d.ms;
      d.ja = Math.max(d.ja, d.ms + 1300);
      this.titulo.setText('CALMA!');
      toca('trava');
      return;
    }
    if (!d.saiu && d.ms < d.avisou! + 350) return;
    this.decide(d.saiu, d.saiu ? 'GANHOU!' : 'QUEIMOU!');
  }

  private decide(jogadora: boolean, titulo: string) {
    this.titulo.setText(titulo).setColor(jogadora ? '#7dff6a' : '#ff3b3b').setFontSize(104);
    const d = this.duelo!;
    this.texto.setText(jogadora ? `EM ${((d.ms - d.ja) / 1000).toFixed(2).replace('.', ',')} SEGUNDO` : '').setFontSize(34);
    this.placa.clear();
    this.duelo!.acabou = this.duelo!.ms;
    this.perdeu = jogadora === !!this.pedido.maquina;
    toca(jogadora ? 'tiro' : 'desgosto');
  }

  private passoDuelo(ms: number) {
    const d = this.duelo!;
    d.ms += ms;
    if (d.acabou) {
      if (d.ms < d.acabou + DUELO.mostra) return;
      const { ganha, perde } = this.roteiro.duelo!;
      this.duelo = null;
      this.roteiro = { ...this.roteiro, planos: [...this.roteiro.planos.slice(0, this.plano + 1), ...(this.perdeu ? perde : ganha)] };
      return this.proximo();
    }
    if (!d.saiu && d.ms < d.ja) {
      // Coracao: bate cada vez mais depressa.
      if (d.ms >= (d.bate ?? 300)) {
        d.bate = d.ms + Math.max(280, 820 - d.ms * 0.16);
        toca('tambor');
      }
      if (!d.avisou || d.ms > d.avisou + 800) this.titulo.setText('ESPERA...');
      this.titulo.setColor('#ffe9b0').setFontSize(56);
      this.texto.setText(`QUANDO APARECER "JÁ!", ${TOQUE() ? 'TOCA NA TELA' : 'APERTA QUALQUER TECLA'}`);
    }
    if (!d.saiu && d.ms >= d.ja) {
      d.saiu = true;
      this.texto.setText(TOQUE() ? 'TOCA AGORA!' : 'APERTA AGORA!').setFontSize(46);
      this.titulo.setText('JÁ!').setColor('#ff3b3b').setFontSize(200);
      this.cameras.main.shake(180, 0.012);
      toca('pancada');
    }
    if (!d.saiu) return;
    // A barra esvazia: e o tempo que a outra leva para atirar.
    const [resta, larga] = [Math.max(0, 1 - (d.ms - d.ja) / d.maquina), 520];
    const [x, y] = [(this.scale.width - larga) / 2, this.scale.height * 0.55];
    this.placa.clear().fillStyle(0x150a1e).fillRect(x - 7, y - 7, larga + 14, 40).fillStyle(0x4a1a10).fillRect(x, y, larga, 26).fillStyle(0xffd23f).fillRect(x, y, larga * resta, 26);
    if (!resta) this.decide(false, 'DEMOROU!');
  }

  private placa!: GameObjects.Graphics;
  private nome!: GameObjects.Text;
  private lugar!: GameObjects.Text;
  private novela: Novela | null = null;
  private pulso = 0; // o aviso cresce a cada aperto
  private puxou = 0; // plano com `aperta`: 0 a 1
  private surdaAte = 0; // quem estava apertando sem parar nao pula o plano seguinte
  private puxa() {
    const vezes = this.roteiro.planos[this.plano]?.aperta;
    if (!vezes) return false;
    this.puxou += 1 / vezes;
    toca('tambor');
    toca('vento');
    this.pulso = 1;
    return true;
  }
  private celular!: GameObjects.Container;
  private gravando!: GameObjects.Text;
  /** A tela do celular dele por cima do replay: cantos do visor, REC e a audiencia. */
  private criaCelular() {
    const { width: w, height: h } = this.scale;
    const m = this.faixa + 18;
    const g = this.add.graphics().lineStyle(6, 0xffffff, 0.9);
    for (const [x, y, sx, sy] of [[30, m, 1, 1], [w - 30, m, -1, 1], [30, h - m, 1, -1], [w - 30, h - m, -1, -1]]) g.beginPath().moveTo(x + sx * 64, y).lineTo(x, y).lineTo(x, y + sy * 64).strokePath();
    const letra = (x: number, y: number, s: string, tam: number, cor = '#ffffff') => this.add.text(x, y, s, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#150a1e', strokeThickness: 8 });
    this.gravando = letra(60, m + 26, '', 22, '#ff4d4d');
    this.celular = this.add.container(0, 0, [g, this.gravando, letra(60, h - m - 70, '1 VISUALIZAÇÃO', 22), letra(60, h - m - 38, '(FOI ELE)', 14, '#ffd23f')]).setVisible(false);
  }

  private proximo(): void {
    this.plano++;
    this.t = this.tocados = this.gelo = 0;
    this.falou = false;
    this.puxou = 0;
    this.palco.removeAll(true);
    this.vivas = [];
    const p = this.roteiro.planos[this.plano];
    if (this.ambiente && this.ambiente.nome !== p?.ambiente) { this.ambiente.cala(); this.ambiente = null; }
    if (!p) return this.acaba();
    this.duelo = p.duelo ? { ms: 0, ja: sorteado(DUELO.ja), maquina: sorteado(DUELO.maquina), saiu: false, acabou: 0 } : null;
    if (p.precisa && !this.textures.exists(chaveDe(p.precisa))) return this.proximo();
    if (p.novela) {
      if (!Novela.tem(this)) return this.proximo();
      this.novela = new Novela(this, () => { this.novela = null; this.proximo(); });
    }
    if (p.ambiente && !this.ambiente) this.ambiente = { nome: p.ambiente, cala: repete(p.ambiente) };
    if (p.calaMusica || p.musica) this.calaMusica?.(0.15);
    if (p.calaMusica) this.calaMusica = null;
    if (p.musica) this.calaMusica = tocaMusica(p.musica);
    this.fundo.setFillStyle(p.fundo ?? 0x000000).setAlpha(1 - (p.luta ?? 0));
    this.calou = false;
    const texto = (this.pedido.deNovo && p.deNovo) || (p.textoDela?.[this.pedido.ela.id] ?? p.texto ?? '');
    this.texto.setColor(this.roteiro.texto?.cor ?? '#d8ff9a').setText(texto).setFontSize(p.textoEm?.tam ?? (texto.length > 20 ? 34 : 46));
    this.texto.setWordWrapWidth(p.nome ? this.scale.width - 170 : null).setAlign(p.nome ? 'left' : 'center').setOrigin(p.nome ? 0 : 0.5, p.nome ? 0 : 0.5).setLineSpacing(p.nome ? 16 : 12);
    this.nome.setText((p.nome?.texto ?? '').replace('{ela}', this.pedido.ela.nome)); // {ela}: quem fala e a adversaria
    this.placa.clear();
    this.lugar.setText(p.lugar ?? '');
    if (p.lugar) { // tabuinha pendurada na faixa de cima
      const [x1, y0, larga] = [this.scale.width - 28, this.faixa + 20, this.lugar.width + 48];
      this.placa.fillStyle(0x150a1e).fillRect(x1 - larga + 26, this.faixa, 6, 22).fillRect(x1 - 32, this.faixa, 6, 22);
      this.placa.fillRect(x1 - larga - 5, y0 - 5, larga + 10, 58).fillStyle(0xb06c34).fillRect(x1 - larga, y0, larga, 48).fillStyle(0xd69252).fillRect(x1 - larga, y0, larga, 5).fillStyle(0x6a3a18).fillRect(x1 - larga, y0 + 43, larga, 5);
    }
    if (p.nome) {
      // O mesmo balao da conversa da luta (src/cenas/conversa.ts), com o nome na esquerda.
      const [x0, x1, y0, y1, placa] = [34, this.scale.width - 34, this.roteiro.baixo ? 596 : 540, 704, this.nome.width + 44];
      this.nome.setPosition(74, y0 - 8);
      this.placa.fillStyle(0x150a1e, 0.94).fillRect(x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12).fillStyle(p.nome.cor).fillRect(x0, y0, x1 - x0, y1 - y0).fillStyle(0x21102e).fillRect(x0 + 5, y0 + 5, x1 - x0 - 10, y1 - y0 - 10);
      this.placa.fillStyle(0x150a1e).fillRect(x0 + 8, y0 - 32, placa + 12, 48).fillStyle(p.nome.cor).fillRect(x0 + 14, y0 - 26, placa, 36).fillStyle(0x150a1e, 0.45).fillRect(x0 + 18, y0 - 22, placa - 8, 28);
    }
    this.titulo.setText(p.titulo ?? '').setColor('#ff3b3b').setFontSize(104);
    this.celular.setVisible(!!p.replay);
    for (const c of p.camadas) {
      const quantas = c.tipo === 'tunel' ? 26 : c.tipo === 'folhas' ? 16 : c.tipo === 'mandala' || c.tipo === 'medo' || c.tipo === 'desaba' ? 2 : c.tipo === 'planta' ? 4 : c.tipo === 'copos' ? COPOS.length : c.tipo === 'chuva' ? PILHA.length : c.tipo === 'frota' ? BANDO.length + 3 : c.tipo === 'saraivada' ? COFRES.length : c.tipo === 'dinheiro' ? 76 : c.tipo === 'ceu' ? 1 + CEU.length * 2 : c.tipo === 'explosao' ? DESTROCOS.length + 1 : ['olhos', 'broto', 'textao', 'pauta', 'relogio', 'menu', 'barra', 'app', 'clima', 'caixinha', 'mundo'].includes(c.tipo) ? 0 : 1;
      const pecas: GameObjects.Image[] = [];
      for (let i = 0; i < quantas; i++) {
        const img = this.criaPeca(c, i);
        if (img) pecas.push(img);
      }
      this.palco.add(pecas);
      if (c.tipo === 'frota') {
        // Faixa do fundo, o primeiro com ela no capo, e a faixa da frente por cima.
        for (const n of [4, 5, 6, 7, 8, 3, 2, 9, 10, 11]) this.palco.bringToTop(pecas[n]);
      }
      const viva: Cinema['vivas'][number] = { c, pecas, sorte: pecas.map(() => Math.random()) };
      if (c.tipo === 'mandala') viva.matiz = pecas[0]?.preFX?.addColorMatrix();
      if (['olhar', 'broto', 'planta', 'pauta', 'relogio', 'carimbo', 'apaga', 'barra', 'desaba', 'olhos', 'chuva', 'app', 'clima', 'faixa', 'saraivada', 'ceu'].includes(c.tipo)) this.palco.add((viva.tinta = this.add.graphics()));
      const placa = c.tipo === 'medo' ? medoDe(this.pedido.ela.id).placa : undefined;
      if (placa) this.palco.add((viva.placa = this.add.text(0, 0, placa.linhas.join('\n'), { fontFamily: FONTE, fontSize: '40px', color: placa.cor, align: 'center', lineSpacing: 14 }).setOrigin(0.5)));
      const letra = (texto: string, tam: number, cor: string) => {
        const t = this.add.text(0, 0, texto, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, lineSpacing: 20 });
        this.palco.add(t);
        return t;
      };
      if (c.tipo === 'pauta') {
        const { linhas = [] } = c;
        viva.placa = letra(Array.from({ length: 44 }, (_, i) => linhas[i % linhas.length]).join('\n'), 19, '#3a2a30').setOrigin(0.5, 0);
        viva.topo = letra(c.contador ?? '', 27, '#b01030').setOrigin(0.5);
      }
      if (c.tipo === 'textao') viva.placa = letra('', 40, '#fff1d6').setStroke('#7a1f6a', 10).setLineSpacing(16);
      if (c.tipo === 'objeto' && c.placaEm) viva.placa = letra((c.linhas ?? []).join('\n'), 30, '#2a1020').setOrigin(0.5).setAlign('center').setLineSpacing(8);
      if (c.tipo === 'menu') viva.placa = letra('', c.conta ? 64 : 30, c.conta ? '#ff6a3a' : '#ffffff').setOrigin(0.5).setStroke(c.conta ? '#1a0608' : '#0a1a4a', c.conta ? 16 : 10);
      if (c.clima === 'farois') viva.tinta!.setBlendMode('ADD');
      if (c.tipo === 'faixa') {
        this.palco.sendToBack(viva.tinta!);
        viva.placa = letra(c.linhas?.[0] ?? '', 76, '#ffd23f').setOrigin(0.5).setStroke('#1a0a26', 22);
      }
      if (c.tipo === 'app') {
        viva.topo = letra(c.linhas?.[0] ?? '', 21, '#150a1e').setOrigin(0.5);
        viva.placa = letra(c.linhas?.[1] ?? '', 20, '#150a1e').setOrigin(0.5);
      }
      if (c.mundo) this.palco.add((viva.mundo = this.criaMundo(c.mundo)).caixa);
      if (c.tipo === 'caixinha') this.palco.add((viva.caixa = criaCaixinha(this, this.pedido.ela).setVisible(false)));
      if (c.tipo === 'relogio') viva.placa = letra('', 64, '#ff5a4a').setOrigin(0.5);
      if (c.tipo === 'carimbo') {
        viva.placa = letra(c.linhas?.[0] ?? '', 58, '#2a5bd7').setOrigin(0.5).setStroke('#fff1d6', 12);
        this.palco.bringToTop(pecas[0]); // o carimbo tapa o que esta carimbando
      }
      this.vivas.push(viva);
    }
  }

  private criaPeca(c: Camada, i: number): GameObjects.Image | null {
    const chave = chaveDe(imagemDa(c, this.pedido.ela.id) ?? '');
    // As duas primeiras sao as vizinhas de vaso, atras; depois o vaso dela e a cara.
    if (c.tipo === 'planta') return i === 3 ? criaCaraDaPlanta(this, this.pedido.ela) : this.add.image(0, 0, chave).setVisible(i === 2 || !!c.vizinhas);
    if (c.tipo === 'medo' && i === 1) return medoDe(this.pedido.ela.id).reflexo ? this.recorte('parada') : null;
    if (c.tipo === 'desaba') return i && this.textures.exists(chave) ? this.add.image(0, 0, chave).setOrigin(0.5, 1).setVisible(false) : i ? null : this.recorte('parada');
    if (c.tipo === 'olhar' && !this.textures.exists(chave)) return this.recorte('parada');
    if (['imagem', 'faixa', 'objeto', 'mandala', 'olhar', 'medo', 'carimbo'].includes(c.tipo)) {
      return this.textures.exists(chave) ? this.add.image(0, 0, chave) : null; // sem a arte, fica o fundo liso
    }
    if (c.tipo === 'adversaria') {
      const { ela } = this.pedido;
      if (c.rosto && ela.rosto && this.textures.exists(chave)) {
        const t = this.textures.get(chave);
        const { width, height } = t.getSourceImage();
        for (const n of [0, 1]) if (!t.has(`cara${n}`)) t.add(`cara${n}`, 0, (n * width) / 2, 0, width / 2, height);
        const img = this.add.image(0, 0, chave, 'cara0');
        return c.noPonto ? img.setOrigin(ela.rosto.x, ela.rosto.y) : img;
      }
      return this.recorte(c.pose ?? 'parada', c.propria ? this.pedido.eu : ela);
    }
    if (c.tipo === 'solta') return c.casa ? this.add.image(0, 0, chaveDe(`pecas/${c.casa[0]}`)) : this.recorte(c.pose ?? 'parada');
    if (c.tipo === 'frota' && i < 2) return this.add.image(0, 0, chave);
    if (c.tipo === 'frota' && i === 2) return this.recorte('parada');
    if (c.tipo === 'dinheiro' && !i) return this.recorte('apanha');
    if (c.tipo === 'ceu' && !i) return this.add.image(0, 0, chave);
    if (c.tipo === 'ceu' || c.tipo === 'dinheiro' || c.tipo === 'saraivada') return this.add.image(0, 0, chaveDe('pecas/cofre')).setVisible(false);
    if (c.tipo === 'frota' || c.tipo === 'explosao') return this.add.image(0, 0, chaveDe('pecas/taxi')).setVisible(false);
    if (c.tipo === 'chuva') return this.add.image(0, 0, ...imagemDoEfeito(this, 'soriri', `${c.cai ?? 'taxi'}1`)).setOrigin(0.5, 1).setVisible(false);
    if (c.tipo === 'folhas') return this.add.image(0, 0, 'folha');
    if (c.tipo === 'apaga') return this.recorte('apanha');
    if (c.tipo === 'copos') {
      const copo = chaveDe(`objetos/copo${i % 3 ? 2 : 1}`);
      return this.textures.exists(copo) ? this.add.image(0, 0, copo).setOrigin(0.5, 1) : null;
    }
    const [textura, quadro] = c.tinta !== undefined ? imagemDoEfeito(this, 'velha', 'fumaceira4') : imagemDoEfeito(this, 'matilda', `fumaca${2 + (i % 2)}`);
    return this.add.image(0, 0, textura, quadro);
  }

  /** Ela na propria folha, com a origem nos pes. */
  private recorte(pose: Pose, ela = this.pedido.ela, n = 0) {
    const folha = preparaFolha(this, ela);
    const lista = quadrosDaPose(folha, pose);
    const nome = lista[n % lista.length];
    const q = folha.quadros[nome];
    return this.add.image(0, 0, corpoDe(ela), nome).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h);
  }

  /** A semente cai na cabeca dela, some, e nasce um caule com duas folhinhas. */
  private pintaBroto(g: GameObjects.Graphics, a: number) {
    const dela = this.vivas.find((o) => o.c.tipo === 'adversaria')?.pecas[0];
    const { ela } = this.pedido;
    if (!dela) return;
    const topo = ela.rosto?.topo;
    const temCara = topo && dela.texture.key !== corpoDe(ela);
    const x = temCara ? dela.x + (topo.x - 0.5) * dela.displayWidth : dela.x;
    const y = temCara ? dela.y + (topo.y - 0.5) * dela.displayHeight : dela.y - 335 * dela.scaleY;
    const u = 11;
    g.clear();
    const bloco = (cor: number, bx: number, by: number, bw: number, bh: number) => g.fillStyle(cor).fillRect(x + bx * u, y + by * u, bw * u, bh * u);
    const queda = a / 0.36;
    if (queda < 1) {
      const cy = (-34 * (1 - queda * queda) * 8) / u;
      const cx = Math.sin(queda * 9) * 4 * (1 - queda);
      bloco(0x12301a, cx - 2, cy - 2.5, 4, 5);
      bloco(0xc8a04a, cx - 1.3, cy - 1.8, 2.6, 3.6);
      bloco(0xf4e08a, cx - 0.8, cy - 1.4, 1, 1.4);
      return;
    }
    // Um respiro de suspense antes de brotar.
    const n = Math.min(1, Math.max(0, (a - 0.5) / 0.2));
    if (n === 0) return;
    const mola = n < 1 ? n * (1 + Math.sin(n * Math.PI) * 0.4) : 1 + Math.sin((a - 0.7) * 30) * 0.03;
    const alto = 8 * mola;
    bloco(0x12301a, -1, -alto, 2, alto + 1.5);
    bloco(0x6fc043, -0.4, -alto, 0.9, alto + 1.2);
    for (const l of [-1, 1]) {
      for (const [d, larg, alt] of [[1, 1.6, 2.4], [2.6, 1.6, 3.6], [4.2, 1.6, 3], [5.8, 1.4, 1.6]]) {
        const [bx, bw, bh] = [l * d * mola - (l < 0 ? larg * mola : 0), larg * mola + 0.2, alt * mola];
        const by = -alto - d * 0.55 * mola - bh / 2;
        bloco(0x12301a, bx - 0.5, by - 0.6, bw + 1, bh + 1.2);
      }
      for (const [d, larg, alt] of [[1, 1.6, 2.4], [2.6, 1.6, 3.6], [4.2, 1.6, 3], [5.8, 1.4, 1.6]]) {
        const [bx, bw, bh] = [l * d * mola - (l < 0 ? larg * mola : 0), larg * mola + 0.2, alt * mola];
        const by = -alto - d * 0.55 * mola - bh / 2;
        bloco(l < 0 ? 0x5fb03a : 0x8df04a, bx, by, bw, bh);
        bloco(0xc9ff8a, bx, by, bw, bh * 0.22);
      }
    }
  }

  private pintaPlanta({ c, pecas, tinta }: Cinema['vivas'][number], a: number, x: number, y: number, altura: number) {
    const [v1, v2, vaso, cara] = pecas;
    // Rega primeiro, leva os tapinhas, e so no fim ela e empurrada para junto das outras.
    const anda = c.tapinhas ? Math.min(1, Math.max(0, (a - 0.76) / 0.2)) : 1;
    const px = c.x && c.tapinhas ? (c.x[0] + (c.x[1] - c.x[0]) * anda * anda * (3 - 2 * anda)) * this.scale.width : x;
    let amassa = 0;
    for (const t of c.tapinhas ?? []) if (a >= t) amassa += Math.max(0, 1 - (a - t) / 0.07) * 0.09;
    const cresce = c.brota ? a * 1.15 : 1;
    const giro = c.brota ? Math.sin(a * 40) * 0.03 * (1 - a) : Math.sin(this.total * 0.003) * 0.012;
    poePlanta(vaso, cara, px, y, altura, cresce, amassa, giro);
    if (c.vizinhas) for (const [i, img] of [v1, v2].entries()) {
      const k = (altura * (i ? 0.66 : 0.8)) / img.height;
      img.setOrigin(0.5, 1).setPosition((i ? 0.985 : 0.86) * this.scale.width, y - 4).setScale(i ? -k : k, k).setTint(i ? 0xb8a8d8 : 0xd8c8a0);
    }
    if (!tinta) return;
    tinta.clear();
    // Folhas novas na ponta de quem esta crescendo, para o corte nao aparecer.
    const visivel = Math.min(1, cresce / 0.62);
    if (visivel < 1) for (let i = 0; i < 11; i++) {
      const larg = vaso.displayWidth * (visivel < 0.4 ? 0.2 : 0.44);
      const fx = px + ((i / 10) * 2 - 1) * larg;
      const fy = y - altura * visivel + Math.sin(i * 2.3 + this.t * 0.02) * 9;
      const r = 24 + ((i * 7) % 5) * 4;
      bola(tinta, fx, fy, r + 5, 0x12301a, 5);
      bola(tinta, fx, fy, r, [0x4f9a35, 0x6fc043, 0x3f8a3a][i % 3], 5);
    }
    // As vizinhas dormem.
    if (c.vizinhas) for (const img of [v1, v2]) {
      const [cx, cy, u] = [img.x, img.y - img.displayHeight * (1 - CARA_NA_PLANTA.y), img.displayHeight / 90];
      tinta.fillStyle(0x0c2410);
      for (const l of [-1, 1]) tinta.fillRect(cx + l * 7 * u - 3.5 * u, cy, 7 * u, 1.6 * u).fillRect(cx + l * 7 * u - 4.5 * u, cy - 1.6 * u, 1.6 * u, 1.6 * u).fillRect(cx + l * 7 * u + 2.9 * u, cy - 1.6 * u, 1.6 * u, 1.6 * u);
      tinta.fillRect(cx - 2.2 * u, cy + 6 * u, 4.4 * u, 1.6 * u);
    }
    const fundo = this.vivas[0].pecas[0];
    if (!c.gotas || a > 0.5 || !fundo) return;
    const [gx, gy] = [fundo.x + (c.gotas[0] - 0.5) * fundo.displayWidth, fundo.y + (c.gotas[1] - 0.5) * fundo.displayHeight];
    for (let i = 0; i < 18; i++) {
      const p = (this.t / 420 + i / 18) % 1;
      if (this.t / 420 + i / 18 < 1 && p < i / 18) continue; // ainda nao saiu do bico
      const [ix, iy] = [gx + p * (px - gx + ((i * 37) % 60) - 30), gy + p * p * 150];
      tinta.fillStyle(0x1d5fa8).fillRect(ix - 4, iy - 7, 8, 14).fillStyle(0x8fe0ff).fillRect(ix - 2, iy - 5, 4, 9);
    }
  }

  /** Papel comprido com as linhas correndo cada vez mais rapido. */
  private pintaPauta({ c, tinta, placa, topo }: Cinema['vivas'][number], a: number, x: number) {
    if (!tinta || !placa || !topo) return;
    const h = this.scale.height;
    const meia = 240;
    const desce = Math.min(1, this.t / 260);
    const fim = this.faixa + (h - this.faixa) * (1 - (1 - desce) ** 3);
    tinta.clear().fillStyle(0x150a1e).fillRect(x - meia - 8, 0, meia * 2 + 16, fim + 8).fillStyle(0xf7ecd2).fillRect(x - meia, 0, meia * 2, fim);
    for (let y = 0; y < fim - 12; y += 42) tinta.fillStyle(0xe6d5b0).fillRect(x - meia + 12, y + 14, 12, 12).fillRect(x + meia - 24, y + 14, 12, 12);
    const cabeca = this.faixa + 58;
    // O papel so mostra as linhas abaixo do cabecalho.
    const corre = (0.12 * a + 0.88 * a ** 2.2) * (placa.height - h * 0.7);
    placa.setPosition(x, cabeca + 50 - corre).setCrop(0, corre, placa.width, Math.max(0, fim - cabeca - 64));
    topo.setPosition(x, cabeca).setVisible(fim > cabeca + 20);
    tinta.fillStyle(0xb01030).fillRect(x - meia + 36, cabeca + 28, meia * 2 - 72, 5);
    if (c.contador?.includes('#')) {
      const n = c.contador.replace('#', String(Math.max(1, Math.round((c.ate ?? 99) * a ** 2.4))));
      if (n !== topo.text) topo.setText(n);
    }
  }

  private pintaRelogio({ c, tinta, placa }: Cinema['vivas'][number], a: number, x: number, y: number) {
    if (!tinta || !placa || !c.horas) return;
    const hora = c.horas[0] + (c.horas[1] - c.horas[0]) * Math.min(1, Math.max(0, (a - 0.3) / 0.6));
    const parado = c.horas[0] === c.horas[1];
    const minutos = parado ? Math.round((hora % 1) * 60) : hora % 1 < 0.5 ? 0 : 30; // de meia em meia hora: menos texto para redesenhar
    const texto = `${String(Math.floor(hora) % 24).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;
    if (texto !== placa.text) placa.setText(texto);
    placa.setPosition(x, y + 4);
    tinta.clear().fillStyle(0x150a1e).fillRect(x - 192, y - 62, 384, 124).fillStyle(0x5a3a28).fillRect(x - 184, y - 54, 368, 108).fillStyle(0x1a0608).fillRect(x - 172, y - 42, 344, 84);
  }

  /** Barra de segurar do trem, bem onde a cara dela esta espremida. */
  private pintaBarra(g: GameObjects.Graphics) {
    const cara = this.vivas.find((o) => o.c.tipo === 'adversaria')?.pecas[0];
    if (!cara) return;
    const [x, h] = [cara.x - cara.displayWidth * 0.37 - 22, this.scale.height];
    g.clear().fillStyle(0x24161c).fillRect(x - 17, 0, 42, h).fillStyle(0x9aa3b5).fillRect(x - 11, 0, 30, h).fillStyle(0xe9edf5).fillRect(x - 6, 0, 8, h).fillStyle(0x6a7288).fillRect(x + 12, 0, 7, h);
  }

  /** Menu de videogame: titulo e opcoes, com a seta indecisa entre duas respostas iguais. Com `contador`, a porcentagem. */
  private pintaMenu({ c, placa }: Cinema['vivas'][number], a: number, x: number, y: number) {
    if (!placa) return;
    const [titulo = '', ...opcoes] = c.linhas ?? [];
    const vez = a > 0.85 ? opcoes.length - 1 : Math.floor(this.t / 330) % Math.max(1, opcoes.length);
    const texto = c.contador ? c.contador.replace('#', String(Math.round((c.conta?.[0] ?? 0) + ((c.conta?.[1] ?? 99) - (c.conta?.[0] ?? 0)) * Math.min(1, a * 1.25)))) : [titulo, '', ...opcoes.map((o, i) => `${i === vez ? '>' : ' '} ${o}`)].join('\n');
    if (texto !== placa.text) placa.setText(texto);
    placa.setPosition(x, y);
  }

  /** Some de cima para baixo, em quadradinhos: metade e ela, metade e sangue. */
  private pintaApaga({ pecas, tinta }: Cinema['vivas'][number], a: number, x: number, y: number, k: number) {
    const [img] = pecas;
    if (!img || !tinta) return;
    const [W, H] = [img.frame.width, img.frame.height];
    const foi = Math.min(1, a / 0.8);
    img.setScale(-k, k).setPosition(x, y).setCrop(0, H * foi, W, H * (1 - foi));
    const [topo, larg, u] = [y - img.originY * H * k, W * k * 0.6, Math.max(6, 11 * k)];
    tinta.clear().fillStyle(0x8e0a20).fillRect(x - larg * 0.6 * foi, y - u, larg * 1.2 * foi, u * 1.6);
    for (let i = 0; i < 170; i++) {
      const n = i / 170;
      const vida = (foi - n) / 0.3;
      if (vida <= 0 || vida >= 1) continue;
      const lado = ((i * 37) % 100) / 100 - 0.5;
      const by = Math.min(y - u, topo + n * H * k + (vida * vida * 1.5 - vida * 0.7) * H * k * 0.6);
      tinta.fillStyle([0xc8102e, 0xe8203c, 0x8e0a20, 0xc8102e, 0x4de3ff][i % 5], 1 - vida * 0.5).fillRect(x + lado * larg * (1 + vida * 1.6), by, u, u);
    }
  }

  /** Despenca um atras do outro, cada um com a sua pancada, e a pilha treme inteira. */
  private pintaChuva({ c, pecas, tinta }: Cinema['vivas'][number], a: number, x: number, y: number, alto: number) {
    const h = this.scale.height;
    const g = tinta!.clear();
    const abriu = c.abre !== undefined ? Math.max(0, a - c.abre) : 0;
    let tranco = 0;
    for (const [, , em] of PILHA) if (a >= em) tranco = Math.max(tranco, 1 - (a - em) / 0.05);
    pecas.forEach((img, i) => {
      const [dx, dy, em, giro] = PILHA[i];
      const cai = (a - em + 0.17) / 0.17; // varios no ar ao mesmo tempo
      const abre = abriu > i * 0.008;
      const lado = c.cai === 'taxi' ? [0, -1, 1][i % 3] : 0; // taxi vem do ceu e dos dois lados
      if (c.cai === 'taxi') this.peca(img, 'taxi', cai >= 1 ? [6, 0, 5, 6, 0][i % 5] : lado ? (lado > 0 ? 5 : 0) : 4); // da direita vem capotando: espelhado, o 69 sairia ao contrario
      else this.peca(img, 'cofre', abre ? 3 : cai >= 1 ? 2 : i % 3 ? 0 : 1);
      const k = (alto / (c.cai === 'taxi' ? 215 : 300)) * (abre ? 1.04 : 1);
      const larg = alto * (c.cai === 'taxi' ? 1.3 : 1.02);
      const p = Math.min(1, Math.max(0, cai)) ** 2;
      const mola = cai >= 1 ? Math.max(0, 1 - (a - em) / 0.05) : 0;
      const chao = y - dy * alto;
      img.setVisible(cai > 0).setPosition(x + dx * larg + lado * (1 - p) * this.scale.width, chao - (1 - p) * h * (lado ? 0.12 : 1.3) + (cai >= 1 && a > em + 0.05 ? tranco * 5 * (i % 2 ? 1 : -1) : 0)).setRotation(giro * (0.4 + 0.6 * p) + (lado > 0 ? (1 - p) * 9 : 0) + (c.cai === 'cofre' ? (1 - p) * (i % 2 ? 2.4 : -2.4) : 0)).setScale(k * (1 + mola * 0.14), k * (1 - mola * 0.2));
      img.setOrigin(0.5, 0.94);
    });
    if (!abriu) return;
    // O dinheiro sobe de cada cofre e cobre a tela.
    for (let i = 0; i < 120; i++) {
      const vida = abriu / 0.3 - ((i * 13) % 100) / 100;
      if (vida <= 0) continue;
      const [dx, dy] = PILHA[i % PILHA.length];
      const lado = ((i * 37) % 100) / 100 - 0.5;
      const bx = x + dx * alto + lado * vida * h * 1.1;
      const by = y - (dy + 0.6) * alto - vida * h * (0.75 + ((i * 7) % 10) / 18) + vida * vida * h * 0.5;
      const gira = Math.abs(Math.cos(this.t * 0.008 + i));
      if (i % 4) g.fillStyle(0x3a1040).fillRect(bx - 21 * gira - 3, by - 13, 42 * gira + 6, 26).fillStyle(i % 3 ? 0xff8ac8 : 0xb48aff).fillRect(bx - 21 * gira, by - 10, 42 * gira, 20).fillStyle(0xfff0fa).fillRect(bx - 6 * gira, by - 5, 12 * gira, 10);
      else g.fillStyle(0x7a4a08).fillCircle(bx, by, 13).fillStyle(0xffd23f).fillCircle(bx, by, 10);
    }
  }

  /** Junta as pecas da cena em profundidade. O que nao tem arte ainda fica de fora. */
  private criaMundo(m: Mundo) {
    const pecas: Peca[] = [];
    for (const original of m.atores) {
      if (original.menos === this.pedido.ela.id || (original.so && original.so !== this.pedido.ela.id)) continue;
      const ator = { ...original };
      const lados = ator.repete ?? 0;
      for (let copia = -lados; copia <= lados; copia++) {
        const folha = ator.peca ? ator.peca[0].replace('{ela}', this.pedido.ela.id) : ator.cara !== undefined ? `cha/${this.pedido.ela.id}` : ator.vida !== undefined ? `vidas/${this.pedido.ela.id}` : ator.esmagada !== undefined ? `esmagadas/${this.pedido.ela.id}` : ator.vitima !== undefined ? `poses/${this.pedido.ela.id}` : '';
        const chave = chaveDe(ator.imagem?.replace('{ela}', this.pedido.ela.id) ?? (folha.includes('/') ? folha : `pecas/${folha}`));
        let img: GameObjects.Image;
        if (ator.luz !== undefined) img = this.clarao().setTint(ator.luz);
        else if (ator.recado) img = this.recado(ator.recado).setFlipX(!!this.roteiro.planos[this.plano]?.replay); // o replay e espelhado: as letras desviram
        else if (ator.pose) img = this.recorte(ator.pose, ator.minha ? this.pedido.eu : undefined, ator.quadro);
        else if (!this.textures.exists(chave)) {
          if (ator.vitima === undefined && ator.esmagada === undefined && ator.cara === undefined) continue;
          img = this.recorte('apanha'); // sem a folha de derrotas, usa o corpo da luta
          ator.pose = 'apanha';
        } else {
          img = this.add.image(0, 0, chave);
          if (folha) this.peca(img, folha, ator.peca?.[1] ?? ator.cara ?? ator.vida ?? ator.esmagada ?? ator.vitima!);
          if (ator.esfuma) this.esfuma(img, (ator.esfuma === 'direita') !== !!ator.vira, ator.esfuma === 'beiras');
          img.setOrigin(0.5, ator.pe ? 1 : 0.5);
        }
        if (ator.tinta !== undefined) img.setTint(ator.tinta);
        pecas.push({ ator, img, copia, larga: lados ? img.width / img.height : undefined });
      }
    }
    return new Palco3d(this, m, pecas, this.scale.height - (this.roteiro.rodape ?? this.faixa));
  }

  /** Letras numa caixinha: comentario da live, AO VIVO, SEM SINAL. */
  private recado(r: NonNullable<Mundo['atores'][number]['recado']>) {
    const chave = `recado-${r.cor}-${r.texto}${r.contorno ?? ''}`;
    if (!this.textures.exists(chave)) {
      const mede = this.add.text(0, 0, r.texto, { fontFamily: FONTE, fontSize: '28px', color: r.cor, ...(r.contorno ? { stroke: r.contorno, strokeThickness: 8 } : {}) });
      const [w, h] = [Math.ceil(mede.width) + 32, 60];
      const tela = this.textures.createCanvas(chave, w, h)!;
      const c = tela.context;
      if (r.fundo) { c.fillStyle = r.fundo; c.fillRect(0, 0, w, h); }
      c.drawImage(mede.canvas, 16, (h - mede.height) / 2 + 2);
      tela.refresh();
      mede.destroy();
    }
    return this.add.image(0, 0, chave).setOrigin(r.meio ? 0.5 : 0, 0.5);
  }

  /** As beiras escuras da lente. */
  private beiras() {
    if (!this.textures.exists('beiras')) {
      const tela = this.textures.createCanvas('beiras', 320, 144)!;
      const c = tela.context;
      c.scale(320 / 144, 1);
      const g = c.createRadialGradient(72, 66, 34, 72, 66, 96);
      for (const [em, a] of [[0, 0], [0.45, 0.22], [1, 0.95]]) g.addColorStop(em, `rgba(6,2,20,${a})`);
      c.fillStyle = g;
      c.fillRect(0, 0, 144, 144);
      tela.refresh();
    }
    return 'beiras';
  }

  /** Bola de luz que se apaga nas beiras, somada ao que esta embaixo. */
  private clarao() {
    if (!this.textures.exists('clarao')) {
      const tela = this.textures.createCanvas('clarao', 256, 256)!;
      const g = tela.context.createRadialGradient(128, 128, 0, 128, 128, 128);
      for (const [em, a] of [[0, 0.75], [0.35, 0.34], [0.7, 0.08], [1, 0]]) g.addColorStop(em, `rgba(255,255,255,${a})`);
      tela.context.fillStyle = g;
      tela.context.fillRect(0, 0, 256, 256);
      tela.refresh();
    }
    return this.add.image(0, 0, 'clarao').setBlendMode('ADD');
  }

  /** Troca o desenho por uma copia que se desmancha de um lado e no pe. A copia fica pronta para a proxima vez. */
  private esfuma(img: GameObjects.Image, naDireita: boolean, soBeiras: boolean) {
    const f = img.frame;
    const chave = `${img.texture.key}-${f.name}-some-${soBeiras ? 'b' : naDireita ? 'd' : 'e'}`;
    if (!this.textures.exists(chave)) {
      const [w, h] = [f.cutWidth, f.cutHeight];
      const tela = this.textures.createCanvas(chave, w, h)!;
      const c = tela.context;
      c.drawImage(f.source.image as CanvasImageSource, f.cutX, f.cutY, w, h, 0, 0, w, h);
      c.globalCompositeOperation = 'destination-in';
      const apaga = (x0: number, y0: number, x1: number, y1: number, meio: number) => {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(meio * 0.4, 'rgba(0,0,0,0.22)');
        g.addColorStop(meio, 'rgba(0,0,0,1)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      };
      apaga(naDireita ? w : 0, 0, naDireita ? 0 : w, 0, soBeiras ? 0.2 : 0.62);
      apaga(naDireita ? 0 : w, 0, naDireita ? w : 0, 0, soBeiras ? 0.2 : 0.14); apaga(0, h, 0, 0, soBeiras ? 0.2 : 0.12);
      tela.refresh();
    }
    img.setTexture(chave);
  }

  /** Peca, corpo ou caixinha no lugar pedido, so enquanto dura a vez dela. */
  private pintaSolta({ c, pecas, caixa }: Cinema['vivas'][number], a: number) {
    const alvo = caixa ?? pecas[0];
    const [de, ate] = c.quando ?? [0, 1];
    alvo?.setVisible(a >= de && (a < ate || ate >= 1));
    if (!alvo?.visible) return;
    const { width: w, height: h } = this.scale;
    const k = anda((a - de) / (ate - de), c.curva);
    const v = (d: DeAte | undefined, padrao: number) => (d ? d[0] + (d[1] - d[0]) * k : padrao);
    const f = c.noPonto && this.vivas.find((o) => o.c.tipo === 'imagem')?.pecas[0];
    const s = () => (Math.random() - 0.5) * 2 * (this.gelo ? 0 : (c.sacode ?? 0));
    const x = (f ? f.x + (c.noPonto![0] - 0.5) * f.displayWidth + v(c.x, 0) * f.displayWidth : v(c.x, 0.5) * w) + s();
    const y = (f ? f.y + (c.noPonto![1] - 0.5) * f.displayHeight + v(c.y, 0) * f.displayHeight : v(c.y, 0.85) * h) + s();
    const alto = v(c.zoom, 0.4) * (f ? f.displayHeight : h);
    alvo.setPosition(x, y).setRotation(v(c.giro, 0)).setAlpha(v(c.alfa, 1));
    if (caixa) caixa.setScale(alto / ALTO_DA_CAIXINHA);
    else if (c.casa) {
      this.peca(pecas[0], ...c.casa);
      const t = alto / pecas[0].height;
      pecas[0].setOrigin(0.5).setScale(c.vira ? -t : t, t);
    } else pecas[0].setScale(((c.vira ? 1 : -1) * alto) / 340, alto / 340);
  }

  /** Desenhos soltos em casas iguais: assets/cenas/pecas/<nome>.png. */
  private peca(img: GameObjects.Image, nome: string, n: number) {
    const chave = chaveDe(nome.includes('/') ? nome : `pecas/${nome}`);
    if (!this.textures.exists(chave)) return;
    const t = this.textures.get(chave);
    if (!t.has('p0')) {
      const { width, height } = t.getSourceImage();
      const [col, lin] = PECAS[nome.split('/')[0]];
      for (let k = 0; k < col * lin; k++) t.add(`p${k}`, 0, ((k % col) * width) / col, (Math.floor(k / col) * height) / lin, width / col, height / lin);
    }
    if (img.texture.key !== chave || img.frame.name !== `p${n}`) img.setTexture(chave, `p${n}`);
  }

  /** O bando chega junto, o da frente pega ela em cheio, e a camera corre do lado ate a freada. */
  private pintaFrota({ pecas }: Cinema['vivas'][number], a: number, x: number, y: number, alto: number) {
    const { width: w, height: h } = this.scale;
    const [rua1, rua2, dela, ...carros] = pecas;
    const PEGA = 0.2;
    const FREIA = 0.88;
    const passou = Math.max(0, a - PEGA);
    const larg = alto * 1.25;
    const freou = Math.max(0, (a - FREIA) / (1 - FREIA));
    // A rua corre para tras: arranca no choque e para na freada.
    const corre = Math.min(passou, FREIA - PEGA) + (freou ? 0.05 * (1 - (1 - freou) ** 3) : 0);
    const k = Math.max((w + 60) / rua1.width, (h + 60) / rua1.height) * 1.02;
    const L = rua1.width * k;
    const o = (corre ** 1.25 * w * 13) % (2 * L);
    [-o, L - o].forEach((e, n) => {
      const rx = (e < -L ? e + 2 * L : e) + L / 2;
      [rua1, rua2][n].setScale(n ? -k : k, k).setPosition(rx, h / 2 - (rua1.height * k - h) / 2);
    });
    const vai = Math.min(1, passou / 0.2);
    const bate = x - larg * 0.52;
    const frente = a < PEGA ? bate - w * 1.15 * (1 - a / PEGA) : bate - (bate - w * 0.42) * anda(vai) - freou * w * 0.05;
    carros.forEach((img, i) => {
      const [dx, faixa] = BANDO[i];
      const solto = passou ? Math.sin(this.t * 0.0021 + i * 1.9) * 0.16 * vai : 0; // um passa o outro no caminho
      this.peca(img, 'taxi', freou > 0 ? 3 : 0);
      const tam = (larg / 340) * (1 + faixa * 0.13);
      img.setVisible(true).setOrigin(0.5, 0.94).setScale(tam)
        .setPosition(frente + (dx + (i ? solto : 0)) * larg, y + faixa * alto * 0.42 - Math.abs(Math.sin(this.t * 0.026 + i * 2)) * 7)
        .setRotation(!i && passou && passou < 0.06 ? -0.1 * (1 - passou / 0.06) : 0);
    });
    const { ela } = this.pedido;
    const folha = preparaFolha(this, ela);
    const nome = quadrosDaPose(folha, passou ? 'apanha' : 'parada')[0];
    const q = folha.quadros[nome];
    const e = (alto * 1.12) / 340;
    dela.setFrame(nome).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h).setScale(-e, e);
    if (!passou) dela.setPosition(x, y).setRotation(0);
    else dela.setPosition(frente + larg * 0.3 + freou ** 1.4 * w * 0.8, y - alto * 0.32 - Math.abs(Math.sin(this.t * 0.02)) * 16 - Math.sin(freou * Math.PI) * h * 0.3).setRotation(0.45 + Math.sin(this.t * 0.02) * 0.14 + freou * 7);
  }

  /** O "puf" de quem surge do nada: nasce, enche, abre em anel e some. vida vai de 0 a 1. */
  private fumacinha(img: GameObjects.Image, vida: number, x: number, y: number, k: number) {
    img.setVisible(vida >= 0 && vida < 1);
    if (!img.visible) return;
    this.peca(img, 'nuvem', 3 + [0.08, 0.17, 0.42, 0.6, 0.82, 2].findIndex((e) => vida < e));
    img.setOrigin(0.5).setPosition(x, y).setScale(k * (0.9 + vida * 0.35)).setRotation(vida * 0.25);
  }

  /** sobe: a camera sai da praca, fura as nuvens e os cofres surgem um a um. desce: ficam parados, apontam para baixo e mergulham, com a camera junto. */
  private pintaCeu({ c, pecas, tinta }: Cinema['vivas'][number], a: number) {
    const [w, h] = [this.scale.width, this.scale.height];
    const [fundo, ...resto] = pecas;
    const desce = c.fase === 'desce';
    const mergulha = desce ? Math.min(1, Math.max(0, (a - 0.3) / 0.7)) : 0;
    const alto = desce ? 1 - anda(mergulha, 'acelera') : anda(Math.min(1, a / 0.36)); // 0 no chao, 1 la em cima
    const chega = desce ? 1 : Math.max(0, (a - 0.3) / 0.7); // empurrao lento da camera para dentro do ceu
    const k0 = Math.max((w * 1.04) / fundo.width, (h * 1.3) / fundo.height);
    const zoom = desce ? 1 + anda(mergulha, 'acelera') * 0.5 : 1;
    fundo.setOrigin(0.5, 0.97).setScale(k0 * zoom).setPosition(w / 2, h * 0.985 + (fundo.height * k0 - h) * alto * 0.97);
    const g = tinta!.clear();
    this.palco.moveAbove<GameObjects.GameObject>(tinta!, fundo);
    CEU.forEach((o, i) => {
      const [img, puf] = [resto[i * 2], resto[i * 2 + 1]];
      const longe = 1 + (chega - 0.5) * 0.1 * o.z;
      const px = w / 2 + (o.x - 0.5) * w * longe;
      if (o.nuvem >= 0) {
        // Cada nuvem tem a sua altura no ceu: as de perto cruzam a tela num instante.
        // La em cima as de perto ficam embaixo, como um mar de nuvens, e deixam o ceu livre para os cofres.
        const pousa = o.z > 0.62 ? 0.92 + o.z * 0.13 + (o.y - 0.7) * 0.1 : 0.62 + (o.y - 0.5) * 0.7 * longe;
        const y = h * pousa + (alto - 1) * o.z * h * 2.6;
        this.peca(img, 'nuvem', o.nuvem);
        const lado = i % 2 ? -1 : 1;
        img.setVisible(y > -h && y < h * 2).setOrigin(0.5).setPosition(px + lado * chega * o.z * 34, y).setScale(((h * 0.62) / 342) * o.z * lado, ((h * 0.62) / 342) * o.z).setAlpha(o.z > 1.3 ? 0.92 : 1);
        return;
      }
      const vida = desce ? 1 : (a - o.em) / 0.12;
      const u = ((h * 0.3) / 300) * o.z;
      const vira = anda(Math.min(1, Math.max(0, (a - 0.12) / 0.16))) * (desce ? 1 : 0);
      // No mergulho eles ganham da camera e somem para baixo, primeiro os de perto.
      const some = Math.max(0, mergulha - 0.45) ** 2 * h * 4.2 * (0.5 + o.z);
      const y = h * (0.5 + (o.y - 0.5) * 0.92 * longe) + Math.sin(this.total * 0.004 + i) * 7 * o.z * (1 - vira) - Math.sin(Math.min(1, vira) * Math.PI) * h * 0.05 + some;
      const x = px + some * 0.3;
      const nasce = anda(Math.min(1, Math.max(0, (vida - 0.2) / 0.25)), 'bate');
      this.peca(img, 'cofre', i % 2 ? 1 : 0);
      img.setVisible(nasce > 0).setOrigin(0.5, 0.56).setPosition(x + (mergulha ? Math.sin(this.t * 0.09 + i) * 3 * o.z : 0), y).setScale(u * (0.6 + 0.4 * nasce)).setRotation((((i * 37) % 10) / 10 - 0.5) * 0.7 * (1 - vira) - vira * 0.75);
      if (!desce) this.fumacinha(puf, vida, x, y, u * 1.5);
      if (mergulha > 0.05) for (const d of [-0.55, 0, 0.55]) g.lineStyle(2 + 3 * o.z, 0xffffff, 0.55 * Math.min(1, mergulha * 3)).lineBetween(x + d * u * 230, y - u * 130, x + d * u * 230 - h * 0.12 * o.z, y - u * 130 - h * 0.5 * o.z);
    });
  }

  /** Descem todos juntos na diagonal, como chuva de kunai; quietos no chao; e abrem em onda. */
  private pintaSaraivada({ pecas, tinta }: Cinema['vivas'][number], a: number) {
    const [w, h] = [this.scale.width, this.scale.height];
    const g = tinta!.clear();
    const { desce, bate, fim, abre } = SARAIVA;
    // A sombra cresce em volta dela antes do primeiro.
    if (a < bate) for (const f of [1, 0.75, 0.5]) g.fillStyle(0x0a0612, 0.2).fillEllipse(w / 2, h * 0.87, w * 0.7 * f * (a / bate), h * 0.2 * f * (a / bate));
    this.palco.moveBelow<GameObjects.GameObject>(tinta!, pecas[0]);
    pecas.forEach((img, i) => {
      const { x, y, tam, vez, sorte } = COFRES[i];
      const chega = bate + vez * (fim - bate);
      const p = Math.min(1, Math.max(0, (a - (chega - (bate - desce))) / (bate - desce))) ** 1.7;
      const caiu = a >= chega;
      const mola = caiu ? Math.max(0, 1 - (a - chega) / 0.03) : 0;
      const quando = abre + Math.abs(x - 0.5) * 0.14 + sorte * 0.03;
      const abriu = a >= quando;
      const pula = abriu ? Math.max(0, 1 - (a - quando) / 0.05) : 0;
      // Um tremor antes da porta estourar.
      const treme = caiu && !abriu ? Math.max(0, (a - (quando - 0.07)) / 0.07) * Math.sin(this.t * 0.1 + i) * 0.05 : 0;
      this.peca(img, 'cofre', abriu ? 3 : caiu ? 2 : i % 3 ? 0 : 1);
      const [cx, cy] = [(x - 0.26) * w, (-0.35 - sorte * 0.3) * h];
      const [px, py] = [cx + (x * w - cx) * p, cy + (y * h - cy) * p - Math.sin(pula * Math.PI) * 26];
      const k = ((h * 0.2) / 300) * tam * (0.66 + 0.34 * p);
      img.setVisible(p > 0).setOrigin(0.5, 0.94).setPosition(px, py).setRotation(caiu ? (sorte - 0.5) * 0.3 + treme : -0.5 + (sorte - 0.5) * 0.4)
        .setScale(k * (1 + mola * 0.2 + pula * 0.16), k * (1 - mola * 0.25 + pula * 0.1));
      if (p > 0.02 && !caiu) for (const d of [-0.5, 0, 0.5]) {
        const [vx, vy] = [px - cx, py - cy];
        g.lineStyle(4, 0xffffff, 0.5).lineBetween(px + d * k * 300, py - k * 160, px + d * k * 300 - vx * 0.55, py - k * 160 - vy * 0.55);
      }
      if (mola > 0) g.fillStyle(0xf0dcb8, mola * 0.8).fillEllipse(px, py, k * 300 * (2.2 - mola), k * 90 * (1.6 - mola * 0.5));
    });
  }

  /** De cada cofre aberto jorra dinheiro; o monte sobe e ela sai la no alto. */
  private pintaDinheiro({ pecas }: Cinema['vivas'][number], a: number) {
    const [w, h] = [this.scale.width, this.scale.height];
    const [dela, monte, ultimo, puf, ...voam] = pecas;
    const jorra = Math.max(0, (a - SARAIVA.abre) / (1 - SARAIVA.abre));
    const enche = anda(Math.min(1, Math.max(0, (jorra - 0.24) / 0.2)), 'bate');
    this.peca(monte, 'cofre', 10);
    const m = (w * 0.8) / 412;
    monte.setVisible(enche > 0).setOrigin(0.5, 0.94).setPosition(w / 2, h - this.faixa + 24 + (1 - enche) * h * 0.55).setScale(m, m * 0.36);
    const sai = anda(Math.min(1, Math.max(0, (jorra - 0.36) / 0.1)), 'bate');
    const e = (h * 0.36) / 340;
    dela.setVisible(sai > 0).setScale(-e, e).setPosition(w / 2, monte.y - 206 * m * 0.36 * 0.72 + (1 - sai) * h * 0.4).setRotation(Math.sin(this.t * 0.012) * 0.08);
    // Acabou? Nao: puf, mais um, bem em cima dela.
    const { atrasado, cabeca } = SARAIVA;
    const topo = dela.y - h * 0.3;
    const cai = Math.min(1, Math.max(0, (a - (cabeca - 0.035)) / 0.035)) ** 2;
    const mola = a >= cabeca ? Math.max(0, 1 - (a - cabeca) / 0.04) : 0;
    const u = (h * 0.24) / 300;
    this.peca(ultimo, 'cofre', a >= cabeca ? 2 : 1);
    ultimo.setVisible(a > atrasado + 0.025).setOrigin(0.5, 0.94).setPosition(w / 2, h * 0.27 + Math.sin(this.t * 0.006) * 4 * (1 - cai) + (topo + h * 0.16 - h * 0.27) * cai).setScale(u * (1 + mola * 0.2), u * (1 - mola * 0.2)).setRotation(a >= cabeca ? -0.1 : 0);
    if (a >= cabeca) dela.setScale(-e * (1.18 + mola * 0.2), e * (0.52 - mola * 0.12));
    this.fumacinha(puf, (a - atrasado) / 0.09, w / 2, h * 0.27 - u * 140, u * 1.5);
    voam.forEach((img, i) => {
      const [r1, r2, r3] = [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, ((i * 23) % 71) / 71];
      const { x, y } = COFRES[(i * 7) % COFRES.length];
      const vida = (jorra - Math.abs(x - 0.5) * 0.15 - r1 * 0.22) / 0.27;
      const perto = i % 11 === 0 ? 1.9 : 0.5 + r2 * 0.6; // umas passam coladas na camera
      this.peca(img, 'cofre', i % 5 === 0 ? 7 : i % 2 ? 8 : 9);
      const k = (h / 720) * 0.5 * perto * Math.min(1, 0.3 + vida * 2);
      img.setVisible(vida > 0 && vida < 1.5).setOrigin(0.5, 0.72).setScale(k * (i % 5 && i % 2 ? Math.cos(this.t * 0.006 + i) : 1), k)
        .setPosition((x + (r3 - 0.5) * vida * 0.5) * w, (y - 0.08 - vida * (0.85 + r2 * 0.5) + vida * vida * 0.6) * h).setRotation(vida * (r1 - 0.5) * 9);
    });
  }

  /** Uma bola de fogo so, desenhada em etapas, e os pedacos vindo para a camera. */
  private pintaExplosao({ pecas }: Cinema['vivas'][number], a: number, x: number, y: number, alto: number) {
    const [w, h] = [this.scale.width, this.scale.height];
    const [fogo, ...pedacos] = pecas;
    const etapas = [0.05, 0.12, 0.42, 0.68, 0.88, 2];
    const n = etapas.findIndex((e) => a < e);
    this.peca(fogo, 'explosao', n);
    const cresce = [0.75, 0.95, 1.12, 1.2, 1.26, 1.3][n] + a * 0.12;
    fogo.setVisible(true).setOrigin(0.5, 0.94).setPosition(x, y).setScale((alto / fogo.height) * cresce);
    pedacos.forEach((img, i) => {
      const [qual, vx, sobe, tam, gira] = DESTROCOS[i];
      const vida = Math.min(1, a / 0.95);
      const longe = 1 - (1 - vida) ** 2.2;
      this.peca(img, 'taxi', qual);
      img.setVisible(a > 0.03).setOrigin(0.5).setPosition(x + vx * longe * w, y - alto * 0.25 - sobe * longe * h + vida * vida * h * 0.75)
        .setScale((h / 720) * tam * (0.35 + longe)).setRotation(gira * longe);
    });
  }

  private pintaClima({ c, tinta }: Cinema['vivas'][number], a: number) {
    const { width: w, height: h } = this.scale;
    const g = tinta!.clear();
    const s = this.t / 1000;
    const forca = c.alfa ? c.alfa[0] + (c.alfa[1] - c.alfa[0]) * a : 1;
    const [ox, oy] = [c.x?.[0] ?? 0.5, c.y?.[0] ?? 0.55];
    const f = this.vivas.find((o) => o.c.tipo === 'imagem')?.pecas[0];
    if (c.clima === 'farois' && f) {
      const abre = anda(a, c.curva) * forca;
      for (const [px, py] of c.pontos ?? []) {
        const [x, y] = [f.x + (px - 0.5) * f.displayWidth, f.y + (py - 0.5) * f.displayHeight];
        for (let i = 6; i > 0; i--) g.fillStyle(0xffd98a, 0.055 * forca).fillCircle(x, y, h * 0.05 * i * (0.4 + abre));
        g.fillStyle(0xffe9b8, 0.16 * abre).fillRect(x - w * 0.32 * abre, y - 3, w * 0.64 * abre, 6);
      }
    } else for (let i = 0; i < (c.clima === 'chuva' ? 84 : c.clima === 'riscos' ? 46 : 64); i++) {
      const [r1, r2] = [((i * 61) % 97) / 97, ((i * 37) % 89) / 89];
      if (c.clima === 'chuva') {
        // Tres distancias: as gotas perto da camera passam maiores e mais depressa.
        const perto = i % 12 === 0 ? 1 : i % 3 === 0 ? 0.5 : 0.25;
        const y = ((r2 + s * (1.5 + perto * 2.6)) % 1.25) * h * 1.2 - h * 0.2;
        const x = ((r1 * 1.3 - (y / h) * 0.14 + 1) % 1.3) * w;
        const comp = h * (0.05 + perto * 0.17);
        g.lineStyle(1.5 + perto * 4, 0xbfd6ff, (0.16 + perto * 0.2) * forca).lineBetween(x, y, x - comp * 0.14, y + comp);
      } else if (c.clima === 'riscos') {
        const ang = i * 2.4 + Math.floor(s * 18) * 0.9;
        const de = (0.42 + r1 * 0.22) * w;
        const [cx, sx] = [Math.cos(ang), Math.sin(ang) * 0.72];
        const n = 5 + r2 * 13;
        g.fillStyle(c.tinta ?? 0xfff1d6, 0.5 * forca).fillTriangle(w / 2 + cx * de, h / 2 + sx * de, w / 2 + cx * w - sx * n, h / 2 + sx * w + cx * n, w / 2 + cx * w + sx * n, h / 2 + sx * w - cx * n);
      } else {
        // Brasas saindo do meio, em direcao a camera.
        const vida = Math.min(1, (s + 0.08) / (0.55 + r1 * 0.7));
        const ang = i * 2.4;
        const longe = (1 - (1 - vida) ** 2) * (0.25 + r2 * 0.6) * w;
        const tam = (3 + r1 * 11) * (0.5 + vida);
        g.fillStyle([0xffd23f, 0xff8a1f, 0xfff1b0][i % 3], (1 - vida) * forca).fillRect(w * ox + Math.cos(ang) * longe, h * oy + Math.sin(ang) * longe * 0.7 + vida * vida * h * 0.16, tam, tam);
      }
    }
  }

  /** A faixa abre no meio da luta escurecida, a cara dela desliza por dentro e a faixa fecha. */
  private pintaFaixa({ c, pecas, tinta, placa }: Cinema['vivas'][number], a: number) {
    const { width: w, height: h } = this.scale;
    const abre = anda(Math.min(1, a / 0.16), 'bate') * (1 - anda(Math.max(0, (a - 0.88) / 0.12), 'acelera'));
    const alto = h * 0.46 * abre;
    const topo = h / 2 - alto / 2;
    const g = tinta!.clear();
    g.fillStyle(0xffd23f).fillRect(-w, topo - 14 * abre, w * 3, alto + 28 * abre).fillStyle(0x2a1050).fillRect(-w, topo, w * 3, alto);
    for (let i = 0; i < 26; i++) {
      const [r1, r2] = [((i * 61) % 97) / 97, ((i * 37) % 89) / 89];
      const x = (1.4 - ((r1 + (this.t / 1000) * (1.2 + r2 * 1.8)) % 1) * 2) * w;
      g.fillStyle([0x4a1f86, 0x7a3fc0, 0xff6fb5][i % 3], 0.75).fillRect(x, topo + r2 * alto * 0.96, w * (0.2 + r1 * 0.4), Math.max(2, alto * 0.02 * (1 + (i % 3))));
    }
    const [img] = pecas;
    const entra = anda(Math.min(1, a / 0.24), 'bate');
    if (img) {
      const [px, py] = c.peca ?? [0.5, 0.5];
      const k = (h * (c.zoom?.[0] ?? 1)) / img.height;
      const mostra = Math.min(img.height, alto / k);
      const de = Math.max(0, py * img.height - mostra / 2);
      img.setOrigin(px, py).setScale(k).setPosition((-0.3 + 0.58 * entra + 0.05 * a) * w, h / 2).setCrop(0, de, img.width, mostra);
    }
    placa?.setPosition((1.4 - 0.7 * entra - 0.03 * a) * w, h / 2).setScale(abre, abre);
  }

  /** Vale para qualquer plano: aproximacao e giro da camera, o congelado do impacto e a virada rapida. */
  private pintaCamera(p: Plano, a: number, sx: number, sy: number) {
    const { width: w, height: h } = this.scale;
    const cam = p.camera;
    const k = anda(a, cam?.curva);
    const de = (d: DeAte | undefined, padrao: number) => (d ? d[0] + (d[1] - d[0]) * k : padrao);
    const giro = de(cam?.giro, 0);
    const z = de(cam?.zoom, 1) * (1 + Math.abs(giro) * 1.9); // girando, cresce o bastante para nao mostrar o canto
    const [fx, fy] = [(cam?.em?.[0] ?? 0.5) * w, (cam?.em?.[1] ?? 0.5) * h];
    this.palco.setScale(z).setRotation(giro).setPosition(fx - (fx * Math.cos(giro) - fy * Math.sin(giro)) * z + sx, fy - (fx * Math.sin(giro) + fy * Math.cos(giro)) * z + sy);

    if (p.replay) { // o outro lado da rua, na mao de quem filma
      const [E, torto] = [1.14, -0.035 + Math.sin(this.total * 0.0013) * 0.012];
      const [px, py] = [(w - this.palco.x - w / 2) * E + Math.sin(this.total * 0.0021) * 7, (this.palco.y - h / 2) * E + Math.sin(this.total * 0.0017) * 5];
      const [c, s] = [Math.cos(torto), Math.sin(torto)];
      this.palco.setScale(-z * E, z * E).setRotation(torto - giro).setPosition(w / 2 + px * c - py * s, h / 2 + px * s + py * c);
      const seg = Math.floor(this.t / 600);
      this.gravando.setText(`${this.total % 1200 < 800 ? '●' : ' '} REC 02:0${Math.min(9, seg)}`);
    }

    const parado = !!p.congela && this.gelo > 0 && this.gelo < p.congela.dura;
    this.atras.clear();
    if (parado) {
      this.atras.fillStyle(0xffa62b).fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) {
        const ang = i * 2.4;
        const n = 14 + ((i * 7) % 5) * 9;
        const [c, s] = [Math.cos(ang), Math.sin(ang)];
        const r = 0.16 * w;
        this.atras.fillStyle(0xffd98a).fillTriangle(w / 2 + c * r, h * 0.55 + s * r, w / 2 + c * w - s * n, h * 0.55 + s * w + c * n, w / 2 + c * w + s * n, h * 0.55 + s * w - c * n);
      }
    }

    const resta = p.borrao ? 1 - this.t / BORRAO : 0;
    this.frente.clear();
    if (resta > 0) for (let i = 0; i < 40; i++) {
      const [r1, r2] = [((i * 61) % 97) / 97, ((i * 37) % 89) / 89];
      this.frente.fillStyle([0x1a1430, 0x3a2a5a, 0xffb84a, 0x0c0a1c][i % 4], resta * 0.9).fillRect((r1 - 0.8 - resta * 0.5) * w, (i / 40) * h, w * (0.9 + r2), h / 26);
    }
  }

  /** Cinco estrelas, uma de cada vez. O som de cada uma sai daqui, para cair junto. */
  private pintaApp({ c, tinta, placa, topo, sorte }: Cinema['vivas'][number], a: number, x: number, y: number) {
    const g = tinta!.clear();
    const [L, A] = [470, 236];
    const sobe = Math.min(1, a / 0.1);
    const some = c.quando ? Math.min(1, Math.max(0, (this.t / this.roteiro.planos[this.plano].dura - c.quando[1]) / 0.05)) : 0; // sai por cima
    const cy = y + ((1 - sobe) ** 2 - some ** 2 * 0.7) * this.scale.height;
    g.fillStyle(0x150a1e).fillRoundedRect(x - L / 2 - 14, cy - A / 2 - 14, L + 28, A + 28, 26).fillStyle(0xffd23f).fillRoundedRect(x - L / 2, cy - A / 2, L, A, 16).fillStyle(0xfff6df).fillRect(x - L / 2 + 12, cy - A / 2 + 54, L - 24, A - 66);
    topo?.setPosition(x, cy - A / 2 + 29);
    const acesas = Math.max(0, Math.min(5, Math.floor((a - 0.16) / 0.1)));
    if (acesas > (sorte[0] ?? 0)) toca('estrela');
    sorte[0] = acesas;
    for (let i = 0; i < 5; i++) {
      const nova = i === acesas - 1 ? Math.max(0, 1 - (((a - 0.16) / 0.1) % 1) * 2) : 0;
      for (const [r, cor] of [[37 + nova * 12, 0x150a1e], [30 + nova * 12, i < acesas ? 0xffb81f : 0xc8c0cc]]) {
        g.fillStyle(cor).fillPoints(Array.from({ length: 10 }, (_, n) => {
          const ang = (n * Math.PI) / 5 - Math.PI / 2;
          return { x: x - 164 + i * 82 + Math.cos(ang) * r * (n % 2 ? 0.48 : 1), y: cy + 8 + Math.sin(ang) * r * (n % 2 ? 0.48 : 1) };
        }), true);
      }
    }
    placa?.setPosition(x, cy + A / 2 - 36).setVisible(acesas === 5);
  }

  /** A sombra cresce em cima dela, cai tudo de uma vez, e sobra so a cabeca de fora. */
  private pintaDesaba({ pecas, tinta }: Cinema['vivas'][number], a: number, x: number, y: number, alto: number) {
    const [ela, monte] = pecas;
    if (!tinta) return;
    const caiu = a >= BATE;
    const k = (alto * 0.95) / 340;
    ela.setVisible(!caiu || !monte).setScale(-k, k).setPosition(x + (caiu ? 0 : Math.sin(this.t * 0.06) * 5), y);
    const larg = alto * (0.3 + 0.55 * Math.min(1, a / BATE));
    tinta.clear().fillStyle(0x0a0612, 0.55);
    for (const [i, f] of [0.7, 1, 0.8].entries()) tinta.fillRect(x - larg * f, y - 14 + i * 12, larg * 2 * f, 12);
    this.palco.moveBelow<GameObjects.GameObject>(tinta, ela);
    if (!monte) return;
    const mola = caiu ? Math.max(0, 1 - (a - BATE) / 0.18) : 0;
    const s = alto / monte.height;
    monte.setVisible(caiu).setPosition(x, y + 10).setScale(s * (1 + mola * 0.28), s * (1 - mola * 0.4)).setRotation(Math.sin(this.t * 0.03) * 0.02 * mola);
  }

  /** Uma linha nova de cada vez, empurrando as de cima. Encostado na esquerda. */
  private pintaTextao({ c, placa }: Cinema['vivas'][number], a: number, x: number, tam: number) {
    if (!placa) return;
    const { linhas = [] } = c;
    const n = Math.min(linhas.length, 1 + Math.floor(a * linhas.length * 1.12));
    const texto = linhas.slice(0, n).join('\n');
    if (texto !== placa.text) placa.setText(texto);
    const h = this.scale.height;
    const alto = placa.height * tam;
    placa.setScale(tam).setPosition(x, Math.min(this.faixa + 40, h - this.faixa - 24 - alto));
  }

  /** Desce de fora da tela, bate, segura um instante e sobe deixando a marca. */
  private pintaCarimbo({ pecas, tinta, placa }: Cinema['vivas'][number], a: number, x: number, y: number) {
    const [img] = pecas;
    const h = this.scale.height;
    const cai = Math.min(1, a / BATE) ** 3;
    const sobe = Math.min(1, Math.max(0, (a - 0.44) / 0.18)) ** 2;
    img?.setOrigin(0.5, 1).setScale((h * 0.62) / img.height).setPosition(x, y + 12 - (1 - cai) * h * 1.25 - sobe * h * 1.25);
    if (!placa || !tinta) return;
    const marca = a >= BATE;
    const [my, giro] = [y - 105, -0.12];
    placa.setVisible(marca).setPosition(x, my).setRotation(giro);
    tinta.clear();
    if (!marca) return;
    const [mw, mh] = [placa.width / 2 + 26, 58];
    tinta.setPosition(x, my).setRotation(giro).lineStyle(20, 0xfff1d6).strokeRect(-mw, -mh, mw * 2, mh * 2).lineStyle(10, 0x2a5bd7).strokeRect(-mw, -mh, mw * 2, mh * 2);
  }

  private acaba() {
    if (this.saindo) return;
    // Pular antes do duelo leva ate ele: o resultado e jogado, nao da para fugir.
    const qual = this.roteiro.planos.findIndex((p) => p.duelo);
    if (qual >= 0 && this.plano <= qual) {
      if (this.plano === qual) return;
      this.plano = qual - 1;
      return this.proximo();
    }
    this.saindo = 1;
    this.novela?.fecha();
    this.ambiente?.cala();
    this.ambiente = null;
    if (this.roteiro.planos[this.plano] && this.roteiro.livre) calaCanto();
    this.calaMusica?.(this.roteiro.planos[this.plano] ? 0.3 : 3.2); // pulou: cala logo
    try {
      localStorage.setItem(`gk-viu-${this.pedido.id}`, '1');
    } catch { /* sem armazenamento: o botao de pular nao aparece, so isso */ }
    this.scene.stop();
    this.pedido.fim(!this.roteiro.planos[this.plano], this.perdeu);
  }

  update(_: number, dt: number) {
    if (this.saindo) return;
    if (this.novela) return this.novela.passo(dt);
    const ms = Math.min(dt, 60);
    this.total += ms;
    if (this.duelo) this.passoDuelo(ms);
    let p = this.roteiro.planos[this.plano] as Plano;
    if (p.congela && this.t >= p.congela.em && this.gelo < p.congela.dura) this.gelo += ms;
    else if (p.aperta) {
      this.puxou += ms * 0.00006;
      this.t += (Math.min(1.03, this.puxou) * p.dura * 1.02 - this.t) * Math.min(1, ms / 110);
      if (this.t >= p.dura) this.surdaAte = this.total + 2400;
    } else this.t += p.lenta && this.t >= p.lenta.de && this.t < p.lenta.ate ? ms * p.lenta.vel : ms;
    if (this.duelo) this.t = Math.min(this.t, p.dura - 1);
    if (this.t >= p.dura) {
      this.proximo();
      if (this.saindo) return;
      p = this.roteiro.planos[this.plano];
    }
    for (const s of (p.sons ?? []).slice(this.tocados)) {
      if (s.em > this.t) break;
      this.tocados++;
      tocaDe(this.pedido.eu.id, s.som, s.nota);
    }
    if (p.fala && !this.falou && this.t >= 150) {
      this.falou = true;
      fala(`fala-${p.fala}`);
    }
    if (p.silencio && !this.calou && this.t >= p.silencio[0]) {
      this.calou = true;
      silencia(p.silencio[1] / 1000);
    }
    const { width: w, height: h } = this.scale;
    const a = Math.min(1, this.t / p.dura);
    const suave = anda(a);
    const v = (d: DeAte | undefined, padrao: number, k = suave) => (d ? d[0] + (d[1] - d[0]) * k : padrao);
    const pancada = p.camadas.some((c) => c.tipo === 'carimbo' || c.tipo === 'desaba') && a >= BATE ? Math.max(0, 1 - (a - BATE) / 0.16) * 26 : 0;
    const choque = p.congela && this.gelo >= p.congela.dura ? Math.max(0, 1 - (this.t - p.congela.em) / 420) ** 2 * 34 : 0;
    const saraiva = p.camadas.some((c) => c.tipo === 'saraivada') && a > SARAIVA.bate && a < SARAIVA.fim + 0.03 ? 15 : p.camadas.some((c) => c.tipo === 'dinheiro') && a > SARAIVA.cabeca && a < SARAIVA.cabeca + 0.04 ? 18 : 0;
    const treme = this.gelo && !choque ? 0 : v(p.tremor, 0, a) + pancada + choque + saraiva;
    const s = () => (Math.random() - 0.5) * 2 * treme;
    this.pintaCamera(p, a, s(), s());

    for (const viva of this.vivas) {
      const { c, pecas, sorte } = viva;
      if (c.tipo === 'clima') this.pintaClima(viva, a);
      if (c.tipo === 'faixa') {
        this.pintaFaixa(viva, a);
        continue;
      }
      if (c.tipo === 'broto') this.pintaBroto(viva.tinta!, a);
      if (c.tipo === 'pauta') this.pintaPauta(viva, a, v(c.x, 0.5) * w);
      if (c.tipo === 'relogio') this.pintaRelogio(viva, a, v(c.x, 0.5) * w, v(c.y, 0.24) * h);
      if (c.tipo === 'barra') this.pintaBarra(viva.tinta!);
      if (c.tipo === 'menu') this.pintaMenu(viva, a, v(c.x, 0.5) * w, v(c.y, 0.5) * h);
      if (c.tipo === 'apaga') {
        this.pintaApaga(viva, a, v(c.x, 0.5) * w, v(c.y, 0.8) * h, (v(c.zoom, 0.4) * h) / 340);
        continue;
      }
      if (c.tipo === 'olhos') {
        const g = viva.tinta!.clear();
        // O do meio primeiro; os outros em espiral, cada vez mais depressa.
        for (let i = 0; i < 46; i++) {
          const raio = Math.sqrt(i / 46) * 0.62;
          const ang = i * 2.4;
          const nasce = i ? 0.22 + 0.6 * Math.sqrt(i / 46) : 0.04;
          const abre = Math.min(1, Math.max(0, (a - nasce) / 0.12));
          pintaOlho(g, w * (0.5 + Math.cos(ang) * raio), h * (0.5 + Math.sin(ang) * raio * 0.9), i ? 26 + ((i * 7) % 5) * 9 : 92, abre * abre * (3 - 2 * abre), Math.sin(a * 5 + i) * 0.25 * (1 - a), 0);
        }
        continue;
      }
      if (c.tipo === 'chuva') {
        this.pintaChuva(viva, a, v(c.x, 0.5) * w, v(c.y, 0.86) * h, v(c.zoom, 0.3) * h);
        continue;
      }
      if (c.tipo === 'frota') {
        this.pintaFrota(viva, a, v(c.x, 0.6) * w, v(c.y, 0.86) * h, v(c.zoom, 0.3) * h);
        continue;
      }
      if (c.tipo === 'ceu') {
        this.pintaCeu(viva, a);
        continue;
      }
      if (c.tipo === 'saraivada') {
        this.pintaSaraivada(viva, a);
        continue;
      }
      if (c.tipo === 'dinheiro') {
        this.pintaDinheiro(viva, a);
        continue;
      }
      if (c.tipo === 'explosao') {
        this.pintaExplosao(viva, a, v(c.x, 0.5) * w, v(c.y, 0.95) * h, v(c.zoom, 1.3) * h);
        continue;
      }
      if (c.tipo === 'app') {
        this.pintaApp(viva, c.quando ? Math.min(1, Math.max(0, (a - c.quando[0]) / (c.quando[1] - c.quando[0]))) : a, v(c.x, 0.5) * w, v(c.y, 0.4) * h);
        continue;
      }
      if (c.tipo === 'desaba') {
        this.pintaDesaba(viva, a, v(c.x, 0.5) * w, v(c.y, 0.9) * h, v(c.zoom, 0.6) * h);
        continue;
      }
      if (viva.mundo) {
        viva.mundo.pinta(a, this.t, treme / h, !!this.gelo && !choque);
        continue;
      }
      if (c.tipo === 'solta' || c.tipo === 'caixinha') {
        this.pintaSolta(viva, a);
        continue;
      }
      if (c.tipo === 'textao') this.pintaTextao(viva, a, v(c.x, 0.05) * w, v(c.zoom, 1, a));
      if (c.tipo === 'carimbo') {
        this.pintaCarimbo(viva, a, v(c.x, 0.5) * w, v(c.y, 0.84) * h);
        continue;
      }
      if (c.tipo === 'planta') {
        this.pintaPlanta(viva, a, v(c.x, 0.5) * w, v(c.y, 0.9) * h, v(c.zoom, 0.7) * h);
        continue;
      }
      pecas.forEach((img, i) => {
        const x = v(c.x, 0.5) * w;
        const base = c.peca && this.vivas.find((o) => o.c.tipo === 'imagem')?.pecas[0];
        if (c.peca && base) {
          const k = anda(a, c.curva);
          img.setOrigin(...c.peca).setScale(base.scaleX * v(c.zoom, 1, k)).setRotation(v(c.giro, 0, k)).setAlpha(v(c.alfa, 1));
          img.setPosition(base.x + (c.peca[0] - 0.5) * base.displayWidth + v(c.x, 0, k) * w, base.y + (c.peca[1] - 0.5) * base.displayHeight + v(c.y, 0, k) * h);
          return;
        }
        const quando = c.anda ? Math.min(1, Math.max(0, (a - c.anda[0]) / (c.anda[1] - c.anda[0]))) : 0;
        const y = v(c.y, 0.5, c.anda ? quando * quando * (3 - 2 * quando) : suave) * h;
        img.setAlpha(v(c.alfa, 1)).setRotation(v(c.giro, 0));
        if (c.tinta !== undefined) img.setTint(c.tinta);
        const temCara = !!c.rosto && img.texture.key !== corpoDe(this.pedido.ela);
        const cobre = Math.max((w + 60) / img.width, (h + 60) / img.height) * v(c.zoom, 1, anda(a, c.curva));
        if (c.tipo === 'imagem') {
          img.setScale(cobre);
          img.setPosition(x, y + Math.max(0, img.displayHeight - h) * (0.5 - (Array.isArray(c.foco) ? v(c.foco, 0.5, anda(a, c.curva)) : (c.foco ?? 0.5))));
        }
        else if (c.tipo === 'objeto') {
          const k = (v(c.zoom, 0.4) * h) / img.height;
          const passo = this.t * 0.016;
          img.setScale(k).setPosition(v(c.x, 0.5, a) * w, y - Math.abs(Math.sin(passo)) * 22).setRotation(Math.sin(passo) * 0.06);
          if (viva.placa && c.placaEm) {
            const [px, py, larg] = c.placaEm;
            const [dx, dy, r] = [(px - 0.5) * img.displayWidth, (py - 0.5) * img.displayHeight, img.rotation];
            viva.placa.setPosition(img.x + dx * Math.cos(r) - dy * Math.sin(r), img.y + dx * Math.sin(r) + dy * Math.cos(r)).setRotation(r - 0.1).setScale((larg * img.displayWidth) / viva.placa.width);
          }
        }
        else if (c.tipo === 'copos') {
          const { x: cx, y: cy, tam, em } = COPOS[i];
          const pousa = Math.min(1, Math.max(0, (a - em) / 0.05));
          img.setVisible(pousa > 0).setScale((tam * h) / img.height).setPosition(cx * w, cy * h + 40 - (1 - pousa) * 46);
        }
        else if (c.tipo === 'mandala') {
          // Duas mandalas girando ao contrario; a de cima e so um veu.
          const ang = v(c.giro, 0, a) * (i ? -1.6 : 1);
          const s0 = Math.max((w * Math.cos(ang) + h * Math.abs(Math.sin(ang))) / img.width, (h * Math.cos(ang) + w * Math.abs(Math.sin(ang))) / img.height) * 1.05;
          img.setPosition(w / 2, h / 2).setRotation(ang).setAlpha(i ? 0.38 : 1).setBlendMode(i ? 'SCREEN' : 'NORMAL');
          const onda = 0.05 * Math.sin(this.t * 0.012 + i * 2);
          img.setScale(s0 * v(c.zoom, 1) * (i ? 1.5 : 1) * (1.05 + onda), s0 * v(c.zoom, 1) * (i ? 1.5 : 1) * (1.05 - onda));
          if (i === 0) viva.matiz?.hue(v(c.matiz, 0, a));
        } else if (c.tipo === 'olhar') {
          const { olhar, nariz } = this.pedido.ela;
          if (img.texture.key === corpoDe(this.pedido.ela)) {
            // Sem a arte dos olhos: o rosto da folha bem de perto.
            const k = ((3.4 * h) / 340) * v(c.zoom, 1);
            img.setScale(-k, k).setPosition(w / 2 + nariz.x * 0.5 * k, h / 2 + nariz.y * k);
          } else if (olhar && viva.tinta) {
            img.setPosition(x, y).setScale(cobre);
            viva.tinta.clear();
            const dw = img.displayWidth;
            const ponto = (dw / 1672) * 6;
            const treme = Math.sin(this.t * 0.07) * 1.5 * a;
            for (const [ox, oy] of olhar.olhos) {
              const [cx, cy, r] = [img.x + (ox - 0.5) * dw + treme, img.y + (oy - 0.5) * img.displayHeight, olhar.raio * dw];
              // Desconfia um instante e entao a pupila toma conta.
              const abre = v(c.pupila, 0.4, Math.max(0, (a - 0.25) / 0.75) ** 2);
              bola(viva.tinta, cx, cy, r * 0.8, 0x2a130a, ponto);
              bola(viva.tinta, cx, cy, r * 0.74, 0x7a431d, ponto);
              bola(viva.tinta, cx, cy, r * 0.6, 0x99592a, ponto);
              bola(viva.tinta, cx, cy, r * 0.78 * abre, 0x0a0410, ponto);
              bola(viva.tinta, cx - r * 0.28, cy - r * 0.32, r * 0.16, 0xffffff, ponto);
            }
          }
        } else if (c.tipo === 'medo') {
          const { placa, reflexo } = medoDe(this.pedido.ela.id);
          if (i === 0) img.setPosition(x, y).setScale(cobre);
          const f = pecas[0];
          if (i === 1 && reflexo) {
            const k = (f.displayHeight * reflexo.altura) / 340;
            img.setScale(-k, k).setPosition(f.x + (reflexo.x - 0.5) * f.displayWidth, f.y + (reflexo.y - 0.5) * f.displayHeight).setTint(0xa9b4e8);
          }
          if (i === 0 && placa && viva.placa) {
            // O texto cai na placa com a pancada da porta e fica.
            const cai = Math.min(1, Math.max(0, (this.t - 300) / 110));
            viva.placa.setPosition(f.x + (placa.x - 0.5) * f.displayWidth, f.y + (placa.y - 0.5) * f.displayHeight);
            viva.placa.setAlpha(cai).setScale(((placa.largura * f.displayWidth) / viva.placa.width) * (1.5 - 0.5 * cai));
          }
        } else if (temCara && !c.noPonto) {
          if (a >= (c.trocaEm ?? 2) && img.frame.name !== 'cara1') img.setFrame('cara1');
          img.setPosition(x, y).setScale((h / 941) * v(c.rosto, 1));
        } else if (temCara && c.noPonto && this.vivas[0].pecas[0]) {
          // Chega devagar, encosta em dois tercos do plano, toma o susto e fica dura.
          const f = this.vivas[0].pecas[0];
          const chega = Math.min(1, a / 0.64);
          const falta = 1 - chega * chega * (3 - 2 * chega);
          const encostou = chega === 1;
          const susto = encostou ? Math.max(0, 1 - (a - 0.64) / 0.12) : 0;
          if (encostou && img.frame.name !== 'cara1') img.setFrame('cara1', true, false);
          img.setScale((f.displayHeight / 941) * v(c.rosto, 1) * (1 + susto * 0.03));
          img.setPosition(f.x + (c.noPonto[0] - 0.5) * f.displayWidth + falta * (c.x?.[0] ?? 0) * w, f.y + (c.noPonto[1] - 0.5) * f.displayHeight + Math.sin(this.t * 0.09) * susto * 5);
        } else if (c.tipo === 'adversaria') {
          const k = (v(c.zoom, 1) * h) / 340;
          img.setScale(c.propria ? k : -k, k); // a folha olha para a direita: vira para encarar
          const fundo = this.vivas.find((o) => o.c.tipo === 'imagem')?.pecas[0];
          const { nariz } = this.pedido.ela;
          if (c.noPonto && fundo) {
            const px = fundo.x + (c.noPonto[0] - 0.5) * fundo.displayWidth + v(c.x, 0) * w;
            const py = fundo.y + (c.noPonto[1] - 0.5) * fundo.displayHeight + v(c.y, 0) * h;
            img.setPosition(px + nariz.x * k, py + nariz.y * k);
          } else if (c.rosto && !c.propria) {
            // Sem o rosto desenhado para esta cena: ela mesma bem de perto, do peito para cima, e faz cara de susto na hora da troca.
            const folha = preparaFolha(this, this.pedido.ela);
            const [nome] = quadrosDaPose(folha, a >= (c.trocaEm ?? 2) ? 'apanha' : (c.pose ?? 'parada'));
            const q = folha.quadros[nome];
            if (img.frame.name !== nome) img.setFrame(nome).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h);
            const kr = (v(c.rosto, 1) * 1.75 * h) / 340;
            img.setScale(-kr, kr).setPosition(x + nariz.x * 0.5 * kr, y - h * 0.13 + nariz.y * kr);
          } else img.setPosition(x, y);
          if (c.danca) {
            const vez = Math.floor(this.t / c.danca);
            const p = (this.t / c.danca) % 1;
            const dona = c.propria ? this.pedido.eu : this.pedido.ela;
            const folha = preparaFolha(this, dona);
            const lista = quadrosDaPose(folha, c.pose ?? 'parada');
            const q = folha.quadros[lista[vez % lista.length]];
            img.setFrame(lista[vez % lista.length]).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h);
            const lado = lista.length > 1 ? (c.propria ? 1 : -1) : vez % 2 ? 1 : -1;
            const amassa = Math.max(0, 1 - p / 0.25) * 0.08;
            const s = k * Math.max(1, dona.altura / 340); // lado a lado, a mais alta continua mais alta
            img.setScale(s * lado * (1 + amassa), s * (1 - amassa)).setPosition(x, y - Math.sin(p * Math.PI) * h * 0.045).setRotation((vez % 2 ? 1 : -1) * 0.05);
          }
          if (c.amassaEm !== undefined && a >= c.amassaEm) img.setScale(-k * 1.45, k * 0.3);
        } else if (c.tipo === 'folhas') {
          // Cada folha tem sua profundidade: as grandes passam mais rapido que as do fundo.
          const perto = 0.4 + sorte[i] * 1.6;
          const anda = (sorte[i] * 7.3 + (this.t / 1000) * v(c.zoom, 1) * perto * 0.8) % 1;
          img.setPosition((1.15 - anda * 1.3) * w, ((sorte[(i + 5) % sorte.length] + anda * 0.35) % 1) * h).setScale(perto * 1.9).setRotation(anda * 9 + i);
        } else {
          // Tunel: cada nuvem nasce no meio e cresce ate passar pela camera.
          const anda = (i / pecas.length + (this.t / 1000) * v(c.zoom, 1, a)) % 1;
          const longe = anda ** 2.4;
          const ang = i * 2.4 + this.t * 0.0011;
          img.setPosition(w / 2 + Math.cos(ang) * longe * w * 0.8, h / 2 + Math.sin(ang) * longe * w * 0.62);
          img.setScale(0.12 + longe * 5.2).setRotation(ang + Math.PI / 2).setAlpha(Math.min(1, anda * 4) * (1 - anda * 0.35)).setTint(c.tinta ?? [0x9be86a, 0x5fbf4a, 0xd7f7a0][i % 3]);
          img.setDepth(anda);
        }
      });
      if (c.tipo === 'tunel') this.palco.sort('depth');
    }
    if (p.congela) {
      const parado = this.gelo > 0 && this.gelo < p.congela.dura;
      for (const { c, pecas, tinta } of this.vivas) {
        if (c.tipo === 'clima') tinta?.setVisible(!parado);
        for (const img of pecas) {
          if (c.tipo === 'imagem' || (c.tipo === 'frota' && pecas.indexOf(img) < 2)) img.setVisible(!parado);
          else if (parado) img.setTintFill(0x2a0a26);
          else img.clearTint();
        }
      }
    }
    const [entra, sai] = p.escuro ?? [0, 0];
    const breu = Math.max(entra ? 1 - this.t / entra : 0, sai ? 1 - (p.dura - this.t) / sai : 0);
    this.veu.setFillStyle(p.veu?.cor ?? 0).setAlpha(breu > 0 ? Math.min(1, breu) : v(p.veu?.alfa, 0));
    // O titulo cai de cima, bate e fica.
    const cai = Math.min(1, this.t / 170);
    this.titulo.setPosition(w / 2, h * 0.36).setAlpha(cai).setScale(1.7 - 0.7 * cai + Math.max(0, 1 - Math.abs(this.t - 230) / 60) * 0.06);
    for (const o of [this.placa, this.nome, this.texto]) o.setVisible(this.t >= (p.falaEm ?? 0) && this.t < (p.falaAte ?? Infinity));
    if (p.nome) this.texto.setPosition(74, this.roteiro.baixo ? 628 : 584).setAlpha(Math.min(1, Math.max(0, (this.t - 120) / 120))).setScale(1);
    else this.texto.setPosition((p.textoEm?.x ?? 0.5) * w, p.textoEm?.y ? p.textoEm.y * h : this.roteiro.rodape ? h - this.roteiro.rodape / 2 : h - this.faixa - 58).setAlpha(Math.min(1, Math.max(0, (this.t - 180) / 160))).setScale(this.roteiro.rodape ? 1 : 1 + 0.05 * a);

    if (p.aperta) { // o aviso pula a cada aperto, e a barra enche
      this.pulso = Math.max(0, this.pulso - ms / 160);
      this.texto.setScale(1 + 0.05 * Math.sin(this.total * 0.012) + 0.2 * this.pulso).setColor(this.pulso > 0.4 ? '#ffd23f' : '#ffffff');
      const [x, y, larga] = [w / 2 - 230, h * 0.82 + 34, 460];
      this.placa.clear().fillStyle(0x150a1e).fillRect(x - 6, y - 6, larga + 12, 30).fillStyle(0x4a1a3a).fillRect(x, y, larga, 18).fillStyle(0xffd23f).fillRect(x, y, larga * Math.min(1, this.puxou), 18);
    }

    // As faixas entram com a cena; no plano do olho, elas se abrem a partir do meio.
    let borda = this.faixa * Math.min(1, this.total / 220);
    if (p.palpebras) {
      const abre = Math.min(1, Math.max(0, (a - 0.22) / 0.38));
      borda = h / 2 - (h / 2 - this.faixa) * (1 - (1 - abre) ** 3);
    }
    this.faixas[0].setPosition(w / 2, borda - h / 2);
    this.faixas[1].setPosition(w / 2, h - borda * ((this.roteiro.rodape ?? this.faixa) / this.faixa) + h / 2);
  }
}
