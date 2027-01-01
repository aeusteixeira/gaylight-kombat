import { ABERTURA } from './abertura';
import { FINAL } from './final';
import { TRAVESSIA } from './travessia';
import { ENTRADA_DO_THALUXO } from './entrada-do-thaluxo';
import { A_SAIDEIRA } from './a-saideira';
import { A_CONTA } from './a-conta';
import { PINGA_CURTIDA } from './pinga-curtida';
import { A_PECA, DONA_DO_MORRO, VELHA_FUMACA } from './supremos';
import { DOIS_METRAO, MALVADONA, NIQUI_MIAU } from './especiais-da-pepe';
import { MAIS_UMA, TA_RODANDO, TEM_FOGO } from './especiais-da-velha';
import { FORCA_DO_RAPE } from './forca-do-rape';
import { URSA_MAIOR } from './ursa-maior';
import { LUGAR_DE_FALA } from './lugar-de-fala';
import { LIXO } from './lixo';
import { RAMAL_JAPERI } from './ramal-japeri';
import { APAGAR_LIXO } from './apagar-lixo';
import { A_PALESTRA } from './a-palestra';
import { SER_DE_LUZ } from './ser-de-luz';
import { AULA_DE_PILATES } from './aula-de-pilates';
import { NOITE_DA_BEARBIE } from './noite-da-bearbie';
import { MULTIVERSO_DO_LACRE } from './multiverso-do-lacre';
import { MUSICAL_DO_COLEGIO, TROCA_JUSTA } from './golpes-da-pepe';
import { CHUVA_DE_COFRES, FROTA_69, QUIS_DIZER } from './golpes-da-soriri';
import { PINCELADA, TUTORIAL } from './golpes-do-augusto';
import { DUELO } from './duelo';
import { BOLA_OITO, LENDA_DE_MAUA } from './sinuca-gigante';
import { PANGARE } from './pangare';
import { CORRIDA_SEM_VOLTA } from './corrida-sem-volta';
import { NA_EMBALAGEM } from './na-embalagem';
import { NOVELO_MORTAL } from './novelo-mortal';
import { O_CHA } from './o-cha';
import { O_CONSELHO } from './o-conselho';
import { VIROU_PLANTA } from './virou-planta';
import type { Cena } from './tipos';

/** Cena nova: crie o arquivo ao lado e registre aqui. */
/** O plano de cada fatality que o Thaluxo repete no fim, contando do 0. */
export const REPLAY: Partial<Record<string, number>> = { 'virou-planta': 2, 'o-conselho': 6, 'pinga-curtida': 11, 'a-palestra': 2, 'apagar-lixo': 2, 'na-embalagem': 1, 'novelo-mortal': 10, 'corrida-sem-volta': 2, 'bola-oito': 3 };

export const CENAS = { 'noite-da-bearbie': NOITE_DA_BEARBIE, 'ta-rodando': TA_RODANDO, 'tem-fogo': TEM_FOGO, 'mais-uma': MAIS_UMA, 'novelo-mortal': NOVELO_MORTAL, abertura: ABERTURA, travessia: TRAVESSIA, final: FINAL, 'entrada-do-thaluxo': ENTRADA_DO_THALUXO, 'o-cha': O_CHA, 'forca-do-rape': FORCA_DO_RAPE, 'ursa-maior': URSA_MAIOR, 'virou-planta': VIROU_PLANTA, 'o-conselho': O_CONSELHO, 'a-saideira': A_SAIDEIRA, 'a-conta': A_CONTA, 'pinga-curtida': PINGA_CURTIDA, 'velha-fumaca': VELHA_FUMACA, 'a-peca': A_PECA, 'dona-do-morro': DONA_DO_MORRO, 'niqui-miau': NIQUI_MIAU, 'troca-justa': TROCA_JUSTA, 'musical-do-colegio': MUSICAL_DO_COLEGIO, 'quis-dizer': QUIS_DIZER, 'chuva-de-cofres': CHUVA_DE_COFRES, 'frota-69': FROTA_69, 'lugar-de-fala': LUGAR_DE_FALA, 'multiverso-do-lacre': MULTIVERSO_DO_LACRE, lixo: LIXO, 'ramal-japeri': RAMAL_JAPERI, 'apagar-lixo': APAGAR_LIXO, 'aula-de-pilates': AULA_DE_PILATES, 'ser-de-luz': SER_DE_LUZ, 'a-palestra': A_PALESTRA, 'corrida-sem-volta': CORRIDA_SEM_VOLTA, 'na-embalagem': NA_EMBALAGEM, pincelada: PINCELADA, tutorial: TUTORIAL, pangare: PANGARE, 'lenda-de-maua': LENDA_DE_MAUA, duelo: DUELO, 'dois-metrao': DOIS_METRAO, malvadona: MALVADONA, 'bola-oito': BOLA_OITO } satisfies Record<string, Cena>;
export type IdDaCena = keyof typeof CENAS;
