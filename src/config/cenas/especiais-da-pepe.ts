import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** Os tres especiais da Pepe em cinema: DOIS METRAO (50), MALVADONA (100) e a chamada da NIQUI MIAU (supremo).
 *  As trilhas (musica-metrao, musica-malvadona, musica-laser) foram medidas para estes tempos: mexeu na duracao, mexe nelas. */

const pe = true;
const PEPE = { texto: 'PEPE', cor: 0x2f7a86 };
const CHAO = 0.4;
/** Casas de pecas/metrao.png: 0 cara olhando para baixo, 1 nariz cocando, 2 espirro, 3 mao de dois dedos, 4 aviao, 5 guarda-chuva, 6 nuvem, 7 nuvem com neve, 8 poste, 9 passaros, 10 vento, 11 arvore arrancada. */
const G = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['metrao', n], chaves, ...mais });
/** Casas de pecas/pisa.png: 0 sola vista de baixo, 1 pe no chao, 2 pe levantando, 3 pegada, 4 asfalto voando, 5 carro com medo, 6 casa com medo, 7 anel de poeira, 8 a Pepe olhando a sola. */
const S = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['pisa', n], chaves, ...mais });
/** Casas de pecas/metrao2.png: 0 pegada de tenis, 1 e 2 casa no chao tremendo, 3 sola com a perna comprida, 4 e 5 carro no chao tremendo, 6 a Pepe falando com o pe na mao, 7 sacudindo o pe,
 *  8 busto falando, 9 busto olhando para cima, 10 busto tremendo de frio, 11 aviao de olho fechado, 12 passaros de asa baixa, 13 poste apagado, 14 cachorro olhando para o chao, 15 poeira rasteira. */
const H = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['metrao2', n], chaves, ...mais });
/** Casas de pecas/malva.png: 0 voando, 1 puxando ar, 2 a nota, 3 Papareli chorando, 4 arvore, 5 arvore pelada, 6 lua, 7 lustre, 8 gata rebolando, 9 bote, 10 empurrando, 11 olhos, 12 celular, 13 beirada, 14 folha, 15 caco de luz. */
const M = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['malva', n], chaves, ...mais });
const ELA = (pose: 'parada' | 'apanha', chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ pose, pe, vira: true, chaves, ...mais });
const EU = (chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ pose: 'parada', minha: true, pe, chaves, ...mais });
const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ peca: ['sinuca', 4], chaves: [{ em, x, y, z, alto: alto * 0.2 }, { em: em + 0.05, alto, curva: 'bate' }, { em: em + 0.16, alto: alto * 1.1, alfa: 0 }], quando: [em, Math.min(1, em + 0.16)] });
const poeira = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ peca: ['pangare2', 15], pe, chaves: [{ em, x, y, z, alto: alto * 0.3 }, { em: em + 0.08, alto, curva: 'bate' }, { em: em + 0.3, alto: alto * 1.2, alfa: 0 }], quando: [em, Math.min(1, em + 0.3)] });
/** Sombra no chao, embaixo de quem esta em x, z. */
const SOMBRA = (x: number, z: number, alto = 0.1, y = CHAO, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0, x, y, z: z + 0.02, alto }], ...mais });
const mundo = (camera: Chave[], atores: Ator[], mais: Partial<Mundo> = {}): Plano['camadas'] => [{ tipo: 'mundo', mundo: { mao: 0.005, camera, atores, ...mais } }];

// ---------------------------------------------------------------- DOIS METRAO

/** Ceu que vai do dia ao espaco. altura: 0 no chao, 1 la em cima. */
const CEU = (...altura: [em: number, altura: number][]): Ator => ({ imagem: 'pepe/ceu', junto: true, cobre: true, chaves: altura.map(([em, a]) => ({ em, x: 0, y: -36 + a * 66, z: 30, alto: 104 })) });
const RUA = (tinta = 0xffffff, casas = 1.35): Ator[] => [
  { imagem: 'pepe/predios', pe, repete: 2, tinta: tinta === 0xffffff ? 0x9fb4e0 : 0x283468, chaves: [{ em: 0, x: 1.3, y: 0.62, z: 6, alto: 2.3 }] },
  { imagem: 'pepe/predios', pe, repete: 2, tinta, chaves: [{ em: 0, x: 0, y: CHAO + 0.05, z: 3.2, alto: casas }] },
  { imagem: 'pepe/asfalto', repete: 2, tinta: tinta === 0xffffff ? 0xffffff : 0x7078b0, chaves: [{ em: 0, x: 0.3, y: CHAO + 0.3, z: 3.18, alto: 0.7 }] }, // tapa a fresta do pe das casas
  ...[3.15, 2.6, 2.05, 1.6, 1.25, 1, 0.8].map((z, i): Ator => { const alto = 0.3 + z * 0.13; return { imagem: 'pepe/asfalto', repete: 2, tinta: tinta === 0xffffff ? 0xffffff : 0x7078b0, chaves: [{ em: 0, x: i * 0.7, y: CHAO + alto / 2, z, alto }] }; }),
];
/** A casa e o carro no chao, com medo: tremem e piscam. */
const CASINHA = (x: number, y: number, z: number, alto: number, quando: [number, number] = [0, 1]): Ator[] => [SOMBRA(x, z, alto * 0.16, y - 0.01, { quando }), H(1, [{ em: 0, x, y, z, alto }], { pe, quando, sacode: 0.004, anima: { casas: [1, 1, 1, 2], ms: 170 } })];
const CARRINHO = (x: number, y: number, z: number, alto: number, quando: [number, number] = [0, 1]): Ator[] => [SOMBRA(x, z, alto * 0.16, y - 0.01, { quando }), H(4, [{ em: 0, x, y, z, alto }], { pe, quando, sacode: 0.004, anima: { casas: [4, 4, 5, 4], ms: 190 } })];
const NEVE: Mundo['campos'] = [{ quantos: 90, cor: 0xffffff, tam: 0.006, z: [0.4, 3], anda: [0.12, 0.3], alfa: 0.9 }];
const VENTO: Mundo['campos'] = [{ quantos: 110, cor: 0xffffff, tam: 0.005, z: [0.3, 4], anda: [4, 0.1], alfa: 0.7, rastro: 0.6 }];
const nuvem = (x: number, y: number, z: number, alto: number, anda = 0.12, vira = false): Ator => G(6, [{ em: 0, x, y, z, alto }, { em: 1, x: x + anda, curva: 'reta' }], { vira });
/** Tapete de nuvens: esconde onde o corpo dela acaba. */
const TAPETE = (longe = 0): Ator[] => [[-1.5, 1.58, 1.3], [1.5, 1.56, 1.3], [-0.75, 1.52, 1.25], [0.8, 1.5, 1.25], [0.05, 1.45, 1.2], [-1.1, 1.3, 0.9], [1.05, 1.28, 0.9], [-0.3, 1.24, 0.85], [0.45, 1.2, 0.8], [-2.2, 1.6, 1.3], [2.2, 1.59, 1.3], [0.32, 1.35, 0.95], [-0.45, 1.36, 0.95], [-1.7, 1.31, 0.95], [1.65, 1.29, 0.95]].map(([x, z, alto], i) => nuvem(x, 0.37 * (z - longe) - 0.3 * alto, z, alto, i % 2 ? 0.14 : -0.14, i % 2 > 0));
/** A cidade vista por quem ficou gigante: as casas batem na canela. */
const MIUDA = (): Ator[] => RUA().map((a, k) => (k === 0 ? { ...a, chaves: [{ em: 0, x: 1.3, y: CHAO + 0.22, z: 6, alto: 0.75 }] } : k === 1 ? { ...a, chaves: [{ em: 0, x: 0, y: CHAO + 0.05, z: 3.2, alto: 0.42 }] } : a));
const VOO: Chave[] = [{ em: 0.3, x: 0.4, y: -1.9, z: 1.9, alto: 0.6 }, { em: 0.55, x: 1.9, y: -3.6, curva: 'reta' }];
const NA_SOLA = (chaves: Chave[], quando: [number, number] = [0, 1]): Ator => ({ peca: ['arrasto/{ela}', 2], sacode: 0.003, chaves, quando });
export const DOIS_METRAO: Cena = {
  id: 'dois-metrao', faixa: 44, baixo: true, musica: 'musica-metrao', texto: { cor: '#ffffff', contorno: '#14233f' },
  planos: [
    {
      dura: 1800, sons: [{ em: 1350, som: 'grave' }],
      camadas: mundo([{ em: 0, x: 0.35, z: -0.05 }, { em: 0.7, x: 0.1, z: 0.1 }, { em: 1, x: -0.1, y: 0.03, z: 0.18 }], [CEU([0, 0]), ...RUA(), H(13, [{ em: 0, x: 1.05, y: CHAO + 0.1, z: 0.95, alto: 1.05 }], { pe }),
        SOMBRA(-0.45, 1.25, 0.12), SOMBRA(0.42, 1.25), EU([{ em: 0, x: -0.45, y: CHAO, z: 1.25, alto: 0.7 }]), ELA('parada', [{ em: 0, x: 0.42, y: CHAO, z: 1.25, alto: 0.66 }], { balanca: { quanto: 0.008, ritmo: 0.02 } })]),
      texto: '"COMO TÁ O TEMPO AÍ EM CIMA?"', textoEm: { tam: 26 },
    },
    {
      // Cresce, e a camera sobe colada nela.
      dura: 3900, tremor: [3, 9], sons: [{ em: 0, som: 'vulcao' }, { em: 900, som: 'pisao' }, { em: 1700, som: 'pisao' }, { em: 2500, som: 'pisao' }, { em: 3000, som: 'vento' }],
      camadas: mundo([{ em: 0, x: 0.2, y: -0.06, z: -0.1, giro: 0.03 }, { em: 0.22, x: -0.35, y: 0, z: 0.5 }, { em: 0.86, x: 0.25, y: -7.4, z: 0.15, giro: -0.04, curva: 'suave' }, { em: 1, x: 0.1, y: -7.75, z: 0.35, giro: 0 }], [CEU([0, 0], [0.22, 0], [0.86, 0.62], [1, 0.7]), ...RUA(),
        SOMBRA(0, 2.9, 0.3, CHAO, { chaves: [{ em: 0, x: -0.4, y: CHAO, z: 2.92, alto: 0.16 }, { em: 0.12, alto: 0.22, curva: 'bate' }, { em: 0.2 }, { em: 0.7, x: 0, alto: 0.8 }] }), SOMBRA(0.75, 1.8, 0.09),
        { imagem: 'pepe/gigante', pe, chaves: [{ em: 0, x: -0.4, y: CHAO + 0.02, z: 2.9, alto: 1.55 }, { em: 0.05 }, { em: 0.12, alto: 2.3, curva: 'bate' }, { em: 0.2 }, { em: 0.7, x: 0, alto: 9.4 }], sacode: 0.006 },
        H(13, [{ em: 0, x: 1.6, y: CHAO + 0.05, z: 2.2, alto: 2 }], { pe }), ELA('apanha', [{ em: 0, x: 0.75, y: CHAO, z: 1.8, alto: 0.6 }], { quadro: 0, sacode: 0.006 }), poeira(0.05, -1.2, CHAO + 0.05, 2.4, 0.9), poeira(0.08, 0.5, CHAO + 0.05, 2.4, 0.8),
        ...Array.from({ length: 10 }, (_, i): Ator => (i % 2 ? H(12, VOO, { quando: [0.3 + i * 0.025, 0.325 + i * 0.025] }) : G(9, VOO, { quando: [0.3 + i * 0.025, 0.325 + i * 0.025] }))),
        nuvem(-1.9, -3.3, 2.2, 1.3), nuvem(1.7, -4.2, 2, 1.2, -0.2, true), nuvem(-1.2, -5.3, 1.7, 1, 0.3), nuvem(1.5, -6, 3.4, 1.8, -0.2), nuvem(-2, -6.7, 3.3, 1.6, 0.2, true)]),
    },
    {
      // Acima das nuvens: neva na touca, passarinho no ninho, aviao desvia do nariz.
      dura: 2900, sons: [{ em: 0, som: 'vento' }, { em: 800, som: 'derrapa' }, { em: 1500, som: 'vento' }], nome: PEPE, falaEm: 1500, texto: 'TÁ FRIO.', textoEm: { tam: 34 },
      camadas: mundo([{ em: 0, x: -0.25, y: -0.12, z: -0.35 }, { em: 0.6, x: 0.05, y: 0, z: 0 }, { em: 1, x: 0.02, y: 0.04, z: 0.14 }], [CEU([0, 0.86], [1, 0.9]), G(7, [{ em: 0, x: -1.7, y: -0.95, z: 2.7, alto: 1.4 }, { em: 1, x: -1.4, curva: 'reta' }]), G(7, [{ em: 0, x: 2.5, y: -0.8, z: 3.2, alto: 1.5 }, { em: 1, x: 2.2, curva: 'reta' }], { vira: true }),
        ...([[10, 0, 0.14], [9, 0.14, 0.5], [8, 0.5, 0.78], [10, 0.78, 1]] as const).map(([n, a, b]) => H(n, [{ em: 0, x: 0, y: 0.74, z: 1.9, alto: 1.48 }], { pe, quando: [a, b], balanca: { quanto: 0.006, ritmo: 0.003 } })), ...TAPETE(0.05),
        G(4, [{ em: 0.12, x: 2.4, y: -0.1, z: 1.35, alto: 0.6 }, { em: 0.34, x: 0.62, y: -0.05, curva: 'reta' }, { em: 0.48, x: 0.2, y: -0.68, giro: 0.7, curva: 'reta' }, { em: 0.75, x: -1.8, y: -0.9, giro: 0.1, curva: 'reta' }], { quando: [0.12, 0.34] }), H(11, [{ em: 0.12, x: 2.4, y: -0.1, z: 1.35, alto: 0.6 }, { em: 0.34, x: 0.62, y: -0.05, curva: 'reta' }, { em: 0.48, x: 0.2, y: -0.68, giro: 0.7, curva: 'reta' }, { em: 0.75, x: -1.8, y: -0.9, giro: 0.1, curva: 'reta' }], { quando: [0.34, 0.75] })], { campos: NEVE }),
    },
    {
      // La embaixo, um pontinho abanando os bracos. A sombra cobre a rua.
      dura: 1800, sons: [{ em: 900, som: 'grave' }],
      camadas: mundo([{ em: 0, x: 0, y: -0.75, z: 0.1 }, { em: 0.7, x: 0.05, y: -0.1, z: 1.9 }, { em: 1, z: 2 }], [CEU([0, 0]), ...RUA().map((a) => ({ ...a, chaves: a.chaves.map((c) => ({ ...c, x: a.imagem === 'pepe/asfalto' ? 0.3 : c.x, z: (c.z ?? 1) + 2.4 })) })),
        SOMBRA(0.05, 3.6, 0.04, CHAO + 0.02), ELA('apanha', [{ em: 0, x: 0.05, y: CHAO + 0.02, z: 3.6, alto: 0.24 }], { quadro: 0, balanca: { quanto: 0.02, ritmo: 0.03 } }),
        { imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0.45, x: -3, y: CHAO + 0.12, z: 3.7, alto: 0.95, alfa: 0 }, { em: 0.9, x: 0, alfa: 1 }], quando: [0.45, 1] }, nuvem(-1.1, -0.9, 1.5, 0.9, -0.8), nuvem(1.2, -0.8, 1.7, 0.9, 0.8, true)]),
      texto: '"...OI?"', textoEm: { tam: 22 },
    },
    {
      // A sola desce tapando o ceu.
      dura: 1250, tremor: [0, 10], silencio: [0, 500], sons: [{ em: 0, som: 'inspira' }, { em: 450, som: 'arremesso' }],
      camadas: mundo([{ em: 0, y: 0.05, z: 0 }, { em: 1, y: 0, z: 0.08 }], [CEU([0, 0.1]), nuvem(-1.7, -0.7, 4, 1.4), nuvem(1.8, -0.4, 3.6, 1.3, -0.1, true),
        H(3, [{ em: 0, x: 0.3, y: -4.6, z: 9, alto: 3.6, giro: -0.08 }, { em: 0.4, x: 0.12, y: -1.72, z: 7, curva: 'bate' }, { em: 0.94, x: 0.02, y: -0.1, z: 0.8, giro: 0.03, curva: 'acelera' }]),
        ELA('apanha', [{ em: 0, x: 0, y: 0.72, z: 1.1, alto: 0.62 }], { quadro: 0, sacode: 0.012, quando: [0, 0.95] })]),
    },
    {
      // POOOM: a cidade inteira pula.
      dura: 1800, congela: { em: 150, dura: 220 }, tremor: [30, 4], sons: [{ em: 130, som: 'explode' }, { em: 150, som: 'pisao' }, { em: 1050, som: 'queda' }],
      camadas: mundo([{ em: 0, x: 0, y: -0.1, z: 0.25 }, { em: 0.09, y: 0.05, z: 0, curva: 'bate' }, { em: 1, y: 0.02, z: 0.12 }], [CEU([0, 0]), { imagem: 'pepe/asfalto', repete: 2, chaves: [{ em: 0, x: 0.3, y: CHAO + 0.08, z: 3.3, alto: 0.9 }] }, ...RUA().map((a, k) => (k < 2 ? { ...a, chaves: [...a.chaves, { em: 0.09 }, { em: 0.2, y: (a.chaves[0].y ?? 0) - 0.28, curva: 'bate' as const }, { em: 0.36, y: a.chaves[0].y, curva: 'acelera' as const }] } : a)),
        SOMBRA(0.1, 2.5, 0.34), S(1, [{ em: 0, x: 0.1, y: -2.2, z: 2.5, alto: 2.5 }, { em: 0.08, y: CHAO + 0.06, curva: 'acelera' }], { pe }),
        S(7, [{ em: 0.09, x: 0.05, y: CHAO + 0.12, z: 2.45, alto: 0.7 }, { em: 0.4, y: CHAO + 0.75, alto: 3, alfa: 0, curva: 'bate' }], { pe, quando: [0.09, 0.4] }), S(4, [{ em: 0.09, x: -0.95, y: CHAO + 0.12, z: 2.3, alto: 0.5 }, { em: 0.2, alto: 1.1, curva: 'bate' }, { em: 0.45, alto: 1.15, alfa: 0 }], { pe, quando: [0.09, 0.45] }), S(4, [{ em: 0.09, x: 1.15, y: CHAO + 0.12, z: 2.3, alto: 0.5 }, { em: 0.2, alto: 1.1, curva: 'bate' }, { em: 0.45, alto: 1.15, alfa: 0 }], { pe, vira: true, quando: [0.09, 0.45] }),
        ...CASINHA(-1.18, CHAO + 0.06, 1.9, 0.72, [0, 0.09]), S(6, [{ em: 0.09, x: -1.18, y: CHAO + 0.06, z: 1.9, alto: 0.72 }, { em: 0.32, y: -0.02, giro: -0.25, curva: 'bate' }, { em: 0.58, y: CHAO + 0.06, giro: 0, curva: 'acelera' }], { pe, quando: [0.09, 0.58] }), ...CASINHA(-1.18, CHAO + 0.06, 1.9, 0.72, [0.58, 1]),
        ...CARRINHO(1.08, CHAO + 0.07, 1.58, 0.52, [0, 0.09]), S(5, [{ em: 0.09, x: 1.08, y: CHAO + 0.07, z: 1.58, alto: 0.52 }, { em: 0.38, y: -0.08, giro: 0.3, curva: 'bate' }, { em: 0.68, y: CHAO + 0.07, giro: 0, curva: 'acelera' }], { pe, quando: [0.09, 0.68] }), ...CARRINHO(1.08, CHAO + 0.07, 1.58, 0.52, [0.68, 1]),
        ...[[0.58, -1.18, 1.88], [0.68, 1.08, 1.56]].map(([em, x, z]) => H(15, [{ em, x, y: CHAO + 0.07, z, alto: 0.2 }, { em: em + 0.14, alto: 0.42, curva: 'bate' }, { em: em + 0.28, alto: 0.46, alfa: 0 }], { pe, quando: [em, em + 0.28] }))]),
      texto: 'POOOM!', falaEm: 150, textoEm: { tam: 92, y: 0.2 },
    },
    {
      // O pe levanta. A pegada esta vazia.
      dura: 1700, sons: [{ em: 250, som: 'solta' }, { em: 1000, som: 'tique' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.05, z: 0.1 }, { em: 0.45, y: 0.08, z: 0.2 }, { em: 1, y: 0.1, z: 0.32 }], [CEU([0, 0]), ...RUA(),
        H(0, [{ em: 0.2, x: 0.02, y: 0.47, z: 1.22, alto: 0.76 }], { pe, quando: [0.2, 1] }), S(1, [{ em: 0, x: 0.05, y: 0.38, z: 1.21, alto: 1.24 }], { pe, quando: [0, 0.14] }), S(2, [{ em: 0.14, x: 0.05, y: 0.37, z: 1.21, alto: 1.24 }, { em: 0.46, x: 0.55, y: -1.1, giro: 0.3, curva: 'acelera' }], { pe, quando: [0.14, 0.46] }), S(7, [{ em: 0.14, x: 0.02, y: 0.5, z: 1.19, alto: 0.4 }, { em: 0.42, y: 0.6, alto: 1.3, alfa: 0, curva: 'bate' }], { pe, quando: [0.14, 0.42] }),
        ...CASINHA(-1.18, CHAO + 0.06, 1.9, 0.72), ...CARRINHO(1.08, CHAO + 0.07, 1.58, 0.52),
        H(14, [{ em: 0.5, x: -1.5, y: CHAO + 0.02, z: 1.3, alto: 0.32 }, { em: 0.74, x: -0.5, curva: 'reta' }], { pe, quando: [0.5, 1], balanca: { quanto: 0.006, ritmo: 0.03 } })]),
      texto: '"CADÊ?"', falaEm: 1000, textoEm: { tam: 26 },
    },
    {
      // Ela continua gigante: a cidade bate na canela. A outra esta na sola.
      dura: 1750, sons: [{ em: 100, som: 'puf' }],
      camadas: mundo([{ em: 0, x: -0.1, y: 0, z: 0 }, { em: 0.35, x: 0.08, y: -0.02, z: 0.1 }, { em: 1, x: 0.1, z: 0.16 }], [CEU([0, 0]), ...MIUDA(), nuvem(-1.5, -0.45, 2.4, 0.7, 0.2), nuvem(1.75, -0.6, 2.7, 0.8, -0.2, true), SOMBRA(-0.02, 1.25, 0.1),
        S(8, [{ em: 0, x: 0, y: CHAO, z: 1.25, alto: 0.86 }], { pe, quando: [0, 0.28] }), H(6, [{ em: 0.28, x: 0, y: CHAO, z: 1.25, alto: 0.86 }], { pe, quando: [0.28, 1] }), NA_SOLA([{ em: 0, x: 0.19, y: CHAO - 0.55, z: 1.22, alto: 0.28, giro: 0.12 }])]),
      nome: PEPE, falaEm: 500, texto: 'ACHO QUE PISEI EM ALGUMA COISA.', textoEm: { tam: 26 },
    },
    {
      // Sacode o pe e ela descola, sem fala por cima.
      dura: 950, sons: [{ em: 200, som: 'solta' }, { em: 700, som: 'queda' }],
      camadas: mundo([{ em: 0, x: 0.12, y: 0, z: 0 }, { em: 0.35, x: 0.14, y: 0.02 }, { em: 1, x: 0.2, y: 0.06, z: 0.06 }], [CEU([0, 0]), ...MIUDA(), nuvem(-1.5, -0.45, 2.4, 0.7, 0.1), nuvem(1.75, -0.6, 2.7, 0.8, -0.1, true), SOMBRA(-0.02, 1.25, 0.1), SOMBRA(0.62, 1.2, 0.06, CHAO, { quando: [0.5, 1] }),
        H(7, [{ em: 0, x: 0, y: CHAO, z: 1.25, alto: 0.86 }], { pe, balanca: { quanto: 0.006, ritmo: 0.05 } }),
        NA_SOLA([{ em: 0, x: 0.27, y: CHAO - 0.21, z: 1.2, alto: 0.26, giro: 0.5 }, { em: 0.2 }, { em: 0.45, x: 0.52, y: CHAO - 0.62, giro: 2.4, curva: 'bate' }, { em: 0.74, x: 0.62, y: CHAO, giro: 6, curva: 'acelera' }], [0, 0.74]),
        { esmagada: 0, pe, quando: [0.74, 1], chaves: [{ em: 0.74, x: 0.62, y: CHAO + 0.01, z: 1.2, alto: 0.18 }, { em: 0.82, alto: 0.3, curva: 'bate' }] }, H(15, [{ em: 0.74, x: 0.62, y: CHAO + 0.015, z: 1.18, alto: 0.12 }, { em: 0.86, alto: 0.3, curva: 'bate' }, { em: 1, alto: 0.32, alfa: 0 }], { pe, quando: [0.74, 1] })]),
    },
  ],
};

// ---------------------------------------------------------------- MALVADONA

const PALCO = 0.68;
const TEATRO = (): Ator[] => [
  { imagem: 'pepe/teatro', chaves: [{ em: 0, x: 0, y: -0.42, z: 3, alto: 4.6 }] },
  { imagem: 'palco/fumaca', pe, repete: 1, balanca: { quanto: 0.02, ritmo: 0.002 }, chaves: [{ em: 0, x: 0, y: PALCO + 0.35, z: 2.2, alto: 0.7, alfa: 0.55 }] },
];
/** A arvore com a cara da outra dentro do buraco. cara: 0 falando, 1 de boca aberta, 2 careta. */
const ARVORE = (nua: boolean, cara: 0 | 1 | 2, chaves: Chave[], quando: [number, number] = [0, 1]): Ator[] => {
  // O rosto segue o buraco, tambem quando a arvore entorta em volta do pe.
  let [x, y, z, alto, giro] = [0, 0, 2, 1, 0];
  const rosto = chaves.map((c): Chave => {
    [x, y, z, alto, giro] = [c.x ?? x, c.y ?? y, c.z ?? z, c.alto ?? alto, c.giro ?? giro];
    return { em: c.em, curva: c.curva, giro, x: x + (nua ? 0.02 * alto : 0) + Math.sin(giro) * 0.472 * alto, y: y - Math.cos(giro) * 0.472 * alto, z: z + 0.01, alto: alto * 0.3 };
  });
  const sombra: Ator = { imagem: 'augusto/sombra', quando, chaves: chaves.map((c): Chave => ({ em: c.em, x: c.x, y: c.y, z: c.z === undefined ? undefined : c.z + 0.02, alto: 0.12 * (chaves[0].alto ?? 1), curva: c.curva })) };
  return [sombra, { peca: ['furo/{ela}', cara], chaves: rosto, quando }, M(nua ? 5 : 4, chaves, { pe, quando })];
};
const LUA = (mais: Chave[] = []): Ator => M(6, [{ em: 0, x: 0.95, y: -0.55, z: 2.3, alto: 1.1 }, ...mais], { balanca: { quanto: 0.01, ritmo: 0.002, giro: 0.05 } });
const PLATEIA = (chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ imagem: 'pepe/plateia', pe, repete: 2, balanca: { quanto: 0.008, ritmo: 0.012 }, chaves, ...mais });
const onda = (em: number): Ator => ({ imagem: 'palco/anel', quando: [em, em + 0.3], chaves: [{ em, x: 0.05, y: -0.12, z: 1.42, alto: 0.15 }, { em: em + 0.3, alto: 1.1, alfa: 0, curva: 'bate' }] });
/** As folhas arrancadas, uma por uma, cada qual na sua distancia. */
const FOLHAS = Array.from({ length: 26 }, (_, i): Ator => {
  const [em, z] = [0.04 + (i % 13) * 0.045, 0.7 + ((i * 7) % 11) * 0.12];
  return M(14, [{ em, x: ((i * 5) % 9) * 0.06 - 0.24, y: ((i * 4) % 7) * 0.035 - 0.42, z: 1.9, alto: 0.06, giro: i }, { em: em + 0.36, x: 1.5 + (i % 5) * 0.22, y: ((i * 3) % 10) * 0.12 - 0.7, z, alto: 0.2, giro: i + (i % 2 ? 9 : -9), curva: 'reta' }], { quando: [em, em + 0.36] });
});
/** O lustre estourando, lampada por lampada. */
const cacos = (em: number, x: number, y: number): Ator[] => [estouro(em, x, y, 1.2, 0.5), ...[0, 1, 2, 3].map((i) => M(15, [{ em, x, y, z: 1.18, alto: 0.12, giro: i }, { em: em + 0.4, x: x + (i - 1.5) * 0.4, y: y + 0.75, giro: i * 5 - 6, curva: 'acelera' }], { quando: [em, Math.min(1, em + 0.4)] }))];
const abre = (lado: 1 | -1): Ator[] => [0, 1, 2].map((i): Ator => ({ imagem: i % 2 ? 'pecas/pano1' : 'pecas/pano2', pe, chaves: [{ em: 0, x: lado * (0.3 + i * 0.58), y: 0.85, z: 1.7, alto: 1.75 }, { em: 0.14 }, { em: 0.5, x: lado * (2 + i * 0.5) }] }));

/** Canhao de luz preso no teto: o pe do feixe acompanha quem esta em cena. */
const FOCO = (lado: -1 | 1, pes: [em: number, x: number][], alfa = 0.55): Ator => ({ imagem: 'palco/feixe', pe, chaves: pes.map(([em, x], i) => ({ em, x, giro: Math.atan2(lado * 1.2 - x, 2.3), ...(i ? {} : { y: PALCO + 0.06, z: 2.15, alto: 2.5, alfa }) })) });
const RAIOS = (alfa: number, y = -0.1): Ator => ({ imagem: 'palco/raios', chaves: [{ em: 0, y, z: 2.6, alto: 1.6, alfa: 0 }, { em: 0.12, alto: 4.4, alfa, curva: 'bate' }, { em: 1, giro: 0.6, curva: 'reta' }] });
/** Casas de pecas/show.png: 0 caldeirao, 1 escada, 2 fogos rosa, 3 fogos turquesa, 4 chafariz de faisca, 5 estrela, 6 morcegos, 7 rosa, 8 buque, 9 fumaca, 10 castelo. */
const K = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['show', n], chaves, ...mais });
/** Casas de pecas/elenco.png: 0 girando, 1 pousando, 2 cantando, 3 reverencia, 4 bochecha, 5 bocao, 6 buque e choro, 7 Papareli na poltrona, 8 e 9 arvore na ponta do pe, 10 flagrada, 11 com vergonha, 12 caida, 13 e 14 coro, 15 lua gritando. */
const E = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['elenco', n], chaves, ...mais });
/** Onde fica o buraco do rosto em cada pose da arvore: desvio, altura e raio, em fracao da casa. */
const FURO = { 8: [-0.069, 0.589, 0.109], 9: [-0.084, 0.6, 0.106], 10: [-0.005, 0.629, 0.11], 11: [-0.031, 0.612, 0.118], 12: [-0.066, 0.347, 0.121] } as const;
/** A arvore numa pose parada, de um pedaco do plano, com a cara da outra no buraco. */
const FANTASIA = (n: keyof typeof FURO, cara: 0 | 1 | 2, x: number, z: number, alto: number, quando: [number, number], y = PALCO, giro = 0): Ator[] => {
  const [dx, dy, raio] = FURO[n].map((v) => v * alto);
  return [SOMBRA(x, z, 0.11 * alto, y, { quando }), { peca: ['furo/{ela}', cara], quando, chaves: [{ em: quando[0], x: x + dx * Math.cos(giro) + dy * Math.sin(giro), y: y + dx * Math.sin(giro) - dy * Math.cos(giro), z: z + 0.01, alto: raio * 2.12, giro }] }, E(n, [{ em: quando[0], x, y, z, alto, giro }], { pe, quando })];
};
/** Foge na ponta do pe, passo por passo. */
const FOGE = (de: number, ate: number, x0: number, x1: number, z: number, alto: number, passos = 8): Ator[] => Array.from({ length: passos }, (_, i) => { const p = (ate - de) / passos; return FANTASIA(i % 2 ? 9 : 8, 1, x0 + ((x1 - x0) * i) / (passos - 1), z, alto, [de + p * i, de + p * (i + 1)], PALCO - (i % 2 ? 0.03 : 0), i % 2 ? 0.04 : -0.04); }).flat();
/** Cenario pendurado, cada coisa na sua distancia. */
const ENFEITES = (): Ator[] => [
  { imagem: 'pepe/nuvens', repete: 1, pe, chaves: [{ em: 0, x: -0.25, y: 0.62, z: 2.8, alto: 0.42 }, { em: 1, x: 0.1, curva: 'reta' }] },
  { imagem: 'pepe/nuvens', repete: 1, pe, chaves: [{ em: 0, x: 1.4, y: 0.72, z: 2.5, alto: 0.34 }, { em: 1, x: 0.9, curva: 'reta' }] },
  K(6, [{ em: 0, x: -1.05, y: -0.62, z: 2.6, alto: 1.1 }], { balanca: { quanto: 0.02, ritmo: 0.004, giro: 0.05 } }),
  ...[[-0.45, -0.72, 2.45], [0.35, -0.85, 2.4], [1.5, -0.5, 2.2], [-1.6, -0.5, 2.25]].map(([x, y, z], i) => K(5, [{ em: 0, x, y, z, alto: 0.42 }], { balanca: { quanto: 0.008, ritmo: 0.002 + i * 0.0004, giro: 0.06 } })),
  K(0, [{ em: 0, x: -1.35, y: 0.74, z: 2.2, alto: 0.72 }], { pe, sacode: 0.002 }),
  K(9, [{ em: 0, x: -1.5, y: 0.86, z: 1.95, alto: 0.7, alfa: 0.8 }, { em: 1, x: -1.25, curva: 'reta' }], { pe }), K(9, [{ em: 0, x: 1.5, y: 0.86, z: 1.95, alto: 0.7, alfa: 0.8 }, { em: 1, x: 1.3, curva: 'reta' }], { pe, vira: true }),
];
/** A moldura dourada da boca do palco. */
const MOLDURA = (z = 1.35, alto = 1.25, y = 0): Ator[] => [
  ...[-1, 1].flatMap((lado) => [1.06, 1.44].map((x, i): Ator => ({ imagem: i ? 'pecas/pano2' : 'pecas/pano1', pe, tinta: 0xb080b0, chaves: [{ em: 0, x: lado * x * alto, y: y + 0.66 * alto, z: z + 0.02 + i * 0.01, alto: 1.36 * alto }] }))), // tapa o que sobra dos lados na tela larga
  { imagem: 'pepe/moldura', chaves: [{ em: 0, x: 0, y, z, alto }] },
];
/** O coro das vassouras, levantando a perna no tempo. */
const CORO = (xs: number[] = [-1.05, -0.55, 0.55, 1.05], z = 1.95): Ator[] => xs.flatMap((x, i) => [SOMBRA(x, z, 0.08, PALCO), E(13 + (i % 2), [{ em: 0, x, y: PALCO, z, alto: 0.82 }], { pe, anima: { casas: i % 2 ? [14, 13] : [13, 14], ms: 230 }, balanca: { quanto: 0.012, ritmo: 0.0137 } })]);
const FOGO = (em: number, x: number, y: number, alto: number, n: 2 | 3): Ator => K(n, [{ em, x, y: y + 0.12, z: 2.65, alto: alto * 0.15 }, { em: em + 0.14, y, alto, curva: 'bate' }, { em: em + 0.34, y: y + 0.08, alto: alto * 1.12, alfa: 0 }], { quando: [em, Math.min(1, em + 0.34)] });
const FAISCA = (x: number, z = 1.75, de = 0): Ator => K(4, [{ em: de, x, y: 0.66, z, alto: 0.2 }, { em: de + 0.08, alto: 0.55, curva: 'bate' }], { pe, sacode: 0.01, quando: [de, 1] });
const CONFETE: Mundo['campos'] = [0xff4d8d, 0xffd23f, 0x4de3ff, 0xfff6df].map((cor, i) => ({ quantos: 30, cor, tam: 0.011, z: [0.5, 2.4], anda: [0.05 * (i - 1.5), 0.35 + i * 0.06], alfa: 0.95 }));

export const MALVADONA: Cena = {
  id: 'malvadona', faixa: 44, baixo: true, musica: 'musica-malvadona', texto: { cor: '#ffe9b0', contorno: '#3a0a4a' },
  planos: [
    {
      dura: 3100, lugar: 'MALVADONA, O MUSICAL', sons: [{ em: 300, som: 'plateia' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.02, z: -0.08 }, { em: 0.5, x: 0, y: 0, z: 0.03 }, { em: 1, x: -0.05, y: 0.02, z: 0.55 }], [...TEATRO(), ...ENFEITES(), ...MOLDURA(1.5, 1.62), LUA(), FOCO(-1, [[0.4, 0.9], [0.62, -0.1]]), FOCO(1, [[0.4, -0.9], [0.62, -0.1]]), ...ARVORE(false, 1, [{ em: 0, x: -0.1, y: PALCO, z: 2, alto: 1.05 }, { em: 0.7 }, { em: 0.76, giro: 0.07, curva: 'bate' }, { em: 0.84, giro: -0.07 }, { em: 0.92, giro: 0 }]), ...abre(-1), ...abre(1), PLATEIA([{ em: 0, x: 0, y: 0.56, z: 1, alto: 0.44 }]), M(7, [{ em: 0, x: -0.64, y: -0.42, z: 0.95, alto: 0.6 }], { balanca: { quanto: 0.004, ritmo: 0.002, giro: 0.03 } })]),
      texto: '"POR QUE EU SOU A ÁRVORE?"', textoEm: { tam: 24 },
    },
    {
      // O numero: gira, o coro levanta a perna, estouram os fogos.
      dura: 1500, tremor: [0, 5], sons: [{ em: 0, som: 'solta' }, { em: 300, som: 'sininho' }, { em: 1150, som: 'pancada' }],
      camadas: mundo([{ em: 0, x: 0.12, y: 0.05, z: -0.05 }, { em: 0.7, x: -0.05, y: 0.02, z: 0.22 }, { em: 0.78, z: 0.3, curva: 'bate' }, { em: 1, z: 0.33 }], [...TEATRO(), ...ENFEITES(), RAIOS(0.4), LUA(), ...MOLDURA(1.3, 1.3), ...CORO(), FOCO(-1, [[0, 0.1], [1, 0]]), FOCO(1, [[0, -0.1], [1, 0]]), FAISCA(-0.8, 1.6, 0.1), FAISCA(0.8, 1.6, 0.1), FOGO(0.02, -0.8, -0.45, 0.9, 2), FOGO(0.3, 0.5, -0.6, 1, 3), FOGO(0.6, -0.4, -0.6, 1, 2), SOMBRA(0, 1.7, 0.12, 0.6),
        ...Array.from({ length: 8 }, (_, i) => E(0, [{ em: i * 0.095, x: 0, y: 0.6 - (i % 2 ? 0.05 : 0), z: 1.7, alto: 0.98 }], { pe, vira: i % 2 > 0, quando: [i * 0.095, (i + 1) * 0.095] })),
        E(1, [{ em: 0.76, x: 0, y: 0.62, z: 1.7, alto: 0.8 }, { em: 0.84, alto: 0.95, curva: 'bate' }], { pe, quando: [0.76, 1] })], { campos: CONFETE }),
    },
    {
      // Sobe voando. Embaixo, a arvore foge de fininho, e o holofote pega.
      dura: 1900, sons: [{ em: 0, som: 'vento' }, { em: 250, som: 'tique' }, { em: 550, som: 'tique' }, { em: 850, som: 'tique' }, { em: 1200, som: 'trava' }],
      camadas: mundo([{ em: 0, x: 0.1, y: 0.1, z: 0.05, giro: 0.03 }, { em: 0.6, x: 0, y: -0.02, z: 0.2, giro: -0.02 }, { em: 0.68, x: -0.25, y: 0.05, z: 0.5, giro: 0, curva: 'bate' }, { em: 1, z: 0.56 }], [...TEATRO(), ...ENFEITES(), M(6, [{ em: 0, x: 0.02, y: -0.42, z: 2.3, alto: 0.8 }], { balanca: { quanto: 0.01, ritmo: 0.002, giro: 0.05 } }), ...MOLDURA(1.25, 1.4), FOCO(1, [[0, 0.35], [0.58, 0.35], [0.66, -0.6]], 0.75), FOCO(-1, [[0, 0.35], [0.6, 0.35]]),
        ...FOGE(0, 0.62, 0.15, -0.6, 2, 0.8, 9), ...FANTASIA(10, 1, -0.6, 2, 0.85, [0.62, 1]),
        M(0, [{ em: 0, x: 0.62, y: 0.25, z: 1.85, alto: 0.9, giro: -0.12 }, { em: 0.4, x: 0.6, y: -0.16, alto: 1, giro: 0.06, curva: 'bate' }, { em: 0.6, y: -0.14 }, { em: 0.7, x: 0.55, y: 0.02, giro: 0 }, { em: 1, y: 0, giro: -0.03 }], { balanca: { quanto: 0.015, ritmo: 0.004, giro: 0.03 } })], { campos: [{ quantos: 60, cor: 0xffe28a, tam: 0.006, z: [0.6, 2.6], anda: [0.02, -0.12], alfa: 0.9 }] }),
    },
    {
      // A de sempre, na primeira fila.
      dura: 1500, sons: [{ em: 100, som: 'gole' }],
      camadas: mundo([{ em: 0, x: 0.15, z: 0 }, { em: 1, x: 0, z: 0.15 }], [{ ...TEATRO()[0], tinta: 0x7a4a8a }, PLATEIA([{ em: 0, x: 0.4, y: 0.75, z: 1.7, alto: 0.75 }], { tinta: 0x9a7aa8 }), M(3, [{ em: 0, x: 0.05, y: 0.42, z: 1, alto: 0.88 }], { pe, sacode: 0.004 }), PLATEIA([{ em: 0, x: -0.3, y: 0.53, z: 0.78, alto: 0.28 }], { tinta: 0x9a7aa8 })]),
      texto: 'ELA VEM TODO DIA.', textoDela: { papareli: 'COMPROU INGRESSO PRA SE VER DE ÁRVORE.' }, textoEm: { tam: 24 },
    },
    {
      // Puxa ar, e o teatro inteiro vem junto.
      dura: 2400, tremor: [1, 14], sons: [{ em: 0, som: 'inspira' }, { em: 700, som: 'inspira' }, { em: 1320, som: 'puf' }, { em: 1500, som: 'inspira' }],
      camadas: mundo([{ em: 0, x: 0, z: 0 }, { em: 1, x: 0.03, z: 0.3, curva: 'acelera' }], [...TEATRO(), FOCO(-1, [[0, -0.1]]), FOCO(1, [[0, -0.1]]), ...MOLDURA(1.75, 1.8), ...ARVORE(false, 1, [{ em: 0, x: 0.8, y: PALCO, z: 2.1, alto: 0.9 }, { em: 0.35 }, { em: 1, x: 0.66, giro: -0.4, curva: 'acelera' }]),
        M(1, [{ em: 0, x: -0.1, y: 0.62, z: 1.4, alto: 1.1 }, { em: 0.3, alto: 1.2, curva: 'bate' }], { pe, sacode: 0.004, quando: [0, 0.55] }), E(4, [{ em: 0.55, x: -0.1, y: 0.62, z: 1.4, alto: 0.95 }, { em: 0.6, alto: 1.1, curva: 'bate' }, { em: 1, alto: 1.2 }], { pe, sacode: 0.012, quando: [0.55, 1] }), // A de sempre passa de poltrona e tudo.
        M(3, [{ em: 0.4, x: 1.35, y: 0.5, z: 1.15, alto: 0.62 }, { em: 0.66, x: 0.72, giro: -0.12 }, { em: 1, x: 0.1, y: 0.13, alto: 0.2, giro: -0.9, curva: 'acelera' }], { pe, quando: [0.4, 1], sacode: 0.008 }), PLATEIA([{ em: 0, x: 0, y: 0.56, z: 1, alto: 0.34 }, { em: 0.4 }, { em: 1, y: 0.56, alto: 0.4, curva: 'acelera' }], { sacode: 0.006 })],
      { campos: [{ quantos: 90, cor: 0xffffff, tam: 0.004, z: [1, 3], anda: [-1.6, -0.1], alfa: 0.6, rastro: 0.5 }] }),
    },
    {
      // Dentro da boca, ate a campainha.
      dura: 550, borrao: true, tremor: [10, 34], sons: [{ em: 0, som: 'explode' }],
      camadas: mundo([{ em: 0, x: 0.02, y: 0.02, z: 0 }, { em: 1, x: 0.17, y: 0.17, z: 0.72, curva: 'acelera' }], [...TEATRO(), RAIOS(0.8), E(5, [{ em: 0, x: 0, y: 0.02, z: 1.2, alto: 1.3 }], { sacode: 0.016 })]),
    },
    {
      dura: 1200, congela: { em: 70, dura: 160 }, tremor: [30, 22], sons: [{ em: 300, som: 'copo' }, { em: 560, som: 'copo' }, { em: 800, som: 'quebra' }],
      camadas: mundo([{ em: 0, z: 0.35 }, { em: 0.12, z: 0, curva: 'bate' }, { em: 1, z: 0.12 }], [...TEATRO(), RAIOS(0.75), { luz: 0xffc860, chaves: [{ em: 0, x: 0.1, y: -0.1, z: 1.6, alto: 1 }, { em: 0.15, alto: 3, curva: 'bate' }] }, M(2, [{ em: 0, x: -0.08, y: 0.68, z: 1.4, alto: 1.4 }, { em: 0.08, alto: 1.6, curva: 'bate' }], { pe, sacode: 0.014 }), onda(0.05), onda(0.25), onda(0.45), onda(0.65),
        M(7, [{ em: 0, x: 0.78, y: -0.2, z: 1.21, alto: 0.72 }], { sacode: 0.012, balanca: { quanto: 0.01, ritmo: 0.03, giro: 0.12 }, quando: [0, 0.6] }), ...cacos(0.22, 0.6, -0.22), ...cacos(0.38, 0.95, -0.2), ...cacos(0.55, 0.78, -0.28),
        // Apagou, soltou do teto e caiu.
        M(7, [{ em: 0.6, x: 0.78, y: -0.2, z: 1.21, alto: 0.72 }, { em: 0.86, x: 0.82, y: 1.1, giro: 0.5, curva: 'acelera' }], { tinta: 0x8c7c9c, quando: [0.6, 0.86] })]),
    },
    {
      // A nota leva as folhas.
      dura: 1900, tremor: [18, 0], sons: [{ em: 100, som: 'vento' }, { em: 720, som: 'quebra' }, { em: 1350, som: 'plim' }],
      camadas: mundo([{ em: 0, x: -0.1, y: 0.04, z: 0.35 }, { em: 0.4, x: 0, z: 0.4 }, { em: 1, y: 0.1, z: 0.52 }], [...TEATRO(), ...ARVORE(false, 1, [{ em: 0, x: 0, y: PALCO - 0.02, z: 2, alto: 1.25, giro: 0.05 }, { em: 0.4, giro: 0.16 }], [0, 0.4]), ...ARVORE(true, 2, [{ em: 0.4, x: 0, y: PALCO - 0.02, z: 2, alto: 1.25, giro: 0.16 }, { em: 0.55, giro: -0.05, curva: 'bate' }, { em: 0.65, giro: 0 }], [0.4, 0.7]), ...FANTASIA(11, 1, 0, 2, 1.05, [0.7, 1], PALCO - 0.02), FOCO(-1, [[0, 0]]), estouro(0.38, 0, 0.1, 2.05, 1.6), ...FOLHAS], { campos: VENTO }),
    },
    {
      // Sobrou a lua.
      dura: 1800, congela: { em: 940, dura: 200 }, tremor: [0, 24], silencio: [200, 700], sons: [{ em: 250, som: 'corte' }, { em: 930, som: 'gongo' }, { em: 950, som: 'pancada' }],
      camadas: mundo([{ em: 0, x: 0.05, y: -0.17, z: 0.3 }, { em: 0.35, y: -0.15 }, { em: 0.52, y: 0.02, z: 0.2, curva: 'acelera' }, { em: 1, z: 0.4 }], [...TEATRO(), FOCO(-1, [[0, 0]]), FOCO(1, [[0, 0]]), ...ARVORE(true, 1, [{ em: 0, x: 0, y: PALCO, z: 2, alto: 0.9 }, { em: 0.51 }, { em: 0.55, y: PALCO + 0.04, alto: 0.66, curva: 'bate' }, { em: 0.7, y: PALCO, alto: 0.8 }], [0, 1]),
        M(6, [{ em: 0, x: 0, y: -0.68, z: 1.96, alto: 0.95 }], { quando: [0, 0.14] }), E(15, [{ em: 0.14, x: 0, y: -0.66, z: 1.96, alto: 1.05, giro: 0.08 }, { em: 0.32, y: -0.62, giro: -0.06 }, { em: 0.52, y: -0.06, giro: 0.1, curva: 'acelera' }], { quando: [0.14, 0.52], sacode: 0.01 }),
        SOMBRA(0.72, 1.96, 0.1, PALCO, { quando: [0.74, 1] }), M(6, [{ em: 0.52, x: 0, y: -0.02, z: 1.96, alto: 0.95, giro: 0.1 }, { em: 0.62, x: 0.36, y: -0.22, giro: 0.35, curva: 'bate' }, { em: 0.78, x: 0.72, y: 0.26, giro: 0.6, curva: 'acelera' }], { quando: [0.52, 1] }), estouro(0.52, 0, 0.1, 2.05, 1.8), poeira(0.52, -0.6, PALCO + 0.1, 1.9, 0.6), poeira(0.52, 0.6, PALCO + 0.1, 1.9, 0.6)]),
    },
    {
      // Silencio. Cai a ultima folhinha, e a arvore tomba.
      dura: 1600, sons: [{ em: 700, som: 'plim' }, { em: 1180, som: 'queda' }],
      camadas: mundo([{ em: 0, x: 0.05, y: 0.12, z: 0.6 }, { em: 1, x: 0.05, y: 0.16, z: 0.72 }], [...TEATRO(), FOCO(-1, [[0, 0]], 0.7), SOMBRA(0.72, 1.96, 0.1, PALCO), M(6, [{ em: 0, x: 0.72, y: 0.26, z: 1.96, alto: 0.95, giro: 0.6 }]),
        ...ARVORE(true, 2, [{ em: 0, x: 0, y: PALCO, z: 2, alto: 0.8 }, { em: 0.44 }, { em: 0.47, alto: 0.77, curva: 'bate' }, { em: 0.52, alto: 0.8 }, { em: 0.6 }, { em: 0.74, giro: -1.2, curva: 'acelera' }], [0, 0.74]), ...FANTASIA(12, 2, -0.3, 2, 0.84, [0.74, 1], PALCO + 0.02), poeira(0.74, -0.75, PALCO + 0.08, 1.9, 0.4), poeira(0.74, 0.2, PALCO + 0.08, 1.9, 0.4),
        M(14, [{ em: 0, x: 0.1, y: -0.62, z: 1.95, alto: 0.15, giro: 0.4 }, { em: 0.11, x: -0.12, y: -0.46, giro: -0.5 }, { em: 0.22, x: 0.12, y: -0.3, giro: 0.5 }, { em: 0.33, x: -0.08, y: -0.16, giro: -0.4 }, { em: 0.44, x: 0, y: 0.02, giro: 0 }, { em: 0.6 }, { em: 0.74, x: -0.5, y: 0.2, giro: -1, curva: 'acelera' }], { quando: [0, 0.74] })]),
    },
    {
      // Grande final: canta, agradece, chove rosa.
      dura: 1700, sons: [{ em: 0, som: 'fanfarra' }, { em: 100, som: 'plateia' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.05, z: 0.3 }, { em: 1, x: 0, y: 0, z: -0.12 }], [...TEATRO(), ...ENFEITES(), RAIOS(0.55), ...MOLDURA(1.3, 1.4), ...CORO(), FOCO(-1, [[0, 0]]), FOCO(1, [[0, 0]]), M(6, [{ em: 0, x: 1.25, y: 0.3, z: 2.08, alto: 0.8, giro: 0.6 }]), FAISCA(-0.8), FAISCA(0.8), FOGO(0, -0.9, -0.5, 1, 3), FOGO(0.2, 0.7, -0.6, 1.1, 2), FOGO(0.42, -0.4, -0.65, 1.1, 2), FOGO(0.62, 0.35, -0.6, 1, 3), SOMBRA(0, 1.7, 0.12, 0.6),
        E(2, [{ em: 0, x: 0, y: 0.6, z: 1.7, alto: 0.98 }, { em: 0.45, y: 0.6, alto: 1.02 }], { pe, quando: [0, 0.45] }), E(3, [{ em: 0.45, x: 0, y: 0.6, z: 1.7, alto: 0.98 }, { em: 0.55, alto: 0.94, curva: 'bate' }, { em: 1, alto: 0.98 }], { pe, quando: [0.45, 1] }),
        ...[0, 1, 2, 3, 4, 5].map((i) => { const lado = i % 2 ? 0.52 + i * 0.05 : -0.5 - i * 0.07; return K(7, [{ em: i * 0.1, x: 0.5 + (i % 3) * 0.12, y: 0.35, z: 1.1, alto: 0.2, giro: i }, { em: i * 0.1 + 0.2, x: lado * 0.6, y: -0.62, z: 1.4, giro: i + 3, curva: 'reta' }, { em: i * 0.1 + 0.42, x: lado, y: 0.55, z: 1.6, giro: i + 6, curva: 'acelera' }], { quando: [i * 0.1, Math.min(1, i * 0.1 + 0.42)] }); }),
        E(7, [{ em: 0, x: 0.6, y: 0.62, z: 0.98, alto: 0.6 }], { pe, sacode: 0.006, balanca: { quanto: 0.012, ritmo: 0.014 } }), PLATEIA([{ em: 0, x: 0.2, y: 0.62, z: 1.05, alto: 0.4 }, { em: 0.3, y: 0.52, curva: 'bate' }])], { campos: CONFETE }),
    },
    {
      dura: 1900, sons: [{ em: 0, som: 'plateia' }],
      camadas: mundo([{ em: 0, x: 0.1, y: 0.02, z: 0 }, { em: 1, x: -0.04, y: -0.02, z: 0.16 }], [...TEATRO(), ...ENFEITES(), RAIOS(0.5), FOGO(0.1, -0.9, -0.4, 1, 2), FOGO(0.4, 1, -0.5, 1.1, 3), E(6, [{ em: 0, x: 0, y: 0.6, z: 1.25, alto: 1 }, { em: 0.1, alto: 1.04, curva: 'bate' }], { pe, sacode: 0.002 }),
        ...[0, 1, 2, 3, 4].map((i) => K(7, [{ em: i * 0.14, x: i * 0.36 - 0.7, y: -0.6, z: i % 2 ? 0.95 : 1.6, alto: 0.2, giro: i }, { em: i * 0.14 + 0.4, x: i * 0.33 - 0.62, y: 0.65, giro: i + 4, curva: 'reta' }], { quando: [i * 0.14, Math.min(1, i * 0.14 + 0.4)] }))], { campos: CONFETE }),
      nome: PEPE, falaEm: 250, texto: 'AMANHÃ TEM DE NOVO.', textoEm: { tam: 30 },
    },
  ],
};

// ---------------------------------------------------------------- NIQUI MIAU

const NOITE = 0x4a5aa0;
const PONTO = (chaves: Chave[], mais: Partial<Ator> = {}): Ator[] => [{ luz: 0xff2020, chaves, ...mais }, { peca: ['sinuca', 0], tinta: 0xff3030, chaves: chaves.map((c) => ({ ...c, ...(c.alto === undefined ? {} : { alto: c.alto * 0.28 }) })), ...mais }];
const LUZES = (y: number, z: number, alto: number): Ator => ({ imagem: 'pepe/cidade', pe, repete: 1, chaves: [{ em: 0, x: 0.4, y, z, alto }] });
/** Casas de pecas/noite.png: 0 sentada, 1 cabeca com o laser no olho, 2 de costas, 3 pata, 4 brincando deitada, 5 empurrando, 6 lua cheia, 7 arranhao, 8 helicoptero, 9 a Pepe com o celular. */
const N = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['noite', n], chaves, ...mais });
const HELI = (y: number, z: number, de: number, ate: number): Ator => N(8, [{ em: 0, x: de, y, z, alto: 0.24 * z }, { em: 1, x: ate, y: y - 0.1, curva: 'reta' }], { vira: ate > de, balanca: { quanto: 0.02, ritmo: 0.006, giro: 0.04 } });
const CIDADE = (casas = 0.85): Ator[] => [CEU([0, 0.88]), N(6, [{ em: 0, x: -2.2, y: -1.9, z: 8, alto: 2.4 }]), LUZES(0.7, 5.5, 2.5), ...RUA(NOITE, casas).slice(1)];
/** So os predios, para ela aparecer entre a fileira do fundo e a da frente. */
const ENTRE = (gata: Ator): Ator[] => [...CIDADE(0.8), gata];

export const NIQUI_MIAU: Cena = {
  id: 'niqui-miau', faixa: 44, baixo: true, musica: 'musica-laser', texto: { cor: '#ffd0e4', contorno: '#5a0a34' },
  planos: [
    {
      // O pontinho passeia e para na testa da outra.
      dura: 2200, sons: [{ em: 150, som: 'tique' }, { em: 1500, som: 'tique' }],
      camadas: mundo([{ em: 0, x: 0.3, z: 0 }, { em: 0.35, x: 0.2 }, { em: 1, x: 0, z: 0.12 }], [...CIDADE(), SOMBRA(-0.6, 1.5), ELA('parada', [{ em: 0, x: -0.6, y: CHAO, z: 1.5, alto: 0.7 }], { vira: false }), N(9, [{ em: 0, x: 0.62, y: 0.5, z: 0.95, alto: 0.78 }], { pe, balanca: { quanto: 0.006, ritmo: 0.004, giro: 0.01 } }),
        ...PONTO([{ em: 0.06, x: 0.5, y: 0.42, z: 1.45, alto: 0.24 }, { em: 0.22, x: -0.1, y: 0.44 }, { em: 0.34, x: 0.2, y: 0.4 }, { em: 0.5, x: -0.35, y: 0.42 }, { em: 0.68, x: -0.56, y: -0.25, alto: 0.12, curva: 'bate' }], { quando: [0.06, 1] })]),
      nome: PEPE, falaEm: 300, texto: 'PSPSPSPS...', textoEm: { tam: 30 },
    },
    {
      // Atras dos predios, dois olhos.
      dura: 1900, tremor: [0, 7], sons: [{ em: 300, som: 'grave' }, { em: 1000, som: 'miau' }],
      camadas: mundo([{ em: 0, y: 0, z: 0 }, { em: 1, y: -0.12, z: 0.35 }], [...ENTRE(M(11, [{ em: 0.2, x: 0, y: 0.86, z: 4.2, alto: 3.4 }, { em: 0.75, y: -0.17 }], { pe, quando: [0.2, 1] })), HELI(-0.95, 3.6, 2.6, 0.9), SOMBRA(0, 1.8, 0.07), ELA('parada', [{ em: 0, x: 0, y: CHAO, z: 1.8, alto: 0.42 }]), ...PONTO([{ em: 0, x: 0.0, y: -0.0, z: 1.75, alto: 0.08 }])]),
    },
    {
      // A pupila cresce com o pontinho dentro.
      dura: 900, sons: [{ em: 0, som: 'plim' }, { em: 350, som: 'miau' }],
      camadas: mundo([{ em: 0, z: 0 }, { em: 0.3, z: 0.25, curva: 'bate' }, { em: 1, z: 0.34 }], [CEU([0, 0.88]), LUZES(1.8, 4, 3), N(1, [{ em: 0, x: 0, y: 0.72, z: 1.4, alto: 1.2 }, { em: 0.3, alto: 1.32, curva: 'bate' }], { pe, balanca: { quanto: 0.006, ritmo: 0.012, giro: 0.03 } })]),
    },
    {
      // Rebola antes do bote.
      dura: 1500, sons: [{ em: 0, som: 'ronco' }, { em: 600, som: 'tambor' }, { em: 900, som: 'tambor' }, { em: 1200, som: 'tambor' }],
      camadas: mundo([{ em: 0, y: -0.1, z: 0.1 }, { em: 1, y: -0.02, z: 0.55 }], [...ENTRE(M(8, [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 1].map((em, i): Chave => ({ em, x: i % 2 ? 0.07 : -0.07, y: 0.2, z: 4, alto: 2.7, giro: i % 2 ? 0.035 : -0.035 })), { pe })), SOMBRA(0, 1.8, 0.07), ELA('apanha', [{ em: 0, x: 0, y: CHAO, z: 1.8, alto: 0.42 }], { quadro: 0, sacode: 0.008 }), ...PONTO([{ em: 0, x: 0.0, y: -0.0, z: 1.75, alto: 0.08 }])]),
    },
    {
      dura: 900, borrao: true, tremor: [4, 26], sons: [{ em: 0, som: 'rugido' }, { em: 700, som: 'pisao' }],
      camadas: mundo([{ em: 0, z: 0 }, { em: 1, z: 0.1 }], [...CIDADE(), M(9, [{ em: 0, x: 0, y: -0.9, z: 3.1, alto: 2 }, { em: 0.45, y: -0.7, z: 1.9 }, { em: 1, y: -0.05, z: 0.45, curva: 'acelera' }]), SOMBRA(0, 1.8, 0.1, CHAO, { chaves: [{ em: 0, x: 0, y: CHAO, z: 1.82, alto: 0.1 }, { em: 0.9, alto: 0.6 }] }), ELA('apanha', [{ em: 0, x: 0, y: CHAO, z: 1.8, alto: 0.42 }], { quadro: 0, quando: [0, 0.86] })]),
    },
    {
      // Virou brinquedo: joga de uma pata para a outra.
      dura: 1300, tremor: [10, 3], sons: [{ em: 150, som: 'tapinha' }, { em: 480, som: 'tapinha' }, { em: 800, som: 'tapinha' }, { em: 1050, som: 'corte' }],
      camadas: mundo([{ em: 0, x: 0.05, y: 0, z: 0 }, { em: 1, x: 0, y: -0.04, z: 0.2 }], [...CIDADE(), HELI(-0.92, 2.8, -1, 1.2), SOMBRA(0, 1.62, 0.2), N(4, [{ em: 0, x: 0, y: CHAO + 0.12, z: 1.6, alto: 1.05 }], { pe, balanca: { quanto: 0.012, ritmo: 0.018, giro: 0.05 } }),
        ELA('apanha', [{ em: 0, x: 0.12, y: -0.22, z: 1.58, alto: 0.27, giro: 0 }, { em: 0.12, y: -0.06, giro: 1, curva: 'acelera' }, { em: 0.26, x: 0.32, y: -0.32, giro: 3, curva: 'bate' }, { em: 0.38, y: -0.08, giro: 4, curva: 'acelera' }, { em: 0.5, x: 0.05, y: -0.34, giro: 6, curva: 'bate' }, { em: 0.62, y: -0.06, giro: 8, curva: 'acelera' }, { em: 0.78, x: 0.22, y: -0.33, giro: 10, curva: 'bate' }, { em: 1, y: -0.12, giro: 11 }], { quadro: 0 }),
        N(7, [{ em: 0.8, x: 0.16, y: -0.22, z: 1.2, alto: 0.4 }, { em: 0.86, alto: 0.62, curva: 'bate' }, { em: 1, alfa: 0 }], { quando: [0.8, 1] })]),
    },
    {
      // Olha para a camera. E empurra.
      dura: 3000, sons: [{ em: 700, som: 'tique' }, { em: 1420, som: 'tique' }, { em: 2200, som: 'tapinha' }, { em: 2350, som: 'arremesso' }],
      camadas: mundo([{ em: 0, x: 0.1, y: -0.15, z: 0 }, { em: 0.7, x: 0.05, y: -0.12, z: 0.18 }, { em: 0.8 }, { em: 1, x: 0, y: -0.05, z: 0.22 }], [CEU([0, 0.88]), N(6, [{ em: 0, x: -1.6, y: -1.3, z: 7, alto: 2 }]), LUZES(2, 5, 2.5), HELI(-0.5, 3.4, 2.4, -2.4),
        M(13, [{ em: 0, x: 0.92, y: 2.31, z: 1.7, alto: 3.8 }], { pe }),
        M(10, [{ em: 0, x: 0.62, y: 0.2, z: 1.55, alto: 1.3 }, { em: 0.2 }, { em: 0.26, x: 0.54, curva: 'bate' }, { em: 0.44 }, { em: 0.5, x: 0.46, curva: 'bate' }, { em: 0.72 }, { em: 0.76, x: 0.3, curva: 'bate' }], { pe }),
        ELA('apanha', [{ em: 0, x: -0.1, y: 0.16, z: 1.6, alto: 0.42 }, { em: 0.21 }, { em: 0.26, x: -0.2, curva: 'bate' }, { em: 0.45 }, { em: 0.5, x: -0.31, curva: 'bate' }, { em: 0.73 }, { em: 0.77, x: -0.62, y: 0.1, giro: -0.5, curva: 'bate' }, { em: 0.95, x: -0.8, y: 1.6, giro: -4, curva: 'acelera' }], { quadro: 0, sacode: 0.004, quando: [0, 0.95] })]),
    },
    {
      // Vira de costas, com a lua atras. Sem culpa nenhuma.
      dura: 1900, tremor: [10, 0], sons: [{ em: 60, som: 'queda' }, { em: 700, som: 'miau' }],
      camadas: mundo([{ em: 0, y: 0.05, z: 0.3 }, { em: 1, y: 0, z: 0 }], [CEU([0, 0.88]), N(6, [{ em: 0, x: 0.25, y: -0.35, z: 6, alto: 4 }]), LUZES(1.5, 4, 1.7), HELI(-0.3, 3.4, 2.2, 1.1), N(2, [{ em: 0, x: 0.05, y: 0.56, z: 1.6, alto: 1.08 }], { pe, balanca: { quanto: 0.004, ritmo: 0.004, giro: 0.012 } }), { imagem: 'pepe/predios', pe, repete: 1, tinta: 0x283468, chaves: [{ em: 0, x: 0, y: 0.95, z: 1.5, alto: 0.66 }] }]),
      texto: 'NIQUI MIAU. RESPEITA A DIVA.', textoEm: { tam: 26 },
    },
  ],
};
