// Supremo da Soriri: chama o taxi, despacha a outra, avalia a corrida e a frota inteira cai do ceu.
import type { GameObjects, Scene } from 'phaser';
import { imagemDoEfeito } from '../arte/folhas';
import { CHAO } from '../config/ajustes';
import type { Boneco } from '../luta/boneco';
import type { Lutadora } from '../luta/lutadora';
import { toca } from '../som/som';

/** O que a luta empresta para a sequencia. */
export interface Palco {
  cena: Scene;
  quem: Lutadora;
  em: Lutadora;
  dela: Boneco; // corpo de quem chamou
  outra: Boneco;
  fala(l: Lutadora, texto: string, ms: number): void;
  grita(s: string, x: number, y: number, tam: number, cor: string): void;
  estoura(x: number, y: number, tam: number): void;
  poeira(x: number, y: number, n: number): void;
  treme(n: number): void;
}

// Em quadros de 1/60 s.
const T = { celular: 24, acena: 92, chega: 100, freia: 128, empurra: 142, porta: 156, arranca: 184, bum: 246, pneu: 250, nota: 286, plim: 15, volta: 378, chuva: 396, cada: 15, buzina: 482, explode: 522, fim: 566 };
const ESCALA = 1.22;
const FONTE = '"Press Start 2P"';

export class Frota {
  t = 0;
  private carro: GameObjects.Image;
  private pilha: { img: GameObjects.Image; x: number; y: number; ate: number; em: number; giro: number; bateu: boolean; vx: number; vy: number }[] = [];
  private tela: GameObjects.Container;
  private visor: GameObjects.Graphics;
  private escrito: GameObjects.Text;
  private embaixo: GameObjects.Text;
  private pneu: GameObjects.Graphics;
  private lado: 1 | -1;
  private alvo: number;

  constructor(private p: Palco, private dano: number) {
    const { cena, quem, em } = p;
    this.lado = quem.lado;
    // A corrida comeca onde a outra esta, com espaco para o carro.
    this.alvo = Math.max(-330, Math.min(330, em.x));
    this.carro = this.novoTaxi().setPosition(-this.lado * 1100, CHAO + 14);
    this.pneu = cena.add.graphics().setDepth(16).setVisible(false);
    this.pneu.fillStyle(0x150a1e).fillCircle(0, 0, 40).fillStyle(0x3a3a48).fillCircle(0, 0, 34).fillStyle(0xd8dce8).fillCircle(0, 0, 20).fillStyle(0x6a6e80).fillRect(-4, -19, 8, 38).fillRect(-19, -4, 38, 8);
    this.visor = cena.add.graphics();
    const texto = (y: number, tam: number, cor: string) => cena.add.text(0, y, '', { fontFamily: FONTE, fontSize: `${tam}px`, color: cor, align: 'center' }).setOrigin(0.5);
    this.escrito = texto(-34, 70, '#150a1e');
    this.embaixo = texto(76, 15, '#150a1e');
    this.tela = cena.add.container(0, 0, [this.visor, this.escrito, this.embaixo]).setDepth(45).setScrollFactor(0).setVisible(false);
  }

  private novoTaxi() {
    const [textura, quadro] = imagemDoEfeito(this.p.cena, 'soriri', `${this.nome}1`);
    return this.p.cena.add.image(0, 0, textura, quadro).setOrigin(0.5, 1).setScale(ESCALA).setDepth(15);
  }

  /** Para a esquerda usa a folha com o 69 desvirado. */
  private get nome() {
    return this.lado > 0 ? 'taxi' : 'taxie';
  }

  private anda(img: GameObjects.Image, i: number) {
    img.setFrame(imagemDoEfeito(this.p.cena, 'soriri', `${this.nome}${1 + (Math.floor(i / 4) % 4)}`)[1]!);
  }

  /** O celular grande fica ao lado dela, nunca na frente do rosto nem da fala. */
  private abreTela(w: number, h: number, cor: number, x: number) {
    const { cena } = this.p;
    const meia = cena.scale.width / 2 - w / 2 - 40;
    this.visor.clear().fillStyle(0x150a1e).fillRoundedRect(-w / 2 - 16, -h / 2 - 26, w + 32, h + 52, 30).fillStyle(0x34343f).fillRoundedRect(-w / 2 - 10, -h / 2 - 20, w + 20, h + 40, 25).fillStyle(cor).fillRect(-w / 2, -h / 2, w, h).fillStyle(0x150a1e).fillRoundedRect(-28, -h / 2 - 6, 56, 15, 7);
    this.tela.setPosition(cena.scale.width / 2 + Math.max(-meia, Math.min(meia, x)), 296).setVisible(true).setScale(0.2);
    cena.tweens.add({ targets: this.tela, scale: 1, duration: 200, ease: 'Back.Out' });
  }

  private estrelas(acesas: number) {
    for (let i = 0; i < 5; i++) {
      const x = -152 + i * 76;
      const grande = i === acesas - 1 ? 36 : 30;
      const ponta = (r: number, cor: number) => {
        const pts = Array.from({ length: 10 }, (_, n) => {
          const a = (n * Math.PI) / 5 - Math.PI / 2;
          const k = n % 2 ? r * 0.46 : r;
          return { x: x + Math.cos(a) * k, y: 18 + Math.sin(a) * k };
        });
        this.visor.fillStyle(cor).fillPoints(pts, true);
      };
      ponta(grande + 6, 0x150a1e);
      ponta(grande, i < acesas ? 0xffd23f : 0xb8b4c4);
    }
  }

  private fere(parte: number) {
    const { em } = this.p;
    em.vida = Math.max(0, em.vida - this.dano * parte);
  }

  /** Um quadro. Devolve true quando acabou: quem chamou levanta ou derruba a outra. */
  passo(): boolean {
    const { cena, quem, em, dela, outra } = this.p;
    const t = ++this.t;
    const { lado, alvo } = this;
    quem.vx = em.vx = 0;
    if (em.y > 0) em.y = em.yAntes = Math.max(0, em.y - 16);

    if (t === 1) {
      dela.posa = ['conjura', 0];
      toca('menu');
    }
    if (t === T.celular) {
      dela.posa = [lado > 0 ? 'conjura' : 'conjurae', 1]; // virada, o 69 dela tambem se le
      this.escrito.setText('69').setFontSize(82).setY(-38);
      this.embaixo.setText('TÁXI\n\nCHEGANDO').setFontSize(22).setY(66);
      this.abreTela(230, 290, 0xffd23f, quem.x - lado * 385);
      toca('menu');
      this.p.fala(quem, 'SEU CARRO CHEGOU, TÁ?', 1250);
    }
    if (t === T.acena) {
      this.tela.setVisible(false);
      dela.posa = ['conjura', 2];
      toca('buzina');
    }
    // O taxi vem de tras dela e freia em cima da outra.
    if (t >= T.chega && t < T.arranca) {
      const k = Math.min(1, (t - T.chega) / (T.freia - T.chega));
      this.carro.x = -lado * 1100 + (alvo + lado * 1100) * (1 - (1 - k) ** 2.4);
      if (k < 1) this.anda(this.carro, t);
      this.carro.setRotation(t > T.freia - 5 && t < T.freia + 8 ? lado * 0.05 : 0);
    }
    if (t === T.freia) {
      toca('derrapa');
      this.p.poeira(alvo + lado * 170, CHAO - 10, 10);
    }
    // Ela chega perto e, com carinho, empurra.
    if (t >= T.freia && t <= T.empurra) quem.x += (alvo - lado * 255 - quem.x) * 0.22;
    if (t === T.empurra) {
      dela.posa = ['conjura', 3];
      this.p.fala(quem, 'PÕE O CINTO!', 620);
    }
    if (t === T.empurra + 5) {
      outra.aparece(false);
      this.carro.setScale(ESCALA * 1.08, ESCALA * 0.9);
      this.p.treme(5);
    }
    if (t === T.empurra + 11) this.carro.setScale(ESCALA);
    if (t === T.porta) {
      toca('porta');
      dela.posa = ['conjura', 2];
    }
    if (t === T.arranca) this.p.fala(em, 'ME TIRA DAQUI!', 600);
    if (t > T.porta && t < T.arranca) {
      // Acelera parado: treme e solta fumaca.
      this.carro.x = alvo + Math.sin(t * 2.2) * 5;
      if (t % 4 === 0) this.p.poeira(alvo - lado * 190, CHAO - 16, 2);
    }
    if (t === T.arranca) toca('derrapa');
    if (t >= T.arranca && t < T.bum) {
      const k = t - T.arranca;
      this.carro.x = alvo + lado * k * k * 1.15;
      this.anda(this.carro, t * 2);
      this.carro.setRotation(-lado * Math.min(0.1, k * 0.012));
      if (k < 26 && k % 2 === 0) this.p.poeira(this.carro.x - lado * 190, CHAO - 14, 3);
    }
    if (t === T.arranca + 34) dela.posa = ['parada', 0];
    if (t === T.bum) {
      // Longe, fora da tela.
      this.carro.setVisible(false);
      toca('explode');
      this.p.treme(24);
      this.fere(0.2);
      this.p.estoura(lado * (cena.scale.width / 2 - 40), CHAO - 170, 2.6);
      this.p.grita('BUM!', lado * 420, CHAO - 380, 1.1, '#ffd23f');
    }
    if (t >= T.pneu && t < T.volta) {
      // So o pneu volta, rolando sozinho.
      const k = t - T.pneu;
      const x = lado * (cena.scale.width / 2 + 60 - k * 13);
      this.pneu.setVisible(k < 130).setPosition(x, CHAO - 36 - Math.abs(Math.sin(k * 0.11)) * Math.max(0, 90 - k)).setRotation(-lado * k * 0.24);
    }
    if (t === T.nota) {
      dela.posa = ['conjura', 0];
      this.escrito.setText('COMO FOI A CORRIDA?').setFontSize(19).setY(-52);
      this.embaixo.setText('');
      this.abreTela(420, 190, 0xfff6df, quem.x + lado * 360);
      this.estrelas(0);
    }
    const acesa = (t - T.nota - 14) / T.plim;
    if (Number.isInteger(acesa) && acesa >= 0 && acesa < 5) {
      this.estrelas(acesa + 1);
      toca('estrela');
    }
    if (t === T.nota + 14 + T.plim * 4 + 4) {
      this.embaixo.setText('ÓTIMO MOTORISTA!').setFontSize(17).setY(72);
      dela.posa = [lado > 0 ? 'conjura' : 'conjurae', 1];
    }
    if (t === T.volta) {
      this.tela.setVisible(false);
      this.pneu.setVisible(false);
      dela.posa = ['ofendida', 3];
      this.p.fala(quem, 'CINCO ESTRELAS!', 900);
      // A outra despenca de volta no mesmo lugar.
      em.x = alvo;
      em.lado = -lado as 1 | -1;
      outra.aparece(true);
      outra.posa = ['apanha', 1];
      em.y = em.yAntes = 260;
    }
    if (t === T.volta + 12) this.p.poeira(alvo, CHAO - 8, 14);
    // Cada estrela, um taxi.
    const n = (t - T.chuva) / T.cada;
    if (Number.isInteger(n) && n >= 0 && n < 5) {
      const img = this.novoTaxi().setDepth(16 + n);
      this.pilha.push({ img, x: alvo + [0, -74, 80, -30, 24][n], y: -260, ate: CHAO + 12 - [0, 74, 84, 160, 236][n], em: t, giro: [0.05, -0.32, 0.36, -0.12, 0.2][n], bateu: false, vx: 0, vy: 0 });
      toca('vento');
    }
    for (const [i, c] of this.pilha.entries()) {
      if (t < T.explode) {
        const k = Math.min(1, (t - c.em) / 14);
        c.img.setPosition(c.x, -260 + (c.ate + 260) * k * k).setRotation(c.giro * (0.3 + 0.7 * k));
        if (k === 1 && !c.bateu) {
          c.bateu = true;
          this.fere(i === 4 ? 0.16 : 0.09);
          toca('pancada');
          this.p.treme(12 + i * 2);
          this.p.estoura(c.x, c.ate - 90, 1 + i * 0.12);
          this.p.poeira(c.x, CHAO - 8, 8);
          if (i === 0) this.p.grita('AI!', c.x, CHAO - 400, 0.7, '#ffffff');
        }
        // Buzina e pisca antes de ir pelos ares.
        if (t > T.buzina) {
          if (Math.floor(t / 5) % 2) c.img.setTint(0xff8a5a);
          else c.img.clearTint();
          c.img.x += Math.sin(t * 2.6 + i) * 4;
        }
      } else {
        c.x += c.vx;
        c.vy += 0.9;
        c.ate += c.vy;
        c.img.setPosition(c.x, c.ate).setRotation(c.img.rotation + c.vx * 0.013).setAlpha(Math.max(0, 1 - (t - T.explode) / 40));
      }
    }
    if (t === T.buzina || t === T.buzina + 18) toca('buzina');
    if (t === T.explode) {
      toca('explode');
      this.fere(0.28);
      this.p.treme(34);
      for (const [x, y, k] of [[-90, 120, 2.2], [100, 170, 2.4], [0, 230, 3.2]]) this.p.estoura(alvo + x, CHAO - y, k);
      this.p.poeira(alvo, CHAO - 60, 26);
      this.p.grita('KABUUUM!', alvo, CHAO - 430, 1.2, '#ffd23f');
      for (const [i, c] of this.pilha.entries()) Object.assign(c, { vx: [-5, -15, 16, -9, 10][i], vy: [-14, -17, -18, -22, -25][i] });
      dela.posa = null;
      outra.posa = null;
      em.vx = lado * 8;
      em.levanta = em.vida > 0;
      em.muda('caida');
    }
    if (t === T.explode + 38) this.p.fala(quem, 'DESCULPA! QUER QUE EU CHAME OUTRO?', 1900);
    if (t < T.fim) return false;
    this.apaga();
    return true;
  }

  get explodiu() {
    return this.t >= T.explode;
  }

  apaga() {
    this.p.dela.posa = this.p.outra.posa = null;
    this.p.outra.aparece(true);
    this.carro.destroy();
    this.pneu.destroy();
    this.tela.destroy();
    for (const c of this.pilha) c.img.destroy();
  }
}
