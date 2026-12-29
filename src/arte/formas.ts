// O que aparece em volta de cada uma enquanto dura o modo supremo.
import type { GameObjects, Scene } from 'phaser';
import { carregaImagem, chaveDe } from '../cenas/cinema';
import { CHAO } from '../config/ajustes';
import type { Lutadora } from '../luta/lutadora';
import { toca } from '../som/som';
import { Divina, carregaDivina } from './divina';
import { imagemDoEfeito, temForma } from './folhas';

export interface Enfeite {
  passo(ms: number, outra: Lutadora): void;
  /** Acertou um golpe forte. */
  golpe?(x: number, y: number): void;
  /** Despeja um balde na outra e avisa quando a agua chega. */
  balde?(em: Lutadora, chegou: () => void): void; // ou a patada
}

/** Vai de 0 a 1 quando ela vira e volta a 0 quando acaba. */
class Aparece {
  f = 0;
  constructor(private l: Lutadora) {}
  passo(ms: number) {
    this.f += ((this.l.divina > 0 ? 1 : 0) - this.f) * Math.min(1, ms / 260);
    return this.f > 0.02 ? this.f : 0;
  }
}

// Nuvens que tomam o cenario: x, y, tamanho, quanto se ve, quanto anda. As duas ultimas passam na frente, rente ao chao.
const NEVOEIRO = [[-560, 190, 2, 0.42, 14], [40, 120, 2.4, 0.36, -10], [600, 210, 2.1, 0.42, 12], [-240, 420, 1.8, 0.34, -18], [420, 470, 1.9, 0.34, 20], [-420, 690, 1.5, 0.45, 30], [380, 700, 1.6, 0.45, -26]];

/** Nuvem sem contorno: manchas claras que se somam, de borda macia. */
function nevoa(cena: Scene) {
  if (cena.textures.exists('nevoa')) return 'nevoa';
  const t = cena.textures.createCanvas('nevoa', 64, 64)!;
  const c = t.getContext();
  for (const [x, y, r] of [[20, 36, 18], [34, 26, 20], [46, 38, 17], [32, 44, 18], [14, 44, 12], [52, 28, 11]]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(214,200,240,0.6)');
    g.addColorStop(1, 'rgba(180,160,220,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }
  t.refresh();
  t.setFilter(0); // liso, mesmo com o jogo em pixel
  return 'nevoa';
}

/** Velha Fumaca: o cenario enche de fumaca e um rastro lilas segue ela. O corpo de genio e do Boneco. */
class Fumacenta implements Enfeite {
  private nevoa: GameObjects.Particles.ParticleEmitter;
  private brasa: GameObjects.Image;
  private veu: GameObjects.Rectangle;
  private nuvens: GameObjects.Image[];
  private some: Aparece;
  private espera = 0;

  constructor(private cena: Scene, private l: Lutadora) {
    const [textura, frame] = imagemDoEfeito(cena, 'velha', 'fumaceira4');
    this.nevoa = cena.add.particles(0, 0, textura, {
      frame, emitting: false, lifespan: { min: 600, max: 1100 }, speedX: { min: -50, max: 50 }, speedY: { min: -120, max: -30 }, scale: { start: 0.2, end: 0.5 },
      alpha: { start: 0.5, end: 0 }, rotate: { min: -50, max: 50 }, tint: [0xffffff, 0xd8c8f4], maxAliveParticles: 36,
    }).setDepth(9);
    this.veu = cena.add.rectangle(0, 360, 2600, 900, 0x4a3a78).setDepth(4.5).setVisible(false);
    this.nuvens = NEVOEIRO.map(([, , k], i) => cena.add.image(0, 0, nevoa(cena)).setScale((i % 2 ? -k : k) * 14, k * 8).setDepth(i < 5 ? 4.6 : 26).setVisible(false));
    this.brasa = cena.add.image(0, 0, 'luzinha').setDepth(12).setTint(0xff7a1f).setBlendMode('ADD').setVisible(false);
    this.some = new Aparece(l);
  }

  passo(ms: number) {
    const { l } = this;
    const f = this.some.passo(ms);
    this.brasa.setVisible(f > 0 && !temForma(l.p));
    this.veu.setVisible(f > 0).setAlpha(0.3 * f);
    const s = this.cena.time.now / 1000;
    for (const [i, n] of this.nuvens.entries()) {
      const [x, y, , ve, anda] = NEVOEIRO[i];
      n.setVisible(f > 0).setAlpha(ve * f * (0.85 + 0.15 * Math.sin(s * 0.9 + i * 2))).setPosition(x + Math.sin(s * 0.25 + i) * anda * 6, y + Math.sin(s * 0.6 + i * 1.7) * 14 + (1 - f) * 90);
    }
    if (!f) return;
    this.brasa.setPosition(l.x + l.lado * l.p.nariz.x, CHAO - l.y - l.p.nariz.y + 8).setScale((1.7 + Math.sin(this.cena.time.now * 0.012) * 0.5) * f).setAlpha(0.9 * f);
    this.espera -= ms;
    if (this.espera > 0 || l.divina <= 0) return;
    this.espera = 42;
    this.nevoa.explode(1, l.x + (Math.random() - 0.5) * 170, CHAO - l.y - Math.random() * 260);
  }
}

/** A Peca: a luta vira palco, com cortina dos lados, holofote nela e rosa voando a cada golpe. */
class Palco implements Enfeite {
  private escuro: GameObjects.Rectangle;
  private luz: GameObjects.Graphics;
  private panos: (GameObjects.Image | GameObjects.Graphics)[] = [];
  private rosas: GameObjects.Particles.ParticleEmitter;
  private some: Aparece;

  constructor(private cena: Scene, private l: Lutadora) {
    this.escuro = cena.add.rectangle(0, 360, 2600, 900, 0x12051e).setDepth(4.5).setVisible(false);
    this.luz = cena.add.graphics().setDepth(6);
    this.rosas = cena.add.particles(0, 0, 'rosa', { emitting: false, gravityY: 900, lifespan: 1500, speedX: { min: -260, max: 260 }, speedY: { min: -120, max: 160 }, rotate: { min: 0, max: 360 }, scale: { min: 1.3, max: 2 }, maxAliveParticles: 50 }).setDepth(29);
    this.some = new Aparece(l);
  }

  private pano(i: number) {
    const chave = chaveDe(`objetos/cortinas${i + 1}`);
    if (this.cena.textures.exists(chave)) {
      const img = this.cena.add.image(0, 0, chave).setOrigin(i, 0);
      return img.setData({ larg: img.width, alto: img.height });
    }
    // Sem a arte, pregas de veludo desenhadas.
    const g = this.cena.add.graphics();
    for (let n = 0; n < 6; n++) g.fillStyle([0x7a0a20, 0xb01030, 0xd02848][n % 3]).fillRect((i ? -1 : 0) * 180 + n * 30, 0, 30, 720);
    g.fillStyle(0xffd23f).fillRect(i ? -180 : 0, 700, 180, 14);
    return g.setData({ larg: 180, alto: 720 });
  }

  passo(ms: number) {
    const f = this.some.passo(ms);
    this.escuro.setVisible(f > 0).setAlpha(0.5 * f);
    this.luz.clear();
    if (!f) return void this.panos.forEach((p) => p.setVisible(false));
    if (!this.panos.length) this.panos = [0, 1].map((i) => this.pano(i).setDepth(28).setScrollFactor(0));
    const w = this.cena.scale.width;
    const abrindo = this.l.divina > 0;
    for (const [i, p] of this.panos.entries()) {
      // Abre do meio para os lados; no fim, sai de cena.
      const larg = abrindo ? w / 2 - (w / 2 - 135) * f : 135;
      const fora = abrindo ? 0 : (1 - f) * 150;
      p.setVisible(true).setPosition(i ? w + fora : -fora, -10).setScale(larg / p.getData('larg'), 740 / p.getData('alto'));
    }
    const { x } = this.l;
    const de = x + Math.sin(this.cena.time.now * 0.001) * 90;
    this.luz.fillStyle(0xfff0b8, 0.22 * f).fillTriangle(de, -240, x - 170, CHAO + 8, x + 170, CHAO + 8).fillEllipse(x, CHAO + 8, 350, 46);
  }

  golpe() {
    for (let i = 0; i < 6; i++) this.rosas.explode(1, this.l.x + (Math.random() - 0.5) * 420, 130 + Math.random() * 60);
  }
}

/** Dona do Morro: fogos no ceu, luzinha de laje e o balde. */
class Laje implements Enfeite {
  private fogos: GameObjects.Particles.ParticleEmitter;
  private agua: GameObjects.Particles.ParticleEmitter;
  private varal: GameObjects.Graphics;
  private brilho: GameObjects.Image;
  private some: Aparece;
  private espera = 0;

  constructor(private cena: Scene, private l: Lutadora) {
    this.fogos = cena.add.particles(0, 0, 'faisca', { emitting: false, gravityY: 260, lifespan: { min: 500, max: 1000 }, speed: { min: 60, max: 330 }, scale: { start: 2.2, end: 0.4 }, tint: [0xff4d8d, 0xffd23f, 0x4de3ff, 0x8df04a], maxAliveParticles: 90 }).setDepth(4.6);
    this.agua = cena.add.particles(0, 0, 'gota', { emitting: false, gravityY: 1700, lifespan: 700, speedX: { min: -260, max: 260 }, speedY: { min: -260, max: 220 }, scale: { start: 1.9, end: 0.8 }, maxAliveParticles: 70 }).setDepth(31);
    this.varal = cena.add.graphics().setDepth(4.7);
    this.brilho = cena.add.image(0, 0, 'luzinha').setDepth(6).setTint(0xffa21f).setBlendMode('ADD').setVisible(false);
    this.some = new Aparece(l);
  }

  passo(ms: number) {
    const f = this.some.passo(ms);
    this.varal.clear();
    this.brilho.setVisible(f > 0);
    if (!f) return;
    const agora = this.cena.time.now;
    this.brilho.setPosition(this.l.x, CHAO - this.l.y - 190).setScale(12 * f).setAlpha(0.5 * f);
    // Dois varais de lampada cruzando o ceu, acendendo em onda.
    for (const v of [0, 1]) for (let i = 0; i < 17; i++) {
      const [x, y] = [-800 + i * 100, 178 + v * 46 + Math.sin((i / 16) * Math.PI * 4) ** 2 * 34];
      const cor = [0xff4d8d, 0xffd23f, 0x4de3ff, 0x8df04a][(i + v) % 4];
      this.varal.fillStyle(cor, (Math.sin(agora * 0.006 - i * 0.7) > 0 ? 1 : 0.35) * f).fillCircle(x, y, 7);
    }
    this.espera -= ms;
    if (this.espera > 0 || this.l.divina <= 0) return;
    this.espera = 620;
    this.fogos.explode(24, (Math.random() - 0.5) * 1000, 190 + Math.random() * 110);
  }

  balde(em: Lutadora, chegou: () => void) {
    const chave = chaveDe('objetos/balde');
    const img = this.cena.textures.exists(chave) ? this.cena.add.image(0, 0, chave) : this.cena.add.image(0, 0, 'gota');
    img.setDepth(31).setScale(150 / img.height).setPosition(em.x, 40);
    this.cena.tweens.add({ targets: img, y: CHAO - em.p.altura - 70, duration: 190, ease: 'Quad.In' });
    // Pelo relogio da luta, nao pelo da animacao: daqui sai dano.
    this.cena.time.delayedCall(190, () => {
      this.agua.explode(26, em.x, CHAO - em.y - em.p.altura * 0.9);
      toca('balde');
      chegou();
      this.cena.tweens.add({ targets: img, alpha: 0, angle: 40, y: '-=40', duration: 260, onComplete: () => img.destroy() });
    });
  }
}

/** Niqui Miau: a gata gigante senta atras da Pepe, entediada, e desce a pata junto com cada golpe forte. */
class Gatona implements Enfeite {
  private gata: GameObjects.Image;
  private veu: GameObjects.Rectangle;
  private some: Aparece;
  private x = 0;
  private ataque = 0; // ms que faltam da patada
  private em = 0;

  constructor(private cena: Scene, private l: Lutadora) {
    this.veu = cena.add.rectangle(0, 360, 2600, 900, 0x4a0a3a).setDepth(4.5).setVisible(false);
    this.gata = cena.add.image(0, 0, ...imagemDoEfeito(cena, 'pepe', 'gatona1')).setOrigin(0.5, 1).setDepth(8).setVisible(false);
    this.some = new Aparece(l);
    this.x = l.x;
  }

  private quadro(n: number) {
    const [t, q] = imagemDoEfeito(this.cena, 'pepe', `gatona${n}`);
    if (this.gata.frame.name !== q) this.gata.setTexture(t, q);
  }

  passo(ms: number) {
    const { l, gata } = this;
    const f = this.some.passo(ms);
    this.veu.setVisible(f > 0).setAlpha(0.3 * f);
    gata.setVisible(f > 0);
    if (!f) return void (this.x = l.x);
    const agora = this.cena.time.now;
    this.ataque = Math.max(0, this.ataque - ms);
    const bate = this.ataque > 0;
    // Batendo, salta para perto da outra; senao fica atras da dona.
    const alvo = bate ? this.em - l.lado * 250 : l.x - l.lado * 185;
    this.x += (alvo - this.x) * Math.min(1, ms / (bate ? 45 : 190));
    this.quadro(bate ? (this.ataque > 330 ? 2 : 3) : agora % 5200 > 3600 ? 4 : 1);
    const respira = 1 + Math.sin(agora * 0.003) * 0.012;
    const k = 1.42;
    gata.setDepth(bate ? 13 : 8).setPosition(this.x, CHAO + 16 + (1 - f) * 620).setScale(k * l.lado, k * respira);
  }

  balde(em: Lutadora, chegou: () => void) {
    this.ataque = 480;
    this.em = em.x;
    toca('miau');
    // Pelo relogio da luta: daqui sai dano.
    this.cena.time.delayedCall(170, () => {
      toca('corte');
      toca('pancada');
      chegou();
    });
  }
}

const IMAGENS = { luz: [], fumaca: [], peca: ['objetos/cortinas1', 'objetos/cortinas2'], laje: ['objetos/balde'], gata: [] };

export function criaEnfeite(cena: Scene, l: Lutadora): Enfeite | null {
  const tipo = l.p.forma?.tipo;
  if (!tipo) return null;
  if (tipo === 'luz') carregaDivina(cena);
  for (const n of IMAGENS[tipo]) carregaImagem(cena, n);
  return new { luz: Divina, fumaca: Fumacenta, peca: Palco, laje: Laje, gata: Gatona }[tipo](cena, l);
}
