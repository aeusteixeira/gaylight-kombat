// Musica das cenas. Composta aqui, tocada pelo proprio sintetizador: nada de gravacao ou melodia de alguem.
import { carregaTrilha, com, contexto, mesa, quandoAcordar, ruido, tom, voz } from './som';

const LA = 110;
/** Re menor pentatonica, em multiplos do la grave. */
const N = { re: 2 ** (5 / 12), fa: 2 ** (8 / 12), sol: 2 ** (10 / 12), la: 2, do: 2 ** (15 / 12), re2: 2 ** (17 / 12) };

const bumbo = (t: number, v: number) => { tom(104, 46, 0.5, v, 'sine', t); tom(208, 92, 0.16, v * 0.25, 'triangle', t); ruido('lowpass', 600, 140, 0.09, v * 0.4, t); };
const maraca = (t: number, v: number) => { ruido('highpass', 4600, 6200, 0.06, v, t); ruido('highpass', 5600, 4400, 0.04, v * 0.55, t + 0.055); };
/** Flauta de bambu: sopro antes da nota e um fio de ar por cima. */
const flauta = (t: number, n: number, dur: number, v: number) => {
  tom(LA * n * 1.94, LA * n * 2, 0.07, v * 0.5, 'sine', t);
  tom(LA * n * 2, LA * n * 1.985, dur, v, 'sine', t + 0.05);
  tom(LA * n * 4, LA * n * 3.97, dur * 0.7, v * 0.14, 'sine', t + 0.05);
  ruido('bandpass', LA * n * 4, LA * n * 3.6, dur * 0.8, v * 0.55, t);
};
/** Canto sem palavra, de boca meio fechada, em duas alturas. */
const canto = (t: number, n: number, dur: number, v: number) => { voz(LA * n, LA * n, dur, v, 'o', t); voz(LA * n * 1.004, LA * n * 0.996, dur, v * 0.7, 'u', t); };

const MUSICAS = {
  /** Cerimonia do rape, no tempo da cena: 1,05 s dos olhos, 1,4 s do soprador, 0,85 s do tunel e o urso.
   *  O tambor comeca como coracao, aperta ate o sopro, abre inteiro com o urso e segue baixando nos espirros. */
  rape: (temVoz: boolean) => {
    // Bordao que segura tudo.
    for (const [m, v] of [[0.5, 0.2], [0.75, 0.1], [1, 0.06]]) { tom(LA * N.re * m, LA * N.re * m, 4, v * 0.7, 'triangle'); tom(LA * N.re * m, LA * N.re * m, 4.6, v, 'triangle', 3.3); }
    // Olhos: coracao, maraca de leve e a primeira frase da flauta.
    for (const t of [0.05, 0.3, 0.85]) bumbo(t, t === 0.3 ? 0.4 : 0.7);
    for (const t of [0, 0.28, 0.56, 0.84]) maraca(t, 0.13);
    flauta(0.12, N.la, 0.42, 0.2); flauta(0.5, N.do, 0.3, 0.17); flauta(0.76, N.la, 0.5, 0.2);
    // Soprador: chega o canto e o passo aperta.
    for (const t of [1.12, 1.4, 1.68, 1.93, 2.15, 2.33]) bumbo(t, 0.6 + (t - 1.12) * 0.25);
    for (let i = 0; i < 10; i++) maraca(1.1 + i * 0.13, 0.12 + i * 0.012);
    canto(1.1, N.re, 0.5, 0.17); canto(1.55, N.fa, 0.4, 0.17); canto(1.92, N.sol, 0.5, 0.19);
    // Tunel: tudo corre.
    for (let i = 0; i < 6; i++) { bumbo(2.46 + i * 0.14, 0.7 + i * 0.05); maraca(2.46 + i * 0.14, 0.24); maraca(2.53 + i * 0.14, 0.16); }
    for (const [i, n] of [N.re, N.fa, N.sol, N.la, N.do].entries()) flauta(2.48 + i * 0.16, n, 0.24, 0.17);
    // Urso, e a roda segue enquanto a outra espirra.
    const s = 0.3;
    for (let i = 0; i < 14; i++) {
      const t = 3.36 + i * s;
      const some = i < 5 ? 1 : 1 - (i - 5) / 11;
      if (i % 4 !== 3) bumbo(t, (i % 4 === 0 ? 1 : 0.6) * some);
      maraca(t, 0.22 * some); maraca(t + s / 2, 0.13 * some);
    }
    if (!temVoz) for (const [e, n, d] of [[0, N.la, 0.55], [0.6, N.do, 0.5], [1.2, N.la, 0.35], [1.5, N.sol, 0.55], [2.4, N.fa, 0.5], [3, N.re, 1]]) { canto(3.36 + e, n, d, e > 2 ? 0.11 : 0.2); if (e < 2) canto(3.36 + e, n / 2, d, 0.13); }
    if (!temVoz) flauta(4.6, N.re2, 0.7, 0.13); flauta(5.4, N.do, 0.35, 0.11); flauta(5.8, N.la, 1.1, 0.11);
  },
  /** A viagem do cha so existe gravada (assets/sons/musica-cha.mp3). */
  'musica-cha': () => {},
  'musica-pangare': () => {},
  'musica-malvadona': () => {},
  'musica-rodando': () => {},
  'musica-fogo': () => {},
  'musica-partida': () => {},
  'musica-pinga': () => {},
  'musica-metrao': () => {},
  'musica-noite': () => {},
  'musica-militancia': () => {},
  'musica-multiverso': () => {},
  'musica-pilates': () => {},
  'musica-laser': () => {},
  'musica-novelo': () => {},
  'musica-trico': () => {},
  'musica-duelo': () => {},
  'musica-duelo-fim': () => {},
  'musica-lenda': () => {},
  'musica-bola8': () => {},
  'musica-abertura': () => {},
  'musica-suspense': () => {},
  'musica-show': () => {},
  'musica-deboche': () => {},
  'musica-escuro': () => {},
  'musica-faxina': () => {},
  'musica-correria': () => {},
  /** Ser de luz: coro sem palavra em re maior, harpa subindo e sinos. Treze segundos, da cena ao fim da forma. */
  luz: () => {
    const D = 146.83;
    const acordes = [[1, 1.25, 1.5], [0.75, 1, 1.25], [0.8333, 1.0417, 1.25], [0.75, 0.9375, 1.125], [1, 1.25, 1.5]];
    for (const [i, a] of acordes.entries()) {
      const t = i * 2.6;
      tom(D * a[0] / 2, D * a[0] / 2, 3, 0.3, 'triangle', t);
      for (const [k, n] of a.entries()) {
        voz(D * n, D * n, 2.75, 0.045, 'a', t);
        voz(D * n * 2.006, D * n * 2, 2.75, 0.035, k % 2 ? 'o' : 'a', t + 0.05);
      }
      // Harpa: sobe e volta pelo acorde.
      for (const [k, n] of [a[0], a[1], a[2], a[0] * 2, a[1] * 2, a[2] * 2, a[1] * 2, a[0] * 2].entries()) tom(D * n * 2, D * n * 2, 1.1, 0.13, 'triangle', t + k * 0.32);
      tom(D * a[2] * 8, D * a[2] * 8, 2.2, 0.035, 'sine', t + 0.1);
      tom(D * a[0] * 16.3, D * a[0] * 16.3, 1.3, 0.015, 'sine', t + 0.1);
    }
  },
  /** Velha Fumaca: samba de boteco em menor. Surdo, pandeiro, cavaquinho e um trombone meio torto. */
  fumaca: () => {
    const p = 0.145; // semicolcheia
    const acordes = [[1, 1.2, 1.5], [1.335, 1.6, 2], [0.75, 0.9375, 1.125], [1, 1.2, 1.5]].map((a) => a.map((n) => n * 293.7));
    const canta = [[0, 2, 6], [6, 1.8, 4], [12, 1.5, 4], [16, 1.6, 6], [22, 1.335, 8], [32, 1.875, 6], [38, 1.5, 4], [44, 1.25, 4], [48, 1.5, 6], [54, 1.2, 4], [58, 1, 12]];
    for (let i = 0; i < 92; i++) {
      const t = i * p;
      const a = acordes[Math.floor(i / 16) % 4];
      if (i % 8 === 0) tom(74, 58, 0.24, 0.45, 'sine', t);
      if (i % 8 === 4) tom(98, 66, 0.4, 0.85, 'sine', t);
      ruido('highpass', 6500, 5200, 0.045, i % 4 === 2 ? 0.26 : 0.1, t);
      if ([0, 3, 6, 8, 11, 13, 14].includes(i % 16)) for (const n of a) tom(n * 2, n * 1.99, 0.13, 0.07, 'triangle', t);
      if (i % 16 === 0 || i % 16 === 10) tom(a[0] / 2, a[0] / 2, 0.4, 0.26, 'triangle', t);
    }
    for (const [i, n, d] of canta) tom(146.8 * n * 0.955, 146.8 * n, d * p * 0.92, 0.12, 'sawtooth', i * p);
  },
  /** A Peca: pianao de drama na cena e no primeiro ato, can-can no musical, orgao de morte no fim. */
  peca: () => {
    const LA2 = 110;
    const nota = (s: number, d: number, v: number, t: number) => { tom(LA2 * 2 ** (s / 12), LA2 * 2 ** (s / 12), d, v, 'triangle', t); tom(LA2 * 2 ** (s / 12) * 2.003, LA2 * 2 ** (s / 12) * 2, d * 0.6, v * 0.3, 'sine', t); };
    for (const [t, a] of [[0, [0, 3, 7]], [1.2, [-4, 0, 5]], [2.4, [-5, -1, 4]], [3.6, [0, 3, 7]], [4.8, [-4, 3, 8]], [6, [-5, 2, 7]]] as [number, number[]][]) {
      for (const n of a) { nota(n, 1.3, 0.2, t); nota(n + 12, 1, 0.12, t); }
      nota(a[0] - 12, 1.4, 0.3, t);
      for (let i = 0; i < 6; i++) nota(a[i % 3] + 24 + (i > 2 ? 12 : 0), 0.3, 0.09, t + 0.3 + i * 0.14);
    }
    const vai = [12, 14, 17, 16, 14, 19, 19, 19, 21, 16, 17, 14, 14, 14, 17, 16, 14, 12, 24, 23, 21, 19];
    for (const [i, n] of vai.entries()) { const t = 7.5 + i * 0.13; nota(n, 0.13, 0.22, t); if (i % 2) ruido('highpass', 5000, 3500, 0.04, 0.2, t); else nota(i % 4 ? 7 : 0, 0.12, 0.24, t); }
    for (const [t, a] of [[10.45, [0, 3, 7, 12]], [11.35, [-1, 2, 5, 8]], [12.2, [0, 4, 7, 12]]] as [number, number[]][]) for (const n of a) for (const m of [1, 2, 3]) tom(LA2 * 2 ** (n / 12) * m, LA2 * 2 ** (n / 12) * m, 1.1, 0.09 / m, 'square', t);
  },
  /** Dona do Morro: tamborzao nosso, grave andando e um metal chamando. */
  laje: () => {
    const p = 0.115;
    for (let i = 0; i < 116; i++) {
      const t = i * p;
      const q = i % 16;
      if ([0, 4, 7, 10].includes(q)) tom(q ? 135 : 160, 42, 0.24, 0.9, 'sine', t);
      const n = ({ 3: 330, 6: 330, 8: 250, 11: 330, 12: 250, 14: 390 } as Record<number, number>)[q];
      if (n) { tom(n, n * 0.62, 0.11, 0.45, 'triangle', t); ruido('bandpass', 1900, 900, 0.07, 0.35, t); }
      if (q % 4 === 2) ruido('highpass', 7000, 6000, 0.04, 0.18, t);
      if (i >= 16 && [0, 3, 6, 10].includes(q)) { const b = [55, 55, 65.4, 49][Math.floor(i / 16) % 4]; tom(b * 2, b * 2, 0.2, 0.2, 'square', t); }
      const m = i >= 32 && ({ 0: 440, 2: 440, 4: 523, 7: 440, 10: 392, 12: 330 } as Record<number, number>)[q];
      if (m) for (const d of [1, 1.006]) tom(m * d, m * d, 0.16, 0.07, 'sawtooth', t);
    }
  },
  /** Niqui Miau: baixo rebolando, palmas e um sintetizador debochado. */
  gata: () => {
    const p = 0.13;
    for (let i = 0; i < 104; i++) {
      const t = i * p;
      const q = i % 16;
      const c = Math.floor(i / 16) % 4;
      if (q % 4 === 0) tom(128, 40, 0.2, 0.85, 'sine', t);
      if (q === 4 || q === 12) ruido('bandpass', 1500, 1100, 0.11, 0.5, t);
      if (q % 2) ruido('highpass', 7600, 6800, 0.035, 0.16, t);
      const b = ({ 0: 1, 3: 1, 6: 1.5, 8: 1.189, 11: 1, 14: 0.891 } as Record<number, number>)[q];
      if (b) tom([82.4, 82.4, 98, 73.4][c] * b, [82.4, 82.4, 98, 73.4][c] * b, 0.17, 0.32, 'sawtooth', t);
      const m = i >= 16 && ({ 2: 659, 5: 784, 7: 659, 10: 988, 13: 880 } as Record<number, number>)[q];
      if (m) for (const d of [1, 1.008]) tom(m * d * (q === 10 ? 0.8 : 1), m * d, 0.15, 0.06, 'square', t);
    }
  },
  /** Musical do Colegio: palmas, bola quicando no tempo e um refrao nosso, feliz demais. */
  musical: () => {
    const p = 0.125; // meio passo da danca
    const base = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
    const canto = [523, 0, 659, 659, 784, 0, 659, 0, 880, 784, 0, 659, 587, 0, 659, 0];
    for (let i = 0; i < 52; i++) {
      const t = i * p;
      const q = i % 16;
      const a = base[Math.floor(i / 8) % 4];
      if (q % 4 === 0) { tom(140, 52, 0.17, 0.8, 'sine', t); ruido('lowpass', 420, 160, 0.06, 0.4, t); }
      if (q % 4 === 2) { ruido('bandpass', 1700, 1300, 0.08, 0.5, t); ruido('bandpass', 2100, 1500, 0.06, 0.3, t + 0.018); }
      if (i % 8 === 0) tom(a[0] / 2, a[0] / 2, 0.85, 0.22, 'triangle', t);
      if (q % 2) for (const n of a) tom(n, n, 0.1, 0.06, 'square', t);
      if (i >= 12 && canto[q]) for (const d of [1, 1.006]) { tom(canto[q] * d, canto[q] * d, 0.15, 0.08, 'sawtooth', t); }
      if (i >= 12 && canto[q]) voz(canto[q] / 2, canto[q] / 2, 0.16, 0.07, 'a', t);
    }
  },
};
export type Musica = keyof typeof MUSICAS;
/** Quando entra a voz gravada (assets/sons/<nome>-voz.mp3), em segundos. Com ela, o canto sintetizado se cala. */
const VOZ_EM: Partial<Record<Musica, number>> = { rape: 3.32 };

/** Musica de fundo, em volta sem fim: assets/sons/musica-<nome>.mp3 (menu, bar, mata...). Sem arquivo, silencio. */
const VOLUME = 0.42;
/** Quanto a luta esta quente, de 0 a 1; null fora dela. Fria, a musica fica abafada e baixa; quente, abre, sobe e corre um pouco. */
let calor: number | null = null;
const volume = () => VOLUME * (calor === null ? 1 : 0.78 + 0.4 * calor);
const abre = () => (calor === null ? 20000 : 1500 * 13 ** Math.min(1, calor * 1.25));
const corre = () => (calor === null ? 1 : 1 + 0.05 * Math.max(0, calor - 0.5) * 2);
export function esquenta(quanto: number | null) {
  calor = quanto;
  const som = mesa();
  if (!som || !tocando) return;
  const t = som.ctx.currentTime;
  tocando.filtro.frequency.setTargetAtTime(abre(), t, 0.8);
  tocando.fonte?.playbackRate.setTargetAtTime(corre(), t, 0.8);
  if (!abafos && !cantando) tocando.bus.gain.setTargetAtTime(volume(), t, 0.8);
}
let quer = '';
interface Tocando { nome: string; bus: GainNode; filtro: BiquadFilterNode; fonte?: AudioBufferSourceNode }
let tocando: Tocando | null = null;
let abafos = 0;
export function poeMusica(nome: string) {
  quer = nome;
  const som = mesa();
  if (!som || tocando?.nome === nome) return;
  const { ctx, saida } = som;
  if (tocando) {
    const { bus, fonte } = tocando;
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => { fonte?.stop(); bus.disconnect(); }, 1200);
  }
  tocando = null;
  const pedido = carregaTrilha(`musica-${nome}`);
  if (!pedido) return;
  const esta: Tocando = { nome, bus: ctx.createGain(), filtro: ctx.createBiquadFilter() };
  esta.filtro.type = 'lowpass';
  esta.filtro.frequency.value = abre();
  esta.filtro.connect(esta.bus);
  tocando = esta;
  esta.bus.gain.value = abafos ? 0 : volume();
  esta.bus.connect(saida);
  void pedido.then((b) => {
    if (tocando !== esta) return;
    esta.fonte = ctx.createBufferSource();
    esta.fonte.buffer = b;
    esta.fonte.loop = true;
    // A volta pula o silencio que o mp3 deixa nas pontas.
    const d = b.getChannelData(0);
    let [de, ate] = [0, d.length - 1];
    while (de < b.sampleRate && Math.abs(d[de]) < 0.01) de++;
    while (ate > d.length - b.sampleRate && Math.abs(d[ate]) < 0.01) ate--;
    [esta.fonte.loopStart, esta.fonte.loopEnd] = [de / b.sampleRate, ate / b.sampleRate];
    esta.fonte.playbackRate.value = corre();
    esta.fonte.connect(esta.filtro);
    esta.fonte.start();
  }).catch(() => null);
}
quandoAcordar(() => quer && poeMusica(quer));
/** As cenas tem musica propria: a de fundo sai enquanto elas tocam. */
function abafa(mais: 1 | -1) {
  abafos = Math.max(0, abafos + mais);
  const som = mesa();
  if (som) tocando?.bus.gain.setTargetAtTime(abafos ? 0 : volume(), som.ctx.currentTime, 0.15);
}

// Canto curto no meio da luta (a forca do rape): baixa antes, para sair junto com o golpe, e a musica abaixa em volta.
const cantos = new Map<string, AudioBuffer | null>();
let cantando: AudioBufferSourceNode | null = null;
export function preparaCanto(nome: string) {
  if (cantos.has(nome)) return;
  const pedido = carregaTrilha(nome);
  if (!pedido) return;
  cantos.set(nome, null);
  void pedido.then((b) => cantos.set(nome, b)).catch(() => cantos.delete(nome));
}
/** Fala de narrador numa cena: a musica da cena abaixa em volta. */
let daCena: GainNode | null = null;
/** Estas se repetem ate a cena mandar calar. */
const EM_VOLTA: Musica[] = ['musica-suspense', 'musica-deboche'];
const VOLUME_CENA = 0.62; // embaixo do sopro e do rugido
export function fala(nome: string) {
  canta(nome);
  const som = contexto();
  const [n, bus] = [cantando, daCena];
  if (!som || !n || !bus) return;
  bus.gain.setTargetAtTime(VOLUME_CENA * 0.28, som.ctx.currentTime, 0.06);
  n.onended = () => {
    if (cantando && cantando !== n) return;
    cantando = null;
    if (daCena === bus) bus.gain.setTargetAtTime(VOLUME_CENA, som.ctx.currentTime, 0.25);
  };
}
/** `resto`: quanto da musica de fundo fica por baixo. */
export function canta(nome: string, resto = 0.35) {
  const som = contexto();
  const b = cantos.get(nome);
  if (!som) return;
  if (!b) return preparaCanto(nome);
  const { ctx, saida } = som;
  calaCanto();
  const n = ctx.createBufferSource();
  n.buffer = b;
  n.connect(saida);
  n.start();
  cantando = n;
  const fundo = tocando?.bus.gain;
  if (abafos || !fundo) return;
  fundo.setTargetAtTime(volume() * resto, ctx.currentTime, 0.05);
  n.onended = () => {
    if (cantando !== n) return;
    cantando = null;
    if (!abafos) fundo.setTargetAtTime(volume(), ctx.currentTime, 0.25);
  };
}
/** Segundos da gravacao, se ela ja carregou. */
export const duraCanto = (nome: string, senao: number) => cantos.get(nome)?.duration ?? senao;

export function calaCanto() {
  const n = cantando;
  cantando = null;
  n?.stop();
}

/** Som sem fim por baixo de uma cena (a fogueira). Devolve como parar. */
export function repete(nome: string, volume = 0.7): () => void {
  const som = contexto();
  if (!som) return () => {};
  const { ctx, saida } = som;
  const bus = ctx.createGain();
  bus.gain.value = 0;
  bus.gain.setTargetAtTime(volume, ctx.currentTime, 0.25);
  bus.connect(saida);
  let parou = false;
  let n: AudioBufferSourceNode | undefined;
  void carregaTrilha(nome)?.then((b) => {
    if (parou) return;
    n = ctx.createBufferSource();
    n.buffer = b;
    n.loop = true;
    n.connect(bus);
    n.start();
  }).catch(() => null);
  return () => {
    parou = true;
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => { n?.stop(); bus.disconnect(); }, 1200);
  };
}

/** Toca do comeco e devolve como parar. Gravacao nossa em assets/sons/<nome>.mp3 ganha da sintetizada. */
export function tocaMusica(nome: Musica): (segundos?: number) => void {
  const som = contexto();
  if (!som) return () => {};
  const { ctx, saida } = som;
  const bus = ctx.createGain();
  bus.gain.value = VOLUME_CENA;
  daCena = bus;
  bus.connect(saida);
  calaCanto(); // a cena tem o dela
  abafa(1);
  let parou = false;
  const pronta = cantos.get(nome); // ja preparada: entra no instante certo
  const nossa = pronta ? Promise.resolve(pronta) : carregaTrilha(nome);
  if (nossa) void nossa.then((b) => {
    if (parou) return;
    const n = ctx.createBufferSource();
    n.buffer = b;
    n.loop = EM_VOLTA.includes(nome);
    n.connect(bus);
    n.start();
  }).catch(() => null);
  else {
    const em = VOZ_EM[nome];
    const cantada = em === undefined ? null : carregaTrilha(`${nome}-voz`);
    const entra = ctx.currentTime + (em ?? 0);
    com({ em: bus }, () => MUSICAS[nome](!!cantada));
    void cantada?.then((b) => {
      if (parou && ctx.currentTime > entra) return;
      const n = ctx.createBufferSource();
      const g = ctx.createGain();
      g.gain.value = 1.5;
      n.buffer = b;
      n.connect(g).connect(bus);
      n.start(entra);
    }).catch(() => null);
  }
  return (segundos = 0.25) => {
    if (parou) return;
    parou = true;
    if (daCena === bus) daCena = null;
    abafa(-1);
    bus.gain.setTargetAtTime(0, ctx.currentTime, segundos / 4);
    setTimeout(() => bus.disconnect(), segundos * 1000 + 300);
  };
}
