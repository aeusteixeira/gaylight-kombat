import type { GameObjects, Scene } from 'phaser';
import { noRitmo } from '../config/cenas/ritmo';
import type { Ator, Chave, Mundo } from '../config/cenas/tipos';

// Cena em profundidade: cada desenho tem lugar no mundo (x, y, z) e a camera anda no meio deles.
// Unidade: 1 = a altura da tela para quem esta a distancia 1 da camera. y cresce para baixo.

type Estado = Required<Omit<Chave, 'em' | 'curva'>>;
const PADRAO: Estado = { x: 0, y: 0, z: 1, giro: 0, alto: 1, alfa: 1 };
const CAMERA: Estado = { ...PADRAO, z: 0 };
const PERTO = 0.07; // mais perto que isto, ja passou da camera

const curva = (a: number, c: Chave['curva'] = 'suave') => (c === 'bate' ? 1 - (1 - a) ** 4 : c === 'acelera' ? a ** 2.6 : c === 'reta' ? a : a * a * (3 - 2 * a));

/** Valor no instante `a`. O que a chave nao diz continua como estava na anterior. */
function em(chaves: Chave[], a: number, base: Estado): Estado {
  let de = { ...base, ...chaves[0] };
  let desde = chaves[0]?.em ?? 0;
  for (const c of chaves.slice(1)) {
    const ate = { ...de, ...c };
    if (a < c.em) {
      const k = curva(Math.max(0, (a - desde) / (c.em - desde)), c.curva);
      const r = { ...de };
      for (const n of ['x', 'y', 'z', 'giro', 'alto', 'alfa'] as const) r[n] = de[n] + (ate[n] - de[n]) * k;
      return r;
    }
    de = ate;
    desde = c.em;
  }
  return de;
}

export interface Peca { ator: Ator; img: GameObjects.Image; copia: number; larga?: number }

export class Palco3d {
  readonly caixa: GameObjects.Container;
  private riscos: GameObjects.Graphics[] = [];
  private pontos: { x: number; y: number; z: number }[][] = [];
  private antes: Estado | null = null;
  private liga: GameObjects.Graphics | null = null;
  private trilho: GameObjects.Graphics | null = null;

  constructor(private cena: Scene, private mundo: Mundo, private pecas: Peca[]) {
    this.caixa = cena.add.container(0, 0, pecas.map((p) => p.img));
    if (mundo.trilho) this.caixa.add((this.trilho = cena.add.graphics().setBlendMode('ADD')));
    if (mundo.constelacao) this.caixa.add((this.liga = cena.add.graphics().setBlendMode('ADD')));
    // Mesmo sorteio toda vez: a cena sai sempre igual.
    let n = 7;
    const sorte = () => ((n = (n * 16807) % 2147483647) / 2147483647);
    for (const f of mundo.campos ?? []) {
      const g = cena.add.graphics();
      this.riscos.push(g);
      this.caixa.add(g);
      this.pontos.push(Array.from({ length: f.quantos }, () => ({ x: sorte(), y: sorte(), z: sorte() })));
    }
  }

  /** a: de 0 a 1 no plano. t: ms do plano, para o que balanca sozinho. */
  pinta(a: number, t: number, treme: number, parado: boolean) {
    const { width: w, height: h } = this.cena.scale;
    if (this.mundo.ritmo) a = noRitmo(this.mundo.ritmo, a);
    const cam = em(this.mundo.camera, a, CAMERA);
    // Mao de quem filma: um balanco que quase nao se percebe.
    const solta = this.mundo.mao ?? 0.006;
    cam.x += Math.sin(t * 0.0011) * solta + (parado ? 0 : (Math.random() - 0.5) * treme);
    cam.y += Math.sin(t * 0.0017 + 1) * solta + (parado ? 0 : (Math.random() - 0.5) * treme);
    const [cs, sn] = [Math.cos(-cam.giro), Math.sin(-cam.giro)];
    const projeta = (x: number, y: number, z: number) => {
      const d = z - cam.z;
      const k = 1 / Math.max(PERTO, d);
      const [px, py] = [(x - cam.x) * k, (y - cam.y) * k];
      return { d, k, x: w / 2 + (px * cs - py * sn) * h, y: h / 2 + (px * sn + py * cs) * h };
    };

    for (const { ator, img, copia, larga } of this.pecas) {
      const e = em(ator.chaves, a, PADRAO);
      const [de, ate] = ator.quando ?? [0, 1];
      const b = ator.balanca;
      if (b) {
        e.y += Math.sin(t * b.ritmo + copia) * b.quanto;
        e.giro += Math.sin(t * b.ritmo * 0.7 + copia) * (b.giro ?? 0);
      }
      if (ator.sacode && !parado) {
        e.x += (Math.random() - 0.5) * ator.sacode;
        e.y += (Math.random() - 0.5) * ator.sacode;
      }
      const passo = larga ? (e.alto * larga) * 0.996 : 0;
      const p = projeta(e.x + passo * copia, e.y, e.z);
      // Quem chega na lente some aos poucos, em vez de estourar na tela.
      const some = Math.min(1, Math.max(0, (p.d - PERTO) / 0.16));
      // Fogo nao tem ritmo: tres ondas que nunca se encontram.
      const chama = ator.luz === undefined ? 1 : 0.8 + 0.09 * Math.sin(t * 0.013) + 0.07 * Math.sin(t * 0.031 + 1) + 0.04 * Math.sin(t * 0.071);
      const alfa = e.alfa * some * chama;
      img.setVisible(a >= de && (a < ate || ate >= 1) && alfa > 0.01);
      if (!img.visible) continue;
      if (ator.anima) img.setFrame(`p${ator.anima.casas[Math.floor(t / ator.anima.ms) % ator.anima.casas.length]}`, false, false);
      const s = (e.alto * h * p.k) / (ator.pose ? 340 : img.height);
      img.setPosition(p.x, p.y).setAlpha(alfa).setRotation(e.giro - cam.giro).setDepth(-e.z);
      img.setScale(s * (ator.vira ? -1 : 1) * (larga && copia % 2 ? -1 : 1), s);
    }

    (this.mundo.campos ?? []).forEach((f, i) => {
      const g = this.riscos[i].clear().setDepth(-(f.z?.[0] ?? 0.3));
      const [z0, z1] = f.z ?? [0.3, 3];
      const an = this.antes ?? cam;
      for (const q of this.pontos[i]) {
        // A caixa de pontos acompanha a camera: nunca acaba.
        const z = z0 + q.z * (z1 - z0);
        const L = 2.4 * z1;
        const roda = (v: number, c: number, anda: number) => ((((v * L + anda * t * 0.001 - c) % L) + L) % L) - L / 2 + c;
        const x = roda(q.x, cam.x, f.anda?.[0] ?? 0);
        const y = roda(q.y, cam.y, f.anda?.[1] ?? 0);
        const p = projeta(x, y, z + cam.z);
        if (p.x < -40 || p.x > w + 40 || p.y < -80 || p.y > h + 80) continue;
        const tam = Math.max(1.5, f.tam * h * p.k);
        // O rastro e o quanto o ponto andou na tela desde o quadro anterior.
        const dy = Math.max(-h * 0.5, Math.min(h * 0.5, ((cam.y - an.y) * h + (f.anda?.[1] ?? 0) * h * 0.016) * p.k)) * (f.rastro ?? 0);
        g.fillStyle(f.cor, Math.min(1, (f.alfa ?? 0.8) * (0.5 + q.x * 0.5))).fillRect(p.x, p.y - Math.max(0, dy), tam, tam + Math.abs(dy));
      }
    });
    const f = this.mundo.trilho;
    if (f && this.trilho) {
      // Fica logo a frente do fundo: tudo que esta no caminho passa por cima dela.
      const g = this.trilho.clear().setDepth(-(cam.z + 9.4));
      const [perto, longe] = [cam.z + 0.45, cam.z + 40];
      for (const [k, alfa] of [[1, 0.16], [0.45, 0.28], [0.1, 0.95]]) {
        const [a1, a2, b1, b2] = [projeta(-f.meia * k, f.y, perto), projeta(f.meia * k, f.y, perto), projeta(f.meia * k, f.y, longe), projeta(-f.meia * k, f.y, longe)];
        g.fillStyle(f.cor, alfa).fillPoints([a1, a2, b1, b2] as unknown as Phaser.Math.Vector2[], true);
      }
      // As marcas passando dao a velocidade.
      for (let z = Math.ceil(perto); z < cam.z + 14; z++) {
        const [e, d] = [projeta(-f.meia * 1.25, f.y, z), projeta(f.meia * 1.25, f.y, z)];
        g.lineStyle(Math.min(14, 9 * e.k), f.cor, Math.min(0.9, e.k * 1.6)).lineBetween(e.x, e.y, d.x, d.y);
      }
    }
    const c = this.mundo.constelacao;
    if (c && this.liga) {
      const g = this.liga.clear().setDepth(-c.z + 0.01);
      const [de, ate] = c.quando;
      const claro = Math.max(0, Math.min(1, (c.some - a) / 0.1));
      const onde = ([x, y]: [number, number]) => projeta(c.x + (x - 0.5) * c.alto, c.y + (y - 0.5) * c.alto, c.z);
      const feitos = ((a - de) / (ate - de)) * c.tracos.length;
      const acesas = new Map<number, number>();
      if (claro > 0) c.tracos.forEach(([i, j], n) => {
        const k = Math.min(1, feitos - n);
        if (k <= 0) return;
        const [p, q] = [onde(c.pontos[i]), onde(c.pontos[j])];
        const [x, y] = [p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k];
        for (const [grosso, cor, alfa] of [[12, 0x3ad8ff, 0.16], [3.5, 0xc8f6ff, 0.9]]) g.lineStyle(grosso, cor, alfa * claro).lineBetween(p.x, p.y, x, y);
        if (!acesas.has(i)) acesas.set(i, feitos - n);
        if (k >= 1) acesas.set(j, feitos - n - 1);
      });
      for (const [i, faz] of acesas) {
        const p = onde(c.pontos[i]);
        const r = 7 + Math.max(0, 1 - faz) * 13 + Math.sin(t * 0.004 + i) * 1.5; // acende maior e assenta
        g.fillStyle(0x3ad8ff, 0.22 * claro).fillCircle(p.x, p.y, r * 2.2);
        g.fillStyle(0xffffff, claro).fillTriangle(p.x - r * 0.35, p.y, p.x + r * 0.35, p.y, p.x, p.y - r * 1.6).fillTriangle(p.x - r * 0.35, p.y, p.x + r * 0.35, p.y, p.x, p.y + r * 1.6);
        g.fillTriangle(p.x, p.y - r * 0.35, p.x, p.y + r * 0.35, p.x - r * 1.6, p.y).fillTriangle(p.x, p.y - r * 0.35, p.x, p.y + r * 0.35, p.x + r * 1.6, p.y);
      }
    }
    this.antes = { ...cam };
    this.caixa.sort('depth');
  }
}
