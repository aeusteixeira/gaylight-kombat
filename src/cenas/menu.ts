import { type GameObjects, Scene } from 'phaser';
import { criaMiudezas } from '../arte/miudezas';
import { poeMusica } from '../som/musicas';
import { acordaSom, estaMudo, toca, trocaMudo } from '../som/som';
import { carregaImagem, chaveDe } from './cinema';
import type { Selecao } from './selecao';

const FONTE = '"Press Start 2P"';
const FORNO = ['AINDA TÁ NO FORNO, AMOR!', 'CALMA, DIVA! TÁ QUASE!', 'O ROTEIRISTA FOI BEBER!', 'NEM ENSAIAMOS AINDA!'];

/** A porta de entrada: a rua ao fundo, as seis na frente e os modos de jogo. */
export class Menu extends Scene {
  private itens: { g: GameObjects.Container; fundo: GameObjects.Graphics; texto: GameObjects.Text; faz: () => void; apagado: boolean }[] = [];
  private foco = 1;
  private rua: GameObjects.Image | null = null;
  private grupo: GameObjects.Image | null = null;
  private titulo!: GameObjects.Container;
  private recado!: GameObjects.Text;
  private olho = { x: 0, y: 0 }; // para onde a camera olha: segue o mouse ou o dedo, devagar

  constructor() {
    super('menu');
  }

  preload() {
    for (const n of ['menu/rua', 'menu/grupo']) carregaImagem(this, n);
  }

  create() {
    poeMusica('menu');
    this.input.on('pointerup', acordaSom); // o navegador so deixa tocar depois do primeiro toque, em qualquer lugar
    this.input.keyboard?.on('keydown', acordaSom);
    const { width: w, height: h } = this.scale;
    if (!this.textures.exists('estouro')) criaMiudezas(this);
    this.itens = [];
    this.rua = this.textures.exists(chaveDe('menu/rua')) ? this.add.image(w / 2, h / 2, chaveDe('menu/rua')) : null;
    this.add.particles(0, h + 10, 'faisca', { x: { min: 0, max: w }, lifespan: 7000, frequency: 260, speedY: { min: -130, max: -50 }, speedX: { min: -20, max: 20 }, scale: { min: 0.3, max: 0.8 }, alpha: { start: 0.9, end: 0 }, tint: [0xff4d8d, 0xffd23f, 0x4de3ff], blendMode: 'ADD', maxAliveParticles: 30 });
    this.grupo = this.textures.exists(chaveDe('menu/grupo')) ? this.add.image(0, 0, chaveDe('menu/grupo')).setOrigin(0.5, 1) : null;
    // Sombra atras das opcoes, para ler em cima de qualquer desenho.
    const sombra = this.add.graphics();
    for (let i = 0; i < 26; i++) sombra.fillStyle(0x0b0612, 0.8 * (1 - i / 26)).fillRect(i * 21, 0, 21, h);

    const letra = (s: string, y: number, tam: number, cor: string, borda: string) => this.add.text(0, y, s, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: borda, strokeThickness: 16 }).setShadow(0, 8, '#150a1e', 0, true, true);
    this.titulo = this.add.container(46, 44, [letra('GAYLIGHT', 0, 56, '#ffd23f', '#d81e5b'), letra('KOMBAT', 74, 56, '#ffffff', '#d81e5b')]);
    this.titulo.setScale(1.5).setAlpha(0);
    this.tweens.add({ targets: this.titulo, scale: 1, alpha: 1, duration: 320, ease: 'Back.Out' });

    this.botao('MODO HISTÓRIA', () => this.avisa(), true);
    this.botao('MODO VERSUS', () => this.abre('versus'));
    this.botao('TREINO', () => this.abre('treino'));
    this.botao(estaMudo() ? 'SOM: MUDO' : 'SOM: LIGADO', () => {
      trocaMudo();
      this.itens[3].texto.setText(estaMudo() ? 'SOM: MUDO' : 'SOM: LIGADO');
    });
    this.recado = this.add.text(50, h - 60, '', { fontFamily: FONTE, fontSize: '17px', color: '#8ff0ff', stroke: '#150a1e', strokeThickness: 8 });
    this.pinta();

    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      acordaSom();
      const passo = ({ ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 } as Record<string, number>)[e.code];
      if (passo) {
        this.foco = (this.foco + passo + this.itens.length) % this.itens.length;
        toca('tapinha');
        this.pinta();
      } else if (!e.repeat && ['Enter', 'Space', 'KeyF'].includes(e.code)) this.itens[this.foco].faz();
    });
    const refaz = () => this.scene.restart();
    this.scale.on('resize', refaz);
    this.events.once('shutdown', () => this.scale.off('resize', refaz));
  }

  private botao(rotulo: string, faz: () => void, apagado = false) {
    const i = this.itens.length;
    const fundo = this.add.graphics();
    const texto = this.add.text(26, 0, rotulo, { fontFamily: FONTE, fontSize: '25px', color: '#ffffff' }).setOrigin(0, 0.5);
    const g = this.add.container(46, 276 + i * 88, [fundo, texto]);
    if (apagado) g.add(this.add.text(406, -36, 'EM BREVE', { fontFamily: FONTE, fontSize: '13px', color: '#150a1e', backgroundColor: '#ffd23f', padding: { x: 9, y: 8 } }).setOrigin(0.5).setAngle(7));
    // Area de toque maior que o desenho.
    const area = this.add.zone(205, 0, 440, 84).setInteractive();
    g.add(area);
    area.on('pointerover', () => {
      this.foco = i;
      this.pinta();
    });
    area.on('pointerup', () => {
      acordaSom();
      this.foco = i;
      this.pinta();
      faz();
    });
    this.itens.push({ g, fundo, texto, faz, apagado });
    g.x = -480;
    this.tweens.add({ targets: g, x: 46, delay: 160 + i * 70, duration: 260, ease: 'Back.Out' });
  }

  private pinta() {
    this.itens.forEach((b, i) => {
      const eu = i === this.foco;
      const forma = (d: number) => [{ x: d, y: -33 + d }, { x: 410 - d, y: -33 + d }, { x: 392 - d, y: 33 - d }, { x: -18 + d, y: 33 - d }];
      b.fundo.clear().fillStyle(0x150a1e, 0.92).fillPoints(forma(-5), true).fillStyle(eu ? 0xd81e5b : 0x35204a, 1).fillPoints(forma(0), true);
      if (eu) b.fundo.fillStyle(0xffd23f).fillPoints([{ x: 0, y: -33 }, { x: 12, y: -33 }, { x: -6, y: 33 }, { x: -18, y: 33 }], true);
      b.texto.setColor(eu ? '#ffffff' : b.apagado ? '#a596b8' : '#e8dcf4');
    });
  }

  /** O modo historia ainda nao existe: avisa sem ser chato. */
  private avisa() {
    toca('defesa');
    const { g } = this.itens[0];
    this.tweens.killTweensOf(g);
    g.x = 46;
    this.tweens.add({ targets: g, x: 58, duration: 45, yoyo: true, repeat: 3 });
    this.tweens.killTweensOf(this.recado);
    this.recado.setText(FORNO[Math.floor(Math.random() * FORNO.length)]).setAlpha(1);
    this.tweens.add({ targets: this.recado, alpha: 0, delay: 2200, duration: 300 });
  }

  private abre(jogo: 'versus' | 'treino') {
    toca('pancada');
    (this.scene.get('selecao') as Selecao).prepara(jogo);
    this.scene.start('selecao');
  }

  update(t: number, dt: number) {
    const { width: w, height: h } = this.scale;
    const { x, y } = this.input.activePointer;
    const puxa = 1 - 0.94 ** (dt / 16.7);
    // Parado, a camera ainda respira.
    this.olho.x += ((x ? x / w - 0.5 : 0) + Math.sin(t * 0.00045) * 0.22 - this.olho.x) * puxa;
    this.olho.y += ((y ? y / h - 0.5 : 0) + Math.sin(t * 0.0006) * 0.12 - this.olho.y) * puxa;
    const { x: ox, y: oy } = this.olho;
    if (this.rua) this.rua.setScale(Math.max(w / this.rua.width, h / this.rua.height) * 1.09).setPosition(w / 2 - ox * 34, h / 2 - oy * 16);
    if (this.grupo) {
      const k = 690 / this.grupo.height;
      const largo = this.grupo.width * k;
      this.grupo.setPosition(Math.min(w - largo * 0.45, w * 0.66) - ox * 70, h + 26 - oy * 22).setScale(k, k * (1 + Math.sin(t * 0.0019) * 0.006));
    }
    this.titulo.setPosition(46 + ox * 8, 44 + oy * 5);
  }
}
