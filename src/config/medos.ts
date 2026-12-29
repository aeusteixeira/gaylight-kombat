// O maior medo de cada personagem, para a cena do Cha. Quem nao esta aqui encara o espelho.
// imagem: assets/cenas/medos/<nome>.png, sem texto dentro. A placa e escrita por codigo.

export interface Medo {
  imagem: string;
  /** Texto por cima da placa em branco. x, y e largura em fracao da imagem. */
  placa?: { linhas: string[]; x: number; y: number; largura: number; cor: string };
  /** Ela mesma dentro da imagem, de frente para si. y = onde ficam os pes. */
  reflexo?: { x: number; y: number; altura: number };
}

export const MEDOS: Record<string, Medo> = {
  velha: { imagem: 'medos/velha', placa: { linhas: ['AGORA SÓ', 'SERVIMOS SUCO'], x: 0.4995, y: 0.193, largura: 0.36, cor: '#7a1f12' } },
  matilda: { imagem: 'medos/matilda' }, // a floresta inteira de plastico
};
export const ESPELHO: Medo = { imagem: 'medos/espelho', reflexo: { x: 0.5, y: 0.8, altura: 0.58 } };
export const medoDe = (id: string) => MEDOS[id] ?? ESPELHO;
