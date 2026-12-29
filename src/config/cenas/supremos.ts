// As cenas em que cada uma vira outra coisa (a da Matilda fica em ser-de-luz.ts).
import type { Cena } from './tipos';

export const VELHA_FUMACA: Cena = {
  id: 'velha-fumaca',
  faixa: 36,
  texto: { cor: '#e8def8', contorno: '#2a1a40' },
  planos: [
    {
      dura: 1500,
      fundo: 0x180c26,
      camadas: [{ tipo: 'imagem', imagem: 'velha/traga', zoom: [1.02, 1.22] }],
      veu: { cor: 0x000000, alfa: [0.7, 0] },
      sons: [{ em: 100, som: 'inspira' }],
      texto: 'SÓ UM TRAGUINHO.',
    },
    {
      dura: 900,
      fundo: 0x2c1c40,
      camadas: [{ tipo: 'tunel', zoom: [0.8, 2], tinta: 0xffffff }],
      tremor: [2, 12],
      sons: [{ em: 0, som: 'baforada' }],
    },
    {
      dura: 2300,
      fundo: 0x1a1030,
      camadas: [{ tipo: 'imagem', imagem: 'velha/velhafumaca', foco: 0, zoom: [1.3, 1.03] }],
      veu: { cor: 0xc9b8e8, alfa: [0.7, 0] },
      tremor: [9, 0],
      sons: [{ em: 0, som: 'tosse' }],
      texto: 'EU PAREI DE FUMAR. AGORA EU SOU A FUMAÇA.',
      textoEm: { tam: 25 },
    },
  ],
};

export const A_PECA: Cena = {
  id: 'a-peca',
  faixa: 36,
  texto: { cor: '#fff1d6', contorno: '#7a1020' },
  planos: [
    {
      dura: 1900,
      fundo: 0x3a0612,
      camadas: [{ tipo: 'imagem', imagem: 'papareli/cortina', foco: 0, zoom: [1.25, 1.02] }],
      veu: { cor: 0x000000, alfa: [1, 0] },
      sons: [{ em: 0, som: 'luz' }, { em: 900, som: 'plateia' }],
      texto: 'RESPEITÁVEL PÚBLICO... EU.',
    },
    {
      dura: 2700,
      fundo: 0x1a0a20,
      camadas: [{ tipo: 'imagem', imagem: 'papareli/ato', foco: 0, zoom: [1.02, 1.14] }],
      sons: [{ em: 1500, som: 'desgosto' }],
      texto: 'SER LINDA OU SER LINDÍSSIMA, EIS A QUESTÃO.',
      textoEm: { tam: 25 },
    },
  ],
};

/** Em cima da laje quem manda e ela: na agua e no calor. Sem faccao, sem trafico. */
export const DONA_DO_MORRO: Cena = {
  id: 'dona-do-morro',
  faixa: 36,
  texto: { cor: '#fff066', contorno: '#5a1030' },
  planos: [
    {
      dura: 2400,
      fundo: 0x7a2a10,
      camadas: [{ tipo: 'imagem', imagem: 'leo/laje', foco: 0, zoom: [1.22, 1.02] }],
      veu: { cor: 0x000000, alfa: [0.8, 0] },
      sons: [{ em: 0, som: 'fogos' }, { em: 1100, som: 'fogos' }],
      texto: 'AQUI EM CIMA QUEM MANDA SOU EU.',
      textoEm: { tam: 30 },
    },
    {
      dura: 2300,
      fundo: 0x0c4a8a,
      camadas: [{ tipo: 'imagem', imagem: 'leo/registro', foco: 0, zoom: [1.02, 1.14] }],
      tremor: [3, 10],
      sons: [{ em: 0, som: 'trilhos' }, { em: 700, som: 'balde' }, { em: 1300, som: 'balde' }],
      texto: 'ABRE O REGISTRO!',
    },
  ],
};

/** A gata da Pepe, do tamanho que ela acha que tem. */
export const NIQUI_MIAU: Cena = {
  id: 'niqui-miau',
  faixa: 36,
  texto: { cor: '#ffd0e4', contorno: '#5a0a34' },
  planos: [
    {
      dura: 2500,
      fundo: 0x1a0e3c,
      camadas: [{ tipo: 'imagem', imagem: 'pepe/invoca', foco: 0, zoom: [1.35, 1.02] }],
      veu: { cor: 0x000000, alfa: [0.9, 0] },
      tremor: [8, 1],
      sons: [{ em: 0, som: 'grave' }, { em: 900, som: 'miau' }],
      texto: 'PSPSPSPS... VEM COM A MÃE!',
      textoEm: { tam: 28 },
    },
    {
      dura: 1900,
      fundo: 0x3c062c,
      camadas: [{ tipo: 'imagem', imagem: 'pepe/ruge', foco: 0, zoom: [1.02, 1.2] }],
      tremor: [6, 18],
      sons: [{ em: 0, som: 'rugido' }],
      texto: 'NIQUI MIAU!',
      textoEm: { tam: 46 },
    },
  ],
};
