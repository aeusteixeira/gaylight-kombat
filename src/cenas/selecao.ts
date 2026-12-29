import { type GameObjects, Scene } from 'phaser';
import { BOTECO, criaBoteco } from '../arte/boteco';
import { carregaFolha, preparaFolha, quadrosDaPose } from '../arte/folhas';
import { CENARIOS, type IdDoCenario, casaDe } from '../config/cenarios';
import { PERSONAGENS, type Personagem } from '../config/personagens';
import { carregaImagem, chaveDe } from './cinema';
import { acordaSom, toca } from '../som/som';

export type Id = keyof typeof PERSONAGENS;
const IDS = (Object.keys(PERSONAGENS) as Id[]).filter((id) => import.meta.env.DEV || location.search.includes('obra') || !(PERSONAGENS[id] as Personagem).emObra);
const FUNDOS = Object.keys(CENARIOS) as IdDoCenario[];
const FONTE = '"Press Start 2P"';

/** Dois passos: com quem jogar e onde. Depois cai direto no treino. */
export class Selecao extends Scene {
  private cartas: { id: Id; g: GameObjects.Container; borda: GameObjects.Graphics; corpo: GameObjects.Image; quadros: string[]; arte: GameObjects.Image | null }[] = [];
  private foco = 0;
  private aperta = 1;
  private quem: Id | null = null; // ja escolhida: esta no passo do cenario
  private lugares: { g: GameObjects.Container; borda: GameObjects.Graphics; img: GameObjects.Image }[] = [];

  constructor() {
    super('selecao');
  }

  preload() {
    IDS.forEach((id) => {
      carregaFolha(this, id);
      carregaImagem(this, `cartas/${id}`);
    });
    for (const f of FUNDOS) if (f !== 'bar') carregaImagem(this, `miniaturas/${f}`);
  }

  create() {
    const { width: w, height: h } = this.scale;
    criaBoteco(this);
    this.cartas = [];
    this.lugares = [];
    this.foco = Math.max(0, IDS.indexOf(this.registry.get('eu') as Id));
    this.aperta = Math.min(1, (w - 40) / ((IDS.length - 1) * 460 + 430)); // todas as cartas cabem na tela
    this.add.image(w / 2, BOTECO.topo, 'boteco').setOrigin(0.5, 0);
    this.add.rectangle(w / 2, h / 2, w, h, 0x150a1e, 0.72);
    this.add.text(w / 2, 62, this.quem ? 'ONDE VAI SER O BARRACO?' : 'QUEM VAI PRO TAPA?', { fontFamily: FONTE, fontSize: '40px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 12 }).setOrigin(0.5);
    const refaz = () => this.scene.restart();
    this.scale.on('resize', refaz);
    this.events.once('shutdown', () => this.scale.off('resize', refaz));
    if (this.quem) return this.criaLugares(this.quem);
    IDS.forEach((id, i) => this.criaCarta(id, w / 2 + (i - (IDS.length - 1) / 2) * 460 * this.aperta));
    this.pinta();
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      acordaSom();
      if (['ArrowLeft', 'KeyA'].includes(e.code)) this.foco = (this.foco + IDS.length - 1) % IDS.length;
      else if (['ArrowRight', 'KeyD'].includes(e.code)) this.foco = (this.foco + 1) % IDS.length;
      else if (['Enter', 'Space', 'KeyF'].includes(e.code)) return this.marca(IDS[this.foco]);
      this.pinta();
    });
  }

  private criaCarta(id: Id, x: number) {
    const p: Personagem = PERSONAGENS[id];
    const folha = preparaFolha(this, p);
    const quadros = quadrosDaPose(folha, 'parada');
    const q = folha.quadros[quadros[0]];
    const borda = this.add.graphics();
    const corpo = this.add.image(0, 165, id, quadros[0]).setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h).setScale((p.altura / folha.altura) * 1.12);
    // Arte de destaque preenchendo a carta; sem ela, a personagem parada.
    const chave = chaveDe(`cartas/${id}`);
    const arte = this.textures.exists(chave) ? this.add.image(0, 0, chave).setDisplaySize(420, 560) : null;
    corpo.setVisible(!arte);
    const estilo = { fontFamily: FONTE, color: '#ffffff', stroke: '#150a1e', strokeThickness: 8, align: 'center' };
    const nome = this.add.text(0, 205, p.nome, { ...estilo, fontSize: '30px' }).setOrigin(0.5);
    const golpes = this.add.text(0, 246, p.especiais?.map((e) => e.nome).join('  ') ?? 'SEM ESPECIAIS AINDA', { ...estilo, fontSize: '14px', color: '#b9f29a' }).setOrigin(0.5);
    const g = this.add.container(x, 390, [...(arte ? [arte] : []), borda, corpo, nome, golpes]).setSize(420, 560).setInteractive();
    g.on('pointerover', () => {
      this.foco = IDS.indexOf(id);
      this.pinta();
    });
    g.on('pointerup', () => {
      acordaSom();
      this.marca(id);
    });
    this.cartas.push({ id, g, borda, corpo, quadros, arte });
  }

  private pinta() {
    this.cartas.forEach((c, i) => {
      const cor = PERSONAGENS[c.id].cor;
      const eu = i === this.foco;
      c.borda.clear();
      if (!c.arte) c.borda.fillStyle(0x150a1e, 0.75).fillRoundedRect(-210, -280, 420, 560, 18).fillStyle(cor, eu ? 0.28 : 0.1).fillRoundedRect(-210, -280, 420, 560, 18);
      c.arte?.setTint(eu ? 0xffffff : 0x8d84a0); // a escolhida acende, as outras esperam na sombra
      c.borda.lineStyle(eu ? 9 : 4, cor, eu ? 1 : 0.5).strokeRoundedRect(-210, -280, 420, 560, 18);
      c.g.setScale((eu ? 1 : 0.94) * this.aperta);
    });
  }

  /** Escolheu quem: abre o passo do cenario, ja com a casa dela marcada. */
  private marca(id: Id | null) {
    this.quem = id;
    if (id) toca('pancada');
    this.scene.restart();
  }

  private criaLugares(quem: Id) {
    const { width: w } = this.scale;
    this.foco = FUNDOS.indexOf(casaDe(quem));
    const estilo = { fontFamily: FONTE, color: '#ffffff', stroke: '#150a1e', strokeThickness: 8, align: 'center' };
    const chave = chaveDe(`cartas/${quem}`);
    if (this.textures.exists(chave)) this.add.image(w / 2 - 405, 385, chave).setDisplaySize(345, 460);
    this.add.text(w / 2 - 405, 570, PERSONAGENS[quem].nome, { ...estilo, fontSize: '28px' }).setOrigin(0.5);
    const volta = this.add.text(w / 2 - 405, 662, '< VOLTAR', { ...estilo, fontSize: '22px', color: '#ffd23f' }).setOrigin(0.5).setPadding(24, 16).setInteractive();
    volta.on('pointerup', () => this.marca(null));
    FUNDOS.forEach((f, i) => {
      const borda = this.add.graphics();
      const img = this.add.image(0, 0, f === 'bar' ? 'boteco' : chaveDe(`miniaturas/${f}`));
      if (f === 'bar') img.setCrop((img.width - (img.height * 16) / 9) / 2, 0, (img.height * 16) / 9, img.height).setScale(214 / img.height);
      else img.setDisplaySize(380, 214);
      const faixa = this.add.rectangle(0, 86, 380, 42, 0x150a1e, 0.8);
      const nome = this.add.text(0, 87, CENARIOS[f].nome, { ...estilo, fontSize: '16px', strokeThickness: 4 }).setOrigin(0.5);
      const g = this.add.container(w / 2 + 25 + (i % 2) * 335, 215 + Math.floor(i / 2) * 187, [img, faixa, nome, borda]).setSize(380, 214).setInteractive();
      if (casaDe(quem) === f) g.add(this.add.text(-180, -96, 'CASA DELA', { ...estilo, fontSize: '14px', color: '#ffd23f', strokeThickness: 6 }));
      g.on('pointerover', () => {
        this.foco = i;
        this.pintaLugares(quem);
      });
      g.on('pointerup', () => this.escolhe(quem, f));
      this.lugares.push({ g, borda, img });
    });
    this.pintaLugares(quem);
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      const passo = ({ ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -2, KeyW: -2, ArrowDown: 2, KeyS: 2 } as Record<string, number>)[e.code];
      if (passo) this.foco = Math.min(FUNDOS.length - 1, Math.max(0, this.foco + passo));
      else if (['Enter', 'Space', 'KeyF'].includes(e.code)) return this.escolhe(quem, FUNDOS[this.foco]);
      else if (['Escape', 'Backspace'].includes(e.code)) return this.marca(null);
      this.pintaLugares(quem);
    });
  }

  private pintaLugares(quem: Id) {
    this.lugares.forEach((l, i) => {
      const eu = i === this.foco;
      l.borda.clear().lineStyle(eu ? 9 : 4, eu ? 0xffd23f : PERSONAGENS[quem].cor, eu ? 1 : 0.6).strokeRect(-190, -107, 380, 214);
      l.img.setTint(eu ? 0xffffff : 0x8d84a0);
      l.g.setScale(eu ? 0.84 : 0.79);
    });
  }

  escolhe(id: Id, fundo: IdDoCenario = 'bar') {
    acordaSom();
    this.quem = null;
    this.registry.set('eu', id);
    this.registry.set('fundo', fundo);
    toca('pancada');
    this.scene.start('luta', { revanche: false });
  }

  update(t: number) {
    for (const c of this.cartas) c.corpo.setFrame(c.quadros[Math.floor(t / 215) % c.quadros.length], true, false);
  }
}
