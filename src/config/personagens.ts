// Tudo que define cada personagem mora aqui: atributos, golpes e jeito de se mexer.
// Tempos em quadros de 1/60 s. Distancias em pixels de uma tela com 720 de altura.

import type { IdDaCena } from './cenas';

export type Botao = 'soco' | 'chute';
/** Tudo que se aperta. esp1, esp2 e esp3 sao os golpes especiais, na ordem da lista da personagem. */
export type Acao = Botao | 'pulo' | 'correE' | 'correD' | 'esp1' | 'esp2' | 'esp3' | 'mana1' | 'mana2';
export type Material = 'folha' | 'cachaca';

export interface Golpe {
  dano: number;
  preparo: number; // antes de acertar: quanto menor, mais rapido
  ativo: number; // quadros em que o golpe acerta
  retorno: number; // quanto demora para poder agir de novo
  alcance: number;
  avanco: number; // passo a frente que o golpe da
  empurrao: number; // o quanto joga a adversaria para tras
  pausa: number; // congelada do impacto: o "peso" do golpe
  travado: number; // quanto tempo a adversaria fica sentindo
}

interface EspecialBase {
  nome: string; // o que aparece no botao
  efeito: string; // nome da folha do efeito: <efeito>.png
  pose: 'especial' | 'vitoria' | 'conjura';
  impacto: number; // quadro da pose em que o golpe sai, contando do 0
  preparo: number;
  retorno: number;
  recarga: number; // espera ate poder usar de novo
  naoRepete?: boolean; // so volta depois de usar outro golpe
  som: 'sopro' | 'maraca' | 'raiz';
}
export type Especial = EspecialBase & (
  | { tipo: 'projetil'; velocidade: number; golpe: Golpe }
  | { tipo: 'cura'; cura: number; duracao: number }
  | { tipo: 'prisao'; prende: number }
);

/** Golpe de cinema: gasta mana e so roda a cena se acertar. Errou, perde metade do custo. */
export interface GolpeDeMana {
  nome: string;
  custo: number; // a barra vai de 0 a 100: 50 = nivel 1, 100 = nivel 2
  /** Como ela avanca: pose e quadros do preparo, do avanco e do erro. */
  pose: 'especial' | 'conjura';
  quadros: [number, number, number];
  /** Volta da cena espirrando e cai, ou abracada nos joelhos e depois com os controles lentos. */
  depois: 'espirra' | 'viaja';
  falas?: { ela: string; eu: string };
  errou: string[];
  cena: IdDaCena;
  preparo: number;
  ativo: number; // quadros avancando atras dela
  retorno: number; // se errar
  alcance: number;
  avanco: number;
  dano: number;
}

export interface Personagem {
  id: string; // mesmo nome do arquivo em assets/folhas
  nome: string;
  altura: number;
  largura: number; // metade do corpo, para encostar e para apanhar
  vida: number;
  velocidade: number;
  flutua: number; // altura do chao; 0 = pisa no chao
  balanco: number; // o quanto cambaleia parada
  material: Material; // o que voa quando ela apanha
  cor: number;
  /** Ponta do nariz na folha: quanto a frente do meio do corpo e a que altura (corpo = 340). */
  nariz: { x: number; y: number };
  /** Narina na arte de assets/cenas/rostos/<id>.png, em fracao de uma das duas caras. */
  rosto?: { x: number; y: number; topo: { x: number; y: number } }; // topo: onde acaba a cabeca
  /** Centro e raio dos olhos em assets/cenas/olhares/<id>.png, em fracao da imagem (raio: da largura). */
  olhar?: { olhos: [number, number][]; raio: number };
  silhueta: { bobes?: boolean; saia?: boolean };
  soco: Golpe;
  /** Terceiro soco seguido: o que fecha a sequencia. Muda so o que estiver aqui. */
  socoFinal: Partial<Golpe>;
  chute: Golpe;
  especiais?: Especial[];
  /** Nivel 1 e nivel 2 da barra. */
  mana?: [GolpeDeMana, GolpeDeMana];
  /** Cena de finalizacao, quando a outra fica zonza sem vida. */
  fatality?: IdDaCena;
  /** Desce flutuando no comeco da luta e fala isto. */
  entrada?: string;
  /** O que fala quando ganha, e quem vem comemorar (assets/cenas/bichos/<nome>.png). */
  vitoria?: { fala: string; bichos?: string };
}

export const PERSONAGENS = {
  matilda: {
    id: 'matilda',
    nome: 'MATILDA',
    altura: 335,
    largura: 112,
    vida: 100,
    velocidade: 6.2,
    flutua: 26,
    balanco: 0.012,
    material: 'folha',
    cor: 0x7ed957,
    nariz: { x: 34, y: 300 },
    silhueta: { saia: true },
    soco: { dano: 4, preparo: 3, ativo: 3, retorno: 10, alcance: 185, avanco: 9, empurrao: 7, pausa: 3, travado: 17 },
    socoFinal: { dano: 8, preparo: 5, retorno: 20, avanco: 13, empurrao: 20, pausa: 8, travado: 22 },
    chute: { dano: 9, preparo: 7, ativo: 4, retorno: 17, alcance: 245, avanco: 7, empurrao: 17, pausa: 6, travado: 24 },
    especiais: [
      {
        nome: 'ONÇA', tipo: 'projetil', efeito: 'onca', pose: 'especial', impacto: 3, som: 'sopro',
        preparo: 22, retorno: 20, recarga: 240, velocidade: 15,
        golpe: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 18, pausa: 10, travado: 28 },
      },
      {
        nome: 'FUMAÇA', tipo: 'cura', efeito: 'fumaca', pose: 'vitoria', impacto: 2, som: 'maraca',
        preparo: 18, retorno: 10, recarga: 900, cura: 16, duracao: 240,
      },
      {
        nome: 'CIPÓ', tipo: 'prisao', efeito: 'cipo', pose: 'conjura', impacto: 2, som: 'raiz',
        preparo: 16, retorno: 14, recarga: 360, naoRepete: true, prende: 90,
      },
    ],
    fatality: 'virou-planta',
    entrada: 'CHEGOU QUEM TAVA FALTANDO.',
    vitoria: { fala: 'A MATA AGRADECE.', bichos: 'mata' },
    mana: [
      {
        nome: 'CHÁ', cena: 'o-cha', custo: 50, pose: 'conjura', quadros: [1, 2, 3], depois: 'viaja',
        falas: { ela: 'EU ENTENDI TUDO', eu: 'BEBEU PORQUE QUIS' }, errou: ['DERRAMOU!', 'ESFRIOU!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 175, avanco: 17, dano: 18,
      },
      {
        nome: 'FORÇA', cena: 'forca-do-rape', custo: 100, pose: 'especial', quadros: [2, 1, 4], depois: 'espirra',
        errou: ['ERROU O SOPRO!', 'QUASE!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 175, avanco: 17, dano: 32,
      },
    ],
  },
  velha: {
    id: 'velha',
    nome: 'A VELHA',
    altura: 325,
    largura: 98,
    vida: 100,
    velocidade: 5.6,
    flutua: 0,
    balanco: 0.05,
    material: 'cachaca',
    cor: 0xff5fa2,
    nariz: { x: 72, y: 258 },
    rosto: { x: 0.25, y: 0.482, topo: { x: 0.56, y: 0.09 } },
    olhar: { olhos: [[0.261, 0.589], [0.74, 0.589]], raio: 0.108 },
    silhueta: { bobes: true, saia: true },
    soco: { dano: 5, preparo: 4, ativo: 3, retorno: 10, alcance: 180, avanco: 10, empurrao: 7, pausa: 3, travado: 17 },
    socoFinal: { dano: 9, preparo: 6, retorno: 20, avanco: 14, empurrao: 21, pausa: 8, travado: 22 },
    chute: { dano: 9, preparo: 8, ativo: 4, retorno: 17, alcance: 230, avanco: 8, empurrao: 18, pausa: 6, travado: 24 },
  },
} satisfies Record<string, Personagem>;
