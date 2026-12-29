import type { Cena } from './tipos';

export const RAMAL_JAPERI: Cena = {
  id: 'ramal-japeri',
  faixa: 36,
  texto: { cor: '#fff1d6', contorno: '#7a2a08' },
  planos: [
    {
      // Sempre cabe mais uma.
      dura: 1700,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/plataforma', zoom: [1, 1.06], y: [0.55, 0.57] },
        { tipo: 'adversaria', arte: 'grito', rosto: [0.72, 0.72], x: [1.1, 0.84], y: [0.68, 0.68], zoom: [1.4, 1.4] },
      ],
      tremor: [3, 8],
      sons: [{ em: 0, som: 'buzina' }, { em: 1000, som: 'plateia' }],
      texto: 'RAMAL JAPERI. CABE MAIS UMA!',
      textoEm: { x: 0.42, tam: 30 },
    },
    {
      // Sem ar-condicionado e com a cara na porta.
      dura: 2500,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/trem', zoom: [1.02, 1.08], y: [0.55, 0.57] },
        { tipo: 'adversaria', arte: 'trem', rosto: [0.86, 0.86], x: [0.86, 0.86], y: [0.64, 0.64], zoom: [1.4, 1.4] },
        { tipo: 'barra' },
        { tipo: 'menu', contador: '#°', conta: [43, 58], x: [0.86, 0.86], y: [0.18, 0.18] },
      ],
      tremor: [5, 9],
      sons: [{ em: 0, som: 'trilhos' }, { em: 1300, som: 'trilhos' }],
      texto: 'AR-CONDICIONADO? QUEBROU EM 2009.',
      textoEm: { x: 0.44, tam: 28 },
    },
    {
      dura: 1900,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/trem', zoom: [1.3, 1.36], x: [0.56, 0.58], y: [0.66, 0.7] },
        { tipo: 'adversaria', arte: 'trem', trocaEm: 0, rosto: [0.82, 0.76], x: [0.86, 0.86], y: [0.62, 0.7], zoom: [1.4, 1.3] },
      ],
      veu: { cor: 0xff5a1a, alfa: [0.1, 0.32] },
      sons: [{ em: 0, som: 'sinal' }, { em: 500, som: 'trilhos' }],
      texto: 'NEXT STATION: NOVA IGUAÇU',
      textoEm: { x: 0.42, tam: 34 },
    },
    {
      // Chegou. E de tanto calor, o vulcao acordou.
      dura: 2300,
      camadas: [
        { tipo: 'imagem', imagem: 'leo/vulcao', zoom: [1, 1.05], y: [0.56, 0.58] },
        { tipo: 'adversaria', pose: 'apanha', x: [0.76, 0.62], y: [0.5, 0.02], zoom: [0.1, 0.34], giro: [0, 15] },
      ],
      tremor: [20, 6],
      sons: [{ em: 0, som: 'vulcao' }],
      texto: 'BEM-VINDA A NOVA IGUAÇU!',
      textoEm: { tam: 34 },
    },
  ],
};
