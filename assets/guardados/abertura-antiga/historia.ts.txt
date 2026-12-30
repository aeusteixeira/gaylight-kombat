import type { Som } from '../som/som';

/** Uma pagina da abertura. imagem: assets/cenas/<pasta>/<nome>.png. zoom, x e y vao do primeiro ao segundo valor. */
export interface Pagina {
  imagem: string;
  texto: string;
  zoom: [number, number];
  x?: [number, number];
  y?: [number, number];
  /** Segunda cara da folha de rostos, por cima, no lado direito. */
  rosto?: string;
  tremor?: number;
  som?: Som;
}

export const HISTORIA: Pagina[] = [
  {
    imagem: 'historia/reuniao', zoom: [1.02, 1.12],
    texto: 'UM BELO DIA, DEPOIS DE MUITO ESFORÇO, OS AMIGOS DEAD BY GAYLIGHT SE REUNIRAM EM SP. TODOS ESTAVAM LÁ. ATÉ A LÉO, A GAMERONA.',
  },
  {
    imagem: 'matilda/fogueira', zoom: [1.02, 1.12], som: 'fogo',
    texto: 'MATILDA, A ANTA, ESTAVA MUITO ANIMADA E FEZ UMA SURPRESA: UMA CERIMÔNIA DE AYAHUASCA, COM UMA ERVA QUE ELA MESMA CULTIVOU!',
  },
  {
    imagem: 'matilda/fogueira', zoom: [1.5, 1.6], x: [0.68, 0.69], y: [0.88, 0.9], rosto: 'rostos/velha-cha', som: 'gole',
    texto: 'APÓS MUITA RELUTÂNCIA DA VELHA E DA PEPE, O GRUPO CEDEU E PARTICIPOU DO RITUAL. FOI QUANDO TUDO DEU ERRADO!',
  },
  {
    imagem: 'historia/portal', zoom: [1.02, 1.14], tremor: 3, som: 'tunel',
    texto: 'DAS RAÍZES DAS ERVAS E DO CACHIMBO, UM PORTAL INTERDIMENSIONAL ESPIRITUAL SE ABRIU E LEVOU OS VIADOS PARA UM MUNDO DE LUTAS!',
  },
  {
    imagem: 'matilda/mandala', zoom: [1.05, 1.5], som: 'mandala',
    texto: 'PARA VOLTAR ÀS SUAS VIDAS COMUNS, VÃO TER QUE ENFRENTAR UNS AOS OUTROS... E SUAS VARIANTES!',
  },
];
