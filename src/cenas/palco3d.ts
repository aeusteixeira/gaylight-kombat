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

/** Casas com a pessoa so do peito para cima, cortada reta embaixo, por folha. As que ficam atras do balcao nao entram. */
const BUSTOS: Record<string, number[]> = { vninja: [0, 1, 2, 3, 4, 5, 13], vbeco: [1, 2, 3], sumida: [5, 6, 7], vcenas: [1, 3], vporre: [10, 11], pil: [7, 8, 13, 14], elastica: [2], 'milita-papa': [8, 9, 10, 11] };

export class Palco3d {
  readonly caixa: GameObjects.Container;
  private riscos: GameObjects.Graphics[] = [];
  private pontos: { x: number; y: number; z: number }[][] = [];
  private antes: Estado | null = null;
  private liga: GameObjects.Graphics | null = null;
  private trilho: GameObjects.Graphics | null = null;
  private miolo: GameObjects.Graphics | null = null;
  private riscosDeLuz: GameObjects.Graphics | null = null;
  private pressa = 0; // quanto a camera anda por quadro, amaciado

  constructor(private cena: Scene, private mundo: Mundo, private pecas: Peca[], private beira = Infinity) {
    this.caixa = cena.add.container(0, 0, pecas.map((p) => p.img));
    if (mundo.trilho) {
      this.caixa.add((this.trilho = cena.add.graphics()));
      this.caixa.add((this.miolo = cena.add.graphics().setBlendMode('ADD')));
      this.caixa.add((this.riscosDeLuz = cena.add.graphics().setBlendMode('ADD')));
    }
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

  /** A linha do tempo: um raio de luz ate o horizonte, e a camera viajando dentro dele com os riscos passando em volta. */
  private pintaRaio(f: NonNullable<Mundo['trilho']>, cam: Estado, t: number, w: number, h: number, projeta: (x: number, y: number, z: number) => { d: number; k: number; x: number; y: number }) {
    const anda = Math.min(0.9, Math.abs(cam.z - (this.antes?.z ?? cam.z)));
    this.pressa += (anda - this.pressa) * 0.12;
    const forma = (g: GameObjects.Graphics, p: { x: number; y: number }[]) => g.fillPoints(p as unknown as Phaser.Math.Vector2[], true);
    // Fica logo a frente do fundo: tudo que esta no caminho passa por cima dele.
    const g = this.trilho!.clear().setDepth(-(cam.z + 9.4));
    const [perto, longe] = [cam.z + 0.45, cam.z + 60];
    const pulsa = 1 + Math.sin(t * 0.004) * 0.05;
    // Da beira para o miolo: violeta, azul, ciano, verde, a cor do plano e branco. Muitas camadas finas, para nao aparecer degrau.
    const CORES = [0x7a3dff, 0x2f6dff, 0x2fd8ff, 0x6affc0, f.cor, 0xff9ad0, 0xfff0c8, 0xffffff];
    const mistura = (u: number) => {
      const n = Math.min(CORES.length - 2, Math.floor(u * (CORES.length - 1)));
      const k = u * (CORES.length - 1) - n;
      const canal = (b: number) => Math.round(((CORES[n] >> b) & 255) * (1 - k) + ((CORES[n + 1] >> b) & 255) * k) << b;
      return canal(16) | canal(8) | canal(0);
    };
    const CAMADAS = 30;
    for (let i = 0; i < CAMADAS; i++) {
      const u = i / (CAMADAS - 1);
      const m = f.meia * (2.9 - 2.6 * u) * pulsa;
      // Cada camada desliza um pouco para um lado: a luz ondula por dentro.
      const o = Math.sin(t * 0.003 + i * 0.7) * f.meia * 0.05;
      g.fillStyle(mistura(u), 0.03 + 0.13 * u);
      forma(g, [projeta(o - m, f.y, perto), projeta(o + m, f.y, perto), projeta(m, f.y, longe), projeta(-m, f.y, longe)]);
    }
    // O brilho por cima, somado, e o clarao de onde o raio vem.
    const b = this.miolo!.clear().setDepth(-(cam.z + 9.39));
    for (let i = 0; i < 12; i++) {
      const m = f.meia * (1.1 - i * 0.075) * pulsa;
      b.fillStyle(0xfff0d0, 0.045);
      forma(b, [projeta(-m, f.y, perto), projeta(m, f.y, perto), projeta(m, f.y, longe), projeta(-m, f.y, longe)]);
    }
    const fuga = projeta(cam.x, cam.y + (f.y - cam.y) * 0.4, cam.z + 60);
    for (let i = 0; i < 18; i++) {
      const u = i / 17;
      b.fillStyle(mistura(0.2 + u * 0.8), 0.02 + u * u * 0.2).fillCircle(fuga.x, fuga.y, h * (0.3 * (1 - u) ** 1.5 + 0.018) * pulsa);
    }

    const r = this.riscosDeLuz!.clear().setDepth(-(cam.z + 0.2));
    // Risco: fino nas pontas, claro no meio, sempre apontando para o fim do caminho.
    const risco = (x: number, y: number, z: number, longo: number, grosso: number, cor: number, alfa: number) => {
      const [a, m, b] = [projeta(x, y, z), projeta(x, y, z + longo * 0.3), projeta(x, y, z + longo)];
      if (a.d < 0.12 || Math.min(a.x, b.x) > w || Math.max(a.x, b.x) < 0 || Math.min(a.y, b.y) > h || Math.max(a.y, b.y) < 0) return;
      const compr = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const [nx, ny] = [(-(a.y - b.y) / compr) * grosso * h * m.k, ((a.x - b.x) / compr) * grosso * h * m.k];
      for (const [k, c, v] of [[3.2, cor, 0.16], [1.8, cor, 0.3], [0.7, 0xffffff, 0.8]]) {
        r.fillStyle(c, alfa * v);
        forma(r, [a, { x: m.x + nx * k, y: m.y + ny * k }, b, { x: m.x - nx * k, y: m.y - ny * k }]);
      }
    };
    const VOLTA = 8;
    const longo = 0.9 + this.pressa * 9;
    const forte = Math.min(1, 0.4 + this.pressa * 2.2);
    const cores = [0x9fe8ff, 0x4f9cff, 0xffe08a, 0xa06aff, 0xff9ad8, 0x7affc8];
    for (let i = 0; i < 72; i++) {
      const [a, b, c] = [(i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.569840) % 1];
      const d = (((c * VOLTA - cam.z) % VOLTA) + VOLTA) % VOLTA + 0.15;
      const some = Math.min(1, (VOLTA - d) / 2.5) * Math.min(1, d / 0.4);
      const [ang, raio] = [a * Math.PI * 2, 1.05 + b * 0.9];
      risco(Math.cos(ang) * raio * 1.35, Math.sin(ang) * raio * 0.9, cam.z + d, longo, 0.005 + ((i * 0.37) % 1) ** 3 * 0.022, cores[i % 6], some * forte * 0.75);
      // E os que correm dentro do raio.
      if (i % 4 === 0) risco((a - 0.5) * f.meia * 2, f.y, cam.z + d, longo * 1.2, 0.004, 0xffffff, some * 0.6);
    }
  }

  /** a: de 0 a 1 no plano. t: ms do plano, para o que balanca sozinho. */
  pinta(a: number, t: number, treme: number, parado: boolean) {
    const { width: w, height: h } = this.cena.scale;
    if (this.mundo.ritmo) a = noRitmo(this.mundo.ritmo, a);
    const cam = em(this.mundo.camera, a, CAMERA);
    const eixo = cam.x; // antes de tremer
    // Mao de quem filma: um balanco que quase nao se percebe.
    const solta = this.mundo.mao ?? 0.006;
    cam.x += Math.sin(t * 0.0011) * solta + (parado ? 0 : (Math.random() - 0.5) * treme);
    cam.y += Math.sin(t * 0.0017 + 1) * solta + (parado ? 0 : (Math.random() - 0.5) * treme);
    const [cs, sn] = [Math.cos(-cam.giro), Math.sin(-cam.giro)];
    const projeta = (x: number, y: number, z: number) => {
      const d = z - cam.z;
      const k = (this.mundo.lente ?? 1) / Math.max(PERTO, d);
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
      if (ator.junto) e.x += eixo;
      if (ator.semFim && passo) e.x += Math.round((cam.x - e.x) / (2 * passo)) * 2 * passo; // de dois em dois: a copia do lado e espelhada
      const p = projeta(e.x + passo * copia, e.y, e.z);
      // Quem chega na lente some aos poucos, em vez de estourar na tela.
      const some = Math.min(1, Math.max(0, (p.d - PERTO) / 0.16));
      // Fogo nao tem ritmo: tres ondas que nunca se encontram.
      const chama = ator.luz === undefined ? 1 : 0.8 + 0.09 * Math.sin(t * 0.013) + 0.07 * Math.sin(t * 0.031 + 1) + 0.04 * Math.sin(t * 0.071);
      const alfa = e.alfa * some * chama;
      img.setVisible(a >= de && (a < ate || ate >= 1) && alfa > 0.01);
      if (!img.visible) continue;
      const q = Math.min(1, Math.max(0, (a - de) / (ate - de)));
      const casas = ator.anima?.casas;
      if (casas) img.setFrame(`p${casas[ator.anima!.uma ? Math.min(casas.length - 1, Math.floor(q * casas.length)) : Math.floor(t / ator.anima!.ms) % casas.length]}`, false, false);
      let s = (e.alto * h * p.k) / (ator.pose ? 340 : img.height);
      if (ator.cobre) s = Math.max(s, (2 * Math.max(p.x, w - p.x)) / img.width);
      const roda = ator.rodopia ? Math.cos((ator.rodopia.freia ? 1 - q : q) ** 2 * ator.rodopia.voltas * Math.PI * 2) : 1;
      img.setPosition(p.x, p.y).setAlpha(alfa).setRotation(e.giro - cam.giro).setDepth(-(ator.ordem ?? e.z));
      const folego = ator.respira && !parado ? Math.sin(t * ator.respira.ritmo + e.z) * ator.respira.quanto : 0;
      img.setScale(s * roda * (1 - folego) * (ator.vira ? -1 : 1) * (larga && copia % 2 ? -1 : 1), s * (1 + folego));
      if (ator.pe && ator.peca && BUSTOS[ator.peca[0].split('/')[0]]?.includes(ator.peca[1])) {
        // Desenho de meio corpo: o corte reto nunca aparece acima da faixa de baixo, nem inclinado ou com a camera tremendo.
        const falta = this.beira + 12 - (p.y - Math.abs(Math.sin(e.giro - cam.giro)) * img.width * s * 0.45);
        if (falta > 0 && falta < h * 0.13) img.y += falta;
      }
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
      this.pintaRaio(f, cam, t, w, h, projeta);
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
