// Tudo que define cada personagem mora aqui: atributos, golpes e jeito de se mexer.
// Tempos em quadros de 1/60 s. Distancias em pixels de uma tela com 720 de altura.

import type { IdDaCena } from './cenas';
import type { Musica } from '../som/musicas';
import type { Som } from '../som/som';

export type Botao = 'soco' | 'chute' | 'rasteira';
/** Tudo que se aperta. esp1, esp2 e esp3 sao os golpes especiais, na ordem da lista da personagem. */
export type Acao = Botao | 'pulo' | 'correE' | 'correD' | 'esp1' | 'esp2' | 'esp3' | 'mana1' | 'mana2' | 'forma';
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
  puxa?: number; // em vez de empurrar, traz a outra para perto
  sangra?: number; // gotas a mais, alem das do golpe forte
  derruba?: boolean; // rasteira: quebra a defesa e joga no chao; so o pulo escapa
  joga?: number; // sem defesa, a outra voa para tras nesta velocidade, quica e levanta
  cega?: number; // quadros com os controles trocados, sem enxergar
}

interface EspecialBase {
  nome: string; // o que aparece no botao
  efeito: string; // nome da folha do efeito: <efeito>.png
  pose: 'especial' | 'vitoria' | 'conjura' | 'navalha' | 'bafo' | 'cartao' | 'marmita' | 'pisao' | 'gata' | 'muque' | 'bobe' | 'tropeco' | 'rata' | 'leque' | 'fecha';
  impacto: number; // quadro da pose em que o golpe sai, contando do 0
  preparo: number;
  retorno: number;
  recarga: number; // espera ate poder usar de novo
  naoRepete?: boolean; // so volta depois de usar outro golpe
  som: 'flash' | 'miau' | 'pisao' | 'sopro' | 'maraca' | 'raiz' | 'arremesso' | 'megafone' | 'cadeiras' | 'papel' | 'tiro' | 'trava' | 'corte' | 'solta' | 'bafo' | 'baforada' | 'tacada' | 'ratos' | 'leque';
  fala?: string | string[]; // o que ela grita ao soltar; com varias, sorteia
  icone?: [peca: 'abraco' | 'puxa' | 'vcoisas' | 'ratos' | 'papa', casa: number]; // desenho do botao, quando nao e o efeito
  canto?: string; // gravacao que entra junto: assets/sons/<canto>.mp3
}
export type Especial = EspecialBase & (
  /** altura baixa corre rente ao chao.
   *  gira: voltas por quadro. dura: quadros ate sumir (sem isto, atravessa a tela). fumaca: deixa rastro. */
  | { tipo: 'projetil'; velocidade: number; golpe: Golpe; gira?: number; dura?: number; fumaca?: boolean; altura?: number; tamanho?: number;
    /** bicho: corre pelo chao e, se pegar, gruda na outra por estes quadros, arranhando (4 vezes `arranha`). */
    bicho?: { gruda: number; arranha: number; grito: string[] };
    /** come: vida que ela recupera ao soltar. */
    come?: number;
    /** leque: quantos saem, um atras do outro, cada um com um quadro do efeito. quica: vezes que volta da beirada. */
    leque?: number; quica?: number;
    /** laco: se pegar sem defesa, prende por estes quadros e arrasta a outra ate a frente de quem jogou. */
    laco?: number;
    /** volta: depois destes quadros, ou de acertar, volta para o cabelo de quem jogou. corpo: quem voa e ela mesma, nesta velocidade;
     *  grita `opa` ao tropecar, `bateu` no gole depois de acertar e `errou` se passar direto. */
    volta?: number; corpo?: { opa: string; bateu: string[]; errou: string[] };
    /** bando: em vez de um, uma rataiada pelo chao (pecas/ratos.png), que so o pulo evita. `chama`: o primeiro que aparece;
     *  `ordem`: o grito que solta todos; `ela` e `eu`: o que cada uma diz depois da pancada. */
    bando?: { chama: string; ordem: string; ela: string[]; eu: string[] };
    /** vento: uma rajada em pe no chao (pecas/papa.png) que leva a outra. */
    vento?: true;
    /** pula: vai quicando esta altura. sorteia: um destes a cada vez, com a fala dele, no lugar de efeito e fala. */
    pula?: number; sorteia?: { efeito: string; fala: string }[] }
  /** parede: sobe na frente dele e fica `dura` quadros. Segura `aguenta` golpes da outra, e magia tambem; quem fez chuta,
   *  e ela tomba em cima da outra com `golpe`. Pula por cima quem quiser. */
  | { tipo: 'parede'; dura: number; aguenta: number; golpe: Golpe }
  /** abraco: o urso senta atras dela; quem bater leva `golpe` dele e a cura acaba. */
  | { tipo: 'cura'; cura: number; duracao: number; abraco?: { golpe: Golpe; eu: string; ela: string } }
  /** presa e escapou: o que a outra grita. resposta: o que ela diz com a outra presa.
   *  remarca: chance (0 a 1) de soltar antes e deixar a outra desanimada, lenta por um segundo. */
  | { tipo: 'prisao'; prende: number; tamanho: number; presa: string[]; escapou: string[]; resposta?: string; remarca?: number;
    /** puxa: some no chao, vai por baixo da terra ate a frente de quem prendeu e sai de cabeca para baixo. */
    puxa?: { dano: number; eu: string; ela: string[] };
    /** lota: a agenda gigante cai do ceu e abre debaixo dela, carimba 4 compromissos, fecha com ela dentro e cospe com `golpe`. */
    lota?: { compromissos: string[]; eu: string[]; ela: string[]; golpe: Golpe };
    /** cadeira: em vez de brotar do chao, vem deslizando, e a outra fica sentada nela (assets/cenas/susto/<id>.png). */
    cadeira?: true }
);

/** Golpe de cinema: gasta mana e so roda a cena se acertar. Errou, perde metade do custo. */
export interface GolpeDeMana {
  nome: string;
  custo: number; // a barra vai de 0 a 100: 50 = nivel 1, 100 = nivel 2
  /** Como ela avanca: pose e quadros do preparo, do avanco e do erro. */
  pose: 'especial' | 'conjura' | 'vitoria' | 'danca' | 'ofendida' | 'cartao';
  quadros: [number, number, number];
  /** Volta da cena: espirra e cai; abracada nos joelhos e depois com os controles lentos; bebada ou tonta, com os
   *  controles trocados; esmagada pelo carimbo (ou pelo caminhao: amassa), tonta e cai; surda, respondendo HA? e cai;
   *  cai do ceu tostada, soltando fumaca; ou de pe e morta de cansaco, com os controles lentos (cansa). */
  depois: 'espirra' | 'viaja' | 'inverte' | 'carimba' | 'surda' | 'amassa' | 'torra' | 'cansa';
  icone: 'olho' | 'xicara' | 'copo' | 'carimbo' | 'microfone' | 'lixeira' | 'trem' | 'ingresso' | 'conta' | 'carta' | 'bola' | 'balao' | 'cofre' | 'estrelas' | 'pincel' | 'espelho' | 'cavalo' | 'sino' | 'nuvem' | 'lua' | 'copinho' | 'sol' | 'ninja' | 'mola' | 'caixote' | 'terceiro-olho'; // desenho do botao
  som?: Som; // ao avancar; sem isto, maraca
  falas?: { ela: string; eu: string };
  perdeu?: string; // cena com duelo: o que a outra diz quando ganha
  selo?: string; // carimba: o que fica escrito nela; sem isto, APROVADO
  errou: string[];
  borra?: true; // a outra fica maquiada ate o fim do round: no retrato e soltando po
  cena: IdDaCena;
  preparo: number;
  ativo: number; // quadros avancando atras dela
  retorno: number; // se errar
  alcance: number;
  avanco: number;
  dano: number;
  revida?: number; // se baterem nela enquanto avanca, a cena acontece do mesmo jeito, com este dano
  rouba?: number; // vida que ela ganha quando a cena acaba
}

/** Transformacao: barra cheia, uma vez por luta. A cena roda sem precisar acertar, a luz empurra a outra, e por
 *  um tempo ela bate mais, apanha menos e se cura. A musica vai do comeco da cena ate o fim da forma. */
export interface Forma {
  /** luz: asas e olhos. fumaca: rastro lilas. peca: palco com cortina. laje: fogos e varal de luz. gata: a Niqui Miau gigante atras dela (src/arte/formas.ts). */
  tipo: 'luz' | 'fumaca' | 'peca' | 'laje' | 'gata';
  nome: string;
  cena: IdDaCena;
  musica: Musica;
  dura: number; // quadros transformada
  bate: number; // multiplica o dano que ela da
  leva: number; // e o que ela leva
  cura: number; // no total
  clarao: Golpe;
  falas: { ela: string; eu: string };
  fim?: string; // o que ela diz quando acaba
  passa?: number; // chance (0 a 1) de o golpe atravessar; e a corridinha para a frente reaparece atras da outra
  balde?: number; // dano a mais: cada golpe forte derruba um balde na outra (ou leva uma patada)
  grito?: string; // o que aparece quando esse dano chega; sem isto, CHUA!
  /** Letra das folhas do corpo transformado (src/arte/folhas.ts). Sem as folhas, fica o corpo de sempre. */
  corpo?: 'g' | 's';
  /** O que muda nos golpes enquanto dura, e o som de cada um. */
  golpes?: { soco?: Partial<Golpe>; socoFinal?: Partial<Golpe>; chute?: Partial<Golpe>; som: Som };
  /** A forma em partes iguais, cada uma com sua forca no lugar de bate, leva e cura. */
  atos?: { nome: string; bate: number; leva: number; cura: number }[];
}

export interface Personagem {
  corpo?: string; // folha da roupa da vez, quando nao e a de assets/folhas/<id>
  id: string; // mesmo nome do arquivo em assets/folhas
  emObra?: true; // sem o pacote completo: so aparece no computador de quem faz, nunca no site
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
  /** Baixo + chute. */
  rasteira: Golpe;
  falaDaRasteira: string;
  especiais?: Especial[];
  /** Nivel 1 e nivel 2 da barra. Pode ter um so. */
  mana?: GolpeDeMana[];
  forma?: Forma;
  /** Supremo que e so cena, no lugar da forma: a frota de taxis. Barra cheia, uma vez por luta. */
  frota?: GolpeDeMana;
  /** Desenho do botao desse supremo. */
  selo?: 'taxi' | 'bola8' | 'monstro' | 'urso';
  /** Cena de finalizacao, quando a outra fica zonza sem vida. */
  fatality?: IdDaCena;
  /** O que ela deixa no lugar da outra depois da fatality (assets/cenas/objetos/<nome>-<adversaria>.png ou <nome>.png).
   *  Sem isto, o vaso. */
  lembranca?: 'lixeira' | 'formada' | 'garrafa' | 'brinquedo' | 'caixinha' | 'taxi' | 'buraco' | 'bola' | 'novelo';
  /** Fala isto ao entrar. Sem `chega`, desce flutuando. joga: ja esta la, de olho no videogame.
   *  cambaleia: vem de lado quase caindo. leque: ja esta la, escondida atras do leque.
   *  filma: vem gravando, bate a cabeca no alto da tela e pede desculpa. */
  entrada?: string;
  chega?: 'joga' | 'cambaleia' | 'leque' | 'filma';
  /** O amor da vida dela: contra essa pessoa, a entrada e a vitoria sao outras. */
  par?: { id: string; entrada: string; vitoria: string };
  /** Solta de vez em quando, quando leva ou acerta golpe forte: [ela, resposta da outra, ela de novo].
   *  PIIII toca a censura. bichinho: aparece tapando os olhos quando a frase acaba em reticencias. */
  tiradas?: { leva: [string, string?, string?][]; acerta: [string, string?, string?][]; bichinho?: string };
  /** O que fala quando ganha, e quem vem comemorar (assets/cenas/bichos/<nome>.png).
   *  show: volta montada (pose show), com holofote e chuva de glitter. */
  vitoria?: { fala: string; bichos?: string; show?: boolean; torre?: boolean }; // torre: sobe num andaime feito na hora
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
    rasteira: { dano: 7, preparo: 10, ativo: 5, retorno: 28, alcance: 235, avanco: 8, empurrao: 12, pausa: 7, travado: 24, derruba: true },
    falaDaRasteira: 'CUIDADO COM A RAIZ!',
    especiais: [
      {
        nome: 'URSO', canto: 'rape-voz', tipo: 'projetil', efeito: 'urso', pose: 'especial', impacto: 3, som: 'sopro',
        preparo: 22, retorno: 20, recarga: 240, velocidade: 15, fumaca: true,
        golpe: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 18, pausa: 10, travado: 28 },
      },
      {
        // Chama a mata toda solene e quem atende e a rataiada: um ratinho perdido, e depois a Ratolandia inteira correndo pelo chao.
        nome: 'RATA', tipo: 'projetil', efeito: 'urso', icone: ['ratos', 15], pose: 'rata', impacto: 3, som: 'ratos',
        preparo: 38, retorno: 34, recarga: 340, velocidade: 15, altura: 90,
        bando: { chama: 'SQUIK?', ordem: 'PEGA, RATOLÂNDIA!', ela: ['É RATO?!', 'TEM UM NA MINHA ROUPA!', 'SOBE NA CADEIRA!', 'ELA COME ISSO?!'], eu: ['É DE CASA.', 'ESSE EU NÃO COMI.', 'SOBROU DO ALMOÇO.'] },
        golpe: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 18, pausa: 8, travado: 28, joga: 14 },
      },
      {
        nome: 'PUXÃO', tipo: 'prisao', efeito: 'cipo', icone: ['puxa', 1], pose: 'conjura', impacto: 2, som: 'raiz',
        preparo: 16, retorno: 14, recarga: 420, naoRepete: true, prende: 122, tamanho: 0.66,
        puxa: { dano: 5, eu: 'DEVOLVE, QUE ESSA TÁ PASSADA.', ela: ['QUE BICHO É ESSE?!', 'TEM UM TATU EM MIM!', 'COMI TERRA!'] },
        presa: ['MEU PÉ!', 'OXE!', 'QUE MATO É ESSE?', 'ME PUXARAM!'], escapou: ['AQUI, Ó!', 'ERROU!', 'SAI, MATO!'],
      },
    ],
    forma: {
      tipo: 'luz', nome: 'LUZ', cena: 'ser-de-luz', musica: 'luz', dura: 510, bate: 1.3, leva: 0.5, cura: 15,
      // Bate com as asas: alcanca longe, e o tapa de asa joga a outra do outro lado.
      corpo: 's', golpes: { soco: { alcance: 260 }, socoFinal: { alcance: 280, empurrao: 26 }, chute: { alcance: 310, ativo: 6, empurrao: 30 }, som: 'vento' },
      clarao: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 26, pausa: 10, travado: 44 },
      falas: { ela: 'APAGA ESSA LUZ!', eu: 'É SÓ AMOR.' },
    },
    fatality: 'o-conselho', // a antiga, 'virou-planta', continua guardada
    lembranca: 'buraco',
    entrada: 'CHEGOU QUEM TAVA FALTANDO.',
    vitoria: { fala: 'A MATA AGRADECE.', bichos: 'mata' },
    mana: [
      {
        nome: 'CHÁ', cena: 'o-cha', custo: 50, pose: 'conjura', quadros: [1, 2, 3], depois: 'viaja', icone: 'xicara',
        falas: { ela: 'QUE DIA É HOJE?', eu: 'O MESMO.' }, errou: ['DERRAMOU!', 'ESFRIOU!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 175, avanco: 17, dano: 18,
      },
      {
        nome: 'URSA', cena: 'ursa-maior', custo: 100, pose: 'conjura', quadros: [1, 2, 3], depois: 'amassa', icone: 'estrelas', som: 'tambor',
        falas: { ela: 'QUEM APAGOU A LUZ?', eu: 'A MATA ACENDEU.' }, errou: ['NUBLOU!', 'QUASE!'],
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
    rasteira: { dano: 7, preparo: 11, ativo: 5, retorno: 28, alcance: 225, avanco: 7, empurrao: 12, pausa: 7, travado: 24, derruba: true },
    falaDaRasteira: 'IH, CAIU!',
    especiais: [
      {
        // Arranca do cabelo, joga, e ele volta sozinho para o lugar.
        nome: 'BOBE', tipo: 'projetil', efeito: 'bobes', pose: 'bobe', impacto: 2, som: 'arremesso', fala: ['VOLTA PRA MAMÃE!', 'ESSE É DE ESTIMAÇÃO!'],
        preparo: 16, retorno: 18, recarga: 170, velocidade: 21, gira: 0.07, altura: 250, tamanho: 0.8, volta: 27,
        golpe: { dano: 8, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 10, pausa: 6, travado: 24 },
      },
      {
        // A cadeira de plastico vai pelo chao. Quem nao pular senta, e ela abre as pernas.
        nome: 'SENTA AÍ', tipo: 'prisao', cadeira: true, efeito: 'fumaceira', icone: ['vcoisas', 5], pose: 'conjura', impacto: 2, som: 'cadeiras', fala: ['SENTA AÍ, MINHA FILHA.', 'DESCANSA UM POUCO.'],
        preparo: 18, retorno: 16, recarga: 400, naoRepete: true, prende: 85, tamanho: 1,
        presa: ['ESSA CADEIRA TÁ MOLE!', 'ENTALEI!', 'ME PUXA, GENTE!', 'EU AVISEI QUE IA ABRIR!'], escapou: ['TÔ BEM EM PÉ!', 'NESSA AÍ EU NÃO CAIO!', 'JÁ CONHEÇO ESSA CADEIRA!'],
      },
      {
        // Ela mesma e o projetil: tropeca, rodopia com o copo no alto, vai de cabeca e, se acertar, confere o copo e da um gole.
        nome: 'TROPEÇÃO', tipo: 'projetil', efeito: 'tropeco', icone: ['vcoisas', 2], pose: 'tropeco', impacto: 3, som: 'solta',
        preparo: 34, retorno: 48, recarga: 300, velocidade: 17, dura: 25,
        corpo: { opa: 'OPA!', bateu: ['NÃO DERRAMOU!', 'FOI SEM QUERER.', 'QUEM BOTOU O CHÃO AÍ?'], errou: ['DERRAMOU!', 'MEU CHINELO!'] }, altura: 190,
        golpe: { dano: 10, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 30, pausa: 10, travado: 30, joga: 16 },
      },
    ],
    mana: [
      {
        nome: 'TÁ FRAQUINHO', cena: 'ta-rodando', custo: 50, pose: 'vitoria', quadros: [0, 0, 3], depois: 'inverte', icone: 'copinho', som: 'copo',
        falas: { ela: 'DESCEU QUEIMANDO!', eu: 'NEM ERA DA FORTE.' }, errou: ['NÃO QUER? SOBRA MAIS.', 'DERRAMOU!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 18,
      },
      {
        nome: 'NINJA DE BOTECO', cena: 'tem-fogo', custo: 100, pose: 'conjura', quadros: [1, 3, 4], depois: 'torra', icone: 'ninja', som: 'tambor',
        falas: { ela: 'EU NEM VI ELA!', eu: 'NINJA NÃO PAGA CONTA.' }, errou: ['ESQUECI O SINAL!', 'CADÊ MINHA FUMAÇA?'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 32,
      },
    ],
    frota: {
      nome: 'SÓ MAIS UMA PARTIDA', cena: 'mais-uma', custo: 100, pose: 'conjura', quadros: [0, 1, 2], depois: 'torra', icone: 'sol',
      falas: { ela: 'EU BATI NA LUA!', eu: 'SÓ MAIS UMA?' }, errou: [],
      preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, dano: 44,
    },
    selo: 'monstro',
    fatality: 'pinga-curtida',
    lembranca: 'brinquedo',
    entrada: 'EU TÔ ÓTIMA.',
    chega: 'cambaleia',
    vitoria: { fala: 'BOTA NA CONTA DELA.', bichos: 'boteco' },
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
    rasteira: { dano: 7, preparo: 10, ativo: 5, retorno: 28, alcance: 235, avanco: 8, empurrao: 12, pausa: 7, travado: 24, derruba: true },
    falaDaRasteira: 'ESPACATE, MEU AMOR!',
    especiais: [
      {
        // Prevencao com orgulho: o que acerta e o glitter, nunca o remedio (ver docs/LORE.md).
        nome: 'PrEP', tipo: 'projetil', efeito: 'prep', pose: 'especial', impacto: 3, som: 'arremesso', fala: 'JÁ SE PREVENIU HOJE?',
        preparo: 18, retorno: 16, recarga: 170, velocidade: 19, gira: 0.05, altura: 235, tamanho: 0.5,
        golpe: { dano: 8, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 14, pausa: 7, travado: 24 },
      },
      {
        // A agenda dela cai do ceu, carimba a outra de compromisso, fecha com ela dentro e cospe longe.
        nome: 'LOTADA', tipo: 'prisao', efeito: 'agenda', icone: ['papa', 4], pose: 'fecha', impacto: 1, som: 'papel', fala: 'DEIXA EU VER MINHA AGENDA...',
        preparo: 18, retorno: 102, recarga: 400, naoRepete: true, prende: 96, tamanho: 1.05,
        lota: {
          compromissos: ['PILATES', 'ATO', 'DRAG', 'TERAPIA', 'BEARBIE', 'BRUNCH', 'ENSAIO', 'VERNISSAGE'], eu: ['TE ENCAIXO EM MARÇO.', 'TENHO UMA QUARTA, DAQUI A 2 MESES.', 'REMARCOU, PERDEU.'], ela: ['ERA SÓ UM CAFÉ!', 'EU DESMARCO!', 'TEM POST-IT NO MEU OLHO!'],
          golpe: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 20, pausa: 9, travado: 28, joga: 16 },
        },
        presa: ['PODE SER QUINTA?', 'E DE MANHÃ?', 'É SÓ UM CAFÉ!', 'SÁBADO?'], escapou: ['TAMBÉM TÔ SEM AGENDA!', 'DEIXA PRA LÁ!', 'EU TE LIGO!'],
      },
      {
        // Leque de drag maior que ela: o estalo vira vento, e o vento leva a outra embora.
        nome: 'VRÁ!', tipo: 'projetil', efeito: 'prep', icone: ['papa', 8], pose: 'leque', impacto: 2, som: 'leque', vento: true,
        fala: ['CALOR, NÉ?', 'ABANA QUE PASSA!', 'SAIU NA VENTANIA!'],
        preparo: 20, retorno: 28, recarga: 280, velocidade: 20, altura: 190, dura: 46,
        golpe: { dano: 10, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 24, pausa: 8, travado: 26, joga: 18 },
      },
    ],
    mana: [
      {
        nome: 'PILATES', cena: 'aula-de-pilates', custo: 50, pose: 'conjura', quadros: [0, 3, 1], depois: 'cansa', icone: 'mola', som: 'prende',
        falas: { ela: 'DESCOBRI MÚSCULO NOVO!', eu: 'E ERA SÓ O AQUECIMENTO.' }, errou: ['OLHA A POSTURA!', 'FALTOU, PAGA A AULA!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 20,
      },
      {
        nome: 'MULTIVERSO', cena: 'multiverso-do-lacre', custo: 100, pose: 'conjura', quadros: [0, 1, 2], depois: 'inverte', icone: 'terceiro-olho', som: 'sinal',
        falas: { ela: 'EM QUE MUNDO EU TÔ?', eu: 'NO MEU, AMIGA.' }, errou: ['O OLHO EMBAÇOU!', 'MUNDO ERRADO!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 32,
      },
    ],
    frota: {
      nome: 'NOITE DA BEARBIE', cena: 'noite-da-bearbie', custo: 100, pose: 'conjura', quadros: [0, 1, 2], depois: 'amassa', icone: 'estrelas', som: 'leque',
      falas: { ela: 'EU SÓ QUERIA IR EMBORA!', eu: 'FICA, VAI TER BOLO.' }, errou: [],
      preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, dano: 44,
    },
    selo: 'urso',
    fatality: 'a-palestra',
    lembranca: 'formada',
    entrada: 'PARA DE ME OLHAR. MENTIRA, CONTINUA.',
    par: { id: 'soriri', entrada: 'ESPOSA! HOJE EU TE PEGO DE JEITO.', vitoria: 'EM CASA EU COMPENSO.' },
    chega: 'leque',
    vitoria: { fala: 'OBRIGADA, EU SEI.', show: true },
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
    rasteira: { dano: 8, preparo: 10, ativo: 5, retorno: 28, alcance: 235, avanco: 10, empurrao: 12, pausa: 7, travado: 24, derruba: true },
    falaDaRasteira: 'SAI, LIXO!',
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
    // Dona da laje e da agua. Sem faccao nem trafico (docs/LORE.md).
    forma: {
      tipo: 'laje', nome: 'DONA', cena: 'dona-do-morro', musica: 'laje', dura: 510, bate: 1.15, leva: 0.6, cura: 10, balde: 3,
      clarao: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 26, pausa: 10, travado: 44 },
      falas: { ela: 'TEM ÁGUA?!', eu: 'QUEM ABRE O REGISTRO SOU EU, PIRANHA.' }, fim: 'ACABOU A ÁGUA, LIXO.',
    },
    fatality: 'apagar-lixo',
    lembranca: 'lixeira',
    entrada: 'PERAÍ, NÃO DÁ PRA PAUSAR.',
    chega: 'joga',
    vitoria: { fala: 'EU NEM QUERIA BRIGAR. ERA O CALOR.' },
  },
  // Dois Metrao: alcanca longe e bate pesado, mas anda devagar e e facil de acertar.
  pepe: {
    id: 'pepe',
    nome: 'PEPE',
    altura: 465,
    largura: 130,
    vida: 100,
    velocidade: 5.6,
    flutua: 0,
    balanco: 0.02,
    material: 'pixel',
    cor: 0x4fd6e8,
    tiradas: {
      leva: [['CUIDADO COM AS CARTAS!'], ['PERAÍ, TAVA GRAVANDO!', 'EU SEI!'], ['ISSO VAI VIRAR FIGURINHA!'], ['A TOUCA NÃO!']],
      acerta: [['VOCÊ NÃO VAI ENTENDER.', 'NÃO ENTENDI!', 'FALEI.'], ['PRINTEI.'], ['ISSO ME LEMBRA UM VÍDEO.', 'QUAL?', 'NÃO SEI EXPLICAR.'], ['COMO TÁ O TEMPO AÍ EMBAIXO?', 'ABAFADO!']],
    },
    nariz: { x: 48, y: 268 },
    silhueta: {},
    soco: { dano: 6, preparo: 4, ativo: 3, retorno: 12, alcance: 262, avanco: 11, empurrao: 11, pausa: 5, travado: 18 },
    socoFinal: { dano: 11, preparo: 8, retorno: 24, avanco: 15, empurrao: 27, pausa: 10, travado: 24 },
    chute: { dano: 11, preparo: 10, ativo: 4, retorno: 21, alcance: 312, avanco: 10, empurrao: 24, pausa: 8, travado: 25 },
    rasteira: { dano: 8, preparo: 14, ativo: 5, retorno: 32, alcance: 305, avanco: 8, empurrao: 12, pausa: 7, travado: 24, derruba: true },
    falaDaRasteira: 'DESCULPA A PERNA!',
    especiais: [
      {
        // Curto: so cega quem esta perto do celular.
        nome: 'FLASH', tipo: 'projetil', efeito: 'flash', pose: 'especial', impacto: 2, som: 'flash', fala: ['TÔ GRAVANDO!', 'OLHA O PASSARINHO!', 'SAIU TREMIDO. DE NOVO!'],
        preparo: 17, retorno: 18, recarga: 330, velocidade: 15, dura: 13, altura: 330, tamanho: 0.75,
        golpe: { dano: 5, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 8, pausa: 7, travado: 24, cega: 110 },
      },
      {
        nome: 'GATA', tipo: 'projetil', efeito: 'gatinha', pose: 'gata', impacto: 3, som: 'miau', fala: ['VAI, FILHA!', 'NIQUI MIAU, ATACA!', 'ELA SÓ QUER CARINHO!'],
        preparo: 24, retorno: 18, recarga: 400, velocidade: 13, altura: 62, tamanho: 0.62,
        bicho: { gruda: 64, arranha: 1.5, grito: ['TIRA! TIRA!', 'MEU OLHO!', 'QUE GATA É ESSA?'] },
        golpe: { dano: 5, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 4, pausa: 6, travado: 20 },
      },
      {
        nome: 'PISÃO', tipo: 'projetil', efeito: 'onda', pose: 'pisao', impacto: 3, som: 'pisao', fala: ['DOIS METRÃO!', 'LICENÇA, FORMIGA!', 'CALÇO 48!'],
        preparo: 25, retorno: 24, recarga: 260, velocidade: 16, dura: 14, altura: 78, tamanho: 0.8,
        golpe: { dano: 13, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 25, pausa: 11, travado: 27 },
      },
    ],
    mana: [
      {
        nome: 'DOIS METRÃO', cena: 'dois-metrao', custo: 50, pose: 'conjura', quadros: [0, 1, 2], depois: 'amassa', icone: 'nuvem', som: 'vento',
        falas: { ela: 'EU TAVA AQUI!', eu: 'DESCULPA. NÃO TE VI.' }, errou: ['BATI A CABEÇA.', 'NÃO TE VI AÍ EMBAIXO!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 200, avanco: 16, dano: 26,
      },
      {
        nome: 'MALVADONA', cena: 'malvadona', custo: 100, pose: 'danca', quadros: [0, 1, 2], depois: 'amassa', icone: 'lua', som: 'plateia',
        falas: { ela: 'EU NEM TINHA FALA!', eu: 'MAS VOCÊ ARRASOU DE ÁRVORE.' }, errou: ['DESAFINOU!', 'PERDEU A DEIXA!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 200, avanco: 16, dano: 34,
      },
    ],
    forma: {
      tipo: 'gata', nome: 'NIQUI', cena: 'niqui-miau', musica: 'gata', dura: 510, bate: 1.15, leva: 0.7, cura: 8, balde: 4, grito: 'MIAAAU!',
      clarao: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 26, pausa: 10, travado: 44 },
      falas: { ela: 'ISSO É UM GATO?!', eu: 'É A NIQUI MIAU. RESPEITA A DIVA.' }, fim: 'FOI COMER E DORMIR.',
    },
    fatality: 'novelo-mortal',
    lembranca: 'novelo',
    entrada: 'TÔ GRAVANDO. AGE NATURAL.',
    par: { id: 'augusto', entrada: 'VEM, AMOR. SÓ NA BASE.', vitoria: 'TE AMO. PRINTEI.' },
    chega: 'filma',
    vitoria: { fala: 'PRINTEI.' },
  },
  soriri: {
    id: 'soriri',
    nome: 'SORIRI',
    altura: 342,
    largura: 125,
    vida: 100,
    velocidade: 5.8,
    flutua: 0,
    balanco: 0.02,
    material: 'pixel',
    cor: 0xffd23f,
    tiradas: {
      leva: [['TUDO BEM, EU MERECI!'], ['FOI SEM QUERER, NÉ?', 'NÃO!'], ['VOU CONTAR PRO MEU PAI!'], ['MEU CASAQUINHO!']],
      acerta: [['DESCULPA, DESCULPA, DESCULPA!'], ['VOCÊ JÁ COMEU HOJE?', 'JÁ!', 'QUE BOM!'], ['EU AVISEI COM CARINHO.'], ['EU PAGO O CURATIVO!', 'NO CARTÃO?', 'DO MEU PAI.']],
    },
    nariz: { x: 48, y: 262 },
    silhueta: {},
    soco: { dano: 6, preparo: 4, ativo: 3, retorno: 11, alcance: 215, avanco: 13, empurrao: 11, pausa: 5, travado: 18 },
    socoFinal: { dano: 11, preparo: 8, retorno: 24, avanco: 17, empurrao: 27, pausa: 10, travado: 24 },
    chute: { dano: 11, preparo: 9, ativo: 4, retorno: 20, alcance: 245, avanco: 12, empurrao: 24, pausa: 8, travado: 25 },
    rasteira: { dano: 8, preparo: 11, ativo: 5, retorno: 28, alcance: 235, avanco: 9, empurrao: 12, pausa: 7, travado: 24, derruba: true },
    falaDaRasteira: 'AI, FOI SEM QUERER!',
    especiais: [
      {
        nome: 'DINHEIRO', tipo: 'projetil', efeito: 'grana', pose: 'especial', impacto: 2, som: 'papel', fala: ['TOMA, PRO SEU REMÉDIO!', 'FICA COM O TROCO!', 'DESCULPA, SÓ TENHO NOTA ALTA!'],
        preparo: 18, retorno: 18, recarga: 180, velocidade: 19, altura: 235, tamanho: 0.62,
        golpe: { dano: 9, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 14, pausa: 7, travado: 24 },
      },
      {
        nome: 'MARMITA', tipo: 'projetil', efeito: 'pote', pose: 'marmita', impacto: 3, som: 'arremesso', fala: ['VOCÊ JÁ COMEU HOJE?', 'DEVOLVE O POTE DEPOIS!', 'TEM SEM GLÚTEN TAMBÉM!'],
        preparo: 26, retorno: 18, recarga: 380, velocidade: 17, gira: 0.05, altura: 225, tamanho: 0.6, come: 6,
        golpe: { dano: 10, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 18, pausa: 9, travado: 26 },
      },
      {
        // So de perto, como a navalha: o cartao e a lamina.
        nome: 'BLACK', tipo: 'projetil', efeito: 'risco', pose: 'cartao', impacto: 2, som: 'corte', fala: ['APROVADO!', 'É CRÉDITO!', 'PASSA NO DO MEU PAI!'],
        preparo: 17, retorno: 19, recarga: 230, velocidade: 14, dura: 8, altura: 235, tamanho: 0.9,
        golpe: { dano: 13, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 16, pausa: 10, travado: 27, sangra: 10 },
      },
    ],
    mana: [
      {
        nome: 'COMO?!', cena: 'quis-dizer', custo: 50, pose: 'ofendida', quadros: [0, 1, 3], depois: 'amassa', icone: 'balao', som: 'copo',
        falas: { ela: 'EU SÓ DISSE OI!', eu: 'AH. DESCULPA!' }, errou: ['AH, NÃO ERA COMIGO!', 'IMPRESSÃO DELA!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 175, avanco: 17, dano: 20, revida: 28,
      },
      {
        nome: 'COFRES', cena: 'chuva-de-cofres', custo: 100, pose: 'cartao', quadros: [0, 1, 2], depois: 'amassa', icone: 'cofre', som: 'papel',
        falas: { ela: 'MINHA COLUNA!', eu: 'FICA COM O TROCO!' }, errou: ['CARTÃO RECUSADO!', 'SENHA ERRADA!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 175, avanco: 17, dano: 34,
      },
    ],
    frota: {
      nome: '69 TÁXI', cena: 'frota-69', custo: 100, pose: 'conjura', quadros: [0, 1, 2], depois: 'torra', icone: 'cofre',
      falas: { ela: 'ZERO ESTRELAS!', eu: 'DESCULPA! CHAMO OUTRO?' }, errou: [],
      preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, dano: 44,
    },
    fatality: 'corrida-sem-volta',
    lembranca: 'taxi',
    entrada: 'OI, GENTE! DESCULPA A DEMORA.',
    par: { id: 'papareli', entrada: 'AMOR, VOCÊ TROUXE O CASACO?', vitoria: 'AMOR, O JANTAR É ÀS OITO!' },
    vitoria: { fala: 'DEIXA QUE MEU PAI PAGA.' },
  },
  augusto: {
    id: 'augusto',
    nome: 'AUGUSTO',
    altura: 345,
    largura: 122,
    vida: 100,
    velocidade: 5.9,
    flutua: 0,
    balanco: 0.02,
    material: 'glitter',
    cor: 0x3fc4b4,
    tiradas: {
      leva: [['CUIDADO COM A PALETA!'], ['ESSE ÓCULOS É CARO!', 'TIRA!', 'AÍ EU NÃO VEJO.'], ['ANOTADO. VOU ERRAR O SEU DELINEADO.'], ['EM MAUÁ ISSO É BOM DIA.']],
      acerta: [['CORRIGI O CONTORNO.'], ['ERA SÓ ESFUMAR.', 'ESFUMAR O QUÊ?!', 'VOCÊ.'], ['PASSA GELO E DEPOIS PRIMER.'], ['TÁ COM OLHEIRA, HEIN?', 'FOI VOCÊ!', 'DE NADA.']],
    },
    nariz: { x: 48, y: 262 },
    silhueta: {},
    soco: { dano: 6, preparo: 4, ativo: 3, retorno: 11, alcance: 225, avanco: 12, empurrao: 11, pausa: 5, travado: 18 },
    socoFinal: { dano: 11, preparo: 8, retorno: 24, avanco: 16, empurrao: 27, pausa: 10, travado: 24 },
    chute: { dano: 11, preparo: 11, ativo: 4, retorno: 22, alcance: 300, avanco: 8, empurrao: 24, pausa: 8, travado: 25 }, // o taco: mais longe e mais lento
    rasteira: { dano: 8, preparo: 13, ativo: 5, retorno: 30, alcance: 285, avanco: 7, empurrao: 12, pausa: 7, travado: 24, derruba: true },
    falaDaRasteira: 'OLHA O TACO!',
    especiais: [
      {
        nome: 'PÓ', tipo: 'projetil', efeito: 'po', pose: 'especial', impacto: 2, som: 'sopro', fala: ['SELA ESSA CARA!', 'FECHA A BOCA!', 'PÓ TRANSLÚCIDO!'],
        preparo: 20, retorno: 18, recarga: 340, velocidade: 14, dura: 15, altura: 235, tamanho: 0.95,
        golpe: { dano: 6, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 8, pausa: 7, travado: 24, cega: 110 },
      },
      {
        // O laco de selecao: pegou, arrasta a outra ate a frente dele, pronta para o combo.
        nome: 'LAÇO', tipo: 'projetil', efeito: 'laco', pose: 'marmita', impacto: 1, som: 'arremesso', fala: ['SELECIONEI.', 'VEM CÁ, CAMADA.', 'ARRASTA E SOLTA.'],
        preparo: 24, retorno: 24, recarga: 300, velocidade: 23, dura: 32, altura: 190, tamanho: 1.05, laco: 46,
        golpe: { dano: 5, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 0, pausa: 7, travado: 22 },
      },
      {
        // Defesa que vira ataque: segura dois golpes da outra, e qualquer batida dele derruba a parede em cima dela.
        nome: 'CONSTRÓI', tipo: 'parede', efeito: 'parede', pose: 'cartao', impacto: 1, som: 'trava', fala: ['LEVANTEI UM PUXADINHO.', 'OBRA PRONTA.', 'NÃO PRECISOU DE ALVARÁ.'],
        preparo: 16, retorno: 16, recarga: 420, dura: 300, aguenta: 2,
        golpe: { dano: 14, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 14, pausa: 11, travado: 27, derruba: true },
      },
    ],
    mana: [
      {
        // Jogado: no JA!, quem apertar primeiro ganha. Perdeu, metade do dano volta para ele.
        nome: 'DUELO', cena: 'duelo', custo: 50, pose: 'ofendida', quadros: [0, 0, 1], depois: 'amassa', icone: 'sino', som: 'vento',
        falas: { ela: 'BLÉÉÉIM...', eu: 'JÁ COMEÇOU?' }, perdeu: 'DORMIU NO PONTO!', errou: ['VOLTOU A DORMIR.', 'ERROU A RUA.'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 180, avanco: 17, dano: 26,
      },
      {
        nome: 'PANGARÉ 2.0', cena: 'pangare', custo: 100, pose: 'danca', quadros: [0, 1, 1], depois: 'amassa', icone: 'cavalo', som: 'flash',
        falas: { ela: 'ESSE CAVALO MORDE?', eu: 'SÓ ATUALIZA.' }, errou: ['ACABOU A TINTA.', 'SAIU UM CACHORRO.'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 180, avanco: 17, dano: 34,
      },
    ],
    frota: {
      nome: 'A LENDA DE MAUÁ', cena: 'lenda-de-maua', custo: 100, pose: 'conjura', quadros: [0, 0, 0], depois: 'torra', icone: 'cofre',
      falas: { ela: 'EU AINDA TÔ GIRANDO!', eu: 'ISSO FOI DEVAGAR.' }, errou: [],
      preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, dano: 44,
    },
    selo: 'bola8',
    fatality: 'bola-oito',
    lembranca: 'bola',
    entrada: 'ALGUÉM VIU A PEPE?',
    chega: 'joga',
    par: { id: 'pepe', entrada: 'VAI DEVAGAR, AMOR.', vitoria: 'BORROU, AMOR. DEIXA QUE EU RETOCO.' },
    vitoria: { fala: 'A VISTA DAQUI É BOA.', torre: true },
  },
} satisfies Record<string, Personagem>;
