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

/** Passa o cartao do pai, os cofres surgem no ceu em nuvens de fumaca, caem todos juntos e abrem. Um chega atrasado. */
export const CHUVA_DE_COFRES: Cena = {
  id: 'chuva-de-cofres',
  faixa: 36,
  texto: { cor: '#ffd23f', contorno: '#3a1408' },
  planos: [
    {
      dura: 1200,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/passa-fundo', zoom: [1.14, 1.05] },
        { tipo: 'imagem', imagem: 'soriri/passa-frente', peca: [0.5, 1], zoom: [0.98, 1.08] },
        { tipo: 'clima', clima: 'faiscas', x: [0.72, 0.72], y: [0.56, 0.56] },
      ],
      camera: { zoom: [1, 1.12], em: [0.6, 0.45], giro: [0, -0.03] },
      veu: { cor: 0x000000, alfa: [0.7, 0] },
      sons: [{ em: 0, som: 'papel' }, { em: 120, som: 'estrela' }],
      texto: 'PASSA TUDO NO DO MEU PAI!',
    },
    {
      dura: 3200,
      fundo: 0x0a4ad0,
      borrao: true,
      camadas: [{ tipo: 'ceu', fase: 'sobe', imagem: 'soriri/ceu' }],
      camera: { giro: [0.04, 0], curva: 'bate' },
      sons: [{ em: 0, som: 'vento' }, { em: 250, som: 'vento' }, { em: 520, som: 'vento' }, { em: 1280, som: 'puf' }, { em: 1632, som: 'puf' }, { em: 1680, som: 'puf' }, { em: 1728, som: 'puf' }, { em: 1984, som: 'puf' }, { em: 2048, som: 'puf' }, { em: 2099, som: 'puf' }, { em: 2150, som: 'puf' }, { em: 2240, som: 'puf' }, { em: 2298, som: 'puf' }, { em: 2355, som: 'puf' }, { em: 2413, som: 'puf' }, { em: 2470, som: 'puf' }, { em: 2528, som: 'puf' }, { em: 2592, som: 'puf' }],
      texto: 'APROVADO!',
    },
    {
      // Um instante parado; ai apontam para baixo e a camera mergulha com eles.
      dura: 1500,
      fundo: 0x0a4ad0,
      camadas: [{ tipo: 'ceu', fase: 'desce', imagem: 'soriri/ceu' }, { tipo: 'clima', clima: 'riscos', alfa: [-0.6, 0.8] }],
      tremor: [0, 14],
      silencio: [0, 380],
      sons: [{ em: 400, som: 'estrela' }, { em: 520, som: 'grave' }, { em: 800, som: 'vento' }, { em: 1100, som: 'vento' }, { em: 1350, som: 'vento' }],
    },
    {
      // Chegam todos juntos; silencio; abrem; e quando parece que acabou, puf, mais um.
      dura: 5400,
      fundo: 0x2a3a5a,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/banco', foco: 1, zoom: [1.02, 1.02] },
        { tipo: 'adversaria', pose: 'parada', x: [0.5, 0.5], y: [0.86, 0.86], zoom: [0.36, 0.36], amassaEm: 0.065 },
        { tipo: 'saraivada' },
        { tipo: 'dinheiro' },
      ],
      camera: { zoom: [1.12, 1], em: [0.5, 0.6] },
      congela: { em: 365, dura: 220 },
      silencio: [1560, 460],
      sons: [{ em: 0, som: 'vento' }, { em: 300, som: 'pancada' }, { em: 360, som: 'explode' }, { em: 450, som: 'queda' }, { em: 555, som: 'pancada' }, { em: 660, som: 'queda' }, { em: 765, som: 'pancada' }, { em: 870, som: 'queda' }, { em: 975, som: 'pancada' }, { em: 1080, som: 'queda' }, { em: 1185, som: 'pancada' }, { em: 1290, som: 'queda' }, { em: 1395, som: 'pancada' }, { em: 2055, som: 'porta' }, { em: 2140, som: 'estrela' }, { em: 2300, som: 'papel' }, { em: 2500, som: 'estrela' }, { em: 2800, som: 'papel' }, { em: 3100, som: 'estrela' }, { em: 4000, som: 'puf' }, { em: 4600, som: 'vento' }, { em: 4752, som: 'pancada' }, { em: 4754, som: 'queda' }],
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
