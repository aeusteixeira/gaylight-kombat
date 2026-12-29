import { A_SAIDEIRA } from './a-saideira';
import { ASSEMBLEIA_PERMANENTE } from './assembleia-permanente';
import { FORCA_DO_RAPE } from './forca-do-rape';
import { O_CHA } from './o-cha';
import { VIROU_PLANTA } from './virou-planta';
import type { Cena } from './tipos';

/** Cena nova: crie o arquivo ao lado e registre aqui. */
export const CENAS = { 'o-cha': O_CHA, 'forca-do-rape': FORCA_DO_RAPE, 'virou-planta': VIROU_PLANTA, 'a-saideira': A_SAIDEIRA, 'assembleia-permanente': ASSEMBLEIA_PERMANENTE } satisfies Record<string, Cena>;
export type IdDaCena = keyof typeof CENAS;
