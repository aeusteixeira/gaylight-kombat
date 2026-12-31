import type { Musica } from '../../som/musicas';
import type { Som } from '../../som/som';
import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** Os tres especiais da Velha em cinema: TA FRAQUINHO (50), ALGUEM TEM FOGO? (100) e SO MAIS UMA PARTIDA (supremo).
 *  Aqui todo tempo e em SEGUNDOS dentro do plano (camera, `em`, `quando`, sons): TOMADA converte para fracao.
 *  Regra de leitura: cada acao dura pelo menos meio segundo, e cada pancada fica quase um segundo na tela.
 *  A imagem vai de y = -0.43 a 0.33 (altura de tela, a distancia 1): embaixo fica a faixa da legenda.
 *  As trilhas (musica-rodando, musica-fogo, musica-partida) seguem estes tempos: mexeu na duracao, mexe nelas. */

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
const CINE = (id: string, musica: Musica, contorno: string, planos: Plano[]): Cena => ({ id, faixa: 52, rodape: 124, baixo: true, vinheta: 0.85, musica, texto: { cor: '#fff2c8', contorno }, planos });

const pe = true;
const FIM = 99; // `quando` ate o fim do plano
const VELHA = { texto: 'A VELHA', cor: 0xb02a6a };
const CHAO = 0.4;
/** Camera a distancia `d` de quem esta em z, com o pe dela em `py` da tela. */
const MIRA = (em: number, x: number, z: number, d: number, py = 0.28, mais: Partial<Chave> = {}, chao = CHAO): Chave => ({ em, x, y: chao - py * d, z: z - d, ...mais });
const casa = (folha: string) => (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: [folha, n], chaves, ...mais });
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
const ELA = (pose: 'parada' | 'apanha', chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ pose, pe, chaves, respira: { quanto: 0.012, ritmo: 0.006 }, ...(pose === 'apanha' ? { quadro: 0 } : {}), ...mais });
const VIVA = { quanto: 0.014, ritmo: 0.0045 }; // folego
const LUZ = (cor: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ luz: cor, chaves, ...mais });
/** O clarao da pancada fica atras de quem apanha, para ela nunca sumir. */
const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ peca: ['sinuca', 4], chaves: [{ em, x, y, z: z + 0.04, alto: alto * 0.3 }, { em: em + 0.1, alto, curva: 'bate' }, { em: em + 0.25 }, { em: em + 0.5, alto: alto * 1.08, alfa: 0 }], quando: [em, em + 0.5] });
const poeira = (em: number, x: number, y: number, z: number, alto: number, giro = 0): Ator => ({ peca: ['pangare2', 15], pe, chaves: [{ em, x, y, z, giro, alto: alto * 0.3 }, { em: em + 0.3, alto, curva: 'bate' }, { em: em + 1.1, alto: alto * 1.2, alfa: 0 }], quando: [em, em + 1.1] });
const SOMBRA = (x: number, z: number, alto = 0.1, y = CHAO, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0, x, y, z: z + 0.02, alto }], ...mais });
/** Letra que bate na tela junto com a pancada e fica tempo de ler. */
const PA = (texto: string, em: number, x: number, y: number, z: number, alto: number, giro = 0, dura = 0.85, cor = '#fff2a0'): Ator => ({ recado: { texto, cor, meio: true, contorno: '#1a0a26' }, quando: [em, em + dura], chaves: [{ em, x, y, z, alto: alto * 1.35, giro }, { em: em + 0.12, alto, curva: 'bate' }, { em: em + dura - 0.15 }, { em: em + dura, alfa: 0 }] });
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

// ---------------------------------------------------------------- ALGUEM TEM FOGO?

const CEU = (alturas: [em: number, altura: number][], tinta?: number): Ator => ({ imagem: 'pepe/ceu', junto: true, cobre: true, tinta, chaves: alturas.map(([em, a]) => ({ em, x: 0, y: -36 + a * 66, z: 30, alto: 104 })) });
const NOITE = 0x4a5296;
const RUA = (noite = false, corre = false): Ator[] => {
  const cor = noite ? NOITE : 0xffffff;
  return [
    { imagem: 'pepe/predios', pe, repete: 2, semFim: corre, tinta: noite ? 0x283468 : 0x9fb4e0, chaves: [{ em: 0, x: 1.3, y: 0.62, z: 6, alto: 2.3 }] },
    { imagem: 'pepe/predios', pe, repete: 2, semFim: corre, tinta: cor, chaves: [{ em: 0, x: 0, y: CHAO + 0.05, z: 3.2, alto: 1.35 }] },
    { imagem: 'pepe/asfalto', repete: 2, semFim: corre, tinta: noite ? 0x7078b0 : cor, chaves: [{ em: 0, x: 0.3, y: CHAO + 0.3, z: 3.18, alto: 0.7 }] },
    ...[3.15, 2.6, 2.05, 1.6, 1.25, 1, 0.8].map((z, i): Ator => { const alto = 0.3 + z * 0.13; return { imagem: 'pepe/asfalto', repete: 2, semFim: corre, tinta: noite ? 0x7078b0 : cor, chaves: [{ em: 0, x: i * 0.7, y: CHAO + alto / 2, z, alto }] }; }),
  ];
};
const nuvem = (x: number, y: number, z: number, alto: number, anda = 0.12, vira = false): Ator => ({ peca: ['metrao', 6], vira, chaves: [{ em: 0, x, y, z, alto }, { em: 6, x: x + anda, curva: 'reta' }] });
const ESTRELAS: Mundo['campos'] = [{ quantos: 130, cor: 0xffffff, tam: 0.008, z: [2, 6], alfa: 0.9 }];
/** Banquinho em cima de banquinho: ela pula, o proximo entra deslizando por baixo, um de cada lado. */
const DEGRAU = 0.62;
const DEGRAUS = 7;
const PASSO = 0.62; // segundos por banquinho
const TORRE = (de: number): Ator[] => Array.from({ length: DEGRAUS }, (_, i) => { const em = de + i * PASSO; return L(21, [{ em, x: i % 2 ? 2.4 : -2.4, y: CHAO - i * DEGRAU, z: 1.52, alto: DEGRAU * 1.22 }, { em: em + PASSO * 0.45, x: 0, curva: 'bate' }], { pe, quando: [em, FIM] }); });
const PULA = (de: number): Chave[] => Array.from({ length: DEGRAUS }).flatMap((_, i): Chave[] => { const em = de + i * PASSO; const y = CHAO - (i + 1) * DEGRAU; return [{ em: em + 0.04 }, { em: em + PASSO * 0.36, y: y - 0.06, curva: 'bate' }, { em: em + PASSO * 0.62, y, curva: 'acelera' }, { em: em + PASSO }]; });
/** O sopro que corre atras dela pela rua. `por` diz onde ela esta em cada segundo. */
const JATO = (de: number, ate: number, por: (seg: number) => number): Ator[] => Array.from({ length: 54 }, (_, i) => {
  const em = de + ((ate - de) * i) / 54;
  const s = ((i * 61) % 23) / 23 - 0.5;
  return FUMO(em, 1.5, por(em) - 0.75 - (i % 4) * 0.22, 0.02 + s * 0.42, 1.62 + (i % 5) * 0.09 - 0.12, 0.62 + (i % 3) * 0.2, [0.9, s * 0.3]);
});
/** Ela voando pela rua: [segundo, x], com um tranco em cada pancada. */
const VOO: [number, number][] = [[0.9, 0.5], [2, 2.9], [2.35, 3], [3.4, 5.3], [3.75, 5.4], [4.8, 7.7], [5.15, 7.8], [6.2, 10.4]];
const ONDE = (seg: number) => { const i = Math.max(1, VOO.findIndex(([t]) => t >= seg)); const [[a, x], [b, y]] = [VOO[i - 1], VOO[i]]; return x + (y - x) * Math.min(1, Math.max(0, (seg - a) / (b - a))); };
export const TEM_FOGO = CINE('tem-fogo', 'musica-fogo', '#4a1a0a', [
  // O isqueiro falha tres vezes. Ela olha para o sol e tem uma ideia.
  TOMADA(4.2, {
    escuro: [450, 0], sons: [[0.6, 'tique'], [1.2, 'tique'], [1.8, 'tique'], [2.8, 'plim']],
    camera: [{ em: 0, x: 0, y: 0.03, z: -0.1 }, { em: 2.5, x: 0.04, z: 0 }, { em: 3.2, x: 0.22, y: -0.04, z: -0.14 }, { em: 4.2, x: 0.25, z: -0.1 }],
    atores: [CEU([[0, 0]]), L(17, [{ em: 0, x: 2.1, y: -1.42, z: 4.6, alto: 1.2 }], { balanca: { quanto: 0.02, ritmo: 0.002, giro: 0.08 } }), LUZ(0xffd070, [{ em: 0, x: 2.1, y: -1.42, z: 4.7, alto: 2.6 }]), ...RUA(), nuvem(-1.7, -0.95, 3.4, 0.7),
      SOMBRA(0.86, 1.8), ELA('parada', [{ em: 0, x: 0.86, y: CHAO, z: 1.8, alto: 0.72 }], { vira: true }),
      V(10, [{ em: 0, x: -0.3, y: 0.4, z: 1, alto: 0.84 }, ...[0.6, 1.2, 1.8].flatMap((em): Chave[] => [{ em }, { em: em + 0.08, y: 0.42, giro: 0.02, curva: 'bate' }, { em: em + 0.25, y: 0.4, giro: 0 }])], { pe, quando: [0, 2.7] }), V(15, [{ em: 2.7, x: -0.3, y: 0.4, z: 1, alto: 0.8 }, { em: 2.9, alto: 0.84, curva: 'bate' }], { pe, quando: [2.7, FIM], respira: VIVA }),
      ...[0.6, 1.2, 1.8].map((em) => LUZ(0xffc040, [{ em, x: -0.02, y: 0.08, z: 0.98, alto: 0.1 }, { em: em + 0.08, alto: 0.34, curva: 'bate' }, { em: em + 0.3, alfa: 0 }], { quando: [em, em + 0.3] }))],
    nome: VELHA, falaEm: 2, texto: 'ALGUÉM TEM FOGO?', textoEm: { tam: 34 },
  }),
  // Banquinho em cima de banquinho ate o espaco. A camera sobe junto, sem perder ela.
  TOMADA(5.8, {
    sons: [[0.5, 'solta'], [1.1, 'solta'], [1.75, 'solta'], [2.4, 'solta'], [3, 'vento'], [3.6, 'solta'], [4.2, 'solta'], [4.9, 'plim']],
    camera: [MIRA(0, 0.25, 1.5, 1.75), MIRA(0.6, 0.1, 1.5, 1.9), { em: 4.9, x: 0.02, y: CHAO - DEGRAUS * DEGRAU - 0.36, z: -0.7, curva: 'reta' }, { em: 5.8, z: -0.35 }],
    atores: [CEU([[0, 0], [0.6, 0], [4.9, 0.95]]), ...RUA(), SOMBRA(1.05, 1.8), ELA('parada', [{ em: 0, x: 1.05, y: CHAO, z: 1.8, alto: 0.72 }], { vira: true }), ...TORRE(0.5),
      nuvem(-1.6, -1.5, 2.6, 0.7, 0.4), nuvem(1.6, -2.1, 2.4, 0.8, -0.4, true), nuvem(-1.3, -2.9, 2.2, 0.8, 0.4), nuvem(1.5, -3.5, 2.6, 0.9, -0.4),
      { peca: ['metrao2', 11], chaves: [{ em: 2.3, x: 2.6, y: -2.6, z: 1.9, alto: 0.6 }, { em: 4.6, x: -2.6, curva: 'reta' }], quando: [2.3, 4.6] },
      V(8, [{ em: 0, x: 0, y: CHAO, z: 1.5, alto: 0.84 }, { em: 0.5 }, ...PULA(0.5)], { pe })], mundo: { campos: [{ quantos: 90, cor: 0xffffff, tam: 0.006, z: [4, 8], alfa: 0.35 }] },
  }),
  // Acende no sol. O sol engasga, tosse tres vezes e apaga. Silencio.
  TOMADA(6.4, {
    silencio: [4.35, 1.6], sons: [[0.9, 'solta'], [1.9, 'fogo'], [2.6, 'tosse'], [3.2, 'tosse'], [3.8, 'tosse'], [4.25, 'puf']],
    camera: [{ em: 0, x: -0.1, y: 0.08, z: -0.5 }, { em: 0.9 }, { em: 2.2, x: 0.2, y: 0.07, z: 0.12 }, { em: 4.2, z: 0.2 }, { em: 4.7, x: 0.12, y: 0.08, z: -0.1, curva: 'bate' }, { em: 6.4, z: 0 }],
    atores: [CEU([[0, 0.97], [4.2, 0.97], [4.5, 1]]),
      LUZ(0xffa030, [{ em: 0, x: 0.72, y: -0.04, z: 2.2, alto: 3 }, { em: 4.2 }, { em: 4.5, alto: 0.4, alfa: 0, curva: 'bate' }], { quando: [0, 4.5] }),
      L(17, [{ em: 0, x: 0.68, y: -0.04, z: 2, alto: 1.3 }], { quando: [0, 2.4], balanca: { quanto: 0.01, ritmo: 0.002, giro: 0.04 } }),
      L(18, [{ em: 2.4, x: 0.68, y: -0.04, z: 2, alto: 1.3 }, ...[2.6, 3.2, 3.8].flatMap((em): Chave[] => [{ em, alto: 1.24 }, { em: em + 0.12, alto: 1.46, giro: 0.06, curva: 'bate' }, { em: em + 0.45, alto: 1.3, giro: 0 }])], { quando: [2.4, 4.3] }),
      L(19, [{ em: 4.3, x: 0.68, y: -0.04, z: 2, alto: 1.1 }, { em: 4.5, alto: 1.3, curva: 'bate' }], { quando: [4.3, FIM] }),
      ...[2.65, 3.25, 3.85].flatMap((em) => SOPRO(em, em + 0.3, 5, 1.12, 0.1, 1.9, 0.2, [0.45, -0.08], 0.8)), ...ESTOURO_DE_FUMO(4.25, 0.68, -0.05, 1.9, 0.9, 8, 1.6),
      L(21, [{ em: 0, x: -1.7, y: 1.36, z: 1.52, alto: 0.95 }, { em: 0.9 }, { em: 1.7, x: -0.44, curva: 'bate' }], { pe }), V(11, [{ em: 0, x: -1.43, y: 0.58, z: 1.5, alto: 0.98 }, { em: 0.9 }, { em: 1.7, x: -0.17, curva: 'bate' }], { pe, respira: { quanto: 0.008, ritmo: 0.004 } }),
      LUZ(0xff7a20, [{ em: 1.8, x: 0.16, y: 0.02, z: 1.45, alto: 0.05 }, { em: 2.2, alto: 0.3 }], { quando: [1.8, FIM] })], mundo: { campos: ESTRELAS },
    texto: '"COF! COF! COF!"', falaEm: 2.6, falaAte: 4.3, textoEm: { tam: 34 },
  }),
  // La embaixo, a cidade apaga.
  TOMADA(3.2, {
    sons: [[0.2, 'apaga']],
    camera: [{ em: 0, x: 1, y: -0.75, z: 1 }, { em: 0.6 }, MIRA(1.5, 0.05, 1.5, 1.6), MIRA(3.2, 0.08, 1.5, 1.45)],
    atores: [CEU([[0, 0.97]]), ...RUA(true), L(19, [{ em: 0, x: 1.35, y: -1.25, z: 4.6, alto: 1.1 }]), SOMBRA(0.15, 1.5), ELA('apanha', [{ em: 0, x: 0.15, y: CHAO, z: 1.5, alto: 0.8 }]), { peca: ['metrao2', 13], pe, chaves: [{ em: 0, x: -0.95, y: CHAO + 0.03, z: 1.65, alto: 1.1 }] }], mundo: { campos: ESTRELAS },
    texto: '"NÃO PAGARAM A LUZ?"', falaEm: 1.4, textoEm: { tam: 34 },
  }),
  // Uma tragada so. O cigarro vira cinza inteiro. Tudo para.
  TOMADA(3.8, {
    silencio: [2.3, 1.45], sons: [[0.7, 'inspira']],
    camera: [{ em: 0, x: 0.02, y: 0.03, z: -0.06 }, { em: 2.2, x: 0, z: 0.03, curva: 'acelera' }, { em: 3.8, z: 0.06 }],
    atores: [CEU([[0, 0.97]]), ...RUA(true), V(3, [{ em: 0, x: 0, y: 0.4, z: 1, alto: 0.84 }], { pe, quando: [0, 0.7], respira: VIVA }), V(12, [{ em: 0.7, x: 0, y: 0.4, z: 1, alto: 0.66 }, { em: 2.2, alto: 0.86 }, { em: 3.5 }, { em: 3.8, alto: 0.78 }], { pe, quando: [0.7, FIM], sacode: 0.003 }),
      LUZ(0xff7a20, [{ em: 0.7, x: 0.2, y: 0.16, z: 0.98, alto: 0.14 }, { em: 1.4, y: 0.2, alto: 0.34 }, { em: 2.2, y: 0.24, alto: 0.06, alfa: 0 }], { quando: [0.7, 2.2] })], mundo: { campos: ESTRELAS },
  }),
  // A baforada sai da boca e leva a outra pela rua: poste, varal, engradado.
  TOMADA(6.4, {
    tremor: [3, 6], sons: [[0.25, 'baforada'], [0.5, 'vento'], [2, 'pancada'], [3.4, 'pancada'], [3.45, 'solta'], [4.8, 'quebra']],
    camera: [MIRA(0, -0.05, 1.55, 1.6), { em: 0.9, x: 0.15 }, { em: 2, x: 2.75, curva: 'acelera' }, { em: 2.35, x: 2.95, curva: 'bate' }, { em: 3.4, x: 5.15, curva: 'reta' }, { em: 3.75, x: 5.35, curva: 'bate' }, { em: 4.8, x: 7.55, curva: 'reta' }, { em: 5.15, x: 7.75, curva: 'bate' }, { em: 6.4, x: 9.4, curva: 'reta' }],
    atores: [CEU([[0, 0.97]]), ...RUA(true, true), V(13, [{ em: 0, x: -0.62, y: 0.47, z: 1.2, alto: 0.98 }], { pe }), ...SOPRO(0.2, 2, 26, -0.12, 0.06, 1.4, 0.34, [1.5, 0], 1), ...JATO(1.5, 6.1, ONDE),
      { peca: ['metrao2', 13], pe, quando: [0, 2], chaves: [{ em: 0, x: 3.05, y: CHAO + 0.03, z: 1.68, alto: 1.1 }] }, L(25, [{ em: 2, x: 3.12, y: CHAO + 0.03, z: 1.68, alto: 1.1 }, { em: 2.2, giro: 0.35, curva: 'bate' }, { em: 2.6, giro: 0.22 }], { pe, quando: [2, FIM] }), L(9, [{ em: 0, x: 5.4, y: CHAO + 0.03, z: 1.64, alto: 1.05 }, { em: 3.4 }, { em: 3.6, giro: 0.3, curva: 'bate' }, { em: 4, giro: 0.18 }], { pe }),
      C(11, [{ em: 0, x: 7.8, y: CHAO + 0.03, z: 1.64, alto: 0.8 }], { pe, quando: [0, 4.8] }), ...[[-0.2, 0.1, 0.8], [0.15, -0.15, 0.95], [0.4, 0.2, 0.7]].map(([x, y, alto]) => C(10, [{ em: 4.8, x: 7.8, y: 0.05, z: 1.58, alto: 0.3 }, { em: 5.1, x: 7.8 + x * 2, y, alto, giro: x * 3, curva: 'bate' }, { em: 5.8, y: y + 0.4, alfa: 0, curva: 'acelera' }], { quando: [4.8, 5.8] })),
      VOA(3, [{ em: 0, x: 0.5, y: 0.08, z: 1.55, alto: 0.72 }, ...VOO.map(([em, x], i): Chave => ({ em, x, y: i % 2 ? -0.02 : 0.06, giro: [0, 1, 1.4, 6.6, 7, 12.8, 13.2, 19][i], curva: 'reta' }))], { quando: [0.9, FIM] }), ELA('apanha', [{ em: 0, x: 0.5, y: CHAO, z: 1.55, alto: 0.8 }], { quando: [0, 0.9], sacode: 0.006 }),
      estouro(2, 3, -0.05, 1.55, 0.95), estouro(3.4, 5.35, -0.05, 1.55, 0.95), estouro(4.8, 7.75, 0, 1.55, 1.1), PA('PÁ!', 2, 2.55, -0.42, 1.45, 0.3, -0.1), PA('PÉIM!', 3.4, 4.9, -0.42, 1.45, 0.3, 0.08), PA('CRÁS!', 4.8, 7.3, -0.42, 1.45, 0.32, -0.08)], mundo: { campos: [{ quantos: 60, cor: 0xe8dcff, tam: 0.006, z: [0.6, 3], anda: [4, 0], alfa: 0.6 }] },
  }),
  // A parede no fim da rua. Gruda, espera, escorrega.
  TOMADA(3.6, {
    fundo: 0x141650, tremor: [8, 0], congela: [0.5, 0.45], sons: [[0.5, 'explode'], [2.1, 'derrapa'], [3.1, 'queda']],
    camera: [{ em: 0, y: 0.05, z: -0.25, giro: -0.08 }, { em: 0.5, z: 0.2, giro: 0.03, curva: 'acelera' }, { em: 1, z: 0, giro: 0, curva: 'bate' }, { em: 3.6, y: 0.06, z: 0.12 }],
    atores: [{ imagem: 'pepe/predios', pe, repete: 2, tinta: NOITE, chaves: [{ em: 0, x: 0.35, y: 1.35, z: 2, alto: 3 }] },
      VOA(2, [{ em: 0, x: 0, y: 0.1, z: 0.5, alto: 0.4, giro: -1 }, { em: 0.5, x: 0, y: -0.06, z: 1.7, alto: 0.95, giro: 0, curva: 'acelera' }, { em: 2 }, { em: 3.5, y: 1, giro: 0.25, curva: 'acelera' }]), estouro(0.5, 0, -0.05, 1.7, 1.9), poeira(0.55, -0.75, 0.55, 1.6, 0.6), poeira(0.55, 0.75, 0.55, 1.6, 0.6), ...ESTOURO_DE_FUMO(0.6, 0, 0.1, 1.85, 1.5, 14, 1.4), PA('POU!', 0.5, -0.72, -0.42, 1.45, 0.34, -0.12, 1.5)],
  }),
  // O sol acende ofendido. Ela bate a cinza na cabeca da outra.
  TOMADA(5, {
    escuro: [0, 500], sons: [[0.5, 'fogo'], [2.1, 'tapinha'], [2.7, 'tapinha']],
    camera: [{ em: 0, x: 0.55, y: -0.3, z: -0.2 }, { em: 0.9 }, MIRA(1.9, 0.18, 1.3, 1.45, 0.3), MIRA(5, 0.2, 1.3, 1.25, 0.31)],
    atores: [CEU([[0, 0.6], [0.5, 0.55], [1.4, 0]]), L(19, [{ em: 0, x: 1.7, y: -1.2, z: 4.6, alto: 1.4 }], { quando: [0, 0.5] }), LUZ(0xffc050, [{ em: 0.5, x: 1.7, y: -1.2, z: 4.7, alto: 0.6 }, { em: 0.9, alto: 3.2, curva: 'bate' }], { quando: [0.5, FIM] }), L(20, [{ em: 0.5, x: 1.7, y: -1.2, z: 4.6, alto: 1.1 }, { em: 0.7, alto: 1.6, curva: 'bate' }, { em: 1.1, alto: 1.4 }], { quando: [0.5, FIM], balanca: { quanto: 0.02, ritmo: 0.003, giro: 0.05 } }), ...RUA(),
      { imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0, x: -1.9, y: CHAO, z: 1.36, alto: 0.1 }, { em: 0.6 }, { em: 1.8, x: -0.02 }] }, SUSTO(3, [{ em: 0, x: 0.44, y: CHAO + 0.16, z: 1.3, alto: 0.74 }], { pe, respira: VIVA }), { peca: ['puxa', 2], pe, tinta: 0xb0a8c0, chaves: [{ em: 0, x: 0.44, y: CHAO + 0.06, z: 1.24, alto: 0.32 }] },
      { imagem: 'velha/cinza', pe, chaves: [{ em: 0, x: -1.9, y: CHAO + 0.02, z: 1.33, alto: 1 }, { em: 0.6 }, { em: 1.8, x: 0.06 }, { em: 2.02 }, { em: 2.12, y: CHAO + 0.06 }, { em: 2.3, y: CHAO + 0.02 }, { em: 2.62 }, { em: 2.72, y: CHAO + 0.06 }, { em: 2.9, y: CHAO + 0.02 }] }], mundo: { campos: [{ quantos: 26, cor: 0xb8b0c0, tam: 0.008, z: [0.8, 2], anda: [0.02, 0.2], alfa: 0.7 }] },
    nome: VELHA, falaEm: 3.1, texto: 'BRIGADA, VIU.', textoEm: { tam: 36 },
  }),
]);

// ---------------------------------------------------------------- SO MAIS UMA PARTIDA

const QUARTO = (x = 0.35): Ator[] => [{ imagem: 'velha/quarto', repete: 1, chaves: [{ em: 0, x, y: 0, z: 2.6, alto: 2.45 }] }];
/** Nevoa em faixas, cada uma na sua distancia, andando para lados diferentes. */
const NEVOA = (alfa: number): Ator[] => ([[4.2, 0.62, 1.5, 0.5], [2.65, 0.46, 0.85, -0.7], [1.9, 0.42, 0.55, 0.6], [1.15, 0.42, 0.34, -0.5]] as const).map(([z, y, alto, anda]): Ator => ({ imagem: 'velha/nevoa', repete: 1, semFim: true, chaves: [{ em: 0, x: z, y, z, alto, alfa }, { em: 8, x: z + anda, curva: 'reta' }] }));
const MATO = 0x1b1458;
const LUA = (x = 1.7, y = -1.62, alto = 1.3, n = 3): Ator[] => [LUZ(0x8a7cff, [{ em: 0, x, y, z: 6.2, alto: alto * 2.6, alfa: 0.8 }], { junto: true }), L(n, [{ em: 0, x, y, z: 6, alto }], { junto: true })];
const MATA = (nevoa = 0.7): Ator[] => [
  CEU([[0, 0.72]], 0xa090ff),
  { imagem: 'velha/mata', pe, repete: 1, semFim: true, chaves: [{ em: 0, x: 0.4, y: 0.72, z: 5, alto: 2.05 }] },
  ...[3.3, 2.7, 2.2, 1.75, 1.4, 1.1, 0.85].map((z, i): Ator => { const alto = 0.34 + z * 0.1; return { imagem: 'velha/chao', repete: 1, semFim: true, tinta: i < 3 ? 0xb0a8e0 : 0xffffff, chaves: [{ em: 0, x: i * 0.9, y: CHAO + alto / 2 - 0.03, z, alto }] }; }),
  ...NEVOA(nevoa),
];
const ARVORE = (n: 0 | 1, x: number, z: number, alto = 1.5, vira = false): Ator => L(n, [{ em: 0, x, y: CHAO + 0.06, z, alto }], { pe, vira, tinta: z > 2.4 ? 0x9a94d8 : 0xffffff });
const CLAREIRA = (nevoa = 0.7): Ator[] => [...MATA(nevoa), ARVORE(1, -1.9, 2.7, 1.7), ARVORE(0, 1.95, 2.8, 1.7, true)];
/** Galhos quase pretos colados na camera, para dar fundura. */
const FRENTE = (abre = 1): Ator[] => [L(0, [{ em: 0, x: -0.98 * abre, y: 0.62, z: 0.8, alto: 1.15 }], { pe, tinta: 0x120c26 }), L(0, [{ em: 0, x: 1.02 * abre, y: 0.66, z: 0.74, alto: 1.15 }], { pe, vira: true, tinta: 0x120c26 })];
/** Armario velho no mesmo marrom do armario do bicho. */
const MARROM = 0xeeff88;
const ARMARIO = (n: 6 | 7, x: number, z: number, alto: number, quando: [number, number], mais: Partial<Ator> = {}): Ator => L(n, [{ em: 0, x, y: CHAO + 0.02, z, alto }], { pe, quando, tinta: MARROM, ...mais });
/** Arvore que vem de longe e passa do lado da camera. */
const PASSA = (n: 0 | 1, lado: number, z: number): Ator => L(n, [{ em: 0, x: lado * (1.15 + (z % 0.7) * 0.5), y: CHAO + 0.06, z, alto: 1.6 }, { em: 4.4, z: z - 6, curva: 'reta' }], { pe, vira: lado > 0 });
const FAGULHA: Mundo['campos'] = [{ quantos: 34, cor: 0xff9a4a, tam: 0.006, z: [0.6, 3], anda: [0.06, -0.16], alfa: 0.9 }];
const garrafa = (em: number, x: number, y: number, z: number): Ator[] => [C(9, [{ em: em - 0.6, x: x * 0.2, y: -0.2, z: 2, alto: 0.34 }, { em, x, y, z, alto: 0.34, giro: 5, curva: 'reta' }], { quando: [em - 0.6, em] }), C(10, [{ em, x, y, z, alto: 0.25 }, { em: em + 0.15, alto: 0.6, curva: 'bate' }, { em: em + 0.75, alto: 0.66, alfa: 0 }], { quando: [em, em + 0.75] })];
const BICHO = { quanto: 0.02, ritmo: 0.007 };
const PES = CHAO + 0.06;
export const MAIS_UMA = CINE('mais-uma', 'musica-partida', '#1a1040', [
  // Cinco da manha, e ela ainda esta la.
  TOMADA(3.5, {
    escuro: [600, 0], sons: [[0.3, 'tique'], [1.1, 'tique'], [1.9, 'tique']],
    camera: [{ em: 0, x: 1.12, y: -0.4, z: 0.95 }, { em: 0.8, z: 1.05 }, { em: 2, x: 0.25, y: 0.09, z: -0.1 }, { em: 3.5, x: 0.12, y: 0.08, z: 0.1 }],
    atores: [...QUARTO(-1.25), LUZ(0x40d8ff, [{ em: 0, x: 0.3, y: 0.05, z: 1.7, alto: 1.5, alfa: 0.7 }]), L(15, [{ em: 0, x: 1.3, y: -0.5, z: 2.5, alto: 0.62 }]), V(0, [{ em: 0, x: 0, y: 0.56, z: 1.6, alto: 0.98 }], { pe, respira: VIVA }),
      C(12, [{ em: 0, x: 0.8, y: 0.58, z: 1.35, alto: 0.26 }], { pe }), C(9, [{ em: 0, x: -0.85, y: 0.58, z: 1.35, alto: 0.4 }], { pe }), C(9, [{ em: 0, x: -1.03, y: 0.6, z: 1.3, alto: 0.36 }], { pe })],
    nome: VELHA, falaEm: 1.8, texto: 'SÓ MAIS UMA.', textoEm: { tam: 36 },
  }),
  // Solta fumaca na tela. Dois olhos acendem la dentro, e um braco de garrafa sai do monitor e puxa a outra.
  TOMADA(5.7, {
    escuro: [0, 400], tremor: [0, 4], sons: [[0.3, 'baforada'], [1.7, 'grave'], [2.8, 'arremesso'], [4.4, 'tunel'], [5, 'puf']],
    camera: [{ em: 0, x: 0.2, y: 0.06, z: -0.34 }, { em: 2.4, x: 0.3, z: -0.24 }, { em: 4.3, x: 0.34, z: -0.18 }, { em: 5, x: 0.45, y: 0.02, z: 0.05 }, { em: 5.7, y: -0.05, z: 1.1, curva: 'acelera' }],
    atores: [...QUARTO(), LUZ(0x40d8ff, [{ em: 0, x: 0.45, y: -0.05, z: 1.75, alto: 1.4 }, { em: 1.7 }, { em: 2.4, alto: 2 }]), LUZ(0xff7a20, [{ em: 1.7, x: 0.45, y: -0.05, z: 1.74, alto: 0.2 }, { em: 2.3, alto: 1.3 }], { quando: [1.7, FIM] }), L(14, [{ em: 0, x: 0.45, y: 0.52, z: 1.6, alto: 1.08 }], { pe }),
      D(13, [{ em: 1.6, x: 0.45, y: -0.05, z: 1.59, alto: 0.2, alfa: 0 }, { em: 2.3, alto: 0.54, alfa: 1 }, { em: 5 }, { em: 5.3, alto: 0.66, curva: 'bate' }], { quando: [1.6, FIM], respira: BICHO }), V(3, [{ em: 0, x: -0.62, y: 0.6, z: 1.35, alto: 1.08 }, { em: 3, x: -0.72 }], { pe, respira: VIVA }), ...SOPRO(0.2, 1.8, 24, -0.16, -0.02, 1.45, 0.2, [0.6, -0.04], 0.9),
      ELA('parada', [{ em: 0, x: 1.42, y: 0.58, z: 1.55, alto: 0.76 }], { vira: true, quando: [0, 2.8] }), ELA('apanha', [{ em: 2.8, x: 1.42, y: 0.58, z: 1.55, alto: 0.76 }], { vira: true, quando: [2.8, 4.3], sacode: 0.005 }),
      VOA(3, [{ em: 4.3, x: 1.36, y: 0.1, z: 1.52, alto: 0.7, giro: 0 }, { em: 5, x: 0.45, y: -0.05, z: 1.57, alto: 0.05, giro: -6, curva: 'acelera' }], { quando: [4.3, 5] }),
      D(15, [{ em: 2.6, x: 0.5, y: -0.03, z: 1.5, alto: 0.1 }, { em: 2.9, x: 0.96, y: 0.06, alto: 0.95, curva: 'bate' }, { em: 4.2, x: 0.98 }, { em: 5, x: 0.46, y: -0.05, alto: 0.05, curva: 'acelera' }], { quando: [2.6, 5] }), ...ESTOURO_DE_FUMO(4.95, 0.45, -0.05, 1.5, 0.5, 9, 0.8)],
    texto: '"EU NEM SEI JOGAR ISSO!"', falaEm: 2.9, falaAte: 4.9, textoEm: { tam: 34 },
  }),
  // Cai no meio da mata. La no fundo, uma brasa passeia na nevoa.
  TOMADA(4.9, {
    fundo: MATO, lugar: 'BOTECO ABANDONADO', escuro: [700, 0], sons: [[0.2, 'vento'], [1.2, 'queda'], [3.5, 'porta']],
    camera: [{ em: 0, x: -0.5, y: -0.62, z: -0.9 }, { em: 0.6 }, MIRA(2, 0, 1.7, 1.75), MIRA(4.9, -0.12, 1.7, 1.45)],
    atores: [...FRENTE(1.15), ...LUA(-1.9), ...MATA(), L(2, [{ em: 0, x: 1.15, y: PES, z: 2.8, alto: 1.35 }], { pe }), LUZ(0xffb040, [{ em: 0, x: 1.15, y: -0.1, z: 2.75, alto: 1.5, alfa: 0.7 }]), L(9, [{ em: 0, x: -1.6, y: CHAO + 0.05, z: 2.6, alto: 0.9 }], { pe }), ARVORE(1, -2.8, 2.9, 1.7), ARVORE(0, 2.7, 2.3, 1.6),
      SOMBRA(0, 1.7), ELA('apanha', [{ em: 0.7, x: 0, y: -1.8, z: 1.7, alto: 0.8 }, { em: 1.2, y: CHAO, curva: 'acelera' }], { quando: [0.7, FIM] }), poeira(1.2, -0.3, CHAO + 0.02, 1.68, 0.3), poeira(1.2, 0.3, CHAO + 0.02, 1.68, 0.3),
      D(13, [{ em: 3, x: -0.95, y: 0.02, z: 2.5, alto: 0.4, alfa: 0 }, { em: 3.6, alfa: 0.9 }, { em: 4.9, x: -0.7, curva: 'reta' }], { quando: [3, FIM], respira: BICHO }), LUZ(0xff5a20, [{ em: 3, x: -0.95, y: 0, z: 2.45, alto: 0.1 }, { em: 3.6, alto: 0.6 }, { em: 4.9, x: -0.7, curva: 'reta' }], { quando: [3, FIM] })],
    texto: '"ONDE É QUE EU TÔ?"', falaEm: 1.9, textoEm: { tam: 34 },
  }),
  // Os olhos chegam perto. Tosse, tosse o braco, e na terceira vira o bicho inteiro.
  TOMADA(6.1, {
    fundo: MATO, tremor: [0, 7], sons: [[0.3, 'grave'], [1.7, 'tosse'], [3, 'tosse'], [4.5, 'tosse'], [4.6, 'rugido']],
    camera: [MIRA(0, 0, 1.9, 1.9), MIRA(1.6, 0, 1.9, 1.6), MIRA(4.3, 0.04, 1.9, 1.35), MIRA(4.9, 0, 1.9, 2.15, 0.3, { curva: 'bate' }), MIRA(6.1, 0, 1.9, 1.95, 0.3)],
    atores: [...LUA(-1.9), ...CLAREIRA(0.85), LUZ(0xff7a20, [{ em: 0, x: 0, y: 0, z: 2, alto: 0.6 }, { em: 4.4 }, { em: 4.8, alto: 2.4, curva: 'bate' }, { em: 6.4, alto: 1.8 }]),
      D(13, [{ em: 0, x: 0, y: CHAO, z: 2.9, alto: 0.7, alfa: 0 }, { em: 0.5, alfa: 1 }, { em: 1.5, z: 1.95, alto: 0.8 }], { pe, quando: [0, 1.65], respira: BICHO }), ...ESTOURO_DE_FUMO(1.5, 0, 0.05, 1.85, 0.6, 7, 1),
      V(4, [{ em: 1.65, x: 0, y: CHAO, z: 1.9, alto: 0.82 }, { em: 1.75, giro: 0.06, curva: 'bate' }, { em: 2.1, giro: 0 }, { em: 2.3, giro: 0.06, curva: 'bate' }, { em: 2.6, giro: 0 }], { pe, quando: [1.65, 2.95] }), V(5, [{ em: 2.95, x: 0, y: CHAO, z: 1.9, alto: 0.8 }, { em: 3.15, alto: 0.95, curva: 'bate' }], { pe, quando: [2.95, 4.5], sacode: 0.006 }),
      ...ESTOURO_DE_FUMO(4.35, 0, 0, 1.8, 1.3, 16, 0.85), ...ESTOURO_DE_FUMO(4.5, 0, 0.1, 2.05, 1.9, 14, 1.4), D(0, [{ em: 4.5, x: 0, y: PES, z: 1.9, alto: 0.9 }, { em: 4.85, alto: 1.42, curva: 'bate' }, { em: 6.4, alto: 1.46 }], { pe, quando: [4.5, FIM], respira: BICHO }),
      PA('COF!', 1.8, 0.62, -0.2, 1.55, 0.21, 0.08, 0.9, '#e8dcff'), PA('COF!', 3, -0.62, -0.25, 1.55, 0.26, -0.08, 0.9, '#e8dcff'), PA('COOOF!', 4.5, 0.88, -0.32, 1.55, 0.3, 0.08, 1.2, '#e8dcff')], mundo: { campos: FAGULHA },
  }),
  // A cara dele, inteira na tela.
  TOMADA(1.8, {
    fundo: MATO, tremor: [2, 5], sons: [[0.1, 'rugido']],
    camera: [{ em: 0, y: 0.08, z: -0.5 }, { em: 0.5, z: 0, curva: 'bate' }, { em: 1.8, z: 0.12 }],
    atores: [...LUA(-1.9), ...CLAREIRA(0.85), LUZ(0xff7a20, [{ em: 0, x: 0, y: 0, z: 1.7, alto: 2 }]), D(8, [{ em: 0, x: 0, y: 0.03, z: 1.6, alto: 1.15 }], { respira: BICHO })], mundo: { campos: FAGULHA },
  }),
  // Corre para a camera, com o bicho atras chegando.
  TOMADA(4, {
    fundo: MATO, tremor: [2, 7], sons: [[0.2, 'pisao'], [0.9, 'pisao'], [1.5, 'quebra'], [2.1, 'pisao'], [2.8, 'quebra'], [3.2, 'pisao'], [3.9, 'pisao']],
    camera: [{ em: 0, y: 0, z: -0.15, giro: -0.02 }, { em: 2.2, x: 0.05, giro: 0.02 }, { em: 4, x: -0.03, giro: -0.02 }],
    atores: [...LUA(-1.9), ...MATA(0.6), ...Array.from({ length: 13 }, (_, i) => PASSA(i % 3 ? 0 : 1, i % 2 ? 1 : -1, 1.4 + i * 0.6)),
      D(1, [{ em: 0, x: 0.5, y: CHAO + 0.02, z: 4, alto: 1.6 }, { em: 2.2, x: 0.36, z: 2.9 }, { em: 4, x: 0.32, z: 2.25, alto: 1.5, curva: 'acelera' }], { pe, anima: { casas: [1, 2], ms: 330 }, balanca: { quanto: 0.035, ritmo: 0.0095 } }), SUSTO(0, [{ em: 0, x: -0.22, y: CHAO, z: 1.65, alto: 0.78 }, { em: 2.2, x: -0.3, z: 1.45 }, { em: 4.4, x: -0.32, z: 1.35 }], { pe, balanca: { quanto: 0.028, ritmo: 0.016, giro: 0.05 } }), SOMBRA(-0.26, 1.7),
      ...garrafa(1.5, -0.85, -0.05, 1.2), ...garrafa(2.8, 0.75, -0.12, 1.15), PA('CRÁS!', 1.5, -0.85, -0.32, 1.15, 0.15, -0.1), PA('CRÁS!', 2.8, 0.72, -0.36, 1.1, 0.15, 0.1)], mundo: { campos: [{ quantos: 60, cor: 0xb8b0ff, tam: 0.005, z: [0.4, 3], anda: [0.2, -0.1], alfa: 0.6 }] },
    texto: '"PEGA NA MÃO DE DEUS E VAI!"', falaEm: 0.4, textoEm: { tam: 34 },
  }),
  // De lado: ele chega, arma e a patada joga ela dentro do armario. A porta fecha sozinha.
  TOMADA(4.4, {
    fundo: MATO, tremor: [0, 3], congela: [1.5, 0.4], sons: [[0.2, 'rugido'], [1.2, 'arremesso'], [1.5, 'pancada'], [2.6, 'pancada'], [3.3, 'porta']],
    camera: [MIRA(0, -0.35, 1.6, 1.85, 0.3), MIRA(1.4, -0.05, 1.6, 1.7, 0.3), { em: 1.7 }, MIRA(2.7, 1.35, 1.6, 1.75, 0.3), MIRA(4.4, 1.75, 1.6, 1.7, 0.3)],
    atores: [...LUA(-1.9), ...MATA(), ARVORE(1, -1.9, 2.7, 1.7), ARVORE(0, 0.9, 2.8, 1.7, true), ARVORE(0, 3, 2.7, 1.7), ARMARIO(7, 1.75, 1.72, 1.15, [0, 3.3]), ARMARIO(6, 1.75, 1.72, 1.15, [3.3, FIM], { chaves: [{ em: 3.3, x: 1.75, y: CHAO + 0.02, z: 1.72, alto: 1.15, giro: 0.05 }, { em: 3.5, giro: -0.03 }, { em: 3.7, giro: 0 }] }),
      D(3, [{ em: 0, x: -2.1, y: PES, z: 1.6, alto: 1.3 }, { em: 1.15, x: -0.75, curva: 'bate' }], { pe, quando: [0, 1.2] }), D(4, [{ em: 1.2, x: -0.8, y: PES, z: 1.6, alto: 1.25, giro: -0.12 }, { em: 1.5, x: -0.45, giro: 0.04, curva: 'acelera' }, { em: 1.9 }, { em: 2.7, x: -1.9, curva: 'acelera' }], { pe, quando: [1.2, 2.7], respira: BICHO }), ...SOPRO(0, 1.2, 9, -1.3, 0.2, 1.75, 0.35, [-0.5, -0.1], 1.1),
      SOMBRA(0.35, 1.55, 0.1, CHAO, { quando: [0, 1.5] }), ELA('apanha', [{ em: 0, x: 0.35, y: CHAO, z: 1.55, alto: 0.8 }], { vira: true, quando: [0, 1.5] }), VOA(3, [{ em: 1.5, x: 0.4, y: 0, z: 1.55, alto: 0.74 }, { em: 2.6, x: 1.72, y: -0.02, z: 1.66, giro: 6.2, alto: 0.62, curva: 'reta' }], { quando: [1.5, 2.6] }), ELA('apanha', [{ em: 2.6, x: 1.75, y: CHAO - 0.05, z: 1.7, alto: 0.7 }], { quando: [2.6, 3.3], sacode: 0.006 }),
      estouro(1.5, 0.4, 0, 1.58, 1.2), PA('PÁ!', 1.5, 0.45, -0.52, 1.5, 0.36, -0.1, 1), ...ESTOURO_DE_FUMO(2.6, 1.75, 0.2, 1.8, 0.7, 6, 0.9)],
  }),
  // Silencio. A brasa acende na fresta: ele ja estava la dentro.
  TOMADA(5.2, {
    fundo: MATO, silencio: [1.9, 1], tremor: [0, 3], congela: [4.4, 0.3], sons: [[0.2, 'grave'], [2.9, 'fogo'], [4.4, 'quebra'], [4.42, 'rugido']],
    camera: [MIRA(0, 0, 1.65, 1.8, 0.3), MIRA(2.8, 0.03, 1.65, 1.6, 0.3), MIRA(4.3, 0, 1.65, 1.42, 0.31), MIRA(4.8, 0, 1.65, 1.95, 0.3, { curva: 'bate' }), MIRA(5.2, 0, 1.65, 1.88, 0.3)],
    atores: [...FRENTE(1.2), ...LUA(-1.9), ...CLAREIRA(0.8), ARMARIO(6, 0, 1.65, 1.1, [0, 2.9]), D(14, [{ em: 2.9, x: 0, y: CHAO + 0.02, z: 1.65, alto: 1.1 }, { em: 3.9 }, { em: 4, giro: 0.03 }, { em: 4.1, giro: -0.03 }, { em: 4.2, giro: 0.03 }, { em: 4.3, giro: -0.03 }], { pe, quando: [2.9, 4.4] }), LUZ(0xff7a20, [{ em: 2.9, x: 0.02, y: -0.1, z: 1.6, alto: 0.1 }, { em: 3.5, alto: 0.6 }], { quando: [2.9, 4.4] }), LUZ(0xff7a20, [{ em: 4.4, x: 0, y: 0, z: 1.8, alto: 1 }, { em: 4.6, alto: 2.6, curva: 'bate' }], { quando: [4.4, FIM] }),
      D(5, [{ em: 4.4, x: 0, y: CHAO + 0.02, z: 1.65, alto: 1.05 }, { em: 4.6, alto: 1.26, curva: 'bate' }], { pe, quando: [4.4, FIM], respira: BICHO }), ...ESTOURO_DE_FUMO(4.4, 0, 0.1, 1.75, 1.3, 10, 1.2),
      SUSTO(0, [{ em: 4.4, x: 0.1, y: CHAO + 0.02, z: 1.5, alto: 0.4 }, { em: 4.7, x: 0.16, alto: 0.62, curva: 'bate' }], { pe, quando: [4.4, FIM], sacode: 0.005 })],
    texto: '"AQUI ELE NÃO ME ACHA."', falaEm: 0.6, falaAte: 2.8, textoEm: { tam: 34 },
  }),
  // Despeja no copo.
  TOMADA(2.4, {
    fundo: MATO, sons: [[0.1, 'balde'], [1.2, 'agua']],
    camera: [MIRA(0, 0.05, 1.6, 1.95, 0.29), MIRA(2.4, 0.12, 1.6, 1.62, 0.31)],
    atores: [...LUA(-1.9), ...CLAREIRA(0.8), D(7, [{ em: 0, x: 0, y: PES, z: 1.6, alto: 1.25 }], { pe, respira: BICHO }), VOA(3, [{ em: 0.3, x: 0.3, y: -0.52, z: 1.58, alto: 0.3 }, { em: 1, x: 0.09, y: 0, giro: 3, curva: 'acelera' }], { quando: [0.3, 1] }), { vitima: 6, quando: [1, FIM], balanca: { quanto: 0.012, ritmo: 0.006, giro: 0.12 }, chaves: [{ em: 1, x: 0.09, y: 0.06, z: 1.58, alto: 0.25 }, { em: 1.2, y: 0.13, curva: 'bate' }, { em: 1.6, y: 0.08 }] }],
  }),
  // Vira de uma vez.
  TOMADA(1.9, {
    fundo: MATO, sons: [[0.2, 'gole'], [0.8, 'gole'], [1.4, 'gole']],
    camera: [{ em: 0, x: 0.02, y: 0.07, z: 0 }, { em: 2, z: 0.12 }],
    atores: [...LUA(-1.9), ...CLAREIRA(0.8), D(9, [{ em: 0, x: 0, y: 0.52, z: 1.6, alto: 1.1 }, ...[0.2, 0.8, 1.4].flatMap((em): Chave[] => [{ em }, { em: em + 0.2, alto: 1.15, giro: -0.04 }, { em: em + 0.5, alto: 1.1, giro: -0.02 }])], { pe })],
  }),
  // Careta.
  TOMADA(2.6, {
    fundo: MATO, sons: [[0.5, 'desgosto']],
    camera: [{ em: 0, y: 0.07, z: -0.1 }, { em: 0.4, z: 0.1, curva: 'bate' }, { em: 2.6, z: 0.16 }],
    atores: [...LUA(-1.9), ...CLAREIRA(0.8), D(10, [{ em: 0, x: 0, y: 0.52, z: 1.6, alto: 1.02 }, { em: 0.4, alto: 1.1, curva: 'bate' }], { pe, sacode: 0.004 })],
    nome: VELHA, falaEm: 0.7, texto: 'TÁ QUENTE.', textoEm: { tam: 36 },
  }),
  // Cospe com fogo e tudo. A camera segue ela ate a lua.
  TOMADA(3.4, {
    fundo: MATO, tremor: [5, 1], sons: [[0.5, 'bafo'], [0.55, 'explode'], [1, 'arremesso']],
    camera: [{ em: 0, x: 0.1, y: 0.07, z: 0.05 }, { em: 0.5 }, { em: 0.9, x: 0.3, z: -0.2, curva: 'bate' }, { em: 1.5, x: 0.6, y: -0.05, z: -0.1 }, { em: 3.4, x: 2.3, y: -1.55, z: 2.9 }],
    atores: [LUZ(0x8a7cff, [{ em: 0, x: 2.7, y: -1.62, z: 6.2, alto: 3.4, alfa: 0.8 }]), L(3, [{ em: 0, x: 2.7, y: -1.62, z: 6, alto: 1.4 }]), ...MATA(), ARVORE(1, -1.9, 2.7, 1.7), D(10, [{ em: 0, x: -0.45, y: 0.52, z: 1.6, alto: 1.1 }, { em: 0.5, alto: 1.2 }], { pe, quando: [0, 0.5], sacode: 0.012 }), D(11, [{ em: 0.5, x: -0.45, y: 0.52, z: 1.6, alto: 1.1 }], { pe, quando: [0.5, FIM], respira: BICHO }), LUZ(0xff7a20, [{ em: 0.5, x: 0.35, y: -0.05, z: 1.55, alto: 0.3 }, { em: 0.8, alto: 1.8, curva: 'bate' }, { em: 3.4, alto: 0.9 }], { quando: [0.5, FIM] }),
      ...SOPRO(0.55, 3, 30, 0.08, -0.02, 1.57, 0.44, [0.75, -0.12], 0.75, { tinta: 0xff8a2a }), ...SOPRO(0.6, 3, 22, 0.02, -0.02, 1.54, 0.26, [0.6, -0.08], 0.55, { tinta: 0xffd040 }),
      VOA(3, [{ em: 0.5, x: 0.2, y: -0.05, z: 1.5, alto: 0.3 }, { em: 1.1, x: 0.85, y: -0.25, z: 1.7, alto: 0.72, giro: 3, curva: 'bate' }, { em: 3.4, x: 2.65, y: -1.58, z: 5.6, alto: 0.6, giro: 15, curva: 'reta' }], { quando: [0.5, FIM] }), ...Array.from({ length: 14 }, (_, i) => { const u = i / 13; return FUMO(1 + u * 2.1, 1, 0.75 + u * 1.75, -0.2 - u * 1.25, 1.75 + u * 3.6, 0.3 + u * 0.35, [0, 0.1], { tinta: i % 2 ? 0xffb060 : 0xffd0a0 }); })], mundo: { campos: FAGULHA },
  }),
  // A lua leva a pancada.
  TOMADA(3.6, {
    fundo: 0x0e0b34, tremor: [2, 6], congela: [0.8, 0.45], sons: [[0, 'vento'], [0.8, 'explode'], [0.82, 'pancada'], [2.4, 'derrapa']],
    camera: [{ em: 0, y: 0.09, z: -0.4, giro: -0.1 }, { em: 0.8, z: -0.1, giro: 0, curva: 'acelera' }, { em: 1.1, z: -0.4, curva: 'bate' }, { em: 2.3, z: -0.15 }, { em: 3.6, y: 0.16, z: -0.2 }],
    atores: [CEU([[0, 0.99]]), LUZ(0x8a7cff, [{ em: 0, x: 0, y: 0, z: 2.2, alto: 3.6 }]), L(3, [{ em: 0, x: 0, y: 0, z: 2, alto: 1.6 }], { quando: [0, 0.8] }), L(12, [{ em: 0.8, x: 0, y: 0, z: 2, alto: 1.6 }, { em: 0.9, giro: 0.05 }, { em: 1.05, giro: -0.04 }, { em: 1.2, giro: 0 }], { quando: [0.8, FIM] }),
      VOA(3, [{ em: 0, x: -0.6, y: 0.5, z: 0.7, alto: 0.4 }, { em: 0.8, x: 0, y: 0, z: 1.9, alto: 0.72, giro: 7, curva: 'acelera' }], { quando: [0, 0.8] }), VOA(2, [{ em: 0.8, x: 0, y: 0, z: 1.9, alto: 0.78 }, { em: 2.3 }, { em: 3.6, y: 1.5, giro: 0.3, curva: 'acelera' }], { quando: [0.8, FIM] }), estouro(0.8, 0, 0, 1.92, 2), ...ESTOURO_DE_FUMO(0.85, 0, 0.05, 1.93, 1.5, 14, 1.2), PA('POOOM!', 0.8, 0.85, -0.5, 1.7, 0.36, 0.1, 1.7)], mundo: { campos: ESTRELAS },
  }),
  // Cai no varal, ja com pregador. O bicho murcha com um soluco.
  TOMADA(5.4, {
    fundo: MATO, sons: [[0.7, 'solta'], [2.6, 'puf'], [3.5, 'desgosto']],
    camera: [MIRA(0, 0.2, 1.68, 1.95, 0.29), MIRA(1.7, 0.2, 1.68, 1.85, 0.29), MIRA(5.4, 0.08, 1.65, 1.68, 0.29)],
    atores: [...LUA(-1.9, -1.62, 1.3, 12), ...CLAREIRA(0.8), L(9, [{ em: 0, x: 0.75, y: CHAO + 0.05, z: 1.75, alto: 1.15 }, { em: 0.7 }, { em: 0.85, y: CHAO + 0.09, curva: 'bate' }, { em: 1.2, y: CHAO + 0.05 }], { pe }),
      SUSTO(1, [{ em: 0.2, x: 0.75, y: -1.3, z: 1.7, alto: 0.72 }, { em: 0.7, y: 0.02, curva: 'acelera' }, { em: 0.85, y: 0.1, curva: 'bate' }, { em: 1.2, y: 0.02 }], { quando: [0.2, FIM], balanca: { quanto: 0, ritmo: 0.004, giro: 0.08 } }),
      D(12, [{ em: 0, x: -0.6, y: CHAO + 0.04, z: 1.6, alto: 1.15 }, { em: 1.8 }, { em: 2.6, alto: 0.8, curva: 'acelera' }], { pe, quando: [0, 2.65], sacode: 0.005 }), ...ESTOURO_DE_FUMO(2.4, -0.6, 0.1, 1.55, 0.9, 12, 0.9), SOMBRA(-0.6, 1.6, 0.1, CHAO, { quando: [2.65, FIM] }), V(6, [{ em: 2.65, x: -0.6, y: CHAO + 0.01, z: 1.6, alto: 0.88 }, { em: 3.5 }, { em: 3.6, y: CHAO - 0.07, curva: 'bate' }, { em: 3.8, y: CHAO + 0.01, curva: 'acelera' }], { pe, quando: [2.65, FIM], balanca: { quanto: 0, ritmo: 0.004, giro: 0.05 } }), PA('HIC!', 3.5, -0.08, -0.32, 1.45, 0.24, 0.1, 0.9)],
    nome: VELHA, falaEm: 3.9, texto: 'PASSEI MAL.', textoEm: { tam: 36 },
  }),
  TOMADA(3.1, {
    escuro: [350, 0], sons: [[0.2, 'sininho']],
    camera: [{ em: 0, x: 0.55, y: 0, z: 0.45 }, { em: 0.9 }, { em: 1.9, x: 0.06, y: 0.07, z: -0.15 }, { em: 3.1, z: -0.05 }],
    atores: [...QUARTO(), LUZ(0x40d8ff, [{ em: 0, x: 0.5, y: -0.05, z: 1.75, alto: 1.5, alfa: 0.7 }]), L(14, [{ em: 0, x: 0.55, y: 0.52, z: 1.6, alto: 1.08 }], { pe }), { recado: { texto: 'ELIMINADA', cor: '#ff5a6a', meio: true }, chaves: [{ em: 0, x: 0.55, y: -0.07, z: 1.58, alto: 0.17 }] }, V(2, [{ em: 0, x: -0.5, y: 0.58, z: 1.35, alto: 1.05 }], { pe, respira: VIVA })],
    nome: VELHA, falaEm: 1.3, texto: 'ESSA AÍ É RUIM, HEIN.', textoEm: { tam: 34 },
  }),
  // Meio-dia. O sol ja esta na janela.
  TOMADA(3.3, {
    escuro: [0, 700], sons: [[0.2, 'tique'], [0.9, 'tique']],
    camera: [{ em: 0, x: 1.12, y: -0.4, z: 0.95 }, { em: 0.8, z: 1.02 }, { em: 1.7, x: 0, y: 0.03, z: -0.2 }, { em: 3.3, z: -0.1 }],
    atores: [...QUARTO(-1.25), LUZ(0xffc060, [{ em: 0, x: -1.3, y: -0.14, z: 2.5, alto: 1.8 }]), L(17, [{ em: 0, x: -1.32, y: -0.2, z: 2.55, alto: 0.95 }]), L(16, [{ em: 0, x: 1.3, y: -0.5, z: 2.5, alto: 0.62 }]), V(1, [{ em: 0, x: 0, y: 0.42, z: 1, alto: 0.84 }], { pe, respira: VIVA }), LUZ(0x40d8ff, [{ em: 0, x: 0, y: 0.26, z: 0.98, alto: 0.9, alfa: 0.35 }])],
    nome: VELHA, falaEm: 1.5, texto: 'SÓ MAIS UMA.', textoEm: { tam: 36 },
  }),
]);
