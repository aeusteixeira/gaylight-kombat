import { type GameObjects, Scene } from 'phaser';
import { HISTORIA } from '../config/historia';
import { acordaSom, toca } from '../som/som';
import { carregaImagem, chaveDe } from './cinema';

const FONTE = '"Press Start 2P"';
const LETRA = 24; // ms por letra
const LEITURA = 2600; // ms parada depois do texto inteiro

/** A historia antes da escolha. Toque completa o texto ou vira a pagina; PULAR vai direto para a escolha. */
export class Abertura extends Scene {
  private pagina = -1;
  private t = 0;
  private saindo = false;
  private imagem: GameObjects.Image | null = null;
  private rosto: GameObjects.Image | null = null;
  private palco!: GameObjects.Container;
  private escuro!: GameObjects.Rectangle;
  private caixa!: GameObjects.Rectangle;
  private texto!: GameObjects.Text;
  private dica!: GameObjects.Text;

  constructor() {
    super('abertura');
  }

  preload() {
    carregaImagem(this, HISTORIA[0].imagem);
  }

  create() {
    this.pagina = -1;
    this.saindo = false;
    this.palco = this.add.container(0, 0);
    this.escuro = this.add.rectangle(0, 0, 10, 10, 0x05030a).setOrigin(0);
    this.caixa = this.add.rectangle(0, 0, 10, 10, 0x0b0612, 0.86).setOrigin(0);
    this.texto = this.add.text(0, 0, '', { fontFamily: FONTE, fontSize: '25px', color: '#ffffff', lineSpacing: 15 });
    this.dica = this.add.text(0, 0, 'TOQUE >', { fontFamily: FONTE, fontSize: '17px', color: '#ffd23f' }).setOrigin(1, 1);
    const pula = this.add.text(this.scale.width - 14, 12, 'PULAR >>', { fontFamily: FONTE, fontSize: '20px', color: '#ffffff', stroke: '#150a1e', strokeThickness: 8, padding: { x: 24, y: 24 } }).setOrigin(1, 0).setInteractive();
    pula.on('pointerup', () => this.acaba());
    this.input.on('pointerup', (_: unknown, embaixo: unknown[]) => {
      acordaSom();
      if (!embaixo.includes(pula)) this.avanca();
    });
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      acordaSom();
      if (e.repeat) return;
      if (e.code === 'Escape') this.acaba();
      else if (['Enter', 'Space', 'ArrowRight', 'KeyF'].includes(e.code)) this.avanca();
    });
    this.scale.on('resize', () => pula.setX(this.scale.width - 14), this);
    this.events.once('shutdown', () => this.scale.off('resize', undefined, this));
    // O resto chega enquanto a primeira pagina e lida.
    for (const p of HISTORIA) for (const nome of [p.imagem, p.rosto]) if (nome) carregaImagem(this, nome);
    this.load.on('complete', () => !this.imagem && this.poeImagens());
    this.load.start();
    this.vira();
  }

  private vira() {
    this.pagina++;
    const p = HISTORIA[this.pagina];
    if (!p) return this.acaba();
    this.t = 0;
    this.poeImagens();
    // Quebra as linhas antes, para as palavras nao pularem enquanto aparecem.
    this.texto.setWordWrapWidth(this.scale.width - 150).setText(p.texto);
    this.texto.setData('linhas', this.texto.getWrappedText(p.texto).join('\n')).setText('');
    if (p.som) toca(p.som);
  }

  private poeImagens() {
    const p = HISTORIA[this.pagina];
    this.palco.removeAll(true);
    this.imagem = this.rosto = null;
    if (!p) return;
    if (this.textures.exists(chaveDe(p.imagem))) this.palco.add((this.imagem = this.add.image(0, 0, chaveDe(p.imagem))));
    if (p.rosto && this.textures.exists(chaveDe(p.rosto))) {
      const t = this.textures.get(chaveDe(p.rosto));
      const { width, height } = t.getSourceImage();
      for (const n of [0, 1]) if (!t.has(`cara${n}`)) t.add(`cara${n}`, 0, (n * width) / 2, 0, width / 2, height);
      this.palco.add((this.rosto = this.add.image(0, 0, chaveDe(p.rosto), 'cara0')));
    }
  }

  private get tamanho() {
    return (this.texto.getData('linhas') as string).length;
  }

  private avanca() {
    if (this.saindo) return;
    if (this.t < this.tamanho * LETRA) this.t = this.tamanho * LETRA;
    else this.vira();
  }

  private acaba() {
    if (this.saindo) return;
    this.saindo = true;
    acordaSom();
    this.scene.start('selecao');
  }

  update(_: number, dt: number) {
    if (this.saindo) return;
    this.t += Math.min(dt, 60);
    const total = this.tamanho * LETRA + LEITURA;
    if (this.t >= total) return this.vira();
    const p = HISTORIA[this.pagina];
    const { width: w, height: h } = this.scale;
    const a = this.t / total;
    const v = (d: [number, number] | undefined, padrao: number) => (d ? d[0] + (d[1] - d[0]) * a : padrao);
    const s = () => (Math.random() - 0.5) * 2 * (p.tremor ?? 0);
    this.palco.setPosition(s(), s());
    if (this.imagem) this.imagem.setPosition(v(p.x, 0.5) * w, v(p.y, 0.5) * h).setScale(Math.max((w + 20) / this.imagem.width, (h + 20) / this.imagem.height) * v(p.zoom, 1));
    if (this.rosto) {
      if (a > 0.45) this.rosto.setFrame('cara1');
      this.rosto.setPosition(w * 0.77, h * 0.47).setScale((h / 941) * 0.95);
    }
    const alto = 196;
    this.caixa.setPosition(0, h - alto).setSize(w, alto);
    this.escuro.setSize(w, h).setAlpha(Math.max(0, 1 - this.t / 380));
    this.texto.setPosition(75, h - alto + 32).setText((this.texto.getData('linhas') as string).slice(0, Math.floor(this.t / LETRA)));
    this.dica.setPosition(w - 34, h - 16).setAlpha(this.t > this.tamanho * LETRA ? 0.6 + Math.sin(this.t * 0.006) * 0.4 : 0);
  }
}
