import type { Cena } from './tipos';

export const PINGA_CURTIDA: Cena = {
  id: 'pinga-curtida',
  faixa: 24,
  texto: { cor: '#ffe27a', contorno: '#4a1a08' },
  planos: [
    {
      // Canela, laranja... e ela.
      dura: 2100,
      fundo: 0x2a1608,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/funil', foco: 0, zoom: [1.02, 1.1] },
        { tipo: 'adversaria', pose: 'apanha', x: [0.64, 0.64], y: [-0.1, 0.78], anda: [0.08, 0.34], zoom: [0.42, 0.42], giro: [-0.5, 0.12] },
      ],
      veu: { cor: 0x000000, alfa: [0.35, 0] },
      sons: [{ em: 0, som: 'copo' }, { em: 640, som: 'balde' }, { em: 1300, som: 'copo' }],
      texto: 'FALTAVA UM INGREDIENTE.',
    },
    {
      dura: 2200,
      fundo: 0x1c1008,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/prateleira', zoom: [1.02, 1.08] },
        { tipo: 'objeto', imagem: 'objetos/garrafa-{ela}', x: [0.5, 0.5], y: [0.58, 0.58], zoom: [0.56, 0.56] },
        { tipo: 'menu', contador: 'ANO #', conta: [1, 12], x: [0.82, 0.82], y: [0.2, 0.2] },
      ],
      sons: [{ em: 0, som: 'copo' }, { em: 700, som: 'ronco' }],
      texto: 'DEIXA CURTIR.',
    },
    {
      dura: 1900,
      fundo: 0x1c1008,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/prateleira', zoom: [1.3, 1.36] },
        { tipo: 'objeto', imagem: 'objetos/garrafa-{ela}', x: [0.5, 0.5], y: [0.7, 0.7], zoom: [0.6, 0.62] },
      ],
      veu: { cor: 0x0a0612, alfa: [0, 0.3] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'envelhecida 12 anos',
    },
  ],
};
