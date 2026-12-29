// Golpes de mana da Soriri e a chamada da frota.
import type { Cena } from './tipos';

export const QUIS_DIZER: Cena = {
  id: 'quis-dizer',
  faixa: 36,
  texto: { cor: '#fff6df', contorno: '#5a1020' },
  planos: [
    {
      dura: 2100,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/entendeu', foco: 0, zoom: [1.02, 1.34] }],
      sons: [{ em: 0, som: 'copo' }],
      texto: 'O QUE VOCÊ QUIS DIZER COM ISSO?',
      textoEm: { tam: 30 },
    },
    {
      dura: 1900,
      fundo: 0x5a0a14,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/furia', foco: 0.05, zoom: [1.22, 1.02] }],
      tremor: [24, 6],
      sons: [{ em: 0, som: 'rugido' }, { em: 60, som: 'pancada' }],
      texto: 'REPETE! REPETE SE FOR MULHER!',
      textoEm: { tam: 30 },
    },
    {
      dura: 1300,
      fundo: 0x5a0a14,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/furia', foco: 0.05, x: [0.6, 0.6], zoom: [1.26, 1.3], tinta: 0xc87070 },
        { tipo: 'adversaria', pose: 'apanha', x: [0.17, 0.16], y: [0.8, 0.8], zoom: [0.5, 0.48], amassaEm: 0.55 },
      ],
      tremor: [16, 10],
      sons: [{ em: 0, som: 'vento' }, { em: 715, som: 'pancada' }],
      texto: 'EU ENTENDI MUITO BEM!',
    },
  ],
};

export const COMPREI: Cena = {
  id: 'comprei',
  faixa: 36,
  texto: { cor: '#ffd0e4', contorno: '#4a0a34' },
  planos: [
    {
      dura: 1800,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/black', foco: 0, zoom: [1.02, 1.1] }],
      veu: { cor: 0x000000, alfa: [0.7, 0] },
      sons: [{ em: 200, som: 'estrela' }],
      texto: 'QUANTO CUSTA ELA?',
    },
    {
      dura: 1900,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/vitrine', foco: 0.75, zoom: [1.02, 1.08] },
        { tipo: 'adversaria', pose: 'parada', x: [0.5, 0.5], y: [0.8, 0.8], zoom: [0.5, 0.52] },
      ],
      sons: [{ em: 0, som: 'plateia' }],
      texto: 'EMBRULHA PRA PRESENTE!',
    },
    {
      dura: 1700,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/vitrine', foco: 0.75, zoom: [1.3, 1.34], tinta: 0xd8a0c0 },
        { tipo: 'adversaria', pose: 'apanha', x: [0.5, 0.5], y: [0.84, 0.84], zoom: [0.6, 0.6], amassaEm: 0.3 },
        { tipo: 'carimbo', x: [0.5, 0.5], y: [0.84, 0.84], linhas: ['VENDIDO'] },
      ],
      sons: [{ em: 500, som: 'carimbo' }, { em: 1100, som: 'papel' }],
      texto: 'COMPREI.',
    },
  ],
};

/** Antes de a frota chegar na luta (src/cenas/frota.ts). */
export const FROTA_69: Cena = {
  id: 'frota-69',
  faixa: 36,
  texto: { cor: '#ffd23f', contorno: '#1a1430' },
  planos: [
    {
      dura: 2000,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/liga', foco: 0, zoom: [1.02, 1.1] }],
      veu: { cor: 0x000000, alfa: [0.8, 0] },
      sons: [{ em: 100, som: 'menu' }, { em: 500, som: 'menu' }],
      texto: 'OI, MOÇO! É UMA CORRIDINHA SÓ.',
      textoEm: { tam: 30 },
    },
    {
      dura: 2300,
      fundo: 0x0c0a1c,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/avenida', foco: 0.5, zoom: [1.5, 1.04] }],
      veu: { cor: 0x000000, alfa: [0.85, 0] },
      tremor: [2, 14],
      sons: [{ em: 0, som: 'grave' }, { em: 500, som: 'buzina' }, { em: 1300, som: 'buzina' }, { em: 1800, som: 'derrapa' }],
      texto: 'FROTA DO 69!',
    },
  ],
};
