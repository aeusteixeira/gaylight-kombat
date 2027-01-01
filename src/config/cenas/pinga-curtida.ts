import { CHAO, CINE, ELA, FIM, LUZ, MIRA, PA, SOMBRA, TOMADA, VELHA, VIVA, casa, estouro, pe, poeira } from './especiais-da-velha';
import type { Ator, Chave, Mundo } from './tipos';

/** PINGA CURTIDA, o fatality da Velha: a rival cai na garrafa e assiste a doze anos da vida dela com o marido e a cachorrinha.
 *  Homenagem ao NATHAN e a GUITA: quem apanha e so a rival, e a Guita nao bebe, nao apanha e nao envelhece.
 *  Tempos em SEGUNDOS dentro de cada plano. A trilha (musica-pinga) segue estes tempos: mexeu na duracao, mexe nela.
 *  A sala comeca vazia e vai enchendo: retrato, planta e vitrola entram com os anos (SALA). */

const NATHAN = { texto: 'NATHAN', cor: 0x1f7a8c };
/** pecas/pinga-casal.png: 0 e 1 ele andando de malas, 2 bracos abertos, 3 malas no chao, 4 ela correndo, 5 abraco no ar, 6 beijo no rosto, 7 ele de joelho, 8 e 9 dancando, 10 giro, 11 mergulho,
 *  12 ele forcando a rolha, 13 a rolha estourou, 14 os dois de boca aberta, 15 os dois dando de ombros. */
const K = casa('pinga-casal');
/** pecas/pinga-velha.png: 0 poe a laranja, 1 prova, 2 tem a ideia, 3 arma a garrafada, 4 acertou, 5 busto fechando a rolha, 6 busto derretida, 7 busto dando tchau, 8 e 9 ele com a garrafa,
 *  10 entendida, 11 falando, 12 ele na ponta do pe, 13 sentada, 14 maquina de foto, 15 batendo palma. */
const V = casa('pinga-velha');
/** pecas/pinga-guita.png: 0 dormindo na caminha, 1 caminha vazia, 2 sentada, 3 cheirando, 4 pulando, 5 e 6 correndo, 7 sentada de lado, 8 e 9 puxando, 10 na caminha com o queixo na beira, 11 olhando para a lente,
 *  12 de chapeu, 13 de barriga para cima, 14 bola e corda, 15 tigela. */
const G = casa('pinga-guita');
/** pecas/pinga-focinho.png, gigante: 0 olho arregalado, 1 cheirando, 2 entendeu tudo, 3 lambendo. */
const N = casa('pinga-focinho');
/** pecas/pinga-gente.png: 0 e 1 os tres dormindo, 2 bolo, 3 sopro. */
const T = casa('pinga-gente');
/** pecas/pinga-moveis.png: 0 sofa, 1 abajur, 2 vitrola, 3 costela-de-adao, 4 mudinha, 5 samambaia, 6 estante, 7 comoda, 8 bandeirinhas, 9 baloes, 12 televisao, 13 porta, 14 cortina, 15 tapete. */
const M = casa('pinga-moveis');
/** pecas/pinga-coisas.png: 0 garrafona aberta, 1 com rolha, 2 deitada, 3 rolha, 4 e 5 rodelas, 6 canela, 7 bolhas, 8 respingo, 9 jato, 10 garrafa estourando, 11 parede rachada, 12 poca, 13 retrato quebrado, 14 mesinha, 15 tabua. */
const C = casa('pinga-coisas');
/** assets/cenas/pinga/<id>.png: 0 caindo, 1 boiando, 2 mao no vidro, 3 socando o vidro, 4 entediada, 5 barba branca, 6 voando enrugada, 7 na parede, 8 caida, 9 brinquedo. */
const R = casa('pinga/{ela}');

const [SOFA, CAMA, MESA, BATE] = [-0.35, -1.42, -0.5, 2.8]; // onde cada coisa fica na sala, da esquerda para a direita
const [NOITE, TV] = [0xa890c4, 0x7c8ccc];
const PO: Mundo['campos'] = [{ quantos: 36, cor: 0xffe2a0, tam: 0.004, z: [0.7, 2.6], anda: [0.03, -0.015], alfa: 0.5 }];
const RETRATO = (n: number, x: number, y: number, alto: number, tinta?: number, mais: Chave[] = []): Ator => ({ imagem: `velha/pinga-foto${n}`, tinta, chaves: [{ em: 0, x, y, z: 2.97, alto }, ...mais] });
const parado = (x: number, y: number, z: number, alto: number): Chave[] => [{ em: 0, x, y, z, alto }];

/** A sala por distancia: a vista de Brasilia (dia, tarde ou noite), parede, moveis e piso em tiras. Cada ano poe mais um pedaco da vida deles. */
const SALA = (ano: 0 | 1 | 4 | 8 | 12, tinta?: number, tira: { sofa?: true; cama?: true; retratos?: true } = {}, ceu: 'dia' | 'tarde' | 'noite' = tinta ? 'noite' : 'dia'): Ator[] => {
  const m = (n: number, x: number, z: number, alto: number, mais: Partial<Ator> = {}) => M(n, parado(x, CHAO + 0.02, z, alto), { pe, tinta, ...mais });
  return [
    { imagem: `velha/pinga-rua-${ceu}`, repete: 1, chaves: parado(2.1, -0.82, 5, 3.47) },
    { imagem: 'velha/pinga-parede', repete: 1, tinta, chaves: parado(0, CHAO - 0.95, 3, 1.9) },
    ...[2.99, 2.66, 2.36, 2.09, 1.85, 1.64, 1.45, 1.28, 1.13, 1, 0.88].map((z, i): Ator => ({ imagem: 'velha/pinga-piso', repete: 2, tinta, chaves: parado(i * 0.47, CHAO + 0.24, z, 0.48) })),
    m(13, -2.36, 2.96, 1.12), M(14, parado(0.74, -0.4, 2.93, 1), { tinta, balanca: { quanto: 0, ritmo: 0.0014, giro: 0.012 } }),
    m(15, SOFA, 2.35, 1.7, { chaves: parado(SOFA, CHAO + 0.2, 2.35, 1.7) }),
    ...(tira.sofa ? [] : [m(0, SOFA, 2.68, 1.95)]), ...(tira.cama ? [] : [G(1, parado(CAMA, CHAO + 0.02, 2.15, 0.46), { pe, tinta })]),
    ano < 4 ? m(4, 1.95, 2.82, 0.36) : m(3, 1.95, 2.8, 0.9), m(ano ? 2 : 7, 1.25, 2.85, 0.74),
    ...(ano >= 4 ? [m(1, 0.74, 2.72, 1.15), LUZ(0xffb050, parado(0.74, -0.5, 2.7, tinta ? 1.7 : 0.6)), G(14, parado(-0.85, CHAO + 0.08, 2.05, 0.26), { pe, tinta })] : []),
    ...(ano >= 8 ? [m(6, -2.95, 2.9, 1.35), M(5, parado(0.4, -0.98, 2.85, 0.8), { tinta, balanca: { quanto: 0, ritmo: 0.0013, giro: 0.02 } })] : []),
    ...(ano < 4 || tira.retratos ? [] : [RETRATO(1, -0.9, -0.82, 0.36, tinta), ...(ano >= 8 ? [RETRATO(2, -0.36, -0.86, 0.42, tinta), RETRATO(5, BATE - 0.55, -0.85, 0.36, tinta)] : []), ...(ano >= 12 ? [RETRATO(3, 0.16, -0.8, 0.34, tinta), RETRATO(6, BATE + 0.55, -0.8, 0.42, tinta)] : [])]),
  ];
};
const SOL = (): Ator[] => [LUZ(0xffc070, parado(0.6, 0.35, 2.2, 1.3))];
/** Coisa colada na lente, mais escura que a cena. */
const LENTE = (peca: (c: Chave[], m?: Partial<Ator>) => Ator, x: number, y: number, z: number, alto: number): Ator => peca(parado(x, y, z, alto), { tinta: 0x7a5c60, pe: y > 0 });

// ---- dentro da garrafa
const [XG, YG] = [-0.2, -0.06]; // o meio da garrafa no mundo
const ZR = 0.95; // a rival, entre a lente e o vidro
const NADA = { quanto: 0.012, ritmo: 0.0021, giro: 0.045 };
/** Bolha que sobe de vez em quando. */
const BOLHA = (em: number, x: number, z: number, alto: number, dura = 1.8): Ator => C(7, [{ em, x, y: 0.42, z, alto: alto * 0.7 }, { em: em + dura * 0.5, x: x + 0.03, y: 0 }, { em: em + dura, x: x - 0.02, y: -0.6, alto, curva: 'reta' }], { quando: [em, em + dura] });
/** O vidro curvo na lente, a pinga na frente do mundo e as bolhas; `so` deixa bolha so na direita, quando ha rosto do outro lado. */
const VIDRO = (vida = 5, so = false): Ator[] => [
  { imagem: 'velha/pinga-ambar', junto: true, cobre: true, chaves: parado(0, YG, 1.34, 1.5) },
  ...Array.from({ length: Math.ceil(vida / 0.9) }, (_, i) => BOLHA(i * 0.9 + 0.1, XG + (so ? [0.7, 0.76, 0.72, 0.78] : [-0.62, 0.68, -0.68, 0.62])[i % 4], [0.85, 1, 1.05, 0.8][i % 4], [0.2, 0.24, 0.26, 0.18][i % 4])),
  { imagem: 'velha/pinga-vidro', chaves: parado(XG, YG - 0.03, 0.6, 0.5) },
];
const BOLHINHAS: Mundo['campos'] = [{ quantos: 46, cor: 0xffe6b0, tam: 0.004, z: [0.65, 1.3], anda: [0.01, -0.14], alfa: 0.7 }];
const PRESA = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => R(n, chaves.map((c, i) => (i ? c : { x: XG + 0.5, y: YG + 0.02, z: ZR, alto: 0.5, ...c })), { balanca: NADA, ...mais });
const OLHA = (em: number, x: number, z: number, mais: Partial<Chave> = {}): Chave => ({ em, x: XG + x, y: YG, z, ...mais });
/** O bafo da Guita no vidro: `a` de quanto. */
const BAFO = (chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ imagem: 'velha/pinga-bafo', chaves, ...mais });
const CORACAO = (em: number, x: number, y: number, z: number, alto: number, lado: number): Ator => ({ imagem: 'pecas/coracao', quando: [em, em + 1.5], chaves: [{ em, x, y, z, alto: alto * 0.2 }, { em: em + 0.25, y: y - 0.08, alto, giro: lado * 0.2, curva: 'bate' }, { em: em + 1.5, x: x + lado * 0.14, y: y - 0.5, giro: -lado * 0.2, alfa: 0, curva: 'reta' }] });
const SONO = (em: number, x: number, y: number): Ator => ({ recado: { texto: 'Z', cor: '#cfe0ff', meio: true, contorno: '#1a1040' }, quando: [em, em + 1.6], chaves: [{ em, x, y, z: 2.2, alto: 0.06 }, { em: em + 1.6, x: x + 0.12, y: y - 0.34, alto: 0.13, giro: 0.3, alfa: 0, curva: 'reta' }] });

/** Ele com a garrafa no peito, e a rival la dentro. Os pontos sao da casa de 440: o meio da barriga da garrafa. */
const NA_GARRAFA = (b: Required<Pick<Chave, 'x' | 'y' | 'z' | 'alto'>>, px: number, py: number, alto: number, mais: Partial<Ator> = {}): Ator => R(5, [{ em: 0, x: b.x + ((px - 220) / 440) * b.alto, y: b.y + ((py - 440) / 440) * b.alto, z: b.z - 0.005, alto }], { tinta: 0xffd9a0, balanca: { quanto: 0.004, ritmo: 0.009, giro: 0.1 }, ...mais });
const PEITO = { x: 0.02, y: 0.34, z: 1.35, alto: 0.92 };
const NATHAN_COM_A_GARRAFA = (): Ator[] => [V(8, [{ em: 0, ...PEITO }], { pe, quando: [0, 0.7] }), V(9, [{ em: 0.7, ...PEITO }], { pe, quando: [0.7, FIM] }), NA_GARRAFA(PEITO, 322, 352, 0.22)];

// ---- a foto da familia
const BOCA = -0.27; // altura do focinho da Guita no sofa
const FAMILIA = (quando: [number, number], viva: boolean): Ator[] => {
  const lugar = parado(SOFA, CHAO + 0.02, 2.66, 1.34);
  return [
    { imagem: 'velha/pinga-familia', pe, quando, chaves: lugar },
    R(9, [{ em: 0, x: SOFA, y: BOCA - 0.005, z: 2.655, alto: 0.34 }], { quando, balanca: { quanto: 0.003, ritmo: viva ? 0.012 : 0.02, giro: viva ? 0.06 : 0 } }),
    { imagem: 'velha/pinga-beico', pe, quando, chaves: parado(SOFA, CHAO + 0.02, 2.65, 1.34) },
  ];
};

export const PINGA_CURTIDA = CINE('pinga-curtida', 'musica-pinga', '#4a1a08', [
  // 0. A casa dela. Laranja na garrafona, uma prova... falta alguma coisa.
  TOMADA(4, {
    fundo: 0x9fdcff, escuro: [500, 0], sons: [[1.55, 'respingo'], [2.15, 'gole'], [3.3, 'tique']],
    camera: [{ em: 0, x: 0.4, y: -0.1, z: -0.2 }, MIRA(1.5, -0.16, 1.6, 1.62, 0.27), MIRA(2.9, -0.14, 1.6, 1.5, 0.27), MIRA(3.6, 0.1, 1.6, 1.62, 0.27), MIRA(4, 0.16, 1.6, 1.56, 0.27)],
    atores: [...SALA(0, undefined, { cama: true }), ...SOL(), G(0, parado(CAMA, CHAO + 0.02, 2.15, 0.46), { pe, respira: { quanto: 0.02, ritmo: 0.0025 } }),
      SOMBRA(MESA, 1.55, 0.12), C(14, parado(MESA, CHAO + 0.02, 1.55, 0.46), { pe }), C(15, parado(MESA + 0.24, 0.05, 1.54, 0.2), { pe }),
      C(0, [{ em: 0, x: MESA - 0.04, y: 0.06, z: 1.53, alto: 0.46 }, { em: 1.58 }, { em: 1.66, giro: 0.05, curva: 'bate' }, { em: 1.8, giro: -0.03 }, { em: 2, giro: 0 }], { pe }),
      C(4, [{ em: 1.2, x: MESA - 0.05, y: -0.52, z: 1.54, alto: 0.12 }, { em: 1.56, y: -0.34, giro: 1.2, curva: 'acelera' }], { quando: [1.2, 1.56] }), C(8, [{ em: 1.56, x: MESA - 0.04, y: -0.36, z: 1.52, alto: 0.06 }, { em: 1.7, y: -0.42, alto: 0.18, curva: 'bate' }, { em: 1.95, alfa: 0 }], { quando: [1.56, 1.95] }),
      SOMBRA(MESA - 0.45, 1.72), ...([[0, 0, 1.95], [1, 1.95, 3.1], [2, 3.1, FIM]] as const).map(([n, a, b]) => V(n, [{ em: a, x: MESA - 0.45, y: CHAO, z: 1.7, alto: a ? 0.9 : 0.86 }, { em: a + 0.16, alto: 0.86, curva: 'bate' }], { pe, quando: [a, b], respira: VIVA })),
      SOMBRA(0.78, 1.6), ELA('parada', parado(0.78, CHAO, 1.6, 0.8), { vira: true }), LENTE((c, m) => M(3, c, m), 1.12, 0.62, 0.72, 0.62)], mundo: { campos: PO },
    nome: VELHA, falaEm: 2.3, texto: 'TÁ FALTANDO UM INGREDIENTE.', textoEm: { tam: 30 },
  }),
  // 1. Garrafada. Ela encolhe aos trancos e cai certinho no gargalo.
  TOMADA(3.3, {
    fundo: 0x9fdcff, tremor: [2, 0], congela: [0.74, 0.35], sons: [[0.35, 'arremesso'], [0.68, 'quebra'], [0.68, 'pancada'], [1.45, 'entorta'], [1.95, 'pulo'], [2.92, 'respingo'], [2.95, 'balde']],
    camera: [MIRA(0, 0.3, 1.55, 1.6, 0.27), MIRA(0.5, 0.38, 1.55, 1.48, 0.27), MIRA(0.8, 0.46, 1.55, 1.36, 0.27, { curva: 'bate' }), MIRA(1.75, 0.5, 1.55, 1.4, 0.27), { em: 2.5, x: -0.28, y: -0.3, z: 0.25 }, { em: 3.3, x: MESA, y: -0.24, z: 0.62 }],
    atores: [...SALA(0), ...SOL(), G(2, parado(CAMA + 0.1, CHAO + 0.02, 2, 0.42), { pe, respira: VIVA }),
      SOMBRA(MESA, 1.55, 0.12), C(14, parado(MESA, CHAO + 0.02, 1.55, 0.46), { pe }), C(0, [{ em: 0, x: MESA - 0.04, y: 0.06, z: 1.53, alto: 0.46 }, { em: 2.92 }, { em: 3, alto: 0.5, curva: 'bate' }, { em: 3.15, alto: 0.44 }, { em: 3.3, alto: 0.46 }], { pe }),
      SOMBRA(0.1, 1.5), V(3, [{ em: 0, x: -0.18, y: CHAO, z: 1.5, alto: 0.92 }, { em: 0.4, x: 0, giro: -0.12 }, { em: 0.62, x: 0.08, giro: -0.02, curva: 'acelera' }], { pe, quando: [0, 0.62] }), V(4, [{ em: 0.62, x: 0.12, y: CHAO, z: 1.5, alto: 0.9, giro: 0.06 }, { em: 0.95, giro: 0, curva: 'bate' }], { pe, quando: [0.62, FIM], respira: VIVA }),
      SOMBRA(0.76, 1.56, 0.1, CHAO, { quando: [0, 1.9] }), ELA('parada', [{ em: 0, x: 0.76, y: CHAO, z: 1.55, alto: 0.8 }, { em: 0.35 }, { em: 0.6, giro: 0.05 }], { vira: true, quando: [0, 0.66] }),
      ELA('apanha', [{ em: 0.66, x: 0.78, y: CHAO, z: 1.55, alto: 0.8, giro: 0.12 }, { em: 1, x: 0.86, giro: 0.02, curva: 'bate' }, { em: 1.4, giro: -0.04 }, { em: 1.48, alto: 0.6, curva: 'bate' }, { em: 1.6, alto: 0.64 }, { em: 1.68, alto: 0.42, curva: 'bate' }, { em: 1.8, alto: 0.46 }, { em: 1.88, alto: 0.24, curva: 'bate' }], { vira: true, quando: [0.66, 1.95] }),
      C(10, [{ em: 0.66, x: 0.6, y: -0.3, z: 1.46, alto: 0.25 }, { em: 0.8, alto: 0.6, curva: 'bate' }, { em: 1.1 }, { em: 1.4, y: -0.2, alfa: 0 }], { quando: [0.66, 1.4] }), PA('CRÁS!', 0.68, 0.3, -0.38, 1.45, 0.24, -0.1, 0.9),
      ...[1.45, 1.65, 1.85].map((em, i) => poeira(em, 0.86, CHAO + 0.02, 1.53, 0.42 - i * 0.08)),
      R(0, [{ em: 1.92, x: 0.86, y: 0.26, z: 1.53, alto: 0.22 }, { em: 2.45, x: -0.1, y: -0.6, giro: -7, curva: 'bate' }, { em: 2.62, x: MESA - 0.04, y: -0.62, giro: -9.42, alto: 0.2 }, { em: 2.7 }, { em: 2.95, y: -0.3, alto: 0.12, curva: 'acelera' }], { quando: [1.92, 2.95] }),
      C(8, [{ em: 2.92, x: MESA - 0.04, y: -0.36, z: 1.52, alto: 0.1 }, { em: 3.08, y: -0.44, alto: 0.3, curva: 'bate' }, { em: 3.3, y: -0.38, alfa: 0.4 }], { quando: [2.92, FIM] })], mundo: { campos: PO },
  }),
  // 2. O mergulho: a camera cai junto, e a fruta raspa na lente.
  TOMADA(2.7, {
    fundo: 0x7a3c08, borrao: true, sons: [[0, 'agua'], [0.9, 'onda'], [2.1, 'respingo']],
    camera: [{ em: 0, x: 0, y: -2.2, z: 0 }, { em: 2, x: 0.06, y: 2.6, z: 0.05, giro: 0.05, curva: 'reta' }, { em: 2.7, x: 0, y: 3, z: 0.24, giro: 0, curva: 'bate' }],
    atores: [{ imagem: 'velha/pinga-fundo', junto: true, cobre: true, chaves: parado(0, 0.8, 6, 15) },
      ...([[4, -1.7, -1.1, 3.4, 1.5], [5, 1.6, 0.4, 3, 1.2], [6, -1.2, 1.5, 2.6, 1], [4, 1.4, 2.4, 3.2, 1.6], [5, -1.5, 3.4, 2.8, 1.3], [6, 1.1, -0.9, 2.2, 0.7], [4, 0.95, 3.3, 2, 0.75]] as const).map(([n, x, y, z, alto], i) => C(n, [{ em: 0, x, y, z, alto, giro: i }, { em: 2.9, y: y + 0.2, giro: i + (i % 2 ? 0.9 : -0.9), curva: 'reta' }], { tinta: z > 2.7 ? 0xc08040 : 0xe0b070 })),
      ...Array.from({ length: 14 }, (_, i) => C(7, [{ em: 0, x: ((i * 37) % 23) / 23 * 2.4 - 1.2, y: -1.9 + i * 0.42, z: 0.7 + ((i * 13) % 7) * 0.22, alto: 0.2 + (i % 4) * 0.06 }, { em: 2.9, y: -2.7 + i * 0.42, curva: 'reta' }], { vira: i % 2 > 0 })),
      R(0, [{ em: 0, x: 0.15, y: -2.35, z: 1.05, alto: 0.5 }, { em: 0.3, y: -1.55, curva: 'reta' }, { em: 1.9, x: 0.02, y: 2.4, giro: -3.4, curva: 'reta' }], { quando: [0, 1.9] }), R(1, [{ em: 1.9, x: 0.02, y: 2.4, z: 1.05, alto: 0.54, giro: 0.35 }, { em: 2, y: 2.6, curva: 'reta' }, { em: 2.35, giro: -0.12 }, { em: 2.7, y: 2.96, giro: 0.05, curva: 'bate' }], { quando: [1.9, FIM] }),
      // estes passam colados na lente
      C(4, [{ em: 0, x: -0.34, y: -0.5, z: 0.46, alto: 0.42, giro: 0 }, { em: 2.9, giro: 1.6, curva: 'reta' }]), C(6, [{ em: 0, x: 0.4, y: 0.35, z: 0.5, alto: 0.34, giro: 0.4 }, { em: 2.9, giro: -0.8 }]), C(5, [{ em: 0, x: 0.36, y: 1.5, z: 0.44, alto: 0.4 }, { em: 2.9, giro: -1.4, curva: 'reta' }])],
    mundo: { campos: [{ quantos: 110, cor: 0xffe6b0, tam: 0.006, z: [0.4, 3], anda: [0, -0.5], rastro: 0.7, alfa: 0.8 }] },
  }),
  // 3. Toc. A camera recua e o vidro aparece em volta do mundo.
  TOMADA(4.1, {
    fundo: 0x9fdcff, silencio: [0.75, 0.75], tremor: [0, 0], sons: [[0.62, 'rolha'], [2.05, 'tapinha'], [3, 'copo']],
    camera: [OLHA(0, 0.05, 0.42), OLHA(0.6, 0.05, 0.42), OLHA(0.68, 0.05, 0.42, { y: YG + 0.025, curva: 'bate' }), OLHA(0.95, 0.05, 0.4), OLHA(2.2, 0, 0), OLHA(4.1, 0.05, 0.03)],
    atores: [...SALA(0), ...SOL(), G(2, parado(CAMA + 0.1, CHAO + 0.02, 2, 0.42), { pe, respira: VIVA }), ...VIDRO(4.1),
      ...([[5, 0, 1.5], [6, 1.5, 3.2], [7, 3.2, FIM]] as const).map(([n, a, b]) => V(n, [{ em: a, x: XG - 0.3, y: 0.5, z: 1.5, alto: 1.02 }, { em: a + 0.18, alto: 0.98, curva: 'bate' }, ...(n === 7 ? [{ em: 3.55 }, { em: 4.15, x: XG - 1.75, curva: 'acelera' as const }] : [])], { pe, quando: [a, b], respira: VIVA })),
      C(3, [{ em: 0.35, x: XG - 0.02, y: YG - 0.62, z: 0.92, alto: 0.3, giro: 0.4 }, { em: 0.64, y: YG - 0.24, giro: 0.4, curva: 'acelera' }, { em: 0.72, y: YG - 0.26 }, { em: 1.7, y: YG - 0.27 }, { em: 2, y: YG - 0.6 }], { quando: [0.35, 2] }), PA('TOC.', 0.66, XG + 0.2, YG - 0.09, 0.8, 0.12, -0.04, 1, '#ffe9b0'),
      R(1, [{ em: 0, x: XG + 0.12, y: YG + 0.03, z: ZR, alto: 0.34 }, { em: 0.66 }, { em: 0.8, y: YG + 0.08, curva: 'bate' }, { em: 1.3, y: YG + 0.04 }, { em: 2.4, x: XG + 0.42, alto: 0.46 }], { quando: [0, 2.5], balanca: NADA }), PRESA(2, [{ em: 2.5, x: XG + 0.46, alto: 0.46 }, { em: 2.8, x: XG + 0.42, alto: 0.5, curva: 'bate' }, { em: 3.2, x: XG + 0.46 }], { quando: [2.5, FIM] })], mundo: { campos: BOLHINHAS },
    nome: VELHA, falaEm: 1.7, falaAte: 4, texto: 'DEIXA CURTIR.', textoEm: { tam: 36 },
  }),
  // 4. A dona da casa vem conferir. E lambe.
  TOMADA(4.7, {
    fundo: 0x9fdcff, silencio: [2.3, 0.9], sons: [[0.5, 'passinhos'], [1.05, 'tapinha'], [1.25, 'funga'], [3.45, 'lambida'], [4.2, 'lambida']],
    camera: [OLHA(0, 0.05, 0.03), OLHA(0.9, 0.02, 0.02), OLHA(2.2, 0, 0), OLHA(3.3, 0.02, 0.03), OLHA(3.6, 0, 0, { curva: 'bate' }), OLHA(4.7, 0.02, 0)],
    atores: [...SALA(0, undefined), ...SOL(), ...VIDRO(4.7),
      // de perfil, o corte do pescoco (x ate -1.3) fica sempre atras do vidro: por isso a camera nao chega perto
      ...([[0, 0.55, 1.5], [1, 1.5, 2.2], [2, 2.2, 3.35]] as const).map(([n, a, b]) => N(n, (n === 0 ? [{ em: a, x: -2.4 }, { em: 1.05, x: -0.55, curva: 'bate' }, { em: 1.12, x: -0.58 }] : n === 1 ? [{ em: a, x: -0.58 }, { em: a + 0.15, x: -0.55 }, { em: a + 0.3, x: -0.58 }, { em: a + 0.45, x: -0.55 }, { em: a + 0.65, x: -0.58 }] : [{ em: a, x: -0.58 }, { em: a + 0.12, alto: 1.76, curva: 'bate' }, { em: 3, alto: 1.74 }] as Chave[]).map((c, i): Chave => ({ ...(i ? {} : { y: YG + 0.2, z: 1.25, alto: 1.7 }), ...c, x: XG + (c.x ?? -0.58) }) as Chave), { quando: [a, b] })),
      N(3, [{ em: 3.35, x: XG - 0.1, y: YG + 0.5, z: 1.25, alto: 1.3 }, { em: 3.65, y: YG - 0.05, alto: 1.5, curva: 'bate' }, { em: 4, y: YG + 0.2 }, { em: 4.15, y: YG + 0.3 }, { em: 4.4, y: YG - 0.06, alto: 1.58, curva: 'bate' }, { em: 4.9, y: YG + 0.3, alto: 1.5 }], { quando: [3.35, FIM] }),
      BAFO([{ em: 1.05, x: XG - 0.02, y: YG + 0.05, z: 1.16, alto: 0.2, alfa: 0 }, { em: 1.4, alto: 0.42, alfa: 0.6 }, { em: 1.7, alto: 0.34, alfa: 0.35 }, { em: 1.95, alto: 0.5, alfa: 0.7 }, { em: 3.3, alfa: 0.45 }], { quando: [1.05, 3.4] }),
      { imagem: 'velha/pinga-lambida', junto: true, cobre: true, quando: [3.45, FIM], chaves: [{ em: 3.45, x: 0, y: YG + 0.6, z: 1.15, alto: 1.4, alfa: 0.2 }, { em: 3.8, y: YG, alfa: 0.75, curva: 'bate' }, { em: 4.3, alfa: 0.8 }, { em: 4.6, alfa: 1 }] },
      PRESA(2, [{ em: 0, x: XG + 0.46 }], { quando: [0, 0.95] }), PRESA(1, [{ em: 0.95, x: XG + 0.48, alto: 0.44 }, { em: 1.15, x: XG + 0.6, alto: 0.5, giro: 0.14, curva: 'bate' }, { em: 2.2 }, { em: 2.35, giro: 0.02, curva: 'bate' }, { em: 3.35 }, { em: 3.6, x: XG + 0.64, y: YG - 0.03, giro: 0.22, curva: 'bate' }], { quando: [0.95, FIM] })], mundo: { campos: BOLHINHAS },
  }),
  // 5. ANO 1. O vidro limpa: ele chega de malas, e ela sai correndo.
  TOMADA(4.4, {
    fundo: 0x9fdcff, lugar: 'ANO 1', sons: [[0.55, 'porta'], [1.95, 'cadeiras'], [2.75, 'abraco'], [3.7, 'tapinha']],
    camera: [OLHA(0, -0.12, -0.02), OLHA(1.2, -0.14, 0.04), OLHA(2.8, 0.02, 0.1), OLHA(4.4, -0.04, 0.22)],
    atores: [...SALA(1), ...SOL(), ...VIDRO(4.4, true),
      { imagem: 'velha/pinga-lambida', junto: true, cobre: true, quando: [0, 1], chaves: [{ em: 0, x: 0, y: YG, z: 1.15, alto: 1.4 }, { em: 1, y: YG + 0.35, alfa: 0 }] },
      K(0, [{ em: 0.6, x: -2.05, y: CHAO, z: 2.8, alto: 0.94 }, { em: 1.95, x: -0.98, z: 1.98, curva: 'reta' }], { pe, quando: [0.6, 1.95], anima: { casas: [0, 1], ms: 230 }, balanca: { quanto: 0.03, ritmo: 0.0136, giro: 0.05 } }), SOMBRA(-0.95, 2, 0.1, CHAO, { quando: [1.9, FIM] }),
      K(2, [{ em: 1.95, x: -0.98, y: CHAO, z: 1.98, alto: 1 }, { em: 2.1, alto: 0.94, curva: 'bate' }], { pe, quando: [1.95, 2.72], respira: VIVA }), K(3, [{ em: 1.95, x: -1.45, y: CHAO - 0.14, z: 1.94, alto: 0.44 }, { em: 2.1, y: CHAO + 0.03, curva: 'acelera' }, { em: 2.18, y: CHAO - 0.03, giro: 0.06, curva: 'bate' }, { em: 2.28, y: CHAO + 0.03, giro: 0, curva: 'acelera' }], { pe, quando: [1.95, FIM] }), poeira(2.1, -1.45, CHAO + 0.03, 1.93, 0.36),
      K(4, [{ em: 1.5, x: 1.5, y: CHAO, z: 2.02, alto: 0.88 }, { em: 2.72, x: -0.62, curva: 'acelera' }], { pe, quando: [1.5, 2.72], balanca: { quanto: 0.03, ritmo: 0.02 } }),
      K(5, [{ em: 2.72, x: -0.8, y: CHAO, z: 1.98, alto: 1.02, giro: -0.1 }, { em: 3, giro: 0.06, curva: 'bate' }, { em: 3.35, giro: -0.05 }, { em: 3.65, giro: 0.02 }], { pe, quando: [2.72, 3.7] }), K(6, [{ em: 3.7, x: -0.8, y: CHAO, z: 1.98, alto: 1 }, { em: 3.85, alto: 0.96, curva: 'bate' }], { pe, quando: [3.7, FIM], respira: VIVA }),
      ...[[3.8, -0.8, 1], [4.05, -0.6, -1], [4.35, -0.95, 1]].map(([em, x, l], i) => CORACAO(em, x, -0.5, 1.9, 0.12 + (i % 2) * 0.05, l)),
      G(5, [{ em: 0.9, x: CAMA + 0.6, y: CHAO + 0.03, z: 2.1, alto: 0.44 }, { em: 1.35, x: -1.3 }], { pe, vira: true, quando: [0.9, 1.4], anima: { casas: [5, 6], ms: 120 } }), G(7, [{ em: 0, x: CAMA + 0.6, y: CHAO + 0.03, z: 2.1, alto: 0.42 }], { pe, vira: true, quando: [0, 0.9] }),
      ...[1.4, 1.9, 2.4, 2.9, 3.4, 3.9, 4.4].map((em, i): Ator => G(i % 2 ? 7 : 4, [{ em, x: -1.32, y: CHAO + 0.05, z: 1.86, alto: i % 2 ? 0.42 : 0.46 }, ...(i % 2 ? [] : [{ em: em + 0.22, y: CHAO - 0.1, curva: 'bate' as const }, { em: em + 0.48, y: CHAO + 0.05, curva: 'acelera' as const }])], { pe, quando: [em, em + 0.5] })),
      PRESA(2, [{ em: 0 }, { em: 2.7 }, { em: 2.85, x: XG + 0.47, curva: 'bate' }], {})], mundo: { campos: BOLHINHAS },
  }),
  // 6. ANO 4. Eles dancam; ela soca o vidro bem no compasso.
  TOMADA(4.6, {
    fundo: 0x1a1c4a, lugar: 'ANO 4', escuro: [250, 0], sons: [0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((t): [number, 'vidrada'] => [t, 'vidrada']),
    camera: [OLHA(0, 0.1, 0.02), OLHA(1.5, -0.06, 0.12), OLHA(3.5, 0.08, 0.16), OLHA(4.6, 0.04, 0.26)],
    atores: [...SALA(4, NOITE, { cama: true }), ...VIDRO(4.6), LUZ(0xffa040, parado(1.25, -0.1, 2.8, 0.8)),
      K(8, [{ em: 0, x: -1.05, y: CHAO, z: 1.98, alto: 0.96 }, { em: 1.5, x: -0.45 }], { pe, quando: [0, 1.5], anima: { casas: [8, 9], ms: 500 }, balanca: { quanto: 0.012, ritmo: 0.0126 } }), ...([[1.5, 1.85, false], [1.85, 2.15, true], [2.15, 2.5, false]] as const).map(([a, b, vira]) => K(10, [{ em: a, x: -0.45 + (a - 1.5) * 0.15, y: CHAO - 0.02, z: 1.98, alto: 1 }, { em: a + 0.1, y: CHAO, alto: 0.98, curva: 'bate' }, { em: b, x: -0.45 + (b - 1.5) * 0.15 }], { pe, vira, quando: [a, b] })),
      K(8, [{ em: 2.5, x: -0.3, y: CHAO, z: 1.98, alto: 0.96 }, { em: 3.5, x: -0.62 }], { pe, quando: [2.5, 3.5], anima: { casas: [8, 9], ms: 500 }, balanca: { quanto: 0.012, ritmo: 0.0126 } }), K(11, [{ em: 3.5, x: -0.62, y: CHAO, z: 1.98, alto: 1.02, giro: -0.06 }, { em: 3.75, alto: 0.97, giro: 0.03, curva: 'bate' }, { em: 4.2, giro: 0 }], { pe, quando: [3.5, FIM], respira: VIVA }), SOMBRA(-0.5, 2, 0.14),
      ...[3.75, 4.05].map((em, i) => CORACAO(em, -0.3 + i * 0.2, -0.45, 1.9, 0.12, i ? -1 : 1)),
      G(0, parado(CAMA, CHAO + 0.02, 2.15, 0.46), { pe, tinta: 0xd8c8e0, respira: { quanto: 0.02, ritmo: 0.0025 } }),
      PRESA(3, [{ em: 0, x: XG + 0.52 }, ...[0.5, 1, 1.5, 2, 2.5, 3, 3.5].flatMap((t): Chave[] => [{ em: t - 0.14, x: XG + 0.53, giro: 0.08 }, { em: t, x: XG + 0.47, giro: -0.05, curva: 'acelera' }])], { quando: [0, 3.8], balanca: { quanto: 0.006, ritmo: 0.002 } }), PRESA(2, [{ em: 3.8, x: XG + 0.47 }, { em: 4, y: YG + 0.05, curva: 'bate' }, { em: 4.6, y: YG + 0.08 }], { quando: [3.8, FIM] }),
      ...[0.5, 1.5, 2.5, 3.5].map((t, i) => PA(i % 2 ? 'GLUB!' : 'SOCORRO!', t, XG + 0.36, YG - 0.24, 0.9, i % 2 ? 0.075 : 0.07, 0.06, 0.8, '#ffe9b0'))], mundo: { campos: BOLHINHAS },
  }),
  // 7. ANO 8. Os tres no sofa, e a Guita com quase tudo.
  TOMADA(4, {
    fundo: 0x141a40, lugar: 'ANO 8', escuro: [250, 0], sons: [[0.5, 'ronco'], [2.05, 'tapinha'], [2.9, 'ronco']],
    camera: [OLHA(0, -0.12, 0), OLHA(4, 0.06, 0.34)],
    atores: [...SALA(8, TV, { sofa: true }), ...VIDRO(4, true), LUZ(0x6a90ff, parado(-0.1, 0.1, 2.3, 1.6)), M(12, parado(0.62, CHAO + 0.06, 1.72, 0.62), { pe, tinta: 0x9098c8 }),
      T(0, parado(SOFA, CHAO + 0.02, 2.66, 1.34), { pe, tinta: 0xc4c8ec, quando: [0, 2], respira: { quanto: 0.008, ritmo: 0.0022 } }), T(1, [{ em: 2, x: SOFA, y: CHAO + 0.02, z: 2.66, alto: 1.38 }, { em: 2.2, alto: 1.34, curva: 'bate' }], { pe, tinta: 0xc4c8ec, quando: [2, FIM], respira: { quanto: 0.008, ritmo: 0.0022 } }),
      ...[0.3, 1.2, 2.6, 3.4].flatMap((em, i) => [SONO(em, SOFA - 0.62, -0.42), SONO(em + 0.4, SOFA + (i % 2 ? 0.1 : 0.62), -0.24)]),
      R(4, [{ em: 0, x: XG + 0.47, y: YG + 0.31, z: ZR, alto: 0.46 }, { em: 3 }, { em: 3.3, alto: 0.48 }, { em: 3.6, alto: 0.44 }, { em: 4 }], { pe, respira: { quanto: 0.012, ritmo: 0.0025 } })], mundo: { campos: BOLHINHAS },
  }),
  // 8. ANO 12. Ninguem envelheceu... quase ninguem.
  TOMADA(5, {
    fundo: 0xffc890, lugar: 'ANO 12', escuro: [250, 0], silencio: [3.3, 1.5], sons: [[1.1, 'sopro'], [1.45, 'plateia'], [2.75, 'agua']],
    camera: [OLHA(0, -0.46, 0.5), OLHA(1.9, -0.4, 0.42), OLHA(3.1, -0.04, 0), OLHA(5, 0, 0.1)],
    atores: [...SALA(12, undefined, {}, 'tarde'), ...SOL(), M(8, parado(-0.95, -0.86, 2.3, 1.3), { balanca: { quanto: 0.006, ritmo: 0.002, giro: 0.015 } }), M(8, parado(0.5, -0.9, 2.35, 1.3), { balanca: { quanto: 0.006, ritmo: 0.0023, giro: 0.015 } }), M(9, parado(-1.3, 0.2, 2.2, 1.1), { pe, balanca: { quanto: 0.015, ritmo: 0.0018, giro: 0.03 } }), M(9, parado(0.95, 0.22, 2.3, 1), { pe, vira: true, balanca: { quanto: 0.015, ritmo: 0.0021, giro: 0.03 } }), ...VIDRO(5, true),
      SOMBRA(XG - 0.52, 1.9, 0.16), T(2, parado(XG - 0.52, CHAO + 0.03, 1.9, 1.12), { pe, quando: [0, 1.1], respira: VIVA }), T(3, [{ em: 1.1, x: XG - 0.52, y: CHAO + 0.03, z: 1.9, alto: 1.16 }, { em: 1.25, alto: 1.12, curva: 'bate' }], { pe, quando: [1.1, 2.1], respira: VIVA }), T(2, parado(XG - 0.52, CHAO + 0.03, 1.9, 1.12), { pe, quando: [2.1, FIM], respira: VIVA }),
      ...Array.from({ length: 26 }, (_, i): Ator => { const x = XG - 1.3 + ((i * 41) % 26) / 26 * 2.3; const em = 1.45 + ((i * 7) % 10) * 0.05; return { imagem: 'velha/pinga-confete', tinta: [0xff5a7a, 0xffd23f, 0x4ac0ff, 0x8ade5a][i % 4], quando: [em, em + 2.6], chaves: [{ em, x, y: -0.95, z: 1.7 + (i % 5) * 0.12, alto: 0.035 }, { em: em + 2.6, x: x + ((i % 3) - 1) * 0.15, y: 0.42, giro: 9 + i, curva: 'reta' }] }; }),
      R(5, [{ em: 2.6, x: XG + 0.4, y: YG + 0.95, z: ZR, alto: 0.62 }, { em: 3.2, y: YG + 0.02, curva: 'bate' }, { em: 4.4 }, { em: 4.5, alto: 0.6 }, { em: 4.6, alto: 0.62 }], { quando: [2.6, FIM], balanca: { quanto: 0.008, ritmo: 0.002, giro: 0.02 } }), BOLHA(2.7, XG + 0.3, 0.9, 0.16, 1.2), BOLHA(2.9, XG + 0.52, 0.98, 0.14, 1.3)], mundo: { campos: BOLHINHAS },
  }),
  // 9. Achado no fundo do armario.
  TOMADA(3.3, {
    fundo: 0x9fdcff, sons: [[0.15, 'copo'], [0.35, 'agua']],
    camera: [{ em: 0, x: 0.3, y: -0.12, z: 0.18 }, { em: 0.9, x: 0.12, y: -0.12, z: 0.22 }, { em: 3.3, x: 0.06, y: -0.12, z: 0.3 }],
    atores: [...SALA(12), ...SOL(), ...NATHAN_COM_A_GARRAFA(), LENTE((c, m) => M(3, c, m), 1.15, 0.6, 0.8, 0.7)], mundo: { campos: PO },
    nome: NATHAN, falaEm: 0.75, texto: 'AMOR, ISSO AQUI AINDA TÁ BOM?', textoEm: { tam: 30 },
  }),
  // 10. A especialista.
  TOMADA(2.2, {
    fundo: 0x9fdcff, silencio: [0, 0.35],
    camera: [{ em: 0, x: -0.2, y: -0.11, z: 0.2 }, { em: 2.2, x: -0.12, y: -0.11, z: 0.31 }],
    atores: [...SALA(12, undefined, { sofa: true }), M(0, parado(0, CHAO + 0.1, 2.3, 2.2), { pe }), ...SOL(), V(10, parado(-0.16, 0.34, 1.4, 0.92), { pe, quando: [0, 0.5], respira: VIVA }), V(11, [{ em: 0.5, x: -0.16, y: 0.34, z: 1.4, alto: 0.96 }, { em: 0.65, alto: 0.92, curva: 'bate' }], { pe, quando: [0.5, FIM], respira: VIVA }), LENTE((c, m) => M(3, c, m), -1.05, 0.6, 0.8, 0.66)], mundo: { campos: PO },
    nome: VELHA, falaEm: 0.5, texto: 'TÁ NO PONTO.', textoEm: { tam: 36 },
  }),
  // 11. A rolha treme, cala... e estoura. A pancada e na parede. (e este que o Thaluxo repete)
  TOMADA(4.7, {
    fundo: 0x9fdcff, tremor: [2, 1], silencio: [1.05, 0.35], congela: [2.02, 0.45], sons: [[0.2, 'entorta'], [1.42, 'estouro'], [1.6, 'arremesso'], [1.95, 'pancada'], [1.95, 'esborracha'], [3.1, 'derrapa'], [3.75, 'queda'], [4.4, 'vidrinho']],
    camera: [MIRA(0, -0.35, 2, 1.75, 0.27), MIRA(1.3, -0.15, 2, 1.4, 0.27), MIRA(1.5, 0.15, 2, 1.7, 0.26, { curva: 'bate' }), { em: 1.95, x: BATE - 0.35, y: -0.34, z: 0.55, curva: 'acelera' }, { em: 2.1, x: BATE - 0.22, y: -0.36, z: 0.85, curva: 'bate' }, { em: 3.1, x: BATE - 0.22, y: -0.3, z: 0.98 }, MIRA(3.8, BATE - 0.22, 2.7, 1.9, 0.26), MIRA(4.7, BATE - 0.27, 2.7, 1.75, 0.27)],
    atores: [...SALA(12, undefined, { retratos: true }), ...SOL(), G(2, parado(CAMA + 0.1, CHAO + 0.02, 2, 0.42), { pe, respira: VIVA }), RETRATO(1, -0.9, -0.82, 0.36), RETRATO(2, -0.36, -0.86, 0.42), RETRATO(3, 0.16, -0.8, 0.34),
      RETRATO(5, BATE - 0.55, -0.85, 0.36, undefined, [{ em: 1.95 }, { em: 2.05, y: -0.93, giro: -0.2, curva: 'bate' }, { em: 2.3, y: -0.85, giro: 0.24, curva: 'acelera' }, { em: 2.7, giro: 0.12 }]), RETRATO(6, BATE + 0.55, -0.8, 0.42, undefined, [{ em: 1.95 }, { em: 2.05, y: -0.9, giro: 0.2, curva: 'bate' }, { em: 2.3, y: -0.8, giro: -0.3, curva: 'acelera' }, { em: 4.05, giro: -0.24 }, { em: 4.4, y: 0.3, giro: 0.4, curva: 'acelera' }]),
      SOMBRA(-0.45, 2), V(15, parado(-1.02, CHAO, 2.05, 0.86), { pe, quando: [0, 2.6], balanca: { quanto: 0.008, ritmo: 0.012 } }), K(12, parado(-0.45, CHAO, 2, 0.96), { pe, quando: [0, 1.4], sacode: 0.006 }), { ...NA_GARRAFA({ x: -0.45, y: CHAO, z: 2, alto: 0.96 }, 282, 284, 0.19), quando: [0, 1.4] }, K(13, [{ em: 1.4, x: -0.5, y: CHAO, z: 2, alto: 1.02 }, { em: 1.6, x: -0.56, alto: 0.96, curva: 'bate' }], { pe, quando: [1.4, 2.6] }), K(14, parado(-0.6, CHAO, 2, 0.96), { pe, quando: [2.6, FIM] }),
      C(9, [{ em: 1.4, x: 0.1, y: -0.42, z: 1.96, alto: 0.3, giro: -0.12 }, { em: 1.55, x: 0.5, alto: 1.1, curva: 'bate' }, { em: 1.9, x: 0.8, alto: 1.2 }, { em: 2.1, alfa: 0 }], { quando: [1.4, 2.1] }), C(3, [{ em: 1.4, x: -0.05, y: -0.4, z: 1.9, alto: 0.12 }, { em: 1.75, x: 0.75, y: -0.5, z: 0.75, alto: 0.2, giro: 7, curva: 'reta' }], { quando: [1.4, 1.75] }), PA('PÓ!', 1.42, -0.05, -0.5, 1.8, 0.24, -0.08, 0.5),
      R(6, [{ em: 1.42, x: 0, y: -0.42, z: 1.93, alto: 0.12, giro: -0.1 }, { em: 1.62, x: 0.75, y: -0.5, z: 1.93, alto: 0.55, curva: 'reta' }, { em: 1.95, x: BATE - 0.1, y: -0.45, z: 2.8, alto: 0.85, giro: 0.15, curva: 'reta' }], { quando: [1.42, 1.95] }),
      estouro(1.95, BATE, -0.42, 2.92, 1.9), C(11, [{ em: 1.95, x: BATE, y: -0.42, z: 2.94, alto: 0.6 }, { em: 2.1, alto: 1.35, curva: 'bate' }], { quando: [1.95, FIM] }), PA('PÁ!', 1.96, BATE + 0.56, -0.8, 2.6, 0.46, 0.1, 1.1),
      R(7, [{ em: 1.95, x: BATE, y: -0.42, z: 2.88, alto: 1.05 }, { em: 2.1, alto: 0.92, curva: 'bate' }, { em: 2.95 }, { em: 3.7, y: -0.1, giro: 0.1, curva: 'acelera' }], { quando: [1.95, 3.7] }),
      SOMBRA(BATE - 0.1, 2.7, 0.14, CHAO, { quando: [3.7, FIM] }), R(8, [{ em: 3.7, x: BATE - 0.1, y: CHAO - 0.06, z: 2.7, alto: 0.9 }, { em: 3.8, y: CHAO + 0.03, curva: 'acelera' }, { em: 3.9, y: CHAO - 0.03, curva: 'bate' }, { em: 4.02, y: CHAO + 0.03, curva: 'acelera' }], { pe, quando: [3.7, FIM] }), poeira(3.8, BATE - 0.45, CHAO + 0.03, 2.66, 0.55), poeira(3.8, BATE + 0.3, CHAO + 0.03, 2.66, 0.5),
      C(13, [{ em: 4.4, x: BATE + 0.52, y: CHAO + 0.03, z: 2.72, alto: 0.4 }, { em: 4.5, y: CHAO - 0.03, giro: 0.1, curva: 'bate' }, { em: 4.62, y: CHAO + 0.03, giro: 0, curva: 'acelera' }], { pe, quando: [4.4, FIM] })], mundo: { campos: PO },
  }),
  // 12. Silencio. A Guita cheira, olha para a gente, e leva pelo pe.
  TOMADA(5, {
    fundo: 0x9fdcff, silencio: [0, 0.6], sons: [[0.6, 'passinhos'], [1.2, 'inspira'], [2.4, 'prende'], [2.75, 'derrapa'], [3.2, 'derrapa'], [3.65, 'derrapa'], [4.1, 'derrapa'], [4.65, 'puf'], [4.7, 'brinquedo']],
    camera: [MIRA(0, BATE - 0.3, 2.2, 1.85, 0.26), MIRA(1.2, BATE - 0.45, 2.2, 1.7, 0.26), MIRA(2.3, BATE - 0.5, 2.2, 1.5, 0.26), MIRA(4.4, -0.95, 2.2, 1.6, 0.26, { curva: 'reta' }), MIRA(5, -1.12, 2.2, 1.52, 0.26)],
    atores: [...SALA(12, undefined, { cama: true, retratos: true }), ...SOL(), RETRATO(1, -0.9, -0.82, 0.36), RETRATO(2, -0.36, -0.86, 0.42), RETRATO(3, 0.16, -0.8, 0.34), RETRATO(5, BATE - 0.55, -0.85, 0.36, undefined, [{ em: 0, giro: 0.12 }]), C(11, parado(BATE, -0.42, 2.94, 1.35)), C(13, parado(BATE + 0.52, CHAO + 0.03, 2.72, 0.4), { pe }),
      ...(() => {
        const PUXAO = 0.835;
        const vai: Chave[] = [{ em: 2.35, x: 0 }, ...[2.75, 3.2, 3.65, 4.1].flatMap((em, i): Chave[] => [{ em: em - 0.12, x: -i * PUXAO + 0.02 }, { em: em + 0.21, x: -(i + 1) * PUXAO, curva: 'bate' }])];
        const PEGA = BATE - 0.52; // onde o pe dela esta quando a Guita abocanha
        const de = (x0: number, y: number, alto: number, z: number): Chave[] => vai.map((c) => ({ ...c, x: x0 + (c.x ?? 0), y, z, alto }));
        return [SOMBRA(PEGA + 0.42, 2.2, 0.12, CHAO, { chaves: de(PEGA + 0.42, CHAO, 0.12, 2.22) }), R(8, [{ em: 0, x: PEGA + 0.42, y: CHAO + 0.03, z: 2.2, alto: 0.84 }, ...de(PEGA + 0.42, CHAO + 0.03, 0.84, 2.2)], { pe }),
          G(3, [{ em: 0.5, x: 0.9, y: CHAO + 0.03, z: 2.16, alto: 0.5 }, { em: 1.15, x: PEGA - 0.24 }, { em: 1.3, x: PEGA - 0.21 }, { em: 1.45, x: PEGA - 0.24 }, { em: 1.6, x: PEGA - 0.21 }], { pe, quando: [0.5, 1.7], balanca: { quanto: 0.006, ritmo: 0.02 } }), G(11, [{ em: 1.7, x: PEGA - 0.26, y: CHAO + 0.03, z: 2.16, alto: 0.5 }], { pe, quando: [1.7, 2.35], respira: VIVA }),
          G(8, [{ em: 2.35, x: PEGA - 0.24, y: CHAO + 0.03, z: 2.16, alto: 0.5 }, ...de(PEGA - 0.24, CHAO + 0.03, 0.5, 2.16)], { pe, quando: [2.35, 4.6], anima: { casas: [8, 9], ms: 225 } }), ...[2.75, 3.2, 3.65, 4.1].map((em, i) => poeira(em, PEGA + 0.3 - i * PUXAO, CHAO + 0.04, 2.14, 0.3))];
      })(),
      G(1, parado(CAMA, CHAO + 0.02, 2.24, 0.5), { pe, quando: [0, 4.6] }), G(10, [{ em: 4.6, x: CAMA, y: CHAO + 0.02, z: 2.24, alto: 0.54 }, { em: 4.75, alto: 0.5, curva: 'bate' }], { pe, quando: [4.6, FIM], respira: VIVA })], mundo: { campos: PO },
  }),
  // 13. A foto da familia. No clique tudo para, a moldura encaixa, e em volta estao os anos todos. So o brinquedo ainda se mexe.
  TOMADA(7.4, {
    fundo: 0xffdca0, silencio: [3.3, 0.45], sons: [[0.35, 'tapinha'], [0.8, 'tapinha'], [3.8, 'retrato'], [4.35, 'prende'], [5.2, 'fatality'], [6.8, 'tapinha']],
    camera: [{ em: 0, x: SOFA, y: BOCA + 0.1, z: 1.92 }, { em: 1.1, x: SOFA, y: BOCA + 0.08, z: 1.84 }, { em: 3, x: SOFA, y: -0.17, z: 0.86 }, { em: 3.8, x: SOFA, y: -0.17, z: 0.9 }, { em: 5.2, x: SOFA, y: -0.3, z: -0.42 }, { em: 7.4, x: SOFA, y: -0.3, z: -0.48 }],
    atores: [...SALA(12, undefined, { sofa: true, retratos: true }, 'tarde'), LUZ(0xffa050, parado(SOFA - 1.1, -0.6, 2.75, 1.7)),
      ...FAMILIA([0, 3.8], true), ...FAMILIA([3.8, FIM], false),
      { imagem: 'velha/pinga-moldura', quando: [3.85, FIM], chaves: [{ em: 3.85, x: SOFA, y: -0.29, z: 2, alto: 4.6 }, { em: 4.4, alto: 2.2, curva: 'bate' }] },
      { recado: { texto: 'FATALITY', cor: '#ff4a3a', meio: true, contorno: '#2a0806' }, quando: [5.2, FIM], chaves: [{ em: 5.2, x: SOFA, y: -1.12, z: 1.9, alto: 0.62 }, { em: 5.4, alto: 0.4, curva: 'bate' }] }], mundo: { campos: PO },
    falaEm: 5.6, texto: 'envelhecida 12 anos', textoEm: { tam: 28 },
  }),
]);
