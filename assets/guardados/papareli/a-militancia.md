# A MILITÂNCIA (2, 100 de mana) da Papareli

Trocada por MULTIVERSO DO LACRE a pedido do dono do jogo. Nada foi apagado. Para voltar:

1. `a-militancia.ts.txt` volta para `src/config/cenas/a-militancia.ts`.
2. As imagens de `a-militancia/` voltam para `assets/cenas/` (`milita/`, `militada/` e `pecas/`), e `npm run folhas` refaz o resto. O céu do dia e da tarde, o morro,
   o casario, o jardim, a folhagem, `pecas/milita-praca` e `pecas/milita-chao` continuam em `assets/cenas`, porque o MULTIVERSO usa.
3. Em `src/config/cenas/index.ts`: `import { A_MILITANCIA } from './a-militancia';` e `'a-militancia': A_MILITANCIA` dentro de `CENAS`.
4. Em `src/config/personagens.ts`, o segundo golpe de `papareli.mana`:

```ts
      {
        nome: 'MILITÂNCIA', cena: 'a-militancia', custo: 100, pose: 'vitoria', quadros: [0, 2, 1], depois: 'surda', icone: 'caixote', som: 'plateia',
        falas: { ela: 'HÃ?', eu: 'QUER QUE EU REPITA?' }, errou: ['TÁ SEM SOM!', 'VOLTO JÁ!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 32,
      },
```

Ficha: "O discurso não acaba, e as palavras pesam."
O ícone `caixote`, a volta `surda`, a música `musica-militancia` e as folhas `milita-*` em `src/cenas/cinema.ts` seguem no código.
