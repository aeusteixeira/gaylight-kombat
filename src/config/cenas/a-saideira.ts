import type { Cena } from './tipos';

export const A_SAIDEIRA: Cena = {
  id: 'a-saideira',
  faixa: 36,
  texto: { cor: '#ffe27a', contorno: '#4a1a08' },
  planos: [
    {
      dura: 1150,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/brinde', zoom: [1, 1.05], y: [0.59, 0.61] },
        { tipo: 'adversaria', arte: 'bar', rosto: [0.78, 0.82], x: [1.02, 0.83], y: [0.61, 0.61], zoom: [1.6, 1.7] },
      ],
      veu: { cor: 0x140a05, alfa: [0.6, 0] },
      sons: [{ em: 250, som: 'copo' }],
      texto: 'SÓ MAIS UMA.',
    },
    {
      // Um copo, tres copos, a mesa inteira. A noite passa voando.
      dura: 1800,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/mesa', zoom: [1.02, 1.08] },
        { tipo: 'copos' },
        { tipo: 'relogio', horas: [22, 29], y: [0.24, 0.24] },
      ],
      veu: { cor: 0x3a6ab0, alfa: [0, 0.22] },
      sons: [{ em: 120, som: 'copo' }, { em: 430, som: 'copo' }, { em: 700, som: 'copos' }],
      texto: 'A SAIDEIRA',
      textoEm: { y: 0.42 },
    },
    {
      // Uma dorme em pe, a outra continua a historia.
      dura: 1400,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/brinde', zoom: [1.04, 1.07], y: [0.61, 0.62], tinta: 0xb8c4f0 },
        { tipo: 'adversaria', arte: 'bar', trocaEm: 0, rosto: [0.8, 0.82], x: [0.83, 0.83], y: [0.6, 0.61], zoom: [1.6, 1.7] },
      ],
      sons: [{ em: 100, som: 'ronco' }],
      texto: 'AÍ EU FALEI PRO REITOR...',
    },
    {
      // A camera desce do sorriso ate os bolsos vazios.
      dura: 1900,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/carteira', zoom: [1, 1], y: [0.59, 0.385], anda: [0.25, 0.55] },
        {
          tipo: 'pauta', x: [0.8, 0.8], contador: 'MESA 1',
          linhas: ['PINGA ...... 2,00', 'PINGA ...... 2,00', 'OVO ........ 1,00', 'SAIDEIRA ... 2,00', 'SAIDEIRA 2 . 2,00', 'SAIDEIRA 3 . 2,00', 'COPO QUEBRADO 4,00', 'ABRAÇO ..... 0,00'],
        },
      ],
      sons: [{ em: 0, som: 'papel' }, { em: 900, som: 'desgosto' }],
      texto: 'ESQUECI A CARTEIRA.',
      textoEm: { x: 0.3, y: 0.6, tam: 34 },
    },
  ],
};
