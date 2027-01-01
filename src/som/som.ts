// Sons dos golpes e das cenas, sintetizados. O som de cada cenario fica em ambiente.ts e as musicas das cenas em musicas.ts.
let ctx: AudioContext | null = null;
let saida: GainNode;
let chiado: AudioBuffer;
let destino: AudioNode; // onde os sons entram: a saida ou, dentro de `com`, um ambiente ou musica
let mudo = false;
try {
  mudo = localStorage.getItem('gk-mudo') === '1';
} catch { /* navegador sem armazenamento: comeca com som */ }

export function acordaSom() {
  if (!ctx) {
    try {
      ctx = new AudioContext({ latencyHint: 'interactive' });
    } catch {
      return;
    }
    destino = saida = ctx.createGain();
    saida.gain.value = mudo ? 0 : 0.7;
    const aperto = ctx.createDynamicsCompressor();
    saida.connect(aperto).connect(ctx.destination);
    chiado = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = chiado.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') void ctx.resume().then(() => aoAcordar?.());
  else aoAcordar?.();
  carregaEfeitos();
}
/** A musica de fundo espera o primeiro toque: antes dele o navegador nao deixa tocar nada. */
let aoAcordar: (() => void) | null = null;
export const quandoAcordar = (f: () => void) => (aoAcordar = f);
/** O audio mesmo no mudo (o volume geral ja esta em zero), ou nada se ainda nao houve toque. */
export const mesa = () => (ctx?.state === 'running' ? { ctx, saida } : null);

// Efeito gravado ganha do sintetizado: assets/sons/efeitos/soco.mp3 ou soco-1, soco-2... (sorteia).
const arquivos = import.meta.glob<string>('../../assets/sons/efeitos/*.{mp3,ogg,wav,m4a}', { eager: true, query: '?url', import: 'default' });
const efeitos = new Map<string, AudioBuffer[]>();
let pediu = false;
function carregaEfeitos() {
  if (pediu || !ctx) return;
  pediu = true;
  for (const [arquivo, url] of Object.entries(arquivos)) {
    const nome = arquivo.replace(/^.*\//, '').replace(/(-\d+)?\.\w+$/, '');
    void fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx!.decodeAudioData(b)).then((b) => efeitos.set(nome, [...(efeitos.get(nome) ?? []), b])).catch(() => null);
  }
}

export const estaMudo = () => mudo;
export function trocaMudo() {
  mudo = !mudo;
  if (ctx) {
    saida.gain.cancelScheduledValues(ctx.currentTime);
    saida.gain.value = mudo ? 0 : 0.7;
  }
  try {
    localStorage.setItem('gk-mudo', mudo ? '1' : '0');
  } catch { /* tudo bem */ }
}

/** Cala tudo por um instante e volta de uma vez. */
export function silencia(segundos: number) {
  if (!ctx || mudo) return;
  const t = ctx.currentTime;
  saida.gain.cancelScheduledValues(t);
  saida.gain.setValueAtTime(0.7, t);
  saida.gain.linearRampToValueAtTime(0.0001, t + 0.05);
  saida.gain.setValueAtTime(0.7, t + segundos);
}

/** O audio ligado e com som, ou nada. */
export const contexto = () => (ctx?.state === 'running' && !mudo ? { ctx, saida } : null);

/** Roda sons em outro lugar: num volume proprio, de um lado (-1 a 1) ou com cara de alto-falante. */
export function com(onde: { em?: AudioNode; lado?: number; radio?: boolean }, sons: () => void) {
  const antes = destino;
  if (onde.em) destino = onde.em;
  if (onde.lado !== undefined) {
    const p = ctx!.createStereoPanner();
    p.pan.value = onde.lado;
    p.connect(destino);
    destino = p;
  }
  if (onde.radio) {
    // Corneta de poste: so o meio da voz, e a rua devolvendo o eco.
    const f = ctx!.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1300;
    f.Q.value = 0.9;
    const eco = ctx!.createDelay(0.5);
    eco.delayTime.value = 0.17;
    const g = ctx!.createGain();
    g.gain.value = 0.32;
    f.connect(destino);
    f.connect(eco).connect(g).connect(destino);
    destino = f;
  }
  try {
    sons();
  } finally {
    destino = antes;
  }
}

export const VOGAIS = { a: [780, 1250], e: [480, 1850], i: [320, 2300], o: [470, 860], u: [340, 720] };
/** Voz sem palavra: uma vogal que vai de uma nota a outra. */
export function voz(de: number, ate: number, dur: number, v: number, vogal: keyof typeof VOGAIS, espera = 0) {
  const t = ctx!.currentTime + espera;
  const o = ctx!.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(de, t);
  o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v * 3, t + Math.min(0.05, dur * 0.3));
  g.gain.setValueAtTime(v * 3, t + dur * 0.65);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  for (const [i, f] of VOGAIS[vogal].entries()) {
    const b = ctx!.createBiquadFilter();
    b.type = 'bandpass';
    b.frequency.value = f;
    b.Q.value = 6;
    const q = ctx!.createGain();
    q.gain.value = i ? 0.5 : 1;
    o.connect(b).connect(q).connect(g);
  }
  g.connect(destino);
  o.start(t);
  o.stop(t + dur);
}

function volume(t: number, dur: number, v: number) {
  const g = ctx!.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  g.connect(destino);
  return g;
}
export function tom(de: number, ate: number, dur: number, v: number, tipo: OscillatorType = 'sine', espera = 0) {
  const t = ctx!.currentTime + espera;
  const o = ctx!.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(de, t);
  o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  o.connect(volume(t, dur, v));
  o.start(t);
  o.stop(t + dur);
}
export function ruido(filtro: BiquadFilterType, de: number, ate: number, dur: number, v: number, espera = 0) {
  const t = ctx!.currentTime + espera;
  const f = ctx!.createBiquadFilter();
  f.type = filtro;
  f.frequency.setValueAtTime(de, t);
  f.frequency.exponentialRampToValueAtTime(ate, t + dur);
  const n = ctx!.createBufferSource();
  n.buffer = chiado;
  if (dur > 0.4) n.loop = true;
  n.connect(f).connect(volume(t, dur, v));
  n.start(t, Math.random() * 0.1);
  n.stop(t + dur);
}

/** Um compasso de tamborzao (1840 ms, 16 passos): bumbo, atabaque e chimbal. */
export const COMPASSO = 1840;
function tamborzao(v: number) {
  const p = COMPASSO / 16000;
  for (const i of [0, 4, 7, 10]) tom(i ? 135 : 160, 42, 0.24, v, 'sine', i * p);
  for (const [i, n] of [[3, 330], [6, 330], [8, 250], [11, 330], [12, 250], [14, 390]]) {
    tom(n, n * 0.62, 0.11, v * 0.55, 'triangle', i * p);
    ruido('bandpass', 1900, 900, 0.07, v * 0.45, i * p);
  }
  for (let i = 2; i < 16; i += 4) ruido('highpass', 7000, 6000, 0.04, v * 0.2, i * p);
}

const SONS = {
  tamborzao: () => tamborzao(1),
  /** O mesmo, baixinho, saindo das caixas do cenario durante a luta. */
  baile: () => tamborzao(0.2),
  vento: () => ruido('bandpass', 700, 2600, 0.1, 0.3),
  soco: () => {
    ruido('lowpass', 5000, 500, 0.09, 1);
    tom(210 + Math.random() * 50, 55, 0.14, 1);
  },
  pancada: () => {
    ruido('lowpass', 7000, 300, 0.2, 1.2);
    tom(170, 36, 0.32, 1.3);
    tom(420, 90, 0.1, 0.35, 'square');
  },
  defesa: () => {
    tom(520, 330, 0.07, 0.3, 'square');
    ruido('highpass', 3000, 1500, 0.05, 0.35);
  },
  /** O escudo se partindo. */
  quebra: () => {
    ruido('highpass', 6500, 2200, 0.16, 0.9);
    for (let i = 0; i < 6; i++) tom(2600 - i * 260, 1900 - i * 230, 0.07, 0.22, 'triangle', 0.03 + i * 0.035);
    tom(190, 45, 0.25, 0.9);
  },
  queda: () => {
    tom(110, 30, 0.4, 1.3);
    ruido('lowpass', 900, 120, 0.3, 1);
  },
  pulo: () => tom(190, 420, 0.13, 0.35, 'triangle'),
  sopro: () => {
    ruido('bandpass', 500, 2400, 0.28, 0.8);
    // Rugido: duas serras graves desafinadas com chiado por baixo.
    tom(150, 62, 0.5, 0.5, 'sawtooth', 0.06);
    tom(97, 48, 0.55, 0.5, 'sawtooth', 0.06);
    ruido('lowpass', 1300, 260, 0.45, 0.8, 0.06);
  },
  maraca: () => {
    for (const [i, v] of [0.5, 0.25, 0.4, 0.2, 0.5, 0.3].entries()) ruido('highpass', 5200, 4200, 0.07, v, i * 0.11);
    tom(82, 60, 0.5, 0.6);
  },
  raiz: () => {
    tom(70, 38, 0.45, 0.9);
    ruido('lowpass', 420, 160, 0.45, 0.9);
  },
  // Sinuca: a tacada, o giz, a bola rolando e caindo na cacapa.
  tacada: () => {
    tom(1300, 850, 0.05, 0.5, 'triangle');
    tom(1000, 700, 0.05, 0.3, 'triangle', 0.09);
    ruido('lowpass', 700, 200, 0.07, 0.6);
  },
  giz: () => {
    for (const e of [0, 0.26, 0.52]) ruido('bandpass', 2600, 1700, 0.14, 0.25, e);
  },
  rola: () => ruido('lowpass', 260, 180, 1.4, 0.7),
  cacapa: () => {
    for (const [i, e] of [0, 0.22, 0.38, 0.5].entries()) tom(240 - i * 25, 110, 0.12, 0.5 - i * 0.1, 'triangle', e);
  },
  copo: () => {
    tom(2100, 2050, 0.35, 0.28);
    tom(3150, 3080, 0.22, 0.16);
    ruido('highpass', 5000, 3500, 0.03, 0.3);
  },
  copos: () => {
    for (let i = 0; i < 12; i++) {
      const n = 1700 + Math.random() * 900;
      tom(n, n * 0.98, 0.16, 0.16, 'sine', i * 0.085);
    }
  },
  luz: () => {
    for (const e of [0, 0.11, 0.22]) ruido('bandpass', 1400, 500, 0.05, 1, e);
    tom(120, 48, 0.4, 0.7, 'sine', 0.22);
  },
  plateia: () => {
    for (let i = 0; i < 7; i++) ruido('bandpass', 350 + Math.random() * 500, 300 + Math.random() * 500, 0.22, 0.32, i * 0.11);
  },
  /** Alguem surgiu do nada numa nuvem de fumaca. */
  puf: () => {
    tom(520, 120, 0.09, 0.5);
    ruido('bandpass', 1700, 420, 0.2, 0.7);
    ruido('lowpass', 900, 200, 0.28, 0.35, 0.05);
  },
  papel: () => {
    for (let i = 0; i < 12; i++) ruido('highpass', 2600 + Math.random() * 1800, 1900, 0.05, 0.32, i * 0.075);
  },
  ronco: () => {
    for (const e of [0, 0.7]) {
      tom(72, 104, 0.34, 0.5, 'sawtooth', e);
      ruido('bandpass', 1300, 2300, 0.26, 0.2, e + 0.36);
    }
  },
  carimbo: () => {
    tom(120, 28, 0.5, 1.6);
    ruido('lowpass', 5200, 180, 0.28, 1.4);
    tom(300, 90, 0.09, 0.6, 'square');
  },
  chaleira: () => {
    tom(900, 2300, 0.9, 0.22, 'sine');
    tom(915, 2340, 0.9, 0.16, 'sine');
    ruido('highpass', 3000, 5200, 0.9, 0.35);
  },
  passinhos: () => {
    for (let i = 0; i < 10; i++) tom(i % 2 ? 520 : 400, 220, 0.05, 0.35, 'square', i * 0.17);
  },
  grave: () => {
    tom(150, 38, 0.34, 1, 'sine');
    tom(90, 40, 0.2, 0.35, 'square');
    ruido('highpass', 6000, 4000, 0.05, 0.25, 0.23);
  },
  buzina: () => {
    for (const e of [0, 0.34]) for (const n of [311, 370, 466]) tom(n, n * 0.985, e ? 0.5 : 0.24, 0.24, 'sawtooth', e);
  },
  desfia: () => { for (let i = 0; i < 26; i++) ruido('bandpass', 500 + i * 40, 420 + i * 30, 0.05, 0.3, i * i * -0.0011 + i * 0.105); },
  agulhas: () => { for (let i = 0; i < 22; i++) tom(i % 2 ? 620 : 540, 300, 0.03, 0.22, 'square', i * 0.085); },
  furacao: () => { ruido('lowpass', 300, 1100, 1.2, 0.7); ruido('bandpass', 500, 240, 1.4, 0.4, 0.4); },
  fanfarra: () => { for (const [n, d, v] of [[262, 1.6, 0.2], [330, 1.6, 0.18], [392, 1.6, 0.18], [523, 1.8, 0.2]]) tom(n, n, d, v, 'sawtooth'); },
  sino: () => { for (const [n, d, v] of [[82, 2.6, 0.5], [164, 2, 0.34], [196, 1.6, 0.2], [247, 1.1, 0.14]]) tom(n, n * 0.99, d, v, 'sine'); ruido('lowpass', 900, 200, 0.12, 0.4); },
  gongo: () => { for (const e of [0, 0.3, 0.6]) { tom(660, 655, 0.7, 0.4, 'triangle', e); tom(1580, 1570, 0.4, 0.16, 'sine', e); } },
  tique: () => { tom(1320, 1300, 0.07, 0.34, 'square'); ruido('highpass', 4000, 3000, 0.03, 0.2); },
  sinal: () => {
    // Ding-dong de anuncio de estacao.
    for (const [i, n] of [784, 659, 523].entries()) tom(n, n * 0.995, 0.5, 0.34, 'sine', i * 0.24);
  },
  trilhos: () => {
    for (const e of [0, 0.13, 0.62, 0.75, 1.24, 1.37]) {
      tom(150, 70, 0.08, 0.7, 'square', e);
      ruido('bandpass', 1800, 700, 0.06, 0.6, e);
    }
    ruido('lowpass', 420, 300, 1.5, 0.35);
  },
  vulcao: () => {
    tom(70, 26, 1.7, 1.5);
    ruido('lowpass', 2600, 120, 1.7, 1.5);
    for (const e of [0.3, 0.62, 0.95]) ruido('bandpass', 700, 240, 0.25, 0.9, e);
  },
  tiro: () => {
    ruido('lowpass', 9000, 260, 0.22, 1.5);
    tom(260, 38, 0.2, 1.2, 'square');
    ruido('bandpass', 1400, 500, 0.5, 0.3, 0.12); // eco
  },
  derrapa: () => {
    ruido('bandpass', 2600, 1300, 0.5, 0.7);
    tom(1250, 820, 0.42, 0.16, 'sawtooth');
  },
  explode: () => {
    tom(95, 22, 0.95, 1.5, 'sine');
    ruido('lowpass', 5200, 90, 0.95, 1.7);
    ruido('bandpass', 900, 200, 0.6, 0.6, 0.18);
  },
  rebobina: () => SONS.vento(),
  // Sem a gravacao, os dois caem no mesmo brilho sintetizado.
  sininho: () => SONS.estrela(),
  plim: () => SONS.estrela(),
  estrela: (): void => {
    tom(1320, 1320, 0.09, 0.3, 'square');
    tom(1760, 1760, 0.32, 0.26, 'triangle', 0.07);
  },
  flash: () => {
    // Clique do obturador e o chiado do flash recarregando.
    ruido('highpass', 5000, 9000, 0.04, 0.9);
    ruido('highpass', 4200, 8000, 0.05, 0.7, 0.07);
    tom(2400, 7600, 0.45, 0.1, 'sine', 0.12);
  },
  miau: () => {
    tom(520, 980, 0.14, 0.4, 'sawtooth');
    tom(980, 430, 0.34, 0.4, 'sawtooth', 0.13);
    ruido('bandpass', 2600, 1400, 0.3, 0.2, 0.12);
  },
  ratos: () => { // patinhas correndo e uns guinchos baixos
    for (let i = 0; i < 16; i++) ruido('bandpass', 700 + Math.random() * 500, 400, 0.04, 0.35, i * 0.045);
    for (const e of [0.1, 0.3, 0.52]) tom(700, 520, 0.08, 0.14, 'triangle', e);
  },
  // Da MILITANCIA.
  blabla: () => { for (let i = 0; i < 7; i++) voz(125 + (i % 3) * 18, 115, 0.13, 0.13, 'a', i * 0.18); },
  pedrada: () => { tom(85, 32, 0.4, 0.75, 'triangle'); ruido('lowpass', 700, 150, 0.3, 0.5); },
  desaba: () => { for (let i = 0; i < 6; i++) tom(90 - i * 7, 35, 0.35, 0.5, 'triangle', i * 0.22); ruido('lowpass', 900, 120, 2, 0.6); },
  grilos: () => { for (let i = 0; i < 6; i++) ruido('bandpass', 1500, 1400, 0.18, 0.04, i * 0.5); },
  teia: () => { for (let i = 0; i < 4; i++) tom(190 - i * 20, 90, 0.1, 0.25, 'triangle', i * 0.1); },
  // Da NOITE DA BEARBIE.
  corrente: () => { for (let i = 0; i < 7; i++) ruido('bandpass', 700, 450, 0.06, 0.25, i * 0.2); tom(60, 58, 1.4, 0.12, 'sawtooth'); },
  fomp: () => { tom(120, 45, 0.3, 0.6, 'sine'); ruido('lowpass', 500, 150, 0.3, 0.5); },
  apertao: () => { tom(90, 140, 0.4, 0.14, 'sawtooth'); voz(130, 105, 0.25, 0.16, 'a', 0.2); },
  pleim: () => { for (const [n, d, v] of [[98, 1.7, 0.5], [147, 1.2, 0.28], [208, 0.8, 0.16]]) tom(n, n * 0.98, d, v, 'sine'); ruido('lowpass', 1200, 250, 0.25, 0.5); },
  tec: () => { ruido('bandpass', 1000, 600, 0.06, 0.5); tom(210, 110, 0.08, 0.3, 'triangle'); },
  olhao: () => { tom(70, 210, 1.3, 0.5, 'sine'); ruido('lowpass', 500, 900, 1.2, 0.2); },
  redemo: () => { ruido('bandpass', 300, 1300, 0.45, 0.5); ruido('bandpass', 1300, 250, 0.45, 0.4, 0.4); },
  portal: () => { tom(60, 150, 0.7, 0.5, 'sine'); ruido('bandpass', 400, 900, 0.7, 0.35); },
  fadas: () => { for (let i = 0; i < 9; i++) ruido('bandpass', 700 + (i % 3) * 120, 500, 0.08, 0.25, i * 0.13); },
  bolha: () => { tom(420, 120, 0.12, 0.6, 'sine'); ruido('lowpass', 1200, 300, 0.12, 0.35); },
  varinha: () => { tom(300, 160, 0.14, 0.7, 'triangle'); tom(520, 660, 0.5, 0.12, 'sine', 0.08); },
  pula: () => { tom(110, 60, 0.1, 0.8, 'sine'); tom(130, 260, 0.4, 0.4, 'triangle', 0.06); },
  realidade: () => { tom(80, 24, 1.8, 0.9, 'sine'); ruido('lowpass', 1800, 120, 1.9, 0.8); },
  globao: () => { tom(90, 28, 1.2, 0.8, 'sine'); ruido('lowpass', 1600, 150, 1.4, 0.7); ruido('bandpass', 1500, 900, 0.8, 0.2, 0.25); },
  rasto: () => { ruido('lowpass', 350, 200, 1, 0.45); tom(55, 48, 1, 0.2, 'sawtooth'); },
  panqueca: () => { for (let i = 0; i < 4; i++) tom(120 + i * 15, 80, 0.14, 0.25, 'triangle', i * 0.14); },
  flashao: () => { ruido('bandpass', 900, 500, 0.07, 0.45); ruido('lowpass', 900, 200, 0.35, 0.3, 0.09); },
  hurra: () => { for (const n of [98, 117, 131, 147]) voz(n, n * 0.9, 0.5, 0.12, 'a'); },
  // Da PINGA CURTIDA.
  rolha: () => { tom(260, 110, 0.12, 0.5, 'triangle'); ruido('lowpass', 800, 300, 0.08, 0.3); },
  estouro: () => { tom(320, 70, 0.16, 0.6, 'triangle'); ruido('lowpass', 1800, 400, 0.8, 0.4, 0.06); },
  funga: () => { for (let i = 0; i < 4; i++) ruido('bandpass', 700, 1100, 0.09, 0.25, i * 0.18); },
  lambida: () => { ruido('bandpass', 400, 1100, 0.4, 0.35); tom(130, 220, 0.35, 0.12, 'sine'); },
  vidrada: () => { tom(170, 90, 0.18, 0.45, 'triangle'); ruido('lowpass', 500, 200, 0.12, 0.25); },
  abraco: () => { for (let i = 0; i < 4; i++) voz(170 - i * 6, 140 - i * 5, 0.12, 0.12, 'a', i * 0.17); },
  esborracha: () => { tom(110, 40, 0.3, 0.6, 'triangle'); ruido('lowpass', 1300, 250, 0.5, 0.55); },
  brinquedo: () => { tom(420, 300, 0.16, 0.2, 'triangle'); },
  retrato: () => { ruido('bandpass', 1000, 600, 0.06, 0.4); tom(190, 120, 0.08, 0.25, 'triangle', 0.07); },
  // Da AULA DE PILATES.
  borracha: () => { tom(70, 170, 0.7, 0.2, 'sawtooth'); ruido('lowpass', 300, 700, 0.6, 0.12); },
  corda: () => { tom(73, 71, 1.4, 0.5, 'triangle'); tom(146, 142, 0.9, 0.18, 'sine'); },
  no: () => { tom(180, 70, 0.25, 0.4, 'triangle'); ruido('lowpass', 700, 200, 0.2, 0.25); },
  toim: () => { for (let i = 0; i < 6; i++) tom(150 - i * 8, 80 - i * 4, 0.16, 0.42 - i * 0.05, 'triangle', i * 0.12); },
  bochecha: () => { tom(140, 90, 0.12, 0.3, 'sine'); },
  tijolo: () => { ruido('lowpass', 900, 120, 0.8, 0.7); tom(80, 35, 0.4, 0.6, 'triangle'); },
  fivela: () => { ruido('bandpass', 1100, 700, 0.08, 0.4); tom(220, 130, 0.07, 0.25, 'triangle'); },
  // Da SO MAIS UMA PARTIDA: a gravacao ganha; isto toca se ela faltar.
  respingo: () => { ruido('lowpass', 1600, 500, 0.3, 0.5); ruido('bandpass', 900, 400, 0.4, 0.3, 0.12); },
  nuvem: () => { tom(90, 50, 0.4, 0.4, 'sine'); ruido('lowpass', 600, 200, 0.6, 0.35); },
  risadona: () => { for (let i = 0; i < 6; i++) voz(120 - i * 5, 95 - i * 4, 0.14, 0.2, 'a', i * 0.18); },
  garra: () => { tom(130, 55, 0.2, 0.6, 'triangle'); ruido('bandpass', 2000, 1200, 0.3, 0.25, 0.05); },
  entorta: () => { tom(95, 150, 0.6, 0.14, 'sawtooth'); tom(150, 80, 0.5, 0.12, 'sawtooth', 0.5); },
  onda: () => { ruido('lowpass', 200, 700, 4.5, 0.4); },
  vidrinho: () => { for (const e of [0, 0.16]) tom(620, 540, 0.06, 0.16, 'triangle', e); },
  derrota: () => { for (const [i, n] of [392, 330, 262, 196].entries()) tom(n, n * 0.98, 0.3, 0.12, 'square', i * 0.28); },
  leque: () => { // estalo e vento
    for (let i = 0; i < 5; i++) ruido('bandpass', 1500, 900, 0.03, 0.4, i * 0.016);
    ruido('lowpass', 900, 260, 0.7, 0.4, 0.09);
  },
  livrao: () => {
    tom(110, 42, 0.4, 0.6, 'sine');
    ruido('lowpass', 900, 200, 0.28, 0.5);
    ruido('highpass', 2200, 1600, 0.3, 0.1, 0.06);
  },
  pisao: () => {
    tom(120, 28, 0.5, 1.4, 'sine');
    ruido('lowpass', 1400, 90, 0.45, 1.3);
    ruido('bandpass', 700, 260, 0.35, 0.5, 0.12);
  },
  corte: () => {
    ruido('highpass', 3500, 9000, 0.09, 0.8);
    tom(2600, 4200, 0.13, 0.22, 'triangle');
    ruido('bandpass', 900, 300, 0.12, 0.6, 0.08);
  },
  trava: () => {
    // O mesmo pedacinho repetindo, como jogo engasgado.
    for (let i = 0; i < 6; i++) tom(440, 415, 0.045, 0.35, 'square', i * 0.07);
    tom(300, 90, 0.3, 0.35, 'square', 0.44);
  },
  menu: () => {
    tom(660, 660, 0.05, 0.3, 'square');
    tom(990, 990, 0.09, 0.3, 'square', 0.06);
  },
  apaga: () => {
    for (let i = 0; i < 14; i++) tom(1300 - i * 85, 1200 - i * 85, 0.05, 0.28, 'square', i * 0.09);
    ruido('lowpass', 2400, 200, 1.3, 0.4);
  },
  caminhao: () => {
    tom(64, 52, 1.1, 0.7, 'sawtooth');
    ruido('lowpass', 500, 260, 1.1, 0.6);
    for (const e of [0, 0.42, 0.84]) tom(1150, 1150, 0.2, 0.22, 'square', e); // marcha a re
  },
  pii: () => tom(1000, 1000, 0.42, 0.3, 'sine', 0.2),
  arremesso: () => {
    for (const e of [0, 0.09, 0.18]) ruido('bandpass', 600, 2200, 0.08, 0.6, e);
  },
  megafone: () => {
    // Microfonia e depois a voz rouca, sem palavra.
    tom(1900, 2500, 0.12, 0.16);
    for (const [i, n] of [210, 260, 190, 240].entries()) tom(n, n * 0.86, 0.1, 0.5, 'square', 0.08 + i * 0.1);
    ruido('bandpass', 1500, 900, 0.42, 0.7, 0.08);
  },
  bafo: () => {
    ruido('bandpass', 700, 1500, 0.1, 0.5);
    ruido('lowpass', 3200, 260, 0.6, 1.5, 0.08);
    ruido('bandpass', 420, 900, 0.5, 1, 0.08);
    tom(90, 40, 0.5, 0.7, 'sawtooth', 0.08);
  },
  baforada: () => {
    ruido('bandpass', 1500, 380, 0.7, 0.9);
    ruido('lowpass', 700, 240, 0.8, 0.6, 0.05);
  },
  tosse: () => {
    for (const e of [0, 0.22, 0.4]) {
      ruido('bandpass', 1100, 420, 0.12, 1.1, e);
      tom(230, 120, 0.11, 0.5, 'sawtooth', e);
    }
  },
  balde: () => {
    ruido('lowpass', 5200, 500, 0.5, 1.1);
    for (let i = 0; i < 7; i++) tom(500 + Math.random() * 700, 1300, 0.06, 0.16, 'sine', 0.12 + i * 0.06);
  },
  fogos: () => {
    tom(500, 1900, 0.45, 0.12, 'sine');
    for (const e of [0.46, 0.78]) {
      ruido('lowpass', 3000, 160, 0.4, 1.1, e);
      for (let i = 0; i < 6; i++) ruido('highpass', 5000, 3000, 0.03, 0.22, e + 0.12 + Math.random() * 0.4);
    }
  },
  cadeiras: () => {
    for (let i = 0; i < 6; i++) {
      tom(330 + Math.random() * 190, 150, 0.06, 0.4, 'square', i * 0.07);
      ruido('bandpass', 2100, 700, 0.07, 0.7, i * 0.07);
    }
  },
  prende: () => {
    for (let i = 0; i < 4; i++) tom(240 - i * 35, 120, 0.05, 0.3, 'square', i * 0.045);
    ruido('lowpass', 1800, 300, 0.16, 0.8);
  },
  inspira: () => {
    const t = ctx!.currentTime;
    const f = ctx!.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(500, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 0.95);
    const g = ctx!.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.85);
    g.gain.linearRampToValueAtTime(0, t + 1); // corta seco: silencio antes do sopro
    const n = ctx!.createBufferSource();
    n.buffer = chiado;
    n.loop = true;
    n.connect(f).connect(g).connect(saida);
    n.start(t);
    n.stop(t + 1);
  },
  tunel: () => {
    for (const e of [0, 0.4]) ruido('bandpass', 300, 2600, 0.48, 1.1, e);
    for (const e of [0, 0.3, 0.55, 0.75]) tom(88, 40, 0.26, 1.2, 'sine', e);
  },
  urso: () => SONS.rugido(),
  rugido: () => {
    tom(130, 46, 1.15, 0.7, 'sawtooth');
    tom(87, 34, 1.2, 0.7, 'sawtooth');
    tom(61, 30, 1.2, 1.1);
    for (const e of [0, 0.4, 0.78]) ruido('lowpass', 1700, 240, 0.48, 1.1, e);
  },
  fogo: () => {
    ruido('lowpass', 380, 300, 1.1, 0.35);
    for (let i = 0; i < 9; i++) ruido('highpass', 2500 + Math.random() * 2500, 1800, 0.025, 0.25 + Math.random() * 0.3, Math.random() * 1.05);
  },
  tambor: () => {
    tom(96, 42, 0.42, 1.2);
    ruido('lowpass', 500, 120, 0.1, 0.5);
  },
  gole: () => {
    for (const [i, e] of [0, 0.17, 0.34].entries()) tom(190 - i * 14, 92, 0.11, 0.9, 'sine', e);
    ruido('bandpass', 900, 1700, 0.18, 0.35, 0.58); // aaah
  },
  mandala: () => {
    for (const [i, n] of [110, 165, 220, 277, 330].entries()) tom(n, n * 1.5, 1, 0.24, 'triangle', i * 0.06);
    for (let i = 0; i < 9; i++) ruido('highpass', 5200, 4200, 0.06, i % 2 ? 0.16 : 0.34, i * 0.11);
    for (const e of [0, 0.33, 0.66]) tom(88, 40, 0.3, 1, 'sine', e);
  },
  porta: () => {
    // Porta de aco descendo e batendo.
    for (let i = 0; i < 6; i++) ruido('bandpass', 1500 - i * 120, 900, 0.05, 0.6, i * 0.055);
    ruido('lowpass', 3200, 160, 0.4, 1.2, 0.34);
    tom(120, 40, 0.35, 1.2, 'sine', 0.34);
  },
  desgosto: () => {
    for (const [i, n] of [233, 220, 208, 175].entries()) tom(n, n * (i === 3 ? 0.82 : 0.985), i === 3 ? 0.55 : 0.17, 0.4, 'sawtooth', 0.1 + i * 0.18);
  },
  semente: () => {
    ruido('bandpass', 900, 2600, 0.4, 0.45);
    for (const [i, n] of [880, 1175, 1480].entries()) tom(n, n * 1.01, 0.3, 0.16, 'sine', 0.2 + i * 0.09);
  },
  broto: () => {
    tom(700, 320, 0.06, 0.6, 'sine');
    tom(260, 880, 0.22, 0.45, 'triangle', 0.2);
    tom(880, 1320, 0.09, 0.3, 'sine', 0.44);
  },
  brota: () => {
    for (let i = 0; i < 8; i++) tom(110 + i * 34, 170 + i * 52, 0.1, 0.3, 'square', i * 0.075);
    ruido('bandpass', 400, 2400, 0.7, 0.6);
  },
  agua: () => {
    for (let i = 0; i < 16; i++) tom(900 + Math.random() * 900, 1500 + Math.random() * 900, 0.04, 0.14, 'sine', i * 0.05 + Math.random() * 0.03);
    ruido('highpass', 3000, 4200, 0.8, 0.14);
  },
  tapinha: () => {
    tom(230, 120, 0.08, 0.9);
    ruido('lowpass', 1600, 400, 0.05, 0.6);
  },
  fatality: () => {
    for (const n of [55, 82.4, 110, 164.8]) tom(n, n * 0.98, 1.5, 0.5, 'sawtooth');
    tom(90, 30, 0.8, 1.4);
    ruido('lowpass', 2600, 90, 1.1, 1);
  },
  espirro: () => {
    ruido('highpass', 2600, 1200, 0.16, 0.9);
    ruido('bandpass', 1500, 500, 0.2, 0.9, 0.02);
    tom(420, 130, 0.17, 0.5, 'square');
  },
  solta: () => {
    // Capsula abrindo e o bichinho saindo aos pulinhos.
    tom(520, 1560, 0.12, 0.4, 'triangle');
    for (const [i, n] of [988, 1319, 1760, 1319, 1976].entries()) tom(n, n * 1.02, 0.08, 0.26, 'square', 0.12 + i * 0.07);
    ruido('highpass', 5200, 7000, 0.3, 0.22, 0.1);
  },
  final: () => {
    ruido('lowpass', 9000, 100, 1, 1.4);
    tom(240, 24, 1.1, 1.5);
  },
};

/** `nota`: semitons acima ou abaixo da gravacao, para tocar melodia com um som so. */
export function toca(nome: keyof typeof SONS, nota?: number) {
  if (ctx?.state !== 'running' || mudo) return;
  const gravados = efeitos.get(nome);
  if (!gravados) return SONS[nome]();
  const n = ctx.createBufferSource();
  n.buffer = gravados[Math.floor(Math.random() * gravados.length)];
  n.playbackRate.value = nota !== undefined ? 2 ** (nota / 12) : 0.95 + Math.random() * 0.1; // o mesmo soco nunca soa igual
  if (nota !== undefined) { // melodia: as notas se somam, entao cada uma sai mais baixa
    const g = ctx.createGain();
    g.gain.value = 0.5;
    n.connect(g).connect(destino);
  } else n.connect(destino);
  n.start();
}

export type Som = keyof typeof SONS;

// Audio gravado por nos ganha do sintetizado: assets/vozes/matilda/rugido.mp3 substitui o rugido dela.
const vozes = import.meta.glob<string>('../../assets/vozes/*/*.{mp3,ogg,wav,m4a}', { eager: true, query: '?url', import: 'default' });
const prontas = new Map<string, AudioBuffer | null>();

/** Baixa os audios de uma personagem. Sem arquivo na pasta, nao faz nada. */
export function carregaVozes(id: string) {
  if (!ctx) return;
  for (const [arquivo, url] of Object.entries(vozes)) {
    const chave = arquivo.replace(/^.*vozes\//, '').replace(/\.\w+$/, '');
    if (!chave.startsWith(`${id}/`) || prontas.has(chave)) continue;
    prontas.set(chave, null);
    void fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx!.decodeAudioData(b)).then((b) => prontas.set(chave, b)).catch(() => null);
  }
}

// Gravacoes compridas nossas: o som de um cenario (mata, calcadao...) ou a musica de uma cena (rape).
// A pasta so-aqui fica fora do git: gravacao de outra pessoa toca neste computador e nao vai para o site.
const trilhas = import.meta.glob<string>(['../../assets/sons/*.{mp3,ogg,wav,m4a}', '../../assets/sons/so-aqui/*.{mp3,ogg,wav,m4a}'], { eager: true, query: '?url', import: 'default' });
export function carregaTrilha(nome: string): Promise<AudioBuffer> | null {
  const url = Object.entries(trilhas).filter(([a]) => a.replace(/^.*\//, '').replace(/\.\w+$/, '') === nome).sort(([a], [b]) => Number(b.includes('so-aqui')) - Number(a.includes('so-aqui')))[0]?.[1]; // a daqui ganha
  return url && ctx ? fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx!.decodeAudioData(b)) : null;
}

export function tocaDe(id: string, nome: Som, nota?: number) {
  const voz = prontas.get(`${id}/${nome}`);
  if (!voz) return toca(nome, nota);
  if (ctx?.state !== 'running' || mudo) return;
  const n = ctx.createBufferSource();
  n.buffer = voz;
  n.connect(saida);
  n.start();
}
