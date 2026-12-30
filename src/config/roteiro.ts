// As pecas de um roteiro do modo historia: os tipos e os atalhos de cada linha de fala.
import type { IdDoCenario } from './cenarios';
import type { PERSONAGENS } from './personagens';
import type { CasaDaChegada } from '../luta/chegada';

export type Id = keyof typeof PERSONAGENS;

/** eu: quem joga. ela: a rival da vez. voz: a voz do portal (o Thaluxo; ninguem sabe ainda). */
export interface Linha {
  quem: 'eu' | 'ela' | 'voz';
  texto: string;
  fala?: string;
  de?: Id; // com `ela`: quem fala e outra, da torcida (ultimo capitulo)
  susto?: boolean; // quem fala da um pulo, e a tela treme
  /** Na chegada: troca o desenho dela; volta = o corpo da luta. */
  faz?: CasaDaChegada | 'volta';
  mostra?: 'cortina' | 'tenis' | 'espanto' | 'sonho' | 'casaco'; // conversa final: o que a camera mostra junto desta fala
  cara?: 'fala' | 'desconfia' | 'choque' | 'careta'; // conversa final; sem isto: falando, ou choque se for susto
  ouvinte?: boolean; // conversa final: o Thaluxo aparece atras, ouvindo
}
/** comeco: 3 s de luta. metade: a rival na metade da vida. */
export interface Capitulo {
  ela: Id | 'thaluxo';
  onde: IdDoCenario;
  antes: Linha[];
  voz: { comeco: Linha; metade: Linha };
  depois: Linha[];
}
export interface Historia {
  promessa: string; // o agrado da voz, alem do cha
  onde: IdDoCenario; // onde ela cai
  chegada: Linha[]; // cada uma reage a voz do seu jeito
  capitulos: Capitulo[];
}

export const voz = (texto: string, fala: string, faz?: Linha['faz']): Linha => ({ quem: 'voz', texto, fala, faz });
export const eu = (texto: string, susto = false, faz?: Linha['faz']): Linha => ({ quem: 'eu', texto, susto, faz });
export const ela = (texto: string, susto = false): Linha => ({ quem: 'ela', texto, susto });
