# A PEÇA, o supremo (3) da Papareli

Trocado por NOITE DA BEARBIE a pedido do dono do jogo. Nada foi apagado nem mudou de lugar: a cena é `A_PECA`, em `src/config/cenas/supremos.ts` (`a-peca` em `CENAS`),
com as imagens `assets/cenas/papareli/cortina.png` e `ato.png` (cópias em `a-peca/`); o palco da luta é o tipo `peca` em `src/arte/formas.ts` e `src/arte/icones.ts`, com `objetos/cortinas1` e `cortinas2`; a música é `peca`, em `src/som/musicas.ts`.
Para voltar, em `src/config/personagens.ts`, no lugar de `frota` e `selo` da papareli:

```ts
    forma: {
      tipo: 'peca', nome: 'A PEÇA', cena: 'a-peca', musica: 'peca', dura: 510, bate: 1.3, leva: 0.6, cura: 12,
      atos: [
        { nome: 'ATO 1: O DRAMA', bate: 1.1, leva: 0.4, cura: 0 },
        { nome: 'ATO 2: O MUSICAL', bate: 1.6, leva: 0.8, cura: 0 },
        { nome: 'ATO 3: A MORTE DELA', bate: 1.1, leva: 0.6, cura: 14 },
      ],
      clarao: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 26, pausa: 10, travado: 44 },
      falas: { ela: 'EU SOU FIGURANTE?', eu: 'VOCÊ É O CENÁRIO.' }, fim: 'OBRIGADA! SEM FLASH!',
    },
```

Ficha: "Peça em três atos, com holofote e rosas."

LORE:

- Modo supremo: A PEÇA. Ela é atriz: abre a cortina, desce o holofote e a luta vira espetáculo em três atos: O DRAMA (quase não sente), O MUSICAL (bate forte) e A MORTE DELA (se cura morrendo). "Ser linda ou ser lindíssima, eis a questão." Voam rosas a cada golpe forte. A outra: "Eu sou figurante?" / "Você é o cenário." No fim agradece aplausos: "Obrigada! Sem flash!"
