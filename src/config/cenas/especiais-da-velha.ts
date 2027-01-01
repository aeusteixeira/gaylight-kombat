import type { Musica } from '../../som/musicas';
import type { Som } from '../../som/som';
import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** Os tres especiais da Velha em cinema: TA FRAQUINHO (50), NINJA DE BOTECO (100) e SO MAIS UMA PARTIDA (supremo).
 *  Aqui todo tempo e em SEGUNDOS dentro do plano (camera, `em`, `quando`, sons): TOMADA converte para fracao.
 *  Regra de leitura: cada acao dura pelo menos meio segundo, e cada pancada fica quase um segundo na tela.
 *  A imagem vai de y = -0.43 a 0.33 (altura de tela, a distancia 1): embaixo fica a faixa da legenda.
 *  As trilhas (musica-rodando, musica-fogo, musica-partida) seguem estes tempos: mexeu na duracao, mexe nelas. */

type Tomada = Omit<Plano, 'dura' | 'camadas' | 'sons' | 'falaEm' | 'falaAte' | 'silencio' | 'congela'> & {
  camera: Chave[]; atores: Ator[]; mundo?: Partial<Mundo>;
  sons?: [seg: number, som: Som][]; falaEm?: number; falaAte?: number; silencio?: [number, number]; congela?: [em: number, dura: number];
};
export const TOMADA = (seg: number, { camera, atores, mundo, sons, falaEm, falaAte, silencio, congela, ...resto }: Tomada): Plano => {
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
export const CINE = (id: string, musica: Musica, contorno: string, planos: Plano[]): Cena => ({ id, faixa: 52, rodape: 124, baixo: true, vinheta: 0.85, musica, texto: { cor: '#fff2c8', contorno }, planos });

export const pe = true;
export const FIM = 99; // `quando` ate o fim do plano
export const VELHA = { texto: 'A VELHA', cor: 0xb02a6a };
export const CHAO = 0.4;
/** Camera a distancia `d` de quem esta em z, com o pe dela em `py` da tela. */
export const MIRA = (em: number, x: number, z: number, d: number, py = 0.28, mais: Partial<Chave> = {}, chao = CHAO): Chave => ({ em, x, y: chao - py * d, z: z - d, ...mais });
export const casa = (folha: string) => (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: [folha, n], chaves, ...mais });
/** pecas/vcenas.png: 0 jogando na cadeira, 1 busto com fone, 2 busto falando no fone, 3 perfil soltando fumaca, 4 tossindo, 5 braco virando monstro, 6 tonta, 7 virando o copinho, 8 em pe com copo,
 *  9 busto copo vazio, 10 busto isqueiro falhando, 11 no banquinho esticando o cigarro, 12 bochecha cheia, 13 perfil soprando, 14 batendo a cinza, 15 busto tendo ideia. */
const V = casa('vcenas');
/** pecas/vcoisas.png: 7 copinho, 9 garrafa, 10 garrafa explodindo, 11 engradado, 12 cinzeiro, 13 espuma, 14 vitrola, 15 cachorro escorregando. */
const C = casa('vcoisas');
/** pecas/vmonstro.png, o monstro: 0 rugindo, 1 e 2 correndo para a camera, 3 bote de lado, 4 patada, 5 no armario, 6 sacudindo o armario, 7 despejando no copo, 8 cara, 9 bebendo, 10 careta, 11 cuspindo fogo,
 *  12 se desmontando, 13 oculos em brasa na fumaca, 14 armario com fumaca e brasa, 15 braco de garrafas. */
const D = casa('vmonstro');
/** pecas/vlugar.png: 0 arvore, 1 arvore com cara, 2 boteco, 3 lua, 4 chopeira, 5 chopeira explodindo, 6 armario fechado, 7 armario aberto, 8 porta voando, 9 varal, 10 tabuas, 12 lua rachada,
 *  14 monitor, 15 relogio 5h, 16 relogio 12h, 17 sol dormindo, 18 sol tossindo, 19 sol apagado, 20 sol ofendido, 21 banquinho, 22 mesinha, 23 balcao, 24 caixa d'agua, 25 poste torto. */
const L = casa('vlugar');
/** assets/cenas/susto/<id>.png: 0 correndo para a camera, 1 pendurada no varal, 2 na cadeira, 3 chamuscada. */
const SUSTO = casa('susto/{ela}');
/** assets/cenas/arrasto/<id>.png: 1 arrastada, 2 batida de frente, 3 voando. */
const VOA = casa('arrasto/{ela}');
export const ELA = (pose: 'parada' | 'apanha', chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ pose, pe, chaves, respira: { quanto: 0.012, ritmo: 0.006 }, ...(pose === 'apanha' ? { quadro: 0 } : {}), ...mais });
export const VIVA = { quanto: 0.014, ritmo: 0.0045 }; // folego
export const LUZ = (cor: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ luz: cor, chaves, ...mais });
/** O clarao da pancada fica atras de quem apanha, para ela nunca sumir. */
export const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ peca: ['sinuca', 4], chaves: [{ em, x, y, z: z + 0.04, alto: alto * 0.3 }, { em: em + 0.1, alto, curva: 'bate' }, { em: em + 0.25 }, { em: em + 0.5, alto: alto * 1.08, alfa: 0 }], quando: [em, em + 0.5] });
export const poeira = (em: number, x: number, y: number, z: number, alto: number, giro = 0): Ator => ({ peca: ['pangare2', 15], pe, chaves: [{ em, x, y, z, giro, alto: alto * 0.3 }, { em: em + 0.3, alto, curva: 'bate' }, { em: em + 1.1, alto: alto * 1.2, alfa: 0 }], quando: [em, em + 1.1] });
export const SOMBRA = (x: number, z: number, alto = 0.1, y = CHAO, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0, x, y, z: z + 0.02, alto }], ...mais });
/** Letra que bate na tela junto com a pancada e fica tempo de ler. */
export const PA = (texto: string, em: number, x: number, y: number, z: number, alto: number, giro = 0, dura = 0.85, cor = '#fff2a0'): Ator => ({ recado: { texto, cor, meio: true, contorno: '#1a0a26' }, quando: [em, em + dura], chaves: [{ em, x, y, z, alto: alto * 1.35, giro }, { em: em + 0.12, alto, curva: 'bate' }, { em: em + dura - 0.15 }, { em: em + dura, alfa: 0 }] });
/** Uma baforada (pecas/fumo.png): nasce pequena, cresce enquanto anda e se desmancha. */
const FUMO = (em: number, dura: number, x: number, y: number, z: number, alto: number, [dx, dy]: [number, number] = [0, -0.12], mais: Partial<Ator> = {}, curva: Chave['curva'] = 'reta'): Ator => {
  const n = Math.round((em * 37 + x * 91 + y * 53 + z * 17) * 10); // cada uma virada de um jeito, sempre igual
  return { peca: ['fumo', 0], vira: n % 2 !== 0, anima: { casas: Array.from({ length: 16 }, (_, i) => i), ms: 1, uma: true }, quando: [em, em + dura], chaves: [{ em, x, y, z, alto: alto * 0.7, giro: n % 6 }, { em: em + dura, x: x + dx, y: y + dy, alto: alto * 1.25, giro: (n % 6) + (n % 4 < 2 ? 0.7 : -0.7), curva }], ...mais };
};
/** Varias baforadas seguidas do mesmo ponto. */
const SOPRO = (de: number, ate: number, quantas: number, x: number, y: number, z: number, alto: number, vai: [number, number], dura = 1.1, mais: Partial<Ator> = {}): Ator[] => Array.from({ length: quantas }, (_, i) => {
  const s = ((i * 61) % 17) / 17 - 0.5;
  return FUMO(de + ((ate - de) * i) / quantas, dura * (0.85 + s * 0.3), x + s * alto * 0.2, y + (((i * 37) % 13) / 13 - 0.5) * alto * 0.35, z + s * 0.12, alto * (0.85 + (i % 3) * 0.2), [vai[0] * (1 + s * 0.5), vai[1] + s * alto * 0.7], mais);
});
/** Fumaca que estoura para todo lado. */
const ESTOURO_DE_FUMO = (em: number, x: number, y: number, z: number, alto: number, quantas = 9, dura = 1.3, mais: Partial<Ator> = {}): Ator[] => Array.from({ length: quantas }, (_, i) => {
  const [g, r] = [i * 2.4, Math.sqrt((i + 0.5) / quantas)]; // espiral: enche o meio tambem
  return FUMO(em + r * 0.16, dura * (0.8 + r * 0.3), x + Math.cos(g) * r * alto * 0.15, y + Math.sin(g) * r * alto * 0.12, z + r * 0.05, alto * (0.72 - r * 0.26), [Math.cos(g) * r * alto * 0.55, Math.sin(g) * r * alto * 0.38 - alto * 0.12], mais, 'bate');
});

// ---------------------------------------------------------------- TA FRAQUINHO

/** pecas/vporre.png, a Velha servindo: 0 enche o copinho, 1 empurra pelo balcao, 2 queixo na mao, 3 curiosa, 4 lustra o copo, 5 abraca a garrafa, 6 e 7 andando com a garrafa,
 *  8 em pe no gargalo, 9 busto no gargalo, 10 provando, 11 pouco caso, 12 falando, 13 garrafa vazia, 14 e 15 em pe sem ligar. */
const B = casa('vporre');
/** pecas/vestrago.png: 0 prateleira cheia, 1 pela metade, 2 vazia, 3 desabada, 4 vitrola, 5 vitrola tombada, 6 torre de cadeiras, 7 cadeiras no chao, 8 mesa, 9 mesa quebrada, 10 a garrafa dela, 11 copinho fervendo,
 *  12 luminaria, 13 luminaria no chao, 14 cachorro com a tigela na cabeca, 15 poca com cacos. */
const E = casa('vestrago');
/** pecas/vfrente.png. Ja desfocados, para passar na lente: 0 luminaria, 1 garrafas, 2 cadeira, 3 banquinho, 4 vaso, 5 pote de ovo. Nitidos: 6 pilar, 7 bandeirinhas, 8 senhor do domino, 9 com susto, 10 escondido,
 *  11 engradados com rodo, 12 tabuas, 13 garrafas quebradas, 14 bandeirinhas arrebentadas, 15 televisao no chao. */
const F = casa('vfrente');
/** assets/cenas/porre/<id>.png: 0 virando o copinho, 1 busto pegando fogo por dentro, 8 o mesmo corado, 2 e 6 cambaleando, 3 abracando, 4 sentada olhando para cima, 5 levou a garrafada, 9 depois dela, 7 indo de costas. */
const PORRE = casa('porre/{ela}');
const ZB = 1.5; // onde a acao passa
const CANTO = 4.47; // meio da parede da janela
/** O bar por distancia: a rua la fora, as paredes, as bandeirinhas e o piso em tiras. */
const BOTECO = (parede = 'mapas/bar-longe'): Ator[] => [
  { imagem: 'pepe/ceu', junto: true, cobre: true, tinta: 0x4a5296, chaves: [{ em: 0, x: 0, y: -1, z: 7, alto: 8 }] },
  { imagem: 'pepe/predios', pe, repete: 3, tinta: 0x7078b0, chaves: [{ em: 0, x: 2.2, y: 0.55, z: 4.6, alto: 1.7 }] },
  { imagem: 'pepe/asfalto', repete: 3, tinta: 0x7078b0, chaves: [{ em: 0, x: 2, y: 0.72, z: 4.5, alto: 0.7 }] },
  { imagem: parede, chaves: [{ em: 0, x: 0, y: -0.205, z: 2.6, alto: 2.5 }] },
  { imagem: 'mapas/bar-longe', chaves: [{ em: 0, x: 8.93, y: -0.205, z: 2.6, alto: 2.5 }] },
  ...[-CANTO, CANTO].map((x): Ator => ({ imagem: 'velha/bar-canto', vira: x < 0, chaves: [{ em: 0, x, y: -0.52, z: 2.61, alto: 1.86 }] })),
  ...[-2.22, 2.22, 6.72].map((x) => F(6, [{ em: 0, x, y: CHAO + 0.02, z: 2.5, alto: 1.9 }], { pe })),
  ...[-1.26, 1.117, 3.28, 6].map((x) => LUZ(0xffb040, [{ em: 0, x, y: -1.05, z: 2.55, alto: 0.8, alfa: 0.5 }])),
  ...[2.59, 2.3, 2, 1.72, 1.48, 1.28, 1.1, 0.95].map((z, i): Ator => ({ imagem: 'velha/piso', repete: 2, chaves: [{ em: 0, x: 2 + i * 0.6, y: CHAO + 0.24, z, alto: 0.48 }] })),
];
const VENTINHO = { quanto: 0.008, ritmo: 0.0022, giro: 0.02 };
const FLAMULA = (x: number, y = -0.72, z = 2, alto = 0.95): Ator => F(7, [{ em: 0, x, y, z, alto }], { balanca: VENTINHO });
const PO: Mundo['campos'] = [{ quantos: 40, cor: 0xffd890, tam: 0.004, z: [0.7, 2.4], anda: [0.03, -0.02], alfa: 0.5 }];
/** O tampo do balcao, na frente de quem esta nele. */
const TAMPO = 0.13;
const BANCADA = (): Ator => ({ imagem: 'velha/bancada', repete: 1, chaves: [{ em: 0, x: 0.1, y: TAMPO + 0.32, z: 1.2, alto: 0.64 }] });
/** Coisa que passa colada na lente, mais escura que a cena. */
const COLADO = (n: number, x: number, y: number, z: number, alto: number, mais: Partial<Ator> = {}): Ator => F(n, [{ em: 0, x, y, z, alto }], { tinta: 0x6a5068, pe: y > 0, ...mais });
/** Luminaria pendurada perto da camera. */
const PENDENTE = (x: number, y: number, z = 0.8, alto = 0.5): Ator => COLADO(0, x, y, z, alto, { tinta: 0xb090a0, balanca: { quanto: 0, ritmo: 0.0016, giro: 0.05 } });
/** Senhor do domino, la atras: joga, se assusta e some debaixo da mesa. */
const SENHOR = (susto = FIM, some = FIM, x = 2.35): Ator[] => ([[8, 0, susto], [9, susto, some], [10, some, FIM]] as const).filter(([, a]) => a < FIM).map(([n, a, b]) => F(n, [{ em: a, x, y: CHAO + 0.01, z: 2.12, alto: n === 9 ? 0.84 : 0.7 }, { em: a + 0.15, alto: n === 9 ? 0.92 : 0.76, curva: 'bate' }], { pe, quando: [a, b], respira: VIVA }));
/** Garrafa que cai da prateleira girando e se espatifa no chao. */
const DESPENCA = (em: number, x: number, ate: number, de: number, z: number, dura = 0.55): Ator[] => [
  C(9, [{ em: em - dura, x, y: de, z, alto: 0.3 }, { em, x: ate, y: CHAO - 0.08, giro: ate > x ? 4.4 : -4.4, curva: 'acelera' }], { quando: [em - dura, em] }),
  C(10, [{ em, x: ate, y: CHAO - 0.1, z, alto: 0.2 }, { em: em + 0.12, alto: 0.52, curva: 'bate' }, { em: em + 0.45 }, { em: em + 0.75, alfa: 0 }], { quando: [em, em + 0.75] }),
];
/** Pedaco que voa da pancada, gira, quica e fica no chao. */
const VOA_LONGE = (peca: Ator, em: number, x: number, y: number, z: number, ate: number, alto: number, giro: number): Ator => ({ ...peca, quando: [em, FIM], chaves: [{ em, x, y, z, alto }, { em: em + 0.28, x: x + (ate - x) * 0.45, y: y - 0.32, giro: giro * 0.45, curva: 'bate' }, { em: em + 0.68, x: x + (ate - x) * 0.9, y: CHAO - alto * 0.3, giro: giro * 0.92, curva: 'acelera' }, { em: em + 0.8, y: CHAO - alto * 0.3 - 0.07, curva: 'bate' }, { em: em + 0.95, x: ate, y: CHAO - alto * 0.3, giro, curva: 'acelera' }] });
const CORACAO = (em: number, x: number, y: number, z: number, alto: number, lado: number): Ator => ({ imagem: 'pecas/coracao', quando: [em, em + 1.5], chaves: [{ em, x, y, z, alto: alto * 0.2 }, { em: em + 0.25, y: y - 0.08, alto, giro: lado * 0.2, curva: 'bate' }, { em: em + 1.5, x: x + lado * 0.14, y: y - 0.5, giro: -lado * 0.2, alfa: 0, curva: 'reta' }] });
const [MESA, TORRE_X, VITROLA, ESTANTE] = [1.6, 3.15, 4.6, 6.5]; // onde cada coisa fica, da esquerda para a direita
const TONTA = { quanto: 0, ritmo: 0.0065, giro: 0.09 };
/** O que ja ficou quebrado para tras. */
const RASTRO = (): Ator[] => [E(9, [{ em: 0, x: MESA + 0.1, y: CHAO + 0.02, z: 1.5, alto: 0.62 }], { pe }), E(7, [{ em: 0, x: TORRE_X + 0.3, y: CHAO + 0.02, z: 1.55, alto: 0.7 }], { pe })];
const ALTO = 0.94; // altura da casa de porre/: a pessoa ocupa 9/10 dela, e a Pepe ela inteira
export const TA_RODANDO = CINE('ta-rodando', 'musica-rodando', '#3a0a2a', [
  // O convite: enche o copinho e empurra pelo balcao. A camera chega e vai atras do copo.
  TOMADA(4.3, {
    escuro: [450, 0], sons: [[0.5, 'agua'], [2.05, 'copo'], [2.45, 'rola'], [3.1, 'copo']],
    camera: [{ em: 0, x: -0.8, y: -0.1, z: -0.85 }, { em: 1.6, x: -0.42, y: 0, z: 0.16 }, { em: 2.4, x: -0.34, z: 0.2 }, { em: 3.15, x: 0.24, y: 0, z: 0.12, curva: 'bate' }, { em: 4.3, x: 0.44, y: 0.01, z: 0.24 }],
    atores: [...BOTECO(), FLAMULA(-0.9), FLAMULA(1.1, -0.68), ...SENHOR(FIM, FIM, 1.75), BANCADA(),
      B(0, [{ em: 0, x: -0.5, y: 0.142, z: 1.21, alto: 0.54 }, { em: 1.7 }, { em: 2.05, giro: -0.05 }], { pe, quando: [0, 2.05], respira: VIVA }),
      B(1, [{ em: 2.05, x: -0.66, y: 0.24, z: 1.35, alto: 0.64, giro: -0.08 }, { em: 2.4 }, { em: 2.55, x: -0.5, giro: 0.05, curva: 'bate' }, { em: 3.3, giro: 0 }], { pe, quando: [2.05, 3.6] }),
      B(2, [{ em: 3.6, x: -0.52, y: 0.26, z: 1.35, alto: 0.6 }, { em: 3.8, alto: 0.63, curva: 'bate' }], { pe, quando: [3.6, FIM], respira: VIVA }),
      ELA('parada', [{ em: 0, x: 0.82, y: 0.52, z: 1.35, alto: 0.86 }], { vira: true }),
      E(10, [{ em: 2.05, x: -0.98, y: 0.2, z: 1.18, alto: 0.3 }], { pe, quando: [2.05, FIM] }), C(12, [{ em: 0, x: -1.25, y: 0.22, z: 1.17, alto: 0.17 }], { pe }),
      E(11, [{ em: 2.05, x: -0.3, y: 0.25, z: 1.16, alto: 0.27 }, { em: 2.45 }, { em: 3.1, x: 0.56, curva: 'bate' }, { em: 3.18, giro: 0.12, curva: 'bate' }, { em: 3.4, giro: 0 }], { pe, quando: [2.05, FIM] }),
      LUZ(0xffa030, [{ em: 2.05, x: -0.3, y: 0.12, z: 1.17, alto: 0.3 }, { em: 2.45 }, { em: 3.1, x: 0.56, curva: 'bate' }, { em: 3.7, alto: 0.42 }], { quando: [2.05, FIM] }),
      PENDENTE(-1.3, -0.44), COLADO(1, -1.02, 0.45, 0.72, 0.5), COLADO(5, 0.98, 0.42, 0.74, 0.42)], mundo: { campos: PO },
    nome: VELHA, falaEm: 2.4, texto: 'PROVA.', textoEm: { tam: 36 },
  }),
  // Vira de uma vez.
  TOMADA(1.9, {
    sons: [[0.55, 'gole'], [1.55, 'copo']],
    camera: [{ em: 0, x: 0.36, y: 0, z: 0.26 }, { em: 1.9, x: 0.74, y: -0.03, z: 0.42 }],
    atores: [...BOTECO(), FLAMULA(1.3, -0.68), ...SENHOR(FIM, FIM, 1.75), BANCADA(),
      ELA('parada', [{ em: 0, x: 0.82, y: 0.52, z: 1.35, alto: 0.86 }], { vira: true, quando: [0, 0.35] }), E(11, [{ em: 0, x: 0.56, y: 0.25, z: 1.16, alto: 0.27 }], { pe, quando: [0, 0.35] }),
      PORRE(0, [{ em: 0.35, x: 0.82, y: 0.52, z: 1.35, alto: ALTO, giro: -0.1 }, { em: 0.6, giro: 0.06, curva: 'bate' }, { em: 1.1, giro: 0.14 }, { em: 1.55 }, { em: 1.75, giro: 0, curva: 'bate' }], { pe, quando: [0.35, FIM] }),
      B(2, [{ em: 0, x: -0.4, y: 0.26, z: 1.36, alto: 0.63 }], { pe, respira: VIVA }), COLADO(1, 0.1, 0.42, 0.8, 0.42), COLADO(5, 1.2, 0.4, 0.84, 0.4)], mundo: { campos: PO },
  }),
  // Um segundo de nada. Ai o rosto cora e sai vapor pelas orelhas.
  TOMADA(3.1, {
    silencio: [0.05, 1.2], tremor: [0, 4], sons: [[1.3, 'fogo'], [1.42, 'bafo'], [2.2, 'baforada']],
    camera: [{ em: 0, x: 0.12, y: -0.04, z: -0.12 }, { em: 1.2, x: 0, z: 0.14, curva: 'reta' }, { em: 1.42, x: 0.02, z: -0.2, curva: 'bate' }, { em: 3.1, x: -0.1, z: -0.06 }],
    atores: [...BOTECO(), FLAMULA(0.2, -0.62), BANCADA(),
      { peca: ['caretas/{ela}', 4], pe, quando: [0, 1.25], respira: VIVA, vira: true, chaves: [{ em: 0, x: 0, y: 0.3, z: 1.22, alto: 0.66 }, { em: 1.05 }, { em: 1.25, alto: 0.6 }] },
      LUZ(0xff5a3a, [{ em: 1.25, x: 0, y: -0.02, z: 1.4, alto: 0.4 }, { em: 1.6, alto: 1.5, curva: 'bate' }], { quando: [1.25, FIM] }),
      PORRE(1, [{ em: 1.25, x: 0, y: 0.3, z: 1.22, alto: 0.58 }, { em: 1.38, alto: 0.74, curva: 'bate' }, { em: 1.5, alto: 0.7 }], { pe, quando: [1.25, 1.5] }), PORRE(8, [{ em: 1.5, x: 0, y: 0.3, z: 1.22, alto: 0.7 }], { pe, quando: [1.5, FIM], sacode: 0.007 }),
      ...[-1, 1].flatMap((lado) => SOPRO(1.42, 2.9, 15, lado * 0.23, -0.04, 1.24, 0.17, [lado * 0.62, -0.16], 0.85, { tinta: 0xfff0f0 })),
      B(2, [{ em: 0, x: -0.95, y: 0.28, z: 1.75, alto: 0.66 }], { pe, quando: [0, 1.75], respira: VIVA }), B(3, [{ em: 1.75, x: -0.95, y: 0.28, z: 1.75, alto: 0.62 }, { em: 1.9, alto: 0.68, curva: 'bate' }], { pe, quando: [1.75, FIM], respira: VIVA }),
      C(7, [{ em: 0, x: 0.42, y: 0.25, z: 1.16, alto: 0.27 }], { pe }), COLADO(1, 0.6, 0.36, 0.62, 0.36), COLADO(5, -0.52, 0.36, 0.64, 0.32)], mundo: { campos: PO },
  }),
  // Sai pelo bar quebrando tudo: mesa, senhor do domino, torre de cadeiras.
  TOMADA(5, {
    tremor: [0, 2], sons: [[0.3, 'passinhos'], [1.5, 'pancada'], [1.55, 'quebra'], [3.4, 'derrapa'], [4, 'cadeiras'], [4.05, 'pancada']],
    camera: [MIRA(0, 0.35, ZB, 1.75), MIRA(1.45, 1.5, ZB, 1.7), MIRA(1.75, 1.6, ZB, 1.62, 0.28, { curva: 'bate' }), MIRA(3.4, 2.95, ZB, 1.75), MIRA(4, 3.2, ZB, 1.85), MIRA(5, 4.15, ZB, 1.7)],
    atores: [...BOTECO(), FLAMULA(1.1), FLAMULA(3.3, -0.7), ...SENHOR(1.5, 2.15),
      SOMBRA(0, ZB, 0.1, CHAO, { chaves: [{ em: 0, x: 0.05, y: CHAO, z: ZB + 0.02, alto: 0.1 }, { em: 1.45, x: 1.22 }, { em: 1.8, x: 1.3 }, { em: 3.35, x: 2.72 }, { em: 3.8, x: 2.85 }, { em: 5, x: 4.05 }] }),
      PORRE(2, [{ em: 0, x: 0.05, y: CHAO, z: ZB, alto: ALTO }, { em: 0.75, x: 0.6, z: ZB - 0.12 }, { em: 1.45, x: 1.22, z: ZB }, { em: 1.55, giro: 0.2, curva: 'bate' }, { em: 1.8, x: 1.3, giro: -0.1 }, { em: 2.6, x: 2.1, z: ZB - 0.14, giro: 0 }, { em: 3.35, x: 2.72, z: ZB }, { em: 3.45, giro: 0.16, curva: 'bate' }, { em: 3.8, x: 2.85, giro: 0 }, { em: 5, x: 4.05, z: ZB - 0.1 }], { pe, anima: { casas: [2, 6], ms: 430 }, balanca: TONTA }),
      E(8, [{ em: 0, x: MESA, y: CHAO + 0.01, z: ZB + 0.05, alto: 0.6 }, { em: 1.5 }, { em: 1.65, x: MESA + 0.1, giro: 0.5, curva: 'acelera' }], { pe, quando: [0, 1.65] }), E(9, [{ em: 1.65, x: MESA + 0.1, y: CHAO + 0.02, z: ZB + 0.05, alto: 0.5 }, { em: 1.8, alto: 0.62, curva: 'bate' }], { pe, quando: [1.65, FIM] }),
      estouro(1.5, 1.45, 0.02, ZB, 0.7), poeira(1.65, MESA + 0.15, CHAO + 0.02, ZB - 0.05, 0.4), PA('PÁ!', 1.5, 2.05, -0.36, 1.2, 0.27, 0.1),
      VOA_LONGE(C(7, []), 1.55, 1.5, -0.05, 1.42, 2.15, 0.13, 7), VOA_LONGE(C(9, []), 1.55, 1.65, -0.1, 1.5, 2.5, 0.24, 8), VOA_LONGE(C(7, []), 1.55, 1.45, -0.05, 1.36, 0.95, 0.13, -7),
      C(15, [{ em: 1.6, x: 1.95, y: CHAO + 0.01, z: 1.62, alto: 0.36 }, { em: 3.4, x: 5.4, curva: 'acelera' }], { pe, quando: [1.6, 3.4] }), C(5, [{ em: 0, x: 0.75, y: CHAO, z: 1.75, alto: 0.6 }], { pe }),
      E(6, [{ em: 0, x: TORRE_X, y: CHAO + 0.02, z: 1.58, alto: 1.02 }, { em: 3.4 }, { em: 3.55, giro: 0.14, curva: 'bate' }, { em: 3.72, giro: 0.08 }, { em: 4, x: TORRE_X + 0.12, giro: 1.2, curva: 'acelera' }], { pe, quando: [0, 4] }), E(7, [{ em: 4, x: TORRE_X + 0.3, y: CHAO + 0.02, z: 1.58, alto: 0.55 }, { em: 4.14, alto: 0.72, curva: 'bate' }], { pe, quando: [4, FIM] }),
      ...([[2.6, 0.3], [4.1, -5], [3.9, 6]] as const).map(([ate, g], i) => VOA_LONGE(C(5, []), 3.98, TORRE_X + 0.2, -0.05, 1.5 + i * 0.14, ate, 0.44, g)), poeira(4, TORRE_X + 0.1, CHAO + 0.02, 1.5, 0.5), poeira(4.05, TORRE_X + 0.75, CHAO + 0.02, 1.45, 0.42), PA('CATAPLOF!', 4, 3.75, -0.42, 1.2, 0.17, 0.06, 0.95),
      F(11, [{ em: 0, x: 0.1, y: CHAO + 0.01, z: 2.2, alto: 0.66 }], { pe }), COLADO(2, 1, 0.42, 0.72, 0.5), COLADO(3, 2.45, 0.42, 0.68, 0.42), COLADO(4, 3.75, 0.42, 0.72, 0.52), PENDENTE(0.75, -0.5)], mundo: { campos: PO },
  }),
  // Abraca a vitrola achando que e gente.
  TOMADA(2.9, {
    sons: [[0.35, 'tapinha'], [2.7, 'porta']],
    camera: [MIRA(0, 4, ZB, 1.75), MIRA(0.5, 4.3, ZB, 1.5), MIRA(2.9, 4.42, ZB, 1.25, 0.3)],
    atores: [...BOTECO(), FLAMULA(3.9, -0.68), LUZ(0xff5ab0, [{ em: 0, x: VITROLA, y: -0.05, z: 1.62, alto: 1.5 }, { em: 2, alto: 1.9 }]), ...RASTRO(), SOMBRA(VITROLA, 1.52, 0.13), SOMBRA(4.18, 1.44),
      E(4, [{ em: 0, x: VITROLA, y: CHAO + 0.01, z: 1.52, alto: 0.98 }, { em: 0.35 }, { em: 0.5, giro: 0.07, curva: 'bate' }, { em: 0.9, giro: 0 }, { em: 1.5, giro: 0.02 }, { em: 2.1, giro: -0.02 }, { em: 2.65, giro: 0.01 }, { em: 2.9, giro: -0.08 }], { pe }),
      PORRE(3, [{ em: 0, x: 3.65, y: CHAO + 0.01, z: 1.44, alto: ALTO }, { em: 0.35, x: 4.22, curva: 'acelera' }, { em: 0.9, giro: 0.03 }, { em: 1.5, giro: 0.05 }, { em: 2.1, giro: 0.01 }, { em: 2.7, giro: 0.05 }, { em: 2.9, giro: -0.02 }], { pe, respira: VIVA }),
      CORACAO(0.7, 4.3, -0.38, 1.4, 0.17, -1), CORACAO(1.3, 4.65, -0.42, 1.42, 0.13, 1), CORACAO(1.9, 4.2, -0.4, 1.38, 0.15, -1), E(14, [{ em: 0, x: 5.35, y: CHAO + 0.01, z: 1.75, alto: 0.4 }], { pe, respira: VIVA }), COLADO(4, 3.72, 0.42, 0.76, 0.42), COLADO(3, 5.05, 0.42, 0.72, 0.34)], mundo: { campos: [{ quantos: 40, cor: 0xffa0d8, tam: 0.006, z: [0.8, 2.2], anda: [0.02, -0.08], alfa: 0.7 }] },
    texto: '"AMIGA, EU TE AMO!"', falaEm: 0.8, textoEm: { tam: 34 },
  }),
  // A vitrola inclina, volta, e tomba em cima dela.
  TOMADA(2.6, {
    tremor: [0, 5], congela: [1.7, 0.4], sons: [[0.2, 'porta'], [1.05, 'grave'], [1.7, 'explode'], [1.72, 'quebra'], [2.45, 'puf']],
    camera: [MIRA(0, 4.45, ZB, 1.45, 0.3), MIRA(1.4, 4.35, ZB, 1.75, 0.27), MIRA(1.85, 4.2, ZB, 1.5, 0.25, { curva: 'bate' }), MIRA(2.6, 4.1, ZB, 1.35, 0.27)],
    atores: [...BOTECO(), FLAMULA(3.9, -0.68), LUZ(0xff5ab0, [{ em: 0, x: VITROLA, y: -0.05, z: 1.62, alto: 1.7 }, { em: 1.7 }, { em: 1.9, alto: 0.3, alfa: 0 }], { quando: [0, 1.9] }), ...RASTRO(), SOMBRA(VITROLA, 1.52, 0.13), SOMBRA(4.18, 1.44, 0.1, CHAO, { quando: [0, 1.7] }),
      E(4, [{ em: 0, x: VITROLA, y: CHAO + 0.01, z: 1.52, alto: 0.98, giro: -0.08 }, { em: 0.4, x: VITROLA - 0.05, giro: -0.22, curva: 'bate' }, { em: 0.8, giro: -0.1 }, { em: 1.2, giro: -0.3 }, { em: 1.4 }, { em: 1.7, x: VITROLA - 0.1, y: CHAO - 0.12, giro: -1.45, curva: 'acelera' }], { pe, quando: [0, 1.7] }),
      PORRE(3, [{ em: 0, x: 4.22, y: CHAO + 0.01, z: 1.44, alto: ALTO, giro: -0.02 }, { em: 0.4, x: 4.17, giro: -0.12, curva: 'bate' }, { em: 0.8, x: 4.2, giro: -0.02 }, { em: 1.2, x: 4.12, giro: -0.16 }, { em: 1.42 }, { em: 1.54, z: 1.56 }, { em: 1.7, alto: ALTO * 0.5, giro: -0.3, curva: 'acelera' }], { pe, quando: [0, 1.7] }),
      { esmagada: 0, pe, vira: true, quando: [1.7, 2.1], chaves: [{ em: 1.7, x: 3.95, y: CHAO + 0.02, z: 1.45, alto: 0.3 }, { em: 1.85, alto: 0.42, curva: 'bate' }] }, { esmagada: 1, pe, vira: true, quando: [2.1, FIM], sacode: 0.003, chaves: [{ em: 2.1, x: 3.95, y: CHAO + 0.02, z: 1.45, alto: 0.42 }] },
      E(5, [{ em: 1.7, x: 4.28, y: CHAO - 0.05, z: 1.52, alto: 0.98 }, { em: 1.82, y: CHAO - 0.14, giro: 0.05, curva: 'bate' }, { em: 1.98, y: CHAO - 0.05, giro: 0, curva: 'acelera' }, { em: 2.42 }, { em: 2.5, y: CHAO - 0.08, curva: 'bate' }, { em: 2.6, y: CHAO - 0.05 }], { pe, quando: [1.7, FIM], vira: true }),
      estouro(1.7, 4.15, 0, 1.6, 1.5), poeira(1.72, 3.5, CHAO + 0.02, 1.42, 0.42), poeira(1.72, 4.85, CHAO + 0.02, 1.42, 0.5), PA('PÁÁÁ!', 1.7, 4.6, -0.42, 1.4, 0.34, 0.08, 0.95), LUZ(0xffe060, [{ em: 2.42, x: 4.4, y: 0, z: 1.44, alto: 0.1 }, { em: 2.5, alto: 0.5, curva: 'bate' }, { em: 2.6, alfa: 0 }], { quando: [2.42, FIM] }),
      E(14, [{ em: 0, x: 5.35, y: CHAO + 0.01, z: 1.75, alto: 0.4 }], { pe, respira: VIVA }), COLADO(3, 5.1, 0.42, 0.74, 0.34), COLADO(4, 3.35, 0.42, 0.76, 0.4)], mundo: { campos: PO },
  }),
  // O choque joga ela de costas ate a prateleira.
  TOMADA(2.4, {
    tremor: [1, 3], sons: [[0.25, 'fogo'], [0.3, 'arremesso'], [0.65, 'passinhos'], [1.75, 'pancada'], [1.85, 'copos']],
    camera: [MIRA(0, 4.1, ZB, 1.35, 0.27), MIRA(0.25, 4.12, ZB, 1.38, 0.27), MIRA(0.42, 4.4, ZB, 1.68), MIRA(0.6, 4.7, ZB, 1.7), { ...MIRA(1.72, 6, ZB, 1.75), curva: 'reta' }, { em: 1.95, x: 6.12, curva: 'bate' }, MIRA(2.4, 6.2, ZB, 1.65)],
    atores: [...BOTECO(), FLAMULA(3.9, -0.68), FLAMULA(5.9, -0.7), ...RASTRO(), E(5, [{ em: 0, x: 4.28, y: CHAO - 0.05, z: 1.52, alto: 0.98 }, { em: 0.25 }, { em: 0.45, x: 4.2, y: CHAO + 0.02, curva: 'bate' }], { pe, vira: true }), { esmagada: 1, pe, vira: true, quando: [0, 0.27], sacode: 0.012, chaves: [{ em: 0, x: 3.95, y: CHAO + 0.02, z: 1.45, alto: 0.42 }] }, LUZ(0xffe060, [{ em: 0.05, x: 4.2, y: 0.15, z: 1.44, alto: 0.2 }, { em: 0.27, alto: 0.9, curva: 'bate' }, { em: 0.65, alfa: 0 }], { quando: [0.05, 0.65] }), poeira(0.27, 4.2, CHAO + 0.02, 1.42, 0.45), PA('BZZT!', 0.12, 3.8, -0.4, 1.4, 0.22, -0.08, 0.8, '#a8f0ff'),
      E(14, [{ em: 0, x: 5.35, y: CHAO + 0.01, z: 1.75, alto: 0.4 }], { pe, respira: VIVA }), SOMBRA(5, ZB, 0.1, CHAO, { quando: [0.55, FIM], chaves: [{ em: 0.55, x: 4.75, y: CHAO, z: ZB + 0.02, alto: 0.1 }, { em: 1.75, x: 6.2, curva: 'reta' }] }),
      PORRE(7, [{ em: 0.27, x: 4.05, y: CHAO, z: 1.44, alto: ALTO * 0.7, giro: -0.5 }, { em: 0.42, x: 4.5, y: CHAO - 0.05, alto: ALTO, giro: 0, curva: 'bate' }, { em: 0.57, x: 4.75, y: CHAO, curva: 'acelera' }, ...[0.72, 0.98, 1.24, 1.5].flatMap((em, i): Chave[] => [{ em, x: 5 + i * 0.32, y: CHAO - 0.05, giro: i % 2 ? 0.12 : -0.06, curva: 'reta' }, { em: em + 0.13, x: 5.13 + i * 0.32, y: CHAO, curva: 'reta' }]), { em: 1.75, x: 6.3, giro: 0.12, curva: 'reta' }, { em: 1.85, x: 6.22, giro: -0.04, curva: 'bate' }, { em: 2.4, y: CHAO + 0.06, giro: 0.05 }], { pe, quando: [0.27, FIM] }),
      E(0, [{ em: 0, x: ESTANTE, y: CHAO + 0.02, z: 1.68, alto: 1.35 }, { em: 1.75 }, { em: 1.85, giro: 0.07, curva: 'bate' }, { em: 2.02, giro: -0.05 }, { em: 2.2, giro: 0.03 }, { em: 2.4, giro: 0 }], { pe }), C(9, [{ em: 0, x: ESTANTE + 0.1, y: -0.4, z: 1.67, alto: 0.36 }, { em: 1.75 }, { em: 1.85, giro: 0.1, curva: 'bate' }, { em: 2.1, giro: -0.08 }, { em: 2.4, giro: 0 }], { pe }),
      estouro(1.75, 6.45, -0.1, 1.6, 0.95), PA('TUM!', 1.75, 5.75, -0.45, 1.45, 0.3, -0.08, 0.65), COLADO(3, 5, 0.42, 0.68, 0.42), COLADO(2, 5.75, 0.42, 0.74, 0.46), F(11, [{ em: 0, x: 7.45, y: CHAO + 0.01, z: 1.8, alto: 0.6 }], { pe })], mundo: { campos: PO },
  }),
  // As garrafas caem uma por uma em volta dela.
  TOMADA(2.8, {
    sons: [[0.6, 'quebra'], [1.15, 'quebra'], [1.7, 'quebra'], [1.78, 'quebra'], [2.2, 'quebra']],
    camera: [MIRA(0, 6.2, ZB, 1.8, 0.28), MIRA(1.2, 6.4, ZB, 1.52, 0.29), MIRA(2.8, 6.65, ZB, 1.72, 0.25)],
    atores: [...BOTECO(), FLAMULA(6, -0.7), SOMBRA(ESTANTE, 1.45, 0.14),
      E(0, [{ em: 0, x: ESTANTE, y: CHAO + 0.02, z: 1.68, alto: 1.35 }], { pe, quando: [0, 0.1], sacode: 0.006 }), E(1, [{ em: 0.1, x: ESTANTE, y: CHAO + 0.02, z: 1.68, alto: 1.35 }], { pe, quando: [0.1, 1.65], sacode: 0.006 }), E(2, [{ em: 1.65, x: ESTANTE, y: CHAO + 0.02, z: 1.68, alto: 1.35 }], { pe, quando: [1.65, FIM] }), C(9, [{ em: 0, x: ESTANTE + 0.1, y: -0.4, z: 1.67, alto: 0.36 }, { em: 1.65 }, { em: 1.75, y: -0.52, giro: 0.12, curva: 'bate' }, { em: 1.95, y: -0.435, giro: -0.08, curva: 'acelera' }, { em: 2.2, giro: 0 }], { pe }),
      PORRE(4, [{ em: 0, x: ESTANTE, y: CHAO + 0.02, z: 1.45, alto: 0.88 }, { em: 0.12, alto: 0.94, curva: 'bate' }, ...[0.6, 1.15, 1.7, 2.2].flatMap((em, i): Chave[] => [{ em, y: CHAO + 0.02, giro: 0 }, { em: em + 0.08, y: CHAO - 0.03, giro: i % 2 ? -0.05 : 0.05, curva: 'bate' }, { em: em + 0.25, y: CHAO + 0.02, giro: 0 }])], { pe }),
      ...DESPENCA(0.6, 6.15, 5.85, -0.5, 1.42), ...DESPENCA(1.15, 6.85, 7.15, -0.6, 1.4), ...DESPENCA(1.7, 6.2, 5.55, -0.35, 1.36), ...DESPENCA(1.78, 6.9, 7.4, -0.2, 1.5), ...DESPENCA(2.2, 6.75, 7, -0.75, 1.3),
      ...([[2.05, 5.98, 5.35, -0.5], [2.12, 6.15, 5.75, -0.2], [2.02, 6.3, 5.95, -0.55], [2.1, 7.05, 7.35, -0.5], [2.04, 6.95, 7.15, -0.15], [2.16, 7.1, 7.6, -0.3]] as const).flatMap(([em, x, ate, de], i) => DESPENCA(em, x, ate, de, 1.5 + (i % 3) * 0.04, em - 1.65)),
      ...([[0.7, 5.8], [1.25, 7.2], [1.8, 5.45]] as const).map(([em, x], i) => E(15, [{ em, x, y: CHAO + 0.05, z: 1.4 - i * 0.03, alto: 0.2 }, { em: em + 0.2, alto: 0.34, curva: 'bate' }], { pe, quando: [em, FIM] })), PA('CRÁS!', 0.6, 5.75, -0.2, 1.4, 0.17, -0.1, 0.6), PA('CRÁS!', 1.15, 7.2, -0.25, 1.4, 0.2, 0.1, 0.6), PA('CRÁS!', 1.72, 5.6, -0.35, 1.4, 0.24, -0.08, 0.7),
      F(11, [{ em: 0, x: 7.65, y: CHAO + 0.01, z: 1.8, alto: 0.6 }], { pe }), COLADO(2, 5.35, 0.42, 0.7, 0.48), COLADO(4, 7.5, 0.42, 0.74, 0.5)], mundo: { campos: PO },
  }),
  // Sobrou uma. Ela balanca na beira, para, e cai.
  TOMADA(1.9, {
    silencio: [0, 1.7], sons: [[1.72, 'vento']],
    camera: [{ em: 0, x: 6.3, y: -0.42, z: 0.2 }, { em: 1.6, x: 6.56, y: -0.54, z: 0.78 }, { em: 1.9, y: -0.5 }],
    atores: [...BOTECO(), FLAMULA(5.7, -0.85, 2.1), FLAMULA(7.5, -0.9, 2.15), LUZ(0xffc060, [{ em: 0, x: ESTANTE + 0.1, y: -0.85, z: 1.75, alto: 1 }]), E(2, [{ em: 0, x: ESTANTE, y: CHAO + 0.02, z: 1.68, alto: 1.35 }], { pe }),
      C(9, [{ em: 0, x: ESTANTE + 0.1, y: -0.435, z: 1.66, alto: 0.36 }, { em: 0.35 }, { em: 0.5, giro: 0.14 }, { em: 0.7, giro: -0.12 }, { em: 0.9, giro: 0.24 }, { em: 1.1, giro: -0.2 }, { em: 1.28, giro: 0.08 }, { em: 1.4, giro: 0 }, { em: 1.6 }, { em: 1.9, x: ESTANTE + 0.02, y: -0.3, z: 1.58, giro: -1.5, curva: 'acelera' }], { pe }),
      COLADO(0, 6.1, -0.62, 0.98, 0.3, { tinta: 0xb090a0, balanca: { quanto: 0, ritmo: 0.0016, giro: 0.05 } }), COLADO(1, 6.92, -0.22, 1.05, 0.3, { pe })], mundo: { campos: PO },
  }),
  // Na cabeca.
  TOMADA(2.1, {
    tremor: [0, 3], congela: [0.55, 0.45], sons: [[0.55, 'explode'], [0.57, 'quebra'], [1.3, 'copos']],
    camera: [MIRA(0, 6.45, 1.45, 1.15, 0.29), MIRA(0.5, 6.5, 1.45, 1.05, 0.28), MIRA(0.7, 6.55, 1.45, 1.3, 0.27, { curva: 'bate' }), MIRA(2.1, 6.68, 1.45, 1.6, 0.27)],
    atores: [...BOTECO(), FLAMULA(6, -0.7), E(2, [{ em: 0, x: ESTANTE, y: CHAO + 0.02, z: 1.68, alto: 1.35 }, { em: 0.55 }, { em: 0.65, giro: 0.03, curva: 'bate' }, { em: 0.9, giro: 0 }], { pe }), SOMBRA(ESTANTE, 1.45, 0.14),
      PORRE(4, [{ em: 0, x: ESTANTE, y: CHAO + 0.02, z: 1.45, alto: 0.94 }], { pe, quando: [0, 0.55], respira: VIVA }), C(9, [{ em: 0.15, x: ESTANTE + 0.02, y: -0.75, z: 1.44, alto: 0.34, giro: -1 }, { em: 0.55, x: ESTANTE - 0.03, y: -0.22, giro: -3, curva: 'acelera' }], { quando: [0.15, 0.55] }),
      PORRE(5, [{ em: 0.55, x: ESTANTE, y: CHAO + 0.02, z: 1.45, alto: 0.8 }, { em: 0.7, alto: 0.97, curva: 'bate' }, { em: 0.85, alto: 0.94 }], { pe, quando: [0.55, 0.95] }), PORRE(9, [{ em: 0.95, x: ESTANTE, y: CHAO + 0.02, z: 1.45, alto: 0.94 }], { pe, quando: [0.95, FIM], balanca: { quanto: 0, ritmo: 0.005, giro: 0.06 } }),
      estouro(0.55, ESTANTE, -0.2, 1.5, 1.35), C(10, [{ em: 0.55, x: ESTANTE, y: -0.28, z: 1.42, alto: 0.2 }, { em: 0.68, y: -0.36, alto: 0.6, curva: 'bate' }, { em: 1.1, y: -0.2, alfa: 0, curva: 'acelera' }], { quando: [0.55, 1.1] }), PA('PÁ!', 0.55, ESTANTE + 0.52, -0.3, 1.38, 0.3, 0.12, 1.1),
      E(15, [{ em: 0, x: 5.8, y: CHAO + 0.05, z: 1.4, alto: 0.34 }], { pe }), E(15, [{ em: 0, x: 7.2, y: CHAO + 0.05, z: 1.37, alto: 0.34 }], { pe, vira: true }), COLADO(2, 5.95, 0.42, 0.8, 0.36), COLADO(4, 7.3, 0.42, 0.78, 0.4)], mundo: { campos: PO },
  }),
  // O bar acabou. A Velha atravessa tudo com a garrafa e bebe o resto. A luminaria cai atras dela, e ela nem pisca.
  TOMADA(3.3, {
    escuro: [250, 0], sons: [[0.3, 'tapinha'], [1, 'tapinha'], [1.95, 'gole'], [2.6, 'quebra']],
    camera: [MIRA(0, -0.75, ZB, 2.05, 0.27), MIRA(1.5, -0.15, ZB, 1.75, 0.28), MIRA(3.3, 0.08, ZB, 1.45, 0.29)],
    atores: [...BOTECO('velha/bar-quebrado'), F(14, [{ em: 0, x: -1.75, y: -0.45, z: 2, alto: 1 }], { balanca: { quanto: 0, ritmo: 0.002, giro: 0.06 } }), E(5, [{ em: 0, x: -1.35, y: CHAO + 0.02, z: 1.85, alto: 0.95 }], { pe }), F(12, [{ em: 0, x: 0.55, y: CHAO + 0.02, z: 1.95, alto: 0.62 }], { pe }), E(3, [{ em: 0, x: 1.35, y: CHAO + 0.02, z: 1.75, alto: 0.95 }], { pe }),
      F(10, [{ em: 0, x: 1.9, y: CHAO + 0.01, z: 2.15, alto: 0.76 }], { pe, respira: VIVA }), E(9, [{ em: 0, x: -0.75, y: CHAO + 0.02, z: 1.62, alto: 0.6 }], { pe }), E(7, [{ em: 0, x: -2.1, y: CHAO + 0.02, z: 1.6, alto: 0.7 }], { pe }), F(15, [{ em: 0, x: 0.35, y: CHAO + 0.05, z: 1.3, alto: 0.34 }], { pe }), E(15, [{ em: 0, x: -0.45, y: CHAO + 0.05, z: 1.35, alto: 0.3 }], { pe }),
      SOMBRA(0.9, ZB, 0.13), PORRE(9, [{ em: 0, x: 0.92, y: CHAO + 0.02, z: ZB, alto: 0.94 }], { pe, balanca: { quanto: 0, ritmo: 0.004, giro: 0.06 } }), SOMBRA(0, ZB, 0.1, CHAO, { chaves: [{ em: 0, x: -1.75, y: CHAO, z: ZB + 0.02, alto: 0.1 }, { em: 1.55, x: -0.12, curva: 'reta' }] }),
      B(6, [{ em: 0, x: -1.75, y: CHAO, z: 1.46, alto: 0.9 }, { em: 1.55, x: -0.12, curva: 'reta' }], { pe, quando: [0, 1.55], anima: { casas: [6, 7], ms: 390 }, balanca: { quanto: 0.008, ritmo: 0.016 } }),
      B(14, [{ em: 1.55, x: -0.12, y: CHAO, z: 1.46, alto: 0.9 }], { pe, quando: [1.55, 1.85], respira: VIVA }), B(8, [{ em: 1.85, x: -0.12, y: CHAO, z: 1.46, alto: 0.9, giro: 0.05 }, { em: 2.05, giro: -0.05, curva: 'bate' }, { em: 3.2, giro: -0.09 }], { pe, quando: [1.85, FIM], respira: VIVA }),
      E(12, [{ em: 0, x: -0.72, y: -0.86, z: 2.2, alto: 0.6 }, { em: 2.05 }, { em: 2.17, giro: 0.15 }, { em: 2.3, giro: -0.1 }, { em: 2.6, x: -0.62, y: CHAO - 0.16, z: 1.7, giro: 0.3, curva: 'acelera' }], { quando: [0, 2.6] }), E(13, [{ em: 2.6, x: -0.62, y: CHAO + 0.04, z: 1.55, alto: 0.34 }, { em: 2.72, alto: 0.52, curva: 'bate' }], { pe, quando: [2.6, FIM] }), poeira(2.6, -0.62, CHAO + 0.03, 1.52, 0.35),
      COLADO(2, -0.95, 0.3, 0.7, 0.42, { pe: false, chaves: [{ em: 0, x: -0.95, y: 0.24, z: 0.7, alto: 0.42, giro: 1.9 }] }), COLADO(3, 0.6, 0.45, 0.66, 0.42)], mundo: { campos: [{ quantos: 60, cor: 0xc8b0a0, tam: 0.006, z: [0.7, 2.4], anda: [0.04, 0.05], alfa: 0.6 }] },
  }),
  // Faz pouco caso.
  TOMADA(2.8, {
    escuro: [0, 450], sons: [[0.1, 'copo'], [2, 'puf']],
    camera: [{ em: 0, x: 0.14, y: 0.04, z: -0.14 }, { em: 2.8, x: -0.1, y: 0.03, z: 0.06 }],
    atores: [...BOTECO('velha/bar-quebrado'), E(3, [{ em: 0, x: 1.1, y: CHAO + 0.02, z: 1.85, alto: 0.9 }], { pe }), F(14, [{ em: 0, x: -1.05, y: -0.3, z: 1.9, alto: 0.9 }], { balanca: { quanto: 0, ritmo: 0.002, giro: 0.06 } }),
      PORRE(9, [{ em: 0, x: 0.78, y: CHAO + 0.02, z: 1.6, alto: 0.94 }, { em: 2 }, { em: 2.08, y: CHAO - 0.05, curva: 'bate' }, { em: 2.25, y: CHAO + 0.02, curva: 'acelera' }], { pe, balanca: { quanto: 0, ritmo: 0.004, giro: 0.06 } }), PA('HIC!', 2, 0.8, -0.3, 1.4, 0.15, 0.1, 0.75),
      B(10, [{ em: 0, x: -0.14, y: 0.42, z: 1, alto: 0.72 }, { em: 0.3, giro: 0.02 }, { em: 0.6, giro: -0.02 }, { em: 0.85, giro: 0 }], { pe, quando: [0, 0.9], respira: VIVA }), B(11, [{ em: 0.9, x: -0.14, y: 0.42, z: 1, alto: 0.7 }, { em: 1.02, alto: 0.73, curva: 'bate' }], { pe, quando: [0.9, 1.15] }), B(12, [{ em: 1.15, x: -0.14, y: 0.42, z: 1, alto: 0.73 }], { pe, quando: [1.15, 1.8], respira: { quanto: 0.02, ritmo: 0.014 } }), B(11, [{ em: 1.8, x: -0.14, y: 0.42, z: 1, alto: 0.72 }], { pe, quando: [1.8, FIM], respira: VIVA }),
      COLADO(1, 0.62, 0.36, 0.6, 0.3), COLADO(0, -0.52, -0.33, 0.62, 0.3, { tinta: 0xb090a0, balanca: { quanto: 0, ritmo: 0.0016, giro: 0.05 } })], mundo: { campos: [{ quantos: 50, cor: 0xc8b0a0, tam: 0.005, z: [0.6, 2], anda: [0.03, 0.05], alfa: 0.6 }] },
    nome: VELHA, falaEm: 1.1, texto: 'TÁ FRAQUINHO.', textoEm: { tam: 36 },
  }),
]);

// ---------------------------------------------------------------- NINJA DE BOTECO

const CEU = (alturas: [em: number, altura: number][], tinta?: number): Ator => ({ imagem: 'pepe/ceu', junto: true, cobre: true, tinta, chaves: alturas.map(([em, a]) => ({ em, x: 0, y: -36 + a * 66, z: 30, alto: 104 })) });
const ESTRELAS: Mundo['campos'] = [{ quantos: 130, cor: 0xffffff, tam: 0.008, z: [2, 6], alfa: 0.9 }];
/** pecas/vninja.png, a Velha com o pano de prato na testa: 0 maos postas, 1 cachorro de sombra, 2 no nos dedos, 3 um dedo, 4 puxando o cigarro, 5 bochecha de balao, 6 soprando, 7 soco voando,
 *  8 chinelada para a esquerda, 9 caindo sentada, 10 sentada fumando, 11 gancho, 12 espiando do bueiro, 13 de tocaia, 14 descendo a garrafa, 15 pose com o caco. */
const N = casa('vninja');
/** pecas/vbeco.png: 0 a Velha em guarda, 1 olhando o caco, 2 falando, 3 tossindo, 4 garcom com a garrafa na bandeja, 5 bandeja vazia, 6 cachorro arrastado, 7 cachorro na lata, 8 lata, 9 lata caida, 10 tampa,
 *  11 sacos, 12 bueiro aberto, 13 fechado, 14 letreiro, 15 chapeu. */
const K = casa('vbeco');
/** assets/cenas/sumida/<id>.png: 0 tateando, 1 levou o soco, 2 levou a chinelada, 3 amassada, 4 levou o gancho, 5 busto desconfiado, 6 aliviado, 7 "ah, nao". */
const R = casa('sumida/{ela}');
const LARGO = 4.9; // largura de cada bloco de casas
const [BUEIRO, POSTE, LATAS] = [1.25, 2.3, 3.75]; // da esquerda para a direita, sempre no mesmo lugar
const FACHADA = (bar: boolean, x: number, vira = false): Ator => ({ imagem: bar ? 'velha/rua-bar' : 'velha/rua-casas', pe, vira, chaves: [{ em: 0, x, y: CHAO + 0.01, z: 2.6, alto: bar ? 1.994 : 1.876 }] });
/** A rua do bar por distancia: morro, casas de tras, fachadas, calcada e pedras em tiras. */
const BECO = (): Ator[] => [
  CEU([[0, 0.97]]), LUZ(0x8a7cff, [{ em: 0, x: 2.3, y: -3.35, z: 6.6, alto: 3 }]), L(3, [{ em: 0, x: 2.3, y: -3.35, z: 6.5, alto: 1.3 }]),
  { imagem: 'pepe/predios', pe, repete: 2, tinta: 0x343c78, chaves: [{ em: 0, x: 1.3, y: 0.4, z: 6, alto: 3 }] },
  { imagem: 'pepe/predios', pe, repete: 3, tinta: 0x5058a0, chaves: [{ em: 0, x: 0.4, y: 0.42, z: 3.9, alto: 2.35 }] },
  FACHADA(false, -LARGO, true), FACHADA(true, 0), FACHADA(false, LARGO), FACHADA(true, LARGO * 2, true),
  { imagem: 'velha/calcada', repete: 3, tinta: 0xc0b8e0, chaves: [{ em: 0, x: 0, y: CHAO + 0.09, z: 2.59, alto: 0.19 }] },
  ...[1.95, 1.62, 1.36, 1.14, 0.95, 0.8].map((z, i): Ator => ({ imagem: 'velha/pedras', repete: 3, ordem: z < 1 ? 1.13 + z * 0.01 : undefined, chaves: [{ em: 0, x: i * 1.3, y: CHAO + 0.2 + z * 0.02, z, alto: 0.4 + z * 0.04 }] })),
];
/** O que fica na rua a cena inteira. */
const POSTINHO = (tinta?: number, mais: Partial<Ator> = {}): Ator => ({ peca: ['metrao2', 13], pe, tinta, chaves: [{ em: 0, x: POSTE, y: CHAO + 0.02, z: 1.6, alto: 1.35 }], ...mais });
const LATA = (i: number): Ator => K(8, [{ em: 0, x: LATAS + i * 0.36, y: CHAO + 0.02, z: 1.55 + (i % 2) * 0.06, alto: 0.5 }], { pe });
const LIXO = (): Ator[] => [0, 1, 2].map(LATA);
const SACOS = (): Ator => K(11, [{ em: 0, x: LATAS + 1.3, y: CHAO + 0.02, z: 1.66, alto: 0.56 }], { pe });
const TAMPAO = (n: 12 | 13, mais: Partial<Ator> = {}): Ator => K(n, [{ em: 0, x: BUEIRO, y: CHAO + 0.06, z: 1.58, alto: 0.5 }], { pe, ...mais });
const GARCOM = (n: 4 | 5, mais: Partial<Ator> = {}, chaves: Chave[] = []): Ator => K(n, [{ em: 0, x: 0.2, y: CHAO + 0.02, z: 2.2, alto: 0.98 }, ...chaves], { pe, respira: VIVA, ...mais });
const PLACA = (chaves: Chave[] = [], mais: Partial<Ator> = {}): Ator => K(14, [{ em: 0, x: 1.42, y: -0.72, z: 2.45, alto: 0.62 }, ...chaves], mais);
const VENTANIA = (forca: number): NonNullable<Mundo['campos']> => [{ quantos: 60, cor: 0xe8dcff, tam: 0.005, z: [0.6, 3], anda: [forca, 0.05], alfa: 0.5 }];
/** Folha seca passando perto da lente. */
const FOLHA = (de: number, ate: number, x: number, y: number, z: number, vai: number, desce = 0.12): Ator => ({ peca: ['malva', 14], tinta: 0xff8a48, quando: [de, ate], chaves: [{ em: de, x, y, z, alto: 0.07 }, { em: (de + ate) / 2, x: x + vai / 2, y: y - 0.08, giro: 3, curva: 'reta' }, { em: ate, x: x + vai, y: y + desce, giro: 7, curva: 'reta' }] });

/** Cachorro caramelo parado. */
const H14 = (x: number, mais: Partial<Ator> = {}, z = 1.75): Ator => ({ peca: ['metrao2', 14], pe, vira: true, respira: VIVA, chaves: [{ em: 0, x, y: CHAO + 0.02, z, alto: 0.4 }], ...mais });
const [CLARO, CINZA, SOMBRIO] = [0xf0ecf4, 0xd4cede, 0xa8a0bc]; // fumaca de perto e de longe
/** O ar cheio de fumaca: muro no fundo, bancos em varias distancias e um colado na lente, cada um andando num passo. `cheia` vai de 0 a 1; `desce` baixa os bancos. */
const NEBLINA = (cheia: [em: number, quanto: number][] = [[0, 1]], desce: [em: number, quanto: number][] = [[0, 0]], cor?: number): Ator[] => {
  const chaves = (x: number, y: number, z: number, alto: number, anda: number, forca = 1): Chave[] => {
    const tempos = [...new Set([0, ...cheia.map(([e]) => e), ...desce.map(([e]) => e), 6])].sort((a, b) => a - b);
    const vale = (l: [number, number][], t: number) => { const i = l.findIndex(([e]) => e >= t); if (i < 0) return l[l.length - 1][1]; if (!i) return l[0][1]; const [[a, p], [b, q]] = [l[i - 1], l[i]]; return p + ((q - p) * (t - a)) / (b - a); };
    return tempos.map((em) => ({ em, x: x + anda * em, y: y + vale(desce, em) * (z < 2.3 ? 1 : 0.2), z, alto, alfa: Math.min(1, vale(cheia, em) * forca), curva: 'reta' }));
  };
  const banco = (x: number, y: number, z: number, alto: number, anda: number, tinta = CINZA, forca = 1): Ator => ({ imagem: 'velha/bruma', repete: 2, semFim: true, tinta: cor ?? tinta, chaves: chaves(x, y, z, alto, anda, forca) });
  return [
    { imagem: 'velha/muro', repete: 1, semFim: true, tinta: cor, chaves: chaves(0, -0.2, 2.42, 3.4, 0.05, 0.86) },
    banco(0.4, 0.02, 2.28, 0.8, -0.07), banco(1.9, 0.2, 1.9, 0.52, 0.09), banco(-0.6, CHAO + 0.09, 1.3, 0.26, -0.12, CLARO), banco(0.9, 0.37, 0.72, 0.18, 0.16, CLARO, 0.92),
  ];
};
/** Baforada que se apaga inteira, sem se esfarelar. */
const LIMPA = (o: Ator): Ator => { const [a, b] = o.chaves; const m = a.em + (b.em - a.em) * 0.6; const meio = (p: 'x' | 'y' | 'alto') => (a[p] ?? 0) + ((b[p] ?? 0) - (a[p] ?? 0)) * 0.85; return { ...o, peca: ['bafo', 0], anima: { casas: [2, 4, 5, 6, 7, 8, 8, 9, 9, 9], ms: 1, uma: true }, chaves: [a, { em: m, x: meio('x'), y: meio('y'), alto: meio('alto'), curva: 'bate' }, { ...b, alfa: 0, curva: 'reta' }] }; };
/** Monte de fumaca encostado na beira do quadro, em varios tamanhos: a pancada empurra ele para fora, e o buraco fica aberto. */
const MONTE = (x: number, lado: number, em: number, dentro = 0.3): Ator[] => ([[0.98, 0.36, 0.5, 6], [1.25, 0.16, 0.66, 7], [1.6, 0.34, 0.78, 5], [1.46, -0.2, 0.56, 8], [1.75, -0.46, 0.66, 6], [2, 0, 0.9, 7]] as const).map(([dx, y, alto, n], i): Ator => ({
  peca: ['bafo', n], vira: (i % 2 > 0) !== lado > 0, respira: { quanto: 0.02, ritmo: 0.002 }, balanca: { quanto: 0.01, ritmo: 0.0013 + i * 0.0002, giro: 0.04 },
  chaves: [{ em: 0, x: x + lado * (dx - dentro), y, z: 1.27 - i * 0.012, alto }, { em }, { em: em + 0.3, x: x + lado * (dx + 0.1), y: y + 0.03, alto: alto * 1.08, curva: 'bate' }],
}));
const CORTINA = (x: number, em: number): Ator[] => [...MONTE(x, -1, em), ...MONTE(x, 1, em)];
/** PUF: ela aparece ou some. */
const PUF = (em: number, x: number, y: number, z: number, alto = 0.75): Ator[] => ESTOURO_DE_FUMO(em, x, y, z, alto, 9, 0.75).map(LIMPA);
const BAFORADA = (...a: Parameters<typeof SOPRO>): Ator[] => SOPRO(...a).map(LIMPA);
/** A brasa do cigarro no meio do cinza, com o vulto dela atras. */
const BRASA = (de: number, ate: number, x: number, y: number, z: number, vira = false): Ator[] => [
  N(13, [{ em: de, x: x - (vira ? -0.33 : 0.33), y: y + 0.45, z: z + 0.02, alto: 0.78, alfa: 0 }, { em: de + 0.3, alfa: 0.75 }, { em: ate - 0.2 }, { em: ate, alfa: 0 }], { pe, vira, tinta: 0x4a4270, quando: [de, ate] }), ...PONTA(de, ate, x, y, z),
];
/** So a brasa, com o clarao dela. */
const PONTA = (de: number, ate: number, x: number, y: number, z: number): Ator[] => [
  LUZ(0xff6a10, [{ em: de, x, y, z: z + 0.01, alto: 0.05 }, { em: de + 0.2, alto: 0.6, curva: 'bate' }, { em: ate - 0.15 }, { em: ate, alto: 0.02 }], { quando: [de, ate] }), { imagem: 'velha/brasa', quando: [de, ate], respira: { quanto: 0.12, ritmo: 0.012 }, chaves: [{ em: de, x, y, z, alto: 0.01 }, { em: de + 0.2, alto: 0.062, curva: 'bate' }, { em: ate - 0.15 }, { em: ate, alto: 0.01 }] },
];
/** Fio de fumaca onde a brasa apagou. */
const FIO = (em: number, x: number): Ator[] => BAFORADA(em, em + 0.25, 4, x, -0.14, 1.84, 0.12, [0, -0.3], 0.7);
/** Caco que voa da garrafa e cai. */
const CACO = (em: number, x: number, y: number, dx: number, i: number): Ator => ({ imagem: 'velha/caco', quando: [em, FIM], chaves: [{ em, x, y, z: 1.38 + i * 0.03, alto: 0.05 }, { em: em + 0.25, x: x + dx * 0.7, y: y - 0.22 - i * 0.04, alto: 0.09, giro: 4 + i, curva: 'bate' }, { em: em + 0.7, x: x + dx * 1.3, y: CHAO, giro: 9 + i, curva: 'acelera' }] });
const [ACIMA, OUTRO] = [0.94, 0.8]; // altura da casa de sumida/ e a da Velha de corpo inteiro
const LENTE = (x: number): Ator[] => [COLADO(4, x - 0.98, 0.44, 0.74, 0.5), COLADO(1, x + 0.95, 0.44, 0.76, 0.42)];
/** Close de um sinal: o busto dela na rua, com um estalo de luz quando as maos travam. */
const SINAL = (n: number, x: number, chaves: Chave[] = []): Ator[] => [N(n, [{ em: 0, x, y: 0.42, z: 1, alto: 0.7 }, { em: 0.12, alto: 0.8, curva: 'bate' }, { em: 0.24, alto: 0.77 }, ...chaves], { pe }), LUZ(0xffb050, [{ em: 0, x, y: 0.05, z: 1.1, alto: 0.4 }, { em: 0.14, alto: 1.7, curva: 'bate' }, { em: 0.6, alto: 1.1, alfa: 0.35 }])];

export const TEM_FOGO = CINE('tem-fogo', 'musica-fogo', '#2a1a4a', [
  // A rua do bar a noite. Passa pelas latas, pelo poste e pelo bueiro, e para nas duas frente a frente.
  TOMADA(2.5, {
    escuro: [450, 0], sons: [[0.1, 'vento'], [1.7, 'fogo']],
    camera: [{ em: 0, x: 3.1, y: -0.42, z: -0.75 }, { em: 1.5, x: 0.5, y: -0.14, z: -0.35 }, MIRA(2.5, 0.08, ZB, 1.6)],
    atores: [...BECO(), PLACA([], { balanca: { quanto: 0.004, ritmo: 0.003, giro: 0.05 } }), GARCOM(4), ...LIXO(), SACOS(), POSTINHO(), LUZ(0xffc060, [{ em: 0, x: POSTE + 0.05, y: -0.75, z: 1.62, alto: 1.1 }]), TAMPAO(13), H14(1.75), F(11, [{ em: 0, x: -1.35, y: CHAO + 0.01, z: 2.15, alto: 0.62 }], { pe }),
      SOMBRA(-0.6, ZB), K(0, [{ em: 0, x: -0.6, y: CHAO, z: ZB, alto: 0.76 }], { pe, respira: VIVA }), LUZ(0xff7a20, [{ em: 0, x: -0.36, y: -0.03, z: 1.49, alto: 0.12 }]), SOMBRA(0.68, ZB), ELA('parada', [{ em: 0, x: 0.68, y: CHAO, z: ZB, alto: 0.84 }], { vira: true }),
      ...LENTE(0.05), FOLHA(0.3, 1.9, 2.6, -0.2, 0.7, -2.6), FOLHA(1.1, 2.5, 1, 0.1, 0.95, -1.8), FOLHA(1.5, 2.5, 1.6, -0.3, 1.2, -1.6)], mundo: { campos: VENTANIA(-1.6) },
  }),
  // Os sinais. Um: maos postas.
  TOMADA(0.75, {
    sons: [[0.05, 'tambor'], [0.05, 'arremesso']],
    camera: [{ em: 0, x: -0.5, y: 0.02, z: -0.16 }, { em: 0.75, x: -0.6, z: 0.06 }],
    atores: [...BECO(), GARCOM(4), ...SINAL(0, -0.6), COLADO(1, -0.05, 0.36, 0.62, 0.3), FOLHA(0, 0.75, 0.1, -0.2, 0.7, -0.9)], mundo: { campos: VENTANIA(-1.6) },
  }),
  // Dois: o cachorro de sombra late na parede.
  TOMADA(1, {
    sons: [[0.05, 'tambor'], [0.05, 'arremesso'], [0.38, 'tapinha'], [0.62, 'tapinha']],
    camera: [{ em: 0, x: 4.18, y: 0, z: -0.12 }, { em: 1, x: 4.5, z: -0.04 }],
    atores: [...BECO(), LUZ(0xffb050, [{ em: 0, x: 5.05, y: -0.45, z: 2.55, alto: 2.2 }]), { peca: ['sombrinha', 0], pe, anima: { casas: [0, 1], ms: 170 }, chaves: [{ em: 0, x: 5.1, y: 0.1, z: 2.5, alto: 0.9 }, { em: 0.3 }, { em: 0.4, y: 0, curva: 'bate' }, { em: 0.55, y: 0.1 }, { em: 0.65, y: 0, curva: 'bate' }, { em: 0.8, y: 0.1 }] }, ...SINAL(1, 4.02), PA('AU!', 0.36, 5.5, -0.34, 1.6, 0.2, 0.1, 0.6), COLADO(4, 3.75, 0.4, 0.66, 0.36)], mundo: { campos: VENTANIA(-1.6) },
  }),
  // Tres: os dedos dao no.
  TOMADA(1, {
    sons: [[0.05, 'tambor'], [0.05, 'arremesso'], [0.35, 'tique'], [0.65, 'tique']],
    camera: [{ em: 0, x: -2.5, y: 0.04, z: -0.06 }, { em: 1, x: -2.32, z: 0.08 }],
    atores: [...BECO(), ...SINAL(2, -2.4, [{ em: 0.35 }, { em: 0.42, y: 0.39, giro: 0.05, curva: 'bate' }, { em: 0.58, y: 0.42, giro: 0 }, { em: 0.65 }, { em: 0.72, y: 0.385, giro: -0.06, curva: 'bate' }, { em: 0.9, y: 0.42, giro: 0 }]), COLADO(1, -1.85, 0.36, 0.62, 0.3), F(11, [{ em: 0, x: -3.1, y: CHAO + 0.01, z: 2, alto: 0.6 }], { pe })], mundo: { campos: VENTANIA(-1.6) },
  }),
  // Quatro: um dedo. E ela pedindo mais uma, e o garcom confirma.
  TOMADA(2, {
    sons: [[0.05, 'tambor'], [0.05, 'arremesso'], [1.15, 'copo']],
    camera: [{ em: 0, x: -0.62, y: 0.02, z: -0.08 }, { em: 0.7, x: -0.55, z: 0 }, { em: 1.35, x: -0.12, y: -0.02, z: 0.16 }, { em: 2, x: -0.05, z: 0.24 }],
    atores: [...BECO(), GARCOM(4, {}, [{ em: 1.1 }, { em: 1.2, y: CHAO - 0.05, curva: 'bate' }, { em: 1.35, y: CHAO + 0.02 }]), LUZ(0xffc060, [{ em: 0.9, x: 0.2, y: -0.15, z: 2.3, alto: 0.6, alfa: 0 }, { em: 1.3, alto: 1.8, alfa: 0.8 }]), ...SINAL(3, -0.6), SOMBRA(1.05, ZB), ELA('parada', [{ em: 0, x: 1.05, y: CHAO, z: ZB, alto: 0.84 }], { vira: true }), COLADO(1, 0.3, 0.42, 0.72, 0.34)], mundo: { campos: VENTANIA(-1.2) },
    nome: VELHA, falaEm: 0.3, texto: 'MAIS UMA, CHEFE.', textoEm: { tam: 36 },
  }),
  // A tragada puxa a rua inteira: folha, chapeu, tampa, letreiro, varal, cachorro e a rival.
  TOMADA(3.4, {
    tremor: [0, 5], sons: [[0.15, 'inspira'], [1.15, 'inspira'], [1.5, 'solta'], [2.15, 'inspira'], [2.3, 'derrapa']],
    camera: [{ em: 0, x: -0.5, y: 0.02, z: -0.12 }, { em: 1, x: 0.02, y: -0.04, z: -0.5 }, { em: 2.3, x: 0.08, y: -0.05, z: -0.55 }, { em: 3.4, x: -0.1, y: -0.02, z: -0.3 }],
    atores: [...BECO(), GARCOM(4, { quando: [0, FIM] }, [{ em: 0.8 }, { em: 1.4, giro: -0.16 }, { em: 3.4, giro: -0.22 }]), TAMPAO(13), POSTINHO(undefined, { chaves: [{ em: 0, x: POSTE, y: CHAO + 0.02, z: 1.6, alto: 1.35 }, { em: 0.8 }, { em: 1.6, giro: -0.1 }] }),
      PLACA([{ em: 0.7 }, { em: 0.95, giro: 0.35, curva: 'bate' }, { em: 1.15, giro: 0.15 }, { em: 1.45, giro: 0.5 }, { em: 1.55, x: 1.3, z: 2 }, { em: 2.25, x: -0.5, y: -0.45, z: 0.95, giro: -4.6, curva: 'acelera' }, { em: 2.4, x: -1.1, y: -0.4, z: 0.7, giro: -6 }], { quando: [0, 2.4] }),
      L(9, [{ em: 0, x: 1.75, y: CHAO + 0.02, z: 2.15, alto: 0.95 }, { em: 0.8 }, { em: 1.4, giro: -0.24, curva: 'bate' }, { em: 1.8, giro: -0.16 }, { em: 2.4, giro: -0.3 }, { em: 3.4, giro: -0.34 }], { pe, balanca: { quanto: 0, ritmo: 0.02, giro: 0.03 } }),
      K(15, [{ em: 0.8, x: 2, y: -0.2, z: 1.7, alto: 0.32 }, { em: 1.9, x: -0.55, y: -0.05, z: 1, giro: -7, curva: 'acelera' }], { quando: [0.8, 1.9] }), K(10, [{ em: 1.2, x: 2.2, y: 0.25, z: 1.5, alto: 0.3 }, { em: 2.6, x: -0.7, y: 0, z: 0.9, giro: -11, curva: 'acelera' }], { quando: [1.2, 2.6] }),
      SOMBRA(1.3, 1.36, 0.08, CHAO, { chaves: [{ em: 0, x: 1.5, y: CHAO + 0.02, z: 1.36, alto: 0.08 }, { em: 1.1 }, { em: 3.4, x: 0.1 }] }), H14(1.5, { quando: [0, 1.1] }, 1.34), K(6, [{ em: 1.1, x: 1.5, y: CHAO + 0.03, z: 1.34, alto: 0.44 }, { em: 3.4, x: 0.12, curva: 'reta' }], { pe, quando: [1.1, FIM], sacode: 0.012 }),
      SOMBRA(0.9, ZB, 0.1, CHAO, { chaves: [{ em: 0, x: 0.95, y: CHAO, z: ZB + 0.02, alto: 0.1 }, { em: 1.7 }, { em: 3.4, x: 0.52 }] }), ELA('parada', [{ em: 0, x: 0.95, y: CHAO, z: ZB, alto: 0.84 }, { em: 1.2 }, { em: 1.5, giro: -0.1 }], { vira: true, quando: [0, 1.6] }), R(0, [{ em: 1.6, x: 0.95, y: CHAO, z: ZB, alto: ACIMA, giro: 0.12 }, { em: 3.4, x: 0.5, giro: -0.08 }], { pe, vira: true, quando: [1.6, FIM], sacode: 0.012 }),
      N(4, [{ em: 0, x: -0.72, y: 0.46, z: 1, alto: 0.84 }, { em: 0.25, giro: -0.05 }, { em: 0.6, giro: 0.04 }, { em: 2.2, alto: 0.9 }], { pe, quando: [0, 2.35], sacode: 0.005 }), LUZ(0xff7a20, [{ em: 0.15, x: -0.33, y: 0.09, z: 0.98, alto: 0.08 }, { em: 1, alto: 0.36 }, { em: 2.35, alto: 0.6 }], { quando: [0.15, 2.35] }),
      N(5, [{ em: 2.35, x: -0.72, y: 0.46, z: 1, alto: 0.62 }, { em: 2.5, alto: 0.74, curva: 'bate' }, { em: 2.8, alto: 0.78 }, { em: 2.95, alto: 0.88, curva: 'bate' }, { em: 3.4, alto: 0.94 }], { pe, quando: [2.35, FIM], sacode: 0.006 }),
      ...[0.2, 0.5, 0.8, 1.1, 1.5, 1.9, 2.3, 2.6].map((e, i) => FOLHA(e, e + 0.8, 1.9 - (i % 3) * 0.3, -0.35 + ((i * 5) % 7) * 0.1, 1 + (i % 4) * 0.16, -2.4, 0.1)), PA('SSSSSSUP!', 0.6, 0.2, -0.56, 1.35, 0.15, -0.05, 2, '#d8f0ff')], mundo: { campos: [{ quantos: 130, cor: 0xe8dcff, tam: 0.006, z: [0.5, 3], anda: [-5, 0], alfa: 0.7 }] },
  }),
  // Bochecha de balao, cigarro todo cinza. Nem uma folha faz barulho.
  TOMADA(1.1, {
    silencio: [0, 1.1],
    camera: [{ em: 0, x: 0.1, y: 0.02, z: -0.12 }, { em: 1.1, x: 0, y: 0.03, z: 0.04 }],
    atores: [...BECO(), GARCOM(4, {}, [{ em: 0.1, giro: 0 }]), H14(0.62, {}, 1.34), SOMBRA(0.98, ZB), R(0, [{ em: 0, x: 0.98, y: CHAO, z: ZB, alto: ACIMA, giro: -0.08 }, { em: 0.4, giro: 0 }], { pe, vira: true, respira: VIVA }),
      N(5, [{ em: 0, x: 0, y: 0.44, z: 1, alto: 0.9 }, { em: 0.55, alto: 0.92 }, { em: 0.7, alto: 0.88 }, { em: 1.1, alto: 0.95, curva: 'acelera' }], { pe }), FOLHA(0, 1.1, -0.42, -0.3, 0.8, 0.2, 0.5), COLADO(4, -0.75, 0.4, 0.7, 0.36)],
  }),
  // A onda, mais alta que as casas, engole a rua, a rival e a camera.
  TOMADA(2.6, {
    tremor: [2, 9], sons: [[0.2, 'baforada'], [0.22, 'bafo'], [0.7, 'furacao'], [1.3, 'baforada']],
    camera: [MIRA(0, -0.45, ZB, 1.6), MIRA(0.4, -0.2, ZB, 1.75), { em: 1.1, x: 0.35, y: -0.34, z: -1.05 }, { em: 2.6, x: 0.5, y: -0.3, z: -1.2 }],
    atores: [...BECO(), GARCOM(4), POSTINHO(), TAMPAO(13), PLACA([{ em: 0, giro: 0.1 }], { quando: [0, 0.01] }), SOMBRA(-1.05, 1.42), N(6, [{ em: 0, x: -1.05, y: CHAO, z: 1.4, alto: OUTRO, giro: -0.12 }, { em: 0.2 }, { em: 0.3, x: -1, giro: 0.06, curva: 'bate' }, { em: 2.6, giro: 0.02 }], { pe }),
      SOMBRA(0.6, ZB), R(0, [{ em: 0, x: 0.6, y: CHAO, z: ZB, alto: ACIMA }, { em: 0.45 }, { em: 0.9, x: 0.75, giro: 0.08 }], { pe, vira: true, sacode: 0.006, quando: [0, 1.75] }), H14(0.25, { quando: [0, 0.3] }, 1.34), K(6, [{ em: 0.3, x: 0.25, y: CHAO + 0.03, z: 1.34, alto: 0.44 }, { em: 1.2, x: 2.6, curva: 'acelera' }], { pe, quando: [0.3, 1.2] }),
      ...BAFORADA(0.22, 1.1, 22, -0.66, -0.06, 1.38, 0.24, [1, -0.1], 0.8),
      ...([[2.05, 0.35, 2.7, 0, CINZA], [1.44, 0.55, 2.35, 0.12, CLARO], [0.9, 0.85, 1.9, 0.3, CLARO]] as const).map(([z, em, alto, y, tinta]): Ator => ({ imagem: 'velha/onda', pe, tinta, quando: [em, FIM], chaves: [{ em, x: -2.1, y: CHAO + y, z, alto: 0.35 }, { em: em + 0.45, x: -2, alto: alto * 0.75, curva: 'reta' }, { em: em + 0.75, x: -1.1, alto, curva: 'reta' }, { em: em + 1.7, x: 0.9, curva: 'reta' }] })),
      { imagem: 'velha/muro', repete: 1, semFim: true, quando: [1.6, FIM], chaves: [{ em: 1.6, x: 0, y: -0.3, z: 0.5, alto: 2.2, alfa: 0 }, { em: 2.35, alfa: 1, curva: 'reta' }] }], mundo: { campos: VENTANIA(4) },
  }),
  // Tudo cinza. A brasa acende de um lado, some, acende do outro.
  TOMADA(3.3, {
    sons: [[0.5, 'passinhos'], [0.95, 'fogo'], [1.9, 'fogo'], [2.7, 'grave']],
    camera: [MIRA(0, 0.45, ZB, 1.55), MIRA(1.6, 0.75, ZB, 1.42), MIRA(3.3, 1.3, ZB, 1.5)],
    atores: [...BECO(), ...NEBLINA(undefined, undefined, SOMBRIO), POSTINHO(0x6a6288), { imagem: 'velha/muro', repete: 1, semFim: true, quando: [0, 0.6], chaves: [{ em: 0, x: 0, y: -0.3, z: 0.5, alto: 2.2, alfa: 1 }, { em: 0.6, alfa: 0, curva: 'reta' }] },
      SOMBRA(0.4, ZB, 0.1, CHAO, { chaves: [{ em: 0, x: 0.35, y: CHAO, z: ZB + 0.02, alto: 0.1 }, { em: 1.1, x: 0.62 }, { em: 2.1 }, { em: 3.3, x: 1.4 }] }),
      R(0, [{ em: 0, x: 0.35, y: CHAO, z: ZB, alto: ACIMA }, { em: 0.3, y: CHAO - 0.03 }, { em: 0.55, x: 0.48, y: CHAO }, { em: 0.8, y: CHAO - 0.03 }, { em: 1.1, x: 0.62, y: CHAO }], { pe, quando: [0, 1.25], balanca: { quanto: 0, ritmo: 0.004, giro: 0.04 } }),
      R(0, [{ em: 1.25, x: 0.62, y: CHAO - 0.05, z: ZB, alto: ACIMA }, { em: 1.4, y: CHAO, curva: 'bate' }], { pe, vira: true, quando: [1.25, 2.2], respira: VIVA }),
      R(0, [{ em: 2.2, x: 0.62, y: CHAO - 0.05, z: ZB, alto: ACIMA }, { em: 2.35, y: CHAO, curva: 'bate' }, { em: 2.8 }, { em: 3.3, x: 1.4, giro: 0.1, curva: 'acelera' }], { pe, quando: [2.2, FIM], respira: VIVA }),
      ...BRASA(0.85, 1.65, 0.1, -0.14, 1.95), ...BRASA(1.85, 2.65, 1.2, -0.14, 1.95, true), ...FIO(1.6, 0.1), ...FIO(2.6, 1.2), ...MONTE(0.1, -1, 9, 0), ...MONTE(1.6, 1, 9, 0)],
    texto: '"CADÊ ELA?"', falaEm: 0.4, textoEm: { tam: 36 },
  }),
  // Agarra o poste achando que e ela. A luz acende.
  TOMADA(2.3, {
    sons: [[0.35, 'pancada'], [1.2, 'luz'], [1.85, 'fogo']],
    camera: [MIRA(0, 1.75, ZB, 1.6), MIRA(0.5, 2, ZB, 1.5), MIRA(2.3, 2.12, ZB, 1.32, 0.29)],
    atores: [...BECO(), ...NEBLINA(undefined, undefined, SOMBRIO), POSTINHO(0x6a6288, { quando: [0, 1.2] }), POSTINHO(undefined, { quando: [1.2, FIM] }), LUZ(0xffc860, [{ em: 1.2, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 0.4 }, { em: 1.3, alto: 1.7, curva: 'bate' }, { em: 1.4, alto: 1.2 }, { em: 1.5, alto: 1.6 }], { quando: [1.2, FIM] }), SOMBRA(2, 1.5),
      PORRE(3, [{ em: 0, x: 1.35, y: CHAO + 0.01, z: 1.5, alto: ACIMA }, { em: 0.35, x: 2.02, curva: 'acelera' }, { em: 0.45, x: 1.98, giro: 0.05, curva: 'bate' }, { em: 0.8, giro: 0.02 }, { em: 1.2, giro: 0.04 }], { pe, quando: [0, 1.5], respira: VIVA }),
      R(0, [{ em: 1.5, x: 1.86, y: CHAO - 0.04, z: 1.5, alto: ACIMA }, { em: 1.62, y: CHAO, curva: 'bate' }], { pe, quando: [1.5, FIM], respira: VIVA }), ...BRASA(1.7, 9, 1.4, -0.14, 1.95), ...MONTE(2, -1, 9, 0), ...MONTE(2, 1, 9, 0)],
    texto: '"TE PEGUEI!"', falaEm: 0.45, falaAte: 1.7, textoEm: { tam: 36 },
  }),
  // PUF. Soco da esquerda.
  TOMADA(1.7, {
    tremor: [0, 2], congela: [0.68, 0.3], sons: [[0.3, 'puf'], [0.6, 'soco'], [0.6, 'pancada'], [1.35, 'puf']],
    camera: [MIRA(0, 1.72, ZB, 1.5), MIRA(0.55, 1.75, ZB, 1.4), MIRA(0.75, 1.95, ZB, 1.55, 0.28, { curva: 'bate' }), MIRA(1.7, 1.98, ZB, 1.42)],
    atores: [...BECO(), ...NEBLINA(), POSTINHO(), LUZ(0xffc860, [{ em: 0, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 1.5 }]), SOMBRA(1.9, ZB), R(0, [{ em: 0, x: 1.86, y: CHAO, z: ZB, alto: ACIMA }], { pe, quando: [0, 0.6], respira: VIVA }),
      ...PUF(0.28, 1, -0.02, 1.46), N(7, [{ em: 0.32, x: 1.05, y: 0.12, z: 1.46, alto: 0.7 }, { em: 0.6, x: 1.44, y: 0.09, alto: 0.84, curva: 'acelera' }, { em: 0.75, x: 1.54, curva: 'bate' }, { em: 1.35, x: 1.58 }], { pe, quando: [0.32, 1.4] }),
      R(1, [{ em: 0.6, x: 1.9, y: CHAO, z: ZB, alto: ACIMA }, { em: 0.72, x: 2.06, y: CHAO - 0.04, giro: 0.14, curva: 'bate' }, { em: 1, x: 2.12, y: CHAO, giro: 0.07 }, { em: 1.7, x: 2.1, giro: -0.03 }], { pe, quando: [0.6, FIM] }), estouro(0.6, 1.92, -0.24, 1.52, 0.85), PA('PÁ!', 0.6, 2.62, -0.36, 1.4, 0.3, 0.12, 1),
      ...PUF(1.33, 1.38, 0.02, 1.44, 0.75), ...CORTINA(1.8, 0.6)],
  }),
  // PUF. Chinelada da direita, com volta.
  TOMADA(1.9, {
    tremor: [0, 2], congela: [0.63, 0.3], sons: [[0.25, 'puf'], [0.55, 'tapinha'], [0.55, 'pancada'], [1.08, 'tapinha'], [1.08, 'soco'], [1.5, 'puf']],
    camera: [MIRA(0, 2.2, ZB, 1.42), MIRA(0.5, 2.2, ZB, 1.4), MIRA(0.7, 1.95, ZB, 1.58, 0.28, { curva: 'bate' }), MIRA(1.9, 1.85, ZB, 1.42)],
    atores: [...BECO(), ...NEBLINA(), POSTINHO(), LUZ(0xffc860, [{ em: 0, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 1.5 }]), TAMPAO(13), SOMBRA(2, ZB), R(1, [{ em: 0, x: 2.1, y: CHAO, z: ZB, alto: ACIMA, giro: -0.03 }, { em: 0.55, x: 2.06, giro: 0.04 }], { pe, quando: [0, 0.55] }),
      ...PUF(0.23, 2.75, -0.05, 1.46), N(8, [{ em: 0.27, x: 2.85, y: 0.2, z: 1.46, alto: 0.7 }, { em: 0.55, x: 2.38, y: 0.24, alto: 0.84, curva: 'acelera' }, { em: 0.7, x: 2.3, curva: 'bate' }], { pe, quando: [0.27, 0.95] }),
      R(2, [{ em: 0.55, x: 2.04, y: CHAO, z: ZB, alto: ACIMA }, { em: 0.68, x: 1.92, y: CHAO - 0.04, giro: -0.14, curva: 'bate' }, { em: 1.08, x: 1.88, y: CHAO, giro: 0 }], { pe, quando: [0.55, 1.08] }), estouro(0.55, 2.04, -0.24, 1.52, 0.9), PA('PLAFT!', 0.55, 1.36, -0.36, 1.4, 0.24, -0.1, 0.36),
      N(8, [{ em: 0.95, x: 1.42, y: 0.24, z: 1.46, alto: 0.84 }, { em: 1.08, x: 1.52, curva: 'acelera' }, { em: 1.5, x: 1.48 }], { pe, vira: true, quando: [0.95, 1.55] }), R(2, [{ em: 1.08, x: 1.86, y: CHAO, z: ZB, alto: ACIMA }, { em: 1.2, x: 1.98, y: CHAO - 0.04, giro: 0.14, curva: 'bate' }, { em: 1.5, y: CHAO, giro: 0.02 }, { em: 1.9, giro: -0.06 }], { pe, vira: true, quando: [1.08, FIM] }), estouro(1.08, 1.86, -0.24, 1.52, 0.75), PA('PLAFT!', 1.08, 2.55, -0.36, 1.4, 0.24, 0.1, 0.75),
      ...PUF(1.48, 1.3, 0.04, 1.44, 0.7), ...CORTINA(2, 0.55)],
  }),
  // De cima: a sombra cresce, e ela cai sentada na cabeca. Da um trago e some.
  TOMADA(2.3, {
    tremor: [0, 1], congela: [0.88, 0.3], sons: [[0.15, 'arremesso'], [0.8, 'explode'], [1.45, 'baforada'], [1.95, 'puf']],
    camera: [MIRA(0, 1.9, ZB, 1.5), MIRA(0.7, 1.9, ZB, 1.85, 0.31), MIRA(0.95, 1.9, ZB, 1.7, 0.28, { curva: 'bate' }), MIRA(2.3, 1.94, ZB, 1.6, 0.29)],
    atores: [...BECO(), ...NEBLINA(), POSTINHO(), LUZ(0xffc860, [{ em: 0, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 1.5 }]), TAMPAO(13), SOMBRA(1.9, 1.48, 0.1, CHAO + 0.02, { chaves: [{ em: 0, x: 1.94, y: CHAO + 0.02, z: 1.52, alto: 0.05 }, { em: 0.8, alto: 0.2, curva: 'reta' }] }),
      R(2, [{ em: 0, x: 1.98, y: CHAO, z: ZB, alto: ACIMA, giro: -0.06 }, { em: 0.35, x: 1.93, giro: 0.08 }, { em: 0.8, x: 1.94, giro: -0.03 }], { pe, vira: true, quando: [0, 0.8] }), N(9, [{ em: 0.2, x: 1.94, y: -1.5, z: 1.46, alto: 0.62 }, { em: 0.8, y: -0.12, curva: 'acelera' }, { em: 0.9, y: -0.08, alto: 0.6, curva: 'bate' }, { em: 1.1, y: -0.13, alto: 0.62 }], { pe, quando: [0.2, 1.2] }),
      R(3, [{ em: 0.8, x: 1.94, y: CHAO, z: ZB, alto: ACIMA * 0.84 }, { em: 0.95, alto: ACIMA * 0.98, curva: 'bate' }, { em: 1.1, alto: ACIMA * 0.94 }, { em: 2 }, { em: 2.1, alto: ACIMA * 1.02, curva: 'bate' }], { pe, quando: [0.8, FIM], sacode: 0.004 }), estouro(0.8, 1.94, -0.18, 1.54, 1.25), poeira(0.82, 1.45, CHAO + 0.02, 1.44, 0.36), poeira(0.82, 2.45, CHAO + 0.02, 1.44, 0.36, 0), PA('TUM!', 0.8, 1.2, -0.36, 1.4, 0.32, -0.1, 0.95),
      N(10, [{ em: 1.2, x: 1.94, y: -0.13, z: 1.46, alto: 0.6 }, { em: 1.3, y: -0.15, curva: 'bate' }, { em: 1.45, y: -0.13 }], { pe, quando: [1.2, 1.98], respira: VIVA }), ...BAFORADA(1.45, 1.8, 7, 2.02, -0.52, 1.44, 0.12, [0.34, -0.12], 0.7), ...PUF(1.95, 1.94, -0.4, 1.44, 0.9), ...CORTINA(1.94, 0.8)],
  }),
  // De baixo: recua ate o bueiro. Dois olhos, e o gancho joga ela para cima da fumaca, na frente da lua.
  TOMADA(2.9, {
    tremor: [0, 1], congela: [1.23, 0.4], sons: [[0.3, 'porta'], [1.15, 'explode'], [1.3, 'arremesso'], [2.65, 'vento']],
    camera: [MIRA(0, 1.72, ZB, 1.55), MIRA(1.05, 1.4, ZB, 1.35, 0.27), MIRA(1.25, 1.36, ZB, 1.65, 0.27, { curva: 'bate' }), { em: 1.35 }, { em: 2, x: 1.42, y: -2.52, z: -0.2 }, { em: 2.6, x: 1.44, y: -2.56, z: -0.1 }, { em: 2.9, y: -2.5 }],
    atores: [...BECO(), ...NEBLINA(), POSTINHO(), LUZ(0xffc860, [{ em: 0, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 1.5 }]), TAMPAO(13, { quando: [0, 0.3] }), TAMPAO(12, { quando: [0.3, FIM] }), LUZ(0xb0a0ff, [{ em: 0, x: 1.8, y: -3.55, z: 6.46, alto: 5.8, alfa: 0.7 }]), L(3, [{ em: 0, x: 1.8, y: -3.55, z: 6.4, alto: 3.4 }]),
      ...([[2.39, -1.8, 0.95, 0.1], [2.1, -1.68, 0.75, -0.14], [1.75, -1.7, 0.55, 0.2], [1.2, -1.86, 0.36, -0.26]] as const).map(([z, y, alto, anda], i): Ator => ({ imagem: 'velha/bruma', repete: 2, semFim: true, tinta: i > 1 ? CLARO : CINZA, chaves: [{ em: 0, x: i * 1.3, y, z, alto }, { em: 6, x: i * 1.3 + anda * 6, curva: 'reta' }] })),
      N(12, [{ em: 0, x: BUEIRO, y: CHAO + 0.16, z: 1.55, alto: 0.2 }, { em: 0.28 }, { em: 0.42, y: CHAO + 0.01, alto: 0.44, curva: 'bate' }, { em: 0.85 }, { em: 0.98, y: CHAO + 0.16, alto: 0.2, curva: 'acelera' }], { pe, quando: [0.25, 0.98] }),
      R(2, [{ em: 0, x: 2, y: CHAO, z: ZB, alto: ACIMA }, ...[0.2, 0.45, 0.7, 0.95].flatMap((em, i): Chave[] => [{ em, x: 1.88 - i * 0.17, y: CHAO - 0.05, giro: i % 2 ? 0.08 : -0.06, curva: 'reta' }, { em: em + 0.12, x: 1.8 - i * 0.17, y: CHAO, curva: 'reta' }])], { pe, vira: true, quando: [0, 1.15] }),
      N(11, [{ em: 1.07, x: BUEIRO + 0.13, y: CHAO + 0.02, z: 1.46, alto: 0.3 }, { em: 1.15, alto: 0.82, curva: 'acelera' }, { em: 1.35, y: CHAO - 0.14, alto: 0.88, curva: 'bate' }], { pe, quando: [1.07, FIM] }), K(10, [{ em: 1.05, x: BUEIRO, y: 0.2, z: 1.44, alto: 0.3 }, { em: 1.6, x: 2.3, y: -1, giro: 9, curva: 'bate' }, { em: 2.1, x: 2.8, y: 0.3, giro: 15, curva: 'acelera' }], { quando: [1.05, 2.1] }),
      R(4, [{ em: 1.15, x: BUEIRO + 0.02, y: 0.36, z: ZB, alto: ACIMA }, { em: 1.35, y: 0.16, curva: 'bate' }, { em: 1.95, x: 1.42, y: -2.2, giro: 0.12, curva: 'reta' }, { em: 2.25, y: -2.34, giro: 0.3, curva: 'bate' }, { em: 2.6, y: -2.32, giro: 0.42 }, { em: 2.9, y: -1.1, giro: 1.6, curva: 'acelera' }], { pe, quando: [1.15, FIM] }),
      estouro(1.15, BUEIRO, -0.22, 1.54, 1.5), poeira(1.15, BUEIRO, CHAO + 0.04, 1.45, 0.5), PA('POOOU!', 1.15, 2, -0.36, 1.4, 0.28, 0.12, 0.7), ...PUF(1.62, 1.35, -1.55, 1.42, 1.1), ...PUF(2.78, 1.44, -1.75, 1.4, 0.9), ...MONTE(1.3, -1, 1.15), ...MONTE(2.05, 1, 1.15)], mundo: { campos: ESTRELAS },
  }),
  // A fumaca baixa. Olha para um lado, para o outro, respira. E a brasa acende atras da orelha.
  TOMADA(3.4, {
    silencio: [2.35, 0.35], sons: [[0.2, 'queda'], [1.75, 'sopro'], [2.75, 'fogo']],
    camera: [{ em: 0, x: 1.32, y: 0.02, z: -0.4 }, { em: 0.9, x: 1.36, z: -0.12 }, { em: 2.4, x: 1.34, y: 0.02, z: 0.02 }, { em: 3.4, x: 1.24, y: 0, z: 0.06 }],
    atores: [...BECO(), ...NEBLINA([[0, 1], [1.8, 0.45], [3.4, 0.4]], [[0, 0], [1.6, 0.16]]), POSTINHO(), LUZ(0xffc860, [{ em: 0, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 1.4 }]), GARCOM(4, {}, [{ em: 0, alfa: 0 }, { em: 0.6 }, { em: 1.5, alfa: 1 }]),
      R(5, [{ em: 0.1, x: 1.45, y: 1.25, z: 1.06, alto: 0.78 }, { em: 0.5, y: 0.38, curva: 'bate' }, { em: 0.7, y: 0.42 }], { pe, quando: [0.1, 1.05], respira: VIVA }), R(7, [{ em: 1.05, x: 1.45, y: 0.4, z: 1.06, alto: 0.78 }, { em: 1.2, y: 0.42, curva: 'bate' }], { pe, vira: true, quando: [1.05, 1.65], respira: VIVA }),
      R(6, [{ em: 1.65, x: 1.45, y: 0.42, z: 1.06, alto: 0.8 }, { em: 2.1, y: 0.44, alto: 0.77 }], { pe, vira: true, quando: [1.65, FIM], respira: { quanto: 0.02, ritmo: 0.004 } }), ...BAFORADA(1.75, 2, 4, 1.6, 0.06, 1.03, 0.1, [0.22, -0.02], 0.6),
      LUZ(0xff7a20, [{ em: 2.65, x: 1.16, y: 0.04, z: 1.1, alto: 0.03 }, { em: 2.8, alto: 0.4, curva: 'bate' }], { quando: [2.65, FIM] }), LUZ(0xffd060, [{ em: 2.65, x: 1.16, y: 0.04, z: 1.09, alto: 0.02 }, { em: 2.8, alto: 0.1, curva: 'bate' }], { quando: [2.65, FIM] }), N(13, [{ em: 2.7, x: 0.83, y: 0.46, z: 1.12, alto: 0.84, alfa: 0 }, { em: 3.15, x: 0.85, alfa: 1 }], { pe, quando: [2.7, FIM] }), COLADO(1, 1.95, 0.4, 0.66, 0.34)],
    texto: '"FOI EMBORA..."', falaEm: 1.8, textoEm: { tam: 36 },
  }),
  // Camera lenta: a garrafa vindo, e a cara de quem ja sabe.
  TOMADA(1.9, {
    sons: [[0.1, 'grave'], [0.9, 'grave']], silencio: [1.35, 0.55],
    camera: [{ em: 0, x: 1.12, y: -0.02, z: -0.16 }, { em: 1.9, x: 1.24, y: -0.04, z: 0.02, curva: 'reta' }],
    atores: [...BECO(), ...NEBLINA([[0, 0.4]], [[0, 0.16]]), POSTINHO(), LUZ(0xffc860, [{ em: 0, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 1.4 }]), R(7, [{ em: 0, x: 1.5, y: 0.43, z: 1.06, alto: 0.78 }, { em: 1.2, y: 0.45, giro: 0.02 }, { em: 1.9, x: 1.53, y: 0.5, giro: 0.05 }], { pe }),
      N(14, [{ em: 0, x: 0.62, y: 0.92, z: 1.02, alto: 1.3, giro: -0.5 }, { em: 1.2, x: 0.8, giro: 0.06, curva: 'reta' }, { em: 1.9, x: 0.8, giro: 0.2, curva: 'reta' }], { pe }), LUZ(0xffc060, [{ em: 0, x: 0.55, y: -0.3, z: 1.05, alto: 0.7 }, { em: 1.9, x: 1.15, y: -0.34, curva: 'reta' }])], mundo: { mao: 0.002, campos: [{ quantos: 40, cor: 0xffe0b0, tam: 0.005, z: [0.6, 2], anda: [0.02, 0.02], alfa: 0.7 }] },
  }),
  // CRAS.
  TOMADA(1.1, {
    tremor: [0, 5], congela: [0.2, 0.45], sons: [[0.12, 'explode'], [0.13, 'quebra'], [0.4, 'copos'], [0.85, 'arremesso']],
    camera: [MIRA(0, 1.25, ZB, 1.35), MIRA(0.12, 1.28, ZB, 1.42, 0.27, { curva: 'acelera' }), MIRA(0.35, 1.3, ZB, 1.65, 0.27, { curva: 'bate' }), MIRA(1.1, 1.5, ZB, 1.5)],
    atores: [...BECO(), ...NEBLINA([[0, 0.4]], [[0, 0.16]]), POSTINHO(), LUZ(0xffc860, [{ em: 0, x: POSTE + 0.1, y: -0.66, z: 1.62, alto: 1.4 }]), GARCOM(5, {}, [{ em: 0, x: -0.36 }]), SOMBRA(1.4, ZB), SOMBRA(0.75, ZB),
      N(14, [{ em: 0, x: 0.82, y: CHAO, z: 1.47, alto: OUTRO, giro: 0.1 }, { em: 0.12, x: 0.92, giro: 0.45, curva: 'acelera' }], { pe, quando: [0, 0.12] }), N(15, [{ em: 0.12, x: 0.68, y: CHAO, z: 1.47, alto: OUTRO, giro: 0.1 }, { em: 0.35, giro: 0, curva: 'bate' }], { pe, quando: [0.12, FIM], respira: VIVA }),
      R(3, [{ em: 0, x: 1.4, y: CHAO, z: ZB, alto: ACIMA * 1.02 }, { em: 0.12 }, { em: 0.25, alto: ACIMA * 0.88, curva: 'bate' }, { em: 0.5, alto: ACIMA * 0.94 }], { pe, quando: [0, 0.72] }), R(1, [{ em: 0.72, x: 1.4, y: CHAO, z: ZB, alto: ACIMA }, { em: 1.1, x: 1.95, y: CHAO - 0.2, giro: 0.7, curva: 'acelera' }], { pe, quando: [0.72, FIM] }),
      estouro(0.12, 1.4, -0.24, 1.54, 1.5), C(10, [{ em: 0.12, x: 1.4, y: -0.32, z: 1.42, alto: 0.45 }, { em: 0.28, y: -0.36, alto: 0.72, curva: 'bate' }, { em: 0.5 }, { em: 0.72, y: -0.3, alfa: 0, curva: 'reta' }], { quando: [0.12, 0.72] }), ...[-0.5, 0.35, 0.7, -0.25].map((dx, i) => CACO(0.14, 1.4, -0.3, dx, i)), PA('CRÁÁÁS!', 0.12, 1.98, -0.3, 1.34, 0.2, 0.1, 0.9)], mundo: { campos: PO },
  }),
  // Voa rua afora e faz strike nas latas.
  TOMADA(2.4, {
    tremor: [0, 2], sons: [[0.05, 'arremesso'], [0.75, 'pancada'], [0.8, 'cadeiras'], [0.95, 'pancada'], [1.15, 'pancada'], [1.4, 'explode'], [1.45, 'cadeiras'], [2, 'copo']],
    camera: [MIRA(0, 1.7, ZB, 1.6), { em: 0.75, x: 3.5, curva: 'reta' }, { em: 1.35, x: 4.75, curva: 'reta' }, { em: 1.6, x: 4.9, curva: 'bate' }, MIRA(2.4, 4.98, ZB, 1.4, 0.29)],
    atores: [...BECO(), ...NEBLINA([[0, 0.35], [2.4, 0.1]], [[0, 0.2], [2.4, 0.3]]), POSTINHO(), SACOS(), K(7, [{ em: 0, x: 5.75, y: CHAO + 0.02, z: 1.72, alto: 0.5 }, { em: 1.6 }, { em: 1.7, y: CHAO - 0.04, curva: 'bate' }, { em: 1.85, y: CHAO + 0.02 }], { pe, respira: VIVA }),
      R(4, [{ em: 0, x: 1.7, y: -0.02, z: ZB, alto: 0.84, giro: 1.2 }, { em: 0.75, x: 3.62, y: -0.08, giro: 1.5, curva: 'reta' }, { em: 0.95, x: 4, y: -0.12, giro: 1.65, curva: 'reta' }, { em: 1.15, x: 4.35, y: -0.05, giro: 1.8, curva: 'reta' }, { em: 1.4, x: 4.95, y: 0.2, giro: 2.2, curva: 'reta' }], { quando: [0, 1.4] }),
      ...[0, 1, 2].flatMap((i): Ator[] => { const [em, x] = [0.75 + i * 0.2, LATAS + i * 0.36]; return [K(8, [{ em: 0, x, y: CHAO + 0.02, z: 1.55 + (i % 2) * 0.06, alto: 0.5 }], { pe, quando: [0, em] }), VOA_LONGE(K(9, []), em, x, 0.1, 1.42 + i * 0.08, [3.9, 5.7, 5.35][i], 0.46, [-6.28, 12.57, 6.28][i]), VOA_LONGE(K(10, []), em, x, -0.05, 1.36 + i * 0.05, [3.5, 4.35, 6][i], 0.24, 9 + i * 4), estouro(em, x, 0.05, 1.58, 0.6), poeira(em, x, CHAO + 0.02, 1.4, 0.3)]; }), PA('PÉIM!', 0.75, 3.75, -0.42, 1.4, 0.2, -0.1, 0.55), PA('PÉIM!', 0.97, 4.35, -0.3, 1.36, 0.2, 0.1, 0.45),
      estouro(1.4, 4.95, 0.05, 1.62, 1.2), poeira(1.4, 4.35, CHAO + 0.03, 1.44, 0.5), poeira(1.42, 5.6, CHAO + 0.03, 1.44, 0.5), PA('CATAPLÉM!', 1.4, 4.95, -0.4, 1.38, 0.2, 0.05, 0.95), { esmagada: 1, pe, quando: [1.4, FIM], sacode: 0.003, chaves: [{ em: 1.4, x: 4.95, y: CHAO - 0.02, z: 1.4, alto: 0.34 }, { em: 1.55, alto: 0.54, curva: 'bate' }, { em: 1.7, alto: 0.5 }] },
      K(10, [{ em: 1.45, x: 4.9, y: -0.2, z: 1.3, alto: 0.24 }, { em: 1.7, y: -0.62, giro: 5, curva: 'bate' }, { em: 2, x: 5.2, y: 0.02, giro: 12.57, curva: 'acelera' }, { em: 2.08, y: -0.05, giro: 12.8, curva: 'bate' }, { em: 2.18, y: 0.02, giro: 12.5 }], { quando: [1.45, FIM] }), PA('TÓIN!', 2, 5.55, -0.22, 1.3, 0.13, 0.1, 0.4), COLADO(4, 2.7, 0.42, 0.7, 0.46), COLADO(1, 5.95, 0.42, 0.74, 0.4)], mundo: { campos: PO },
  }),
  // A pose de ninja, com a fumaca indo embora atras.
  TOMADA(1.7, {
    sons: [[0.1, 'vento'], [0.2, 'tambor']],
    camera: [MIRA(0, 0.98, ZB, 1.6), MIRA(1.7, 0.62, ZB, 1.2, 0.3)],
    atores: [...BECO(), ...NEBLINA([[0, 0.5], [1.7, 0.3]], [[0, 0.14], [1.7, 0.24]]), GARCOM(5, {}, [{ em: 0, x: -0.36 }]), TAMPAO(12), POSTINHO(), SOMBRA(0.68, ZB, 0.13), N(15, [{ em: 0, x: 0.68, y: CHAO, z: 1.47, alto: OUTRO }], { pe, respira: { quanto: 0.008, ritmo: 0.004 } }), E(15, [{ em: 0, x: 1.35, y: CHAO + 0.05, z: 1.4, alto: 0.3 }], { pe }), ...LENTE(0.75), FOLHA(0.1, 1.6, 1.8, -0.2, 0.9, -2.2), FOLHA(0.6, 1.7, 1.9, 0.1, 0.75, -1.8)], mundo: { campos: VENTANIA(-1.6) },
  }),
  // Olha para o caco. O que doi e a cerveja.
  TOMADA(2.9, {
    escuro: [0, 400], sons: [[1.85, 'tosse'], [2.35, 'tosse']],
    camera: [{ em: 0, x: 0.84, y: 0.04, z: -0.16 }, { em: 2.9, x: 0.62, y: 0.03, z: 0.04 }],
    atores: [...BECO(), ...NEBLINA([[0, 0.3], [2.9, 0.15]], [[0, 0.24], [2.9, 0.3]]), GARCOM(5, {}, [{ em: 0, x: -0.36 }, { em: 1.9 }, { em: 2, y: CHAO - 0.04, curva: 'bate' }, { em: 2.15, y: CHAO + 0.02 }]),
      K(1, [{ em: 0, x: 0.66, y: 0.38, z: 1, alto: 0.76 }], { pe, quando: [0, 0.6], respira: VIVA }), K(2, [{ em: 0.6, x: 0.66, y: 0.38, z: 1, alto: 0.73 }, { em: 0.72, alto: 0.78, curva: 'bate' }, { em: 0.85, alto: 0.76 }], { pe, quando: [0.6, 1.8], respira: { quanto: 0.018, ritmo: 0.013 } }),
      K(3, [{ em: 1.8, x: 0.66, y: 0.38, z: 1, alto: 0.76 }, ...[1.85, 2.07, 2.25, 2.35, 2.57].flatMap((em): Chave[] => [{ em, y: 0.38, giro: 0 }, { em: em + 0.06, y: 0.41, giro: 0.05, curva: 'bate' }]), { em: 2.8, y: 0.38, giro: 0 }], { pe, quando: [1.8, FIM] }), ...BAFORADA(1.86, 2.7, 9, 0.86, 0.09, 0.96, 0.15, [0.4, -0.06], 0.7), COLADO(1, 1.22, 0.36, 0.6, 0.3)], mundo: { campos: PO },
    nome: VELHA, falaEm: 0.6, texto: 'PIOR QUE TAVA CHEIA.', textoEm: { tam: 36 },
  }),
]);

// ---------------------------------------------------------------- SO MAIS UMA PARTIDA

/** pecas/vtombo.png: 0 torta com o copo, 1 perdendo o equilibrio, 2 agarrada na prateleira, 3 pernas para o ar, 4 braco com o copo salvo, 5 garra na beirada, 6 monstro apoiado, 7 testa do monstro,
 *  8 a 11 de fone com o copao: olhando, espremendo o olho, encarando a camera e bebendo; 12 mesa com cadeiras viradas, 13 garrafa verde, 14 roxa, 15 bilha. */
const T = casa('vtombo');
/** pecas/vperigo.png, fumaca que vira sinal: 0 gota, 1 atencao, 2 caveira, 3 biologico, 4 radiacao, 5 caveirona de bobes, 6 rindo, 7 desmanchando, 8 a 10 coluna verde, laranja e roxa, 11 onda, 12 a 14 respingos, 15 banco. */
const Q = casa('vperigo');
/** pecas/vcidade.png, a rua no jogo: 0 casa azul, 1 bar, 2 rosa, 3 amarela, 4 mercearia, 5 roxa, 6 muro, 7 poste torto, 8 a 11 arvore quebrando a rua, 12 poste aceso, 13 carro, 14 lata, 15 placa. */
const Z = casa('vcidade');
/** Fumaca que estoura e se apaga inteira. */
const NUVEM = (...a: Parameters<typeof ESTOURO_DE_FUMO>): Ator[] => ESTOURO_DE_FUMO(...a).map(LIMPA);
/** Fumaca que sai da boca num passo so: a fila nao descola de quem sopra. */
const FITA = (...a: Parameters<typeof SOPRO>): Ator[] => BAFORADA(...a).map((o) => ({ ...o, anima: { casas: [4, 5, 5, 6, 6, 7, 8, 8, 9, 9], ms: 1, uma: true }, chaves: o.chaves.map((c) => ({ ...c, curva: 'reta' as const })) }));
const [LILAS, LILAS_FUNDO] = [0xd8c8f4, 0xa898d0]; // fumaca do bicho, de perto e atras
const QUARTO = (x = 0.35, dia = false): Ator[] => [{ imagem: dia ? 'velha/quarto-dia' : 'velha/quarto', repete: 1, chaves: [{ em: 0, x, y: 0, z: 2.6, alto: 2.45 }] }];
/** Nevoa em faixas, cada uma na sua distancia, andando para lados diferentes. */
const NEVOA = (alfa: number): Ator[] => ([[4.2, 0.62, 1.5, 0.5], [2.65, 0.46, 0.85, -0.7], [1.9, 0.42, 0.55, 0.6], [1.15, 0.42, 0.34, -0.5]] as const).map(([z, y, alto, anda]): Ator => ({ imagem: 'velha/nevoa', repete: 1, semFim: true, chaves: [{ em: 0, x: z, y, z, alto, alfa }, { em: 8, x: z + anda, curva: 'reta' }] }));
const MATO = 0x1b1458;
const LUA = (x = 1.7, y = -1.62, alto = 1.3, n = 3): Ator[] => [LUZ(0x8a7cff, [{ em: 0, x, y, z: 6.2, alto: alto * 2.6, alfa: 0.8 }], { junto: true }), L(n, [{ em: 0, x, y, z: 6, alto }], { junto: true })];
/** Pedras da rua em tiras, roxas quando a rua ja virou o jogo. */
const PEDRAS = (tinta?: number): Ator[] => [4.3, 3.3, 2.6, 1.95, 1.62, 1.36, 1.14, 0.95, 0.8].map((z, i): Ator => ({ imagem: 'velha/pedras', repete: 1, semFim: true, tinta, ordem: z < 1 ? 1.13 + z * 0.01 : undefined, chaves: [{ em: 0, x: i * 1.3, y: CHAO + 0.2 + z * 0.02, z, alto: 0.4 + z * 0.04 }] }));
const NOITE = 0xa898e8;
/** A rua dela depois que virou o jogo: casas tortas, arvore no asfalto e nevoa. */
const JOGO = (nevoa = 0.7, z = 3.5): Ator[] => [
  CEU([[0, 0.72]], 0xa090ff),
  { imagem: 'pepe/predios', pe, repete: 1, semFim: true, tinta: 0x40388c, chaves: [{ em: 0, x: 0.4, y: 0.44, z: z + 1.6, alto: 2.3 }] },
  ...[0, 3, 5, 1, 6, 2, 4].map((n, i) => Z(n, [{ em: 0, x: (i - 3) * 1.75, y: CHAO + 0.03, z, alto: n === 6 ? 1.35 : 1.8 }], { pe, repete: 0, vira: i % 2 > 0, tinta: 0x9c90d8 })),
  ...PEDRAS(NOITE), ...NEVOA(nevoa),
];
const ARVORE = (n: 0 | 1, x: number, z: number, alto = 1.5, vira = false): Ator => L(n, [{ em: 0, x, y: CHAO + 0.06, z, alto }], { pe, vira, tinta: z > 2.4 ? 0x9a94d8 : 0xffffff });
const LARGO_TORTO = (nevoa = 0.7): Ator[] => [...JOGO(nevoa), ARVORE(1, -1.9, 2.7, 1.7), ARVORE(0, 1.95, 2.8, 1.7, true)];
/** Galhos quase pretos colados na camera, para dar fundura. */
const FRENTE = (abre = 1): Ator[] => [L(0, [{ em: 0, x: -0.98 * abre, y: 0.62, z: 0.8, alto: 1.15 }], { pe, tinta: 0x120c26 }), L(0, [{ em: 0, x: 1.02 * abre, y: 0.66, z: 0.74, alto: 1.15 }], { pe, vira: true, tinta: 0x120c26 })];
/** Armario velho no mesmo marrom do armario do bicho. */
const MARROM = 0xeeff88;
const ARMARIO = (n: 6 | 7, x: number, z: number, alto: number, quando: [number, number], mais: Partial<Ator> = {}): Ator => L(n, [{ em: 0, x, y: CHAO + 0.02, z, alto }], { pe, quando, tinta: MARROM, ...mais });
/** Coisa que vem de longe e passa do lado da camera. */
const PASSA = (peca: (c: Chave[], m: Partial<Ator>) => Ator, lado: number, z: number, alto = 1.6): Ator => peca([{ em: 0, x: lado * (1.15 + (z % 0.7) * 0.5), y: CHAO + 0.06, z, alto }, { em: 4.4, z: z - 6, curva: 'reta' }], { pe, vira: lado > 0 });
const FAGULHA: Mundo['campos'] = [{ quantos: 34, cor: 0xff9a4a, tam: 0.006, z: [0.6, 3], anda: [0.06, -0.16], alfa: 0.9 }];
const garrafa = (em: number, x: number, y: number, z: number): Ator[] => [C(9, [{ em: em - 0.6, x: x * 0.2, y: -0.2, z: 2, alto: 0.34 }, { em, x, y, z, alto: 0.34, giro: 5, curva: 'reta' }], { quando: [em - 0.6, em] }), C(10, [{ em, x, y, z, alto: 0.25 }, { em: em + 0.15, alto: 0.6, curva: 'bate' }, { em: em + 0.75, alto: 0.66, alfa: 0 }], { quando: [em, em + 0.75] })];
const BICHO = { quanto: 0.02, ritmo: 0.007 };
const PES = CHAO + 0.06;
/** Onde cai, no mundo, o ponto (px, py) de uma casa de 440 presa pelo pe em `b`: para prender uma coisa na outra. */
const PRESO = (b: Required<Pick<Chave, 'em' | 'x' | 'y' | 'alto'>> & Chave, px: number, py: number, mais: Partial<Chave> = {}): Chave => {
  const [u, v, g] = [((px - 220) / 440) * b.alto, ((py - 440) / 440) * b.alto, b.giro ?? 0];
  return { em: b.em, x: b.x + u * Math.cos(g) - v * Math.sin(g), y: b.y + u * Math.sin(g) + v * Math.cos(g), giro: g, ...mais };
};
/** Os olhos dela no escuro do armario, pela fresta da porta. So depende do armario: o lugar atras pode mudar. */
const FRESTA = (x: number, z: number, alto: number, de: number, ate: number): Ator[] => {
  const y = CHAO + 0.02; const treme = (em: number, g: number) => ({ em, x, y, alto, giro: g });
  const k = [treme(0, 0), ...[de + 0.75, de + 1.45].flatMap((e) => [treme(e, 0), treme(e + 0.05, 0.02), treme(e + 0.12, -0.02), treme(e + 0.19, 0.015), treme(e + 0.26, 0)]), treme(ate, 0)];
  const olha = ([[de + 0.1, 220, 300, 0], [de + 0.32, 220, 228, 0], [de + 0.7, 220, 228, 0], [de + 0.85, 200, 230, -0.06], [de + 1.25, 200, 230, -0.06], [de + 1.4, 240, 230, 0.06], [de + 1.8, 240, 230, 0.06], [de + 1.95, 220, 222, 0], [ate - 0.22, 220, 222, 0], [ate - 0.02, 220, 330, 0]] as const)
    .map(([em, px, py, giro]): Chave => ({ ...PRESO({ em, x, y, alto }, px, py - 34), z, alto: (140 / 440) * alto * 1.12, giro, curva: 'bate' }));
  const porta = (n: number, a: number, b: number): Ator => ({ imagem: `velha/fresta${n}`, pe, tinta: n ? MARROM : undefined, quando: [a, b], chaves: k.map((c) => ({ ...c, z: z + (n ? -0.004 : 0.004) })) });
  return [porta(0, de, ate), { imagem: 'espia/{ela}', quando: [de + 0.08, ate - 0.14], chaves: olha }, porta(1, de, de + 0.16), porta(2, de + 0.16, ate - 0.14), porta(1, ate - 0.14, ate)];
};

// ---- o bar fechado, de madrugada
const BX = 3.9; // a Velha fica aqui, no canto da porta
const ZT = 1.7; // o balcao
const TOPO = 0.03; // a beirada de cima do balcao
const BREU = 0x6c64a8;
const BAR_FECHADO = (): Ator[] => [
  ...BOTECO().filter((o) => o.luz === undefined).map((o) => (o.imagem === 'velha/piso' ? { ...o, tinta: 0x8a78c0 } : { ...o, tinta: BREU })),
  LUZ(0x6a80ff, [{ em: 0, x: BX + 1.45, y: -0.25, z: 2.6, alto: 1.7, alfa: 0.55 }]), LUZ(0xffa040, [{ em: 0, x: BX, y: -0.35, z: 2.25, alto: 1.9, alfa: 0.75 }]),
  T(12, [{ em: 0, x: BX - 1.75, y: CHAO + 0.02, z: 2.35, alto: 0.85 }], { pe, tinta: 0x9088c0 }), T(12, [{ em: 0, x: BX + 1.75, y: CHAO + 0.02, z: 1.95, alto: 0.85 }], { pe, tinta: 0xa098cc, vira: true }), E(6, [{ em: 0, x: BX + 2.35, y: CHAO + 0.02, z: 2.3, alto: 1 }], { pe, tinta: 0x9088c0 }),
  E(12, [{ em: 0, x: BX, y: -0.68, z: 2.05, alto: 0.4 }], { balanca: { quanto: 0, ritmo: 0.0016, giro: 0.04 } }),
];
const BALCAO = (mais: Partial<Ator> = {}): Ator[] => [[BX - 0.2, false], [BX - 2.76, true]].map(([x, v]): Ator => ({ imagem: 'velha/bancada', vira: v as boolean, tinta: 0xd8c4d8, chaves: [{ em: 0, x: x as number, y: TOPO + 0.21, z: ZT, alto: 0.42 }], ...mais }));
/** Perto da lente: a luminaria apagada. */
const FECHADO = (x: number): Ator[] => [COLADO(0, x + 0.95, -0.4, 0.82, 0.45, { tinta: 0x3c3050 })];
const [PRAT_X, PRAT_Z] = [BX - 0.42, 1.95];
const ESTRADO = (n: 0 | 1 | 2, chaves: Chave[] = [], mais: Partial<Ator> = {}): Ator => E(n, [{ em: 0, x: PRAT_X, y: 0.12, z: PRAT_Z, alto: 0.86 }, ...chaves], { pe, ...mais });
const RIVAL_X = BX + 0.72;
/** Garrafa que escorrega la de cima e some atras do balcao; o respingo sobe da cor dela. */
const QUEDA = (em: number, x: number, n: 13 | 14 | 15, cor: 12 | 13 | 14): Ator[] => [
  T(n, [{ em: em - 0.5, x: x - 0.1, y: -0.62, z: 1.86, alto: 0.24, giro: -0.6 }, { em: em - 0.38, x: x - 0.04, y: -0.6 }, { em, x, y: 0.2, giro: 3, curva: 'acelera' }], { quando: [em - 0.5, em] }),
  Q(cor, [{ em, x, y: 0.16, z: 1.8, alto: 0.08 }, { em: em + 0.14, y: 0.1, alto: 0.36, curva: 'bate' }, { em: em + 0.4, y: 0.24, alto: 0.3, curva: 'acelera' }], { pe, quando: [em, em + 0.4] }),
];
/** A baforada sobe do balcao numa coluna e fecha no formato do sinal. */
const SINAL_DE_PERIGO = (em: number, x: number, y: number, alto: number, n: number, coluna: 8 | 9 | 10, ate: number): Ator[] => [
  Q(coluna, [{ em, x, y: 0.2, z: 1.83, alto: 0.1 }, { em: em + 0.35, y: 0.14, alto: alto * 0.95, curva: 'bate' }, { em: em + 0.55, y: y + alto * 0.3, alto: alto * 0.8, alfa: 0 }], { pe, quando: [em, em + 0.55] }),
  Q(n, [{ em: em + 0.28, x, y: y + 0.12, z: 1.82, alto: alto * 0.3 }, { em: em + 0.55, y, alto: alto * 1.1, curva: 'bate' }, { em: em + 0.7, alto }, { em: ate - 0.3, y: y - 0.05 }, { em: ate, y: y - 0.3, alto: alto * 1.15, alfa: 0 }], { quando: [em + 0.28, ate], balanca: { quanto: 0.01, ritmo: 0.003, giro: 0.03 } }),
];

// ---- a rua virando o jogo
const PEDACO = { bar: [[0, 373], [373, 1240], [1240, 1536]], casas: [[0, 383], [383, 700], [700, 1201], [1201, 1536]] } as const;
/** Cada casa de pe, ate a fumaca chegar nela: ai ela encolhe, e a torta estica no lugar. */
const VIRA_CASA = (rua: 'bar' | 'casas', i: number, x0: number, em: number, torta: number, alto: number): Ator[] => {
  const [a, b] = PEDACO[rua][i]; const x = x0 + ((a + b) / 2 / 1536 - 0.5) * LARGO; const h = rua === 'bar' ? 1.994 : 1.876; const base = { x, y: CHAO + 0.01, z: 2.6 };
  return [
    { imagem: `velha/rua-${rua}-${i}`, pe, quando: [0, em + 0.4], chaves: [{ em: 0, ...base, alto: h }, { em }, { em: em + 0.12, giro: 0.04, alto: h * 1.04 }, { em: em + 0.4, giro: -0.06, alto: h * 0.72, alfa: 0, curva: 'acelera' }] },
    Z(torta, [{ em: em + 0.16, ...base, z: 2.62, alto: alto * 0.6, giro: 0.1, alfa: 0 }, { em: em + 0.26, alfa: 1 }, { em: em + 0.5, alto: alto * 1.1, giro: -0.05, curva: 'bate' }, { em: em + 0.8, alto, giro: 0 }], { pe, quando: [em + 0.16, FIM], tinta: 0xc8bcf0 }),
  ];
};
/** Arvore que racha a rua e cresce em quatro tempos. */
const BROTA = (em: number, x: number, z: number, alto: number, vira = false): Ator[] => [8, 9, 10, 11].map((n, i) => Z(n, [{ em: em + i * 0.24, x, y: CHAO + 0.07, z, alto: alto * 0.92 }, { em: em + i * 0.24 + 0.12, alto: alto * 1.05, curva: 'bate' }, { em: em + i * 0.24 + 0.24, alto }], { pe, vira, quando: [em + i * 0.24, i === 3 ? FIM : em + i * 0.24 + 0.24] }));
const POSTE_VIRA = (em: number, x: number, z: number): Ator[] => [
  Z(12, [{ em: 0, x, y: CHAO + 0.02, z, alto: 1.05 }, { em }, { em: em + 0.15, giro: 0.12, curva: 'bate' }], { pe, quando: [0, em + 0.15] }), LUZ(0xffc050, [{ em: 0, x, y: -0.36, z: z - 0.02, alto: 0.8 }], { quando: [0, em] }),
  Z(7, [{ em: em + 0.15, x, y: CHAO + 0.02, z, alto: 0.85, giro: 0.15 }, { em: em + 0.4, alto: 1.15, giro: -0.03, curva: 'bate' }, { em: em + 0.6, giro: 0 }], { pe, quando: [em + 0.15, FIM] }),
];
const SURGE = (n: number, em: number, x: number, z: number, alto: number): Ator => Z(n, [{ em, x, y: CHAO + 0.05, z, alto: alto * 0.2 }, { em: em + 0.25, alto: alto * 1.1, curva: 'bate' }, { em: em + 0.4, alto }], { pe, quando: [em, FIM] });
/** A frente da fumaca: chega em x no segundo CHEGA(x). */
const [SAI, PASSO] = [0.75, 1.6];
const CHEGA = (x: number) => SAI + (x - 0.35) / PASSO;

// ---- a tela do computador: a imagem do varal, do tamanho certo dentro do monitor
const MONITOR = { em: 0, x: 0.55, y: 0.52, alto: 1.08 };
const TELA = (() => { const c = PRESO(MONITOR, 219.5, 252.5); return { x: c.x ?? 0, y: c.y ?? 0, alto: (187 / 440) * MONITOR.alto }; })();
const VARAL_CAM = MIRA(3.6, 0.08, 1.65, 1.68, 0.29);
const NA_TELA = (x: number, y: number, z: number, alto: number): Chave => { const d = z - (VARAL_CAM.z ?? 0); return { em: 0, x: TELA.x + ((x - (VARAL_CAM.x ?? 0)) / d) * TELA.alto, y: TELA.y + ((y - (VARAL_CAM.y ?? 0)) / d) * TELA.alto, z: 1.594, alto: (alto / d) * TELA.alto }; };

/** O copao da mesa do computador, com ela dentro batendo no vidro. */
const NO_COPO = (i: 0 | 1 | 2 | 3, chaves: (Required<Pick<Chave, 'em' | 'x' | 'y' | 'alto'>> & Chave)[], quando: [number, number], px: number, py: number, tam: number, giro = 0, some = false): Ator[] => {
  const dela = chaves.map((b, k) => PRESO(b, px, py, { z: 1, alto: (tam / 440) * b.alto, giro: giro + (b.giro ?? 0), ...(some && k === chaves.length - 1 ? PRESO(b, 262, 236, { alto: 0.02, giro: giro - 0.5 }) : {}) }));
  return [T(8 + i, chaves.map((b) => ({ z: 1.004, ...b })), { pe, quando }), { imagem: 'copo/{ela}', quando, chaves: dela, balanca: { quanto: 0.004, ritmo: 0.017, giro: 0.05 } }, { imagem: `velha/vidro${i}`, pe, quando, chaves: chaves.map((b) => ({ z: 0.996, ...b })) }];
};

export const MAIS_UMA = CINE('mais-uma', 'musica-partida', '#1a1040', [
  // O bar ja fechou. So sobraram ela, o copo e a outra.
  TOMADA(4, {
    escuro: [700, 0], sons: [[0.8, 'tique'], [1.7, 'copo'], [2.6, 'tique']],
    camera: [{ em: 0, x: BX + 0.9, y: -0.2, z: -1 }, { em: 2, x: BX + 0.2, y: -0.06, z: -0.12 }, { em: 4, x: BX + 0.14, y: -0.05, z: 0.14 }],
    atores: [...BAR_FECHADO(), ...FECHADO(BX), ESTRADO(0), ...BALCAO(), C(12, [{ em: 0, x: BX - 0.5, y: TOPO + 0.05, z: 1.68, alto: 0.13 }], { pe }),
      T(0, [{ em: 0, x: BX - 0.15, y: 0.14, z: 1.8, alto: 0.6, giro: -0.05 }, { em: 1.1, giro: 0.07 }, { em: 2.3, giro: -0.07 }, { em: 3.3, giro: 0.06 }, { em: 4, giro: -0.04 }], { pe }),
      SOMBRA(RIVAL_X, 1.5), ELA('parada', [{ em: 0, x: RIVAL_X, y: CHAO, z: 1.5, alto: 0.8 }], { vira: true })], mundo: { campos: PO },
    nome: VELHA, falaEm: 1.7, texto: 'SÓ MAIS UMA.', textoEm: { tam: 36 },
  }),
  // Perde o equilibrio devagar, agarra a prateleira, e a prateleira vem junto. So o copo se salva.
  TOMADA(3.4, {
    tremor: [0, 2], sons: [[0.2, 'derrapa'], [1.1, 'prende'], [1.75, 'arremesso'], [2.15, 'pancada'], [2.2, 'quebra']],
    camera: [{ em: 0, x: BX + 0.1, y: -0.05, z: 0.14 }, { em: 1.6, x: BX - 0.1, y: -0.08, z: 0.42 }, { em: 2.15, x: BX, y: -0.03, z: 0.32, curva: 'bate' }, { em: 3.4, x: BX - 0.02, z: 0.48 }],
    atores: [...BAR_FECHADO(), ...FECHADO(BX), ...BALCAO(),
      T(0, [{ em: 0, x: BX - 0.15, y: 0.14, z: 1.8, alto: 0.6, giro: -0.04 }, { em: 0.35, giro: 0.12 }], { pe, quando: [0, 0.35] }),
      T(1, [{ em: 0.35, x: BX - 0.12, y: 0.14, z: 1.8, alto: 0.62, giro: 0.1 }, { em: 0.7, giro: -0.04 }, { em: 0.95, giro: 0.08 }, { em: 1.2, x: BX - 0.2, giro: -0.14 }], { pe, quando: [0.35, 1.2] }),
      T(2, [{ em: 1.2, x: BX - 0.2, y: 0.14, z: 1.8, alto: 0.62, giro: -0.08 }, { em: 1.7, giro: -0.02, curva: 'bate' }, { em: 2.1, x: BX - 0.3, y: 0.8, giro: -0.35, curva: 'acelera' }], { pe, quando: [1.2, 2.1] }),
      ESTRADO(0, [{ em: 1.2 }, { em: 1.35, giro: 0.03 }], { quando: [0, 1.35] }), ESTRADO(1, [{ em: 1.35, giro: 0.03 }, { em: 1.7, giro: 0.09, curva: 'bate' }, { em: 2.15, y: 0.42, giro: 0.4, curva: 'acelera' }, { em: 2.3, y: 0.38, giro: 0.36, curva: 'bate' }], { quando: [1.35, FIM] }),
      T(3, [{ em: 2.05, x: BX - 0.12, y: 0.5, z: 1.79, alto: 0.44 }, { em: 2.25, y: 0.08, curva: 'bate' }, { em: 2.5, y: 0.1 }, { em: 2.72, y: 0.62, curva: 'acelera' }], { pe, quando: [2.05, 2.72] }), poeira(2.2, BX - 0.3, 0.14, 1.77, 0.5), poeira(2.2, BX + 0.2, 0.14, 1.77, 0.4),
      T(4, [{ em: 2.65, x: BX + 0.12, y: 0.5, z: 1.79, alto: 0.4 }, { em: 2.85, y: 0.12, curva: 'bate' }, { em: 3.4 }], { pe, quando: [2.65, FIM], balanca: { quanto: 0, ritmo: 0.008, giro: 0.04 } }),
      PA('CRÁS!', 2.18, BX - 0.62, -0.3, 1.6, 0.27, -0.1, 0.8), SOMBRA(RIVAL_X, 1.5), ELA('parada', [{ em: 0, x: RIVAL_X, y: CHAO, z: 1.5, alto: 0.8 }], { vira: true, quando: [0, 2.2] }), R(0, [{ em: 2.2, x: RIVAL_X, y: CHAO, z: 1.5, alto: 0.84 }, { em: 2.35, x: RIVAL_X + 0.08, alto: 0.8, curva: 'bate' }], { pe, vira: true, quando: [2.2, FIM], respira: VIVA })], mundo: { campos: PO },
  }),
  // As garrafas caem la atras, uma por uma, e cada uma sobe em forma de aviso. Silencio. E ainda tinha mais uma.
  TOMADA(9.9, {
    silencio: [7.9, 1.25], tremor: [0, 2], sons: [[0.5, 'respingo'], [0.65, 'nuvem'], [1.75, 'respingo'], [1.9, 'nuvem'], [2.95, 'respingo'], [3.1, 'nuvem'], [4.1, 'respingo'], [4.25, 'nuvem'], [5.2, 'respingo'], [5.35, 'nuvem'], [6.3, 'explode'], [6.35, 'respingo'], [6.6, 'nuvem'], [7.3, 'risadona'], [9.15, 'copo'], [9.2, 'plim']],
    camera: [{ em: 0, x: BX + 0.1, y: -0.06, z: 0.3 }, { em: 2.9, x: BX + 0.14, y: -0.1, z: 0.12 }, { em: 5.2, x: BX + 0.12, y: -0.16, z: -0.12 }, { em: 6.3, y: -0.18, z: -0.2 }, { em: 6.8, x: BX + 0.1, y: -0.25, z: -0.6, curva: 'bate' }, { em: 8, y: -0.23, z: -0.4 }, { em: 10, x: BX + 0.1, y: -0.05, z: 0.3 }],
    atores: [...BAR_FECHADO(), ...FECHADO(BX), ESTRADO(1, [{ em: 0, y: 0.38, giro: 0.36 }], { quando: [0, 4.1] }), ESTRADO(2, [{ em: 4.1, y: 0.38, giro: 0.36 }], { quando: [4.1, FIM] }), ...BALCAO(),
      T(4, [{ em: 0, x: BX + 0.12, y: 0.12, z: 1.79, alto: 0.4 }, { em: 0.3 }, { em: 0.5, y: 0.6, curva: 'acelera' }], { pe, quando: [0, 0.5] }),
      ...QUEDA(0.5, BX - 0.35, 13, 12), ...SINAL_DE_PERIGO(0.62, BX - 0.35, -0.2, 0.36, 0, 8, 2), ...QUEDA(1.75, BX + 0.05, 15, 13), ...SINAL_DE_PERIGO(1.87, BX + 0.05, -0.24, 0.42, 1, 9, 3.2),
      ...QUEDA(2.95, BX - 0.45, 14, 14), ...SINAL_DE_PERIGO(3.07, BX - 0.4, -0.27, 0.5, 2, 10, 4.35), ...QUEDA(4.1, BX, 13, 12), ...SINAL_DE_PERIGO(4.22, BX - 0.02, -0.3, 0.58, 3, 8, 5.45), ...QUEDA(5.2, BX - 0.4, 15, 13), ...SINAL_DE_PERIGO(5.32, BX - 0.36, -0.34, 0.66, 4, 9, 6.5),
      ...[-0.5, -0.1, 0.25].flatMap((dx, i) => QUEDA(6.3, BX + dx, ([13, 14, 15] as const)[i], ([12, 14, 13] as const)[i])),
      LUZ(0x9a40ff, [{ em: 6.35, x: BX - 0.2, y: -0.4, z: 1.95, alto: 0.4 }, { em: 6.8, alto: 2.6, curva: 'bate' }, { em: 8 }, { em: 8.7, alfa: 0 }], { quando: [6.35, 8.7] }),
      Q(10, [{ em: 6.35, x: BX - 0.2, y: 0.2, z: 1.84, alto: 0.2 }, { em: 6.65, y: 0.14, alto: 1.05, curva: 'bate' }, { em: 6.85, alfa: 0 }], { pe, quando: [6.35, 6.85] }),
      Q(5, [{ em: 6.6, x: BX - 0.2, y: -0.2, z: 1.82, alto: 0.4 }, { em: 6.85, y: -0.46, alto: 1.16, curva: 'bate' }, { em: 7.05, alto: 1.08 }, { em: 7.3 }], { quando: [6.6, 7.3] }), Q(6, [{ em: 7.3, x: BX - 0.2, y: -0.46, z: 1.82, alto: 1.12 }, { em: 7.42, giro: -0.05 }, { em: 7.56, giro: 0.04 }, { em: 7.7, giro: -0.05 }, { em: 7.95, giro: 0 }], { quando: [7.3, 7.95] }), Q(7, [{ em: 7.95, x: BX - 0.2, y: -0.46, z: 1.82, alto: 1.1 }, { em: 8.6, y: -0.62, alto: 1.3, alfa: 0, curva: 'reta' }], { quando: [7.95, 8.6] }),
      // a que faltava
      T(13, [{ em: 8.3, x: BX - 0.05, y: -0.72, z: 1.86, alto: 0.24, giro: -0.6 }, { em: 8.8, giro: -0.3 }, { em: 9.15, y: 0.2, giro: 2.6, curva: 'acelera' }], { quando: [8.3, 9.15] }), PA('PLIM.', 9.2, BX - 0.05, -0.14, 1.75, 0.15, 0.04, 0.8, '#d8ff70'),
      SOMBRA(RIVAL_X + 0.08, 1.5), R(0, [{ em: 0, x: RIVAL_X + 0.08, y: CHAO, z: 1.5, alto: 0.8 }, { em: 1.75 }, { em: 1.9, x: RIVAL_X + 0.12, alto: 0.84, curva: 'bate' }, { em: 2.95 }], { pe, vira: true, quando: [0, 3.2], respira: VIVA }), ELA('apanha', [{ em: 3.2, x: RIVAL_X + 0.14, y: CHAO, z: 1.5, alto: 0.84 }, { em: 3.35, alto: 0.8, curva: 'bate' }, { em: 4.3 }, { em: 4.45, x: RIVAL_X + 0.22, curva: 'bate' }], { vira: true, quando: [3.2, 6.6], sacode: 0.003 }),
      PORRE(4, [{ em: 6.6, x: RIVAL_X + 0.26, y: CHAO - 0.12, z: 1.5, alto: ALTO }, { em: 6.75, y: CHAO + 0.02, curva: 'acelera' }], { pe, vira: true, quando: [6.6, FIM], sacode: 0.003 }), poeira(6.75, RIVAL_X + 0.26, CHAO + 0.02, 1.48, 0.3)], mundo: { campos: PO },
  }),
  // O balcao treme, a garra agarra a beirada, e ela levanta do tamanho do bar.
  TOMADA(4.2, {
    tremor: [1, 6], sons: [[0.2, 'grave'], [0.8, 'garra'], [1.6, 'grave'], [2.45, 'rugido'], [2.5, 'quebra'], [3.5, 'passinhos']],
    camera: [{ em: 0, x: BX + 0.05, y: 0, z: 0.55 }, { em: 0.8, x: BX - 0.12, z: 0.66 }, { em: 1.6, x: BX + 0.02, y: -0.04, z: 0.6 }, { em: 2.4, z: 0.55 }, { em: 2.8, x: BX + 0.12, y: -0.2, z: -0.4, curva: 'bate' }, { em: 4.2, y: -0.18, z: -0.28 }],
    atores: [...BAR_FECHADO(), ...FECHADO(BX), ESTRADO(2, [{ em: 0, y: 0.38, giro: 0.36 }]), ...BALCAO({ sacode: 0.006 }),
      LUZ(0xff7a20, [{ em: 1.3, x: BX, y: 0, z: 1.9, alto: 0.3 }, { em: 1.9, alto: 1 }, { em: 2.7, y: -0.3, alto: 2.8, curva: 'bate' }], { quando: [1.3, FIM] }),
      T(5, [{ em: 0.55, x: BX - 0.42, y: -0.42, z: 1.66, alto: 0.3 }, { em: 0.8, y: 0.09, curva: 'acelera' }, { em: 0.88, y: 0.13, alto: 0.28 }, { em: 1, y: 0.1, alto: 0.3 }], { pe, quando: [0.55, 2.45] }), PA('TUM!', 0.8, BX - 0.42, -0.24, 1.55, 0.16, -0.08, 0.7), poeira(0.82, BX - 0.42, TOPO + 0.12, 1.67, 0.16),
      T(7, [{ em: 1.35, x: BX, y: 0.6, z: 1.8, alto: 0.6 }, { em: 1.8, y: 0.05, curva: 'bate' }, { em: 2.35 }, { em: 2.45, y: 0.1 }], { pe, quando: [1.35, 2.45], respira: BICHO }),
      ...NUVEM(2.4, BX - 0.1, 0.05, 1.86, 1.5, 12, 0.8, { tinta: LILAS_FUNDO }), T(6, [{ em: 2.45, x: BX - 0.12, y: 0.3, z: 1.66, alto: 0.7 }, { em: 2.8, y: 0.14, alto: 1.42, curva: 'bate' }, { em: 3, alto: 1.34 }], { pe, quando: [2.45, FIM], respira: BICHO }),
      // a fumaca puxa garrafa, bobe e caco para o corpo dela
      ...Array.from({ length: 9 }, (_, i): Ator => { const a = i * 0.7; const [x, y] = [BX - 0.1 + Math.cos(a) * 1.5, -0.35 + Math.sin(a) * 0.7]; const em = 2.5 + (i % 5) * 0.14; const c: Chave[] = [{ em, x, y, z: 1.72, alto: 0.17 }, { em: em + 0.75, x: BX - 0.1 + Math.cos(a) * 0.2, y: -0.25 + Math.sin(a) * 0.1, alto: 0.12, giro: 6, curva: 'acelera' }]; const q: Partial<Ator> = { quando: [em, em + 0.75] }; return i % 3 === 0 ? C(4, c, q) : i % 3 === 1 ? C(9, c, q) : { imagem: 'velha/caco', chaves: c, ...q }; }),
      PORRE(4, [{ em: 0, x: RIVAL_X + 0.26, y: CHAO + 0.02, z: 1.5, alto: ALTO }], { pe, vira: true, quando: [2.42, 3], sacode: 0.004 }), SUSTO(0, [{ em: 3, x: RIVAL_X + 0.26, y: CHAO, z: 1.5, alto: 0.7 }, { em: 3.15, y: CHAO - 0.12, curva: 'bate' }, { em: 3.35, y: CHAO, curva: 'acelera' }, { em: 4.2, x: RIVAL_X + 0.9, y: CHAO + 0.1, z: 0.95 }], { pe, quando: [3, FIM], balanca: { quanto: 0.02, ritmo: 0.018, giro: 0.05 } })], mundo: { campos: FAGULHA },
  }),
  // A fumaca sai pela porta e a rua vai virando o jogo por onde ela passa.
  TOMADA(6.6, {
    fundo: MATO, tremor: [0, 3], sons: [[0.4, 'onda'], [0.55, 'entorta'], [2, 'apaga'], [2.4, 'brota'], [3.1, 'entorta'], [4.1, 'brota'], [4.8, 'entorta'], [5.1, 'grave']],
    camera: [MIRA(0, 0.45, 1.6, 2.1, 0.27), MIRA(0.8, 0.65, 1.6, 2.05, 0.27), { ...MIRA(4.3, 5.6, 1.6, 2.05, 0.27), curva: 'reta' }, { em: 5.2, x: 5.7, y: -0.62, z: -0.7 }, { em: 6.6, x: 5.75, y: -0.66, z: -0.55 }],
    atores: [CEU([[0, 0.97]]), LUZ(0x8a7cff, [{ em: 0, x: 6.6, y: -2.05, z: 6.4, alto: 2 }, { em: 4.3 }, { em: 5.2, alto: 6, curva: 'bate' }]), L(3, [{ em: 0, x: 6.6, y: -2.05, z: 6.3, alto: 0.7 }, { em: 4.3 }, { em: 5.2, alto: 4, curva: 'bate' }, { em: 6.6, alto: 4.2 }]),
      { imagem: 'pepe/predios', pe, repete: 2, tinta: 0x343c78, chaves: [{ em: 0, x: 1.3, y: 0.4, z: 6, alto: 2.4 }] }, { imagem: 'pepe/predios', pe, repete: 3, tinta: 0x5058a0, chaves: [{ em: 0, x: 0.4, y: 0.42, z: 3.9, alto: 1.9 }] },
      FACHADA(false, -LARGO, true), ...VIRA_CASA('bar', 0, 0, 0.5, 0, 1.7), ...VIRA_CASA('bar', 1, 0, 0.7, 1, 2.35), ...VIRA_CASA('bar', 2, 0, CHEGA(1.98), 2, 1.95), ...VIRA_CASA('casas', 0, LARGO, CHEGA(3.06), 3, 1.95), ...VIRA_CASA('casas', 1, LARGO, CHEGA(4.18), 6, 1.4), ...VIRA_CASA('casas', 2, LARGO, CHEGA(5.5), 4, 1.85), ...VIRA_CASA('casas', 3, LARGO, CHEGA(6.82), 5, 1.75), Z(3, [{ em: 0, x: 8.4, y: CHAO + 0.02, z: 2.65, alto: 1.9 }], { pe, tinta: 0xc8bcf0, vira: true }),
      { imagem: 'velha/calcada', repete: 3, tinta: 0xa898d8, chaves: [{ em: 0, x: 0, y: CHAO + 0.09, z: 2.59, alto: 0.19 }] }, ...PEDRAS(0xd0c4f0),
      ...POSTE_VIRA(CHEGA(1.35), 1.35, 2.2), ...POSTE_VIRA(CHEGA(4.9), 4.9, 2.2), ...BROTA(CHEGA(2.35), 2.35, 1.95, 1.25), ...BROTA(CHEGA(3.75), 3.7, 1.9, 1.15, true), ...BROTA(CHEGA(6.1), 6.35, 1.9, 1.3), SURGE(14, CHEGA(3), 3, 1.75, 0.5), SURGE(13, CHEGA(4.4), 4.45, 1.85, 0.66), SURGE(15, CHEGA(5.4), 5.5, 1.8, 0.7),
      // o rastro: bancos de fumaca que ficam para tras, e a onda na frente
      ...Array.from({ length: 11 }, (_, i) => { const x = 0.3 + i * 0.55; const em = CHEGA(x) - 0.15; return Q(15, [{ em, x, y: CHAO + 0.06, z: 2.05 + (i % 3) * 0.16, alto: 0.4 }, { em: em + 0.3, alto: 1.05, curva: 'bate' }, { em: em + 0.75 }, { em: em + 1.5, alto: 0.7, alfa: 0 }], { pe, vira: i % 2 > 0, quando: [em, em + 1.5] }); }),
      Q(11, [{ em: 0.35, x: 0.1, y: CHAO + 0.05, z: 2.3, alto: 0.3 }, { em: SAI, x: 0.35, z: 2.05, alto: 1.15, curva: 'bate' }, { em: 5, x: 0.35 + (5 - SAI) * PASSO, curva: 'reta' }, { em: 5.8, x: 8.6, curva: 'reta' }], { pe, quando: [0.35, 5.8], balanca: { quanto: 0.02, ritmo: 0.006, giro: 0.04 } }),
      SUSTO(0, [{ em: 0, x: 1.05, y: CHAO + 0.02, z: 1.5, alto: 0.72 }, { em: 0.5, x: 1.35 }, { em: 4.3, x: 6.9, curva: 'reta' }, { em: 5.4, x: 9, curva: 'reta' }], { pe, quando: [0, 5.4], balanca: { quanto: 0.03, ritmo: 0.017, giro: 0.06 } }),
      ...[[-0.4, 0.8], [2.7, 0.78]].map(([x, z], i) => L(0, [{ em: 0, x, y: 0.64, z, alto: 1.05 }], { pe, vira: i % 2 > 0, tinta: 0x120c26, quando: [i ? CHEGA(x) : 0, FIM] })),
      { recado: { texto: 'SOBREVIVA', cor: '#d8ff70', meio: true, contorno: '#1a0a26' }, quando: [5.1, FIM], chaves: [{ em: 5.1, x: 5.72, y: -0.5, z: 1, alto: 0.34 }, { em: 5.28, alto: 0.24, curva: 'bate' }, { em: 6.6, alto: 0.255 }] }], mundo: { campos: FAGULHA },
  }),
  // Corre para a camera, com o bicho atras chegando.
  TOMADA(2.9, {
    fundo: MATO, tremor: [2, 7], sons: [[0.2, 'pisao'], [0.9, 'pisao'], [1.3, 'quebra'], [2, 'pisao'], [2.4, 'quebra']],
    camera: [{ em: 0, y: 0, z: -0.15, giro: -0.02 }, { em: 1.8, x: 0.05, giro: 0.02 }, { em: 3.2, x: -0.03, giro: -0.02 }],
    atores: [...LUA(-1.9), ...JOGO(0.6, 4), ...Array.from({ length: 12 }, (_, i) => PASSA((c, m) => (i % 4 === 1 ? Z(13, c, m) : i % 4 === 3 ? Z(7, c, m) : L(i % 3 ? 0 : 1, c, m)), i % 2 ? 1 : -1, 1.4 + i * 0.6, i % 4 === 1 ? 0.8 : 1.6)),
      D(1, [{ em: 0, x: 0.5, y: CHAO + 0.02, z: 4, alto: 1.6 }, { em: 1.8, x: 0.36, z: 2.9 }, { em: 3.2, x: 0.32, z: 2.2, alto: 1.5, curva: 'acelera' }], { pe, anima: { casas: [1, 2], ms: 330 }, balanca: { quanto: 0.035, ritmo: 0.0095 } }), SUSTO(0, [{ em: 0, x: -0.22, y: CHAO, z: 1.65, alto: 0.78 }, { em: 1.8, x: -0.3, z: 1.42 }, { em: 3.4, x: -0.34, z: 1.2 }], { pe, balanca: { quanto: 0.028, ritmo: 0.016, giro: 0.05 } }), SOMBRA(-0.26, 1.7),
      ...garrafa(1.3, -0.85, -0.05, 1.2), ...garrafa(2.4, 0.75, -0.12, 1.15), { ...PA('CRÁS!', 1.3, -0.8, -0.32, 1.15, 0.15, -0.1), ordem: 0.5 }, { ...PA('CRÁS!', 2.4, 0.72, -0.36, 1.1, 0.15, 0.1, 0.8), ordem: 0.5 }], mundo: { campos: [{ quantos: 60, cor: 0xb8b0ff, tam: 0.005, z: [0.4, 3], anda: [0.2, -0.1], alfa: 0.6 }] },
    texto: '"PEGA NA MÃO DE DEUS E VAI!"', falaEm: 0.3, textoEm: { tam: 34 },
  }),
  // De lado: ele chega, arma e a patada joga ela dentro do armario. A porta fecha sozinha.
  TOMADA(3.8, {
    fundo: MATO, tremor: [0, 3], congela: [1.59, 0.4], sons: [[0.2, 'rugido'], [1.2, 'arremesso'], [1.5, 'pancada'], [2.6, 'pancada'], [3.3, 'porta']],
    camera: [MIRA(0, -0.35, 1.6, 1.85, 0.3), MIRA(1.4, -0.05, 1.6, 1.7, 0.3), { em: 1.7 }, MIRA(2.7, 1.35, 1.6, 1.75, 0.3), MIRA(4.1, 1.75, 1.6, 1.8, 0.3)],
    atores: [...LUA(-1.9), ...JOGO(), ARVORE(1, -1.9, 2.7, 1.7), ARVORE(0, 0.9, 2.8, 1.7, true), ARVORE(0, 3, 2.7, 1.7), ARMARIO(7, 1.75, 1.72, 1.25, [0, 3.3]), ARMARIO(6, 1.75, 1.72, 1.25, [3.3, FIM], { chaves: [{ em: 3.3, x: 1.75, y: CHAO + 0.02, z: 1.72, alto: 1.25, giro: 0.05 }, { em: 3.5, giro: -0.03 }, { em: 3.7, giro: 0 }] }),
      D(3, [{ em: 0, x: -2.1, y: PES, z: 1.6, alto: 1.3 }, { em: 1.15, x: -0.75, curva: 'bate' }], { pe, quando: [0, 1.2] }), D(4, [{ em: 1.2, x: -0.8, y: PES, z: 1.6, alto: 1.25, giro: -0.12 }, { em: 1.5, x: -0.45, giro: 0.04, curva: 'acelera' }, { em: 1.9 }, { em: 2.7, x: -1.9, curva: 'acelera' }], { pe, quando: [1.2, 2.7], respira: BICHO }), ...BAFORADA(0, 1.2, 9, -1.3, 0.2, 1.75, 0.35, [-0.5, -0.1], 1.1, { tinta: LILAS_FUNDO }),
      SOMBRA(0.35, 1.55, 0.1, CHAO, { quando: [0, 1.5] }), ELA('apanha', [{ em: 0, x: 0.35, y: CHAO, z: 1.55, alto: 0.8 }], { vira: true, quando: [0, 1.5] }), VOA(3, [{ em: 1.5, x: 0.4, y: 0, z: 1.55, alto: 0.74 }, { em: 2.6, x: 1.72, y: -0.02, z: 1.66, giro: 6.2, alto: 0.62, curva: 'reta' }], { quando: [1.5, 2.6] }), ELA('apanha', [{ em: 2.6, x: 1.75, y: CHAO - 0.05, z: 1.7, alto: 0.76 }], { quando: [2.6, 3.3], sacode: 0.006 }),
      estouro(1.5, 0.4, 0, 1.58, 1.2), PA('PÁ!', 1.5, 0.45, -0.52, 1.5, 0.36, -0.1, 1), ...NUVEM(2.6, 1.75, 0.3, 1.8, 1, 8, 0.9, { tinta: LILAS_FUNDO })],
  }),
  // A porta abre uma fresta: so os olhos dela, espiando. Ai a brasa acende: ele ja estava la dentro.
  TOMADA(5.2, {
    fundo: MATO, silencio: [2.1, 1], tremor: [0, 3], congela: [4.5, 0.3], sons: [[0.35, 'porta'], [1.2, 'tique'], [1.9, 'tique'], [3, 'fogo'], [4.4, 'quebra'], [4.42, 'rugido']],
    camera: [MIRA(0, 0, 1.65, 1.8, 0.3), MIRA(1, 0, 1.65, 1.22, 0.42), MIRA(2.7, 0, 1.65, 1.16, 0.43), MIRA(3.4, 0, 1.65, 1.5, 0.3), MIRA(4.3, 0, 1.65, 1.42, 0.31), MIRA(4.8, 0, 1.65, 1.95, 0.3, { curva: 'bate' }), MIRA(5.2, 0, 1.65, 1.88, 0.3)],
    atores: [...FRENTE(1.2), ...LUA(-1.9), ...LARGO_TORTO(0.8), ARMARIO(6, 0, 1.65, 1.25, [0, 0.4]), ...FRESTA(0, 1.65, 1.25, 0.4, 2.75), ARMARIO(6, 0, 1.65, 1.25, [2.75, 3.05]), ...NUVEM(2.85, 0, 0.12, 1.6, 0.85, 11, 0.45, { tinta: LILAS_FUNDO }), D(14, [{ em: 3.05, x: 0, y: CHAO + 0.02, z: 1.65, alto: 1.1 }, { em: 3.9 }, { em: 4, giro: 0.03 }, { em: 4.1, giro: -0.03 }, { em: 4.2, giro: 0.03 }, { em: 4.3, giro: -0.03 }], { pe, quando: [3.05, 4.4] }), LUZ(0xff7a20, [{ em: 3.05, x: 0.02, y: -0.1, z: 1.6, alto: 0.1 }, { em: 3.5, alto: 0.6 }], { quando: [3.05, 4.4] }), LUZ(0xff7a20, [{ em: 4.4, x: 0, y: 0, z: 1.8, alto: 1 }, { em: 4.6, alto: 2.6, curva: 'bate' }], { quando: [4.4, FIM] }),
      D(5, [{ em: 4.4, x: 0, y: CHAO + 0.02, z: 1.65, alto: 1.22 }, { em: 4.6, alto: 1.32, curva: 'bate' }], { pe, quando: [4.4, FIM], respira: BICHO }), ...NUVEM(4.4, 0, 0.1, 1.8, 1.3, 10, 1.2, { tinta: LILAS_FUNDO }), estouro(4.4, 0, 0, 1.7, 1.9), PA('CRÁS!', 4.4, -0.82, -0.3, 1.5, 0.27, -0.1, 0.8),
      SUSTO(0, [{ em: 4.4, x: 0.1, y: CHAO, z: 1.55, alto: 0.4 }, { em: 4.7, x: 0.28, y: 0.35, z: 1.35, alto: 0.7, curva: 'bate' }, { em: 5.2, x: 0.33, z: 1.25 }], { pe, quando: [4.4, FIM], sacode: 0.005 })],
    texto: '"AQUI ELE NÃO ME ACHA."', falaEm: 0.8, falaAte: 2.8, textoEm: { tam: 34 },
  }),
  // Despeja no copo. Ela boia, e a camera chega no vidro.
  TOMADA(2.4, {
    fundo: MATO, sons: [[0.1, 'balde'], [1, 'agua']],
    camera: [MIRA(0, 0.05, 1.6, 1.95, 0.29), MIRA(1.1, 0.08, 1.6, 1.7, 0.3), { em: 2.4, x: 0.08, y: 0.13, z: 0.68 }],
    atores: [...LUA(-1.9), ...LARGO_TORTO(0.8), D(7, [{ em: 0, x: 0, y: PES, z: 1.6, alto: 1.25 }], { pe, respira: BICHO }), VOA(3, [{ em: 0.25, x: 0.17, y: -0.42, z: 1.58, alto: 0.08 }, { em: 0.5, x: 0.12, y: -0.38, alto: 0.42, giro: 0.8, curva: 'bate' }, { em: 1, x: 0.08, y: 0.02, alto: 0.32, giro: 3, curva: 'acelera' }], { quando: [0.25, 1] }),
      { imagem: 'copo/{ela}', quando: [1, FIM], balanca: { quanto: 0.006, ritmo: 0.014, giro: 0.08 }, chaves: [{ em: 1, x: 0.075, y: 0.05, z: 1.597, alto: 0.225 }, { em: 1.25, y: 0.13, curva: 'bate' }, { em: 1.6, y: 0.075 }, { em: 2.4 }] }, { imagem: 'velha/copo-cheio', pe, quando: [1, FIM], respira: BICHO, chaves: [{ em: 0, x: 0, y: PES, z: 1.594, alto: 1.25 }] }],
  }),
  // Vira de uma vez, e ela la dentro: escorrega a cada gole, sobe de novo, e no terceiro vai.
  TOMADA(2.5, {
    fundo: MATO, sons: [[0.4, 'gole'], [1.1, 'gole'], [1.8, 'gole']],
    camera: [{ em: 0, x: 0.27, y: 0, z: 0.72 }, { em: 0.35, x: 0.26 }, { em: 1.1, x: 0.14, y: 0.03, z: 0.42 }, { em: 2.5, x: 0.08, y: 0.06, z: 0.24 }],
    atores: (() => {
      const b = ([[0, 1.1, 0], [0.4, 1.1, 0], [0.6, 1.14, -0.04], [0.9, 1.1, -0.02], [1.1, 1.1, -0.02], [1.3, 1.14, -0.05], [1.6, 1.1, -0.02], [1.8, 1.1, -0.02], [2, 1.15, -0.06], [2.5, 1.12, -0.03]] as const).map(([em, alto, giro]) => ({ em, x: 0, y: 0.63, alto, giro }));
      const onde = [[338, 158], [338, 158], [303, 150], [330, 160], [334, 160], [292, 150], [318, 156], [318, 156], [258, 166], [258, 166]];
      return [...LUA(-1.9), ...LARGO_TORTO(0.8), D(9, b.map((c) => ({ z: 1.6, ...c })), { pe, ordem: 0.5 }), { vitima: 0, ordem: 0.496, quando: [0, 2], balanca: { quanto: 0.003, ritmo: 0.018, giro: 0.07 }, chaves: b.slice(0, 9).map((c, i) => PRESO(c, onde[i][0], onde[i][1], { z: 1.6, alto: i === 8 ? 0.12 : 0.27, giro: i === 8 ? -1.6 : -0.55 })) }, { imagem: 'velha/copo-gole', pe, ordem: 0.492, chaves: b.map((c) => ({ z: 1.6, ...c })) }] as Ator[];
    })(),
  }),
  // Careta.
  TOMADA(2.1, {
    fundo: MATO, sons: [[0.4, 'desgosto']],
    camera: [{ em: 0, y: 0.07, z: -0.04 }, { em: 0.4, z: 0.1, curva: 'bate' }, { em: 2.1, z: 0.16 }],
    atores: [...LUA(-1.9), ...LARGO_TORTO(0.8), D(10, [{ em: 0, x: 0, y: 0.63, z: 1.6, alto: 1.06 }, { em: 0.4, alto: 1.16, curva: 'bate' }], { pe, ordem: 0.5, sacode: 0.004 })],
    nome: VELHA, falaEm: 0.5, texto: 'TÁ QUENTE.', textoEm: { tam: 36 },
  }),
  // Cospe com fogo e tudo. A camera segue ela ate a lua.
  TOMADA(3.2, {
    fundo: MATO, tremor: [5, 1], sons: [[0.5, 'bafo'], [0.55, 'explode'], [1, 'arremesso']],
    camera: [{ em: 0, x: 0.1, y: 0.07, z: 0.05 }, { em: 0.5 }, { em: 0.9, x: 0.3, z: -0.2, curva: 'bate' }, { em: 1.5, x: 0.6, y: -0.05, z: -0.1 }, { em: 3.2, x: 2.3, y: -1.55, z: 2.7 }],
    atores: [LUZ(0x8a7cff, [{ em: 0, x: 2.7, y: -1.62, z: 6.2, alto: 3.4, alfa: 0.8 }]), L(3, [{ em: 0, x: 2.7, y: -1.62, z: 6, alto: 1.4 }]), ...JOGO(0.7, 4.2), ARVORE(1, -1.9, 2.7, 1.7), D(10, [{ em: 0, x: -0.45, y: 0.68, z: 1.6, alto: 1.2 }, { em: 0.5, alto: 1.28 }], { pe, ordem: 0.5, quando: [0, 0.5], sacode: 0.012 }), { imagem: 'velha/cospe', pe, ordem: 0.5, quando: [0.5, FIM], respira: BICHO, chaves: [{ em: 0.5, x: -0.45, y: 0.68, z: 1.6, alto: 1.28 }] }, LUZ(0xff7a20, [{ em: 0.5, x: 0.35, y: -0.05, z: 1.55, alto: 0.3 }, { em: 0.8, alto: 1.8, curva: 'bate' }, { em: 3.2, alto: 0.9 }], { quando: [0.5, FIM] }),
      ...FITA(0.55, 2.9, 34, 0.02, 0.02, 1.57, 0.44, [0.75, -0.16], 0.75, { tinta: 0xff8a2a }), ...FITA(0.52, 2.9, 30, 0.02, -0.03, 1.57, 0.46, [0.34, -0.05], 0.4, { tinta: 0xff9a2a, ordem: 0.45 }), ...FITA(0.6, 2.9, 26, 0, 0.02, 1.54, 0.26, [0.6, -0.08], 0.55, { tinta: 0xffd040 }),
      VOA(3, [{ em: 0.5, x: 0.2, y: -0.05, z: 1.5, alto: 0.3 }, { em: 1.1, x: 0.85, y: -0.25, z: 1.7, alto: 0.72, giro: 3, curva: 'bate' }, { em: 3.2, x: 2.65, y: -1.58, z: 5.4, alto: 0.6, giro: 15, curva: 'reta' }], { quando: [0.5, FIM], ordem: 0.6 }), ...Array.from({ length: 14 }, (_, i) => { const u = i / 13; return LIMPA(FUMO(1 + u * 1.95, 1, 0.75 + u * 1.75, -0.2 - u * 1.25, 1.75 + u * 3.45, 0.3 + u * 0.35, [0, 0.1], { tinta: i % 2 ? 0xffb060 : 0xffd0a0 })); })], mundo: { campos: FAGULHA },
  }),
  // A lua leva a pancada.
  TOMADA(3, {
    fundo: 0x0e0b34, tremor: [2, 6], congela: [0.9, 0.45], sons: [[0, 'vento'], [0.8, 'explode'], [0.82, 'pancada'], [2.3, 'derrapa']],
    camera: [{ em: 0, y: 0.09, z: -0.4, giro: -0.1 }, { em: 0.8, z: -0.1, giro: 0, curva: 'acelera' }, { em: 1.1, z: -0.4, curva: 'bate' }, { em: 2.1, z: -0.15 }, { em: 3.2, y: 0.16, z: -0.2 }],
    atores: [CEU([[0, 0.99]]), LUZ(0x8a7cff, [{ em: 0, x: 0, y: 0, z: 2.2, alto: 3.6 }]), L(3, [{ em: 0, x: 0, y: 0, z: 2, alto: 1.6 }], { quando: [0, 0.8] }), L(12, [{ em: 0.8, x: 0, y: 0, z: 2, alto: 1.6 }, { em: 0.9, giro: 0.05 }, { em: 1.05, giro: -0.04 }, { em: 1.2, giro: 0 }], { quando: [0.8, FIM] }),
      VOA(3, [{ em: 0, x: -0.6, y: 0.5, z: 0.7, alto: 0.4 }, { em: 0.8, x: 0, y: 0, z: 1.9, alto: 0.72, giro: 7, curva: 'acelera' }], { quando: [0, 0.8] }), VOA(2, [{ em: 0.8, x: 0, y: 0, z: 1.9, alto: 0.78 }, { em: 2.2 }, { em: 3.2, y: 1.5, giro: 0.3, curva: 'acelera' }], { quando: [0.8, FIM] }), estouro(0.8, 0, 0, 1.92, 2), ...NUVEM(0.85, 0, 0.05, 1.97, 1.25, 11, 0.8, { tinta: LILAS }), PA('POOOM!', 0.8, 0.85, -0.5, 1.7, 0.36, 0.1, 1.5)], mundo: { campos: ESTRELAS },
  }),
  // Cai no varal, ja com pregador. A imagem fica parada.
  TOMADA(3.6, {
    fundo: MATO, sons: [[0.7, 'solta'], [2, 'puf'], [2.9, 'desgosto']],
    camera: [MIRA(0, 0.2, 1.68, 1.95, 0.29), MIRA(1.5, 0.2, 1.68, 1.85, 0.29), VARAL_CAM], mundo: { mao: 0 },
    atores: [...LUA(-1.9, -1.62, 1.3, 12), ...LARGO_TORTO(0.8), L(9, [{ em: 0, x: 0.75, y: CHAO + 0.05, z: 1.75, alto: 1.15 }, { em: 0.7 }, { em: 0.85, y: CHAO + 0.09, curva: 'bate' }, { em: 1.2, y: CHAO + 0.05 }], { pe }),
      SUSTO(1, [{ em: 0.2, x: 0.75, y: -1.3, z: 1.7, alto: 0.72 }, { em: 0.7, y: 0.02, curva: 'acelera' }, { em: 0.85, y: 0.1, curva: 'bate' }, { em: 1.2, y: 0.02 }, { em: 1.6, giro: 0.08 }, { em: 2.1, giro: -0.07 }, { em: 2.6, giro: 0.05 }, { em: 3.1, giro: 0 }], { quando: [0.2, FIM] }),
      D(12, [{ em: 0, x: -0.6, y: CHAO + 0.04, z: 1.6, alto: 1.15 }, { em: 1.4 }, { em: 2, alto: 0.8, curva: 'acelera' }], { pe, quando: [0, 2.05], sacode: 0.005 }), ...NUVEM(1.85, -0.6, 0.1, 1.55, 0.95, 12, 0.6, { tinta: LILAS }), SOMBRA(-0.6, 1.6, 0.1, CHAO, { quando: [2.05, FIM] }), V(6, [{ em: 2.05, x: -0.6, y: CHAO + 0.01, z: 1.6, alto: 0.88 }, { em: 2.8 }, { em: 2.9, y: CHAO - 0.07, curva: 'bate' }, { em: 3.1, y: CHAO + 0.01, curva: 'acelera' }], { pe, quando: [2.05, FIM] }), PA('HIC!', 2.8, -0.08, -0.22, 1.45, 0.2, 0.1, 0.7)],
  }),
  // ELIMINADA. A camera se afasta, e aquilo era a tela do computador dela.
  TOMADA(3.3, {
    sons: [[0.3, 'derrota'], [2.2, 'tique']],
    camera: [{ em: 0, x: TELA.x, y: TELA.y + TELA.alto * 0.03, z: 1.594 - TELA.alto * 0.81 }, { em: 1.2 }, { em: 2.8, x: 0.14, y: 0.2, z: -0.18 }, { em: 3.6, z: -0.2 }], mundo: { mao: 0 },
    atores: [...QUARTO(0.35, true), LUZ(0x40d8ff, [{ em: 0, x: 0.5, y: -0.05, z: 1.75, alto: 1.5, alfa: 0.7 }]), { imagem: 'velha/mesa-pc', pe, chaves: [{ em: 0, x: 0.72, y: 1.13, z: 1.605, alto: 0.918 }] }, L(14, [{ ...MONITOR, z: 1.6 }], { pe }),
      { imagem: 'velha/tela', chaves: [{ em: 0, x: TELA.x, y: TELA.y, z: 1.597, alto: TELA.alto }] }, SUSTO(1, [NA_TELA(0.75, 0.02, 1.7, 0.72)]), { recado: { texto: 'ELIMINADA', cor: '#ff5a6a', meio: true, contorno: '#1a0a26' }, quando: [0.3, FIM], chaves: [{ em: 0.3, x: TELA.x, y: TELA.y - 0.06, z: 1.59, alto: 0.11 }, { em: 0.45, alto: 0.078, curva: 'bate' }] },
      V(1, [{ em: 0, x: -1.35, y: 0.6, z: 1.3, alto: 1.05 }, { em: 1.6 }, { em: 2.3, x: -0.52, curva: 'bate' }], { pe, respira: VIVA })],
  }),
  // Meio-dia, e ela nem piscou.
  TOMADA(2.7, {
    sons: [[0.2, 'tique'], [0.8, 'tique']],
    camera: [{ em: 0, x: 1.12, y: -0.4, z: 0.95 }, { em: 0.6, z: 1.02 }, { em: 1.3, x: 0, y: 0.03, z: -0.2 }, { em: 2.7, z: -0.1 }],
    atores: [...QUARTO(-1.25, true), LUZ(0xffc060, [{ em: 0, x: -1.4, y: 0.02, z: 2.59, alto: 1.9 }]), L(17, [{ em: 0, x: -1.42, y: 0.02, z: 2.58, alto: 0.78 }]), L(16, [{ em: 0, x: 1.3, y: -0.5, z: 2.5, alto: 0.62 }]), V(1, [{ em: 0, x: 0, y: 0.42, z: 1, alto: 0.84 }], { pe, respira: VIVA }), LUZ(0x40d8ff, [{ em: 0, x: 0, y: 0.26, z: 0.98, alto: 0.9, alfa: 0.35 }])],
    nome: VELHA, falaEm: 1.1, texto: 'SÓ MAIS UMA.', textoEm: { tam: 36 },
  }),
  // Pega o copo da mesa. Tem gente dentro. Olha para a camera... e bebe.
  TOMADA(6, {
    escuro: [0, 600], silencio: [2.9, 1.1], sons: [[0.2, 'copo'], [1, 'vidrinho'], [1.5, 'vidrinho'], [2, 'vidrinho'], [4.2, 'gole'], [4.8, 'gole'], [5.4, 'gole']],
    camera: [{ em: 0, x: 0.02, y: 0.02, z: -0.05 }, { em: 0.7, x: 0.2, y: 0.03, z: 0.25 }, { em: 1.6, x: 0.24, y: 0.05, z: 0.42 }, { em: 2.85, z: 0.45 }, { em: 2.9, x: 0.08, y: 0.04, z: 0.02, curva: 'bate' }, { em: 4, z: 0.1 }, { em: 6, x: 0.05, z: 0.2 }],
    atores: [...QUARTO(-1.25, true), LUZ(0xffc060, [{ em: 0, x: -1.4, y: 0.02, z: 2.59, alto: 1.9 }]), L(17, [{ em: 0, x: -1.42, y: 0.02, z: 2.58, alto: 0.78 }]), L(16, [{ em: 0, x: 1.3, y: -0.5, z: 2.5, alto: 0.62 }]),
      ...NO_COPO(0, [{ em: 0, x: 0, y: 0.75, alto: 0.86 }, { em: 0.45, x: 0, y: 0.44, alto: 0.86, curva: 'bate' }, { em: 1.6, x: 0, y: 0.44, alto: 0.86 }], [0, 1.6], 361, 256, 88), ...NO_COPO(1, [{ em: 1.6, x: 0, y: 0.44, alto: 0.88 }, { em: 1.75, x: 0, y: 0.44, alto: 0.86 }, { em: 2.9, x: 0, y: 0.44, alto: 0.86 }], [1.6, 2.9], 361, 264, 88),
      ...NO_COPO(2, [{ em: 2.9, x: 0, y: 0.44, alto: 0.86 }, { em: 4.05, x: 0, y: 0.44, alto: 0.86 }], [2.9, 4.05], 366, 298, 74), ...NO_COPO(3, [{ em: 4.05, x: 0, y: 0.44, alto: 0.86 }, { em: 4.35, x: 0, y: 0.44, alto: 0.88, giro: -0.03 }, { em: 4.7, x: 0, y: 0.44, alto: 0.86 }, { em: 5, x: 0, y: 0.44, alto: 0.88, giro: -0.03 }, { em: 5.35, x: 0, y: 0.44, alto: 0.86 }, { em: 5.7, x: 0, y: 0.44, alto: 0.88, giro: -0.04 }], [4.05, FIM], 292, 268, 70, -0.6),
      LUZ(0x40d8ff, [{ em: 0, x: 0, y: 0.26, z: 0.98, alto: 0.9, alfa: 0.25 }])],
  }),
]);
