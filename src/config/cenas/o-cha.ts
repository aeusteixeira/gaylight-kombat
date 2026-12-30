import { quandoPassa, type Ritmo } from './ritmo';
import type { Ator, Cena, Chave } from './tipos';

const FIM = 74; // tamanho da viagem, em profundidade
/** A viagem no relogio: [ms, profundidade]. As eras caem junto com as viradas da musica. */
const VIAGEM: [number, number][] = [[0, 0], [2600, 13], [5000, 22.5], [9300, 35], [11000, 40], [14500, 49.5], [17000, 58], [19000, 66], [21000, FIM]];
const DURA = 21000;
const RITMO: Ritmo = VIAGEM.map(([ms, z]) => [ms / DURA, z / FIM]);
const ms = (z: number) => Math.round(quandoPassa(RITMO, z / FIM) * DURA);
const VE = 10; // de quantas unidades de distancia a coisa comeca a aparecer
const CHAO = 0.55;

/** Uma coisa parada na beira da linha do tempo: surge ao longe, cresce e passa do lado da camera. */
interface Marco { peca: Ator['peca']; x: number; z: number; alto: number; y?: number; vira?: boolean; anda?: number; giro?: number; tinta?: number }
const e = (n: number): Ator['peca'] => ['eras1', n];
const h = (n: number): Ator['peca'] => ['eras2', n];

const MARCOS: Marco[] = [
  // O comeco: galaxias, a Terra em fogo, a Terra azul.
  { peca: e(1), x: -1.7, y: -0.5, z: 5, alto: 1.5, giro: 0.5 }, { peca: e(1), x: 2.1, y: 0.1, z: 8, alto: 1.7, vira: true, giro: -0.6 }, { peca: e(1), x: -2.6, y: 0.7, z: 10, alto: 1.4, giro: 0.4 },
  { peca: e(2), x: 1.5, y: -0.25, z: 13, alto: 2, giro: 0.4 }, { peca: e(3), x: -1.7, y: -0.3, z: 17, alto: 2.1, giro: 0.3 },
  // O mar, e o primeiro que resolveu sair dele.
  { peca: h(0), x: 2, z: 20, alto: 2 }, { peca: h(3), x: -1.9, z: 21, alto: 1.1 }, { peca: h(3), x: 1.9, z: 23, alto: 1.2, vira: true }, { peca: e(4), x: -0.95, z: 24.5, alto: 0.85, anda: 0.5 },
  // Dinossauros.
  { peca: h(1), x: -2.2, z: 26, alto: 1.7 }, { peca: h(1), x: 2.3, z: 27, alto: 1.8, vira: true }, { peca: h(0), x: -3.2, z: 32, alto: 2.4 },
  { peca: e(6), x: 2.1, z: 29.5, alto: 2.5, vira: true, anda: -0.4 }, { peca: e(5), x: -1.35, z: 31, alto: 1.5, anda: 0.7 }, { peca: e(8), x: 0.4, y: -0.95, z: 31.5, alto: 0.8, anda: -1.6, vira: true },
  { peca: e(7), x: 1.6, z: 33.5, alto: 1.1, vira: true, anda: -0.6 }, { peca: h(1), x: -2.1, z: 34.5, alto: 1.6 },
  // Gelo, e a primeira fogueira.
  { peca: h(2), x: 2.6, z: 39, alto: 2.4 }, { peca: h(2), x: -2.7, z: 41, alto: 2.2, vira: true }, { peca: e(10), x: -1.5, z: 40, alto: 1.5, anda: 0.4 }, { peca: e(11), x: 1.35, z: 43, alto: 0.95 },
  // Gente.
  { peca: h(4), x: -2, z: 46.5, alto: 1.6 }, { peca: h(5), x: 2, z: 48.5, alto: 1.5 }, { peca: h(6), x: -1.7, z: 51, alto: 1.6, anda: 0.4 }, { peca: h(7), x: 1.8, z: 54, alto: 1.3, vira: true, anda: -0.7 },
  { peca: h(8), x: -1.9, z: 56, alto: 1.3 }, { peca: h(8), x: 2, z: 57.5, alto: 1.3, vira: true }, { peca: h(9), x: -2.2, z: 60, alto: 2.5 }, { peca: h(9), x: 2.3, z: 61.5, alto: 2.6, vira: true }, { peca: h(10), x: 1.1, z: 61, alto: 0.75 }, { peca: h(9), x: -2.1, z: 63.5, alto: 2.3, vira: true },
  // E a mata, de novo.
  { peca: h(11), x: -1.9, z: 67.5, alto: 2.4 }, { peca: h(11), x: 1.9, z: 68.5, alto: 2.4, vira: true }, { peca: h(11), x: -2.6, z: 71.5, alto: 2.5, vira: true }, { peca: h(11), x: 2.7, z: 72.5, alto: 2.5 },
];

/** Quem as duas ja foram, na ordem das eras: [distancia, altura, no ar?]. Matilda na esquerda, a outra na direita, cada uma com a propria cara. */
const VIDAS: [z: number, alto: number, y?: number][] = [
  [22, 0.55, -0.1], [23.2, 0.55, 0.05], [36.6, 0.8, -0.2], [37.4, 0.7], [39.2, 0.85], [40.6, 0.85], [43.2, 0.85], [45, 0.85],
  [47.6, 0.88], [49.4, 0.88], [51.8, 0.88], [53.2, 0.88], [56, 0.7, -0.15], [59, 0.88], [65, 0.88], [66.4, 0.7, -0.2],
];

/** Ceu e chao de cada era: um vai sumindo dentro do outro. [imagem, onde comeca] */
const CEUS: [string, number][] = [['matilda/ceu', 0], ['cha/fogo', 9], ['cha/mar', 14.5], ['cha/dino', 21.5], ['cha/gelo', 33], ['cha/ouro', 40], ['cha/noite', 51.5], ['mapas/mata-longe', 63.5]];

/** Vira de tras para a frente o que esta escrito para a ida. */
const inverte = (a: Ator): Ator => ({ ...a, quando: a.quando && [1 - a.quando[1], 1 - a.quando[0]], chaves: completa(a.chaves).map((c) => ({ ...c, em: 1 - c.em, curva: 'reta' as const })).reverse() });
/** Cada chave com todos os valores: de tras para a frente, "continua igual" nao serve. */
function completa(chaves: Chave[]): Chave[] {
  let antes: Partial<Chave> = {};
  return chaves.map((c) => (antes = { ...antes, ...c }) as Chave);
}

const LONGE = 8; // as coisas da beira surgem ja com tamanho
/** Lugar (mata, geleira, piramide, cidade): toma o lado inteiro da tela e vai ficando transparente perto da linha do tempo. */
const paisagem = (m: Marco) => m.peca![0] === 'eras2' && m.peca![1] !== 10;
const grande = (m: Marco): Marco => {
  const alto = m.alto * (paisagem(m) ? 2.3 : 1.75);
  return { ...m, alto, x: paisagem(m) ? Math.sign(m.x) * (0.05 + alto * 0.5) : m.x * 1.4, y: m.y && m.y * 1.2 };
};

const LINHA: Ator[] = [
  ...CEUS.map(([imagem, de], i): Ator => {
    const chaves: Chave[] = [{ em: 0, z: VE, alto: imagem.startsWith('mapas') ? 15 : 13.5, y: 0, alfa: i ? 0 : 1 }];
    if (i) chaves.push({ em: de / FIM, z: de + VE, alfa: 0, curva: 'reta' }, { em: (de + 2.5) / FIM, z: de + 2.5 + VE, alfa: 1, curva: 'reta' });
    chaves.push({ em: 1, z: FIM + VE, curva: 'reta' });
    // Cada ceu um fio na frente do anterior, para cobrir em ordem.
    return { imagem, chaves: chaves.map((c) => ({ ...c, z: c.z! - i * 0.02 })) };
  }),
  ...MARCOS.map(grande).map((m): Ator => {
    const surge = Math.max(0, (m.z - LONGE) / FIM);
    const some = Math.min(1, m.z / FIM);
    return {
      peca: m.peca, vira: m.vira, esfuma: paisagem(m) ? (m.x < 0 ? 'direita' : 'esquerda') : undefined, pe: m.y === undefined, tinta: m.tinta, quando: [surge, some],
      chaves: [
        { em: surge, x: m.x, y: m.y ?? CHAO, z: m.z, alto: m.alto, alfa: surge ? 0 : 1, giro: 0 },
        { em: Math.max(surge + 0.001, (m.z - LONGE + 2) / FIM), alfa: 1, x: m.x + (m.anda ?? 0) * 0.25, curva: 'reta' },
        { em: some, x: m.x + (m.anda ?? 0), giro: m.giro ?? 0, curva: 'reta' },
      ],
    };
  }),
  ...VIDAS.flatMap(([z, baixo, y], i): Ator[] => {
    const alto = baixo * 1.6;
    const l = i % 2 ? 1 : -1;
    const [surge, some] = [(z - 7) / FIM, (z - 0.1) / FIM];
    const x = l * 0.95;
    const vai = (forte: number, dy: number): Chave[] => [
      { em: surge, x, y: (y ?? CHAO) + dy, z, alto, alfa: 0 }, { em: surge + 1.8 / FIM, alfa: forte, curva: 'reta' }, { em: some, x: x + l * 0.1, curva: 'reta' },
    ];
    // O rosto de quem ela e hoje, transparente, atras do ser que ela ja foi.
    const alma: Ator = { ...(l < 0 ? { peca: ['xama', 1] } : { cara: 3 }), tinta: l < 0 ? 0xb8ffa0 : 0xffc0ec, quando: [surge, some], chaves: vai(0.45, y === undefined ? -alto * 0.62 : -0.25).map((c) => ({ ...c, z: z + 0.06, ...(c.alto ? { alto: 1.15, x: l * 1.6 } : {}) })) };
    return [alma, { ...(l < 0 ? { peca: ['vidas/matilda', i >> 1] as [string, number] } : { vida: i >> 1 }), pe: y === undefined, vira: l > 0, quando: [surge, some], balanca: { quanto: 0.012, ritmo: 0.005 }, chaves: vai(1, 0) }];
  }),
  // No fim do caminho, as duas com a xicara na mao: um pontinho la longe, que cresce ate a camera entrar nelas.
  ...[-1, 1].map((l): Ator => {
    const k = (d: number) => Math.min(1, 9.3 / d); // longe demais o ceu taparia: fica logo na frente dele, no tamanho certo
    const passos = [36, 42, 47, 51.5, 55, 58, 61, 63, FIM + 1 - 9.3, FIM];
    return { ...(l < 0 ? { peca: ['xama', 1] } : { cara: 1 }), pe: true, quando: [36 / FIM, 1], chaves: passos.map((c, i) => {
      const d = FIM + 1 - c;
      return { em: c / FIM, x: l * 0.42 * k(d), y: 0.56 * k(d), z: c + Math.min(d, 9.3), alto: (l < 0 ? 0.86 : 0.8) * k(d), alfa: i ? 1 : 0, curva: 'reta' };
    }) };
  }),
];

const POEIRA = { quantos: 90, cor: 0xffe9b0, tam: 0.006, z: [0.6, 5] as [number, number], alfa: 0.7 };
const BRASAS = { quantos: 36, cor: 0xffb04a, tam: 0.005, z: [0.5, 2.4] as [number, number], anda: [0.03, -0.22] as [number, number], alfa: 0.85 };

/** A clareira com a fogueira acesa la atras. */
const CLAREIRA: Ator[] = [
  { imagem: 'mapas/mata-longe', chaves: [{ em: 0, y: 0, z: 2.6, alto: 3.9 }] },
  ...[-1, 1].map((l): Ator => ({ peca: ['ursa', 3], vira: l > 0, tinta: 0x5a7a9a, balanca: { quanto: 0.006, ritmo: 0.0016, giro: 0.02 }, chaves: [{ em: 0, x: l * 0.72, y: -0.34, z: 0.75, alto: 0.55 }] })),
];
const eu = (n: number, chaves: Partial<Chave>[] = [{}], quando?: [number, number]): Ator => ({ peca: ['xama', n], pe: true, quando, balanca: { quanto: 0.004, ritmo: 0.002 }, chaves: chaves.map((c, i) => ({ em: 0, ...(i ? {} : { x: -0.42, y: 0.56, z: 1, alto: 0.86 }), ...c })) });
const ela = (n: Ator['cara'], chaves: Partial<Chave>[] = [{}], quando?: [number, number]): Ator => ({ cara: n, pe: true, quando, balanca: { quanto: 0.004, ritmo: 0.0023 }, chaves: chaves.map((c, i) => ({ em: 0, ...(i ? {} : { x: 0.42, y: 0.56, z: 1, alto: 0.8 }), ...c })) });

/** As oito vidas dela em leque, da esquerda para a direita. dentro: escondida atras dela; fora: aberta. */
interface NoLeque { i: number; dentro: { x: number; y: number; z: number; alto: number }; fora: { x: number; y: number; z: number; alto: number } }
const leque = (chaves: (l: NoLeque) => Chave[]): Ator[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i): Ator => {
  const ang = Math.PI * (1.04 + (i / 7) * 0.92);
  const z = 1.3 + (i % 2) * 0.02;
  return {
    vida: i, balanca: { quanto: 0.012, ritmo: 0.0025 + i * 0.0002, giro: 0.03 },
    chaves: chaves({ i, dentro: { x: 0.5, y: 0.2, z, alto: 0.12 }, fora: { x: 0.5 + Math.cos(ang) * 0.8, y: 0.26 + Math.sin(ang) * 0.68, z, alto: 0.4 } }),
  };
});
const VIDA_NOTAS = [-12, -10, -8, -5, -3, 0, 2, 4]; // uma nota por vida que aparece, grave e subindo

/** A xicara sendo oferecida. Passa duas vezes, igualzinha: so a cara da outra muda. */
const oferece = (cara: Ator['cara']): Cena['planos'][number]['camadas'] => [
  { tipo: 'imagem', imagem: 'matilda/fogueira', zoom: [1.04, 1.1], y: [0.58, 0.6] },
  { tipo: 'mundo', mundo: { camera: [{ em: 0 }, { em: 1, z: 0.05 }], atores: [ela(cara, [{ x: 0.52, y: 0.57 }])], campos: [BRASAS] } },
];

/** Mana de meia barra da Matilda: as duas bebem, o tempo passa inteiro, do nada ate agora, e comeca de novo. */
export const O_CHA: Cena = {
  id: 'o-cha',
  faixa: 44,
  texto: { cor: '#ffe27a', contorno: '#2a0f3d' },
  planos: [
    {
      dura: 1700,
      camadas: oferece(1),
      veu: { cor: 0x05080f, alfa: [0.7, 0] },
      sons: [{ em: 0, som: 'fogo' }, { em: 120, som: 'tambor' }, { em: 900, som: 'tambor' }],
      texto: 'COM RESPEITO, QUE É SAGRADO.',
      deNovo: 'DE NOVO NÃO!',
    },
    {
      // Ela bebe primeiro. A outra vai depois, e as duas fecham os olhos.
      dura: 2300,
      fundo: 0x05080f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -0.16, z: 0.1 }, { em: 0.45, x: -0.1, z: 0.12 }, { em: 0.6, x: 0.12, z: 0.12, curva: 'suave' }, { em: 1, x: 0.02, z: 0.2 }],
        atores: [...CLAREIRA, eu(0), ela(1, [{}], [0, 0.55]), ela(0, [{ em: 0.55 }, { em: 0.62, giro: 0.05, curva: 'bate' }], [0.55, 1])],
        campos: [BRASAS],
      } }],
      veu: { cor: 0x000000, alfa: [0, 0.92] },
      sons: [{ em: 0, som: 'fogo' }, { em: 420, som: 'gole' }, { em: 1300, som: 'gole' }, { em: 1700, som: 'inspira' }],
    },
    {
      // O nada.
      dura: 1700,
      fundo: 0x000000,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: -0.4 }, { em: 1, z: 0 }],
        atores: [{ pose: 'apanha', balanca: { quanto: 0.02, ritmo: 0.002, giro: 0.1 }, chaves: [{ em: 0, y: 0.1, z: 1.5, alto: 0.2, giro: -0.3 }, { em: 1, giro: 0.4, curva: 'reta' }] }],
      } }],
      silencio: [0, 1650],
    },
    {
      // Um estouro so, do nada. A musica nasce com ele e cresce ate o agora.
      musica: 'musica-cha',
      dura: 1500,
      fundo: 0x000000,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0 }, { em: 0.2 }, { em: 1, z: 0.6, giro: 0.25, curva: 'suave' }],
        atores: [
          { imagem: 'matilda/ceu', chaves: [{ em: 0, z: 9, alto: 12, alfa: 0 }, { em: 0.25 }, { em: 0.7, alfa: 1, curva: 'reta' }] },
          { peca: ['eras1', 0], chaves: [{ em: 0, z: 2, alto: 0.02 }, { em: 0.18, alto: 0.05 }, { em: 0.5, alto: 5, giro: 0.4, curva: 'bate' }, { em: 1, alto: 9, giro: 0.7, alfa: 0, curva: 'reta' }] },
          ...[[-1, -0.5], [1.1, -0.3], [-0.7, 0.8], [0.8, 0.7], [0.1, -1]].map(([x, y], i): Ator => ({ peca: ['eras1', 1], vira: i % 2 === 0, quando: [0.2, 1], chaves: [{ em: 0.2, z: 2.4, alto: 0.01 }, { em: 1, x: x * 2.4, y: y * 2, alto: 1.1, giro: 2 - i, curva: 'bate' }] })),
        ],
        campos: [{ quantos: 140, cor: 0xffffff, tam: 0.01, z: [1.5, 7] }],
      } }],
      tremor: [26, 0],
      sons: [{ em: 240, som: 'explode' }, { em: 245, som: 'grave' }, { em: 500, som: 'vento' }],
    },
    {
      // Tomada unica, com as vidas das duas no caminho: a linha do tempo inteira, das galaxias ate a fogueira das duas.
      dura: DURA,
      fundo: 0x000000,
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.02,
        trilho: { y: CHAO, cor: 0xffd76a, meia: 0.3 },
        ritmo: RITMO,
        camera: [{ em: 0, z: 0, giro: 0.25 }, { em: 0.12, z: FIM * 0.12, giro: 0, curva: 'reta' }, { em: 1, z: FIM, curva: 'reta' }],
        atores: LINHA,
        campos: [POEIRA],
      } }],
      tremor: [0, 3],
      sons: [{ em: 0, som: 'vento' }, { em: ms(20.5), som: 'agua' }, { em: ms(29.6), som: 'urso' }, { em: ms(34), som: 'vento' }, { em: ms(42), som: 'fogo' }, { em: ms(47), som: 'vento' }, { em: ms(54), som: 'sinal' }, { em: ms(60), som: 'buzina' }],
    },
    {
      // O agora. Silencio, e tudo que ela ja foi se abre em leque atras dela.
      dura: 2900,
      calaMusica: true,
      fundo: 0x05080f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0 }, { em: 1, x: 0.05, z: 0.06 }],
        atores: [...CLAREIRA, ...leque((l) => [{ em: 0.16 + l.i * 0.05, ...l.dentro, alfa: 0 }, { em: 0.34 + l.i * 0.05, ...l.fora, alfa: 0.8, curva: 'bate' }]), eu(1), ela(3, [{}, { em: 0.08 }, { em: 0.16, giro: -0.05, curva: 'bate' }])],
        campos: [BRASAS],
      } }],
      sons: [{ em: 0, som: 'fogo' }, ...VIDA_NOTAS.map((nota, i) => ({ em: 470 + i * 145, som: 'estrela' as const, nota }))],
      texto: 'NOSSA... EU SOU TUDO ISSO?',
    },
    {
      // Cada uma reage do seu jeito.
      dura: 2700,
      fundo: 0x05080f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: 0.05, z: 0.06 }, { em: 1, x: 0.12, z: 0.12 }],
        atores: [...CLAREIRA, ...leque((l) => [{ em: 0, ...l.fora, alfa: 0.8 }]), eu(1), ela(1)],
        campos: [BRASAS],
      } }],
      sons: [{ em: 0, som: 'fogo' }],
      textoDela: {
        velha: 'EU JÁ FUI RAINHA\nE MORRI DEVENDO?',
        papareli: 'EU FUI UM LEÃO.\nEU SABIA.',
        leo: 'MILHÕES DE ANOS E EU\nSEM AR-CONDICIONADO.',
        pepe: 'TARTARUGA, MACACO, LEÃO...\nEU EVOLUÍ TRÊS VEZES!',
        soriri: 'GENTE, DESCULPA\nPOR TODAS ELAS.',
      },
    },
    {
      // A Matilda chega perto, sorrindo. Parece que vem abraco.
      dura: 1500,
      fundo: 0x05080f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: 0.12, z: 0.12 }, { em: 0.7, x: 0.03, z: 0.2, curva: 'suave' }],
        atores: [...CLAREIRA, ...leque((l) => [{ em: 0, ...l.fora, alfa: 0.8 }]), eu(1, [{}, { em: 0.15 }, { em: 0.7, x: -0.27, giro: 0.05, curva: 'suave' }]), ela(3)],
        campos: [BRASAS],
      } }],
      silencio: [300, 1150],
    },
    {
      // Nao era abraco. As vidas todas vao junto.
      dura: 1000,
      fundo: 0x05080f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: 0.03, z: 0.2 }, { em: 0.2, x: 0.02, z: 0.16 }, { em: 1, x: 0.3, z: 0.1, giro: -0.12, curva: 'bate' }],
        atores: [
          ...CLAREIRA, ...leque((l) => [{ em: 0, ...l.fora, alfa: 0.8 }, { em: 0.22 + l.i * 0.015 }, { em: 0.8 + l.i * 0.025, x: l.fora.x + 2.6, y: l.fora.y + (l.i % 2 ? -0.7 : 0.35), giro: 4 + l.i * 0.6, alfa: 1, curva: 'acelera' }]),
          ela(3, [{}], [0, 0.2]), ela(2, [{ em: 0.2 }, { em: 0.45, x: 0.62, giro: 0.35, curva: 'bate' }, { em: 1, x: 2.4, y: 0.2, giro: 2.2, curva: 'acelera' }], [0.2, 1]),
          eu(1, [{ x: -0.27, giro: 0.05 }], [0, 0.1]), eu(2, [{ em: 0.1, x: -0.5 }, { em: 0.2, x: -0.2, curva: 'acelera' }, { em: 1, x: -0.14 }], [0.1, 1]),
        ],
        campos: [BRASAS],
      } }],
      congela: { em: 210, dura: 260 },
      tremor: [18, 4],
      sons: [{ em: 60, som: 'vento' }, { em: 205, som: 'pancada' }],
    },
    {
      // Tudo de tras para a frente, ate o nada.
      dura: 1900,
      fundo: 0x000000,
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.02,
        trilho: { y: CHAO, cor: 0xb48aff, meia: 0.3 },
        camera: [{ em: 0, z: FIM }, { em: 1, z: 0, giro: -0.4, curva: 'reta' }],
        atores: LINHA.map(inverte),
        campos: [{ ...POEIRA, rastro: 1 }],
      } }],
      veu: { cor: 0x000000, alfa: [0, 0.25] },
      tremor: [6, 14],
      sons: [{ em: 0, som: 'rebobina' }],
    },
    {
      // O mesmo plano do comeco. So que agora ela lembra.
      dura: 2300,
      camadas: oferece(3),
      veu: { cor: 0x05080f, alfa: [0.7, 0] },
      sons: [{ em: 0, som: 'fogo' }, { em: 120, som: 'tambor' }, { em: 900, som: 'tambor' }],
      texto: 'PERAÍ. EU JÁ VIVI ISSO.',
    },
    {
      dura: 1500,
      fundo: 0x05080f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -0.4, y: -0.08, z: 0.3 }, { em: 1, x: -0.42, y: -0.1, z: 0.36 }],
        atores: [...CLAREIRA, eu(1)],
        campos: [BRASAS],
      } }],
      sons: [{ em: 0, som: 'fogo' }],
      texto: 'TODO MUNDO JÁ.',
    },
  ],
};
