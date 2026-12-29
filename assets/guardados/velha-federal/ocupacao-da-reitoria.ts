import type { Cena } from './tipos';

export const OCUPACAO_DA_REITORIA: Cena = {
  id: 'ocupacao-da-reitoria',
  faixa: 24,
  texto: { cor: '#fff1d6', contorno: '#7a1020' },
  planos: [
    {
      dura: 1700,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/ocupa', zoom: [1.02, 1.12] },
        { tipo: 'adversaria', x: [0.84, 0.84], y: [0.92, 0.92], zoom: [0.5, 0.5] },
      ],
      veu: { cor: 0x000000, alfa: [0.8, 0] },
      tremor: [8, 3],
      sons: [{ em: 0, som: 'porta' }, { em: 420, som: 'megafone' }, { em: 700, som: 'plateia' }],
      texto: 'OCUPA TUDO!',
    },
    {
      // Era para ser uma noite.
      dura: 2300,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/acampamento', zoom: [1.02, 1.07] },
        { tipo: 'adversaria', arte: 'assembleia', trocaEm: 0.55, rosto: [0.68, 0.72], x: [0.83, 0.83], y: [0.68, 0.67], zoom: [1.3, 1.36] },
        { tipo: 'menu', contador: 'DIA #', conta: [1, 348], x: [0.82, 0.82], y: [0.16, 0.16] },
      ],
      sons: [{ em: 0, som: 'cadeiras' }, { em: 900, som: 'plateia' }],
      texto: 'SÓ SAIO QUANDO TIVER CAFÉ.',
      textoEm: { x: 0.35, tam: 28 },
    },
    {
      // Faltava lugar para mais uma barraca.
      dura: 1900,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/acampamento', zoom: [1.5, 1.56], tinta: 0x7a6a88 },
        { tipo: 'desaba', imagem: 'objetos/acampada-{ela}', x: [0.5, 0.5], y: [0.79, 0.79], zoom: [0.62, 0.62] },
      ],
      sons: [{ em: 0, som: 'vento' }, { em: 570, som: 'carimbo' }, { em: 900, som: 'copo' }],
      texto: 'CABE MAIS UMA BARRACA AQUI!',
    },
    {
      dura: 1900,
      camadas: [{ tipo: 'imagem', imagem: 'velha/acampamento', zoom: [1.02, 1.05] }],
      veu: { cor: 0x0a0612, alfa: [0, 0.35] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'por tempo indeterminado',
    },
  ],
};
