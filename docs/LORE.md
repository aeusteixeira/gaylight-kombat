# GAYLIGHT KOMBAT: A BÍBLIA

## O QUE É
Jogo de luta 2D, estilo fliperama anos 90, sobre um grupo de amigos de WhatsApp chamado "Dead by Gaylight". Cada personagem é a caricatura de um amigo, com o apelido dele. O objetivo é mandar o link no grupo e todo mundo rir da própria versão e da versão das outras.

## TOM
- Zoeira de amigo íntimo: exagerada, afetuosa, nunca cruel. Todas são ridículas e todas são poderosas.
- As personagens são tratadas no FEMININO ("ela", "a Velha", "a Léo"), como o grupo fala.
- Drama de novela, seriedade de Mortal Kombat e motivo idiota. Quanto mais sério o narrador, mais engraçado.
- Português do Brasil falado, com gíria. Falas curtas.
- Pode ter sangue: de desenho, em quadradinhos, exagerado como fliperama antigo. Nada de tripa nem ferida realista, porque a graça continua sendo o motivo idiota. Regulagem em `SANGUE`, no `src/config/ajustes.ts`.
- Arma também pode, em tom de faroeste de desenho (o 38 da Léo).
- PÚBLICO E PIADA +18 (decisão do dono do jogo): é um jogo entre amigos de mais de 30 anos que se conhecem há muito tempo, então PODE piada adulta: palavrão, duplo sentido descarado, indireta de ressaca, de app e de ex. É no texto e na voz, e a graça vem da reação. O desenho continua vestido e sem cena de sexo.
- Proibido: sexo explícito, piada com corpo, doença ou preconceito, nomes reais e histórias da vida pessoal. A piada é sempre a personalidade.
- A espiritualidade da Matilda é tratada com respeito: a graça está na reação das outras, nunca no sagrado.

## A HISTÓRIA
Um belo dia, os amigos Dead by Gaylight se reuniram, depois de muito esforço, em SP. Todos estavam lá, até a Léo, a Gamerona. Matilda, a anta, estava muito animada e decidiu fazer uma surpresa: preparou uma cerimônia de ayahuasca para todos, com uma erva que ela mesma cultivou! Após muita relutância da Velha e da Pepe, o grupo cedeu e participou do ritual. Foi quando tudo deu errado!

Das raízes das ervas e do cachimbo, um portal interdimensional espiritual se abriu e transportou os viados para um mundo de lutas, onde terão que enfrentar uns aos outros e suas variantes se quiserem retornar às suas vidas comuns.

Aparece na abertura do jogo (`src/config/cenas/abertura.ts`).

### Modo história: A VOZ DO PORTAL (aprovado pelo dono do jogo: "adorei")
Regra de tom: nada é levado a sério. O chá só abre a porta, os poderes ninguém explica, e a história é alívio cômico do começo ao fim. Abertura feita (`src/config/cenas/abertura.ts`), com roupa normal tirada das fotos: a Velha de roupa normal é MAGRA e a Matilda é parda. Quem narra a abertura inteira é o próprio Thaluxo, e só se percebe quando ele chega: "E aí foi quando EU cheguei. O melhor de todos! Eu sou fabuloso. Eu sou incrível!". A voz é inventada (`ferramentas/gera-voz.mjs`), a opção 1, escolhida pelo Matheus.
1. RITUAL: fogueira, todo mundo de ROUPA NORMAL. A Matilda serve e bebem TUDO: acaba o chá.
2. PORTAL: abre e as seis caem, cada uma num canto (a Velha no bar, a Léo no calçadão, a Matilda na mata). A roupa de luta aparece no ar, durante a queda.
3. O THALUXO CHEGA ATRASADO: duas horas se arrumando. Acha a fogueira vazia e o portal aberto, ajeita o cabelo e entra. Na abertura só aparece a SOMBRA dele, sem nome.
   - CADA UMA REAGE DO SEU JEITO quando cai e ouve a voz pela primeira vez (pedido do dono do jogo). A Matilda, que entende do assunto, desconfia: "Esse espírito tá mais pra kiumba." (kiumba = espírito enganador; a graça é a voz se ofender, nunca a religião).
     Aprovadas para as outras: VELHA "Ah, não. Da última vez que ouvi voz eu acordei em Niterói sem calça." / PAPARELI "Voz grossa, me chamando no escuro... Manda localização." / LÉO "Quem é o filho da puta com o microfone aberto?" / PEPE "Isso é golpe ou é áudio de ex às três da manhã?" / SORI "Senhor, eu sou uma moça de família. ...Quanto que é?" (e paga com o cartão do pai).
     A queda também é desenhada, uma folha por pessoa (`assets/cenas/chegada/<id>.png`, cinco casas: cai, estatela, tonta, escuta, reage; código em `src/luta/chegada.ts`; `faz` na fala troca o desenho). Matilda: de cabeça, entala no chão de pernas para cima, senta tonta, cruza os braços e se defuma.
   - POR QUE LUTAR (pedido do dono do jogo): só quem beber o chá de novo consegue voltar pelo portal, e o chá acabou na fogueira ("BEBERAM TUDO"). A voz diz que tem o último, e que só dá para quem vencer.
4. A VOZ DO ALÉM: com microfone e eco ("EU SOU A VOZ DO PORTAL..."), ele promete um prêmio diferente para cada uma, corta a fala das outras pela metade para fazer fofoca, e manda lutar. Só a Matilda desconfia: "Meu chá não fala assim, não." / "...Dez litros." / "Pode falar, espírito."
5. LUTAS: a voz vai se entregando. Elogia a si mesma, erra o eco, esquece o microfone ligado.
6. VIRADA: as seis comparam os prêmios e nada bate. A cortina abre, e lá está ele, embaixo da faixa "SEIS BRIGANDO POR MIM". Estava filmando e postando tudo para fazer ciúme no menino que não quer ele (sem nome e sem rosto, nunca baseado em alguém de verdade). "Por você? Eu vim pelos dez litros." / "Vocês estão disfarçando. Eu entendo. É muita beleza."
7. LUTA FINAL: ele narra a favor dele, muda o placar e se dá nota 10.
8. VOLTA: a saída ficou aberta o tempo todo, atrás da faixa. Na fogueira só passaram cinco minutos. Ele posta o vídeo assim mesmo, e chega uma única resposta, justamente do menino: "kkk".
9. FIM: tudo aconteceu na CABEÇA DO THALUXO, mas as seis viveram aquilo de verdade, juntas, e lembram de tudo. O jogo NUNCA explica como. Última fala, da Velha: "Que lombra foi essa, Matilda?"

| Quem | O que a voz promete | O que era de verdade |
|---|---|---|
| Matilda | Dez litros de ayahuasca | Dez litros de camomila de saquinho, já fria |
| Velha | Bar liberado para sempre | Liberado, desde que beba ouvindo ele falar dele |
| Léo | Um ar-condicionado que nunca quebra | Ele abanando um leque por cinco minutos |
| Papareli | Um teatro lotado só para ela | A plateia é só ele, e ele interrompe |
| Pepe | A carta mais rara do mundo | A foto dele, brilhante e autografada |
| Sori | Um pedido de desculpas por escrito, de todo mundo | "Desculpa se VOCÊ se ofendeu" |

- NINGUÉM ali está a fim do Thaluxo nem atrás de homem, muito menos a Matilda. Só ele acha que está. O jogo não fala do estado civil de ninguém.
- "Dez litros" é o bordão da Matilda na história: alguém explica tudo, e ela só quer saber dos dez litros.
- O modo história começa escolhendo QUEM VOCÊ É: cada amigo joga com a sua, e cada uma tem a própria história (conversas, prêmio e rival). A primeira a ficar pronta é a da Matilda. Descartadas por ele: o loop ("O dia que não acaba"), rolê cancelado, casamento, ilha, sétima amiga e a do jogo online.

> EM ABERTO: o "Quer ser admin para" de cada uma e o "ADMINISTRADORA..." do narrador ainda são da história antiga e esperam decisão. Não mudar nem usar sem perguntar.

## O VISUALIZADO (capanga do Thaluxo; é da história antiga, decidir se entra na nova)
Sombra enorme com dois risquinhos azuis no lugar dos olhos. Nasceu de todas as mensagens que o Thaluxo mandou e que leram e não responderam. Não fala, só visualiza.
- Golpes: "digitando..." (prepara um ataque que às vezes não vem), "áudio de 9 minutos" (atordoa) e "saiu do grupo" (desaparece e volta por trás).
- Derrota: finalmente responde, com um "kkk".

## CHEFE FINAL: THALUXO (o narrador)
- Quem é: o padrão perfeito e azarado no amor. Lindo, vaidoso, simpático e solteiro. A piada é a perfeição não servir para nada; nunca o corpo dele, nunca ele como coitado.
- Visual (desenho feito, aguardando o ok final): alto e atlético, rosto comprido e fino, cabelo preto curto e baixo de lado raspado, sobrancelha grossa e reta, bigode SEPARADO de um cavanhaque só no queixo, bochecha limpa, argolinha na orelha, óculos redondo fininho cor de vinho ou escuro. Sobretudo caramelo por cima de camiseta preta, que voa feito capa; microfone dourado. Segunda roupa: todo de branco, com colar de conchinha. Sempre vestido.
- Companheiro: o cachorrinho peludo laranja, preto e branco, no colo enquanto ele faz discurso de vilão.
- Só o apelido entra no jogo.

## PERSONAGENS

### MATILDA
- Quem é: a xamã do grupo. Vive entre plantas, fumaça, tambor e silêncio. Calma, debochada, sempre parece saber algo que as outras não sabem.
- Visual: barba, cabelo raspado, tatuagens, roupa de folhas e penas, colares de sementes. Luta FLUTUANDO de pernas cruzadas.
- Luta: controle e distância. Prende, cura, espera e acerta forte.
- Quer ser admin para: silenciar o grupo e fazer todo mundo respirar.
- Ponto fraco: demora a reagir, estava meditando.
- Animal de poder: o URSO (decisão do dono do jogo; antes era onça). Todo espírito de fumaça, carta, cena e filhote dela é urso. Forte e protetor, nunca bobo. Quando o urso sai (R), toca o canto "é a força do rapé". ABRAÇO (T, no lugar da defumação): o urso senta atrás dela, abraça e cura; quem bater nela leva a patada dele ("Ele é manso." / "Manso com quem?!"). PUXÃO (E, no lugar do cipó): a mão de raiz puxa a outra pelo pé, ela viaja por baixo da terra e a mata cospe de cabeça para baixo, com um tatu na cabeça ("Devolve, que essa tá passada."); só o pulo escapa. URSA MAIOR (2, barra cheia, no lugar da cena da Força do Rapé): bate o tambor, a câmera sobe pelos troncos até o céu, as estrelas se ligam e viram um urso feito de noite, ele abre os olhos e a pata desce do céu; fica uma cratera em forma de pata e cai uma estrelinha atrasada ("Quem apagou a luz?" / "A mata acendeu.").
- Medo: a floresta inteira de plástico.
- Modo supremo: SER DE LUZ (barra cheia, uma vez por luta). Navega num rio de estrelas, os olhos se abrem no escuro e ela vira um anjo como os da Bíblia: rodas douradas cheias de olhos, seis asas e luz. "Não tenha medo." / "Apaga essa luz!" / "É só amor." Na luta ela deixa de ter corpo: vira um serafim, um olho grande no meio de oito asas cheias de olhos, com o colar de contas e as pontas das penas nas cores da capa de folhas. Bate com as asas: estocada de asa no soco e tapa com todas as asas no chute, que joga a outra longe; na defesa se fecha num casulo de penas. Por uns 8 segundos bate mais, apanha menos e se cura. É bonita e sagrada: a graça é só o susto da outra, nunca a fé dela.
- Falas: "Chegou quem tava faltando." / "Bebeu porque quis." / "A mata agradece."
- Versões:
  1. XAMÃ (em desenvolvimento): rapé que vira urso, defumação, cipó, e o CHÁ (1): as duas bebem, a outra vê o tempo inteiro (o nada, o estouro, as eras do mundo e as vidas que as duas já tiveram, bicho e gente) até o agora, pergunta "Nossa... eu sou tudo isso?" com as oito vidas abertas em leque atrás dela, reage do seu jeito (uma fala para cada, em `textoDela` de `src/config/cenas/o-cha.ts`), a Matilda chega perto como quem vai abraçar, dá um soco, as vidas voam junto e tudo recomeça do início. Representa o tempo que sempre se repete; a consagração é tratada com respeito e a graça é só a reação da outra. A linha do tempo é um raio de luz colorido, com a câmera viajando reta dentro dele (câmera voando foi reprovada); cada vida passada tem a cara da pessoa (`assets/cenas/vidas/<id>.png`); uma era se desmancha direto na outra, sem meteoro nem corte (reprovado: quebrava a fluidez); e as duas aparecem pequenininhas no fim do caminho.
     Fatality nova da Matilda, O CONSELHO DOS ANCESTRAIS (aprovada; pronta em `src/config/cenas/o-conselho.ts`): ela bate o pé, chama os milhares de ancestrais ("Vou consultar os meus"), a mais velha de todas pensa, cochicha e dá a sentença: "Soco." Todos viram luz e formam um punho gigante feito de gente; um soco só, a outra atravessa mata, cidade e nuvens e vira estrela; sobra o buraco no formato dela. "Eu só pedi um conselho." Os ancestrais são sempre bonitos e respeitados: a graça é a sentença. VIROU PLANTA fica guardada (`src/config/cenas/virou-planta.ts`), não apagar.
  2. MACUMBEIRA: magia, velas, pontos riscados no chão que viram armadilhas, folhas, atabaque que marca o ritmo dos golpes. Bela e poderosa, nunca assustadora.
  3. TECNOLÓGICA: drones, telas flutuantes, robôs e código. Golpe: "deploy na sexta", que pode dar muito certo ou explodir nela mesma.

### A VELHA
- Quem é: a velha do boteco. Cachaceira, fumante e feliz. Ninguém sabe a idade nem o tamanho da conta. Parece que vai cair a qualquer momento e nunca cai. Só cachaça e cigarro: a versão FEDERAL (faculdade, militância, megafone, assembleia, reitoria) foi descartada a pedido dele, e os desenhos ficaram em `assets/guardados/velha-federal/`.
- Visual: cabelo cacheado com bobes, óculos redondos, bigode, cavanhaque ralo, camiseta vermelha com estrela branca, roupão florido, chinelo azul, sacola, garrafa com adesivos e o cigarro aceso. A roupa não muda.
- Luta: imprevisível, cambaleante. O golpe parece erro e acerta.
- Quer ser admin para: ninguém cobrar a conta dela.
- Ponto fraco: depois de beber, os controles se invertem.
- Medo: o bar fechando, e a placa "AGORA SÓ SERVIMOS SUCO".
- Falas: "Eu tô ótima." / "Só mais uma." / "Bota na conta dela." / "Alguém tem fogo?"
- Casa: Bar do Babado, personalizado para ela: retrato dela na parede, a poltrona cativa com os bobes e o chinelo, o cinzeiro, a vitrola, o caramelo dormindo e a lousa do fiado, que cresce a cada pancada. O bandejão da federal saiu do jogo.
- Especiais: 1. CHINELO (de longe). 2. BAFO DE FOGO (cospe cachaça na brasa do cigarro: "Isso aqui é 48 graus!"; curto, joga longe). 3. FUMACEIRA (prende a outra tossindo: "Abre a janela!").
- Mana: 1. SAIDEIRA (bebem até as 5h, a outra volta com os controles trocados). 2. A CONTA ("Quem paga é ela.": a notinha não acaba, a Velha sai de fininho, "Vou ali comprar cigarro", e a outra leva o carimbo PENDURADO).
- Fatality: PINGA CURTIDA (a outra vira ingrediente e vai parar dentro da garrafa, na prateleira, "envelhecida 12 anos"). Entrada: chega tropeçando, não cai, "Eu tô ótima." Vitória: o povo do boteco e um vira-lata caramelo vêm comemorar, "Bota na conta dela."
- Modo supremo: VELHA FUMAÇA. "Eu parei de fumar. Agora eu sou a fumaça." Vira um gênio: da cintura para cima é a Velha de sempre, de braços cruzados e cigarro na boca; para baixo é um rabo de fumaça lilás. O cenário inteiro fica esfumaçado. O soco vira um punho gigante de fumaça e o chute é o rabo, que laça a outra e puxa para perto. Alguns golpes atravessam ("Passou reto!"), e a corridinha para a frente some e reaparece atrás da outra ("Cadê?").
- Versões: 1. DO BOTECO (esta). 2 e 3 a decidir.

### PAPARELI
- Quem é: gay orgulhosa, diva e convencida. Tem certeza de que todo mundo está a fim dela, inclusive o juiz. Ama drag, joguinho de bichinho de bolso e encanador de videogame. É embaixadora da PrEP: dá palestra de educação sexual no meio da pancadaria.
- Visual: alta, encorpada, ombro largo. ROSTO NOVO APROVADO: comprido, cachos curtos na testa, orelha aparente, bigodão natural, barba rala, óculos fino dourado, sorrisão. Fantasia de tigre inventada (laranja com listras roxas e rosa, orelhas de arco-íris, rabo com pompom), jardineira jeans com broches, bota de glitter, bolsinha de frascos e leque gigante de arco-íris. Vento no cabelo mesmo em lugar fechado.
- Companheiro: bichinho lilás inventado, de asas de borboleta e coroa, sempre de mau humor. Se ofende junto com ela.
- Segunda roupa: ENCANADORA (macacão rosa de glitter, boina roxa, desentupidor de arco-íris).
- Luta: velocidade e manipulação. Soco é patada dupla, chute é rabada com o pompom, defesa é o leque.
- Especiais: 1. PrEP (de longe: joga o pote, que estoura em glitter azul e arco-íris). 2. AGENDA (prende a outra em papéis de compromisso: "Tenho uma quarta, daqui a 2 meses."; às vezes ela remarca). 3. VAI, BABADO! (solta um bichinho de bolso sorteado, todos inventados: Caracolux, caracol de globo de espelhos; Saponina, sapa de peruca e boá; Zumbiba, abelha felpuda de patins).
- Mana: 1. O ROLÊ ("Tá livre hoje? É rapidinho.": arrasta a outra por três rolês sorteados, das 14:00 às 20:00, e ela volta morta de cansaço, lenta. "Que dia é hoje?" / "Sábado tem mais!"). 2. LUGAR DE FALA (discursa das 14:00 às 23:47, sai fumaça do ouvido da outra e as orelhas fazem a mala e vão embora. Na volta o ouvido pinga sangue de desenho, a pedido).
- Fatality: A PALESTRA (soterrada por folhetos de prevenção, a outra sai formada, de beca, em cima do monte). Entrada: escondida atrás do leque, espia, fecha de estalo. "Para de me olhar. Mentira, continua." Vitória: O SHOW (volta montada de drag, com holofote e glitter: "Obrigada, eu sei.").
- Modo supremo: A PEÇA. Ela é atriz: abre a cortina, desce o holofote e a luta vira espetáculo em três atos: O DRAMA (quase não sente), O MUSICAL (bate forte) e A MORTE DELA (se cura morrendo). "Ser linda ou ser lindíssima, eis a questão." Voam rosas a cada golpe forte. A outra: "Eu sou figurante?" / "Você é o cenário." No fim agradece aplausos: "Obrigada! Sem flash!"
- Jeito: ouve duplo sentido em tudo. A malícia fica na sobrancelha e no silêncio de quem ouviu; o jogo nunca mostra nem completa a frase. O texto tem sempre uma leitura inocente (é o leque, é o pilates, é a pia), sem gesto nem objeto em posição sugestiva.
- Rolê aleatório: vive em passeio que ninguém entende como ela descobriu, e sempre arrasta alguém. "É rapidinho" dura seis horas. Exemplos: sarau de poesia para samambaia, ópera em libras no estacionamento do mercado, festival de curta-metragem de nove horas, feira de troca de tampa de pote, show de talentos de drag às 7 da manhã, visita guiada à caixa-d'água. A piada é a agenda dela, nunca o público do evento.
- Militância: milita muito, o tempo todo e por qualquer coisa. Milita na fila do pão, no grupo e no meio do soco. Problematiza o cardápio, a playlist e o golpe que acabou de levar. A piada é a intensidade e a hora errada, nunca a causa: nas causas ela tem razão.
- Falas de militância: "Vamos problematizar esse soco?" / "Isso não é um chute, é uma estrutura." / "Eu não tô brava, eu tô politizada." / "Fiz um fio sobre isso." / "Senta que lá vem textão."
- Agenda lotada: teatro, pilates e mais mil compromissos. Para marcar qualquer coisa, só tem uma quarta à noite daqui a dois meses. E ela ainda remarca.
- Falas de agenda: "Deixa eu ver minha agenda..." / "Tenho uma quarta, daqui a dois meses." / "Consigo das 21h10 às 21h25." / "Hoje não dá, tenho pilates." / "Vamos remarcar?"
- Falas de rolê: "Tá livre sábado? É rapidinho." / "É gratuito e tem lanche." / "Confia, é uma experiência." / "Já confirmei seu nome."
- Quer ser admin para: a foto do grupo ser só ela.
- Ponto fraco: para no meio da luta para se olhar no reflexo.
- Medo: o celular em silêncio, "0 mensagens novas".
- Falas: "Para de me olhar. Mentira, continua." / "Mais uma apaixonada." / "Próxima!" / "Já se preveniu hoje?" / "Eu não falei NADA." / "Informação também é look."
- Cuidado: PrEP aparece sempre como prevenção, com orgulho e informação certa. Previne o HIV; não substitui a camisinha contra outras ISTs. Nunca é piada com HIV, com quem vive com HIV nem com quem usa PrEP, e não machuca por ser remédio: o que acerta é o glitter.
- Versões: 1. FATAL (beijo voador, leque). 2. DIVA (microfone, plateia e holofote). 3. DE FÉRIAS (canga, óculos escuros, drink de guarda-chuvinha).

### PEPE
- Quem é: a memeira. Tem um meme para cada situação e um raciocínio que ninguém acompanha. Geek e colecionadora: ama monstrinhos de bolso, cartas, drags e musical de escola americana, daqueles em que o time de basquete para o treino para cantar. No jogo tudo isso é inventado, sem marca, música nem personagem real.
- Visual (APROVADO, folha `assets/folhas/pepe/parada.png` manda): SEMPRE de touca, creme e canelada, puxada para trás. Cabelo quase preto e liso, franja pesada caindo de lado. Olho redondo escuro e calmo, sobrancelha grossa e reta, bigode grosso e curto separado da barba, barba só no maxilar, duas pintinhas. Corpo fortinho com pernas como as da Léo, sem barriga. Jaqueta de couro preta, polo verde-escura, crachá em branco, mochila com chaveiros de monstrinho, fichário de cartas no cinto, tênis branco liso. Celular sempre à mão: ela grava tudo. Expressão sempre teatral (sobrancelha levantada, deboche, biquinho, careta): cara séria foi reprovada.
- Tamanho: tem DOIS METROS. O apelido é DOIS METRÃO, e é a maior do jogo: passa de cabeça e ombros de todas, se curva para caber na foto e na porta. A graça é o tamanho dela contra o mundo pequeno, com carinho.
- Gata: preta, de olho verde, com ares de diva. No jogo se chama NIQUI MIAU.
- Golpe SOLTA A GATA (pedido, no lugar das cartas arremessadas): ela joga a Niqui Miau, que corre, gruda na adversária, arranha toda e volta para a dona. No supremo a mesma gata volta gigante. As cartas ficam na Troca Justa.
- Prontos no jogo: FLASH (cega e troca os controles), GATA (corre, gruda e arranha), PISÃO (pé gigante), mão gigante no terceiro soco, entrada batendo a testa no teto e vitória com selfie. Mana: TROCA JUSTA ("É rara, juro." oferece a carta da batata mofada, fica com a do solzinho e com um pouco de vida; "Isso é uma batata?!") e MUSICAL DO COLÉGIO (o treino vira musical no ginásio; a outra dança sem querer e volta morta de cansada; "Por que eu sei a coreografia?!" / "Todo mundo sabe."). Cada quadro de golpe tem uma careta diferente. Fala e grito nunca na frente do rosto dela.
- Modo supremo: NIQUI MIAU (pronto; barra cheia, uma vez por luta). "Pspspsps... Vem com a mãe!" A gata preta de olho verde aparece na lua, ruge e senta gigante atrás da Pepe, entediada, lambendo a pata. A cada golpe forte ela salta e dá uma patada junto. "Isso é um gato?!" / "É a Niqui Miau. Respeita a diva." No fim: "Foi comer e dormir."
- Fatality: NUNCA TIRAR DA EMBALAGEM (pronta). "Você é edição limitada!": a outra encolhe numa fumacinha, vira boneca de coleção, é lacrada na caixinha e vai para a estante, onde já tem outras iguais: "Ih, tenho repetida." / "vale mais lacrada". A caixinha fica na arena.
- Golpes pedidos por ela: flash cegante do celular, mão ou pé que fica gigante para dar um pisão, e invocar a gata no supremo. (Aguardando aprovação do conjunto.)
- Luta: caos. Nem ela sabe o que vai sair.
- Quer ser admin para: o grupo só aceitar figurinha.
- Ponto fraco: às vezes ri do próprio meme e fica aberta.
- Medo: ela conta um meme e pedem para explicar.
- Falas: "Você não vai entender." / "Isso me lembra um vídeo." / "Printei."
- Versões: 1. MEMEIRA (figurinhas gigantes, efeito aleatório). 2. COLECIONADORA (invoca criaturas de cartas inventadas). 3. CRONICAMENTE ONLINE (vira pixel, trava, teleporta com lag).

### SORIRI
- Quem é: a boazinha. Pede desculpa antes, durante e depois de bater. Suspeita-se que seja a mais perigosa. Gosta das mesmas coisas geeks da Pepe, mas é muito certinha: quando alguém fala uma coisa e ela entende errado, fica brava. A graça é sempre o mal-entendido, nunca ela ser boba.
- Visual (APROVADO, folha `assets/folhas/soriri/parada.png` manda): sorrisão sincero que aperta os olhos, bochecha rosada, rosto largo e cheio, cabelo liso quase preto jogado de lado, sobrancelha grossa e reta, barba cheia e bem aparada. Corpo médio e firme. Casaquinho claro aberto, camiseta de tom suave com um ursinho inventado, bermuda jeans clara, tênis preto liso, bolsinha atravessada e potinho de comida para as amigas. Não repetir a camiseta rosa solta da Léo nem a camisa florida da Velha.
- Riqueza: é rica e passa tudo no CARTÃO BLACK DO PAI (cartão preto liso, sem banco nem bandeira). Compra o que quiser, inclusive a solução da briga. A graça é ela ser rica e educadíssima ao mesmo tempo: paga e pede desculpa. Nunca piada com quem não tem dinheiro.
- Trabalho: mesmo rica, faz corrida de aplicativo. No jogo a empresa é inventada: táxi AMARELO com um 69 na logo, nunca marca real. Ninguém explica o número, e ela não entende por que riem.
- Prontos no jogo: DINHEIRO (leque de notas), MARMITA (come, recupera vida e joga o pote) e BLACK (corte de perto com o cartão). Mana: COMO?! (chega perto sorrindo, entende errado e explode: "O que você quis dizer com isso?" / "Repete!" / "Eu só disse oi!" / "Ah. Desculpa!"; bater nela nessa hora só deixa mais forte) e COFRES (passa o cartão do pai, "Aprovado!", a câmera sobe da praça do banco e fura as nuvens; lá em cima, puf, surge um cofre numa fumacinha, depois três, depois o céu todo (ideia do dono do jogo); param um instante, apontam para baixo e descem TODOS JUNTOS como chuva de kunai, com a câmera mergulhando junto; cobrem o chão, silêncio, e todos abrem jorrando dinheiro; a outra sai do alto do monte e, puf, um cofre atrasado cai na cabeça dela); "Minha coluna!" / "Fica com o troco!"). O golpe COMPREI, de pôr a outra na vitrine, foi REPROVADO pelo dono do jogo: não voltar com a piada de comprar a adversária sem ele pedir. Falta: fatality (ideia a decidir com ele), entrada, vitória e piquenique.
- Supremo da frota: pronto, INTEIRO em cena, sem voltar para a luta no meio (pedido dele). A luta escurece e a faixa "69 TÁXI" cruza a tela; ela liga; a avenida acende cheia de táxis; o BANDO inteiro chega junto, bate nela (a imagem congela em silhueta) e leva no capô, com as cinco estrelas acendendo durante a corrida; freia, ela voa; vem táxi de todo lado e do céu e empilha; silêncio; e UMA explosão só, no final (pedido dele). As peças soltas (táxi em vários ângulos, destroços, explosão em etapas) ficam em assets/cenas/pecas e servem para outras cenas. Na volta a outra cai do céu: "Zero estrelas!" / "Desculpa! Chamo outro?"
- Fatality: CORRIDA SEM VOLTA (pronta, escolhida pelo dono do jogo). Abre a porta do 69 toda educada, "Pode entrar. Já tá pago!"; o táxi empina, sobe 384.400 km e larga a outra na Lua, "Você chegou ao seu destino."; ela acena da Terra, "Avalia com cinco estrelas!" / "a volta não está inclusa". O táxi volta vazio para a arena.
- Golpes pedidos: jogar dinheiro, comprar o que quiser com o cartão e chamar a FROTA DO 69. O supremo é a frota do táxi (APROVADO, sequência pedida pelo dono do jogo): ela chama pelo celular, com o aplicativo "69 TÁXI" aparecendo grande na tela do aparelho; põe a adversária no táxi, ele dispara para longe e bate; ela avalia a corrida com 5 estrelas; aí chovem táxis em cima e tudo explode mais ainda. (O resto do conjunto aguarda aprovação.)
- Luta: defesa, cura e contra-ataque. Quanto mais apanha, mais forte fica.
- Quer ser admin para: ninguém mais brigar. À força, se precisar.
- Ponto fraco: cura a adversária sem querer.
- Medo: um tribunal a acusa de ter sido grossa uma vez, em 2019.
- Falas: "Desculpa, desculpa, desculpa!" / "Você já comeu hoje?" / "Eu avisei com carinho."
- Versões: 1. BOAZINHA (abraço que esmaga). 2. ANJO (asas, luz, bênção que dói). 3. SURTOU (toda a raiva engolida em anos; mesma voz doce, olho tremendo).

### LÉO
- Quem é: a GAMERONA (é a mesma pessoa da história). Viciada em videogame, chama todo mundo de "lixo" com o maior carinho do mundo. Cria de Nova Iguaçu e do funk carioca. Não começa briga, só termina, e começa também.
- Visual: ROSTO NOVO APROVADO: cabelo curto castanho de lateral raspada, óculos redondo preto fino, barba curta, risadão; grandona e forte. Se veste NORMAL: camiseta rosa com um monstrinho roxo inventado, jeans, tênis branco e relógio digital. Nada de fantasia de funkeira (rádio, juliet, corrente e bolsa foram descartados). Unhão de acrigel vermelho com pedrinha, a pedido.
- Luta: provoca, atira de longe e corta de perto.
- Quer ser admin para: apagar todo mundo que joga mal.
- Ponto fraco: se a internet cai, ela cai junto.
- Medo: controle sem bateria, caixa d'água vazia, atualização de 90 GB.
- Falas: "Lixo!" / "Desinstala!" / "Repete na minha cara!" / "Peraí, não dá pra pausar."
- De onde vem a graça: o vício em jogo, o "lixo", o calor absurdo (43 graus de madrugada, na sombra) e a água que nunca chega. Balde vazio é patrimônio. A piada é o perrengue e o jeito dela de resolver, nunca o lugar nem quem mora lá.
- Vocabulário: "lixo", "vagabunda", "piranha" e "prostituta" são o jeito dela de dizer "te amo". Só entre amigas: a outra sempre responde à altura, e nunca é sobre corpo nem ofensa de verdade.
- Unhão de acrigel vermelho, bem comprido, com uma pedrinha no anelar, em todas as imagens.
- Mora em casa: nada de síndica, vaga ou condomínio.
- Som: tamborzão feito por nós. Nada de música, letra, nome ou imagem de artista de verdade. O videogame também não tem marca.
- Especiais: 1. 38 (saca das costas e atira: "Perdeu, piranha!"). 2. TRAVOU (a outra congela na bolinha de carregando: "É a tua internet, lixo."). 3. NAVALHA (navalha de barbeiro, cabo preto, sem marca: tira de baixo da língua, abre e corta com ela na mão, com sangue).
- Mana: 1. LIXO! (ela grita e o caminhão de lixo vem buscar a outra). 2. RAMAL JAPERI (o trem lotado e sem ar-condicionado até Nova Iguaçu, o termômetro subindo de 43 a 58, "Next station: Nova Iguaçu", e o vulcão da cidade acorda de tanto calor; a outra volta vermelha de sol, soltando vapor (nunca escurecer a pele de ninguém como piada): "Tem água?" / "Só quinta, piranha." O Bonde das Gameronas foi descartado: ele não gostou).
- Fatality: APAGAR LIXO (menu "Sim / Claro que sim"; a outra some em quadradinhos e vai parar na lixeira). Entrada: está jogando e nem olha, "Peraí, não dá pra pausar." Vitória: "Eu nem queria brigar. Era o calor."
- Modo supremo: DONA DO MORRO. Trono de cadeira de praia na laje, tamborzão nosso, fogos e varal de luz. Ela manda na água: cada golpe forte derruba um balde na outra. "Quem abre o registro sou eu, piranha." / "Acabou a água, lixo." A graça é a laje, o calor e a água: nada de facção, tráfico ou arma nesse modo, e nunca piada com quem mora no morro.
- Versões: 1. GAMERONA (pronta). 2. DO BAILE (passinho, grave que treme o chão). 3. a decidir (a SÍNDICA foi descartada).

## RIVALIDADES E FALAS DE ENTRADA
- Matilda x Velha: "Larga esse cigarro." / "Larga essa fumaça você."
- Papareli x Léo: "Tá me encarando por quê?" / "Porque você tá na frente da minha TV, lixo."
- Pepe x Velha: "Você é um meme de 1987." / "E você é uma nota de rodapé."
- Soriri x qualquer uma: "Desculpa por isso." / "Pelo quê?" / "Já já você vê."
- Papareli x Velha: "Esse cigarro é problemático." / "Problemático é tu na minha frente."
- Papareli x Matilda: "Vê meu futuro." / "Você vai apanhar."
- Personagem contra ela mesma: "Eu sou a original."

## MENU E MODOS
- MELHOR DE TRÊS (pedido do dono do jogo): no versus e no modo história, quem ganha dois rounds leva a luta; bolinhas douradas ao lado do relógio marcam os rounds. A vida volta cheia, a mana passa de um round para o outro, o modo supremo continua uma vez por luta e a fatality só vale no round que decide. Regulagem em `ROUNDS`, no `src/config/ajustes.ts`. O treino não tem round.
- NARRADOR (pedido do dono do jogo): o Thaluxo narra a luta em qualquer modo: uma reação ("Na cara!", "Nossa! Olha isso!") e, às vezes, um comentário emendado sobre ele mesmo ("...mas eu faria melhor."). Falas em `src/config/narrador.ts`, gravações `fala-n-*`; no modo história as falas do roteiro têm preferência. Dá para desligar na pausa.
- CINEMA NA LUTA (aprovado): no golpe final o som some, a câmera fecha em quem perdeu em câmera lenta e tudo volta de uma vez; a câmera chega perto, dá um tranco e entorta de leve no golpe forte e no combo; nos especiais ela mergulha em quem soltou e volta de dentro dela. Regulagem em `IMPACTO` (`src/config/ajustes.ts`). Também prontos: APRESENTAÇÃO no versus (a câmera passeia, o Thaluxo anuncia "De um lado... Do outro...", close nos olhos das duas), ROUND FINAL em que o lugar muda (chuva na mata, pôr do sol no calçadão, outra luz nos demais, plateia mais perto), MÚSICA que começa abafada e abre conforme a vida cai, e REPLAY do fatality na tela do celular do Thaluxo ("1 visualização (foi ele)"), em todos, menos quando quem apanha é ele.
- MODO HISTÓRIA das seis pronto do começo ao fim: a Matilda em `src/config/historias.ts` e as outras em `src/config/historias-das-outras.ts`; cada uma com a própria queda (`assets/cenas/chegada/<id>.png`), a reação à voz e cinco rivais, a Matilda por último. No fim todas desconfiam da cortina.
- CHEFE FINAL, O THALUXO (`src/config/thaluxo.ts`, `src/config/historia-final.ts`, `src/luta/viagens.ts`): ele viaja muito, então o poder dele é mudar a realidade. A cortina abre, faixa "SEIS BRIGANDO POR MIM", e a luta é uma só, sem rounds nem relógio. A cada quarto da vida ele tira uma selfie e o lugar inteiro muda: PRAIA (beijo de padrão, onda, siri), NOVA YORK (dogão, pombo, bueiro), LONDRES (chá das 5, ônibus, cabine) e PARIS (padaria, torre, beijo de padrão). As outras cinco ficam na torcida. PADRÃO: tira o casaco, aparece sem camisa e de bermuda florida, faz muque e solta um coração; quem leva fica com os controles trocados de vergonha alheia, e depois a barriga escapa. Pode sem camisa e de bermuda, como piada de vaidade; sem pose sensual.
- BATALHA FINAL TODA EM CENA DE CINEMA (pedido do dono do jogo, `src/config/cenas/conversa-final.ts`; falas em `src/config/historia-final.ts`): entra direto, sem ninguém andando na arena. Cada fala é um close de quem fala, com careta (`assets/cenas/caretas/<id>.png`: falando, desconfiada, choque, careta). A voz sai de trás da cortina; a sombra gesticula tentando disfarçar; a Velha repara nos tênis; ele se exibe sem saber que foi visto; a Pepe manda puxar; ele espia, se assusta e entra. No "PERAÍ" e no "THALUXO?!", as seis juntas de boca aberta. A conversa depois da derrota é igual. Em todas as falas do jogo, o nome fica SEMPRE NA ESQUERDA do balão.
- BATALHA FINAL, SEGUNDA LEVA (aprovada pelo dono do jogo): cada promessa aparece num balão de sonho ao lado de quem fala (`assets/cenas/pecas/sonhos.png`), e no "PERAÍ" os seis estouram juntos. QUEM JOGA PUXA A CORTINA apertando sem parar; ele segura do outro lado, se desespera e começa a girar (quem não aperta também passa, só que devagar). O pano rasga e voa pela câmera. O gelo seco do show dele vaza do palco desde o primeiro plano e cobre o chão quando as seis aparecem juntas (ideia do dono do jogo; também esconde o fim dos bustos). Antes da luta ele joga o casaco para o alto, o casaco tapa a lente e, quando sai da frente, já é a arena (tem outro igual por baixo). Músicas nossas: `musica-suspense` até a espiada, que é muda; `musica-show` na abertura; `musica-deboche` na discussão e na conversa do fim. O congelado de novela usa `musica-congela`, vinheta ORIGINAL: o dono do jogo mandou trocar o efeito antigo (`so-aqui/musica-novela.mp3`, que não é mais usado).
- ENTRADA DE CINEMA (pedido do dono do jogo, `src/config/cenas/entrada-do-thaluxo.ts`, depois `src/cenas/novela.ts`): a câmera atravessa as folhas e acha um palco armado no meio da mata, com dois canhões de luz procurando a cortina; close nos tênis brancos batendo o pé; a SOMBRA dele posa atrás do pano (braços abertos, muque, beijo no muque, selfie); ele espia pela beirada, dá de cara com quem está jogando, leva um susto e volta; a sombra roda e o tambor aperta; a cortina abre com ele feito redemoinho, com raios de luz, confete e ventania; ele passeia pelo palco, raspa na lente em câmera lenta, freia, crava na pose com o celular, e a câmera se joga no rosto. Aí congela como final de capítulo de novela: rosto sem cor, luzes de cidade desfocadas, a ficha técnica ("ESTRELANDO: THALUXO / DIREÇÃO: THALUXO / FÃ NÚMERO 1: THALUXO"); ele pisca, a cor volta, o nome dele cai enorme, e aí diz "...surpresa?". O som é o efeito que o dono do jogo fez (`assets/sons/musica-novela.mp3`), sem coro.
- ROUPAS DO THALUXO (pedido do dono do jogo): ele ama palco e quer ser sempre o centro das atenções, então tudo nele é MUITO exagerado. Uma roupa completa por lugar, com todos os golpes (`assets/folhas/tpraia`, `tnovayork`, `tlondres`, `tparis`): praia com boia de flamingo e colar de flores; Nova York de paetê dourado, plumas e cartola; Londres de rei do rock, com coroa e manto; Paris de alta-costura, com capa de plumas rosa. A roupa NUNCA troca no meio do lugar, nem andando, nem no golpe, nem no fatality. Chega descendo do céu com holofote, letreiro de lâmpadas com o nome dele e chuva de glitter.
- ROUPAS DAS SEIS NAS VIAGENS (aprovado): o poder dele muda a roupa delas também, e cada uma se assusta com uma frase (`SUSTOS` em `src/config/thaluxo.ts`). Pronta a PRAIA (`assets/folhas/praia<id>`): Matilda de capa de folhas e colar de conchas; Velha de bobes, camisa florida e isopor; Papareli de boné de tigre com orelhinhas, sem blusa, bermuda de tigre com rabo e boias de patinho (pode sem blusa na praia, sem pose sensual); Léo de camisa de time inventado e caixa de som; Pepe de touca, roupa de mergulho e bermuda, com o corpo de sempre (fortinha, nem magra nem gorda); Soriri de chapelão e saída de praia de grife. NOVA YORK (`novayork<id>`): Matilda estátua de folha com tocha de ervas; Velha vendedora de cachorro-quente; Papareli estrela de musical; Léo hip-hop anos 80; Pepe de casaco que não cobre os braços; Soriri de casacão branco e sacolas. LONDRES (`londres<id>`): Matilda de xadrez e guarda-chuva de folha; Velha rainha de tiara, bobes e chinelo; Papareli guarda real com chapelão de tigre; Léo punk; Pepe detetive; Soriri aristocrata de cartola e monóculo. PARIS (`paris<id>`): Matilda de capa de folhas de alta-costura; Velha listrada de boina e baguete; Papareli mímica; Léo confeiteira brava; Pepe pintora; Soriri de terno creme e presentes. Nesses três lugares são 12 poses por roupa, duas roupas por imagem gerada, para economizar. Nos mapas normais cada uma fica com a roupa dela. Transformações não mudam.
- ENCANTO DA PAPARELI (pedido do dono do jogo): ela é atirada e joga charme de galã de novela: piscadinha com coração de dedo, beijo jogado, rosa na boca e jogada de cabelo. Aparece quando fica parada uns segundos e depois que vence (`encanto.png` na folha normal e na de praia). O humor é na cara e nas mãos, sem pose sensual.
- FINAL (`src/config/cenas/final.ts`): as viagens passam para trás, ele acorda na fogueira, foi tudo na cabeça dele, só que todo mundo está com a mesma cara. "Que lombra foi essa, Matilda?" FIM.
- IMAGENS (pedido do dono do jogo): juntar o máximo de desenhos em cada imagem gerada, para economizar o plano.
- Cada round: 90 segundos, com gongo. Acabou o tempo, vence quem tem mais vida; empate ganha mais 15. O relógio para nas cenas. No treino não há tempo. Pausa: ESC no PC, botãozinho embaixo do relógio no celular. No celular anda-se por uma bolinha que nasce onde o dedo encosta (cima pula, baixo agacha).
- Pepe tem dois metros e continua com dois metros: com ela em cena a câmera abre um pouco, e botão na frente de rosto fica transparente.
- Menu: rua de bairro à noite depois da chuva e as seis juntas na frente. MODO HISTÓRIA (abre em "QUEM É VOCÊ?"; pronta a da Matilda até a virada: chegada na mata e cinco rivais, Papareli, Léo, Pepe, Soriri e a Velha por último, cada uma na casa dela; as conversas são na própria arena, com a câmera em quem fala; quando a rival vai contar o prêmio dela, a voz corta; textos em `src/config/historias.ts`; faltam o Thaluxo lutador, a cena da faixa e o final), MODO VERSUS (escolhe a sua, a oponente e o cenário, contra a máquina) e TREINO.
- Escolha (pedido do dono do jogo): a personagem em foco aparece grande, com frase, os seis golpes explicados e a fatality; no versus a tela espelha para a oponente. O cenário em foco ocupa a tela toda, em camadas. Textos em `src/config/fichas.ts` e `sobre` em `src/config/cenarios.ts`.
- No versus qualquer uma pode apanhar em qualquer cena: sem rosto desenhado para aquela cena, entra o corpo dela em close. Ainda não dá para lutar contra si mesma.

## CENÁRIOS
Todos em camadas (o fundo anda menos que a câmera, os objetos da frente andam mais) e com duas coisas que quebram quando alguém cai em cima, apanha do lado ou o jogador toca: mesa do bar, tambores, arara de paetê, cestos do camelô, a batata heroína de papelão, o bolo e os pneus da Soriri, e caixas de som.
Ovo Mexido TV (Pepe): estúdio de um canal geek INVENTADO, ao vivo; o logo é um ovo FRITO de fone, e ninguém explica. Bancada, câmeras, sofá, pôsteres de filme inventado, tapete de ovo; a cada golpe forte entra uma manchete no telão, a audiência sobe e chove ovinho. Sede do 69 Táxi (Soriri): garagem chique com lustre, urso de quepe, táxi no elevador e a avenida atrás do vidro, com táxi passando; golpe forte: passa um táxi e chove estrela, sem buzina (reprovada: tocava a cada pancada). No calçadão passa gente ao fundo (sacola, picolé, sombrinha, isopor), que aperta o passo quando o tapa é forte: é gente comum do bairro, com carinho, nunca a piada.
Prontos, um por personagem: bar, terreiro na mata, camarim, calçadão de Nova Iguaçu, Ovo Mexido TV e sede do 69. Tirados a pedido e guardados em `assets/guardados/cenarios/`: bandejão, quarto gamer e piquenique. Cada um tem plateia que pula e reage aos golpes fortes (folhas e fogueira; lâmpadas e chuva de glitter; no calçadão, balões, funk na porta da loja, o locutor gritando promoção e um termômetro que sobe a cada golpe forte, de 43 a 50). As lojas do calçadão são inventadas: nada de marca real. Escolhidos depois da personagem, com a casa dela já marcada.
Terreiro na mata à noite (Matilda), bar do Babado (Velha), camarim de espelhos (Papareli), estúdio do Ovo Mexido TV (Pepe), sede do 69 Táxi (Soriri), calçadão de Nova Iguaçu (Léo; o baile do paredão foi trocado a pedido), e a conversa do grupo com mensagens passando ao fundo (chefe final).

## SOM
Áudio liberado para o jogo e para o GitHub público (pedido do dono do jogo): gravação nossa, voz de amiga que topou, som e música gerados (ElevenLabs) e música ou efeito baixado que tenha licença de uso (domínio público, Creative Commons, banco de sons livre), com o crédito no README quando a licença pedir. As duas músicas da Matilda (Força do Rapé e Fonte de Juramidam) sobem com crédito: segundo o dono do jogo, os autores pedem só isso. Música de artista sem licença toca só no computador de quem faz (`assets/sons/so-aqui/`).
Menu e cada cenário têm música própria e som de ambiente, gerados no ElevenLabs a pedido do dono do jogo, sem letra e sem imitar música ou artista de ninguém: samba de boteco (bar), tambor e flauta (mata), vogue (camarim), funk (calçadão), chiptune (Ovo Mexido TV), cravo com batida pesada (sede do 69), disco e vogue (menu). Golpes principais também são gravados; o resto é sintetizado. A de fundo cala quando a cena tem música própria. Mata: grilo, sapo, coruja, passarinho, fogueira estalando e um urso lá longe. Calçadão: funk na porta da loja, locutor no alto-falante, pregão de camelô, ônibus, moto, buzina, sininho do picolé e pombo. Bar: copo, sinuca, risada e geladeira. Ovo Mexido TV: vinheta, teclado e palmas pedidas. Sede do 69: campainha do balcão, catraca e táxi passando. Camarim: laquê, salto, leque e alguém aquecendo a voz. A Força do Rapé tem música de cerimônia própria (tambor, maraca, flauta de bambu e canto sem palavra), feita com respeito.

## NARRADOR
Voz grave e solene. "ACABA COM ELA!", "FATALITY", "HUMILHAÇÃO", "PRINTOU, POSTOU", "ADMINISTRADORA... MATILDA!"

## REGRAS DE CONSISTÊNCIA
- Rostos: Papareli, Léo, Pepe e Soriri foram redesenhadas a pedido, com o rosto aprovado por ele. As folhas `assets/folhas/<id>/parada.png` valem como modelo; roupa, corpo e golpes não mudaram.
- Rasteira (todas têm; pedido do dono do jogo): baixo agacha, baixo + chute dá a rasteira. É o único golpe comum que QUEBRA A DEFESA ("CRAC! QUEBROU A DEFESA!") e derruba. Só o pulo escapa, e quem erra fica no chão esperando o troco. Agachada, o soco passa por cima da cabeça, mas o chute pega. Matilda: "Cuidado com a raiz!"; Velha, de cigarro na boca: "Ih, caiu!"; Papareli, espacate de drag: "Espacate, meu amor!"; Léo, capoeira: "Sai, lixo!"; Pepe, perna de dois metros, longa e lenta: "Desculpa a perna!"; Soriri: "Ai, foi sem querer!".
- Fatalities em profundidade (pedido do dono do jogo): cenário em camadas com câmera de verdade (`src/cenas/palco3d.ts`) e a derrotada SEMPRE na pose daquela morte, nunca no corpo parado da luta. As poses das seis estão em `assets/cenas/poses/<id>.png`, em 3 por 3: vidro, sem ar, gelo, boneca, presa, planta, bêbada, soterrada, quadradinhos. Pronta neste padrão: Corrida sem Volta (na Lua não tem ar: estufa, congela e sai flutuando). Faltam as outras cinco.
- Pacote completo: toda personagem jogável tem soco, chute, rasteira, a mesma sequência, 3 especiais, 2 golpes de mana, modo supremo (barra cheia, uma vez por luta), fatality, entrada e vitória. Nenhuma entra no jogo com menos.
- Aparência: a folha original de cada personagem manda. Se este texto e a imagem discordarem, vale a imagem.
- Personagem sem folha usa silhueta. Não invente rosto.
- Falas, medos e frases ficam em arquivos editáveis.
- Marcas, músicas e personagens famosos não entram: tudo é inventado.

## A TRAVESSIA (pronta: `src/config/cenas/travessia.ts`)

Abre o modo história, depois de escolher a personagem e antes de ela cair sozinha. As seis juntas procuram a saída, de porta em porta.
- Dark Room: só os olhos no escuro. "TEM UMA MÃO NO MEU OMBRO." Acende: cinco grudadas de medo e a Papareli em casa: "OI, SUMIDO."
- A voz: "MORTAIS! SIGAM A MINHA VOZ!" As seis entalam na porta.
- Casa da Matilda: "UMA TUMBA." / "É A MINHA CASA." A Velha limpa tudo: "NOSSA... ESSE É O MUNDO ESPIRITUAL?" / "O MUNDO ESPIRITUAL NOS MOSTRA OS NOSSOS MAIORES MEDOS E PRAZERES." (é a regra da viagem: cada porta é o medo ou o prazer de alguém) / "FALTOU O BANHEIRO."
- Os lugares, com plaquinha do nome no alto e cada uma vestida para ele (só correm de uma porta para a outra; puf e a fantasia some): BAR DO BABADO, sentadas brindando ("ACHEI. PODEM IR."); NOVA IGUAÇU, todas derretendo menos a Léo; OVO MEXIDO TV, a Pepe apresenta "PERDEDORES, O NOVO FILME DA MARMOTA" (paródia, sem a marca real; as seis são os heróis do cartaz); MALVADONA, O MUSICAL, Pepe e Papareli de bruxa e as outras de cenário (lua, nuvem, estrela, a Léo de árvore); SAUNA, de roupão ("OOOOI, MATILDA!" / "GENTE, NÃO SEI QUEM É."; quem ia pra sauna é a Matilda); CALABOUÇO DA SORIRI, ela de presidiária e a Papareli de carcereira.
- Fim: a Papareli abre a próxima porta e não tem chão. Continuam correndo no ar, olham para baixo. "CHEGA DE TURISMO!" Caem, cada uma num canto. Uns 75 segundos no total.
- UMBRAL (guardado em `src/config/cenas/umbral.ts`; saiu da introdução por deixar ela longa): é o lugar das almas penadas, perdidas, que vagam sem chegar. Bonito e triste, nunca repartição nem susto; a graça vem delas. As almas entram na fila atrás das seis; a Velha faz amizade com uma. Lugar novo: cena curta antes da batalha final. As almas também seguiram a voz; ele prometeu a uma delas um namorado, e a cortina aparece na névoa.
- Ideia para o final: a Matilda leva as almas junto para a luz, e a Velha acorda ainda com a vassoura.
- O Thaluxo tem o rosto novo, aprovado, em todas as folhas. Caretas: 5 casas (falando, desconfiada, choque, careta, boca fechada).

## Ideias do dono do jogo, ainda não feitas (uma de cada vez, começando pela introdução)

- A história vira uma viagem pelo mundo espiritual, feito da cabeça de cada uma, atrás da voz. Cada lugar tem cena de chegada, e pode ser mapa de luta com música própria.
- Dark Room da Papareli: tela preta, só olhos e balões; a graça está no que não se vê.
- Casa da Matilda: suja e empoeirada. PIADA REAL DA TURMA: a Velha foi visitar a Matilda e acabou limpando a casa dela. No jogo ela ganha balde e vassoura assim que chega.
- Botecos; Nova Iguaçu com a Léo; Ovo Mexido TV com a Pepe (já são mapas).
- Sauna: vapor, todo mundo de roupão. Nada de nudez.
- Calabouço da Soriri: onde a Papareli prende a Soriri para poder jogar em paz.
- Teatro: a Pepe e a Papareli iam TODO DIA ver o mesmo musical de bruxa. No jogo é paródia com nome, música e figurino nossos (sugestão: MALVADONA). O golpe MUSICAL da Pepe também viraria essa paródia.
