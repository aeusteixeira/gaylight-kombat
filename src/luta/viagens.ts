import type { GameObjects, Scene } from 'phaser';
import { preparaFolha } from '../arte/folhas';
import { BOTECO } from '../arte/boteco';
import { carregaImagem, chaveDe } from '../cenas/cinema';
import { PERSONAGENS, type Personagem } from '../config/personagens';
import type { Id } from '../config/roteiro';
import { VIAGENS } from '../config/thaluxo';

const PISO = 508;

/** Os lugares para onde o Thaluxo leva a luta, e as outras cinco na torcida. */
const ORDEM = ['matilda', 'velha', 'papareli', 'leo', 'pepe', 'soriri'];

export class Viagens {
  private lugar: { ceu: GameObjects.Image; chao: GameObjects.Image } | null = null;
  private clima: GameObjects.Particles.ParticleEmitter | null = null;
  private letreiro: { g: GameObjects.Container; lampadas: GameObjects.Graphics; w: number } | null = null;
  private torcida: { id: Id; img: GameObjects.Image; y: number; pulo: number }[];

  static carrega(cena: Scene) {
    for (const v of VIAGENS) for (const n of [`viagem/${v.id}`, `pecas/torcida-${v.id}`]) carregaImagem(cena, n);
    for (const n of ['pecas/viagem', 'pecas/coracao', 'pecas/novela', 'pecas/giro', 'pecas/pano1', 'pecas/pano2', 'objetos/cortinas1', 'objetos/cortinas2']) carregaImagem(cena, n);
  }

  /** A torcida troca de roupa junto: uma casa por pessoa em pecas/torcida-<lugar>.png, na ordem de ORDEM. */
  private veste(lugar: string) {
    const chave = chaveDe(`pecas/torcida-${lugar}`);
    const tem = this.cena.textures.exists(chave);
    for (const t of this.torcida) {
      const p: Personagem = PERSONAGENS[t.id];
      const alto = (p.altura / 340) * 178;
      if (tem && ORDEM.includes(t.id)) {
        const tx = this.cena.textures.get(chave);
        const { width, height } = tx.getSourceImage();
        const casa = ORDEM.indexOf(t.id);
        if (!tx.has(`c${casa}`)) tx.add(`c${casa}`, 0, (casa * width) / 6, 0, width / 6, height);
        t.img.setTexture(chave, `c${casa}`).setScale(alto / height);
      } else {
        const folha = preparaFolha(this.cena, p);
        t.img.setTexture(t.id, 'corpo_parada1' in folha.quadros ? 'corpo_parada1' : 'corpo_parada').setScale(alto / folha.altura);
      }
      t.img.setOrigin(0.5, 1);
    }
  }

  constructor(private cena: Scene, eu: string) {
    const ids = (Object.keys(PERSONAGENS) as Id[]).filter((id) => id !== eu && cena.textures.exists(id));
    this.torcida = ids.map((id, i) => {
      const p: Personagem = PERSONAGENS[id];
      const folha = preparaFolha(cena, p);
      const q = 'corpo_parada1' in folha.quadros ? 'corpo_parada1' : 'corpo_parada';
      const x = (i - (ids.length - 1) / 2) * 235;
      const img = cena.add.image(x, 530, id, q).setOrigin(0.5, 1).setDepth(3).setFlipX(x > 0).setTint(0xc4bccb);
      return { id, img: img.setScale(((p.altura / 340) * 178) / folha.altura), y: 530, pulo: 0 };
    });
  }

  /** Alguem da torcida falou: da um pulo. */
  pula(id: string) {
    const t = this.torcida.find((x) => x.id === id);
    if (t) t.pulo = 1;
  }

  /** Troca o lugar inteiro. O ceu fica mais longe que o chao. */
  vai(n: number) {
    const { cena } = this;
    const v = VIAGENS[n];
    const chave = chaveDe(`viagem/${v.id}`);
    this.lugar?.ceu.destroy();
    this.lugar?.chao.destroy();
    this.lugar = null;
    this.clima?.destroy();
    this.clima = null;
    if (cena.textures.exists(chave)) {
      const { width: w, height: h } = cena.textures.get(chave).getSourceImage();
      const nova = (largura: number) => cena.add.image(0, PISO, chave).setOrigin(0.5, v.piso).setScale(largura / w);
      const [ceu, chao] = [nova(BOTECO.largura * 1.14).setDepth(2), nova(BOTECO.largura).setDepth(2.1)];
      ceu.setCrop(0, 0, w, h * v.piso + 2);
      chao.setCrop(0, h * v.piso, w, h * (1 - v.piso));
      this.lugar = { ceu, chao };
    }
    this.acende(v.letreiro);
    this.veste(v.id);
    const x = { min: -780, max: 900 };
    if (v.clima === 'chuva') {
      if (!cena.textures.exists('pingo')) cena.make.graphics({}, false).fillStyle(0xbfd8ff).fillRect(0, 0, 3, 30).generateTexture('pingo', 3, 30).destroy();
      this.clima = cena.add.particles(0, -40, 'pingo', { x, speedY: { min: 1000, max: 1300 }, speedX: -150, rotate: 7, lifespan: 720, frequency: 20, quantity: 2, alpha: { min: 0.2, max: 0.45 } }).setDepth(24);
    } else if (v.clima === 'petalas') this.clima = cena.add.particles(0, -30, 'folha', { x, tint: [0xffa8c8, 0xffd0e0, 0xff7aa8], speedY: { min: 60, max: 130 }, speedX: { min: -60, max: 20 }, rotate: { min: 0, max: 360 }, lifespan: 6500, frequency: 190, alpha: 0.85 }).setDepth(24);
    else if (v.clima === 'vapor') this.clima = cena.add.particles(0, 545, 'poeira', { x, tint: [0xffffff, 0xcfd6ea], speedY: { min: -110, max: -50 }, scale: { start: 1.4, end: 4 }, alpha: { start: 0.35, end: 0 }, lifespan: 2600, frequency: 170 }).setDepth(4);
  }

  /** O nome dele em lampadas, em qualquer lugar do mundo. Desce do alto. */
  private acende(frase: string) {
    this.letreiro?.g.destroy();
    const letra = (y: number, s: string, tam: number, cor: string) => this.cena.add.text(0, y, s, { fontFamily: '"Press Start 2P"', fontSize: `${tam}px`, color: cor, stroke: '#5a0a34', strokeThickness: 8 }).setOrigin(0.5);
    const [nome, sub] = [letra(-14, 'THALUXO', 46, '#ffe27a'), letra(36, frase, 17, '#ffffff')];
    const w = Math.max(nome.width, sub.width) + 70;
    const caixa = this.cena.add.graphics().fillStyle(0x150a1e).fillRoundedRect(-w / 2 - 6, -66, w + 12, 138, 16).fillStyle(0xd81e5b).fillRoundedRect(-w / 2, -60, w, 126, 12).fillStyle(0x7a0c3c).fillRoundedRect(-w / 2 + 18, -42, w - 36, 90, 8);
    const lampadas = this.cena.add.graphics();
    const g = this.cena.add.container(0, -140, [caixa, lampadas, nome, sub]).setDepth(2.2);
    this.cena.tweens.add({ targets: g, y: 226, delay: 350, duration: 700, ease: 'Back.Out' });
    this.letreiro = { g, lampadas, w };
  }

  passo(animo: number, k: number, foco: number) {
    if (this.lugar) this.lugar.ceu.x = foco * 0.4;
    if (this.letreiro) { // as lampadas correm em volta, devagar
      const { g, lampadas, w } = this.letreiro;
      g.x = foco * 0.4;
      const passo = Math.floor(this.cena.time.now / 420);
      lampadas.clear();
      const n = Math.floor(w / 34);
      for (let i = 0; i <= n; i++) for (const y of [-51, 57]) lampadas.fillStyle((i + passo) % 3 ? 0xffd23f : 0xfffbe0).fillCircle(-w / 2 + 12 + (i * (w - 24)) / n, y, 5);
    }
    const t = this.cena.time.now / 1000;
    this.torcida.forEach((g, i) => {
      g.pulo *= 0.95 ** k;
      g.img.y = g.y - Math.abs(Math.sin(t * 9 + i)) * 30 * Math.max(animo, g.pulo) + Math.sin(t * 2 + i * 2) * 2;
    });
  }
}
