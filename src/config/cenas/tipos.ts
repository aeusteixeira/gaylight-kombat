import type { Ritmo } from './ritmo';
import type { Pose } from '../../arte/folhas';
import type { Musica } from '../../som/musicas';
import type { Som } from '../../som/som';

/** Vai do primeiro ao segundo valor durante o plano. */
export type DeAte = [number, number];

/** suave: comeca e termina devagar. bate: chega rapido e assenta. acelera: vem devagar e dispara. */
export type Curva = 'suave' | 'bate' | 'acelera';

/** Um instante de uma peca ou da camera da cena em profundidade. `em` vai de 0 a 1 no plano; o que faltar continua igual. */
export interface Chave { em: number; x?: number; y?: number; z?: number; giro?: number; alto?: number; alfa?: number; curva?: Curva | 'reta' }

/** Quem esta na cena em profundidade. Escolha um desenho: `imagem`, `peca`, `pose` ou `vitima`. */
export interface Ator {
  imagem?: string; // {ela} vira o id da adversaria
  peca?: [folha: string, n: number]; // assets/cenas/pecas/<folha>.png, casa n
  pose?: Pose; // corpo da adversaria na folha de luta
  quadro?: number; // qual desenho da pose, contando do 0
  minha?: boolean; // `pose` do corpo de quem esta jogando, e nao da adversaria
  rodopia?: { voltas: number; freia: boolean }; // gira feito peao de papel durante `quando`: freia ate parar de frente, ou pega impulso
  /** Pose de derrota em assets/cenas/poses/<id>.png: 0 vidro, 1 sem ar, 2 gelo, 3 boneca, 4 presa, 5 planta, 6 bebada, 7 soterrada, 8 pixels. */
  vitima?: number;
  cara?: 0 | 1 | 2 | 3; // assets/cenas/cha/<id>.png: 0 bebendo, 1 sem entender, 2 levando o soco, 3 ja viveu isso
  vida?: number; // assets/cenas/vidas/<id>.png: quem a adversaria ja foi, 0 a 7 na ordem das eras
  esmagada?: 0 | 1; // assets/cenas/esmagadas/<id>.png: 0 com dor, 1 pior ainda
  recado?: { texto: string; cor: string; fundo?: string; meio?: true; contorno?: string }; // letras numa caixinha; x marca o comeco dela, ou o meio
  chaves: Chave[]; // alto: altura em telas a distancia 1
  pe?: boolean; // x, y marcam os pes, e nao o meio
  repete?: number; // faixa: quantas copias para cada lado
  semFim?: boolean; // com `repete`: as copias acompanham a camera, e a faixa nunca acaba
  ordem?: number; // pinta como se estivesse nesta distancia, sem mudar o tamanho: chao de perto que nao pode cobrir ninguem
  junto?: boolean; // x conta a partir da camera: corre junto com ela
  quando?: [number, number];
  balanca?: { quanto: number; ritmo: number; giro?: number };
  cobre?: boolean; // fundo: cresce se preciso para nunca sobrar borda dos lados
  sacode?: number;
  vira?: boolean;
  menos?: string; // nao aparece quando a adversaria e esta (id): ninguem contracena consigo mesma
  so?: string; // so aparece quando a adversaria e esta
  tinta?: number;
  anima?: { casas: number[]; ms: number; uma?: boolean }; // peca que se mexe: troca de casa a cada `ms`; uma: passa por todas uma vez so, durante `quando`
  respira?: { quanto: number; ritmo: number }; // estica e encolhe de leve a partir do pe, para o desenho parado parecer vivo
  luz?: number; // em vez de desenho: clarao redondo desta cor, tremendo como fogo
  esfuma?: 'esquerda' | 'direita' | 'beiras'; // na tela, este lado vai se desmanchando ate ficar transparente (e o pe tambem, um pouco); beiras: so as bordas
}

/** Cena em profundidade (src/cenas/palco3d.ts). z e a distancia; a camera anda entre as pecas. */
export interface Mundo {
  camera: Chave[];
  mao?: number; // balanco da camera
  lente?: number; // 1 = normal; menor = camera aberta: cabe mais cena
  ritmo?: Ritmo; // acelera e freia a tomada inteira; `em` passa a contar o caminho, e nao o tempo
  trilho?: { y: number; cor: number; meia: number }; // linha do tempo: raio de luz no chao, da camera ate o horizonte, com riscos de luz em volta
  /** Constelacao: estrelas que se ligam uma por uma durante `quando` e se apagam ate `some`. Pontos em fracao do quadrado
   *  de lado `alto` com centro em x, y, z; cada traco liga dois pontos. */
  constelacao?: { x: number; y: number; z: number; alto: number; quando: [number, number]; some: number; pontos: [number, number][]; tracos: [number, number][] };
  atores: Ator[];
  /** Pontinhos soltos no espaco: estrela, chuva, poeira. anda: por segundo. rastro: 1 = risca o caminho inteiro. */
  campos?: { quantos: number; cor: number; tam: number; z?: [number, number]; anda?: [number, number]; rastro?: number; alfa?: number }[];
}

export interface Camada {
  /** imagem: 'matilda/olhos' = assets/cenas/matilda/olhos.png. adversaria: recorte da folha dela.
   *  tunel: fumaca vindo para a camera. folhas: folhas voando. olhar: os olhos dela, com a pupila crescendo
   *  (assets/cenas/olhares/<id>.png). mandala: gira, entorta e troca de cor. medo: o de config/medos.ts.
   *  pauta: papel que desenrola com `linhas`. copos: a mesa vai enchendo. relogio: as horas voam.
   *  textao: `linhas` aparecendo uma por uma e crescendo. objeto: desenho solto andando aos pulinhos.
   *  menu: titulo e opcoes de `linhas`, ou a porcentagem de `contador`. apaga: ela sumindo em quadradinhos. barra: a do trem, na cara da adversaria.
   *  desaba: a adversaria de pe, a sombra crescendo, e no lugar dela aparece `imagem` ({ela} vira o id dela).
   *  olhos: vao se abrindo no escuro, um por um, e todos olham para a frente.
   *  carimbo: desce, bate e deixa `linhas` escrito.
   *  chuva: `cai` despenca do ceu em cima do ponto x, y e empilha; com `abre`, os cofres abrem e jorram dinheiro.
   *  frota: a adversaria na rua (`imagem`) e o bando de taxis chegando junto; o da frente leva ela no capo e a camera corre atras.
   *  ceu: `imagem` bem alta, com nuvens e cofres em varias distancias; `fase` diz se a camera sobe e eles surgem, ou se mergulham.
   *  saraivada: os cofres chegam todos juntos ao chao e abrem. dinheiro: o que jorra deles, ela saindo do monte, e o cofre atrasado.
   *  explosao: a bola de fogo crescendo no ponto x, y, com os pedacos de assets/cenas/pecas/taxi.png voando.
   *  app: a tela do celular com a corrida sendo avaliada, uma estrela por vez.
   *  solta: `casa` de uma folha de pecas, ou o corpo da adversaria em `pose`, de pe em x, y (com noPonto, a partir desse ponto da
   *  primeira imagem). zoom e a altura, em telas ou em alturas da imagem. So aparece durante `quando`.
   *  mundo: cena em profundidade, com camera de verdade.
   *  caixinha: a adversaria lacrada na caixa de colecao; `linhas` vai na etiqueta.
   *  clima: chuva, faiscas ou riscos na frente da camera, ou os farois de `pontos` acendendo na primeira imagem.
   *  faixa: apresentacao do supremo: a cara dela cruza a tela numa faixa, com `linhas[0]` do lado.
   *  broto: a semente cai na cabeca dela e nasce uma folhinha. planta: o vaso com a cara dela. */
  tipo: 'imagem' | 'adversaria' | 'tunel' | 'folhas' | 'olhar' | 'mandala' | 'medo' | 'broto' | 'planta' | 'pauta' | 'copos' | 'relogio' | 'carimbo' | 'textao' | 'objeto' | 'menu' | 'apaga' | 'barra' | 'desaba' | 'olhos' | 'chuva' | 'frota' | 'explosao' | 'ceu' | 'saraivada' | 'dinheiro' | 'app' | 'clima' | 'faixa' | 'solta' | 'caixinha' | 'mundo';
  mundo?: Mundo;
  casa?: [folha: 'taxi' | 'nuvem' | 'explosao' | 'cofre', n: number]; // solta
  vira?: boolean; // solta: espelha
  sacode?: number; // solta e caixinha: tremida, em pixels
  imagem?: string;
  /** imagem: o que nao pode ser cortado em tela larga. 0 guarda o topo, 1 a base; sem isso, corta igual. */
  foco?: number | DeAte;
  /** imagem: peca recortada da primeira imagem do plano, do mesmo tamanho dela. Gira e cresce em volta deste ponto (fracao da
   *  imagem) e anda junto com ela; zoom vira relativo, e x e y viram o quanto ela se afasta do lugar.
   *  faixa: o ponto da imagem que fica no meio da faixa. */
  peca?: [number, number];
  curva?: Curva; // imagem
  /** faiscas e riscos: saem de x, y. */
  fase?: 'sobe' | 'desce'; // ceu
  clima?: 'chuva' | 'faiscas' | 'riscos' | 'farois';
  pontos?: [number, number][]; // farois: onde ficam, em fracao da primeira imagem
  pose?: Pose; // da adversaria
  /** adversaria: usa o corpo de quem deu o golpe, virado para a direita. */
  propria?: boolean;
  /** adversaria: pula no ritmo (ms por passo) e troca de quadro; quem tem um quadro so vira de lado. */
  danca?: number;
  /** Centro da camada em fracao da tela: 0.5 e o meio. */
  x?: DeAte;
  y?: DeAte;
  /** adversaria: encosta o nariz neste ponto da primeira imagem do plano (fracao da imagem).
   *  x e y passam a ser o quanto ela ainda esta longe dele. */
  noPonto?: [number, number];
  /** adversaria: usa a arte de perfil dela, se existir. Tamanho em relacao a imagem do plano.
   *  Quando encosta no ponto, troca para a segunda cara. */
  rosto?: DeAte;
  arte?: 'cha' | 'bar' | 'assembleia' | 'textao' | 'semouvido' | 'trem' | 'grito' | 'role' | 'formada'; // outra dupla de caras: assets/cenas/rostos/<id>-cha.png
  trocaEm?: number; // em que parte do plano (0 a 1) entra a segunda cara
  amassaEm?: number; // adversaria: em que parte do plano ela e esmagada
  cai?: 'cofre' | 'taxi'; // chuva
  abre?: number; // chuva: em que parte do plano (0 a 1) os cofres abrem
  quando?: [number, number]; // app: parte do plano (0 a 1) em que aparece
  linhas?: string[];
  placaEm?: [number, number, number]; // objeto: centro e largura da placa onde `linhas` e escrito
  contador?: string; // pauta: cabecalho; o # vira um numero que sobe ate `ate`
  conta?: DeAte; // menu: de quanto a quanto vai o # do contador; sem isto, 0 a 99
  ate?: number;
  horas?: DeAte; // relogio: 22 a 29 = das 22:00 as 05:00
  pupila?: DeAte; // olhar: 1 = toma a iris inteira
  brota?: boolean; // planta: cresce do vaso para cima e a cara aparece no fim
  gotas?: [number, number]; // planta: agua caindo deste ponto da imagem do plano
  tapinhas?: number[]; // planta: momentos do plano (0 a 1)
  vizinhas?: boolean; // planta: outros vasos ao lado
  matiz?: DeAte; // mandala: giro das cores, em graus
  /** imagem: 1 = cobre a tela. adversaria: altura do corpo em alturas de tela. folhas e tunel: velocidade. */
  zoom?: DeAte;
  anda?: DeAte; // y so se mexe entre estas partes do plano (0 a 1)
  alfa?: DeAte;
  giro?: DeAte;
  tinta?: number;
}

export interface Plano {
  duelo?: true; // espera o JA! (hora sorteada) e quem apertar primeiro; depois segue para um dos finais de `duelo` da cena
  dura: number; // ms
  camadas: Camada[];
  fundo?: number;
  tremor?: DeAte; // em pixels
  camera?: { zoom?: DeAte; em?: [number, number]; giro?: DeAte; curva?: Curva }; // chega perto do ponto `em` (fracao da tela)
  lenta?: { de: number; ate: number; vel: number }; // camera lenta entre estes ms do plano
  congela?: { em: number; dura: number }; // no impacto: tudo para, vira silhueta com riscos, e volta tremendo
  silencio?: [number, number]; // cala tudo a partir deste ms, por tantos ms, para a pancada seguinte pesar
  musica?: Musica; // comeca neste plano e cala no proximo que tiver `musica` ou `calaMusica`
  calaMusica?: boolean;
  ambiente?: string; // som sem fim (assets/sons/<nome>.mp3); segue pelos planos seguidos que pedem o mesmo
  borrao?: boolean; // entra com a camera virando depressa, em vez de corte seco
  luta?: number; // 0 a 1: quanto da luta parada aparece atras
  escuro?: [entra: number, sai: number]; // passagem de cinema: vem do escuro em tantos ms, e volta para ele nos ultimos tantos
  veu?: { cor: number; alfa: DeAte }; // cor por cima de tudo. Sem branco e sem pisca-pisca.
  palpebras?: boolean; // a tela se abre do meio, como um olho
  sons?: { em: number; som: Som; nota?: number }[]; // em = ms desde o comeco do plano
  fala?: string; // narracao gravada: assets/sons/fala-<nome>.mp3, 150 ms depois de entrar o plano (ferramentas/gera-voz.mjs)
  texto?: string;
  textoDela?: Record<string, string>; // no lugar de `texto`: um para cada adversaria, pelo id
  deNovo?: string; // no lugar de `texto` quando esta cena ja passou nesta luta
  textoEm?: { x?: number; y?: number; tam?: number }; // em fracao da tela; sem isto, embaixo no meio
  falaAte?: number; // ms em que a legenda sai, para a cena seguir calada
  falaEm?: number; // ms ate o balao aparecer, para a fala nao entregar a piada antes
  nome?: { texto: string; cor: number }; // quem fala: o texto vai num balao, com esta plaquinha na esquerda
  lugar?: string; // plaquinha com o nome do lugar, no alto a direita
  precisa?: string; // sem esta imagem de assets/cenas, o plano nem aparece
  aperta?: number; // so anda se a pessoa apertar sem parar: quantas vezes para chegar ao fim (parada, anda sozinho bem devagar)
  novela?: boolean; // este plano e o congelado de fim de capitulo (src/cenas/novela.ts)
  titulo?: string; // letra enorme no meio da tela
  replay?: boolean; // de novo, do outro lado e na tela do celular do Thaluxo
}

/** Uma cena inteira. O dano e o que acontece depois ficam no golpe da personagem. */
export interface Cena {
  /** Cena jogada: depois do plano com `duelo`, entra `ganha` se quem soltou o golpe foi mais rapido, ou `perde`. */
  duelo?: { ganha: Plano[]; perde: Plano[] };
  id: string;
  musica?: Musica; // comeca com a cena e se apaga aos poucos depois dela (src/som/musicas.ts)
  faixa?: number; // altura das faixas pretas; sem isto, 84
  baixo?: boolean; // balao de fala fininho, de uma ou duas linhas: sobra mais tela para a cena
  rodape?: number; // faixa de baixo mais alta que a de cima, com o texto dentro dela
  vinheta?: number; // 0 a 1: beiras da imagem mais escuras, como lente de cinema
  livre?: boolean; // fora da luta: PULAR desde a primeira vez, e o toque adianta para o proximo plano
  texto?: { cor: string; contorno: string };
  planos: Plano[];
  /** Tres planos sorteados destas opcoes, sem repetir, encaixados depois de um dos fixos. horas: a do relogio em cada um. */
  sorteia?: { depoisDo: number; opcoes: Plano[]; horas: DeAte[] };
}
