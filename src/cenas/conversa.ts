import { type GameObjects, Scene } from 'phaser';
import type { Linha } from '../config/historias';
import { PERSONAGENS, type Personagem } from '../config/personagens';
import { calaCanto, canta, preparaCanto } from '../som/musicas';
import { toca } from '../som/som';
import { chaveDe } from './cinema';

const FONTE = '"Press Start 2P"';
const LETRA = 26; // ms por letra

export interface PedidoDeConversa {
  linhas: Linha[];
  eu: Personagem;
  ela: Personagem;
  /** Fim da historia por enquanto: tela preta com este recado. */
  cartaz?: [titulo: string, recado: string];
  olha: (l: Linha) => void; // a luta leva a camera ate quem fala
  fim: () => void;
}

/** As falas do modo historia, por cima da arena. Toque completa a linha e depois passa para a proxima. */
export class Conversa extends Scene {
  private p!: PedidoDeConversa;
  private i = -1;
  private t = 0;
  private texto!: GameObjects.Text;
  private nome!: GameObjects.Text;
  private caixa!: GameObjects.Graphics;
  private seta!: GameObjects.Text;
  private micro!: GameObjects.Container;
  private tudo = '';
  private noCartaz = false;
  private saiu = false;

  constructor() {
    super('conversa');
  }

  init(p: PedidoDeConversa) {
    this.p = p;
    this.i = -1;
    this.t = 0;
    this.saiu = this.noCartaz = false;
  }

  create() {
    const { width: w } = this.scale;
    for (const l of this.p.linhas) if (l.fala) preparaCanto(`fala-h-${l.fala}`);
    this.caixa = this.add.graphics();
    const letra = (x: number, y: number, tam: number, cor: string) => this.add.text(x, y, '', { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#150a1e', strokeThickness: 6 });
    this.nome = letra(70, 512, 20, '#ffffff').setOrigin(0, 0.5);
    this.texto = letra(70, 556, 24, '#fff6df').setWordWrapWidth(w - 170).setLineSpacing(16);
    this.seta = letra(w - 70, 668, 22, '#ffd23f').setOrigin(0.5).setText('>');
    this.micro = this.criaMicro();
    const pula = letra(w - 24, 34, 18, '#ffffff').setText('PULAR >').setPadding(26, 24).setOrigin(1, 0.5).setInteractive();
    pula.on('pointerup', () => this.fecha());
    this.input.on('pointerup', (_: unknown, embaixo: unknown[]) => !embaixo.includes(pula) && this.segue());
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Escape') this.fecha();
      else if (['Enter', 'Space', 'KeyF', 'ArrowRight'].includes(e.code)) this.segue();
    });
    this.proxima();
  }

  /** O microfone dourado num quadro, no alto: e tudo que se ve da voz. */
  private criaMicro() {
    const g = this.add.container(this.scale.width / 2, 170).setVisible(false);
    const m = 92;
    g.add(this.add.graphics().fillStyle(0x150a1e).fillRect(-m - 10, -m - 10, m * 2 + 20, m * 2 + 20).fillStyle(0xffd23f).fillRect(-m - 5, -m - 5, m * 2 + 10, m * 2 + 10).fillStyle(0x2a0f3c).fillRect(-m, -m, m * 2, m * 2).fillStyle(0x5a2a10, 0.8).fillCircle(0, 0, m * 0.86));
    const chave = chaveDe('abertura/micro');
    if (this.textures.exists(chave)) {
      const img = this.add.image(0, 0, chave);
      const lado = Math.min(img.width, img.height);
      img.setOrigin(1 - lado / 2 / img.width, lado / 2 / img.height).setCrop(img.width - lado, 0, lado, lado).setScale((m * 2) / lado);
      g.add(img);
    }
    return g;
  }

  private proxima() {
    const l = this.p.linhas[++this.i];
    calaCanto();
    if (!l) return this.p.cartaz ? this.mostraCartaz() : this.fecha();
    this.p.olha(l);
    this.diz(l);
  }

  private diz(l: Linha) {
    this.t = 0;
    const { width: w } = this.scale;
    const quem: Personagem | null = l.quem === 'voz' ? null : l.de ? PERSONAGENS[l.de] : this.p[l.quem];
    const cor = quem ? quem.cor : 0xffd23f;
    this.tudo = l.texto;
    this.nome.setText(quem ? quem.nome : 'A VOZ DO PORTAL').setColor(quem ? '#ffffff' : '#ffd23f').setX(74);
    // Caixa inclinada na cor de quem fala, com a plaquinha do nome sempre na esquerda.
    const [x0, x1, y0, y1] = [34, w - 34, 520, 700];
    const placa = this.nome.width + 44;
    const px = x0 + 14; // o nome fica sempre na esquerda
    this.caixa.clear().fillStyle(0x150a1e, 0.94).fillRect(x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 12).fillStyle(cor).fillRect(x0, y0, x1 - x0, y1 - y0).fillStyle(0x21102e).fillRect(x0 + 5, y0 + 5, x1 - x0 - 10, y1 - y0 - 10);
    this.caixa.fillStyle(0x150a1e).fillRect(px - 6, 488, placa + 12, 48).fillStyle(cor).fillRect(px, 494, placa, 36).fillStyle(0x150a1e, 0.45).fillRect(px + 4, 498, placa - 8, 28);
    this.texto.setText('');
    this.micro.setVisible(!quem);
    if (!quem) {
      this.tweens.killTweensOf(this.micro);
      this.tweens.add({ targets: this.micro.setScale(0.4), scale: 1, duration: 200, ease: 'Back.Out' });
    }
    if (l.fala) canta(`fala-h-${l.fala}`);
    else toca('tapinha');
  }

  private get escrita() {
    return this.t >= this.tudo.length * LETRA;
  }

  private segue() {
    if (this.saiu) return;
    if (this.t < 120) return; // o giro e curto: ninguem perde
    if (this.noCartaz) return this.fecha();
    if (this.escrita) this.proxima();
    else this.t = this.tudo.length * LETRA;
  }

  private mostraCartaz() {
    const { width: w, height: h } = this.scale;
    const [titulo, recado] = this.p.cartaz!;
    this.noCartaz = true;
    this.t = 0;
    this.tudo = '';
    this.micro.setVisible(false);
    const letra = (y: number, s: string, tam: number, cor: string) => this.add.text(w / 2, y, s, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center', stroke: '#d81e5b', strokeThickness: tam > 40 ? 14 : 0, lineSpacing: 18 }).setOrigin(0.5);
    const g = this.add.container(0, 0, [this.add.rectangle(w / 2, h / 2, w, h, 0x0b0612), letra(h * 0.4, titulo, 56, '#ffd23f'), letra(h * 0.62, recado, 22, '#fff6df')]).setAlpha(0);
    this.tweens.add({ targets: g, alpha: 1, duration: 500 });
    toca('gongo');
  }

  private fecha() {
    if (this.saiu) return;
    this.saiu = true;
    calaCanto();
    this.scene.stop();
    this.p.fim();
  }

  update(agora: number, dt: number) {
    this.t += dt;
    const ate = Math.floor(this.t / LETRA);
    if (this.texto.text.length < this.tudo.length) this.texto.setText(this.tudo.slice(0, ate));
    this.seta.setVisible(this.escrita && !this.noCartaz).setX(this.scale.width - 72 + Math.sin(agora * 0.008) * 6);
    this.micro.setY(170 + Math.sin(agora * 0.003) * 7);
  }
}
