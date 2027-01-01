# Golpes antigos da Velha

Sairam a pedido, mas nada foi apagado. As cenas continuam em `src/config/cenas/a-saideira.ts`, `a-conta.ts` e `supremos.ts` (VELHA_FUMACA),
registradas em `CENAS`. As folhas do corpo de genio (`assets/folhas/velha/g*.png`), do chinelo, do fogo e da fumaceira tambem ficaram.
Para voltar com algum, e so por o bloco dele de novo em `src/config/personagens.ts`.

Ideia guardada, sem arte: VENDO DOBRADO.

```ts
    especiais: [
      {
        nome: 'CHINELO', tipo: 'projetil', efeito: 'chinelo', pose: 'especial', impacto: 3, som: 'arremesso',
        preparo: 18, retorno: 16, recarga: 170, velocidade: 21, gira: 0.07, altura: 235, tamanho: 0.58,
        golpe: { dano: 8, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 10, pausa: 6, travado: 24 },
      },
      {
        // Curto: a cachaca pega fogo na brasa do cigarro e joga a outra longe.
        nome: 'BAFO', tipo: 'projetil', efeito: 'fogo', pose: 'bafo', impacto: 3, som: 'bafo', fala: ['ISSO AQUI É 48 GRAUS!', 'SEGURA MEU BAFO!'],
        preparo: 20, retorno: 22, recarga: 300, velocidade: 12, dura: 20, altura: 235,
        golpe: { dano: 10, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 34, pausa: 9, travado: 30 },
      },
      {
        nome: 'FUMACEIRA', tipo: 'prisao', efeito: 'fumaceira', pose: 'conjura', impacto: 2, som: 'baforada', fala: 'É FUMAÇA PASSIVA!',
        preparo: 18, retorno: 16, recarga: 400, naoRepete: true, prende: 85, tamanho: 1.2,
        presa: ['ABRE A JANELA!', 'COF, COF, COF!', 'CADÊ MINHA BOMBINHA?', 'MINHA ROUPA LAVADA!'], escapou: ['TÔ DE MÁSCARA!', 'ABRI A JANELA!', 'AQUI É PROIBIDO!'],
      },
    ],
    mana: [
      {
        nome: 'SAIDEIRA', cena: 'a-saideira', custo: 50, pose: 'vitoria', quadros: [0, 0, 3], depois: 'inverte', icone: 'copo', som: 'copo',
        falas: { ela: 'EU TÔ ÓTIMA!', eu: 'EU TAMBÉM.' }, errou: ['DERRAMOU!', 'MAIS PRA MIM!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 18,
      },
      {
        nome: 'A CONTA', cena: 'a-conta', custo: 100, pose: 'conjura', quadros: [1, 3, 4], depois: 'carimba', selo: 'PENDURADO', icone: 'conta', som: 'papel',
        falas: { ela: 'EU SÓ TOMEI ÁGUA!', eu: 'ANOTA AÍ, MINHA FILHA.' }, errou: ['ESQUECI A CARTEIRA!', 'BOTA NO FIADO!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 32,
      },
    ],
    forma: {
      tipo: 'fumaca', nome: 'FUMAÇA', cena: 'velha-fumaca', musica: 'fumaca', dura: 510, bate: 1.25, leva: 0.8, cura: 8, passa: 0.4,
      // Punho gigante de fumaca, e o rabo de genio que laca a outra e puxa para perto.
      corpo: 'g', golpes: { soco: { alcance: 270 }, socoFinal: { alcance: 290, empurrao: 28 }, chute: { alcance: 330, ativo: 6, puxa: 15 }, som: 'baforada' },
      clarao: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 26, pausa: 10, travado: 44 },
      falas: { ela: 'QUEM APAGOU A LUZ?', eu: 'TÔ EM TODO LUGAR.' }, fim: 'ALGUÉM TEM FOGO?',
    },
```

## PINGA CURTIDA antiga (fatality)

A versao curta, sem o Nathan e a Guita, esta em `pinga-curtida-antiga.ts.txt`, e os desenhos dela em `pinga-curtida-antiga/`.
Para voltar: copiar o `.ts.txt` por cima de `src/config/cenas/pinga-curtida.ts`; por `funil.png` e `prateleira.png` em `assets/cenas/velha/` e `garrafa-matilda.png` em `assets/cenas/objetos/`;
em `src/config/cenas/index.ts`, `REPLAY['pinga-curtida']` volta a ser 1; em `src/config/personagens.ts`, a `lembranca` da Velha volta a ser 'garrafa'. Depois, regenerar as imagens (`ferramentas/recorta-folhas.mjs`).
