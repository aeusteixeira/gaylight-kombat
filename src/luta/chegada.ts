import type { GameObjects, Scene } from 'phaser';
import { CHAO } from '../config/ajustes';
import { carregaImagem, chaveDe } from '../cenas/cinema';

/** Casas de assets/cenas/chegada/<id>.png: cinco desenhos em casas iguais, com o chao na mesma linha. */
export const CASA = { cai: 0, estatela: 1, tonta: 2, escuta: 3, reage: 4 } as const;
export type CasaDaChegada = keyof typeof CASA;
const CASAS = 5;
const PE = 0.94; // onde fica o chao dentro da casa
const CORPO = 0.8; // quanto da casa ocupa quem esta de pe
const CAI = 24; // quadros ate despencar do portal
const VOO = 34; // quadros no ar
const PRESA = 70; // quadros estatelada, antes de sentar

export const pedeChegada = (cena: Scene, id: string) => carregaImagem(cena, `chegada/${id}`);

/** Quem joga cai do portal e reage a voz, com desenho proprio. No fim devolve o corpo de sempre. */
export class Chegada {
  private img: GameObjects.Image;
  private t = 0;
  private casa: CasaDaChegada = 'cai';
  private tranco = 0; // 1 = acabou de trocar de desenho
  private escala: number;

  constructor(cena: Scene, id: string, private x: number, altura: number, private bateu: () => void) {
    const textura = cena.textures.get(chaveDe(`chegada/${id}`));
    const { width, height } = textura.getSourceImage();
    if (!textura.has('c0')) for (let i = 0; i < CASAS; i++) textura.add(`c${i}`, 0, (i * width) / CASAS, 0, width / CASAS, height);
    this.escala = altura / (height * CORPO);
    this.img = cena.add.image(x, -900, textura.key, 'c0').setOrigin(0.5, PE).setDepth(10);
  }

  static temDesenho(cena: Scene, id: string) {
    return cena.textures.exists(chaveDe(`chegada/${id}`));
  }

  /** Troca de desenho com um pulinho. */
  faz(casa: CasaDaChegada) {
    if (casa === this.casa) return;
    this.casa = casa;
    this.tranco = 1;
    this.img.setFrame(`c${CASA[casa]}`);
  }

  passo() {
    const { img, escala } = this;
    const t = ++this.t;
    this.tranco *= 0.86;
    let [y, giro, sx, sy] = [CHAO, 0, 1 - this.tranco * 0.16, 1 + this.tranco * 0.2];
    if (this.casa === 'cai') {
      const a = Math.min(1, Math.max(0, (t - CAI) / VOO));
      y = CHAO - 820 * (1 - a * a);
      giro = Math.sin(t * 0.5) * 0.09;
      if (a === 1) {
        this.faz('estatela');
        this.tranco = -1.6; // achata no baque
        this.bateu();
      }
    } else if (this.casa === 'estatela') {
      giro = Math.sin(t * 0.55) * 0.035; // as pernas balancam
      if (t > CAI + VOO + PRESA) this.faz('tonta');
    } else if (this.casa === 'tonta') giro = Math.sin(t * 0.07) * 0.05;
    else sy += Math.sin(t * 0.07) * 0.012; // respira
    img.setPosition(this.x, y).setRotation(giro).setScale(escala * sx, escala * sy);
  }

  /** Volta para o corpo da luta. */
  fim() {
    this.img.destroy();
  }
}
