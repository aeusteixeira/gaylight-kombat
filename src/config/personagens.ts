// Tudo que define cada personagem mora aqui: atributos, golpes e jeito de se mexer.
// Tempos em quadros de 1/60 s. Distancias em pixels de uma tela com 720 de altura.

import type { IdDaCena } from './cenas';
import type { Som } from '../som/som';

export type Botao = 'soco' | 'chute';
/** Tudo que se aperta. esp1, esp2 e esp3 sao os golpes especiais, na ordem da lista da personagem. */
export type Acao = Botao | 'pulo' | 'correE' | 'correD' | 'esp1' | 'esp2' | 'esp3' | 'mana1' | 'mana2';
export type Material = 'folha' | 'cachaca' | 'glitter' | 'pixel';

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
  sangra?: number; // gotas a mais, alem das do golpe forte
}

interface EspecialBase {
  nome: string; // o que aparece no botao
  efeito: string; // nome da folha do efeito: <efeito>.png
  pose: 'especial' | 'vitoria' | 'conjura' | 'navalha';
  impacto: number; // quadro da pose em que o golpe sai, contando do 0
  preparo: number;
  retorno: number;
  recarga: number; // espera ate poder usar de novo
  naoRepete?: boolean; // so volta depois de usar outro golpe
  som: 'sopro' | 'maraca' | 'raiz' | 'arremesso' | 'megafone' | 'cadeiras' | 'papel' | 'tiro' | 'trava' | 'corte';
  fala?: string | string[]; // o que ela grita ao soltar; com varias, sorteia
}
export type Especial = EspecialBase & (
  /** altura baixa corre rente ao chao.
   *  gira: voltas por quadro. dura: quadros ate sumir (sem isto, atravessa a tela). fumaca: deixa rastro. */
  | { tipo: 'projetil'; velocidade: number; golpe: Golpe; gira?: number; dura?: number; fumaca?: boolean; altura?: number; tamanho?: number }
  | { tipo: 'cura'; cura: number; duracao: number }
  /** presa e escapou: o que a outra grita. resposta: o que ela diz com a outra presa.
   *  remarca: chance (0 a 1) de soltar antes e deixar a outra desanimada, lenta por um segundo. */
  | { tipo: 'prisao'; prende: number; tamanho: number; presa: string[]; escapou: string[]; resposta?: string; remarca?: number }
);

/** Golpe de cinema: gasta mana e so roda a cena se acertar. Errou, perde metade do custo. */
export interface GolpeDeMana {
  nome: string;
  custo: number; // a barra vai de 0 a 100: 50 = nivel 1, 100 = nivel 2
  /** Como ela avanca: pose e quadros do preparo, do avanco e do erro. */
  pose: 'especial' | 'conjura' | 'vitoria';
  quadros: [number, number, number];
  /** Volta da cena: espirra e cai; abracada nos joelhos e depois com os controles lentos; bebada, com os
   *  controles trocados; esmagada pelo carimbo (ou pelo caminhao: amassa), tonta e cai; surda, respondendo HA? e cai;
   *  ou cai do ceu tostada, soltando fumaca. */
  depois: 'espirra' | 'viaja' | 'inverte' | 'carimba' | 'surda' | 'amassa' | 'torra';
  icone: 'olho' | 'xicara' | 'copo' | 'carimbo' | 'microfone' | 'lixeira' | 'trem'; // desenho do botao
  som?: Som; // ao avancar; sem isto, maraca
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
  /** Nivel 1 e nivel 2 da barra. Pode ter um so. */
  mana?: GolpeDeMana[];
  /** Cena de finalizacao, quando a outra fica zonza sem vida. */
  fatality?: IdDaCena;
  /** O que ela deixa no lugar da outra depois da fatality. Sem isto, o vaso. */
  lembranca?: 'lixeira';
  /** Fala isto ao entrar. Desce flutuando; com `joga`, ja esta la, de olho no videogame. */
  entrada?: string;
  joga?: boolean;
  /** Solta de vez em quando, quando leva ou acerta golpe forte: [ela, resposta da outra, ela de novo].
   *  PIIII toca a censura. bichinho: aparece tapando os olhos quando a frase acaba em reticencias. */
  tiradas?: { leva: [string, string?, string?][]; acerta: [string, string?, string?][]; bichinho?: string };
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
    rosto: { x: 0.2, y: 0.45, topo: { x: 0.5, y: 0.08 } },
    silhueta: { saia: true },
    soco: { dano: 4, preparo: 3, ativo: 3, retorno: 10, alcance: 185, avanco: 9, empurrao: 7, pausa: 3, travado: 17 },
    socoFinal: { dano: 8, preparo: 5, retorno: 20, avanco: 13, empurrao: 20, pausa: 8, travado: 22 },
    chute: { dano: 9, preparo: 7, ativo: 4, retorno: 17, alcance: 245, avanco: 7, empurrao: 17, pausa: 6, travado: 24 },
    especiais: [
      {
        nome: 'ONÇA', tipo: 'projetil', efeito: 'onca', pose: 'especial', impacto: 3, som: 'sopro',
        preparo: 22, retorno: 20, recarga: 240, velocidade: 15, fumaca: true,
        golpe: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 18, pausa: 10, travado: 28 },
      },
      {
        nome: 'FUMAÇA', tipo: 'cura', efeito: 'fumaca', pose: 'vitoria', impacto: 2, som: 'maraca',
        preparo: 18, retorno: 10, recarga: 900, cura: 16, duracao: 240,
      },
      {
        nome: 'CIPÓ', tipo: 'prisao', efeito: 'cipo', pose: 'conjura', impacto: 2, som: 'raiz',
        preparo: 16, retorno: 14, recarga: 360, naoRepete: true, prende: 90, tamanho: 0.66,
        presa: ['ME SOLTA!', 'OXE!', 'QUE MATO É ESSE?', 'TÔ PLANTADA!'], escapou: ['AQUI, Ó!', 'ERROU!', 'SAI, MATO!'],
      },
    ],
    fatality: 'virou-planta',
    entrada: 'CHEGOU QUEM TAVA FALTANDO.',
    vitoria: { fala: 'A MATA AGRADECE.', bichos: 'mata' },
    mana: [
      {
        nome: 'CHÁ', cena: 'o-cha', custo: 50, pose: 'conjura', quadros: [1, 2, 3], depois: 'viaja', icone: 'xicara',
        falas: { ela: 'EU ENTENDI TUDO', eu: 'BEBEU PORQUE QUIS' }, errou: ['DERRAMOU!', 'ESFRIOU!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 175, avanco: 17, dano: 18,
      },
      {
        nome: 'FORÇA', cena: 'forca-do-rape', custo: 100, pose: 'especial', quadros: [2, 1, 4], depois: 'espirra', icone: 'olho',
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
    especiais: [
      {
        nome: 'CHINELO', tipo: 'projetil', efeito: 'chinelo', pose: 'especial', impacto: 3, som: 'arremesso',
        preparo: 18, retorno: 16, recarga: 170, velocidade: 21, gira: 0.07, altura: 235, tamanho: 0.58,
        golpe: { dano: 8, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 10, pausa: 6, travado: 24 },
      },
      {
        // Curto e nao machuca tanto, mas joga longe: tira a outra de cima dela.
        nome: 'MEGAFONE', tipo: 'projetil', efeito: 'megafone', pose: 'conjura', impacto: 2, som: 'megafone', fala: 'QUESTÃO DE ORDEM!',
        preparo: 20, retorno: 22, recarga: 300, velocidade: 12, dura: 20, altura: 235,
        golpe: { dano: 10, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 34, pausa: 9, travado: 30 },
      },
      {
        nome: 'QUÓRUM', tipo: 'prisao', efeito: 'assembleia', pose: 'conjura', impacto: 2, som: 'cadeiras', fala: 'PRECISO DE QUÓRUM!',
        preparo: 18, retorno: 16, recarga: 400, naoRepete: true, prende: 85, tamanho: 1.2,
        presa: ['TEM ATA DISSO?', 'QUEM CONVOCOU?', 'EU SÓ VIM COMER!', 'ISSO DEMORA?'], escapou: ['NÃO DEU QUÓRUM!', 'TÔ DE SAÍDA!', 'VOTO CONTRA!'],
      },
    ],
    mana: [
      {
        nome: 'SAIDEIRA', cena: 'a-saideira', custo: 50, pose: 'vitoria', quadros: [0, 0, 3], depois: 'inverte', icone: 'copo', som: 'copo',
        falas: { ela: 'EU TÔ ÓTIMA!', eu: 'EU TAMBÉM.' }, errou: ['DERRAMOU!', 'MAIS PRA MIM!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 18,
      },
      {
        nome: 'ASSEMBLEIA', cena: 'assembleia-permanente', custo: 100, pose: 'conjura', quadros: [1, 3, 4], depois: 'carimba', icone: 'carimbo', som: 'megafone',
        errou: ['ADIADA!', 'SEM QUÓRUM!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 32,
      },
    ],
  },
  papareli: {
    id: 'papareli',
    nome: 'PAPARELI',
    altura: 335,
    largura: 118,
    vida: 100,
    velocidade: 6.4,
    flutua: 0,
    balanco: 0.014,
    material: 'glitter',
    cor: 0xff3fa4,
    // Duplo sentido so nas entrelinhas: a frase e inocente, quem completa e quem ouviu (docs/LORE.md).
    tiradas: {
      leva: [['UI! QUER DIZER, AI!'], ['HMMM...', 'HMMM O QUÊ?'], ['VAMOS PROBLEMATIZAR ISSO?'], ['NOSSA, NEM ME CHAMOU PRA JANTAR.']],
      acerta: [['EU NÃO FALEI NADA.', 'MAS PENSOU!'], ['VOCÊ QUE LEVOU PRA ESSE LADO.', 'QUE LADO?!'], ['CALMA, É SÓ O LEQUE.', 'AH... O LEQUE.'], ['GOSTOU? É PILATES.'],
        ['ADORO UMA PIIII BEM QUENTINHA.', 'QUÊ?!', 'SOPA, GENTE. SOPA.'], ['ME EMPRESTA SUA PIIII?', 'MINHA O QUÊ?!', 'FURADEIRA!'], ['VOCÊ NEM SABE ONDE EU...', 'NÃO QUERO SABER!', 'ESTACIONEI.']],
      bichinho: 'objetos/bichinho',
    },
    nariz: { x: 62, y: 250 },
    silhueta: {},
    soco: { dano: 5, preparo: 4, ativo: 3, retorno: 11, alcance: 225, avanco: 9, empurrao: 8, pausa: 4, travado: 18 },
    socoFinal: { dano: 9, preparo: 6, retorno: 21, avanco: 13, empurrao: 22, pausa: 9, travado: 23 },
    chute: { dano: 10, preparo: 8, ativo: 4, retorno: 18, alcance: 245, avanco: 8, empurrao: 20, pausa: 7, travado: 24 },
    especiais: [
      {
        // Prevencao com orgulho: o que acerta e o glitter, nunca o remedio (ver docs/LORE.md).
        nome: 'PrEP', tipo: 'projetil', efeito: 'prep', pose: 'especial', impacto: 3, som: 'arremesso', fala: 'JÁ SE PREVENIU HOJE?',
        preparo: 18, retorno: 16, recarga: 170, velocidade: 19, gira: 0.05, altura: 235, tamanho: 0.5,
        golpe: { dano: 8, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 14, pausa: 7, travado: 24 },
      },
      {
        nome: 'AGENDA', tipo: 'prisao', efeito: 'agenda', pose: 'conjura', impacto: 2, som: 'papel', fala: 'DEIXA EU VER MINHA AGENDA...',
        preparo: 18, retorno: 16, recarga: 400, naoRepete: true, prende: 90, tamanho: 1.05,
        presa: ['PODE SER QUINTA?', 'E DE MANHÃ?', 'É SÓ UM CAFÉ!', 'SÁBADO?'], escapou: ['TAMBÉM TÔ SEM AGENDA!', 'DEIXA PRA LÁ!', 'EU TE LIGO!'],
        resposta: 'TENHO UMA QUARTA, DAQUI A 2 MESES.', remarca: 0.2,
      },
    ],
    mana: [
      {
        nome: 'DISCURSO', cena: 'lugar-de-fala', custo: 100, pose: 'vitoria', quadros: [0, 2, 1], depois: 'surda', icone: 'microfone', som: 'megafone',
        falas: { ela: 'HÃ?', eu: 'QUER QUE EU REPITA?' }, errou: ['TÁ SEM SOM!', 'VOLTO JÁ!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 32,
      },
    ],
  },
  leo: {
    id: 'leo',
    nome: 'LÉO',
    altura: 345,
    largura: 122,
    vida: 100,
    velocidade: 6.6,
    flutua: 0,
    balanco: 0.02,
    material: 'pixel',
    cor: 0xff7ab8,
    tiradas: {
      leva: [['ISSO FOI LAG!', 'FOI NADA!'], ['SUA PIRANHA!', 'APRENDI CONTIGO!'], ['BATE FRACO, VAGABUNDA!'], ['SEU LIXO!', 'BOM DIA PRA VOCÊ TAMBÉM!'], ['MEU CONTROLE TÁ RUIM!'], ['CUIDADO COM MEU BALDE!', 'MAS TÁ VAZIO!', 'TÁ HÁ TRÊS DIAS!']],
      acerta: [['LIXO!'], ['VAGABUNDA!', 'EU TRABALHO!', 'NÃO PARECE!'], ['PIRANHA!', 'COM ORGULHO!'], ['PROSTITUTA!', 'QUEM TE CONTOU?'], ['LEVANTA, VAGABUNDA!', 'TÔ DESCANSANDO!'], ['TE AMO, LIXO!', 'TAMBÉM, PIRANHA!'], ['DESINSTALA, LIXO!', 'EU MORO AQUI!'], ['VAI NO MODO FÁCIL!', 'TEM MODO FÁCIL?'], ['ESFRIA A CABEÇA!', 'COM QUE ÁGUA?'], ['TÁ SUANDO POR QUÊ?', 'TÁ 43 GRAUS!', 'E É DE NOITE!']],
    },
    nariz: { x: 50, y: 262 },
    silhueta: {},
    soco: { dano: 5, preparo: 3, ativo: 3, retorno: 10, alcance: 215, avanco: 12, empurrao: 9, pausa: 4, travado: 17 },
    socoFinal: { dano: 10, preparo: 6, retorno: 22, avanco: 16, empurrao: 24, pausa: 9, travado: 23 },
    chute: { dano: 10, preparo: 8, ativo: 4, retorno: 19, alcance: 245, avanco: 11, empurrao: 21, pausa: 7, travado: 24 },
    especiais: [
      {
        nome: '38', tipo: 'projetil', efeito: 'tiro', pose: 'especial', impacto: 3, som: 'tiro', fala: ['PERDEU, PIRANHA!', 'PERDEU, LIXO!', 'TOMA, VAGABUNDA!'],
        preparo: 20, retorno: 22, recarga: 210, velocidade: 34, altura: 252, tamanho: 0.42,
        golpe: { dano: 9, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 16, pausa: 9, travado: 24, sangra: 10 },
      },
      {
        nome: 'TRAVOU', tipo: 'prisao', efeito: 'trava', pose: 'conjura', impacto: 2, som: 'trava', fala: ['TRAVOU, FOI?', 'TRAVOU, PIRANHA?'],
        preparo: 17, retorno: 16, recarga: 400, naoRepete: true, prende: 85, tamanho: 1.1,
        presa: ['CARREGANDO...', 'CAIU A INTERNET!', 'TÔ EM 1%!', 'NÃO SALVEI!'], escapou: ['AQUI É FIBRA!', 'PING BAIXO!', 'TÔ NO CABO!'],
        resposta: 'É A TUA INTERNET, LIXO.',
      },
      {
        // So de perto: a lamina some depois de um palmo.
        nome: 'NAVALHA', tipo: 'projetil', efeito: 'corte', pose: 'navalha', impacto: 3, som: 'corte', fala: ['TAVA NA LÍNGUA!', 'VEM, PIRANHA!'],
        preparo: 18, retorno: 18, recarga: 230, velocidade: 14, dura: 8, altura: 225, tamanho: 0.8,
        golpe: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 15, pausa: 10, travado: 27, sangra: 22 },
      },
    ],
    mana: [
      {
        nome: 'LIXO!', cena: 'lixo', custo: 50, pose: 'conjura', quadros: [1, 2, 0], depois: 'amassa', icone: 'lixeira', som: 'arremesso',
        falas: { ela: 'EU SOU RECICLÁVEL!', eu: 'NEM ISSO.' }, errou: ['VOLTA AQUI, VAGABUNDA!', 'O CAMINHÃO PASSOU!'],
        preparo: 13, ativo: 14, retorno: 26, alcance: 170, avanco: 19, dano: 22,
      },
      {
        nome: 'JAPERI', cena: 'ramal-japeri', custo: 100, pose: 'conjura', quadros: [1, 2, 0], depois: 'torra', icone: 'trem', som: 'buzina',
        falas: { ela: 'TEM ÁGUA?', eu: 'SÓ QUINTA, PIRANHA.' }, errou: ['PERDEU O TREM!', 'O PRÓXIMO É EM 40 MIN!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 18, dano: 34,
      },
    ],
    fatality: 'apagar-lixo',
    lembranca: 'lixeira',
    entrada: 'PERAÍ, NÃO DÁ PRA PAUSAR.',
    joga: true,
    vitoria: { fala: 'EU NEM QUERIA BRIGAR. ERA O CALOR.' },
  },
} satisfies Record<string, Personagem>;
