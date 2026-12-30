import { type GameObjects, type Scene } from 'phaser';
import { calaCanto, canta } from '../som/musicas';
import { toca } from '../som/som';
import { chaveDe } from './cinema';

// Final de capitulo: acaba a entrada dele (config/cenas/entrada-do-thaluxo.ts) e tudo congela: o rosto do Thaluxo enche a tela sem cor,
// ele pisca, a cor volta e a conversa segue como se nada fosse.
// Tempos em ms, no compasso de assets/sons/musica-congela.mp3 (nossa): pancada, forte ate 1,9 s, some ate 3,6 s.
const CHEGA = 260; // do corpo dele ate a tela inteira
const PISCA = 1850;
const RI = 2450;
const FIM = 3900;
/** A ficha tecnica da novela, enquanto ele esta congelado. */
const FICHA: [ms: number, texto: string][] = [[420, 'ESTRELANDO: THALUXO'], [880, 'DIREÇÃO: THALUXO'], [1340, 'FÃ NÚMERO 1: THALUXO']];

const LUZES = [0xffb347, 0xff5fa2, 0x7ad0ff, 0xffe27a, 0xb58cff];

export class Novela {
  private t = 0;
  private g: GameObjects.Container;
  private rosto: GameObjects.Image;
  private fundo: GameObjects.Rectangle;
  private luzes: { c: GameObjects.Arc; vel: number }[] = [];
  private linhas: GameObjects.Text[] = [];
  private bateu = false;
  private quadro = 0;
  private base: number;
  private acabou = false;

  static tem = (cena: Scene) => cena.textures.exists(chaveDe('pecas/novela'));

  constructor(private cena: Scene, private aoFim: () => void) {
    const { width: w, height: h } = cena.scale;
    const chave = chaveDe('pecas/novela');
    const t = cena.textures.get(chave);
    const { width, height } = t.getSourceImage();
    for (let i = 0; i < 3; i++) if (!t.has(`c${i}`)) t.add(`c${i}`, 0, (i * width) / 3, 0, width / 3, height);
    this.base = (h * 1.24) / height;
    this.fundo = cena.add.rectangle(w / 2, h / 2, w, h, 0x120a1c).setAlpha(0);
    this.rosto = cena.add.image(0, 0, chave, 'c0').setOrigin(0.5, 0.45);
    this.g = cena.add.container(0, 0, [this.fundo]).setDepth(50);
    // As luzes da cidade fora de foco, passando devagar atras dele.
    for (let i = 0; i < 26; i++) {
      const c = cena.add.circle(Math.random() * w, Math.random() * h, 22 + Math.random() * 62, LUZES[i % LUZES.length], 0.1 + Math.random() * 0.2).setVisible(false);
      this.luzes.push({ c, vel: 14 + Math.random() * 34 });
      this.g.add(c);
    }
    this.g.add(this.rosto);
    toca('vento');
  }

  private bate() {
    this.bateu = true;
    canta('musica-congela', 0);
    this.fundo.setAlpha(1);
    for (const l of this.luzes) l.c.setVisible(true);
    this.rosto.preFX?.addColorMatrix().saturate(-0.85);
    const { width: w, height: h } = this.cena.scale;
    const clarao = this.cena.add.rectangle(w / 2, h / 2, w, h, 0xfff6df, 0.55);
    this.g.add(clarao);
    this.cena.tweens.add({ targets: clarao, alpha: 0, duration: 420, onComplete: () => clarao.destroy() });
  }

  /** Uma linha da ficha, entrando pela esquerda, embaixo do rosto. */
  private credito(texto: string) {
    const { width: w, height: h } = this.cena.scale;
    const l = this.cena.add.text(w * 0.06 - 90, h * 0.74 + this.linhas.length * 46, texto, { fontFamily: '"Press Start 2P"', fontSize: '22px', color: '#fff6df', stroke: '#150a1e', strokeThickness: 8 }).setOrigin(0, 0.5).setAlpha(0);
    this.g.add(l);
    this.linhas.push(l);
    this.cena.tweens.add({ targets: l, x: w * 0.06, alpha: 1, duration: 260, ease: 'Cubic.Out' });
  }

  /** Piscou: some a ficha e o nome dele cai enorme, como abertura de novela. */
  private assina() {
    const { width: w, height: h } = this.cena.scale;
    this.cena.tweens.add({ targets: this.linhas, alpha: 0, duration: 160 });
    const nome = this.cena.add.text(w / 2, h * 0.84, 'THALUXO', { fontFamily: '"Press Start 2P"', fontSize: '96px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 18 }).setOrigin(0.5).setRotation(-0.04).setShadow(0, 10, '#150a1e', 0, true, true);
    this.g.add(nome);
    this.cena.tweens.add({ targets: nome.setScale(2.4).setAlpha(0), scale: 1, alpha: 1, duration: 280, ease: 'Back.Out' });
  }

  passo(dt: number) {
    if (this.acabou) return;
    this.t += dt;
    const { width: w, height: h } = this.cena.scale;
    if (this.t < CHEGA) { // mergulha do corpo dele ate o rosto
      const p = (this.t / CHEGA) ** 3;
      this.rosto.setScale(this.base * (0.62 + 0.38 * p)).setPosition(w / 2, h * (0.5 + 0.02 * p)).setAlpha(Math.min(1, p * 1.6)); // a camera da cena ja esta no rosto dele
      this.fundo.setAlpha(p * 0.7);
      return;
    }
    if (!this.bateu) this.bate();
    const t = this.t - CHEGA;
    const novo = t >= RI ? 2 : t >= PISCA ? 1 : 0;
    if (novo !== this.quadro) {
      this.quadro = novo;
      this.rosto.setFrame(`c${novo}`);
      if (novo === 1) { // piscou: a cor volta
        this.rosto.preFX?.clear();
        toca('estrela');
        this.assina();
      }
    }
    while (this.linhas.length < FICHA.length && t >= FICHA[this.linhas.length][0]) this.credito(FICHA[this.linhas.length][1]);
    const tranco = Math.max(0, 1 - t / 260); // o impacto empurra a imagem
    this.rosto.setAlpha(1).setPosition(w / 2, h * 0.52).setScale(this.base * (1 + Math.min(1, t / PISCA) * 0.12 + tranco * 0.08));
    for (const l of this.luzes) {
      l.c.x -= (l.vel * dt) / 1000;
      if (l.c.x < -90) l.c.x = w + 90;
    }
    if (t >= FIM) this.fim();
  }

  /** Acabou, ou tocaram para passar. */
  fim() {
    if (this.acabou || (this.t > 0 && this.t < 500)) return;
    this.fecha();
    this.aoFim();
  }

  /** Solta a luta e some, sem chamar mais ninguem. */
  fecha() {
    if (this.acabou) return;
    this.acabou = true;
    calaCanto();
    // Volta pelo mesmo caminho: o rosto encolhe para o corpo enquanto a cena volta.
    const { width: w, height: h } = this.cena.scale;
    this.cena.tweens.add({ targets: this.rosto, scale: this.base * 0.5, x: w / 2, y: h / 2, duration: 340, ease: 'Cubic.In' });
    this.cena.tweens.add({ targets: this.g, alpha: 0, duration: 340, ease: 'Cubic.In', onComplete: () => this.g.destroy() });
  }
}
