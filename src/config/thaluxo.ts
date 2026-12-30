// O chefe final do modo historia. Ele posta que esta num lugar, e a realidade obedece: cada parte da vida que ele
// perde, uma selfie e uma viagem. Nunca aparece na escolha de personagem.
import type { Especial, Golpe, Personagem } from './personagens';

const voa = (dano: number, empurrao = 16): Golpe => ({ dano, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao, pausa: 8, travado: 25 });

/** Casas de assets/cenas/pecas/viagem.png, 4 por 4. O nome e o `efeito` dos golpes dele. */
export const COISAS = ['bola', 'coco', 'onda', 'caranguejo', 'dogao', 'pombo', 'hidrante', 'bueiro', 'onibus', 'cabine', 'sombrinha', 'xicara', 'baguete', 'croissant', 'torre', 'macaron'];

export interface Viagem {
  id: string; // assets/cenas/viagem/<id>.png
  nome: string;
  post: string; // legenda do cartao-postal
  roupa: string; // folha do corpo neste lugar: assets/folhas/<roupa>/
  tamanho?: number; // cartola e coroa entram na altura da folha: isto devolve o corpo ao tamanho certo
  letreiro: string; // embaixo do nome dele em lampadas
  /** O que ele diz ao trocar de lugar. fala: assets/sons/fala-h-<fala>.mp3 */
  diz: { texto: string; fala: string };
  piso: number; // onde o chao comeca, em fracao da imagem
  clima?: 'chuva' | 'petalas' | 'vapor';
  golpes: Especial[];
}

/** O que cada uma solta quando a realidade muda a roupa dela. A roupa mora em assets/folhas/<lugar><id>/, sem hifen. */
export const SUSTOS: Record<string, Record<string, string>> = {
  praia: {
    matilda: 'ATÉ A CAPA VEIO DE FÉRIAS!',
    velha: 'QUEM TROCOU MINHA ROUPA?!',
    papareli: 'TIGRE TAMBÉM PEGA SOL, TÁ?',
    leo: 'CADÊ MEU AR-CONDICIONADO, LIXO?!',
    pepe: 'NÃO TINHA O MEU TAMANHO?',
    soriri: 'TEM AREIA NO MEU CARTÃO!',
  },
  novayork: {
    matilda: 'EU VIREI MONUMENTO?!',
    velha: 'ME BOTARAM PRA TRABALHAR!',
    papareli: 'FINALMENTE, UM PAPEL À MINHA ALTURA!',
    leo: 'AGORA SIM, LIXO. GOSTEI.',
    pepe: 'ESSA MANGA ERA PRA IR ATÉ A MÃO?',
    soriri: 'ESSE CASACO FUI EU QUE PAGUEI?',
  },
  londres: {
    matilda: 'QUEM ME BOTOU DE SAIA XADREZ?',
    velha: 'SÚDITOS, TRAGAM A CACHAÇA!',
    papareli: 'EU NÃO CONSIGO FICAR PARADA, GENTE!',
    leo: 'CHUVA! ATÉ QUE ENFIM UM LUGAR FRESCO!',
    pepe: 'O MISTÉRIO É QUEM ENCOLHEU MINHA CALÇA.',
    soriri: 'ATÉ QUE ENFIM GENTE EDUCADA!',
  },
  paris: {
    matilda: 'MEUS ANCESTRAIS VÃO AMAR ESSA CAPA!',
    velha: 'ESSE PÃO VEM COM MORTADELA?',
    papareli: 'MÍMICA, EU? CALADA?!',
    leo: 'EU VOU COZINHAR É VOCÊ, LIXO!',
    pepe: 'EU SÓ SEI DESENHAR BONECO PALITO.',
    soriri: 'EMBRULHA A LOJA TODA!',
  },
};

/** Chapeu e bone entram na altura da folha: isto devolve o corpo ao tamanho certo. */
export const CHAPEUS: Record<string, number> = {
  praiasoriri: 1.12, praiapapareli: 1.06,
  novayorkmatilda: 1.09, novayorkvelha: 1.04, novayorkleo: 1.03,
  londresmatilda: 1.15, londresvelha: 1.03, londrespapareli: 1.13, londressoriri: 1.15,
  parismatilda: 1.05, parisleo: 1.16, parissoriri: 1.06,
};

export const VIAGENS: Viagem[] = [
  {
    id: 'praia', nome: 'PRAIA', post: 'TRABALHANDO MUITO', roupa: 'tpraia', letreiro: 'O SOL QUE LUTE', piso: 0.645,
    diz: { texto: 'CANSEI DESSE MATO. PRAIA!', fala: 'v-praia' },
    golpes: [
      // Tira o casaco, faz muque e solta o coracao: quem leva fica com os controles trocados. Depois ele nao segura
      // mais a respiracao, a barriga escapa, e e a melhor hora de bater.
      { nome: 'PADRÃO', tipo: 'projetil', efeito: 'coracao', pose: 'muque', impacto: 3, som: 'sopro', fala: ['EU SOU PADRÃO, AMOR!', 'NINGUÉM RESISTE!', 'TREINEI PRA ISSO!'], preparo: 58, retorno: 74, recarga: 240, velocidade: 10, altura: 240, tamanho: 0.8, golpe: { ...voa(6, 10), cega: 150 } },
      { nome: 'ONDA', tipo: 'projetil', efeito: 'onda', pose: 'conjura', impacto: 0, som: 'sopro', fala: ['OLHA A ONDA!', 'MOLHOU? QUE PENA!'], preparo: 30, retorno: 24, recarga: 380, velocidade: 11, altura: 125, tamanho: 0.95, golpe: voa(13, 26) },
      { nome: 'SIRI', tipo: 'projetil', efeito: 'caranguejo', pose: 'especial', impacto: 1, som: 'arremesso', fala: 'VAI, MEU FÃ!', preparo: 22, retorno: 20, recarga: 420, velocidade: 10, altura: 60, tamanho: 0.42, bicho: { gruda: 60, arranha: 2, grito: ['TIRA! TIRA!', 'ELE BELISCA!'] }, golpe: voa(5, 6) },
    ],
  },
  {
    id: 'novayork', nome: 'NOVA YORK', post: 'ME ACHARAM PARECIDO COM ALGUÉM', roupa: 'tnovayork', tamanho: 1.16, letreiro: 'O MUSICAL SOBRE MIM', piso: 0.695, clima: 'vapor',
    diz: { texto: 'MARESIA ACABA COM O MEU CABELO. NOVA YORK!', fala: 'v-novayork' },
    golpes: [
      { nome: 'DOGÃO', tipo: 'projetil', efeito: 'dogao', pose: 'especial', impacto: 1, som: 'arremesso', fala: ['LANCHE LEVE!', 'SEM PURÊ, QUE HORROR!'], preparo: 18, retorno: 20, recarga: 150, velocidade: 18, altura: 235, tamanho: 0.5, golpe: voa(9) },
      { nome: 'POMBO', tipo: 'projetil', efeito: 'pombo', pose: 'conjura', impacto: 0, som: 'sopro', fala: 'ELE SÓ OBEDECE A MIM!', preparo: 24, retorno: 20, recarga: 400, velocidade: 13, altura: 250, tamanho: 0.46, bicho: { gruda: 64, arranha: 2.5, grito: ['SAI, RATO DE ASA!', 'NO MEU CABELO NÃO!'] }, golpe: voa(5, 6) },
      { nome: 'BUEIRO', tipo: 'prisao', efeito: 'bueiro', pose: 'conjura', impacto: 0, som: 'solta', fala: 'CUIDADO ONDE PISA!', preparo: 26, retorno: 22, recarga: 460, prende: 64, tamanho: 0.72, presa: ['TÁ QUENTE! TÁ QUENTE!'], escapou: ['PULEI!', 'AQUI NÃO!'] },
    ],
  },
  {
    id: 'londres', nome: 'LONDRES', post: 'A COROA É MINHA MESMO', roupa: 'tlondres', tamanho: 1.17, letreiro: 'DEUS ME SALVE', piso: 0.68, clima: 'chuva',
    diz: { texto: 'QUE BARULHEIRA. LONDRES, MEU AMOR!', fala: 'v-londres' },
    golpes: [
      { nome: 'CHÁ DAS 5', tipo: 'projetil', efeito: 'xicara', pose: 'especial', impacto: 1, som: 'arremesso', fala: ['ESSE CHÁ PELO MENOS É CHIQUE!', 'MINDINHO PRA CIMA!'], preparo: 18, retorno: 20, recarga: 150, velocidade: 17, gira: 0.03, altura: 235, tamanho: 0.44, golpe: voa(9) },
      { nome: 'ÔNIBUS', tipo: 'projetil', efeito: 'onibus', pose: 'conjura', impacto: 0, som: 'solta', fala: ['O MEU CHEGA NA HORA. EU, NÃO!', 'ESSE TEM AR!'], preparo: 36, retorno: 26, recarga: 420, velocidade: 15, altura: 165, tamanho: 1.35, golpe: voa(17, 30) },
      { nome: 'CABINE', tipo: 'prisao', efeito: 'cabine', pose: 'conjura', impacto: 0, som: 'solta', fala: 'ATENDE, QUE SOU EU!', preparo: 26, retorno: 22, recarga: 460, prende: 66, tamanho: 1.25, presa: ['A COBRAR?!', 'ME TIRA DAQUI!'], escapou: ['CAIU NA CAIXA POSTAL!'] },
    ],
  },
  {
    id: 'paris', nome: 'PARIS', post: 'SOZINHO PORQUE EU QUIS', roupa: 'tparis', tamanho: 1.07, letreiro: 'O DESFILE SOU EU', piso: 0.665, clima: 'petalas',
    diz: { texto: 'AGORA VOCÊS ME MAGOARAM. PARIS!', fala: 'v-paris' },
    golpes: [
      { nome: 'PADARIA', tipo: 'projetil', efeito: 'baguete', pose: 'especial', impacto: 1, som: 'arremesso', preparo: 15, retorno: 17, recarga: 110, velocidade: 19, gira: 0.05, altura: 235, tamanho: 0.55, golpe: voa(10),
        sorteia: [{ efeito: 'baguete', fala: 'PÃO DURO É VOCÊ!' }, { efeito: 'croissant', fala: 'É CRU-A-SSÃ!' }, { efeito: 'macaron', fala: 'DOZE EUROS CADA!' }] },
      { nome: 'TORRE', tipo: 'prisao', efeito: 'torre', pose: 'conjura', impacto: 0, som: 'solta', fala: 'OLHA O TAMANHO DA MINHA TORRE!', preparo: 26, retorno: 20, recarga: 400, prende: 70, tamanho: 1.4, presa: ['EU TENHO MEDO DE ALTURA!', 'TÔ PRESA NO CARTÃO-POSTAL!'], escapou: ['PASSOU PERTO!'] },
      { nome: 'PADRÃO', tipo: 'projetil', efeito: 'coracao', pose: 'muque', impacto: 3, som: 'sopro', fala: ['BEIJINHO DE BIQUINHO!', 'OLHA ESSE BRAÇO!', 'CINCO TREINOS POR SEMANA!'], preparo: 58, retorno: 74, recarga: 260, velocidade: 10, altura: 240, tamanho: 0.8, golpe: { ...voa(9, 10), cega: 150 } },
    ],
  },
];

export const CHEFE: Personagem = {
  id: 'thaluxo',
  nome: 'THALUXO',
  altura: 350,
  largura: 112,
  vida: 240, // uma viagem a cada quarto
  velocidade: 6,
  flutua: 0,
  balanco: 0.016,
  material: 'glitter',
  cor: 0xc98a3c,
  nariz: { x: 48, y: 262 },
  silhueta: {},
  tiradas: {
    leva: [['NO ROSTO NÃO!'], ['MEU CABELO!', 'QUE CABELO?'], ['VOCÊ TEM INVEJA!'], ['CORTA! ESSA NÃO VALEU!']],
    acerta: [['FILMOU? FILMOU?'], ['ISSO FOI POR AMOR!', 'SAI FORA!'], ['EU SOU LINDO ATÉ BATENDO!'], ['UMA CURTIDA A MAIS!']],
  },
  soco: { dano: 6, preparo: 5, ativo: 3, retorno: 12, alcance: 225, avanco: 12, empurrao: 11, pausa: 5, travado: 18 },
  socoFinal: { dano: 10, preparo: 8, retorno: 24, avanco: 16, empurrao: 27, pausa: 10, travado: 24 },
  chute: { dano: 11, preparo: 10, ativo: 4, retorno: 21, alcance: 245, avanco: 11, empurrao: 24, pausa: 8, travado: 25 },
  rasteira: { dano: 8, preparo: 12, ativo: 5, retorno: 28, alcance: 235, avanco: 9, empurrao: 12, pausa: 7, travado: 24, derruba: true },
  falaDaRasteira: 'CAIU AOS MEUS PÉS!',
  especiais: VIAGENS[0].golpes,
  vitoria: { fala: 'EU SOU FABULOSO. EU SOU INCRÍVEL!' },
};
