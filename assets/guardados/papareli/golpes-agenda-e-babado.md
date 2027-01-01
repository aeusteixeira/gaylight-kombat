# AGENDA (T) e BABADO! (E) da Papareli

Trocados por AGENDA LOTADA e VRÁ! a pedido do dono do jogo. As folhas continuam em `assets/folhas/papareli/` (`agenda.png`, `bichoa.png`, `bichob.png`, `bichoc.png`) e o motor ainda sabe fazer os dois (`remarca`, `sorteia`). Para voltar, em `src/config/personagens.ts`:

```ts
      {
        nome: 'AGENDA', tipo: 'prisao', efeito: 'agenda', pose: 'conjura', impacto: 2, som: 'papel', fala: 'DEIXA EU VER MINHA AGENDA...',
        preparo: 18, retorno: 16, recarga: 400, naoRepete: true, prende: 90, tamanho: 1.05,
        presa: ['PODE SER QUINTA?', 'E DE MANHÃ?', 'É SÓ UM CAFÉ!', 'SÁBADO?'], escapou: ['TAMBÉM TÔ SEM AGENDA!', 'DEIXA PRA LÁ!', 'EU TE LIGO!'],
        resposta: 'TENHO UMA QUARTA, DAQUI A 2 MESES.', remarca: 0.2,
      },
      {
        // Bichinhos de bolso, todos inventados. Cada um com a sua folha em assets/folhas/papareli/<efeito>.png.
        nome: 'BABADO!', tipo: 'projetil', efeito: 'bichoa', pose: 'conjura', impacto: 3, som: 'solta',
        sorteia: [
          { efeito: 'bichoa', fala: 'VAI, CARACOLUX!' },
          { efeito: 'bichob', fala: 'VAI, SAPONINA!' },
          { efeito: 'bichoc', fala: 'VAI, ZUMBIBA!' },
    ```
