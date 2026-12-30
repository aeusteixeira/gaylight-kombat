import type { Ator, Cena, Plano } from './tipos';

// A abertura do jogo. Os tempos casam com assets/sons/musica-abertura.mp3: 7 s, 8,5 s, 10 s, 9,5 s, 13,8 s e o final.
// O trecho da chegada foi repetido na edicao (de 36,1 a 42,4 s), para caberem as falas. Quem narra tudo e o Thaluxo.
// Antes do portal, todo mundo de roupa normal; a roupa de luta aparece no ar, durante a queda.

const VAGALUMES = { quantos: 34, cor: 0xd8ff7a, tam: 0.006, z: [0.5, 2.6] as [number, number], anda: [0.03, -0.05] as [number, number], alfa: 0.9 };
const FAGULHAS = { quantos: 30, cor: 0xffa63a, tam: 0.006, z: [0.8, 2.2] as [number, number], anda: [0.02, -0.28] as [number, number], alfa: 0.9 };

const fogo = (x: number, y: number, z: number, alto: number): Ator[] => [
  { peca: ['fogo', 0], anima: { casas: [0, 1, 2, 4, 3, 5, 6, 7], ms: 95 }, pe: true, chaves: [{ em: 0, x, y, z, alto }] },
  { luz: 0xff8a2a, chaves: [{ em: 0, x, y: y - alto * 0.4, z: z - 0.01, alto: alto * 3.4, alfa: 0.62 }] },
];
/** Folhas da frente: a moldura escura por onde a camera passa. */
const FOLHAS: Ator[] = [-1, 1].flatMap((l): Ator[] => [
  { peca: ['clareira', 1], vira: l > 0, tinta: 0x7a8ab8, balanca: { quanto: 0.006, ritmo: 0.0015, giro: 0.02 }, chaves: [{ em: 0, x: l * 0.72, y: -0.36, z: 0.8, alto: 0.62 }] },
  { peca: ['clareira', 0], vira: l > 0, tinta: 0x5a6a9a, balanca: { quanto: 0.004, ritmo: 0.0019, giro: 0.015 }, chaves: [{ em: 0, x: l * 0.74, y: 0.42, z: 0.7, alto: 0.56 }] },
]);
/** Na roda elas saem de cena quando a camera chega, para nao tapar quem esta sentada nas pontas. */
const FOLHAS_LONGE: Ator[] = FOLHAS.map((f) => ({ ...f, chaves: [{ ...f.chaves[0], x: f.chaves[0].x! * 1.3 }, { em: 0.35 }, { em: 0.62, x: f.chaves[0].x! * 2.6, alfa: 0 }] }));
const TRONCOS: Ator[] = [[-0.62, 0.35], [0.66, 0.1], [-0.95, 0.75], [1.02, 0.9]].map(([x, z], i): Ator => ({ peca: ['clareira', 2], vira: i % 2 === 1, tinta: 0x6a7ab0, chaves: [{ em: 0, x, y: -0.1, z, alto: 1.7 }, { em: 0.3 }, { em: 0.6, x: x * 2.4, alfa: 0 }] }));
const mata = (imagem: string): Ator => ({ imagem, chaves: [{ em: 0, y: 0.06, z: 2.4, alto: 3.35 }] });
const FOGO = fogo(0, 0.66, 1.75, 0.66);

/** A chegada do Thaluxo: so a sombra, grande, de pe na frente dos troncos. */
const PORTAL: Ator[] = [mata('abertura/portal'), ...FOGO];
const COPA = FOLHAS.filter((_, i) => i % 2 === 0);
const ANDA: Partial<Ator> = { balanca: { quanto: 0.012, ritmo: 0.011, giro: 0.035 } };
const thaluxo = (pose: number, [ja, ...resto]: Ator['chaves'], mais: Partial<Ator> = {}): Ator => ({ peca: ['sombra', pose], pe: true, chaves: [{ y: 0.4, z: 1.4, alto: 0.74, ...ja }, ...resto], ...mais });

/** Tres bebendo por vez, uma golada de cada. O corte do corpo fica escondido atras do rodape. */
const goladas = (de: number): Plano => ({
  dura: 2100,
  ambiente: 'fogueira',
  camadas: [{ tipo: 'mundo', mundo: {
    camera: [{ em: 0, z: 0 }, { em: 1, z: 0.09 }],
    atores: [mata('abertura/clareira'), ...[-0.68, 0, 0.68].map((x, i): Ator => ({
      peca: ['bebem', de + i], pe: true, quando: [0.02 + i * 0.22, 1], balanca: { quanto: 0.004, ritmo: 0.004 },
      chaves: [{ em: 0.02 + i * 0.22, x, y: 1.1, z: 1.05, alto: 0.96 }, { em: 0.13 + i * 0.22, y: 0.45, curva: 'bate' }],
    })), { luz: 0xff8a2a, chaves: [{ em: 0, y: 0.75, z: 0.95, alto: 1.7, alfa: 0.4 }] }],
    campos: [FAGULHAS],
  } }],
  sons: [0, 1, 2].map((i) => ({ em: 130 + i * 462, som: 'gole' as const })),
  fala: de ? undefined : 'beberam',
  texto: '...MAS TODAS BEBERAM.', textoEm: { tam: 34 },
});

export const ABERTURA: Cena = {
  id: 'abertura',
  livre: true,
  faixa: 48,
  rodape: 124,
  musica: 'musica-abertura',
  texto: { cor: '#fff3d0', contorno: '#1a0a26' },
  planos: [
    {
      // A cidade pela janela; a camera desce e acha a turma.
      dura: 4200,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, y: -0.42, z: 0.6 }, { em: 0.45, y: -0.16, z: 0.3 }, { em: 1, y: 0.05, z: 0.06 }],
        atores: [
          { imagem: 'abertura/sala', chaves: [{ em: 0, z: 2.2, alto: 3.1 }] },
          { imagem: 'abertura/turma', pe: true, chaves: [{ em: 0, y: 0.62, z: 1.2, alto: 0.98 }] },
          { peca: ['clareira', 3], balanca: { quanto: 0.008, ritmo: 0.002, giro: 0.03 }, chaves: [{ em: 0, x: -0.55, y: -0.5, z: 0.95, alto: 0.5 }] },
          { peca: ['clareira', 3], vira: true, balanca: { quanto: 0.008, ritmo: 0.0023, giro: 0.03 }, chaves: [{ em: 0, x: 0.6, y: -0.48, z: 1, alto: 0.5 }] },
        ],
      } }],
      veu: { cor: 0x05030a, alfa: [0.45, 0] },
      sons: [{ em: 2600, som: 'plateia' }],
      fala: 'dia',
      texto: 'UM BELO DIA, DEPOIS DE MUITO ESFORÇO,\nA TURMA SE REUNIU EM SP.', textoEm: { tam: 25 },
    },
    {
      dura: 2800,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0.1 }, { em: 0.35, x: 0.02, y: 0.02, z: 0.2, curva: 'bate' }, { em: 1, y: 0.01, z: 0.26 }],
        atores: [
          { imagem: 'abertura/sala', chaves: [{ em: 0, z: 2.2, alto: 3.1 }] },
          { imagem: 'abertura/turma', pe: true, balanca: { quanto: 0.008, ritmo: 0.012 }, chaves: [{ em: 0, y: 0.62, z: 1.2, alto: 0.98 }] },
        ],
      } }],
      sons: [{ em: 0, som: 'flash' }],
      fala: 'leo',
      texto: 'GENTE, ATÉ A LÉO FOI!', textoEm: { tam: 34 },
    },
    {
      // Entra pela mata, entre os troncos, ate a roda.
      dura: 5000,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.01,
        camera: [{ em: 0, x: -0.16, y: -0.06, z: -0.3 }, { em: 0.7, x: 0.03, y: 0.02, z: 0.32 }, { em: 1, x: 0, y: 0.04, z: 0.42 }],
        atores: [mata('abertura/clareira'), { imagem: 'abertura/roda', pe: true, chaves: [{ em: 0, y: 0.6, z: 2.05, alto: 0.98 }] }, ...FOGO, ...TRONCOS, ...FOLHAS_LONGE],
        campos: [VAGALUMES, FAGULHAS],
      } }],
      veu: { cor: 0x05030a, alfa: [0.3, 0] },
      fala: 'surpresa',
      texto: 'MATILDA, A ANTA, PREPAROU UMA SURPRESA:\nUMA CERIMÔNIA DE AYAHUASCA!', textoEm: { tam: 25 },
    },
    {
      dura: 3500,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: 0.05, y: -0.03, z: -0.16 }, { em: 1, x: -0.02, y: -0.05, z: 0 }],
        atores: [mata('abertura/clareira'), { imagem: 'abertura/serve', pe: true, balanca: { quanto: 0.006, ritmo: 0.002 }, chaves: [{ em: 0, y: 0.6, z: 1.1, alto: 1.06 }] }, { luz: 0xff8a2a, chaves: [{ em: 0, y: 0.7, z: 0.95, alto: 1.7, alfa: 0.5 }] }],
        campos: [FAGULHAS],
      } }],
      sons: [{ em: 200, som: 'chaleira' }],
      fala: 'erva',
      texto: 'COM UMA ERVA QUE ELA MESMA CULTIVOU.', textoEm: { tam: 28 },
    },
    {
      dura: 3200,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -0.16, z: 0 }, { em: 0.45, x: -0.12, z: 0.1 }, { em: 0.6, x: 0.12, z: 0.1, curva: 'bate' }, { em: 1, x: 0.13, z: 0.16 }],
        atores: [mata('abertura/clareira'), { imagem: 'abertura/duvida', pe: true, chaves: [{ em: 0, y: 0.62, z: 1.15, alto: 1.12 }] }, { luz: 0xff8a2a, chaves: [{ em: 0, y: 0.75, z: 0.95, alto: 1.6, alfa: 0.5 }] }],
        campos: [FAGULHAS],
      } }],
      fala: 'cheiro',
      texto: 'A VELHA E A PEPE NÃO CONFIARAM NO CHEIRO...', textoEm: { tam: 26 },
    },
    ...[0, 3].map(goladas),
    {
      dura: 2600,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: -0.1 }, { em: 0.3, z: 0.1, curva: 'bate' }, { em: 1, z: 0.16 }],
        atores: [mata('abertura/clareira'), { imagem: 'abertura/vazia', pe: true, chaves: [{ em: 0, y: 0.57, z: 1.15, alto: 1.05 }] }],
        campos: [FAGULHAS],
      } }],
      sons: [{ em: 700, som: 'plim' }],
      fala: 'tudo',
      texto: 'BEBERAM TUDO.', textoEm: { tam: 38 },
    },
    {
      // O portal abre na raiz da arvore e puxa todo mundo.
      dura: 4200,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        mao: 0.012,
        camera: [{ em: 0, y: 0.04, z: 0.2 }, { em: 0.12, z: 0.1, curva: 'bate' }, { em: 0.6, z: 0.3 }, { em: 1, y: -0.12, z: 1.5, giro: 0.12, curva: 'acelera' }],
        atores: [
          mata('abertura/portal'),
          { luz: 0x3affc0, chaves: [{ em: 0, y: -0.12, z: 2.3, alto: 0.4 }, { em: 0.14, alto: 3, alfa: 0.9, curva: 'bate' }, { em: 1, alto: 3.4 }] },
          ...FOGO,
          // Cada uma sai do lugar na roda e some no meio do portal.
          ...[[-0.95, 0.3], [0.95, 0.28], [-0.55, 0.42], [0.6, 0.42], [-0.3, 0.2], [0.32, 0.22]].map(([x, y], i): Ator => ({
            peca: ['queda', i], sacode: 0.008,
            chaves: [{ em: 0, x, y, z: 1.6, alto: 0.98, giro: 0 }, { em: 0.16 + i * 0.06, x, y: y - 0.12, giro: i % 2 ? 0.4 : -0.4 }, { em: 0.5 + i * 0.07, x: 0, y: -0.14, z: 2.2, alto: 0.06, giro: i % 2 ? 5 : -5, curva: 'acelera' }, { em: 0.52 + i * 0.07, alfa: 0 }],
          })),
          ...FOLHAS,
        ],
        campos: [{ quantos: 60, cor: 0x7affd8, tam: 0.008, z: [0.6, 2.4], anda: [0.1, -0.5], alfa: 0.9, rastro: 1 }],
      } }],
      tremor: [9, 3],
      sons: [{ em: 0, som: 'explode' }, { em: 350, som: 'tunel' }, { em: 1700, som: 'vento' }, { em: 2600, som: 'tunel' }],
      fala: 'errado',
      texto: 'FOI QUANDO TUDO DEU ERRADO!', textoEm: { tam: 32 },
    },
    {
      // A queda: passam uma por uma pela camera, e no meio do caminho a roupa troca.
      dura: 5300,
      camadas: [
        { tipo: 'imagem', imagem: 'abertura/tunel', zoom: [1.3, 2.1], giro: [0, 0.9] },
        { tipo: 'mundo', mundo: {
          mao: 0.02,
          camera: [{ em: 0, giro: -0.1 }, { em: 0.5, giro: 0.08 }, { em: 1, giro: -0.06 }],
          atores: [[-0.42, -0.16], [0.4, -0.12], [-0.08, 0.02], [0.44, 0.16], [-0.44, 0.17], [0.06, -0.06]].flatMap(([x, y], i): Ator[] => {
            const de = i * 0.125;
            const troca = de + 0.14;
            const some = de + 0.36;
            const lado = i % 2 ? 1 : -1;
            return [
              { peca: ['queda', i], quando: [de, troca], chaves: [{ em: de, x: x * 0.3, y: y * 0.3, z: 5, alto: 1.05, giro: lado * -0.9 }, { em: troca, x, y, z: 1.05, giro: 0, curva: 'bate' }] },
              { peca: ['fantasia', i], quando: [troca, some], chaves: [{ em: troca, x, y, z: 1.05, alto: 1.3 }, { em: troca + 0.03, alto: 1.05, curva: 'bate' }, { em: some - 0.08, z: 0.95, giro: lado * 0.12, curva: 'reta' }, { em: some, x: x * 2.2, y: y * 2 + 0.25, z: 0.1, giro: lado * 0.8, curva: 'acelera' }] },
              { luz: 0xfff0a0, quando: [troca, troca + 0.09], chaves: [{ em: troca, x, y, z: 1, alto: 0.3 }, { em: troca + 0.03, alto: 1.3, curva: 'bate' }, { em: troca + 0.09, alto: 1.5, alfa: 0 }] },
            ];
          }),
          campos: [{ quantos: 70, cor: 0xb8ffe8, tam: 0.006, z: [0.3, 3], anda: [0, -1.4], rastro: 3, alfa: 0.8 }],
        } },
      ],
      sons: [{ em: 0, som: 'tunel' }, ...[0, 1, 2, 3, 4, 5].flatMap((i) => [{ em: 742 + i * 662, som: 'puf' as const }]), { em: 2700, som: 'vento' }],
      fala: 'dentro',
      texto: 'E CAIU TODO MUNDO LÁ DENTRO!', textoEm: { tam: 32 },
    },
    {
      // Fogueira vazia, portal aberto. Chega alguem.
      dura: 2400,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, x: 0.1, y: 0.04, z: 0.2 }, { em: 1, x: 0, y: 0.04, z: 0.26 }], atores: [...PORTAL, thaluxo(0, [{ em: 0.3, x: -1.5 }, { em: 1, x: -0.85, curva: 'reta' }], ANDA), ...COPA], campos: [VAGALUMES, FAGULHAS] } }],
      sons: [{ em: 1000, som: 'passinhos' }],
      fala: 'horas',
      texto: 'DUAS HORAS DEPOIS...', textoEm: { tam: 34 },
    },
    {
      dura: 2900,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: { camera: [{ em: 0, y: 0.04, z: 0.26 }, { em: 1, x: -0.1, y: 0.04, z: 0.34 }], atores: [...PORTAL, thaluxo(0, [{ em: 0, x: -0.85 }, { em: 1, x: -0.3, curva: 'reta' }], ANDA), ...COPA], campos: [VAGALUMES, FAGULHAS] } }],
      sons: [{ em: 200, som: 'passinhos' }, { em: 1500, som: 'passinhos' }],
      fala: 'cheguei',
      texto: 'E AÍ FOI QUANDO EU CHEGUEI.', textoEm: { tam: 32 },
    },
    {
      // De bracos abertos, com luz de estrela em volta.
      dura: 3000,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -0.1, y: 0.04, z: 0.34 }, { em: 0.12, x: -0.2, y: 0.01, z: 0.46, curva: 'bate' }, { em: 1, x: -0.2, y: 0.01, z: 0.5 }],
        atores: [...PORTAL, { luz: 0xffd23f, chaves: [{ em: 0, x: -0.3, y: 0.08, z: 1.45, alto: 0.3, alfa: 0 }, { em: 0.14, alto: 1.7, alfa: 0.9, curva: 'bate' }, { em: 1, alto: 1.9 }] }, thaluxo(1, [{ em: 0, x: -0.3 }])],
        campos: [{ quantos: 40, cor: 0xffe27a, tam: 0.008, z: [0.8, 1.8], anda: [0.02, -0.14], alfa: 0.95 }],
      } }],
      sons: [{ em: 150, som: 'plim' }],
      fala: 'melhor',
      texto: 'O MELHOR DE TODOS!', textoEm: { tam: 38 },
    },
    {
      // Filma, ajeita o cabelo e mergulha.
      dura: 5500,
      ambiente: 'fogueira',
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: -0.18, y: 0.01, z: 0.46 }, { em: 0.6, x: -0.16, y: 0.01, z: 0.52 }, { em: 0.72, x: 0, y: 0.03, z: 0.26 }, { em: 1, z: 0.4 }],
        atores: [
          ...PORTAL,
          thaluxo(2, [{ em: 0, x: -0.3 }], { quando: [0, 0.66] }),
          { peca: ['sombra', 3], quando: [0.66, 0.92], chaves: [{ em: 0.66, x: -0.3, y: 0.05, z: 1.4, alto: 0.8 }, { em: 0.76, x: -0.16, y: -0.22, curva: 'bate' }, { em: 0.92, x: 0, y: -0.14, z: 2.25, alto: 0.05, curva: 'acelera' }] },
          { luz: 0x3affc0, quando: [0.9, 1], chaves: [{ em: 0.9, x: 0, y: -0.14, z: 2.2, alto: 0.3 }, { em: 0.94, alto: 3.6, curva: 'bate' }, { em: 1, alfa: 0 }] },
        ],
        campos: [VAGALUMES, FAGULHAS],
      } }],
      sons: [{ em: 0, som: 'tique' }, { em: 3350, som: 'flash' }, { em: 3650, som: 'vento' }, { em: 5000, som: 'tunel' }],
      fala: 'fabuloso',
      texto: 'EU SOU FABULOSO. EU SOU INCRÍVEL!', textoEm: { tam: 30 },
    },
    {
      // A voz.
      dura: 3900,
      fundo: 0x08040f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, x: 0.1, z: -0.2 }, { em: 1, x: 0, z: 0.06 }],
        atores: [
          { luz: 0xffc04a, chaves: [{ em: 0, x: 0.2, y: -0.1, z: 1.4, alto: 0.4, alfa: 0 }, { em: 0.12, alto: 2.6, alfa: 0.7, curva: 'bate' }] },
          { imagem: 'abertura/micro', pe: true, chaves: [{ em: 0, x: 0.1, y: 0.9, z: 1.1, alto: 1.06 }, { em: 0.12, y: 0.56, curva: 'bate' }] },
        ],
      } }],
      sons: [{ em: 0, som: 'tique' }],
      fala: 'portal',
      texto: 'EU SOU A VOZ DO PORTAL... PORTAL... PORTAL...', textoEm: { tam: 27 },
    },
    {
      dura: 3600,
      fundo: 0x08040f,
      camadas: [{ tipo: 'mundo', mundo: {
        camera: [{ em: 0, z: 0.06 }, { em: 0.12, z: 0.3, curva: 'bate' }, { em: 1, z: 0.36 }],
        atores: [
          { luz: 0xff4d8d, chaves: [{ em: 0, x: 0.2, y: -0.1, z: 1.4, alto: 2.8, alfa: 0.8 }] },
          { imagem: 'abertura/micro', pe: true, sacode: 0.004, chaves: [{ em: 0, x: 0.1, y: 0.56, z: 1.1, alto: 1.06 }] },
        ],
      } }],
      veu: { cor: 0x05030a, alfa: [0, 0.5] },
      sons: [{ em: 1500, som: 'gongo' }],
      fala: 'luta',
      texto: 'QUER VOLTAR PRA CASA?\nENTÃO LUTA!', textoEm: { tam: 30 },
    },
  ],
};
