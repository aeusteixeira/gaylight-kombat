import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** Fatality da Pepe: ARTE NINJA, NOVELO MORTAL. Ela e a gata, dupla ninja, desfiam a outra e tricotam uma touca.
 *  Trilhas medidas para estes tempos: musica-novelo (furacao de 10 a 15,2 s, silencio ate 18,4, desfia ate 22) e musica-trico. */

const pe = true;
const TETO = 0.27; // altura em que se pisa no telhado
const SALA = 0.42; // chao da sala do trico
const PEPE = { texto: 'PEPE', cor: 0x2f7a86 };
/** Casas de pecas/ninja.png: 0 a dupla agachada, 1 e 2 selos de mao, 3 a gata tentando o selo, 4 a gata disfarcada, 5 Pepe correndo, 6 a disfarcada correndo,
 *  7 as duas miando, 8 e 9 furacoes, 10 a gata puxando o fio, 11 a cara da gata, 12 trico na cadeira, 13 as maos, 14 Pepe sem touca, 15 a gata dormindo. */
const J = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['ninja', n], chaves, ...mais });
/** Casas de pecas/ninja2.png: 0 a 3 Pepe correndo, 4 a 7 a disfarcada galopando, 8 Pepe de bracos cruzados, 9 a disfarcada de olho fechado, 10 a gata em outro selo,
 *  11 a gata puxando com forca, 12 o outro quadro do trico, 13 e 14 as maos tricotando, 15 Pepe sem touca, rindo. */
const Q = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['ninja2', n], chaves, ...mais });
/** Casas de pecas/dojo.png: 0 lua, 1 portal, 2 pagode, 3 bambu, 4 galho florido, 5 lanterna, 6 pinheiro, 7 nuvem, 8 gato de pedra, 9 cesta, 10 mesa, 11 braseiro,
 *  12 almofada, 13 fumaca, 14 fumaca sumindo, 15 tronco, 16 estrela de arremesso, 17 pergaminho, 18 emaranhado, 19 fio, 20 folha, 21 clarao, 22 risco de luz. */
const D = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['dojo', n], chaves, ...mais });
/** assets/cenas/novelo/<id>.png: 0 se apalpando, 1 desfiando, 2 novelo, 3 touca, 4 fio e 5 emaranhado na cor dela,
 *  6 e 7 o trico das maos, 8 e 9 o trico da cadeira (encaixam por cima do desenho da Pepe). */
const ELA = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['novelo/{ela}', n], pe, chaves, ...mais });
const SOMBRA = (x: number, z: number, alto = 0.09, y = TETO, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', tinta: 0x101030, chaves: [{ em: 0, x, y, z: z + 0.02, alto }], ...mais });
const mundo = (camera: Chave[], atores: Ator[], mais: Partial<Mundo> = {}): Plano['camadas'] => [{ tipo: 'mundo', mundo: { mao: 0.005, camera, atores, ...mais } }];

const NOITE = (): Ator => ({ imagem: 'pepe/ceu', junto: true, cobre: true, tinta: 0xa890ff, chaves: [{ em: 0, x: 0, y: 8, z: 30, alto: 104 }] });
const LUA = (x = 1.6, y = -1.5, alto = 4.4): Ator => D(0, [{ em: 0, x, y, z: 11, alto }], { junto: true });
const nuvem = (x: number, y: number, z: number, alto: number, anda = 0.3): Ator => D(7, [{ em: 0, x, y, z, alto }, { em: 1, x: x + anda, curva: 'reta' }], { vira: anda < 0, tinta: 0x9a90e0 });
/** Um telhado inteiro, com a cumeeira na altura de quem pisa nele. */
const TELHA = (z: number, x = 0, pisa = TETO, alto = 0.62, tinta = 0xffffff, copias = 2): Ator => ({ imagem: 'pepe/telhado', pe, repete: copias, semFim: copias > 0, tinta, chaves: [{ em: 0, x, y: pisa + alto * 0.79, z, alto }] });
/** O telhado da frente, com outro atras e outro embaixo: nenhuma fresta mostra o ceu. */
const TETOS = (): Ator[] => [TELHA(1.42, 1.9, TETO + 0.1, 0.7, 0x9c9ce0), TELHA(1.3), TELHA(1.28, 1.9, TETO + 0.46, 0.62, 0xc8c8f0)];
/** A vila escondida, em sete distancias. */
const VILA = (longe = 0): Ator[] => [
  NOITE(), LUA(), nuvem(-4, -1.9, 9, 2.6, 0.5), nuvem(3.6, -0.5, 8, 2, -0.5), nuvem(-1.5, -0.7, 7.4, 1.5, 0.4),
  { imagem: 'pepe/vila', pe, repete: 1, semFim: true, tinta: 0x6a68b8, chaves: [{ em: 0, x: 1.2, y: 1.7, z: 7 + longe, alto: 2.5 }] },
  { imagem: 'pepe/vila', pe, repete: 1, semFim: true, tinta: 0xa8a8e4, chaves: [{ em: 0, x: -0.6, y: 1.25, z: 4.6 + longe, alto: 1.7 }] },
  TELHA(3.3 + longe, 3.2, 0.72, 0.9, 0x7474b8), TELHA(3.1 + longe, 0.9, 0.56, 0.8, 0x8c8cd0), TELHA(2.95 + longe, 3.2, 1.02, 0.9, 0x8484c8),
];
const ENFEITES = (): Ator[] => [
  D(2, [{ em: 0, x: -1.75, y: 0.75, z: 2.9, alto: 1.75 }], { pe, tinta: 0xc4c4f0 }), D(1, [{ em: 0, x: 1.4, y: 0.62, z: 2.6, alto: 1.35 }], { pe, tinta: 0xd8d0f0 }),
  D(6, [{ em: 0, x: -0.75, y: 0.66, z: 2.5, alto: 0.85 }], { pe, tinta: 0xc0c0e8 }),
];
/** Perto da camera: passa rapido e da profundidade. */
const BEIRADA = (): Ator[] => [
  D(4, [{ em: 0, x: -0.72, y: -0.24, z: 0.72, alto: 0.6 }], { balanca: { quanto: 0.004, ritmo: 0.002, giro: 0.03 } }),
  D(5, [{ em: 0, x: 0.62, y: -0.3, z: 0.78, alto: 0.42 }], { balanca: { quanto: 0.004, ritmo: 0.002, giro: 0.06 } }),
  D(3, [{ em: 0, x: 0.95, y: 0.62, z: 0.85, alto: 0.9 }], { pe, tinta: 0x8890c0, balanca: { quanto: 0.003, ritmo: 0.002, giro: 0.02 } }),
];
const PETALAS: Mundo['campos'] = [{ quantos: 46, cor: 0xff9ccc, tam: 0.009, z: [0.4, 3], anda: [-0.35, 0.16], alfa: 0.9 }];
const RISCOS: Mundo['campos'] = [{ quantos: 90, cor: 0xffffff, tam: 0.005, z: [0.3, 3], anda: [-5, 0], alfa: 0.55, rastro: 0.7 }];
/** Folhas de ninja atravessando em varias distancias. */
const FOLHAS = (n = 9, de = 0, ate = 1): Ator[] => Array.from({ length: n }, (_, i): Ator => D(20, [{ em: de, x: 1.9 - (i % 3) * 0.3, y: -0.6 + ((i * 5) % 9) * 0.12, z: 0.6 + ((i * 7) % 9) * 0.2, alto: 0.12 + (i % 3) * 0.03, giro: i }, { em: ate, x: -2 - (i % 4) * 0.3, y: -0.3 + ((i * 4) % 9) * 0.12, giro: i + 7, curva: 'reta' }], { quando: [de, ate] }));
/** Fumaca de ninja: enche, segura e se desfaz. */
const PUF = (em: number, x: number, y: number, z: number, alto: number, dura = 0.22): Ator[] => [
  D(13, [{ em, x, y, z, alto: alto * 0.2 }, { em: em + dura * 0.3, alto, curva: 'bate' }, { em: em + dura * 0.6, alto: alto * 1.05 }], { quando: [em, em + dura * 0.6] }),
  D(14, [{ em: em + dura * 0.6, x, y, z, alto: alto * 1.05 }, { em: em + dura * 1.7, y: y - 0.12, alto: alto * 1.5, alfa: 0 }], { quando: [em + dura * 0.6, Math.min(1, em + dura * 1.7)] }),
];
/** O furacao: treme, pisca de tamanho e solta riscos. */
const FURIA = (n: 8 | 9, chaves: Chave[], quando: [number, number] = [0, 1]): Ator[] => [
  J(n, chaves, { quando, sacode: 0.012, balanca: { quanto: 0.02, ritmo: 0.03, giro: 0.06 } }),
  J(n, chaves.map((c) => ({ ...c, x: c.x === undefined ? undefined : c.x - 0.16, z: c.z === undefined ? undefined : c.z + 0.05, alto: c.alto === undefined ? undefined : c.alto * 1.12, alfa: 0.35 })), { quando, sacode: 0.02 }),
];
/** O fio esticado da boca da gata ate a outra, na cor dela: um pedaco emenda no outro. */
const FIO = (x0: number, y0: number, x1: number, y1: number, z: number, corre = 0, quando: [number, number] = [0, 1]): Ator[] => {
  const [longo, giro] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
  const n = Math.max(1, Math.round(longo / 0.26));
  const alto = longo / n / 0.95;
  return Array.from({ length: n }, (_, i): Ator => { const p = (i + 0.5) / n; return ELA(4, [{ em: quando[0], x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p, z, alto, giro }], { pe: false, quando, sacode: corre }); });
};
/** O fio solto, vindo de cima, balancando na frente do nariz. */
const PENDURADO: Ator[] = [0, 1, 2].map((i): Ator => ELA(4, [0, 0.25, 0.5, 0.75, 1].map((em, k): Chave => ({ em, x: (k % 2 ? 0.05 : -0.05) * (i + 0.6), y: -0.4 + i * 0.235, z: 0.95, alto: 0.25, giro: Math.PI / 2 + (k % 2 ? -0.2 : 0.2) })), { pe: false }));

/** A sala do trico, com a janela redonda. */
const CASA = (): Ator[] => [
  { imagem: 'pepe/sala', pe, chaves: [{ em: 0, x: 0, y: 1.16, z: 2.2, alto: 2.6 }] },
  { luz: 0xff8a30, chaves: [{ em: 0, x: 1.02, y: 0.25, z: 1.6, alto: 1.1, alfa: 0.5 }] },
];

export const NOVELO_MORTAL: Cena = {
  id: 'novelo-mortal', faixa: 44, baixo: true, musica: 'musica-novelo', texto: { cor: '#fff4e0', contorno: '#1c1440' },
  planos: [
    {
      // A lua, a vila, e a camera desce ate a dupla em cima do telhado.
      dura: 2900, lugar: 'VILA ESCONDIDA DA LÃ', sons: [{ em: 0, som: 'vento' }, { em: 1500, som: 'miau' }],
      camadas: mundo([{ em: 0, x: 0.6, y: -0.34, z: -0.4 }, { em: 0.62, x: 0.05, y: -0.02, z: 0, curva: 'suave' }, { em: 1, x: -0.12, y: 0, z: 0.28 }], [...VILA(), ...ENFEITES(), ...TETOS(), D(8, [{ em: 0, x: 0.72, y: TETO + 0.02, z: 1.36, alto: 0.42 }], { pe }), SOMBRA(-0.2, 1.25), J(0, [{ em: 0, x: -0.2, y: TETO + 0.01, z: 1.25, alto: 0.72 }], { pe }), BEIRADA()[2], ...FOLHAS(6, 0.3, 1)], { campos: PETALAS }),
      nome: PEPE, falaEm: 1700, texto: 'NIQUI. É HOJE.', textoEm: { tam: 34 },
    },
    {
      dura: 1350, borrao: true, sons: [{ em: 60, som: 'corte' }, { em: 360, som: 'corte' }, { em: 660, som: 'corte' }, { em: 960, som: 'corte' }],
      camadas: mundo([{ em: 0, x: 0.1, y: 0, z: -0.1 }, { em: 1, x: -0.04, y: -0.04, z: 0.3 }], [NOITE(), LUA(0, -0.4, 7), nuvem(-2.5, 0.9, 6, 2), nuvem(2.6, 1.1, 5, 2, -0.4), J(1, [{ em: 0, x: 0, y: 0.7, z: 1.3, alto: 1.2 }], { pe, anima: { casas: [1, 2], ms: 150 }, sacode: 0.004 }),
        D(22, [{ em: 0.1, x: -0.9, y: -0.2, z: 1.1, alto: 0.6 }, { em: 0.3, x: 1.2, y: 0.1, alfa: 0, curva: 'bate' }], { quando: [0.1, 0.3] }), D(22, [{ em: 0.5, x: 0.9, y: -0.2, z: 1.1, alto: 0.6 }, { em: 0.7, x: -1.2, y: 0.1, alfa: 0, curva: 'bate' }], { vira: true, quando: [0.5, 0.7] }), ...FOLHAS(8).map((a): Ator => ({ ...a, chaves: a.chaves.map((c) => (c.z ? { ...c, z: c.z + 1 } : c)) }))], { campos: RISCOS }),
    },
    {
      // A gata faz o que da.
      dura: 1550, sons: [{ em: 500, som: 'estrela' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.05, z: 0 }, { em: 1, y: 0.02, z: 0.22 }], [...VILA(), ...TETOS(), D(17, [{ em: 0, x: 0.52, y: TETO + 0.02, z: 1.3, alto: 0.32 }], { pe }), SOMBRA(-0.05, 1.2, 0.07), J(3, [{ em: 0, x: -0.05, y: TETO + 0.01, z: 1.2, alto: 0.68 }], { pe, quando: [0, 0.5] }), Q(10, [{ em: 0.5, x: -0.05, y: TETO + 0.01, z: 1.2, alto: 0.68 }], { pe, sacode: 0.006, quando: [0.5, 1] }), ...BEIRADA()], { campos: PETALAS }),
      texto: '"MIAU... NO JUTSU?"', falaEm: 350, textoEm: { tam: 26 },
    },
    {
      // POOF: duas Pepes.
      dura: 2800, sons: [{ em: 250, som: 'puf' }], tremor: [5, 0],
      camadas: mundo([{ em: 0, x: -0.12, y: 0, z: 0.06 }, { em: 0.35, x: -0.05, y: 0, z: 0 }, { em: 1, x: 0.08, y: 0, z: 0.1 }], [...VILA(), ...ENFEITES(), ...TETOS(), SOMBRA(-0.62, 1.25), SOMBRA(-0.04, 1.25), SOMBRA(0.68, 1.25),
        Q(8, [{ em: 0, x: -0.62, y: TETO + 0.01, z: 1.25, alto: 0.88 }], { pe }),
        J(3, [{ em: 0, x: -0.04, y: TETO + 0.01, z: 1.25, alto: 0.5 }], { pe, quando: [0, 0.12] }), J(4, [{ em: 0.12, x: -0.04, y: TETO + 0.01, z: 1.25, alto: 0.88 }], { pe, quando: [0.12, 0.5] }), Q(9, [{ em: 0.5, x: -0.04, y: TETO + 0.01, z: 1.25, alto: 0.88 }], { pe, quando: [0.5, 0.68] }), J(4, [{ em: 0.68, x: -0.04, y: TETO + 0.01, z: 1.25, alto: 0.88 }], { pe, quando: [0.68, 1] }), ...PUF(0.08, -0.04, -0.12, 1.2, 0.9),
        { pose: 'parada', pe, vira: true, chaves: [{ em: 0, x: 0.68, y: TETO + 0.01, z: 1.25, alto: 0.66 }], balanca: { quanto: 0.006, ritmo: 0.02 } }], { campos: PETALAS }),
      texto: '"QUAL DAS DUAS É A GATA?"', falaEm: 1150, textoEm: { tam: 26 },
    },
    {
      dura: 1400, borrao: true, sons: [{ em: 150, som: 'miau' }],
      camadas: mundo([{ em: 0, y: 0, z: -0.05 }, { em: 0.2, z: 0.12, curva: 'bate' }, { em: 1, z: 0.2 }], [NOITE(), LUA(0, -0.6, 7.5), nuvem(-2.6, 0.8, 6, 2.2), nuvem(2.8, 0.6, 5.5, 2, -0.4), J(7, [{ em: 0, x: 0, y: 0.68, z: 1.25, alto: 1.2 }], { pe, balanca: { quanto: 0.012, ritmo: 0.012 } })], { campos: PETALAS }),
      texto: '"MIAU."', falaEm: 150, textoEm: { tam: 40 },
    },
    {
      // Correm pelos telhados, pulam e viram furacao no ar.
      dura: 2600, borrao: true, tremor: [2, 8], sons: [{ em: 0, som: 'arremesso' }, { em: 1350, som: 'pulo' }, { em: 1750, som: 'furacao' }],
      camadas: mundo([{ em: 0, x: 0.2, y: 0.02, z: 0 }, { em: 0.5, x: 5.2, y: 0, z: 0.1, curva: 'reta' }, { em: 1, x: 10.6, y: -0.3, z: -0.1, giro: -0.05, curva: 'reta' }], [...VILA(), TELHA(1.75, 0.8, 0.36, 0.7, 0xb0b0e8), ...TETOS(),
        ...[2.2, 4.6, 7.2, 9.6].map((x, i) => D(i % 2 ? 1 : 2, [{ em: 0, x, y: 0.62, z: 2.4, alto: 1.4 }], { pe, tinta: 0xc0c0ec })), ...[1.6, 3.4, 5.3, 7.4].map((x, i) => D(i % 2 ? 3 : 5, [{ em: 0, x, y: i % 2 ? 0.72 : -0.31, z: 0.75, alto: i % 2 ? 0.62 : 0.42 }], { pe: i % 2 > 0, tinta: i % 2 ? 0x8890c0 : 0xffffff })),
        Q(0, [{ em: 0, x: 0.05, y: TETO + 0.02, z: 1.25, alto: 0.8 }, { em: 0.5, x: 5.25, curva: 'reta' }], { pe, quando: [0, 0.5], anima: { casas: [0, 1, 2, 3], ms: 85 } }), Q(0, [{ em: 0.5, x: 5.25, y: TETO + 0.02, z: 1.25, alto: 0.8 }, { em: 0.68, x: 7.3, y: -0.12, giro: -0.3, curva: 'reta' }], { pe, quando: [0.5, 0.68] }),
        Q(4, [{ em: 0, x: -0.78, y: TETO + 0.03, z: 1.2, alto: 0.8 }, { em: 0.52, x: 4.65, curva: 'reta' }], { pe, quando: [0, 0.52], anima: { casas: [4, 5, 6, 7], ms: 95 } }), Q(4, [{ em: 0.52, x: 4.65, y: TETO + 0.03, z: 1.2, alto: 0.8 }, { em: 0.72, x: 7, y: -0.02, giro: -0.35, curva: 'reta' }], { pe, quando: [0.52, 0.72] }),
        ...FURIA(8, [{ em: 0.68, x: 7.3, y: -0.55, z: 1.25, alto: 0.7, giro: -0.4 }, { em: 0.84, x: 9, y: -0.45, giro: 0.1, curva: 'reta' }, { em: 1, x: 10.95, y: -0.2, giro: 0.2, curva: 'reta' }], [0.68, 1]), ...FURIA(9, [{ em: 0.72, x: 7, y: -0.3, z: 1.2, alto: 0.8, giro: -0.4 }, { em: 0.86, x: 8.8, y: -0.55, giro: 0.1, curva: 'reta' }, { em: 1, x: 10.3, y: -0.5, giro: 0.15, curva: 'reta' }], [0.72, 1]),
        ...PUF(0.64, 7.1, -0.38, 1.12, 0.95, 0.1), ...PUF(0.69, 6.95, -0.22, 1.1, 0.95, 0.09)], { campos: RISCOS }),
    },
    {
      // A camera voa atras dos dois, que se trancam no ar e atravessam a outra.
      dura: 2560, tremor: [6, 26], congela: { em: 2050, dura: 240 }, sons: [{ em: 0, som: 'furacao' }, { em: 1300, som: 'furacao' }, { em: 2040, som: 'explode' }, { em: 2060, som: 'corte' }],
      camadas: mundo([{ em: 0, x: -3.2, y: -0.3, z: -0.1, giro: 0.12 }, { em: 0.4, x: -1.6, y: -0.15, z: 0.05, giro: -0.1, curva: 'reta' }, { em: 0.8, x: 0.15, y: 0, z: 0.25, giro: 0, curva: 'reta' }, { em: 1, x: 0.3, z: 0.1 }], [...VILA(), ...ENFEITES(), ...TETOS(), SOMBRA(0.45, 1.25),
        { pose: 'apanha', quadro: 0, pe, vira: true, sacode: 0.012, chaves: [{ em: 0, x: 0.45, y: TETO + 0.01, z: 1.25, alto: 0.66 }] },
        ...[8, 9].flatMap((n, i) => { const s = i ? -1 : 1; return FURIA(n as 8 | 9, [{ em: 0, x: -3.5, y: -0.38 + s * 0.26, z: 1.22 + s * 0.06, alto: 0.72, giro: s * 0.3 }, { em: 0.2, x: -2.65, y: -0.36 - s * 0.24, giro: -s * 0.35 }, { em: 0.4, x: -1.7, y: -0.34 + s * 0.24, giro: s * 0.35 }, { em: 0.6, x: -0.9, y: -0.3 - s * 0.18, giro: s * 0.1 }, { em: 0.79, x: 0.3, y: -0.24, giro: s * 0.12, curva: 'reta' }, { em: 0.96, x: 2.6, y: -s * 0.35, giro: -s * 0.2, curva: 'reta' }], [0, 0.96]); }),
        D(21, [{ em: 0.79, x: 0.45, y: -0.12, z: 1.1, alto: 0.3 }, { em: 0.86, y: -0.3, alto: 1.25, giro: 0.1, curva: 'bate' }, { em: 1, alto: 1.35, alfa: 0 }], { quando: [0.79, 1] }), D(22, [{ em: 0.8, x: -0.2, y: 0.15, z: 1.05, alto: 0.9 }, { em: 1, x: 1.5, y: -0.2, alfa: 0, curva: 'bate' }], { quando: [0.8, 1] }), ...FOLHAS(9, 0.5, 1)], { campos: RISCOS }),
    },
    {
      // Silencio. Ela se confere.
      dura: 1900, sons: [{ em: 900, som: 'tique' }],
      camadas: mundo([{ em: 0, x: 0, y: 0, z: 0 }, { em: 1, x: 0, y: -0.03, z: 0.16 }], [...VILA(), ...ENFEITES(), ...TETOS(), SOMBRA(0, 1.25), ELA(0, [{ em: 0, x: 0, y: TETO + 0.01, z: 1.25, alto: 0.78 }], { vira: true, balanca: { quanto: 0.004, ritmo: 0.012 } }), D(20, [{ em: 0, x: 0.9, y: -0.6, z: 1, alto: 0.12 }, { em: 0.5, x: 0.3, y: -0.2, giro: 1.4 }, { em: 1, x: -0.4, y: 0.15, giro: -0.4 }]), ...BEIRADA().slice(0, 2)], { campos: PETALAS }),
      texto: '"UÉ. NÃO DOEU."', falaEm: 750, textoEm: { tam: 30 },
    },
    {
      // A gata viu o fio.
      dura: 1150, sons: [{ em: 420, som: 'plim' }],
      camadas: mundo([{ em: 0, x: 0, y: 0, z: -0.25 }, { em: 0.35, z: 0.1, curva: 'bate' }, { em: 1, z: 0.32 }], [NOITE(), LUA(1.8, -1.6, 5), nuvem(-2.4, 0.8, 5, 2), nuvem(2.4, 1, 4.6, 1.8, -0.3), J(11, [{ em: 0, x: 0, y: 0.27, z: 1.3, alto: 1.15 }], { balanca: { quanto: 0.004, ritmo: 0.01, giro: 0.04 } }),
        ...PENDURADO]),
    },
    {
      // Morde e puxa. A outra ainda acha que esta tudo bem.
      dura: 1100, sons: [{ em: 200, som: 'inspira' }, { em: 850, som: 'arremesso' }],
      camadas: mundo([{ em: 0, x: -0.12, y: 0.04, z: 0.1 }, { em: 1, x: 0, y: 0.02, z: 0 }], [...VILA(), ...TETOS(), SOMBRA(-0.62, 1.25, 0.07), SOMBRA(0.47, 1.25), Q(11, [{ em: 0, x: -0.55, y: TETO + 0.02, z: 1.25, alto: 0.95 }], { pe, sacode: 0.004 }),
        ...FIO(-0.42, 0.045, 0.28, 0.24, 1.24, 0.003), ELA(0, [{ em: 0, x: 0.47, y: TETO + 0.01, z: 1.25, alto: 0.78 }, { em: 0.75 }, { em: 1, giro: -0.12, curva: 'bate' }], { vira: true })], { campos: PETALAS }),
    },
    {
      // Desfia inteira, girando, ate sobrar o novelo.
      dura: 2500, tremor: [3, 10], sons: [{ em: 0, som: 'desfia' }, { em: 1880, som: 'puf' }, { em: 1960, som: 'queda' }],
      camadas: mundo([{ em: 0, x: 0, y: 0, z: 0 }, { em: 0.7, x: 0.05, y: 0.03, z: 0.14 }, { em: 0.78, z: 0.06, curva: 'bate' }, { em: 1, x: 0.18, y: 0.05, z: 0.3 }], [...VILA(), ...TETOS(), SOMBRA(0.45, 1.25), SOMBRA(-0.55, 1.25, 0.07),
        Q(11, [{ em: 0, x: -0.55, y: TETO + 0.02, z: 1.25, alto: 0.95 }], { pe, sacode: 0.012 }), ...FIO(-0.42, 0.045, 0.27, 0.24, 1.24, 0.016, [0, 0.72]),
        ELA(1, [{ em: 0, x: 0.45, y: TETO, z: 1.25, alto: 0.82 }, { em: 0.12 }], { sacode: 0.01, quando: [0, 0.14] }), ELA(1, [{ em: 0.14, x: 0.45, y: TETO, z: 1.25, alto: 0.82 }, { em: 0.66, y: TETO - 0.12, alto: 0.42, curva: 'reta' }], { quando: [0.14, 0.66], rodopia: { voltas: 9, freia: false }, sacode: 0.008 }),
        ELA(5, [{ em: 0.1, x: 0.45, y: TETO + 0.02, z: 1.2, alto: 0.05 }, { em: 0.74, alto: 0.46, giro: 0.2 }], { quando: [0.1, 0.76], sacode: 0.014 }), ...PUF(0.7, 0.45, -0.02, 1.15, 0.72, 0.13),
        ELA(2, [{ em: 0.75, x: 0.45, y: TETO + 0.02, z: 1.22, alto: 0.46 }, { em: 0.82 }, { em: 0.88, x: 0.5, y: TETO - 0.08, giro: 0.15, curva: 'bate' }, { em: 0.94, x: 0.54, y: TETO + 0.02, giro: 0, curva: 'acelera' }], { quando: [0.75, 1], sacode: 0.006 })], { campos: PETALAS }),
      texto: '"TÔ TODA ENROLADA!"', textoDela: { leo: '"VAGABUNDAAAA!"', augusto: '"QUE PREGUIÇA..."', thaluxo: '"TÔ TODO ENROLADO!"' }, falaEm: 2100, textoEm: { tam: 30 },
    },
    {
      // Corta para a sala: trico.
      dura: 1700, musica: 'musica-trico', lugar: 'MAIS TARDE...', sons: [{ em: 200, som: 'agulhas' }],
      camadas: mundo([{ em: 0, x: 0.35, y: 0, z: -0.15 }, { em: 1, x: 0.04, y: 0, z: 0.22 }], [...CASA(), D(11, [{ em: 0, x: 1.02, y: SALA + 0.06, z: 1.6, alto: 0.62 }], { pe }), D(10, [{ em: 0, x: -1.12, y: SALA + 0.06, z: 1.6, alto: 0.6 }], { pe }), SOMBRA(-0.25, 1.3, 0.12, SALA), ...[0, 1, 2, 3].flatMap((i): Ator[] => { const q: [number, number] = [i / 4, (i + 1) / 4]; const c: Chave[] = [{ em: 0, x: -0.25, y: SALA + 0.01, z: 1.3, alto: 0.98 }]; const b = { pe, quando: q, balanca: { quanto: 0.002, ritmo: 0.005, giro: 0.07 } }; return [i % 2 ? Q(12, c, b) : J(12, c, b), ELA(i % 2 ? 9 : 8, [{ ...c[0], z: 1.299 }], b)]; }),
        D(12, [{ em: 0, x: 0.5, y: SALA + 0.05, z: 1.24, alto: 0.4 }], { pe }), ELA(2, [{ em: 0, x: 0.5, y: SALA - 0.08, z: 1.22, alto: 0.36 }], { sacode: 0.006, balanca: { quanto: 0.004, ritmo: 0.02, giro: 0.12 } }), D(9, [{ em: 0, x: -0.66, y: 0.56, z: 0.85, alto: 0.4 }], { pe })]),
    },
    {
      // As maos, na velocidade de ninja. O novelo vai acabando.
      dura: 1000, borrao: true, tremor: [4, 9], sons: [{ em: 0, som: 'agulhas' }],
      camadas: mundo([{ em: 0, y: 0, z: 0 }, { em: 1, y: 0.02, z: 0.22 }], [...CASA(), Q(13, [{ em: 0, x: 0, y: 0.66, z: 1.3, alto: 1.34 }], { pe, anima: { casas: [13, 14], ms: 70 } }), ELA(6, [{ em: 0, x: 0, y: 0.66, z: 1.299, alto: 1.34 }], { anima: { casas: [6, 7], ms: 70 } }), ELA(2, [{ em: 0, x: 0.82, y: 0.3, z: 1.4, alto: 0.44 }, { em: 1, y: 0.44, alto: 0.12, giro: 9, curva: 'reta' }], { pe: false })], { campos: RISCOS }),
    },
    {
      // Veste.
      dura: 1900, sons: [{ em: 420, som: 'puf' }, { em: 700, som: 'estrela' }],
      camadas: mundo([{ em: 0, x: 0, y: -0.1, z: 0 }, { em: 1, x: 0, y: -0.09, z: 0.08 }], [...CASA(), D(11, [{ em: 0, x: -1, y: SALA + 0.04, z: 1.6, alto: 0.62 }], { pe }), J(14, [{ em: 0, x: 0, y: 0.5, z: 1.25, alto: 1 }], { pe, quando: [0, 0.4] }), Q(15, [{ em: 0.4, x: 0, y: 0.5, z: 1.25, alto: 1 }], { pe, quando: [0.4, 1] }), D(12, [{ em: 0, x: 0.92, y: 0.4, z: 1.5, alto: 0.5 }], { pe }), J(15, [{ em: 0, x: 0.92, y: 0.26, z: 1.49, alto: 0.5 }], { pe, balanca: { quanto: 0.003, ritmo: 0.003 } }),
        ELA(3, [{ em: 0, x: 0, y: -0.95, z: 1.24, alto: 0.53 }, { em: 0.2, y: -0.07, curva: 'acelera' }, { em: 0.27, y: -0.13, curva: 'bate' }, { em: 0.34, y: -0.1 }], { sacode: 0.002 })]),
      nome: PEPE, falaEm: 800, texto: 'FICOU QUENTINHA.', textoEm: { tam: 34 },
    },
    {
      // A touca responde.
      dura: 2300, sons: [{ em: 700, som: 'fatality' }], titulo: 'FATALITY',
      camadas: mundo([{ em: 0, x: 0.04, y: -0.42, z: 0.25 }, { em: 0.2, y: -0.44, z: 0.4, curva: 'bate' }, { em: 1, x: 0, y: -0.45, z: 0.45 }], [...CASA(), Q(15, [{ em: 0, x: 0, y: 0.5, z: 1.25, alto: 1 }], { pe }), ELA(3, [{ em: 0, x: 0, y: -0.1, z: 1.24, alto: 0.53 }], { sacode: 0.005, balanca: { quanto: 0.004, ritmo: 0.03, giro: 0.03 } })]),
      nome: { texto: 'TOUCA', cor: 0x8a3a6a }, falaEm: 250, texto: 'ME TIRA DAQUI!', textoEm: { tam: 28 },
      textoDela: {
        matilda: 'ESSE ESPÍRITO TÁ MUITO APERTADO!', velha: 'ALGUÉM SEGURA MEU CIGARRO!', papareli: 'PELO MENOS EU COMBINO COM TUDO.', leo: 'TÁ UM CALOR DO CACETE, SUA LIXO!',
        soriri: 'QUENTINHA? O QUE VOCÊ QUIS DIZER COM ISSO?', thaluxo: 'PELO MENOS EU TÔ POR CIMA!', augusto: 'AMOR... SOU EU.', pepe: 'EU TÔ NA MINHA PRÓPRIA CABEÇA?',
      },
    },
  ],
};
