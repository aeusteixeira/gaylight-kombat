// Botoes de regulagem do jogo inteiro. Quer mais tremor ou mais camera lenta? E aqui.
export const TELA = { altura: 720, larguraMin: 1280, larguraMax: 1600 };
export const CHAO = 598;
/** Segundos do versus, e quanto entra a mais se der empate. */
/** Melhor de tres: quem leva `vence` rounds ganha a luta. `respiro`: ms da comemoracao entre um round e outro. */
export const ROUNDS = { vence: 2, respiro: 2300 };
export const TEMPO = { luta: 90, empate: 15, aperta: 10 };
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

/** O que deixa a luta solta. Tempos em quadros. */
export const FLUIDEZ = {
  soltaPernas: 0.45, // parte do retorno em que ja da para andar, defender ou pular
  soltaBraco: 0.75, // parte do retorno em que ja da para bater de novo, mesmo errando
  corre: { dura: 12, velocidade: 17, bateEm: 4 }, // dois toques para a frente
  recua: { dura: 13, velocidade: 14, bateEm: 9 }, // dois toques para tras
  doisToques: 240, // ms entre um toque e outro
  forte: 15, // empurrao a partir do qual o golpe conta como forte
};

/** Rasteira: quanto a outra fica no chao e a folga depois de levantar, em quadros. */
export const RASTEIRA = { noChao: 58, salva: 24 };

/** Golpe no ar: muda so isto em relacao ao golpe do chao. */
export const AEREO = { preparo: 3, ativo: 14, avanco: 0, travadoMais: 6, empurrao: { soco: 6, chute: 10 } };

/** Contra combo infinito: cada acerto seguido tira menos, e o ultimo joga longe. */
export const COMBO = { perde: 0.12, minimo: 0.4, limite: 7, empurrao: 34, salva: 34, salvaZonza: 45 };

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

/** Depois da Saideira: quanto cambaleia, quando cada uma fala, e por quanto tempo os controles ficam trocados. */
/** AGENDA LOTADA, em quadros desde que ela prendeu: os 4 carimbos, a agenda fecha e cospe. */
export const LOTADA = { carimba: [6, 17, 28, 39], fecha: 54, cospe: 78 };
/** Depois da cabecada do TROPECAO, em quadros: confere o copo, da o gole e volta a lutar. */
export const GOLE = { bebe: 12, fim: 32 };
export const BEBADA = { dura: 84, falaEla: 6, falaEu: 46, invertida: 180 };

/** Depois da Assembleia Permanente: esmagada, desamassa, fica tonta e cai. */
export const TORRADA = { alto: 760, ela: 62, eu: 104, cai: 150 }; // cai do ceu, fumega, pede agua e desaba
export const SURDA = { ela: 8, eu: 44, denovo: 82, cai: 118, dura: 260 }; // dura: quadros ate as orelhas voltarem
export const CARIMBADA = { solta: 44, cai: 84 };

/** Sem vida e de pe: quadros para escolher a fatality antes de ela cair sozinha. */
export const ZONZA = 330;

/** Quem chega cambaleando: ate que quadro vem andando. Atras do leque: quando espia. */
export const CHEGADA = { anda: 112, espia: 62, bate: 70 };

/** Entrada, em quadros: desce flutuando, abre um olho, fala, e a outra chega andando. */
export const ENTRADA = { desce: 95, olho: 108, fala: 126, vez: 78, fecha: 212, outra: 132, fim: 236, alto: 640 };

export const IMPACTO = {
  tremorFraco: 5,
  tremorForte: 15,
  zoomForte: 0.035,
  lentidaoFinal: 0.18, // velocidade do jogo no ultimo golpe
  duracaoFinal: 1300, // ms
  duracaoDecide: 2100, // ms, no golpe que ganha a luta
  closeFinal: 1.5, // quanto a camera fecha em quem perdeu
  torto: 0.012, // inclinacao da camera no golpe forte e no combo, em radianos
  tranco: 14, // empurrao da camera no golpe forte, em pixels
  chegaPerto: 0.11, // zoom com as duas encostadas
  mergulho: 250, // ms da camera entrando em quem solta o especial
};

/** Sangue de desenho, em quadradinhos. Para um jogo sem sangue, zere tudo. */
export const SANGUE = { forte: 9, final: 45, poca: 1 };

export const GRITOS = {
  fraco: ['PÁ!', 'TÓIN!', 'PLAF!', 'TOMA!'],
  forte: ['VRAAAU!', 'POU!', 'SEGURA!', 'LACROU!', 'RECEBA!'],
  defesa: ['NEM VEM', 'HOJE NÃO', 'SAI FORA'],
  espirro: ['ATCHIM!', 'AAATCHIM!', 'ATCHIIIIM!'],
  interrompida: ['APAGOU!', 'CORTOU A CURA!'],
};
