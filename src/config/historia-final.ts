// O ultimo capitulo do modo historia, igual para todas: as seis comparam os premios, a cortina abre e la esta o Thaluxo.
// Quem joga diz a propria parte; as outras cinco falam da torcida (`de`).
import { type Capitulo, type Id, type Linha, ela, eu, voz } from './roteiro';

type DoRitual = Exclude<Id, 'augusto'>; // ele chegou depois: so aparece no final quando e quem joga
const PREMIO: Record<DoRitual, string> = {
  matilda: 'ELE ME PROMETEU DEZ LITROS.', velha: 'PRA MIM, BAR LIBERADO.', papareli: 'PRA MIM, UM TEATRO LOTADO.',
  leo: 'PRA MIM, UM AR-CONDICIONADO.', pepe: 'PRA MIM, UMA CARTA RARA.', soriri: 'PRA MIM, DESCULPAS POR ESCRITO.',
};
const POR_VOCE: Record<Id, string> = {
  matilda: 'POR VOCÊ? EU VIM PELOS DEZ LITROS.', velha: 'POR VOCÊ? EU VIM PELO BAR.', papareli: 'POR VOCÊ? EU VIM PELO APLAUSO.',
  leo: 'POR VOCÊ? EU VIM PELO VENTINHO, LIXO.', pepe: 'POR VOCÊ? EU VIM PELA CARTA.', soriri: 'POR VOCÊ? EU VIM POR EDUCAÇÃO.', augusto: 'POR VOCÊ? EU VIM BUSCAR A PEPE.',
};
const COBRA: Record<Id, string> = {
  matilda: 'E OS MEUS DEZ LITROS?', velha: 'E O MEU BAR LIBERADO?', papareli: 'E O MEU TEATRO LOTADO?',
  leo: 'E O MEU AR-CONDICIONADO, CARALHO?', pepe: 'E A MINHA CARTA?', soriri: 'E AS MINHAS DESCULPAS?', augusto: 'E O MEU TACO DE OURO?',
};

export function ultimoCapitulo(id: Id): Capitulo {
  const diz = (de: Id, texto: string, susto = false): Linha => de === id ? eu(texto, susto) : { ...ela(texto, susto), de };
  const thaluxo = (texto: string, fala: string, susto = false): Linha => ({ ...ela(texto, susto), fala });
  return {
    ela: 'thaluxo', onde: 'mata',
    antes: [
      voz('VOCÊ VENCEU TODAS! AGORA... TCHAU!', 'tchau'),
      { ...eu('TCHAU, NADA. CADÊ O CHÁ?'), cara: 'careta' },
      ...(Object.keys(PREMIO) as DoRitual[]).map((q): Linha => ({ ...diz(q, PREMIO[q]), mostra: 'sonho' })),
      ...(id === 'augusto' ? [eu('PRA MIM, UM TACO DE OURO. E A PEPE.')] : []),
      { ...diz('leo', 'PERAÍ. ELE PROMETEU COISA PRA TODO MUNDO?', true), mostra: 'espanto' },
      voz('CALMA, MENINAS! ...QUER DIZER, MORTAIS.', 'calma'),
      { ...diz('velha', 'ESSA CORTINA TÁ DE TÊNIS BRANCO.'), de: 'velha', mostra: 'tenis' },
      { ...diz('pepe', 'PUXA! PUXA A CORTINA!', true), cara: 'fala' },
      { ...thaluxo('...SURPRESA?', 'surpresinha', true), mostra: 'cortina' },
      { ...eu('THALUXO?!', true), mostra: 'espanto' },
      thaluxo('SEIS BRIGANDO POR MIM. O MENINO VAI MORRER DE CIÚME!', 'seis'),
      { ...eu(POR_VOCE[id]), cara: 'careta', ouvinte: true },
      thaluxo('VOCÊS ESTÃO DISFARÇANDO. EU ENTENDO. É MUITA BELEZA.', 'beleza'),
      { ...diz('soriri', 'E COMO A GENTE VOLTA PRA CASA?'), cara: 'desconfia', ouvinte: true },
      { ...thaluxo('O CHÁ TÁ COMIGO. SÓ QUE EU NÃO FICO PARADO. EU VIAJO!', 'viajo', true), mostra: 'casaco', cara: 'fala' },
    ],
    voz: { comeco: voz('NO ROSTO NÃO, HEIN! É O MEU GANHA-PÃO!', 'ganhapao'), metade: voz('TÁ FILMANDO? PEGA O MEU LADO BOM! SÃO OS DOIS!', 'osdois') },
    depois: [
      thaluxo('TÁ BOM! TÁ BOM! TOMA O CHÁ!', 'toma'),
      { ...eu(COBRA[id]), cara: 'desconfia', ouvinte: true },
      thaluxo('É CAMOMILA. DE SAQUINHO.', 'saquinho'),
      { ...diz('leo', 'E TÁ FRIA ESSA MERDA.'), cara: 'careta' },
      thaluxo('E A SAÍDA É ALI ATRÁS DA FAIXA. SEMPRE TEVE ABERTA.', 'saida'),
      diz('velha', 'EU APANHEI DE GRAÇA?!', true),
      { ...diz('pepe', 'E O VÍDEO? ELE VIU, PELO MENOS?'), ouvinte: true },
      thaluxo('VIU. RESPONDEU "KKK".', 'kkk'),
      diz('papareli', 'VEM CÁ, BESTA. A GENTE GOSTA DE VOCÊ. É SÓ CHEGAR NA HORA.'),
      thaluxo('NA HORA JÁ É PEDIR DEMAIS.', 'nahora'),
    ],
  };
}
