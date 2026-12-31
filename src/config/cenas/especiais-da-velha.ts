import type { Ator, Cena, Chave, Mundo, Plano } from './tipos';

/** Os tres especiais da Velha em cinema: TA TUDO RODANDO (50), ALGUEM TEM FOGO? (100) e SO MAIS UMA PARTIDA (supremo).
 *  As trilhas (musica-rodando, musica-fogo, musica-partida) seguem estes tempos: mexeu na duracao, mexe nelas. */

const pe = true;
const VELHA = { texto: 'A VELHA', cor: 0xb02a6a };
const CHAO = 0.4;
const casa = (folha: string) => (n: number, chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ peca: [folha, n], chaves, ...mais });
/** pecas/vcenas.png: 0 jogando na cadeira, 1 busto com fone, 2 busto falando no fone, 3 perfil soltando fumaca, 4 tossindo, 5 braco virando monstro, 6 tonta, 7 virando o copinho, 8 em pe com copo,
 *  9 busto copo vazio, 10 busto isqueiro falhando, 11 no banquinho esticando o cigarro, 12 bochecha cheia, 13 perfil soprando, 14 batendo a cinza, 15 busto tendo ideia. */
const V = casa('vcenas');
/** pecas/vcoisas.png: 7 copinho, 9 garrafa, 10 garrafa explodindo, 11 engradado, 12 cinzeiro, 13 espuma, 14 vitrola, 15 cachorro escorregando. */
const C = casa('vcoisas');
/** pecas/vmonstro.png, o monstro: 0 rugindo, 1 e 2 correndo para a camera, 6 sacudindo o armario, 7 despejando no copo, 9 bebendo, 10 careta, 11 cuspindo fogo, 12 se desmontando,
 *  13 oculos em brasa na fumaca, 14 armario com fumaca e brasa, 15 braco de garrafas. */
const D = casa('vmonstro');
/** pecas/vlugar.png: 0 arvore, 1 arvore com cara, 2 boteco, 3 lua, 4 chopeira, 5 chopeira explodindo, 6 armario fechado, 7 armario aberto, 8 porta voando, 9 varal, 10 tabuas, 11 nevoa, 12 lua rachada,
 *  14 monitor, 15 relogio 5h, 16 relogio 12h, 17 sol dormindo, 18 sol tossindo, 19 sol apagado, 20 sol ofendido, 21 banquinho, 22 mesinha, 23 balcao, 24 caixa d'agua, 25 poste. */
const L = casa('vlugar');
/** assets/cenas/susto/<id>.png: 0 correndo para a camera, 1 pendurada no varal, 2 na cadeira, 3 chamuscada. */
const SUSTO = casa('susto/{ela}');
/** assets/cenas/arrasto/<id>.png: 1 arrastada, 2 batida de frente, 3 voando. */
const VOA = casa('arrasto/{ela}');
const ELA = (pose: 'parada' | 'apanha' | 'andar', chaves: Chave[], mais: Partial<Ator> = {}): Ator => ({ pose, pe, chaves, ...mais });
/** Ela correndo de lado: troca de passo durante `quando`. */
const CORRE = (chaves: Chave[], [de, ate]: [number, number], passos: number, mais: Partial<Ator> = {}): Ator[] => Array.from({ length: passos }, (_, i) => ELA('andar', chaves, { quadro: i % 4, quando: [de + ((ate - de) * i) / passos, de + ((ate - de) * (i + 1)) / passos], ...mais }));
const estouro = (em: number, x: number, y: number, z: number, alto: number): Ator => ({ peca: ['sinuca', 4], chaves: [{ em, x, y, z, alto: alto * 0.2 }, { em: em + 0.05, alto, curva: 'bate' }, { em: em + 0.16, alto: alto * 1.1, alfa: 0 }], quando: [em, Math.min(1, em + 0.16)] });
const poeira = (em: number, x: number, y: number, z: number, alto: number, giro = 0): Ator => ({ peca: ['pangare2', 15], pe, chaves: [{ em, x, y, z, giro, alto: alto * 0.3 }, { em: em + 0.08, alto, curva: 'bate' }, { em: em + 0.3, alto: alto * 1.2, alfa: 0 }], quando: [em, Math.min(1, em + 0.3)] });
const SOMBRA = (x: number, z: number, alto = 0.1, y = CHAO, mais: Partial<Ator> = {}): Ator => ({ imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0, x, y, z: z + 0.02, alto }], ...mais });
/** Letra que bate na tela junto com a pancada. */
const PA = (texto: string, em: number, x: number, y: number, z: number, alto: number, giro = 0): Ator => ({ recado: { texto, cor: '#fff2a0', meio: true }, quando: [em, Math.min(1, em + 0.16)], chaves: [{ em, x, y, z, alto: alto * 0.5, giro }, { em: em + 0.04, alto, curva: 'bate' }] });
const mundo = (camera: Chave[], atores: Ator[], mais: Partial<Mundo> = {}): Plano['camadas'] => [{ tipo: 'mundo', mundo: { mao: 0.005, camera, atores, ...mais } }];

// ---------------------------------------------------------------- TA TUDO RODANDO

/** O bar e uma caixa: chao em y = SALA, teto em y = -SALA. Quem gira e a camera; so a Velha fica em pe na tela. */
const SALA = 0.62;
const BAR = (): Ator[] => [
  { imagem: 'mapas/bar-longe', repete: 1, chaves: [{ em: 0, x: 0, y: 0.218, z: 2.1, alto: 1.676 }] },
  ...[2.08, 1.75, 1.45, 1.2, 1].flatMap((z, i) => [1, -1].map((lado): Ator => ({ imagem: lado > 0 ? 'velha/piso' : 'pepe/asfalto', repete: 2, tinta: lado > 0 ? 0xffffff : 0xb07a9a, chaves: [{ em: 0, x: i * 0.6, y: lado * (SALA + 0.24), z, alto: 0.48, giro: lado > 0 ? 0 : Math.PI }] }))),
];
type Giros = [em: number, giro: number][];
/** O giro da sala em passinhos, para a camera e a Velha nunca se desencontrarem. */
const passos = (giros: Giros) => giros.slice(1).flatMap(([ate, g], i) => {
  const [de, g0] = giros[i];
  return Array.from({ length: 10 }, (_, k) => { const u = (k + 1) / 10; return [de + (ate - de) * u, g0 + (g - g0) * u * u * (3 - 2 * u)] as const; });
});
const VIRA = (giros: Giros, z = 0): Chave[] => [{ em: 0, z, giro: giros[0][1] }, ...passos(giros).map(([em, giro]): Chave => ({ em, giro, curva: 'reta' }))];
/** A Velha parada no mesmo ponto da tela, com o copo na mao, enquanto o bar roda. */
const FIRME = (n: number, giros: Giros, sx: number, z: number, alto: number, quando: [number, number] = [0, 1]): Ator => {
  const poe = (em: number, g: number): Chave => ({ em, x: Math.cos(g) * sx - Math.sin(g) * SALA, y: Math.sin(g) * sx + Math.cos(g) * SALA, giro: g, curva: 'reta' });
  return V(n, [{ ...poe(0, giros[0][1]), z, alto }, ...passos(giros).map(([em, g]) => poe(em, g))], { pe, quando });
};
const NAVIO: Giros = [[0, 0], [0.3, 0.3], [0.68, -0.32], [1, 0.4]];
const TOMBO: Giros = [[0, 0.4], [0.3, Math.PI], [1, Math.PI]];
const VOLTA: Giros = [[0, Math.PI], [0.7, Math.PI * 2], [1, Math.PI * 2]];
/** Escorrega pelo chao no balanco do navio: vai para a esquerda, volta e vai de novo. */
const DESLIZA = (x: number, quanto: number, z: number, alto: number): Chave[] => [{ em: 0, x, y: SALA, z, alto }, { em: 0.12 }, { em: 0.38, x: x - quanto, curva: 'acelera' }, { em: 0.5 }, { em: 0.78, x: x + quanto * 0.8, curva: 'acelera' }, { em: 0.86 }, { em: 1, x: x - quanto * 0.3, curva: 'acelera' }];
/** Despenca do chao para o teto, que agora esta embaixo. */
const DESABA = (em: number, x: number, z: number, alto: number, fim: number): Chave[] => [{ em: 0, x, y: SALA, z, alto, giro: 0 }, { em: em - 0.1 }, { em, x: -0.42, y: fim, giro: Math.PI, curva: 'acelera' }, { em: em + 0.05, y: fim + 0.09, curva: 'bate' }, { em: em + 0.1, y: fim, curva: 'acelera' }];
export const TA_RODANDO: Cena = {
  id: 'ta-rodando', faixa: 44, baixo: true, musica: 'musica-rodando', texto: { cor: '#fff2c8', contorno: '#3a0a2a' },
  planos: [
    {
      dura: 2100, sons: [{ em: 250, som: 'gole' }, { em: 1150, som: 'copo' }],
      camadas: mundo([{ em: 0, x: -0.5, y: 0.16, z: 0.72 }, { em: 0.22, z: 0.66 }, { em: 0.5, x: 0.02, y: 0.03, z: -0.1 }, { em: 1, x: -0.1, y: 0.05, z: 0.18 }], [...BAR(), L(23, [{ em: 0, x: 1.15, y: SALA, z: 1.95, alto: 0.78 }], { pe }), C(14, [{ em: 0, x: -1.4, y: SALA, z: 1.9, alto: 0.6 }], { pe }), L(22, [{ em: 0, x: 0.02, y: SALA, z: 1.8, alto: 0.5 }], { pe }),
        SOMBRA(-0.55, 1.5, 0.11, SALA), SOMBRA(0.55, 1.5, 0.11, SALA), V(7, [{ em: 0, x: -0.55, y: SALA, z: 1.5, alto: 0.78 }], { pe, quando: [0, 0.5] }), V(8, [{ em: 0.5, x: -0.55, y: SALA, z: 1.5, alto: 0.78 }], { pe, quando: [0.5, 1] }),
        ELA('parada', [{ em: 0, x: 0.55, y: SALA, z: 1.5, alto: 0.7 }], { vira: true, balanca: { quanto: 0.006, ritmo: 0.004 } })]),
      nome: VELHA, falaEm: 1100, texto: 'TÔ ÓTIMA.', textoEm: { tam: 34 },
    },
    {
      // O bar vira navio. So ela fica reta.
      dura: 2700, tremor: [0, 5], sons: [{ em: 150, som: 'cadeiras' }, { em: 700, som: 'derrapa' }, { em: 1500, som: 'copos' }, { em: 1900, som: 'derrapa' }],
      camadas: mundo(VIRA(NAVIO), [...BAR(), L(23, DESLIZA(1.05, 0.5, 1.95, 0.78), { pe }), C(14, DESLIZA(-0.95, 0.35, 1.9, 0.6), { pe }), L(22, DESLIZA(0.1, 0.7, 1.75, 0.5), { pe }), C(9, DESLIZA(0.35, 1.1, 1.4, 0.24), { pe }), C(9, DESLIZA(-0.2, 1.3, 1.2, 0.24), { pe }), C(15, DESLIZA(0.75, 1.5, 1.3, 0.34), { pe }),
        ELA('apanha', DESLIZA(0.55, 0.42, 1.5, 0.7), { vira: true, quadro: 0, sacode: 0.006 }), FIRME(8, NAVIO, -0.5, 1.45, 0.8)]),
      texto: '"SEGURA NA MESA!"', falaEm: 500, textoEm: { tam: 24 },
    },
    {
      // Corre ladeira acima no mesmo lugar. O cachorro passa sentado.
      dura: 2000, sons: [{ em: 0, som: 'passinhos' }, { em: 700, som: 'derrapa' }, { em: 1000, som: 'passinhos' }],
      camadas: mundo([{ em: 0, x: 0.05, y: 0.1, z: 0.1, giro: 0.4 }, { em: 0.45, x: 0.15, z: 0.4, giro: 0.5 }, { em: 1, x: -0.1, y: 0.16, z: 0.55, giro: 0.4 }], [...BAR(), L(23, [{ em: 0, x: -0.7, y: SALA, z: 1.95, alto: 0.78 }], { pe }), C(9, [{ em: 0, x: 1.4, y: SALA, z: 1.8, alto: 0.24 }, { em: 0.5, x: -1.6, curva: 'reta' }], { pe }), C(11, [{ em: 0.2, x: 1.6, y: SALA, z: 1.75, alto: 0.34 }, { em: 0.75, x: -1.6, curva: 'reta' }], { pe, quando: [0.2, 0.75] }),
        ...CORRE([{ em: 0, x: 0.1, y: SALA, z: 1.5, alto: 0.7 }, { em: 0.5, x: 0.2 }, { em: 1, x: 0 }], [0, 1], 24, { sacode: 0.004 }),
        C(15, [{ em: 0.35, x: 1.5, y: SALA + 0.03, z: 1.3, alto: 0.4 }, { em: 0.95, x: -1.5, curva: 'reta' }], { pe, quando: [0.35, 0.95] })]),
    },
    {
      // De ponta-cabeca: a mesa, a vitrola e o balcao caem em cima da outra, um por vez.
      dura: 4000, tremor: [2, 3], congela: { em: 3120, dura: 220 }, sons: [{ em: 0, som: 'vento' }, { em: 1200, som: 'queda' }, { em: 1920, som: 'pancada' }, { em: 1940, som: 'cadeiras' }, { em: 2520, som: 'pancada' }, { em: 2540, som: 'quebra' }, { em: 3120, som: 'explode' }],
      camadas: mundo(VIRA(TOMBO), [...BAR(), ELA('apanha', [{ em: 0, x: 0.5, y: SALA, z: 1.5, alto: 0.7 }, { em: 0.08 }, { em: 0.3, x: -0.42, y: -SALA, giro: Math.PI, curva: 'acelera' }], { quadro: 0, sacode: 0.005, quando: [0, 0.48] }), poeira(0.3, -0.42, -SALA, 1.45, 0.4, Math.PI),
        { esmagada: 0, pe, quando: [0.48, 0.63], chaves: [{ em: 0.48, x: -0.42, y: -SALA, z: 1.48, alto: 0.3, giro: Math.PI }] }, { esmagada: 1, pe, quando: [0.63, 1], chaves: [{ em: 0.63, x: -0.42, y: -SALA, z: 1.48, alto: 0.3, giro: Math.PI }] },
        L(22, DESABA(0.48, -0.3, 1.52, 0.52, -SALA + 0.14), { pe }), C(14, DESABA(0.63, -0.9, 1.54, 0.6, -SALA + 0.34), { pe }), L(23, DESABA(0.78, 0.1, 1.44, 0.86, -SALA + 0.2), { pe }),
        estouro(0.48, -0.42, -SALA + 0.2, 1.4, 0.6), estouro(0.63, -0.42, -SALA + 0.28, 1.4, 0.75), estouro(0.78, -0.42, -SALA + 0.3, 1.3, 1.2), poeira(0.78, -0.8, -SALA, 1.35, 0.6, Math.PI), poeira(0.78, 0, -SALA, 1.35, 0.6, Math.PI),
        PA('PÁ!', 0.48, -0.98, -0.3, 1.3, 0.22, Math.PI - 0.15), PA('PÁ!', 0.63, -1, -0.24, 1.3, 0.27, Math.PI + 0.12), PA('PÁÁÁ!', 0.78, -0.42, 0.2, 1.2, 0.34, Math.PI),
        FIRME(8, TOMBO, -0.5, 1.45, 0.8, [0, 0.36]), FIRME(7, TOMBO, -0.5, 1.45, 0.8, [0.36, 1])]),
    },
    {
      // O bar desvira e joga a outra pela porta, com porta e tudo.
      dura: 1300, tremor: [3, 6], sons: [{ em: 0, som: 'vento' }, { em: 350, som: 'arremesso' }, { em: 900, som: 'quebra' }],
      camadas: mundo(VIRA(VOLTA), [...BAR(), L(23, [{ em: 0, x: -0.42, y: -SALA + 0.2, z: 1.7, alto: 0.86, giro: Math.PI }, { em: 0.7, x: 1.1, y: SALA, giro: Math.PI * 2, curva: 'acelera' }], { pe }), L(22, [{ em: 0, x: -0.42, y: -SALA + 0.14, z: 1.52, alto: 0.52, giro: Math.PI }, { em: 0.75, x: 0.1, y: SALA, giro: Math.PI * 2 - 0.5, curva: 'acelera' }], { pe }), C(14, [{ em: 0, x: -0.6, y: -SALA + 0.3, z: 1.9, alto: 0.6, giro: Math.PI }, { em: 0.7, x: -1.3, y: SALA, giro: Math.PI * 2 + 0.2, curva: 'acelera' }], { pe }),
        VOA(3, [{ em: 0, x: -0.42, y: -0.4, z: 1.4, alto: 0.6, giro: Math.PI }, { em: 0.4, x: 0.2, y: -0.1, giro: 5 }, { em: 0.85, x: 2.4, y: 0.1, giro: 11, curva: 'acelera' }]), L(8, [{ em: 0.45, x: 1.2, y: 0, z: 1.35, alto: 0.9 }, { em: 0.9, x: 2.7, y: -0.4, giro: 3, curva: 'reta' }], { quando: [0.45, 0.9] }),
        FIRME(7, VOLTA, -0.5, 1.45, 0.8)]),
    },
    {
      dura: 2000, sons: [{ em: 100, som: 'queda' }, { em: 500, som: 'tique' }],
      camadas: mundo([{ em: 0, x: 0.15, y: 0.02, z: -0.1 }, { em: 0.2, x: 0 }, { em: 1, x: -0.3, y: 0.1, z: 0.5 }], [...BAR(), L(23, [{ em: 0, x: 1.1, y: SALA, z: 1.95, alto: 0.78, giro: 0.12 }], { pe }), C(14, [{ em: 0, x: -1.3, y: SALA, z: 1.9, alto: 0.6, giro: 0.2 }], { pe }), L(22, [{ em: 0, x: 0.12, y: SALA, z: 1.75, alto: 0.5, giro: -0.5 }], { pe }), C(9, [{ em: 0, x: 0.45, y: SALA - 0.02, z: 1.4, alto: 0.24, giro: 1.5 }]), SOMBRA(-0.5, 1.45, 0.11, SALA),
        V(8, [{ em: 0, x: -0.5, y: SALA, z: 1.45, alto: 0.8 }], { pe }), C(15, [{ em: 0, x: 1.4, y: SALA, z: 1.35, alto: 0.36 }, { em: 0.35, x: 0.62 }], { pe })]),
      nome: VELHA, falaEm: 400, texto: 'QUEM MEXEU NO CHÃO?', textoEm: { tam: 28 },
    },
  ],
};

// ---------------------------------------------------------------- ALGUEM TEM FOGO?

const CEU = (...altura: [em: number, altura: number][]): Ator => ({ imagem: 'pepe/ceu', junto: true, cobre: true, chaves: altura.map(([em, a]) => ({ em, x: 0, y: -36 + a * 66, z: 30, alto: 104 })) });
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
const nuvem = (x: number, y: number, z: number, alto: number, anda = 0.12, vira = false): Ator => ({ peca: ['metrao', 6], vira, chaves: [{ em: 0, x, y, z, alto }, { em: 1, x: x + anda, curva: 'reta' }] });
const ESTRELAS: Mundo['campos'] = [{ quantos: 130, cor: 0xffffff, tam: 0.008, z: [2, 6], alfa: 0.9 }];
/** Banquinho em cima de banquinho: ela pula, o proximo entra deslizando por baixo, um de cada lado. */
const DEGRAU = 0.62;
const DEGRAUS = 12;
const SOBE = (de: number, ate: number) => Array.from({ length: DEGRAUS }, (_, i) => [de + ((ate - de) * i) / DEGRAUS, (ate - de) / DEGRAUS] as const);
const TORRE = (de: number, ate: number): Ator[] => SOBE(de, ate).map(([em, dura], i) => L(21, [{ em, x: i % 2 ? 1.3 : -1.3, y: CHAO - i * DEGRAU, z: 1.5, alto: DEGRAU * 1.22 }, { em: em + dura * 0.4, x: 0, curva: 'bate' }], { pe, quando: [em, 1] }));
const PULA = (de: number, ate: number): Chave[] => SOBE(de, ate).flatMap(([em, dura], i): Chave[] => [{ em: em + dura * 0.05 }, { em: em + dura * 0.32, y: CHAO - (i + 1) * DEGRAU - 0.1, curva: 'bate' }, { em: em + dura * 0.5, y: CHAO - (i + 1) * DEGRAU, curva: 'acelera' }, { em: em + dura }]);
const SOL = (n: number, chaves: Chave[], quando: [number, number] = [0, 1], mais: Partial<Ator> = {}): Ator => L(n, chaves, { quando, ...mais });
/** Fumaca que varre a rua, em varias distancias, colada na camera. */
const BAFORADA = (forte = 1): Ator[] => [[-1.5, 0.1, 1.9, 1.7], [-0.85, 0.22, 1.7, 1.2], [-1.35, -0.25, 1.45, 1.2], [-1.05, 0.3, 1.1, 0.8]].map(([x, y, z, alto], i): Ator => ({ peca: ['vlugar', 11], junto: true, vira: i % 2 > 0, balanca: { quanto: 0.05, ritmo: 0.009 + i * 0.002, giro: 0.08 }, chaves: [{ em: 0, x: x - 0.9, y, z, alto: alto * forte }, { em: 0.12, x, curva: 'bate' }] }));
export const TEM_FOGO: Cena = {
  id: 'tem-fogo', faixa: 44, baixo: true, musica: 'musica-fogo', texto: { cor: '#fff2c8', contorno: '#4a1a0a' },
  planos: [
    {
      // O isqueiro falha tres vezes. Ela olha para cima e tem uma ideia.
      dura: 2700, sons: [{ em: 250, som: 'tique' }, { em: 700, som: 'tique' }, { em: 1150, som: 'tique' }, { em: 1900, som: 'plim' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.04, z: 0.18 }, { em: 0.62, x: 0.02, z: 0.1 }, { em: 0.76, x: 0.12, y: -0.08, z: -0.1, curva: 'bate' }, { em: 1, x: 0.14, y: -0.1 }], [CEU([0, 0]), SOL(17, [{ em: 0, x: 1.5, y: -1.2, z: 4.6, alto: 1.1 }], [0, 1], { balanca: { quanto: 0.02, ritmo: 0.002, giro: 0.08 } }), ...RUA(), nuvem(-1.4, -0.9, 3.4, 0.8),
        SOMBRA(0.72, 1.7), ELA('parada', [{ em: 0, x: 0.72, y: CHAO, z: 1.7, alto: 0.66 }], { vira: true, balanca: { quanto: 0.005, ritmo: 0.004 } }),
        V(10, [{ em: 0, x: -0.3, y: 0.46, z: 1, alto: 0.92 }], { pe, quando: [0, 0.68] }), V(15, [{ em: 0.68, x: -0.3, y: 0.46, z: 1, alto: 0.92 }], { pe, quando: [0.68, 1] })]),
      nome: VELHA, falaEm: 1200, texto: 'ALGUÉM TEM FOGO?', textoEm: { tam: 30 },
    },
    {
      // O banquinho cresce, cresce, cresce. A camera sobe junto.
      dura: 3300, sons: [{ em: 0, som: 'solta' }, { em: 500, som: 'rola' }, { em: 1300, som: 'rola' }, { em: 1700, som: 'vento' }, { em: 2100, som: 'rola' }],
      camadas: mundo([{ em: 0, x: 0.3, y: 0, z: 0.1 }, { em: 0.1, x: 0.2, y: -0.1 }, { em: 0.92, x: 0.02, y: CHAO - 0.45 - DEGRAUS * DEGRAU, z: -0.35, curva: 'reta' }, { em: 1, z: -0.2 }], [CEU([0, 0], [0.12, 0], [0.92, 0.9]), ...RUA(), ELA('parada', [{ em: 0, x: 0.95, y: CHAO, z: 1.8, alto: 0.66 }], { vira: true }), ...TORRE(0.1, 0.92),
        nuvem(-1.5, -2.6, 2.4, 1.1, 0.3), nuvem(1.6, -3.6, 2.2, 1.1, -0.3, true), nuvem(-1.3, -4.7, 1.9, 1, 0.3), nuvem(1.4, -5.8, 2.6, 1.3, -0.3), nuvem(-0.6, -5.2, 1.2, 0.5, 0.2),
        { peca: ['metrao2', 11], chaves: [{ em: 0.42, x: 2.2, y: -4.4, z: 1.7, alto: 0.6 }, { em: 0.75, x: -2, curva: 'reta' }], quando: [0.42, 0.75] }, { peca: ['metrao', 9], chaves: [{ em: 0.2, x: -1.8, y: -1.9, z: 1.7, alto: 0.4 }, { em: 0.5, x: 1.8, y: -2.6, curva: 'reta' }], quando: [0.2, 0.5] },
        V(8, [{ em: 0, x: 0, y: CHAO, z: 1.48, alto: 0.72 }, { em: 0.1 }, ...PULA(0.1, 0.92)], { pe })]),
    },
    {
      // Acende no sol. O sol engasga e apaga.
      dura: 3400, tremor: [0, 3], silencio: [2300, 500], sons: [{ em: 300, som: 'solta' }, { em: 900, som: 'fogo' }, { em: 1350, som: 'tosse' }, { em: 1850, som: 'tosse' }, { em: 2250, som: 'puf' }],
      camadas: mundo([{ em: 0, x: -0.3, y: 0.04, z: -0.3 }, { em: 0.14, x: -0.25 }, { em: 0.34, x: 0.2, y: -0.02, z: 0.45 }, { em: 0.62, z: 0.55 }, { em: 0.7, x: 0.1, y: 0, z: 0 , curva: 'bate' }, { em: 1, z: 0.1 }], [CEU([0, 0.97], [0.66, 0.97], [0.7, 1]),
        { luz: 0xffa030, chaves: [{ em: 0, x: 0.75, y: -0.1, z: 2.2, alto: 3 }, { em: 0.62 }, { em: 0.68, alto: 0.4, alfa: 0, curva: 'bate' }], quando: [0, 0.68] },
        ...([[17, 0, 0.38], [18, 0.38, 0.66], [19, 0.66, 1]] as const).map(([n, a, b]) => SOL(n, [{ em: 0, x: 0.68, y: -0.08, z: 2, alto: 1.35 }], [a, b], n === 18 ? { sacode: 0.03 } : { balanca: { quanto: 0.01, ritmo: 0.002, giro: 0.04 } })),
        L(21, [{ em: 0, x: -1.35, y: 1.36, z: 1.52, alto: 0.95 }, { em: 0.14 }, { em: 0.28, x: -0.44, curva: 'bate' }], { pe }), V(11, [{ em: 0, x: -1.08, y: 0.58, z: 1.5, alto: 0.98 }, { em: 0.14 }, { em: 0.28, x: -0.17, curva: 'bate' }], { pe }),
        { luz: 0xff7a20, chaves: [{ em: 0.28, x: 0.16, y: 0, z: 1.45, alto: 0.05 }, { em: 0.4, alto: 0.3 }], quando: [0.28, 1] }], { campos: ESTRELAS }),
      texto: '"COF! COF! COF!"', falaEm: 1300, textoEm: { tam: 24, y: 0.16 },
    },
    {
      // A cidade no escuro.
      dura: 1400, sons: [{ em: 100, som: 'apaga' }],
      camadas: mundo([{ em: 0, x: 1.1, y: -1.2, z: 1.6 }, { em: 0.12 }, { em: 0.5, x: 0, y: 0, z: 0 }, { em: 1, z: 0.12 }], [CEU([0, 0.97]), ...RUA(true), SOL(19, [{ em: 0, x: 1.2, y: -1.3, z: 4.6, alto: 1.1 }]), SOMBRA(0.1, 1.5), ELA('apanha', [{ em: 0, x: 0.1, y: CHAO, z: 1.5, alto: 0.68 }], { quadro: 0, sacode: 0.005 }), { peca: ['metrao2', 13], pe, chaves: [{ em: 0, x: -0.95, y: CHAO + 0.05, z: 1.6, alto: 1.4 }] }]),
      texto: '"NÃO PAGARAM A LUZ?"', falaEm: 600, textoEm: { tam: 24 },
    },
    {
      // Uma tragada so. O cigarro vira cinza inteiro. Silencio.
      dura: 1900, silencio: [900, 950], sons: [{ em: 50, som: 'inspira' }],
      camadas: mundo([{ em: 0, x: -0.12, z: -0.1 }, { em: 0.45, x: 0, z: 0.16, curva: 'acelera' }, { em: 1, z: 0.3 }], [CEU([0, 0.97]), ...RUA(true), V(3, [{ em: 0, x: 0, y: 0.45, z: 1, alto: 0.86 }], { pe, quando: [0, 0.12] }), V(12, [{ em: 0.12, x: 0, y: 0.45, z: 1, alto: 0.84 }, { em: 0.45, alto: 0.98 }, { em: 0.94 }, { em: 1, alto: 0.9 }], { pe, quando: [0.12, 1], sacode: 0.005 }), { luz: 0xff7a20, chaves: [{ em: 0.12, x: 0.2, y: 0.22, z: 0.98, alto: 0.12 }, { em: 0.3, x: 0.22, y: 0.3, alto: 0.3 }, { em: 0.45, alto: 0.05, alfa: 0 }], quando: [0.12, 0.45] }]),
    },
    {
      // A baforada leva a outra pela rua: poste, varal, caixa d'agua.
      dura: 3500, tremor: [8, 14], borrao: true, sons: [{ em: 0, som: 'baforada' }, { em: 30, som: 'vento' }, { em: 950, som: 'pancada' }, { em: 1750, som: 'pancada' }, { em: 1770, som: 'solta' }, { em: 2560, som: 'quebra' }, { em: 2580, som: 'agua' }],
      camadas: mundo([{ em: 0, x: -0.2, y: 0, z: 0 }, { em: 0.1, x: 0.4 }, { em: 1, x: 9.4, z: 0.1, curva: 'reta' }], [CEU([0, 0.97]), ...RUA(true, true),
        V(13, [{ em: 0, x: -0.45, y: 0.47, z: 1, alto: 0.9 }], { pe }),
        L(25, [{ em: 0, x: 2.9, y: CHAO + 0.04, z: 1.65, alto: 1.2 }, { em: 0.27 }, { em: 0.32, giro: 0.7, curva: 'bate' }], { pe }), L(9, [{ em: 0, x: 5.1, y: CHAO + 0.04, z: 1.62, alto: 1.15 }, { em: 0.5 }, { em: 0.56, giro: 0.4, curva: 'bate' }], { pe }), L(24, [{ em: 0, x: 7.35, y: CHAO + 0.06, z: 1.7, alto: 1.35 }], { pe }),
        VOA(3, [{ em: 0, x: 0.45, y: 0.05, z: 1.55, alto: 0.62 }, { em: 0.27, x: 2.75, y: -0.12, giro: 1.2, curva: 'reta' }, { em: 0.5, x: 5, y: 0, giro: 5.5, curva: 'reta' }, { em: 0.73, x: 7.2, y: -0.2, giro: 10, curva: 'reta' }, { em: 1, x: 9.9, y: -0.05, giro: 16, curva: 'reta' }]),
        estouro(0.27, 2.85, -0.12, 1.5, 0.8), estouro(0.5, 5.1, 0, 1.5, 0.8), estouro(0.73, 7.3, -0.2, 1.5, 0.9), PA('PÁ!', 0.27, 2.9, -0.5, 1.45, 0.2), PA('PÉIM!', 0.5, 5.1, -0.48, 1.45, 0.2), PA('CHUÁ!', 0.73, 7.2, -0.54, 1.45, 0.2), ...BAFORADA()], { campos: [{ quantos: 90, cor: 0xe8dcff, tam: 0.006, z: [0.4, 3], anda: [4, 0], alfa: 0.7 }] }),
    },
    {
      // A parede no fim da rua.
      dura: 1500, fundo: 0x141650, tremor: [22, 0], congela: { em: 250, dura: 200 }, sons: [{ em: 240, som: 'explode' }, { em: 1050, som: 'desgosto' }],
      camadas: mundo([{ em: 0, z: -0.1, giro: -0.12 }, { em: 0.17, z: 0.35, giro: 0.05, curva: 'bate' }, { em: 0.45, z: 0.1, giro: 0 }, { em: 1, y: 0.14, z: 0.3 }], [{ imagem: 'pepe/predios', pe, repete: 2, tinta: NOITE, chaves: [{ em: 0, x: 0.35, y: 1.6, z: 2, alto: 3.6 }] },
        VOA(2, [{ em: 0, x: 0, y: 0.1, z: 0.5, alto: 0.4, giro: -1 }, { em: 0.16, x: 0, y: -0.02, z: 1.7, alto: 0.9, giro: 0, curva: 'acelera' }, { em: 0.4 }, { em: 1, y: 0.62, giro: 0.2, curva: 'acelera' }]), estouro(0.17, 0, 0, 1.6, 1.7), poeira(0.17, -0.5, 0.45, 1.5, 0.7), poeira(0.17, 0.5, 0.45, 1.5, 0.7)]),
      texto: 'POU!', falaEm: 250, textoEm: { tam: 84, y: 0.2 },
    },
    {
      // O sol acende ofendido. Ela bate a cinza na cabeca da outra.
      dura: 2900, sons: [{ em: 150, som: 'fogo' }, { em: 1250, som: 'tapinha' }, { em: 1550, som: 'tapinha' }],
      camadas: mundo([{ em: 0, x: 0.3, y: -0.3, z: 0.1 }, { em: 0.35, x: 0.02, y: 0, z: -0.05 }, { em: 0.62, x: 0.16, z: 0.3 }, { em: 1, z: 0.36 }], [CEU([0, 0.6], [0.2, 0.1], [1, 0]), SOL(20, [{ em: 0, x: 1.75, y: 0.6, z: 4.6, alto: 1.5 }, { em: 0.2, y: -1.25, curva: 'bate' }], [0, 1], { balanca: { quanto: 0.02, ritmo: 0.003, giro: 0.05 } }), ...RUA(), { imagem: 'augusto/sombra', tinta: 0x101028, chaves: [{ em: 0, x: -1.42, y: CHAO, z: 1.36, alto: 0.1 }, { em: 0.35, x: 0 }] }, SUSTO(3, [{ em: 0, x: 0.36, y: CHAO + 0.24, z: 1.3, alto: 0.68 }], { pe, sacode: 0.003 }), { peca: ['puxa', 2], pe, tinta: 0xb0a8c0, chaves: [{ em: 0, x: 0.36, y: CHAO + 0.1, z: 1.24, alto: 0.3 }] },
        { imagem: 'velha/cinza', pe, chaves: [{ em: 0, x: -1.4, y: CHAO + 0.02, z: 1.33, alto: 0.98 }, { em: 0.35, x: 0.02 }, { em: 0.42 }, { em: 0.45, y: CHAO + 0.05 }, { em: 0.48, y: CHAO + 0.02 }, { em: 0.53 }, { em: 0.56, y: CHAO + 0.05 }, { em: 0.59, y: CHAO + 0.02 }] }], { campos: [{ quantos: 26, cor: 0xb8b0c0, tam: 0.008, z: [0.8, 2], anda: [0.02, 0.2], alfa: 0.7 }] }),
      nome: VELHA, falaEm: 1700, texto: 'BRIGADA, VIU.', textoEm: { tam: 32 },
    },
  ],
};

// ---------------------------------------------------------------- SO MAIS UMA PARTIDA

const QUARTO = (x = 0.35): Ator[] => [{ imagem: 'velha/quarto', repete: 1, chaves: [{ em: 0, x, y: 0, z: 2.6, alto: 2.45 }] }];
/** Nevoa em faixas, cada uma na sua distancia, andando para lados diferentes. */
const NEVOA = (alfa = 0.5, corre = true): Ator[] => ([[3, 0.75, 0.9, 0.5], [1.9, 0.56, 0.5, -0.6], [0.85, 0.42, 0.2, 0.5]] as const).map(([z, y, alto, anda], i): Ator => ({ imagem: 'palco/fumaca', pe, repete: 1, semFim: corre, tinta: 0x9a96e0, balanca: { quanto: 0.012, ritmo: 0.0015 + i * 0.0006 }, chaves: [{ em: 0, x: 0, y, z, alto, alfa: alfa * (1 - i * 0.18) }, { em: 1, x: anda, curva: 'reta' }] }));
const LUA = (x = 1.7, y = -1.98, alto = 1.45): Ator => L(3, [{ em: 0, x, y, z: 6, alto }], { junto: true });
const MATA = (nevoa = 0.5): Ator[] => [
  { imagem: 'velha/mata', pe, repete: 1, semFim: true, chaves: [{ em: 0, x: 0.4, y: 0.72, z: 5, alto: 2.05 }] },
  ...[3.3, 2.7, 2.2, 1.75, 1.4, 1.1, 0.85].map((z, i): Ator => { const alto = 0.34 + z * 0.1; return { imagem: 'velha/chao', repete: 1, semFim: true, tinta: i < 3 ? 0xb0a8e0 : 0xffffff, chaves: [{ em: 0, x: i * 0.9, y: CHAO + alto / 2 - 0.03, z, alto }] }; }),
  ...NEVOA(nevoa),
];
const ARVORE = (n: 0 | 1, x: number, z: number, alto = 1.5, vira = false, treme = 0): Ator => L(n, [{ em: 0, x, y: CHAO + 0.06, z, alto }, ...(treme ? [{ em: treme }, { em: treme + 0.04, giro: 0.14, curva: 'bate' as const }, { em: treme + 0.09, giro: -0.08 }, { em: treme + 0.14, giro: 0 }] : [])], { pe, vira, tinta: z > 2.4 ? 0xa8a4dc : 0xffffff });
const ARMARIO = (n: number, x: number, z: number, alto: number, quando: [number, number] = [0, 1], mais: Partial<Ator> = {}): Ator => L(n, [{ em: 0, x, y: CHAO + 0.02, z, alto }], { pe, quando, tinta: n === 6 || n === 7 ? MARROM : 0xffffff, ...mais });
/** Galhos quase pretos colados na camera, para dar fundura. */
const FRENTE = (abre = 1): Ator[] => [L(0, [{ em: 0, x: -0.86 * abre, y: 0.62, z: 0.72, alto: 1.15 }], { pe, tinta: 0x120c26 }), L(0, [{ em: 0, x: 0.9 * abre, y: 0.66, z: 0.66, alto: 1.15 }], { pe, vira: true, tinta: 0x120c26 })];
/** Armario velho no mesmo marrom do armario do bicho. */
const MARROM = 0xeeff88;
/** Arvore que vem de longe e passa do lado da camera. */
const PASSA = (n: 0 | 1, lado: number, z: number): Ator => L(n, [{ em: 0, x: lado * (0.95 + (z % 0.7) * 0.5), y: CHAO + 0.06, z, alto: 1.6 }, { em: 1, z: z - 5, curva: 'reta' }], { pe, vira: lado > 0 });
const FAGULHA: Mundo['campos'] = [{ quantos: 34, cor: 0xff9a4a, tam: 0.006, z: [0.6, 3], anda: [0.06, -0.16], alfa: 0.9 }];
const COF = (em: number, x: number, y: number, alto: number): Ator => ({ recado: { texto: 'COF!', cor: '#e8dcff', meio: true }, quando: [em, em + 0.1], chaves: [{ em, x, y, z: 1.3, alto: alto * 0.6 }, { em: em + 0.03, alto, curva: 'bate' }] });
const garrafa = (em: number, x: number, y: number, z: number): Ator[] => [C(9, [{ em: em - 0.12, x: x * 0.2, y: -0.2, z: 2, alto: 0.3 }, { em, x, y, z, alto: 0.3, giro: 5, curva: 'reta' }], { quando: [em - 0.12, em] }), C(10, [{ em, x, y, z, alto: 0.25 }, { em: em + 0.05, alto: 0.55, curva: 'bate' }, { em: em + 0.13, alto: 0.6, alfa: 0 }], { quando: [em, em + 0.13] })];
export const MAIS_UMA: Cena = {
  id: 'mais-uma', faixa: 44, baixo: true, musica: 'musica-partida', texto: { cor: '#efe6ff', contorno: '#1a1040' },
  planos: [
    {
      dura: 2300, sons: [{ em: 0, som: 'tique' }, { em: 500, som: 'tique' }, { em: 1000, som: 'tique' }],
      camadas: mundo([{ em: 0, x: 1.15, y: -0.44, z: 1.2 }, { em: 0.18 }, { em: 0.5, x: 0.3, y: -0.04, z: 0 }, { em: 1, x: 0.1, y: 0.04, z: 0.5 }], [...QUARTO(-1.25), { luz: 0x40d8ff, chaves: [{ em: 0, x: 0.3, y: 0.05, z: 1.7, alto: 1.5, alfa: 0.7 }] }, L(15, [{ em: 0, x: 1.3, y: -0.5, z: 2.5, alto: 0.62 }]), V(0, [{ em: 0, x: 0, y: 0.5, z: 1.6, alto: 0.98 }], { pe }),
        C(12, [{ em: 0, x: 0.8, y: 0.56, z: 1.25, alto: 0.26 }], { pe }), C(9, [{ em: 0, x: -0.85, y: 0.6, z: 1.25, alto: 0.4 }], { pe }), C(9, [{ em: 0, x: -1.03, y: 0.62, z: 1.2, alto: 0.36 }], { pe })]),
      nome: VELHA, falaEm: 900, texto: 'SÓ MAIS UMA.', textoEm: { tam: 32 },
    },
    {
      // Solta fumaca na tela. Dois olhos acendem la dentro, e um braco de garrafa sai do monitor e puxa a outra.
      dura: 2500, tremor: [0, 8], sons: [{ em: 150, som: 'baforada' }, { em: 850, som: 'tunel' }, { em: 1200, som: 'arremesso' }, { em: 2150, som: 'puf' }],
      camadas: mundo([{ em: 0, x: 0, z: -0.15 }, { em: 0.32, x: 0.3, z: 0.05 }, { em: 0.7, x: 0.62, z: 0.1 }, { em: 1, x: 0.55, y: -0.07, z: 0.95, curva: 'acelera' }], [...QUARTO(), { luz: 0x40d8ff, chaves: [{ em: 0, x: 0.55, y: -0.05, z: 1.75, alto: 1.4 }, { em: 0.4 }, { em: 1, alto: 2.2 }] }, L(14, [{ em: 0, x: 0.55, y: 0.5, z: 1.6, alto: 1 }], { pe }),
        D(13, [{ em: 0.26, x: 0.55, y: -0.05, z: 1.59, alto: 0.1, alfa: 0 }, { em: 0.38, alto: 0.5, alfa: 1 }, { em: 0.86 }, { em: 1, alto: 0.66 }], { quando: [0.26, 1], sacode: 0.004 }), V(3, [{ em: 0, x: -0.45, y: 0.6, z: 1.35, alto: 1.05 }, { em: 0.6, x: -0.55 }], { pe }),
        ...[0, 1, 2].map((i) => L(11, [{ em: 0.04 + i * 0.05, x: 0, y: -0.02, z: 1.38, alto: 0.12 }, { em: 0.26 + i * 0.05, x: 0.55, y: -0.06, z: 1.58, alto: 0.4, alfa: 0.2 }], { quando: [0.04 + i * 0.05, 0.26 + i * 0.05] })),
        ELA('parada', [{ em: 0, x: 1.36, y: 0.62, z: 1.55, alto: 0.62 }], { vira: true, quando: [0, 0.46], balanca: { quanto: 0.004, ritmo: 0.004 } }), ELA('apanha', [{ em: 0.46, x: 1.36, y: 0.62, z: 1.55, alto: 0.62 }], { vira: true, quadro: 0, quando: [0.46, 0.62], sacode: 0.008 }),
        VOA(3, [{ em: 0.62, x: 1.35, y: 0.1, z: 1.52, alto: 0.6, giro: 0 }, { em: 0.88, x: 0.55, y: -0.07, z: 1.57, alto: 0.05, giro: -7, curva: 'acelera' }], { quando: [0.62, 0.88] }),
        D(15, [{ em: 0.4, x: 0.6, y: -0.05, z: 1.5, alto: 0.1 }, { em: 0.5, x: 0.92, y: 0.02, alto: 0.8, curva: 'bate' }, { em: 0.62, x: 0.96 }, { em: 0.88, x: 0.56, y: -0.07, alto: 0.05, curva: 'acelera' }], { quando: [0.4, 0.88] })]),
      texto: '"EU NEM SEI JOGAR ISSO!"', falaEm: 1150, textoEm: { tam: 24 },
    },
    {
      dura: 2700, fundo: 0x1b1458, lugar: 'BOTECO ABANDONADO', sons: [{ em: 0, som: 'queda' }, { em: 300, som: 'vento' }, { em: 1700, som: 'porta' }],
      camadas: mundo([{ em: 0, x: -0.6, y: -0.75, z: -0.9 }, { em: 0.14, y: -0.5 }, { em: 0.5, x: 0, y: -0.02, z: 0.1 }, { em: 1, x: 0.16, y: 0.02, z: 0.5 }], [...FRENTE(1.3), LUA(), ...MATA(), L(2, [{ em: 0, x: 0.95, y: CHAO + 0.06, z: 2.9, alto: 1.5 }], { pe }), L(9, [{ em: 0, x: -1.35, y: CHAO + 0.05, z: 2.5, alto: 0.9 }], { pe }), ARVORE(1, -2.6, 2.9, 1.9), ARVORE(0, 2.5, 2.3, 1.8), ARVORE(0, -1.25, 1.35, 1.35), ARVORE(1, 1.55, 1.3, 1.3, true),
        SOMBRA(0, 1.7), ELA('apanha', [{ em: 0, x: 0, y: -1.6, z: 1.7, alto: 0.6 }, { em: 0.1, y: CHAO, curva: 'acelera' }], { quadro: 0, sacode: 0.004 }),
        { luz: 0xff5a20, chaves: [{ em: 0.55, x: -0.7, y: 0.02, z: 2.6, alto: 0.05 }, { em: 0.65, alto: 0.16 }, { em: 1, x: -0.45, curva: 'reta' }], quando: [0.55, 1] }]),
      texto: '"ONDE É QUE EU TÔ?"', falaEm: 700, textoEm: { tam: 26 },
    },
    {
      // O gerador e uma chopeira. Aperta errado.
      dura: 2300, fundo: 0x1b1458, tremor: [0, 3], sons: [{ em: 200, som: 'chaleira' }, { em: 1400, som: 'explode' }, { em: 1420, som: 'balde' }],
      camadas: mundo([{ em: 0, x: 0.55, y: 0.02, z: 0.55 }, { em: 0.3, x: 0.1, z: 0.15 }, { em: 0.58, z: 0.3 }, { em: 0.64, x: -0.1, z: 0, curva: 'bate' }, { em: 1, x: -0.25, z: 0.35 }], [LUA(-1.8), ...MATA(0.4), ARVORE(0, -1.7, 2.5, 1.7), ARVORE(1, 1.7, 2.6, 1.8, true), ARMARIO(4, 0.28, 1.55, 0.82, [0, 0.61], { sacode: 0.006 }), ARMARIO(5, 0.28, 1.55, 0.92, [0.61, 1], { sacode: 0.01 }),
        SOMBRA(-0.4, 1.5), ELA('parada', [{ em: 0, x: -0.4, y: CHAO, z: 1.5, alto: 0.66 }], { quando: [0, 0.61] }), ELA('apanha', [{ em: 0.61, x: -0.4, y: CHAO, z: 1.5, alto: 0.66 }, { em: 0.7, x: -0.55, curva: 'bate' }], { quando: [0.61, 1] }), C(13, [{ em: 0.6, x: 0.1, y: 0.1, z: 1.44, alto: 0.1 }, { em: 0.66, x: -0.5, y: -0.08, alto: 0.42, curva: 'bate' }, { em: 1, y: -0.02 }], { quando: [0.6, 1] })]),
      texto: '"DEVE SER O GERADOR."', textoEm: { tam: 24 },
    },
    {
      // A brasa acende na nevoa. A cada tosse cresce um pedaco.
      dura: 2750, fundo: 0x1b1458, tremor: [0, 14], sons: [{ em: 100, som: 'grave' }, { em: 690, som: 'tosse' }, { em: 1290, som: 'tosse' }, { em: 1870, som: 'tosse' }],
      camadas: mundo([{ em: 0, z: 0.1, giro: -0.04 }, { em: 0.25, z: 0.5, giro: 0 }, { em: 0.46, z: 0.55, giro: 0.05 }, { em: 0.7, z: 0.6, giro: -0.05 }, { em: 0.78, y: -0.12, z: -0.05, giro: 0, curva: 'bate' }, { em: 1, y: -0.14, z: 0.05 }], [LUA(0, -1.95, 1.7), ...MATA(0.75), ARVORE(1, -1.8, 2.7, 1.9), ARVORE(1, 1.8, 2.7, 1.9, true), ARVORE(0, -1.15, 1.2, 1.3), ARVORE(0, 1.15, 1.2, 1.3, true),
        D(13, [{ em: 0, x: 0, y: CHAO, z: 2.4, alto: 0.8, alfa: 0 }, { em: 0.1, alfa: 1 }, { em: 0.24, z: 2 }], { pe, quando: [0, 0.25] }), V(4, [{ em: 0.25, x: 0, y: CHAO, z: 1.9, alto: 0.78 }, { em: 0.3, alto: 0.84, curva: 'bate' }], { pe, quando: [0.25, 0.47], sacode: 0.01 }), V(5, [{ em: 0.47, x: 0, y: CHAO, z: 1.9, alto: 0.82 }, { em: 0.52, alto: 1, curva: 'bate' }], { pe, quando: [0.47, 0.7], sacode: 0.014 }),
        L(11, [{ em: 0.66, x: 0, y: 0, z: 1.8, alto: 0.4, alfa: 0 }, { em: 0.71, alto: 1.7, alfa: 1, curva: 'bate' }, { em: 0.85, alto: 2.2, alfa: 0 }], { quando: [0.66, 0.85] }), D(0, [{ em: 0.7, x: 0, y: CHAO + 0.06, z: 1.85, alto: 0.9 }, { em: 0.78, alto: 1.5, curva: 'bate' }, { em: 1, alto: 1.56 }], { pe, quando: [0.7, 1], sacode: 0.016 }),
        COF(0.27, 0.4, -0.16, 0.12), COF(0.48, 0.46, -0.16, 0.16), COF(0.71, 0.62, -0.32, 0.23)], { campos: FAGULHA }),
    },
    {
      // A cara dele inteira na tela.
      dura: 750, fundo: 0x1b1458, tremor: [6, 14], sons: [{ em: 0, som: 'rugido' }],
      camadas: mundo([{ em: 0, z: 0 }, { em: 0.35, z: 0.55, giro: 0.05, curva: 'bate' }, { em: 1, z: 0.68, giro: -0.03 }], [LUA(0.6), ...MATA(0.7), { luz: 0xff7a20, chaves: [{ em: 0, x: 0, y: 0, z: 1.7, alto: 1.9, alfa: 0.7 }] }, D(8, [{ em: 0, x: 0, y: 0.02, z: 1.6, alto: 0.9 }, { em: 0.35, alto: 1.06, curva: 'bate' }], { sacode: 0.014 })], { campos: FAGULHA }),
    },
    {
      // Corre para a camera, com o bicho atras.
      dura: 1800, fundo: 0x1b1458, tremor: [6, 14], borrao: true, sons: [{ em: 300, som: 'pisao' }, { em: 610, som: 'quebra' }, { em: 850, som: 'pisao' }, { em: 1290, som: 'quebra' }, { em: 1450, som: 'pisao' }],
      camadas: mundo([{ em: 0, y: -0.02, giro: -0.03 }, { em: 0.5, x: 0.05, giro: 0.03 }, { em: 1, x: -0.03, giro: -0.02 }], [LUA(), ...MATA(0.45), ...Array.from({ length: 13 }, (_, i) => PASSA(i % 3 ? 0 : 1, i % 2 ? 1 : -1, 1.2 + i * 0.52)),
        D(1, [{ em: 0, x: 0.1, y: CHAO + 0.08, z: 3.6, alto: 1.7 }, { em: 0.5, x: -0.12, z: 2.6 }, { em: 1, x: 0.1, z: 1.75, curva: 'acelera' }], { pe, anima: { casas: [1, 2], ms: 210 }, balanca: { quanto: 0.03, ritmo: 0.015 } }), SUSTO(0, [{ em: 0, x: 0, y: CHAO + 0.02, z: 1.6, alto: 0.7 }, { em: 0.5, x: 0.12, z: 1.35 }, { em: 1, x: -0.05, z: 1.2 }], { pe, balanca: { quanto: 0.03, ritmo: 0.022, giro: 0.05 } }),
        ...garrafa(0.34, -0.55, -0.1, 0.9), ...garrafa(0.72, 0.6, -0.15, 0.85)], { campos: [{ quantos: 70, cor: 0xb8b0ff, tam: 0.005, z: [0.3, 3], anda: [0.2, -0.1], alfa: 0.7 }] }),
      texto: '"PEGA NA MÃO DE DEUS E VAAAI!"', falaEm: 200, textoEm: { tam: 22 },
    },
    {
      // De lado: ele da o bote por cima dela e a patada passa raspando.
      dura: 1250, fundo: 0x1b1458, tremor: [6, 12], borrao: true, sons: [{ em: 0, som: 'passinhos' }, { em: 250, som: 'rugido' }, { em: 800, som: 'arremesso' }],
      camadas: mundo([{ em: 0, x: 0, y: 0.02, z: 0.15, giro: 0.05 }, { em: 0.6, x: 2.4, z: 0.05, curva: 'reta' }, { em: 1, x: 4, z: 0.3, giro: -0.04, curva: 'reta' }], [LUA(1.1), ...MATA(0.5), ...[-0.6, 0.9, 2.3, 3.7, 5.2].map((x, i) => ARVORE(i % 2 ? 1 : 0, x, 2.3, 1.8, i % 2 > 0)), L(0, [{ em: 0, x: 1.75, y: 0.62, z: 0.75, alto: 1.2 }], { pe, tinta: 0x120c26 }),
        ...CORRE([{ em: 0, x: 0.45, y: CHAO, z: 1.5, alto: 0.62, giro: 0.24 }, { em: 0.6, x: 2.85, curva: 'reta' }, { em: 1, x: 4.7, curva: 'reta' }], [0, 1], 20, { balanca: { quanto: 0.025, ritmo: 0.03 } }), D(3, [{ em: 0, x: -1.5, y: CHAO + 0.06, z: 1.6, alto: 1.35 }, { em: 0.6, x: 2.05, y: CHAO - 0.05, curva: 'reta' }], { pe, quando: [0, 0.6] }), D(4, [{ em: 0.6, x: 2.05, y: CHAO + 0.06, z: 1.6, alto: 1.3 }, { em: 1, x: 3.75, curva: 'reta' }], { pe, quando: [0.6, 1], sacode: 0.012 })], { campos: [{ quantos: 60, cor: 0xb8b0ff, tam: 0.005, z: [0.3, 3], anda: [-3, 0], alfa: 0.7 }] }),
    },
    {
      // Armario vazio. Armario com nada. No terceiro...
      dura: 3600, fundo: 0x1b1458, congela: { em: 2920, dura: 200 }, silencio: [2300, 560], tremor: [0, 5], sons: [{ em: 0, som: 'passinhos' }, { em: 700, som: 'porta' }, { em: 1300, som: 'passinhos' }, { em: 2000, som: 'solta' }, { em: 2890, som: 'quebra' }, { em: 2920, som: 'pancada' }],
      camadas: mundo([{ em: 0, x: -0.3, z: 0 }, { em: 0.2, x: 0.5 }, { em: 0.32 }, { em: 0.5, x: 2.1 }, { em: 0.6 }, { em: 0.78, x: 3.35, z: 0.15 }, { em: 1, x: 3.2, z: 0.1 }], [LUA(1.2), ...MATA(0.4), ...[-1.4, 0.2, 1.55, 3, 4.7].map((x, i) => ARVORE(i % 2 ? 1 : 0, x, 2.6, 1.8, i % 2 > 0)),
        ARMARIO(6, 0.9, 1.75, 0.98, [0, 0.2]), ARMARIO(7, 0.9, 1.75, 0.98, [0.2, 1]), ARMARIO(6, 2.45, 1.75, 0.98), ARMARIO(6, 4, 1.75, 0.98, [0, 0.8], { sacode: 0.002 }), ARMARIO(7, 4, 1.75, 0.98, [0.8, 1], { sacode: 0.01 }),
        ...CORRE([{ em: 0, x: -0.7, y: CHAO, z: 1.55, alto: 0.66 }, { em: 0.18, x: 0.35, curva: 'reta' }], [0, 0.18], 6), ELA('apanha', [{ em: 0.18, x: 0.35, y: CHAO, z: 1.55, alto: 0.66 }], { quadro: 0, quando: [0.18, 0.32] }), ...CORRE([{ em: 0.32, x: 0.35, y: CHAO, z: 1.55, alto: 0.66 }, { em: 0.5, x: 1.85, curva: 'reta' }], [0.32, 0.5], 7), ELA('parada', [{ em: 0.5, x: 1.85, y: CHAO, z: 1.55, alto: 0.66 }], { quando: [0.5, 0.6] }), ...CORRE([{ em: 0.6, x: 1.85, y: CHAO, z: 1.55, alto: 0.66 }, { em: 0.78, x: 3.3, curva: 'reta' }], [0.6, 0.78], 7), ELA('parada', [{ em: 0.78, x: 3.3, y: CHAO, z: 1.55, alto: 0.66 }], { quando: [0.78, 0.81] }),
        D(15, [{ em: 0.79, x: 4.1, y: -0.26, z: 1.6, alto: 0.3 }, { em: 0.815, x: 3.62, alto: 1, curva: 'bate' }, { em: 1, x: 3.68 }], { vira: true, quando: [0.79, 1] }), L(8, [{ em: 0.8, x: 4, y: -0.1, z: 1.6, alto: 0.7 }, { em: 0.97, x: 3.7, y: -0.5, z: 0.35, giro: 4, curva: 'reta' }], { tinta: MARROM, quando: [0.8, 0.97] }),
        VOA(3, [{ em: 0.81, x: 3.25, y: 0, z: 1.5, alto: 0.6 }, { em: 0.98, x: 1.4, y: -0.35, giro: -6, curva: 'reta' }], { quando: [0.81, 1], vira: true }), estouro(0.81, 3.3, 0, 1.45, 1), PA('PÁ!', 0.81, 3.2, -0.3, 1.4, 0.3)]),
      texto: '"UFA. VAZIO."', falaEm: 1850, textoEm: { tam: 24 },
    },
    {
      // Quica em tres arvores.
      dura: 1500, fundo: 0x1b1458, tremor: [8, 3], sons: [{ em: 200, som: 'pancada' }, { em: 580, som: 'pancada' }, { em: 950, som: 'pancada' }, { em: 1250, som: 'queda' }],
      camadas: mundo([{ em: 0, x: 0.6, y: -0.08, z: 0.1, giro: 0.06 }, { em: 0.13, x: -0.35, z: 0.3, curva: 'reta' }, { em: 0.39, x: 0.35, y: -0.14, z: 0.35, giro: -0.07 }, { em: 0.63, x: 0, y: -0.04, z: 0.4, giro: 0.05 }, { em: 0.83, x: 0.2, y: 0.06, z: 0.3, giro: 0 }, { em: 1, z: 0.45 }], [LUA(1.2), ...MATA(0.4), ARVORE(0, 2.4, 2.8, 1.8), ARVORE(1, -0.95, 1.8, 1.5, false, 0.13), ARVORE(1, 0.95, 1.8, 1.5, true, 0.39), ARVORE(0, -0.15, 2, 1.5, false, 0.63),
        VOA(3, [{ em: 0, x: 1.8, y: -0.4, z: 1.5, alto: 0.5 }, { em: 0.13, x: -0.72, y: -0.15, giro: -3, curva: 'reta' }, { em: 0.39, x: 0.72, y: -0.3, giro: 3, curva: 'reta' }, { em: 0.63, x: -0.1, y: -0.1, giro: -4, curva: 'reta' }, { em: 0.83, x: 0.25, y: CHAO - 0.08, giro: -9, curva: 'acelera' }], { quando: [0, 0.83] }), { esmagada: 0, pe, quando: [0.83, 1], chaves: [{ em: 0.83, x: 0.25, y: CHAO + 0.01, z: 1.5, alto: 0.2 }, { em: 0.88, alto: 0.3, curva: 'bate' }] },
        estouro(0.13, -0.75, -0.15, 1.45, 0.6), estouro(0.39, 0.75, -0.3, 1.45, 0.6), estouro(0.63, -0.1, -0.1, 1.45, 0.6), PA('TUM!', 0.13, -0.6, -0.36, 1.4, 0.18), PA('TUM!', 0.39, 0.6, -0.42, 1.4, 0.18), PA('TUM!', 0.63, 0, -0.34, 1.4, 0.18), poeira(0.83, 0, CHAO + 0.02, 1.56, 0.32), poeira(0.83, 0.5, CHAO + 0.02, 1.56, 0.32)]),
    },
    {
      // Se esconde no armario. A brasa acende na fresta: ele ja estava la dentro.
      dura: 2500, fundo: 0x1b1458, silencio: [1000, 600], tremor: [0, 10], sons: [{ em: 100, som: 'passinhos' }, { em: 650, som: 'porta' }, { em: 1600, som: 'fogo' }, { em: 2080, som: 'quebra' }, { em: 2100, som: 'rugido' }],
      camadas: mundo([{ em: 0, x: -0.35, z: -0.05 }, { em: 0.28, x: 0, z: 0.1 }, { em: 0.82, x: 0.08, y: -0.08, z: 0.72 }, { em: 0.86, x: 0.05, y: -0.04, z: 0.2, curva: 'bate' }, { em: 1, z: 0.3 }], [...FRENTE(1.4), LUA(-1.6), ...MATA(0.45), ARVORE(1, -1.5, 2.3, 1.7), ARVORE(0, 1.6, 2.4, 1.7, true),
        ARMARIO(7, 0.1, 1.65, 1.04, [0, 0.3]), ARMARIO(6, 0.1, 1.65, 1.04, [0.3, 0.6]), D(14, [{ em: 0.6, x: 0.1, y: CHAO + 0.02, z: 1.65, alto: 1.04 }], { pe, quando: [0.6, 0.83], sacode: 0.005 }), D(5, [{ em: 0.83, x: 0.1, y: CHAO + 0.02, z: 1.65, alto: 1.04 }, { em: 0.88, alto: 1.2, curva: 'bate' }], { pe, quando: [0.83, 1], sacode: 0.014 }),
        ...CORRE([{ em: 0, x: -1.2, y: CHAO, z: 1.55, alto: 0.62 }, { em: 0.22, x: 0.08, curva: 'reta' }], [0, 0.22], 6), ELA('parada', [{ em: 0.22, x: 0.1, y: CHAO - 0.04, z: 1.62, alto: 0.62 }], { quando: [0.22, 0.3] }), SUSTO(0, [{ em: 0.83, x: 0.12, y: CHAO + 0.04, z: 1.5, alto: 0.4 }, { em: 0.9, alto: 0.56, curva: 'bate' }], { pe, quando: [0.83, 1], sacode: 0.012 })]),
      texto: '"AQUI ELE NÃO ME ACHA."', falaEm: 850, textoEm: { tam: 24 },
    },
    {
      // Coqueteleira.
      dura: 1700, fundo: 0x1b1458, tremor: [10, 16], sons: [{ em: 0, som: 'maraca' }, { em: 330, som: 'pancada' }, { em: 650, som: 'maraca' }, { em: 1000, som: 'pancada' }, { em: 1300, som: 'maraca' }],
      camadas: mundo([{ em: 0, y: -0.06, z: 0.1 }, { em: 0.5, y: -0.1, z: -0.05, giro: 0.04 }, { em: 1, y: -0.08, z: 0.2, giro: -0.04 }], [...FRENTE(1.05), LUA(1.4), ...MATA(0.4), ARVORE(1, -1.6, 2.4, 1.7), ARVORE(0, 1.7, 2.4, 1.7, true), D(6, [{ em: 0, x: 0, y: CHAO + 0.06, z: 1.6, alto: 1.32 }, ...Array.from({ length: 12 }, (_, i): Chave => ({ em: (i + 1) / 12, x: i === 11 ? 0 : i % 2 ? -0.1 : 0.1, y: CHAO + (i % 2 ? 0.06 : -0.06), giro: i === 11 ? 0 : i % 2 ? -0.17 : 0.17, curva: 'suave' }))], { pe, sacode: 0.008 }), PA('CHAC!', 0.05, -0.7, -0.3, 1.4, 0.17), PA('CHAC!', 0.35, 0.72, -0.34, 1.4, 0.19), PA('CHAC!', 0.65, -0.7, -0.26, 1.4, 0.21)]),
      texto: '"EU ENJOO FÁCIL!"', falaEm: 350, textoEm: { tam: 24 },
    },
    {
      // Copo, gole, careta.
      dura: 3000, fundo: 0x1b1458, sons: [{ em: 150, som: 'balde' }, { em: 1200, som: 'gole' }, { em: 1600, som: 'gole' }, { em: 2150, som: 'desgosto' }],
      camadas: mundo([{ em: 0, x: 0, y: -0.06, z: 0 }, { em: 0.38, x: 0.1, y: 0.02, z: 0.5, curva: 'acelera' }, { em: 0.4, x: 0, y: -0.06, z: 0 }, { em: 0.7, x: 0.08, y: -0.12, z: 0.4 }, { em: 0.72, x: 0, y: 0, z: 0.1 }, { em: 0.8, z: 0.4, curva: 'bate' }, { em: 1, z: 0.45 }], [LUA(1.4), ...MATA(0.4), ARVORE(1, -1.6, 2.4, 1.7), ARVORE(0, 1.7, 2.4, 1.7, true), D(7, [{ em: 0, x: 0, y: CHAO + 0.06, z: 1.6, alto: 1.32 }], { pe, quando: [0, 0.38] }), VOA(3, [{ em: 0.03, x: 0.16, y: -0.42, z: 1.58, alto: 0.2 }, { em: 0.2, x: 0.05, y: -0.02, alto: 0.36, giro: 4, curva: 'acelera' }, { em: 0.38, y: 0.04, giro: 5 }], { quando: [0.03, 0.38] }),
        D(9, [{ em: 0.38, x: 0, y: CHAO + 0.06, z: 1.6, alto: 1.32 }, { em: 0.7, giro: -0.1 }], { pe, quando: [0.38, 0.7] }), D(10, [{ em: 0.7, x: 0, y: CHAO + 0.06, z: 1.6, alto: 1.25 }, { em: 0.75, alto: 1.35, curva: 'bate' }], { pe, quando: [0.7, 1], sacode: 0.012 })]),
      nome: VELHA, falaEm: 2250, texto: 'TÁ QUENTE.', textoEm: { tam: 30 },
    },
    {
      // Cospe com fogo e tudo, por cima da floresta.
      dura: 1500, fundo: 0x1b1458, tremor: [12, 6], sons: [{ em: 50, som: 'bafo' }, { em: 80, som: 'explode' }, { em: 500, som: 'arremesso' }],
      camadas: mundo([{ em: 0, x: -0.1, z: 0.25 }, { em: 0.14, x: 0.05, z: -0.1, curva: 'bate' }, { em: 0.4, x: 0.5, y: -0.3, z: 0.1 }, { em: 1, x: 2.1, y: -1.75, z: 3.1 }], [L(3, [{ em: 0, x: 2.6, y: -1.98, z: 6, alto: 1.6 }]), ...MATA(0.4), ARVORE(1, -1.9, 2.4, 1.7), D(11, [{ em: 0, x: -0.45, y: CHAO + 0.06, z: 1.6, alto: 1.32 }], { pe, sacode: 0.01 }), { luz: 0xff7a20, chaves: [{ em: 0, x: 0.35, y: -0.05, z: 1.55, alto: 0.3 }, { em: 0.12, alto: 1.3, curva: 'bate' }, { em: 1, alto: 0.9 }] },
        VOA(3, [{ em: 0.05, x: 0.25, y: -0.05, z: 1.5, alto: 0.3 }, { em: 0.25, x: 0.9, y: -0.35, z: 1.8, alto: 0.6, giro: 3, curva: 'reta' }, { em: 1, x: 2.5, y: -1.95, z: 5.6, alto: 0.5, giro: 20, curva: 'reta' }], { quando: [0.05, 1] })], { campos: FAGULHA }),
    },
    {
      // A lua leva a pancada.
      dura: 1700, fundo: 0x0e0b34, tremor: [4, 24], congela: { em: 420, dura: 260 }, sons: [{ em: 0, som: 'vento' }, { em: 410, som: 'explode' }, { em: 420, som: 'pancada' }, { em: 1150, som: 'derrapa' }],
      camadas: mundo([{ em: 0, z: -0.2, giro: -0.15 }, { em: 0.24, z: 0.5, giro: 0, curva: 'acelera' }, { em: 0.32, z: -0.2, curva: 'bate' }, { em: 0.68, z: 0.35 }, { em: 1, y: 0.2, z: 0.2 }], [L(3, [{ em: 0, x: 0, y: -0.05, z: 2, alto: 1.75 }], { quando: [0, 0.25] }), L(12, [{ em: 0.25, x: 0, y: -0.05, z: 2, alto: 1.75 }], { quando: [0.25, 1] }),
        VOA(3, [{ em: 0, x: -0.4, y: 0.4, z: 0.6, alto: 0.4 }, { em: 0.25, x: 0, y: -0.05, z: 1.9, alto: 0.6, giro: 9, curva: 'acelera' }], { quando: [0, 0.25] }), VOA(2, [{ em: 0.25, x: 0, y: -0.05, z: 1.9, alto: 0.62 }, { em: 0.68 }, { em: 1, y: 1.2, curva: 'acelera' }], { quando: [0.25, 1] }), estouro(0.25, 0, -0.05, 1.8, 1.8)], { campos: ESTRELAS }),
      texto: 'POOOM!', falaEm: 420, textoEm: { tam: 96, y: 0.2 },
    },
    {
      // Cai no varal, ja com pregador. O bicho murcha com um soluco.
      dura: 3000, fundo: 0x1b1458, sons: [{ em: 250, som: 'solta' }, { em: 1050, som: 'puf' }, { em: 1500, som: 'desgosto' }],
      camadas: mundo([{ em: 0, x: 0.55, y: -0.3, z: 0.1 }, { em: 0.12, y: -0.02 }, { em: 0.28, x: 0.45, z: 0.2 }, { em: 0.42, x: -0.3, y: 0, z: 0.15 }, { em: 0.6, x: -0.4, z: 0.3 }, { em: 1, x: 0, z: 0.05 }], [L(12, [{ em: 0, x: -1.6, y: -1.98, z: 6, alto: 1.45 }]), ...MATA(0.45), ARVORE(1, -1.9, 2.6, 1.8), ARVORE(0, 2.1, 2.5, 1.8, true), L(9, [{ em: 0, x: 0.6, y: CHAO + 0.05, z: 1.75, alto: 1.25 }, { em: 0.09 }, { em: 0.13, y: CHAO + 0.09, curva: 'bate' }, { em: 0.2, y: CHAO + 0.05 }], { pe }),
        SUSTO(1, [{ em: 0, x: 0.6, y: -1.2, z: 1.7, alto: 0.6 }, { em: 0.09, y: 0.06, curva: 'acelera' }, { em: 0.13, y: 0.12, curva: 'bate' }, { em: 0.2, y: 0.06 }], { balanca: { quanto: 0, ritmo: 0.004, giro: 0.08 } }),
        D(12, [{ em: 0, x: -0.6, y: CHAO + 0.04, z: 1.6, alto: 1.2 }, { em: 0.35, alto: 0.8, curva: 'acelera' }], { pe, quando: [0, 0.36], sacode: 0.01 }), L(11, [{ em: 0.33, x: -0.6, y: 0.1, z: 1.55, alto: 0.6 }, { em: 0.5, alto: 1, alfa: 0 }], { quando: [0.33, 0.5] }), SOMBRA(-0.6, 1.6, 0.1, CHAO, { quando: [0.36, 1] }), V(6, [{ em: 0.36, x: -0.6, y: CHAO + 0.02, z: 1.6, alto: 0.72 }], { pe, quando: [0.36, 1], balanca: { quanto: 0, ritmo: 0.006, giro: 0.05 } }), PA('HIC!', 0.48, -0.3, -0.28, 1.45, 0.15)]),
      nome: VELHA, falaEm: 1900, texto: 'PASSEI MAL.', textoEm: { tam: 30 },
    },
    {
      dura: 2300, sons: [{ em: 0, som: 'sininho' }],
      camadas: mundo([{ em: 0, x: 0.6, y: -0.06, z: 0.85 }, { em: 0.08 }, { em: 0.32, x: 0.1, y: 0, z: -0.05 }, { em: 1, x: -0.1, z: 0.2 }], [...QUARTO(), { luz: 0x40d8ff, chaves: [{ em: 0, x: 0.55, y: -0.05, z: 1.75, alto: 1.5, alfa: 0.7 }] }, L(14, [{ em: 0, x: 0.6, y: 0.5, z: 1.6, alto: 1 }], { pe }), { recado: { texto: 'ELIMINADA', cor: '#ff5a6a', meio: true }, chaves: [{ em: 0, x: 0.6, y: -0.06, z: 1.58, alto: 0.15 }] }, V(2, [{ em: 0, x: -0.45, y: 0.58, z: 1.3, alto: 1.02 }], { pe })]),
      nome: VELHA, falaEm: 250, texto: 'ESSA AÍ É RUIM, HEIN.', textoEm: { tam: 28 },
    },
    {
      dura: 1400, sons: [{ em: 0, som: 'tique' }, { em: 500, som: 'tique' }],
      camadas: mundo([{ em: 0, x: 0.75, y: -0.3, z: 0.6 }, { em: 0.12 }, { em: 0.4, x: 0, y: 0, z: 0 }, { em: 1, z: 0.25 }], [...QUARTO(-1.25), { luz: 0xffc060, chaves: [{ em: 0, x: -1.3, y: -0.14, z: 2.5, alto: 1.8 }] }, L(17, [{ em: 0, x: -1.32, y: -0.2, z: 2.55, alto: 0.95 }]), L(16, [{ em: 0, x: 1.3, y: -0.45, z: 2.5, alto: 0.62 }]), V(1, [{ em: 0, x: 0, y: 0.45, z: 1, alto: 0.86 }], { pe }), { luz: 0x40d8ff, chaves: [{ em: 0, x: 0, y: 0.3, z: 0.98, alto: 0.9, alfa: 0.35 }] }]),
      nome: VELHA, falaEm: 420, texto: 'SÓ MAIS UMA.', textoEm: { tam: 32 },
    },
  ],
};
