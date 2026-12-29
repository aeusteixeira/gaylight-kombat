import type { Cena } from './tipos';

export const A_CONTA: Cena = {
  id: 'a-conta',
  faixa: 36,
  texto: { cor: '#ffe27a', contorno: '#4a1a08' },
  planos: [
    {
      dura: 1500,
      camadas: [{ tipo: 'imagem', imagem: 'velha/garcom', foco: 0, zoom: [1.02, 1.08] }],
      veu: { cor: 0x140a05, alfa: [0.6, 0] },
      sons: [{ em: 0, som: 'copo' }, { em: 500, som: 'papel' }],
      texto: 'QUEM PAGA É ELA.',
    },
    {
      // A notinha nao acaba. A cara dela vai acabando.
      dura: 2100,
      fundo: 0x1c1008,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/mesa', zoom: [1.2, 1.26], tinta: 0x7a6a78 },
        { tipo: 'adversaria', arte: 'assembleia', trocaEm: 0.55, rosto: [0.8, 0.84], x: [0.8, 0.8], y: [0.6, 0.59], zoom: [1.6, 1.7] },
        {
          tipo: 'pauta', x: [0.32, 0.32], contador: 'TOTAL: # PINGAS', ate: 348,
          linhas: ['PINGA ....... 2,00', 'PINGA ....... 2,00', 'CIGARRO SOLTO  1,00', 'OVO COLORIDO . 1,50', 'SAIDEIRA .... 2,00', 'SAIDEIRA 9 .. 2,00', 'CINZEIRO .... 6,00', 'TORRESMO .... 5,00', 'CADEIRA ..... 40,00', 'FIADO DE 1998 . SIM'],
        },
      ],
      sons: [{ em: 0, som: 'papel' }, { em: 1000, som: 'papel' }, { em: 1500, som: 'desgosto' }],
    },
    {
      dura: 1500,
      camadas: [{ tipo: 'imagem', imagem: 'velha/fuga', foco: 0.4, zoom: [1.12, 1.03] }],
      sons: [{ em: 0, som: 'passinhos' }],
      texto: 'VOU ALI COMPRAR CIGARRO.',
    },
    {
      dura: 1400,
      fundo: 0x2a160a,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/mesa', zoom: [1.4, 1.46], tinta: 0x8a5a44 },
        { tipo: 'adversaria', pose: 'parada', x: [0.5, 0.5], y: [0.72, 0.72], zoom: [0.56, 0.56], amassaEm: 0.3 },
        { tipo: 'carimbo', x: [0.5, 0.5], y: [0.72, 0.72], linhas: ['PENDURADO'] },
      ],
      sons: [{ em: 390, som: 'carimbo' }],
      texto: 'A CONTA',
    },
  ],
};
