import type { Camada, Cena } from './tipos';

const CAIXA = 0.43; // altura da caixinha na estante, em alturas da imagem
/** Uma caixinha na prateleira. Chega de cima e assenta em `em`; dai fica. */
const naEstante = (x: number, em: number, sacode = 0): Camada[] => [
  { tipo: 'caixinha', noPonto: [x, 0.735], y: [-0.5, 0], giro: [0.12, 0], zoom: [CAIXA, CAIXA], quando: [em, em + 0.07], curva: 'acelera' },
  { tipo: 'caixinha', noPonto: [x, 0.735], zoom: [CAIXA, CAIXA], quando: [em + 0.07, 1], sacode },
];

/** Fatality da Pepe: a outra vira boneca de colecao, lacrada, e vai para a estante com as iguais. */
export const NA_EMBALAGEM: Cena = {
  id: 'na-embalagem',
  faixa: 24,
  texto: { cor: '#fff1d6', contorno: '#5a1050' },
  planos: [
    {
      // Encolhe numa fumacinha e e puxada para dentro da caixa.
      dura: 2900,
      fundo: 0x140a24,
      camadas: [
        { tipo: 'imagem', imagem: 'pepe/colecao', foco: 0.6, zoom: [1, 1.03] },
        { tipo: 'solta', pose: 'parada', noPonto: [0.64, 0.845], zoom: [0.46, 0.46], quando: [0, 0.4], sacode: 1.5 },
        { tipo: 'solta', pose: 'apanha', noPonto: [0.64, 0.845], zoom: [0.46, 0.17], giro: [0, 0.3], quando: [0.4, 0.5], curva: 'bate' },
        { tipo: 'solta', pose: 'apanha', noPonto: [0.64, 0.845], zoom: [0.17, 0.17], quando: [0.5, 0.74], sacode: 2 },
        { tipo: 'solta', pose: 'apanha', noPonto: [0.64, 0.845], x: [0, 0.225], y: [0, 0], zoom: [0.17, 0.17], giro: [0, 6.28], quando: [0.74, 0.88], curva: 'acelera' },
        { tipo: 'solta', pose: 'apanha', noPonto: [0.865, 0.845], zoom: [0.17, 0.17], quando: [0.88, 1], sacode: 3 },
        { tipo: 'solta', casa: ['nuvem', 4], noPonto: [0.64, 0.74], zoom: [0.2, 0.55], alfa: [1, 0.85], quando: [0.38, 0.48], curva: 'bate' },
        { tipo: 'solta', casa: ['nuvem', 6], noPonto: [0.64, 0.74], zoom: [0.55, 0.6], alfa: [0.85, 0], quando: [0.48, 0.62] },
      ],
      camera: { zoom: [1, 1.1], em: [0.7, 0.65] },
      sons: [{ em: 200, som: 'estrela' }, { em: 1100, som: 'puf' }, { em: 2150, som: 'vento' }, { em: 2550, som: 'copo' }],
      texto: 'VOCÊ É EDIÇÃO LIMITADA!',
      textoEm: { x: 0.73, y: 0.13, tam: 24 }, // longe do rosto dela
    },
    {
      dura: 2100,
      fundo: 0x3a1050,
      borrao: true,
      camadas: [
        { tipo: 'clima', clima: 'riscos', alfa: [0.3, 0.3] },
        { tipo: 'caixinha', x: [0.5, 0.5], y: [-0.1, 0.84], zoom: [0.72, 0.72], giro: [0.3, 0], quando: [0, 0.14], curva: 'acelera' },
        { tipo: 'caixinha', x: [0.5, 0.5], y: [0.84, 0.84], zoom: [0.72, 0.72], quando: [0.14, 0.45] },
        { tipo: 'caixinha', x: [0.5, 0.5], y: [0.84, 0.84], zoom: [0.72, 0.74], quando: [0.45, 1], sacode: 5 },
      ],
      congela: { em: 296, dura: 160 },
      sons: [{ em: 0, som: 'vento' }, { em: 296, som: 'pancada' }, { em: 420, som: 'porta' }, { em: 1000, som: 'soco' }, { em: 1250, som: 'soco' }, { em: 1500, som: 'soco' }, { em: 1750, som: 'soco' }],
      texto: 'NUNCA TIRAR DA EMBALAGEM!',
    },
    {
      // A dela primeiro; depois descobre que ja tinha outras.
      dura: 3000,
      fundo: 0x140a24,
      camadas: [
        { tipo: 'imagem', imagem: 'pepe/estante', foco: 0.7, zoom: [1, 1] },
        ...naEstante(0.5, 0.03, 1.5), ...naEstante(0.245, 0.45), ...naEstante(0.755, 0.55),
      ],
      camera: { zoom: [1.3, 1], em: [0.5, 0.6], curva: 'suave' },
      sons: [{ em: 300, som: 'pancada' }, { em: 1560, som: 'pancada' }, { em: 1860, som: 'pancada' }, { em: 2100, som: 'estrela' }],
      texto: 'IH, TENHO REPETIDA.',
    },
    {
      dura: 1900,
      fundo: 0x140a24,
      camadas: [
        { tipo: 'imagem', imagem: 'pepe/estante', foco: 0.7, zoom: [1.1, 1.16] },
        ...[0.245, 0.5, 0.755].map((x): Camada => ({ tipo: 'caixinha', noPonto: [x, 0.735], zoom: [CAIXA, CAIXA], sacode: x === 0.5 ? 2 : 0 })),
      ],
      veu: { cor: 0x0a0612, alfa: [0, 0.35] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'vale mais lacrada',
    },
  ],
};
