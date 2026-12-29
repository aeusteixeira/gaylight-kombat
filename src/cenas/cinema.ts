import { type FX, type GameObjects, Scene } from 'phaser';
import { type Pose, imagemDoEfeito, preparaFolha, quadrosDaPose } from '../arte/folhas';
import { CENAS, type IdDaCena } from '../config/cenas';
import type { Camada, Cena, DeAte, Plano } from '../config/cenas/tipos';
import type { Personagem } from '../config/personagens';
import { medoDe } from '../config/medos';
import { tocaDe } from '../som/som';

const FONTE = '"Press Start 2P"';
const FAIXA = 84; // altura das faixas pretas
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
  if (c.tipo === 'mandala') return 'matilda/mandala';
  return c.imagem;
}

/** Bola em degraus, para combinar com o desenho em pixel. */
function bola(g: GameObjects.Graphics, x: number, y: number, r: number, cor: number, ponto: number) {
  g.fillStyle(cor);
  for (let d = -r; d < r; d += ponto) {
    const meia = Math.round(Math.sqrt(Math.max(0, r * r - (d + ponto / 2) ** 2)) / ponto) * ponto;
    if (meia > 0) g.fillRect(x - meia, y + d, meia * 2, ponto + 0.5);
  }
}

/** Pede as imagens de uma cena. A luta chama antes, para a cena entrar sem espera. */
export function carregaCena(cena: Scene, id: IdDaCena, ela: string) {
  for (const p of CENAS[id].planos as Plano[]) for (const c of p.camadas) {
    const nome = imagemDa(c, ela);
    if (nome) carregaImagem(cena, nome);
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
  private palco!: GameObjects.Container;
  private vivas: { c: Camada; pecas: GameObjects.Image[]; sorte: number[]; matiz?: FX.ColorMatrix; tinta?: GameObjects.Graphics; placa?: GameObjects.Text }[] = [];
  private veu!: GameObjects.Rectangle;
  private fundo!: GameObjects.Rectangle;
  private faixas!: GameObjects.Rectangle[];
  private texto!: GameObjects.Text;

  constructor() {
    super('cinema');
  }

  init(pedido: PedidoDeCena) {
    this.pedido = pedido;
    this.roteiro = CENAS[pedido.id];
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
    this.texto = this.add.text(w / 2, h - FAIXA - 58, '', { fontFamily: FONTE, fontSize: '46px', color: this.roteiro.texto?.cor ?? '#d8ff9a', stroke: this.roteiro.texto?.contorno ?? '#0b2413', strokeThickness: 14 }).setOrigin(0.5);
    const { id } = this.pedido;
    if (jaViu(id)) {
      const pula = this.add.text(w - 24, h - FAIXA / 2, 'PULAR >', { fontFamily: FONTE, fontSize: '20px', color: '#ffffff', padding: { x: 26, y: 24 } }).setOrigin(1, 0.5).setInteractive();
      pula.on('pointerup', () => this.acaba());
      this.input.keyboard?.on('keydown', (e: KeyboardEvent) => ['Enter', 'Space', 'Escape'].includes(e.code) && this.acaba());
    }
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
    this.texto.setText(p.texto ?? '');
    for (const c of p.camadas) {
      const quantas = c.tipo === 'tunel' ? 26 : c.tipo === 'folhas' ? 16 : c.tipo === 'mandala' || c.tipo === 'medo' ? 2 : 1;
      const pecas: GameObjects.Image[] = [];
      for (let i = 0; i < quantas; i++) {
        const img = this.criaPeca(c, i);
        if (img) pecas.push(img);
      }
      this.palco.add(pecas);
      const viva: Cinema['vivas'][number] = { c, pecas, sorte: pecas.map(() => Math.random()) };
      if (c.tipo === 'mandala') viva.matiz = pecas[0]?.preFX?.addColorMatrix();
      if (c.tipo === 'olhar') this.palco.add((viva.tinta = this.add.graphics()));
      const placa = c.tipo === 'medo' ? medoDe(this.pedido.ela.id).placa : undefined;
      if (placa) this.palco.add((viva.placa = this.add.text(0, 0, placa.linhas.join('\n'), { fontFamily: FONTE, fontSize: '40px', color: placa.cor, align: 'center', lineSpacing: 14 }).setOrigin(0.5)));
      this.vivas.push(viva);
    }
  }

  private criaPeca(c: Camada, i: number): GameObjects.Image | null {
    const chave = chaveDe(imagemDa(c, this.pedido.ela.id) ?? '');
    if (c.tipo === 'medo' && i === 1) return medoDe(this.pedido.ela.id).reflexo ? this.recorte('parada') : null;
    if (c.tipo === 'olhar' && !this.textures.exists(chave)) return this.recorte('parada');
    if (['imagem', 'mandala', 'olhar', 'medo'].includes(c.tipo)) {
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
      return this.recorte(c.pose ?? 'parada');
    }
    if (c.tipo === 'folhas') return this.add.image(0, 0, 'folha');
    const [textura, quadro] = imagemDoEfeito(this, this.pedido.eu.id, `fumaca${2 + (i % 2)}`);
    return this.add.image(0, 0, textura, quadro);
  }

  /** Ela na propria folha, com a origem nos pes. */
  private recorte(pose: Pose) {
    const { ela } = this.pedido;
    const folha = preparaFolha(this, ela);
    const nome = quadrosDaPose(folha, pose)[0];
    const q = folha.quadros[nome];
    return this.add.image(0, 0, ela.id, nome).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h);
  }

  private acaba() {
    if (this.saindo) return;
    this.saindo = 1;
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
    const treme = v(p.tremor, 0, a);
    const s = () => (Math.random() - 0.5) * 2 * treme;
    this.palco.setPosition(s(), s());

    for (const viva of this.vivas) {
      const { c, pecas, sorte } = viva;
      pecas.forEach((img, i) => {
        const x = v(c.x, 0.5) * w;
        const y = v(c.y, 0.5) * h;
        img.setAlpha(v(c.alfa, 1)).setRotation(v(c.giro, 0));
        if (c.tinta !== undefined) img.setTint(c.tinta);
        const temCara = !!c.rosto && img.texture.key !== this.pedido.ela.id;
        const cobre = Math.max((w + 60) / img.width, (h + 60) / img.height) * v(c.zoom, 1);
        if (c.tipo === 'imagem') img.setPosition(x, y).setScale(cobre);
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
          img.setScale(-k, k); // a folha olha para a direita: vira para encarar
          const fundo = this.vivas.find((o) => o.c.tipo === 'imagem')?.pecas[0];
          const { nariz } = this.pedido.ela;
          if (c.noPonto && fundo) {
            const px = fundo.x + (c.noPonto[0] - 0.5) * fundo.displayWidth + v(c.x, 0) * w;
            const py = fundo.y + (c.noPonto[1] - 0.5) * fundo.displayHeight + v(c.y, 0) * h;
            img.setPosition(px + nariz.x * k, py + nariz.y * k);
          } else img.setPosition(x, y);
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
          img.setScale(0.12 + longe * 5.2).setRotation(ang + Math.PI / 2).setAlpha(Math.min(1, anda * 4) * (1 - anda * 0.35)).setTint([0x9be86a, 0x5fbf4a, 0xd7f7a0][i % 3]);
          img.setDepth(anda);
        }
      });
      if (c.tipo === 'tunel') this.palco.sort('depth');
    }
    this.veu.setFillStyle(p.veu?.cor ?? 0).setAlpha(v(p.veu?.alfa, 0));
    this.texto.setPosition(w / 2, h - FAIXA - 58).setAlpha(Math.min(1, Math.max(0, (this.t - 180) / 160))).setScale(1 + 0.05 * a);

    // As faixas entram com a cena; no plano do olho, elas se abrem a partir do meio.
    let borda = FAIXA * Math.min(1, this.total / 220);
    if (p.palpebras) {
      const abre = Math.min(1, Math.max(0, (a - 0.22) / 0.38));
      borda = h / 2 - (h / 2 - FAIXA) * (1 - (1 - abre) ** 3);
    }
    this.faixas[0].setPosition(w / 2, borda - h / 2);
    this.faixas[1].setPosition(w / 2, h - borda + h / 2);
  }
}
