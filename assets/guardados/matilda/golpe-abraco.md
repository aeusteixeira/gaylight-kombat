# ABRAÇO (T da Matilda), trocado pela RATA DA RATOLÂNDIA

O desenho continua em `assets/cenas/pecas/abraco.png` e o código em `src/luta/magias.ts` (colos). Para voltar, cole no lugar da RATA em `src/config/personagens.ts`:

```ts
      {
        nome: 'ABRAÇO', tipo: 'cura', efeito: 'fumaca', icone: ['abraco', 2], pose: 'vitoria', impacto: 2, som: 'maraca',
        preparo: 18, retorno: 10, recarga: 900, cura: 16, duracao: 240,
        abraco: { eu: 'ELE É MANSO.', ela: 'MANSO COM QUEM?!', golpe: { dano: 9, preparo: 0, ativo: 0, retorno: 0, alcance: 0, avanco: 0, empurrao: 24, pausa: 10, travado: 30 } },
      },
```
