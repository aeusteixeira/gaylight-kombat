import { type GameObjects, Scene } from 'phaser';
import { FICHAS } from '../config/fichas';
import type { Personagem } from '../config/personagens';
import { narra } from '../luta/narrador';
import { canta, preparaCanto } from '../som/musicas';
import { toca } from '../som/som';
import { carregaImagem, chaveDe } from './cinema';

const FONTE = '"Press Start 2P"';
/** Onde ficam os olhos em assets/cenas/cartas/<id>.png, em fracao da imagem. */
const OLHOS: Record<string, [number, number]> = { matilda: [0.43, 0.232], velha: [0.47, 0.252], papareli: [0.42, 0.257], leo: [0.42, 0.157], pepe: [0.48, 0.25], soriri: [0.52, 0.155], augusto: [0.46, 0.197] };
/** Em quadros da entrada: passeio pelo cenario, a primeira, a segunda, e as duas se encarando ate `fim`. */
export const APRESENTA = { eu: 60, ela: 190, encara: 314, fim: 426 };

interface Pedido { eu: Personagem; ela: Personagem; quadro: () => number }

/** Por cima da entrada do versus: faixas de cinema, o nome de cada uma e o close nos olhos das duas. */
export class Apresentacao extends Scene {
  private pedido!: Pedido;
  private faixas: GameObjects.Rectangle[] = [];
  private parte = 0;

  constructor() {
    super('apresentacao');
  }

  init(p: Pedido) {
    this.pedido = p;
    this.parte = 0;
  }

  preload() {
    for (const p of [this.pedido.eu, this.pedido.ela]) carregaImagem(this, `cartas/${p.id}`);
  }

  create() {
    const { width: w, height: h } = this.scale;
    this.faixas = [0, h].map((y, i) => this.add.rectangle(w / 2, y, w, 128, 0x0b0612).setOrigin(0.5, i ? 0 : 1).setDepth(5));
    this.faixas.forEach((f, i) => this.tweens.add({ targets: f, y: f.y + (i ? -64 : 64), duration: 420, ease: 'Cubic.Out' }));
    const { eu, ela } = this.pedido;
    for (const n of [`lado-${eu.id}`, `outro-${ela.id}`, 'ganha']) preparaCanto(`fala-n-${n}`);
    toca('vento');
  }

  update() {
    const t = this.pedido.quadro();
    const { eu, ela } = this.pedido;
    if (this.parte === 0 && t >= APRESENTA.eu) this.placa(eu, 0, `lado-${eu.id}`);
    else if (this.parte === 1 && t >= APRESENTA.ela) this.placa(ela, 1, `outro-${ela.id}`);
    else if (this.parte === 2 && t >= APRESENTA.encara) this.encara();
    else return;
    this.parte++;
  }

  private diz(nome: string) {
    if (narra()) canta(`fala-n-${nome}`);
  }

  /** Nome gigante e a frase dela, entrando pelo lado dela. */
  private placa(p: Personagem, lado: 0 | 1, fala: string) {
    this.diz(fala);
    toca('pancada');
    const { width: w, height: h } = this.scale;
    const sinal = lado ? 1 : -1;
    const x = lado ? w - 44 : 44;
    const cor = `#${p.cor.toString(16).padStart(6, '0')}`;
    const nome = this.add.text(0, 0, p.nome, { fontFamily: FONTE, fontSize: '54px', color: cor, stroke: '#150a1e', strokeThickness: 16 }).setOrigin(lado, 1);
    const frase = this.add.text(0, 14, FICHAS[p.id]?.frase ?? '', { fontFamily: FONTE, fontSize: '15px', color: '#fff6df', stroke: '#150a1e', strokeThickness: 8, lineSpacing: 10, align: lado ? 'right' : 'left', wordWrap: { width: w * 0.5 } }).setOrigin(lado, 0);
    const placa = this.add.container(x + sinal * w * 0.7, h - 142, [nome, frase]).setDepth(6);
    this.tweens.add({ targets: placa, x, duration: 260, ease: 'Back.Out' });
    this.tweens.add({ targets: placa, x: x + sinal * w * 0.7, delay: 1850, duration: 220, ease: 'Cubic.In', onComplete: () => placa.destroy() });
  }

  /** Os olhos das duas, uma tira de cada lado. */
  private encara() {
    this.diz('ganha');
    toca('grave');
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b0612, 0.62);
    [this.pedido.eu, this.pedido.ela].forEach((p, i) => {
      const [larg, alto] = [w * 0.66, 184];
      const y = h / 2 + (i ? 104 : -104);
      const x = i ? w - larg / 2 : larg / 2;
      const chave = this.olhos(p, !!i, larg / alto);
      const tira = this.add.container(x + (i ? w : -w), y, [this.add.rectangle(0, 0, larg + 14, alto + 14, 0x150a1e), this.add.rectangle(0, 0, larg + 6, alto + 6, p.cor)]);
      if (chave) {
        const img = this.add.image(0, 0, chave).setDisplaySize(larg, alto);
        tira.add(img);
        this.tweens.add({ targets: img, scaleX: img.scaleX * 1.05, scaleY: img.scaleY * 1.0, duration: 1900 });
      }
      this.tweens.add({ targets: tira, x, duration: 240, delay: i * 130, ease: 'Cubic.Out', onStart: () => toca('corte') });
    });
  }

  /** Recorta a tira dos olhos da carta; a da direita vira de frente para a outra. */
  private olhos(p: Personagem, vira: boolean, forma: number) {
    const carta = chaveDe(`cartas/${p.id}`);
    if (!this.textures.exists(carta)) return null;
    const chave = `olhos-${p.id}-${vira ? 1 : 0}`;
    if (this.textures.exists(chave)) this.textures.remove(chave);
    const src = this.textures.get(carta).getSourceImage() as HTMLImageElement;
    const [ex, ey] = OLHOS[p.id] ?? [0.5, 0.28];
    const larg = src.width * 0.44;
    const alto = larg / forma;
    const t = this.textures.createCanvas(chave, 920, Math.round(920 / forma))!;
    const k = t.getContext();
    if (vira) k.setTransform(-1, 0, 0, 1, 920, 0);
    k.drawImage(src, Math.max(0, ex * src.width - larg / 2), Math.max(0, ey * src.height - alto / 2), larg, alto, 0, 0, 920, t.height);
    t.refresh();
    return chave;
  }
}
