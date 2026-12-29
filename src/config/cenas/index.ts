import { A_SAIDEIRA } from './a-saideira';
import { ASSEMBLEIA_PERMANENTE } from './assembleia-permanente';
import { FORCA_DO_RAPE } from './forca-do-rape';
import { LUGAR_DE_FALA } from './lugar-de-fala';
import { LIXO } from './lixo';
import { RAMAL_JAPERI } from './ramal-japeri';
import { APAGAR_LIXO } from './apagar-lixo';
import { O_CHA } from './o-cha';
import { VIROU_PLANTA } from './virou-planta';
import type { Cena } from './tipos';

/** Cena nova: crie o arquivo ao lado e registre aqui. */
export const CENAS = { 'o-cha': O_CHA, 'forca-do-rape': FORCA_DO_RAPE, 'virou-planta': VIROU_PLANTA, 'a-saideira': A_SAIDEIRA, 'assembleia-permanente': ASSEMBLEIA_PERMANENTE, 'lugar-de-fala': LUGAR_DE_FALA, lixo: LIXO, 'ramal-japeri': RAMAL_JAPERI, 'apagar-lixo': APAGAR_LIXO } satisfies Record<string, Cena>;
export type IdDaCena = keyof typeof CENAS;
