# GAYLIGHT KOMBAT

Jogo de luta 2D de navegador. Phaser 3, TypeScript e Vite, site estático.

    npm install
    npm run dev      # abre no PC e mostra o endereço para o celular na mesma rede
    npm run build    # gera dist/, é só subir a pasta
    npm run testa    # joga sozinho num celular simulado e grava imagens em capturas/

## Trocar ou colocar arte

Solte a folha em `assets/folhas/<id>.png` (`velha.png`, por exemplo) e rode de novo. Sem folha, vai de silhueta.

Ordem das 7 poses, da esquerda para a direita e de cima para baixo, todas olhando para a direita:
parada, soco, chute, especial, apanha, caída, vitória. Deixe um respiro entre elas e os efeitos soltos do corpo.

Sequência de quadros de uma pose: `<id>-<pose>.png`, como `velha-andar.png`, ou em pasta, `matilda/soco.png`. O script conta os
quadros sozinho. Em golpe, o penúltimo quadro é o do impacto; na defesa, o último é o de levar a pancada.
Serve para parada, andar, soco, chute, especial, defesa, apanha e vitória.

Mais poses soltas para a mesma personagem: `<id>-2.png`. Ordem diferente: um `.json` ao lado (veja `velha.json`;
as opções estão no começo de `ferramentas/recorta-folhas.mjs`).

## Teclas

A e D ou setas andam, W pula, S agacha, F soco, G chute. Especiais da Matilda: R urso, T rata da Ratolândia, E puxão da mata. Da Velha: R bobe, T senta aí, E tropeção. Da Papareli: R PrEP, T agenda lotada, E Vrá! Da Léo: R 38, T travou, E navalha. Mana: 1 e 2 (Matilda: Chá e Força do Rapé; Velha: Tá Fraquinho e Ninja de Boteco; Papareli: Aula de Pilates e Multiverso do Lacre; Léo: Lixo! e Ramal Japeri; Pepe: Troca Justa e Musical do Colégio; Soriri: Como?! e Cofres). Dois toques rápidos para um lado: corridinha ou recuo. Soco e chute também funcionam no ar, e golpe que acerta emenda no próximo (soco, chute, especial, mana). Tempos em `src/config/ajustes.ts` (FLUIDEZ, AEREO, COMBO).
1 solta o golpe de mana de nível 1 (meia barra: O Chá) e 2 ou Q o de nível 2 (barra cheia: Ursa Maior). A barra enche batendo e apanhando; errar perde metade do custo.

Shift ou espaço defende. Baixo (S ou seta) agacha: o soco passa por cima. Baixo + chute é a rasteira: quebra a defesa e derruba; só o pulo escapa. No celular, a seta para baixo fica na cruz.

3 ou o botão que aparece com a barra cheia: modo supremo, uma vez por luta. Matilda: Ser de Luz; Velha: Só Mais Uma Partida (cena, em `frota`); Papareli: Noite da Bearbie (cena, em `frota`); Léo: Dona do Morro. Regras em `forma` (personagens.ts), desenho em volta delas em `src/arte/formas.ts`, cenas em `src/config/cenas/supremos.ts`. Corpo próprio da forma: `forma.corpo` é a letra das folhas (`velha/gparada.png`, `matilda/ssoco.png`: parada, soco, chute, defesa, apanha, magia) e `forma.golpes` é o que muda nos golpes.
Pode subir para o repositório: gravação nossa, voz de quem autorizou, som gerado e música ou efeito baixado com licença de uso (domínio público, Creative Commons, banco livre), em `assets/sons/`; se a licença pedir crédito, ele entra neste README.

Gravação de outra pessoa sem licença vai em `assets/sons/so-aqui/`: toca neste computador e fica fora do git e do site.

No treino, os botões do alto trocam de personagem, mudam o que a outra faz (parada, defende, pula, bate)
e tiram a espera dos especiais. Parada, ela recupera a vida sozinha.

## Onde mexer

- `src/config/personagens.ts`: atributos, golpes e especiais
- `src/config/cenas/`: cenas dos golpes de mana, um arquivo por cena (imagem, zoom, movimento, tremor, cor, som, texto e duração)
- Fatality: sem vida, a outra fica zonza e aparece ACABA COM ELA! (X ou o botão). No treino, o botão FATALITY do menu já deixa ela zonza.
- `assets/cenas/caras/<personagem>.png`: cabeça de frente, brava, fundo magenta (entra no vaso da fatality)
- `assets/cenas/planta/`, `assets/cenas/bichos/`: desenhos soltos em fundo magenta, separados sozinhos no build
- Aula de Pilates da Papareli: `src/config/cenas/aula-de-pilates.ts`; o corpo de chiclete de cada rival fica em `assets/cenas/estica/<id>.png`. O ROLÊ está em `assets/guardados/papareli/o-role.md`
- Noite da Bearbie, o supremo da Papareli: `src/config/cenas/noite-da-bearbie.ts`; as rivais assustadas, voando e achatadas ficam em `assets/cenas/noitada/<id>.png`. A PEÇA está em `assets/guardados/papareli/a-peca.md`
- O que fica no lugar da outra depois da fatality: `assets/cenas/objetos/<nome>-<adversaria>.png`
- `src/config/cenas/abertura.ts`: a abertura em cenas de profundidade (câmera, desenhos, texto e som)
- `src/config/medos.ts`: o medo de cada personagem na cena do Chá (imagem e texto da placa); sem cadastro, espelho
- `assets/cenas/cartas/<personagem>.png`: arte da tela de seleção, em pé (3:4)
- `assets/cenas/mapas/<cenario>-longe.png` e `-meio.png` (camadas da luta; a do meio com fundo transparente), `fundos/<cenario>.png` (só a miniatura), `pecas/quebra.png` e `pecas/frente.png` (objetos, 4 por 4) e `plateia/<cenario>.png` (4 desenhos em fundo magenta): cenários da luta, configurados em `src/config/cenarios.ts`
- `assets/cenas/medos/`: imagens dos medos, com a placa em branco
- `assets/cenas/olhares/<personagem>.png`: close dos olhos em branco; a pupila é desenhada por código (`olhar` em personagens.ts)
- `assets/cenas/<personagem>/`: imagens das cenas
- `assets/cenas/rostos/<personagem>.png`: ela de perfil para a esquerda, duas caras lado a lado (normal e susto), fundo magenta; `<personagem>-cha.png` é a dupla com a xícara
- `assets/vozes/<personagem>/`: áudio nosso no lugar do som do jogo, com o nome do som (`rugido.mp3`, `inspira.mp3`, `tunel.mp3`, `maraca.mp3`)
- `src/som/ambiente.ts`: o que se ouve em cada cenário (fundo contínuo, sons soltos sorteados e a reação ao golpe forte). `src/som/musicas.ts`: música das cenas
- `ferramentas/gera-sons.mjs`: gera músicas, ambientes e efeitos no ElevenLabs (chave `ELEVENLABS_API_KEY` no `.env`, fora do git); sem nada, só lista o que falta e quanto gasta. `assets/sons/musica-<menu ou cenario>.mp3` é a música; `assets/sons/efeitos/<nome>.wav` (ou `<nome>-1`, `-2`, sorteia) ganha do som sintetizado de mesmo nome em `src/som/som.ts`
- `assets/sons/<cenario>.mp3` (`mata`, `calcadao`, `bar`, `bearbie`, `ovo`, `sede`) ou `assets/sons/rape.mp3`: gravação nossa no lugar do som sintetizado
- `src/config/ajustes.ts`: tremor, câmera lenta, gritos na tela

## Créditos das músicas

Trechos usados com crédito aos autores, que continuam donos das obras:

- **Força do Rapé** (`assets/sons/rape-voz.mp3`): Astral Flowers, hino de txai Gustavo Soslaio Mello, do canal Dany Matos. Toca no Urso, da Matilda.
- **Fonte de Juramidam** (`assets/sons/luz.mp3`): João Ricardo Wollmann. Toca quando a Matilda vira ser de luz.

As outras músicas, os ambientes e parte dos efeitos foram gerados no ElevenLabs.
