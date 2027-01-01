# O ROLÊ (1, 50 de mana) da Papareli

Trocado por AULA DE PILATES a pedido do dono do jogo. Nada foi apagado. Para voltar:

1. `o-role.ts.txt` volta para `src/config/cenas/o-role.ts`.
2. As imagens de `o-role/` voltam para `assets/cenas/papareli/` (as caras `assets/cenas/rostos/<id>-role.png` continuam no lugar), e `npm run folhas` refaz o resto.
3. Em `src/config/cenas/index.ts`: `import { O_ROLE } from './o-role';` e `'o-role': O_ROLE` dentro de `CENAS`.
4. Em `src/config/personagens.ts`, o primeiro golpe de `papareli.mana`:

```ts
      {
        nome: 'O ROLÊ', cena: 'o-role', custo: 50, pose: 'conjura', quadros: [0, 3, 1], depois: 'cansa', icone: 'ingresso', som: 'passinhos',
        falas: { ela: 'QUE DIA É HOJE?', eu: 'SÁBADO TEM MAIS!' }, errou: ['TEM LANCHE!', 'JÁ CONFIRMEI SEU NOME!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 170, avanco: 17, dano: 20,
      },
```

Ficha: "Três passeios aleatórios. Ela volta morta."
Rolê novo: uma imagem `role-<nome>.png` e uma linha em `ROLES`.
