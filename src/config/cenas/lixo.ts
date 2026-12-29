import type { Cena } from './tipos';

export const LIXO: Cena = {
  id: 'lixo',
  faixa: 36,
  texto: { cor: '#fff1d6', contorno: '#7a2a08' },
  planos: [
    {
      dura: 1100,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/lixo', zoom: [1, 1.04], y: [0.57, 0.58] },
        { tipo: 'adversaria', arte: 'grito', rosto: [0.8, 0.8], x: [0.83, 0.83], y: [0.62, 0.62], zoom: [1.5, 1.5] },
      ],
      veu: { cor: 0x000000, alfa: [0.7, 0] },
      sons: [{ em: 200, som: 'inspira' }],
      texto: 'SABE O QUE VOCÊ É?',
    },
    {
      dura: 1000,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/lixo', zoom: [1.2, 1.3], x: [0.55, 0.57], y: [0.67, 0.72] },
        { tipo: 'adversaria', arte: 'grito', trocaEm: 0, rosto: [0.84, 0.76], x: [0.85, 0.87], y: [0.64, 0.64], zoom: [1.5, 1.4] },
      ],
      tremor: [20, 6],
      sons: [{ em: 0, som: 'megafone' }],
      titulo: 'LIXO!',
    },
    {
      // Chamou, o caminhao vem. Coleta na porta.
      dura: 1700,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/caminhao', zoom: [1, 1.05] },
        { tipo: 'adversaria', pose: 'apanha', x: [0.4, 0.62], y: [0.78, 0.61], zoom: [0.6, 0.2], giro: [0, 6.28] },
      ],
      tremor: [4, 8],
      sons: [{ em: 0, som: 'caminhao' }, { em: 1250, som: 'queda' }],
      texto: 'OLHA A COLETA!',
      textoEm: { x: 0.3, tam: 32 },
    },
    {
      dura: 1300,
      camadas: [{ tipo: 'imagem', imagem: 'leo/caminhao', zoom: [1.5, 1.7], x: [0.24, 0.18], y: [0.46, 0.44] }],
      tremor: [22, 8],
      sons: [{ em: 0, som: 'final' }, { em: 420, som: 'carimbo' }],
      titulo: 'CROC!',
      texto: 'NEM PRA RECICLAR.',
    },
  ],
};
