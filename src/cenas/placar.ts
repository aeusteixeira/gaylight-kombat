import { type GameObjects, Scene } from 'phaser';
import type { Lutadora } from '../luta/lutadora';
import { imagemDoEfeito, peca } from '../arte/folhas';
import { BOLINHA, type BotaoDeToque } from '../luta/controles';
import { CHAO, ROUNDS, TEMPO } from '../config/ajustes';
import { carregaImagem, chaveDe } from './cinema';
import { iconeDaForma, iconeDaMana } from '../arte/icones';
import { acordaSom, estaMudo, toca, trocaMudo } from '../som/som';
import { MODOS } from '../luta/treino';
import { type Linha, VOZ_DE_SEMPRE } from '../config/historias';
import type { Narracao } from '../config/narrador';
import { narra, trocaNarrador } from '../luta/narrador';
import { canta, preparaCanto } from '../som/musicas';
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
  private retratos: { g: GameObjects.Container; rosto: GameObjects.Image | null; x: number; vida: number; treme: number; borrado?: boolean }[] = [];
  private bolinha: { base: GameObjects.Graphics; bola: GameObjects.Graphics } | null = null;
  private relogio!: GameObjects.Text;
  private pausa!: GameObjects.Container;
  private painel: (GameObjects.Text | GameObjects.Rectangle)[] = [];
  private acabaCom!: GameObjects.Container;
  private botoes: { b: BotaoDeToque; g: GameObjects.Container }[] = [];

  constructor() {
    super('placar');
  }

  preload() {
    for (const l of (this.scene.get('luta') as Luta).lutadoras) carregaImagem(this, `cartas/${l.p.id}`);
  }

  create() {
    this.luta = this.scene.get('luta') as Luta;
    this.rastro = [1, 1];
    this.pintado = '';
    this.botoes = [];
    this.poderes = [];
    this.mana = [];
    this.retratos = [];
    this.bolinha = null;
    this.painel = [];
    const w = this.scale.width;
    this.barras = this.add.graphics();
    const texto = (x: number, y: number, s: string, tam: number, cor = '#ffffff') =>
      this.add.text(x, y, s, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#150a1e', strokeThickness: 8 });
    const [a, b] = this.luta.lutadoras;
    texto(114, 59, a.p.nome, 20);
    texto(w - 114, 59, b.p.nome, 20).setOrigin(1, 0);
    this.combo = texto(24, 132, '', 28, '#ffd23f').setAlpha(0);

    this.luta.lutadoras.forEach((l, i) => this.criaRetrato(l, i));
    this.criaPausa(w);
    this.forma = null;
    if (temToque()) this.criaBotoes(w);
    else {
      const ajuda = texto(w / 2, 705, 'A D ANDA, 2X CORRE   W PULA   SHIFT OU ESPAÇO DEFENDE   F SOCO   G CHUTE   S+G RASTEIRA   ESC PAUSA' + (a.p.especiais ? '   R T E ESPECIAIS' : '') + (a.p.mana ? '   1 2 MANA' : '') + (a.p.frota ? '   3 ' + a.p.frota.nome : '') + (a.p.forma ? '   3 ' + a.p.forma.nome : ''), 13).setOrigin(0.5);
      ajuda.setScale(Math.min(1, (w - 30) / ajuda.width));
      this.tweens.add({ targets: ajuda, alpha: 0.45, delay: 6000, duration: 800 });
      a.p.especiais?.forEach((_, i) => this.criaPoder(a, i, 48 + i * 76, 648, 33, 'RTE'[i]));
      a.p.mana?.forEach((_, i) => this.criaMana(a, i, 284 + i * 82, 648, 36, String(i + 1)));
      if (a.p.forma ?? a.p.frota) this.criaForma(a, 452, 646, false);
    }

    // So aparece com a outra zonza: o aviso e o botao da finalizacao.
    const grito = texto(w / 2, 205, this.luta.chefe ? 'ACABA COM ELE!' : 'ACABA COM ELA!', 50, '#ff3b3b').setOrigin(0.5);
    const botao = this.add.text(w / 2, 662, temToque() ? 'FATALITY' : 'X: FATALITY', { fontFamily: FONTE, fontSize: '32px', color: '#fff6df', backgroundColor: '#b01030', padding: { x: 34, y: 24 } }).setOrigin(0.5).setInteractive();
    const finaliza = () => this.luta.fatality();
    botao.on('pointerup', finaliza);
    this.input.keyboard?.on('keydown-X', finaliza);
    this.acabaCom = this.add.container(0, 0, [grito, botao]).setVisible(false).setDepth(5);

    if (this.luta.versus && !this.luta.acabou) toca('gongo');
    const { rounds } = this.luta;
    const versus = this.luta.versus && !this.luta.chefe; // contra o Thaluxo e uma luta so
    const n = rounds[0] + rounds[1];
    if (versus && !this.luta.acabou) {
      const qual = texto(w / 2, 214, n >= ROUNDS.vence * 2 - 2 ? 'ROUND FINAL' : `ROUND ${n + 1}`, 34).setOrigin(0.5);
      this.tweens.add({ targets: qual, alpha: 0, delay: 1000, duration: 200, onComplete: () => qual.destroy() });
    }
    const aviso = texto(w / 2, 300, 'CAI DENTRO!', 58, '#ffd23f').setOrigin(0.5).setScale(0.2);
    this.tweens.add({ targets: aviso, scale: 1, duration: 220, ease: 'Back.Out' });
    this.tweens.add({ targets: aviso, alpha: 0, scale: 1.5, delay: 750, duration: 180, onComplete: () => aviso.destroy() });

    const fim = (nome: string) => this.fim(nome);
    this.luta.events.once('fim', fim);
    const round = (nome: string) => this.fimDoRound(nome);
    this.luta.events.once('round', round);
    const voz = (l: Linha) => this.voz(l);
    const narrada = (o: Narracao) => this.voz(o, 'n');
    this.luta.events.on('voz', voz);
    this.luta.events.on('narra', narrada);
    const cap = this.luta.historia?.cap;
    if (cap) for (const l of [cap.voz.comeco, cap.voz.metade, VOZ_DE_SEMPRE.apanhando, VOZ_DE_SEMPRE.perdeu]) preparaCanto(`fala-h-${l.fala}`);
    const refaz = () => {
      if (this.painel.length) this.fechaPausa();
      this.scene.restart();
    };
    this.scale.on('resize', refaz);
    this.events.once('shutdown', () => {
      this.scale.off('resize', refaz);
      this.luta.events.off('fim', fim);
      this.luta.events.off('round', round);
      this.luta.events.off('voz', voz);
      this.luta.events.off('narra', narrada);
    });
    if (this.luta.acabou && this.luta.lutadoras.some((l) => l.estado === 'vitoria')) {
      const { nome } = this.luta.lutadoras.find((l) => l.estado === 'vitoria')!.p;
      if (versus && Math.max(...rounds) < ROUNDS.vence) this.fimDoRound(nome);
      else this.fim(nome);
    }
  }

  /** A voz do portal se metendo na luta: legenda nos pes, longe dos rostos e dos baloes. */
  private legenda: GameObjects.Text | null = null;
  private voz(l: { texto: string; fala?: string }, tipo: 'h' | 'n' = 'h') {
    if (l.fala) canta(`fala-${tipo}-${l.fala}`);
    this.legenda?.destroy();
    const w = this.scale.width;
    const t = this.add.text(w / 2, 596, l.texto, { fontFamily: FONTE, fontSize: '17px', color: '#ffd23f', align: 'center', backgroundColor: '#150a1e', padding: { x: 18, y: 14 }, lineSpacing: 9, wordWrap: { width: temToque() ? 470 : 640 } }).setOrigin(0.5).setAlpha(0).setDepth(4);
    this.legenda = t;
    this.tweens.add({ targets: t, alpha: 0.94, y: 590, duration: 160 });
    this.tweens.add({ targets: t, alpha: 0, delay: (tipo === 'n' ? 900 : 1900) + l.texto.length * 45, duration: 220, onComplete: () => { t.destroy(); if (this.legenda === t) this.legenda = null; } });
  }

  private sai(para: 'menu' | 'selecao') {
    this.scene.stop();
    this.luta.scene.start(para);
  }

  /** O rosto de cada uma na ponta da barra. */
  private criaRetrato(l: Lutadora, i: number) {
    const w = this.scale.width;
    const x = i ? w - 62 : 62;
    const fundo = this.add.graphics();
    const quadro = (m: number) => [[-m + 8, -m], [m, -m], [m, m - 8], [m - 8, m], [-m, m], [-m, -m + 8]].map(([a, b]) => ({ x: i ? -a : a, y: b }));
    fundo.fillStyle(0x150a1e).fillPoints(quadro(50), true).fillStyle(0xfff6df).fillPoints(quadro(47), true).fillStyle(l.p.cor).fillPoints(quadro(44), true);
    const g = this.add.container(x, 60, [fundo]);
    const chave = chaveDe(`cartas/${l.p.id}`);
    let rosto: GameObjects.Image | null = null;
    if (this.textures.exists(chave)) {
      rosto = this.add.image(0, 0, chave).setOrigin(0.5, 0.28).setFlipX(i === 1);
      const c = rosto.width * 0.5;
      rosto.setCrop((rosto.width - c) / 2, rosto.height * 0.28 - c / 2, c, c).setScale(80 / c);
      g.add(rosto);
    }
    this.retratos.push({ g, rosto, x, vida: l.vida, treme: 0 });
  }

  /** Depois da maquiagem do Augusto, o retrato fica borrado ate o fim do round. */
  private borraRetrato(i: number) {
    const r = this.retratos[i];
    const chave = chaveDe(`maquiadas/${this.luta.lutadoras[i].p.id}`);
    if (r.borrado || !this.textures.exists(chave)) return;
    r.borrado = true;
    r.rosto?.setVisible(false);
    const nova = this.add.image(0, 44, chave).setOrigin(0.5, 1).setFlipX(i === 1);
    r.g.add(nova.setScale(84 / nova.height));
  }

  /** No meio das barras, o relogio. No celular, a pausa embaixo dele; no PC e o ESC, como todo mundo espera. */
  private criaPausa(w: number) {
    const placa = (m: number) => [[-56 + m, 6 + m], [56 - m, 6 + m], [44 - m, 74 - m], [-44 + m, 74 - m]].map(([x, y]) => ({ x: w / 2 + x, y }));
    this.add.graphics().fillStyle(0x150a1e).fillPoints(placa(0), true).fillStyle(0xffd23f).fillPoints(placa(4), true).fillStyle(0x3a1450).fillPoints(placa(8), true);
    const { versus } = this.luta;
    this.relogio = this.add.text(w / 2 + 2, 41, versus ? '' : 'TREINO', { fontFamily: FONTE, fontSize: versus ? '32px' : '12px', color: '#fff6df', stroke: '#150a1e', strokeThickness: 6 }).setOrigin(0.5);
    const disco = this.add.graphics().fillStyle(0x150a1e, 0.8).fillCircle(0, 0, 24).lineStyle(3, 0xfff6df, 0.9).strokeCircle(0, 0, 21).fillStyle(0xfff6df).fillRect(-8, -9, 6, 18).fillRect(2, -9, 6, 18);
    this.pausa = this.add.container(w / 2, 104, [disco]).setSize(96, 60).setVisible(temToque());
    if (temToque()) this.pausa.setInteractive();
    this.pausa.on('pointerup', () => this.abrePausa());
    const tecla = () => (this.painel.length ? this.fechaPausa() : this.abrePausa());
    this.input.keyboard?.on('keydown-ESC', tecla);
  }

  abrePausa() {
    const { luta } = this;
    if (this.painel.length || luta.acabou || !this.scene.isActive('luta')) return;
    acordaSom();
    this.scene.pause('luta');
    const [w, h] = [this.scale.width, this.scale.height];
    const veu = this.add.rectangle(w / 2, h / 2, w, h, 0x150a1e, 0.78).setInteractive();
    const titulo = this.add.text(w / 2, 74, 'PAUSA', { fontFamily: FONTE, fontSize: '44px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 12 }).setOrigin(0.5);
    this.painel = [veu, titulo];
    const itens: [() => string, () => void][] = [[() => 'CONTINUAR', () => this.fechaPausa()]];
    if (!luta.versus) {
      itens.push([() => `ELA: ${luta.treino.modo.toUpperCase()}`, () => {
        luta.treino.modo = MODOS[(MODOS.indexOf(luta.treino.modo) + 1) % MODOS.length];
        this.registry.set('modo', luta.treino.modo);
      }]);
      if (luta.lutadoras[0].p.especiais) itens.push([() => `ESPERA: ${luta.semRecarga ? 'NÃO' : 'SIM'}`, () => (luta.semRecarga = !luta.semRecarga)]);
      if (luta.lutadoras[0].p.fatality) itens.push([() => 'TESTAR FATALITY', () => { this.fechaPausa(); luta.deixaZonza(); }]);
    }
    if (luta.historia) itens.push([() => 'RECOMEÇAR A HISTÓRIA', () => { this.scene.stop(); luta.recomeca(); }]);
    itens.push([() => `NARRADOR: ${narra() ? 'SIM' : 'NÃO'}`, () => trocaNarrador()]);
    itens.push([() => `SOM: ${estaMudo() ? 'NÃO' : 'SIM'}`, () => trocaMudo()], [() => 'TROCAR', () => this.sai('selecao')], [() => 'MENU', () => this.sai('menu')]);
    const passo = Math.min(92, 560 / itens.length);
    const topo = 380 - (passo * (itens.length - 1)) / 2;
    itens.forEach(([rotulo, faz], i) => {
      const t = this.add.text(w / 2, topo + i * passo, rotulo(), { fontFamily: FONTE, fontSize: '22px', color: i ? '#ffffff' : '#150a1e', backgroundColor: i ? '#3a1450' : '#ffd23f', padding: { x: 20, y: 20 }, fixedWidth: 480, align: 'center' }).setOrigin(0.5).setInteractive();
      t.on('pointerup', () => {
        faz();
        if (t.scene) t.setText(rotulo());
      });
      this.painel.push(t);
    });
    for (const o of this.painel) o.setDepth(20);
  }

  private fechaPausa() {
    for (const o of this.painel) o.destroy();
    this.painel = [];
    this.luta.controles.comandos.forEach((c) => (c.apertos.length = 0)); // o que o dedo fez na pausa nao vale
    this.scene.resume('luta');
  }

  private criaBotoes(w: number) {
    const lista: [BotaoDeToque['tecla'], number, number, number, number, string][] = [
      ['defesa', w - 385, 632, 66, 0x4dc3ff, 'DEFESA'],
      ['chute', w - 235, 590, 76, 0xff8a3d, 'CHUTE'],
      ['soco', w - 90, 500, 82, 0xff4d8d, 'SOCO'],
    ];
    this.luta.controles.botoes.length = 0;
    for (const [tecla, x, y, raio, cor, nome] of lista) {
      const b: BotaoDeToque = { tecla, x, y, raio, apertado: false };
      this.luta.controles.botoes.push(b);
      const disco = this.add.graphics().fillStyle(0x150a1e, 0.45).fillCircle(0, 0, raio).fillStyle(cor, 0.3).fillCircle(0, 0, raio - 6).lineStyle(5, cor, 0.95).strokeCircle(0, 0, raio - 4);
      const t = this.add.text(2, 2, nome, { fontFamily: FONTE, fontSize: '17px', color: '#fff', stroke: '#150a1e', strokeThickness: 6 }).setOrigin(0.5);
      this.botoes.push({ b, g: this.add.container(x, y, [disco, t]).setAlpha(0.8) });
    }
    const r = BOLINHA.raio;
    const base = this.add.graphics().fillStyle(0x150a1e, 0.45).fillCircle(0, 0, r).lineStyle(5, 0xffffff, 0.9).strokeCircle(0, 0, r - 3);
    for (let i = 0; i < 4; i++) { // setinhas: cima pula, baixo agacha
      const p = (d: number, l: number) => ({ x: Math.cos((i * Math.PI) / 2) * d - Math.sin((i * Math.PI) / 2) * l, y: Math.sin((i * Math.PI) / 2) * d + Math.cos((i * Math.PI) / 2) * l });
      base.fillStyle(0xffffff, 0.75).fillPoints([p(r - 12, 0), p(r - 26, 12), p(r - 26, -12)], true);
    }
    const bola = this.add.graphics().fillStyle(0x150a1e).fillCircle(0, 0, 42).fillStyle(0xff4d8d).fillCircle(0, 0, 37).fillStyle(0xffa3c6).fillCircle(-10, -12, 13);
    this.bolinha = { base, bola };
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
    const { tipo, nome } = l.p.forma ?? { tipo: l.p.selo ?? ('taxi' as const), nome: { taxi: '69', bola8: 'MAUÁ', monstro: 'SÓ UMA', urso: 'BEARBIE' }[l.p.selo ?? 'taxi'] };
    const [disco, icone] = iconeDaForma(this, tipo);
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
    g.setVisible(da && !this.luta.podeFinalizar).setScale((temToque() ? 1 : 0.68) * (1.04 + Math.sin(t * 0.007) * 0.07));
  }

  /** Botao de especial com o desenho do golpe. A capa escura vai abrindo enquanto recarrega. */
  private criaPoder(l: Lutadora, i: number, x: number, y: number, raio: number, rotulo: string) {
    const e = l.p.especiais![i];
    const disco = this.add.graphics().fillStyle(0x150a1e, 0.6).fillCircle(0, 0, raio).fillStyle(l.p.cor, 0.3).fillCircle(0, 0, raio - 4).lineStyle(5, l.p.cor, 0.95).strokeCircle(0, 0, raio - 4);
    const [textura, quadro] = (e.icone && peca(this, ...e.icone)) ?? imagemDoEfeito(this, l.p.id, `${e.efeito}3`);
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
    const icone = iconeDaMana(this, l.p.mana![i].icone, raio);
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

  private fimDoRound(nome: string) {
    this.pausa.setVisible(false);
    this.pintado = '';
    const w = this.scale.width;
    const t = this.add.text(w / 2, 172, `ROUND DA ${nome}!`.replace('DA A ', 'DA '), { fontFamily: FONTE, fontSize: '38px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 12 }).setOrigin(0.5);
    this.tweens.add({ targets: t.setScale(0.2), scale: Math.min(1, (w - 60) / t.width), duration: 240, ease: 'Back.Out' });
  }

  private fim(nome: string) {
    this.pintado = '';
    this.pausa.setVisible(false);
    this.luta.lutadoras.forEach((l, i) => l.p.nome !== nome && this.retratos[i].rosto?.setTint(0x6a6a80));
    const w = this.scale.width;
    const t = this.add.text(w / 2, 150, `${nome} GANHOU!`, { fontFamily: FONTE, fontSize: '46px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 14 }).setOrigin(0.5).setScale(0.2);
    // Quem e alta demais ficaria com o nome na cara: o titulo vai para o lado que sobra.
    const alta = this.luta.lutadoras.find((l) => l.p.nome === nome && l.p.altura > 400);
    const lado = alta && alta.x > 0 ? -1 : 1;
    const cabe = alta ? w / 2 + Math.abs(alta.x) - 210 : w;
    const tam = Math.min(1, cabe / t.width);
    if (alta) t.setX(w / 2 + lado * (w / 2 - 30 - (t.width * tam) / 2));
    this.tweens.add({ targets: t, scale: tam, duration: 260, ease: 'Back.Out' });
    const { historia } = this.luta;
    const segue = !!historia && nome === this.luta.lutadoras[0].p.nome;
    if (historia && !segue) this.time.delayedCall(700, () => this.voz(VOZ_DE_SEMPRE.perdeu));
    const de = this.add.text(w / 2, 655, segue ? 'SEGUIR' : 'DE NOVO!', { fontFamily: FONTE, fontSize: '28px', color: '#150a1e', backgroundColor: '#ffd23f', padding: { x: 28, y: 22 } }).setOrigin(0.5).setInteractive();
    this.tweens.add({ targets: de, scale: 1.06, duration: 420, yoyo: true, repeat: -1 });
    const denovo = () => {
      this.scene.stop();
      if (segue) return this.luta.segueHistoria();
      this.luta.scene.restart({ revanche: true });
    };
    de.once('pointerup', denovo);
    this.input.keyboard?.once('keydown-ENTER', denovo);
    for (const [i, [rotulo, para]] of ([['TROCAR', 'selecao'], ['MENU', 'menu']] as const).entries()) {
      const b = this.add.text(w / 2 + (i ? 270 : -270), 655, rotulo, { fontFamily: FONTE, fontSize: '20px', color: '#ffffff', backgroundColor: '#150a1e', padding: { x: 24, y: 22 } }).setOrigin(0.5).setInteractive();
      b.once('pointerup', () => this.sai(para));
    }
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
    for (const { b, g } of this.botoes) g.setScale(b.apertado ? 0.88 : 1).setAlpha(this.luta.acabou ? 0 : b.apertado ? 1 : this.tapaRosto(b) ? 0.3 : 0.72);
    if (!this.botoes.length) for (const { g } of [...this.poderes, ...this.mana]) g.setVisible(!pode && !this.luta.acabou);
    this.mexeRetratos(dt);
    if (this.luta.chefe) {
      if (this.relogio.text) this.relogio.setText('');
    } else if (this.luta.versus) {
      const falta = Math.ceil(this.luta.relogio / 60);
      const aperta = falta <= TEMPO.aperta;
      if (this.relogio.text !== String(falta)) this.relogio.setText(String(falta)).setColor(aperta ? '#ff5a5a' : '#fff6df').setScale(aperta ? 1.25 : 1);
      if (this.relogio.scale > 1) this.relogio.setScale(Math.max(1, this.relogio.scale - dt * 0.0006));
    }
    if (this.bolinha) {
      const c = this.luta.controles.bolinha;
      const alfa = this.luta.acabou ? 0 : c.dedo < 0 ? 0.6 : 0.9;
      this.bolinha.base.setPosition(c.x, c.y).setAlpha(alfa);
      this.bolinha.bola.setPosition(c.x + c.dx, c.y + c.dy).setAlpha(alfa);
    }
    this.pintaMana(tempo);
  }

  /** Botao na frente do rosto de alguem fica quase transparente. */
  private tapaRosto(b: BotaoDeToque) {
    const cam = this.luta.cameras.main;
    return this.luta.lutadoras.some((l) => {
      if (l.fora) return false;
      const x = (l.x - cam.worldView.x) * cam.zoom;
      const y = (CHAO - l.y - l.p.altura * 0.86 - cam.worldView.y) * cam.zoom;
      return Math.hypot(x - b.x, y - b.y) < b.raio + 72;
    });
  }

  /** O rosto treme quando ela apanha e esquenta quando a vida acaba. */
  private mexeRetratos(dt: number) {
    this.luta.lutadoras.forEach((l, i) => {
      const r = this.retratos[i];
      if (l.borrada) this.borraRetrato(i);
      if (l.vida < r.vida) r.treme = 1;
      r.vida = l.vida;
      r.treme = Math.max(0, r.treme - dt * 0.004);
      r.g.setPosition(r.x + Math.sin(r.treme * 40) * r.treme * 7, 60).setAngle(Math.sin(r.treme * 31) * r.treme * 6);
      if (!this.luta.acabou) r.rosto?.setTint(r.treme > 0.5 ? 0xff9a9a : l.vida / l.p.vida <= 0.25 ? 0xffb8b0 : 0xffffff);
    });
  }

  /** Vida e mana, inclinadas para o meio. Conta como se fosse a da esquerda; a outra e o espelho. */
  private barra(l: Lutadora, i: number) {
    const w = this.scale.width;
    const g = this.barras;
    const X = (u: number) => (i ? w - u : u);
    // de/ate na linha de cima; embaixo recua `queda`, dos dois lados.
    const faixa = (de: number, ate: number, y: number, alto: number, cor: number, alfa = 1, k = 0.5) => {
      if (ate - de < 1) return;
      const q = alto * k;
      g.fillStyle(cor, alfa).fillPoints([{ x: X(de), y }, { x: X(ate), y }, { x: X(ate - q), y: y + alto }, { x: X(de - q), y: y + alto }], true);
    };
    const [de, ate] = [122, w / 2 - 62];
    const v = l.vida / l.p.vida;
    faixa(de - 4, ate + 10, 12, 44, 0x150a1e);
    faixa(de, ate + 5, 15, 38, 0xfff6df);
    faixa(de + 2, ate, 18, 32, 0x3b0a24);
    // Esvazia da borda para o centro, como no fliperama.
    const inicio = (parte: number) => ate - (ate - de - 2) * parte;
    faixa(inicio(this.rastro[i]), ate, 18, 32, 0xffffff);
    const [claro, cor, escuro] = v > 0.5 ? [0xc6ff8a, 0x5fd94a, 0x2f9e3f] : v > 0.25 ? [0xfff0a0, 0xffc21f, 0xd98200] : [0xffa08a, 0xff3b3b, 0xb0102c];
    const p = inicio(v);
    faixa(p, ate, 18, 32, cor);
    if (ate - p > 20) {
      faixa(p - 1, ate - 1, 20, 7, claro);
      faixa(p - 11, ate - 11, 40, 10, escuro);
    }
    for (const q of [0.25, 0.5, 0.75]) faixa(inicio(q) - 1.5, inicio(q) + 1.5, 18, 32, 0x150a1e, 0.45);
    // Rounds ganhos: uma bolinha por round, do lado do relogio.
    if (this.luta.versus && !this.luta.chefe) for (let r = 0; r < ROUNDS.vence; r++) {
      const x = X(w / 2 - 84 - r * 36);
      g.fillStyle(0x150a1e).fillCircle(x, 73, 16).fillStyle(0xfff6df).fillCircle(x, 73, 13).fillStyle(r < this.luta.rounds[i] ? 0xffd23f : 0x4a3a5c).fillCircle(x, 73, 10);
    }
    if (!l.p.mana) return;
    // Mana em dois niveis: metade = nivel 1, cheia = nivel 2.
    const [m0, larg] = [122, 156];
    faixa(m0 - 8, m0 + larg * 2 + 14, 86, 24, 0x150a1e);
    for (const nivel of [0, 1]) {
      const parte = Math.max(0, Math.min(1, l.barra / 50 - nivel));
      const a = m0 + nivel * (larg + 6);
      const [c, brilho] = parte < 1 ? [0x2f7fd6, 0x6fb4ff] : nivel ? [0xffd23f, 0xfff6c8] : [0x4de3ff, 0xd8fbff];
      faixa(a, a + larg, 90, 16, 0x24365e);
      faixa(a, a + larg * parte, 90, 16, c);
      if (parte > 0.05) faixa(a - 1, a - 1 + larg * parte, 92, 4, brilho);
    }
  }
}
