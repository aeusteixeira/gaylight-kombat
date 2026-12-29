import type { Pose } from '../../arte/folhas';
import type { Som } from '../../som/som';

/** Vai do primeiro ao segundo valor durante o plano. */
export type DeAte = [number, number];

export interface Camada {
  /** imagem: 'matilda/olhos' = assets/cenas/matilda/olhos.png. adversaria: recorte da folha dela.
   *  tunel: fumaca vindo para a camera. folhas: folhas voando. olhar: os olhos dela, com a pupila crescendo
   *  (assets/cenas/olhares/<id>.png). mandala: gira, entorta e troca de cor. medo: o de config/medos.ts. */
  tipo: 'imagem' | 'adversaria' | 'tunel' | 'folhas' | 'olhar' | 'mandala' | 'medo';
  imagem?: string;
  pose?: Pose; // da adversaria
  /** Centro da camada em fracao da tela: 0.5 e o meio. */
  x?: DeAte;
  y?: DeAte;
  /** adversaria: encosta o nariz neste ponto da primeira imagem do plano (fracao da imagem).
   *  x e y passam a ser o quanto ela ainda esta longe dele. */
  noPonto?: [number, number];
  /** adversaria: usa a arte de perfil dela, se existir. Tamanho em relacao a imagem do plano.
   *  Quando encosta no ponto, troca para a segunda cara. */
  rosto?: DeAte;
  arte?: 'cha'; // outra dupla de caras: assets/cenas/rostos/<id>-cha.png
  trocaEm?: number; // em que parte do plano (0 a 1) entra a segunda cara
  pupila?: DeAte; // olhar: 1 = toma a iris inteira
  matiz?: DeAte; // mandala: giro das cores, em graus
  /** imagem: 1 = cobre a tela. adversaria: altura do corpo em alturas de tela. folhas e tunel: velocidade. */
  zoom?: DeAte;
  alfa?: DeAte;
  giro?: DeAte;
  tinta?: number;
}

export interface Plano {
  dura: number; // ms
  camadas: Camada[];
  fundo?: number;
  tremor?: DeAte; // em pixels
  veu?: { cor: number; alfa: DeAte }; // cor por cima de tudo. Sem branco e sem pisca-pisca.
  palpebras?: boolean; // a tela se abre do meio, como um olho
  sons?: { em: number; som: Som }[]; // em = ms desde o comeco do plano
  texto?: string;
}

/** Uma cena inteira. O dano e o que acontece depois ficam no golpe da personagem. */
export interface Cena {
  id: string;
  texto?: { cor: string; contorno: string };
  planos: Plano[];
}
