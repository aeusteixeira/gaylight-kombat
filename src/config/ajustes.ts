// Botoes de regulagem do jogo inteiro. Quer mais tremor ou mais camera lenta? E aqui.
export const TELA = { altura: 720, larguraMin: 1280, larguraMax: 1600 };
export const CHAO = 598;
export const PAREDE = 545; // ate onde da para andar, a partir do meio da tela

export const COMBATE = {
  memoriaDoBotao: 9, // aperto adiantado ainda vale por estes quadros
  danoNaDefesa: 0.15,
  andarParaTras: 0.8,
  atrito: 0.8,
  pulo: 17.5, // forca do pulo
  gravidade: 0.95,
  alturaQueEscapa: 25, // acima disto o cipo nao pega
  alturaQueDesvia: 105, // acima disto soco e chute passam por baixo
};

/** Barra de mana, de 0 a 100. */
export const BARRA = {
  porDanoDado: 1.7,
  porDanoLevado: 1.1,
  naDefesa: 0.4, // quanto disso vale quando o golpe foi defendido
};

/** Depois da Forca do Rape: quadros em que ela espirra e em que desaba. */
export const TONTA = { espirros: [58, 88, 118], cai: 142, levanta: 84 };

/** Depois do Cha: quanto fica abracada nos joelhos, quando cada uma fala e o efeito nos controles. */
export const VIAGEM = { dura: 96, falaEla: 6, falaEu: 50, lerda: 180, ritmo: 0.5, passo: 0.4 };

/** Sem vida e de pe: quadros para escolher a fatality antes de ela cair sozinha. */
export const ZONZA = 330;

/** Entrada flutuando, em quadros: desce, abre um olho, fala, e a outra chega andando. */
export const ENTRADA = { desce: 95, olho: 108, fala: 126, fecha: 212, outra: 132, fim: 236, alto: 640 };

export const IMPACTO = {
  tremorFraco: 5,
  tremorForte: 15,
  zoomForte: 0.035,
  lentidaoFinal: 0.18, // velocidade do jogo no ultimo golpe
  duracaoFinal: 1300, // ms
};

export const GRITOS = {
  fraco: ['PÁ!', 'TÓIN!', 'PLAF!', 'TOMA!'],
  forte: ['VRAAAU!', 'POU!', 'SEGURA!', 'LACROU!', 'RECEBA!'],
  defesa: ['NEM VEM', 'HOJE NÃO', 'SAI FORA'],
  presa: ['ME SOLTA!', 'OXE!', 'QUE MATO É ESSE?', 'TÔ PLANTADA!'],
  escapou: ['AQUI, Ó!', 'ERROU!', 'SAI, MATO!'],
  espirro: ['ATCHIM!', 'AAATCHIM!', 'ATCHIIIIM!'],
  interrompida: ['APAGOU!', 'CORTOU A CURA!'],
};
