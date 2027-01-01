import type { GameObjects, Scene } from 'phaser';
import { carregaImagem, chaveDe } from '../cenas/cinema';
import { CENARIOS, type Cenario, type IdDoCenario } from '../config/cenarios';
import { Ambiente } from '../som/ambiente';
import { COMPASSO, toca } from '../som/som';
import { Bearbie, carregaBearbie } from './bearbie';
import { BOTECO } from './boteco';

const PISO = 508; // onde a parede encontra o chao, igual em todos
const ARCO_IRIS = [0xff4d6d, 0xffb52e, 0xfff066, 0x4fdc8a, 0x4aa8ff, 0xc77dff];
type Emissor = GameObjects.Particles.ParticleEmitter;

/** Uma casa da folha de 4 por 4. */
function casa(cena: Scene, folha: string, n: number) {
  const chave = chaveDe(`pecas/${folha}`);
  if (!cena.textures.exists(chave)) return null;
  const t = cena.textures.get(chave);
  const { width, height } = t.getSourceImage();
  if (!t.has(`c${n}`)) t.add(`c${n}`, 0, ((n % 4) * width) / 4, (Math.floor(n / 4) * height) / 4, width / 4, height / 4);
  return cena.add.image(0, 0, chave, `c${n}`).setOrigin(0.5, 1);
}

/** Quem assiste no salao e o pessoal do bar. */
const GENTE_DE: Partial<Record<IdDoCenario, string>> = { sinuca: 'bar' };

export function carregaFundo(cena: Scene, id: IdDoCenario) {
  for (const n of ['quebra', 'frente']) carregaImagem(cena, `pecas/${n}`);
  if ((CENARIOS[id] as Cenario).placa) carregaImagem(cena, `placas/${id}`);
  if (id === 'bar') for (const n of ['retrato', 'lousa']) carregaImagem(cena, `placas/bar-${n}`);
  if (id === 'sede') carregaImagem(cena, 'pecas/taxi');
  if (id === 'bearbie') carregaBearbie(cena);
  if ((CENARIOS[id] as Cenario).passantes) carregaImagem(cena, 'pecas/gente');
  for (const camada of ['longe', 'meio']) carregaImagem(cena, `mapas/${id}-${camada}`);
  for (let i = 1; i <= 4; i++) carregaImagem(cena, `plateia/${GENTE_DE[id] ?? id}${i}`);
}

/** Cenario da luta: o fundo, a plateia que pula e o que se mexe em volta. */
export class Fundo {
  private c: Cenario;
  private gente: { img: GameObjects.Image; pulo: number }[] = [];
  private luzes: { img: GameObjects.Image; base: number }[] = [];
  private brasa: Emissor | null = null;
  private chuva: Emissor | null = null;
  private aoGolpe: () => void = () => {}; // o que muda no lugar a cada golpe forte
  private telas: GameObjects.Image[] = []; // as duas camadas do lugar
  private casaDasUrsas: Bearbie | null = null;
  private taxis: { img: GameObjects.Image; x: number; anda: number }[] = [];
  private graus: { n: number; numero: GameObjects.Text; onde: GameObjects.Text } | null = null;
  private grito: GameObjects.Text | null = null;
  private compasso = -1;
  private susto = 0;
  private antes = 0;
  private distantes: { o: { x: number }; x: number }[] = []; // andam menos que a camera
  private frente: { img: GameObjects.Image; x: number }[] = []; // andam mais que ela
  private quebraveis: { img: GameObjects.Image; x: number; casa: number; grito: string; inteiro: boolean; k: number; pulo: number; q: Cenario['quebra'][number] }[] = [];
  private lascas!: Emissor;
  private passantes: { img: GameObjects.Image; x: number; quem: number; anda: number; perto: number; passo: number }[] = [];
  /** Avisa a luta que algo foi para o chao. */
  aoQuebrar: (x: number, grito: string) => void = () => {};
  private ambiente: Ambiente;

  constructor(private cena: Scene, id: IdDoCenario) {
    const [longe, chave] = ['longe', 'meio'].map((n) => chaveDe(`mapas/${id}-${n}`));
    const pronto = cena.textures.exists(chave) && cena.textures.exists(longe);
    this.c = CENARIOS[id];
    this.ambiente = new Ambiente(id);
    const [afasta, volta] = [() => this.ambiente.longe(true), () => this.ambiente.longe(false)];
    cena.events.on('pause', afasta).on('resume', volta);
    cena.events.once('shutdown', () => {
      cena.events.off('pause', afasta).off('resume', volta); // so os daqui: o Phaser tambem escuta estes
      this.ambiente.fim();
    });
    this.criaMiudos();
    if (pronto) for (const n of [longe, chave]) {
      const f = cena.add.image(0, PISO, n).setOrigin(0.5, this.c.piso!);
      f.setScale(BOTECO.largura / f.width);
      this.telas.push(f);
      if (n === longe) this.longe(f).setDepth(-2);
    }
    this.criaPassantes();
    this.criaObjetos();
    const { y, altura, x } = this.c.plateia;
    x.forEach((px, i) => {
      const nome = chaveDe(`plateia/${GENTE_DE[id] ?? id}${i + 1}`);
      if (!cena.textures.exists(nome)) return;
      const img = cena.add.image(px, y, nome).setOrigin(0.5, 1).setDepth(1);
      img.setScale(altura / img.height).setTint(0xc4bccb);
      const g = { img, pulo: 0 };
      // Cutucou, ela pula.
      img.setInteractive().on('pointerdown', () => {
        g.pulo = 1;
        toca('plateia');
      });
      this.gente.push(g);
    });
    if (this.c.vivo === 'mata') this.mata();
    if (this.c.vivo === 'bar') this.bar();
    if (this.c.vivo === 'ovo') this.ovo();
    if (this.c.vivo === 'sede') this.sede();
    if (this.c.vivo === 'sinuca') this.sinuca();
    if (this.c.vivo === 'bearbie') this.bearbie();
    if (this.c.vivo === 'calcadao') this.calcadao((BOTECO.largura * cena.textures.get(chave).getSourceImage().height) / cena.textures.get(chave).getSourceImage().width);
  }

  /** Round final: a luz do lugar muda, a plateia chega mais perto e o tempo vira. */
  anoitece() {
    const { cena } = this;
    // [camada de longe, camada de perto]
    const [la, ca] = ({ mata: [0x7f96cc, 0x93a6cc], bar: [0x8a6ab0, 0xb48cc0], bearbie: [0xd0b4ec, 0xe4ccf0], calcadao: [0xff9a5e, 0xe8a48c], ovo: [0xff8f8f, 0xf0b0b4], sede: [0x7a80c8, 0xb0b4e0], sinuca: [0x8f8ad8, 0xc0b0e0] } as const)[this.c.vivo ?? 'bar'];
    const mistura = (a: number, b: number, v: number) => [16, 8, 0].reduce((cor, d) => cor | (Math.round(((a >> d) & 255) + (((b >> d) & 255) - ((a >> d) & 255)) * v) << d), 0);
    const plateia = this.gente.map((g) => g.img.scale);
    const luz = { v: 0 };
    cena.tweens.add({ targets: luz, v: 1, duration: 2600, ease: 'Sine.InOut', onUpdate: () => {
      this.telas.forEach((f, i) => f.setTint(mistura(0xffffff, i ? ca : la, luz.v)));
      for (const p of this.passantes) p.img.setTint(mistura(0xffffff, ca, luz.v));
      this.gente.forEach((g, i) => g.img.setTint(mistura(0xc4bccb, 0xffffff, luz.v)).setScale(plateia[i] * (1 + 0.14 * luz.v)));
    } });
    if (this.c.vivo === 'mata') {
      if (!cena.textures.exists('pingo')) cena.make.graphics({}, false).fillStyle(0xbfd8ff).fillRect(0, 0, 3, 30).generateTexture('pingo', 3, 30).destroy();
      cena.add.particles(0, -40, 'pingo', { x: { min: -780, max: 920 }, speedY: { min: 1000, max: 1300 }, speedX: -150, rotate: 7, lifespan: 720, frequency: 16, quantity: 2, alpha: { min: 0.2, max: 0.5 }, scaleY: { min: 0.7, max: 1.3 } }).setDepth(24);
    } else if (this.chuva) cena.time.addEvent({ delay: 700, loop: true, callback: () => this.chuva!.explode(1) });
  }

  /** A luta foi para outro lugar: some a plateia e, com `tudo`, o que quebra e o que passa na frente. */
  esvazia(tudo = false) {
    for (const g of this.gente) g.img.setVisible(false);
    this.casaDasUrsas?.esvazia();
    if (!tudo) return;
    for (const f of this.frente) f.img.setVisible(false);
    for (const e of this.quebraveis) {
      e.img.setVisible(false).disableInteractive();
      e.inteiro = false;
    }
  }

  /** Marca como distante: acompanha a camera quase toda, e por isso parece longe. */
  private longe<T extends { x: number }>(o: T) {
    this.distantes.push({ o, x: o.x });
    return o;
  }

  /** O que quebra, atras delas, e o que passa rente a camera, abaixo dos pes. */
  private criaObjetos() {
    const { cena } = this;
    for (const q of this.c.quebra) {
      const img = casa(cena, q.folha ?? 'quebra', q.casa);
      if (!img) continue;
      const k = q.altura / img.height;
      img.setPosition(q.x, 556).setScale(k).setDepth(5).setInteractive();
      if (q.par !== undefined) casa(cena, q.folha ?? 'quebra', q.par)?.destroy(); // so para criar o quadro
      const e = { img, x: q.x, casa: q.casa, grito: q.grito, inteiro: true, k, pulo: 0, q };
      img.on('pointerdown', () => this.quebra(e));
      this.quebraveis.push(e);
    }
    const tem = this.c.frente.length;
    this.c.frente.forEach((n, i) => {
      const img = casa(cena, this.c.frenteDe ?? 'frente', n);
      if (!img) return;
      const x = tem > 2 ? (i - (tem - 1) / 2) * 400 : i ? 390 : -390;
      this.frente.push({ img: img.setPosition(x, 736).setScale(128 / img.height).setDepth(27).setTint(this.c.frenteDe ? 0xc2b0c6 : 0x8a7a9c), x });
    });
    this.lascas = cena.add.particles(0, 0, 'faisca', { emitting: false, gravityY: 1300, lifespan: { min: 450, max: 900 }, speed: { min: 180, max: 620 }, angle: { min: 200, max: 340 }, scale: { start: 1.7, end: 0.6 }, rotate: { min: 0, max: 360 }, tint: ARCO_IRIS, maxAliveParticles: 50 }).setDepth(12);
  }

  /** Pedestres em tres distancias, entre a rua do fundo e as lojas: quanto mais longe, menor, mais alto e mais devagar. */
  private criaPassantes() {
    const n = this.c.passantes ?? 0;
    for (let i = 0; i < n; i++) {
      const perto = [0.28, 0.62, 1][i % 3];
      const quem = (i * 3 + Math.floor(i / 4)) % 4;
      const img = casa(this.cena, 'gente', quem * 4);
      if (!img) return;
      for (let q = 1; q < 4; q++) casa(this.cena, 'gente', quem * 4 + q)!.destroy(); // so para criar os quadros
      const lado = i % 2 ? -1 : 1;
      img.setOrigin(0.5, 1).setScale((62 + 88 * perto) / img.height).setDepth(-1.9 + perto * 0.5).setFlipX(lado < 0);
      img.setTint(perto < 0.5 ? 0xc9d6ea : perto < 0.9 ? 0xe4ebf4 : 0xffffff); // o ar clareia quem esta longe
      this.passantes.push({ img, x: ((i * 397) % 900) - 450, quem, anda: lado * (0.35 + 0.6 * perto) * (0.85 + (i % 4) * 0.1), perto, passo: i });
    }
  }

  private andaGente(k: number, foco: number) {
    for (const p of this.passantes) {
      const corre = 1 + this.susto * 2.6; // levou susto com a pancada: aperta o passo
      p.x += p.anda * corre * k;
      p.passo += Math.abs(p.anda) * corre * k * (0.075 / (0.45 + 0.55 * p.perto));
      if (Math.abs(p.x) > 500) p.x = -Math.sign(p.anda) * 490; // some atras das lojas e volta do outro lado
      p.img.setFrame(`c${p.quem * 4 + (Math.floor(p.passo) % 4)}`, false, false);
      p.img.setPosition(p.x + foco * (0.62 - 0.4 * p.perto), 452 + 52 * p.perto - Math.abs(Math.sin(p.passo * Math.PI / 2)) * 3);
    }
  }

  private quebra(e: Fundo['quebraveis'][number]) {
    e.pulo = 1;
    if (!e.inteiro) return void toca('tapinha');
    e.inteiro = false;
    const quebrado = casa(this.cena, e.q.folha ?? 'quebra', e.casa + 1)!; // a casa do lado e a mesma coisa, quebrada
    e.img.setFrame(quebrado.frame.name, false, false);
    quebrado.destroy();
    const { depois } = e.q;
    if (depois !== undefined) this.cena.time.delayedCall(420, () => { casa(this.cena, e.q.folha ?? 'quebra', depois)!.destroy(); e.img.setFrame(`c${depois}`, false, false); });
    this.lascas.explode(26, e.x, 470);
    toca('quebra');
    this.aoQuebrar(e.x, e.grito);
  }

  /** Alguem bateu forte ou caiu neste ponto: leva junto o que estiver perto. */
  esbarra(x: number) {
    for (const e of this.quebraveis) if (e.inteiro && Math.abs(e.x - x) < 175) this.quebra(e);
  }

  private criaMiudos() {
    if (this.cena.textures.exists('luzinha')) return;
    const g = this.cena.make.graphics({}, false);
    g.fillStyle(0xffffff, 0.16).fillCircle(24, 24, 24).fillStyle(0xffffff, 0.3).fillCircle(24, 24, 14).fillStyle(0xffffff, 1).fillCircle(24, 24, 6).generateTexture('luzinha', 48, 48);
    g.clear().fillStyle(0xffffff, 0.1).fillCircle(24, 24, 24).fillStyle(0xffffff, 0.12).fillCircle(24, 24, 15).generateTexture('vapor', 48, 48);
    g.clear().fillStyle(0xffffff).fillEllipse(16, 18, 28, 34).fillTriangle(12, 38, 20, 38, 16, 33).fillStyle(0xd8d8e8).fillRect(15, 38, 2, 22).generateTexture('balao', 32, 60);
    g.clear().fillStyle(0xffffff).fillCircle(11, 11, 10).fillStyle(0x9a90a8).fillCircle(11, 11, 6.5).fillStyle(0xffffff).fillCircle(11, 11, 5).generateTexture('tampinha', 22, 22);
    g.clear().fillStyle(0xffffff).fillEllipse(17, 13, 32, 22).fillCircle(9, 18, 8).fillStyle(0xffb52e).fillCircle(18, 13, 7).fillStyle(0xffe08a).fillCircle(16, 11, 2.4).generateTexture('ovinho', 36, 28);
    g.clear().fillStyle(0xffffff).fillPoints(Array.from({ length: 10 }, (_, i) => ({ x: 14 + Math.sin((i * Math.PI) / 5) * (i % 2 ? 6 : 13), y: 14 - Math.cos((i * Math.PI) / 5) * (i % 2 ? 6 : 13) })), true).generateTexture('estrelinha', 28, 28);
    g.destroy();
  }

  /** Vagalumes no ar; o golpe forte atica a fogueira e derruba folha das arvores. */
  private mata() {
    const area = { x: { min: -800, max: 800 }, y: { min: 60, max: 470 } };
    this.cena.add.particles(0, 0, 'luzinha', { ...area, tint: [0xd8ff6a, 0xffe27a], lifespan: 4200, frequency: 240, speed: { min: 6, max: 26 }, scale: { min: 0.2, max: 0.45 }, alpha: { onEmit: () => 0, onUpdate: (_p: unknown, _k: string, t: number) => Math.sin(t * Math.PI) }, blendMode: 'ADD', maxAliveParticles: 20 }).setDepth(2);
    this.brasa = this.longe(this.cena.add.particles(-207, 398, 'luzinha', { tint: [0xffb52e, 0xff6a2a], lifespan: 900, frequency: 170, speedY: { min: -110, max: -40 }, speedX: { min: -22, max: 22 }, scale: { start: 0.35, end: 0 }, blendMode: 'ADD', maxAliveParticles: 40 }));
    this.chuva = this.cena.add.particles(0, -30, 'folha', { x: { min: -800, max: 800 }, emitting: false, gravityY: 70, lifespan: 3200, speedY: { min: 60, max: 170 }, speedX: { min: -60, max: 60 }, rotate: { start: 0, end: 360 }, scale: 1.2, maxAliveParticles: 40 }).setDepth(2);
  }

  /** Balada das ursas: a pista danca na batida; o golpe forte abre os leques e chove estrela. */
  private bearbie() {
    this.casaDasUrsas = new Bearbie(this.cena);
    for (let i = 0; i < 8; i++) this.luzes.push({ img: this.longe(this.cena.add.image(0, 0, 'luzinha')).setTint([0xffb0dc, 0xffe9a0, 0xd8b8ff][i % 3]).setScale(1.7).setBlendMode('ADD').setDepth(-1.6), base: 0.22 });
    this.aoGolpe = () => this.casaDasUrsas!.golpe();
    this.chuva = this.cena.add.particles(0, -30, 'estrelinha', { x: { min: -800, max: 800 }, tint: [0xff7ac8, 0xffe14a, 0xc79aff, 0xffffff], emitting: false, gravityY: 90, lifespan: 2900, speedY: { min: 90, max: 240 }, speedX: { min: -30, max: 30 }, rotate: { start: 0, end: 300 }, scale: { min: 0.6, max: 1.1 }, maxAliveParticles: 70 }).setDepth(2);
  }

  /** Acabou a luta: so a BEARBIE comemora. */
  festa() {
    this.casaDasUrsas?.festa();
  }

  /** Sol de rachar, loja com funk na porta e termometro no arco; golpe forte solta balao, esquenta e faz o locutor gritar. */
  private calcadao(altura: number) {
    const y = (f: number) => PISO + (f - this.c.piso!) * altura;
    for (const l of this.c.lojas!) this.letra((l.x - 0.5) * BOTECO.largura, y(l.y), l.tam, l.nome, l.cor);
    this.termometro(0, y(0.375));
    this.chuva = this.cena.add.particles(0, 560, 'balao', { x: { min: -800, max: 800 }, tint: ARCO_IRIS, emitting: false, gravityY: -40, lifespan: 4200, speedY: { min: -230, max: -120 }, speedX: { min: -30, max: 30 }, scale: { min: 0.8, max: 1.3 }, maxAliveParticles: 40 }).setDepth(1);
    this.grito = this.letra(0, y(0.375) + 66, 19, '', '#ffffff').setStroke('#1a0c24', 8).setDepth(2);
  }

  /** O letreiro, pendurado onde da para ler: abaixo das barras de vida. */
  private placa(id: string, altura: number) {
    const chave = chaveDe(`placas/${id}`);
    const { nome, cor, tam } = this.c.placa!;
    if (!this.cena.textures.exists(chave)) return;
    const y = 196;
    const img = this.cena.add.image(0, y, chave);
    img.setScale(altura / img.height);
    const cordas = this.cena.add.graphics();
    for (const s of [-1, 1]) cordas.fillStyle(0x150a1e).fillRect(s * img.displayWidth * 0.36 - 4, -140, 8, y + 140 - altura * 0.34).fillStyle(0xc79a3b).fillRect(s * img.displayWidth * 0.36 - 1.5, -140, 3, y + 140 - altura * 0.34);
    for (const o of [cordas, img, this.letra(0, y + 2, tam, nome, cor)]) this.longe(o).setDepth(-1.5);
  }

  /** Lousa do fiado que cresce a cada pancada, fumaca no cinzeiro da dona e chuva de tampinha. */
  private bar() {
    this.placa('bar', 98);
    // O retrato da dona e a lousa ficam ao lado do letreiro: no lugar deles na parede, os moveis tapam.
    for (const [nome, x, largo] of [['retrato', 262, 112], ['lousa', -264, 146]] as const) {
      const chave = chaveDe(`placas/bar-${nome}`);
      if (!this.cena.textures.exists(chave)) continue;
      const img = this.longe(this.cena.add.image(x, 196, chave)).setDepth(-1.6);
      img.setScale(largo / img.width);
    }
    const lousa = this.longe(this.letra(-264, 198, 12, 'FIADO\nSÓ\nAMANHÃ', '#f4f1de').setAlign('center').setLineSpacing(7)).setDepth(-1.5);
    let deve = 1987;
    this.aoGolpe = () => lousa.setText(`ELA DEVE\nR$\n${(deve += 69)}`).setColor('#ff9ec4');
    this.cena.add.particles(262, 268, 'vapor', { lifespan: 2600, frequency: 340, speedY: { min: -46, max: -22 }, speedX: { min: -8, max: 8 }, scale: { start: 0.25, end: 1.2 }, alpha: { start: 0.9, end: 0 }, maxAliveParticles: 9 });
    this.chuva = this.cena.add.particles(0, -30, 'tampinha', { x: { min: -800, max: 800 }, tint: [0xffd23f, 0xe8203c, 0x4aa8ff, 0xe8e8f0], emitting: false, gravityY: 420, lifespan: 1900, speedY: { min: 80, max: 260 }, speedX: { min: -60, max: 60 }, rotate: { start: 0, end: 720 }, scale: { min: 0.8, max: 1.2 }, maxAliveParticles: 40 }).setDepth(2);
  }

  /** Telao ao vivo: a cada golpe forte entra uma manchete e a audiencia sobe. */
  private ovo() {
    const manchete = this.longe(this.letra(0, 222, 20, 'OVO MEXIDO TV\nAO VIVO', '#fff6c8').setAlign('center').setLineSpacing(10).setStroke('#2a0838', 9)).setDepth(-1.5);
    const audiencia = this.longe(this.letra(0, 298, 13, 'AUDIÊNCIA: 1069', '#ffd23f').setStroke('#2a0838', 6)).setDepth(-1.5);
    let [gente, vez] = [1069, Math.floor(Math.random() * 7)];
    this.aoGolpe = () => {
      const { manchetes } = this.c;
      manchete.setText(manchetes![vez++ % manchetes!.length]).setScale(1.25);
      this.cena.tweens.add({ targets: manchete, scale: 1, duration: 180, ease: 'Back.Out' });
      audiencia.setText(`AUDIÊNCIA: ${(gente += 100 + Math.floor(Math.random() * 900))}`);
    };
    for (let i = 0; i < 6; i++) this.luzes.push({ img: this.cena.add.image(-700 + i * 280, 40, 'luzinha').setTint(ARCO_IRIS[i]).setScale(8).setBlendMode('ADD'), base: 0.04 });
    this.chuva = this.cena.add.particles(0, -30, 'ovinho', { x: { min: -800, max: 800 }, emitting: false, gravityY: 90, lifespan: 3000, speedY: { min: 80, max: 210 }, speedX: { min: -50, max: 50 }, rotate: { start: -90, end: 270 }, scale: { min: 0.8, max: 1.3 }, maxAliveParticles: 40 }).setDepth(2);
  }

  /** Taxi passando na avenida atras do vidro; o golpe forte manda mais um e chovem estrelas (sem buzina: a cada pancada, irritava). */
  private sede() {
    this.placa('sede', 142);
    const chave = chaveDe('pecas/taxi');
    if (this.cena.textures.exists(chave)) {
      const t = this.cena.textures.get(chave);
      const { width, height } = t.getSourceImage();
      if (!t.has('p0')) t.add('p0', 0, 0, 0, width / 4, height / 3);
      const janela = this.longe(this.cena.make.graphics({}, false).fillStyle(0xffffff).fillRect(-388, 0, 776, 412)); // so aparece pelo vidro
      const mascara = janela.createGeometryMask();
      for (const [i, anda] of [-2.2, 1.5, -1.2].entries()) {
        const img = this.cena.add.image(0, 404 - i * 13, chave, 'p0').setOrigin(0.5, 0.88).setFlipX(anda > 0).setDepth(-1.7 - i * 0.05).setMask(mascara);
        img.setScale((92 - i * 16) / img.height);
        this.taxis.push({ img, x: -400 + i * 330, anda });
      }
    }
    this.chuva = this.cena.add.particles(0, -30, 'estrelinha', { x: { min: -800, max: 800 }, tint: [0xffd23f, 0xfff0a0], emitting: false, gravityY: 100, lifespan: 2900, speedY: { min: 80, max: 220 }, speedX: { min: -30, max: 30 }, rotate: { start: 0, end: 300 }, scale: { min: 0.7, max: 1.2 }, maxAliveParticles: 40 }).setDepth(2);
  }

  /** O trem do ABC passa atras do janelao, todo aceso, de tempos em tempos. */
  private sinuca() {
    this.placa('sinuca', 142);
    const W = 1500;
    if (!this.cena.textures.exists('trem-de-longe')) {
      const g = this.cena.make.graphics({}, false);
      for (let v = 0; v < 4; v++) {
        const x = v * 375;
        g.fillStyle(0x150a1e).fillRect(x, 0, 367, 74).fillStyle(0xaab2c8).fillRect(x + 4, 4, 359, 58).fillStyle(0xd02848).fillRect(x + 4, 44, 359, 9);
        for (let j = 0; j < 7; j++) g.fillStyle(0x150a1e).fillRect(x + 14 + j * 50, 11, 38, 28).fillStyle(j % 3 === 1 ? 0xffd27a : 0xfff0b8).fillRect(x + 17 + j * 50, 14, 32, 22);
      }
      g.generateTexture('trem-de-longe', W, 74).destroy();
    }
    const k = BOTECO.largura / 1672;
    const [px, py] = [(x: number) => (x - 836) * k, (y: number) => PISO + (y - 941 * this.c.piso!) * k]; // ponto da imagem na tela
    const vidro = this.longe(this.cena.make.graphics({}, false).fillStyle(0xffffff));
    for (const [de, ate] of [[463, 629], [646, 828], [846, 1029], [1045, 1208]]) vidro.fillRect(px(de), py(272), (ate - de) * k, 253 * k); // quatro folhas: os caixilhos ficam na frente
    const trem = this.cena.add.image(-2000, py(503), 'trem-de-longe').setOrigin(0.5, 1).setScale(k);
    this.longe(this.cena.add.container(0, 0, [trem])).setDepth(-1.7).setMask(vidro.createGeometryMask());
    const passa = () => { trem.x = -1300 * k; this.cena.tweens.add({ targets: trem, x: 1300 * k, duration: 6500 }); };
    this.cena.time.delayedCall(2500, passa);
    this.cena.time.addEvent({ delay: 15000, loop: true, callback: passa });
    this.chuva = this.cena.add.particles(0, -30, 'estrelinha', { x: { min: -800, max: 800 }, tint: [0xff9ad0, 0x7affd8, 0xffe08a], emitting: false, gravityY: 90, lifespan: 2900, speedY: { min: 80, max: 200 }, speedX: { min: -40, max: 40 }, rotate: { min: 0, max: 360 }, scale: 0.8 }).setDepth(16);
  }

  private andaTaxis(k: number) {
    for (const t of this.taxis) {
      t.x += t.anda * (1 + this.susto * 7) * k;
      if (Math.abs(t.x) > 640) t.x = -Math.sign(t.anda) * 640;
      t.img.x = t.x + this.distantes[0].o.x; // anda junto com a rua do fundo
    }
  }

  private letra(x: number, y: number, tam: number, s: string, cor: string) {
    return this.cena.add.text(x, y, s, { fontFamily: '"Press Start 2P"', fontSize: tam, color: cor }).setOrigin(0.5);
  }

  /** Termometro de rua, pendurado no primeiro arco. */
  private termometro(x: number, y: number) {
    this.longe(this.cena.add.rectangle(x, y, 176, 74, 0x0b0713).setStrokeStyle(5, 0xe9edf5));
    this.graus = { n: 43, numero: this.longe(this.letra(x, y - 10, 32, '43°', '#ff6a3a')), onde: this.longe(this.letra(x, y + 22, 11, 'NA SOMBRA', '#ff6a3a')) };
  }

  /** Chamado a cada desenho. animo: 1 logo depois de um golpe forte, caindo ate 0. foco: onde a camera olha. */
  passo(animo: number, k: number, foco = 0) {
    for (const d of this.distantes) d.o.x = d.x + foco * 0.62;
    this.andaGente(k, foco);
    for (const f of this.frente) f.img.x = f.x - foco * 0.9;
    for (const e of this.quebraveis) {
      e.pulo *= 0.86 ** k;
      if (e.inteiro && e.q.par !== undefined) e.img.setFrame(`c${this.cena.time.now % 3000 < 1500 ? e.casa : e.q.par}`, false, false);
      e.img.setScale(e.k * (1 + e.pulo * 0.16), e.k * (1 - e.pulo * 0.22));
    }
    this.ambiente.passo();
    if (animo > this.antes + 0.15) { // so sobe quando alguem leva um golpe forte
      this.susto = 1;
      this.ambiente.susto();
      this.brasa?.explode(16);
      this.chuva?.explode(this.c.vivo === 'bearbie' ? 34 : 16);
      this.aoGolpe();
      if (this.grito) {
        const falas = this.c.locutor!;
        this.grito.setText(falas[Math.floor(Math.random() * falas.length)]).setAlpha(1);
        this.gente[1].pulo = 1;
      }
      if (this.graus && this.graus.n < 50) {
        this.graus.numero.setText(`${++this.graus.n}°`);
        if (this.graus.n === 50) this.graus.onde.setText('NO VENTILADOR');
      }
    }
    this.antes = animo;
    this.andaTaxis(k);
    this.casaDasUrsas?.passo(foco);
    this.susto *= 0.95 ** k;
    if (this.grito && this.grito.alpha > 0) this.grito.setAlpha(Math.max(0, this.grito.alpha - (this.grito.alpha > 0.5 ? 0.005 : 0.03) * k));
    const t = this.cena.time.now / 1000;
    if (this.c.vivo === 'calcadao') {
      const c = Math.floor((t * 1000) / COMPASSO);
      if (c !== this.compasso) toca('baile');
      this.compasso = c;
    }
    this.gente.forEach((g, i) => {
      g.pulo *= 0.96 ** k;
      g.img.y = this.c.plateia.y - Math.abs(Math.sin(t * 9 + i)) * 26 * Math.max(animo, g.pulo, this.c.vivo === 'calcadao' ? 0.12 : 0) + Math.sin(t * 2 + i * 2) * 2;
    });
    this.luzes.forEach((l, i) => {
      if (this.c.vivo === 'bearbie') {
        const a = t * 0.35 + (i * Math.PI) / 4;
        l.img.setPosition(Math.cos(a) * 760, 250 + Math.sin(a * 2.3 + i) * 200); // reflexo do globo passeando
        l.img.setAlpha(l.base);
        return; // luz de balada muda devagar: aqui nada pisca
      }
      l.img.setAlpha(Math.min(1, l.base + 0.35 * Math.max(0, Math.sin(t * 4 - i * 0.6)) + this.susto * 0.7));
    });
  }
}
