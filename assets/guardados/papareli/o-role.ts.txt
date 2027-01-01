import type { Cena, Plano } from './tipos';

/** Rolê novo: ponha a imagem em assets/cenas/papareli/role-<nome>.png e uma linha aqui. */
const ROLES: [string, string][] = [
  ['samambaia', 'SARAU DE POESIA PARA SAMAMBAIA'],
  ['opera', 'ÓPERA EM LIBRAS NO ESTACIONAMENTO'],
  ['talentos', 'SHOW DE TALENTOS DRAG ÀS 7 DA MANHÃ'],
  ['tampa', 'FEIRA DE TROCA DE TAMPA DE POTE'],
  ['caixa', "VISITA GUIADA À CAIXA-D'ÁGUA"],
];

const role = ([imagem, texto]: [string, string]): Plano => ({
  dura: 1350,
  camadas: [
    { tipo: 'imagem', imagem: `papareli/role-${imagem}`, foco: 0, zoom: [1.02, 1.1] },
    { tipo: 'adversaria', arte: 'role', rosto: [0.68, 0.72], x: [0.83, 0.83], y: [0.68, 0.67], zoom: [1.3, 1.36] },
    { tipo: 'relogio', horas: [14, 16], x: [0.82, 0.82], y: [0.17, 0.17] },
  ],
  sons: [{ em: 0, som: 'passinhos' }, { em: 500, som: 'plateia' }],
  texto,
  textoEm: { x: 0.35, tam: 24 },
});

export const O_ROLE: Cena = {
  id: 'o-role',
  faixa: 36,
  texto: { cor: '#fff1d6', contorno: '#7a1f6a' },
  /** Tres rolês diferentes a cada vez, sempre na mesma hora do relogio. */
  sorteia: { depoisDo: 0, opcoes: ROLES.map(role), horas: [[14, 16], [16, 18], [18, 20]] },
  planos: [
    {
      dura: 1500,
      camadas: [{ tipo: 'imagem', imagem: 'papareli/convite', foco: 0, zoom: [1, 1.05] }],
      veu: { cor: 0x05060c, alfa: [0.6, 0] },
      sons: [{ em: 0, som: 'vento' }, { em: 260, som: 'passinhos' }],
      texto: 'TÁ LIVRE HOJE? É RAPIDINHO.',
    },
    {
      // Seis horas depois.
      dura: 1700,
      fundo: 0x24123a,
      camadas: [
        { tipo: 'adversaria', arte: 'role', trocaEm: 0, rosto: [0.95, 1], x: [0.66, 0.66], y: [0.62, 0.62], zoom: [1.7, 1.7] },
        { tipo: 'relogio', horas: [20, 20], x: [0.28, 0.28], y: [0.42, 0.42] },
      ],
      sons: [{ em: 0, som: 'desgosto' }],
      texto: 'VIU? FOI RAPIDINHO.',
    },
  ],
};
