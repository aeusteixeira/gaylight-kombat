import type { Cena } from './tipos';

export const FORCA_DO_RAPE: Cena = {
  id: 'forca-do-rape',
  musica: 'rape',
  planos: [
    {
      // Os olhos se abrem. So a musica da cerimonia, bem baixa.
      dura: 1050,
      palpebras: true,
      camadas: [{ tipo: 'imagem', imagem: 'matilda/olhos', zoom: [1.04, 1.2] }],
    },
    {
      // Encosta o soprador no nariz dela, em camera lenta.
      dura: 1400,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/sopro', zoom: [1.06, 1.14], y: [0.57, 0.57] },
        { tipo: 'adversaria', pose: 'parada', noPonto: [0.592, 0.402], rosto: [0.94, 0.96], zoom: [1.9, 2], x: [0.16, 0], y: [0.02, 0] },
      ],
      veu: { cor: 0x06120c, alfa: [0.35, 0] },
      sons: [{ em: 350, som: 'inspira' }],
    },
    {
      dura: 850,
      fundo: 0x07130c,
      camadas: [{ tipo: 'tunel', zoom: [0.7, 2.2] }],
      tremor: [2, 9],
      sons: [{ em: 0, som: 'tunel' }],
    },
    {
      dura: 1200,
      fundo: 0x07130c,
      camadas: [
        { tipo: 'imagem', imagem: 'matilda/onca_gigante', zoom: [1.04, 1.3], y: [0.59, 0.62] },
        { tipo: 'folhas', zoom: [2.2, 2.2] },
      ],
      tremor: [22, 6],
      veu: { cor: 0x0d3a1c, alfa: [0.55, 0] },
      sons: [{ em: 60, som: 'rugido' }],
      texto: 'A FORÇA DO RAPÉ',
    },
  ],
};
