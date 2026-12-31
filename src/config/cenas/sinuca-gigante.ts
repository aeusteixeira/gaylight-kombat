import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** O supremo (A Lenda de Maua) e a finalizacao (Bola 8 na Cacapa) do Augusto: a mesa vira um lugar gigante, visto por quem virou bola.
 *  O tempo segue as trilhas musica-lenda e musica-bola8. Mexeu na duracao, mexe nelas. */

const pe = true;
const CHAO = 0.4;
const AUGUSTO = { texto: 'AUGUSTO', cor: 0x2f8f86 };
/** Casas de pecas/mesao.png: 0 luminaria, 1 bola vermelha, 2 bola listrada, 3 giz, 4 anel do cano, 5 gaveta, 6 bola velha roxa, 7 bola velha laranja. */
const M = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['mesao', n], chaves, ...mais });
/** Casas de pecas/sinuca.png: 0 bola branca, 2 ponta do taco, 4 estouro. */
const S = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['sinuca', n], chaves, ...mais });
/** Casas de pecas/cinema.png: 3 giz no taco, 5 suor, 6 vidro rachado, 12 torcida. */
const C = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['cinema', n], chaves, ...mais });
const ELA = (chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ imagem: 'bolas/{ela}', chaves, ...mais });

const feltro = (z: number, alto: number, y = CHAO, tinta?: number): Ator => ({
  imagem: 'augusto/feltro', repete: 2, semFim: true, tinta, chaves: [{ em: 0, x: z * 0.83, y: y + alto / 2, z, alto }],
});
const FAIXAS = [0.7, 0.86, 1.04, 1.2, 1.42, 1.7, 2.05, 2.5, 3.1, 3.8, 4.6, 5.6, 6.8, 8.2];
/** A mesa em profundidade: o bar no escuro, a plateia debrucada, a borda de madeira em `z`, e o feltro em tiras ate la.
 *  pulo: instantes em que a pancada na borda faz o bar inteiro pular. */
const MESA = (z = 5.6, pulo: number[] = [], escuro = false): Ator[] => {
  const salta = (y: number, quanto: number): Chave[] => [{ em: 0, x: 1.1, y, z: 0 }, ...pulo.flatMap((p): Chave[] => [{ em: p, y }, { em: p + 0.05, y: y - quanto, curva: 'bate' }, { em: p + 0.16, y, curva: 'acelera' }])];
  const em = (chaves: Chave[], dz: number, alto: number) => chaves.map((c, i) => (i ? c : { ...c, z: z + dz, alto }));
  return [
    { imagem: 'mapas/sinuca-longe', cobre: true, junto: true, tinta: escuro ? 0x3a3050 : 0x8a7098, chaves: [{ em: 0, y: -2.4, z: 13, alto: 14 }] },
    { imagem: 'augusto/plateia', pe, repete: 2, semFim: true, tinta: escuro ? 0x4a3c66 : 0xd8b8b0, chaves: em(salta(0.12, 0.36), 0.5, z * 0.3) },
    { imagem: 'augusto/borda', pe, repete: 2, semFim: true, tinta: escuro ? 0x8a7088 : undefined, chaves: em(salta(0.16, 0.05), 0.02, 0.36) },
    feltro(z, 0.5, 0.14, escuro ? 0x305048 : 0x78a890),
    ...FAIXAS.filter((f) => f < z).map((f) => feltro(f, 0.3 + f * 0.13, CHAO, escuro ? 0x607a80 : f > 3 ? 0xa8c8b0 : f < 0.95 ? 0x88a898 : undefined)),
  ];
};
/** Bola do tamanho de predio, encostada no feltro. */
const predio = (n: 1 | 2, x: number, z: number, alto: number, giro = 0): Ator => M(n, [{ em: 0, x, y: CHAO + 0.02 - alto / 2, z, alto, giro }]);
const lustre = (x: number, z: number, alto = 0.8, y = -0.62): Ator[] => [
  { luz: 0xffc870, chaves: [{ em: 0, x, y: y + alto * 0.3, z: z + 0.01, alto: alto * 2.2, alfa: 0.55 }] },
  M(0, [{ em: 0, x, y, z, alto }], { balanca: { quanto: 0.004, ritmo: 0.002, giro: 0.03 } }),
];
const PO: Mundo['campos'] = [{ quantos: 60, cor: 0xffe8b0, tam: 0.003, z: [0.3, 3.4], anda: [0.02, -0.02], alfa: 0.6 }];
const VENTO: Mundo['campos'] = [{ quantos: 90, cor: 0xffe8b0, tam: 0.004, z: [0.2, 6], alfa: 0.7, rastro: 0.8 }];
const mundo = (camera: Chave[], atores: Ator[], mais: Partial<Mundo> = {}): Plano['camadas'] => [{ tipo: 'mundo', mundo: { mao: 0.006, camera, atores, campos: PO, ...mais } }];
const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => S(4, [{ em, x, y, z, alto: alto * 0.2 }, { em: em + 0.07, alto, curva: 'bate' }, { em: em + 0.2, alto: alto * 1.1, alfa: 0 }], { quando: [em, Math.min(1, em + 0.2)] });

export const LENDA_DE_MAUA: Cena = {
  id: 'lenda-de-maua', faixa: 44, baixo: true, musica: 'musica-lenda', texto: { cor: '#d8ffe8', contorno: '#0c3a26' },
  planos: [
    {
      // Giz no taco, e o bar inteiro de respiracao presa la atras.
      dura: 1500, sons: [{ em: 120, som: 'giz' }, { em: 760, som: 'giz' }],
      camadas: mundo([{ em: 0, x: 0.5, y: 0.02, z: -0.1 }, { em: 1, x: -0.12, z: 0.16 }], [...MESA(3.1, [], true), ...lustre(-0.9, 2.2),
        C(3, [{ em: 0, x: 0.2, y: 0.2, z: 1, alto: 1.4 }], { balanca: { quanto: 0.012, ritmo: 0.02 } }), M(3, [{ em: 0, x: -0.62, y: 0.3, z: 0.72, alto: 0.34, giro: 0.2 }], { tinta: 0x9a90b0 })]),
      texto: 'O SALÃO FICOU EM SILÊNCIO.', textoEm: { tam: 26 },
    },
    {
      // Do alto, passando rente as luminarias: ela encolhe e vira bola.
      dura: 1700, veu: { cor: 0x0c3a26, alfa: [0.5, 0] }, sons: [{ em: 0, som: 'vento' }, { em: 900, som: 'puf' }],
      camadas: mundo([{ em: 0, x: 0.2, y: 0.25, z: 1.1, giro: 0.14 }, { em: 0.55, x: 0, y: 0, z: -0.1, giro: 0, curva: 'bate' }, { em: 1, z: -0.2 }], [
        { imagem: 'augusto/mesa-alto', cobre: true, chaves: [{ em: 0, z: 2.6, alto: 3.1 }] },
        { pose: 'apanha', pe, quando: [0, 0.52], sacode: 0.004, chaves: [{ em: 0, y: 0.38, z: 2.3, alto: 0.56 }] },
        ELA([{ em: 0.52, y: 0.22, z: 2.3, alto: 0.2 }, { em: 0.6, alto: 0.56, curva: 'bate' }, { em: 0.7, alto: 0.42 }], { quando: [0.52, 1], sacode: 0.003 }),
        estouro(0.5, 0, 0.2, 2.25, 0.8), ...lustre(-0.78, 0.95, 0.7, -0.34), ...lustre(0.86, 1.15, 0.7, -0.42)]),
    },
    {
      // No chao da mesa: as outras bolas sao predios, e ela esta la no meio.
      dura: 2300, sons: [{ em: 0, som: 'grave' }],
      camadas: mundo([{ em: 0, x: -0.9, y: -0.1, z: -0.2, giro: -0.05 }, { em: 0.7, x: 0.08, y: 0.03, z: 1.35, giro: 0 }, { em: 1, x: 0.1, z: 1.5 }], [...MESA(5.6),
        predio(1, -2.1, 4.4, 2.1), predio(2, 2.3, 4, 2.4, 0.3), ...lustre(0.4, 3.8, 1.1, -1), predio(2, -1.5, 2.9, 1.5, -0.4), predio(1, 1.55, 2.7, 1.3),
        ELA([{ em: 0, x: 0.12, y: 0.23, z: 2.5, alto: 0.36, giro: -0.1 }, { em: 0.4, giro: 0.15 }, { em: 0.7, giro: -0.12 }, { em: 1, giro: 0.05 }], { sacode: 0.005 }),
        predio(1, -1.15, 0.95, 1.1), predio(2, 1.05, 1.5, 1, 0.8)]),
      falaEm: 900, texto: 'EU VIREI O QUÊ?!', textoEm: { tam: 34 },
    },
    {
      // Ele aparece atras da borda feito gigante, e o taco vem ate a lente.
      dura: 2300, silencio: [1500, 700], tremor: [6, 0], sons: [{ em: 0, som: 'pancada' }, { em: 2180, som: 'tacada' }],
      camadas: mundo([{ em: 0, x: 0.35, y: 0.14, z: 0.5, giro: 0.06 }, { em: 0.75, x: -0.05, y: 0.06, z: 0, giro: 0 }, { em: 1, z: -0.05 }], [...MESA(5.6, [0.02]),
        { minha: true, pose: 'taco', quadro: 1, chaves: [{ em: 0, x: -0.8, y: 3.8, z: 5.75, alto: 4.2 }, { em: 0.24, y: 1.1, curva: 'bate' }] }, ...lustre(1.3, 3, 1, -0.8), predio(1, 2, 3.2, 1.3),
        S(0, [{ em: 0, x: 0.5, y: 0.23, z: 1.7, alto: 0.38 }]), ELA([{ em: 0, x: -0.36, y: 0.24, z: 1, alto: 0.34 }], { sacode: 0.006 }),
        M(3, [{ em: 0, x: 0.85, y: 0.3, z: 0.86, alto: 0.3 }])]),
      nome: AUGUSTO, falaEm: 500, texto: 'BOLA OITO. TRÊS TABELAS.', textoEm: { tam: 26 },
    },
    {
      // Colada na branca, rente ao feltro, por entre os predios.
      dura: 1500, borrao: true, congela: { em: 1370, dura: 260 }, tremor: [3, 14], sons: [{ em: 0, som: 'rola' }, { em: 1360, som: 'tacada' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.05, z: 0, giro: -0.08 }, { em: 0.45, x: 0.3, y: -0.05, z: 2.2, giro: 0.1, curva: 'reta' }, { em: 0.92, x: 0, y: 0.05, z: 4.6, giro: -0.03, curva: 'reta' }, { em: 1, z: 4.5, curva: 'bate' }], [...MESA(8.2),
        predio(1, -1.05, 1.5, 1.2), predio(2, 1.25, 2.3, 1.3, 0.5), ...lustre(0.2, 3, 0.9, -0.75), predio(2, -0.9, 3.4, 1.2, -0.6), predio(1, 1, 4.3, 1.2), predio(1, -1.7, 6.6, 1.9),
        ELA([{ em: 0, y: 0.18, z: 6, alto: 0.46 }, { em: 0.92 }, { em: 1, x: 0.5, y: 0.02, giro: 2, curva: 'reta' }], { sacode: 0.008 }),
        S(0, [{ em: 0, x: 0, y: 0.21, z: 0.95, alto: 0.4 }, { em: 0.45, x: 0.3, z: 3.2, giro: 9, curva: 'reta' }, { em: 0.92, x: -0.02, z: 5.8, giro: 18, curva: 'reta' }]), estouro(0.91, 0, 0.16, 5.7, 1.1)], { campos: VENTO }),
    },
    {
      // Primeira tabela: vai ate a borda, a mesa treme e a plateia pula.
      dura: 1100, tremor: [2, 16], sons: [{ em: 0, som: 'vento' }, { em: 430, som: 'pancada' }],
      camadas: mundo([{ em: 0, x: -0.2, y: -0.05, z: 0, giro: 0.08 }, { em: 0.4, x: 0.3, z: 0.7, curva: 'acelera' }, { em: 1, x: 0, z: 0.2, giro: -0.04, curva: 'bate' }], [...MESA(3.8, [0.4]), predio(2, -1.9, 3, 1.3), ...lustre(-0.7, 2.6, 0.8, -0.7),
        ELA([{ em: 0, x: -0.7, y: 0.16, z: 0.6, alto: 0.46 }, { em: 0.4, x: 0.9, z: 3.6, giro: 8, curva: 'reta' }, { em: 1, x: -0.45, y: 0.12, z: 0.5, giro: -2, curva: 'reta' }]), estouro(0.39, 0.9, 0.14, 3.55, 1.3)], { campos: VENTO }),
    },
    {
      // Segunda: de cima, riscando a mesa de ponta a ponta.
      dura: 900, tremor: [2, 16], sons: [{ em: 0, som: 'vento' }, { em: 400, som: 'pancada' }],
      camadas: mundo([{ em: 0, x: 0.25, y: -0.08, z: 0.1, giro: -0.16 }, { em: 0.45, x: -0.25, z: 0.35, giro: -0.06, curva: 'acelera' }, { em: 1, x: 0.05, z: 0.1, giro: 0.06, curva: 'bate' }], [
        { imagem: 'augusto/mesa-alto', cobre: true, chaves: [{ em: 0, z: 2.4, alto: 2.95 }, { em: 0.44, y: 0 }, { em: 0.49, y: 0.06, curva: 'bate' }, { em: 0.6, y: 0 }] },
        ...[3, 2, 1, 0].map((n): Ator => ELA([{ em: 0, x: 1 + n * 0.1, y: 0.3, z: 2.2, alto: 0.24, alfa: n ? 0.34 - n * 0.08 : 1 }, { em: 0.45, x: -1.02 + n * 0.1, y: -0.12, giro: -8, curva: 'reta' }, { em: 1, x: 0.6 - n * 0.1, y: -0.5, giro: 3, curva: 'reta' }])),
        estouro(0.44, -1.06, -0.12, 2.1, 0.7), ...lustre(0.7, 0.9, 0.62, -0.3)]),
    },
    {
      // Terceira: volta crescendo ate bater na lente.
      dura: 1500, congela: { em: 1000, dura: 320 }, tremor: [2, 26], sons: [{ em: 0, som: 'vento' }, { em: 440, som: 'pancada' }, { em: 990, som: 'quebra' }],
      camadas: mundo([{ em: 0, x: 0.2, y: 0.08, z: 0, giro: -0.12 }, { em: 0.3, x: -0.2, z: 0.6, giro: -0.04, curva: 'acelera' }, { em: 0.66, x: 0, y: 0, z: 0, giro: 0 }], [...MESA(3.8, [0.29]), predio(1, 1.8, 3, 1.4), ...lustre(0.8, 2.5, 0.8, -0.7),
        ELA([{ em: 0, x: 0.7, y: 0.18, z: 0.6, alto: 0.4 }, { em: 0.29, x: -0.8, y: 0.16, z: 3.6, giro: -8, curva: 'reta' }, { em: 0.66, x: 0, y: 0, z: 0.44, giro: 0, curva: 'acelera' }, { em: 0.78, y: 0.02 }, { em: 1, y: 0.5, curva: 'acelera' }]), estouro(0.28, -0.8, 0.14, 3.55, 1.3),
        C(6, [{ em: 0.66, z: 0.4, alto: 0.2 }, { em: 0.71, alto: 0.5, curva: 'bate' }], { quando: [0.66, 1] })], { campos: VENTO }),
      falaEm: 1000, texto: 'AI, O MEU NARIZ!', textoEm: { tam: 32 },
    },
    {
      // Pula a borda e voa por cima do bar inteiro.
      dura: 1300, borrao: true, sons: [{ em: 0, som: 'solta' }, { em: 100, som: 'plateia' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.1, z: 0 }, { em: 0.6, y: -0.5, z: 1.7, giro: 0.08, curva: 'bate' }, { em: 1, y: -0.55, z: 1.9 }], [...MESA(3.1, [0.1, 0.4, 0.7]), ...lustre(1.2, 2.6, 0.9, -1),
        ELA([{ em: 0, x: -0.2, y: 0.1, z: 0.6, alto: 0.4 }, { em: 0.45, x: 0.1, y: -1.05, z: 3, giro: 9, curva: 'bate' }, { em: 1, x: 0.5, y: -0.4, z: 7, giro: 18, curva: 'acelera' }])], { campos: VENTO }),
    },
    {
      // Ele nem olha. O copo ao lado dele, sim.
      dura: 2600, tremor: [0, 5], sons: [{ em: 700, som: 'vento' }, { em: 1040, som: 'pancada' }, { em: 1080, som: 'agua' }, { em: 1300, som: 'plateia' }],
      camadas: mundo([{ em: 0, x: 0.3, y: -0.04, z: 0.35, giro: 0.03 }, { em: 0.38, x: 0.02, y: 0, z: 0, giro: 0 }, { em: 1, z: 0.12 }], [
        { imagem: 'mapas/sinuca-longe', cobre: true, chaves: [{ em: 0, z: 3.4, alto: 3.9 }] }, { imagem: 'augusto/plateia', pe, repete: 2, semFim: true, chaves: [{ em: 0, x: 0.4, y: 0.84, z: 2.2, alto: 0.78 }, { em: 0.42, y: 0.84 }, { em: 0.48, y: 0.68, curva: 'bate' }, { em: 0.58, y: 0.84, curva: 'acelera' }, { em: 0.66, y: 0.7, curva: 'bate' }, { em: 0.78, y: 0.84, curva: 'acelera' }] },
        ...lustre(-1, 1.7, 0.7, -0.5), { minha: true, pose: 'sopra', quadro: 0, pe, chaves: [{ em: 0, x: -0.3, y: 0.44, z: 1.2, alto: 0.84 }] },
        { imagem: 'augusto/borda', pe, repete: 2, semFim: true, chaves: [{ em: 0, x: 0.2, y: 0.56, z: 1.05, alto: 0.2 }] },
        ELA([{ em: 0.26, x: 0.5, y: -0.9, z: 1.01, alto: 0.2 }, { em: 0.4, y: -0.08, giro: 6, curva: 'acelera' }, { em: 0.46, y: -0.18, giro: 6.3, curva: 'bate' }, { em: 0.55, y: -0.11 }], { quando: [0.26, 1] }),
        { imagem: 'objetos/copo1', pe, chaves: [{ em: 0, x: 0.5, y: 0.37, z: 1, alto: 0.42 }, { em: 0.4, giro: 0 }, { em: 0.46, giro: 0.09, curva: 'bate' }, { em: 0.56, giro: -0.05 }, { em: 0.66, giro: 0 }] },
        estouro(0.4, 0.5, -0.12, 0.99, 0.5)]),
      titulo: 'TRÊS TABELAS!',
    },
  ],
};

/** O cano faz curva: onde fica o meio dele em cada distancia. */
const CURVA = (z: number) => ({ x: Math.sin(z * 0.62) * 0.75, y: Math.sin(z * 0.43 + 1) * 0.5 - 0.42 });
const CANO: Ator[] = Array.from({ length: 27 }, (_, i): Ator => {
  const z = 0.35 + i * 0.5;
  return M(4, [{ em: 0, ...CURVA(z), z, alto: 2.6, giro: i * 0.7 }], { tinta: i % 2 ? 0xb09090 : undefined });
});
const PASSOS = Array.from({ length: 13 }, (_, i) => i / 12);

export const BOLA_OITO: Cena = {
  id: 'bola-oito', faixa: 44, baixo: true, musica: 'musica-bola8', texto: { cor: '#d8ffe8', contorno: '#0c3a26' },
  planos: [
    {
      dura: 2400, silencio: [1600, 600], sons: [{ em: 100, som: 'giz' }, { em: 2320, som: 'tacada' }],
      camadas: mundo([{ em: 0, x: 0.7, y: -0.08, z: -0.25, giro: 0.05 }, { em: 0.7, x: 0, y: 0.03, z: 0, giro: 0 }, { em: 1, z: 0.1 }], [...MESA(4.6),
        { minha: true, pose: 'taco', quadro: 1, chaves: [{ em: 0, x: -1.3, y: 0.75, z: 4.72, alto: 3 }] }, ...lustre(0.9, 2.6, 0.9, -0.75), predio(2, 1.9, 2.6, 1.1),
        S(0, [{ em: 0, x: 0.42, y: 0.23, z: 1.6, alto: 0.36 }]), ELA([{ em: 0, x: 0.12, y: 0.17, z: 0.85, alto: 0.46 }], { sacode: 0.007 })]),
      nome: AUGUSTO, falaEm: 400, texto: 'NÃO PISCA QUE BORRA O CÍLIO.', textoEm: { tam: 26 },
    },
    {
      // A camera corre atras; o buraco so cresce.
      dura: 2600, borrao: true, sons: [{ em: 0, som: 'rola' }, { em: 900, som: 'grave' }, { em: 1500, som: 'rola' }],
      camadas: mundo([{ em: 0, z: 0, giro: -0.08 }, { em: 0.35, x: 0.25, y: -0.04, z: 2, giro: 0.08, curva: 'reta' }, { em: 0.7, x: -0.15, z: 4.2, giro: -0.04, curva: 'reta' }, { em: 1, x: 0, y: 0, z: 5.9, giro: 0, curva: 'reta' }], [
        { imagem: 'augusto/cacapa', cobre: true, chaves: [{ em: 0, y: -0.2, z: 8.6, alto: 3.4 }] }, ...FAIXAS.slice(0, 13).map((f) => feltro(f, 0.3 + f * 0.13, CHAO, f > 3 ? 0xa8c8b0 : undefined)),
        predio(1, -1.1, 1.8, 1.2), predio(2, 1.3, 2.7, 1.3, 0.4), ...lustre(0, 3.4, 0.9, -0.8), predio(2, -1.2, 4, 1.2, -0.5), predio(1, 1.1, 5, 1.1), M(3, [{ em: 0, x: -0.8, y: 0.24, z: 6.2, alto: 0.36 }]),
        ELA([{ em: 0, x: 0, y: 0.17, z: 1, alto: 0.46 }, { em: 0.35, x: 0.3, z: 3, giro: 7, curva: 'reta' }, { em: 0.7, x: -0.18, z: 5.2, giro: 14, curva: 'reta' }, { em: 1, x: 0, y: 0.12, z: 7.2, giro: 21, curva: 'reta' }])], { campos: VENTO }),
      falaEm: 500, texto: 'ESPERA! ESPERAAAA!', textoEm: { tam: 30 },
    },
    {
      // Namora a beirada, para, e cai. A camera cai atras.
      dura: 2800, silencio: [1350, 750], sons: [{ em: 0, som: 'rola' }, { em: 560, som: 'plim' }, { em: 2150, som: 'vento' }],
      camadas: mundo([{ em: 0, x: -0.15, z: -0.1, giro: -0.04 }, { em: 0.6, x: 0.08, z: 0.08, giro: 0.02 }, { em: 0.76, x: 0.05, z: 0.14 }, { em: 1, x: 0, y: 0.05, z: 1.3, giro: 0.3, curva: 'acelera' }], [
        { imagem: 'augusto/cacapa', cobre: true, chaves: [{ em: 0, z: 2, alto: 2.4 }] },
        ELA([{ em: 0, x: -0.85, y: 0.34, z: 1.6, alto: 0.44 }, { em: 0.14, x: -0.62, y: -0.05, giro: 2, curva: 'reta' }, { em: 0.24, x: -0.4, y: -0.3, giro: 4, curva: 'reta' }, { em: 0.34, x: 0, y: -0.4, giro: 6, curva: 'reta' }, { em: 0.44, x: 0.42, y: -0.28, giro: 8, curva: 'reta' }, { em: 0.5, x: 0.46, y: -0.22, giro: 8.4 }, { em: 0.74, x: 0.44, y: -0.2, giro: 8.2 }, { em: 1, x: 0, y: 0.2, z: 1.95, alto: 0.12, giro: 14, curva: 'acelera' }]),
        predio(2, -1.15, 1, 0.6)]),
    },
    {
      // Cano abaixo, batendo em toda curva.
      dura: 2900, borrao: true, fundo: 0x24140a, tremor: [4, 10], sons: [{ em: 0, som: 'rola' }, ...[380, 950, 1500, 2080].map((em) => ({ em, som: 'pancada' as const })), { em: 1350, som: 'rola' }],
      camadas: mundo(PASSOS.map((em): Chave => ({ em, ...CURVA(em * 10.6), z: em * 10.6, giro: Math.sin(em * 9) * 0.22, curva: 'reta' })), [...CANO,
        ELA(PASSOS.map((em, i): Chave => { const z = em * 10.6 + 1.5; const c = CURVA(z); return { em, x: c.x + (i % 2 ? 0.38 : -0.38), y: c.y + (i % 4 < 2 ? 0.28 : -0.24), z, alto: 0.5, giro: i * 1.9, curva: 'reta' }; }))], { mao: 0.012, campos: [{ quantos: 90, cor: 0xffc070, tam: 0.004, z: [0.2, 11], alfa: 0.7, rastro: 0.7 }] }),
      falaEm: 300, texto: 'QUEM FEZ ESSE CANO?!', textoEm: { tam: 30 },
    },
    {
      // A gaveta das esquecidas. Nem se assustam mais.
      dura: 3600, fundo: 0x050308, silencio: [900, 700], tremor: [0, 4], sons: [{ em: 420, som: 'cacapa' }, { em: 760, som: 'pancada' }, { em: 3080, som: 'vento' }, { em: 3330, som: 'trava' }],
      camadas: mundo([{ em: 0, x: -0.3, y: -0.12, z: -0.15, giro: -0.04 }, { em: 0.35, x: 0, y: -0.02, z: -0.1, giro: 0 }, { em: 0.8, x: 0.05, z: 0.08 }], [
        { imagem: 'augusto/borda', repete: 2, tinta: 0x4a3038, chaves: [{ em: 0, x: 0.5, y: -0.1, z: 2.6, alto: 3.2 }] }, { luz: 0xffb860, chaves: [{ em: 0, y: -0.3, z: 2.2, alto: 2.8, alfa: 0.5 }] }, M(5, [{ em: 0, y: 0.05, z: 1.7, alto: 2.3 }]),
        M(6, [{ em: 0, x: -0.44, y: -0.03, z: 1.4, alto: 0.44 }, { em: 0.2 }, { em: 0.24, y: -0.11, curva: 'bate' }, { em: 0.3, y: -0.03, curva: 'acelera' }, { em: 0.5, giro: 0 }, { em: 0.58, giro: 0.2 }]), M(7, [{ em: 0, x: 0.48, y: -0.02, z: 1.42, alto: 0.42, giro: 0.1 }, { em: 0.2 }, { em: 0.24, y: -0.09, curva: 'bate' }, { em: 0.3, y: -0.02, curva: 'acelera' }]),
        ELA([{ em: 0, x: 0.1, y: -1.2, z: 1.3, alto: 0.4, giro: -3 }, { em: 0.12, y: -1 }, { em: 0.21, y: -0.03, giro: -0.4, curva: 'acelera' }, { em: 0.27, y: -0.24, giro: 0.1, curva: 'bate' }, { em: 0.34, x: 0.03, y: -0.03, giro: 0, curva: 'acelera' }, { em: 0.6, giro: -0.12 }, { em: 0.72, giro: 0.12 }]),
        M(7, [{ em: 0, x: -0.72, y: 0.42, z: 0.72, alto: 0.5, giro: -0.3 }], { tinta: 0x5a4a60 }),
        { imagem: 'augusto/gaveta-frente', chaves: [{ em: 0, y: 0.037, z: 1.25, alto: 1.69 }] },
        { imagem: 'augusto/borda', repete: 2, chaves: [{ em: 0.85, y: -1.1, z: 0.62, alto: 0.9 }, { em: 0.925, y: 0, curva: 'acelera' }], quando: [0.85, 1] }]),
      nome: { texto: 'BOLA VELHA', cor: 0x6a3a9a }, falaEm: 1650, texto: 'MAIS UMA.', textoEm: { tam: 34 },
    },
    {
      dura: 2600, borrao: true, sons: [{ em: 250, som: 'sopro' }, { em: 1500, som: 'plateia' }],
      camadas: mundo([{ em: 0, x: 0.35, z: -0.1, giro: 0.03 }, { em: 1, x: -0.05, z: 0.1, giro: 0 }], [
        { imagem: 'mapas/sinuca-longe', cobre: true, chaves: [{ em: 0, z: 3.4, alto: 3.9 }] }, { imagem: 'augusto/plateia', pe, repete: 2, semFim: true, chaves: [{ em: 0, x: 0.4, y: 0.94, z: 2.3, alto: 0.8 }] }, ...lustre(0.8, 1.8, 0.7, -0.52),
        { minha: true, pose: 'sopra', quadro: 0, pe, chaves: [{ em: 0, y: 0.44, z: 1.2, alto: 0.88 }] }, { imagem: 'augusto/borda', pe, repete: 2, semFim: true, chaves: [{ em: 0, x: 0.3, y: 0.62, z: 1, alto: 0.24 }] }, predio(1, 0.78, 0.86, 0.34)]),
      nome: AUGUSTO, texto: 'FALTOU PRIMER.', textoEm: { tam: 34 },
    },
  ],
};
