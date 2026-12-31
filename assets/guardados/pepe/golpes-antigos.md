# Golpes antigos da Pepe

TROCA e MUSICAL sairam para DOIS METRAO e MALVADONA. As cenas continuam em `src/config/cenas/golpes-da-pepe.ts`. A NIQUI MIAU ganhou cena nova; a antiga:

```ts
      {
        nome: 'TROCA', cena: 'troca-justa', custo: 50, pose: 'conjura', quadros: [0, 1, 2], depois: 'viaja', icone: 'carta', som: 'papel',
        falas: { ela: 'ISSO É UMA BATATA?!', eu: 'É RARA, JURO.' }, errou: ['SEM TROCA!', 'JÁ TENHO ESSA!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 200, avanco: 16, dano: 18, rouba: 10,
      },
      {
        nome: 'MUSICAL', cena: 'musical-do-colegio', custo: 100, pose: 'danca', quadros: [0, 1, 2], depois: 'cansa', icone: 'bola', som: 'plateia',
        falas: { ela: 'POR QUE EU SEI A COREOGRAFIA?!', eu: 'TODO MUNDO SABE.' }, errou: ['DESAFINOU!', 'PERDEU O PASSO!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 200, avanco: 16, dano: 34,
      },

export const NIQUI_MIAU: Cena = {
  id: 'niqui-miau',
  faixa: 36,
  texto: { cor: '#ffd0e4', contorno: '#5a0a34' },
  planos: [
    {
      dura: 2500,
      fundo: 0x1a0e3c,
      camadas: [{ tipo: 'imagem', imagem: 'pepe/invoca', foco: 0, zoom: [1.35, 1.02] }],
      veu: { cor: 0x000000, alfa: [0.9, 0] },
      tremor: [8, 1],
      sons: [{ em: 0, som: 'grave' }, { em: 900, som: 'miau' }],
      texto: 'PSPSPSPS... VEM COM A MÃE!',
      textoEm: { tam: 28 },
    },
    {
      dura: 1900,
      fundo: 0x3c062c,
      camadas: [{ tipo: 'imagem', imagem: 'pepe/ruge', foco: 0, zoom: [1.02, 1.2] }],
      tremor: [6, 18],
      sons: [{ em: 0, som: 'rugido' }],
      texto: 'NIQUI MIAU!',
      textoEm: { tam: 46 },
    },
  ],
};
```

Ideia guardada: a batata que evolui (sai de um pacotinho brilhante, a outra ri, ela cresce e senta em cima).

## Final antigo do DOIS METRAO (dois dedos e espirro)

```ts
/** Voando na ventania: vem do rosto dela e sai pela direita. */
const voa = (n: number, em: number, y: number, z: number, alto: number, giro: number): Ator => G(n, [{ em, x: 0.55, y: 0, z, alto: alto * 0.6 }, { em: Math.min(0.98, em + 0.44), x: 2.6, y, alto, giro, curva: 'reta' }], { quando: [em, Math.min(0.98, em + 0.44)] });

    {
      // O rosto sobe por tras dos predios; dois dedos pegam ela feito figurinha.
      dura: 2600, tremor: [2, 5], sons: [{ em: 0, som: 'vulcao' }, { em: 1300, som: 'prende' }],
      camadas: mundo([{ em: 0, x: 0, y: 0, z: -0.1 }, { em: 0.5, x: 0.05, y: -0.04, z: 0.1 }, { em: 1, x: 0.05, y: -0.4, z: 0.55 }], [CEU([0, 0.05]), RUA()[0], G(0, [{ em: 0, x: -0.4, y: 2.8, z: 4.4, alto: 3.3 }, { em: 0.32, y: 0.4, curva: 'bate' }], { pe, balanca: { quanto: 0.004, ritmo: 0.004 } }), ...RUA(undefined, 0.8).slice(1),
        ELA('apanha', [{ em: 0, x: 0.3, y: CHAO, z: 1.8, alto: 0.4 }, { em: 0.54 }, { em: 0.92, x: 0.38, y: -0.35, curva: 'suave' }], { quadro: 0, sacode: 0.006, balanca: { quanto: 0.004, ritmo: 0.02, giro: 0.12 } }),
        G(3, [{ em: 0.3, x: 2.6, y: -0.35, z: 1.79, alto: 1.1 }, { em: 0.5, x: 0.8, y: -0.13, curva: 'bate' }, { em: 0.54 }, { em: 0.92, x: 0.88, y: -0.88, curva: 'suave' }], { quando: [0.3, 1] })]),
      nome: PEPE, falaEm: 1750, texto: 'TÁ FRIO.', textoEm: { tam: 34 },
    },
    {
      // Vem vindo um espirro.
      dura: 1500, sons: [{ em: 0, som: 'inspira' }, { em: 700, som: 'inspira' }],
      camadas: mundo([{ em: 0, x: 0, z: -0.05 }, { em: 1, x: 0.05, y: -0.03, z: 0.2, giro: 0.03 }], [CEU([0, 0.45]), ...TAPETE(0.12), nuvem(-1.6, -0.5, 3, 1.2), nuvem(1.6, -0.7, 2.7, 1.1, -0.1, true), G(1, [{ em: 0, x: -0.25, y: 0.66, z: 1.6, alto: 1.5 }, { em: 0.45, y: 0.64 }, { em: 0.6, y: 0.68 }, { em: 1, y: 0.56, giro: -0.1, curva: 'acelera' }], { pe, sacode: 0.004 }),
        ELA('apanha', [{ em: 0, x: 0.56, y: 0.24, z: 1.2, alto: 0.32 }], { quadro: 0, sacode: 0.008, balanca: { quanto: 0.004, ritmo: 0.024, giro: 0.16 } }), G(3, [{ em: 0, x: 0.96, y: -0.19, z: 1.19, alto: 0.88 }], { balanca: { quanto: 0.004, ritmo: 0.01 } })]),
    },
    {
      dura: 2000, borrao: true, congela: { em: 90, dura: 200 }, tremor: [26, 8], sons: [{ em: 0, som: 'espirro' }, { em: 60, som: 'explode' }, { em: 400, som: 'vento' }, { em: 900, som: 'vento' }],
      camadas: mundo([{ em: 0, x: 0.05, z: 0.3, giro: -0.06 }, { em: 0.12, x: 0.15, z: -0.1, giro: 0.05, curva: 'bate' }, { em: 1, x: 0.4, z: 0, giro: 0 }], [CEU([0, 0.45]), ...TAPETE(0), nuvem(-1.6, -0.5, 3, 1.2, 2), nuvem(1.4, -0.7, 2.7, 1.1, 5, true), G(2, [{ em: 0, x: -0.45, y: 0.62, z: 1.6, alto: 1.7 }, { em: 0.08, x: -0.32, alto: 1.85, curva: 'bate' }, { em: 1, x: -0.5, alto: 1.7 }], { pe, sacode: 0.012 }),
        G(10, [{ em: 0.02, x: 0.5, y: -0.05, z: 1.4, alto: 0.5 }, { em: 0.14, x: 0.95, alto: 1.5, curva: 'bate' }, { em: 0.7, x: 1.1, alto: 1.65 }, { em: 0.95, x: 2.4, alfa: 0 }], { quando: [0.02, 0.95], sacode: 0.01 }),
        ELA('apanha', [{ em: 0, x: 0.55, y: 0.1, z: 0.98, alto: 0.4 }, { em: 0.42, x: 2.2, y: -0.4, giro: 9, curva: 'reta' }], { quando: [0, 0.42] }),
        voa(11, 0.14, -0.35, 1.2, 1.1, 5), voa(5, 0.24, 0.25, 1, 0.8, 7), voa(9, 0.32, -0.5, 1.3, 0.9, 3), voa(8, 0.4, 0.05, 1.1, 1.2, 6), voa(11, 0.48, 0.3, 1, 0.9, -5), voa(4, 0.55, -0.3, 1.3, 1.1, 8), voa(5, 0.62, -0.1, 1.2, 0.8, -7), voa(8, 0.68, 0.3, 1, 1.1, 5)], { campos: VENTO }),
    },
    {
      // Vira estrelinha.
      dura: 1200, sons: [{ em: 0, som: 'arremesso' }, { em: 850, som: 'plim' }],
      camadas: mundo([{ em: 0, z: 0 }, { em: 1, z: 0.1 }], [CEU([0, 0.55], [1, 0.8]), nuvem(-1.4, 0.5, 2.4, 1.2, -0.3), nuvem(1.5, 0.6, 2.2, 1.1, 0.2, true),
        ELA('apanha', [{ em: 0, x: -0.6, y: 0.25, z: 1, alto: 0.6 }, { em: 0.7, x: 0.42, y: -0.18, alto: 0.02, giro: 14, curva: 'reta' }], { quando: [0, 0.7] }), estouro(0.7, 0.42, -0.2, 1, 0.3), { luz: 0xffffff, quando: [0.68, 1], chaves: [{ em: 0.68, x: 0.42, y: -0.2, z: 1, alto: 0.1 }, { em: 0.76, alto: 0.7, curva: 'bate' }, { em: 1, alto: 0.1 }] }]),
    },
    {
      dura: 1900, sons: [{ em: 100, som: 'puf' }],
      camadas: mundo([{ em: 0, x: 0.1, z: 0 }, { em: 1, x: -0.05, z: 0.2 }], [CEU([0, 0]), ...RUA(), G(8, [{ em: 0, x: 0.95, y: CHAO + 0.1, z: 1.1, alto: 1.05, giro: 0.35 }], { pe }), SOMBRA(-0.15, 1.25, 0.12, CHAO - 0.02), EU([{ em: 0, x: -0.15, y: CHAO - 0.02, z: 1.25, alto: 0.7 }]), poeira(0.05, -0.55, CHAO + 0.05, 1.2, 0.45), poeira(0.05, 0.25, CHAO + 0.05, 1.2, 0.45)], { campos: NEVE }),
      nome: PEPE, falaEm: 300, texto: 'DESCULPA. É A ALTITUDE.', textoEm: { tam: 30 },
    },
```
