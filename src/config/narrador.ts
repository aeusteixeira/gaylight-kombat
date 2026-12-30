// O Thaluxo narrando a luta. Ele solta uma reacao e, as vezes, emenda um comentario sobre ele mesmo.
// `fala` e a gravacao assets/sons/fala-n-<nome>.mp3 (ferramentas/gera-voz.mjs): mudou o texto, grave de novo.
export interface Narracao { texto: string; fala: string }
const n = (texto: string, fala: string): Narracao => ({ texto, fala });

/** folga: segundos entre uma narracao e outra. chance: de falar quando algo acontece. emenda: chance do comentario. */
export const NARRADOR = { folga: 7, folgaNoTreino: 13, chance: 0.55, emenda: 0.45, parado: 9 };

export const REACOES = {
  forte: [n('NOSSA! OLHA ISSO!', 'olhaisso'), n('NA CARA!', 'nacara'), n('AI! DOEU EM MIM!', 'doeu'), n('EITA, MINHA NOSSA!', 'eita'), n('PEGOU NO OSSO!', 'osso'), n('GENTE DO CÉU!', 'ceu')],
  combo: [n('NÃO PARA! NÃO PARA!', 'naopara'), n('ALGUÉM SEGURA ESSA MULHER!', 'segura'), n('ISSO JÁ É PESSOAL!', 'pessoal')],
  rasteira: [n('FOI PRO CHÃO!', 'chao'), n('VARREU A CASA!', 'varreu')],
  quebra: [n('QUEBROU TUDO!', 'quebrou')],
  zonza: [n('ACABA COM ELA!', 'acaba'), n('TÁ VENDO ESTRELINHA!', 'estrelinha')],
  fim: [n('ACABOU! ACABOU!', 'acabou'), n('ESSA EU VOU POSTAR!', 'postar')],
  parado: [n('ISSO É LUTA OU É REUNIÃO?', 'reuniao'), n('BORA, GENTE! TÁ GASTANDO MINHA BATERIA!', 'bora')],
};
export type Momento = keyof typeof REACOES;

/** Servem depois de qualquer reacao. */
export const COMENTARIOS = [
  n('...MAS EU FARIA MELHOR.', 'melhor'), n('FILMEI TUDINHO!', 'filmei'), n('E O MEU CABELO? INTACTO.', 'intacto'), n('EU TÔ LINDO NESSA LUZ.', 'luz'),
  n('ISSO VAI DAR MUITA CURTIDA!', 'curtida'), n('REPETE, QUE EU NÃO TAVA GRAVANDO!', 'repete'), n('OLHA PRA MIM TAMBÉM, GENTE!', 'pramim'), n('E EU AQUI, FABULOSO.', 'aqui'),
];

export const ROUND_FINAL = n('ROUND FINAL! AGORA É SÉRIO!', 'final');
