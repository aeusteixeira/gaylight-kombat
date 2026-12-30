import type { Ator, Cena, Chave } from './tipos';

// Folhas: assets/cenas/pecas/ancestrais.png (oito pessoas), velhinha.png (seria, cochicha, sentenca, sopra o punho),
// punho.png (de lado, de frente) e chama.png (Matilda chamando, armando o soco, sem graca).

const CHAO = 0.42;
const CEU = { tipo: 'imagem', imagem: 'matilda/ceu', foco: 0.4 } as const;
/** Os que estao longe demais para ver o rosto. */
const MILHARES = { quantos: 420, cor: 0xffd98a, tam: 0.05, z: [8, 15] as [number, number], alfa: 0.55 };
const FAISCAS = { quantos: 50, cor: 0xffe6a0, tam: 0.004, z: [0.4, 2.4] as [number, number], anda: [0.03, -0.12] as [number, number], alfa: 0.8 };

interface Alguem { fila: number; n: number; x: number; y: number; z: number; alto: number; vez: number }
/** A multidao em sete filas: cada uma mais longe, mais larga e chegando depois. */
const GENTE: Alguem[] = [1.75, 2.3, 3, 3.9, 5, 6.3, 7.8].flatMap((z, fila) => {
  const quantas = Math.ceil((z * 2) / 0.52);
  return Array.from({ length: quantas }, (_, i): Alguem => {
    const sorte = ((i * 37 + fila * 53) % 89) / 89;
    return { fila, n: (i * 3 + fila * 5) % 8, x: (i - (quantas - 1) / 2) * 0.52 + (sorte - 0.5) * 0.12, y: CHAO, z: z + sorte * 0.2, alto: 0.78 + sorte * 0.14, vez: sorte };
  });
});
const multidao = (chaves: (p: Alguem) => Chave[], pula = false): Ator[] => GENTE.map((p) => ({
  peca: ['ancestrais', p.n], pe: true, vira: p.vez > 0.5,
  balanca: pula ? { quanto: 0.05, ritmo: 0.011 + p.vez * 0.005, giro: 0.05 } : { quanto: 0.006, ritmo: 0.002 + p.vez * 0.001 },
  chaves: chaves(p),
}));
const parada = (p: Alguem): Chave => ({ em: 0, x: p.x, y: p.y, z: p.z, alto: p.alto, alfa: 1 });
const matilda = (n: number, chaves: Chave[], quando?: [number, number]): Ator => ({ peca: ['chama', n], pe: true, quando, chaves });
const velhinha = (n: number, chaves: Chave[], quando?: [number, number]): Ator => ({ peca: ['velhinha', n], pe: true, quando, chaves });

/** O caminho dela pelo ar: mata, cidade, nuvens. */
const CAMINHO: Ator[] = [
  ...[2, 3.2, 4.6, 6, 7.6].flatMap((z, i) => [-1, 1].map((l): Ator => ({ peca: ['eras2', 11], vira: l > 0, pe: true, chaves: [{ em: 0, x: l * (1.25 + (i % 2) * 0.35), y: 0.9, z, alto: 2.1 }] }))),
  ...[10, 12, 14, 16].flatMap((z, i) => [-1, 1].map((l): Ator => ({ peca: ['eras2', 9], vira: l > 0, pe: true, chaves: [{ em: 0, x: l * (1.6 + (i % 2) * 0.3), y: 0.9, z, alto: 2.4 }] }))),
  ...[18, 19.5, 21, 22.5, 24, 26].map((z, i): Ator => ({ peca: ['orbita', i % 2 ? 2 : 3], vira: i % 3 === 0, chaves: [{ em: 0, x: (i % 2 ? 1 : -1) * (0.7 + (i % 3) * 0.35), y: -1.6 - i * 0.55, z, alto: 1.5, alfa: 0.94 }] })),
];

/** Fatality da Matilda: ela chama os ancestrais todos para pedir um conselho. O conselho e soco. */
export const O_CONSELHO: Cena = {
  id: 'o-conselho',
  faixa: 44,
  texto: { cor: '#ffe9a8', contorno: '#1a2410' },
  planos: [
    {
      // De olho fechado, na clareira. Bate o pe e a luz vira.
      dura: 2300,
      fundo: 0x050d0a,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: -0.3, y: -0.05 }, { em: 1, z: 0.12, y: -0.02 }],
        atores: [
          { imagem: 'abertura/clareira', tinta: 0x6f8f88, chaves: [{ em: 0, y: -0.02, z: 2.1, alto: 2.9 }] },
          { luz: 0x3dffa0, quando: [0.55, 1], chaves: [{ em: 0.55, y: 0.35, z: 1.2, alto: 0.2, alfa: 0 }, { em: 0.7, alto: 2.4, alfa: 0.75, curva: 'bate' }] },
          matilda(0, [{ em: 0, y: 0.44, z: 1, alto: 0.78 }, { em: 0.42, y: 0.4 }, { em: 0.55, y: 0.44, curva: 'acelera' }]),
        ],
        campos: [FAISCAS],
      } }],
      veu: { cor: 0x000000, alfa: [0.55, 0.1] },
      sons: [{ em: 0, som: 'fogo' }, { em: 1250, som: 'pisao' }, { em: 1260, som: 'tambor' }, { em: 1800, som: 'tambor' }],
      texto: 'VOU CONSULTAR OS MEUS.',
    },
    {
      // Uma avo, dez, cem, milhares: a camera sobe e nao acaba nunca.
      dura: 5200,
      fundo: 0x05080f,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0.1, y: 0 }, { em: 0.22, y: -0.02 }, { em: 0.85, y: -1.15, z: 0.35, curva: 'suave' }, { em: 1, y: -1.22, z: 0.5 }],
        atores: [
          ...multidao((p) => {
            const vem = 0.06 + p.fila * 0.085 + p.vez * 0.07;
            return [{ ...parada(p), y: p.y + 0.12, alfa: 0 }, { em: vem, alfa: 0 }, { em: vem + 0.07, y: p.y, alfa: 1, curva: 'bate' }];
          }),
          matilda(0, [{ em: 0, y: 0.44, z: 1.05, alto: 0.72 }]),
        ],
        campos: [MILHARES, FAISCAS],
      } }],
      sons: [0, 700, 1300, 1800, 2250, 2650, 3000, 3300, 3600, 3900, 4200].map((em) => ({ em, som: 'tambor' as const })),
    },
    {
      // A mais velha de todas olha, pensa, cochicha com o vizinho.
      dura: 3000,
      fundo: 0x05080f,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0, y: 0.05 }, { em: 1, z: 0.22, y: 0.1 }],
        atores: [
          ...multidao((p) => [parada(p)]),
          velhinha(0, [{ em: 0, y: 0.46, z: 1, alto: 0.6 }], [0, 0.45]),
          velhinha(1, [{ em: 0.45, y: 0.46, z: 1, alto: 0.6, giro: -0.04 }, { em: 0.52, giro: 0.03, curva: 'bate' }], [0.45, 1]),
        ],
        campos: [MILHARES, FAISCAS],
      } }],
      silencio: [0, 1300],
      sons: [{ em: 1400, som: 'sopro' }, { em: 2100, som: 'sopro' }],
      texto: 'HMMM...',
    },
    {
      // A sentenca.
      dura: 1900,
      fundo: 0x05080f,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0.22, y: 0.1 }, { em: 0.2, z: 0.42, y: 0.14, curva: 'bate' }],
        atores: [
          ...multidao((p) => [parada(p)]),
          velhinha(2, [{ em: 0, y: 0.5, z: 1, alto: 0.52 }, { em: 0.16, y: 0.46, alto: 0.62, curva: 'bate' }]),
        ],
        campos: [MILHARES, FAISCAS],
      } }],
      tremor: [8, 0],
      sons: [{ em: 0, som: 'gongo' }],
      titulo: 'SOCO.',
    },
    {
      // Viram luz e correm todos para o braco dela; o punho se levanta la atras.
      dura: 3600,
      fundo: 0x05080f,
      borrao: true,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0.1, y: -0.1 }, { em: 0.55, z: 0, y: -0.12 }, { em: 1, z: -0.5, y: -0.5, giro: -0.04 }],
        atores: [
          ...multidao((p) => {
            const sai = 0.08 + (6 - p.fila) * 0.045 + p.vez * 0.12;
            return [parada(p), { em: sai }, { em: sai + 0.09, x: p.x * 0.7, y: -0.9 - p.vez * 0.8, giro: (p.vez - 0.5) * 2, curva: 'suave' }, { em: sai + 0.2, x: -0.3, y: 0.02, z: 1.04, alto: 0.04, alfa: 0, curva: 'acelera' }];
          }),
          // Rios de gente dando a volta nela.
          ...[0, 1, 2, 3, 4].map((i): Ator => {
            const [t, l] = [0.2 + i * 0.09, i % 2 ? 1 : -1];
            return { peca: ['rio', 0], vira: l > 0, quando: [t, t + 0.3], chaves: [{ em: t, x: l * 1.5, y: 0.35 - i * 0.22, z: 1.7, alto: 0.55, alfa: 0, giro: l * 0.2 }, { em: t + 0.08, x: l * 0.9, y: 0.1 - i * 0.18, alfa: 1, curva: 'reta' }, { em: t + 0.3, x: -0.28, y: 0.02, z: 1.05, alto: 0.05, alfa: 0.4, giro: -l * 0.9, curva: 'acelera' }] };
          }),
          { luz: 0xffd060, quando: [0.2, 1], chaves: [{ em: 0.2, x: -0.3, y: 0.05, z: 1.03, alto: 0.1, alfa: 0 }, { em: 0.6, alto: 1.1, alfa: 0.8, curva: 'acelera' }] },
          { peca: ['punho', 0], quando: [0.55, 1], balanca: { quanto: 0.02, ritmo: 0.004 }, chaves: [{ em: 0.55, x: -0.6, y: 0.6, z: 2.2, alto: 0.6, alfa: 0, giro: -0.3 }, { em: 0.85, x: -0.35, y: -1.15, alto: 2.3, alfa: 1, giro: -0.12, curva: 'bate' }, { em: 1, x: -0.6 }] },
          matilda(1, [{ em: 0, x: 0, y: 0.44, z: 1.05, alto: 0.74 }, { em: 1, x: -0.06, giro: -0.06 }]),
        ],
        campos: [FAISCAS],
      } }],
      tremor: [2, 12],
      sons: [{ em: 200, som: 'vento' }, { em: 900, som: 'vento' }, { em: 1500, som: 'mandala' }, { em: 2000, som: 'grave' }, { em: 2900, som: 'tambor' }, { em: 3250, som: 'tambor' }],
    },
    {
      // O punho rasga as nuvens de frente para a gente.
      dura: 1500,
      fundo: 0x05080f,
      borrao: true,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        mao: 0.015,
        camera: [{ em: 0, z: 0, x: 0.15 }, { em: 1, z: -0.4, x: 0, giro: 0.06 }],
        atores: [
          { luz: 0xffc850, sacode: 0.02, chaves: [{ em: 0, y: -0.3, z: 7, alto: 5, alfa: 0.7 }, { em: 1, y: 0, z: 0.9, curva: 'acelera' }] },
          { peca: ['punho', 1], sacode: 0.02, chaves: [{ em: 0, y: -0.4, z: 7, alto: 1.5 }, { em: 1, y: 0, z: 0.35, curva: 'acelera' }] },
          ...[5.6, 4.4, 3.4, 2.4, 1.6].flatMap((z, i) => [-1, 1].map((l): Ator => {
            const passa = ((7 - z) / 6.65) ** (1 / 2.6);
            return { peca: ['nuvem', 4], vira: l > 0, chaves: [{ em: 0, x: l * 0.25, y: -0.15 + (i % 2) * 0.3, z, alto: 0.9, alfa: 0.9 }, { em: passa }, { em: Math.min(1, passa + 0.12), x: l * 1.7, giro: l * 0.6, alfa: 0, curva: 'bate' }] };
          })),
        ],
        campos: [{ ...FAISCAS, quantos: 90, rastro: 1 }],
      } }],
      tremor: [4, 26],
      sons: [{ em: 0, som: 'vento' }, { em: 700, som: 'vento' }],
    },
    {
      // Na cara. Uma explosao so.
      dura: 1500,
      fundo: 0x05080f,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: 0.12, z: 0.2 }, { em: 0.2, x: 0.05, z: 0.1, curva: 'acelera' }, { em: 1, x: 0.3, z: -0.1, giro: -0.1, curva: 'bate' }],
        atores: [
          { cara: 3, quando: [0, 0.2], sacode: 0.006, chaves: [{ em: 0, x: 0.35, y: 0.06, z: 1, alto: 0.72 }] },
          { peca: ['explosao', 1], quando: [0.2, 0.55], chaves: [{ em: 0.2, x: 0.18, y: 0, z: 1.04, alto: 0.3 }, { em: 0.55, alto: 1.9, alfa: 0, curva: 'bate' }] },
          { cara: 2, quando: [0.2, 1], chaves: [{ em: 0.2, x: 0.35, y: 0.06, z: 1, alto: 0.72 }, { em: 0.45, x: 0.62, giro: 0.35, curva: 'bate' }, { em: 1, x: 2.6, y: -0.4, giro: 2.4, curva: 'acelera' }] },
          { peca: ['punho', 0], sacode: 0.01, chaves: [{ em: 0, x: -2.6, y: 0.02, z: 0.98, alto: 1.15 }, { em: 0.2, x: -0.62, curva: 'acelera' }, { em: 0.45, x: -0.35, curva: 'bate' }, { em: 1, x: -0.3 }] },
        ],
        campos: [FAISCAS],
      } }],
      congela: { em: 310, dura: 420 },
      tremor: [30, 4],
      sons: [{ em: 120, som: 'vento' }, { em: 300, som: 'explode' }, { em: 305, som: 'pancada' }, { em: 320, som: 'grave' }],
    },
    {
      // Por cima da mata, da cidade, das nuvens... e vira estrela.
      dura: 3600,
      fundo: 0x05080f,
      borrao: true,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        mao: 0.015,
        camera: [{ em: 0, z: 0, y: 0 }, { em: 0.55, z: 15, y: -0.7, curva: 'reta' }, { em: 0.8, z: 24, y: -4, curva: 'reta' }, { em: 1, z: 26, y: -5 }],
        atores: [
          ...CAMINHO,
          { pose: 'apanha', quando: [0, 0.94], chaves: [{ em: 0, x: 0.05, y: 0, z: 0.8, alto: 0.8 }, { em: 0.55, x: 0, y: -0.75, z: 16.6, giro: 14, curva: 'reta' }, { em: 0.8, y: -4.4, z: 27.5, giro: 21, curva: 'reta' }, { em: 0.94, x: 1, y: -7.5, z: 40, alto: 0.4, giro: 26, curva: 'reta' }] },
          { luz: 0xfff2c0, quando: [0.93, 1], chaves: [{ em: 0.93, x: 1, y: -7.5, z: 40, alto: 0.5 }, { em: 0.96, alto: 6, curva: 'bate' }, { em: 1, alto: 1.5 }] },
        ],
        campos: [{ ...FAISCAS, quantos: 80, rastro: 1 }],
      } }],
      tremor: [10, 0],
      sons: [{ em: 0, som: 'vento' }, { em: 900, som: 'vento' }, { em: 1700, som: 'vento' }, { em: 2500, som: 'vento' }, { em: 3370, som: 'estrela' }],
    },
    {
      // A familia comemora. Ela nao sabe onde enfiar a cara.
      dura: 3300,
      fundo: 0x05080f,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: -0.15, y: -0.12 }, { em: 1, z: 0.08, y: 0 }],
        atores: [
          ...multidao((p) => [parada(p)], true),
          velhinha(3, [{ em: 0, x: 0.42, y: 0.47, z: 1, alto: 0.5 }]),
          matilda(2, [{ em: 0, x: -0.2, y: 0.46, z: 1.02, alto: 0.78 }]),
        ],
        campos: [MILHARES, FAISCAS],
      } }],
      sons: [{ em: 0, som: 'plateia' }, { em: 300, som: 'fogos' }, { em: 1700, som: 'sopro' }],
      texto: 'EU SÓ PEDI UM CONSELHO.',
    },
    {
      dura: 2300,
      fundo: 0x05080f,
      camadas: [CEU, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0, y: 0.02 }, { em: 1, z: 0.35, y: 0.12 }],
        atores: [...multidao((p) => [parada(p)], true), velhinha(3, [{ em: 0, y: 0.47, z: 1, alto: 0.58 }])],
        campos: [MILHARES, FAISCAS],
      } }],
      veu: { cor: 0x0a0612, alfa: [0, 0.3] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'vó sabe das coisas',
    },
  ],
};
