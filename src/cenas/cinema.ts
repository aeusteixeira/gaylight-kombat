import { type FX, type GameObjects, Scene } from 'phaser';
import { type Pose, imagemDoEfeito, preparaFolha, quadrosDaPose } from '../arte/folhas';
import { CENAS, type IdDaCena } from '../config/cenas';
import type { Camada, Cena, DeAte, Plano } from '../config/cenas/tipos';
import type { Personagem } from '../config/personagens';
import { medoDe } from '../config/medos';
import { pintaOlho } from '../arte/olhos';
import { tocaMusica } from '../som/musicas';
import { tocaDe } from '../som/som';

const FONTE = '"Press Start 2P"';
const FAIXA = 84; // altura padrao das faixas pretas
const imagens = import.meta.glob<string>('../gerado/cenas/*.webp', { eager: true, query: '?url', import: 'default' });
export const chaveDe = (imagem: string) => `cena-${imagem.replace('/', '-')}`;

/** Pede uma imagem de assets/cenas, se ainda nao estiver carregada. */
export function carregaImagem(cena: Scene, nome: string) {
  const url = imagens[`../gerado/cenas/${nome.replace('/', '-')}.webp`];
  if (url && !cena.textures.exists(chaveDe(nome))) cena.load.image(chaveDe(nome), url);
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

/** Cena com sorteio: escolhe os planos da vez e acerta o relogio de cada um. */
function monta(cena: Cena): Cena {
  if (!cena.sorteia) return cena;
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
  const pes = q.h / 2 + q.oy; // da borda de cima ate a base do corpo, no recorte
  const [topo, queixo] = [Math.max(0, pes - folha.altura), Math.min(q.h, pes - ela.nariz.y + 46)];
  const meio = q.w / 2 - q.ox + ela.nariz.x * 0.5;
  const img = cena.add.image(0, 0, ela.id, nome).setCrop(meio - 75, topo, 150, queixo - topo);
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
const BATE = 0.3; // carimbo: parte do plano em que ele encosta

/** Pede as imagens de uma cena. A luta chama antes, para a cena entrar sem espera. */
export function carregaCena(cena: Scene, id: IdDaCena, ela: string) {
  const roteiro: Cena = CENAS[id];
  for (const p of [...roteiro.planos, ...(roteiro.sorteia?.opcoes ?? [])]) for (const c of p.camadas) {
    const nome = imagemDa(c, ela);
    if (nome) carregaImagem(cena, nome);
    if (c.tipo === 'planta') carregaImagem(cena, `caras/${ela}`);
    if (c.tipo === 'copos') carregaImagem(cena, 'objetos/copo2');
  }
}

const jaViu = (id: string) => {
  try {
    return localStorage.getItem(`gk-viu-${id}`) === '1';
  } catch {
    return false;
  }
};

export interface PedidoDeCena { id: IdDaCena; eu: Personagem; ela: Personagem; fim: () => void }

/** Toca qualquer cena de config/cenas por cima da luta congelada. */
export class Cinema extends Scene {
  private pedido!: PedidoDeCena;
  private roteiro!: Cena;
  private plano = -1;
  private t = 0;
  private total = 0;
  private saindo = 0;
  private tocados = 0;
  private calaMusica: ((segundos?: number) => void) | null = null;
  private palco!: GameObjects.Container;
  private vivas: { c: Camada; pecas: GameObjects.Image[]; sorte: number[]; matiz?: FX.ColorMatrix; tinta?: GameObjects.Graphics; placa?: GameObjects.Text; topo?: GameObjects.Text }[] = [];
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
    this.roteiro = monta(CENAS[pedido.id]);
    this.faixa = this.roteiro.faixa ?? FAIXA;
  }

  preload() {
    carregaCena(this, this.pedido.id, this.pedido.ela.id);
  }

  create() {
    const { width: w, height: h } = this.scale;
    this.plano = -1;
    this.t = this.total = this.saindo = 0;
    this.vivas = [];
    this.fundo = this.add.rectangle(w / 2, h / 2, w * 1.2, h * 1.2, 0x000000).setAlpha(0);
    this.palco = this.add.container(0, 0);
    this.veu = this.add.rectangle(w / 2, h / 2, w * 1.2, h * 1.2, 0x000000).setAlpha(0);
    this.faixas = [0, 1].map(() => this.add.rectangle(w / 2, 0, w * 1.2, h, 0x000000));
    this.texto = this.add.text(w / 2, h - this.faixa - 58, '', { fontFamily: FONTE, fontSize: '46px', color: this.roteiro.texto?.cor ?? '#d8ff9a', stroke: this.roteiro.texto?.contorno ?? '#0b2413', strokeThickness: 14 }).setOrigin(0.5);
    this.titulo = this.add.text(w / 2, h * 0.36, '', { fontFamily: FONTE, fontSize: '104px', color: '#ff3b3b', stroke: '#1a0408', strokeThickness: 26 }).setOrigin(0.5);
    const { id } = this.pedido;
    if (jaViu(id)) {
      const pula = this.add.text(w - 24, h - 42, 'PULAR >', { fontFamily: FONTE, fontSize: '20px', color: '#ffffff', stroke: '#000000', strokeThickness: 6, padding: { x: 26, y: 24 } }).setOrigin(1, 0.5).setInteractive();
      pula.on('pointerup', () => this.acaba());
      this.input.keyboard?.on('keydown', (e: KeyboardEvent) => ['Enter', 'Space', 'Escape'].includes(e.code) && this.acaba());
    }
    this.calaMusica = this.roteiro.musica ? tocaMusica(this.roteiro.musica) : null;
    this.proximo();
    this.update(0, 0);
  }

  private proximo() {
    this.plano++;
    this.t = this.tocados = 0;
    this.palco.removeAll(true);
    this.vivas = [];
    const p = this.roteiro.planos[this.plano];
    if (!p) return this.acaba();
    this.fundo.setFillStyle(p.fundo ?? 0x000000).setAlpha(1);
    this.texto.setText(p.texto ?? '').setFontSize(p.textoEm?.tam ?? ((p.texto?.length ?? 0) > 20 ? 34 : 46));
    this.titulo.setText(p.titulo ?? '');
    for (const c of p.camadas) {
      const quantas = c.tipo === 'tunel' ? 26 : c.tipo === 'folhas' ? 16 : c.tipo === 'mandala' || c.tipo === 'medo' || c.tipo === 'desaba' ? 2 : c.tipo === 'planta' ? 4 : c.tipo === 'copos' ? COPOS.length : ['olhos', 'broto', 'textao', 'pauta', 'relogio', 'menu', 'barra'].includes(c.tipo) ? 0 : 1;
      const pecas: GameObjects.Image[] = [];
      for (let i = 0; i < quantas; i++) {
        const img = this.criaPeca(c, i);
        if (img) pecas.push(img);
      }
      this.palco.add(pecas);
      const viva: Cinema['vivas'][number] = { c, pecas, sorte: pecas.map(() => Math.random()) };
      if (c.tipo === 'mandala') viva.matiz = pecas[0]?.preFX?.addColorMatrix();
      if (['olhar', 'broto', 'planta', 'pauta', 'relogio', 'carimbo', 'apaga', 'barra', 'desaba', 'olhos'].includes(c.tipo)) this.palco.add((viva.tinta = this.add.graphics()));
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
    if (['imagem', 'objeto', 'mandala', 'olhar', 'medo', 'carimbo'].includes(c.tipo)) {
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
    return this.add.image(0, 0, ela.id, nome).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h);
  }

  /** A semente cai na cabeca dela, some, e nasce um caule com duas folhinhas. */
  private pintaBroto(g: GameObjects.Graphics, a: number) {
    const dela = this.vivas.find((o) => o.c.tipo === 'adversaria')?.pecas[0];
    const { ela } = this.pedido;
    if (!dela) return;
    const topo = ela.rosto?.topo;
    const temCara = topo && dela.texture.key !== ela.id;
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
    this.saindo = 1;
    this.calaMusica?.(this.roteiro.planos[this.plano] ? 0.3 : 3.2); // pulou: cala logo
    try {
      localStorage.setItem(`gk-viu-${this.pedido.id}`, '1');
    } catch { /* sem armazenamento: o botao de pular nao aparece, so isso */ }
    this.scene.stop();
    this.pedido.fim();
  }

  update(_: number, dt: number) {
    if (this.saindo) return;
    const ms = Math.min(dt, 60);
    this.t += ms;
    this.total += ms;
    let p = this.roteiro.planos[this.plano] as Plano;
    if (this.t >= p.dura) {
      this.proximo();
      if (this.saindo) return;
      p = this.roteiro.planos[this.plano];
    }
    for (const s of (p.sons ?? []).slice(this.tocados)) {
      if (s.em > this.t) break;
      this.tocados++;
      tocaDe(this.pedido.eu.id, s.som);
    }
    const { width: w, height: h } = this.scale;
    const a = Math.min(1, this.t / p.dura);
    const suave = a * a * (3 - 2 * a);
    const v = (d: DeAte | undefined, padrao: number, k = suave) => (d ? d[0] + (d[1] - d[0]) * k : padrao);
    const pancada = p.camadas.some((c) => c.tipo === 'carimbo' || c.tipo === 'desaba') && a >= BATE ? Math.max(0, 1 - (a - BATE) / 0.16) * 26 : 0;
    const treme = v(p.tremor, 0, a) + pancada;
    const s = () => (Math.random() - 0.5) * 2 * treme;
    this.palco.setPosition(s(), s());

    for (const viva of this.vivas) {
      const { c, pecas, sorte } = viva;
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
      if (c.tipo === 'desaba') {
        this.pintaDesaba(viva, a, v(c.x, 0.5) * w, v(c.y, 0.9) * h, v(c.zoom, 0.6) * h);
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
        const quando = c.anda ? Math.min(1, Math.max(0, (a - c.anda[0]) / (c.anda[1] - c.anda[0]))) : 0;
        const y = v(c.y, 0.5, c.anda ? quando * quando * (3 - 2 * quando) : suave) * h;
        img.setAlpha(v(c.alfa, 1)).setRotation(v(c.giro, 0));
        if (c.tinta !== undefined) img.setTint(c.tinta);
        const temCara = !!c.rosto && img.texture.key !== this.pedido.ela.id;
        const cobre = Math.max((w + 60) / img.width, (h + 60) / img.height) * v(c.zoom, 1);
        if (c.tipo === 'imagem') {
          img.setScale(cobre);
          img.setPosition(x, y + Math.max(0, img.displayHeight - h) * (0.5 - (c.foco ?? 0.5)));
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
          if (img.texture.key === this.pedido.ela.id) {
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
    this.veu.setFillStyle(p.veu?.cor ?? 0).setAlpha(v(p.veu?.alfa, 0));
    // O titulo cai de cima, bate e fica.
    const cai = Math.min(1, this.t / 170);
    this.titulo.setPosition(w / 2, h * 0.36).setAlpha(cai).setScale(1.7 - 0.7 * cai + Math.max(0, 1 - Math.abs(this.t - 230) / 60) * 0.06);
    this.texto.setPosition((p.textoEm?.x ?? 0.5) * w, p.textoEm?.y ? p.textoEm.y * h : h - this.faixa - 58).setAlpha(Math.min(1, Math.max(0, (this.t - 180) / 160))).setScale(1 + 0.05 * a);

    // As faixas entram com a cena; no plano do olho, elas se abrem a partir do meio.
    let borda = this.faixa * Math.min(1, this.total / 220);
    if (p.palpebras) {
      const abre = Math.min(1, Math.max(0, (a - 0.22) / 0.38));
      borda = h / 2 - (h / 2 - this.faixa) * (1 - (1 - abre) ** 3);
    }
    this.faixas[0].setPosition(w / 2, borda - h / 2);
    this.faixas[1].setPosition(w / 2, h - borda + h / 2);
  }
}
