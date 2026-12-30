import type { Ator, Cena } from './tipos';

const VAGALUMES = { quantos: 46, cor: 0xd8ff7a, tam: 0.006, z: [0.5, 2.6] as [number, number], anda: [0.03, -0.05] as [number, number], alfa: 0.9 };
const ESTRELAS = { quantos: 120, cor: 0xe8f0ff, tam: 0.011, z: [3, 8] as [number, number], alfa: 0.8 };
const PO = { quantos: 40, cor: 0xc89a6a, tam: 0.007, z: [0.4, 2] as [number, number], anda: [0.05, 0.12] as [number, number], alfa: 0.7 };

/** Folhas da frente, dos dois lados: moldura escura da clareira. */
const MOLDURA: Ator[] = [-1, 1].flatMap((l): Ator[] => [
  { peca: ['ursa', 3], vira: l > 0, balanca: { quanto: 0.006, ritmo: 0.0016, giro: 0.02 }, tinta: 0x5a7a9a, chaves: [{ em: 0, x: l * 0.62, y: -0.3, z: 0.7, alto: 0.6 }] },
  { peca: ['ursa', 2], vira: l > 0, tinta: 0x3a5a7a, chaves: [{ em: 0, x: l * 0.6, y: 0.42, z: 0.62, alto: 0.4 }] },
]);

/** A clareira de noite. Os pes dela ficam em y = 0.4, z = 1.05. */
const MATA: Ator[] = [
  { imagem: 'mapas/mata-longe', tinta: 0x5a6ab0, chaves: [{ em: 0, y: -0.35, z: 2.4, alto: 4 }] },
  { imagem: 'mapas/mata-meio', tinta: 0x7a88c8, chaves: [{ em: 0, y: -0.12, z: 1.5, alto: 2.3 }] },
];

/** Troncos e copas em varias distancias: e por eles que a camera sobe. */
const ARVORES: Ator[] = [
  // O pe fica no chao (y = 0.4) e a copa passa da altura da camera.
  ...[[-0.95, 1.5], [1.05, 1.7], [-0.5, 2.1], [0.55, 2.2]].map(([x, z], i): Ator => ({ imagem: 'matilda/tronco', pe: true, vira: i % 2 === 0, tinta: z > 2 ? 0x6a7ac0 : 0x9aa8e0, chaves: [{ em: 0, x, y: 0.48, z, alto: 3.9 }] })),
  ...[[-0.9, -2.9, 1.7], [0.9, -3, 1.6], [0, -3.3, 1.9], [-0.55, -3.5, 1.1], [0.65, -3.7, 1], [0, -4, 1.4], [-1.3, -3.9, 1.5], [1.4, -4.1, 1.6], [-0.3, -4.1, 0.6], [0.45, -4.4, 0.55]]
    .map(([x, y, z], i): Ator => ({ peca: ['ursa', i % 4 === 3 ? 3 : 2], vira: i % 2 === 0, tinta: z > 1.2 ? 0x8a98d0 : 0x4a5a8a, balanca: { quanto: 0.01, ritmo: 0.002 }, chaves: [{ em: 0, x, y, z, alto: 1.25 }] })),
];

/** O urso desenhado em estrelas, em cima do desenho dele (fracao do quadrado do desenho). */
const URSO: { pontos: [number, number][]; tracos: [number, number][] } = {
  pontos: [[0.329, 0.077], [0.5, 0.183], [0.681, 0.077], [0.792, 0.295], [0.772, 0.45], [0.911, 0.728], [0.861, 0.921], [0.52, 0.616], [0.225, 0.45], [0.087, 0.728], [0.218, 0.921], [0.218, 0.295], [0.5, 0.364]],
  tracos: [[10, 9], [9, 8], [8, 11], [11, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [8, 7], [7, 4], [1, 12]],
};

/** Mana cheia da Matilda: bate o tambor, a mata abre, as estrelas viram urso e a pata desce do ceu. Um impacto so. */
export const URSA_MAIOR: Cena = {
  id: 'ursa-maior',
  faixa: 40,
  texto: { cor: '#c8f6ff', contorno: '#120a30' },
  planos: [
    {
      // Tomada unica: da outra, sozinha na clareira, pelos troncos, ate furar a copa e dar no ceu.
      dura: 2900,
      fundo: 0x0a0a26,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/ceu', zoom: [1.12, 1.12] },
        { tipo: 'mundo', mundo: {
          mao: 0.01,
          camera: [{ em: 0, y: -0.02, z: -0.25 }, { em: 0.3, y: 0.05, z: 0 }, { em: 0.4, y: 0.09, z: 0, curva: 'bate' }, { em: 0.86, y: -5.1, z: -0.1, giro: 0.1, curva: 'suave' }, { em: 1, y: -5.6, giro: 0 }],
          atores: [
            ...MATA, ...ARVORES, ...MOLDURA,
            { pose: 'parada', chaves: [{ em: 0, y: 0.4, z: 1.05, alto: 0.42 }] },
          ],
          campos: [VAGALUMES, ESTRELAS],
        } },
      ],
      tremor: [5, 0],
      sons: [{ em: 60, som: 'tambor' }, { em: 540, som: 'tambor' }, { em: 1040, som: 'tambor' }, { em: 1100, som: 'vento' }, { em: 1650, som: 'vento' }, { em: 2100, som: 'vento' }],
    },
    {
      // Uma estrela de cada vez. Silencio. Ele abre os olhos.
      dura: 4400,
      fundo: 0x0a0a26,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/ceu', zoom: [1.12, 1.2] },
        { tipo: 'mundo', mundo: {
          mao: 0.006,
          camera: [{ em: 0, z: -0.12 }, { em: 0.72, z: 0.1 }, { em: 0.78, z: -0.35, curva: 'bate' }, { em: 1, z: -0.2 }],
          constelacao: { x: 0, y: 0, z: 1.2, alto: 0.95, quando: [0.04, 0.5], some: 0.74, ...URSO },
          atores: [
            { peca: ['ursao', 0], quando: [0.46, 0.75], chaves: [{ em: 0.46, y: 0, z: 1.21, alto: 0.95, alfa: 0 }, { em: 0.66, alfa: 1 }] },
            { peca: ['ursao', 1], quando: [0.75, 1], sacode: 0.012, chaves: [{ em: 0.75, y: 0, z: 1.21, alto: 1.05 }, { em: 0.82, alto: 1.5, y: 0.08, curva: 'bate' }, { em: 1, alto: 1.62 }] },
            ...[-1, 1].map((l): Ator => ({ peca: ['ursa', 6], vira: l > 0, chaves: [{ em: 0, x: l * 0.6, y: 0.5, z: 0.8, alto: 0.5, alfa: 0.9 }, { em: 1, x: l * 0.75, curva: 'reta' }] })),
          ],
          campos: [ESTRELAS],
        } },
      ],
      silencio: [2350, 900],
      tremor: [0, 10],
      sons: [...[-12, -10, -8, -5, -3, 0, 2, 4, 2, 4, 7, 9, 12].map((nota, i) => ({ em: 210 + i * 156, som: 'sininho' as const, nota })), { em: 3300, som: 'urso' }, { em: 3310, som: 'grave' }],
    },
    {
      // Ela, pequenininha. Ele ocupa o ceu inteiro.
      dura: 1900,
      fundo: 0x0a0a26,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/ceu', zoom: [1.1, 1.1] },
        { tipo: 'mundo', mundo: {
          camera: [{ em: 0, y: 0.1, z: 0.1 }, { em: 1, y: -0.04, z: -0.1 }],
          atores: [
            { peca: ['ursao', 1], sacode: 0.006, chaves: [{ em: 0, x: 0.12, y: -0.12, z: 4, alto: 3.5 }, { em: 1, y: -0.24, alto: 3.9 }] },
            ...[-1.7, -0.6, 0.6, 1.7].map((x, i): Ator => ({ peca: ['ursa', 2], vira: i % 2 === 0, tinta: 0x3a4a80, chaves: [{ em: 0, x, y: 0.62, z: 2, alto: 0.95 }] })),
            ...[-1.2, 0, 1.2].map((x, i): Ator => ({ peca: ['ursa', 2], vira: i % 2 === 0, tinta: 0x283560, chaves: [{ em: 0, x, y: 0.68, z: 1.4, alto: 0.7 }] })),
            { pose: 'parada', chaves: [{ em: 0, y: 0.42, z: 1.05, alto: 0.2 }] },
          ],
          campos: [VAGALUMES],
        } },
      ],
      tremor: [6, 3],
      sons: [{ em: 0, som: 'grave' }, { em: 900, som: 'vento' }],
      texto: 'É PRA MIM?',
      textoEm: { y: 0.9, tam: 40 },
    },
    {
      // Do lugar dela: a pata rasga as nuvens e tapa tudo.
      dura: 1250,
      fundo: 0x0a0a26,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/ceu', zoom: [1.1, 1.5] },
        { tipo: 'mundo', mundo: {
          camera: [{ em: 0 }, { em: 1, giro: 0.08 }],
          atores: [
            { peca: ['ursa', 0], sacode: 0.01, chaves: [{ em: 0, x: 0.1, y: -0.1, z: 7, alto: 1.1, giro: -0.15 }, { em: 1, x: 0, y: 0, z: 0.42, giro: 0, curva: 'acelera' }] },
            ...[[-0.5, -0.1, 3], [0.55, 0.15, 2.4], [0, 0.35, 1.8], [-0.35, 0.3, 1.2], [0.4, -0.35, 1.3]].map(([x, y, z], i): Ator => ({ peca: ['ursa', 6], vira: i % 2 === 0, chaves: [{ em: 0, x, y, z, alto: 0.75 }, { em: 1, x: x * 5, y: y * 4, alfa: 0, curva: 'acelera' }] })),
          ],
          campos: [ESTRELAS],
        } },
        { tipo: 'clima', clima: 'riscos', alfa: [-0.4, 0.8] },
      ],
      tremor: [2, 22],
      silencio: [1120, 260],
      sons: [{ em: 0, som: 'urso' }, { em: 300, som: 'vento' }, { em: 700, som: 'vento' }],
    },
    {
      // Um impacto so. A poeira abre na cratera, e uma estrelinha chega atrasada.
      dura: 4700,
      fundo: 0x0a0a26,
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.01,
        camera: [{ em: 0, y: 0, z: -0.3 }, { em: 0.035, y: 0.02, z: -0.3 }, { em: 0.09, y: 0.05, z: -0.05, giro: 0.05, curva: 'bate' }, { em: 0.4, y: 0.1, z: -0.1, giro: 0 }, { em: 0.68, x: 0.05, y: 0.27, z: 0.46 }, { em: 1, x: 0.07, y: 0.27, z: 0.52 }],
        atores: [
          ...MATA, ...MOLDURA,
          { pose: 'parada', quando: [0, 0.03], chaves: [{ em: 0, y: 0.4, z: 1.05, alto: 0.42 }] },
          { peca: ['ursa', 1], quando: [0.032, 1], chaves: [{ em: 0, y: 0.36, z: 1.1, alto: 0.72 }] },
          // Esmagada e com dor; quando a estrela bate, da um pulinho e fica pior.
          { esmagada: 0, pe: true, quando: [0.1, 0.735], balanca: { quanto: 0.002, ritmo: 0.012 }, chaves: [{ em: 0.1, y: 0.46, z: 1.04, alto: 0.27 }] },
          { esmagada: 1, pe: true, quando: [0.735, 1], sacode: 0.004, chaves: [{ em: 0.735, y: 0.46, z: 1.04, alto: 0.21 }, { em: 0.765, alto: 0.31, curva: 'bate' }, { em: 0.8, alto: 0.27 }] },
          // De lado: o braco desce do ceu, esmaga e sobe. A poeira corre rente ao chao.
          { imagem: 'matilda/pata_lado', pe: true, quando: [0, 0.26], chaves: [{ em: 0, x: 0.08, y: -0.7, z: 1.02, alto: 2.6 }, { em: 0.032, y: 0.5, curva: 'reta' }, { em: 0.15 }, { em: 0.26, y: -1.2, curva: 'acelera' }] },
          { imagem: 'matilda/poeira_lado', pe: true, quando: [0.032, 0.3], chaves: [{ em: 0.032, y: 0.52, z: 0.99, alto: 0.12 }, { em: 0.13, alto: 0.62, curva: 'bate' }, { em: 0.3, alto: 0.8, alfa: 0 }] },
          { peca: ['ursa', 5], quando: [0.6, 1], chaves: [{ em: 0.6, x: 0.12, y: -0.9, z: 1.02, alto: 0.075, giro: -1 }, { em: 0.735, x: 0.1, y: 0.3, giro: 1.2, curva: 'acelera' }, { em: 0.79, x: 0.18, y: 0.17, giro: 3, curva: 'bate' }, { em: 0.85, x: 0.25, y: 0.42, giro: 6.28, curva: 'acelera' }] },
        ],
        campos: [PO, VAGALUMES],
      } }],
      congela: { em: 156, dura: 260 },
      tremor: [30, 0],
      silencio: [1800, 1620],
      sons: [{ em: 145, som: 'explode' }, { em: 148, som: 'grave' }, { em: 152, som: 'pisao' }, { em: 500, som: 'queda' }, { em: 3454, som: 'plim' }, { em: 3530, som: 'sininho', nota: 12 }],
    },
  ],
};
