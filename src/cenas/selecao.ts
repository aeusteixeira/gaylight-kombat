import { type GameObjects, Scene } from 'phaser';
import { carregaFolha, imagemDoEfeito, peca } from '../arte/folhas';
import { iconeDaForma, iconeDaMana } from '../arte/icones';
import { CENARIOS, type Cenario, type IdDoCenario, casaDe } from '../config/cenarios';
import { FICHAS } from '../config/fichas';
import { HISTORIAS, progresso } from '../config/historias';
import { PERSONAGENS, type Personagem } from '../config/personagens';
import { carregaImagem, chaveDe } from './cinema';
import { poeMusica } from '../som/musicas';
import { acordaSom, toca } from '../som/som';

export type Id = keyof typeof PERSONAGENS;
const IDS = (Object.keys(PERSONAGENS) as Id[]).filter((id) => import.meta.env.DEV || location.search.includes('obra') || !(PERSONAGENS[id] as Personagem).emObra);
const FUNDOS = Object.keys(CENARIOS) as IdDoCenario[];
const FONTE = '"Press Start 2P"';
const temToque = () => matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
const ROSTO = { x: 0.5, y: 0.28, lado: 0.62 }; // onde fica a cara na carta, em fracao dela

/** Com quem jogar, contra quem (so no versus) e onde. A escolhida aparece grande, com a ficha dos golpes. */
export class Selecao extends Scene {
  private cartas: { id: Id; g: GameObjects.Container; borda: GameObjects.Graphics; img: GameObjects.Image }[] = [];
  private lugares: { g: GameObjects.Container; borda: GameObjects.Graphics; img: GameObjects.Image }[] = [];
  private foco = 0;
  private quem: Id | null = null; // ja escolhida: esta no passo seguinte
  private ela: Id | null = null; // a oponente do versus
  private ficha: GameObjects.Container | null = null; // refeita a cada troca de foco
  private vista: { img: GameObjects.Image; anda: number }[] = []; // o cenario em foco, em camadas, na tela toda
  private placa: { t: GameObjects.Text; x: number; y: number } | null = null;
  private palco!: GameObjects.Container;
  private olho = 0;
  private botao!: GameObjects.Text;
  private zero: GameObjects.Text | null = null; // recomecar a historia

  constructor() {
    super('selecao');
  }

  /** Chamado pelo menu antes de abrir. */
  prepara(jogo: 'historia' | 'versus' | 'treino') {
    this.registry.set('jogo', jogo);
    this.quem = this.ela = null;
  }

  private get versus() {
    return this.registry.get('jogo') === 'versus';
  }

  /** Modo historia: aqui so se diz quem voce e. */
  private get historia() {
    return this.registry.get('jogo') === 'historia';
  }

  /** Passo da oponente: a tela espelha. */
  private get contra() {
    return this.versus && !!this.quem && !this.ela;
  }

  preload() {
    IDS.forEach((id) => {
      carregaFolha(this, id);
      carregaImagem(this, `cartas/${id}`);
    });
    for (const f of FUNDOS) carregaImagem(this, `miniaturas/${f}`);
    carregaImagem(this, 'menu/rua');
    for (const n of ['papa', 'ratos', 'abraco', 'puxa', 'pangare', 'duelo', 'metrao', 'malva', 'vcoisas', 'vlugar', 'vmonstro', 'vninja', 'bearbie-coisas']) carregaImagem(this, `pecas/${n}`);
  }

  create() {
    poeMusica('menu');
    this.input.on('pointerup', acordaSom); // o navegador so deixa tocar depois do primeiro toque, em qualquer lugar
    this.input.keyboard?.on('keydown', acordaSom);
    this.cartas = [];
    this.lugares = [];
    this.vista = [];
    this.ficha = null;
    this.palco = this.add.container(0, 0);
    const refaz = () => this.scene.restart();
    this.scale.on('resize', refaz);
    this.events.once('shutdown', () => {
      this.scale.off('resize', refaz);
      this.load.off('complete', this.mostraVista, this);
    });
    if (this.quem && !this.contra) this.passoDoLugar(this.quem);
    else this.passoDaPersonagem();
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      acordaSom();
      const passo = ({ ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 } as Record<string, number>)[e.code];
      if (passo) this.anda(passo);
      else if (e.repeat) return;
      else if (['Enter', 'Space', 'KeyF'].includes(e.code)) this.confirma();
      else if (['Escape', 'Backspace'].includes(e.code)) this.volta();
    });
  }

  private letra(x: number, y: number, s: string, tam: number, cor = '#ffffff', borda = 8) {
    return this.add.text(x, y, s, { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, stroke: '#150a1e', strokeThickness: borda });
  }

  private botaoVolta() {
    this.letra(8, 0, '< VOLTAR', 17, '#ffd23f').setPadding(18, 18).setInteractive().on('pointerup', () => this.volta());
  }

  private botaoGrande(x: number, y: number, rotulo: string) {
    const b = this.add.text(x, y, rotulo, { fontFamily: FONTE, fontSize: '26px', color: '#150a1e', backgroundColor: '#ffd23f', padding: { x: 30, y: 20 } }).setOrigin(0.5).setInteractive();
    b.on('pointerup', () => this.confirma());
    this.tweens.add({ targets: b, scale: 1.05, duration: 460, yoyo: true, repeat: -1 });
    return b;
  }

  /** Mouse em cima ja mostra; com o dedo, o primeiro toque mostra e o segundo escolhe. */
  private liga(g: GameObjects.Container, i: number) {
    g.setInteractive();
    g.on('pointerover', (p: { wasTouch: boolean }) => !p.wasTouch && this.poeFoco(i));
    g.on('pointerup', () => {
      acordaSom();
      if (i === this.foco) this.confirma();
      else this.poeFoco(i);
    });
  }

  private anda(d: number) {
    const n = this.cartas.length || this.lugares.length;
    let i = (this.foco + d + n) % n;
    if (this.cartas.length && this.ocupada(IDS[i])) i = (i + d + n) % n;
    this.poeFoco(i);
  }

  private poeFoco(i: number) {
    if (i === this.foco || (this.cartas.length && this.ocupada(IDS[i]))) return;
    this.foco = i;
    toca('tapinha');
    if (this.cartas.length) this.mostraFicha();
    else this.mostraLugar();
  }

  private confirma() {
    if (this.historia) this.comecaHistoria(IDS[this.foco]);
    else if (this.cartas.length) this.marca(IDS[this.foco]);
    else this.escolhe(this.quem!, FUNDOS[this.foco]);
  }

  // ---------- com quem

  private passoDaPersonagem() {
    const { width: w, height: h } = this.scale;
    const { contra } = this;
    this.foco = Math.max(0, IDS.indexOf(this.registry.get(contra ? 'ela' : 'eu') as Id));
    if (this.ocupada(IDS[this.foco])) this.foco = (this.foco + 1) % IDS.length;
    const rua = this.add.image(w / 2, h / 2, chaveDe('menu/rua'));
    rua.setScale(Math.max(w / rua.width, h / rua.height));
    this.add.rectangle(w / 2, h / 2, w, h, 0x120818, 0.8);
    const [x0, largo] = [contra ? 34 : 540, w - 574];
    const cada = Math.min(132, largo / IDS.length);
    const lado = cada - 14;
    IDS.forEach((id, i) => {
      const borda = this.add.graphics();
      const chave = chaveDe(`cartas/${id}`);
      const img = this.add.image(0, 0, chave).setOrigin(ROSTO.x, ROSTO.y);
      const corte = img.width * ROSTO.lado;
      img.setCrop(img.width * ROSTO.x - corte / 2, img.height * ROSTO.y - corte / 2, corte, corte);
      img.setScale(lado / corte);
      const g = this.add.container(x0 + cada * (i + 0.5), h - 72, [img, borda]).setSize(cada, lado + 12);
      if (this.ocupada(id)) g.setAlpha(0.5).add(this.letra(0, 0, 'VOCÊ', 18, '#ffd23f').setOrigin(0.5).setAngle(-10));
      this.liga(g, i);
      this.cartas.push({ id, g, borda, img });
    });
    this.letra(x0 + largo / 2, 32, contra ? 'VAI BATER EM QUEM?' : this.historia ? 'QUEM É VOCÊ?' : this.versus ? 'ESCOLHE A SUA' : 'QUEM VAI PRO TAPA?', 24, '#ffd23f').setStroke('#d81e5b', 9).setOrigin(0.5);
    this.botao = this.botaoGrande(contra ? w - 272 : 272, h - 52, contra ? 'É ELA!' : 'SOU EU!').setDepth(5);
    this.zero = this.historia ? this.add.text(272, h - 134, 'RECOMEÇAR', { fontFamily: FONTE, fontSize: '20px', color: '#ffffff', backgroundColor: '#3a1450', padding: { x: 30, y: 17 } }).setOrigin(0.5).setDepth(5).setInteractive().on('pointerup', () => {
      progresso.grava(IDS[this.foco], 0);
      this.comecaHistoria(IDS[this.foco]);
    }) : null;
    this.mostraFicha();
    this.botaoVolta();
  }

  /** A arte grande de um lado; do outro, nome, frase e o que cada golpe faz. */
  private mostraFicha() {
    const { width: w } = this.scale;
    const { contra } = this;
    const id = IDS[this.foco];
    const p: Personagem = PERSONAGENS[id];
    const f = FICHAS[id];
    this.cartas.forEach((c, i) => {
      const eu = i === this.foco;
      const m = (c.g.width - 14) / 2;
      c.borda.clear().lineStyle(eu ? 8 : 4, eu ? 0xffd23f : PERSONAGENS[c.id].cor, eu ? 1 : 0.7).strokeRect(-m, -m, m * 2, m * 2);
      c.img.setTint(eu ? 0xffffff : 0x9a90ac);
      c.g.setScale(eu ? 1.08 : 1);
    });
    this.ficha?.destroy();
    const g = (this.ficha = this.add.container(0, 0));
    const lado = contra ? -1 : 1;
    const ax = contra ? w - 272 : 272;
    // Faixa na cor dela, inclinada, atras da arte.
    const cor = this.add.graphics().fillStyle(p.cor, 0.34).fillPoints([{ x: ax - 330 * lado, y: 0 }, { x: ax + 236 * lado, y: 0 }, { x: ax + 150 * lado, y: 720 }, { x: ax - 330 * lado, y: 720 }], true);
    g.add(cor);
    const chave = chaveDe(`cartas/${id}`);
    if (this.textures.exists(chave)) {
      const arte = this.add.image(ax - 50 * lado, 360, chave).setDisplaySize(474, 632).setAlpha(0);
      g.add([arte, this.add.graphics().lineStyle(7, p.cor, 1).strokeRoundedRect(ax - 237, 44, 474, 632, 20)]);
      this.tweens.add({ targets: arte, x: ax, alpha: 1, duration: 170, ease: 'Cubic.Out' });
    }
    const [x0, largo] = [contra ? 34 : 540, w - 574];
    const k = Math.min(1.24, largo / 706);
    const nome = this.letra(x0, 62, p.nome, 44, '#ffffff', 12);
    const frase = this.letra(x0, 118, f.frase, 15 * k, '#ffe9a8', 6).setWordWrapWidth(largo).setLineSpacing(8);
    g.add([nome, frase]);
    if (this.historia) return this.mostraCaminho(id, g, x0, largo, k);
    const teclas = temToque() ? null : ['R', 'T', 'E', '1', '2', '3'];
    const nomes = [...(p.especiais ?? []).map((e) => e.nome), ...(p.mana ?? []).map((m) => m.nome), p.forma?.nome ?? p.frota?.nome ?? ''];
    nomes.forEach((s, i) => {
      // Especiais na coluna da esquerda, mana e supremo na da direita.
      const x = x0 + (i > 2 ? largo / 2 + 8 : 0);
      const y = 214 + (i % 3) * 118;
      const r = 40;
      const tinta = i < 3 ? p.cor : [0x4de3ff, 0xffd23f, 0xff5a8a][i - 3];
      const caixa = this.add.graphics().fillStyle(0x150a1e, 0.72).fillRoundedRect(x, y - 50, largo / 2 - 8, 108, 14).fillStyle(tinta, 1).fillRect(x, y - 36, 5, 80);
      g.add([caixa, this.icone(p, i, x + 56, y + 3, r)]);
      const titulo = this.letra(x + 106, y - 38, s, 17 * k, '#ffffff', 5);
      const conta = this.letra(x + 106, y - 38 + 27 * k, f.golpes[i], 12 * k, '#d9cbe6', 0).setWordWrapWidth(largo / 2 - 128).setLineSpacing(6);
      g.add([titulo, conta]);
      if (teclas) g.add(this.letra(x + 24, y + 28, teclas[i], 18, '#ffd23f', 7).setOrigin(0.5));
    });
    const x = x0 + largo / 2;
    const faixa = this.add.graphics().fillStyle(0x7a0c22, 0.9).fillRect(x0, 530, largo, 40);
    const fatal = this.letra(x, 551, p.fatality ? `FATALITY: ${f.fatality}` : 'FATALITY EM BREVE', 16 * Math.min(k, 1.1), '#ffb3c0', 5).setOrigin(0.5);
    g.add([faixa, fatal]);
    for (const [i, o] of [nome, frase].entries()) {
      o.x -= 30 * lado;
      this.tweens.add({ targets: o, x: x0, duration: 180, delay: i * 40, ease: 'Cubic.Out' });
    }
  }

  /** Modo historia: o que a voz prometeu e as rivais no caminho, com as que ja cairam riscadas. */
  private mostraCaminho(id: Id, g: GameObjects.Container, x0: number, largo: number, k: number) {
    const h = HISTORIAS[id];
    const n = progresso.le(id);
    this.botao.setText(!h ? 'EM BREVE' : n ? 'CONTINUAR' : 'SOU EU!').setAlpha(h ? 1 : 0.6);
    this.zero?.setVisible(!!h && n > 0);
    const caixa = (y: number, alto: number) => g.add(this.add.graphics().fillStyle(0x150a1e, 0.72).fillRoundedRect(x0, y, largo, alto, 14).fillStyle(PERSONAGENS[id].cor).fillRect(x0, y + 14, 5, alto - 28));
    if (!h) {
      caixa(230, 150);
      g.add(this.letra(x0 + 30, 262, 'ELA AINDA TÁ CAINDO DO PORTAL.', 20 * k, '#ffd23f', 6).setWordWrapWidth(largo - 60));
      g.add(this.letra(x0 + 30, 316, 'A história dela vem logo. Por enquanto, vai de Matilda.', 14 * k, '#e8dcf4', 4).setWordWrapWidth(largo - 60).setLineSpacing(10));
      return;
    }
    caixa(200, 128);
    g.add(this.letra(x0 + 30, 220, 'A VOZ TE PROMETEU:', 15 * k, '#d9cbe6', 4));
    g.add(this.letra(x0 + 30, 254, h.promessa, 25 * k, '#ffd23f', 8).setWordWrapWidth(largo - 60).setLineSpacing(8));
    caixa(348, 196);
    g.add(this.letra(x0 + 30, 366, 'É SÓ PASSAR POR ELAS:', 15 * k, '#d9cbe6', 4));
    const cada = (largo - 40) / h.capitulos.length;
    h.capitulos.forEach((c, i) => {
      const x = x0 + 20 + cada * (i + 0.5);
      if (c.ela === 'thaluxo') { // surpresa: so um ponto de interrogacao
        const m = Math.min(96, cada - 14) / 2;
        const agora = n > i;
        g.add([this.add.graphics().fillStyle(0x150a1e).fillRect(x - m, 456 - m, m * 2, m * 2).lineStyle(agora ? 6 : 3, agora ? 0xffd23f : 0xffffff, agora ? 1 : 0.4).strokeRect(x - m, 456 - m, m * 2, m * 2), this.letra(x + 2, 458, '?', 34 * k, '#ffd23f', 6).setOrigin(0.5), this.letra(x, 522, 'QUEM?', 11 * k, agora ? '#ffd23f' : '#ffffff', 4).setOrigin(0.5)]);
        return;
      }
      const chave = chaveDe(`cartas/${c.ela}`);
      const img = this.add.image(x, 456, chave).setOrigin(ROSTO.x, ROSTO.y);
      const corte = img.width * ROSTO.lado;
      const lado = Math.min(96, cada - 14);
      img.setCrop(img.width * ROSTO.x - corte / 2, img.height * ROSTO.y - corte / 2, corte, corte).setScale(lado / corte);
      const caiu = n > i + 1;
      const vez = Math.max(1, n) === i + 1;
      if (caiu) img.setTint(0x5a5068);
      const m = this.add.graphics().lineStyle(vez ? 6 : 3, vez ? 0xffd23f : 0xffffff, vez ? 1 : 0.4).strokeRect(x - lado / 2, 456 - lado / 2, lado, lado);
      if (caiu) m.lineStyle(8, 0xff3b3b).lineBetween(x - lado * 0.36, 456 - lado * 0.36, x + lado * 0.36, 456 + lado * 0.36).lineBetween(x + lado * 0.36, 456 - lado * 0.36, x - lado * 0.36, 456 + lado * 0.36);
      g.add([img, m, this.letra(x, 522, PERSONAGENS[c.ela].nome, 11 * k, vez ? '#ffd23f' : '#ffffff', 4).setOrigin(0.5)]);
    });
  }

  private comecaHistoria(id: Id, parte = progresso.le(id)) {
    acordaSom();
    if (!HISTORIAS[id]) return void toca('defesa');
    this.quem = this.ela = null;
    this.registry.set('eu', id);
    this.registry.set('parte', parte);
    toca('pancada');
    this.scene.start('luta', { revanche: false });
  }

  private icone(p: Personagem, i: number, x: number, y: number, r: number) {
    if (i < 3) {
      const disco = this.add.graphics().fillStyle(p.cor, 0.3).fillCircle(0, 0, r).lineStyle(4, p.cor, 1).strokeCircle(0, 0, r);
      const { icone, efeito } = p.especiais![i];
      const img = this.add.image(0, 0, ...((icone && peca(this, ...icone)) ?? imagemDoEfeito(this, p.id, `${efeito}3`)));
      return this.add.container(x, y, [disco, img.setScale((r * 1.6) / Math.max(img.width, img.height * 1.1))]);
    }
    if (i < 5) {
      const cor = i === 4 ? 0xffd23f : 0x4de3ff;
      const disco = this.add.graphics().fillStyle(cor, 0.35).fillCircle(0, 0, r).lineStyle(4, cor, 1).strokeCircle(0, 0, r);
      return this.add.container(x, y, [disco, iconeDaMana(this, p.mana![i - 3].icone, r).setY(r * 0.18)]);
    }
    const [disco, img] = iconeDaForma(this, p.forma?.tipo ?? p.selo ?? 'taxi');
    return this.add.container(x, y, img ? [disco, img] : [disco]).setScale(r / 54);
  }

  /** No passo da oponente, quem voce escolheu nao vale. */
  private ocupada(id: Id) {
    return this.contra && this.quem === id;
  }

  private marca(id: Id) {
    if (this.ocupada(id)) return;
    if (this.contra) this.ela = id;
    else this.quem = id;
    toca('pancada');
    this.scene.restart();
  }

  /** Um passo para tras; do primeiro, volta para o menu. */
  private volta() {
    toca('menu');
    if (this.ela) this.ela = null;
    else if (this.quem) this.quem = null;
    else return void this.scene.start('menu');
    this.scene.restart();
  }

  // ---------- onde

  private passoDoLugar(quem: Id) {
    const { width: w, height: h } = this.scale;
    this.foco = FUNDOS.indexOf(casaDe(this.ela ?? quem)); // no versus, a briga e na casa dela
    const sombra = this.add.graphics();
    for (let i = 0; i < 24; i++) sombra.fillStyle(0x0b0612, 0.09).fillRect(0, h - 330 + i * 10, w, 330).fillRect(0, 0, w, 150 - i * 6);
    const cada = Math.min(206, (w - 40) / FUNDOS.length);
    const largo = cada - 14;
    const alto = (largo * 9) / 16;
    FUNDOS.forEach((f, i) => {
      const borda = this.add.graphics();
      const img = this.add.image(0, 0, chaveDe(`miniaturas/${f}`));
      const k = Math.max(largo / img.width, alto / img.height);
      img.setScale(k).setCrop((img.width - largo / k) / 2, (img.height - alto / k) / 2, largo / k, alto / k);
      const g = this.add.container(w / 2 + (i - (FUNDOS.length - 1) / 2) * cada, h - 78, [img, borda]).setSize(cada, alto + 20);
      if (casaDe(this.ela ?? quem) === f) g.add(this.letra(0, -alto / 2 - 4, this.ela ? 'CASA DELA' : 'SUA CASA', 11, '#ffd23f', 6).setOrigin(0.5));
      this.liga(g, i);
      this.lugares.push({ g, borda, img });
    });
    // Quem vai brigar, no canto de cima.
    const rosto = (id: Id, x: number, vira: boolean) => {
      const chave = chaveDe(`cartas/${id}`);
      if (!this.textures.exists(chave)) return;
      const img = this.add.image(x, 84, chave).setOrigin(ROSTO.x, ROSTO.y).setFlipX(vira);
      const c = img.width * ROSTO.lado;
      img.setCrop(img.width * ROSTO.x - c / 2, img.height * ROSTO.y - c / 2, c, c).setScale(116 / c);
      this.add.graphics().lineStyle(6, PERSONAGENS[id].cor).strokeRect(x - 58, 26, 116, 116);
    };
    rosto(quem, this.ela ? w - 268 : w - 92, false);
    if (this.ela) {
      rosto(this.ela, w - 92, true);
      this.letra(w - 180, 84, 'X', 36, '#ff4d8d', 12).setOrigin(0.5);
    }
    this.letra(w / 2, 44, 'ONDE VAI SER O BARRACO?', 26, '#ffd23f').setStroke('#d81e5b', 9).setOrigin(0.5);
    this.botaoGrande(w - 150, h - 208, 'BORA!').setDepth(5);
    this.botaoVolta();
    this.load.on('complete', this.mostraVista, this);
    this.mostraLugar();
  }

  private mostraLugar() {
    const h = this.scale.height;
    const f = FUNDOS[this.foco];
    const c: Cenario = CENARIOS[f];
    this.lugares.forEach((l, i) => {
      const eu = i === this.foco;
      const [lw, la] = [l.g.width - 14, ((l.g.width - 14) * 9) / 16];
      l.borda.clear().lineStyle(eu ? 8 : 4, eu ? 0xffd23f : 0xffffff, eu ? 1 : 0.35).strokeRect(-lw / 2, -la / 2, lw, la);
      l.img.setTint(eu ? 0xffffff : 0x8d84a0);
      l.g.setScale(eu ? 1.07 : 1);
    });
    this.ficha?.destroy();
    this.ficha = this.add.container(34, 0, [this.letra(0, h - 238, c.nome, 38, '#ffffff', 12), this.letra(0, h - 182, c.sobre, 17, '#ffe9a8', 7)]);
    this.ficha.x = 0;
    this.tweens.add({ targets: this.ficha, x: 34, duration: 180, ease: 'Cubic.Out' });
    for (const n of ['longe', 'meio', ...(c.vitrine ? ['gente'] : [])]) carregaImagem(this, `mapas/${f}-${n}`);
    this.load.start();
    this.mostraVista();
  }

  /** O cenario na tela toda, com profundidade. Enquanto as camadas nao chegam, a miniatura segura o lugar. */
  private mostraVista() {
    const f = FUNDOS[this.foco];
    const camadas = ['longe', 'meio', ...((CENARIOS[f] as Cenario).vitrine ? ['gente'] : [])].map((n) => chaveDe(`mapas/${f}-${n}`));
    const prontas = camadas.every((c) => this.textures.exists(c));
    const nomes = prontas ? camadas : [chaveDe(`miniaturas/${f}`)];
    if (this.vista.length === nomes.length && this.vista[0].img.texture.key === nomes[0]) return;
    this.palco.removeAll(true);
    this.vista = nomes.map((n, i) => ({ img: this.add.image(0, 0, n), anda: i ? 46 : 14 }));
    this.palco.add(this.vista.map((v) => v.img));
    // O letreiro do lugar e escrito por codigo, preso na camada do fundo.
    const { placa } = CENARIOS[f] as Cenario;
    this.placa = placa ? { t: this.letra(0, 0, placa.nome, placa.tam * 1.15, placa.cor, 0).setOrigin(0.5), x: placa.x, y: placa.y } : null;
    if (this.placa) this.palco.addAt(this.placa.t, 1);
  }

  escolhe(id: Id, fundo: IdDoCenario = 'bar') {
    acordaSom();
    if (this.ela) this.registry.set('ela', this.ela);
    this.quem = this.ela = null;
    this.registry.set('eu', id);
    this.registry.set('fundo', fundo);
    toca('pancada');
    this.scene.start('luta', { revanche: false });
  }

  update(t: number, dt: number) {
    if (!this.vista.length) return;
    const { width: w, height: h } = this.scale;
    const { x } = this.input.activePointer;
    // Passeia sozinha de um lado para o outro e segue o mouse.
    this.olho += ((x ? x / w - 0.5 : 0) + Math.sin(t * 0.0006) * 0.6 - this.olho) * (1 - 0.95 ** (dt / 16.7));
    for (const { img, anda } of this.vista) img.setScale(Math.max(w / img.width, h / img.height) * 1.09).setPosition(w / 2 - this.olho * anda, h / 2 - 14);
    const { img } = this.vista[0];
    this.placa?.t.setPosition(img.x + (this.placa.x - 0.5) * img.displayWidth, img.y + (this.placa.y - 0.5) * img.displayHeight);
  }
}
