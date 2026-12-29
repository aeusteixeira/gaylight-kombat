import { FORCA_DO_RAPE } from './forca-do-rape';
import { O_CHA } from './o-cha';
import type { Cena } from './tipos';

/** Cena nova: crie o arquivo ao lado e registre aqui. */
export const CENAS = { 'o-cha': O_CHA, 'forca-do-rape': FORCA_DO_RAPE } satisfies Record<string, Cena>;
export type IdDaCena = keyof typeof CENAS;
