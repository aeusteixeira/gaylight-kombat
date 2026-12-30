import { busto, fumaca as nevoa } from './conversa-final';
import type { Ator, Camada, Cena, Chave, DeAte, Plano } from './tipos';

// O comeco do modo historia: as seis caem no mundo de cima e procuram a saida de porta em porta, atras da voz.
// Dark room, a casa da Matilda, a correria pelos lugares de cada uma e a porta sem chao.
// Os tempos casam com musica-escuro, musica-faxina e musica-correria (ferramentas/gera-sons.mjs).

type Quem = keyof typeof NOMES;
const NOMES = {
  matilda: ['MATILDA', 0x3fae5a], velha: ['VELHA', 0xe8622a], papareli: ['PAPARELI', 0xb04de0], leo: ['LÉO', 0xff5fa8], pepe: ['PEPE', 0x2fae7a], soriri: ['SORIRI', 0x4aa0e8],
} as const;
export const TODAS = Object.keys(NOMES) as Quem[];
export const VOZ = { texto: 'A VOZ DO PORTAL', cor: 0xffd23f };
export const diz = (quem: Quem) => ({ texto: NOMES[quem][0], cor: NOMES[quem][1] });

/** Com a camera aberta, uma copia de cada lado para a nevoa nao acabar antes da tela. */
export const fumaca = (...a: Parameters<typeof nevoa>): Ator => ({ ...nevoa(...a), repete: 1 });
export const LENTE = 0.72; // camera aberta: da para ver o lugar inteiro
export const cenario = (imagem: string, y = -0.24, alto = 3.6): Ator => ({ imagem, cobre: true, chaves: [{ em: 0, y, z: 2.4, alto }] });
/** Os mapas da luta: o fundo longe e a peca do meio, que anda mais depressa. */
const mapa = (id: string): Ator[] => [{ ...cenario(`mapas/${id}-longe`), chaves: [{ em: 0, y: -0.26, z: 2.6, alto: 4 }] }, { ...cenario(`mapas/${id}-meio`), chaves: [{ em: 0, y: -0.24, z: 2.4, alto: 3.6 }] }];
const PO = { quantos: 60, cor: 0xd8c8a8, tam: 0.007, z: [0.5, 2.4] as DeAte, anda: [0.05, -0.03] as DeAte, alfa: 0.7 };
/** Folha pecas/travessia.png. */
export const T = { matilda: 0, velha: 1, amiga: 2, alma: 4, porta: 8, aberta: 9, poeira: 10, buraco: 11 };
export const coisa = (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['travessia', n], pe: true, chaves, ...mais });

/** Todas na mesma escala (a Pepe ja vem mais alta na folha), e o lugar de cada uma no bando. */
export const ALTURA = [1, 1, 1, 1, 1, 1];
const LUGAR = [[-0.2, 1.62], [0.62, 1.5], [0.34, 1.7], [-0.72, 1.55], [0.05, 1.8], [-0.46, 1.74]];
/** As seis correndo: entram pela esquerda em `chega`, param no lugar e, em `sai`, disparam para a porta do fundo. */
const bando = (chega: number, sai: number, fora: Quem[] = []): Ator[] => TODAS.flatMap((id, i): Ator[] => {
  if (fora.includes(id)) return [];
  const [x, z] = LUGAR[i];
  return [{
    peca: ['corre', i], anima: { casas: [i, i + 6], ms: 95 + i * 7 }, pe: true, balanca: { quanto: 0.014, ritmo: 0.03 + i * 0.002 },
    chaves: [{ em: 0, x: x - 2.3, y: 0.55, z, alto: ALTURA[i] }, { em: chega, x, curva: 'bate' }, { em: sai, x: x + 0.12, curva: 'reta' }, { em: Math.min(0.99, sai + 0.16), x: 0.02 * (i - 2), y: 0.5, z: 2.2, curva: 'acelera' }],
  }];
});
/** A porta no fundo: fechada ate `abre`; depois so a moldura, com a luz do proximo lugar dentro. */
const porta = (abre: number, cor: number): Ator[] => [
  { luz: cor, quando: [abre, 1], chaves: [{ em: abre, x: 0, y: 0, z: 2.32, alto: 0.6, alfa: 0.9 }, { em: 1, alto: 2.6, alfa: 1, curva: 'acelera' }] },
  coisa(T.porta, [{ em: 0, x: 0, y: 0.52, z: 2.3, alto: 1.2 }], { quando: [0, abre] }),
  coisa(T.aberta, [{ em: 0, x: 0, y: 0.52, z: 2.3, alto: 1.2 }], { quando: [abre, 1] }),
];

/** Folhas pecas/roupas1.png (bar, calor, estudio) e roupas2.png (musical, sauna e coisas), uma coluna para cada uma. */
type Vestida = [quem: number, x: number, z: number, mais?: Partial<Ator>];
const SOME = 0.7;
const vestidas = (folha: 1 | 2, linha: number, quem: Vestida[], y = 0.55, ate = SOME): Ator[] => quem.map(([i, x, z, mais]): Ator => ({
  peca: [`roupas${folha}`, linha * 6 + i], pe: true, balanca: { quanto: 0.004, ritmo: 0.003 + i * 0.0006, giro: 0.012 }, quando: [0, ate], chaves: [{ em: 0, x, y, z, alto: 1.35 }], ...mais,
}));
const trem = (n: number, x: number, y: number, z: number, alto: number, mais: Partial<Ator> = {}): Ator => ({ peca: ['roupas2', 12 + n], pe: true, chaves: [{ em: 0, x, y, z, alto }], ...mais });
/** Quem esta falando mexe mais que as outras. */
const FALA: Partial<Ator> = { balanca: { quanto: 0.012, ritmo: 0.019, giro: 0.025 } };

interface Parada { lugar: string; imagem: string; dura: number; cor: number; nome: Plano['nome']; texto: string; tam: number; elas: Ator[]; sons?: Plano['sons']; plano?: Partial<Plano> }
/** Um lugar da viagem: elas ja estao la, vestidas para ele. No fim, puf: a fantasia some e todo mundo corre para a proxima porta. */
const parada = ({ lugar, imagem, dura, cor, nome, texto, tam, elas, sons = [], plano = {} }: Parada): Plano => ({
  dura, lugar, borrao: true,
  camadas: [{ tipo: 'mundo', mundo: {
    mao: 0.01, lente: LENTE,
    camera: [{ em: 0, x: -0.16, z: -0.08 }, { em: 0.2, x: 0, z: 0.02, curva: 'bate' }, { em: 0.84, z: 0.1, curva: 'reta' }, { em: 1, x: 0, y: 0.04, z: 2.05, curva: 'acelera' }],
    atores: [...(imagem.startsWith('mapas/') ? mapa(imagem.slice(6)) : [cenario(imagem)]), ...porta(0.76, cor), ...elas,
      { luz: 0xfff0c0, quando: [SOME - 0.01, SOME + 0.1], chaves: [{ em: SOME - 0.01, x: 0, y: 0.1, z: 1.3, alto: 0.6 }, { em: SOME + 0.03, alto: 3, curva: 'bate' }, { em: SOME + 0.1, alfa: 0 }] },
      ...TODAS.map((_, i): Ator => ({
        peca: ['corre', i], anima: { casas: [i, i + 6], ms: 80 + i * 6 }, pe: true, quando: [SOME, 1],
        chaves: [{ em: SOME, x: LUGAR[i][0], y: 0.55, z: LUGAR[i][1], alto: 1 }, { em: SOME + 0.19, x: 0.02 * (i - 2), y: 0.5, z: 2.2, curva: 'acelera' }],
      }))],
  } }],
  veu: { cor, alfa: [0.7, 0] },
  sons: [{ em: 0, som: 'porta' }, ...sons, { em: Math.round(dura * SOME), som: 'puf' }, { em: Math.round(dura * 0.74), som: 'passinhos' }, { em: Math.round(dura * 0.84), som: 'vento' }],
  nome, texto, textoEm: { tam }, ...plano,
});

// ---------- 1. Dark room ----------
/** Um par de olhos no escuro: x, y e o momento em que abre. */
const PARES = [[-0.3, 0.1], [0.42, 0.02], [0.72, -0.14], [-0.62, -0.08], [0.06, -0.3], [-0.08, -0.02]];
const olhos = (n: number, de = 0, olha: 0 | 1 = 0): Ator => ({
  peca: ['olhinhos', olha], anima: { casas: [...Array(14 + n * 3).fill(olha), 2], ms: 130 }, quando: [de, 1], balanca: { quanto: 0.004, ritmo: 0.003 },
  chaves: [{ em: de, x: PARES[n][0], y: PARES[n][1] - 0.06, z: 1.15, alto: 0.01 }, { em: Math.min(0.99, de + 0.06), alto: 0.12, curva: 'bate' }],
});
const escuro = (dura: number, quem: Quem, texto: string, acesos: number[], novo?: number, mais: Partial<Plano> = {}): Plano => ({
  dura, fundo: 0x020104,
  camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, z: 0 }, { em: 1, z: 0.05 }], atores: [...acesos.map((n) => olhos(n, 0, n % 2 ? 1 : 0)), ...(novo === undefined ? [] : [olhos(novo, 0.06)])] } }],
  nome: diz(quem), texto, textoEm: { tam: 28 }, ...mais,
});
const FUNDO_DARK: Ator[] = [
  { luz: 0xff2f8a, chaves: [{ em: 0, x: -0.7, y: -0.3, z: 2.2, alto: 3, alfa: 0.55 }] },
  { luz: 0x5a3aff, chaves: [{ em: 0, x: 0.9, y: -0.2, z: 2.2, alto: 3.2, alfa: 0.6 }] },
];

// ---------- 2. A casa da Matilda ----------
const casa = (limpa: boolean, x: DeAte, z: DeAte, dura: number, atores: Ator[], quem: Quem, texto: string, mais: Partial<Plano> = {}): Plano => ({
  dura, lugar: 'CASA DA MATILDA',
  camadas: [{ tipo: 'mundo', mundo: {
    lente: LENTE, camera: [{ em: 0, x: x[0], z: z[0] }, { em: 1, x: x[1], z: z[1] }],
    atores: [{ imagem: limpa ? 'travessia/casa-limpa' : 'travessia/casa-suja', cobre: true, chaves: [{ em: 0, y: -0.02, z: 2.4, alto: 3.5 }] }, ...atores],
    campos: [limpa ? { quantos: 26, cor: 0xfff0a0, tam: 0.008, z: [0.8, 2.2], anda: [0, -0.06], alfa: 0.9 } : PO],
  } }],
  nome: diz(quem), texto, textoEm: { tam: 28 }, ...mais,
});
const nuvem = (x: number, y: number, z: number, alto: number, de: number): Ator => ({ peca: ['travessia', T.poeira], quando: [de, 1], chaves: [{ em: de, x, y, z, alto: alto * 0.2, giro: 0 }, { em: Math.min(0.98, de + 0.3), alto, curva: 'bate' }, { em: 1, alto: alto * 1.25, alfa: 0, giro: 0.3 }] });

const NA_SAUNA: Vestida[] = [[0, -0.95, 1.55, FALA], [1, -0.5, 1.62], [2, -0.14, 1.62], [3, 0.24, 1.62], [4, 0.62, 1.62], [5, 1, 1.62]];
const PLAQUINHA: Ator = { imagem: 'travessia/plaquinha', balanca: { quanto: 0.004, ritmo: 0.004, giro: 0.05 }, chaves: [{ em: 0, x: 0.2, y: -0.3, z: 1.9, alto: 0.46 }] };

/** Onde cada uma para no ar, e o que tem embaixo: nada. */
const NO_AR = [[-0.32, 0.5], [0.34, 0.46], [0.68, 0.5], [-0.68, 0.46], [0.02, 0.52], [-1, 0.5]];
const VAZIO: Camada = { tipo: 'imagem', imagem: 'abertura/tunel', zoom: [1.3, 1.5], giro: [0, 0.2] };

export const TRAVESSIA: Cena = {
  id: 'travessia',
  livre: true,
  baixo: true,
  faixa: 48,
  musica: 'musica-escuro',
  texto: { cor: '#fff3d0', contorno: '#1a0a26' },
  planos: [
    { dura: 1900, fundo: 0x020104, camadas: [], tremor: [6, 0], sons: [0, 1, 2, 3, 4, 5].map((i) => ({ em: 150 + i * 210, som: 'queda' as const })), texto: 'PLOFT. PLOFT. PLOFT...', textoEm: { y: 0.5, tam: 24 } },
    escuro(2500, 'leo', 'QUEM APAGOU A LUZ, LIXO?', [], 3),
    escuro(2500, 'soriri', 'TEM UMA MÃO NO MEU OMBRO.', [3], 1),
    escuro(1800, 'pepe', 'É A MINHA.', [3, 1], 4),
    escuro(1800, 'soriri', 'E ESSA OUTRA?', [3, 1, 4]),
    escuro(2500, 'pepe', '...EU SÓ TENHO UMA LIVRE.', [3, 1, 4], 0),
    escuro(2700, 'papareli', 'GENTE, RELAXA. EU CONHEÇO AQUI.', [3, 1, 4, 0, 5], 2),
    {
      // Acende a luz: cinco grudadas, e a Papareli em casa.
      dura: 3000, borrao: true, fundo: 0x1a0a2c, lugar: 'DARK ROOM',
      camadas: [{ tipo: 'mundo', mundo: {
        lente: 0.82, camera: [{ em: 0, x: -0.2, z: 0.1 }, { em: 0.4, x: -0.2, z: 0.14 }, { em: 0.55, x: 0.34, z: 0.16, curva: 'bate' }, { em: 1, x: 0.36, z: 0.24 }],
        atores: [...FUNDO_DARK,
          ...(['matilda', 'velha', 'leo', 'pepe', 'soriri'] as const).map((id, i): Ator => ({ peca: [`caretas/${id}`, 2], pe: true, sacode: 0.006, vira: i > 2, chaves: [{ em: 0, x: -0.72 + i * 0.24, y: 0.5 + (i % 2) * 0.06, z: 1.62 + (i % 2 ? 0 : 0.12), alto: 0.92 }] })),
          { peca: ['caretas/leo', 0], pe: true, tinta: 0x120818, balanca: { quanto: 0.006, ritmo: 0.004 }, chaves: [{ em: 0, x: 1.3, y: 0.56, z: 1.7, alto: 0.95 }] },
          { peca: ['caretas/papareli', 0], anima: { casas: [0, 4], ms: 130 }, pe: true, vira: false, balanca: { quanto: 0.006, ritmo: 0.012, giro: 0.02 }, chaves: [{ em: 0, x: 0.62, y: 0.5, z: 1.45, alto: 0.88 }] }, fumaca(0.62, 1.4, 0.14, 0.5)],
      } }],
      veu: { cor: 0xffe0f0, alfa: [0.45, 0] },
      sons: [{ em: 0, som: 'trava' }],
      nome: diz('papareli'), texto: 'OI, SUMIDO.', textoEm: { tam: 34 },
    },
    {
      dura: 3300, calaMusica: true, lugar: 'DARK ROOM', fundo: 0x140822, tremor: [8, 2],
      camadas: [{ tipo: 'mundo', mundo: {
        lente: 0.82, camera: [{ em: 0, z: 0 }, { em: 1, z: 0.12 }],
        atores: [...FUNDO_DARK, { luz: 0xffd23f, chaves: [{ em: 0, x: 0, y: -0.6, z: 1.9, alto: 0.5 }, { em: 0.2, alto: 3.6, alfa: 1, curva: 'bate' }] },
          ...TODAS.map((id, i): Ator => ({ peca: [`caretas/${id}`, 2], pe: true, sacode: 0.007, vira: i > 2, chaves: [{ em: 0, x: (i - 2.5) * 0.42, y: (i % 2 ? 0.5 : 0.66), z: 1.7 + (i % 2) * 0.2, alto: 0.8 }] })), fumaca(0.62, 1.62, 0.14, 0.5)],
      } }],
      fala: 't-sigam', nome: VOZ, texto: 'MORTAIS! SIGAM A MINHA VOZ!', textoEm: { tam: 30 },
    },
    {
      // Todo mundo na mesma porta, ao mesmo tempo.
      dura: 3000, lugar: 'DARK ROOM', fundo: 0x1a0a2c, tremor: [0, 7],
      camadas: [{ tipo: 'mundo', mundo: {
        lente: 0.82, camera: [{ em: 0, z: 0 }, { em: 0.75, z: 0.45 }, { em: 1, y: -0.06, z: 2.05, curva: 'acelera' }],
        atores: [...FUNDO_DARK, ...porta(0.42, 0xffe0a0), ...TODAS.map((_, i): Ator => ({
          peca: ['corre', i], anima: { casas: [i, i + 6], ms: 90 + i * 6 }, pe: true, vira: i % 2 === 1, sacode: 0.008,
          chaves: [{ em: 0, x: (i % 2 ? 1 : -1) * (1.5 + i * 0.12), y: 0.42, z: 1.7, alto: ALTURA[i] }, { em: 0.42, x: (i - 2.5) * 0.1, y: 0.38, z: 2.15 + i * 0.01, curva: 'acelera' }, { em: 0.76, giro: (i - 2.5) * 0.05 }, { em: 0.86, y: 0.7, alfa: 0, curva: 'acelera' }],
        }))],
      } }],
      sons: [{ em: 100, som: 'passinhos' }, { em: 1260, som: 'pancada' }, { em: 1420, som: 'plim' }, { em: 2300, som: 'porta' }],
      nome: diz('velha'), texto: 'TÁ VINDO DAQUELA PORTA!', textoEm: { tam: 28 },
    },

    // ---------- a casa ----------
    casa(false, [-0.5, -0.1], [0, 0.1], 2700, [nuvem(-0.3, 0.1, 1.5, 1.3, 0), nuvem(0.5, 0, 1.6, 1.4, 0.06), nuvem(0.05, 0.2, 1.3, 1.1, 0.14), busto('soriri', 'careta', 1)], 'soriri', 'MEU DEUS, UMA TUMBA.', { musica: 'musica-faxina', veu: { cor: 0xc8b088, alfa: [0.9, 0] }, sons: [{ em: 0, som: 'porta' }, { em: 250, som: 'tosse' }, { em: 900, som: 'tosse' }] }),
    casa(false, [0.1, 0.1], [0.1, 0.14], 2100, [busto('matilda', 'desconfia', -1)], 'matilda', 'É A MINHA CASA.', { borrao: true, textoEm: { tam: 32 }, sons: [{ em: 0, som: 'desgosto' }] }),
    casa(false, [0.2, 0.2], [0.05, 0.2], 2400, [busto('velha', 'choque', 1)], 'velha', 'NÃO. DE NOVO NÃO.', { borrao: true, textoEm: { tam: 32 }, sons: [{ em: 0, som: 'trava' }] }),
    casa(false, [-0.1, 0], [0.06, 0.14], 2900, [coisa(T.matilda, [{ em: 0, x: -1.8, y: 0.52, z: 1.4, alto: 1 }, { em: 0.2, x: -0.3, curva: 'bate' }]), { ...busto('velha', 'choque', 1), chaves: [{ em: 0, x: 0.72, y: 0.56, z: 1.2, alto: 0.9 }] }], 'matilda', 'JÁ QUE VOCÊ TÁ AQUI...', { sons: [{ em: 150, som: 'balde' }] }),
    casa(true, [-0.35, 0.05], [0, 0.12], 3100, [coisa(T.velha, [{ em: 0, x: 0.1, y: 0.54, z: 1.45, alto: 1.05 }], { balanca: { quanto: 0.006, ritmo: 0.004, giro: 0.015 } })], 'velha', 'NOSSA... ESSE É O MUNDO ESPIRITUAL?', { borrao: true, sons: [{ em: 0, som: 'estrela' }, { em: 300, som: 'balde' }] }),
    // A frase que explica a viagem inteira: cada porta e o medo ou o prazer de alguem.
    casa(true, [-0.1, 0], [0.1, 0.2], 4300, [{ luz: 0xffe08a, chaves: [{ em: 0, x: -0.2, y: -0.1, z: 1.3, alto: 0.5, alfa: 0 }, { em: 0.2, alto: 2.4, alfa: 0.75, curva: 'bate' }] }, busto('matilda', 'fala', -1)], 'matilda', 'O MUNDO ESPIRITUAL NOS MOSTRA OS NOSSOS MAIORES MEDOS E PRAZERES.', { textoEm: { tam: 24 }, sons: [{ em: 100, som: 'sininho' }] }),
    casa(true, [0.5, 0.56], [0.1, 0.16], 2500, [busto('matilda', 'fala', 1)].map((b) => ({ ...b, chaves: b.chaves.map((c) => ({ ...c, ...(c.x === undefined ? {} : { x: c.x + 0.56 }) })) })), 'matilda', 'FALTOU O BANHEIRO.', { textoEm: { tam: 32 } }),
    casa(true, [0, 0], [0.05, 0.3], 2500, [...bando(0.3, 0.7, ['velha']), { ...busto('velha', 'fala', -1), sacode: 0.006, chaves: [{ em: 0, x: -1.3, y: 0.5, z: 1.1, alto: 0.86 }, { em: 0.14, x: -0.52, curva: 'bate' }, { em: 1, x: -0.5 }] }], 'velha', 'CADÊ A SAÍDA DESSE LUGAR?!', { tremor: [6, 2], sons: [{ em: 0, som: 'balde' }, { em: 900, som: 'passinhos' }] }),

    // ---------- os lugares: cada uma vestida para eles ----------
    parada({ lugar: 'BAR DO BABADO', imagem: 'mapas/bar', dura: 4200, cor: 0xffb04a, nome: diz('velha'), texto: 'ACHEI. PODEM IR.', tam: 32,
      elas: [...vestidas(1, 0, [[0, -0.98, 1.6], [5, -0.6, 1.72], [4, 0.62, 1.74], [3, 1, 1.6], [2, 0.36, 1.66], [1, -0.18, 1.5, FALA]]), trem(2, 0.16, 0.6, 1.4, 0.95, { quando: [0, SOME] })],
      sons: [{ em: 300, som: 'copos' }, { em: 1500, som: 'copo' }], plano: { musica: 'musica-correria' } }),
    parada({ lugar: 'NOVA IGUAÇU', imagem: 'mapas/calcadao', dura: 3700, cor: 0xff7a3a, nome: diz('leo'), texto: 'TÁ FRESQUINHO HOJE.', tam: 30,
      elas: [...vestidas(1, 1, [[0, -0.98, 1.66], [5, -0.62, 1.74], [1, -0.26, 1.66], [4, 0.66, 1.76], [2, 1, 1.64], [3, 0.2, 1.46, FALA]]), { luz: 0xff7a1a, chaves: [{ em: 0, x: 0.3, y: -0.5, z: 1.9, alto: 4, alfa: 0.7 }] }],
      sons: [{ em: 300, som: 'fogo' }] }),
    parada({ lugar: 'OVO MEXIDO TV', imagem: 'mapas/ovo', dura: 4600, cor: 0x4de3ff, nome: diz('pepe'), texto: 'PERDEDORES, O NOVO FILME DA MARMOTA, É SUCESSO DE BILHETERIA!', tam: 24,
      elas: [trem(3, 0.66, 0.4, 1.9, 1.5, { quando: [0, SOME] }), ...vestidas(1, 2, [[0, -1.04, 1.72], [1, -0.76, 1.78], [2, -0.48, 1.72], [3, 0.98, 1.72], [5, 1.24, 1.78], [4, -0.02, 1.46, FALA]])],
      sons: [{ em: 200, som: 'flash' }, { em: 700, som: 'plateia' }] }),
    parada({ lugar: 'MALVADONA, O MUSICAL', imagem: 'travessia/teatro', dura: 4800, cor: 0xb04dff, nome: { texto: 'PEPE E PAPARELI', cor: 0xb04de0 }, texto: 'EU VIM ONTEEEM!\nE HOJE VIM DE NOOOVO!', tam: 26,
      elas: [{ luz: 0xfff0b0, quando: [0, SOME], chaves: [{ em: 0, x: 0.04, y: -0.05, z: 1.6, alto: 0.6, alfa: 0 }, { em: 0.12, alto: 2, alfa: 0.7, curva: 'bate' }] },
        ...vestidas(2, 0, [[0, -1, 1.7], [1, -0.68, 1.76], [5, 0.74, 1.76], [3, 1.06, 1.66], [2, 0.32, 1.44, FALA], [4, -0.22, 1.5, FALA]])],
      sons: [{ em: 500, som: 'plateia' }] }),
    {
      // Tudo tapado de vapor, e alguem la dentro conhece alguem.
      dura: 2000, borrao: true, lugar: 'SAUNA',
      camadas: [{ tipo: 'mundo', mundo: { lente: LENTE, camera: [{ em: 0, z: 0 }, { em: 1, z: 0.03 }], atores: [cenario('travessia/sauna'), ...vestidas(2, 1, NA_SAUNA, 0.56, 1), fumaca(0.2, 1.5, 0.1, 1), fumaca(0.4, 1.3, -0.12, 0.9)] } }],
      veu: { cor: 0xffffff, alfa: [0.6, 0.2] }, sons: [{ em: 0, som: 'porta' }, { em: 200, som: 'chaleira' }],
      nome: { texto: 'VOZES NO VAPOR', cor: 0x9ad8d0 }, texto: 'OOOOI, MATILDA!', textoEm: { tam: 32 },
    },
    parada({ lugar: 'SAUNA', imagem: 'travessia/sauna', dura: 3000, cor: 0x7ad8d0, nome: diz('matilda'), texto: 'GENTE, NÃO SEI QUEM É.', tam: 28,
      elas: [...vestidas(2, 1, NA_SAUNA, 0.56), { ...fumaca(0.7, 1.35, 0.1, 0.5), quando: [0, SOME] }], sons: [{ em: 0, som: 'desgosto' }], plano: { borrao: false, veu: { cor: 0xffffff, alfa: [0.2, 0] } } }),
    {
      dura: 2600, borrao: true, tremor: [4, 0], lugar: 'CALABOUÇO DA SORIRI',
      camadas: [{ tipo: 'mundo', mundo: { lente: LENTE, camera: [{ em: 0, x: -0.2, z: 0 }, { em: 0.3, x: 0.02, z: 0.1, curva: 'bate' }, { em: 1, z: 0.2 }], atores: [cenario('travessia/calabouco'), PLAQUINHA,
        trem(0, -0.36, 0.56, 1.45, 1.5, { ...FALA, sacode: 0.004 })] } }],
      veu: { cor: 0x1a1a4a, alfa: [0.8, 0] }, sons: [{ em: 0, som: 'porta' }, { em: 300, som: 'explode' }],
      nome: diz('soriri'), texto: 'POR QUE TEM O MEU NOME NA PORTA?', textoEm: { tam: 25 },
    },
    parada({ lugar: 'CALABOUÇO DA SORIRI', imagem: 'travessia/calabouco', dura: 2200, cor: 0x5a4a9a, nome: diz('papareli'), texto: 'PRÓXIMA!', tam: 40,
      elas: [PLAQUINHA, trem(0, -0.36, 0.56, 1.45, 1.5, { quando: [0, SOME] }), trem(1, 0.62, 0.56, 1.4, 1.5, { ...FALA, quando: [0, SOME] })], sons: [{ em: 100, som: 'trava' }], plano: { borrao: false, veu: undefined } }),

    // ---------- a porta sem chao ----------
    {
      // Saem correndo e continuam correndo no ar, ate alguem olhar para baixo.
      dura: 1700, borrao: true, lugar: 'LUGAR NENHUM',
      camadas: [VAZIO, { tipo: 'mundo', mundo: { lente: LENTE, camera: [{ em: 0, z: 0.1 }, { em: 1, z: 0 }], atores: [
        coisa(T.aberta, [{ em: 0, x: 0, y: 0.42, z: 2.3, alto: 1.2 }]),
        ...TODAS.flatMap((_, i): Ator[] => {
          const para = 0.36 + i * 0.05;
          const chaves: Chave[] = [{ em: 0, x: 0, y: 0.4, z: 2.2, alto: 1 }, { em: 0.34, x: NO_AR[i][0], y: NO_AR[i][1], z: 1.5, curva: 'bate' }];
          return [
            { peca: ['corre', i], anima: { casas: [i, i + 6], ms: 70 }, pe: true, quando: [0, para], chaves },
            { peca: ['corre', 12 + i], pe: true, quando: [para, 1], sacode: 0.004, chaves },
          ];
        }),
      ] } }],
      sons: [{ em: 0, som: 'porta' }, { em: 80, som: 'passinhos' }, { em: 1050, som: 'plim' }],
    },
    {
      dura: 2700, tremor: [3, 8], lugar: 'LUGAR NENHUM',
      camadas: [VAZIO, { tipo: 'mundo', mundo: { lente: LENTE, camera: [{ em: 0, z: 0 }, { em: 0.5, z: 0.06 }, { em: 1, z: 0.1 }], atores: [
        { luz: 0xffd23f, chaves: [{ em: 0, x: 0, y: -0.9, z: 2.35, alto: 0.6 }, { em: 0.16, alto: 3.6, alfa: 1, curva: 'bate' }] },
        coisa(T.aberta, [{ em: 0, x: 0, y: 0.42, z: 2.3, alto: 1.2 }]),
        // Despencam uma por uma; a Pepe, que e a maior, vai por ultimo.
        ...TODAS.map((_, i): Ator => {
          const cai = 0.5 + [0, 1, 2, 3, 5, 4][i] * 0.06;
          return { peca: ['corre', 12 + i], pe: true, sacode: 0.005, chaves: [{ em: 0, x: NO_AR[i][0], y: NO_AR[i][1], z: 1.5, alto: 1 }, { em: cai }, { em: cai + 0.18, y: 2.6, giro: i % 2 ? 1.4 : -1.4, curva: 'acelera' }] };
        }),
      ] } }],
      sons: [0, 1, 2, 3, 4, 5].map((i) => ({ em: 1380 + i * 160, som: 'vento' as const })),
      fala: 't-turismo', nome: VOZ, texto: 'CHEGA DE TURISMO!', textoEm: { tam: 34 },
    },
    {
      dura: 3300,
      camadas: [
        { tipo: 'imagem', imagem: 'abertura/tunel', zoom: [1.3, 2.1], giro: [0, 0.9] },
        { tipo: 'mundo', mundo: { mao: 0.02, camera: [{ em: 0, giro: -0.1 }, { em: 1, giro: 0.1 }],
          // Juntas no comeco; depois cada uma e puxada para um canto.
          atores: TODAS.map((_, i): Ator => { const [c, s] = [Math.cos((i / 6) * 6.283 + 0.5), Math.sin((i / 6) * 6.283 + 0.5)]; return { peca: ['fantasia', i], sacode: 0.006, chaves: [{ em: 0, x: c * 0.1, y: s * 0.08, z: 2.6, alto: 1, giro: -0.6 }, { em: 0.45, x: c * 0.5, y: s * 0.24, z: 1.3, giro: i % 2 ? 0.3 : -0.3, curva: 'bate' }, { em: 0.6, giro: 0 }, { em: 0.95, x: c * 2.6, y: s * 1.6, giro: i % 2 ? 5 : -5, curva: 'acelera' }] }; }),
          campos: [{ quantos: 70, cor: 0xb8ffe8, tam: 0.006, z: [0.3, 3], anda: [0, -1.4], rastro: 3, alfa: 0.8 }] } },
      ],
      veu: { cor: 0x0b0612, alfa: [0, 0.3] },
      sons: [{ em: 0, som: 'tunel' }, { em: 1900, som: 'vento' }],
      fala: 'canto', texto: 'E CADA UMA CAIU NUM CANTO.', textoEm: { tam: 30 },
    },
  ],
};
