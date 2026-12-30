import type { Scene } from 'phaser';
import type { Personagem } from '../config/personagens';
import { criaSilhueta } from './silhueta';

export type Pose = 'parada' | 'andar' | 'soco' | 'chute' | 'especial' | 'defesa' | 'apanha' | 'caida' | 'vitoria' | 'conjura' | 'abalada' | 'entrada' | 'navalha' | 'show' | 'bafo' | 'cartao' | 'marmita' | 'ofendida' | 'pisao' | 'gata' | 'danca' | 'socao' | 'rasteira';
/** Folhas do corpo transformado: g = Velha genio, s = Matilda serafim (gparada.png, ssoco.png...). */
export type PoseDaForma = `${'g' | 's'}${'parada' | 'soco' | 'chute' | 'defesa' | 'apanha' | 'magia'}`;
export type Camada = 'corpo' | 'efeito' | 'detalhe';
/** Recorte no atlas. ox/oy vao da base do corpo ate o centro do recorte. */
export interface Quadro { x: number; y: number; w: number; h: number; ox: number; oy: number }
/** impacto: indice do quadro em que o golpe acerta, quando nao e o penultimo. */
export interface Folha { altura: number; impacto?: Record<string, number>; quadros: Record<string, Quadro> }

// O que o recorte gerou entra sozinho. Personagem sem arquivo aqui vira silhueta.
const imagens = import.meta.glob<string>('../gerado/*.webp', { eager: true, query: '?url', import: 'default' });
const dados = import.meta.glob<Folha>('../gerado/*.json', { eager: true, import: 'default' });

export const temArte = (id: string) => `../gerado/${id}.webp` in imagens;

export function carregaFolha(cena: Scene, id: string) {
  for (const nome of [id, `${id}-efeitos`]) if (temArte(nome)) cena.load.image(nome, imagens[`../gerado/${nome}.webp`]);
}

const folhas = new Map<string, Folha>();

export function preparaFolha(cena: Scene, p: Personagem): Folha {
  const pronta = folhas.get(p.id);
  if (pronta) return pronta;
  const usaArte = temArte(p.id) && cena.textures.exists(p.id);
  const folha = usaArte ? dados[`../gerado/${p.id}.json`] : criaSilhueta(cena, p);
  if (usaArte) {
    const textura = cena.textures.get(p.id);
    for (const [nome, q] of Object.entries(folha.quadros)) textura.add(nome, 0, q.x, q.y, q.w, q.h);
  }
  folhas.set(p.id, folha);
  return folha;
}

/** Textura e quadro de um efeito solto (urso3, fumaca1). Sem a arte, um risco claro faz a vez. */
export function imagemDoEfeito(cena: Scene, id: string, nome: string): [string, string | undefined] {
  const chave = `${id}-efeitos`;
  const quadros = dados[`../gerado/${chave}.json`]?.quadros;
  if (!cena.textures.exists(chave) || !quadros?.[`corpo_${nome}`]) return ['risco', undefined];
  const textura = cena.textures.get(chave);
  if (!textura.has(`corpo_${nome}`)) for (const [n, q] of Object.entries(quadros)) textura.add(n, 0, q.x, q.y, q.w, q.h);
  return [chave, `corpo_${nome}`];
}

/** Uma casa de uma folha solta de assets/cenas/pecas, contando do 0. Nulo se a folha nao carregou. */
const CASAS = { abraco: [5, 1], puxa: [4, 2] } as const;
export function peca(cena: Scene, nome: keyof typeof CASAS, casa: number): [string, string] | null {
  const chave = `cena-pecas-${nome}`;
  if (!cena.textures.exists(chave)) return null;
  const t = cena.textures.get(chave);
  const [colunas, linhas] = CASAS[nome];
  const { width, height } = t.getSourceImage();
  const [w, h] = [width / colunas, height / linhas];
  if (!t.has(`c${casa}`)) t.add(`c${casa}`, 0, (casa % colunas) * w, Math.floor(casa / colunas) * h, w, h);
  return [chave, `c${casa}`];
}

export function quadroDoEfeito(folha: Folha, camada: 'efeito' | 'detalhe', pose: Pose): string | null {
  const nome = `${camada}_${pose}`;
  return nome in folha.quadros ? nome : null;
}

/** A personagem tem o corpo da forma desenhado? */
export const temForma = (p: Personagem) => !!p.forma?.corpo && `corpo_${p.forma.corpo}parada1` in (dados[`../gerado/${p.id}.json`]?.quadros ?? {});

/** Quadros do corpo numa pose: a sequencia inteira, a pose unica ou, na falta, a parada. */
export function quadrosDaPose(folha: Folha, pose: Pose | PoseDaForma): string[] {
  const lista: string[] = [];
  while (`corpo_${pose}${lista.length + 1}` in folha.quadros) lista.push(`corpo_${pose}${lista.length + 1}`);
  if (lista.length) return lista;
  if (`corpo_${pose}` in folha.quadros) return [`corpo_${pose}`];
  return pose === 'parada' ? ['corpo_parada'] : quadrosDaPose(folha, 'parada');
}
