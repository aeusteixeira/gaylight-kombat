import type { Cena } from './tipos';

export const ASSEMBLEIA_PERMANENTE: Cena = {
  id: 'assembleia-permanente',
  faixa: 36,
  texto: { cor: '#fff1d6', contorno: '#7a1020' },
  planos: [
    {
      // As luzes do bar apagam e ela sobe na cadeira.
      dura: 1150,
      camadas: [{ tipo: 'imagem', imagem: 'velha/tribuna', zoom: [1, 1.05], y: [0.6, 0.625] }],
      veu: { cor: 0x05060c, alfa: [0.6, 0] },
      sons: [{ em: 0, som: 'luz' }, { em: 330, som: 'megafone' }],
      texto: 'QUESTÃO DE ORDEM!',
      textoEm: { x: 0.72, y: 0.52, tam: 40 },
    },
    {
      // O auditorio lotado, e a outra sozinha na primeira fila.
      dura: 1100,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/auditorio', zoom: [1.2, 1.04] },
        { tipo: 'adversaria', arte: 'assembleia', rosto: [0.7, 0.74], x: [0.8, 0.8], y: [0.66, 0.65], zoom: [1.4, 1.5] },
      ],
      sons: [{ em: 0, som: 'plateia' }],
    },
    {
      // A pauta nao acaba nunca. No meio dela, passaram-se anos.
      dura: 1900,
      fundo: 0x1c1420,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/auditorio', zoom: [1.3, 1.36], tinta: 0x6a5a78 },
        { tipo: 'adversaria', arte: 'assembleia', trocaEm: 0.55, rosto: [0.8, 0.84], x: [0.8, 0.8], y: [0.6, 0.59], zoom: [1.6, 1.7] },
        {
          tipo: 'pauta', x: [0.32, 0.32], contador: 'ITEM # DE 348', ate: 213,
          linhas: ['LEITURA DA ATA', 'LEITURA DA ATA DA ATA', 'INFORMES', 'INFORMES SOBRE INFORMES', 'O CAFÉ ACABOU', 'QUEM FICA COM A CHAVE', 'MOÇÃO DE REPÚDIO', 'REPÚDIO À MOÇÃO', 'FALA DE 3 MINUTOS (40)', 'DATA DA PRÓXIMA'],
        },
      ],
      sons: [{ em: 0, som: 'papel' }, { em: 950, som: 'papel' }],
    },
    {
      // Todas as maos sobem. A dela tambem.
      dura: 1450,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/maos', zoom: [1.04, 1.14] },
        { tipo: 'adversaria', arte: 'voto', trocaEm: 0.55, rosto: [0.76, 0.78], x: [0.8, 0.8], y: [0.62, 0.62], zoom: [1.5, 1.5] },
      ],
      sons: [{ em: 60, som: 'plateia' }, { em: 800, som: 'broto' }],
      texto: 'QUEM É A FAVOR DELA APANHAR?',
    },
    {
      dura: 1400,
      fundo: 0x2a0d16,
      camadas: [
        { tipo: 'imagem', imagem: 'velha/maos', zoom: [1.4, 1.46], tinta: 0x8a4450 },
        { tipo: 'adversaria', pose: 'parada', x: [0.5, 0.5], y: [0.72, 0.72], zoom: [0.56, 0.56], amassaEm: 0.3 },
        { tipo: 'carimbo', x: [0.5, 0.5], y: [0.72, 0.72], linhas: ['APROVADO'] },
      ],
      sons: [{ em: 390, som: 'carimbo' }],
      texto: 'ASSEMBLEIA PERMANENTE',
    },
  ],
};
