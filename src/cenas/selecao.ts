import { type GameObjects, Scene } from 'phaser';
import { BOTECO, criaBoteco } from '../arte/boteco';
import { carregaFolha, preparaFolha, quadrosDaPose } from '../arte/folhas';
import { PERSONAGENS, type Personagem } from '../config/personagens';
import { acordaSom, toca } from '../som/som';

export type Id = keyof typeof PERSONAGENS;
const IDS = Object.keys(PERSONAGENS) as Id[];
const FONTE = '"Press Start 2P"';

/** Escolhe com quem jogar e cai direto no treino. A outra vira a parceira. */
export class Selecao extends Scene {
  private cartas: { id: Id; g: GameObjects.Container; borda: GameObjects.Graphics; corpo: GameObjects.Image; quadros: string[] }[] = [];
  private foco = 0;

  constructor() {
    super('selecao');
  }

  preload() {
    IDS.forEach((id) => carregaFolha(this, id));
  }

  create() {
    const { width: w, height: h } = this.scale;
    criaBoteco(this);
    this.cartas = [];
    this.foco = Math.max(0, IDS.indexOf(this.registry.get('eu') as Id));
    this.add.image(w / 2, BOTECO.topo, 'boteco').setOrigin(0.5, 0);
    this.add.rectangle(w / 2, h / 2, w, h, 0x150a1e, 0.72);
    this.add.text(w / 2, 62, 'QUEM VAI PRO TAPA?', { fontFamily: FONTE, fontSize: '40px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 12 }).setOrigin(0.5);
    IDS.forEach((id, i) => this.criaCarta(id, w / 2 + (i - (IDS.length - 1) / 2) * 460));
    this.pinta();
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      acordaSom();
      if (['ArrowLeft', 'KeyA'].includes(e.code)) this.foco = (this.foco + IDS.length - 1) % IDS.length;
      else if (['ArrowRight', 'KeyD'].includes(e.code)) this.foco = (this.foco + 1) % IDS.length;
      else if (['Enter', 'Space', 'KeyF'].includes(e.code)) return this.escolhe(IDS[this.foco]);
      this.pinta();
    });
    const refaz = () => this.scene.restart();
    this.scale.on('resize', refaz);
    this.events.once('shutdown', () => this.scale.off('resize', refaz));
  }

  private criaCarta(id: Id, x: number) {
    const p: Personagem = PERSONAGENS[id];
    const folha = preparaFolha(this, p);
    const quadros = quadrosDaPose(folha, 'parada');
    const q = folha.quadros[quadros[0]];
    const borda = this.add.graphics();
    const corpo = this.add.image(0, 165, id, quadros[0]).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h).setScale((p.altura / folha.altura) * 1.12);
    const estilo = { fontFamily: FONTE, color: '#ffffff', stroke: '#150a1e', strokeThickness: 8, align: 'center' };
    const nome = this.add.text(0, 205, p.nome, { ...estilo, fontSize: '30px' }).setOrigin(0.5);
    const golpes = this.add.text(0, 246, p.especiais?.map((e) => e.nome).join('  ') ?? 'SEM ESPECIAIS AINDA', { ...estilo, fontSize: '14px', color: '#b9f29a' }).setOrigin(0.5);
    const g = this.add.container(x, 390, [borda, corpo, nome, golpes]).setSize(420, 560).setInteractive();
    g.on('pointerover', () => {
      this.foco = IDS.indexOf(id);
      this.pinta();
    });
    g.on('pointerup', () => {
      acordaSom();
      this.escolhe(id);
    });
    this.cartas.push({ id, g, borda, corpo, quadros });
  }

  private pinta() {
    this.cartas.forEach((c, i) => {
      const cor = PERSONAGENS[c.id].cor;
      const eu = i === this.foco;
      c.borda.clear().fillStyle(0x150a1e, 0.75).fillRoundedRect(-210, -280, 420, 560, 18).fillStyle(cor, eu ? 0.28 : 0.1).fillRoundedRect(-210, -280, 420, 560, 18).lineStyle(eu ? 9 : 4, cor, eu ? 1 : 0.5).strokeRoundedRect(-210, -280, 420, 560, 18);
      c.g.setScale(eu ? 1 : 0.94);
    });
  }

  escolhe(id: Id) {
    this.registry.set('eu', id);
    toca('pancada');
    this.scene.start('luta', { revanche: false });
  }

  update(t: number) {
    for (const c of this.cartas) c.corpo.setFrame(c.quadros[Math.floor(t / 215) % c.quadros.length], true, false);
  }
}
