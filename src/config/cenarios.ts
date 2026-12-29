// Onde a luta acontece. Cenario novo: imagem em assets/cenas/fundos/<id>.png, plateia (4 desenhos em fundo
// liso) em assets/cenas/plateia/<id>.png e um item aqui. O bar e desenhado por codigo, nao tem arquivo.

export interface Cenario {
  nome: string;
  /** De quem e a casa: ja vem marcado quando ela e escolhida. */
  casa?: string;
  /** Altura em que o piso comeca, em fracao da imagem. */
  piso?: number;
  /** Quem assiste: base do desenho na tela, altura e onde fica cada uma. */
  plateia: { y: number; altura: number; x: number[] };
  /** O que se mexe sozinho e reage aos golpes fortes. */
  vivo?: 'mata' | 'bandejao' | 'camarim' | 'calcadao';
  /** Letreiros das lojas (x e y em fracao da imagem) e o que o locutor da porta grita nos golpes fortes. */
  lojas?: { x: number; y: number; tam: number; cor: string; nome: string }[];
  locutor?: string[];
}

export const CENARIOS = {
  bar: { nome: 'BAR DO BABADO', casa: 'velha', plateia: { y: 352, altura: 0, x: [-215, 60, 205] } },
  mata: { nome: 'TERREIRO NA MATA', casa: 'matilda', piso: 0.64, vivo: 'mata', plateia: { y: 526, altura: 128, x: [-470, -55, 130, 330] } },
  bandejao: { nome: 'BANDEJÃO DA FEDERAL', piso: 0.705, vivo: 'bandejao', plateia: { y: 384, altura: 138, x: [-390, -130, 130, 390] } },
  camarim: { nome: 'CAMARIM DE ESPELHOS', casa: 'papareli', piso: 0.705, vivo: 'camarim', plateia: { y: 528, altura: 205, x: [-450, -160, 160, 450] } },
  calcadao: {
    nome: 'CALÇADÃO DE NOVA IGUAÇU', casa: 'leo', piso: 0.705, vivo: 'calcadao', plateia: { y: 528, altura: 195, x: [-450, -160, 160, 450] },
    lojas: [
      { x: 0.112, y: 0.364, tam: 20, cor: '#c8102e', nome: 'MOCHILA & CIA' },
      { x: 0.295, y: 0.376, tam: 22, cor: '#ffe14a', nome: 'TUDO A 10' },
      { x: 0.711, y: 0.38, tam: 18, cor: '#ffffff', nome: 'MODA BABADO' },
      { x: 0.932, y: 0.368, tam: 20, cor: '#ffe14a', nome: 'R$ 1,99' },
    ],
    locutor: ['PODE ENTRAR, FREGUESA!', 'BARRACO EM PROMOÇÃO!', 'TAPA HOJE É DOIS POR UM!', 'APANHOU? TEMOS BAND-AID!', 'PARCELA A SURRA EM 10X!'],
  },
} satisfies Record<string, Cenario>;

export type IdDoCenario = keyof typeof CENARIOS;
export const casaDe = (id: string): IdDoCenario => (Object.keys(CENARIOS) as IdDoCenario[]).find((c) => (CENARIOS[c] as Cenario).casa === id) ?? 'bar';
