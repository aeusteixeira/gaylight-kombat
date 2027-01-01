// Onde a luta acontece. Cenario novo: a cena inteira em assets/cenas/fundos/<id>.png (vira a miniatura), as duas
// camadas em assets/cenas/mapas/<id>-longe.png e <id>-meio.png (esta com fundo transparente), a plateia (4 desenhos
// em fundo liso) em assets/cenas/plateia/<id>.png e um item aqui.

export interface Cenario {
  nome: string;
  /** Uma linha na tela de escolha. */
  sobre: string;
  /** De quem e a casa: ja vem marcado quando ela e escolhida. */
  casa?: string;
  /** Altura em que o piso comeca, em fracao da imagem. */
  piso?: number;
  /** Quem assiste: base do desenho na tela, altura e onde fica cada uma. */
  plateia: { y: number; altura: number; x: number[] };
  /** O que se mexe sozinho e reage aos golpes fortes. */
  vivo?: 'bar' | 'mata' | 'bearbie' | 'calcadao' | 'ovo' | 'sede' | 'sinuca';
  /** O que quebra quando alguem cai em cima, leva um golpe forte do lado ou o dedo toca: casa em pecas/quebra. */
  quebra: { casa: number; x: number; altura: number; grito: string; folha?: string; /** Meio segundo depois de quebrar, vira esta casa. */ depois?: number; /** Inteiro, balanca entre a casa dele e esta. */ par?: number }[];
  /** O que passa na frente da camera, embaixo: casas em pecas/frente. */
  frente: number[];
  frenteDe?: string; // outra folha, em vez de pecas/frente
  /** Na tela de escolha entra tambem mapas/<id>-gente: quem mora no lugar, parado. */
  vitrine?: boolean;
  /** Letreiros das lojas (x e y em fracao da imagem) e o que o locutor da porta grita nos golpes fortes. */
  lojas?: { x: number; y: number; tam: number; cor: string; nome: string }[];
  locutor?: string[];
  /** Letreiro do lugar, escrito por codigo: onde ele fica na imagem inteira. Na luta desce uma copia (placas/<id>), porque o alto da imagem nao aparece. */
  placa?: { nome: string; cor: string; x: number; y: number; tam: number };
  manchetes?: string[];
  /** Gente passando la no fundo, por tras das lojas: folha pecas/gente, uma pessoa por linha, 4 passos. */
  passantes?: number;
}

const CAIXA_DE_SOM = { casa: 14, altura: 215, grito: 'CALOU A MÚSICA!' };

export const CENARIOS = {
  bar: {
    nome: 'BAR DO BABADO', sobre: 'Fiado só amanhã. Barraco, hoje mesmo.', casa: 'velha', piso: 0.742, vivo: 'bar', plateia: { y: 526, altura: 190, x: [-330, -120, 120, 330] },
    placa: { nome: 'BAR DO BABADO', cor: '#ff4d8d', x: 0.5, y: 0.095, tam: 23 },
    quebra: [{ casa: 0, x: -625, altura: 190, grito: 'BOTA NA CONTA!' }, { ...CAIXA_DE_SOM, x: 640 }], frente: [0, 1],
  },
  mata: { nome: 'TERREIRO NA MATA', sobre: 'Fogueira, vagalume e uma onça lá longe.', casa: 'matilda', quebra: [{ casa: 2, x: -625, altura: 215, grito: 'O TAMBOR NÃO!' }, { ...CAIXA_DE_SOM, x: 640 }], frente: [2, 3], piso: 0.64, vivo: 'mata', plateia: { y: 526, altura: 128, x: [-470, -55, 130, 330] } },
  bearbie: {
    nome: 'BEARBIE', sobre: 'Quem não é urso, abraça um.', casa: 'papareli', piso: 0.705, vivo: 'bearbie', vitrine: true, plateia: { y: 528, altura: 205, x: [] }, // a pista e do src/arte/bearbie.ts
    quebra: [{ folha: 'bearbie-coisas', casa: 0, x: 632, altura: 262, grito: 'ERA DE TRÊS ANDARES!' }, { folha: 'bearbie-turma', casa: 9, par: 8, depois: 11, x: -676, altura: 262, grito: 'FOI ALONGAMENTO.' }],
    frente: [12, 13, 14, 15], frenteDe: 'bearbie-coisas',
  },
  calcadao: {
    nome: 'CALÇADÃO DE NOVA IGUAÇU', sobre: '43 graus na sombra e subindo a cada pancada.', casa: 'leo', quebra: [{ casa: 8, x: 625, altura: 230, grito: 'QUEBROU, PAGOU!' }, { ...CAIXA_DE_SOM, x: -640 }], frente: [8, 9], piso: 0.705, vivo: 'calcadao', plateia: { y: 528, altura: 195, x: [-450, -160, 160, 450] },
    lojas: [
      { x: 0.112, y: 0.364, tam: 20, cor: '#c8102e', nome: 'MOCHILA & CIA' },
      { x: 0.295, y: 0.376, tam: 22, cor: '#ffe14a', nome: 'TUDO A 10' },
      { x: 0.711, y: 0.38, tam: 18, cor: '#ffffff', nome: 'MODA BABADO' },
      { x: 0.932, y: 0.368, tam: 20, cor: '#ffe14a', nome: 'R$ 1,99' },
    ],
    passantes: 14,
    locutor: ['PODE ENTRAR, FREGUESA!', 'BARRACO EM PROMOÇÃO!', 'TAPA HOJE É DOIS POR UM!', 'APANHOU? TEMOS BAND-AID!', 'PARCELA A SURRA EM 10X!'],
  },
  ovo: {
    nome: 'OVO MEXIDO TV', sobre: 'A notícia já chega mexida. E ao vivo.', casa: 'pepe', piso: 0.705, vivo: 'ovo', plateia: { y: 528, altura: 175, x: [-330, -120, 120, 330] },
    quebra: [{ casa: 4, x: 625, altura: 250, grito: 'ERA EDIÇÃO LIMITADA!' }, { ...CAIXA_DE_SOM, x: -640 }], frente: [4, 5],
    // Uma por golpe forte, no telao. Ate 3 linhas de 16 letras.
    manchetes: ['URGENTE:\nLEVOU UM TAPA\nAO VIVO', 'SPOILER:\nELA VAI\nAPANHAR', 'EXCLUSIVO:\nDOEU ATÉ\nEM CASA', 'CRÍTICA:\nSOCO NOTA 10,\nROTEIRO 2', 'CONFIRMADO:\nVEM AÍ TAPA 2,\nA MISSÃO', 'ENQUETE:\nMERECEU?\n69% SIM', 'TEORIA DE FÃ:\nELA JÁ TAVA\nCAÍDA'],
  },
  sede: {
    nome: 'SEDE DO 69 TÁXI', sobre: 'Tudo limpo, tudo pago. Avalia com cinco estrelas!', casa: 'soriri', piso: 0.761, vivo: 'sede', plateia: { y: 528, altura: 175, x: [-330, -120, 120, 330] },
    placa: { nome: '69 TÁXI', cor: '#1a1020', x: 0.5, y: 0.198, tam: 38 },
    quebra: [{ casa: 12, x: -625, altura: 235, grito: 'O BOLO, NÃO!' }, { casa: 10, x: 630, altura: 215, grito: 'DESCULPA, PNEU!' }], frente: [10, 11],
  },
  sinuca: {
    nome: 'SALÃO & SINUCA MAUÁ', sobre: 'Corta, escova e mata no canto. O trem passa atrás.', casa: 'augusto', piso: 0.705, vivo: 'sinuca', plateia: { y: 528, altura: 185, x: [-330, -120, 120, 330] },
    placa: { nome: 'SALÃO & SINUCA', cor: '#7affd8', x: 0.5, y: 0.12, tam: 24 },
    quebra: [{ casa: 0, x: 625, altura: 190, grito: 'QUEM VAI PAGAR A FICHA?' }, { ...CAIXA_DE_SOM, x: -640 }], frente: [7, 0],
  },
} satisfies Record<string, Cenario>;

export type IdDoCenario = keyof typeof CENARIOS;
export const casaDe = (id: string): IdDoCenario => (Object.keys(CENARIOS) as IdDoCenario[]).find((c) => (CENARIOS[c] as Cenario).casa === id) ?? 'bar';
