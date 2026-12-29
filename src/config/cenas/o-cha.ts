import type { Cena } from './tipos';

export const O_CHA: Cena = {
  id: 'o-cha',
  texto: { cor: '#ffe27a', contorno: '#3a0f4d' },
  planos: [
    {
      // Noite na mata: ela estende a xicara com as duas maos.
      dura: 1050,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/fogueira', zoom: [1.02, 1.1], y: [0.61, 0.64] },
        { tipo: 'adversaria', rosto: [0.8, 0.84], x: [1.02, 0.83], y: [0.6, 0.6], zoom: [1.6, 1.7] },
      ],
      veu: { cor: 0x05080f, alfa: [0.7, 0] },
      sons: [{ em: 0, som: 'fogo' }, { em: 120, som: 'tambor' }, { em: 700, som: 'tambor' }],
    },
    {
      // A outra vira tudo de uma vez. Matilda so levanta a sobrancelha.
      dura: 1000,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/fogueira', zoom: [1.55, 1.65], x: [0.68, 0.69], y: [0.9, 0.93] },
        { tipo: 'adversaria', arte: 'cha', trocaEm: 0.32, rosto: [0.86, 0.9], x: [0.76, 0.75], y: [0.58, 0.57], zoom: [1.7, 1.8] },
      ],
      sons: [{ em: 0, som: 'fogo' }, { em: 390, som: 'gole' }],
    },
    {
      // Silencio. As pupilas crescem.
      dura: 1010,
      camadas: [{ tipo: 'olhar', zoom: [1.02, 1.16], pupila: [0.26, 1.2] }],
      veu: { cor: 0x14041f, alfa: [0, 0.35] },
    },
    {
      dura: 900,
      camadas: [{ tipo: 'mandala', zoom: [1, 1.9], giro: [-0.12, 0.2], matiz: [0, 150] }],
      veu: { cor: 0x14041f, alfa: [0.6, 0] },
      sons: [{ em: 0, som: 'mandala' }],
      texto: 'O CHÁ',
    },
    {
      // O medo dela: config/medos.ts.
      dura: 1350,
      camadas: [
        { tipo: 'medo', zoom: [1.02, 1.1], y: [0.62, 0.655] },
        { tipo: 'adversaria', pose: 'apanha', x: [0.83, 0.84], y: [1.0, 0.98], zoom: [0.62, 0.62] },
      ],
      veu: { cor: 0x14041f, alfa: [0.5, 0] },
      tremor: [5, 0],
      sons: [{ em: 0, som: 'porta' }, { em: 420, som: 'desgosto' }],
    },
  ],
};
