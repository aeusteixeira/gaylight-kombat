import type { Ator, Cena, Chave, Mundo } from './tipos';

// A entrada do chefe final, antes do congelado de novela (src/cenas/novela.ts): um palco armado no meio da mata, os canhoes de
// luz, a sombra dele se exibindo no pano, a espiada, o redemoinho e a pose. `pose` e ele; com `minha`, quem esta jogando.
// O palco fica em z = 2; os pes dele em y = 0.57; o pano vai de -1.04 a 0.46, para os tenis aparecerem embaixo.

type Tempo = [number, number];
const PE = 0.57;
const NOITE = 0x7a70b0;
const FEIXE_ALTO = 2.5;

export const mata = (tinta = NOITE): Ator => ({ imagem: 'abertura/clareira', tinta, chaves: [{ em: 0, y: 0.02, z: 3.4, alto: 4.6 }] });
export const TABLADO: Ator = { imagem: 'palco/tablado', chaves: [{ em: 0, y: 0.65, z: 2.05, alto: 0.72 }] };
const SANEFA: Ator = { imagem: 'palco/sanefa', chaves: [{ em: 0, y: -0.99, z: 1.93, alto: 0.4 }] };
export const pano = (lado: -1 | 1, mais: Partial<Ator> = {}, ...resto: Chave[]): Ator => ({ imagem: `pecas/pano${lado < 0 ? 1 : 2}`, chaves: [{ em: 0, x: lado * 0.335, y: -0.29, z: 1.96, alto: 1.5 }, ...resto], ...mais });
export const PANOS = (mais: Partial<Ator> = {}) => [pano(-1, mais), pano(1, mais), SANEFA];
/** Canhao de luz: o pe do feixe corre o chao e a ponta de cima fica presa la no alto. */
const feixe = (lado: -1 | 1, pes: [em: number, x: number][], z = 1.9, alfa = 0.8): Ator => ({
  imagem: 'palco/feixe', pe: true, chaves: pes.map(([em, x], i) => ({ em, x, giro: Math.atan2(lado * 1.1 - x, FEIXE_ALTO), ...(i ? {} : { y: 0.68, z, alto: FEIXE_ALTO, alfa }) })),
});
export const PARADOS = [feixe(-1, [[0, 0]]), feixe(1, [[0, 0]])];
export const FRENTE: Ator[] = [-1, 1].flatMap((l): Ator[] => [
  { peca: ['clareira', 1], vira: l > 0, tinta: 0x5a5a9a, balanca: { quanto: 0.006, ritmo: 0.0015, giro: 0.02 }, chaves: [{ em: 0, x: l * 0.66, y: -0.34, z: 0.8, alto: 0.7 }] },
  { peca: ['clareira', 0], vira: l > 0, tinta: 0x3a3a70, balanca: { quanto: 0.004, ritmo: 0.0019, giro: 0.015 }, chaves: [{ em: 0, x: l * 0.7, y: 0.42, z: 0.55, alto: 0.6 }] },
  { peca: ['clareira', 2], vira: l > 0, tinta: 0x4a4a88, chaves: [{ em: 0, x: l * 1.05, y: -0.1, z: 1.15, alto: 2.2 }] },
]);
export const ele = (pose: Ator['pose'], quadro: number, chave: Omit<Chave, 'em'> = {}, mais: Partial<Ator> = {}, ...resto: Chave[]): Ator => ({
  pose, quadro, vira: true, chaves: [{ em: mais.quando?.[0] ?? 0, x: 0, y: PE, z: 2, alto: 1.2, ...chave }, ...resto], ...mais,
});
export const POEIRA = { quantos: 34, cor: 0xffe9b0, tam: 0.004, z: [0.5, 2.4] as Tempo, anda: [0.02, -0.03] as Tempo, alfa: 0.6 };
export const VAGALUMES = { quantos: 26, cor: 0xd8ff7a, tam: 0.006, z: [0.5, 2.6] as Tempo, anda: [0.03, -0.05] as Tempo, alfa: 0.9 };
const CONFETE = (anda: Tempo, quantos = 34): Mundo['campos'] => [0xff4d8d, 0xffd23f, 0x4de3ff, 0xfff6df].map((cor, i) => ({ quantos, cor, tam: 0.011, z: [0.4 + i * 0.1, 2.6] as Tempo, anda: [anda[0] * (1 + i * 0.3), anda[1] * (1 + i * 0.2)] as Tempo, rastro: 1.2, alfa: 0.95 }));
export const raios = (z: number, alto: number, alfa: number, y = -0.1): Ator => ({ imagem: 'palco/raios', chaves: [{ em: 0, y, z, alto: alto * 0.4, alfa: 0 }, { em: 0.1, alto, alfa, curva: 'bate' }, { em: 1, giro: 0.7, curva: 'reta' }] });
const GIRA: Partial<Ator> = { peca: ['giro', 0], pe: true, anima: { casas: [0, 1, 2, 3], ms: 42 } };
/** Onda de vento abrindo rente ao chao. */
const onda = (de: number, ate: number, z = 1.85): Ator => ({ imagem: 'palco/anel', quando: [de, ate], chaves: [{ em: de, y: PE, z, alto: 0.08 }, { em: ate, alto: 1.05, alfa: 0, giro: 0.12, curva: 'bate' }] });

/** Atras do pano: [pose, quadro]. A ultima e a selfie, com o clarao. */
const SOMBRAS: [NonNullable<Ator['pose']>, number][] = [['vitoria', 1], ['muque', 1], ['muque', 2], ['selfie', 2]];

/** O caminho do redemoinho pelo palco: longe, raspando na lente, e de volta ao centro. */
const VOLTA: Chave[] = [{ em: 0, x: 0, y: PE, z: 1.95, alto: 1.3, giro: 0 }, { em: 0.22, x: 0.6, z: 2.3, giro: 0.14 }, { em: 0.5, x: -0.5, z: 1.12, giro: -0.16 }, { em: 0.72, x: 0.42, z: 1.6, giro: 0.12 }, { em: 1, x: 0, z: 1.8, giro: 0 }];
const atrasado = (quanto: number, alfa: number): Ator => ({ ...GIRA, chaves: VOLTA.map((c, i) => ({ ...c, em: i ? Math.min(1, c.em + quanto) : 0, ...(i ? {} : { alfa }) })) });

export const ENTRADA_DO_THALUXO: Cena = {
  id: 'entrada-do-thaluxo',
  livre: true,
  faixa: 56,
  texto: { cor: '#ffd23f', contorno: '#3a0418' },
  planos: [
    {
      // A camera atravessa as folhas e acha um palco onde nao tinha nada. Os canhoes procuram ate se encontrar na cortina.
      dura: 2900,
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.008,
        camera: [{ em: 0, x: 0.16, y: -0.08, z: -0.95, giro: 0.03 }, { em: 0.8, x: 0, y: -0.2, z: 0.3, giro: 0 }, { em: 1, z: 0.36, curva: 'reta' }],
        atores: [mata(), TABLADO, ele('parada', 0), ...PANOS(), ...FRENTE,
          feixe(-1, [[0, 1.5], [0.3, -1.1], [0.55, 0.5], [0.72, 0]]), feixe(1, [[0, -1.4], [0.26, 0.9], [0.5, -0.7], [0.72, 0]]),
          { luz: 0xffd98a, chaves: [{ em: 0, y: 0.1, z: 1.9, alto: 1, alfa: 0 }, { em: 0.7 }, { em: 0.78, alto: 2.9, alfa: 0.55, curva: 'bate' }] }],
        campos: [POEIRA, VAGALUMES],
      } }],
      veu: { cor: 0x05020c, alfa: [0.75, 0] },
      sons: [{ em: 100, som: 'vento' }, { em: 700, som: 'tambor' }, { em: 1400, som: 'tambor' }, { em: 2080, som: 'gongo' }],
    },
    {
      // Rente ao chao: os tenis batendo o pe.
      dura: 1250,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -0.24, y: 0.4, z: 1.18 }, { em: 1, x: 0.1, y: 0.42, z: 1.3, curva: 'reta' }],
        atores: [mata(), TABLADO, ele('parada', 0, {}, { balanca: { quanto: 0.014, ritmo: 0.021, giro: 0.02 } }), ...PANOS({ balanca: { quanto: 0.003, ritmo: 0.004 } }), ...PARADOS],
        campos: [POEIRA],
      } }],
      sons: [150, 450, 750, 1050].map((em) => ({ em, som: 'tapinha' as const })),
    },
    {
      // Uma lampada acende atras do pano, e ele acha que ninguem esta vendo.
      dura: 2700,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, y: -0.27, z: 0.72 }, ...SOMBRAS.flatMap((_, i): Chave[] => [{ em: 0.02 + i * 0.25, curva: 'reta' }, { em: 0.09 + i * 0.25, x: i % 2 ? 0.05 : -0.05, z: 0.8 + i * 0.07, giro: i % 2 ? 0.035 : -0.035, curva: 'bate' }])],
        atores: [mata(0x4a4080), ...PANOS(),
          { luz: 0xffb347, chaves: [{ em: 0, y: -0.25, z: 1.955, alto: 0.6, alfa: 0 }, { em: 0.08, alto: 2.1, alfa: 0.95, curva: 'bate' }] },
          ...SOMBRAS.map(([pose, quadro], i) => {
            const de = 0.03 + i * 0.25;
            return ele(pose, quadro, { z: 1.95, alto: 1.32, alfa: 0.4 }, { tinta: 0x2a0210, quando: [de, i === 3 ? 1 : de + 0.25] }, { em: de + 0.05, alto: 1.2, alfa: 0.74, curva: 'bate' });
          }),
          { luz: 0xfff6df, quando: [0.86, 1], chaves: [{ em: 0.86, x: -0.4, y: -0.42, z: 1.94, alto: 0.2 }, { em: 0.9, alto: 1.5, curva: 'bate' }, { em: 1, alfa: 0 }] }],
        campos: [POEIRA],
      } }],
      sons: [{ em: 60, som: 'tique' }, { em: 780, som: 'tapinha' }, { em: 1450, som: 'tapinha' }, { em: 2320, som: 'flash' }],
    },
    {
      // Espia pela beirada. Da de cara com quem esta jogando. Volta.
      dura: 2100,
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.008,
        camera: [{ em: 0, x: -0.5, y: -0.1, z: 0.42 }, { em: 0.5, x: -0.56, y: -0.16, z: 0.56 }, { em: 0.56, x: -0.66, y: -0.26, z: 0.98, curva: 'bate' }, { em: 0.84 }, { em: 1, x: -0.4, y: -0.12, z: 0.6, curva: 'bate' }],
        atores: [mata(), TABLADO, ...PANOS(), ...PARADOS,
          ele('selfie', 0, { x: -0.1, z: 1.99 }, { quando: [0, 0.52] }, { em: 0.12 }, { em: 0.3, x: -0.52, giro: -0.3, curva: 'bate' }),
          ele('apanha', 0, { x: -0.52, z: 1.99, giro: -0.3, alto: 1.3 }, { quando: [0.52, 0.94], sacode: 0.008 }, { em: 0.58, alto: 1.2, curva: 'bate' }, { em: 0.8 }, { em: 0.94, x: 0, giro: 0.1, curva: 'acelera' }),
          { minha: true, pose: 'parada', chaves: [{ em: 0, x: -1.0, y: 0.72, z: 1.3, alto: 0.98 }] }],
        campos: [POEIRA],
      } }],
      sons: [{ em: 260, som: 'passinhos' }, { em: 1100, som: 'pancada' }, { em: 1700, som: 'vento' }],
    },
    {
      // A sombra pega impulso, o pano estufa, o tambor aperta.
      dura: 1700,
      tremor: [0, 9],
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, y: -0.12, z: 0.3 }, { em: 1, y: -0.24, z: 1.08, giro: 0.07, curva: 'acelera' }],
        atores: [mata(0x4a4080), TABLADO, ...PANOS({ sacode: 0.012 }), ...PARADOS,
          { luz: 0xff7a3a, chaves: [{ em: 0, y: -0.25, z: 1.955, alto: 1.6, alfa: 0.6 }, { em: 1, alto: 3, alfa: 1, curva: 'acelera' }] },
          ele('parada', 0, { z: 1.95, y: 0.44, alto: 1.08, alfa: 0.74 }, { tinta: 0x2a0210, rodopia: { voltas: 6, freia: false } })],
        campos: [{ ...POEIRA, quantos: 60, anda: [0, -0.7], rastro: 2 }],
      } }],
      sons: [0, 380, 680, 900, 1070, 1200, 1310, 1410, 1500, 1590].map((em) => ({ em, som: 'tambor' as const })),
    },
    {
      // Abre. O vento empurra a camera e quem esta na frente.
      dura: 1900,
      tremor: [22, 3],
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, y: -0.24, z: 1.08, giro: 0.07 }, { em: 0.3, y: -0.1, z: 0.12, giro: -0.03, curva: 'bate' }, { em: 1, z: 0.3, giro: 0.02 }],
        atores: [mata(0xb09ad0), raios(2.9, 4.2, 0.75), TABLADO,
          pano(-1, { sacode: 0.004 }, { em: 0.28, x: -1.02, giro: 0.1, curva: 'bate' }), pano(1, { sacode: 0.004 }, { em: 0.28, x: 1.02, giro: -0.1, curva: 'bate' }), SANEFA,
          { luz: 0xffe27a, chaves: [{ em: 0, y: -0.15, z: 1.94, alto: 0.5 }, { em: 0.16, alto: 4.2, alfa: 0.9, curva: 'bate' }, { em: 0.7, alto: 2.6, alfa: 0.4 }] },
          { ...GIRA, chaves: [{ em: 0, y: PE, z: 1.95, alto: 0.7 }, { em: 0.14, alto: 1.45, curva: 'bate' }, { em: 1, alto: 1.3 }], balanca: { quanto: 0.02, ritmo: 0.012, giro: 0.09 } },
          onda(0.02, 0.4), onda(0.24, 0.62), onda(0.46, 0.84), onda(0.66, 1),
          { minha: true, pose: 'defesa', sacode: 0.006, chaves: [{ em: 0, x: -0.66, y: 0.74, z: 1.3, alto: 0.98 }, { em: 0.3, x: -0.9, giro: -0.14, curva: 'bate' }, { em: 1, x: -0.96, giro: -0.1 }] },
          ...PARADOS],
        campos: CONFETE([0.5, -0.9]),
      } }],
      sons: [{ em: 0, som: 'explode' }, { em: 60, som: 'plateia' }, { em: 250, som: 'vento' }, { em: 1100, som: 'vento' }],
    },
    {
      // O redemoinho passeia pelo palco inteiro e raspa na lente. A camera corre atras.
      dura: 2500,
      lenta: { de: 1130, ate: 1420, vel: 0.4 },
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.02,
        camera: [{ em: 0, y: -0.1, z: 0.3 }, { em: 0.22, x: 0.3, z: 0.42, giro: 0.07 }, { em: 0.5, x: -0.26, y: -0.24, z: -0.16, giro: -0.09 }, { em: 0.72, x: 0.2, y: -0.14, z: 0.24, giro: 0.06 }, { em: 1, x: 0, y: -0.14, z: 0.5, giro: 0 }],
        atores: [mata(0xb09ad0), raios(2.9, 4.2, 0.6), TABLADO, pano(-1, {}, { em: 0.001, x: -1.02, giro: 0.1 }), pano(1, {}, { em: 0.001, x: 1.02, giro: -0.1 }), SANEFA,
          feixe(-1, [[0, 0], [0.22, 0.8], [0.5, -0.6], [0.72, 0.5], [1, 0]]), feixe(1, [[0, 0], [0.26, 0.8], [0.54, -0.6], [0.76, 0.5], [1, 0]]),
          atrasado(0.05, 0.22), atrasado(0.025, 0.4), { ...GIRA, chaves: VOLTA }],
        campos: [...CONFETE([1.8, -0.5])!, { quantos: 40, cor: 0xcfe6ff, tam: 0.004, z: [0.35, 1.6], anda: [3.2, 0], alfa: 0.6 }],
      } }],
      sons: [{ em: 0, som: 'vento' }, { em: 620, som: 'vento' }, { em: 1180, som: 'vento' }, { em: 1900, som: 'vento' }],
    },
    {
      // O corpo aparece rodando la dentro, freia, crava, e a camera se joga no rosto: dali a novela congela.
      dura: 2150,
      congela: { em: 1120, dura: 240 },
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, y: -0.14, z: 0.5 }, { em: 0.5, y: -0.1, z: 0.24, giro: -0.03 }, { em: 0.56, y: -0.16, z: 0.42, giro: 0, curva: 'bate' }, { em: 0.78, z: 0.46 }, { em: 1, y: -0.46, z: 1.36, curva: 'acelera' }],
        atores: [mata(0xb09ad0), raios(2.9, 4.6, 0.85), TABLADO, pano(-1, {}, { em: 0.001, x: -1.02, giro: 0.1 }), pano(1, {}, { em: 0.001, x: 1.02, giro: -0.1 }), SANEFA, ...PARADOS,
          ele('selfie', 0, { z: 1.8, alfa: 0 }, { quando: [0, 0.52], rodopia: { voltas: 4, freia: true } }, { em: 0.2, alfa: 1 }),
          { ...GIRA, quando: [0, 0.42], chaves: [{ em: 0, y: PE, z: 1.79, alto: 1.3 }, { em: 0.42, alto: 0.85, alfa: 0 }] },
          ele('selfie', 1, { z: 1.8, alto: 1.42 }, { quando: [0.52, 1] }, { em: 0.58, alto: 1.2, curva: 'bate' }),
          onda(0, 0.3), onda(0.2, 0.5), onda(0.52, 0.8, 1.7), onda(0.56, 0.9, 1.6),
          { luz: 0xffe27a, quando: [0.5, 1], chaves: [{ em: 0.5, y: -0.1, z: 1.85, alto: 0.4 }, { em: 0.6, alto: 3.4, curva: 'bate' }, { em: 1, alto: 2.4, alfa: 0.4 }] },
          { imagem: 'palco/riscos', quando: [0.76, 1], chaves: [{ em: 0.76, y: -0.3, z: 1.75, alto: 1.7, alfa: 0 }, { em: 0.86, alfa: 0.9 }, { em: 1, y: -0.44, alto: 0.75 }] }],
        campos: CONFETE([0.1, 0.45], 26),
      } }],
      sons: [{ em: 0, som: 'vento' }, { em: 900, som: 'derrapa' }, { em: 1120, som: 'pisao' }, { em: 1200, som: 'plateia' }, { em: 1750, som: 'vento' }],
    },
  ],
};
