import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** PANGARÉ 2.0, do Augusto: rabisca um cavalo no ar, o rabisco vira cavalo robo, e ela vai arrastada ate Maua, leva um coice e serve de assento.
 *  Uma historia so, que da para entender sem ler: rabisco, galope, cacto, placa, coice, assento.
 *  O tempo segue a trilha (musica-pangare): explode em 3,3 s, cala na placada e volta no coice. Mexeu na duracao, mexe nela. */

const pe = true;
/** Casas de pecas/pangare.png: 0 rabisco, 3 coice, 4 cara do cavalo, 5 cacto, 6 placa, 7 poeira baixa. */
export const P = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['pangare', n], chaves, ...mais });
/** Casas de pecas/pangare2.png: 0 a 3 galope, 4 e 5 galope de frente, 6 freada, 7 empinado, 8 chapeu, 9 cascos na lente, 10 pisada, 11 cadeira, 12 bola de mato, 13 pedras, 14 cerca, 15 poeira. */
export const Q = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['pangare2', n], chaves, ...mais });
/** Casas de pecas/tecno.png: 4 o cavalo parado, 6 sentado. */
const T = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['tecno', n], chaves, ...mais });
/** A adversaria, em assets/cenas/arrasto/<id>.png: 0 arrastada, 1 quicando cheia de espinho, 2 grudada na placa, 3 levou o coice, 4 toda quebrada. */
const E = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['arrasto/{ela}', n], chaves, ...mais });
export const CHAO = 0.4;
const AUGUSTO = { texto: 'AUGUSTO', cor: 0x1f8c80 };
const letra = (texto: string, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ recado: { texto, cor: '#3a1206', meio: true }, chaves, ...mais });

/** Uma tira de chao na distancia z: quanto mais longe, mais tingida pelo por do sol. */
const tira = (chaves: Chave[], z: number, mais: Partial<Ator> = {}): Ator => ({
  imagem: 'augusto/chao', pe: false, repete: 2, semFim: true, chaves, tinta: z > 4 ? 0xffb0b0 : z > 2.2 ? 0xffd0c0 : z < 0.95 ? 0xd8a8a0 : 0xffffff, ...mais,
});
const LONGE = [5.6, 4.6, 3.8, 3.1, 2.5, 2.05, 1.7, 1.42, 1.2, 1.04, 0.86, 0.7];
/** O deserto em profundidade: ceu, montanhas, a cidade, e o chao em doze tiras, cada uma andando na sua velocidade. */
const DESERTO = (chao = true): Ator[] => [
  { imagem: 'augusto/ceu', cobre: true, junto: true, chaves: [{ em: 0, y: -11.5, z: 40, alto: 39 }] },
  { imagem: 'augusto/mesas', pe, repete: 2, semFim: true, chaves: [{ em: 0, x: 3, y: 0.9, z: 16, alto: 3.3 }] },
  { imagem: 'augusto/cidade', pe, repete: 2, semFim: true, chaves: [{ em: 0, x: 1.2, y: 0.78, z: 7, alto: 2.7 }] },
  // Terra ate o horizonte: so se ve quando a camera sobe.
  tira([{ em: 0, y: 4.8, z: 15.9, alto: 8 }], 9), tira([{ em: 0, y: 2.7, z: 6.9, alto: 4 }], 9),
  ...(chao ? LONGE.map((z, i) => { const alto = 0.3 + z * 0.13; return tira([{ em: 0, x: i * 0.83, y: CHAO + alto / 2, z, alto }], z); }) : []),
];
/** O que fica bem na frente da lente, passando depressa. */
export const PEDRAS = (x: number, z = 0.62, alto = 0.3, vira = false): Ator => Q(13, [{ em: 0, x, y: CHAO + 0.02, z, alto }], { pe, vira, tinta: 0x8a5a70 });
export const CACTO = (x: number, z: number, alto: number): Ator => P(5, [{ em: 0, x, y: CHAO + 0.02, z, alto }], { pe, tinta: z > 1.5 ? 0xe0b0c0 : 0xffffff });
export const mundo = (camera: Chave[], atores: Ator[], mais: Partial<Mundo> = {}, chao = true): Plano['camadas'] => [{ tipo: 'mundo', mundo: { mao: 0.005, camera, atores: [...DESERTO(chao), ...atores], ...mais } }];
export const AREIA: Mundo['campos'] = [{ quantos: 40, cor: 0xffc890, tam: 0.003, z: [0.4, 2.4], anda: [-0.35, -0.02], alfa: 0.6 }];

/** No galope a camera anda isto, em telas. */
const V = 11;
/** Poeira que sobe do casco e fica para tras. */
const rastro = (em: number, x: number, z: number, alto: number): Ator => Q(15, [{ em, x: V * em + x, y: CHAO + 0.05, z, alto: alto * 0.35, alfa: 0.95 }, { em: em + 0.1, alto, alfa: 0.75, curva: 'bate' }, { em: em + 0.2, y: CHAO - 0.03, alto: alto * 1.2, alfa: 0 }], { pe, quando: [em, Math.min(0.999, em + 0.2)] });
/** Vem da lente e fica para tras, na corrida de frente. */
const recua = (faz: (chaves: Chave[], mais: Partial<Ator>) => Ator, x: number, em: number, alto: number): Ator => faz([{ em, x, y: CHAO + 0.02, z: 0.16, alto }, { em: em + 0.75, z: 6.4, curva: 'reta' }], { pe, quando: [Math.max(0, em), 1] });

export const PANGARE: Cena = {
  id: 'pangare', faixa: 44, baixo: true, musica: 'musica-pangare', texto: { cor: '#fff0c8', contorno: '#4a1a10' },
  planos: [
    {
      // O pior desenho de cavalo do mundo. A camera sai de tras das pedras.
      dura: 2100, sons: [{ em: 0, som: 'vento' }, { em: 620, som: 'giz' }, { em: 1250, som: 'giz' }],
      camadas: mundo([{ em: 0, x: -0.75, y: 0.1, z: -0.3 }, { em: 0.45, x: -0.1, y: 0.02, z: 0 }, { em: 1, x: 0.05, z: 0.08 }], [
        PEDRAS(-0.62, 0.55, 0.36), PEDRAS(0.95, 0.66, 0.3, true), CACTO(1.7, 2.3, 0.8), CACTO(-1.9, 3, 0.9),
        Q(12, [{ em: 0, x: 1.9, y: 0.32, z: 1.5, alto: 0.24 }, { em: 0.25, y: 0.22, giro: -5 }, { em: 0.5, y: 0.34, giro: -10 }, { em: 0.75, y: 0.2, giro: -15 }, { em: 1, x: -2, y: 0.34, giro: -20 }].map((c) => ({ ...c, x: 1.9 - 3.9 * c.em, curva: 'reta' as const }))),
        { minha: true, pose: 'danca', quadro: 0, pe, quando: [0, 0.26], chaves: [{ em: 0, x: -0.5, y: CHAO, z: 1, alto: 0.7 }] },
        { minha: true, pose: 'danca', quadro: 1, pe, quando: [0.26, 1], balanca: { quanto: 0.012, ritmo: 0.02 }, chaves: [{ em: 0, x: -0.5, y: CHAO, z: 1, alto: 0.7 }] },
        P(0, [{ em: 0.3, x: 0.34, y: -0.04, z: 1.02, alto: 0.3, alfa: 0 }, { em: 0.66, alto: 0.6, alfa: 1 }], { quando: [0.3, 1], balanca: { quanto: 0.006, ritmo: 0.012, giro: 0.03 } }),
      ], { campos: AREIA }),
      nome: AUGUSTO, falaEm: 500, texto: 'PERA. VOU DESENHAR UM CAVALO.', textoEm: { tam: 26 },
    },
    {
      // Acende, e vira o cavalo de verdade.
      dura: 1200, tremor: [0, 10], sons: [{ em: 40, som: 'trava' }, { em: 430, som: 'puf' }, { em: 460, som: 'pancada' }],
      camadas: mundo([{ em: 0, x: 0.2, y: -0.02, z: 0.3 }, { em: 0.36, x: 0.24, z: 0.4 }, { em: 0.55, x: 0.05, y: 0.06, z: -0.05, curva: 'bate' }, { em: 1, x: 0.12, z: 0 }], [
        CACTO(1.7, 2.3, 0.8), PEDRAS(0.95, 0.66, 0.3, true),
        P(0, [{ em: 0, x: 0.34, y: 0, z: 1.02, alto: 0.6 }, { em: 0.36, alto: 0.72 }], { quando: [0, 0.37], sacode: 0.014 }),
        { luz: 0x5ff0ff, chaves: [{ em: 0, x: 0.34, y: 0, z: 1.1, alto: 0.3 }, { em: 0.36, alto: 1.9 }, { em: 0.8, alto: 0.9, alfa: 0.35 }] },
        T(4, [{ em: 0.36, x: 0.34, y: CHAO, z: 1, alto: 0.4 }, { em: 0.48, alto: 0.88, curva: 'bate' }, { em: 0.6, alto: 0.78 }], { pe, quando: [0.36, 1] }),
        ...[-0.1, 0.8].map((x, i) => Q(15, [{ em: 0.38, x: 0.34, y: CHAO + 0.05, z: 0.97, alto: 0.1 }, { em: 0.62, x, alto: 0.34, curva: 'bate' }, { em: 1, alfa: 0 }], { pe, vira: !!i, quando: [0.38, 1] })),
        { minha: true, pose: 'parada', pe, chaves: [{ em: 0, x: -0.55, y: CHAO, z: 0.98, alto: 0.66 }] },
      ], { campos: [{ quantos: 60, cor: 0x9ff6ff, tam: 0.005, z: [0.5, 1.6], anda: [0, -0.5], alfa: 0.8 }] }),
    },
    {
      // Empina na frente do sol. A musica explode aqui.
      dura: 1200, tremor: [16, 2], sons: [{ em: 0, som: 'grave' }, { em: 80, som: 'vento' }],
      camadas: mundo([{ em: 0, x: -0.1, y: 0.12, z: 0.3 }, { em: 0.3, x: 0, y: 0.04, z: 0, curva: 'bate' }, { em: 1, x: 0.05, y: 0.03, z: -0.07, curva: 'reta' }], [
        { luz: 0xffc060, chaves: [{ em: 0, x: 0, y: -0.1, z: 1.3, alto: 2.4, alfa: 0.9 }] },
        Q(7, [{ em: 0, x: 0, y: CHAO - 0.06, z: 1, alto: 0.72, giro: 0.12 }, { em: 0.35, giro: -0.06, curva: 'bate' }, { em: 1, giro: 0.02 }], { pe }),
        Q(15, [{ em: 0, x: -0.45, y: CHAO + 0.07, z: 0.96, alto: 0.1 }, { em: 0.4, x: -0.62, alto: 0.32, curva: 'bate' }, { em: 1, alfa: 0.3 }], { pe }),
        PEDRAS(0.72, 0.6, 0.3, true), PEDRAS(-0.8, 0.7, 0.26),
        { recado: { texto: 'PANGARÉ 2.0', cor: '#fff0c8', fundo: '#3a1206', meio: true }, junto: true, chaves: [{ em: 0.18, x: -1.8, y: 0.33, z: 0.9, alto: 0.1, giro: -0.03 }, { em: 0.36, x: 0, curva: 'bate' }], quando: [0.18, 1] },
      ], { campos: AREIA }),
    },
    {
      // Galope de lado: a camera corre junto. O primeiro cacto fica, o segundo vai de carona.
      dura: 2300, borrao: true, tremor: [4, 8], sons: [{ em: 0, som: 'vento' }, { em: 750, som: 'pancada' }, { em: 1500, som: 'pancada' }, { em: 1900, som: 'vento' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.05, z: 0.08 }, { em: 0.34, x: V * 0.34, y: 0, z: -0.04, curva: 'reta' }, { em: 1, x: V, y: 0.03, z: -0.12, curva: 'reta' }], [
        Q(14, [{ em: 0, x: 0, y: CHAO + 0.02, z: 1.55, alto: 0.4 }], { pe, repete: 5, semFim: true, tinta: 0xf0c0b8 }),
        ...[1.4, 4.1, 6.6, 9.3].map((x, i) => PEDRAS(x, 0.5 + (i % 2) * 0.09, 0.26, !!(i % 2))),
        ...[2.4, 5, 8.2, 11].map((x, i) => CACTO(x, 2.2 + (i % 2) * 0.8, 0.9)),
        Q(0, [{ em: 0, x: 0.42, y: CHAO + 0.02, z: 1, alto: 0.84 }], { pe, junto: true, anima: { casas: [0, 1, 2, 3], ms: 78 }, balanca: { quanto: 0.012, ritmo: 0.04 } }),
        { recado: { texto: ' '.repeat(60), cor: '#ffffff', fundo: '#5ff0ff', meio: true }, junto: true, balanca: { quanto: 0.004, ritmo: 0.05 }, chaves: [{ em: 0, x: -0.09, y: 0.21, z: 1.01, alto: 0.0195, giro: -0.42 }, { em: 0.33 }, { em: 0.4, y: 0.01, giro: 0.36, curva: 'bate' }, { em: 0.53, y: 0.16, giro: -0.22, curva: 'acelera' }, { em: 0.65 }, { em: 0.72, y: 0.03, giro: 0.3, curva: 'bate' }, { em: 0.86, y: 0.16, giro: -0.22, curva: 'acelera' }] },
        E(0, [{ em: 0, x: -0.62, y: CHAO + 0.02, z: 1, alto: 0.52 }], { pe, junto: true, quando: [0, 0.33], sacode: 0.008 }),
        E(1, [{ em: 0.33, x: -0.6, y: CHAO, z: 1, alto: 0.52 }, { em: 0.4, y: 0.16, giro: -0.25, curva: 'bate' }, { em: 0.53, y: CHAO + 0.02, giro: 0, curva: 'acelera' }, { em: 0.65 }, { em: 0.72, y: 0.12, giro: 0.3, curva: 'bate' }, { em: 0.86, y: CHAO + 0.02, giro: 0, curva: 'acelera' }], { pe, junto: true, quando: [0.33, 1], sacode: 0.008 }),
        CACTO(V * 0.33 - 0.56, 1.02, 0.62),
        P(5, [{ em: 0, x: V * 0.66 - 0.5, y: CHAO + 0.02, z: 1.02, alto: 0.6 }], { pe, quando: [0, 0.66] }),
        P(5, [{ em: 0.66, x: -0.5, y: CHAO, z: 1.02, alto: 0.6 }, { em: 0.72, x: -0.66, y: 0.22, giro: -0.7, curva: 'bate' }, { em: 0.86, y: CHAO, giro: -0.4, curva: 'acelera' }], { pe, junto: true, quando: [0.66, 1], sacode: 0.008 }),
        ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => rastro(i * 0.09, i % 2 ? 0.2 : -0.75, i % 2 ? 0.995 : 0.97, 0.26)),
      ], { campos: [{ quantos: 50, cor: 0xffd8a0, tam: 0.004, z: [0.4, 2], anda: [-1.4, 0], alfa: 0.7 }] }),
      texto: 'AI! AI! O CACTO!', textoEm: { tam: 28 },
    },
    {
      // De frente, em cima da lente. No fim ele pula a camera.
      dura: 1400, borrao: true, tremor: [6, 14], sons: [{ em: 0, som: 'vento' }, { em: 560, som: 'pancada' }, { em: 1060, som: 'vento' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.12, giro: -0.03 }, { em: 0.7, y: 0.16, giro: 0.03 }, { em: 1, y: 0.22, giro: 0 }], [
        ...Array.from({ length: 21 }, (_, i) => { const z = 6.2 - i * 0.5; return tira([{ em: 0, x: i * 0.83, y: CHAO + 0.35, z, alto: 0.7 }, { em: 1, z: z + 4.4, curva: 'reta' }], 1.5); }),
        ...[-0.55, -0.4, -0.25, -0.1, 0.05, 0.2, 0.35, 0.5].flatMap((em, i) => [
          recua((c, m) => (i % 3 === 1 ? Q(13, c, m) : P(5, c, m)), i % 2 ? 0.85 : 1.25, em, i % 3 === 1 ? 0.3 : 0.8),
          recua((c, m) => (i % 3 === 0 ? Q(13, c, m) : P(5, c, m)), i % 2 ? -1.2 : -0.8, em + 0.06, i % 3 === 0 ? 0.3 : 0.8)]),
        E(1, [{ em: 0, x: -0.95, y: CHAO, z: 1.7, alto: 0.58 }, { em: 0.25, x: -0.6, y: 0.14, giro: 0.3 }, { em: 0.5, x: -0.85, y: CHAO, giro: -0.1 }, { em: 0.75, x: -0.5, y: 0.1, giro: 0.35 }, { em: 1, x: -0.9, y: CHAO, giro: 0 }], { pe, sacode: 0.01 }),
        P(5, [{ em: 0, x: -1.1, y: CHAO, z: 1.75, alto: 0.6, giro: -0.4 }, { em: 0.3, x: -0.5, y: 0.2 }, { em: 0.55, x: 1.1, y: CHAO, giro: 0.4 }, { em: 0.8, x: 0.6, y: 0.1 }, { em: 1, x: -0.9, y: CHAO, giro: -0.4 }], { pe, sacode: 0.01 }),
        ...[0, 1, 2, 3, 4, 5, 6].map((i) => Q(15, [{ em: i * 0.13, x: i % 2 ? 0.4 : -0.4, y: CHAO + 0.04, z: 1.3, alto: 0.14 }, { em: i * 0.13 + 0.22, x: i % 2 ? 0.8 : -0.8, z: 2.3, alto: 0.6, alfa: 0 }], { pe, quando: [i * 0.13, Math.min(0.999, i * 0.13 + 0.22)] })),
        Q(4, [{ em: 0, x: 0.1, y: CHAO, z: 1.9, alto: 0.74 }, { em: 0.72, x: 0, z: 0.98, curva: 'reta' }, { em: 1, y: -0.02, z: 0.14, curva: 'acelera' }], { pe, anima: { casas: [4, 5], ms: 130 }, balanca: { quanto: 0.02, ritmo: 0.024 } }),
      ], { campos: [{ quantos: 50, cor: 0xffd8a0, tam: 0.004, z: [0.3, 2], anda: [0, -0.2], alfa: 0.7 }] }, false),
    },
    {
      // A placa. Ele passa, ela nao. A musica para junto com ela, e o cacto chega atrasado.
      dura: 3000, tremor: [0, 14], congela: { em: 900, dura: 170 }, sons: [{ em: 420, som: 'vento' }, { em: 900, som: 'pancada' }, { em: 940, som: 'quebra' }, { em: 1420, som: 'plim' }],
      camadas: mundo([{ em: 0, x: -0.5, z: -0.35 }, { em: 0.26, x: 0, z: -0.12 }, { em: 0.36, x: 0.06, y: -0.04, z: 0.14, curva: 'bate' }, { em: 1, x: -0.1, y: 0, z: 0.03 }], [
        CACTO(-1.9, 2.6, 0.9), CACTO(2.2, 3.2, 1), PEDRAS(0.9, 0.64, 0.26, true), PEDRAS(-1.05, 0.56, 0.3),
        P(6, [{ em: 0, x: 0.12, y: CHAO + 0.02, z: 1.05, alto: 0.82 }, { em: 0.3 }, { em: 0.35, giro: 0.12, curva: 'bate' }, { em: 0.45, giro: 0.06 }], { pe }),
        letra('BEM-VINDO', [{ em: 0, x: 0.12, y: -0.25, z: 1.04, alto: 0.135 }, { em: 0.3 }, { em: 0.35, x: 0.2, giro: 0.12, curva: 'bate' }, { em: 0.45, x: 0.16, giro: 0.06 }]),
        letra('A MAUÁ', [{ em: 0, x: 0.12, y: -0.135, z: 1.04, alto: 0.17 }, { em: 0.3 }, { em: 0.35, x: 0.185, giro: 0.12, curva: 'bate' }, { em: 0.45, x: 0.15, giro: 0.06 }]),
        Q(0, [{ em: 0.06, x: -1.9, y: CHAO + 0.04, z: 0.96, alto: 0.8 }, { em: 0.31, x: 2, curva: 'reta' }], { pe, quando: [0.06, 0.31], anima: { casas: [0, 1, 2, 3], ms: 78 } }),
        E(1, [{ em: 0.16, x: -1.6, y: CHAO, z: 0.97, alto: 0.52 }, { em: 0.3, x: -0.1, y: 0.3, curva: 'reta' }], { pe, quando: [0.16, 0.3], sacode: 0.008 }),
        E(2, [{ em: 0.3, x: 0.12, y: 0.14, z: 0.97, alto: 0.42 }, { em: 0.36, alto: 0.56, curva: 'bate' }, { em: 0.6 }, { em: 0.95, y: 0.2 }], { quando: [0.3, 1], sacode: 0.002 }),
        P(5, [{ em: 0.34, x: -1.7, y: 0.1, z: 0.96, alto: 0.6, giro: -7 }, { em: 0.47, x: 0.72, y: CHAO + 0.02, giro: 0, curva: 'reta' }, { em: 0.5, alto: 0.5 }, { em: 0.54, alto: 0.6, curva: 'bate' }], { pe, quando: [0.34, 1] }),
        ...[-0.3, 0.5].map((x, i) => Q(15, [{ em: 0.3, x: 0.1, y: CHAO + 0.06, z: 0.95, alto: 0.1 }, { em: 0.44, x, alto: 0.36, curva: 'bate' }, { em: 0.8, alfa: 0 }], { pe, vira: !!i, quando: [0.3, 0.8] })),
        Q(8, [{ em: 0, x: -1.9, y: 0.36, z: 0.9, alto: 0.68 }, { em: 0.56 }, { em: 0.66, x: -0.6, curva: 'bate' }], { pe }),
      ], { campos: AREIA }),
      nome: AUGUSTO, falaEm: 1800, texto: 'CHEGUEI EM CASA.', textoEm: { tam: 30 },
    },
    {
      // O cavalo olha para ela. Nada. So o mato passando la atras.
      dura: 1200,
      camadas: mundo([{ em: 0, x: 0.12 }, { em: 1, x: -0.06, z: 0.14, curva: 'reta' }], [
        CACTO(1.9, 2.3, 0.9), CACTO(-2.6, 3, 0.9),
        Q(12, [0, 0.25, 0.5, 0.75, 1].map((em, i) => ({ em, x: 1.7 - 3.4 * em, y: i % 2 ? 0.2 : 0.32, z: 1.6, alto: 0.24, giro: -9 * em, curva: 'reta' as const }))),
        P(4, [{ em: 0, y: 0.02, z: 1, alto: 0.88 }]),
      ], { campos: AREIA }),
    },
    {
      // Vira de costas, bem devagar.
      dura: 700,
      camadas: mundo([{ em: 0, x: -0.1, y: 0.1, z: -0.1 }, { em: 1, x: 0.02, z: 0.02 }], [
        PEDRAS(-0.85, 0.6, 0.3), CACTO(-1.9, 2.6, 0.9),
        T(4, [{ em: 0, x: -0.34, y: CHAO, z: 1, alto: 0.78 }], { pe, vira: true, rodopia: { voltas: 0.5, freia: true }, quando: [0, 0.4] }),
        T(4, [{ em: 0.4, x: -0.34, y: CHAO, z: 1, alto: 0.78 }], { pe, vira: true, quando: [0.4, 1] }),
        E(2, [{ em: 0, x: 0.42, y: 0.18, z: 0.99, alto: 0.5 }], { balanca: { quanto: 0, ritmo: 0.008, giro: 0.05 } }), // sentada, ainda tonta
        P(5, [{ em: 0, x: 0.78, y: CHAO, z: 1.02, alto: 0.6 }], { pe, balanca: { quanto: 0, ritmo: 0.006, giro: 0.05 } }),
      ], { campos: AREIA }),
    },
    {
      dura: 450, tremor: [0, 12], sons: [{ em: 150, som: 'pancada' }],
      camadas: mundo([{ em: 0, y: 0.14, z: 0.1 }], [
        Q(10, [{ em: 0, x: 0, y: -0.4, z: 1, alto: 0.7 }, { em: 0.3, y: 0.43, curva: 'acelera' }, { em: 0.5, alto: 0.78, curva: 'bate' }], { pe }),
      ]),
    },
    {
      // Na cara da camera. A musica volta com o coice.
      dura: 500, tremor: [0, 26], congela: { em: 270, dura: 200 }, sons: [{ em: 0, som: 'vento' }, { em: 250, som: 'pancada' }, { em: 280, som: 'grave' }],
      camadas: mundo([{ em: 0, y: 0.02 }, { em: 1, z: -0.1, giro: 0.06, curva: 'bate' }], [
        Q(9, [{ em: 0, x: 0, y: 0.1, z: 1.9, alto: 0.8 }, { em: 0.54, y: 0.02, z: 0.5, curva: 'acelera' }, { em: 1, z: 0.44 }]),
      ], { campos: [{ quantos: 60, cor: 0xffe0b0, tam: 0.006, z: [0.3, 1.4], anda: [0, -0.6], alfa: 0.8 }] }),
    },
    {
      // Sobe por cima da cidade, some, e brilha.
      dura: 1500, tremor: [12, 0], sons: [{ em: 0, som: 'vento' }, { em: 1080, som: 'estrela' }],
      camadas: mundo([{ em: 0, x: -0.1, y: 0.02, z: -0.1 }, { em: 0.14 }, { em: 0.72, x: 0.35, y: -2.3, z: 0.2 }, { em: 1, y: -2.4 }], [
        PEDRAS(-0.8, 0.62, 0.28), CACTO(1.1, 1.3, 0.7),
        P(3, [{ em: 0, x: -0.36, y: CHAO, z: 1, alto: 0.8 }], { pe }),
        { peca: ['nuvem', 0], tinta: 0xffa8c0, chaves: [{ em: 0, x: -0.7, y: -2, z: 1.5, alto: 0.6, alfa: 0.9 }] },
        { peca: ['nuvem', 1], tinta: 0xffc0a0, chaves: [{ em: 0, x: 1.3, y: -1.5, z: 1.9, alto: 0.7, alfa: 0.9 }] },
        { peca: ['nuvem', 2], tinta: 0xff90b8, chaves: [{ em: 0, x: 0.95, y: -2.35, z: 0.85, alto: 0.45, alfa: 0.75 }] },
        E(3, [{ em: 0, x: 0.3, y: 0.05, z: 0.98, alto: 0.56 }, { em: 0.3, x: 0.45, y: -1.3, giro: 7, curva: 'reta' }, { em: 0.74, x: 1.2, y: -4, z: 8, giro: 22 }], { quando: [0, 0.74] }),
        { luz: 0xfff6c0, quando: [0.72, 1], chaves: [{ em: 0.72, x: 1.2, y: -4, z: 7.9, alto: 0.4 }, { em: 0.82, alto: 7, curva: 'bate' }, { em: 1, alto: 0.2 }] },
      ]),
    },
    {
      // Volta do ceu, e vira cadeira.
      dura: 3300, tremor: [0, 9], sons: [{ em: 100, som: 'vento' }, { em: 590, som: 'queda' }, { em: 1320, som: 'pancada' }, { em: 1850, som: 'desgosto' }, { em: 2420, som: 'miau' }],
      camadas: mundo([{ em: 0, x: 0.25, y: -0.1, z: -0.3 }, { em: 0.42, x: 0.05, y: 0, z: -0.04 }, { em: 1, x: -0.04, z: 0.05 }], [
        CACTO(-2.4, 3, 0.9), PEDRAS(1.02, 0.66, 0.24, true),
        P(6, [{ em: 0, x: 0.62, y: CHAO - 0.02, z: 1.3, alto: 0.62 }], { pe }), letra('VOLTE', [{ em: 0, x: 0.62, y: -0.095, z: 1.29, alto: 0.13 }]), letra('SEMPRE', [{ em: 0, x: 0.62, y: 0.005, z: 1.29, alto: 0.13 }]),
        P(5, [{ em: 0, x: 0.84, y: 0.36, z: 1, alto: 0.42 }], { pe, balanca: { quanto: 0, ritmo: 0.004, giro: 0.06 } }),
        E(3, [{ em: 0, x: 0.06, y: -0.95, z: 1, alto: 0.56, giro: 3 }, { em: 0.18, y: 0.12, curva: 'acelera' }], { quando: [0, 0.18] }),
        E(4, [{ em: 0.18, x: 0.08, y: 0.33, z: 1, alto: 0.54 }, { em: 0.4 }, { em: 0.43, y: 0.36, alto: 0.48, curva: 'bate' }, { em: 0.5, y: 0.335, alto: 0.52 }], { pe, quando: [0.18, 1], sacode: 0.002 }),
        ...[0.18, 0.4].flatMap((em) => [-0.45, 0.5].map((x, i) => Q(15, [{ em, x: 0.05, y: 0.34, z: 0.985, alto: 0.08 }, { em: em + 0.08, x, alto: 0.26, curva: 'bate' }, { em: em + 0.2, alfa: 0 }], { pe, vira: !!i, quando: [em, em + 0.2] }))),
        T(6, [{ em: 0.26, x: 0.04, y: -0.9, z: 0.99, alto: 0.6 }, { em: 0.4, y: 0.13, curva: 'acelera' }, { em: 0.46, y: 0.1, curva: 'bate' }, { em: 0.52, y: 0.13 }], { pe, quando: [0.26, 1] }),
        // A gata da Pepe (e dele tambem) escolhe o lugar mais quente.
        ...[0, 1].map((n): Ator => ({ peca: ['miau', n], pe, quando: n ? [0.84, 1] : [0.66, 0.84], chaves: n ? [{ em: 0.84, x: -0.13, y: -0.06, z: 0.985, alto: 0.24 }] : [{ em: 0.66, x: -0.5, y: -0.5, z: 0.985, alto: 0.24 }, { em: 0.74, x: -0.13, y: -0.06, curva: 'acelera' }] })),
        { recado: { texto: 'ATUALIZANDO... 3%', cor: '#ffffff', fundo: '#14506a', meio: true }, quando: [0.56, 1], chaves: [{ em: 0.56, x: -0.42, y: -0.31, z: 0.96, alto: 0.02 }, { em: 0.62, alto: 0.07, curva: 'bate' }] },
        Q(11, [{ em: 0, x: -1.7, y: 0.3, z: 0.98, alto: 0.6 }, { em: 0.5 }, { em: 0.64, x: -0.58, curva: 'bate' }], { pe }),
      ], { campos: AREIA }),
      nome: AUGUSTO, falaEm: 2150, texto: 'VAI DEMORAR.', textoEm: { tam: 30 },
    },
  ],
};
