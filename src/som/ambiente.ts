// O som de cada lugar: um fundo que nao para e sons soltos sorteados em volta, cada um vindo de um lado.
// Tudo sintetizado aqui. Gravacao nossa ganha: assets/sons/<cenario>.mp3 toca em volta no lugar do sintetizado.
import type { IdDoCenario } from '../config/cenarios';
import { carregaTrilha, com, contexto, ruido, tom, VOGAIS, voz } from './som';

const sorte = (de: number, ate: number) => de + Math.random() * (ate - de);
const um = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];

/** Fala de alto-falante, sem palavra nenhuma: so a melodia de quem anuncia promocao. */
function locutor(v: number) {
  let t = 0;
  const n = Math.floor(sorte(9, 17));
  for (let i = 0; i < n; i++) {
    const d = i === n - 1 ? 0.42 : sorte(0.08, 0.17);
    const nota = 150 + 45 * Math.sin(i * 0.9) + (i > n - 4 ? 60 : 0);
    voz(nota, nota * (i === n - 1 ? 0.75 : 1.05), d, v, um(['a', 'e', 'i', 'o']), t);
    t += d + (Math.random() < 0.18 ? 0.14 : 0.015);
  }
}
/** "OOO-lha": pregao de camelo, tambem so a melodia. */
function pregao(v: number) {
  const n = sorte(190, 290);
  for (const [i, e] of [0, 0.78].entries()) {
    voz(n, n * 1.32, 0.42, v, 'o', e);
    voz(n * 1.32, n * (i ? 0.84 : 1.1), 0.3, v, 'a', e + 0.4);
  }
}
const sapo = (v: number) => {
  const n = sorte(95, 150);
  for (let i = 0; i < 11; i++) tom(n, n * 0.88, 0.035, v, 'sawtooth', i * 0.038);
};
const perereca = (v: number) => {
  const n = sorte(1500, 2100);
  for (let i = 0; i < um([2, 3, 4]); i++) tom(n, n * 1.35, 0.06, v, 'sine', i * 0.2);
};
const coruja = (v: number) => {
  for (const [e, d] of [[0, 0.22], [0.34, 0.16], [0.6, 0.55]]) tom(372, 345, d, v, 'sine', e), tom(744, 690, d * 0.7, v * 0.12, 'sine', e);
};
const passaro = (v: number) => {
  const n = sorte(1900, 2800);
  for (const [i, p] of um([[1, 1.25, 1.12], [1.3, 1, 1.3, 1], [1, 1.06, 1.12, 1.5]]).entries()) tom(n * p, n * p * sorte(0.86, 1.14), 0.11, v, 'sine', i * 0.15);
};
const asas = (v: number) => { for (let i = 0; i < 9; i++) ruido('bandpass', 900, 500, 0.05, v * (1 - i / 11), i * 0.065); };
const estalo = (v: number) => { for (let i = 0; i < 4; i++) ruido('highpass', sorte(2200, 4500), 1800, 0.025, v * Math.random(), Math.random() * 0.4); };
const passos = (v: number, agudo: number) => { for (let i = 0; i < 6; i++) ruido('bandpass', agudo, agudo * 0.6, 0.04, v * (0.5 + i * 0.1), i * 0.32); };

interface Lugar {
  /** Camadas continuas. chiado: vento, rua ou rio, com a cor e o quanto vai e vem. grilo: canto em rajadas. */
  chiados?: { tipo: BiquadFilterType; f: number; v: number; onda: number }[];
  grilos?: { f: number; bate: number; onda: number; v: number }[];
  zumbido?: { f: number; v: number };
  gente?: number; // volume do burburinho
  /** Cada um toca de tempos em tempos, sorteado entre os dois valores, em segundos. */
  soltos: { de: number; ate: number; som: () => void }[];
  /** O que se ouve em volta quando alguem leva um golpe forte. */
  susto: () => void;
}

const LUGARES: Record<IdDoCenario, Lugar> = {
  mata: {
    chiados: [{ tipo: 'lowpass', f: 420, v: 0.1, onda: 0.07 }, { tipo: 'bandpass', f: 2300, v: 0.022, onda: 0.19 }],
    grilos: [{ f: 4300, bate: 21, onda: 0.45, v: 0.018 }, { f: 3650, bate: 15, onda: 0.27, v: 0.013 }, { f: 5200, bate: 34, onda: 0.8, v: 0.007 }],
    soltos: [
      { de: 2.5, ate: 6, som: () => sapo(0.09) },
      { de: 2, ate: 5, som: () => perereca(0.05) },
      { de: 9, ate: 17, som: () => coruja(0.13) },
      { de: 5, ate: 12, som: () => passaro(0.045) },
      { de: 0.5, ate: 1.6, som: () => estalo(0.13) }, // a fogueira
      { de: 6, ate: 13, som: () => ruido('highpass', 2600, 3800, 0.45, 0.06) }, // bicho no mato
      { de: 24, ate: 45, som: () => { tom(88, 55, 1.1, 0.12, 'sawtooth'); ruido('lowpass', 700, 200, 1.1, 0.13); } }, // urso, la longe
    ],
    susto: () => { asas(0.3); passaro(0.09); },
  },
  calcadao: {
    chiados: [{ tipo: 'lowpass', f: 260, v: 0.1, onda: 0.05 }, { tipo: 'bandpass', f: 1100, v: 0.022, onda: 0.11 }],
    gente: 0.5,
    soltos: [
      { de: 5, ate: 10, som: () => com({ radio: true }, () => locutor(0.2)) },
      { de: 5, ate: 11, som: () => pregao(0.1) },
      { de: 10, ate: 20, som: () => { ruido('lowpass', 300, 900, 1.2, 0.3); tom(62, 88, 1.2, 0.13, 'sawtooth'); ruido('highpass', 3200, 5200, 0.7, 0.09, 1.25); } }, // onibus freando
      { de: 9, ate: 18, som: () => { tom(105, 175, 0.55, 0.1, 'sawtooth'); tom(175, 90, 0.9, 0.1, 'sawtooth', 0.53); } }, // moto
      { de: 7, ate: 15, som: () => { for (const e of um([[0], [0, 0.18]])) for (const n of [415, 520]) tom(n, n * 0.99, 0.13, 0.055, 'square', e); } }, // buzina
      { de: 11, ate: 22, som: () => { for (let i = 0; i < 6; i++) tom(2650, 2600, 0.24, 0.055, 'sine', i * 0.2); } }, // sininho do picole
      { de: 8, ate: 16, som: () => { tom(1319, 1319, 0.09, 0.06, 'square'); tom(1760, 1760, 0.35, 0.07, 'triangle', 0.09); } }, // caixa da loja
      { de: 6, ate: 13, som: () => { for (const e of [0, 0.3, 0.6]) tom(265, 215, 0.24, 0.06, 'triangle', e); } }, // pombo
      { de: 3, ate: 7, som: () => passos(0.06, 1300) },
    ],
    susto: () => { for (let i = 0; i < 7; i++) voz(sorte(150, 330), sorte(210, 420), 0.55, 0.07, um(['e', 'o', 'a']), Math.random() * 0.12); },
  },
  bar: {
    chiados: [{ tipo: 'lowpass', f: 300, v: 0.045, onda: 0.05 }],
    zumbido: { f: 60, v: 0.022 }, // a geladeira
    gente: 0.34,
    soltos: [
      { de: 2.5, ate: 6, som: () => { const n = sorte(1900, 2700); tom(n, n * 0.98, 0.3, 0.06); tom(n * 1.5, n * 1.47, 0.2, 0.03); } },
      { de: 7, ate: 14, som: () => { tom(1250, 900, 0.04, 0.12, 'triangle'); tom(1050, 760, 0.04, 0.09, 'triangle', 0.17); tom(150, 90, 0.16, 0.09, 'sine', 0.62); } }, // sinuca
      { de: 6, ate: 13, som: () => { for (let i = 0; i < 5; i++) voz(sorte(170, 230), 150, 0.11, 0.07, 'a', i * 0.15); } }, // risada
      { de: 9, ate: 18, som: () => { ruido('highpass', 4200, 6000, 0.35, 0.07); ruido('bandpass', 1800, 700, 0.04, 0.12); } }, // tampinha
    ],
    susto: () => { for (let i = 0; i < 5; i++) voz(sorte(130, 260), sorte(190, 330), 0.45, 0.07, um(['e', 'o']), Math.random() * 0.1); },
  },
  camarim: {
    chiados: [{ tipo: 'highpass', f: 5200, v: 0.007, onda: 0.13 }],
    zumbido: { f: 100, v: 0.01 }, // as lampadas do espelho
    gente: 0.2, // a plateia, do outro lado da cortina
    soltos: [
      { de: 5, ate: 11, som: () => { for (const e of [0, 0.45]) ruido('highpass', 4800, 6500, 0.36, 0.09, e); } }, // laque
      { de: 4, ate: 9, som: () => passos(0.12, 2400) }, // salto
      { de: 5, ate: 10, som: () => { for (let i = 0; i < 7; i++) tom(sorte(2600, 5200), 2600, 0.12, 0.022, 'sine', i * 0.06); } }, // lantejoula
      { de: 7, ate: 14, som: () => { const n = sorte(230, 300); for (const [i, p] of [1, 1.25, 1.5, 1.25, 1].entries()) voz(n * p, n * p, 0.2, 0.05, 'i', i * 0.2); } }, // aquecendo a voz
      { de: 9, ate: 18, som: () => { for (let i = 0; i < 4; i++) ruido('bandpass', 2100, 1400, 0.03, 0.12, i * 0.03); } }, // leque
    ],
    susto: () => { for (let i = 0; i < 16; i++) ruido('bandpass', sorte(900, 1900), 900, 0.05, 0.09, Math.random() * 0.8); }, // palmas
  },
  ovo: {
    chiados: [{ tipo: 'lowpass', f: 300, v: 0.05, onda: 0.05 }], // ar-condicionado do estudio
    zumbido: { f: 100, v: 0.008 },
    gente: 0.22, // a plateia do programa
    soltos: [
      { de: 3, ate: 8, som: () => { const n = um([392, 440, 523]); for (const [i, p] of [1, 1.25, 1.5, 2].entries()) tom(n * p, n * p, 0.09, 0.03, 'square', i * 0.09); } }, // vinheta do canal
      { de: 2, ate: 6, som: () => { for (let i = 0; i < 7; i++) ruido('highpass', sorte(2600, 4200), 2200, 0.02, 0.07, i * sorte(0.06, 0.12)); } }, // teclado
      { de: 9, ate: 18, som: () => { for (let i = 0; i < 9; i++) ruido('bandpass', sorte(900, 1900), 900, 0.05, 0.05, Math.random() * 0.7); } }, // palmas pedidas
      { de: 9, ate: 18, som: () => { tom(880, 880, 0.1, 0.04, 'sine'); tom(1174, 1174, 0.22, 0.04, 'sine', 0.12); } }, // notificacao
    ],
    susto: () => { for (let i = 0; i < 8; i++) tom(sorte(300, 1200), sorte(200, 900), 0.08, 0.05, 'square', i * 0.05); },
  },
  sinuca: {
    chiados: [{ tipo: 'lowpass', f: 320, v: 0.045, onda: 0.05 }],
    zumbido: { f: 60, v: 0.016 },
    gente: 0.26,
    soltos: [
      { de: 4, ate: 9, som: () => { tom(1250, 900, 0.04, 0.12, 'triangle'); tom(1050, 760, 0.04, 0.09, 'triangle', 0.17); tom(150, 90, 0.16, 0.09, 'sine', 0.62); } }, // bola na cacapa
      { de: 7, ate: 14, som: () => ruido('bandpass', 900, 1100, 1.6, 0.05) }, // secador
      { de: 6, ate: 13, som: () => { for (let i = 0; i < 5; i++) voz(sorte(170, 230), 150, 0.11, 0.07, 'a', i * 0.15); } }, // risada
    ],
    susto: () => { for (let i = 0; i < 5; i++) voz(sorte(130, 260), sorte(190, 330), 0.45, 0.07, um(['e', 'o']), Math.random() * 0.1); },
  },
  sede: {
    chiados: [{ tipo: 'lowpass', f: 360, v: 0.07, onda: 0.06 }], // a avenida la fora
    gente: 0.12,
    soltos: [
      { de: 3, ate: 7, som: () => { ruido('lowpass', 260, 700, 1.3, 0.16); tom(70, 96, 1.3, 0.06, 'sawtooth'); } }, // taxi passando
      { de: 6, ate: 13, som: () => { for (const e of [0, 0.22]) for (const n of [415, 520]) tom(n, n * 0.99, 0.14, 0.035, 'square', e); } }, // buzina
      { de: 5, ate: 11, som: () => { tom(1568, 1568, 0.5, 0.05, 'sine'); tom(2093, 2093, 0.4, 0.03, 'sine', 0.02); } }, // campainha do balcao
      { de: 6, ate: 13, som: () => { for (let i = 0; i < 5; i++) ruido('bandpass', 2400, 1800, 0.035, 0.1, i * 0.07); } }, // chave de catraca
      { de: 9, ate: 18, som: () => { for (const [i, n] of [784, 988, 1175].entries()) tom(n, n, 0.35, 0.03, 'triangle', i * 0.16); } }, // chamada nova
    ],
    susto: () => { for (let i = 0; i < 5; i++) voz(sorte(200, 340), sorte(280, 440), 0.4, 0.05, 'o', Math.random() * 0.12); },
  },
};

/** Burburinho pronto num pedaco que se repete sem emenda: muita gente falando baixo, nenhuma palavra.
 *  Feito na conta, amostra por amostra: pelo navegador levava mais de dez segundos. */
let burburinho: AudioBuffer | null = null;
function fazBurburinho(c: AudioContext) {
  const taxa = 12000; // e tudo grave: nao precisa de mais
  const n = taxa * 7;
  const b = c.createBuffer(1, n, taxa);
  const d = b.getChannelData(0);
  for (let pessoa = 0; pessoa < 11; pessoa++) {
    const grave = sorte(105, 230);
    for (let t = Math.floor(sorte(0, taxa * 0.4)); t < n - taxa * 0.1; ) {
      const dura = Math.floor(taxa * sorte(0.09, 0.2));
      const [de, ate] = [grave * sorte(0.88, 1.2), grave * sorte(0.85, 1.2)];
      // Um dente de serra passando por duas ressonancias: a boca de cada vogal.
      const boca = VOGAIS[um(['a', 'e', 'o', 'u'] as const)].map((f, k) => ({ a: 2 * 0.965 * Math.cos((2 * Math.PI * f) / taxa), g: k ? 0.3 : 1, y1: 0, y2: 0 }));
      let fase = Math.random();
      for (let i = 0; i < dura; i++) {
        fase = (fase + (de + ((ate - de) * i) / dura) / taxa) % 1;
        const env = Math.sin((Math.PI * i) / dura);
        let soma = 0;
        for (const r of boca) {
          const y = (fase * 2 - 1) * 0.07 + r.a * r.y1 - 0.931 * r.y2;
          r.y2 = r.y1;
          r.y1 = y;
          soma += y * r.g;
        }
        d[(t + i) % n] += soma * env; // o que passa do fim cai no comeco: sem emenda
      }
      t += dura + Math.floor(taxa * (Math.random() < 0.16 ? sorte(0.3, 0.9) : 0.02));
    }
  }
  // Sempre no mesmo volume, saia quem sair no sorteio.
  let soma = 0;
  for (const x of d) soma += x * x;
  const k = 0.07 / Math.sqrt(soma / n);
  for (let i = 0; i < n; i++) d[i] *= k;
  return b;
}

/** Liga com a luta e para com ela. `passo` roda a cada desenho; sem ele (cena por cima), so o fundo segue, baixinho. */
export class Ambiente {
  private bus: GainNode | null = null;
  private fontes: AudioScheduledSourceNode[] = [];
  private proximos: number[] = [];
  private gravado = false;
  private lugar: Lugar;
  private morto = false;

  constructor(private id: IdDoCenario) {
    this.lugar = LUGARES[id];
  }

  private liga(c: AudioContext, saida: AudioNode) {
    const bus = (this.bus = c.createGain());
    bus.gain.setValueAtTime(0, c.currentTime);
    bus.gain.linearRampToValueAtTime(1, c.currentTime + 1.4);
    bus.connect(saida);
    this.proximos = this.lugar.soltos.map(({ de, ate }) => c.currentTime + 0.6 + sorte(de * 0.1, ate * 0.6));
    const nossa = carregaTrilha(this.id);
    if (nossa) {
      this.gravado = true;
      void nossa.then((b) => this.repete(c, b, 0, b.duration, 0.42)).catch(() => (this.gravado = false));
      return;
    }
    const { chiados = [], grilos = [], zumbido, gente } = this.lugar;
    if (chiados.length) {
      // Ruido comprido, para a volta nao aparecer.
      const b = c.createBuffer(1, c.sampleRate * 5, c.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      for (const { tipo, f, v, onda } of chiados) {
        const filtro = c.createBiquadFilter();
        filtro.type = tipo;
        filtro.frequency.value = f;
        const g = c.createGain();
        g.gain.value = v;
        this.balanca(c, onda, v * 0.55, g.gain);
        filtro.connect(g).connect(bus);
        this.repete(c, b, 0, 5, 1, filtro);
      }
    }
    for (const { f, bate, onda, v } of grilos) {
      const o = c.createOscillator();
      o.frequency.value = f;
      const pulso = c.createGain();
      pulso.gain.value = 0.5;
      this.balanca(c, bate, 0.5, pulso.gain, 'square');
      const g = c.createGain();
      g.gain.value = v * 0.6;
      this.balanca(c, onda, v * 0.6, g.gain);
      const lado = c.createStereoPanner();
      lado.pan.value = sorte(-0.8, 0.8);
      o.connect(pulso).connect(g).connect(lado).connect(bus);
      o.start();
      this.fontes.push(o);
    }
    if (zumbido) {
      const g = c.createGain();
      g.gain.value = zumbido.v;
      g.connect(bus);
      for (const n of [1, 2, 3]) this.balanca(c, zumbido.f * n, 1 / n, g);
    }
    if (gente) {
burburinho ??= fazBurburinho(c);
      this.repete(c, burburinho, 0, burburinho.duration, gente);
    }
  }

  private balanca(c: AudioContext, f: number, v: number, em: AudioParam | AudioNode, tipo: OscillatorType = 'sine') {
    const o = c.createOscillator();
    o.type = tipo;
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = v;
    o.connect(g);
    if (em instanceof AudioParam) g.connect(em);
    else g.connect(em);
    o.start();
    this.fontes.push(o);
  }

  private repete(c: AudioContext, b: AudioBuffer, de: number, ate: number, v: number, em: AudioNode = this.bus!) {
    if (this.morto) return;
    const n = c.createBufferSource();
    n.buffer = b;
    n.loop = true;
    n.loopStart = de;
    n.loopEnd = ate;
    const g = c.createGain();
    g.gain.value = v;
    n.connect(g).connect(em);
    n.start(0, de);
    this.fontes.push(n);
  }

  passo() {
    const som = contexto();
    if (!som || this.morto) return;
    const { ctx, saida } = som;
    if (!this.bus) this.liga(ctx, saida);
    if (this.gravado) return;
    const agora = ctx.currentTime;
    this.lugar.soltos.forEach(({ de, ate, som: s }, i) => {
      if (agora < this.proximos[i]) return;
      this.proximos[i] = agora + sorte(de, ate);
      com({ em: this.bus!, lado: sorte(-0.85, 0.85) }, s);
    });
  }

  susto() {
    if (this.bus && contexto() && !this.gravado) com({ em: this.bus, lado: sorte(-0.5, 0.5) }, this.lugar.susto);
  }

  /** Cena de cinema por cima: o lugar fica la longe. */
  longe(sim: boolean) {
    const c = this.bus?.context;
    if (c) this.bus!.gain.setTargetAtTime(sim ? 0.12 : 1, c.currentTime, 0.18);
  }

  fim() {
    this.morto = true;
    const { bus } = this;
    if (!bus) return;
    const t = bus.context.currentTime;
    bus.gain.setTargetAtTime(0, t, 0.12);
    for (const f of this.fontes) f.stop(t + 0.8);
    this.fontes = [];
    setTimeout(() => bus.disconnect(), 1000);
  }
}
