import { ABERTURA } from './abertura';
import { A_SAIDEIRA } from './a-saideira';
import { A_CONTA } from './a-conta';
import { PINGA_CURTIDA } from './pinga-curtida';
import { A_PECA, DONA_DO_MORRO, NIQUI_MIAU, VELHA_FUMACA } from './supremos';
import { FORCA_DO_RAPE } from './forca-do-rape';
import { URSA_MAIOR } from './ursa-maior';
import { LUGAR_DE_FALA } from './lugar-de-fala';
import { LIXO } from './lixo';
import { RAMAL_JAPERI } from './ramal-japeri';
import { APAGAR_LIXO } from './apagar-lixo';
import { A_PALESTRA } from './a-palestra';
import { SER_DE_LUZ } from './ser-de-luz';
import { O_ROLE } from './o-role';
import { MUSICAL_DO_COLEGIO, TROCA_JUSTA } from './golpes-da-pepe';
import { CHUVA_DE_COFRES, FROTA_69, QUIS_DIZER } from './golpes-da-soriri';
import { CORRIDA_SEM_VOLTA } from './corrida-sem-volta';
import { NA_EMBALAGEM } from './na-embalagem';
import { O_CHA } from './o-cha';
import { VIROU_PLANTA } from './virou-planta';
import type { Cena } from './tipos';

/** Cena nova: crie o arquivo ao lado e registre aqui. */
export const CENAS = { abertura: ABERTURA, 'o-cha': O_CHA, 'forca-do-rape': FORCA_DO_RAPE, 'ursa-maior': URSA_MAIOR, 'virou-planta': VIROU_PLANTA, 'a-saideira': A_SAIDEIRA, 'a-conta': A_CONTA, 'pinga-curtida': PINGA_CURTIDA, 'velha-fumaca': VELHA_FUMACA, 'a-peca': A_PECA, 'dona-do-morro': DONA_DO_MORRO, 'niqui-miau': NIQUI_MIAU, 'troca-justa': TROCA_JUSTA, 'musical-do-colegio': MUSICAL_DO_COLEGIO, 'quis-dizer': QUIS_DIZER, 'chuva-de-cofres': CHUVA_DE_COFRES, 'frota-69': FROTA_69, 'lugar-de-fala': LUGAR_DE_FALA, lixo: LIXO, 'ramal-japeri': RAMAL_JAPERI, 'apagar-lixo': APAGAR_LIXO, 'o-role': O_ROLE, 'ser-de-luz': SER_DE_LUZ, 'a-palestra': A_PALESTRA, 'corrida-sem-volta': CORRIDA_SEM_VOLTA, 'na-embalagem': NA_EMBALAGEM } satisfies Record<string, Cena>;
export type IdDaCena = keyof typeof CENAS;
