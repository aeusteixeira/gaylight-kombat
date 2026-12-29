import type { Cena } from './tipos';

/** Beleza primeiro: a graca e so o susto da outra, nunca a fe dela. */
export const SER_DE_LUZ: Cena = {
  id: 'ser-de-luz',
  faixa: 36,
  texto: { cor: '#fff6c8', contorno: '#7a4a10' },
  planos: [
    {
      // Navegando num rio de estrelas.
      dura: 1600,
      fundo: 0x0c1436,
      camadas: [{ tipo: 'imagem', imagem: 'matilda/navega', foco: 0, zoom: [1.12, 1.02] }],
      veu: { cor: 0x05081c, alfa: [0.8, 0] },
    },
    {
      // Um olho se abre no escuro. Depois outro. Depois todos.
      dura: 1300,
      fundo: 0x07061a,
      camadas: [{ tipo: 'olhos' }],
      veu: { cor: 0xffe9a0, alfa: [0, 0.25] },
    },
    {
      dura: 1900,
      fundo: 0x3a2408,
      camadas: [{ tipo: 'imagem', imagem: 'matilda/divindade', foco: 0.15, zoom: [1.3, 1.02] }],
      veu: { cor: 0xffe9a0, alfa: [0.6, 0] },
      tremor: [7, 0],
      texto: 'NÃO TENHA MEDO.',
    },
  ],
};
