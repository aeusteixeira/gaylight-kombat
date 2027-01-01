import type { Som } from '../../som/som';
import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** AULA DE PILATES, o especial 1 da Papareli: a professora mais calma do mundo e uma rival de chiclete.
 *  Todo tempo aqui e em SEGUNDOS dentro do plano: TOMADA converte. A imagem vai de y = -0.43 a 0.33 (a distancia 1).
 *  A trilha (musica-pilates) segue estes tempos: mexeu na duracao, mexe nela.
 *  O corpo esticado nao e zoom: sao 28 desenhos por rival, feitos por capturas/estudio/corta-pilates.py. */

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
const Z = 1.5; // onde a acao passa
const PAPARELI = { texto: 'PAPARELI', cor: 0xe0641e };
const VIVA = { quanto: 0.014, ritmo: 0.0045 }; // folego
/** Camera a distancia `d` de quem esta em z, com o chao em `py` da tela. */
const MIRA = (em: number, x: number, z: number, d: number, py = 0.28, mais: Partial<Chave> = {}): Chave => ({ em, x, y: CHAO - py * d, z: z - d, ...mais });
const casa = (folha: string) => (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: [folha, n], chaves, ...mais });
/** pecas/pil.png, a professora: 0 convida, 1 puxa com o punho, 2 e 3 andando para a esquerda com a tira para tras, 4 tomando cha, 5 pirueta, 6 segura com um dedo, 7 busto respirando,
 *  8 busto perguntando, 9 solta e tapa a boca, 10 no vento, 11 andando para a direita, 12 na ponta do pe, 13 busto anotando, 14 busto piscando. 15 e o bichinho com a toalha. */
const P = casa('pil');
/** pecas/pilcoisas.png: 0 bola, 1 planta, 2 luminaria, 3 quadro, 4 entulho, 5 tijolo, 6 pedaco de parede, 7 toalha, 8 estante, 9 mesa com jarra, 10 colchonetes, 11 difusor, 12 samambaia, 13 bola achatada,
 *  14 rachaduras, 15 estilhacos. */
const C = casa('pilcoisas');
/** assets/cenas/elastica/<id>.png: 0 virou no, 1 estrela na parede, 2 busto prendendo o ar, 3 macarrao. */
const E = casa('elastica/{ela}');
const ALTO = 1.05; // altura da casa da Papareli em pe: ela ocupa 6/7 dela
const LUZ = (cor: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ luz: cor, chaves, ...mais });
const SOMBRA = (chaves: Chave[], alto = 0.1, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', tinta: 0x5a3040, chaves: chaves.map((c) => ({ y: CHAO, z: Z + 0.02, alto, ...c })), ...mais });
/** O clarao da pancada fica atras de quem apanha, para ela nunca sumir. */
const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ peca: ['sinuca', 4], chaves: [{ em, x, y, z: z + 0.02, alto: alto * 0.3 }, { em: em + 0.1, alto, curva: 'bate' }, { em: em + 0.25 }, { em: em + 0.5, alto: alto * 1.08, alfa: 0 }], quando: [em, em + 0.5] });
const poeira = (em: number, x: number, y: number, z: number, alto: number, tinta = 0xfff0f4): Ator => ({ peca: ['pangare2', 15], pe, tinta, chaves: [{ em, x, y, z, alto: alto * 0.3 }, { em: em + 0.3, alto, curva: 'bate' }, { em: em + 1.1, alto: alto * 1.2, alfa: 0 }], quando: [em, em + 1.1] });
/** Letra que bate na tela junto com a acao e fica tempo de ler. */
const PA = (texto: string, em: number, x: number, y: number, z: number, alto: number, giro = 0, dura = 0.85, cor = '#fff2a0'): Ator => ({ recado: { texto, cor, meio: true, contorno: '#4a1440' }, quando: [em, em + dura], chaves: [{ em, x, y, z, alto: alto * 1.35, giro }, { em: em + 0.12, alto, curva: 'bate' }, { em: em + dura - 0.15 }, { em: em + dura, alfa: 0 }] });

type Ponto = [x: number, y: number];
/** Uma peca comprida entre dois pontos: escolhe o desenho com o comprimento mais proximo e acerta o resto. */
const ENTRE = (tamanhos: number[], comeca: number, casaAlta: number) => (quadros: [em: number, a: Ponto, b: Ponto][], mais: Partial<Ator> = {}, z = Z + 0.01): Ator => {
  const longo = (a: Ponto, b: Ponto) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const quer = (longo(quadros[0][1], quadros[0][2]) / casaAlta) * 120;
  const n = tamanhos.reduce((m, t, i) => (Math.abs(Math.log(t / quer)) < Math.abs(Math.log(tamanhos[m] / quer)) ? i : m), 0);
  return { peca: ['pmolas', comeca + n], chaves: quadros.map(([em, a, b]) => ({ em, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z, giro: Math.atan2(b[1] - a[1], b[0] - a[0]), alto: (longo(a, b) / tamanhos[n]) * 120, curva: 'reta' })), ...mais };
};
const MOLA = ENTRE([180, 260, 360, 480, 620, 780, 950, 1140], 0, 0.11);
const TIRA = ENTRE([300, 560, 850, 1140], 8, 0.17);

/** O aparelho: `x` do meio, e as duas pontas de mola que saem dos ganchos. */
const CAMA = 2;
const PES = CAMA + 0.4; // onde o pe dela fica preso
const GANCHOS: Ponto[] = [[CAMA + 0.474, -0.43], [CAMA + 0.6, -0.43]];
const POSTE: Ponto = [CAMA + 0.7, -0.2];
const APARELHO = (): Ator[] => [SOMBRA([{ em: 0, x: CAMA, z: Z + 0.08 }], 0.2), { imagem: 'papareli/pil-maquina', pe, chaves: [{ em: 0, x: CAMA, y: CHAO + 0.01, z: Z + 0.05, alto: 0.959 }] }];
const MOLAS_SOLTAS = (mais: Partial<Ator> = {}): Ator[] => GANCHOS.map(([x, y]) => MOLA([[0, [x, y], [x, y + 0.2]]], { balanca: { quanto: 0.004, ritmo: 0.006, giro: 0.05 }, ...mais }));
const MOLAS_PRESAS = (mais: Partial<Ator> = {}): Ator[] => GANCHOS.map((g, i) => MOLA([[0, [PES - 0.05 - i * 0.03, 0.04], g]], mais));

/** O corpo de chiclete: assets/cenas/estica/<id>.png, sempre com o pe em PES. 0 a 2 deitada, 3 a 19 esticando, 20 a 23 tremendo, 24 a 27 dando o no. */
const [PX, DEITA] = [0.715 / 252, 0.07]; // tamanho de um pixel da folha, e a altura do corpo na cama
const CORPO = (de: number, ate: number, casas: number[], mais: Partial<Ator> = {}, chaves: Chave[] = []): Ator => ({ peca: ['estica/{ela}', casas[0]], anima: { casas, ms: 1, uma: true }, quando: [de, ate], chaves: [{ em: 0, x: PES - 534 * PX, y: DEITA - 34 * PX, z: Z, alto: 0.715 }, ...chaves], ...mais });
/** Onde ficam as maos dela no desenho n. */
const MAO = (n: number) => PES - (6 + 328 + 741 * ([0, 0.13, 0.27][n] ?? 0.4 + (n - 3) * 0.1125) / 2.2) * PX;
const LONGE = MAO(19); // ponta a ponta
const conta = (de: number, ate: number) => Array.from({ length: ate - de + 1 }, (_, i) => de + i);
const TODA = LONGE - 0.62; // Papareli na outra ponta do estudio
const NO: Ponto = [1.12, -0.2]; // onde o no fica pendurado
const DEDO: Ponto = [TODA + 0.33, -0.2];

/** O no pendurado: a tira do dedo dela de um lado, a mola do poste do outro. */
const TENSO = (de: number, ate = FIM): Ator[] => [TIRA([[de, DEDO, [NO[0] - 0.2, NO[1]]]], { quando: [de, ate] }), MOLA([[de, [NO[0] + 0.25, NO[1]], POSTE]], { quando: [de, ate] })];

/** O estudio por distancia: ceu, cidade, laje do vizinho, parede com vidro de verdade e o piso em tiras. */
const RUA = (z = 0): Ator[] => [
  { imagem: 'papareli/pil-ceu', junto: true, cobre: true, chaves: [{ em: 0, x: 0, y: -2, z: 12, alto: 14 }] },
  { imagem: 'papareli/pil-predios', pe, repete: 2, tinta: 0xe8e4ff, chaves: [{ em: 0, x: 0.6, y: 0.7, z: 7 + z, alto: 1.7 }] },
  { imagem: 'papareli/pil-laje', pe, repete: 1, chaves: [{ em: 0, x: 0.05, y: 0.72, z: 4.2 + z, alto: 1.3 }] },
];
const PISO = (ate: number): Ator[] => [2.95, 2.6, 2.3, 2, 1.72, 1.48, 1.28, 1.1, 0.95].filter((z) => z <= ate).map((z, i): Ator => ({ imagem: 'papareli/pil-piso', repete: 2, tinta: 0xfff4ec, chaves: [{ em: 0, x: 0.4 + i * 0.53, y: CHAO + 0.24, z, alto: 0.48 }] }));
const VENTINHO = { quanto: 0.006, ritmo: 0.0018, giro: 0.02 };
const PENDE = (x: number, z = 1.95, alto = 0.6): Ator => C(2, [{ em: 0, x, y: -0.86, z, alto }], { balanca: { quanto: 0, ritmo: 0.0014, giro: 0.03 } });
const ESTUDIO = (): Ator[] => [
  ...RUA(), { imagem: 'papareli/pil-parede', repete: 1, chaves: [{ em: 0, x: 0.55, y: CHAO + 0.02 - 1.25, z: 2.62, alto: 2.5 }] }, ...PISO(2.61),
  LUZ(0xffd890, [{ em: 0, x: -0.95, y: -0.4, z: 2.6, alto: 1.7, alfa: 0.35 }]), LUZ(0xffd890, [{ em: 0, x: 1.95, y: -0.4, z: 2.6, alto: 1.7, alfa: 0.35 }]),
  C(8, [{ em: 0, x: 0.12, y: CHAO + 0.02, z: 2.35, alto: 0.95 }], { pe }), C(9, [{ em: 0, x: -2.05, y: CHAO + 0.02, z: 2.1, alto: 0.72 }], { pe }), C(10, [{ em: 0, x: 0.95, y: CHAO + 0.02, z: 2.25, alto: 0.46 }], { pe }),
  C(1, [{ em: 0, x: 3.3, y: CHAO + 0.02, z: 2.1, alto: 1.05 }], { pe, balanca: { quanto: 0, ritmo: 0.0016, giro: 0.012 } }), C(11, [{ em: 0, x: -0.62, y: CHAO + 0.02, z: 2.25, alto: 0.62 }], { pe }), C(0, [{ em: 0, x: -2.75, y: CHAO + 0.02, z: 1.9, alto: 0.6 }], { pe }),
];
/** Coisa que passa colada na lente, mais escura que a cena. */
const LENTE = (n: number, x: number, y: number, z: number, alto: number): Ator => C(n, [{ em: 0, x, y, z, alto }], { tinta: 0x9a7a92, pe: y > 0, balanca: VENTINHO });
const PO: Mundo['campos'] = [{ quantos: 40, cor: 0xfff2c0, tam: 0.004, z: [0.7, 2.4], anda: [0.03, -0.015], alfa: 0.6 }];
/** O bichinho lilas, com cara de quem nao ganha para isso. */
const BICHINHO = (chaves: Chave[], mais: Partial<Ator> = {}): Ator => P(15, chaves, { balanca: { quanto: 0.02, ritmo: 0.009, giro: 0.05 }, ...mais });

// A parede do fundo, vista de frente. O buraco e buraco mesmo: da para ver a rua por ele.
const FUNDO = 3;
const [FURO_Y, PEDACO] = [CHAO + 0.02 - 2.1 + (618 / 941) * 2.1, (640 / 941) * 2.1];
const LARGO = (1672 / 941) * 2.1;
const PAREDE = (fura = FIM): Ator[] => [
  ...RUA(0.4),
  ...[-1, 0, 1].flatMap((n): Ator[] => [
    { imagem: 'papareli/pil-fundo', chaves: [{ em: 0, x: n * LARGO, y: CHAO + 0.02 - 1.05, z: FUNDO, alto: 2.1 }] },
    { imagem: 'papareli/pil-pedaco', ...(n ? {} : { quando: [0, fura] as [number, number] }), chaves: [{ em: 0, x: n * LARGO, y: FURO_Y, z: FUNDO - 0.001, alto: PEDACO }] },
  ]),
  { imagem: 'furada/{ela}', quando: [fura, FIM], chaves: [{ em: 0, x: 0, y: FURO_Y, z: FUNDO - 0.001, alto: PEDACO }] },
  ...PISO(2.95),
  C(1, [{ em: 0, x: 1.5, y: CHAO + 0.02, z: 2.8, alto: 0.95 }], { pe }), C(8, [{ em: 0, x: -2.1, y: CHAO + 0.02, z: 2.85, alto: 0.95 }], { pe }), C(10, [{ em: 0, x: 0.95, y: CHAO + 0.02, z: 2.75, alto: 0.4 }], { pe }),
];
const QUADRO = (chaves: Chave[] = [], giro = 0): Ator => C(3, [{ em: 0, x: -0.86, y: -0.62, z: FUNDO - 0.03, alto: 0.6, giro }, ...chaves]);
const TORTO = 0.34;
/** Tijolo que voa da parede para a camera, quica e fica no chao. */
const TIJOLO = (em: number, x: number, y: number, ate: number, z: number, i: number): Ator => C(i % 3 === 2 ? 6 : 5, [{ em, x, y, z: FUNDO - 0.05, alto: 0.2 }, { em: em + 0.3, x: x + (ate - x) * 0.5, y: y - 0.25, z: (FUNDO + z) / 2, giro: 3 + i, curva: 'bate' }, { em: em + 0.7, x: ate, y: CHAO - 0.03, z, giro: 6 + i, curva: 'acelera' }, { em: em + 0.8, y: CHAO - 0.1, curva: 'bate' }, { em: em + 0.95, y: CHAO - 0.03, curva: 'acelera' }], { quando: [em, FIM] });
const TIJOLOS: [number, number, number, number][] = [[-0.4, -0.7, -1.1, 2.2], [0.35, -0.8, 0.8, 2.1], [-0.1, -0.3, -0.35, 1.9], [0.2, -0.4, 0.45, 2.4], [-0.3, -0.2, -0.75, 2.5], [0.45, -0.5, 1.25, 2.3]];
/** O mesmo entulho, ja parado, nos planos seguintes. */
const ENTULHO = (): Ator[] => [C(4, [{ em: 0, x: 0.05, y: CHAO + 0.05, z: 2.72, alto: 0.7 }], { pe }), ...TIJOLOS.map(([, , x, z], i) => C(i % 3 === 2 ? 6 : 5, [{ em: 0, x, y: CHAO - 0.03, z, giro: 6 + i, alto: 0.2 }]))];
/** Ela la fora, na laje do vizinho. */
const MACARRAO = (chaves: Chave[] = []): Ator => E(3, [{ em: 0, x: 0.1, y: 0.06, z: 4.5, alto: 0.85 }, ...chaves], { pe, balanca: { quanto: 0, ritmo: 0.004, giro: 0.05 } });

export const AULA_DE_PILATES: Cena = {
  id: 'aula-de-pilates', faixa: 52, rodape: 124, baixo: true, vinheta: 0.6, musica: 'musica-pilates', texto: { cor: '#fff2c8', contorno: '#4a1440' },
  planos: [
    // O estudio inteiro, de manha. A professora convida.
    TOMADA(2.6, {
      escuro: [400, 0], sons: [[0.9, 'copos'], [1.5, 'tapinha']],
      camera: [{ em: 0, x: -0.7, y: -0.45, z: -0.95 }, MIRA(1.5, 0.95, Z, 2.35), MIRA(2.6, 1.2, Z, 2.05)],
      atores: [...ESTUDIO(), PENDE(-0.35), PENDE(2.75), ...APARELHO(), ...MOLAS_SOLTAS(), SOMBRA([{ em: 0, x: 0.62 }]), SOMBRA([{ em: 0, x: 1.72, z: 1.38 }]),
        P(11, [{ em: 0, x: 0.1, y: CHAO, z: Z, alto: ALTO }, { em: 0.9, x: 0.62, curva: 'reta' }], { pe, quando: [0, 0.9], balanca: { quanto: 0.012, ritmo: 0.016 } }), P(0, [{ em: 0.9, x: 0.62, y: CHAO, z: Z, alto: ALTO * 0.96 }, { em: 1.05, alto: ALTO * 1.02, curva: 'bate' }, { em: 1.2, alto: ALTO }], { pe, quando: [0.9, FIM], respira: VIVA }),
        { pose: 'parada', pe, vira: true, respira: VIVA, chaves: [{ em: 0, x: 1.72, y: CHAO + 0.01, z: 1.36, alto: 0.86 }, { em: 1.4 }, { em: 1.6, x: 1.78, giro: 0.04, curva: 'bate' }] },
        BICHINHO([{ em: 0, x: 2.5, y: -0.62, z: 2, alto: 0.42 }, { em: 2.6, x: 2.1, y: -0.66 }]),
        LENTE(12, -0.95, -0.62, 0.35, 0.55), LENTE(1, 2.05, 0.46, 0.55, 0.62), LENTE(0, -0.35, 0.32, 0.5, 0.34)], mundo: { campos: PO },
    }),
    // Ela respira linda. A outra enche a bochecha e trava.
    TOMADA(2.8, {
      sons: [[0.3, 'inspira'], [1.7, 'sopro'], [2.02, 'bochecha']],
      camera: [{ em: 0, x: 0.52, y: -0.02, z: -0.08 }, { em: 1.2, x: 0.64, z: 0 }, { em: 1.75, x: 1.42, z: -0.04 }, { em: 2.8, x: 1.55, z: 0.1 }],
      atores: [...ESTUDIO(), PENDE(0.2), PENDE(2.4), ...APARELHO(), ...MOLAS_SOLTAS(),
        P(7, [{ em: 0, x: 0.72, y: 0.38, z: 1.05, alto: 0.8 }, { em: 0.3 }, { em: 1.1, alto: 0.84 }, { em: 1.9, alto: 0.8 }], { pe }),
        { peca: ['caretas/{ela}', 4], pe, vira: true, respira: VIVA, quando: [0, 2], chaves: [{ em: 0, x: 2.5, y: 0.4, z: 1.15, alto: 0.72 }, { em: 1.1 }, { em: 1.6, x: 1.9 }, { em: 2, alto: 0.66 }] },
        E(2, [{ em: 2, x: 1.9, y: 0.56, z: 1.15, alto: 0.68 }, { em: 2.12, alto: 0.86, curva: 'bate' }, { em: 2.25, alto: 0.82 }], { pe, sacode: 0.004, quando: [2, FIM] }),
        PA('HMMPF!', 2.02, 1.42, -0.32, 1.1, 0.085, -0.08, 0.75, '#ffffff'),
        BICHINHO([{ em: 0, x: 2.3, y: -0.6, z: 2, alto: 0.42 }]), LENTE(12, 0.38, -0.42, 0.5, 0.3), LENTE(1, 2.1, 0.4, 0.62, 0.36)], mundo: { campos: PO },
      nome: PAPARELI, falaEm: 0.35, texto: 'É SÓ RESPIRAR.', textoEm: { tam: 36 },
    }),
    // A tira laca a rival, e ela ja cai deitada e presa.
    TOMADA(2.3, {
      tremor: [0, 1], sons: [[0.3, 'arremesso'], [0.62, 'vento'], [1.02, 'pancada'], [1.35, 'fivela'], [1.7, 'fivela']],
      camera: [MIRA(0, 1.35, Z, 2.05), MIRA(0.6, 1.4, Z, 2), MIRA(1.1, 1.6, Z, 1.85, 0.28, { curva: 'bate' }), MIRA(2.3, 1.6, Z, 1.7, 0.3)],
      atores: [...ESTUDIO(), PENDE(0.2), PENDE(2.75), ...APARELHO(), ...MOLAS_SOLTAS({ quando: [0, 1.35] }), ...MOLAS_PRESAS({ quando: [1.35, FIM] }), SOMBRA([{ em: 0, x: 0.75 }]), SOMBRA([{ em: 0, x: 1.78, z: 1.38 }], 0.1, { quando: [0, 0.7] }),
        P(0, [{ em: 0, x: 0.75, y: CHAO, z: Z, alto: ALTO }], { pe, quando: [0, 0.25], respira: VIVA }), P(1, [{ em: 0.25, x: 0.75, y: CHAO, z: Z, alto: ALTO, giro: 0.05 }, { em: 0.6 }, { em: 0.72, x: 0.7, giro: -0.1, curva: 'bate' }, { em: 1.1, x: 0.75, giro: 0 }], { pe, quando: [0.25, FIM], respira: VIVA }),
        TIRA([[0.3, [0.94, -0.21], [1.2, -0.35]], [0.5, [0.94, -0.21], [1.7, -0.08]], [0.62, [0.94, -0.21], [1.7, -0.08]]], { quando: [0.3, 0.62] }, 1.34),
        { pose: 'parada', pe, vira: true, respira: VIVA, quando: [0, 0.5], chaves: [{ em: 0, x: 1.78, y: CHAO + 0.01, z: 1.36, alto: 0.86, giro: 0.04 }] },
        E(1, [{ em: 0.5, x: 1.78, y: -0.04, z: 1.36, alto: 0.95 }, { em: 0.62, x: 1.72 }, { em: 0.82, x: 1.85, y: -0.36, z: 1.44, giro: -0.8, curva: 'bate' }, { em: 1.02, x: 1.95, y: DEITA - 0.06, z: Z, giro: -1.57, curva: 'acelera' }], { quando: [0.5, 1.02] }),
        CORPO(1.02, FIM, [0], { respira: { quanto: 0.012, ritmo: 0.006 } }, [{ em: 1.02 }, { em: 1.12, y: DEITA - 34 * PX - 0.12, curva: 'bate' }, { em: 1.28, y: DEITA - 34 * PX, curva: 'acelera' }]),
        TIRA([[1.7, [0.94, -0.21], [MAO(0) + 0.06, 0.04]]], { quando: [1.7, FIM] }),
        poeira(1.02, 1.55, 0.2, 1.44, 0.3), poeira(1.02, 2.4, 0.2, 1.44, 0.3), PA('CLAC!', 1.35, 2.5, -0.62, 1.42, 0.1, 0.08, 0.7), PA('CLAC!', 1.7, 1.42, -0.42, 1.42, 0.1, -0.08, 0.6),
        BICHINHO([{ em: 0, x: 2.95, y: -0.55, z: 2, alto: 0.42 }]), LENTE(0, 0.3, 0.34, 0.5, 0.36), LENTE(12, 2.6, -0.62, 0.55, 0.5)], mundo: { campos: PO },
    }),
    // Anda com a tira na mao, de olho fechado, e a outra vai atras: so a parte de cima.
    TOMADA(3.6, {
      sons: [[0.4, 'borracha'], [1.25, 'borracha'], [1.3, 'passinhos'], [2.3, 'borracha'], [2.7, 'entorta'], [2.35, 'passinhos'], [3.05, 'grave']],
      camera: [MIRA(0, 1.45, Z, 1.95), MIRA(0.4, 1.45, Z, 1.95), MIRA(0.85, 1.35, Z, 2.05), MIRA(1.25, 1.3, Z, 2.08), MIRA(1.85, 1, Z, 2.4), MIRA(2.3, 0.95, Z, 2.42), MIRA(3.1, 0.58, Z, 2.78), MIRA(3.6, 0.55, Z, 2.72)],
      atores: [...ESTUDIO(), PENDE(-0.8), PENDE(0.75), PENDE(2.75), ...APARELHO(), ...MOLAS_PRESAS(),
        ...((): Ator[] => {
          const passos: [de: number, ate: number, a: number, b: number][] = [[0.4, 0.8, 0, 4], [1.25, 1.8, 4, 11], [2.3, 3, 11, 19]];
          const anda = (desvio: number): Chave[] => [{ em: 0, x: MAO(0) + desvio }, ...passos.flatMap(([de, ate, a, b]): Chave[] => [{ em: de, x: MAO(a) + desvio }, { em: ate, x: MAO(b) + desvio, curva: 'reta' }])];
          return [
            CORPO(0, 0.4, [0]), CORPO(0.4, 0.8, conta(1, 4)), CORPO(0.8, 1.25, [4], { sacode: 0.004 }), CORPO(1.25, 1.8, conta(5, 11)), CORPO(1.8, 2.3, [11], { sacode: 0.005 }), CORPO(2.3, 3, conta(12, 19)), CORPO(3, FIM, [19], { sacode: 0.006 }),
            SOMBRA(anda(-0.62)), TIRA([[0, [0, 0], [0.38, 0.12]]], { chaves: anda(-0.12).map((c) => ({ ...c, y: -0.02, z: Z + 0.01, giro: 0.3, alto: 0.16 })) }),
            ...([[0, 1.25, 2], [1.25, 1.52, 3], [1.52, 2.3, 2], [2.3, 2.52, 3], [2.52, 2.76, 2], [2.76, 3, 3], [3, FIM, 2]] as const).map(([a, b, n]) => P(n, anda(-0.62).map((c) => ({ y: CHAO, z: Z, alto: ALTO, ...c })), { pe, quando: [a, b], respira: VIVA })),
          ];
        })(),
        PA('NHEC...', 0.45, 1.75, -0.55, 1.45, 0.1, -0.05, 0.75, '#ffffff'), PA('NHEEEC...', 1.3, 1.3, -0.62, 1.45, 0.17, 0.04, 0.9, '#ffe0f4'), PA('NHEEEEEEC!', 2.35, 0.75, -0.7, 1.45, 0.25, -0.03, 1.2),
        BICHINHO([{ em: 0, x: 2.9, y: -0.55, z: 1.95, alto: 0.42 }, { em: 2.3 }, { em: 3.6, x: 2.1, y: -0.5 }]), LENTE(12, 1.7, -0.7, 0.35, 0.5), LENTE(0, 0.95, 0.46, 0.4, 0.34), LENTE(1, -0.75, 0.5, 0.3, 0.62)], mundo: { campos: PO },
    }),
    // De ponta a ponta. O bichinho acha um varal, e a professora afina a corda.
    TOMADA(2.8, {
      tremor: [0, 1], sons: [[0.1, 'gole'], [0.85, 'tapinha'], [1.55, 'corda'], [2.55, 'puf']],
      camera: [MIRA(0, 0.55, Z, 2.72), MIRA(1.4, 0.45, Z, 2.55), MIRA(1.65, 0.48, Z, 2.66, 0.28, { curva: 'bate' }), MIRA(3, 0.42, Z, 2.5)],
      atores: [...ESTUDIO(), PENDE(-0.8), PENDE(0.75), PENDE(2.75), ...APARELHO(), ...MOLAS_PRESAS(), SOMBRA([{ em: 0, x: TODA }]),
        P(4, [{ em: 0, x: TODA, y: CHAO, z: Z, alto: ALTO }], { pe, quando: [0, 1.3], respira: VIVA }), P(6, [{ em: 1.3, x: TODA, y: CHAO, z: Z, alto: ALTO }, { em: 1.45, x: TODA - 0.05, giro: -0.05 }, { em: 1.57, x: TODA + 0.04, giro: 0.04, curva: 'bate' }, { em: 1.8, x: TODA, giro: 0 }], { pe, quando: [1.3, FIM], respira: VIVA }),
        TIRA([[0, [TODA + 0.32, -0.16], [LONGE + 0.06, 0.04]]]),
        CORPO(0, 1.55, [19], { sacode: 0.003 }), CORPO(1.55, 2.55, [20, 21, 20, 21, 22, 23, 22, 23, 22, 19, 23, 19]), CORPO(2.55, FIM, [19], { sacode: 0.003 }),
        PA('TUMMMM...', 1.55, 0.7, -0.72, 1.45, 0.23, 0.03, 1.2, '#ffe0f4'),
        BICHINHO([{ em: 0, x: 1.7, y: -0.5, z: 1.44, alto: 0.4 }, { em: 0.75, x: 0.95, y: -0.24 }], { quando: [0, 0.85] }),
        C(7, [{ em: 0.85, x: 0.95, y: 0.16, z: 1.47, alto: 0.32 }, { em: 0.95, y: 0.2, curva: 'bate' }, { em: 1.55 }, { em: 1.85, x: 1.1, y: -0.62, giro: 1.2, curva: 'bate' }, { em: 2.4, x: 1.3, y: -0.42, giro: 0.1, curva: 'acelera' }], { quando: [0.85, FIM] }),
        BICHINHO([{ em: 0.85, x: 0.95, y: -0.24, z: 1.5, alto: 0.4 }, { em: 1.5, x: 1.3, y: -0.42 }], { quando: [0.85, FIM] }),
        LENTE(12, 1.75, -0.78, 0.1, 0.5), LENTE(1, -0.45, 0.62, 0.05, 0.62), LENTE(0, 1.5, 0.55, 0.1, 0.36)], mundo: { campos: PO },
    }),
    // Uma pirueta, e a outra da um no nela mesma.
    TOMADA(2.6, {
      tremor: [0, 1.5], congela: [1.5, 0.15], sons: [[0.35, 'vento'], [0.7, 'borracha'], [1.5, 'pancada'], [1.52, 'no'], [1.95, 'borracha']],
      camera: [MIRA(0, 0.42, Z, 2.5), MIRA(1.3, 0.2, Z, 2.2), MIRA(1.6, 0.42, Z, 2.5, 0.28, { curva: 'bate' }), MIRA(2.6, 0.2, Z, 2.2)],
      atores: [...ESTUDIO(), PENDE(-0.8), PENDE(0.75), PENDE(2.75), ...APARELHO(), ...MOLAS_PRESAS({ quando: [0, 1.5] }), SOMBRA([{ em: 0, x: TODA }]),
        P(6, [{ em: 0, x: TODA, y: CHAO, z: Z, alto: ALTO }, { em: 0.35, giro: -0.06 }], { pe, quando: [0, 0.4] }), P(5, [{ em: 0.4, x: TODA, y: CHAO, z: Z, alto: ALTO }], { pe, quando: [0.4, 1.4], rodopia: { voltas: 3, freia: true } }), P(6, [{ em: 1.4, x: TODA, y: CHAO, z: Z, alto: ALTO }, { em: 1.55, x: TODA - 0.05, giro: -0.07, curva: 'bate' }, { em: 1.9, x: TODA, giro: 0 }], { pe, quando: [1.4, FIM], respira: VIVA }),
        TIRA([[0, [TODA + 0.32, -0.2], [LONGE + 0.06, 0.04]]], { quando: [0, 0.4] }), TIRA([[0.4, [TODA, -0.55], [LONGE + 0.06, 0.02]]], { quando: [0.4, 1.4] }), TIRA([[1.4, [TODA + 0.32, -0.2], [LONGE + 0.06, 0.04]]], { quando: [1.4, 1.5] }),
        CORPO(0, 0.5, [19]), CORPO(0.5, 1.2, [20, 21, 24, 24, 25, 25, 26]), CORPO(1.2, 1.35, [26]), CORPO(1.35, 1.5, [27]),
        ...TENSO(1.5), E(0, [{ em: 1.5, x: 0.92, y: 0, z: Z, alto: 0.4 }, { em: 1.65, x: NO[0], y: NO[1], alto: 0.8, curva: 'bate' }, { em: 1.8, alto: 0.72 }], { quando: [1.5, FIM], balanca: { quanto: 0.01, ritmo: 0.012, giro: 0.08 } }),
        estouro(1.5, 1, -0.15, Z, 0.95), poeira(1.5, 0.75, 0.2, 1.44, 0.3), poeira(1.5, 1.5, 0.2, 1.44, 0.3), PA('NHÓC!', 1.5, 1.1, -0.82, 1.42, 0.27, 0.06, 0.95),
        BICHINHO([{ em: 0, x: 1.75, y: -0.6, z: 2, alto: 0.42 }]), LENTE(12, 1.7, -0.78, 0.15, 0.5), LENTE(1, -0.55, 0.42, 0.1, 0.5), LENTE(0, 1.45, 0.52, 0.2, 0.36)], mundo: { campos: PO },
    }),
    // A professora quer saber.
    TOMADA(2.5, {
      silencio: [1.65, 0.85], sons: [[0.35, 'tapinha'], [1.45, 'borracha']],
      camera: [{ em: 0, x: 0.78, y: -0.12, z: 0.04 }, { em: 2.7, x: 0.86, y: -0.12, z: 0.26 }],
      atores: [...ESTUDIO(), PENDE(0.45), PENDE(2.2), ...APARELHO(), ...TENSO(0),
        E(0, [{ em: 0, x: NO[0], y: NO[1], z: Z, alto: 0.72 }, { em: 1.5 }, { em: 1.65, alto: 0.75, curva: 'bate' }, { em: 1.8, alto: 0.72 }], { sacode: 0.005, balanca: { quanto: 0.008, ritmo: 0.01, giro: 0.05 } }),
        P(8, [{ em: 0, x: -0.1, y: 0.34, z: 1.05, alto: 0.74 }, { em: 0.35, x: 0.4, curva: 'bate' }, { em: 1.6, x: 0.43 }, { em: 1.9, x: 0.45, giro: 0.03 }], { pe, respira: VIVA }),
        BICHINHO([{ em: 0, x: 2.1, y: -0.62, z: 2, alto: 0.42 }]), LENTE(12, 1.5, -0.5, 0.75, 0.36), LENTE(1, 1.62, 0.38, 0.8, 0.36)], mundo: { campos: PO },
      nome: PAPARELI, falaEm: 0.5, texto: 'SENTIU O ABDÔMEN?', textoEm: { tam: 36 },
    }),
    // Um dedo segura tudo. O dedo abre.
    TOMADA(2, {
      tremor: [0, 3], silencio: [0, 0.95], sons: [[1, 'toim'], [1.02, 'pancada'], [1.04, 'arremesso'], [1.2, 'vento']],
      camera: [MIRA(0, 0.1, Z, 2.1), MIRA(0.95, -0.05, Z, 1.9), MIRA(1.3, 0.5, Z, 2.55, 0.28, { curva: 'bate' }), MIRA(2, 0.3, Z, 2.35)],
      atores: [...ESTUDIO(), PENDE(-0.8), PENDE(0.75), PENDE(2.75), ...APARELHO(), SOMBRA([{ em: 0, x: TODA }]),
        P(6, [{ em: 0, x: TODA, y: CHAO, z: Z, alto: ALTO }, { em: 0.7 }, { em: 0.95, x: TODA - 0.05, giro: -0.05 }], { pe, quando: [0, 1], respira: VIVA }), P(9, [{ em: 1, x: TODA, y: CHAO, z: Z, alto: ALTO * 0.96 }, { em: 1.1, alto: ALTO * 1.03, curva: 'bate' }], { pe, quando: [1, 1.35] }), P(10, [{ em: 1.35, x: TODA, y: CHAO, z: Z, alto: ALTO, giro: 0.05 }, { em: 1.8, giro: 0 }], { pe, quando: [1.35, FIM], respira: VIVA }),
        ...TENSO(0, 1), E(0, [{ em: 0, x: NO[0], y: NO[1], z: Z, alto: 0.72 }], { quando: [0, 1], sacode: 0.006 }),
        // A mola recolhe, passa do ponto e ela vai embora.
        ...[0, 1, 2, 3].map((i) => MOLA([[1 + i * 0.05, [NO[0] + 0.25 + i * 0.4, NO[1]], POSTE], [1.05 + i * 0.05, [NO[0] + 0.55 + i * 0.36, NO[1]], POSTE]], { quando: [1 + i * 0.05, 1.05 + i * 0.05] })), MOLA([[1.2, [POSTE[0], POSTE[1]], [POSTE[0] + 0.16, POSTE[1] + 0.1]]], { quando: [1.2, FIM], balanca: { quanto: 0.02, ritmo: 0.03, giro: 0.5 } }),
        E(0, [{ em: 1, x: NO[0], y: NO[1], z: Z, alto: 0.72 }, { em: 1.3, x: 4.6, y: -0.35, giro: 5, curva: 'acelera' }], { quando: [1, 1.3] }),
        TIRA([[1, [DEDO[0] + 0.2, -0.2], [NO[0], -0.2]], [1.25, [2.6, -0.5], [4.2, -0.3]]], { quando: [1, 1.25] }),
        ...[0, 1, 2].map((i) => poeira(1.02 + i * 0.07, 1.3 + i * 0.55, -0.02 - i * 0.04, 1.46, 0.36)), LUZ(0xfff0b0, [{ em: 1, x: NO[0], y: -0.2, z: Z + 0.03, alto: 0.3 }, { em: 1.1, alto: 1.4, curva: 'bate' }, { em: 1.4, alfa: 0 }], { quando: [1, 1.4] }),
        PA('TÓIM!', 1, 0.4, -0.62, 1.42, 0.62, -0.06, 0.98),
        BICHINHO([{ em: 0, x: 1.75, y: -0.6, z: 2, alto: 0.42 }, { em: 1.05 }, { em: 1.35, x: 2.6, giro: 2, curva: 'bate' }, { em: 2, x: 2.7, giro: 6.28 }]), LENTE(12, 1.5, -0.78, 0.2, 0.5), LENTE(1, -0.95, 0.52, 0.35, 0.52), LENTE(0, 1.5, 0.52, 0.25, 0.36)], mundo: { campos: PO },
    }),
    // De frente para a parede: vem da lente, abre os bracos, bate, gruda... e a parede cede.
    TOMADA(2.9, {
      tremor: [1, 5], congela: [0.75, 0.4], silencio: [1.25, 0.6], sons: [[0.05, 'vento'], [0.75, 'explode'], [0.77, 'pancada'], [1.95, 'tijolo'], [1.97, 'pisao'], [2.45, 'queda']],
      camera: [MIRA(0, 0.05, FUNDO, 2.35, 0.27), MIRA(0.72, 0, FUNDO, 2.1, 0.28), MIRA(0.9, 0, FUNDO, 1.9, 0.29, { curva: 'bate' }), MIRA(1.9, 0.04, FUNDO, 1.72, 0.31), MIRA(2.15, 0, FUNDO, 2.15, 0.28, { curva: 'bate' }), MIRA(2.9, -0.05, FUNDO, 2.25, 0.27)],
      atores: [...PAREDE(1.95), QUADRO([{ em: 0.75 }, { em: 0.85, giro: 0.5, curva: 'bate' }, { em: 1.05, giro: 0.2 }, { em: 1.3, giro: TORTO }, { em: 1.95 }, { em: 2.05, giro: 0.5, curva: 'bate' }, { em: 2.3, giro: TORTO }]),
        E(0, [{ em: 0, x: 0.42, y: -0.1, z: 0.85, alto: 0.72 }, { em: 0.5, x: 0.08, y: -0.4, z: 2.35, giro: 9.4, curva: 'reta' }], { quando: [0, 0.5] }), E(1, [{ em: 0.5, x: 0.08, y: -0.4, z: 2.35, alto: 0.8, giro: -0.5 }, { em: 0.75, x: 0, y: FURO_Y, z: FUNDO - 0.03, alto: 1.077, giro: 0, curva: 'acelera' }], { quando: [0.5, 0.75] }),
        C(14, [{ em: 0.75, x: 0, y: FURO_Y, z: FUNDO - 0.01, alto: 0.8 }, { em: 0.85, alto: 1.45, curva: 'bate' }, { em: 1.4 }, { em: 1.9, alto: 1.7 }], { quando: [0.75, 1.95] }),
        E(1, [{ em: 0.75, x: 0, y: FURO_Y, z: FUNDO - 0.03, alto: 1.2 }, { em: 0.87, alto: 1.04, curva: 'bate' }, { em: 1, alto: 1.077 }, { em: 1.5 }, { em: 1.6, y: FURO_Y + 0.015, curva: 'bate' }, { em: 1.95 }], { quando: [0.75, 1.95] }),
        E(1, [{ em: 1.95, x: 0, y: FURO_Y, z: FUNDO + 0.02, alto: 1.077 }, { em: 2.35, x: 0.08, y: -0.5, z: 4.2, giro: 0.5, curva: 'bate' }, { em: 2.6, y: -0.15, z: 4.5, giro: 1.4, curva: 'acelera' }], { quando: [1.95, 2.5] }), poeira(2.48, 0.02, 0.02, 4.45, 0.6), { ...MACARRAO(), quando: [2.5, FIM] },
        estouro(0.75, 0, FURO_Y, FUNDO - 0.04, 2.6), PA('PÁÁÁ!', 0.75, 0.84, -0.53, 2.7, 0.32, 0.08, 1),
        C(15, [{ em: 1.95, x: 0, y: FURO_Y, z: FUNDO - 0.06, alto: 0.8 }, { em: 2.35, z: 2.35, alto: 1.7, curva: 'bate' }, { em: 2.6, y: -0.2, alfa: 0, curva: 'acelera' }], { quando: [1.95, 2.6] }), ...TIJOLOS.map(([x, y, ate, z], i) => TIJOLO(1.95 + (i % 3) * 0.03, x, y, ate, z, i)),
        C(4, [{ em: 2.2, x: 0.05, y: CHAO + 0.05, z: 2.72, alto: 0.3 }, { em: 2.4, alto: 0.7, curva: 'bate' }], { pe, quando: [2.2, FIM] }), poeira(1.97, -0.5, CHAO + 0.03, 2.6, 0.7), poeira(2, 0.55, CHAO + 0.03, 2.55, 0.75), poeira(2.2, 0, CHAO + 0.03, 2.5, 0.8), LUZ(0xfff0c0, [{ em: 1.95, x: 0, y: FURO_Y, z: FUNDO - 0.02, alto: 0.6, alfa: 0.5 }, { em: 2.1, alto: 2, curva: 'bate' }, { em: 2.9, alfa: 0.4 }], { quando: [1.95, FIM] }),
        PA('CRÁÁÁS!', 2.05, 0.66, -0.52, 2.3, 0.24, 0.06, 0.85), LENTE(12, -0.85, -0.62, 1.55, 0.5), LENTE(1, 1, 0.42, 1.7, 0.5)], mundo: { campos: PO },
    }),
    // A poeira baixa. O problema, claramente, e o quadro.
    TOMADA(2.8, {
      sons: [[0.3, 'passinhos'], [1.75, 'tapinha'], [2.45, 'pancada']],
      camera: [MIRA(0, 0.1, FUNDO, 2.25, 0.27), MIRA(1.4, -0.25, FUNDO, 2.05, 0.27), MIRA(3, -0.4, FUNDO, 1.9, 0.27)],
      atores: [...PAREDE(0), LUZ(0xfff0c0, [{ em: 0, x: 0, y: FURO_Y, z: FUNDO - 0.02, alto: 1.8, alfa: 0.4 }]), MACARRAO(), ...ENTULHO(), QUADRO([{ em: 1.75 }, { em: 1.95, giro: -0.06, curva: 'bate' }, { em: 2.15, giro: 0 }], TORTO),
        SOMBRA([{ em: 0, x: -2.2, z: 2.74 }, { em: 1.3, x: -1.27, curva: 'reta' }]), P(11, [{ em: 0, x: -2.2, y: CHAO, z: 2.72, alto: ALTO }, { em: 1.3, x: -1.27, curva: 'reta' }], { pe, quando: [0, 1.3], balanca: { quanto: 0.012, ritmo: 0.016 } }),
        P(12, [{ em: 1.3, x: -1.27, y: CHAO, z: 2.72, alto: ALTO * 0.95 }, { em: 1.5, alto: ALTO * 1.02, curva: 'bate' }, { em: 1.7, alto: ALTO }, { em: 1.78, x: -1.24 }], { pe, quando: [1.3, 2.3] }), P(0, [{ em: 2.3, x: -1.27, y: CHAO, z: 2.72, alto: ALTO }], { pe, quando: [2.3, FIM], respira: VIVA }),
        poeira(-0.7, -0.45, CHAO + 0.03, 2.5, 0.75), poeira(-0.65, 0.5, CHAO + 0.03, 2.5, 0.8), C(5, [{ em: 2, x: 0.28, y: -0.78, z: 2.9, alto: 0.2 }, { em: 2.45, y: CHAO - 0.2, giro: 2, curva: 'acelera' }, { em: 2.58, x: 0.36, y: 0.1, giro: 3, curva: 'bate' }, { em: 2.75, x: 0.42, y: CHAO - 0.08, giro: 4, curva: 'acelera' }], { quando: [2, FIM] }), poeira(2.45, 0.28, CHAO - 0.05, 2.65, 0.3),
        BICHINHO([{ em: 0, x: 1.3, y: -0.9, z: 2.6, alto: 0.4 }, { em: 3, x: 0.85, y: -0.85 }]), LENTE(12, 0.72, -0.62, 1.55, 0.5), LENTE(1, 0.85, 0.42, 1.7, 0.5)], mundo: { campos: [{ quantos: 70, cor: 0xffe8f0, tam: 0.006, z: [0.9, 2.9], anda: [0.03, 0.05], alfa: 0.6 }] },
    }),
    // Tudo anotado.
    TOMADA(2.8, {
      escuro: [0, 400], sons: [[0.25, 'papel'], [1.9, 'queda']],
      camera: [MIRA(0, 0, FUNDO, 1.95, 0.27), MIRA(2.8, 0.05, FUNDO, 1.75, 0.28)],
      atores: [...PAREDE(0), LUZ(0xfff0c0, [{ em: 0, x: 0, y: FURO_Y, z: FUNDO - 0.02, alto: 1.8, alfa: 0.4 }]), QUADRO(), ...ENTULHO(),
        MACARRAO([{ em: 1.6 }, { em: 1.75, giro: -0.1 }, { em: 2, giro: 1.45, y: 0.1, curva: 'acelera' }]), poeira(1.95, 0.25, 0.04, 4.45, 0.4),
        P(13, [{ em: 0, x: -0.42, y: 0.27, z: 2, alto: 0.74 }, { em: 0.3 }, { em: 0.45, giro: 0.02 }], { pe, quando: [0, 1.7], respira: VIVA }), P(14, [{ em: 1.7, x: -0.42, y: 0.29, z: 2, alto: 0.7 }, { em: 1.85, alto: 0.75, curva: 'bate' }], { pe, quando: [1.7, FIM], respira: VIVA }),
        BICHINHO([{ em: 0, x: 0.9, y: -0.8, z: 2.6, alto: 0.4 }]), LENTE(1, 0.68, 0.34, 1.85, 0.36), LENTE(12, 0.62, -0.46, 1.8, 0.32)], mundo: { campos: [{ quantos: 50, cor: 0xffe8f0, tam: 0.005, z: [0.9, 2.9], anda: [0.03, 0.05], alfa: 0.6 }] },
      nome: PAPARELI, falaEm: 0.4, texto: 'SEMANA QUE VEM TEM MAIS.', textoEm: { tam: 36 },
    }),
  ],
};
