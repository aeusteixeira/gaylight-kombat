import type { Ator, Cena } from './tipos';

const ESTRELAS = { quantos: 150, cor: 0xfff1d6, tam: 0.013, z: [2, 7] as [number, number], alfa: 0.9 };
const POEIRA = { quantos: 26, cor: 0xd8cbe8, tam: 0.004, z: [0.4, 1.8] as [number, number], anda: [0.02, -0.03] as [number, number], alfa: 0.55 };
const CHUVA = { quantos: 90, cor: 0xb8d8ff, tam: 0.0035, z: [0.35, 2.4] as [number, number], anda: [-0.3, 3.2] as [number, number], rastro: 2.2, alfa: 0.6 };

/** O chao da Lua em cinco distancias, com a Terra la no fundo. O horizonte fica em y = 0. */
const LUA: Ator[] = [
  { imagem: 'soriri/terra', chaves: [{ em: 0, x: -3.1, y: -3.1, z: 9, alto: 3.9 }, { em: 1, giro: 0.12, curva: 'reta' }] },
  { peca: ['orbita', 6], chaves: [{ em: 0, x: 4.6, y: -3.2, z: 9.5, alto: 1.9 }] },
  { imagem: 'soriri/lua-montes', repete: 2, chaves: [{ em: 0, y: -0.24, z: 5.4, alto: 0.95 }] },
  { imagem: 'soriri/lua-montes', repete: 2, tinta: 0xc9bfe6, chaves: [{ em: 0, x: 1.9, y: -0.02, z: 3.9, alto: 0.6 }] },
  { imagem: 'soriri/lua-chao', repete: 2, tinta: 0xd8cdf0, chaves: [{ em: 0, x: 0.9, y: 0.5, z: 3.1, alto: 1.3 }] },
  { imagem: 'soriri/lua-chao', repete: 2, chaves: [{ em: 0, y: 0.5, z: 2.2, alto: 0.95 }] },
  { imagem: 'soriri/lua-chao', repete: 2, chaves: [{ em: 0, x: 1.3, y: 0.7, z: 1.6, alto: 0.9 }] },
  { peca: ['orbita', 8], pe: true, chaves: [{ em: 0, x: 0.95, y: 0.36, z: 2.02, alto: 0.95 }] },
  { imagem: 'soriri/lua-chao', repete: 2, chaves: [{ em: 0, x: 0.6, y: 0.62, z: 1.12, alto: 0.6 }] },
  { peca: ['orbita', 9], pe: true, chaves: [{ em: 0, x: -0.5, y: 0.47, z: 0.98, alto: 0.17, giro: -0.3 }] },
  { imagem: 'soriri/lua-pedras', chaves: [{ em: 0, y: 0.31, z: 0.52, alto: 0.3 }] },
];

/** Nuvem na lente e, la em cima, o que gira em volta da Terra. */
const SUBIDA: Ator[] = [
  ...[[-1.3, 0.1, 2.3], [1.5, -0.3, 2], [-0.8, -0.7, 1.4], [0.95, -1.1, 1.5], [0.2, -1.5, 2.6], [-0.45, -1.5, 0.62], [0.7, -1.9, 0.75], [-1.5, -2.2, 2.4], [1.5, -2.5, 2.2], [-0.3, -2.6, 0.55]]
    .map(([x, y, z], i): Ator => ({ peca: ['orbita', i % 3 === 1 ? 2 : 3], vira: i % 2 === 0, chaves: [{ em: 0, x, y, z, alto: 1.15, alfa: 0.94 }] })),
  { peca: ['orbita', 7], chaves: [{ em: 0, x: 1.1, y: -5.6, z: 1.7, alto: 0.6 }, { em: 1, giro: 0.9, curva: 'reta' }] },
  { peca: ['orbita', 9], chaves: [{ em: 0, x: -0.75, y: -6.4, z: 1.2, alto: 0.3 }, { em: 1, giro: -2.4, curva: 'reta' }] },
  { peca: ['orbita', 4], chaves: [{ em: 0, x: -0.95, y: -8.6, z: 1.5, alto: 0.75 }, { em: 1, x: -0.5, giro: 0.7, curva: 'reta' }] },
  { peca: ['orbita', 7], chaves: [{ em: 0, x: 0.8, y: -9.3, z: 1.25, alto: 0.7 }, { em: 1, giro: -0.8, curva: 'reta' }] },
  { peca: ['orbita', 5], quando: [0.62, 0.92], chaves: [{ em: 0.62, x: 1.9, y: -11, z: 1.7, alto: 0.7 }, { em: 0.92, x: -2, y: -9.2, curva: 'reta' }] },
  { peca: ['orbita', 7], chaves: [{ em: 0, x: -0.5, y: -10.5, z: 0.6, alto: 0.4 }, { em: 1, giro: 1.4, curva: 'reta' }] },
  { peca: ['orbita', 6], chaves: [{ em: 0, x: 1.7, y: -11.6, z: 3, alto: 1.1 }] },
];

/** Fatality da Soriri: o 69 leva a outra para a Lua, com toda a educacao. La nao tem ar. */
export const CORRIDA_SEM_VOLTA: Cena = {
  id: 'corrida-sem-volta',
  faixa: 44,
  texto: { cor: '#ffd23f', contorno: '#1a1430' },
  planos: [
    {
      // A camera vem de tras da chuva ate a porta, e a outra passa voando por ela.
      dura: 2300,
      fundo: 0x0c0a1c,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: 0.1, y: -0.03, z: -0.2 }, { em: 0.5, x: -0.04, y: -0.12, z: 0, curva: 'bate' }, { em: 1, x: 0, y: -0.09, z: 0.1 }],
        atores: [
          { imagem: 'soriri/porta', chaves: [{ em: 0, x: 0, y: 0.03, z: 1.4, alto: 2.6 }] },
          { pose: 'apanha', quando: [0.3, 0.52], chaves: [{ em: 0.3, x: 0.75, y: 0.5, z: 0.3, alto: 0.75, giro: 0.4 }, { em: 0.52, x: 0.12, y: 0.63, z: 1.38, alto: 0.84, giro: -0.5, curva: 'acelera' }] },
          { pose: 'apanha', quando: [0.52, 1], sacode: 0.004, chaves: [{ em: 0.52, x: 0.12, y: 0.63, z: 1.38, alto: 0.84, giro: -0.5 }, { em: 0.6, giro: 0, curva: 'bate' }] },
        ],
        campos: [CHUVA],
      } }],
      sons: [{ em: 0, som: 'menu' }, { em: 700, som: 'vento' }, { em: 1190, som: 'pancada' }, { em: 1950, som: 'porta' }],
      texto: 'PODE ENTRAR. JÁ TÁ PAGO!',
    },
    {
      // Cara amassada no vidro, a cidade descendo atras.
      dura: 1700,
      fundo: 0x1a1048,
      borrao: true,
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.012,
        camera: [{ em: 0, z: -0.12, giro: -0.05 }, { em: 1, z: 0.04, y: -0.03, giro: 0.03 }],
        atores: [
          { vitima: 0, quando: [0.12, 1], sacode: 0.012, chaves: [{ em: 0.12, x: 0.02, y: 0.4, z: 1.5, alto: 1 }, { em: 0.26, y: -0.05, z: 1.03, alto: 0.98, giro: 0.05, curva: 'bate' }, { em: 1, y: -0.03, giro: -0.06 }] },
          { imagem: 'soriri/porta', tinta: 0xb89ac8, chaves: [{ em: 0, x: -0.4, y: 0, z: 1.8, alto: 7 }] }, // o banco de tras
          { imagem: 'soriri/janela', chaves: [{ em: 0, y: 0.15, z: 1, alto: 1.8 }] },
        ],
        campos: [{ ...CHUVA, quantos: 60, anda: [0, 6], z: [0.4, 1] }],
      } }],
      tremor: [3, 14],
      sons: [{ em: 0, som: 'buzina' }, { em: 420, som: 'pancada' }, { em: 700, som: 'derrapa' }, { em: 1200, som: 'grave' }],
      texto: 'BOTA O CINTO, HEIN?',
    },
    {
      // Na rua: empina, treme e dispara. A camera levanta a cabeca atras dele.
      dura: 1500,
      fundo: 0x0c0a1c,
      borrao: true,
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.012,
        camera: [{ em: 0, x: -0.15, y: 0.12, z: -0.05 }, { em: 0.6, x: 0, y: 0.08, z: 0.1 }, { em: 0.85, y: -0.12, z: 0, giro: 0.05, curva: 'acelera' }, { em: 1, y: -0.14 }],
        atores: [
          { imagem: 'soriri/rua', chaves: [{ em: 0, y: -0.02, z: 2.2, alto: 3 }] },
          { peca: ['taxi', 0], sacode: 0.014, quando: [0, 0.86], chaves: [{ em: 0, y: 0.28, z: 1, alto: 0.6 }, { em: 0.25 }, { em: 0.55, y: 0.2, giro: -1.35, curva: 'bate' }, { em: 0.62, y: 0.24 }, { em: 0.86, y: -1.4, giro: -1.57, curva: 'acelera' }] },
          { peca: ['explosao', 1], quando: [0.6, 0.8], chaves: [{ em: 0.6, y: 0.42, z: 1.02, alto: 0.25 }, { em: 0.8, y: 0.3, alto: 0.95, alfa: 0, curva: 'bate' }] },
          ...[-1, 1].map((l): Ator => ({ peca: ['nuvem', 4], vira: l > 0, quando: [0.62, 1], chaves: [{ em: 0.62, x: l * 0.08, y: 0.42, z: 0.97, alto: 0.2 }, { em: 1, x: l * 0.5, y: 0.36, alto: 0.7, alfa: 0, curva: 'bate' }] })),
        ],
        campos: [CHUVA],
      } }],
      tremor: [2, 16],
      sons: [{ em: 0, som: 'buzina' }, { em: 375, som: 'derrapa' }, { em: 920, som: 'explode' }, { em: 960, som: 'vento' }],
    },
    {
      // Tomada unica: da cidade la embaixo, pelas nuvens, ate o espaco. A camera sobe grudada no taxi.
      dura: 3900,
      fundo: 0x0c0620,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/espaco', foco: [0.97, 0.03] },
        { tipo: 'mundo', mundo: {
          mao: 0.012,
          camera: [{ em: 0, x: 0.25, y: 0.75, z: -0.1, giro: 0.12 }, { em: 0.12, y: 0.55, x: 0.2 }, { em: 0.72, x: -0.06, y: -7.4, z: -0.25, giro: -0.08, curva: 'reta' }, { em: 1, x: 0, y: -10.6, z: 0.15, giro: 0 }],
          atores: [
            ...SUBIDA,
            { peca: ['taxi', 0], sacode: 0.012, chaves: [{ em: 0, y: 1.7, z: 1, alto: 0.6, giro: -1.57 }, { em: 0.12, y: 0.6, curva: 'bate' }, { em: 0.72, y: -7.3, giro: -1.5, curva: 'reta' }, { em: 1, y: -11.15, z: 4, giro: -1.57 }] },
            { peca: ['nuvem', 4], sacode: 0.03, quando: [0.12, 0.76], chaves: [{ em: 0.12, y: 1.02, z: 1.03, alto: 0.34 }, { em: 0.72, y: -6.88, alfa: 0.5, curva: 'reta' }, { em: 0.76, alfa: 0 }] },
          ],
          campos: [{ ...ESTRELAS, rastro: 0.7 }],
        } },
        { tipo: 'menu', contador: '# KM', conta: [1, 384400], x: [0.76, 0.76], y: [0.83, 0.83] },
      ],
      tremor: [12, 0],
      sons: [{ em: 100, som: 'vento' }, { em: 1000, som: 'vento' }, { em: 1650, som: 'vento' }, { em: 2700, som: 'vento' }, { em: 3300, som: 'buzina' }, { em: 3900, som: 'estrela' }],
    },
    {
      // Da Terra para o chao: o taxi larga ela devagarinho (pouca gravidade) e sai por cima da camera.
      dura: 4400,
      fundo: 0x0c0620,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/espaco', foco: 0.45 }, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -1.1, y: -1.25, z: -0.5, giro: 0.1 }, { em: 0.36, x: 0, y: -0.05, z: 0, giro: 0, curva: 'suave' }, { em: 1, x: 0.05, y: 0.04, z: 0.14 }],
        atores: [
          ...LUA,
          { peca: ['taxi', 0], quando: [0.08, 0.72], balanca: { quanto: 0.008, ritmo: 0.012 }, chaves: [{ em: 0.08, x: -2.4, y: -1.5, z: 3, alto: 0.5, giro: 0.4 }, { em: 0.3, x: -0.1, y: -0.12, z: 1.35, giro: 0, curva: 'bate' }, { em: 0.46 }, { em: 0.72, x: 0.5, y: -0.42, z: 0.18, giro: -0.35, curva: 'acelera' }] },
          { pose: 'apanha', quando: [0.36, 0.56], chaves: [{ em: 0.36, x: -0.1, y: 0.1, z: 1.37, alto: 0.1 }, { em: 0.42, x: -0.02, y: -0.02, z: 1.05, alto: 0.4, giro: -0.6, curva: 'reta' }, { em: 0.56, x: 0, y: 0.38, giro: 0.15, curva: 'acelera' }] },
          { pose: 'apanha', quando: [0.56, 0.72], chaves: [{ em: 0.56, x: 0, y: 0.38, z: 1.05, alto: 0.4, giro: 0.15 }, { em: 0.64, x: 0.02, y: 0.24, giro: -0.1, curva: 'bate' }, { em: 0.72, x: 0.03, y: 0.38, giro: 0, curva: 'acelera' }] },
          { pose: 'parada', quando: [0.72, 1], chaves: [{ em: 0.72, x: 0.03, y: 0.38, z: 1.05, alto: 0.4 }] },
          ...[0.56, 0.72].map((t): Ator => ({ peca: ['nuvem', 5], quando: [t, t + 0.14], chaves: [{ em: t, x: 0.02, y: 0.36, z: 1.04, alto: 0.1, alfa: 0.9 }, { em: t + 0.14, alto: 0.34, y: 0.28, alfa: 0, curva: 'bate' }] })),
        ],
        campos: [ESTRELAS, POEIRA],
      } }],
      silencio: [3500, 900],
      sons: [{ em: 400, som: 'vento' }, { em: 1250, som: 'derrapa' }, { em: 1600, som: 'porta' }, { em: 2464, som: 'queda' }, { em: 2600, som: 'buzina' }, { em: 2900, som: 'vento' }],
      texto: 'VOCÊ CHEGOU AO SEU DESTINO.',
      textoEm: { y: 0.88, tam: 28 },
    },
    {
      // Respira fundo... e nao tem o que respirar. A camera fecha devagar, quase sem som, ate o gelo.
      dura: 4200,
      fundo: 0x0c0620,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/espaco', foco: 0.45 }, { tipo: 'mundo', mundo: {
        mao: 0.01,
        camera: [{ em: 0, x: 0.05, y: 0.04, z: 0.14 }, { em: 0.14, x: 0.04, y: 0.12, z: 0.32, curva: 'bate' }, { em: 0.7, x: 0.03, y: 0.12, z: 0.64, giro: 0.06 }, { em: 0.76, y: 0.14, z: 0.4, giro: 0, curva: 'bate' }, { em: 1, x: -0.05, y: 0.05, z: 0.1 }],
        atores: [
          ...LUA,
          { vitima: 1, pe: true, quando: [0, 0.3], sacode: 0.003, chaves: [{ em: 0, x: 0.03, y: 0.38, z: 1.05, alto: 0.36 }, { em: 0.06, alto: 0.43, curva: 'bate' }] },
          { vitima: 1, pe: true, quando: [0.3, 0.72], sacode: 0.009, balanca: { quanto: 0.003, ritmo: 0.02, giro: 0.05 }, chaves: [{ em: 0.3, x: 0.03, y: 0.38, z: 1.05, alto: 0.43 }, { em: 0.72, alto: 0.46, curva: 'acelera' }] },
          { peca: ['orbita', 10], quando: [0.02, 0.34], chaves: [{ em: 0.02, x: 0.0, y: 0.14, z: 1.03, alto: 0.05, alfa: 0.9 }, { em: 0.34, x: -0.22, y: 0, alto: 0.24, alfa: 0, curva: 'bate' }] },
          { vitima: 2, pe: true, quando: [0.72, 1], chaves: [{ em: 0.72, x: 0.03, y: 0.38, z: 1.05, alto: 0.56 }, { em: 0.77, alto: 0.49, curva: 'bate' }, { em: 0.84 }, { em: 1, y: 0.24, giro: 0.16 }] },
          { peca: ['orbita', 11], quando: [0.72, 0.92], chaves: [{ em: 0.72, x: 0.03, y: 0.16, z: 1.02, alto: 0.3 }, { em: 0.92, alto: 1.1, giro: 0.5, alfa: 0, curva: 'bate' }] },
        ],
        campos: [ESTRELAS, POEIRA],
      } }],
      veu: { cor: 0x0a1a4a, alfa: [0, 0.1] },
      silencio: [650, 2300],
      sons: [{ em: 0, som: 'sopro' }, { em: 3030, som: 'quebra' }, { em: 3040, som: 'grave' }, { em: 3500, som: 'estrela' }],
      texto: 'CADÊ O AR?!',
      textoEm: { y: 0.88 },
    },
    {
      // Da janela de casa, acenando para a Lua.
      dura: 2300,
      fundo: 0x0c0620,
      borrao: true,
      camadas: [
        { tipo: 'imagem', imagem: 'soriri/espaco', foco: 0, zoom: [1, 1.05] },
        { tipo: 'mundo', mundo: {
          camera: [{ em: 0, x: -0.12, z: -0.12 }, { em: 1, x: 0.06, z: 0.06 }],
          atores: [
            { vitima: 2, balanca: { quanto: 0.02, ritmo: 0.002 }, chaves: [{ em: 0, x: 0.1, y: -0.1, z: 3, alto: 0.34 }, { em: 1, x: 0.75, y: -0.42, giro: 2.4, curva: 'reta' }] },
            { peca: ['taxi', 0], chaves: [{ em: 0, x: 0.4, y: -0.5, z: 4, alto: 0.4, giro: 0.6 }, { em: 1, x: 1.3, y: 0.1, z: 1.4, giro: 0.4, curva: 'acelera' }] },
            { imagem: 'soriri/liga-frente', balanca: { quanto: 0.006, ritmo: 0.006, giro: 0.012 }, chaves: [{ em: 0, x: -0.45, y: 0.12, z: 0.9, alto: 0.9 }] },
          ],
          campos: [ESTRELAS],
        } },
      ],
      sons: [{ em: 0, som: 'menu' }, { em: 700, som: 'estrela' }, { em: 1800, som: 'buzina' }],
      texto: 'AVALIA COM CINCO ESTRELAS!',
    },
    {
      // O bloco de gelo rodando no espaco, com a Terra ficando para tras.
      dura: 2400,
      fundo: 0x0c0620,
      camadas: [{ tipo: 'imagem', imagem: 'soriri/espaco', foco: 0.45 }, { tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: -0.3 }, { em: 1, z: 0.1, giro: 0.08 }],
        atores: [
          { imagem: 'soriri/terra', chaves: [{ em: 0, x: -1.2, y: 1.7, z: 4, alto: 3.4 }, { em: 1, z: 5, giro: 0.2, curva: 'reta' }] },
          { peca: ['orbita', 7], chaves: [{ em: 0, x: 0.75, y: -0.3, z: 1.6, alto: 0.6 }, { em: 1, x: 0.6, giro: 0.6, curva: 'reta' }] },
          { peca: ['orbita', 7], vira: true, chaves: [{ em: 0, x: -0.45, y: -0.2, z: 0.6, alto: 0.3 }, { em: 1, x: -0.6, giro: -0.6, curva: 'reta' }] },
          { vitima: 2, chaves: [{ em: 0, x: 0.05, y: 0.12, z: 1, alto: 0.6, giro: -0.35 }, { em: 1, y: 0.1, giro: 0.3, curva: 'reta' }] },
        ],
        campos: [ESTRELAS, POEIRA],
      } }],
      veu: { cor: 0x0a0612, alfa: [0, 0.2] },
      sons: [{ em: 60, som: 'fatality' }],
      titulo: 'FATALITY',
      texto: 'a volta não está inclusa',
    },
  ],
};
