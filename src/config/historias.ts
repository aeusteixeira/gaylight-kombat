// O modo historia: quem joga escolhe a sua e cada uma tem o proprio roteiro. As falas sao editadas aqui.
// `fala` e a gravacao da voz do portal (assets/sons/fala-h-<nome>.mp3, feita por ferramentas/gera-voz.mjs):
// mudou o texto de uma linha com `fala`, tem que gravar de novo.
import { DAS_OUTRAS } from './historias-das-outras';
import { ultimoCapitulo } from './historia-final';
import { type Historia, type Id, ela, eu, voz } from './roteiro';
export type { Linha } from './roteiro';

/** Valem para todas: quem joga esta apanhando muito, e quem joga perdeu. */
export const VOZ_DE_SEMPRE = {
  apanhando: voz('TÁ PERDENDO? QUER UMA CAMOMILA? ...QUER DIZER, NADA!', 'camomila'),
  perdeu: voz('LEVANTA, MULHER! EU AINDA TENHO BATERIA!', 'bateria'),
};

export const HISTORIAS: Partial<Record<Id, Historia>> = {
  ...DAS_OUTRAS,
  matilda: {
    promessa: 'DEZ LITROS DE AYAHUASCA',
    onde: 'mata',
    chegada: [
      eu('AI. MINHA COLUNA ASTRAL.'),
      eu('CADÊ TODO MUNDO?'),
      voz('MATILDA... EU SOU A VOZ DO PORTAL... PORTAL... PORTAL...', 'matilda', 'escuta'),
      eu('MEU CHÁ NÃO FALA ASSIM, NÃO.'),
      voz('SÓ VOLTA PRA CASA QUEM BEBER O CHÁ DE NOVO.', 'volta'),
      eu('MAS A GENTE BEBEU TUDO.'),
      voz('EU TENHO O ÚLTIMO. E ELE É DE QUEM VENCER TODAS AS OUTRAS!', 'ultimo'),
      eu('ESSE ESPÍRITO TÁ MAIS PRA KIUMBA.', false, 'reage'),
      voz('KIUMBA?! OLHA O RESPEITO! ...SÃO DEZ LITROS.', 'kiumba'),
      eu('DEZ LITROS? JÁ ME VENDERAM POR MENOS.', false, 'escuta'),
      eu('PODE FALAR, ESPÍRITO.', false, 'volta'),
    ],
    capitulos: [
      {
        ela: 'papareli', onde: 'bearbie',
        antes: [
          ela('NOSSA, MATILDA. JÁ CHEGOU SENTANDO.'),
          eu('EU LUTO SENTADA, PAPARELI.'),
          ela('É O QUE EU TÔ DIZENDO. VÊ MEU FUTURO?'),
          eu('VOCÊ VAI APANHAR.'),
          ela('PROMETE?'),
          voz('ELA DISSE QUE A SUA ROUPA É MATO!', 'mato'),
          ela('EU DISSE QUE É MATO CONCEITUAL!', true),
        ],
        voz: { comeco: voz('QUE LUTA LINDA. QUASE TÃO LINDA QUANTO EU.', 'linda'), metade: voz('CUIDADO COM O CABELO! ...O MEU, NO CASO.', 'cabelo') },
        depois: [
          ela('EU NÃO PERDI. EU DESCANSEI NO CHÃO.'),
          eu('UMA JÁ FOI. DEZ LITROS.'),
          ela('PERAÍ. E O MEU TEATRO LOTA...'),
          voz('PRÓXIMA! PRÓXIMA!', 'proxima'),
        ],
      },
      {
        ela: 'leo', onde: 'calcadao',
        antes: [
          eu('LÉO, TÁ 43 GRAUS E VOCÊ TÁ JOGANDO?'),
          ela('43 É DE MADRUGADA, LIXO.'),
          eu('VOCÊ TÁ PINGANDO.'),
          ela('E OLHA QUE VOCÊ NEM ENCOSTOU.'),
          voz('A MATILDA DISSE QUE VOCÊ JOGA MAL!', 'jogamal'),
          eu('EU NEM ABRI A BOCA.'),
          ela('REPETE NA MINHA CARA, PIRANHA!', true),
        ],
        voz: { comeco: voz('OLHA QUE ÂNGULO! O MEU, EU DIGO.', 'angulo'), metade: voz('TÁ QUENTE AÍ? AQUI TEM VENTINHO.', 'ventinho') },
        depois: [
          ela('FOI LAG.'),
          eu('FOI SOCO.'),
          ela('FODA-SE. E CADÊ O MEU AR-CONDICIO...'),
          voz('CAIU A LIGAÇÃO! PRÓXIMA!', 'ligacao'),
        ],
      },
      {
        ela: 'pepe', onde: 'ovo',
        antes: [
          eu('EU TÔ VESTIDA DE FOLHA, PEPE. NÃO TEM NATURAL.'),
          ela('ENTÃO SEGURA ESSA FOLHA, QUE TÁ VENTANDO.'),
          ela('ISSO ME LEMBRA UM VÍDEO.'),
          eu('QUAL?'),
          ela('UM QUE O GRUPO ME FEZ APAGAR.'),
          voz('ELA TE CHAMOU DE FIGURINHA REPETIDA!', 'figurinha'),
          eu('EU SOU EDIÇÃO ÚNICA, PORRA!', true),
        ],
        voz: { comeco: voz('PORTAL... PORTAL... PORTA... IH, ERREI.', 'errei'), metade: voz('FILMA DE LÁ! ESSE É O MEU LADO BOM!', 'filma') },
        depois: [
          ela('ISSO VAI DAR MEME.'),
          eu('PEPE... DE QUEM É ESSA VOZ?'),
          ela('SEI LÁ. MAS ELA ME PROMETEU UMA CARTA RA...'),
          voz('CORTA! CORTA! PRÓXIMA!', 'corta'),
        ],
      },
      {
        ela: 'soriri', onde: 'sede',
        antes: [
          ela('MATILDA, DESCULPA, TÁ? VOU ENTRAR COM CUIDADO.'),
          eu('ENTRAR COM O QUÊ?!'),
          ela('COM O SOCO, UÉ.'),
          voz('A MATILDA FALOU QUE O SEU BOLO É SECO!', 'bolo'),
          ela('...COMO?!', true),
          eu('QUE BOLO, CARALHO?!'),
        ],
        voz: { comeco: voz('ALÔ? NÃO POSSO FALAR. TÔ SENDO UMA ENTIDADE.', 'entidade'), metade: voz('...ESSE MICROFONE TÁ LIGADO?', 'ligado') },
        depois: [
          ela('DESCULPA TER PERDIDO.'),
          eu('TUDO BEM.'),
          ela('EU SÓ QUERIA MINHAS DESCULPAS POR ESCRI...'),
          voz('DESCULPA! PRONTO! PRÓXIMA!', 'desculpa'),
          eu('DESDE QUANDO ESPÍRITO PEDE DESCULPA?'),
        ],
      },
      {
        ela: 'velha', onde: 'bar',
        antes: [
          eu('LARGA ESSE CIGARRO, VELHA.'),
          ela('JÁ LARGUEI COISA MELHOR. O CIGARRO FICA.'),
          ela('NÃO POSSO PERDER, MATILDA. É BAR LIBERADO. PRA SEMPRE.'),
          eu('E EU, DEZ LITROS.'),
          voz('BRIGUEM! BRIGUEM POR MIM! ...PELO CHÁ. EU DISSE PELO CHÁ.', 'pormim'),
        ],
        voz: { comeco: voz('ELAS TÃO LOUCAS POR MIM, GENTE. OLHA ISSO!', 'loucas'), metade: voz('JÁ DEU TREZE CURTIDAS!', 'curtidas') },
        depois: [
          ela('PUTA QUE PARIU, PERDI. BOTA NA CONTA.'),
          eu('NA CONTA DE QUEM?'),
          ela('...BOA PERGUNTA. QUEM É QUE TÁ PAGANDO ISSO TUDO?'),
          voz('...IH.', 'ih'),
          eu('ESPÍRITO? VOCÊ TÁ ATRÁS DAQUELA CORTINA?', true),
        ],
      },
    ],
  },
};

// Todas acabam no mesmo lugar: a cortina do Thaluxo.
for (const [id, h] of Object.entries(HISTORIAS)) h.capitulos.push(ultimoCapitulo(id as Id));

/** Ate onde quem joga ja chegou: 0 = a chegada, 1 = a primeira rival... Fica no aparelho. */
export const progresso = {
  le(id: string) {
    // So no computador de quem faz: ?parte=6 cai direto no chefe final, ?parte=0 na introducao.
    const pulo = import.meta.env.DEV && new URLSearchParams(location.search).get('parte');
    if (pulo) return Number(pulo);
    try {
      return Number(localStorage.getItem(`gk-historia-${id}`)) || 0;
    } catch {
      return 0;
    }
  },
  grava(id: string, n: number) {
    try {
      localStorage.setItem(`gk-historia-${id}`, String(n));
    } catch { /* sem armazenamento: comeca sempre do inicio */ }
  },
};
