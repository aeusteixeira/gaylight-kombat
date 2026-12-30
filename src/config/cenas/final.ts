import type { Ator, Cena } from './tipos';

// O fim da historia: foi tudo na cabeca do Thaluxo, e mesmo assim todo mundo viveu aquilo junto. Ninguem explica.
const FAGULHAS = { quantos: 30, cor: 0xffa63a, tam: 0.006, z: [0.8, 2.2] as [number, number], anda: [0.02, -0.28] as [number, number], alfa: 0.9 };
const VAGALUMES = { quantos: 30, cor: 0xd8ff7a, tam: 0.006, z: [0.5, 2.6] as [number, number], anda: [0.03, -0.05] as [number, number], alfa: 0.9 };
const MATA: Ator = { imagem: 'abertura/clareira', chaves: [{ em: 0, y: 0.06, z: 2.4, alto: 3.35 }] };
const fogo = (x: number, y: number, z: number, alto: number): Ator[] => [
  { peca: ['fogo', 0], anima: { casas: [0, 1, 2, 4, 3, 5, 6, 7], ms: 95 }, pe: true, chaves: [{ em: 0, x, y, z, alto }] },
  { luz: 0xff8a2a, chaves: [{ em: 0, x, y: y - alto * 0.4, z: z - 0.01, alto: alto * 3.4, alfa: 0.62 }] },
];
const ele = (casa: number, quando: [number, number], mais: Partial<Ator> = {}): Ator => ({ peca: ['final', casa], pe: true, quando, chaves: [{ em: 0, x: 0.02, y: 0.44, z: 1.1, alto: 0.74 }], ...mais });

export const FINAL: Cena = {
  id: 'final',
  livre: true,
  faixa: 48,
  rodape: 124,
  texto: { cor: '#fff3d0', contorno: '#1a0a26' },
  planos: [
    {
      // As viagens passam correndo para tras, ate sobrar a fogueira.
      dura: 3600,
      camadas: [
        { tipo: 'imagem', imagem: 'abertura/tunel', zoom: [2.1, 1.3], giro: [0.9, 0] },
        { tipo: 'mundo', mundo: {
          mao: 0.015,
          camera: [{ em: 0, giro: 0.1 }, { em: 1, giro: -0.05 }],
          atores: ['paris', 'londres', 'novayork', 'praia'].map((n, i): Ator => ({
            imagem: `viagem/${n}`, quando: [i * 0.2, i * 0.2 + 0.36],
            chaves: [{ em: i * 0.2, x: i % 2 ? 0.2 : -0.2, z: 0.6, alto: 0.9, alfa: 0, giro: 0 }, { em: i * 0.2 + 0.07, alfa: 1, z: 1 }, { em: i * 0.2 + 0.36, x: 0, z: 6, alto: 0.5, giro: i % 2 ? 1.2 : -1.2, curva: 'acelera' }],
          })),
        } },
      ],
      sons: [{ em: 0, som: 'tunel' }, { em: 1900, som: 'vento' }],
      texto: 'E AÍ...', textoEm: { tam: 34 },
    },
    {
      dura: 3000,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0 }, { em: 0.42, z: 0.12 }, { em: 0.5, z: 0.26, curva: 'bate' }, { em: 1, z: 0.3 }],
        atores: [MATA, ...fogo(0.72, 0.62, 1.7, 0.5), ele(0, [0, 0.45], { balanca: { quanto: 0.006, ritmo: 0.003 } }), ele(1, [0.45, 1])],
        campos: [FAGULHAS, VAGALUMES],
      } }],
      veu: { cor: 0x05030a, alfa: [0.8, 0] },
      sons: [{ em: 1350, som: 'plim' }],
      fala: 'acordei',
      texto: '...EU ACORDEI.', textoEm: { tam: 36 },
    },
    {
      dura: 4200,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0.2 }, { em: 1, x: 0.02, z: 0.36 }],
        atores: [MATA, ...fogo(0.72, 0.62, 1.7, 0.5), ele(2, [0, 1], { balanca: { quanto: 0.004, ritmo: 0.002 } })],
        campos: [FAGULHAS, VAGALUMES],
      } }],
      fala: 'cabeca',
      texto: 'FOI TUDO COISA DA MINHA CABEÇA.\nNINGUÉM TINHA SAÍDO DALI.', textoEm: { tam: 26 },
    },
    {
      // A roda inteira, calada, um olhando para o outro.
      dura: 4400,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.006,
        camera: [{ em: 0, x: -0.14, y: 0.02, z: 0.1 }, { em: 1, x: 0.1, y: 0.03, z: 0.34 }],
        atores: [MATA, { imagem: 'abertura/roda', pe: true, chaves: [{ em: 0, y: 0.6, z: 2.05, alto: 0.98 }] }, ...fogo(0, 0.66, 1.75, 0.66)],
        campos: [FAGULHAS, VAGALUMES],
      } }],
      fala: 'mesmacara',
      texto: 'SÓ QUE TODO MUNDO TAVA\nCOM A MESMA CARA.', textoEm: { tam: 28 },
    },
    {
      dura: 4600,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -0.05, z: 0 }, { em: 0.3, x: -0.12, z: 0.16 }, { em: 1, x: -0.12, z: 0.24 }],
        atores: [MATA, { imagem: 'abertura/duvida', pe: true, chaves: [{ em: 0, y: 0.62, z: 1.15, alto: 1.12 }] }, { luz: 0xff8a2a, chaves: [{ em: 0, y: 0.75, z: 0.95, alto: 1.6, alfa: 0.5 }] }],
        campos: [FAGULHAS],
      } }],
      sons: [{ em: 900, som: 'gongo' }],
      texto: 'VELHA: "QUE LOMBRA FOI ESSA, MATILDA?"', textoEm: { tam: 27 },
    },
    { dura: 3200, fundo: 0x05030a, camadas: [], texto: 'FIM', textoEm: { tam: 64 }, sons: [{ em: 0, som: 'plateia' }] },
  ],
};
