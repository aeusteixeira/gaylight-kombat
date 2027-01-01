import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** MULTIVERSO DO LACRE, especial 2 da Papareli (100). Ela abre o terceiro olho e a cada piscada a realidade inteira muda.
 *  A EMENDA de um mundo para o outro: a camera chega no rosto (busto com a cabeca no lugar e do tamanho da cabeca do corpo), do olho sai um
 *  redemoinho arco-iris que cobre o fundo POR TRAS da cabeca, e o plano troca com a camera e o rosto no mesmo lugar. Todo tempo em SEGUNDOS
 *  dentro do plano. Mexeu na duracao, mexe na musica. */

type Tomada = Omit<Plano, 'dura' | 'camadas' | 'sons' | 'falaEm' | 'falaAte' | 'silencio' | 'congela'> & {
  camera: Chave[]; atores: Ator[]; campos?: Mundo['campos'];
  sons?: [seg: number, som: NonNullable<Plano['sons']>[number]['som']][]; falaEm?: number; falaAte?: number; silencio?: [number, number]; congela?: [em: number, dura: number];
  ritmo?: number; // estica ou aperta o plano inteiro, sons e fala junto
};
const TOMADA = (seg: number, { camera, atores, campos, sons, falaEm, falaAte, silencio, congela, ritmo = 1, ...resto }: Tomada): Plano => {
  const mil = 1000 * ritmo;
  const f = (c: Chave[]) => c.map((k) => ({ ...k, em: k.em / seg }));
  return {
    ...resto, dura: seg * mil,
    camadas: [{ tipo: 'mundo', mundo: { mao: 0.004, campos: campos ?? PO, camera: f(camera), atores: atores.map((o) => ({ ...o, chaves: f(o.chaves), ...(o.quando ? { quando: [o.quando[0] / seg, o.quando[1] / seg] as [number, number] } : {}) })) } }],
    ...(sons ? { sons: sons.map(([em, som]) => ({ em: em * mil, som })) } : {}),
    ...(falaEm === undefined ? {} : { falaEm: falaEm * mil }),
    ...(falaAte === undefined ? {} : { falaAte: falaAte * mil }),
    ...(silencio ? { silencio: [silencio[0] * mil, silencio[1] * mil] as [number, number] } : {}),
    ...(congela ? { congela: { em: congela[0] * mil, dura: congela[1] * 1000 } } : {}),
  };
};
const PO: Mundo['campos'] = [{ quantos: 34, cor: 0xfff0c0, tam: 0.004, z: [0.7, 2.6], anda: [0.04, 0.02], alfa: 0.5 }];
const BRILHO = (cor: number): Mundo['campos'] => [{ quantos: 46, cor, tam: 0.006, z: [0.7, 3], anda: [0.05, 0.09], alfa: 0.7 }];
const pe = true;
const FIM = 99; // `quando` ate o fim do plano
const PAPARELI = { texto: 'PAPARELI', cor: 0xd8348a };
const DELA = { texto: '{ela}', cor: 0x3a6ab0 };
const CHAO = 0.4;
const ZA = 1.5; // onde a acao acontece
const [EU, ELA] = [-1.15, 1.2]; // onde cada uma fica
const ALTO = 0.92; // casa de multi-papa
const DELAS = 0.94; // casa de multida/
const VIVA = { quanto: 0.014, ritmo: 0.0045 };
const MIRA = (em: number, x: number, d: number, py = 0.28, mais: Partial<Chave> = {}): Chave => ({ em, x, y: CHAO - py * d, z: ZA - d, ...mais });
const casa = (folha: string) => (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: [folha, n], chaves, ...mais });
/** pecas/multi-papa.png: maga 0 no ar, 1 voando, 2 espiando, 3 oculos embacados; fada 4 mandando, 5 de luneta; soldados 6 e 7; vestidao 8 de pe, 9 varinhada;
 *  10 a bruxa verde (Pepe com o figurino da MALVADONA) na vassoura, 11 a vassoura sozinha; bigodao 12 pulando, 13 pisando, 14 de pe; 15 ela de sempre, de olhos fechados. */
const M = casa('multi-papa');
/** pecas/multi-coisas.png: 0 margarida, 1 campanula, 2 casa de abobora, 3 samambaia, 4 torre, 5 torres, 6 arco, 7 poste, 8 bloco, 9 bloco de ouro, 10 arvore, 11 nuvem de blocos, 12 pasta, 13 pasta aberta, 14 cratera, 15 nuvem rosa. */
const C = casa('multi-coisas');
/** assets/cenas/multida/<id>.png: 0 presa, 1 soco, 2 leva o proprio soco, 3 erguida pela cintura, 4 varinhada, 5 dobrada, 6 prego, 7 com os tres enfeites. */
const R = casa('multida/{ela}');
const CAIDA = casa('arrasto/{ela}');
const PULO = casa('susto/{ela}');
const LUZ = (cor: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ luz: cor, chaves, ...mais });
const I = (nome: string, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ imagem: `multi/${nome}`, chaves, ...mais });
const SOMBRA = (x: number, alto = 0.1, mais: Partial<Ator> = {}, chaves: Chave[] = []): Ator => ({ imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0, x, y: CHAO, z: ZA + 0.02, alto }, ...chaves], ...mais });
const estouro = (em: number, x: number, y: number, alto: number, z = ZA - 0.06): Ator => ({ peca: ['sinuca', 4], chaves: [{ em, x, y, z, alto: alto * 0.3 }, { em: em + 0.08, alto, curva: 'bate' }, { em: em + 0.13 }, { em: em + 0.26, alto: alto * 1.08, alfa: 0 }], quando: [em, em + 0.26] });
const poeira = (em: number, x: number, alto: number, vai = 0, z = ZA - 0.03): Ator => ({ peca: ['pangare2', 15], pe, vira: vai < 0, chaves: [{ em, x, y: CHAO + 0.03, z, alto: alto * 0.3 }, { em: em + 0.25, x: x + vai * 0.7, alto, curva: 'bate' }, { em: em + 0.9, x: x + vai, alto: alto * 1.2, alfa: 0 }], quando: [em, em + 0.9] });
const faisca = (em: number, x: number, y: number, alto: number, z = ZA - 0.05): Ator => I('faisca', [{ em, x, y, z, alto: 0.01 }, { em: em + 0.12, alto, giro: 0.5, curva: 'bate' }, { em: em + 0.42, alto: 0.01, giro: 1.4 }], { quando: [em, em + 0.42] });
/** Confete de faiscas que sai de um ponto. */
const CHUVA = (em: number, x: number, y: number, n = 8, raio = 0.5, z = ZA - 0.05, tam = 0.13): Ator[] => Array.from({ length: n }, (_, i): Ator => {
  const g = (i / n) * Math.PI * 2 + 0.3;
  return I('faisca', [{ em, x, y, z, alto: tam * 0.4 }, { em: em + 0.25, x: x + Math.cos(g) * raio, y: y + Math.sin(g) * raio * 0.8, alto: tam, giro: 1, curva: 'bate' }, { em: em + 0.7, x: x + Math.cos(g) * raio * 1.2, y: y + Math.sin(g) * raio + 0.2, alto: 0.01, giro: 2.4, curva: 'acelera' }], { quando: [em, em + 0.7] });
});

// ---------------------------------------------------------------- o olho

/** O meio dos oculos dela, de pe no lugar dela: tudo se encaixa neste ponto. */
const [FX, FY] = [EU + 0.05, -0.322];
const BUSTO = 0.418; // altura da casa do busto para a cabeca ficar do tamanho da do corpo
const TESTA = 0.066; // quanto o terceiro olho fica acima dos oculos
const PERTO = 0.42;
/** Onde ficam os oculos em cada casa do corpo: desvio e altura, em fracao da casa. */
const OCULOS: Record<number, [number, number]> = { 0: [0.062, 0.85], 3: [-0.04, 0.8], 4: [0.062, 0.756], 5: [0.04, 0.79], 8: [0.033, 0.78], 14: [-0.024, 0.674], 15: [0.056, 0.785] };
/** Corpo com o rosto exatamente em (FX, FY + sobe). */
const NO_ROSTO = (n: number, em: number, sobe = 0): Chave => ({ em, x: FX - OCULOS[n][0] * ALTO, y: FY + sobe + OCULOS[n][1] * ALTO, z: ZA, alto: ALTO });
const ROSTO = (em: number, d = PERTO, sobe = 0, mais: Partial<Chave> = {}): Chave => ({ em, x: FX, y: FY + sobe - 0.012 + 0.05 * d, z: ZA - d, ...mais });
/** multi-closes: 0 olhos fechados, 1 debochada, 2 maga, 3 fada, 4 vestidao, 5 bigodao, 6 bigodao de olho arregalado, 7 cansada e feliz. */
const CARA = (n: number, de: number, ate: number, sobe = 0, some?: number): Ator => ({ peca: ['multi-closes', n], pe, ordem: ZA - 0.01, quando: [de, ate], respira: { quanto: 0.004, ritmo: 0.004 }, chaves: [{ em: de, x: FX, y: FY + sobe + BUSTO / 2, z: ZA, alto: BUSTO }, ...(some === undefined ? [] : [{ em: some }, { em: ate, alfa: 0 }])] });
type Passo = [em: number, casa: 0 | 1 | 2 | 3]; // multi-olho: 0 fechado, 1 fresta, 2 aberto, 3 arregalado
const IRIS = [0, 0, 0.03, 0.053];
const OLHO = (passos: Passo[], ate = FIM, sobe = 0, iris: Chave[] = []): Ator[] => {
  const [x, y] = [FX, FY + sobe - TESTA];
  const abre = passos.find(([, n]) => n > 1);
  return [
    ...passos.map(([em, n], i): Ator => ({ peca: ['multi-olho', n], ordem: ZA - 0.02, quando: [em, passos[i + 1]?.[0] ?? ate], chaves: [{ em, x, y, z: ZA, alto: i || em === 0 ? 0.088 : 0.03 }, { em: em + 0.08, alto: 0.088, curva: 'bate' }] })),
    ...(abre ? passos.flatMap(([em, n], i): Ator[] => (n < 2 ? [] : (['iris', 'brilho-iris'] as const).map((nome, k) => I(nome, [{ em, x, y: y + (n === 2 ? 0.0035 : 0), z: ZA, alto: IRIS[n] * (em === 0 ? 1 : 0.7), giro: k ? 0 : em * 3 }, { em: em + 0.16, alto: IRIS[n], giro: k ? 0 : (em + 0.16) * 3, curva: 'bate' }, ...(iris.length ? iris.map((c) => ({ ...c, ...(k ? { giro: 0 } : {}) })) : [{ em: em + 3, giro: k ? 0 : (em + 3) * 3, curva: 'reta' as const }])], { ordem: ZA - 0.021 - k * 0.001, quando: [em, passos[i + 1]?.[0] ?? ate] })))) : []),
  ];
};
/** O redemoinho atras da cabeca. sai: cresce ate cobrir o fundo; volta: encolhe e some. */
const REDEMOINHO = (em: number, ate: number, modo: 'sai' | 'volta', sobe = 0): Ator => I('redemoinho', modo === 'sai'
  ? [{ em, x: FX, y: FY + sobe - TESTA, z: ZA + 0.25, alto: 0.05, giro: -2 }, { em: ate, alto: 3, giro: 1.5, curva: 'acelera' }, { em: ate + 1, giro: 3, curva: 'reta' }]
  : [{ em: 0, x: FX, y: FY + sobe - TESTA, z: ZA + 0.25, alto: 3, giro: 1.5 }, { em }, { em: ate, alto: 0.02, giro: 4.5, curva: 'suave' }], { quando: modo === 'sai' ? [em, FIM] : [0, ate] });
/** Comeco de um mundo: rosto ja com a cara nova, segura um instante, e a camera afasta. Quem troca o busto pelo corpo e o movimento. */
const SEGURA = 0.2;
const ABRE = (cara: number, corpo: number, sobe = 0): Ator[] => [REDEMOINHO(0.04, 0.5, 'volta', sobe), CARA(cara, 0, SEGURA + 0.16, sobe, SEGURA + 0.1), ...OLHO([[0, 2]], SEGURA + 0.13, sobe), I('mandala', [{ em: SEGURA, x: FX, y: FY + sobe - TESTA, z: ZA + 0.1, alto: 0.1 }, { em: SEGURA + 0.55, alto: 2, giro: 1, alfa: 0, curva: 'reta' }], { quando: [SEGURA, SEGURA + 0.55] }), M(corpo, [NO_ROSTO(corpo, 0, sobe)], { pe, quando: [SEGURA + 0.08, SEGURA + 0.16] })];
/** Fim de um mundo de `seg` segundos: chega no rosto, pisca o olho, sai o redemoinho, e a cara ja vira a do proximo. */
const PISCA = (seg: number, cara: number, nova: number): Ator[] => [CARA(cara, seg - 0.6, seg - 0.17), CARA(nova, seg - 0.17, FIM), ...OLHO([[seg - 0.54, 0], [seg - 0.44, 1], [seg - 0.36, 2]]), REDEMOINHO(seg - 0.36, seg - 0.04, 'sai'), ...CHUVA(seg - 0.2, FX, FY + 0.02, 9, 0.24, ZA - 0.03, 0.045)];
const CHEGA = (seg: number): Chave[] => [ROSTO(seg - 0.52), { em: seg, z: ZA - PERTO + 0.02 }];
const AFASTA = (sobe = 0): Chave[] => [ROSTO(0, PERTO - 0.02, sobe), ROSTO(SEGURA, PERTO, sobe)];

// ---------------------------------------------------------------- os mundos

const CHAOZINHO = (folha: string): Ator[] => Array.from({ length: 18 }, (_, i): Ator => ({ peca: [folha, i], repete: 4, ordem: 7 - i * 0.05, chaves: [{ em: 0, x: 0, y: CHAO + 0.15, z: 6.2 / 1.115 ** i, alto: 0.3 }] }));
const CEU = (nome: string, z = 9.4, alfa = 1): Ator => ({ imagem: nome, junto: true, cobre: true, chaves: [{ em: 0, x: 0, y: -1.6, z, alto: 9.4, alfa }] });
/** A praca de A MILITANCIA, de dia: ceu, morro, casario, coreto e arvores, jardim, calcada, postes. */
const P = casa('milita-praca');
const PRACA = (): Ator[] => [
  CEU('milita/ceu-dia'),
  { imagem: 'milita/morro', pe, repete: 2, chaves: [{ em: 0, x: 1.4, y: 0.44, z: 8.2, alto: 2.3 }] },
  { imagem: 'milita/casario', pe, repete: 2, chaves: [{ em: 0, x: 0.3, y: 0.43, z: 6.1, alto: 2.1 }] },
  P(3, [{ em: 0, x: 0.45, y: 0.42, z: 4.5, alto: 2 }], { pe }),
  ...([[-3.1, 4.2, 1, 2.2], [3.6, 4.1, 2, 2.3], [-5.4, 4.8, 2, 2.4], [6, 4.7, 1, 2.4]] as const).map(([x, z, n, alto]) => P(n, [{ em: 0, x, y: 0.42, z, alto }], { pe, balanca: { quanto: 0, ritmo: 0.0012, giro: 0.008 } })),
  P(10, [{ em: 0, x: 2.95, y: 0.42, z: 3.3, alto: 0.95 }], { pe }),
  { imagem: 'milita/jardim', pe, repete: 3, chaves: [{ em: 0, x: 0.4, y: 0.42, z: 3.5, alto: 0.42 }] },
  ...CHAOZINHO('milita-chao'),
  ...[-2.35, 2.75].map((x) => P(4, [{ em: 0, x, y: CHAO + 0.01, z: 2.7, alto: 1.45 }], { pe })),
  P(6, [{ em: 0, x: -1.8, y: CHAO + 0.01, z: 2.3, alto: 1.35 }], { pe, balanca: { quanto: 0, ritmo: 0.0022, giro: 0.02 } }),
  { imagem: 'milita/folhagem', tinta: 0x8a86a0, chaves: [{ em: 0, x: 1.95, y: -0.98, z: 0.72, alto: 0.6 }], balanca: { quanto: 0.006, ritmo: 0.0016, giro: 0.03 } },
];
/** A cidade se dobrando em volta dela: os lados levantam feito paginas e o quarteirao fecha o teto. dobra: 0 ja dobrada. */
const CIDADE = (dobra = 0): Ator[] => {
  const vai = (x: number, y: number, giro: number, x0: number, y0: number): Chave[] => (dobra ? [{ em: 0, x: x0, y: y0, z: 5.2, alto: 1.9, giro: 0 }, { em: 0.35 }, { em: dobra, x, y, giro, curva: 'suave' }, { em: 9, giro: giro * 1.25, curva: 'reta' }] : [{ em: 0, x, y, z: 5.2, alto: 1.9, giro: giro * 1.08 }, { em: 9, giro: giro * 1.3, curva: 'reta' }]);
  return [
    CEU('milita/ceu-tarde'), CEU('multi/ceu-mata', 9.3, 0.45),
    { imagem: 'milita/morro', pe, repete: 2, tinta: 0xc8a8ff, chaves: [{ em: 0, x: 1.4, y: 0.44, z: 8.2, alto: 2.3 }] },
    { imagem: 'milita/casario', tinta: 0xb8a0ff, pe, chaves: [{ em: 0, x: 0, y: -3.9, z: 7, alto: 1.9, giro: Math.PI }, { em: 9, x: 1.2, curva: 'reta' }] },
    { imagem: 'milita/casario', pe, repete: 1, tinta: 0xe8d4ff, chaves: [{ em: 0, x: 0.3, y: 0.43, z: 6.1, alto: 2.1 }] },
    { imagem: 'milita/casario', pe, tinta: 0xffc8f0, chaves: vai(-5.3, -1, 1.35, -7, 0.9) }, { imagem: 'milita/casario', pe, tinta: 0xc8e0ff, chaves: vai(5.3, -1, -1.35, 7, 0.9) },
    ...CHAOZINHO('milita-chao').map((a) => ({ ...a, tinta: 0xdcc0ff })),
    ...([[-2.6, -1.35, 3.3, 0.6, 8], [2.5, -1.5, 3.4, 0.7, 9], [0.4, -1.75, 3.6, 0.5, 4]] as const).map(([x, y, z, alto], i) => P([1, 2, 4][i], [{ em: 0, x, y, z, alto: alto * 1.3, giro: 2.6 + i }, { em: 9, giro: 5.6 + i, curva: 'reta' }], { balanca: { quanto: 0.03, ritmo: 0.0015 } })),
  ];
};
const MATA = (): Ator[] => [
  CEU('multi/ceu-mata'),
  { imagem: 'multi/faixa-mata', pe, repete: 2, tinta: 0xc0b0f0, chaves: [{ em: 0, x: 2.6, y: 0.44, z: 7.6, alto: 2.4 }] },
  { imagem: 'multi/faixa-mata', pe, repete: 2, chaves: [{ em: 0, x: -0.8, y: 0.43, z: 5.4, alto: 1.35 }] },
  ...([[-3, 4.1, 0, 2.5], [2.9, 3.9, 1, 2.4], [0.5, 4.4, 2, 1.25], [-5.6, 4.6, 1, 2.6], [5.6, 4.5, 0, 2.6]] as const).map(([x, z, n, alto]) => C(n, [{ em: 0, x, y: 0.42, z, alto }], { pe, balanca: { quanto: 0, ritmo: 0.0014 + z * 0.0001, giro: 0.014 } })),
  ...CHAOZINHO('multi-chao-mata'),
  C(3, [{ em: 0, x: -2.2, y: CHAO + 0.02, z: 2.3, alto: 0.7 }], { pe }), C(3, [{ em: 0, x: 2.35, y: CHAO + 0.02, z: 2.5, alto: 0.75 }], { pe, vira: true }),
  C(3, [{ em: 0, x: 1.5, y: CHAO + 0.2, z: 0.72, alto: 0.42 }], { pe, tinta: 0x8878a8, balanca: { quanto: 0, ritmo: 0.002, giro: 0.02 } }),
];
const CRISTAL = (): Ator[] => [
  CEU('multi/ceu-cristal'),
  { imagem: 'multi/faixa-cristal', pe, repete: 2, tinta: 0x9adcd0, chaves: [{ em: 0, x: -2, y: 0.44, z: 8, alto: 2.6 }] },
  { imagem: 'multi/faixa-cristal', pe, repete: 2, chaves: [{ em: 0, x: 0.2, y: 0.43, z: 5.8, alto: 1.7 }] },
  C(6, [{ em: 0, x: 0.1, y: 0.42, z: 4.4, alto: 2.3 }], { pe }),
  ...([[-2.9, 4.1, 4, 2.4], [3.1, 4.1, 5, 1.9], [-5.3, 4.6, 5, 2.1], [5.8, 4.6, 4, 2.6]] as const).map(([x, z, n, alto]) => C(n, [{ em: 0, x, y: 0.42, z, alto }], { pe })),
  ...CHAOZINHO('multi-chao-cristal'),
  ...[-2.2, 2.45].map((x) => C(7, [{ em: 0, x, y: CHAO + 0.01, z: 2.6, alto: 1.35 }], { pe })),
  ...[-2.2, 2.45].map((x) => LUZ(0xffd070, [{ em: 0, x, y: -0.62, z: 2.59, alto: 1 }], { ordem: 2.58 })),
  C(15, [{ em: 0, x: -1.7, y: CHAO + 0.24, z: 0.8, alto: 0.4 }, { em: 9, x: -1.2, curva: 'reta' }], { pe, tinta: 0xd8c0e0 }), C(15, [{ em: 0, x: 1.7, y: CHAO + 0.26, z: 0.75, alto: 0.4 }, { em: 9, x: 1.3, curva: 'reta' }], { pe, vira: true, tinta: 0xd8c0e0 }),
];
const BLOCOS = (): Ator[] => [
  CEU('multi/ceu-bloco'),
  { imagem: 'multi/faixa-bloco', pe, repete: 2, tinta: 0xb0d0f0, chaves: [{ em: 0, x: 2.2, y: 0.44, z: 7.8, alto: 2.2 }] },
  { imagem: 'multi/faixa-bloco', pe, repete: 2, chaves: [{ em: 0, x: 0, y: 0.43, z: 5.6, alto: 1.4 }] },
  ...([[-2.6, -1.35, 4.6, 0.75, 1], [1.4, -1.6, 5, 0.6, -1], [3.7, -1.1, 4.3, 0.8, -1]] as const).map(([x, y, z, alto, vai]) => C(11, [{ em: 0, x, y, z, alto }, { em: 9, x: x + vai * 1.6, curva: 'reta' }], { balanca: { quanto: 0.02, ritmo: 0.002 } })),
  ...([[-3, 4, 10, 1.7], [3.3, 3.9, 10, 1.8], [-5.5, 4.4, 10, 2]] as const).map(([x, z, n, alto]) => C(n, [{ em: 0, x, y: 0.42, z, alto }], { pe })),
  ...CHAOZINHO('multi-chao-bloco'),
  ...([[-0.55, 8], [-0.25, 9], [0.05, 8], [1.95, 9], [2.25, 8]] as const).map(([x, n], i) => C(n, [{ em: 0, x, y: -0.62 - (i > 2 ? 0.16 : 0), z: 2.5, alto: 0.3 }], { balanca: { quanto: 0.012, ritmo: 0.003 + i * 0.0004 } })),
  I('beirada', [{ em: 0, x: 0, y: CHAO + 0.45, z: ZA - 0.03, alto: 0.9 }], { repete: 1 }),
];

// ---------------------------------------------------------------- a rival

const DE_PE = (de = 0, ate = FIM, x = ELA, mais: Partial<Ator> = {}): Ator => ({ pose: 'parada', pe, vira: true, respira: VIVA, quando: [de, ate], chaves: [{ em: de, x, y: CHAO, z: ZA, alto: 0.86 }], ...mais });
/** As fadinhas em volta dela: desvio e altura das maos a partir do pe da casa, quem e, e se fica na frente. */
const TROPA: [x: number, y: number, n: 6 | 7, z: number, alto: number][] = [[-0.05, -0.62, 6, -0.02, 0.42], [0.27, -0.62, 7, -0.021, 0.42], [-0.3, -0.03, 6, -0.03, 0.4], [0.06, -0.1, 7, -0.032, 0.38], [0.42, -0.12, 7, -0.03, 0.4], [-0.62, -0.32, 6, 0.022, 0.4], [0.68, -0.34, 7, 0.023, 0.4]];
/** voo: o caminho da rival (x, y do pe); cada fadinha anda junto. chega: de onde vem voando antes de pegar. */
const FADAS = (voo: Chave[], chega?: [de: number, ate: number], larga?: number): Ator[] => TROPA.map(([dx, dy, n, dz, alto], i): Ator => {
  const base = dy + alto * 0.98; // as maos sao o topo da casa
  const lado = i % 2 ? 1 : -1;
  return M(n, [
    ...(chega ? [{ em: chega[0] + i * 0.03, x: ELA + lado * 2.4, y: -0.9 + i * 0.12, z: ZA + 0.6 + dz, alto, giro: lado * 0.6 }, { em: chega[1], x: voo[0].x! + dx, y: voo[0].y! + base, z: ZA + dz, giro: 0, curva: 'bate' as const }] : [{ ...voo[0], x: voo[0].x! + dx, y: voo[0].y! + base, z: ZA + dz, alto }]),
    ...voo.slice(1).map((k): Chave => ({ em: k.em, ...(k.x === undefined ? {} : { x: k.x + dx }), ...(k.y === undefined ? {} : { y: k.y + base }), ...(k.curva ? { curva: k.curva } : {}) })),
    ...(larga === undefined ? [] : [{ em: larga }, { em: larga + 0.4, x: voo[0].x! + dx + lado * (0.55 + i * 0.1), y: -5.75 + i * 0.1, giro: lado * 0.35, curva: 'bate' as const }]),
  ], { pe, balanca: { quanto: 0.012, ritmo: 0.02 + i * 0.002, giro: 0.05 }, ...(chega ? { quando: [chega[0] + i * 0.03, FIM] as [number, number] } : {}) });
});
const SOBE = -6; // a altura das nuvens
const NUVENS = (): Ator[] => ([[-1.9, 0.2, 3, 1.2], [1.9, 0.35, 3.2, 1.3], [0.2, -0.75, 4.6, 1.3], [-0.9, 0.75, 1.9, 0.55], [1, 0.72, 2, 0.6], [2.1, 0.55, 1.05, 0.5], [-1.45, 0.5, 0.95, 0.42]] as const).map(([x, y, z, alto], i) => C(15, [{ em: 0, x, y: SOBE + y, z, alto }, { em: 9, x: x + (i % 2 ? 0.7 : -0.7), curva: 'reta' }], { pe, vira: i % 2 === 0 }));

/** Bate de pe junto: onde esta a cabeca dela em cada altura do prego. */
const BATIDAS = [1.12, 1.54, 1.98];
const FUNDO = [0, 0.2, 0.42, 0.68];
const topo = (k: number) => CHAO + FUNDO[k] - 0.9;

const GIRA = (n: number, z: number, alto: number, voltas: number): Ator => I(`anel${n}`, [{ em: 0, x: 0, y: 0, z, alto, giro: n }, { em: 9, giro: n + voltas * 9, curva: 'reta' }], { tinta: 0x9484c4 });
/** As quatro em volta: casa, onde fica, para onde ataca. */
const QUATRO: [n: number, bate: number, x: number, y: number, ax: number, ay: number, alto: number, vira?: true][] = [[0, 1, -1.25, 0.06, -0.55, 0.2, 0.98], [4, 4, 1.2, 0.04, 0.6, 0.16, 0.98, true], [8, 9, -0.78, 0.8, -0.5, 0.58, 0.92], [12, 13, 0.76, 0.76, 0.02, -0.28, 0.92]];
const BATE = 1.52;

export const MULTIVERSO_DO_LACRE: Cena = {
  id: 'multiverso-do-lacre', faixa: 52, rodape: 124, baixo: true, vinheta: 0.6, musica: 'musica-multiverso', texto: { cor: '#fff2c8', contorno: '#5a1450' },
  planos: [
    // 0. O OLHO. De longe, devagar, ate a testa.
    TOMADA(3.3, {
      ritmo: 0.86, escuro: [300, 0], silencio: [1.05, 0.65], sons: [[1.75, 'sininho'], [2.15, 'olhao'], [2.8, 'redemo']],
      camera: [{ em: 0, x: 0.3, y: -0.55, z: -1.1 }, MIRA(0.55, 0.05, 2.1, 0.27), ROSTO(1.65, PERTO), { em: 2.1 }, ROSTO(3.3, PERTO - 0.02)],
      atores: [...PRACA(), SOMBRA(EU), SOMBRA(ELA), DE_PE(),
        M(15, [NO_ROSTO(15, 0)], { pe, quando: [0, 1.4], respira: VIVA }), CARA(0, 1.36, 3.1), CARA(2, 3.1, FIM),
        I('risco', [{ em: 1.75, x: FX, y: FY - TESTA, z: ZA, alto: 0.002 }, { em: 2.1, alto: 0.016, curva: 'suave' }, { em: 2.2, alfa: 0 }], { ordem: ZA - 0.03, quando: [1.75, 2.2] }), LUZ(0xffc0f0, [{ em: 1.75, x: FX, y: FY - TESTA, z: ZA, alto: 0.01, alfa: 0.4 }, { em: 2.3, alto: 0.2 }, { em: 2.8, alto: 0.16, alfa: 0.25 }], { ordem: ZA - 0.015, quando: [1.75, FIM] }),
        ...OLHO([[2.08, 0], [2.4, 1], [2.62, 2]]), REDEMOINHO(2.8, 3.26, 'sai'), ...CHUVA(3.07, FX, FY + 0.02, 9, 0.24, ZA - 0.03, 0.045)],
    }),
    // 1. A MAGA. A cidade dobra; um aro prende, outro lanca.
    TOMADA(2.85, {
      ritmo: 0.95, sons: [[0.05, 'fomp'], [0.3, 'vento'], [1.2, 'prende'], [1.62, 'inspira'], [1.8, 'arremesso'], [2.5, 'queda']], tremor: [0, 3], congela: [2.5, 0.1],
      camera: [...AFASTA(-0.3), MIRA(0.8, 0.05, 2.25, 0.3), MIRA(1.3, 0.4, 2.1, 0.28), MIRA(1.75, 0.45, 2.05, 0.28), MIRA(2.05, 0.5, 2.15, 0.42), MIRA(2.5, 0.55, 1.95, 0.26, { curva: 'acelera' }), { em: 2.85 }], campos: BRILHO(0xffd8a0),
      atores: [...CIDADE(1.1), ...ABRE(2, 0, -0.3),
        M(0, [NO_ROSTO(0, 0.28, -0.3), { em: 0.7, y: 0.12 }], { pe, quando: [0.36, 0.8], balanca: { quanto: 0.012, ritmo: 0.006 } }),
        M(1, [{ em: 0.8, x: -1.1, y: 0.05, z: ZA + 0.1, alto: ALTO, giro: -0.35 }, { em: 1.1, x: -0.45, y: -0.42, z: ZA + 0.5, giro: 0.05, curva: 'reta' }, { em: 1.35, x: 0.0, y: -0.38, z: ZA + 0.6, giro: 0.2, curva: 'suave' }], { pe, quando: [0.8, 1.35] }),
        M(0, [{ em: 1.35, x: -0.05, y: -0.12, z: ZA + 0.6, alto: ALTO * 0.92 }, { em: 1.45, alto: ALTO, curva: 'bate' }, { em: 2.9, x: -0.25, y: -0.06 }], { pe, quando: [1.35, FIM], balanca: { quanto: 0.014, ritmo: 0.006 } }),
        ...[0.85, 0.95, 1.05, 1.15].map((em, i) => faisca(em, -0.95 + i * 0.27, -0.2 - i * 0.12, 0.16, ZA + 0.4)),
        SOMBRA(ELA, 0.1, {}, [{ em: 1.8 }, { em: 2.1, alto: 0.05 }, { em: 2.45, alto: 0.1 }]), DE_PE(0, 1.2),
        R(0, [{ em: 1.2, x: ELA, y: CHAO, z: ZA, alto: DELAS * 1.04 }, { em: 1.3, alto: DELAS, curva: 'bate' }, { em: 1.7, y: CHAO + 0.02 }, { em: 2.08, y: -0.62, giro: 0.5, curva: 'bate' }, { em: 2.18, y: -0.66 }, { em: 2.5, y: CHAO + 0.02, giro: 1.5, x: ELA - 0.2, curva: 'acelera' }], { pe, quando: [1.2, 2.5], sacode: 0.006 }),
        ...([['aro-tras', 0.01], ['aro-frente', -0.01]] as const).map(([n, dz]) => I(n, [{ em: 0.8, x: 0, y: -0.3, z: ZA + 0.4, alto: 0.1 }, { em: 0.95, x: ELA, y: -0.1, z: ZA + dz, alto: 1.05, curva: 'suave' }, { em: 1.2, alto: 0.32, curva: 'acelera' }, { em: 1.3, alto: 0.36, curva: 'bate' }, { em: 1.7, y: -0.09 }, { em: 2.08, y: -1.1, curva: 'bate' }, { em: 2.2, alto: 0.9, alfa: 0 }], { quando: [0.8, 2.2] })),
        I('mandala-chao', [{ em: 1.45, x: ELA, y: CHAO + 0.01, z: ZA + 0.03, alto: 0.02 }, { em: 1.7, alto: 0.26, curva: 'bate' }, { em: 1.8, alto: 0.2 }, { em: 1.95, alto: 0.34, curva: 'bate' }, { em: 2.3, alto: 0.4, alfa: 0 }], { quando: [1.45, 2.3] }), LUZ(0xa0f0ff, [{ em: 1.75, x: ELA, y: 0.2, z: ZA + 0.04, alto: 0.2 }, { em: 1.95, alto: 1.5, curva: 'bate' }, { em: 2.3, alto: 0.3 }], { quando: [1.75, 2.3] }),
        CAIDA(4, [{ em: 2.5, x: ELA - 0.1, y: CHAO + 0.02, z: ZA, alto: 0.5 }, { em: 2.62, alto: 0.6, curva: 'bate' }], { pe, quando: [2.5, FIM] }), estouro(2.5, ELA - 0.15, 0.22, 0.6), poeira(2.5, ELA - 0.4, 0.32, -0.3), poeira(2.5, ELA + 0.3, 0.32, 0.3)],
    }),
    // 2. O proprio soco: entra num portal, sai no outro.
    TOMADA(2.3, {
      sons: [[0.1, 'passinhos'], [0.4, 'portal'], [0.75, 'soco'], [1.05, 'portal'], [1.5, 'pancada']], tremor: [0, 3], congela: [1.5, 0.16],
      camera: [MIRA(0, 0.35, 1.75, 0.27), MIRA(0.75, 0.35, 1.62, 0.27), MIRA(1.5, 0.55, 1.5, 0.27), MIRA(2.3, 0.55, 1.5, 0.27)], campos: BRILHO(0xffd8a0),
      atores: [...CIDADE(), SOMBRA(1, 0.14),
        M(0, [{ em: 0, x: -0.62, y: 0.2, z: ZA + 0.15, alto: ALTO }], { pe, balanca: { quanto: 0.014, ritmo: 0.006 } }),
        R(1, [{ em: 0, x: 2.1, y: CHAO + 0.01, z: ZA, alto: DELAS }, { em: 0.3, x: 1.7, y: CHAO - 0.08, giro: 0.08, curva: 'bate' }, { em: 0.72, x: 0.98, y: CHAO + 0.01, giro: 0, curva: 'acelera' }, { em: 0.8, x: 0.95 }], { pe, quando: [0, 1.5], sacode: 0.003 }),
        R(2, [{ em: 1.5, x: 0.9, y: CHAO + 0.01, z: ZA, alto: DELAS * 1.05 }, { em: 1.6, x: 0.93, alto: DELAS, curva: 'bate' }, { em: 1.95, giro: -0.04 }, { em: 2.4, giro: 0.05 }], { pe, quando: [1.5, FIM] }),
        ...([[0.5, -0.03, 0.32], [1.42, -0.11, 1]] as const).map(([x, y, em]) => I('portal-lado', [{ em, x, y, z: ZA - 0.03, alto: 0.02 }, { em: em + 0.18, alto: 0.62, curva: 'bate' }, { em: 2.45, alto: 0.6 }], { quando: [em, FIM], balanca: { quanto: 0, ritmo: 0.01, giro: 0.05 } })),
        estouro(1.5, 1.1, -0.1, 0.4), ...CHUVA(1.5, 1.05, -0.12, 6, 0.4), faisca(0.32, -0.32, -0.05, 0.2), faisca(1, -0.35, -0.1, 0.2)],
    }),
    // 3. O portal errado.
    TOMADA(3.35, {
      ritmo: 0.95, sons: [[0, 'portal'], [1.05, 'sinal'], [1.3, 'baforada'], [2.1, 'trava']], nome: PAPARELI, falaEm: 1.42, falaAte: 3, texto: 'FOCO, PAPARELI.', textoEm: { tam: 28 },
      camera: [MIRA(0, -0.5, 1.6, 0.26), MIRA(0.4, -0.42, 1.3, 0.29), MIRA(1.4, -0.45, 1.3, 0.29), MIRA(2.45, -0.62, 1.45, 0.27), ...CHEGA(3.35)], campos: BRILHO(0xffd8a0),
      atores: [...CIDADE(),
        CAIDA(4, [{ em: 0, x: 1.15, y: CHAO + 0.02, z: ZA + 0.35, alto: 0.62 }], { pe, respira: VIVA }),
        M(2, [{ em: 0, x: -1.12, y: CHAO + 0.02, z: ZA, alto: ALTO }, { em: 0.45, x: -1.06 }], { pe, quando: [0, 1.38], respira: VIVA }),
        M(3, [{ ...NO_ROSTO(3, 1.38), alto: ALTO * 1.05 }, NO_ROSTO(3, 1.5)], { pe, quando: [1.38, 2.75], respira: { quanto: 0.02, ritmo: 0.02 } }),
        ...(['portal', 'portal-ouro'] as const).map((n, i) => I(n, [{ em: 0, x: -0.18, y: -0.12, z: ZA + 0.05, alto: 0.05 }, { em: 0.2, alto: 1.16, curva: 'bate' }, { em: 2.05 }, { em: 2.22, alto: 0.02, giro: 1.5, curva: 'acelera' }], { quando: i ? [1.05, 2.22] : [0, 1.05] })),
        ...([[12, 0.12, 1.05], [13, 1.05, 2.18]] as const).map(([n, a, b]) => C(n, [{ em: a, x: -0.18, y: -0.08, z: ZA + 0.03, alto: a < 0.2 ? 0.1 : 0.72 }, { em: a + 0.12, alto: 0.78, curva: 'bate' }, { em: 2.03 }, { em: 2.18, alto: 0.02, curva: 'acelera' }], { quando: [a, b] })),
        { recado: { texto: 'NÃO ABRIR', cor: '#7a0a1c', meio: true }, chaves: [{ em: 0.22, x: -0.185, y: -0.148, z: ZA + 0.02, alto: 0.083 }, { em: 1.05 }, { em: 1.06, y: -0.138 }, { em: 2.03 }, { em: 2.18, alto: 0.004, y: -0.09, curva: 'acelera' }], quando: [0.22, 2.16] },
        LUZ(0xffc040, [{ em: 1.05, x: -0.2, y: -0.38, z: ZA + 0.02, alto: 0.2 }, { em: 1.22, alto: 0.9, curva: 'bate' }, { em: 2.05 }, { em: 2.2, alto: 0.1 }], { ordem: ZA + 0.025, quando: [1.05, 2.2] }), LUZ(0xffb030, [{ em: 1.08, x: -0.85, y: -0.25, z: ZA, alto: 0.3 }, { em: 1.24, alto: 0.7 }, { em: 2.05 }, { em: 2.2, alto: 0.1 }], { ordem: ZA - 0.03, quando: [1.08, 2.2] }),
        ...PISCA(3.35, 2, 3)],
    }),
    // 4. REINO DAS FADAS: o exercito ergue a rival pela cintura.
    TOMADA(2.1, {
      sons: [[0.05, 'fomp'], [0.45, 'fadas'], [1.05, 'tapinha'], [1.2, 'borracha'], [1.6, 'sopro']], nome: PAPARELI, falaEm: 0.4, falaAte: 1.6, texto: 'MENINAS, PEGA!', textoEm: { tam: 30 },
      camera: [...AFASTA(), MIRA(0.75, 0.05, 2.15, 0.27), MIRA(1.5, 0.2, 2.05, 0.28), { em: 2.1, x: 0.35, y: -0.9, z: ZA - 2.1, curva: 'acelera' }], campos: BRILHO(0xfff0a0),
      atores: [...MATA(), ...ABRE(3, 4), M(4, [NO_ROSTO(4, 0.28), { em: 0.6, y: 0.33 }], { pe, quando: [0.36, FIM], balanca: { quanto: 0.014, ritmo: 0.008, giro: 0.02 } }),
        SOMBRA(ELA, 0.1, {}, [{ em: 1.4 }, { em: 1.9, alto: 0.04, alfa: 0.4 }]), DE_PE(0, 1.2, ELA, { sacode: 0.002 }),
        R(3, [{ em: 1.2, x: ELA, y: CHAO + 0.02, z: ZA, alto: DELAS }, { em: 1.32, y: 0.2, curva: 'bate' }, { em: 1.5, y: 0.24 }, { em: 2.1, y: -1.7, curva: 'acelera' }], { pe, quando: [1.2, FIM], balanca: { quanto: 0, ritmo: 0.02, giro: 0.04 } }),
        ...FADAS([{ em: 1.2, x: ELA, y: CHAO + 0.02 }, { em: 1.32, y: 0.2, curva: 'bate' }, { em: 1.5, y: 0.24 }, { em: 2.1, y: -1.7, curva: 'acelera' }], [0.65, 1.18]), poeira(1.3, ELA, 0.3)],
    }),
    // 5. Nas nuvens. Soltam. Ela percebe. Chao.
    TOMADA(2.65, {
      ritmo: 0.93, sons: [[0, 'vento'], [0.6, 'puf'], [0.98, 'solta'], [1.5, 'esborracha']], tremor: [0, 3], congela: [1.5, 0.16],
      camera: [{ em: 0, x: 0.9, y: SOBE - 0.05, z: ZA - 1.9 }, { em: 0.95, x: 1, y: SOBE - 0.12, z: ZA - 1.75 }, { em: 1.48, x: 0.75, y: -0.25, z: ZA - 2, curva: 'acelera' }, MIRA(1.56, 0.6, 1.95, 0.24, { curva: 'bate' }), { em: 1.85 }, ...CHEGA(2.65)], campos: BRILHO(0xfff0a0),
      atores: [...MATA().map((a, i) => (i ? a : { ...a, chaves: [{ em: 0, x: 0, y: -4.4, z: 9.4, alto: 15 }] })), ...NUVENS(),
        R(3, [{ em: 0, x: ELA, y: SOBE + 0.4, z: ZA, alto: DELAS }, { em: 0.4, y: SOBE + 0.1, curva: 'bate' }, { em: 0.6 }], { pe, quando: [0, 0.6], balanca: { quanto: 0.01, ritmo: 0.012, giro: 0.05 } }),
        ...FADAS([{ em: 0, x: ELA, y: SOBE + 0.4 }, { em: 0.4, y: SOBE + 0.1, curva: 'bate' }], undefined, 0.6),
        PULO(0, [{ em: 0.6, x: ELA, y: SOBE + 0.1, z: ZA, alto: 0.9 }, { em: 0.7, y: SOBE + 0.06, curva: 'bate' }, { em: 0.96, y: SOBE + 0.08 }, { em: 1.5, y: CHAO + 0.1, giro: 0.5, curva: 'acelera' }], { pe, quando: [0.6, 1.5], sacode: 0.004 }),
        C(14, [{ em: 1.5, x: ELA, y: CHAO + 0.13, z: ZA + 0.02, alto: 0.4 }, { em: 1.6, alto: 0.82, curva: 'bate' }], { pe, quando: [1.5, FIM] }), CAIDA(4, [{ em: 1.5, x: ELA, y: CHAO + 0.03, z: ZA, alto: 0.4 }, { em: 1.62, alto: 0.6, curva: 'bate' }], { pe, quando: [1.5, FIM] }),
        estouro(1.5, ELA, 0.2, 0.75), poeira(1.5, ELA - 0.5, 0.45, -0.4), poeira(1.5, ELA + 0.5, 0.45, 0.4), M(5, [NO_ROSTO(5, 0)], { pe, quando: [0, 2.06], balanca: { quanto: 0.004, ritmo: 0.008 } }), ...PISCA(2.65, 3, 4)],
    }),
    // 6. O MUSICAL: a bolha, a fala, a varinhada.
    TOMADA(2.6, {
      sons: [[0.05, 'fomp'], [0.35, 'estrela'], [0.95, 'bolha'], [1.95, 'varinha'], [1.97, 'pancada']], nome: PAPARELI, falaEm: 0.7, falaAte: 2.25, texto: 'AMIGA, QUE CABELO É ESSE?', textoDela: { matilda: 'AMIGA, QUE LOOK É ESSE?', pepe: 'AMIGA, QUE TOUCA É ESSA?' }, textoEm: { tam: 26 }, congela: [1.95, 0.12],
      camera: [...AFASTA(-0.55), MIRA(0.85, 0.05, 2.15, 0.27), MIRA(1.5, 0.15, 2, 0.28), MIRA(1.85, 0.42, 1.98, 0.36), MIRA(1.95, 0.5, 1.9, 0.35), MIRA(2.6, 0.5, 1.85, 0.29)], campos: BRILHO(0xffb8e8),
      atores: [...CRISTAL(), ...ABRE(4, 8, -0.55),
        M(8, [NO_ROSTO(8, 0.28, -0.55), { em: 0.45 }, { em: 0.95, y: CHAO + 0.01, curva: 'suave' }, { em: 1.6 }, { em: 1.68, y: CHAO + 0.03 }], { pe, quando: [0.36, 1.68], respira: VIVA }),
        I('bolha', [{ em: 0.3, x: EU, y: -0.53, z: ZA - 0.02, alto: 1.3 }, { em: 0.45 }, { em: 0.93, y: -0.02 }, { em: 1, alto: 1.5, alfa: 0, curva: 'bate' }], { quando: [0.3, 1], balanca: { quanto: 0, ritmo: 0.004, giro: 0.1 } }), ...CHUVA(0.94, EU, -0.05, 10, 0.6),
        SOMBRA(EU, 0.16), SOMBRA(1.05), DE_PE(0, 1.95, 1.05),
        M(9, [{ em: 1.68, x: EU + 0.1, y: CHAO, z: ZA - 0.01, alto: ALTO, giro: -0.3 }, { em: 1.86, x: 0.38, y: -0.24, giro: -0.35, curva: 'bate' }, { em: 1.95, x: 0.62, y: -0.16, giro: 0.02, curva: 'acelera' }, { em: 2.1 }, { em: 2.4, x: 0.25, y: CHAO, giro: 0, curva: 'suave' }], { pe, quando: [1.68, FIM] }),
        R(4, [{ em: 1.95, x: 1.05, y: CHAO + 0.02, z: ZA, alto: DELAS * 0.86 }, { em: 2.08, alto: DELAS, curva: 'bate' }, { em: 2.3, giro: 0.07 }, { em: 2.6, giro: -0.05 }], { pe, quando: [1.95, FIM] }), estouro(1.95, 0.96, -0.42, 0.42), ...CHUVA(1.95, 0.96, -0.42, 9, 0.45)],
    }),
    // 7. A vassoura atropela (se a rival for a Pepe, a vassoura vem sozinha: nao pode haver duas).
    TOMADA(2.15, {
      sons: [[0, 'risadona'], [0.25, 'vento'], [0.72, 'pancada'], [1.45, 'quebra']], tremor: [1, 3], congela: [0.72, 0.12],
      camera: [MIRA(0, 0.5, 1.9, 0.28), MIRA(0.7, 0.4, 2.05, 0.28), MIRA(1.25, 0, 2.1, 0.28), ...CHEGA(2.15)], campos: BRILHO(0xffb8e8),
      atores: [...CRISTAL(), SOMBRA(EU, 0.16), SOMBRA(1.05, 0.1, { quando: [0, 0.72] }), M(8, [NO_ROSTO(8, 0)], { pe, quando: [0, 1.56], respira: VIVA }),
        R(4, [{ em: 0, x: 1.05, y: CHAO + 0.02, z: ZA, alto: DELAS }, { em: 0.35, giro: 0.08 }, { em: 0.72, giro: -0.06 }], { pe, quando: [0, 0.72] }),
        ...([10, 11] as const).map((n): Ator => M(n, [{ em: 0.05, x: 3.4, y: -0.35, z: 3.4, alto: n === 10 ? 1.19 : 1, giro: 0.12 }, { em: 0.72, x: 1.62, y: 0.4, z: ZA + 0.01, giro: 0.03, curva: 'acelera' }, { em: 1.28, x: -1.5, y: 0.05, z: 1.05, giro: 0.16, curva: 'reta' }, { em: 1.5, x: -2.9, y: -0.4, z: 0.9, curva: 'reta' }], { pe, quando: [0.05, 1.5], ...(n === 10 ? { menos: 'pepe' } : { so: 'pepe' }) })),
        LUZ(0x70e080, [{ em: 0.05, x: 3.4, y: -0.7, z: 3.45, alto: 0.9 }, { em: 0.72, x: 1.7, y: -0.05, z: ZA + 0.04, curva: 'acelera' }, { em: 1.28, x: -1.4, y: -0.4, z: 1.08, curva: 'reta' }, { em: 1.5, x: -2.8, curva: 'reta' }], { quando: [0.05, 1.5] }),
        R(5, [{ em: 0.72, x: 1.08, y: 0.5, z: ZA, alto: DELAS * 0.9 }, { em: 1.28, x: -2.04, y: 0.12, z: 1.04, giro: 0.14, curva: 'reta' }, { em: 1.5, x: -3.4, y: -0.34, z: 0.89, curva: 'reta' }], { pe, quando: [0.72, 1.5] }),
        estouro(0.72, 1.08, 0.08, 0.8), ...CHUVA(0.72, 1.08, 0.05, 8, 0.6), poeira(0.72, 1.3, 0.35, 0.4), ...PISCA(2.15, 4, 5)],
    }),
    // 8. MUNDO DOS BLOQUINHOS: feito prego.
    TOMADA(3.5, {
      sons: [[0.05, 'fomp'], [0.62, 'queda'], [0.8, 'pulo'], ...BATIDAS.map((em): [number, 'pula'] => [em, 'pula']), [2.1, 'pleim'], [2.5, 'tapinha']],
      camera: [...AFASTA(-0.1), MIRA(0.78, 0.1, 2.6, 0.32), MIRA(1.54, 0.25, 2.6, 0.32), MIRA(2.05, 0.35, 2.3, 0.3), MIRA(2.4, 0.2, 2.25, 0.31), MIRA(2.75, 0.15, 2.25, 0.31), ...CHEGA(3.5)], campos: BRILHO(0xffffff),
      atores: [...BLOCOS(), ...ABRE(5, 14, -0.1),
        M(14, [NO_ROSTO(14, 0.28, -0.1), { em: 0.55, y: CHAO, curva: 'acelera' }, { em: 0.8 }], { pe, quando: [0.36, 0.8], respira: VIVA }),
        SOMBRA(EU, 0.12), SOMBRA(ELA, 0.09, {}, [{ em: 0.62, alto: 0.1 }]),
        R(6, [{ em: 0.3, x: ELA, y: -1.6, z: ZA, alto: DELAS }, { em: 0.62, y: CHAO + 0.02, curva: 'acelera' }, { em: 0.72, y: CHAO, curva: 'bate' }, ...BATIDAS.flatMap((em, i): Chave[] => [{ em, y: CHAO + FUNDO[i], alto: DELAS }, { em: em + 0.05, y: CHAO + FUNDO[i + 1] + 0.03, alto: DELAS * 0.93, curva: 'acelera' }, { em: em + 0.16, y: CHAO + FUNDO[i + 1], alto: DELAS, curva: 'bate' }])], { pe, quando: [0.3, FIM] }),
        poeira(0.62, ELA, 0.25, 0.1),
        M(12, [{ em: 0.8, x: EU, y: CHAO, z: ZA - 0.01, alto: ALTO }, { em: 0.98, x: -0.05, y: -0.5, curva: 'bate' }], { pe, quando: [0.8, 0.98] }),
        M(13, [{ em: 0.98, x: -0.05, y: -0.5, z: ZA - 0.01, alto: ALTO }, ...BATIDAS.flatMap((em, i): Chave[] => [{ em, x: ELA, y: topo(i) + 0.06, alto: ALTO, curva: 'acelera' }, { em: em + 0.05, y: topo(i + 1) + 0.09, alto: ALTO * 0.92, curva: 'acelera' }, ...(i < 2 ? [{ em: em + 0.24, y: topo(i + 1) - 0.3, alto: ALTO, curva: 'bate' as const }] : [{ em: em + 0.2, y: topo(i + 1) + 0.06, alto: ALTO, curva: 'bate' as const }])])], { pe, quando: [0.98, 2.2] }),
        ...BATIDAS.flatMap((em, i) => [estouro(em, ELA, topo(i) + 0.05, 0.4 + i * 0.08), poeira(em, ELA - 0.3, 0.22 + i * 0.04, -0.25, ZA - 0.05), poeira(em, ELA + 0.3, 0.22 + i * 0.04, 0.25, ZA - 0.05)]),
        { recado: { texto: '+100 LACRE', cor: '#ffe24a', contorno: '#5a1450', meio: true }, chaves: [{ em: 2.05, x: 0.95, y: -0.4, z: ZA - 0.08, alto: 0.06 }, { em: 2.17, y: -0.72, alto: 0.29, curva: 'bate' }, { em: 2.75, y: -0.76 }, { em: 2.9, y: -0.84, alfa: 0 }], quando: [2.05, 2.9] },
        M(12, [{ em: 2.2, x: ELA, y: topo(3), z: ZA - 0.01, alto: ALTO }, { em: 2.34, x: 0.05, y: -0.3, curva: 'bate' }, { em: 2.5, x: EU + 0.02, y: CHAO, curva: 'acelera' }], { pe, vira: true, quando: [2.2, 2.5] }), M(14, [{ em: 2.5, x: NO_ROSTO(14, 0).x, y: CHAO, z: ZA, alto: ALTO * 0.92 }, { em: 2.6, alto: ALTO, curva: 'bate' }, { em: 2.75 }, NO_ROSTO(14, 2.97)], { pe, quando: [2.5, 2.91], respira: VIVA }),
        ...PISCA(3.5, 5, 6)],
    }),
    // 9. O OLHO ARREGALA e a camera entra nele.
    TOMADA(0.95, {
      sons: [[0, 'inspira'], [0.35, 'redemo']], tremor: [0, 4],
      camera: [ROSTO(0, PERTO - 0.02), { em: 0.3, x: FX, y: FY - TESTA * 0.5, z: ZA - PERTO + 0.04 }, { em: 0.95, x: FX, y: FY - TESTA + 0.006, z: ZA - 0.3, curva: 'acelera' }], campos: BRILHO(0xffe0ff),
      atores: [I('redemoinho', [{ em: 0, x: FX, y: FY - TESTA, z: ZA + 0.25, alto: 3, giro: 1.5 }, { em: 0.95, giro: 4, curva: 'acelera' }]), CARA(6, 0, FIM), ...OLHO([[0, 2], [0.1, 3]], FIM, 0, [{ em: 0.4, alto: 0.056, giro: 2.4 }, { em: 0.95, alto: 1.8, giro: 6, curva: 'acelera' }])],
    }),
    // 10. Dentro do olho: as quatro de uma vez.
    TOMADA(2.4, {
      ritmo: 0.92, sons: [[0, 'furacao'], [0.5, 'hurra'], [1.15, 'inspira'], [BATE, 'realidade'], [BATE + 0.05, 'pancada']], tremor: [0, 6], congela: [BATE, 0.24], fundo: 0x14082c,
      nome: PAPARELI, falaEm: 0.55, falaAte: 1.4, texto: 'LACROU!', textoEm: { tam: 38 },
      camera: [{ em: 0, x: 0, y: 0, z: -3.6, giro: -0.4 }, { em: 0.6, x: 0, y: 0.03, z: ZA - 2.05, giro: 0, curva: 'bate' }, { em: 1.2, z: ZA - 2.2 }, { em: BATE, z: ZA - 1.9, curva: 'acelera' }, { em: BATE + 0.15, z: ZA - 2.25, curva: 'bate' }, { em: 2.4, z: ZA - 2.1 }], campos: [{ quantos: 70, cor: 0xffe8c0, tam: 0.006, z: [0.5, 5], anda: [0.1, 0.06], alfa: 0.8 }],
      atores: [CEU('multi/ceu-dentro', 11), I('redemoinho', [{ em: 0, x: 0, y: 0, z: 9.5, alto: 6, giro: 0 }, { em: 9, giro: 9, curva: 'reta' }], { tinta: 0xb090d0 }), GIRA(0, 8, 9.6, 0.35), GIRA(1, 6.4, 9.3, -0.4), GIRA(2, 4.9, 9.2, 0.5), GIRA(3, 3.5, 9, -0.55),
        I('mandala', [{ em: 0, x: 0, y: 0, z: ZA + 0.4, alto: 0.1 }, { em: 0.6, alto: 1.7, giro: 0.6, curva: 'bate' }, { em: 1.2, alto: 1.9, giro: 1 }, { em: BATE, alto: 1.1, giro: 1.6, curva: 'acelera' }, { em: BATE + 0.4, alto: 4.5, giro: 2.2, alfa: 0, curva: 'bate' }], { quando: [0, BATE + 0.4] }),
        R(0, [{ em: 0, x: 0, y: 0.47, z: ZA, alto: DELAS }, { em: 1.1 }, { em: 1.4, y: 0.5 }], { pe, quando: [0, BATE], balanca: { quanto: 0.012, ritmo: 0.007, giro: 0.06 }, sacode: 0.003 }),
        ...QUATRO.flatMap(([n, bate, x, y, ax, ay, alto, vira], i): Ator[] => [
          M(n, [{ em: 0.12 + i * 0.09, x: x * 2.6, y: y * 1.5 - 0.3, z: ZA - 0.4, alto: alto * 0.9 }, { em: 0.42 + i * 0.09, x, y, z: ZA - 0.05 - i * 0.004, alto, curva: 'bate' }, { em: 1.12 }, { em: 1.36, x: x * 1.18, y: n === 12 ? y - 0.75 : y - 0.05, curva: 'suave' }], { pe, vira, quando: [0.12 + i * 0.09, 1.36], balanca: { quanto: 0.01, ritmo: 0.006 + i * 0.001 } }),
          M(bate, [{ em: 1.36, x: x * 1.18, y: n === 12 ? y - 0.75 : y - 0.05, z: ZA - 0.05 - i * 0.004, alto }, { em: BATE, x: ax, y: ay, curva: 'acelera' }, { em: BATE + 0.1 }, { em: BATE + 0.45, x: x * 1.15, y: n === 12 ? y - 0.2 : y, giro: i % 2 ? 0.2 : -0.2, curva: 'bate' }], { pe, vira, quando: [1.36, FIM] })]),
        ...[-0.3, 0.32].map((x, i) => M(i ? 7 : 6, [{ em: 1.1, x: x * 7, y: 0.9, z: ZA - 0.06, alto: 0.4 }, { em: BATE, x, y: 0.62, curva: 'acelera' }, { em: BATE + 0.5, x: x * 5, y: 1, giro: i ? 1 : -1, curva: 'bate' }], { pe, quando: [1.1, FIM] })),
        PULO(0, [{ em: BATE, x: 0, y: 0.5, z: ZA, alto: 0.8 }, { em: BATE + 0.12, alto: 1, curva: 'bate' }, { em: 2.2, y: 0.3, alto: 0.5, giro: 4, z: ZA + 1.5, curva: 'suave' }, { em: 2.4, alto: 0.2, giro: 6 }], { pe, quando: [BATE, FIM] }),
        estouro(BATE, 0, 0.02, 1.5, ZA - 0.1), ...CHUVA(BATE, 0, 0, 14, 1.15, ZA - 0.12), ...CHUVA(BATE + 0.14, 0, 0, 10, 0.75, ZA - 0.13),
        I('redemoinho', [{ em: 1.94, x: 0, y: 0, z: ZA - 0.5, alto: 0.05, giro: -2 }, { em: 2.37, alto: 4.4, giro: 1.5, curva: 'acelera' }], { quando: [1.94, FIM] })],
    }),
    // 11. O OLHO FECHA. A praca como se nada tivesse acontecido.
    TOMADA(2.15, {
      ritmo: 0.94, sons: [[0.35, 'puf'], [0.5, 'sininho'], [1.3, 'grilos']], nome: DELA, falaEm: 1.02, falaAte: 2.15, texto: '...ACABOU?', textoEm: { tam: 28 },
      camera: [ROSTO(0, PERTO - 0.02), ROSTO(0.7, PERTO), MIRA(1.35, 0.05, 2.1, 0.27), MIRA(2.15, 0.2, 2, 0.27)],
      atores: [...PRACA(), SOMBRA(EU), SOMBRA(ELA), REDEMOINHO(0.04, 0.62, 'volta'), CARA(7, 0, 0.88, 0, 0.8), ...OLHO([[0, 3], [0.22, 2], [0.4, 1], [0.5, 0]], 0.72),
        M(15, [NO_ROSTO(15, 0)], { pe, quando: [0.79, FIM], respira: VIVA }),
        R(7, [{ em: 0, x: ELA, y: CHAO + 0.02, z: ZA, alto: DELAS }], { pe, balanca: { quanto: 0, ritmo: 0.007, giro: 0.09 }, respira: VIVA })],
    }),
    // 12. O primeiro ato. E ela cai dura.
    TOMADA(2.3, {
      sons: [[0.1, 'leque'], [1.5, 'solta'], [1.78, 'queda']], nome: PAPARELI, falaEm: 0.05, falaAte: 1.5, texto: 'ISSO FOI SÓ O PRIMEIRO ATO.', textoEm: { tam: 26 }, tremor: [0, 2], congela: [1.78, 0.06], escuro: [0, 180],
      camera: [MIRA(0, 0.2, 2, 0.27), MIRA(1.2, 0.02, 1.9, 0.27), MIRA(1.55, 0.2, 1.85, 0.27), { em: 2.3 }],
      atores: [...PRACA(), SOMBRA(EU), SOMBRA(ELA, 0.1, {}, [{ em: 1.48 }, { em: 1.78, x: ELA - 0.45, alto: 0.12 }]), casa('noite-papa')(3, [{ em: 0, x: EU, y: CHAO + 0.02, z: ZA, alto: 0.9 }, { em: 0.12, alto: 0.95, curva: 'bate' }], { pe, respira: VIVA }), faisca(0.12, EU + 0.36, -0.5, 0.2), faisca(0.3, EU - 0.3, -0.4, 0.14),
        R(7, [{ em: 0, x: ELA, y: CHAO + 0.02, z: ZA, alto: DELAS, giro: 0.05 }, { em: 0.5, giro: -0.07 }, { em: 1, giro: 0.06 }, { em: 1.3, giro: 0.08 }, { em: 1.48, giro: 0.04 }, { em: 1.78, giro: -1.5, y: CHAO - 0.1, curva: 'acelera' }, { em: 1.88, giro: -1.4, y: CHAO - 0.13, curva: 'bate' }, { em: 2, giro: -1.5, y: CHAO - 0.1, curva: 'acelera' }], { pe }),
        poeira(1.78, ELA - 0.1, 0.3, 0.2), poeira(1.78, ELA - 0.85, 0.34, -0.3)],
    }),
  ],
};
