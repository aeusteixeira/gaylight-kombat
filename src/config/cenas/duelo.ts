import { AREIA, CACTO, CHAO, P, PEDRAS, Q, mundo } from './pangare';
import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** DUELO, do Augusto: faroeste jogado. Depois do plano com `duelo`, quem apertou primeiro no JA! decide o final (src/cenas/cinema.ts).
 *  Ele dorme em pe do comeco ao fim. Quem perde leva o sino na cabeca. */

const pe = true;
const AUGUSTO = { texto: 'AUGUSTO', cor: 0x2f8f86 };
/** Casas de pecas/duelo.png: 0 dormindo em pe, 1 atira dormindo para tras, 2 perde o chapeu, 3 bocejo, 4 sino, 5 frigideira, 6 ferradura, 7 ele debaixo do sino, 8 cacto na ponta do pe, 9 cara dele dormindo, 10 trave do sino, 11 placa, 12 sem chapeu. */
const D = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['duelo', n], chaves, ...mais });
/** assets/cenas/sino/<id>.png: 0 rindo e apontando, 1 e 2 com o corpo de sino, em pe e badalando. */
const ELA = (n: 0 | 1 | 2, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['sino/{ela}', n], pe, chaves, ...mais });
const POSE = (pose: 'parada' | 'apanha' | 'soco', chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ pose, pe, vira: true, chaves, ...mais });
const S = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['sinuca', n], chaves, ...mais });

const [ELE_X, ELA_X] = [-0.95, 0.95];
const SOMBRA = (x: number, z: number, alto = 0.1, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', chaves: [{ em: 0, x, y: CHAO, z: z + 0.02, alto }], ...mais });
/** A rua: predios atras, a trave em cima da outra, e o que passa perto da lente. pulo: quando o chao treme. */
const RUA = (pulo?: number, sombras = [SOMBRA(ELE_X, 1.6), SOMBRA(ELA_X, 1.6)]): Ator[] => [
  { imagem: 'augusto/rua', pe, repete: 1, chaves: [{ em: 0, x: 0.2, y: CHAO + 0.03, z: 3.4, alto: 1.55 }, ...(pulo ? [{ em: pulo }, { em: pulo + 0.04, y: CHAO - 0.1, curva: 'bate' as const }, { em: pulo + 0.13, y: CHAO + 0.03, curva: 'acelera' as const }] : [])] },
  D(10, [{ em: 0, x: ELA_X, y: CHAO + 0.03, z: 1.78, alto: 2.2 }], { pe }),
  PEDRAS(-1.05, 0.72, 0.26), PEDRAS(1.15, 0.8, 0.24, true), CACTO(-2.3, 2.6, 0.9), ...sombras,
];
const PENDURADO = { x: ELA_X, y: -0.62, z: 1.72, alto: 0.74 };
const SINO = (mais: Partial<Ator> = {}): Ator => D(4, [{ em: 0, ...PENDURADO }], { balanca: { quanto: 0.008, ritmo: 0.0025, giro: 0.05 }, ...mais });
const DORME = (mais: Partial<Ator> = {}): Ator => D(0, [{ em: 0, x: ELE_X, y: CHAO, z: 1.6, alto: 0.74 }], { pe, balanca: { quanto: 0.004, ritmo: 0.003, giro: 0.03 }, ...mais });
const poeira = (em: number, x: number, z = 1.5, alto = 0.5): Ator => Q(15, [{ em, x, y: CHAO + 0.05, z, alto: alto * 0.3 }, { em: em + 0.08, alto, curva: 'bate' }, { em: em + 0.3, alto: alto * 1.2, alfa: 0 }], { pe, quando: [em, Math.min(1, em + 0.3)] });
const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => S(4, [{ em, x, y, z, alto: alto * 0.2 }, { em: em + 0.05, alto, curva: 'bate' }, { em: em + 0.14, alto: alto * 1.1, alfa: 0 }], { quando: [em, Math.min(1, em + 0.14)] });
const VENTO: Mundo['campos'] = [{ quantos: 80, cor: 0xffd8a0, tam: 0.004, z: [0.3, 4], alfa: 0.7, rastro: 0.7 }];

/** Por onde o tiro torto passa, e quando: placa, frigideira, ferradura e a corda. */
const BATE = [[0.36, -1.5, -0.42], [0.54, -0.35, 0.12], [0.7, 0.45, -0.05], [0.88, 1.95, -0.62]] as const;
const CORRE = 2300;
const treme = (em: number): Pick<Chave, 'em' | 'giro' | 'curva'>[] => [{ em, giro: 0 }, { em: em + 0.05, giro: 0.5, curva: 'bate' }, { em: em + 0.14, giro: -0.3 }, { em: em + 0.24, giro: 0.15 }, { em: Math.min(1, em + 0.34), giro: 0 }];

const ganha: Plano[] = [
  {
    // Atira dormindo, para o lado errado. Ela cai na risada.
    dura: 1700, musica: 'musica-duelo-fim', tremor: [6, 0], sons: [{ em: 120, som: 'tiro' }, { em: 700, som: 'plateia' }],
    camadas: mundo([{ em: 0, x: -0.5, y: 0.02, z: 0.45, giro: -0.03 }, { em: 0.36, x: -0.5, z: 0.5 }, { em: 0.56, x: 0.45, z: 0.4, giro: 0.02, curva: 'bate' }, { em: 1, x: 0.5, z: 0.5 }], [...RUA(), SINO(), DORME({ quando: [0, 0.07] }),
      D(1, [{ em: 0.07, x: ELE_X, y: CHAO, z: 1.6, alto: 0.74 }], { pe, quando: [0.07, 1] }), estouro(0.07, -1.3, -0.2, 1.55, 0.5),
      { luz: 0x5ff0ff, quando: [0.08, 0.3], chaves: [{ em: 0.08, x: -1.3, y: -0.2, z: 1.5, alto: 0.3 }, { em: 0.28, x: -3.4, y: -1.2, curva: 'reta' }] },
      POSE('parada', [{ em: 0, x: ELA_X, y: CHAO, z: 1.6, alto: 0.7 }], { quando: [0, 0.44] }), ELA(0, [{ em: 0.44, x: ELA_X, y: CHAO, z: 1.6, alto: 0.6 }, { em: 0.5, alto: 0.78, curva: 'bate' }], { quando: [0.44, 1], balanca: { quanto: 0.014, ritmo: 0.022, giro: 0.03 } })]),
  },
  {
    // A camera corre atras do tiro: placa, frigideira, ferradura, corda.
    dura: CORRE, borrao: true, tremor: [3, 6], sons: BATE.map(([em], i) => ({ em: em * CORRE, som: (['pancada', 'trava', 'prende', 'corte'] as const)[i] })),
    camadas: mundo([{ em: 0, x: -1.75, y: -0.22, z: 0.2, giro: 0.03 }, { em: 0.34, x: -1.5, y: -0.24, z: 0.28 }, { em: 0.54, x: -0.45, y: 0, z: 0.15, giro: -0.05, curva: 'reta' }, { em: 0.88, x: 1.55, y: -0.3, z: 0.25, giro: 0.04, curva: 'reta' }, { em: 1, x: 1.7, y: -0.32, z: 0.4 }], [
      { imagem: 'augusto/rua', pe, repete: 2, chaves: [{ em: 0, x: 0, y: CHAO + 0.03, z: 3, alto: 1.6 }] }, PEDRAS(-1.4, 0.7, 0.28), PEDRAS(0.3, 0.66, 0.24, true),
      D(11, [{ em: 0, x: -1.5, y: -0.4, z: 1.2, alto: 0.6 }, ...treme(0.36)]), D(5, [{ em: 0, x: -0.35, y: 0.1, z: 1.2, alto: 0.56 }, ...treme(0.54)]), D(6, [{ em: 0, x: 0.45, y: 0.1, z: 1.2, alto: 0.62 }, ...treme(0.7)]),
      D(10, [{ em: 0, x: 1.95, y: CHAO + 0.03, z: 1.4, alto: 1.7 }], { pe }), D(4, [{ em: 0, x: 1.95, y: -0.36, z: 1.36, alto: 0.6 }, { em: 0.88 }, { em: 1, y: 0.1, curva: 'acelera' }]),
      { luz: 0x5ff0ff, chaves: [{ em: 0, x: -4, y: -0.9, z: 1.1, alto: 0.5 }, { em: 0.22 }, ...BATE.map(([em, x, y]): Chave => ({ em, x, y, curva: 'reta' })), { em: 0.9, alfa: 0 }] },
      S(0, [{ em: 0, x: -4, y: -0.9, z: 1.09, alto: 0.07 }, { em: 0.22 }, ...BATE.map(([em, x, y]): Chave => ({ em, x, y, curva: 'reta' })), { em: 0.9, alfa: 0 }], { tinta: 0x9ff6ff }),
      ...BATE.map(([em, x, y]) => estouro(em, x, y, 1.08, 0.44))], { campos: VENTO }),
  },
  {
    // Ri, ri, olha para cima. Bleim.
    dura: 2000, congela: { em: 1200, dura: 260 }, tremor: [0, 26], silencio: [760, 400], sons: [{ em: 0, som: 'plateia' }, { em: 700, som: 'grave' }, { em: 1190, som: 'sino' }], texto: 'BLÉÉÉM!', falaEm: 1200, textoEm: { tam: 84, y: 0.2 },
    camadas: mundo([{ em: 0, x: 0.75, y: 0.02, z: 0.6 }, { em: 0.38, x: 0.85, z: 0.72 }, { em: 0.54, x: 0.8, y: -0.06, z: 0.5, giro: 0.03 }, { em: 0.64, x: 0.7, y: 0, z: 0.2, giro: 0, curva: 'bate' }, { em: 1, z: 0.1 }], [...RUA(0.6, [SOMBRA(ELE_X, 1.6)]),
      SOMBRA(ELA_X, 1.6, 0.1, { chaves: [{ em: 0, x: ELA_X, y: CHAO, z: 1.62, alto: 0.1 }, { em: 0.38 }, { em: 0.6, alto: 0.24 }] }),
      ELA(0, [{ em: 0, x: ELA_X, y: CHAO, z: 1.6, alto: 0.78 }], { quando: [0, 0.38], balanca: { quanto: 0.016, ritmo: 0.024, giro: 0.035 } }), POSE('apanha', [{ em: 0.38, x: ELA_X, y: CHAO, z: 1.6, alto: 0.7 }], { quadro: 0, quando: [0.38, 0.6], sacode: 0.006 }),
      D(4, [{ em: 0, ...PENDURADO, z: 1.58 }, { em: 0.46, y: -0.66 }, { em: 0.6, y: CHAO - 0.42, alto: 0.95, curva: 'acelera' }, { em: 0.66, giro: 0.12, curva: 'bate' }, { em: 0.76, giro: -0.1 }, { em: 0.86, giro: 0.06 }, { em: 1, giro: -0.03 }], { sacode: 0.004 }),
      poeira(0.6, ELA_X - 0.45, 1.5, 0.55), poeira(0.6, ELA_X + 0.5, 1.48, 0.55), estouro(0.6, ELA_X, 0.05, 1.65, 1.5), P(5, [{ em: 0, x: -0.35, y: CHAO, z: 2, alto: 0.7 }, { em: 0.6 }, { em: 0.65, y: CHAO - 0.2, curva: 'bate' }, { em: 0.76, y: CHAO, curva: 'acelera' }], { pe })]),
  },
  {
    // Sai de dentro com o formato do sino. Ele acorda.
    dura: 2800, borrao: true, sons: [{ em: 200, som: 'solta' }, { em: 500, som: 'sino' }, { em: 900, som: 'inspira' }],
    camadas: mundo([{ em: 0, x: 0.5, y: 0, z: 0.35 }, { em: 0.28, x: 0.4, z: 0.3 }, { em: 0.46, x: 0, z: 0.12 }, { em: 1, z: 0.2 }], [...RUA(undefined, [SOMBRA(-0.7, 1.4), SOMBRA(0.75, 1.55, 0.17)]),
      ELA(1, [{ em: 0, x: 0.75, y: CHAO, z: 1.55, alto: 0.84 }], { anima: { casas: [1, 2], ms: 170 }, balanca: { quanto: 0.01, ritmo: 0.018, giro: 0.06 } }), D(4, [{ em: 0, x: 0.75, y: CHAO - 0.42, z: 1.5, alto: 0.95 }, { em: 0.08 }, { em: 0.26, y: -1.5, giro: 0.3, curva: 'bate' }]),
      DORME({ quando: [0, 0.32], chaves: [{ em: 0, x: -0.7, y: CHAO, z: 1.4, alto: 0.74 }] }), D(3, [{ em: 0.32, x: -0.7, y: CHAO, z: 1.4, alto: 0.7 }, { em: 0.42, alto: 0.8, curva: 'bate' }, { em: 0.6, alto: 0.74 }], { pe, quando: [0.32, 1] })]),
    nome: AUGUSTO, falaEm: 950, texto: 'JÁ COMEÇOU?', textoEm: { tam: 34 },
  },
];

const perde: Plano[] = [
  {
    // Ela foi mais rapida: la se vai o chapeu.
    dura: 2000, musica: 'musica-duelo-fim', congela: { em: 260, dura: 240 }, tremor: [16, 0], sons: [{ em: 60, som: 'tiro' }, { em: 420, som: 'vento' }],
    camadas: mundo([{ em: 0, x: 0.3, y: 0, z: 0.2 }, { em: 0.14, x: -0.6, z: 0.5, giro: -0.04, curva: 'bate' }, { em: 0.5, x: -0.55, y: -0.12, z: 0.45 }, { em: 1, x: 0.4, y: -0.3, z: 0.35, giro: 0.03 }], [...RUA(), SINO(),
      DORME({ quando: [0, 0.12] }), D(2, [{ em: 0.12, x: ELE_X, y: CHAO, z: 1.6, alto: 0.78 }], { pe, quando: [0.12, 0.3] }), D(12, [{ em: 0.3, x: ELE_X, y: CHAO, z: 1.6, alto: 0.78 }], { pe, quando: [0.3, 1], balanca: { quanto: 0.004, ritmo: 0.003, giro: 0.03 } }), estouro(0.12, -0.8, -0.3, 1.5, 0.6),
      POSE('soco', [{ em: 0, x: ELA_X, y: CHAO, z: 1.6, alto: 0.7 }], { quadro: 1 }), estouro(0.02, 0.5, -0.02, 1.5, 0.4),
      Q(8, [{ em: 0.28, x: ELE_X + 0.05, y: -0.42, z: 1.5, alto: 0.34 }, { em: 0.6, x: -0.2, y: -0.9, giro: 7, curva: 'reta' }, { em: 1, x: 0.95, y: -0.86, giro: 15, curva: 'reta' }], { quando: [0.28, 1] })]),
  },
  {
    // O chapeu corta a corda; o sino quica pela rua e engole ele.
    dura: 2500, borrao: true, congela: { em: 2020, dura: 240 }, tremor: [2, 24], sons: [{ em: 160, som: 'corte' }, { em: 640, som: 'pancada' }, { em: 1300, som: 'pancada' }, { em: 2010, som: 'sino' }], texto: 'BLÉÉÉM!', falaEm: 2020, textoEm: { tam: 84, y: 0.2 },
    camadas: mundo([{ em: 0, x: 0.75, y: -0.25, z: 0.45 }, { em: 0.25, x: 0.5, y: 0, z: 0.2, curva: 'bate' }, { em: 0.78, x: -0.6, z: 0.3 }, { em: 1, x: -0.65, z: 0.4 }], [...RUA(0.8, [SOMBRA(ELE_X, 1.6), SOMBRA(ELA_X + 0.35, 1.7)]),
      ELA(0, [{ em: 0, x: ELA_X + 0.35, y: CHAO, z: 1.7, alto: 0.78 }], { quando: [0.36, 1], balanca: { quanto: 0.014, ritmo: 0.022, giro: 0.03 } }), POSE('apanha', [{ em: 0, x: ELA_X + 0.1, y: CHAO, z: 1.7, alto: 0.7 }, { em: 0.3, x: ELA_X + 0.35, curva: 'bate' }], { quando: [0, 0.36] }),
      D(12, [{ em: 0, x: ELE_X, y: CHAO, z: 1.6, alto: 0.78 }], { pe, quando: [0, 0.8], balanca: { quanto: 0.004, ritmo: 0.003, giro: 0.03 } }), D(4, [{ em: 0, ...PENDURADO, z: 1.55 }, { em: 0.07 }, { em: 0.25, y: 0.02, giro: -0.6, curva: 'acelera' }, { em: 0.38, x: 0.4, y: -0.5, giro: -2.6, curva: 'bate' }, { em: 0.52, x: -0.05, y: 0.02, giro: -4.4, curva: 'acelera' }, { em: 0.66, x: -0.5, y: -0.8, giro: -5.6, curva: 'bate' }, { em: 0.8, x: ELE_X, y: CHAO - 0.42, giro: -6.28, alto: 0.95, curva: 'acelera' }, { em: 0.86, giro: -6.16, curva: 'bate' }, { em: 1, giro: -6.32 }]),
      poeira(0.25, 0.9, 1.45, 0.4), poeira(0.52, -0.05, 1.45, 0.4), poeira(0.8, ELE_X - 0.4, 1.45, 0.55), poeira(0.8, ELE_X + 0.45, 1.44, 0.55), estouro(0.8, ELE_X, 0.05, 1.62, 1.5)]),
  },
  {
    dura: 2700, borrao: true, sons: [{ em: 300, som: 'ronco' }, { em: 900, som: 'plateia' }],
    camadas: mundo([{ em: 0, x: -0.4, z: 0.05 }, { em: 1, x: -0.15, z: 0.3 }], [...RUA(undefined, [SOMBRA(-0.45, 1.35, 0.2), SOMBRA(0.7, 1.6)]), D(7, [{ em: 0, x: -0.45, y: CHAO + 0.02, z: 1.35, alto: 0.92 }], { pe, balanca: { quanto: 0.004, ritmo: 0.003, giro: 0.015 } }),
      ELA(0, [{ em: 0, x: 0.7, y: CHAO, z: 1.6, alto: 0.78 }], { balanca: { quanto: 0.014, ritmo: 0.022, giro: 0.03 } })]),
    nome: AUGUSTO, falaEm: 500, texto: 'CINCO MINUTINHOS.', textoEm: { tam: 34 },
  },
];

export const DUELO: Cena = {
  id: 'duelo', faixa: 44, baixo: true, musica: 'musica-duelo', texto: { cor: '#fff0c8', contorno: '#4a1a10' },
  duelo: { ganha, perde },
  planos: [
    {
      // Por baixo do sino, e a rua inteira se abre.
      dura: 2300, lugar: 'VELHO OESTE DE MAUÁ', sons: [{ em: 0, som: 'vento' }, { em: 500, som: 'grave' }],
      camadas: mundo([{ em: 0, x: 1.05, y: -0.72, z: 0.85, giro: 0.1 }, { em: 0.3, x: 0.95, y: -0.6, z: 0.8, giro: 0.05 }, { em: 0.85, x: 0, y: 0, z: 0, giro: 0 }, { em: 1, z: 0.03 }], [...RUA(), SINO({ balanca: { quanto: 0.02, ritmo: 0.003, giro: 0.12 } }), DORME({ quando: [0, 1] }), POSE('parada', [{ em: 0, x: ELA_X, y: CHAO, z: 1.6, alto: 0.7 }])], { campos: AREIA }),
    },
    {
      // Ela, suando.
      dura: 1300, tremor: [1, 3], sons: [{ em: 0, som: 'tambor' }, { em: 650, som: 'tambor' }],
      camadas: mundo([{ em: 0, x: 0.12, z: -0.05 }, { em: 1, x: -0.02, z: 0.16 }], [{ imagem: 'augusto/rua', pe, repete: 1, chaves: [{ em: 0, x: 1.2, y: CHAO + 0.2, z: 2.4, alto: 1.7 }] },
        { peca: ['caretas/{ela}', 1], pe, vira: true, sacode: 0.004, chaves: [{ em: 0, x: 0.1, y: 0.5, z: 0.9, alto: 0.86 }] }, { peca: ['cinema', 5], chaves: [{ em: 0, x: 0.26, y: -0.24, z: 0.88, alto: 0.03 }, { em: 0.45, alto: 0.1 }, { em: 1, y: 0.2, curva: 'acelera' }] }]),
    },
    {
      // Ele, dormindo.
      dura: 1700, sons: [{ em: 150, som: 'ronco' }],
      camadas: mundo([{ em: 0, x: -0.14, z: -0.05 }, { em: 1, x: 0.02, z: 0.16 }], [{ imagem: 'augusto/rua', pe, repete: 1, chaves: [{ em: 0, x: -1.4, y: CHAO + 0.2, z: 2.4, alto: 1.7 }] },
        D(9, [{ em: 0, x: -0.05, y: 0.02, z: 0.9, alto: 0.78 }], { balanca: { quanto: 0.012, ritmo: 0.003, giro: 0.03 } })]),
    },
    {
      // Silencio. Passa a bola de mato, e o cacto atras, na ponta do pe. A hora do JA! e sorteada.
      duelo: true, dura: 6000, calaMusica: true, sons: [{ em: 0, som: 'vento' }, { em: 1500, som: 'vento' }],
      camadas: mundo([{ em: 0, x: 0, z: -0.02 }, { em: 1, z: 0.24 }], [...RUA(), SINO({ balanca: { quanto: 0.014, ritmo: 0.0035, giro: 0.1 } }), DORME(), POSE('parada', [{ em: 0, x: ELA_X, y: CHAO, z: 1.6, alto: 0.7 }], { sacode: 0.003 }),
        Q(12, [0, 0.08, 0.16, 0.24, 0.32, 0.4].map((em, i): Chave => ({ em, x: 1.7 - i * 0.7, y: i % 2 ? 0.1 : 0.32, z: 1.25, alto: 0.22, giro: -i * 4, curva: 'reta' }))),
        D(8, Array.from({ length: 13 }, (_, i): Chave => ({ em: 0.12 + i * 0.045, x: -1.7 + i * 0.28, y: CHAO + 0.02 - (i % 2 ? 0.05 : 0), z: 1.15, alto: 0.46, giro: i % 2 ? 0.07 : -0.07 })), { pe })], { campos: AREIA }),
      texto: ' ', textoEm: { tam: 26 }, // o aviso e escrito pelo cinema.ts, conforme teclado ou toque
    },
  ],
};
