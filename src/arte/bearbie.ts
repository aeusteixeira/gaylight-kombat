import type { GameObjects, Scene } from 'phaser';
import { carregaImagem, chaveDe } from '../cenas/cinema';

// A BEARBIE por dentro: telao, DJ, globo, a pista das ursas e o canto do pilates. Folhas 4 por 4 em assets/cenas/pecas/bearbie-*.
const BATIDA = 60000 / 128; // assets/sons/musica-bearbie.mp3
const FOLHAS = ['pista-a', 'pista-b', 'turma', 'coisas', 'telao', 'neon', 'piso', 'palco'] as const;
type Folha = (typeof FOLHAS)[number];
/** Onde fica o miolo do telao, na luta. */
const TELAO = { x: 0, y: 277 };

export function carregaBearbie(cena: Scene) {
  for (const f of FOLHAS) carregaImagem(cena, `pecas/bearbie-${f}`);
}

interface Coisa { img: GameObjects.Image; x: number; y: number; solta: number }

/** Quem dança: [folha, linha, x, y, altura da casa, quanto acompanha a camera]. A fila de tras fica menor e mais longe. */
const PISTA: [Folha, number, number, number, number, number][] = [
  ['pista-a', 3, -192, 520, 168, 0.12], ['pista-b', 0, 192, 520, 168, 0.12], ['pista-a', 2, 352, 520, 168, 0.12],
  ['pista-a', 0, -262, 541, 212, 0], ['pista-b', 3, -122, 541, 212, 0], ['pista-a', 1, 122, 541, 212, 0], ['pista-b', 2, 262, 541, 212, 0], ['pista-b', 1, 792, 556, 212, 0],
];
const PASSOS = [0, 1, 2, 1];
const PULA = 3; // no ar, de leque aberto
const GLOBO: [number, boolean][] = [[4, false], [5, false], [6, false], [7, false], [6, true], [5, true]];

export class Bearbie {
  private coisas: Coisa[] = [];
  private pista: (Coisa & { linha: number; pulo: number })[] = [];
  private piso: GameObjects.Image[] = [];
  private neon: GameObjects.Image | null;
  private cara: Coisa | null;
  private dj: Coisa | null;
  private globo: Coisa | null;
  private aparelho: Coisa | null;
  private professora: Coisa | null;
  private amigas: Coisa | null;
  private garcom: Coisa | null;
  private grito: GameObjects.Text;
  private baloes: { img: GameObjects.Image; estoura: number; nasce: number }[] = [];
  private gente: { setVisible(v: boolean): unknown }[] = [];
  private animadas = 0; // ate quando a pista pula de leque aberto
  private acabou = 0;

  constructor(private cena: Scene) {
    const { add } = cena;
    // Tres grupos de azulejo que acendem cada um na sua vez, bem devagar.
    const piso = chaveDe('pecas/bearbie-piso');
    if (cena.textures.exists(piso)) {
      const t = cena.textures.get(piso);
      const { width, height } = t.getSourceImage();
      for (let i = 0; i < 3; i++) {
        if (!t.has(`p${i}`)) t.add(`p${i}`, 0, 0, (i * height) / 3, width, height / 3);
        this.piso.push(add.image(0, 508, piso, `p${i}`).setOrigin(0.5, 0).setScale(1740 / width).setDepth(0.1));
      }
    }
    const inteira = (f: Folha, y: number, solta: number, fundo: number) => {
      const chave = chaveDe(`pecas/bearbie-${f}`);
      if (!cena.textures.exists(chave)) return null;
      const img = add.image(0, y, chave).setDepth(fundo);
      this.coisas.push({ img, x: 0, y, solta });
      return img.setScale(1740 / 1672);
    };
    this.neon = inteira('neon', 168, 0.62, -1.9);
    inteira('telao', TELAO.y, 0.62, -1.9);
    this.cara = this.poe('coisas', 8, TELAO.x, TELAO.y + 66, 150, 0.62, -1.85);
    this.globo = this.poe('coisas', 4, 372, 262, 150, 0.5, -1.7);
    inteira('palco', 498, 0.4, -1.25);
    this.dj = this.poe('turma', 0, 0, 490, 166, 0.4, -1.2);
    this.aparelho = this.poe('turma', 4, -452, 534, 226, 0, 0.9);
    this.professora = this.poe('turma', 6, -335, 536, 208, 0, 0.8);
    this.amigas = this.poe('turma', 3, 445, 540, 214, 0, 0.9);
    this.garcom = this.poe('turma', 14, -900, 515, 172, 0.12, 0.45);
    for (const [f, linha, x, y, altura, solta] of PISTA) {
      const p = this.poe(f, linha * 4, x, y, altura, solta, solta ? 0.5 : 1);
      if (!p) continue;
      const u = { ...p, linha, pulo: 0 };
      p.img.setInteractive().on('pointerdown', () => { u.pulo = cena.time.now + 900; }); // cutucou, ela pula
      this.pista.push(u);
      this.gente.push(p.img);
    }
    this.grito = add.text(0, 0, 'SEGURA O\nABDÔMEN!', { fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#fff6c8', align: 'center', stroke: '#3a0f38', strokeThickness: 7 }).setOrigin(0.5, 1).setLineSpacing(6).setDepth(1.2).setAlpha(0);
    for (const c of [this.dj, this.aparelho, this.professora, this.amigas, this.garcom]) if (c) this.gente.push(c.img);
    this.gente.push(this.grito);
  }

  private quadro(folha: Folha, n: number): [string, string] | null {
    const chave = chaveDe(`pecas/bearbie-${folha}`);
    if (!this.cena.textures.exists(chave)) return null;
    const t = this.cena.textures.get(chave);
    const { width, height } = t.getSourceImage();
    for (let i = 0; i < 16; i++) if (!t.has(`c${i}`)) t.add(`c${i}`, 0, ((i % 4) * width) / 4, (Math.floor(i / 4) * height) / 4, width / 4, height / 4);
    return [chave, `c${n}`];
  }

  private poe(folha: Folha, n: number, x: number, y: number, altura: number, solta: number, fundo: number): Coisa | null {
    const q = this.quadro(folha, n);
    if (!q) return null;
    if (fundo > 0) { // tem pe no chao, tem sombra
      const sombra = this.cena.add.image(x, y - 3, 'sombra').setDepth(0.3).setAlpha(0.55);
      sombra.setScale((altura * 0.72) / sombra.width, 0.6);
      this.coisas.push({ img: sombra, x, y, solta });
      this.gente.push(sombra);
    }
    const img = this.cena.add.image(x, y, ...q).setOrigin(0.5, 1).setDepth(fundo);
    const c = { img: img.setScale(altura / img.height), x, y, solta };
    this.coisas.push(c);
    return c;
  }

  private troca(c: { img: GameObjects.Image } | null, n: number) {
    if (c && c.img.frame.name !== `c${n}`) c.img.setFrame(`c${n}`, false, false);
  }

  /** Golpe forte: a pista inteira pula e os leques abrem juntos. */
  golpe() {
    this.animadas = this.cena.time.now + 1400;
  }

  /** Fim da luta: chapeu de festa no telao e os baloes sobem para estourar. */
  festa() {
    if (this.acabou) return;
    this.acabou = this.cena.time.now;
    for (let i = 0; i < 10; i++) {
      const q = this.quadro('coisas', 2);
      if (!q) return;
      const img = this.cena.add.image(-620 + i * 138, 900, ...q).setDepth(i % 2 ? 1.1 : -1.1).setVisible(false);
      this.baloes.push({ img: img.setScale((i % 2 ? 128 : 100) / img.height).setTint(i % 3 ? 0xffffff : 0xd8b0ff), nasce: i * 190, estoura: 1500 + ((i * 7) % 10) * 260 });
    }
  }

  /** A luta foi para outro lugar. */
  esvazia() {
    for (const g of this.gente) g.setVisible(false);
    for (const p of this.piso) p.setVisible(false);
  }

  passo(foco: number) {
    const agora = this.cena.time.now;
    const t = agora / 1000;
    const batida = Math.floor(agora / BATIDA);
    const sobe = Math.abs(Math.sin((agora / BATIDA) * Math.PI));
    const pula = agora < this.animadas || this.acabou > 0;
    for (const c of this.coisas) c.img.x = c.x + foco * c.solta;
    this.piso.forEach((p, i) => p.setAlpha(0.42 + 0.42 * Math.sin(t * 0.8 + (i * Math.PI * 2) / 3)));
    this.neon?.setAlpha(0.4 + 0.35 * Math.sin(t * 0.9));

    this.troca(this.cara, this.acabou ? 11 : agora < this.animadas ? 10 : t % 5 > 4.55 ? 9 : 8);
    if (this.cara) this.cara.img.y = this.cara.y - sobe * (pula ? 7 : 3);
    const [face, vira] = GLOBO[Math.floor(t / 0.42) % GLOBO.length];
    this.troca(this.globo, face);
    this.globo?.img.setFlipX(vira);
    this.troca(this.dj, pula ? 2 : Math.floor(batida / 2) % 2);

    this.pista.forEach((p, i) => {
      const alta = pula || agora < p.pulo;
      // No fim da luta elas pulam uma sim, uma nao; no golpe, todas juntas.
      const noAr = this.acabou && agora >= this.animadas ? (batida + i) % 2 === 0 : alta;
      this.troca(p, p.linha * 4 + (noAr ? PULA : PASSOS[(batida + i) % 4]));
      p.img.y = p.y - sobe * (noAr ? 24 : 5);
    });
    this.troca(this.amigas, pula || t % 7 > 4 ? 13 : 3);
    this.troca(this.aparelho, Math.floor(t / 1.6) % 2 ? 5 : 4);
    // Ela anota, encara e, de vez em quando, grita.
    const vez = t % 13;
    this.troca(this.professora, vez > 10.4 ? 7 : vez > 5 ? 12 : 6);
    const aparece = vez > 10.4 ? Math.min(1, (vez - 10.4) * 6, (13 - vez) * 4) : 0;
    this.grito.setAlpha(aparece).setPosition((this.professora?.x ?? 0) - 10, 318);
    // A bandeja atravessa a pista por tras de todo mundo.
    if (this.garcom) {
      const volta = (t * 46) % 2100;
      this.garcom.img.x = -1050 + volta + foco * this.garcom.solta;
      this.troca(this.garcom, 14 + (Math.floor(t / 0.3) % 2));
    }
    const f = agora - this.acabou;
    for (const b of this.baloes) {
      if (f < b.nasce) continue;
      const v = f - b.nasce;
      const ate = b.estoura - b.nasce;
      b.img.setVisible(v < ate + 170).setPosition(b.img.x + Math.sin(v / 330) * 0.4, 700 - Math.min(v, ate) * 0.26);
      this.troca(b, v < ate ? 2 : 3);
    }
  }
}
