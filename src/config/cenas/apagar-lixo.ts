import type { Cena } from './tipos';

export const APAGAR_LIXO: Cena = {
  id: 'apagar-lixo',
  faixa: 24,
  texto: { cor: '#fff1d6', contorno: '#10206a' },
  planos: [
    {
      // A outra foi parar dentro da televisao.
      dura: 1700,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/sala', zoom: [1, 1.03] },
        { tipo: 'adversaria', x: [0.745, 0.745], y: [0.72, 0.72], zoom: [0.52, 0.52] },
      ],
      veu: { cor: 0x000000, alfa: [0.8, 0] },
      sons: [{ em: 300, som: 'menu' }],
      texto: 'MEMÓRIA CHEIA. VOU LIBERAR ESPAÇO.',
      textoEm: { tam: 28 },
    },
    {
      dura: 2300,
      fundo: 0x0a1540,
      camadas: [
        { tipo: 'adversaria', x: [0.76, 0.76], y: [0.86, 0.86], zoom: [0.62, 0.62] },
        { tipo: 'menu', linhas: ['APAGAR LIXO?', 'SIM', 'CLARO QUE SIM'], x: [0.33, 0.33], y: [0.46, 0.46] },
      ],
      sons: [{ em: 0, som: 'menu' }, { em: 660, som: 'menu' }, { em: 1320, som: 'menu' }, { em: 1980, som: 'copo' }],
    },
    {
      dura: 2100,
      fundo: 0x0a1540,
      camadas: [
        { tipo: 'apaga', x: [0.76, 0.76], y: [0.86, 0.86], zoom: [0.62, 0.62] },
        { tipo: 'menu', contador: 'APAGANDO... #%', x: [0.33, 0.33], y: [0.46, 0.46] },
      ],
      tremor: [2, 14],
      sons: [{ em: 0, som: 'apaga' }, { em: 1500, som: 'final' }],
    },
    {
      dura: 1900,
      camadas: [{ tipo: 'imagem', imagem: 'leo/sala', zoom: [1.02, 1.05] }],
      veu: { cor: 0x0a0612, alfa: [0, 0.35] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'não dá pra desfazer',
    },
  ],
};
