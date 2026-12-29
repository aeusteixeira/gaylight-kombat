// Golpes de mana da Soriri e o supremo, a Frota do 69.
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

/** Passa o cartao do pai e o banco inteiro vem pelo ceu. */
export const CHUVA_DE_COFRES: Cena = {
  id: 'chuva-de-cofres',
  faixa: 36,
  texto: { cor: '#ffd23f', contorno: '#3a1408' },
  planos: [
    {
      dura: 1700,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/passa', foco: 0.2, zoom: [1.02, 1.12] }],
      veu: { cor: 0x000000, alfa: [0.7, 0] },
      sons: [{ em: 250, som: 'papel' }, { em: 800, som: 'estrela' }],
      texto: 'PASSA TUDO NO DO MEU PAI!',
    },
    {
      dura: 1300,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/ceu-cofres', zoom: [1.02, 1.4] }],
      tremor: [2, 14],
      sons: [{ em: 0, som: 'grave' }, { em: 500, som: 'vento' }],
      texto: 'APROVADO!',
    },
    {
      dura: 3600,
      fundo: 0x2a3a5a,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/banco', foco: 1, zoom: [1.02, 1.04] },
        { tipo: 'adversaria', pose: 'parada', x: [0.5, 0.5], y: [0.86, 0.86], zoom: [0.46, 0.46], amassaEm: 0.1 },
        { tipo: 'chuva', cai: 'cofre', abre: 0.68, x: [0.5, 0.5], y: [0.88, 0.88], zoom: [0.25, 0.25] },
      ],
      tremor: [4, 4],
      sons: [{ em: 20, som: 'vento' }, { em: 360, som: 'pancada' }, { em: 612, som: 'queda' }, { em: 828, som: 'pancada' }, { em: 1080, som: 'queda' }, { em: 1260, som: 'pancada' }, { em: 1404, som: 'queda' }, { em: 1656, som: 'pancada' }, { em: 1908, som: 'queda' }, { em: 2160, som: 'pancada' }, { em: 2450, som: 'porta' }, { em: 2560, som: 'estrela' }, { em: 2800, som: 'papel' }, { em: 3000, som: 'estrela' }],
    },
  ],
};

/** O supremo inteiro: chama, a frota chega, leva a outra, explode, ganha nota e ainda cai o resto. */
export const FROTA_69: Cena = {
  id: 'frota-69',
  faixa: 36,
  texto: { cor: '#ffd23f', contorno: '#1a1430' },
  planos: [
    {
      dura: 1000,
      luta: 0.3,
      camadas: [{ tipo: 'faixa', imagem: 'soriri/liga-frente', peca: [0.47, 0.26], zoom: [1.12, 1.12], linhas: ['69 TÁXI'] }],
      camera: { zoom: [1.04, 1.04], giro: [-0.07, -0.05] },
      sons: [{ em: 0, som: 'vento' }, { em: 120, som: 'pancada' }],
    },
    {
      dura: 1300,
      fundo: 0x0c0a1c,
      borrao: true,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/liga-fundo', foco: 0, zoom: [1.12, 1.04] },
        { tipo: 'imagem', imagem: 'soriri/liga-frente', peca: [0.47, 1], zoom: [0.96, 1.03], x: [0.02, -0.015] },
        { tipo: 'clima', clima: 'chuva' },
      ],
      sons: [{ em: 100, som: 'menu' }, { em: 450, som: 'menu' }],
      texto: 'OI, MOÇO! É UMA CORRIDINHA SÓ.',
      textoEm: { tam: 30 },
    },
    {
      // Comeca na cara do primeiro taxi e abre de uma vez: a avenida inteira esta cheia.
      dura: 1700,
      fundo: 0x0c0a1c,
      borrao: true,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/avenida-fundo', foco: 0.5, zoom: [1.04, 1.04] },
        { tipo: 'imagem', imagem: 'soriri/avenida-frente', peca: [0.503, 0.7], zoom: [1, 1.2], curva: 'acelera' },
        { tipo: 'clima', clima: 'farois', curva: 'acelera', pontos: [[0.166, 0.56], [0.309, 0.57], [0.407, 0.568], [0.59, 0.568], [0.695, 0.56], [0.835, 0.56]] },
        { tipo: 'clima', clima: 'chuva' },
      ],
      camera: { zoom: [2.6, 1], em: [0.503, 0.42], curva: 'bate', giro: [-0.06, 0] },
      tremor: [0, 7],
      sons: [{ em: 0, som: 'grave' }, { em: 400, som: 'buzina' }, { em: 1250, som: 'derrapa' }],
      texto: 'FROTA DO 69!',
    },
    {
      // O bando inteiro chega junto. Ela vai no capo e a nota ja vai sendo dada no caminho.
      dura: 3500,
      fundo: 0x0c0a1c,
      borrao: true,
      camadas: [
        { tipo: 'frota', imagem: 'soriri/rua', x: [0.62, 0.62], y: [0.81, 0.81], zoom: [0.36, 0.36] },
        { tipo: 'clima', clima: 'chuva' },
        { tipo: 'app', x: [0.76, 0.76], y: [0.27, 0.27], quando: [0.32, 0.84], linhas: ['COMO FOI A CORRIDA?', 'ÓTIMO MOTORISTA!'] },
      ],
      lenta: { de: 590, ate: 695, vel: 0.3 },
      congela: { em: 704, dura: 230 },
      tremor: [2, 5],
      sons: [{ em: 0, som: 'buzina' }, { em: 300, som: 'buzina' }, { em: 700, som: 'pancada' }, { em: 703, som: 'grave' }, { em: 780, som: 'derrapa' }, { em: 1500, som: 'buzina' }, { em: 2300, som: 'buzina' }, { em: 3060, som: 'derrapa' }],
    },
    {
      // De todo lado e do ceu. Depois a pilha fica quieta, sem som nenhum, e so entao explode.
      dura: 2300,
      fundo: 0x0c0a1c,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/rua', foco: 1, zoom: [1.02, 1.02] },
        { tipo: 'adversaria', pose: 'apanha', x: [0.5, 0.5], y: [0.86, 0.86], zoom: [0.4, 0.4], amassaEm: 0.1 },
        { tipo: 'chuva', cai: 'taxi', x: [0.5, 0.5], y: [0.92, 0.92], zoom: [0.23, 0.23] },
        { tipo: 'clima', clima: 'chuva' },
      ],
      camera: { zoom: [1.4, 1], em: [0.5, 0.9], curva: 'bate' },
      silencio: [1640, 650],
      sons: [{ em: 0, som: 'buzina' }, { em: 230, som: 'pancada' }, { em: 390, som: 'queda' }, { em: 530, som: 'pancada' }, { em: 690, som: 'queda' }, { em: 805, som: 'pancada' }, { em: 966, som: 'queda' }, { em: 1060, som: 'pancada' }, { em: 1220, som: 'queda' }, { em: 1380, som: 'pancada' }],
    },
    {
      dura: 1900,
      fundo: 0x0c0a1c,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/rua', foco: 1, zoom: [1.02, 1.02] },
        { tipo: 'explosao', x: [0.5, 0.5], y: [0.97, 0.97], zoom: [1.35, 1.35] },
        { tipo: 'clima', clima: 'faiscas' },
      ],
      camera: { zoom: [1.3, 1], em: [0.5, 0.8], giro: [0.05, 0], curva: 'bate' },
      veu: { cor: 0xffb83f, alfa: [0.4, 0] },
      tremor: [46, 0],
      sons: [{ em: 0, som: 'explode' }, { em: 10, som: 'grave' }],
      titulo: 'BUM!',
    },
  ],
};
