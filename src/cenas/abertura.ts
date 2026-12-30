import { type GameObjects, Scene } from 'phaser';
import { PERSONAGENS } from '../config/personagens';
import { acordaSom } from '../som/som';
import { preparaCanto } from '../som/musicas';
import { type PedidoDeCena, carregaCena } from './cinema';

const FONTE = '"Press Start 2P"';

/** Antes do menu: um toque (o navegador so libera o som depois dele) e a historia, em src/config/cenas/abertura.ts. */
export class Abertura extends Scene {
  private saindo = false;
  private convite!: GameObjects.Text;
  private pula!: GameObjects.Text;
  private aviso!: GameObjects.Text;

  constructor() {
    super('abertura');
  }

  create() {
    this.saindo = false;
    let comecou = false;
    const letra = (texto: string, tam: number, cor: string) => this.add.text(0, 0, texto, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center', stroke: '#150a1e', strokeThickness: 8, padding: { x: 24, y: 24 } });
    this.convite = letra('TOQUE PARA COMEÇAR', 34, '#ffd23f').setOrigin(0.5);
    this.aviso = letra('PROIBIDO PARA MENORES DE 18.\nE PARA QUEM NÃO AGUENTA ZOEIRA.', 18, '#ff8fb8').setOrigin(0.5).setLineSpacing(12);
    this.pula = letra('PULAR >>', 20, '#ffffff').setOrigin(1, 0).setInteractive();
    this.pula.on('pointerup', () => { acordaSom(); this.acaba(); });
    const comeca = () => {
      acordaSom();
      if (comecou || this.saindo) return;
      comecou = true;
      preparaCanto('fala-dia'); // a primeira frase entra logo
      this.convite.setVisible(false);
      this.aviso.setVisible(false);
      this.pula.setVisible(false);
      const pedido: PedidoDeCena = { id: 'abertura', eu: PERSONAGENS.matilda, ela: PERSONAGENS.leo, fim: () => this.acaba() };
      // Um instante para o som acordar: a musica tem que sair junto com a imagem.
      this.time.delayedCall(160, () => !this.saindo && this.scene.launch('cinema', pedido));
    };
    this.input.on('pointerup', (_: unknown, embaixo: unknown[]) => !embaixo.includes(this.pula) && comeca());
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      if (comecou || e.repeat) return;
      if (e.code === 'Escape') this.acaba();
      else if (['Enter', 'Space', 'ArrowRight', 'KeyF'].includes(e.code)) comeca();
    });
    // As imagens chegam enquanto a pessoa ainda le o convite.
    carregaCena(this, 'abertura', 'leo');
    this.load.start();
  }

  acaba() {
    if (this.saindo) return;
    this.saindo = true;
    if (this.scene.isActive('cinema')) this.scene.stop('cinema');
    this.scene.start('menu');
  }

  update(t: number) {
    const { width: w, height: h } = this.scale;
    this.convite.setPosition(w / 2, h * 0.44).setAlpha(0.7 + Math.sin(t * 0.004) * 0.3);
    this.aviso.setPosition(w / 2, h * 0.72);
    this.pula.setPosition(w - 14, 12);
  }
}
