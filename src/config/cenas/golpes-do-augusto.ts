// Golpes de mana do Augusto. O supremo e a finalizacao estao em sinuca-gigante.ts.
// Regra da casa: a camera nunca fica parada olhando; cada plano tem um movimento so dele.
// maquiadas/<id> e bolas/<id>: a outra depois da maquiagem, e a outra dentro da bola 8.
import type { Ator, Cena, Plano } from './tipos';

const fundo = (nome: string, tinta?: number): Ator => ({ imagem: nome, cobre: true, tinta, chaves: [{ em: 0, y: 0, z: 2.1, alto: 2.35 }] });
const SALAO: Ator[] = [fundo('mapas/sinuca-longe'), { imagem: 'mapas/sinuca-meio', cobre: true, chaves: [{ em: 0, y: 0, z: 1.8, alto: 2.05 }] }];
/** Casas de pecas/augusto.png: 0 a 3 po, 4 bola branca, 5 bola preta, 6 a 11 sombras, 12 esponja, 13 rimel, 14 cilios, 15 batom, 16 cadeira, 17 luz. */
const coisa = (n: number, mais: Partial<Ator> & Pick<Ator, 'chaves'>): Ator => ({ peca: ['augusto', n], ...mais });
const cara = (n: number, chaves: Ator['chaves'], mais: Partial<Ator> = {}): Ator => ({ peca: ['caretas/augusto', n], chaves, balanca: { quanto: 0.008, ritmo: 0.012, giro: 0.02 }, ...mais });
/** Casas de pecas/cinema.png: 0 maleta, 1 estalo de dedo, 2 olhos, 3 giz no taco, 4 espelho, 5 suor, 6 vidro rachado, 7 vulto, 8 e 9 fios de cilio,
 *  10 risco de batom, 11 coracoes, 12 torcida, 13 batom foguete, 14 estouro de giz, 15 cadeira de costas. */
const cine = (n: number, mais: Partial<Ator> & Pick<Ator, 'chaves'>): Ator => ({ peca: ['cinema', n], ...mais });
const NOME = { texto: 'AUGUSTO', cor: 0x2f8f86 };

/** Nuvem de po que estoura na frente da camera e some. */
const po = (em: number, x: number, y: number, z: number, alto: number, n = 2): Ator => coisa(n, {
  quando: [em, Math.min(1, em + 0.34)], chaves: [{ em, x, y, z, alto: alto * 0.3 }, { em: em + 0.09, alto, curva: 'bate' }, { em: Math.min(1, em + 0.34), alto: alto * 1.25, alfa: 0 }],
});

const ESCURO = 0x4a3a6a;
const PASSADAS = [[6, 1, 0.12], [8, -1, -0.16], [10, 1, -0.02], [9, -1, 0.2], [7, 1, 0.04]] as const; // cor, para que lado, altura

export const PINCELADA: Cena = {
  id: 'pincelada', faixa: 44, baixo: true, texto: { cor: '#fff6df', contorno: '#4a0f38' },
  planos: [
    {
      // De dentro da maleta para fora: os produtos passam raspando na lente.
      dura: 1200,
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, x: 0.05, y: 0.12, z: 0.62, giro: -0.12 }, { em: 1, x: 0, y: 0, z: -0.28, giro: 0, curva: 'bate' }], atores: [...SALAO,
        cara(1, [{ em: 0, x: 0.05, y: -0.02, z: 1.25, alto: 1 }]), cine(0, { chaves: [{ em: 0, y: 0.36, z: 0.85, alto: 0.85 }] }),
        ...([[13, -0.3, -0.16, 0.5, 5], [15, 0.34, -0.2, 0.62, -4], [12, 0.42, 0.24, 0.4, 3], [14, -0.44, 0.1, 0.3, 4]] as const).map(([n, x, y, z, g]) => coisa(n, { chaves: [{ em: 0, x: x * 0.2, y: 0.3, z: 0.84, alto: 0.12 }, { em: 0.9, x, y, z: z - 0.42, alto: 0.24, giro: g, curva: 'bate' }] }))] } }],
      sons: [{ em: 0, som: 'solta' }, { em: 260, som: 'vento' }],
    },
    {
      // Estalou o dedo, apagou o salao.
      dura: 1500, silencio: [660, 500],
      camadas: [{ tipo: 'mundo', mundo: { mao: 0.01, camera: [{ em: 0, x: -0.14, z: -0.08 }, { em: 1, x: 0.1, z: 0.1 }], atores: [
        fundo('mapas/sinuca-longe'), { imagem: 'mapas/sinuca-meio', cobre: true, quando: [0, 0.45], chaves: [{ em: 0, z: 1.8, alto: 2.05 }] },
        { imagem: 'mapas/sinuca-longe', cobre: true, tinta: ESCURO, quando: [0.45, 1], chaves: [{ em: 0, z: 1.79, alto: 2.35 }] }, { imagem: 'mapas/sinuca-meio', cobre: true, tinta: ESCURO, quando: [0.45, 1], chaves: [{ em: 0, z: 1.78, alto: 2.05 }] },
        { luz: 0xfff0d0, quando: [0.45, 1], chaves: [{ em: 0, x: 0.36, y: 0, z: 1.6, alto: 1.7 }] }, { pose: 'apanha', pe: true, sacode: 0.004, chaves: [{ em: 0, x: 0.36, y: 0.42, z: 1.5, alto: 1 }] },
        cine(1, { chaves: [{ em: 0, x: -0.45, y: 0.9, z: 0.8, alto: 0.72 }, { em: 0.34, y: 0.12, curva: 'bate' }, { em: 0.45, y: 0.09, giro: 0.06 }, { em: 0.5, y: 0.13, giro: -0.04, curva: 'bate' }, { em: 1, y: 0.16 }] })] } }],
      sons: [{ em: 660, som: 'trava' }, { em: 1150, som: 'grave' }], nome: NOME, texto: 'FICA QUIETINHA. É SÓ UM RETOQUE.', textoEm: { tam: 25 },
    },
    {
      // So o vulto cruzando a tela, e cada passada deixa a cor no ar e uma pancada.
      dura: 1900, borrao: true, tremor: [5, 14], fundo: 0x1a0a28,
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, x: -0.08, z: -0.06, giro: -0.03 }, { em: 1, x: 0.08, z: 0.12, giro: 0.05 }], atores: [fundo('mapas/sinuca-longe', ESCURO), { luz: 0xfff0d0, chaves: [{ em: 0, z: 1.6, alto: 2 }] },
        { pose: 'apanha', quadro: 0, quando: [0, 0.5], pe: true, sacode: 0.012, chaves: [{ em: 0, y: 0.44, z: 1.3, alto: 1.02 }] }, { pose: 'apanha', quadro: 1, quando: [0.5, 1], pe: true, sacode: 0.016, chaves: [{ em: 0, y: 0.44, z: 1.3, alto: 1.02 }] },
        ...PASSADAS.flatMap(([cor, l, y], i): Ator[] => { const em = 0.03 + i * 0.18; const z = i % 2 ? 1.05 : 1.5; return [
          cine(7, { vira: l < 0, quando: [em, em + 0.17], chaves: [{ em, x: -1.7 * l, y: 0.08, z, alto: 0.95 }, { em: em + 0.17, x: 1.7 * l, curva: 'reta' }] }),
          coisa(cor, { vira: l < 0, quando: [em + 0.05, 1], chaves: [{ em: em + 0.05, x: -0.8 * l, y, z: z + 0.02, alto: 0.6, alfa: 0 }, { em: em + 0.13, x: 0.1 * l, alto: 1.15, alfa: 0.95, curva: 'bate' }, { em: 1, alfa: 0.45 }] })]; })] } }],
      sons: PASSADAS.flatMap((_, i) => [{ em: 60 + i * 342, som: 'vento' as const }, { em: 210 + i * 342, som: (i === 4 ? 'pancada' : 'soco') as 'pancada' | 'soco' }]),
      texto: 'BASE! SOMBRA! MAIS SOMBRA!',
    },
    {
      // Tudo parado no ar, e so a camera anda em volta.
      dura: 1500, calaMusica: true, silencio: [0, 1300], fundo: 0x1a0a28,
      camadas: [{ tipo: 'mundo', mundo: { mao: 0, camera: [{ em: 0, x: -0.62, y: 0.06, z: 0.05, giro: -0.07 }, { em: 1, x: 0.62, y: -0.04, z: 0.18, giro: 0.07 }], atores: [fundo('mapas/sinuca-longe', ESCURO), { luz: 0xffd8f0, chaves: [{ em: 0, z: 1.7, alto: 2.2 }] },
        { pose: 'apanha', quadro: 2, pe: true, chaves: [{ em: 0, y: 0.42, z: 1.4, alto: 1.02 }] }, cine(7, { chaves: [{ em: 0, x: 0.85, y: 0.12, z: 1.65, alto: 1 }] }),
        ...([[2, -0.5, -0.3, 1.7, 0.7], [1, 0.42, -0.34, 1.25, 0.5], [3, -0.3, 0.16, 1, 0.5], [3, 0.3, 0.1, 0.8, 0.42], [0, -0.55, -0.1, 0.66, 0.26], [3, 0.1, -0.24, 0.55, 0.3], [0, 0.42, 0.18, 0.48, 0.18]] as const).map(([n, x, y, z, alto]) => coisa(n, { chaves: [{ em: 0, x, y, z, alto }] })),
        coisa(8, { chaves: [{ em: 0, x: -0.7, y: 0.02, z: 1.55, alto: 0.7 }] }), coisa(6, { vira: true, chaves: [{ em: 0, x: 0.6, y: 0.22, z: 1.15, alto: 0.6 }] })],
        campos: [{ quantos: 110, cor: 0xffd8ec, tam: 0.004, z: [0.3, 2.4], alfa: 0.9 }] } }],
    },
    {
      // A cadeira roda para o espelho, e a gente ve junto com ela.
      dura: 2200, borrao: true,
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, x: 0.3, z: -0.1, giro: 0.05 }, { em: 0.45, x: 0, z: 0, giro: 0, curva: 'bate' }, { em: 1, z: 0.14 }], atores: [...SALAO, { luz: 0xffd0ec, chaves: [{ em: 0, y: -0.05, z: 1.7, alto: 2.2, alfa: 0.7 }] },
        cine(4, { chaves: [{ em: 0, x: 0.08, y: -0.04, z: 1.2, alto: 1.12 }] }), { imagem: 'maquiadas/{ela}', vira: true, quando: [0.34, 1], sacode: 0.002, chaves: [{ em: 0.34, x: 0.08, y: 0.05, z: 1.19, alto: 0.3 }, { em: 0.44, alto: 0.6, curva: 'bate' }] },
        cine(15, { rodopia: { voltas: 2, freia: true }, quando: [0, 0.4], chaves: [{ em: 0, x: 0.08, y: 0.5, z: 0.95, alto: 0.72 }] }), cine(15, { quando: [0.4, 1], chaves: [{ em: 0.4, x: 0.08, y: 0.5, z: 0.95, alto: 0.72 }] }),
        cara(1, [{ em: 0, x: -1.3, y: 0.14, z: 1.02, alto: 0.72 }, { em: 0.5, x: -1.3 }, { em: 0.62, x: -0.58, curva: 'bate' }])] } }],
      sons: [{ em: 0, som: 'vento' }, { em: 760, som: 'flash' }, { em: 1300, som: 'desgosto' }], nome: NOME, texto: 'HMM. PIOROU.', textoEm: { tam: 34 },
    },
  ],
};

/** noAlto: com o rosto dele em cena, os comentarios passam um de cada vez la em cima, longe da cara.
 *  A moldura da live, parada na frente de tudo: AO VIVO, quem assiste, os comentarios subindo e os coracoes. */
const live = (gente: string, comentarios: string[], noAlto = false): Plano['camadas'][number] => ({ tipo: 'mundo', mundo: { mao: 0, camera: [{ em: 0 }], atores: [
  { recado: { texto: 'AO VIVO', cor: '#ffffff', fundo: '#d81e3c' }, chaves: [{ em: 0, x: -0.84, y: -0.36, alto: 0.056 }] }, { recado: { texto: gente, cor: '#ffffff', fundo: 'rgba(20,10,30,.7)' }, chaves: [{ em: 0, x: -0.6, y: -0.36, alto: 0.056 }] },
  ...comentarios.map((texto, i): Ator => { const em = 0.1 + i * 0.28; if (noAlto) return { recado: { texto, cor: '#fff6df', fundo: 'rgba(20,10,30,.72)' }, quando: [em, i === comentarios.length - 1 ? 1 : em + 0.27], chaves: [{ em, x: 0.3, y: -0.36, alto: 0.05, alfa: 0 }, { em: em + 0.05, x: 0.1, alfa: 1, curva: 'bate' }] }; return { recado: { texto, cor: '#fff6df', fundo: 'rgba(20,10,30,.72)' }, quando: [em, 1], chaves: [{ em, x: -0.98, y: 0.2, alto: 0.05, alfa: 0 }, { em: em + 0.05, x: -0.84, alfa: 1, curva: 'bate' }, { em: 1, y: 0.2 - (1 - em) * 0.42, curva: 'reta' }] }; }),
  ...[0, 1, 2, 3, 4].map((i): Ator => { const em = i * 0.17; return cine(11, { quando: [em, em + 0.32], balanca: { quanto: 0.02, ritmo: 0.008 }, chaves: [{ em, x: 0.74 + (i % 3) * 0.05, y: 0.34, alto: 0.06 }, { em: em + 0.06, alto: 0.11 }, { em: em + 0.32, y: -0.26, alfa: 0, curva: 'reta' }] }); }),
] } });

export const TUTORIAL: Cena = {
  id: 'tutorial', faixa: 44, baixo: true, texto: { cor: '#fff6df', contorno: '#4a0f38' },
  planos: [
    {
      dura: 2400,
      camadas: [{ tipo: 'mundo', mundo: { mao: 0.016, camera: [{ em: 0, x: 0.5, z: 0.3, giro: 0.08 }, { em: 0.4, x: 0, z: -0.1, giro: 0, curva: 'bate' }, { em: 1, z: 0.06 }], atores: [...SALAO,
        coisa(16, { pe: true, chaves: [{ em: 0, x: 0.42, y: 0.5, z: 1.5, alto: 1.1 }] }), { pose: 'apanha', quadro: 1, sacode: 0.003, chaves: [{ em: 0, x: 0.42, y: 0.36, z: 1.49, alto: 0.85 }] },
        cara(0, [{ em: 0, x: -1.4, y: 0.12, z: 1, alto: 0.84 }, { em: 0.24, x: -1.4 }, { em: 0.4, x: -0.36, curva: 'bate' }])] } }, live('69 MIL', ['FÃ Nº 1: CHEGUEI CEDO!', 'TIA DO SALÃO: BOA NOITE', 'TREM DAS 7: TÔ PASSANDO'], true)],
      sons: [{ em: 0, som: 'menu' }, { em: 700, som: 'flash' }], nome: NOME, texto: 'OI, GENTE! HOJE A GENTE VAI COBRIR ESSA CARA.', textoEm: { tam: 23 },
    },
    {
      // A esponja cai feito predio: primeiro a sombra.
      dura: 1900, borrao: true, tremor: [2, 16], congela: { em: 860, dura: 140 },
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, y: 0.1, z: 0.1, giro: 0.05 }, { em: 0.42, y: -0.12, z: -0.12, giro: 0 }, { em: 0.5, y: 0.06, z: 0, curva: 'bate' }, { em: 1, z: 0.14 }], atores: [...SALAO,
        { imagem: 'mapas/sinuca-longe', cobre: true, tinta: 0x3a2a4a, chaves: [{ em: 0, z: 1.79, alto: 2.35, alfa: 0 }, { em: 0.42, alfa: 0.85 }, { em: 0.5, alfa: 0 }] },
        { pose: 'apanha', quadro: 0, pe: true, quando: [0, 0.45], sacode: 0.004, chaves: [{ em: 0, y: 0.42, z: 1.4, alto: 0.95 }] }, { esmagada: 0, quando: [0.45, 1], sacode: 0.004, chaves: [{ em: 0.45, y: 0.36, z: 1.4, alto: 0.4 }] },
        coisa(12, { chaves: [{ em: 0, y: -2.2, z: 1.3, alto: 1.5 }, { em: 0.2, y: -2 }, { em: 0.45, y: -0.02, curva: 'acelera' }, { em: 0.52, y: 0.04, alto: 1.4 }, { em: 0.72, y: -0.5, giro: 0.2, curva: 'bate' }, { em: 1, y: -2 }] }),
        po(0.45, -0.5, 0.2, 1.1, 0.9, 2), po(0.46, 0.52, 0.22, 1.15, 0.9, 2), po(0.48, 0, 0.1, 0.8, 0.9, 3)] } }, live('240 MIL', ['FÃ Nº 1: MAIS PÓ!', 'POMBO: ATCHIM'])],
      sons: [{ em: 300, som: 'grave' }, { em: 850, som: 'pancada' }, { em: 900, som: 'sopro' }], texto: 'PASSO 1: PÓ. SEM DÓ.', textoEm: { tam: 26 },
    },
    {
      // Voando baixo no meio dos fios, ate eles fecharem.
      dura: 2200, borrao: true, fundo: 0x12081e,
      camadas: [{ tipo: 'mundo', mundo: { mao: 0.012, camera: [{ em: 0, x: -0.2, y: 0.05, z: 0, giro: -0.1 }, { em: 0.4, x: 0.16, z: 0.9, giro: 0.09, curva: 'reta' }, { em: 0.72, x: 0, z: 1.55, giro: 0, curva: 'bate' }, { em: 1, z: 1.7 }], atores: [{ imagem: 'augusto/palpebra', cobre: true, chaves: [{ em: 0, z: 4.6, alto: 5.2 }] },
        { vitima: 4, sacode: 0.01, chaves: [{ em: 0, y: 0.14, z: 2.85, alto: 0.82 }] },
        ...Array.from({ length: 14 }, (_, i): Ator => { const l = i % 2 ? 1 : -1; const z = 0.5 + i * 0.17; const x = l * (0.34 + ((i * 7) % 5) * 0.1); return cine(8 + (i % 2), { pe: true, chaves: [{ em: 0, x, y: 0.62, z, alto: 1.5, giro: l * 0.12 }] }); }),
        ...[-1, 1].flatMap((l) => [0, 1, 2, 3].map((i): Ator => cine(l < 0 ? 8 : 9, { pe: true, quando: [0.7, 1], chaves: [{ em: 0.7, x: l * (0.7 + i * 0.1), y: 0.6, z: 2.4 - i * 0.05, alto: 1.4, giro: l * 0.2 }, { em: 0.84, x: l * (0.04 + i * 0.13), giro: -l * 0.25, curva: 'acelera' }] })))],
        campos: [{ quantos: 70, cor: 0xb0c8ff, tam: 0.004, z: [0.2, 3.4], alfa: 0.8, rastro: 0.3 }] } }, live('690 MIL', ['TIA DO SALÃO: É POSTIÇO?', 'FÃ Nº 1: É MATO'])],
      sons: [{ em: 100, som: 'vento' }, { em: 900, som: 'vento' }, { em: 1850, som: 'pancada' }], texto: 'PASSO 2: CÍLIO. O MAIOR QUE TIVER.', textoEm: { tam: 26 },
    },
    {
      // O batom sobe feito foguete, erra a boca e volta riscando a tela.
      dura: 2100, borrao: true, tremor: [4, 9],
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, y: 0.22, z: 0.05 }, { em: 0.36, y: -0.1, z: 0, curva: 'acelera' }, { em: 0.5, y: 0 }, { em: 1, z: 0.1, giro: -0.04 }], atores: [...SALAO, { vitima: 0, sacode: 0.01, chaves: [{ em: 0, x: -0.04, y: 0.1, z: 1.3, alto: 1.02 }, { em: 0.58, giro: 0 }, { em: 0.66, x: 0.08, giro: 0.2, curva: 'bate' }, { em: 1, giro: 0.1 }] },
        cine(13, { quando: [0, 0.46], chaves: [{ em: 0, x: 0.3, y: 1.1, z: 1.1, alto: 0.75 }, { em: 0.14, y: 0.75 }, { em: 0.42, x: 0.2, y: -1.4, curva: 'acelera' }] }),
        cine(10, { quando: [0.56, 1], chaves: [{ em: 0.56, x: -1.5, y: 0.17, z: 0.82, alto: 0.8 }, { em: 0.72, x: 0.05, curva: 'reta' }] }),
        cine(13, { quando: [0.52, 0.8], chaves: [{ em: 0.52, x: -1.3, y: 0.14, z: 0.8, alto: 0.5, giro: 1.57 }, { em: 0.78, x: 1.5, curva: 'reta' }] })] } }, live('1 MILHÃO', ['POMBO: PASSOU PERTO', 'TREM DAS 7: ERROU'])],
      sons: [{ em: 60, som: 'sopro' }, { em: 420, som: 'vento' }, { em: 1260, som: 'pancada' }, { em: 1330, som: 'corte' }], texto: 'PASSO 3: BATOM. NA BOCA. EU ACHO.', textoEm: { tam: 26 },
    },
    {
      dura: 2100,
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, x: 0.2, z: 0.16, giro: 0.04 }, { em: 0.4, x: 0, z: -0.02, giro: 0, curva: 'bate' }, { em: 1, z: 0.08 }], atores: [...SALAO, { luz: 0xffc8e8, chaves: [{ em: 0, z: 1.7, alto: 2.4, alfa: 0.8 }] },
        cine(15, { quando: [0, 0.34], rodopia: { voltas: 3, freia: true }, chaves: [{ em: 0, x: 0.2, y: 0.1, z: 1.05, alto: 0.95 }] }), { imagem: 'maquiadas/{ela}', quando: [0.34, 1], sacode: 0.003, chaves: [{ em: 0.34, x: 0.2, y: 0.05, z: 1, alto: 0.6 }, { em: 0.44, alto: 0.84, curva: 'bate' }] },
        cara(4, [{ em: 0, x: -1.3, y: 0.12, z: 1.05, alto: 0.74 }, { em: 0.4, x: -1.3 }, { em: 0.52, x: -0.42, curva: 'bate' }])] } }, live('6,9 MILHÕES', ['FÃ Nº 1: TÁ LINDA! MENTIRA', 'TIA DO SALÃO: E A MÃE DELA?'], true)],
      sons: [{ em: 0, som: 'vento' }, { em: 720, som: 'flash' }, { em: 800, som: 'plateia' }], nome: NOME, texto: 'FICOU NATURAL. COMENTA AÍ EMBAIXO!', textoEm: { tam: 25 },
    },
    {
      dura: 800, fundo: 0x10131c, calaMusica: true,
      camadas: [{ tipo: 'mundo', mundo: { mao: 0, camera: [{ em: 0 }], atores: [{ recado: { texto: 'SEM SINAL', cor: '#8fa0c8', meio: true }, chaves: [{ em: 0, alto: 0.02 }, { em: 0.2, alto: 0.15, curva: 'bate' }] }] } }],
      sons: [{ em: 0, som: 'trava' }],
    },
  ],
};
