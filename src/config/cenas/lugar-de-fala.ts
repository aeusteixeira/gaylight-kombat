import type { Cena } from './tipos';

export const LUGAR_DE_FALA: Cena = {
  id: 'lugar-de-fala',
  faixa: 36,
  texto: { cor: '#fff1d6', contorno: '#7a1f6a' },
  planos: [
    {
      // Sobe no caixote. E so um minutinho.
      dura: 1300,
      camadas: [
        { tipo: 'imagem', imagem: 'papareli/discurso', zoom: [1, 1.05], y: [0.6, 0.62] },
        { tipo: 'relogio', horas: [14, 14], x: [0.74, 0.74], y: [0.3, 0.3] },
      ],
      veu: { cor: 0x05060c, alfa: [0.6, 0] },
      sons: [{ em: 0, som: 'luz' }, { em: 330, som: 'megafone' }],
      texto: 'SÓ UM MINUTINHO, GENTE.',
      textoEm: { x: 0.73, y: 0.52, tam: 25 },
    },
    {
      // O textao toma a tela, e o ouvido da outra comeca a apitar.
      dura: 2300,
      fundo: 0x1a0f2e,
      camadas: [
        { tipo: 'imagem', imagem: 'papareli/discurso', zoom: [1.3, 1.4], tinta: 0x4a3a68 },
        {
          tipo: 'textao', x: [0.03, 0.03], zoom: [0.8, 1.15],
          linhas: ['PORQUE ESTRUTURALMENTE...', 'E NÃO SOU EU QUE DIGO...', 'SEGUNDO PONTO DE 47:', 'O CARDÁPIO DO BAR.', 'VAMOS FALAR DESSE BALCÃO?', 'E TEM MAIS...', 'ABRE PARÊNTESE:', 'ABRE OUTRO PARÊNTESE:', 'A PLAYLIST É POLÍTICA.', 'O SOCO É POLÍTICO.', 'FIZ UM FIO SOBRE ISSO.', 'LER MAIS...'],
        },
        { tipo: 'adversaria', arte: 'textao', trocaEm: 0.58, rosto: [0.78, 0.84], x: [0.83, 0.85], y: [0.62, 0.6], zoom: [1.5, 1.6] },
      ],
      tremor: [0, 7],
      sons: [{ em: 0, som: 'megafone' }, { em: 640, som: 'megafone' }, { em: 1330, som: 'chaleira' }],
    },
    {
      // As orelhas pedem demissao.
      dura: 2000,
      fundo: 0x1a0f2e,
      camadas: [
        { tipo: 'imagem', imagem: 'papareli/discurso', zoom: [1.3, 1.34], tinta: 0x4a3a68 },
        { tipo: 'adversaria', arte: 'semouvido', trocaEm: 0.62, rosto: [0.78, 0.8], x: [0.83, 0.83], y: [0.62, 0.62], zoom: [1.5, 1.5] },
        { tipo: 'objeto', imagem: 'objetos/orelhas1', x: [0.52, -0.1], y: [0.7, 0.7], zoom: [0.46, 0.46] },
        { tipo: 'objeto', imagem: 'objetos/orelhas2', x: [0.78, 0.17], y: [0.7, 0.7], zoom: [0.52, 0.52], linhas: ['NÃO', 'AGUENTO', 'MAIS'], placaEm: [0.215, 0.185, 0.35] },
      ],
      sons: [{ em: 0, som: 'broto' }, { em: 120, som: 'passinhos' }, { em: 1500, som: 'porta' }],
      texto: 'LUGAR DE FALA',
    },
    {
      dura: 1500,
      camadas: [
        { tipo: 'imagem', imagem: 'papareli/agua', zoom: [1, 1.04], y: [0.56, 0.57] },
        { tipo: 'relogio', horas: [23.784, 23.784], x: [0.74, 0.74], y: [0.3, 0.3] },
      ],
      sons: [{ em: 100, som: 'gole' }],
      texto: 'BOM, ESSA FOI A INTRODUÇÃO.',
      textoEm: { x: 0.73, y: 0.52, tam: 22 },
    },
  ],
};
