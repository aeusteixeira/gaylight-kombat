import type { Linha } from '../roteiro';
import { ENTRADA_DO_THALUXO, PANOS, FRENTE, PARADOS, POEIRA, TABLADO, VAGALUMES, ele, mata, pano, raios } from './entrada-do-thaluxo';
import type { Ator, Cena, Chave, Plano } from './tipos';

// A conversa do ultimo capitulo inteira em cena: close de quem fala, com careta, e as gracas da cortina no meio.
// As falas continuam em config/historia-final.ts. Bustos: assets/cenas/caretas/<id>.png (falando, desconfiada, choque, careta e falando de boca fechada).

export interface Quem { id: string; nome: string; cor: number }
type Cara = NonNullable<Linha['cara']>;
const CASA: Record<Cara, number> = { fala: 0, desconfia: 1, choque: 2, careta: 3 };
const TODAS = ['matilda', 'velha', 'papareli', 'leo', 'pepe', 'soriri'];
/** Duracao das falas gravadas (assets/sons/fala-h-<nome>.mp3), em segundos. */
const VOZ: Record<string, number> = { tchau: 5.2, calma: 4.43, surpresinha: 1.91, seis: 5.28, beleza: 5.28, viajo: 4.94, toma: 3.07, saquinho: 3.34, saida: 4.05, kkk: 4.21, nahora: 2.85 };
const [PALCO, , SOMBRAS, ESPIA, , ABERTURA, ...GIRO] = ENTRADA_DO_THALUXO.planos;
const SEMPRE_ABERTO = [pano(-1, {}, { em: 0.001, x: -1.02, giro: 0.1 }), pano(1, {}, { em: 0.001, x: 1.02, giro: -0.1 })];

/** Meio corpo de quem fala: entra de lado num tranco e mexe a boca. */
export const busto = (id: string, cara: Cara, lado: -1 | 1, mais: Partial<Ator> = {}, chave: Partial<Chave> = {}): Ator => ({
  peca: [`caretas/${id}`, CASA[cara]], pe: true, vira: lado > 0,
  ...(cara === 'choque' ? { sacode: 0.006 } : { ...(cara === 'fala' ? { anima: { casas: [0, 4], ms: 130 } } : {}), balanca: { quanto: 0.007, ritmo: 0.019, giro: 0.014 } }),
  chaves: [{ em: 0, x: lado * 1.25, y: 0.5, z: 1.1, alto: 0.9, giro: lado * 0.12, ...chave }, { em: 0.12, x: lado * 0.2, giro: 0, curva: 'bate' }, { em: 1, x: lado * 0.17, curva: 'reta' }],
  ...mais,
});
export const claridade = (cor: number, x: number, z = 1.6): Ator => ({ luz: cor, chaves: [{ em: 0, x, y: -0.1, z, alto: 0.8 }, { em: 0.14, alto: 2.6, alfa: 0.75, curva: 'bate' }] });

/** O premio de cada uma: assets/cenas/pecas/sonhos.png, na ordem de TODAS; 6 e 7 sao o casaco dele voando. */
const sonho = (id: string, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: ['sonhos', TODAS.indexOf(id)], balanca: { quanto: 0.008, ritmo: 0.004, giro: 0.02 }, chaves, ...mais });
const ESTOURA = 0.5;
/** Gelo seco do show dele, correndo rente ao chao. Tapa o fim dos bustos, que sao desenhados so da cintura para cima. `y`: onde fica cheio. */
export const fumaca = (y: number, z: number, corre: number, alto = 0.7): Ator => ({ imagem: 'palco/fumaca', balanca: { quanto: 0.01, ritmo: 0.0022 }, chaves: [{ em: 0, x: -corre, y: y + alto * 0.2, z, alto }, { em: 1, x: corre, curva: 'reta' }] });

/** Todo mundo junto de boca aberta, pipocando uma por uma. `sonhos`: cada uma com o seu em cima, ate estourarem todos juntos. */
const espanto = (sonhos: boolean, desce = sonhos ? 0.2 : 0): Plano => ({
  dura: sonhos ? 2300 : 1500,
  borrao: true,
  tremor: [10, 0],
  camadas: [{ tipo: 'mundo', mundo: {
    camera: [{ em: 0, z: -0.1 }, { em: 0.5, z: 0.12, curva: 'bate' }, { em: 1, z: 0.2, curva: 'reta' }],
    atores: [mata(0xb09ad0), raios(2.9, 4.4, 0.6), fumaca(0.36 + desce, 1.88, -0.14, 0.5), fumaca(0.53 + desce, 1.7, 0.16, 0.5), ...TODAS.flatMap((id, i): Ator[] => {
      const [x, atras, de] = [(i - 2.5) * 0.42, i % 2, 0.04 + ((i * 5) % 6) * 0.05];
      const base = (atras ? 0.42 : 0.62) + desce;
      const corpo: Ator = { peca: [`caretas/${id}`, CASA.choque], pe: true, vira: i > 2, sacode: 0.005, quando: [de, 1], chaves: [{ em: de, x, y: base + 0.6, z: 1.75 + atras * 0.25, alto: 0.78 }, { em: de + 0.12, y: base, curva: 'bate' }] };
      if (!sonhos) return [corpo];
      const [bx, by, bz] = [(i - 2.5) * 0.5, -0.46, 1.9];
      return [corpo,
        sonho(id, [{ em: de, x: bx, y: by + 0.2, z: bz, alto: 0.05 }, { em: de + 0.1, y: by, alto: 0.42, curva: 'bate' }, { em: ESTOURA - 0.03, curva: 'reta' }, { em: ESTOURA + 0.05, alto: 0.72, alfa: 0, curva: 'bate' }], { quando: [de, ESTOURA + 0.05] }),
        { luz: 0xfff6df, quando: [ESTOURA, ESTOURA + 0.16], chaves: [{ em: ESTOURA, x: bx, y: by, z: bz, alto: 0.3 }, { em: ESTOURA + 0.05, alto: 0.95, curva: 'bate' }, { em: ESTOURA + 0.16, alfa: 0 }] }];
    })],
    campos: [POEIRA],
  } }],
  sons: [...[0, 1, 2, 3, 4, 5].map((i) => ({ em: 70 + i * 85, som: 'tapinha' as const })), ...(sonhos ? [{ em: 1150, som: 'pancada' as const }] : [])],
});

/** Quem joga agarra o pano e puxa; ele segura do outro lado, se desespera e comeca a girar. So anda com a pessoa apertando. */
const PUXA: Plano = {
  dura: 2600,
  aperta: 13,
  tremor: [2, 12],
  texto: 'APERTE SEM PARAR!',
  textoEm: { y: 0.82, tam: 34 },
  camadas: [{ tipo: 'mundo', mundo: {
    mao: 0.014,
    camera: [{ em: 0, x: -0.36, y: -0.06, z: 0.42 }, { em: 0.55, x: -0.32, y: -0.12, z: 0.62, giro: -0.03, curva: 'reta' }, { em: 1, x: -0.4, y: -0.14, z: 0.74, giro: 0.05, curva: 'acelera' }],
    atores: [mata(0x6a60a0), TABLADO,
      { luz: 0xff7a3a, chaves: [{ em: 0, y: -0.2, z: 2, alto: 1.2, alfa: 0.35 }, { em: 1, alto: 3, alfa: 1, curva: 'acelera' }] },
      ele('apanha', 0, { x: -0.2, z: 1.99, alto: 1.2 }, { quando: [0, 0.62], sacode: 0.009 }, { em: 0.6, x: -0.12, giro: 0.16, curva: 'reta' }),
      ele('parada', 0, { x: -0.1, z: 1.99, alto: 1.2 }, { quando: [0.62, 1], rodopia: { voltas: 4, freia: false } }),
      pano(1, { sacode: 0.006 }),
      pano(-1, { sacode: 0.008 }, { em: 0.12, x: -0.5, giro: 0.08, curva: 'bate' }, { em: 1, x: -0.74, giro: 0.2, curva: 'reta' }),
      ...PANOS().slice(2), ...PARADOS,
      { minha: true, pose: 'defesa', sacode: 0.005, chaves: [{ em: 0, x: -0.92, y: 0.62, z: 1.72, alto: 1.12, giro: -0.06 }, { em: 1, x: -1.12, giro: -0.24, curva: 'reta' }] }],
    campos: [{ ...POEIRA, quantos: 60, anda: [0, -0.5], rastro: 2 }],
  } }],
};
/** Rasgou: o pano arrancado passa voando pela camera. */
const RASGA: Plano = { ...ABERTURA, musica: 'musica-show', camadas: ABERTURA.camadas.map((c) => ({ ...c, mundo: { ...c.mundo!, atores: [...c.mundo!.atores, fumaca(0.54, 1.86, 0.3, 0.34), pano(-1, { quando: [0, 0.42] }, { em: 0.001, x: -0.7, z: 1.5, giro: 0.2 }, { em: 0.42, x: -1.1, y: -0.9, z: 0.55, giro: -2.4, curva: 'reta' })] } })) };

/** Joga o casaco para o alto; a camera sobe junto, ele cai na lente, e quando sai da frente ja e a luta (src/cenas/luta.ts). */
const PANOS_ALTOS = ([-1, 1] as const).map((l) => pano(l, {}, { em: 0.001, x: l * 1.46, y: -1.2, alto: 3.4, giro: l * -0.03 })); // a camera sobe: o topo nao pode aparecer
const CASACO: Plano = {
  precisa: 'pecas/sonhos',
  dura: 1900,
  calaMusica: true,
  texto: '(TEM OUTRO IGUAL POR BAIXO)',
  textoEm: { y: 0.86, tam: 22 },
  camadas: [{ tipo: 'mundo', mundo: {
    camera: [{ em: 0, y: -0.2, z: 0.5 }, { em: 0.16 }, { em: 0.52, y: -0.74, z: 0.3, giro: 0.05 }, { em: 1, y: -0.6, z: 0.2, giro: -0.04, curva: 'acelera' }],
    atores: [mata(0xb09ad0), raios(2.9, 4.4, 0.6), TABLADO, ...PANOS_ALTOS, ...PARADOS,
      ele('vitoria', 0, {}, { quando: [0, 0.14] }), ele('vitoria', 1, { alto: 1.28 }, { quando: [0.14, 1] }, { em: 0.2, alto: 1.2, curva: 'bate' }),
      { peca: ['sonhos', 7], quando: [0.14, 0.56], chaves: [{ em: 0.14, x: 0.1, y: -0.2, z: 1.9, alto: 0.7 }, { em: 0.56, x: -0.12, y: -1.15, z: 1.5, alto: 1, giro: 5.6 }] },
      { peca: ['sonhos', 6], quando: [0.56, 1], chaves: [{ em: 0.56, x: -0.12, y: -1.15, z: 1.5, alto: 1, giro: -0.6 }, { em: 1, x: 0, y: -0.6, z: 0.36, alto: 2.4, giro: 0.1, curva: 'acelera' }] }],
    campos: [POEIRA],
  } }],
  sons: [{ em: 240, som: 'vento' }, { em: 700, som: 'vento' }, { em: 1450, som: 'vento' }],
};

/** Planos dele de corpo inteiro no palco, pelo nome da fala. */
const palco = (camera: Chave[], ...dele: Ator[]): Plano['camadas'] => [{ tipo: 'mundo', mundo: { mao: 0.008, camera, atores: [mata(0xb09ad0), raios(2.9, 4.4, 0.6), TABLADO, ...SEMPRE_ABERTO, ...PARADOS, ...dele], campos: [POEIRA] } }];
const DELE: Record<string, () => Partial<Plano>> = {
  // A voz sai de tras da cortina, no meio do nada.
  tchau: () => ({ ...PALCO, camadas: PALCO.camadas.map((c) => ({ ...c, mundo: { ...c.mundo!, atores: [...c.mundo!.atores, fumaca(0.4, 1.86, 0.1, 0.34)] } })) }),
  // Tenta disfarcar, mas a sombra gesticula.
  calma: () => ({ camadas: [{ tipo: 'mundo', mundo: {
    camera: [{ em: 0, y: -0.2, z: 0.35 }, { em: 1, y: -0.24, z: 0.7 }],
    atores: [mata(), TABLADO, ...PANOS({ balanca: { quanto: 0.004, ritmo: 0.012 } }), ...FRENTE.filter((_, i) => i % 3 === 1),
      { luz: 0xffb347, chaves: [{ em: 0, y: -0.25, z: 1.955, alto: 0.6, alfa: 0 }, { em: 0.1, alto: 2.1, alfa: 0.9, curva: 'bate' }] },
      ele('conjura', 0, { z: 1.95, y: 0.44, alto: 1.08, alfa: 0.74 }, { tinta: 0x2a0210, quando: [0.05, 0.5], balanca: { quanto: 0.01, ritmo: 0.014, giro: 0.05 } }),
      ele('apanha', 0, { z: 1.95, y: 0.44, alto: 1.08, alfa: 0.74 }, { tinta: 0x2a0210, quando: [0.5, 1], sacode: 0.006 })],
    campos: [POEIRA, VAGALUMES],
  } }] }),
  seis: () => ({ camadas: palco([{ em: 0, y: 0.1, z: 0.1, giro: -0.03 }, { em: 0.45, y: -0.12, z: 0.5 }, { em: 0.5, x: 0.02, y: -0.36, z: 0.92, giro: 0.03, curva: 'bate' }, { em: 1, z: 1 }],
    ele('vitoria', 1, {}, { quando: [0, 0.47], balanca: { quanto: 0.008, ritmo: 0.01, giro: 0.02 } }), ele('vitoria', 0, {}, { quando: [0.47, 1], balanca: { quanto: 0.006, ritmo: 0.01, giro: 0.02 } })) }),
  beleza: () => ({ camadas: palco([{ em: 0, y: -0.26, z: 0.7 }, { em: 0.3, z: 0.78 }, { em: 0.34, z: 0.9, giro: 0.04, curva: 'bate' }, { em: 0.64 }, { em: 0.68, z: 1, giro: -0.04, curva: 'bate' }, { em: 1, z: 1.04 }],
    ...(([['muque', 1, 0, 0.32], ['muque', 2, 0.32, 0.66], ['selfie', 2, 0.66, 1]] as const).map(([pose, q, de, ate]) => ele(pose, q, { alto: 1.28 }, { quando: [de, ate] }, { em: de + 0.05, alto: 1.2, curva: 'bate' })))) }),
  toma: () => ({ camadas: palco([{ em: 0, y: 0.02, z: 0.5 }, { em: 1, y: 0.1, z: 0.8 }], ele('caida', 2, {}, { balanca: { quanto: 0.004, ritmo: 0.012 } })) }),
  kkk: () => ({ camadas: palco([{ em: 0, y: -0.2, z: 0.6 }, { em: 0.55, y: -0.36, z: 1 }, { em: 1, z: 1.06 }], ele('selfie', 0, {}, { quando: [0, 0.5] }), ele('selfie', 1, {}, { quando: [0.5, 1] })) }),
};

/** A Velha repara: ela na frente, os tenis la atras. */
const TA_DE_TENIS: Plano['camadas'] = [{ tipo: 'mundo', mundo: {
  camera: [{ em: 0, x: 0, y: 0.1, z: 0.6 }, { em: 0.5, x: -0.2, y: 0.26, z: 0.8 }, { em: 1, z: 0.86 }],
  atores: [mata(), TABLADO, ele('parada', 0), ...PANOS(), ...PARADOS, busto('velha', 'desconfia', -1, { chaves: [{ em: 0, x: -1.5, y: 0.76, z: 1.8, alto: 0.94 }, { em: 0.14, x: -0.66, curva: 'bate' }] })],
  campos: [POEIRA],
} }];

function plano(l: Linha, i: number, quem: Quem, dele: boolean): Plano {
  const susto = !!l.susto;
  const cara: Cara = l.cara ?? (susto ? 'choque' : 'fala');
  const lado = i % 2 ? 1 : -1;
  const sonha = l.mostra === 'sonho';
  const base: Plano = {
    dura: l.fala ? VOZ[l.fala] * 1000 + 450 : sonha ? 1050 + l.texto.length * 34 : 1150 + l.texto.length * 42,
    borrao: true,
    fundo: 0x0a0616,
    tremor: susto ? [16, 0] : undefined,
    camadas: [{ tipo: 'mundo', mundo: {
      mao: 0.01,
      camera: susto ? [{ em: 0, z: -0.25 }, { em: 0.16, z: 0.16, giro: lado * 0.05, curva: 'bate' }, { em: 1, z: 0.22, curva: 'reta' }] : [{ em: 0, z: -0.04 }, { em: 1, z: 0.08, curva: 'reta' }],
      atores: [mata(0xb09ad0), { ...raios(2.6, 4, susto ? 0.75 : 0.4), tinta: quem.cor }, claridade(quem.cor, lado * 0.3),
        ...(l.ouvinte ? [ele('parada', 0, { x: -lado * 0.78, y: 0.42, z: 2, alto: 0.8 }, { vira: lado < 0, balanca: { quanto: 0.004, ritmo: 0.006 } })] : []),
        ...(sonha ? [
          sonho(quem.id, [{ em: 0.1, x: lado * 0.1, y: 0, z: 1.12, alto: 0.05 }, { em: 0.24, x: -lado * 0.4, y: -0.1, alto: 0.62, curva: 'bate' }, { em: 1, y: -0.12, alto: 0.66, curva: 'reta' }], { quando: [0.1, 1] }),
          busto(quem.id, cara, lado, { chaves: [{ em: 0, x: lado * 1.25, y: 0.5, z: 1.1, alto: 0.84, giro: lado * 0.12 }, { em: 0.12, x: lado * 0.42, giro: 0, curva: 'bate' }, { em: 1, x: lado * 0.4, curva: 'reta' }] })]
          : [busto(quem.id, cara, dele ? 1 : lado)])],
      campos: [POEIRA],
    } }],
    sons: [{ em: 0, som: 'vento' }, { em: 120, som: susto ? 'pancada' : 'tapinha' }],
    fala: l.fala && `h-${l.fala}`,
  };
  const especial = l.fala ? DELE[l.fala]?.() : l.de === 'velha' && l.mostra === 'tenis' ? { camadas: TA_DE_TENIS } : undefined;
  return { ...base, ...especial, dura: base.dura, texto: l.texto, textoEm: { tam: 24 }, nome: { texto: quem.nome, cor: quem.cor } };
}

/** Monta a cena. `quemFala` diz quem e a dona de cada linha. */
export function conversaFinal(linhas: Linha[], quemFala: (l: Linha) => Quem): Cena {
  return {
    id: 'conversa-final',
    livre: true,
    faixa: 48,
    texto: { cor: '#fff6df', contorno: '#150a1e' },
    planos: linhas.flatMap((l, i): Plano[] => {
      const p = plano(l, i, quemFala(l), l.quem !== 'eu' && !l.de);
      // Suspense ate a espiada, que e muda; o show abre com a cortina; a discussao ganha o deboche.
      if (!i) p.musica = linhas.some((o) => o.mostra === 'cortina') ? 'musica-suspense' : 'musica-deboche';
      if (l.mostra === 'tenis') return [p, SOMBRAS];
      if (l.mostra === 'cortina') return [{ ...ESPIA, calaMusica: true }, PUXA, RASGA, ...GIRO, { dura: 1, camadas: [], novela: true, calaMusica: true }, { ...p, musica: 'musica-deboche' }];
      if (l.mostra === 'casaco') return [p, CASACO];
      return l.mostra === 'espanto' ? [p, espanto(i > 0 && linhas[i - 1].mostra === 'sonho')] : [p];
    }),
  };
}
