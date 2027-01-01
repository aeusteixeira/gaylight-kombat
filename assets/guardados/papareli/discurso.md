# DISCURSO, a cena LUGAR DE FALA (2, 100 de mana) da Papareli

Trocado por A MILITÂNCIA (depois guardada em `a-militancia.md`) a pedido do dono do jogo. Nada foi apagado: a cena `src/config/cenas/lugar-de-fala.ts` segue no lugar e em `CENAS`
(cópia em `discurso.ts.txt`), e as imagens também (`papareli/discurso`, `papareli/agua`, `objetos/orelhas`, `rostos/<id>-textao` e `<id>-semouvido`).
A volta surda é a mesma nas duas. Para voltar, em `src/config/personagens.ts`, o segundo golpe de `papareli.mana`:

```ts
      {
        nome: 'DISCURSO', cena: 'lugar-de-fala', custo: 100, pose: 'vitoria', quadros: [0, 2, 1], depois: 'surda', icone: 'microfone', som: 'megafone',
        falas: { ela: 'HÃ?', eu: 'QUER QUE EU REPITA?' }, errou: ['TÁ SEM SOM!', 'VOLTO JÁ!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 32,
      },
```

Ficha: "Discursa até as orelhas dela irem embora."
