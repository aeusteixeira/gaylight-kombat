import type { Cena } from './tipos';

export const A_PALESTRA: Cena = {
  id: 'a-palestra',
  faixa: 24,
  texto: { cor: '#fff1d6', contorno: '#7a1f6a' },
  planos: [
    {
      dura: 1500,
      camadas: [{ tipo: 'imagem', imagem: 'papareli/palestra', zoom: [1, 1.04] }],
      veu: { cor: 0x000000, alfa: [0.8, 0] },
      sons: [{ em: 0, som: 'luz' }, { em: 420, som: 'sinal' }],
      texto: 'SENTA QUE A AULA É DE GRAÇA.',
    },
    {
      // Prevencao com orgulho: a aula e de verdade, a piada e a hora dela.
      dura: 2100,
      camadas: [
        { tipo: 'imagem', imagem: 'papareli/palestra', zoom: [1.04, 1.07] },
        { tipo: 'textao', x: [0.5, 0.5], zoom: [0.8, 0.8], linhas: ['1. CAMISINHA', '2. TESTE EM DIA', '3. PrEP', '4. VACINA', '5. CARINHO'] },
      ],
      sons: [0, 360, 720, 1080, 1440].map((em) => ({ em, som: 'tapinha' as const })),
    },
    {
      // Os folhetos vem todos de uma vez.
      dura: 1700,
      camadas: [
        { tipo: 'imagem', imagem: 'papareli/folhetos', foco: 0, zoom: [1.02, 1.14] },
        { tipo: 'adversaria', arte: 'formada', rosto: [0.62, 0.66], x: [0.8, 0.82], y: [0.72, 0.74], zoom: [1.2, 1.2] },
      ],
      tremor: [2, 16],
      sons: [{ em: 0, som: 'papel' }, { em: 500, som: 'papel' }, { em: 1000, som: 'final' }],
      texto: 'PODE PEGAR! TEM PRA TODO MUNDO!',
      textoEm: { x: 0.35, tam: 26 },
    },
    {
      dura: 1700,
      fundo: 0x2a1450,
      camadas: [
        { tipo: 'adversaria', arte: 'formada', trocaEm: 0, rosto: [0.95, 1], x: [0.5, 0.5], y: [0.6, 0.6], zoom: [1.7, 1.7] },
      ],
      sons: [{ em: 0, som: 'broto' }, { em: 260, som: 'plateia' }],
      texto: 'APROVADA COM LOUVOR!',
    },
    {
      dura: 1900,
      camadas: [{ tipo: 'imagem', imagem: 'papareli/palestra', zoom: [1.02, 1.05] }],
      veu: { cor: 0x0a0612, alfa: [0, 0.35] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'com certificado de 40 horas',
    },
  ],
};
