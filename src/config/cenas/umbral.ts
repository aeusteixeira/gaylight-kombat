import { busto } from './conversa-final';
import { ALTURA, LENTE, T, TODAS, VOZ, cenario, coisa, diz, fumaca } from './travessia';
import type { Ator, Chave, Plano } from './tipos';

// GUARDADO: saiu da introducao por deixar ela comprida. A ideia e abrir a batalha final com ele, antes da cortina do Thaluxo.

const ALMA = { texto: 'ALMA PENADA', cor: 0x8fb8e8 };
/** Almas vagando em tres distancias, cada uma para um lado, sem chegar. */
const vagam: Ator[] = [[0, -1.5, 0.9, 2.2, 0.7], [1, 1.4, -1, 2.1, 0.66], [2, -0.4, -1.6, 1.9, 0.72], [3, 0.5, 1.7, 2.25, 0.62], [1, -1.9, -0.6, 2.3, 0.5]].map(([n, x0, x1, z, alto], i): Ator => ({
  peca: ['travessia', T.alma + n], vira: x1 < x0, balanca: { quanto: 0.02, ritmo: 0.0016 + i * 0.0003, giro: 0.03 }, tinta: z > 2.2 ? 0x9a90c8 : undefined,
  chaves: [{ em: 0, x: x0, y: 0.06, z, alto, alfa: 0.62 }, { em: 1, x: x0 + (x1 - x0) * 0.3, curva: 'reta' }],
}));
const NEVOA = [fumaca(0.62, 2.05, -0.16, 0.6), fumaca(0.66, 1.35, 0.2, 0.54)];
const umbral = (dura: number, camera: Chave[], atores: Ator[], nome: Plano['nome'], texto: string, mais: Partial<Plano> = {}): Plano => ({
  dura, ambiente: 'umbral',
  camadas: [{ tipo: 'mundo', mundo: { mao: 0.01, lente: LENTE, camera, atores: [cenario('travessia/umbral'), ...vagam, ...NEVOA, ...atores], campos: [{ quantos: 24, cor: 0xc8c0ff, tam: 0.006, z: [0.6, 2.4], anda: [0.02, -0.03], alfa: 0.5 }] } }],
  nome, texto, textoEm: { tam: 26 }, ...mais,
});
/** Na ponta do pe, uma agarrada na outra. */
const nasPontas = (de: number, ate: number, alma = false): Ator[] => TODAS.map((_, i): Ator => ({
  peca: ['corre', 12 + i], pe: true, balanca: { quanto: 0.01, ritmo: 0.006 + (i % 3) * 0.0008, giro: 0.02 },
  chaves: [{ em: 0, x: de + (2.5 - i) * 0.25, y: 0.4, z: 1.55 + (i % 2) * 0.06, alto: ALTURA[i] * 0.86 }, { em: 1, x: ate + (2.5 - i) * 0.25, curva: 'reta' }],
  ...(alma ? { sacode: 0.003 } : {}),
}));

export const UMBRAL: Plano[] = [
  umbral(3400, [{ em: 0, x: -0.4, y: -0.1, z: -0.1 }, { em: 1, x: 0, y: 0, z: 0.1 }], nasPontas(-0.9, -0.15), undefined, '', { calaMusica: true, veu: { cor: 0x0a0618, alfa: [1, 0] } }),
  umbral(3200, [{ em: 0, x: 0.1, z: 0.1 }, { em: 1, x: 0.14, z: 0.24 }], [coisa(T.alma, [{ em: 0, x: 1.4, y: 0.4, z: 1.25, alto: 0.92, alfa: 0.95 }, { em: 0.4, x: 0.5, curva: 'bate' }], { vira: true, balanca: { quanto: 0.016, ritmo: 0.002 } }), ...nasPontas(-0.3, -0.24, true)], ALMA, 'VOCÊ SABE ONDE É A SAÍDA?'),
  umbral(2800, [{ em: 0, z: 0.1 }, { em: 1, z: 0.16 }], [busto('leo', 'desconfia', -1), coisa(T.alma, [{ em: 0, x: 0.5, y: 0.4, z: 1.25, alto: 0.92, alfa: 0.95 }], { vira: true, balanca: { quanto: 0.016, ritmo: 0.002 } })], diz('leo'), 'A GENTE IA TE PERGUNTAR ISSO, LIXO.', { borrao: true }),
  // A fila atras delas so cresce.
  umbral(3900, [{ em: 0, x: 0.5, z: 0 }, { em: 0.7, x: -0.5, z: 0.02 }, { em: 1, x: -0.55, z: 0.06 }], [...nasPontas(0.35, 0.5, true), ...Array.from({ length: 12 }, (_, i): Ator => coisa(T.alma + (i % 4), [{ em: 0, x: -0.55 - i * 0.24, y: 0.4, z: 1.6 + (i % 3) * 0.08, alto: 0.8, alfa: 0.9 }, { em: 1, x: -0.4 - i * 0.24, curva: 'reta' }], { balanca: { quanto: 0.016, ritmo: 0.002 + (i % 4) * 0.0003 } }))], diz('soriri'), 'MATILDA... TEM UMAS QUARENTA PESSOAS SEGUINDO A GENTE.', { textoEm: { tam: 23 } }),
  umbral(3600, [{ em: 0, z: 0.1 }, { em: 1, z: 0.18 }], [busto('matilda', 'desconfia', 1)], diz('matilda'), 'NÃO OLHA. SE OLHAR, ELAS CONTAM A HISTÓRIA TODA.', { borrao: true, textoEm: { tam: 24 } }),
  umbral(3900, [{ em: 0, x: 0.1, z: 0.1 }, { em: 1, x: 0, z: 0.24 }], [coisa(T.amiga, [{ em: 0, x: 0, y: 0.38, z: 1.3, alto: 0.95 }], { balanca: { quanto: 0.004, ritmo: 0.003 } })], diz('velha'), 'ELE TÁ AQUI DESDE 1912, GENTE. POR CAUSA DE HOMEM.', { borrao: true, textoEm: { tam: 24 } }),
  umbral(2500, [{ em: 0, z: 0 }, { em: 0.3, z: 0.1, curva: 'bate' }, { em: 1, z: 0.14 }], [
    { luz: 0xffd23f, chaves: [{ em: 0, x: 0, y: -0.9, z: 1.9, alto: 0.6 }, { em: 0.2, alto: 3.4, alfa: 1, curva: 'bate' }] },
    { peca: ['travessia', T.buraco], quando: [0.5, 1], chaves: [{ em: 0.5, x: 0, y: 0.26, z: 1.7, alto: 0.05 }, { em: 0.66, alto: 1.1, curva: 'bate' }] },
    ...nasPontas(0, 0, true).map((o, i): Ator => ({ ...o, chaves: [{ ...o.chaves[0], y: 0.32 }, { em: 0.66 }, { em: 0.76, y: 0.14, curva: 'bate' }, { em: 0.94, x: (2.5 - i) * 0.08, y: 0.36, alto: 0.12, giro: i % 2 ? 3 : -3, curva: 'acelera' }, { em: 0.96, alfa: 0 }] }))],
    VOZ, 'CHEGA DE TURISMO!', { fala: 't-turismo', tremor: [3, 12], textoEm: { tam: 34 }, sons: [{ em: 1300, som: 'explode' }, { em: 1700, som: 'vento' }] }),
  umbral(2500, [{ em: 0, z: 0 }, { em: 1, z: 0.1 }], [
    { peca: ['travessia', T.buraco], chaves: [{ em: 0, x: 0, y: 0.28, z: 1.7, alto: 1.1 }] },
    ...[0, 1, 2, 3].map((n): Ator => coisa(T.alma + n, [{ em: 0, x: [-1.05, -0.72, 0.72, 1.05][n] * 1.3, y: 0.36, z: 1.75, alto: 0.86, alfa: 0.95 }, { em: 0.5, x: [-1.05, -0.72, 0.72, 1.05][n], giro: n < 2 ? 0.1 : -0.1 }], { vira: n > 1, balanca: { quanto: 0.014, ritmo: 0.002 + n * 0.0003 } }))],
    ALMA, 'ACHARAM A SAÍDA.', { textoEm: { tam: 32 } }),
];
