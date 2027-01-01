import type { Som } from '../../som/som';
import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** NOITE DA BEARBIE, o supremo da Papareli: a balada das ursas do mapa BEARBIE. Elas sao as donas da festa; a piada e a rival, que nao sabe receber carinho.
 *  Mesmo jeito de aula-de-pilates.ts: todo tempo em SEGUNDOS dentro do plano. A trilha (musica-noite) segue estes tempos: mexeu na duracao, mexe nela.
 *  Piso, feixe, moldura e caquinhos saem de capturas/estudio/faz-noite.py. */

type Tomada = Omit<Plano, 'dura' | 'camadas' | 'sons' | 'falaEm' | 'falaAte' | 'silencio' | 'congela'> & {
  camera: Chave[]; atores: Ator[]; mundo?: Partial<Mundo>;
  sons?: [seg: number, som: Som][]; falaEm?: number; falaAte?: number; silencio?: [number, number]; congela?: [em: number, dura: number];
};
const TOMADA = (seg: number, { camera, atores, mundo, sons, falaEm, falaAte, silencio, congela, ...resto }: Tomada): Plano => {
  const f = (c: Chave[]) => c.map((k) => ({ ...k, em: k.em / seg }));
  return {
    ...resto, dura: seg * 1000,
    camadas: [{ tipo: 'mundo', mundo: { mao: 0.006, ...mundo, camera: f(camera), atores: atores.map((o) => ({ ...o, chaves: f(o.chaves), ...(o.quando ? { quando: [o.quando[0] / seg, o.quando[1] / seg] as [number, number] } : {}) })) } }],
    ...(sons ? { sons: sons.map(([em, som]) => ({ em: em * 1000, som })) } : {}),
    ...(falaEm === undefined ? {} : { falaEm: falaEm * 1000 }),
    ...(falaAte === undefined ? {} : { falaAte: falaAte * 1000 }),
    ...(silencio ? { silencio: [silencio[0] * 1000, silencio[1] * 1000] as [number, number] } : {}),
    ...(congela ? { congela: { em: congela[0] * 1000, dura: congela[1] * 1000 } } : {}),
  };
};

const pe = true;
const FIM = 99; // `quando` ate o fim do plano
const CHAO = 0.4;
const Z = 1.7; // onde a acao passa
const MEIO = 0.35; // onde a rival fica, bem embaixo do globo
const BATIDA = 469; // ms: a pista inteira dança nela
const PAPARELI = { texto: 'PAPARELI', cor: 0xe0641e };
const URSAS = { texto: 'URSAS', cor: 0x8a3ad0 };
const VIVA = { quanto: 0.014, ritmo: 0.0045 }; // folego
/** Camera a distancia `d` de quem esta em z, com o chao em `py` da tela. */
const MIRA = (em: number, x: number, d: number, py = 0.28, mais: Partial<Chave> = {}, z = Z): Chave => ({ em, x, y: CHAO - py * d, z: z - d, ...mais });
const casa = (folha: string) => (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: [folha, n], chaves, ...mais });
/** pecas/noite-papa.png, de tigre brilhante: 0 e 1 sentada no globo, 2 saltando, 3 de pe com o leque, 4 e 5 dancando, 6 chamando todo mundo, 7 derretida de fofura, 8 olhando para cima, 9 dedo no ouvido,
 *  10 ajoelhada para a foto, 11 de pe para a foto, 12 regendo a contagem, 13 dobrada de rir, 14 correndo. 15 e o bichinho com a camera. */
const P = casa('noite-papa');
/** assets/cenas/noitada/<id>.png: 0 assustada, 1 de fininho, 2 voando, 3 panqueca, 4 so o braco, com a maozinha aberta. */
const E = casa('noitada/{ela}');
/** pecas/noite-abraco.png: 0 o bolo de ursas, 1 apertando, 2 o globo sem corrente, 3 amassado. */
const A = casa('noite-abraco');
/** pecas/bearbie-coisas.png: 4 a 7 o globo girando, 8 a 11 a mascote (normal, pisca, susto, festa), 12 baloes, 13 copos, 14 leque e 15 estrela, os quatro desfocados. */
const C = casa('bearbie-coisas');
const T = casa('bearbie-turma');
const ALTO = 1.05; // casa da Papareli em pe
const LUZ = (cor: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ luz: cor, chaves, ...mais });
const SOMBRA = (chaves: Chave[], alto = 0.1, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', tinta: 0x2a0a34, chaves: chaves.map((c) => ({ y: CHAO, z: Z + 0.02, alto, ...c })), ...mais });
/** O clarao da pancada fica atras de quem apanha. */
const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ peca: ['sinuca', 4], chaves: [{ em, x, y, z: z + 0.02, alto: alto * 0.3 }, { em: em + 0.1, alto, curva: 'bate' }, { em: em + 0.25 }, { em: em + 0.5, alto: alto * 1.08, alfa: 0 }], quando: [em, em + 0.5] });
const poeira = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ imagem: 'papareli/noite-poeira', pe, chaves: [{ em, x, y, z, alto: alto * 0.3 }, { em: em + 0.3, alto, curva: 'bate' }, { em: em + 1.1, alto: alto * 1.2, alfa: 0 }], quando: [em, em + 1.1] });
/** Letra que bate na tela junto com a acao e fica tempo de ler. */
const PA = (texto: string, em: number, x: number, y: number, z: number, alto: number, giro = 0, dura = 0.85, cor = '#fff2a0', anda = 0): Ator => ({ recado: { texto, cor, meio: true, contorno: '#4a1440' }, quando: [em, em + dura], chaves: [{ em, x, y, z, alto: alto * 1.35, giro }, { em: em + 0.12, alto, curva: 'bate' }, { em: em + dura - 0.15, x: x + anda }, { em: em + dura, alfa: 0 }] });

// ---------- As oito ursas. pista-a: regata amarela, xadrez, suspensorio, bone; pista-b: colete, florida, macacao, polo rosa.
const DANCA = (u: number) => (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: [u < 4 ? 'bearbie-pista-a' : 'bearbie-pista-b', (u % 4) * 4 + n], pe, chaves, ...mais });
const URSA = 1; // altura da casa delas
/** Dançando na batida, cada uma num passo. */
const danca = (u: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => DANCA(u)(0, chaves.map((c, i) => (i ? c : { y: CHAO, z: Z, alto: URSA, ...c })), { anima: { casas: [0, 1, 2, 1].map((_, i) => (u % 4) * 4 + [0, 1, 2, 1][(i + u) % 4]), ms: BATIDA }, balanca: { quanto: 0.01, ritmo: 0.0134 }, ...mais });
/** Pulo de leque aberto. */
const pula = (u: number, em: number, x: number, z = Z, dura = 0.75, alto = URSA): Ator => DANCA(u)(3, [{ em, x, y: CHAO, z, alto }, { em: em + 0.22, y: CHAO - 0.2, curva: 'bate' }, { em: em + 0.45, y: CHAO, curva: 'acelera' }, { em: em + dura }], { quando: [em, em + dura] });
/** pecas/noite-ursas.png: cada uma de braco aberto (0) e de braco para cima (1). */
const FESTA = (u: number, n: 0 | 1, chaves: Chave[], mais: Partial<Ator> = {}): Ator => {
  const k = n ? 1.14 : 1.06; // o desenho enche menos a casa que o da pista
  return { peca: ['noite-ursas', u * 2 + n], pe, chaves: chaves.map((c, i) => ({ ...(i ? {} : { y: CHAO, z: Z }), ...c, ...(i && c.alto === undefined ? {} : { alto: (c.alto ?? URSA) * k }) })), ...mais };
};
const chao = (x: number, z: number, alto = 0.11): Ator => SOMBRA([{ em: 0, x, z: z + 0.02 }], alto);

// ---------- A casa: teto, parede com o telao, palco, caixas, piso de azulejo em fileiras (uma por palmo de chao, para a perspectiva ser de verdade)
const PAREDE = 3.6;
const PX = 2.3 / 662; // um pixel da parede
const LARGO = 1672 * PX;
const AZULEJO = 0.5;
const PISO = (tinta = 0xffffff): Ator[] => Array.from({ length: 60 }, (_, i): Ator => {
  const z = PAREDE - i * 0.045;
  const fileira = Math.floor(z / AZULEJO);
  const f = fileira % 2 * 3;
  const meio = z % AZULEJO < 0.04;
  return { peca: ['noite-piso', meio ? 6 : f], tinta, ...(meio ? {} : { anima: { casas: [0, 1, 2].map((n) => f + ((n + fileira) % 3)), ms: BATIDA * 4 } }), chaves: [{ em: 0, x: 0, y: CHAO + 0.06, z, alto: 0.12 }] };
});
const DJ = (n = 0, mais: Partial<Ator> = {}, chaves: Chave[] = [], tinta = 0xffffff): Ator => T(n, [{ em: 0, x: 0, y: CHAO - 0.1, z: 3.02, alto: 0.6 }, ...chaves], { pe, tinta, anima: { casas: [0, 1], ms: BATIDA * 2 }, ...mais });
const ROSTO = (n = 8, mais: Partial<Ator> = {}, tinta = 0xffffff): Ator => C(n, [{ em: 0, x: 0, y: CHAO - 224 * PX, z: PAREDE - 0.02, alto: 0.5 }], { pe, tinta, balanca: { quanto: 0.012, ritmo: 0.0067 }, ...mais });
const SALA = ({ tinta = 0xc4acd0, dj = true, rosto = true, fundo = true } = {}): Ator[] => [
  { imagem: 'papareli/noite-breu', cobre: true, junto: true, chaves: [{ em: 0, x: 0, y: -1, z: 4, alto: 9 }] },
  { imagem: 'papareli/noite-parede', tinta, chaves: [{ em: 0, x: 0, y: CHAO + 0.01 - 1.15, z: PAREDE, alto: 2.3 }] },
  ...[-2, -1, 1, 2].map((l): Ator => ({ imagem: 'papareli/noite-lado', tinta, vira: l === -1 || l === 2, chaves: [{ em: 0, x: Math.sign(l) * (LARGO / 2 + 552 * PX * (Math.abs(l) - 0.5)), y: CHAO + 0.01 - 1.15, z: PAREDE + 0.001, alto: 2.3 }] })),
  { imagem: 'pecas/bearbie-telao', tinta, chaves: [{ em: 0, x: 0, y: CHAO - 271.3 * PX, z: PAREDE - 0.01, alto: 141 * PX }] },
  ...(rosto ? [ROSTO(8, { anima: { casas: [8, 8, 8, 8, 8, 9], ms: 700 } }, tinta)] : []),
  ...PISO(tinta === 0xc4acd0 ? 0xf0e4f4 : tinta),
  { imagem: 'pecas/bearbie-palco', pe, tinta, chaves: [{ em: 0, x: 0, y: CHAO + 0.02, z: 3, alto: 0.2 }] },
  ...(dj ? [DJ(0, {}, [], tinta)] : []),
  { imagem: 'papareli/noite-caixas', pe, tinta, chaves: [{ em: 0, x: -2.35, y: CHAO + 0.02, z: 2.9, alto: 1.35 }], respira: { quanto: 0.006, ritmo: 0.0134 } },
  { imagem: 'papareli/noite-bar', pe, tinta, chaves: [{ em: 0, x: 2.35, y: CHAO + 0.02, z: 2.9, alto: 1.35 }], respira: { quanto: 0.006, ritmo: 0.0134 } },
  { imagem: 'papareli/noite-trelica', repete: 1, tinta, chaves: [{ em: 0, x: 0, y: -1.42, z: 2.85, alto: 0.3 }] },
  ...(fundo ? [danca(2, [{ em: 0, x: -1.25, z: 2.7, alto: 0.96 }], { tinta: tinta === 0xc4acd0 ? 0xd8c0e8 : tinta }), danca(5, [{ em: 0, x: 1.3, z: 2.7, alto: 0.96 }], { tinta: tinta === 0xc4acd0 ? 0xd8c0e8 : tinta })] : []),
];
/** Feixe colorido que passeia bem devagar, preso na trelica, e a poca dele no chao. */
const FEIXE = (x: number, cor: number, giro: number, ritmo: number, alfa = 0.4): Ator => ({ imagem: 'papareli/noite-feixe', pe, tinta: cor, balanca: { quanto: 0, ritmo, giro: 0.16 }, chaves: [{ em: 0, x, y: -1.34, z: 2.8, giro: Math.PI + giro, alto: 2.6, alfa }] });
const LUZES = (): Ator[] => [FEIXE(-1.9, 0xff8ad8, -0.25, 0.0011), FEIXE(-0.7, 0xffe08a, 0.18, 0.0009, 0.3), FEIXE(0.75, 0xb48aff, -0.2, 0.001), FEIXE(1.95, 0xff9ad0, 0.26, 0.0008, 0.35)];
const GLITER = (cor = 0xffe0a0, quantos = 60, cai = 0.12): NonNullable<Mundo['campos']>[number] => ({ quantos, cor, tam: 0.006, z: [0.7, 2.8], anda: [0.03, cai], alfa: 0.7 });
const BRILHO: Mundo['campos'] = [GLITER(0xffe8c0, 34, 0.05), GLITER(0xff9ae0, 22, 0.04)];
/** Coisa que passa colada na lente, mais escura que a cena. */
const LENTE = (n: number, x: number, y: number, z: number, alto: number): Ator => C(n, [{ em: 0, x, y, z, alto }], { tinta: 0xa080b8, balanca: { quanto: 0.01, ritmo: 0.002, giro: 0.03 } });
const VULTO = (u: number, x: number, z: number, vira = false): Ator => danca(u, [{ em: 0, x, z, alto: URSA }], { tinta: 0x3a1c50, vira });

// ---------- O globo de ursa e a corrente dele
const GLOBO = 1.2; // altura da casa, com o toco de corrente em cima
const ALTURA = -1.25; // onde ele descansa, embaixo da trelica
const GIRA: Partial<Ator> = { anima: { casas: [4, 5, 6, 7, 6, 5], ms: 520 } };
/** O globo e a corrente juntos: `chaves` diz onde fica o meio dele. */
const PENDURADO = (chaves: Chave[], mais: Partial<Ator> = {}, z = Z + 0.06): Ator[] => [
  { imagem: 'papareli/noite-corrente', ...(mais.quando ? { quando: mais.quando } : {}), ...(mais.tinta ? { tinta: mais.tinta } : {}), chaves: chaves.map((c, i) => ({ ...c, ...(c.y === undefined ? {} : { y: c.y - GLOBO * 0.42 - 1.9 }), ...(i ? {} : { z: z + 0.01, alto: 3.9 }), giro: 0 })) },
  C(4, chaves.map((c, i) => (i ? c : { z, alto: GLOBO, ...c })), mais),
];
/** Ele la em cima, girando, nos planos em que ninguem repara nele. */
const LA_EM_CIMA = (): Ator[] => PENDURADO([{ em: 0, x: MEIO, y: ALTURA }], GIRA);
/** Azulejos do globo voando. */
const CACOS = (em: number, x: number, y: number, z: number, forca = 1): Ator[] => Array.from({ length: 14 }, (_, i): Ator => {
  const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.2; const l = (0.55 + ((i * 7) % 5) * 0.12) * forca;
  return { peca: ['noite-cacos', i % 4], quando: [em, em + 1.3], chaves: [{ em, x, y, z: z - 0.05, alto: 0.005 }, { em: em + 0.4, x: x + Math.cos(a) * l, y: y + Math.sin(a) * l * 0.6 - 0.25, z: z - 0.1 - (i % 4) * 0.12, alto: 0.11, giro: 3 + i, curva: 'bate' }, { em: em + 1.2, x: x + Math.cos(a) * l * 1.3, y: CHAO + 0.02, giro: 9 + i, curva: 'acelera' }, { em: em + 1.3, alfa: 0 }] };
});
const CAQUINHOS = (): Ator[] => [[-0.75, 1.5], [-0.35, 1.38], [0.1, 1.45], [0.75, 1.36], [1.1, 1.5], [1.4, 1.62], [-0.1, 1.62], [0.95, 1.7]].map(([x, z], i): Ator => ({ peca: ['noite-cacos', i % 4], chaves: [{ em: 0, x: MEIO + x * 0.8, y: CHAO - 0.02, z, alto: 0.09, giro: i }] }));
const BICHINHO = (chaves: Chave[], mais: Partial<Ator> = {}): Ator => P(15, chaves, { balanca: { quanto: 0.02, ritmo: 0.009, giro: 0.05 }, ...mais });

/** A pose de todo mundo na foto, igual no clique e na foto pregada. */
const NA_FOTO = (de = 0): Ator[] => {
  const q: [number, number] = [de, FIM];
  const cima = (u: number, x: number, z: number) => FESTA(u, 1, [{ em: 0, x, z }], { quando: q, respira: VIVA });
  return [
    cima(1, -1.3, 2.12), cima(3, -0.62, 2.16), cima(6, 0.72, 2.16), cima(4, 1.42, 2.12),
    FESTA(0, 0, [{ em: 0, x: -1.5, z: 1.78 }], { quando: q, respira: VIVA }), FESTA(5, 0, [{ em: 0, x: 1.72, z: 1.78 }], { quando: q, respira: VIVA }),
    ...[-1.5, 1.72, -0.52, 1].map((x) => SOMBRA([{ em: 0, x, z: 1.8 }], 0.11, { quando: q })),
    P(11, [{ em: 0, x: -0.52, y: CHAO, z: 1.7, alto: ALTO }], { pe, quando: q, respira: VIVA }), FESTA(2, 0, [{ em: 0, x: 1, z: 1.74 }], { quando: q, respira: VIVA }),
    SOMBRA([{ em: 0, x: 0.22, z: 1.6 }], 0.13, { quando: q }),
  ];
};
const PANQUECA = (chaves: Chave[], mais: Partial<Ator> = {}): Ator => E(3, chaves.map((c, i) => (i ? c : { x: MEIO, y: CHAO, z: Z, alto: 0.95, ...c })), { pe, ...mais });

/** De fininho: anda de x a x, e aparece uma ursa na frente. */
const FININHO = (de: number, ate: number, x0: number, x1: number, vira = false): Ator => E(1, [{ em: de, x: x0, y: CHAO, z: Z, alto: 0.95 }, { em: ate, x: x1, curva: 'reta' }], { pe, vira, quando: [de, ate], balanca: { quanto: 0.012, ritmo: 0.02, giro: 0.03 } });
const SUSTO = (de: number, ate: number, x: number, vira = false, mais: Partial<Ator> = {}): Ator => E(0, [{ em: de, x, y: CHAO, z: Z, alto: 0.95 }, { em: de + 0.1, y: CHAO - 0.07, alto: 1, curva: 'bate' }, { em: de + 0.22, y: CHAO, alto: 0.95, curva: 'acelera' }], { pe, vira, quando: [de, ate], respira: { quanto: 0.02, ritmo: 0.016 }, ...mais });

export const NOITE_DA_BEARBIE: Cena = {
  id: 'noite-da-bearbie', faixa: 52, rodape: 124, baixo: true, vinheta: 0.7, musica: 'musica-noite', texto: { cor: '#fff2c8', contorno: '#3a0f48' },
  planos: [
    // Apaga tudo. Clac. O globo desce com ela em cima.
    TOMADA(3.8, {
      sons: [[0.05, 'apaga'], [0.7, 'luz'], [0.95, 'corrente'], [2.3, 'plateia']],
      camera: [{ em: 0, x: 0.2, y: -0.72, z: -0.55 }, { em: 0.9, y: -0.78 }, MIRA(2.7, 0.15, 2.5, 0.27), MIRA(3.8, 0.1, 2.4, 0.27)],
      atores: [...SALA({ tinta: 0x3c2450 }), VULTO(0, -1.35, 2.2), VULTO(4, -0.6, 2.35), VULTO(6, 1.35, 2.25, true), VULTO(3, 1.95, 2.1, true),
        { imagem: 'papareli/noite-feixe', pe, tinta: 0xfff2d0, chaves: [{ em: 0, x: MEIO, y: -2.7, z: Z + 0.2, giro: Math.PI, alto: 3.3, alfa: 0 }, { em: 0.7 }, { em: 0.76, alfa: 0.75, curva: 'bate' }] }, { imagem: 'papareli/noite-poca', tinta: 0xfff2d0, ordem: 1.56, chaves: [{ em: 0, x: MEIO, y: CHAO + 0.02, z: Z + 0.1, alto: 0.34, alfa: 0 }, { em: 0.7 }, { em: 0.76, alfa: 0.9, curva: 'bate' }] },
        ...PENDURADO([{ em: 0, x: MEIO, y: -2.35 }, { em: 0.9 }, { em: 2.7, y: -0.19 }, { em: 3, y: -0.22 }], { balanca: { quanto: 0, ritmo: 0.002, giro: 0.03 } }, Z + 0.02),
        P(0, [{ em: 0, x: MEIO, y: -2.57, z: Z, alto: 0.72 }, { em: 0.9 }, { em: 2.7, y: -0.41 }, { em: 3, y: -0.44 }], { pe, quando: [0, 2.35], respira: VIVA }), P(1, [{ em: 0, x: MEIO, y: -2.57, z: Z, alto: 0.72 }, { em: 0.9 }, { em: 2.7, y: -0.41 }, { em: 3, y: -0.44 }], { pe, quando: [2.35, FIM], respira: VIVA }),
        chao(-0.75, 1.5), { pose: 'parada', pe, respira: VIVA, tinta: 0xc8a8d8, chaves: [{ em: 0, x: -0.75, y: CHAO, z: 1.5, alto: 0.86 }] },
        LENTE(13, -0.75, 0.32, 0.55, 0.42), LENTE(12, 1.25, -0.05, 0.5, 0.6)], mundo: { campos: BRILHO },
      nome: PAPARELI, falaEm: 2.4, texto: 'BOA NOITE, URSADA!', textoEm: { tam: 36 },
    }),
    // A pista acende, de tras para a frente, e a festa pula junto.
    TOMADA(3.2, {
      sons: [[0.3, 'luz'], [0.7, 'fanfarra'], [1.15, 'pulo'], [1.75, 'pisao'], [2.1, 'leque']],
      camera: [MIRA(0, 0.15, 2.35, 0.27), MIRA(0.35, 0.15, 2.35, 0.27), MIRA(1, 0.05, 2.75, 0.27, { curva: 'bate' }), MIRA(3.2, 0, 2.5, 0.27)],
      atores: [...SALA({ dj: false, rosto: false, fundo: false }), DJ(2, { anima: undefined }, [{ em: 0.7 }, { em: 0.85, y: CHAO - 0.19, curva: 'bate' }, { em: 1, y: CHAO - 0.1 }]), ROSTO(9, { quando: [0, 1.5] }), ROSTO(11, { quando: [1.5, FIM] }), ...LUZES(),
        ...[2, 5].flatMap((u, i): Ator[] => [DANCA(u)(1, [{ em: 0, x: i ? 1.3 : -1.25, y: CHAO, z: 2.7, alto: 0.96 }], { quando: [0, 0.75] }), pula(u, 0.75, i ? 1.3 : -1.25, 2.7), danca(u, [{ em: 0, x: i ? 1.3 : -1.25, z: 2.7, alto: 0.96 }], { quando: [1.5, FIM] })]),
        ...([[0, -1.55, 2.2, 0.85], [4, -0.72, 2.3, 0.95], [6, 1.35, 2.25, 0.9], [3, 2, 2.1, 1], [1, -2.1, 1.9, 1.05], [7, 2.5, 1.95, 1.1]] as const).flatMap(([u, x, z, em]): Ator[] => [chao(x, z), DANCA(u)(1, [{ em: 0, x, y: CHAO, z, alto: URSA }], { quando: [0, em] }), pula(u, em, x, z), danca(u, [{ em: 0, x, z }], { quando: [em + 0.75, FIM] })]),
        // O escuro recua do fundo para a lente.
        ...[3.3, 2.6, 2, 1.62].map((z, i): Ator => ({ imagem: 'papareli/noite-breu', cobre: true, junto: true, quando: [0, 0.8 + i * 0.14], chaves: [{ em: 0, x: 0, y: 0, z, alto: 9, alfa: 0.3 }, { em: 0.35 + i * 0.12 }, { em: 0.65 + i * 0.14, alfa: 0 }] })),
        ...PENDURADO([{ em: 0, x: MEIO, y: -0.22 }, { em: 1.15 }, { em: 1.3, y: -0.14, curva: 'bate' }, { em: 2.5, y: ALTURA }], GIRA, Z + 0.02),
        P(1, [{ em: 0, x: MEIO, y: -0.44, z: Z, alto: 0.72 }], { pe, quando: [0, 1.15] }), P(2, [{ em: 1.15, x: MEIO, y: -0.4, z: Z, alto: 0.8 }, { em: 1.4, x: 0.05, y: -0.5, alto: ALTO, z: 1.62, curva: 'bate' }, { em: 1.75, x: -0.35, y: CHAO, z: 1.55, curva: 'acelera' }], { pe, quando: [1.15, 1.75] }),
        SOMBRA([{ em: 1.75, x: -0.35, z: 1.57 }], 0.11, { quando: [1.75, FIM] }), P(3, [{ em: 1.75, x: -0.35, y: CHAO, z: 1.55, alto: ALTO * 0.92 }, { em: 1.95, alto: ALTO * 1.03, curva: 'bate' }, { em: 2.1, alto: ALTO }], { pe, quando: [1.75, FIM], respira: VIVA }), poeira(1.75, -0.7, CHAO + 0.02, 1.52, 0.3), poeira(1.75, 0.02, CHAO + 0.02, 1.52, 0.3),
        chao(-1, 1.5), { pose: 'parada', pe, respira: VIVA, chaves: [{ em: 0, x: -0.75, y: CHAO, z: 1.5, alto: 0.86 }, { em: 0.5 }, { em: 1.2, x: -1.05 }] },
        LENTE(14, -0.95, 0.42, 0.45, 0.6), LENTE(12, 1.35, -0.1, 0.4, 0.6)], mundo: { campos: BRILHO },
    }),
    // A roda fecha, um passo por batida.
    TOMADA(3.6, {
      sons: [[0, 'passinhos'], [0.95, 'pisao'], [1.9, 'pisao'], [2.8, 'pisao']],
      camera: [MIRA(0, 0.1, 2.6, 0.27), MIRA(1.9, 0.25, 2.35, 0.27), MIRA(3.6, MEIO, 2.05, 0.27)],
      atores: [...SALA({ fundo: false }), ...LUZES(), ...LA_EM_CIMA(),
        ...([[0, -1.9, 1.98, -0.42], [4, -1.3, 2.3, -0.12], [2, -0.35, 2.45, 0.12], [6, 0.8, 2.45, 0.6], [3, 1.7, 2.3, 0.9], [7, 2.4, 1.98, 1.15]] as const).flatMap(([u, x, z, fim]): Ator[] => {
          const k: Chave[] = [{ em: 0, x: MEIO + (x - MEIO) * 1.7, z }, { em: 0.9, x }, ...[0.94, 1.88, 2.81].flatMap((em, i): Chave[] => [{ em, x: x + (fim - x) * (i / 3) }, { em: em + 0.22, x: x + (fim - x) * ((i + 1) / 3), curva: 'bate' }])];
          return [SOMBRA(k.map((c) => ({ ...c, z: z + 0.02 })), 0.11), danca(u, k, { vira: x < MEIO })];
        }),
        SOMBRA([{ em: 0, x: MEIO }]), SUSTO(0.3, 1.3, MEIO), SUSTO(1.3, 2.25, MEIO, true), SUSTO(2.25, FIM, MEIO, false, { sacode: 0.006 }), { pose: 'parada', pe, respira: VIVA, quando: [0, 0.3], chaves: [{ em: 0, x: MEIO, y: CHAO, z: Z, alto: 0.86 }] },
        P(4, [{ em: 0, x: -1.15, y: CHAO, z: 1.45, alto: ALTO }, { em: 3.6, x: -0.95 }], { pe, anima: { casas: [4, 5], ms: BATIDA } }), SOMBRA([{ em: 0, x: -1.15, z: 1.47 }, { em: 3.6, x: -0.95 }]),
        LENTE(14, -0.75, 0.4, 0.55, 0.55), LENTE(13, 1.35, 0.4, 0.55, 0.5)], mundo: { campos: BRILHO },
    }),
    // Para todo lado tem uma ursa.
    TOMADA(5, {
      sons: [[0.3, 'passinhos'], [1.2, 'pulo'], [1.55, 'passinhos'], [2.45, 'pulo'], [2.75, 'passinhos'], [3.4, 'pulo'], [3.5, 'pisao'], [4.2, 'desgosto']],
      camera: [MIRA(0, 0.3, 2.1, 0.27), MIRA(0.3, 0.3, 2.1, 0.27), MIRA(1.2, 0.85, 2.05, 0.27), MIRA(1.55, 0.85, 2.05, 0.27), MIRA(2.45, 0, 2.05, 0.27), MIRA(2.75, 0, 2.05, 0.27), MIRA(3.4, 0.45, 2.1, 0.27), MIRA(3.6, 0.45, 2.25, 0.27, { curva: 'bate' }), MIRA(5, MEIO, 1.95, 0.27)],
      atores: [...SALA({ fundo: false }), ...LUZES(), ...LA_EM_CIMA(), chao(-1.75, 2.2), danca(4, [{ em: 0, x: -1.75, z: 2.2 }]), chao(-0.35, 2.35), danca(2, [{ em: 0, x: -0.35, z: 2.35 }]), chao(0.95, 2.35), danca(6, [{ em: 0, x: 0.95, z: 2.35 }], { vira: true }), chao(2.3, 2.2), danca(7, [{ em: 0, x: 2.3, z: 2.2 }], { vira: true }),
        SOMBRA([{ em: 0.3, x: MEIO }, { em: 1.2, x: 0.95 }, { em: 1.55 }, { em: 2.45, x: -0.15 }, { em: 2.75 }, { em: 3.4, x: MEIO }]),
        SUSTO(0, 0.3, MEIO), FININHO(0.3, 1.2, MEIO, 0.95), SUSTO(1.2, 1.55, 0.95), FININHO(1.55, 2.45, 0.95, -0.15, true), SUSTO(2.45, 2.75, -0.15, true), FININHO(2.75, 3.4, -0.15, MEIO), SUSTO(3.4, FIM, MEIO, false, { sacode: 0.006 }),
        // Uma na direita, outra na esquerda, e depois as duas juntas.
        DANCA(3)(3, [{ em: 1.1, x: 2.6, y: CHAO - 0.1, z: 1.66, alto: URSA }, { em: 1.35, x: 1.62, y: CHAO - 0.22, curva: 'bate' }, { em: 1.55, y: CHAO, curva: 'acelera' }], { quando: [1.1, 1.75] }), danca(3, [{ em: 0, x: 1.62, z: 1.66 }, { em: 3.35 }, { em: 3.55, x: 1.12, curva: 'bate' }], { quando: [1.75, FIM], vira: true }),
        DANCA(0)(3, [{ em: 2.35, x: -1.8, y: CHAO - 0.1, z: 1.66, alto: URSA }, { em: 2.6, x: -0.85, y: CHAO - 0.22, curva: 'bate' }, { em: 2.8, y: CHAO, curva: 'acelera' }], { quando: [2.35, 3] }), danca(0, [{ em: 0, x: -0.85, z: 1.66 }, { em: 3.35 }, { em: 3.55, x: -0.42, curva: 'bate' }], { quando: [3, FIM] }),
        pula(5, 3.35, MEIO + 0.55, 1.95, 0.7), danca(5, [{ em: 0, x: MEIO + 0.55, z: 1.95 }], { quando: [4.05, FIM] }), pula(1, 3.4, MEIO - 0.45, 1.97, 0.7), danca(1, [{ em: 0, x: MEIO - 0.45, z: 1.97 }], { quando: [4.1, FIM] }),
        PA('LICENCINHA...', 0.4, -0.5, -0.62, 1.6, 0.17, -0.03, 1, '#ffffff', 0.45), PA('SÓ VOU ALI...', 1.65, 1.5, -0.62, 1.6, 0.17, 0.03, 1, '#ffffff', -0.65),
        LENTE(13, 1.45, 0.42, 0.6, 0.5), LENTE(15, -0.85, -0.42, 0.6, 0.4)], mundo: { campos: BRILHO },
    }),
    // Todo mundo de braco aberto, e ela sem saida.
    TOMADA(2.3, {
      silencio: [1.5, 0.8], sons: [[0.25, 'hurra']],
      camera: [MIRA(0, MEIO, 1.7, 0.36), MIRA(2.3, MEIO, 1.35, 0.4)],
      atores: [...SALA({ fundo: false }), ...LUZES(), ...LA_EM_CIMA(),
        ...([[2, -0.3, 2.3], [6, 0.98, 2.3], [1, -0.72, 2.02], [5, 1.42, 2.02]] as const).flatMap(([u, x, z]): Ator[] => [chao(x, z), FESTA(u, 0, [{ em: 0, x: x + (x - MEIO) * 0.7, z }, { em: 0.4, x, curva: 'bate' }, { em: 2.3, x: x - (x - MEIO) * 0.12 }], { respira: { quanto: 0.02, ritmo: 0.012 } })]),
        ...([[0, -0.5, 1.6], [3, 1.2, 1.6]] as const).map(([u, x, z]) => FESTA(u, 0, [{ em: 0, x: x + (x - MEIO), z }, { em: 0.55, x, curva: 'bate' }, { em: 2.3, x: x - (x - MEIO) * 0.14 }], { respira: { quanto: 0.02, ritmo: 0.012 } })),
        SOMBRA([{ em: 0, x: MEIO }]), SUSTO(0, FIM, MEIO, false, { sacode: 0.007 }), LENTE(12, 0.95, -0.35, 0.85, 0.3)], mundo: { campos: BRILHO },
      nome: URSAS, falaEm: 0.3, texto: 'ABRAÇO COLETIVO!', textoEm: { tam: 36 },
    }),
    // FOMP. Sobra a maozinha.
    TOMADA(3.8, {
      tremor: [0, 1], congela: [0.42, 0.2], sons: [[0, 'pisao'], [0.42, 'pancada'], [0.42, 'fomp'], [1.45, 'apertao'], [2.4, 'apertao'], [3, 'tapinha']],
      camera: [MIRA(0, MEIO, 2.3, 0.27), MIRA(0.4, MEIO, 2.1, 0.27), MIRA(0.6, MEIO, 2.6, 0.27, { curva: 'bate' }), MIRA(3.8, MEIO - 0.1, 2.35, 0.27)],
      atores: [...SALA({ fundo: false }), ...LUZES(), ...LA_EM_CIMA(),
        ...([[1, -0.75, 1.9], [4, -0.3, 2.1], [6, 1, 2.1], [5, 1.45, 1.9], [0, -0.95, 1.66], [7, 1.65, 1.66]] as const).map(([u, x, z]) => FESTA(u, 0, [{ em: 0, x, z }, { em: 0.42, x: MEIO + (x - MEIO) * 0.25, curva: 'acelera' }], { quando: [0, 0.42] })), SUSTO(0, 0.42, MEIO),
        SOMBRA([{ em: 0.42, x: MEIO }], 0.24, { quando: [0.42, FIM] }),
        E(4, [{ em: 0.42, x: MEIO + 0.1, y: 0.1, z: Z + 0.03, alto: 1.25 }, { em: 1 }, { em: 1.25, y: -0.7, curva: 'bate' }, { em: 1.35 }, { em: 1.5, y: -0.64 }, { em: 1.95 }, { em: 2.1, y: -0.72, curva: 'bate' }], { pe, quando: [0.42, FIM], balanca: { quanto: 0, ritmo: 0.013, giro: 0.22 } }),
        A(0, [{ em: 0.42, x: MEIO, y: CHAO + 0.02, z: Z, alto: 1.1 }, { em: 0.55, alto: 1.45, curva: 'bate' }, { em: 0.7, alto: 1.35 }], { pe, quando: [0.42, 1.35], respira: { quanto: 0.02, ritmo: 0.012 } }), A(1, [{ em: 1.35, x: MEIO, y: CHAO + 0.02, z: Z, alto: 1.35 }, { em: 1.5, alto: 1.41, curva: 'bate' }], { pe, quando: [1.35, 1.95], sacode: 0.008 }), A(0, [{ em: 1.95, x: MEIO, y: CHAO + 0.02, z: Z, alto: 1.35 }], { pe, quando: [1.95, 2.35], respira: VIVA }), A(1, [{ em: 2.35, x: MEIO, y: CHAO + 0.02, z: Z, alto: 1.35 }, { em: 2.5, alto: 1.43, curva: 'bate' }], { pe, quando: [2.35, FIM], sacode: 0.006 }),
        poeira(0.42, MEIO - 0.7, CHAO + 0.02, 1.62, 0.45), poeira(0.42, MEIO + 0.7, CHAO + 0.02, 1.62, 0.45), PA('FOMP!', 0.42, MEIO + 1.15, -0.72, 1.55, 0.36, 0.07, 1),
        SOMBRA([{ em: 0, x: -1.1, z: 1.52 }]), P(7, [{ em: 0, x: -1.1, y: CHAO, z: 1.5, alto: ALTO }], { pe, respira: VIVA }),
        LENTE(14, -0.95, 0.42, 0.6, 0.5)], mundo: { campos: BRILHO },
    }),
    // Um. Dois. TRES.
    TOMADA(3.5, {
      tremor: [0, 0.6], sons: [[0.25, 'pulo'], [0.3, 'hurra'], [1.05, 'pulo'], [1.1, 'hurra'], [2, 'arremesso'], [2.1, 'vento'], [2.05, 'plateia']],
      camera: [MIRA(0, MEIO, 2.35, 0.27), MIRA(2, MEIO, 2.15, 0.27), { em: 2.6, x: MEIO, y: -0.72, z: Z - 2.2 }, { em: 3.5, x: MEIO, y: -1.15, z: Z - 2 }],
      atores: [...SALA({ fundo: false }), ...LUZES(), ...PENDURADO([{ em: 0, x: MEIO, y: ALTURA }], GIRA),
        ...([[4, -0.35, 2.05], [6, 1.05, 2.05], [1, -0.72, 1.86], [5, 1.42, 1.86], [3, 1.92, 1.7]] as const).flatMap(([u, x, z]): Ator[] => [chao(x, z), ...[0.25, 1.05, 1.95].flatMap((em, i): Ator[] => {
          const ate = [1.05, 1.95, FIM][i];
          return [FESTA(u, 0, [{ em: 0, x, z, alto: URSA * 0.95 }], { quando: [i ? [0.65, 1.5][i - 1] : 0, em] }), FESTA(u, 1, [{ em, x, z, alto: URSA * 0.93 }, { em: em + 0.12, alto: URSA * 1.03, curva: 'bate' }, { em: em + 0.25, alto: URSA }], { quando: [em, i === 2 ? ate : [0.65, 1.5][i]], respira: VIVA })];
        })]),
        SOMBRA([{ em: 0, x: MEIO }], 0.12),
        E(2, [{ em: 0, x: MEIO, y: 0, z: Z, alto: 0.9, giro: -1.5 }, { em: 0.25 }, { em: 0.45, y: -0.3, giro: -1.2, curva: 'bate' }, { em: 0.7, y: 0, giro: -1.5, curva: 'acelera' }, { em: 1.05 }, { em: 1.3, y: -0.5, giro: -1.9, curva: 'bate' }, { em: 1.6, y: 0, giro: -1.5, curva: 'acelera' }, { em: 1.95, y: 0.04 }, { em: 2.6, y: -0.65, giro: 5, curva: 'bate' }, { em: 3.5, y: -0.92, giro: 11, curva: 'reta' }]),
        P(12, [{ em: 0, x: MEIO - 1.35, y: CHAO, z: 1.5, alto: ALTO }, { em: 0.25 }, { em: 0.4, alto: ALTO * 1.05, curva: 'bate' }, { em: 0.7, alto: ALTO }, { em: 1.05 }, { em: 1.2, alto: ALTO * 1.05, curva: 'bate' }, { em: 1.6, alto: ALTO }, { em: 1.95 }, { em: 2.1, alto: ALTO * 1.1, curva: 'bate' }], { pe }), SOMBRA([{ em: 0, x: MEIO - 1.35, z: 1.52 }]),
        PA('UM...', 0.3, MEIO + 0.95, -0.86, 1.6, 0.22, 0.05, 0.7), PA('DOIS...', 1.1, MEIO + 0.95, -0.86, 1.6, 0.25, 0.06, 0.75), PA('TRÊS!', 1.98, MEIO + 1, -0.88, 1.55, 0.36, 0.06, 0.95), poeira(1.97, MEIO - 0.5, CHAO + 0.02, 1.7, 0.4), poeira(1.97, MEIO + 0.5, CHAO + 0.02, 1.7, 0.4),
        LENTE(12, 1.45, -0.05, 0.6, 0.55)], mundo: { campos: BRILHO },
    }),
    // De cara no globo. Silencio. A corrente pensa a respeito.
    TOMADA(2.5, {
      tremor: [2, 0], congela: [0.26, 0.35], silencio: [0.8, 1.1], sons: [[0.18, 'pancada'], [0.18, 'pleim'], [1.35, 'borracha'], [2, 'tec']],
      camera: [{ em: 0, x: MEIO, y: -1.15, z: Z - 2 }, { em: 0.35, y: -1.18, z: Z - 1.7, curva: 'bate' }, { em: 1.9, y: -1.22, z: Z - 1.75 }, { em: 2.5, y: -1.22, z: Z - 1.6 }],
      atores: [...SALA({ fundo: false }), ...LUZES(),
        ...PENDURADO([{ em: 0, x: MEIO, y: ALTURA }, { em: 0.18 }, { em: 0.3, y: ALTURA - 0.14, giro: 0.12, curva: 'bate' }, { em: 0.7, y: ALTURA, giro: -0.06 }, { em: 1.1, giro: 0 }, { em: 1.35 }, { em: 1.6, giro: -0.05 }, { em: 1.85, giro: 0.02 }, { em: 2 }], { quando: [0, 2] }, Z + 0.06),
        A(2, [{ em: 2, x: MEIO, y: ALTURA - 0.24, z: Z + 0.06, alto: GLOBO * 1.4 }, { em: 2.06, y: ALTURA - 0.17, curva: 'bate' }, { em: 2.45, y: ALTURA - 0.16 }], { quando: [2, FIM], sacode: 0.006 }),
        E(2, [{ em: 0, x: MEIO, y: ALTURA + 0.75, z: Z, alto: 0.8, giro: 1.6 }, { em: 0.18, y: ALTURA + 0.08, giro: 0, curva: 'reta' }, { em: 0.3, y: ALTURA - 0.05, alto: 0.92, curva: 'bate' }, { em: 0.7, y: ALTURA + 0.07, alto: 0.82, giro: -0.05 }, { em: 1.1, giro: 0 }, { em: 1.35, y: ALTURA + 0.14, giro: 0.12 }, { em: 1.7, y: ALTURA + 1.5, giro: 0.7, curva: 'acelera' }], { balanca: { quanto: 0.004, ritmo: 0.01, giro: 0.02 } }),
        LUZ(0xfff0c0, [{ em: 0.18, x: MEIO, y: ALTURA, z: Z + 0.04, alto: 0.4, alfa: 0.8 }, { em: 0.3, alto: 2.2, curva: 'bate' }, { em: 0.9, alfa: 0 }], { quando: [0.18, 0.9] }), ...CACOS(0.18, MEIO, ALTURA, Z, 0.8), PA('PLÉIM!', 0.18, MEIO + 0.72, ALTURA - 0.42, 1.55, 0.27, 0.07, 1), PA('TEC.', 2, MEIO - 0.6, ALTURA - 0.3, 1.55, 0.2, 0, 0.5, '#ffffff'),
        LENTE(15, -0.45, -1.35, 0.75, 0.4), LENTE(12, 1.25, -0.72, 0.7, 0.4)], mundo: { campos: BRILHO },
    }),
    // Ela cai primeiro. O globo vem depois, sem pressa nenhuma.
    TOMADA(2.9, {
      tremor: [0, 7], congela: [1.83, 0.5], silencio: [1.05, 0.6], sons: [[0.05, 'vento'], [0.5, 'queda'], [0.52, 'pancada'], [1.72, 'globao']],
      camera: [{ em: 0, x: MEIO, y: -0.75, z: Z - 2.2 }, MIRA(0.5, MEIO, 2.25, 0.27, { curva: 'acelera' }), MIRA(1.6, MEIO, 1.95, 0.27), MIRA(1.85, MEIO, 2.5, 0.27, { curva: 'bate' }), MIRA(2.9, MEIO, 2.4, 0.27)],
      atores: [...SALA({ fundo: false, dj: false, rosto: false }), ROSTO(10), DJ(1, { anima: undefined, quando: [0, 1.72] }), DJ(2, { anima: undefined, quando: [1.72, FIM] }, [{ em: 1.72 }, { em: 1.9, y: CHAO - 0.28, curva: 'bate' }, { em: 2.1, y: CHAO - 0.1, curva: 'acelera' }]), ...LUZES(),
        // A pancada levanta a pista inteira.
        ...([[2, -0.55, 2.4], [3, 1.25, 2.4], [4, -1.05, 2.25], [6, 1.75, 2.25], [1, -1.6, 1.95], [5, 2.3, 1.95]] as const).flatMap(([u, x, z]): Ator[] => [chao(x, z), DANCA(u)(1, [{ em: 0, x, y: CHAO, z, alto: URSA }], { quando: [0, 1.72], respira: VIVA }), FESTA(u, 0, [{ em: 1.72, x, z }, { em: 1.92, y: CHAO - 0.32, curva: 'bate' }, { em: 2.15, y: CHAO, curva: 'acelera' }], { quando: [1.72, FIM] })]),
        E(2, [{ em: 0, x: MEIO, y: -1.1, z: Z, alto: 0.9, giro: 0.7 }, { em: 0.5, y: 0.22, giro: 1.57, curva: 'acelera' }], { quando: [0, 0.5] }),
        E(0, [{ em: 0.85, x: MEIO, y: CHAO, z: Z, alto: 0.7 }, { em: 1, alto: 0.95, curva: 'bate' }, { em: 1.35 }, { em: 1.68, alto: 0.85 }], { pe, quando: [0.85, 1.72], sacode: 0.008 }), E(2, [{ em: 0.5, x: MEIO, y: 0.25, z: Z, alto: 0.9, giro: 1.57 }, { em: 0.6, y: 0.12, curva: 'bate' }, { em: 0.72, y: 0.27, curva: 'acelera' }], { quando: [0.5, 0.85] }),
        poeira(0.5, MEIO - 0.4, CHAO + 0.02, 1.65, 0.35), poeira(0.5, MEIO + 0.5, CHAO + 0.02, 1.65, 0.35),
        SOMBRA([{ em: 0.5, x: MEIO, z: 1.6, alto: 0.08 }, { em: 0.9, alto: 0.1 }, { em: 1.7, alto: 0.34, curva: 'acelera' }], 0.1, { quando: [0.5, FIM] }),
        A(2, [{ em: 1.3, x: MEIO, y: -2.1, z: Z - 0.05, alto: 1.6 }, { em: 1.72, y: -0.35, curva: 'acelera' }], { quando: [1.3, 1.72] }), A(3, [{ em: 1.72, x: MEIO, y: CHAO + 0.04, z: Z - 0.05, alto: 1.9 }, { em: 1.85, alto: 1.5, curva: 'bate' }, { em: 2.05, alto: 1.65 }], { pe, quando: [1.72, FIM] }),
        estouro(1.72, MEIO, 0, Z + 0.1, 2.6), ...CACOS(1.72, MEIO, 0.1, Z - 0.1, 1.7), ...CACOS(1.76, MEIO, 0, Z, 1.2), poeira(1.74, MEIO - 0.8, CHAO + 0.03, 1.6, 0.8), poeira(1.74, MEIO + 0.85, CHAO + 0.03, 1.6, 0.8), LUZ(0xfff0c0, [{ em: 1.72, x: MEIO, y: 0, z: Z + 0.15, alto: 0.6, alfa: 0.7 }, { em: 1.9, alto: 3, curva: 'bate' }, { em: 2.6, alfa: 0 }], { quando: [1.72, 2.6] }),
        PA('BUUUM!', 1.72, MEIO, -0.75, 1.5, 0.52, -0.04, 1.15),
        P(8, [{ em: 0, x: -0.85, y: CHAO, z: 1.5, alto: ALTO }], { pe, quando: [0, 1.25], respira: VIVA }), P(9, [{ em: 1.25, x: -0.85, y: CHAO, z: 1.5, alto: ALTO }, { em: 1.72 }, { em: 1.9, y: CHAO - 0.2, curva: 'bate' }, { em: 2.1, y: CHAO, curva: 'acelera' }], { pe, quando: [1.25, FIM], respira: VIVA }), SOMBRA([{ em: 0, x: -0.85, z: 1.52 }]),
        LENTE(13, 1.6, 0.4, 0.7, 0.5)], mundo: { campos: BRILHO },
    }),
    // Silencio. O globo escorrega... e la esta ela.
    TOMADA(3.2, {
      silencio: [0, 0.9], sons: [[0.95, 'rasto'], [1.45, 'puf'], [1.85, 'panqueca'], [2.4, 'plateia']],
      camera: [MIRA(0, MEIO, 1.95, 0.27), MIRA(1, MEIO, 1.75, 0.28), MIRA(3.2, MEIO, 1.45, 0.3)],
      atores: [...SALA({ rosto: false }), ROSTO(10, { quando: [0, 2.2] }), ROSTO(11, { quando: [2.2, FIM] }), ...LUZES(), ...CAQUINHOS(),
        ...([[2, -0.35, 2.4], [3, 1.05, 2.4], [4, -0.85, 2.2], [6, 1.55, 2.2], [1, -1.3, 1.9], [5, 2, 1.9]] as const).flatMap(([u, x, z]): Ator[] => [chao(x, z), DANCA(u)(1, [{ em: 0, x, y: CHAO, z, alto: URSA }, { em: 1.6 }, { em: 2.2, x: x + (MEIO - x) * 0.18 }], { quando: [0, 2.2], respira: VIVA }), FESTA(u, 1, [{ em: 2.2, x: x + (MEIO - x) * 0.18, z, alto: 0.94 }, { em: 2.35, alto: 1.04, curva: 'bate' }, { em: 2.5, alto: URSA }], { quando: [2.2, FIM], respira: VIVA })]),
        SOMBRA([{ em: 0, x: MEIO, z: 1.72 }], 0.16),
        P(13, [{ em: 1.95, x: -1.6, y: CHAO, z: 1.55, alto: ALTO }, { em: 2.35, x: -0.5, curva: 'bate' }], { pe, quando: [1.95, FIM], respira: { quanto: 0.03, ritmo: 0.02 } }), SOMBRA([{ em: 1.95, x: -1.6, z: 1.57 }, { em: 2.35, x: -0.5, curva: 'bate' }], 0.1, { quando: [1.95, FIM] }),
        PANQUECA([{ em: 0 }, { em: 1.85 }, { em: 2, alto: 1.12, curva: 'bate' }, { em: 2.2, alto: 0.95 }], { respira: { quanto: 0.02, ritmo: 0.006 } }),
        A(3, [{ em: 0, x: MEIO, y: CHAO + 0.04, z: Z - 0.06, alto: 1.5 }, { em: 0.95 }, { em: 1.1, giro: 0.08 }, { em: 1.55, x: MEIO + 0.75, y: CHAO + 0.03, giro: 0.22, curva: 'acelera' }, { em: 1.8, x: MEIO + 1.02, giro: 0.05 }, { em: 2, giro: 0.1 }], { pe }), poeira(1.5, MEIO + 1, CHAO + 0.03, 1.55, 0.4),
        LENTE(15, -0.35, -0.42, 0.95, 0.24)], mundo: { campos: [GLITER(0xffe08a, 50, 0.35), GLITER(0xff8ad8, 40, 0.3), GLITER(0xd0a0ff, 30, 0.4)] },
    }),
    // Foto. Todo mundo sabe o que fazer.
    TOMADA(4.2, {
      sons: [[0.05, 'passinhos'], [0.7, 'pisao'], [3.1, 'flashao'], [3.2, 'plateia']],
      camera: [MIRA(0, MEIO, 2.1, 0.27), MIRA(0.7, 0.15, 2.55, 0.27), MIRA(4.2, 0.12, 2.2, 0.27)],
      atores: [...SALA({ fundo: false, dj: false, rosto: false }), ROSTO(11), DJ(2, { anima: undefined, balanca: { quanto: 0.015, ritmo: 0.0134 } }), ...LUZES(), ...CAQUINHOS(), ...NA_FOTO(0.7),
        ...([[1, -1.3, 2.12], [3, -0.62, 2.16], [6, 0.72, 2.16], [4, 1.42, 2.12], [0, -1.5, 1.78], [5, 1.72, 1.78], [2, 1, 1.74]] as const).map(([u, x, z]) => FESTA(u, 0, [{ em: 0, x: x * 2 + (x > 0 ? 0.5 : -0.5), z }, { em: 0.7, x, curva: 'bate' }], { quando: [0, 0.7], balanca: { quanto: 0.02, ritmo: 0.02 } })),
        P(14, [{ em: 0, x: -2.2, y: CHAO, z: 1.7, alto: ALTO }, { em: 0.7, x: -0.52, curva: 'bate' }], { pe, quando: [0, 0.7] }),
        PANQUECA([{ em: 0, x: 0.22, z: 1.58 }, { em: 0.68 }, { em: 0.8, y: CHAO - 0.12, curva: 'bate' }, { em: 0.95, y: CHAO, curva: 'acelera' }], { respira: VIVA }),
        A(3, [{ em: 0, x: 2.15, y: CHAO + 0.03, z: 1.6, alto: 1.3, giro: 0.1 }], { pe }),
        BICHINHO([{ em: 0, x: 1.9, y: -0.75, z: 1.4, alto: 0.4 }, { em: 0.9, x: 0.2, y: -0.72, z: 1.4 }, { em: 3.1 }, { em: 3.18, y: -0.76, curva: 'bate' }, { em: 3.4, y: -0.72 }]),
        LUZ(0xffffff, [{ em: 3.1, x: 0.2, y: -0.68, z: 1.39, alto: 0.2, alfa: 0.9 }, { em: 3.2, alto: 1.6, curva: 'bate' }, { em: 3.7, alfa: 0 }], { quando: [3.1, 3.7] }), PA('CLIC!', 3.1, 0.62, -0.78, 1.35, 0.2, 0.06, 0.7, '#ffffff'),
        LENTE(12, -0.95, 0.28, 0.5, 0.4)], mundo: { campos: [GLITER(0xffe08a, 70, 0.35), GLITER(0xff8ad8, 50, 0.3), GLITER(0xd0a0ff, 40, 0.4)] },
      nome: PAPARELI, falaEm: 1, falaAte: 3.9, texto: 'QUEM NÃO É URSO, ABRAÇA UM.', textoEm: { tam: 34 },
    }),
    // A foto pronta.
    TOMADA(2.6, {
      escuro: [250, 500], sons: [[0.12, 'papel'], [1.5, 'tapinha']],
      camera: [{ em: 0, x: 0.1, y: -0.13, z: -0.5 }, { em: 2.6, x: 0.1, y: -0.13, z: -0.6 }],
      atores: [...SALA({ fundo: false, dj: false, rosto: false }), ROSTO(11), DJ(2, { anima: undefined }), ...LUZES(), ...CAQUINHOS(), ...NA_FOTO(), PANQUECA([{ em: 0, x: 0.22, z: 1.58 }]), A(3, [{ em: 0, x: 2.15, y: CHAO + 0.03, z: 1.6, alto: 1.3, giro: 0.1 }], { pe }),
        // A foto e uma janela no mural.
        { imagem: 'papareli/noite-mural', chaves: [{ em: 0, x: 0.1, y: -0.19, z: 0.6, alto: 1.62 }] },
        LENTE(15, -0.72, -0.28, 0.5, 0.26), LENTE(14, 0.98, 0.2, 0.5, 0.3)], mundo: { campos: [GLITER(0xffe08a, 40, 0.2)] },
    }),
  ],
};
