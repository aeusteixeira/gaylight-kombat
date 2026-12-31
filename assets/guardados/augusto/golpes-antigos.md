# Golpes que sairam do Augusto

Para voltar, cole de novo em `src/config/personagens.ts`. As folhas estao nesta pasta; a cena TUTORIAL segue em `golpes-do-augusto.ts`.

```ts
      {
        nome: 'SOMBRA', tipo: 'projetil', efeito: 'sombra', pose: 'marmita', impacto: 1, som: 'arremesso', fala: ['ESCOLHE A COR!', 'TOMA PIGMENTO!', 'ESSA NÃO CRAQUELA!'],
        preparo: 18, retorno: 20, recarga: 230, velocidade: 20, altura: 235, tamanho: 0.5, leque: 3,
        golpe: { dano: 4, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 8, pausa: 4, travado: 20 },
      },
      {
        nome: 'TUTORIAL', cena: 'tutorial', custo: 100, pose: 'ofendida', quadros: [0, 0, 1], depois: 'cansa', icone: 'espelho', som: 'copo', borra: true,
        falas: { ela: 'ISSO SAI COM ÁGUA?!', eu: 'SAI COM O TEMPO.' }, errou: ['CAIU A LIVE!', 'SEM MODELO HOJE!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 180, avanco: 17, dano: 34,
      },
```

## TACADA (saiu para o CONSTRÓI)

Folhas `cartao` e `bola` nesta pasta (e a `vitoria` antiga).

```ts
nome: 'TACADA', tipo: 'projetil', efeito: 'bola', pose: 'cartao', impacto: 2, som: 'tacada', fala: ['TABELA E CAÇAPA!', 'ESSA EU APRENDI EM MAUÁ!', 'PASSA GIZ!'],
preparo: 24, retorno: 20, recarga: 290, velocidade: 22, altura: 60, tamanho: 0.4, gira: 0.05, quica: 2,
golpe: { dano: 12, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 22, pausa: 10, travado: 27 },
```

## RETOQUE (saiu para o DUELO)

Cena `pincelada` em `src/config/cenas/golpes-do-augusto.ts` (continua registrada).

```ts
        nome: 'RETOQUE', cena: 'pincelada', custo: 50, pose: 'ofendida', quadros: [0, 0, 1], depois: 'viaja', icone: 'pincel', som: 'copo', borra: true,
        falas: { ela: 'EU TÔ LINDA OU TÔ FERIDA?', eu: 'SIM.' }, errou: ['BORROU!', 'FUGIU DO PINCEL!'],
        preparo: 14, ativo: 14, retorno: 26, alcance: 180, avanco: 17, dano: 20,
```
