import { type GameObjects, Scene } from 'phaser';
import type { Lutadora } from '../luta/lutadora';
import { imagemDoEfeito } from '../arte/folhas';
import type { BotaoDeToque } from '../luta/controles';
import { pintaOlho } from '../arte/olhos';
import { acordaSom, estaMudo, trocaMudo } from '../som/som';
import { MODOS } from '../luta/treino';
import type { Luta } from './luta';

const FONTE = '"Press Start 2P"';
const temToque = () => matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;

/** Barras, botoes e avisos. Cena separada para nao tremer junto com a luta. */
export class Placar extends Scene {
  private luta!: Luta;
  private barras!: GameObjects.Graphics;
  private rastro = [1, 1];
  private pintado = '';
  private combo!: GameObjects.Text;
  private forma: { l: Lutadora; b: BotaoDeToque; g: GameObjects.Container } | null = null;
  private mana: { l: Lutadora; i: number; g: GameObjects.Container; capa: GameObjects.Graphics; raio: number; visto: number }[] = [];
  private poderes: { l: Lutadora; i: number; g: GameObjects.Container; capa: GameObjects.Graphics; raio: number; visto: number; pronto: boolean }[] = [];
  private acabaCom!: GameObjects.Container;
  private botoes: { b: BotaoDeToque; g: GameObjects.Container }[] = [];

  constructor() {
    super('placar');
  }

  create() {
    this.luta = this.scene.get('luta') as Luta;
    this.rastro = [1, 1];
    this.pintado = '';
    this.botoes = [];
    this.poderes = [];
    this.mana = [];
    const w = this.scale.width;
    this.barras = this.add.graphics();
    const texto = (x: number, y: number, s: string, tam: number, cor = '#ffffff') =>
      this.add.text(x, y, s, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#150a1e', strokeThickness: 8 });
    const [a, b] = this.luta.lutadoras;
    texto(36, 66, a.p.nome, 22);
    texto(w - 36, 66, b.p.nome, 22).setOrigin(1, 0);
    this.combo = texto(temToque() ? 40 : 250, temToque() ? 140 : 262, '', 26, '#ffd23f').setAlpha(0);

    const mudo = texto(w / 2, 26, '', 14).setOrigin(0.5, 0).setPadding(16, 14, 16, 14).setInteractive();
    const rotulo = () => mudo.setText(estaMudo() ? 'MUDO' : 'SOM');
    mudo.on('pointerup', () => {
      acordaSom();
      trocaMudo();
      rotulo();
    });
    rotulo();

    this.menuDeTreino(w);
    this.forma = null;
    if (temToque()) this.criaBotoes(w);
    else {
      const ajuda = texto(w / 2, 690, 'A D ANDA, 2X CORRE   W PULA   SHIFT OU ESPAÇO DEFENDE   F SOCO   G CHUTE   S+G RASTEIRA' + (a.p.especiais ? '   R T E ESPECIAIS' : '') + (a.p.mana ? '   1 2 MANA' : '') + (a.p.frota ? '   3 ' + a.p.frota.nome : '') + (a.p.forma ? '   3 ' + a.p.forma.nome : ''), 13).setOrigin(0.5);
      ajuda.setScale(Math.min(1, (w - 30) / ajuda.width));
      this.tweens.add({ targets: ajuda, alpha: 0.45, delay: 6000, duration: 800 });
      a.p.especiais?.forEach((_, i) => this.criaPoder(a, i, 72 + i * 100, 176, 38, 'RTE'[i]));
      a.p.mana?.forEach((_, i) => this.criaMana(a, i, 76 + i * 112, 276, 44 + i * 4, String(i + 1)));
      if (a.p.forma ?? a.p.frota) this.criaForma(a, 306, 276, false);
    }

    // So aparece com a outra zonza: o aviso e o botao da finalizacao.
    const grito = texto(w / 2, 205, 'ACABA COM ELA!', 50, '#ff3b3b').setOrigin(0.5);
    const botao = this.add.text(w / 2, 662, temToque() ? 'FATALITY' : 'X: FATALITY', { fontFamily: FONTE, fontSize: '32px', color: '#fff6df', backgroundColor: '#b01030', padding: { x: 34, y: 24 } }).setOrigin(0.5).setInteractive();
    const finaliza = () => this.luta.fatality();
    botao.on('pointerup', finaliza);
    this.input.keyboard?.on('keydown-X', finaliza);
    this.acabaCom = this.add.container(0, 0, [grito, botao]).setVisible(false).setDepth(5);

    const aviso = texto(w / 2, 300, 'CAI DENTRO!', 58, '#ffd23f').setOrigin(0.5).setScale(0.2);
    this.tweens.add({ targets: aviso, scale: 1, duration: 220, ease: 'Back.Out' });
    this.tweens.add({ targets: aviso, alpha: 0, scale: 1.5, delay: 750, duration: 180, onComplete: () => aviso.destroy() });

    const fim = (nome: string) => this.fim(nome);
    this.luta.events.once('fim', fim);
    const refaz = () => this.scene.restart();
    this.scale.on('resize', refaz);
    this.events.once('shutdown', () => {
      this.scale.off('resize', refaz);
      this.luta.events.off('fim', fim);
    });
    if (this.luta.acabou && this.luta.lutadoras.some((l) => l.estado === 'vitoria')) {
      this.fim(this.luta.lutadoras.find((l) => l.estado === 'vitoria')!.p.nome);
    }
  }

  /** Linha do treino: volta para a escolha, muda o que a outra faz, tira a espera dos especiais. */
  private menuDeTreino(w: number) {
    const { luta } = this;
    const botao = (rotulo: () => string, faz: () => void) => {
      const t = this.add.text(0, 100, rotulo(), { fontFamily: FONTE, fontSize: '13px', color: '#ffffff', backgroundColor: '#150a1ecc', padding: { x: 11, y: 18 } }).setOrigin(0, 0.5).setInteractive();
      t.on('pointerup', () => {
        acordaSom();
        faz();
        if (!t.scene) return;
        t.setText(rotulo());
        arruma();
      });
      return t;
    };
    const itens = [
      botao(() => '< TROCAR', () => {
        this.scene.stop();
        luta.scene.start('selecao');
      }),
      botao(() => `ELA: ${luta.treino.modo.toUpperCase()}`, () => {
        luta.treino.modo = MODOS[(MODOS.indexOf(luta.treino.modo) + 1) % MODOS.length];
        this.registry.set('modo', luta.treino.modo);
      }),
    ];
    if (luta.lutadoras[0].p.fatality) itens.push(botao(() => 'FATALITY', () => luta.deixaZonza()));
    if (luta.lutadoras[0].p.especiais) itens.splice(2, 0, botao(() => `ESPERA: ${luta.semRecarga ? 'NÃO' : 'SIM'}`, () => (luta.semRecarga = !luta.semRecarga)));
    const arruma = () => {
      let x = w / 2 - (itens.reduce((s, t) => s + t.width, 0) + 8 * (itens.length - 1)) / 2;
      x = Math.max(350, x); // nao encosta na barra de mana
      for (const t of itens) {
        t.x = x;
        x += t.width + 8;
      }
    };
    arruma();
  }

  private criaBotoes(w: number) {
    const lista: [BotaoDeToque['tecla'], number, number, number, number, string][] = [
      ['esquerda', 88, 560, 70, 0xffffff, '<'],
      ['direita', 292, 560, 70, 0xffffff, '>'],
      ['baixo', 190, 654, 56, 0xffffff, 'cima'],
      ['defesa', w - 385, 632, 66, 0x4dc3ff, 'DEFESA'],
      ['chute', w - 235, 590, 76, 0xff8a3d, 'CHUTE'],
      ['soco', w - 90, 500, 82, 0xff4d8d, 'SOCO'],
      ['pulo', 190, 462, 60, 0xffffff, 'cima'],
    ];
    this.luta.controles.botoes.length = 0;
    for (const [tecla, x, y, raio, cor, nome] of lista) {
      const b: BotaoDeToque = { tecla, x, y, raio, apertado: false };
      this.luta.controles.botoes.push(b);
      const disco = this.add.graphics().fillStyle(0x150a1e, 0.45).fillCircle(0, 0, raio).fillStyle(cor, 0.3).fillCircle(0, 0, raio - 6).lineStyle(5, cor, 0.95).strokeCircle(0, 0, raio - 4);
      const t = this.add.text(2, 2, nome === 'cima' ? '>' : nome, { fontFamily: FONTE, fontSize: nome.length > 1 && nome !== 'cima' ? '17px' : '44px', color: '#fff', stroke: '#150a1e', strokeThickness: 6 }).setOrigin(0.5);
      if (nome === 'cima') t.setAngle(tecla === 'pulo' ? -90 : 90);
      this.botoes.push({ b, g: this.add.container(x, y, [disco, t]).setAlpha(0.8) });
    }
    const [eu] = this.luta.lutadoras;
    const lugares = [[w - 72, 348], [w - 342, 484], [w - 207, 418]];
    eu.p.especiais?.forEach((e, i) => {
      const [x, y] = lugares[i];
      const b: BotaoDeToque = { tecla: `esp${i + 1}` as BotaoDeToque['tecla'], x, y, raio: 56, apertado: false };
      this.luta.controles.botoes.push(b);
      this.botoes.push({ b, g: this.criaPoder(eu, i, x, y, 56, e.nome) });
    });
    if (eu.p.forma ?? eu.p.frota) this.criaForma(eu, w - 356, 350, true);
    for (const [i, m] of (eu.p.mana ?? []).entries()) {
      const b: BotaoDeToque = { tecla: i ? 'mana2' : 'mana1', x: i ? w - 212 : w - 72, y: i ? 276 : 216, raio: i ? 66 : 56, apertado: false };
      this.luta.controles.botoes.push(b);
      this.botoes.push({ b, g: this.criaMana(eu, i, b.x, b.y, b.raio, m.nome) });
    }
  }

  /** So aparece quando da para virar: barra cheia e ainda nao usou nesta luta. No PC, o desenho com a tecla. */
  private criaForma(l: Lutadora, x: number, y: number, toque: boolean) {
    const b: BotaoDeToque = { tecla: 'forma', x, y, raio: 0, apertado: false };
    const { tipo, nome } = l.p.forma ?? { tipo: 'taxi' as const, nome: '69' };
    const [escura, cor, clara] = { luz: [0x3a2408, 0xffe27a, 0xfff6c8], fumaca: [0x21143a, 0xb49ae0, 0xe8def8], peca: [0x3a0612, 0xd02848, 0xffd23f], laje: [0x0a2a5a, 0x4ab8ff, 0xfff066], gata: [0x3a0a34, 0xff7ab8, 0xffd0e4], taxi: [0x2a2408, 0xffd23f, 0xfff6df] }[tipo];
    const disco = this.add.graphics().fillStyle(escura, 0.8).fillCircle(0, 0, 58).fillStyle(cor, 0.45).fillCircle(0, 0, 54).lineStyle(6, clara, 1).strokeCircle(0, 0, 54);
    let icone: GameObjects.Image | null = null;
    const bloco = (c: number, bx: number, by: number, bw: number, bh: number) => disco.fillStyle(c).fillRect(bx, by, bw, bh);
    if (tipo === 'luz') {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        disco.fillStyle(0xfff0b0, 0.8).fillTriangle(Math.cos(a - 0.1) * 34, Math.sin(a - 0.1) * 34 - 6, Math.cos(a + 0.1) * 34, Math.sin(a + 0.1) * 34 - 6, Math.cos(a) * 50, Math.sin(a) * 50 - 6);
      }
      pintaOlho(disco, 0, -8, 25, 1);
    } else if (tipo === 'fumaca') {
      // Os oculos dela dentro da nuvem, e a brasa.
      disco.fillStyle(0xe8def8).fillCircle(-18, -12, 19).fillCircle(16, -14, 21).fillCircle(0, -28, 17).fillCircle(0, 2, 18);
      disco.lineStyle(5, 0x150a1e).strokeCircle(-12, -14, 10).strokeCircle(13, -14, 10);
      bloco(0x150a1e, -2, -16, 5, 4); bloco(0xfff6df, 2, 3, 18, 6); bloco(0xff6a1f, 20, 3, 8, 6);
    } else if (tipo === 'peca') {
      // Cortina aberta e a mascara que ri.
      for (const s of [-1, 1]) { bloco(0xb01030, s < 0 ? -36 : 22, -38, 14, 50); bloco(0xff6a80, s < 0 ? -32 : 26, -38, 4, 50); }
      bloco(0xffd23f, -36, -40, 72, 6);
      disco.fillStyle(0x150a1e).fillEllipse(0, -10, 42, 46).fillStyle(0xfff6df).fillEllipse(0, -10, 36, 40);
      bloco(0x150a1e, -11, -18, 7, 6); bloco(0x150a1e, 4, -18, 7, 6); bloco(0x150a1e, -10, -5, 20, 4); bloco(0x150a1e, -7, -1, 14, 5);
    } else if (tipo === 'gata') {
      disco.fillStyle(0x150a1e).fillTriangle(-32, -20, -26, -48, -6, -30).fillTriangle(32, -20, 26, -48, 6, -30).fillEllipse(0, -12, 68, 50);
      disco.fillStyle(0xff8ab4).fillTriangle(-26, -26, -23, -40, -13, -31).fillTriangle(26, -26, 23, -40, 13, -31).fillTriangle(-5, -6, 5, -6, 0, 0);
      disco.fillStyle(0x9ae04a).fillEllipse(-15, -15, 20, 16).fillEllipse(15, -15, 20, 16).fillStyle(0x150a1e).fillEllipse(-15, -15, 6, 15).fillEllipse(15, -15, 6, 15);
    } else if (tipo === 'taxi') {
      const [textura, quadro] = imagemDoEfeito(this, 'soriri', 'taxi1');
      icone = this.add.image(0, -9, textura, quadro);
      icone.setScale(92 / icone.width);
    } else {
      // Coroa em cima do balde.
      disco.fillStyle(0xffd23f).fillTriangle(-24, -18, -24, -40, -8, -18).fillTriangle(-12, -18, 0, -44, 12, -18).fillTriangle(8, -18, 24, -40, 24, -18);
      bloco(0x150a1e, -26, -18, 52, 34); bloco(0x2a7fe0, -22, -14, 44, 28); bloco(0x8fe0ff, -22, -14, 44, 7); bloco(0x5ab0ff, -18, -5, 6, 17);
    }
    const t = this.add.text(1, 36, toque ? nome : '3', { fontFamily: FONTE, fontSize: toque ? '16px' : '22px', color: '#fff6c8', stroke: '#150a1e', strokeThickness: 7 }).setOrigin(0.5);
    this.forma = { l, b, g: this.add.container(x, y, icone ? [disco, icone, t] : [disco, t]).setVisible(false) };
    if (!toque) return;
    this.luta.controles.botoes.push(b);
    this.botoes.push({ b, g: this.forma.g });
  }

  private pintaForma(t: number) {
    if (!this.forma) return;
    const { l, b, g } = this.forma;
    const da = l.formaPronta && !this.luta.acabou;
    b.raio = da ? 58 : 0; // sem raio, o dedo nao acha
    g.setVisible(da).setScale(1.04 + Math.sin(t * 0.007) * 0.07);
  }

  /** Botao de especial com o desenho do golpe. A capa escura vai abrindo enquanto recarrega. */
  private criaPoder(l: Lutadora, i: number, x: number, y: number, raio: number, rotulo: string) {
    const e = l.p.especiais![i];
    const disco = this.add.graphics().fillStyle(0x150a1e, 0.6).fillCircle(0, 0, raio).fillStyle(l.p.cor, 0.3).fillCircle(0, 0, raio - 4).lineStyle(5, l.p.cor, 0.95).strokeCircle(0, 0, raio - 4);
    const [textura, quadro] = imagemDoEfeito(this, l.p.id, `${e.efeito}3`);
    const icone = this.add.image(0, -raio * 0.12, textura, quadro);
    icone.setScale((raio * 1.45) / Math.max(icone.width, icone.height * 1.2));
    const capa = this.add.graphics();
    const t = this.add.text(1, raio * 0.62, rotulo, { fontFamily: FONTE, fontSize: `${rotulo.length > 8 ? 11 : rotulo.length > 1 ? 14 : 18}px`, color: '#fff', stroke: '#150a1e', strokeThickness: 6 }).setOrigin(0.5);
    const g = this.add.container(x, y, [disco, icone, capa, t]);
    this.poderes.push({ l, i, g, capa, raio, visto: -1, pronto: true });
    return g;
  }

  /** Botao de golpe de mana, na cor do nivel: enche junto com a barra e pulsa quando da para usar. */
  private criaMana(l: Lutadora, i: number, x: number, y: number, raio: number, rotulo: string) {
    const cheia = l.p.mana![i].custo === 100;
    const cor = cheia ? 0xffd23f : 0x4de3ff;
    const disco = this.add.graphics().fillStyle(0x150a1e, 0.7).fillCircle(0, 0, raio).fillStyle(cor, 0.45).fillCircle(0, 0, raio - 4).lineStyle(6, cor, 1).strokeCircle(0, 0, raio - 4);
    const icone = this.add.graphics();
    const { icone: tipo } = l.p.mana![i];
    const u = raio / 10;
    const bloco = (c: number, bx: number, by: number, bw: number, bh: number) => icone.fillStyle(c).fillRect(bx * u, by * u, bw * u, bh * u);
    if (tipo === 'olho') {
      icone.fillStyle(0x150a1e).fillEllipse(0, -raio * 0.12, raio * 1.62, raio * 0.94).fillStyle(0xf3ead2).fillEllipse(0, -raio * 0.12, raio * 1.46, raio * 0.78);
      icone.fillStyle(0x1f7a2c).fillCircle(0, -raio * 0.12, raio * 0.38).fillStyle(0x8df04a).fillCircle(0, -raio * 0.05, raio * 0.26).fillStyle(0x0a1408).fillCircle(0, -raio * 0.12, raio * 0.16).fillStyle(0xffffff).fillCircle(-raio * 0.14, -raio * 0.27, raio * 0.08);
    } else if (tipo === 'xicara') {
      bloco(0x150a1e, -5, -4, 10, 7); bloco(0x150a1e, -4, 2, 8, 2);
      bloco(0xb5622f, -4.2, -3.2, 8.4, 5.4); bloco(0xb5622f, -3.2, 2, 6.4, 1.2);
      bloco(0xd98a4e, -4.2, -1, 8.4, 0.9); bloco(0x3a1d10, -3.6, -3, 7.2, 1.4);
      for (const s of [-1.8, 1.4]) { bloco(0xfff6df, s, -5.6, 0.8, 1.2); bloco(0xfff6df, s + 0.8, -6.9, 0.8, 1.3); bloco(0xfff6df, s, -8, 0.8, 1.1); }
    } else if (tipo === 'copo') {
      // Copo americano cheio, com colarinho.
      bloco(0x150a1e, -4, -7, 8, 10.6);
      bloco(0xffb627, -3.2, -4.4, 6.4, 7.2); bloco(0xffd97a, -2.4, -4.4, 1, 7.2); bloco(0xffd97a, 1.2, -4.4, 0.8, 7.2);
      bloco(0xfff6df, -3.2, -6.2, 6.4, 2.2); bloco(0xfff6df, -2.4, -7, 2.6, 1);
    } else if (tipo === 'microfone') {
      bloco(0x150a1e, -3.4, -8, 6.8, 7); bloco(0x150a1e, -2, -2, 4, 6.4);
      bloco(0xff4d6d, -2.6, -7.2, 5.2, 1.5); bloco(0xffd23f, -2.6, -5.7, 5.2, 1.4); bloco(0x4aa8ff, -2.6, -4.3, 5.2, 1.5);
      bloco(0xcfd6e6, -2.6, -2.6, 5.2, 0.9); bloco(0x5a5470, -1.2, -1.4, 2.4, 5); bloco(0x8f88a8, -1.2, -1.4, 0.8, 5);
    } else if (tipo === 'lixeira') {
      bloco(0x150a1e, -5.6, -7.4, 11.2, 3); bloco(0x150a1e, -1.8, -8.6, 3.6, 2); bloco(0xcfd6e6, -4.8, -6.6, 9.6, 1.4);
      bloco(0x150a1e, -4.8, -4.2, 9.6, 9.6); for (const s of [-4, -1.1, 1.8]) { bloco(0xff7a2a, s, -4.2, 2.2, 8.8); bloco(0xffb06a, s, -4.2, 0.7, 8.8); }
    } else if (tipo === 'ingresso') {
      // Dois ingressos picotados, um atras do outro.
      bloco(0x150a1e, -4.4, -8, 10, 6.6); bloco(0xff7ad8, -3.6, -7.2, 8.4, 5);
      bloco(0x150a1e, -6.2, -5, 11.4, 7.4); bloco(0xffb52e, -5.4, -4.2, 9.8, 5.8); bloco(0xffe08a, -5.4, -4.2, 9.8, 1.2);
      for (const s of [-3.4, -1.4, 0.6]) bloco(0x150a1e, 1.4, s, 0.8, 1); bloco(0x7a1f6a, -4.2, -2, 4.4, 1); bloco(0x7a1f6a, -4.2, -0.2, 3, 1);
    } else if (tipo === 'conta') {
      // Notinha do bar, com a ponta picotada e o total em vermelho.
      bloco(0x150a1e, -4.8, -8.6, 9.6, 12.4); bloco(0xfff6df, -4, -7.8, 8, 10); for (const s of [-4, -1.4, 1.2]) bloco(0xfff6df, s, 2, 1.6, 1);
      for (const s of [-6.4, -4.6, -2.8]) { bloco(0x8a7a90, -3, s, 3.6, 0.8); bloco(0x8a7a90, 1.6, s, 1.4, 0.8); } bloco(0xe8203c, -3, -0.8, 6, 1.6);
    } else if (tipo === 'trem') {
      bloco(0x150a1e, -5.6, -8.4, 11.2, 12.6); bloco(0xcfd6e6, -4.8, -7.6, 9.6, 11); bloco(0x2a5bd7, -4.8, -1.4, 9.6, 2.2);
      bloco(0x150a1e, -4, -6.4, 8, 4.2); bloco(0x8ff0ff, -3.4, -5.8, 3, 3); bloco(0x8ff0ff, 0.4, -5.8, 3, 3);
      bloco(0xffd23f, -4, 1.4, 1.8, 1.4); bloco(0xffd23f, 2.2, 1.4, 1.8, 1.4); bloco(0x150a1e, -4.4, 4, 2.4, 1.4); bloco(0x150a1e, 2, 4, 2.4, 1.4);
    } else if (tipo === 'carta') {
      // A rara atras, brilhando; a batata na frente.
      bloco(0x150a1e, -0.6, -8.4, 7, 10); bloco(0xffd23f, 0.2, -7.6, 5.4, 8.4); bloco(0xfff6c8, 1.6, -5.8, 2.6, 2.6);
      bloco(0x150a1e, -6, -6.4, 7.6, 10.4); bloco(0xd8cba8, -5.2, -5.6, 6, 8.8); bloco(0x6a8a58, -4.4, -4.6, 4.4, 4.4); bloco(0xa8743a, -3.6, -3.4, 2.8, 2.8); bloco(0x150a1e, -3.2, -2.8, 0.7, 0.8); bloco(0x150a1e, -1.9, -2.8, 0.7, 0.8);
    } else if (tipo === 'bola') {
      // Bola de basquete com uma nota musical.
      icone.fillStyle(0x150a1e).fillCircle(-u, -u * 1.6, u * 5.6).fillStyle(0xff8a2a).fillCircle(-u, -u * 1.6, u * 4.8);
      bloco(0x7a2f08, -5.6, -2, 9.2, 0.8); bloco(0x7a2f08, -1.4, -6.2, 0.8, 9.2);
      bloco(0x150a1e, 2, -9, 5.4, 3); bloco(0x150a1e, 2, -9, 2, 8.4); bloco(0xfff6df, 2.6, -8.4, 4.2, 1.6); bloco(0xfff6df, 2.6, -8.4, 0.9, 7); bloco(0x150a1e, 0.2, -3, 3.8, 3.2); bloco(0xfff6df, 0.8, -2.4, 2.7, 2);
    } else if (tipo === 'balao') {
      bloco(0x150a1e, -6.4, -8.4, 12.8, 9.6); icone.fillTriangle(-4 * u, u, 0, u, -4.6 * u, 4.4 * u); bloco(0xfff6df, -5.6, -7.6, 11.2, 8);
      bloco(0xe8203c, -3.6, -6.4, 3.4, 1.3); bloco(0xe8203c, -1.5, -6.4, 1.3, 3); bloco(0xe8203c, -2.6, -3.9, 1.3, 1.6); bloco(0xe8203c, -2.6, -1.6, 1.3, 1.2);
      bloco(0xe8203c, 2, -6.4, 1.4, 4.1); bloco(0xe8203c, 2, -1.6, 1.4, 1.2);
    } else if (tipo === 'cofre') {
      bloco(0x150a1e, -5.8, -8.2, 11.6, 11.4); bloco(0x6a7288, -5, -7.4, 10, 9.4); bloco(0x9aa3b5, -5, -7.4, 10, 1.2); bloco(0x4a5268, -3.8, -5.6, 7.6, 6.6);
      icone.fillStyle(0x150a1e).fillCircle(0, -2.3 * u, 2.7 * u).fillStyle(0xffd23f).fillCircle(0, -2.3 * u, 2 * u).fillStyle(0x150a1e).fillCircle(0, -2.3 * u, 0.8 * u);
      bloco(0x150a1e, -4.6, 3, 2.4, 1.2); bloco(0x150a1e, 2.2, 3, 2.4, 1.2);
    } else {
      // Carimbo: cabo, base e a tinta pingando.
      bloco(0x150a1e, -2.6, -8, 5.2, 6); bloco(0x150a1e, -5.8, -2.6, 11.6, 5.4);
      bloco(0xb5622f, -1.8, -7.2, 3.6, 5); bloco(0xd98a4e, -1.8, -7.2, 1.2, 5);
      bloco(0x8a4522, -5, -1.8, 10, 2.4); bloco(0x3f74ff, -5, 0.6, 10, 1.5); bloco(0x3f74ff, -3, 2, 1, 1.4); bloco(0x3f74ff, 2.4, 2, 1, 1);
    }
    const capa = this.add.graphics();
    const t = this.add.text(1, raio * 0.6, rotulo, { fontFamily: FONTE, fontSize: `${rotulo.length > 8 ? 12 : rotulo.length > 6 ? 13 : rotulo.length > 1 ? 16 : 20}px`, color: cheia ? '#ffd23f' : '#8ff0ff', stroke: '#150a1e', strokeThickness: 7 }).setOrigin(0.5);
    const g = this.add.container(x, y, [disco, icone, capa, t]);
    this.mana.push({ l, i, g, capa, raio, visto: -1 });
    return g;
  }

  private pintaMana(t: number) {
    for (const m of this.mana) this.pintaUmaMana(m, t);
    this.pintaForma(t);
  }

  private pintaUmaMana(m: Placar['mana'][number], t: number) {
    const falta = Math.max(0, 1 - Math.floor(m.l.barra) / m.l.p.mana![m.i].custo);
    if (falta === 0) m.g.setScale(1.04 + Math.sin(t * 0.006) * 0.06);
    if (falta === m.visto) return;
    m.visto = falta;
    m.capa.clear();
    if (falta > 0) m.capa.fillStyle(0x150a1e, 0.74).slice(0, 0, m.raio, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(0.9999, falta), false).fillPath();
  }

  private pintaPoderes() {
    for (const p of this.poderes) {
      const pronto = p.l.pronto(p.i);
      const total = p.l.p.especiais![p.i].recarga;
      // Sem recarga e mesmo assim preso: so volta depois de outro golpe. Fica todo coberto.
      const falta = pronto ? 0 : p.l.recargas[p.i] > 0 ? Math.ceil((p.l.recargas[p.i] / total) * 40) / 40 : 1;
      if (pronto && !p.pronto) this.tweens.add({ targets: p.g.list[1], y: { from: -p.raio * 0.5, to: -p.raio * 0.12 }, duration: 260, ease: 'Bounce.Out' });
      p.pronto = pronto;
      if (falta === p.visto) continue;
      p.visto = falta;
      p.capa.clear();
      if (falta > 0) p.capa.fillStyle(0x150a1e, 0.72).slice(0, 0, p.raio, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(0.9999, falta), false).fillPath();
    }
  }

  private fim(nome: string) {
    const w = this.scale.width;
    const t = this.add.text(w / 2, 150, `${nome} GANHOU!`, { fontFamily: FONTE, fontSize: '46px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 14 }).setOrigin(0.5).setScale(0.2);
    // Quem e alta demais ficaria com o nome na cara: o titulo vai para o lado que sobra.
    const alta = this.luta.lutadoras.find((l) => l.p.nome === nome && l.p.altura > 400);
    const lado = alta && alta.x > 0 ? -1 : 1;
    const cabe = alta ? w / 2 + Math.abs(alta.x) - 210 : w;
    const tam = Math.min(1, cabe / t.width);
    if (alta) t.setX(w / 2 + lado * (w / 2 - 30 - (t.width * tam) / 2));
    this.tweens.add({ targets: t, scale: tam, duration: 260, ease: 'Back.Out' });
    const de = this.add.text(w / 2, 655, 'DE NOVO!', { fontFamily: FONTE, fontSize: '28px', color: '#150a1e', backgroundColor: '#ffd23f', padding: { x: 28, y: 22 } }).setOrigin(0.5).setInteractive();
    this.tweens.add({ targets: de, scale: 1.06, duration: 420, yoyo: true, repeat: -1 });
    const denovo = () => {
      this.scene.stop();
      this.luta.scene.restart({ revanche: true });
    };
    de.once('pointerup', denovo);
    this.input.keyboard?.once('keydown-ENTER', denovo);
  }

  update(tempo: number, dt: number) {
    const { lutadoras, combo } = this.luta;
    lutadoras.forEach((l, i) => {
      const v = l.vida / l.p.vida;
      // O rastro claro espera ela parar de apanhar e so entao desce.
      if (l.estado !== 'apanha') this.rastro[i] = Math.max(v, this.rastro[i] - dt * 0.0007);
    });
    const agora = lutadoras.map((l, i) => `${l.vida.toFixed(1)}:${Math.floor(l.barra)}:${this.rastro[i].toFixed(3)}`).join();
    if (agora !== this.pintado) {
      this.pintado = agora;
      this.barras.clear();
      lutadoras.forEach((l, i) => this.barra(l, i));
    }
    if (combo >= 2) this.combo.setText(`${combo} TAPAS!`).setAlpha(1).setScale(1 + Math.min(combo, 8) * 0.04);
    else if (this.combo.alpha > 0) this.combo.alpha = Math.max(0, this.combo.alpha - dt * 0.002);
    this.pintaPoderes();
    const pode = this.luta.podeFinalizar;
    this.acabaCom.setVisible(pode);
    if (pode) (this.acabaCom.list[1] as GameObjects.Text).setScale(1 + Math.sin(tempo * 0.009) * 0.05);
    for (const { b, g } of this.botoes) g.setScale(b.apertado ? 0.88 : 1).setAlpha(this.luta.acabou ? 0 : b.apertado ? 1 : 0.72);
    this.pintaMana(tempo);
  }

  private barra(l: Lutadora, i: number) {
    const w = this.scale.width;
    const larg = w / 2 - 100;
    const x = i === 0 ? 30 : w - 30 - larg;
    const v = l.vida / l.p.vida;
    const g = this.barras;
    const faixa = (parte: number, cor: number) => {
      const p = Math.round((larg - 8) * parte);
      // Esvazia da borda para o centro, como no fliperama.
      g.fillStyle(cor).fillRect(i === 0 ? x + larg - 4 - p : x + 4, 26, p, 30);
    };
    g.fillStyle(0xffffff).fillRect(x - 4, 18, larg + 8, 46);
    g.fillStyle(0x150a1e).fillRect(x, 22, larg, 38);
    g.fillStyle(0x5a1030).fillRect(x + 4, 26, larg - 8, 30);
    faixa(this.rastro[i], 0xffffff);
    faixa(v, v > 0.5 ? 0x5fd94a : v > 0.25 ? 0xffc21f : 0xff3b3b);
    if (!l.p.mana) return;
    // Mana em dois niveis, embaixo do nome: metade = nivel 1, cheia = nivel 2.
    const tam = 300;
    const bx = i === 0 ? 36 : w - 36 - tam;
    const meio = (tam - 12) / 2;
    g.fillStyle(0xffffff).fillRect(bx - 3, 97, tam + 6, 24);
    g.fillStyle(0x150a1e).fillRect(bx, 100, tam, 18);
    for (const n of [0, 1]) {
      const parte = Math.max(0, Math.min(1, l.barra / 50 - n));
      const x0 = bx + 4 + n * (meio + 4);
      const cor = parte < 1 ? 0x2f7fd6 : n ? 0xffd23f : 0x4de3ff;
      g.fillStyle(0x1c2b4a).fillRect(x0, 103, meio, 12);
      const cheio = Math.round(meio * parte);
      g.fillStyle(cor).fillRect(i === 0 ? x0 : bx + tam - (x0 - bx) - cheio, 103, cheio, 12);
    }
  }
}
