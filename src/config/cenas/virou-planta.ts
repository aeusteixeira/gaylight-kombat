import type { Cena } from './tipos';

export const VIROU_PLANTA: Cena = {
  id: 'virou-planta',
  faixa: 24,
  texto: { cor: '#fff6df', contorno: '#12301a' },
  planos: [
    {
      // Escurece e ela sopra a semente.
      dura: 1000,
      camadas: [{ tipo: 'imagem', imagem: 'matilda/semente', zoom: [1.04, 1.12], y: [0.54, 0.55] }],
      veu: { cor: 0x000000, alfa: [0.85, 0] },
      sons: [{ em: 250, som: 'semente' }],
    },
    {
      // Cai na cabeca da outra e brota uma folhinha.
      dura: 1250,
      fundo: 0x07160e,
      camadas: [
        { tipo: 'adversaria', trocaEm: 0.4, rosto: [1, 1.03], x: [0.5, 0.5], y: [0.76, 0.76], zoom: [1.3, 1.35] },
        { tipo: 'broto' },
      ],
      sons: [{ em: 470, som: 'broto' }],
    },
    {
      // Raizes, galhos, flores... e a cara brava no meio.
      dura: 1250,
      fundo: 0x07160e,
      camadas: [
        { tipo: 'planta', x: [0.5, 0.5], y: [0.94, 0.94], zoom: [0.82, 0.86], brota: true },
        { tipo: 'folhas', zoom: [1.6, 1.6] },
      ],
      tremor: [7, 0],
      sons: [{ em: 0, som: 'raiz' }, { em: 120, som: 'brota' }, { em: 760, som: 'prende' }],
    },
    {
      // Rega, da dois tapinhas e ajeita ao lado das outras.
      dura: 1750,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/regando', zoom: [1.03, 1.05] },
        { tipo: 'planta', x: [0.61, 0.7], y: [0.95, 0.95], zoom: [0.54, 0.54], gotas: [0.519, 0.41], tapinhas: [0.56, 0.68], vizinhas: true },
      ],
      sons: [{ em: 0, som: 'agua' }, { em: 980, som: 'tapinha' }, { em: 1190, som: 'tapinha' }],
    },
    {
      dura: 1750,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/regando', zoom: [1.05, 1.07] },
        { tipo: 'planta', x: [0.7, 0.7], y: [0.95, 0.95], zoom: [0.54, 0.54], vizinhas: true },
      ],
      veu: { cor: 0x0a0612, alfa: [0, 0.35] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'regar duas vezes por semana',
    },
  ],
};
