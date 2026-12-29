// Golpes de mana da Pepe.
import type { Cena } from './tipos';

export const TROCA_JUSTA: Cena = {
  id: 'troca-justa',
  faixa: 36,
  texto: { cor: '#ffe27a', contorno: '#2a1040' },
  planos: [
    {
      dura: 1900,
      camadas: [{ tipo: 'imagem', imagem: 'pepe/oferece', foco: 0, zoom: [1.02, 1.1] }],
      veu: { cor: 0x000000, alfa: [0.7, 0] },
      sons: [{ em: 150, som: 'papel' }],
      texto: 'É RARA, JURO.',
    },
    {
      dura: 1700,
      fundo: 0x24103c,
      camadas: [
        { tipo: 'imagem', imagem: 'pepe/oferece', foco: 0, x: [0.12, 0.1], zoom: [1.75, 1.8], tinta: 0x7a68a0 },
        { tipo: 'adversaria', arte: 'assembleia', trocaEm: 0.5, rosto: [0.86, 0.92], x: [0.62, 0.62], y: [0.56, 0.55], zoom: [1.6, 1.7] },
      ],
      sons: [{ em: 0, som: 'copo' }, { em: 850, som: 'desgosto' }],
      texto: 'TRÊS HORAS DE NEGOCIAÇÃO...',
    },
    {
      dura: 2000,
      camadas: [{ tipo: 'imagem', imagem: 'pepe/ganhou', foco: 0.12, zoom: [1.16, 1.02] }],
      veu: { cor: 0xffd23f, alfa: [0.45, 0] },
      tremor: [7, 1],
      sons: [{ em: 0, som: 'estrela' }, { em: 260, som: 'estrela' }],
      texto: 'TROCA FEITA É TROCA PAGA!',
    },
  ],
};

export const MUSICAL_DO_COLEGIO: Cena = {
  id: 'musical-do-colegio',
  musica: 'musical',
  faixa: 36,
  texto: { cor: '#ffd23f', contorno: '#5a0a2a' },
  planos: [
    {
      dura: 1900,
      fundo: 0x180a24,
      camadas: [{ tipo: 'imagem', imagem: 'pepe/salto', foco: 0, zoom: [1.12, 1.02] }],
      veu: { cor: 0x000000, alfa: [0.8, 0] },
      tremor: [6, 0],
      sons: [{ em: 0, som: 'plateia' }],
      texto: 'O TREINO VIROU MUSICAL!',
    },
    {
      // Ninguem ensaiou. Todo mundo sabe.
      dura: 3000,
      fundo: 0x180a24,
      camadas: [
        { tipo: 'imagem', imagem: 'pepe/ginasio', foco: 0.9, zoom: [1.02, 1.06] },
        { tipo: 'adversaria', propria: true, pose: 'danca', danca: 250, x: [0.33, 0.37], y: [0.8, 0.8], zoom: [0.46, 0.46] },
        { tipo: 'adversaria', pose: 'parada', danca: 250, x: [0.67, 0.63], y: [0.8, 0.8], zoom: [0.46, 0.46] },
      ],
      texto: 'E CINCO, SEIS, SETE, OITO!',
      textoEm: { tam: 30 },
    },
    {
      dura: 1500,
      fundo: 0x180a24,
      camadas: [
        { tipo: 'imagem', imagem: 'pepe/ginasio', foco: 0.9, zoom: [1.25, 1.3], tinta: 0x9a7ab8 },
        { tipo: 'adversaria', pose: 'apanha', danca: 125, x: [0.5, 0.5], y: [0.84, 0.84], zoom: [0.62, 0.66] },
      ],
      tremor: [2, 16],
      sons: [{ em: 0, som: 'plateia' }, { em: 1050, som: 'queda' }],
      texto: 'MAIS UMA VEZ, DO COMEÇO!',
    },
  ],
};
