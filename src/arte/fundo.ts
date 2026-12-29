import type { GameObjects, Scene } from 'phaser';
import { carregaImagem, chaveDe } from '../cenas/cinema';
import { CENARIOS, type Cenario, type IdDoCenario } from '../config/cenarios';
import { Ambiente } from '../som/ambiente';
import { COMPASSO, toca } from '../som/som';
import { BOTECO, criaBoteco, criaFregues } from './boteco';

const PISO = 508; // onde a parede encontra o chao, igual em todos
const ARCO_IRIS = [0xff4d6d, 0xffb52e, 0xfff066, 0x4fdc8a, 0x4aa8ff, 0xc77dff];
type Emissor = GameObjects.Particles.ParticleEmitter;

export function carregaFundo(cena: Scene, id: IdDoCenario) {
  if (id === 'bar') return;
  carregaImagem(cena, `fundos/${id}`);
  for (let i = 1; i <= 4; i++) carregaImagem(cena, `plateia/${id}${i}`);
}

/** Cenario da luta: o fundo, a plateia que pula e o que se mexe em volta. */
export class Fundo {
  private c: Cenario;
  private gente: { img: GameObjects.Image; pulo: number }[] = [];
  private luzes: { img: GameObjects.Image; base: number }[] = [];
  private brasa: Emissor | null = null;
  private chuva: Emissor | null = null;
  private clarao: GameObjects.Rectangle | null = null;
  private graus: { n: number; numero: GameObjects.Text; onde: GameObjects.Text } | null = null;
  private grito: GameObjects.Text | null = null;
  private compasso = -1;
  private susto = 0;
  private antes = 0;
  private ambiente: Ambiente;

  constructor(private cena: Scene, id: IdDoCenario) {
    const chave = chaveDe(`fundos/${id}`);
    const pronto = id !== 'bar' && cena.textures.exists(chave);
    this.c = pronto ? CENARIOS[id] : CENARIOS.bar;
    this.ambiente = new Ambiente(pronto ? id : 'bar');
    const [afasta, volta] = [() => this.ambiente.longe(true), () => this.ambiente.longe(false)];
    cena.events.on('pause', afasta).on('resume', volta);
    cena.events.once('shutdown', () => {
      cena.events.off('pause', afasta).off('resume', volta); // so os daqui: o Phaser tambem escuta estes
      this.ambiente.fim();
    });
    this.criaMiudos();
    if (!pronto) {
      criaBoteco(cena);
      criaFregues(cena);
      cena.add.image(0, BOTECO.topo, 'boteco').setOrigin(0.5, 0);
    } else {
      const f = cena.add.image(0, PISO, chave).setOrigin(0.5, this.c.piso!);
      f.setScale(BOTECO.largura / f.width);
    }
    const { y, altura, x } = this.c.plateia;
    x.forEach((px, i) => {
      const nome = pronto ? chaveDe(`plateia/${id}${i + 1}`) : 'fregues';
      if (!cena.textures.exists(nome)) return;
      const img = cena.add.image(px, y, nome).setOrigin(0.5, 1).setDepth(1);
      if (pronto) img.setScale(altura / img.height).setTint(0xc4bccb);
      else img.setFlipX(i === 2);
      const g = { img, pulo: 0 };
      // Cutucou, ela pula.
      img.setInteractive().on('pointerdown', () => {
        g.pulo = 1;
        toca('plateia');
      });
      this.gente.push(g);
    });
    if (this.c.vivo === 'mata') this.mata();
    if (this.c.vivo === 'bandejao') this.bandejao();
    if (this.c.vivo === 'camarim') this.camarim();
    if (this.c.vivo === 'calcadao') this.calcadao((BOTECO.largura * cena.textures.get(chave).getSourceImage().height) / cena.textures.get(chave).getSourceImage().width);
  }

  private criaMiudos() {
    if (this.cena.textures.exists('luzinha')) return;
    const g = this.cena.make.graphics({}, false);
    g.fillStyle(0xffffff, 0.16).fillCircle(24, 24, 24).fillStyle(0xffffff, 0.3).fillCircle(24, 24, 14).fillStyle(0xffffff, 1).fillCircle(24, 24, 6).generateTexture('luzinha', 48, 48);
    g.clear().fillStyle(0xf6efdc).fillRect(0, 0, 20, 26).fillStyle(0xa79d8c).fillRect(4, 5, 12, 2).fillRect(4, 10, 12, 2).fillRect(4, 15, 8, 2).generateTexture('panfleto', 20, 26);
    g.clear().fillStyle(0xffffff, 0.1).fillCircle(24, 24, 24).fillStyle(0xffffff, 0.12).fillCircle(24, 24, 15).generateTexture('vapor', 48, 48);
    g.clear().fillStyle(0xffffff).fillEllipse(16, 18, 28, 34).fillTriangle(12, 38, 20, 38, 16, 33).fillStyle(0xd8d8e8).fillRect(15, 38, 2, 22).generateTexture('balao', 32, 60);
    g.destroy();
  }

  /** Vagalumes no ar; o golpe forte atica a fogueira e derruba folha das arvores. */
  private mata() {
    const area = { x: { min: -800, max: 800 }, y: { min: 60, max: 470 } };
    this.cena.add.particles(0, 0, 'luzinha', { ...area, tint: [0xd8ff6a, 0xffe27a], lifespan: 4200, frequency: 240, speed: { min: 6, max: 26 }, scale: { min: 0.2, max: 0.45 }, alpha: { onEmit: () => 0, onUpdate: (_p: unknown, _k: string, t: number) => Math.sin(t * Math.PI) }, blendMode: 'ADD', maxAliveParticles: 20 }).setDepth(2);
    this.brasa = this.cena.add.particles(-200, 412, 'luzinha', { tint: [0xffb52e, 0xff6a2a], lifespan: 900, frequency: 170, speedY: { min: -110, max: -40 }, speedX: { min: -22, max: 22 }, scale: { start: 0.35, end: 0 }, blendMode: 'ADD', maxAliveParticles: 40 });
    this.chuva = this.cena.add.particles(0, -30, 'folha', { x: { min: -800, max: 800 }, emitting: false, gravityY: 70, lifespan: 3200, speedY: { min: 60, max: 170 }, speedX: { min: -60, max: 60 }, rotate: { start: 0, end: 360 }, scale: 1.2, maxAliveParticles: 40 }).setDepth(2);
  }

  /** Vapor nas cubas e lampada que falha; o golpe forte espalha panfleto e apaga a luz por um instante. */
  private bandejao() {
    this.cena.add.particles(0, 372, 'vapor', { x: { min: -270, max: 270 }, lifespan: 2200, frequency: 200, speedY: { min: -60, max: -25 }, scale: { start: 0.5, end: 1.9 }, alpha: { start: 1, end: 0 }, maxAliveParticles: 14 });
    this.chuva = this.cena.add.particles(0, -30, 'panfleto', { x: { min: -800, max: 800 }, emitting: false, gravityY: 60, lifespan: 3400, speedY: { min: 60, max: 180 }, speedX: { min: -90, max: 90 }, rotate: { start: -90, end: 270 }, maxAliveParticles: 36 }).setDepth(2);
    this.clarao = this.cena.add.rectangle(0, 360, BOTECO.largura, 860, 0x120a24).setAlpha(0).setDepth(2);
  }

  /** Lampadas do espelho piscando em onda e luzes do globo; o golpe forte acende tudo e chove glitter. */
  private camarim() {
    const luz = (x: number, y: number, cor: number, escala: number, base: number) => this.luzes.push({ img: this.cena.add.image(x, y, 'luzinha').setTint(cor).setScale(escala).setBlendMode('ADD'), base });
    // Moldura do espelho do meio, na mesma posicao do desenho.
    for (let i = 0; i <= 10; i++) for (const y of [96, 371]) luz(-255 + i * 51, y, 0xffd98a, 1, 0.25);
    for (let i = 1; i <= 5; i++) for (const x of [-255, 255]) luz(x, 96 + i * 46, 0xffd98a, 1, 0.25);
    for (let i = 0; i < 8; i++) luz(0, 0, ARCO_IRIS[i % 6], 2.2, 0.22);
    this.chuva = this.cena.add.particles(0, -30, 'faisca', { x: { min: -800, max: 800 }, tint: ARCO_IRIS, emitting: false, gravityY: 90, lifespan: 2800, speedY: { min: 90, max: 240 }, speedX: { min: -30, max: 30 }, scale: { min: 0.5, max: 1.1 }, rotate: { start: 0, end: 360 }, maxAliveParticles: 70 }).setDepth(2);
  }

  /** Sol de rachar, loja com funk na porta e termometro no arco; golpe forte solta balao, esquenta e faz o locutor gritar. */
  private calcadao(altura: number) {
    const y = (f: number) => PISO + (f - this.c.piso!) * altura;
    for (const l of this.c.lojas!) this.letra((l.x - 0.5) * BOTECO.largura, y(l.y), l.tam, l.nome, l.cor);
    this.termometro(0, y(0.375));
    this.chuva = this.cena.add.particles(0, 560, 'balao', { x: { min: -800, max: 800 }, tint: ARCO_IRIS, emitting: false, gravityY: -40, lifespan: 4200, speedY: { min: -230, max: -120 }, speedX: { min: -30, max: 30 }, scale: { min: 0.8, max: 1.3 }, maxAliveParticles: 40 }).setDepth(1);
    this.grito = this.letra(0, y(0.375) + 66, 19, '', '#ffffff').setStroke('#1a0c24', 8).setDepth(2);
  }

  private letra(x: number, y: number, tam: number, s: string, cor: string) {
    return this.cena.add.text(x, y, s, { fontFamily: '"Press Start 2P"', fontSize: tam, color: cor }).setOrigin(0.5);
  }

  /** Termometro de rua, pendurado no primeiro arco. */
  private termometro(x: number, y: number) {
    this.cena.add.rectangle(x, y, 176, 74, 0x0b0713).setStrokeStyle(5, 0xe9edf5);
    this.graus = { n: 43, numero: this.letra(x, y - 10, 32, '43°', '#ff6a3a'), onde: this.letra(x, y + 22, 11, 'NA SOMBRA', '#ff6a3a') };
  }

  /** Chamado a cada desenho. animo: 1 logo depois de um golpe forte, caindo ate 0. */
  passo(animo: number, k: number) {
    this.ambiente.passo();
    if (animo > this.antes + 0.15) { // so sobe quando alguem leva um golpe forte
      this.susto = 1;
      this.ambiente.susto();
      this.brasa?.explode(16);
      this.chuva?.explode(this.c.vivo === 'camarim' ? 34 : 12);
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
    const n = this.luzes.length;
    this.luzes.forEach((l, i) => {
      if (i >= n - 8) {
        const a = t * 0.35 + (i * Math.PI) / 4;
        l.img.setPosition(Math.cos(a) * 760, 250 + Math.sin(a * 2.3 + i) * 200); // reflexo do globo passeando
      }
      l.img.setAlpha(Math.min(1, l.base + 0.35 * Math.max(0, Math.sin(t * 4 - i * 0.6)) + this.susto * 0.7));
    });
    if (this.clarao) this.clarao.setAlpha(this.susto > 0.25 && Math.sin(t * 46) > 0 ? 0.34 : Math.sin(t * 1.7) > 0.985 ? 0.14 : 0);
  }
}
