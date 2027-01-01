import type { Scene } from 'phaser';
import type { Personagem } from '../config/personagens';
import { COISAS } from '../config/thaluxo';
import { criaSilhueta } from './silhueta';

export type Pose = 'selfie' | 'furia' | 'muque' | 'bronze' | 'encanto' | 'parada' | 'andar' | 'soco' | 'chute' | 'especial' | 'defesa' | 'apanha' | 'caida' | 'vitoria' | 'conjura' | 'abalada' | 'entrada' | 'navalha' | 'show' | 'bafo' | 'cartao' | 'marmita' | 'ofendida' | 'pisao' | 'gata' | 'danca' | 'socao' | 'rasteira' | 'taco' | 'sopra' | 'bobe' | 'tropeco' | 'rata' | 'leque' | 'fecha';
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

/** A textura do corpo dela agora: a roupa da vez ou a de sempre. */
export const corpoDe = (p: Personagem) => p.corpo ?? p.id;

export function preparaFolha(cena: Scene, p: Personagem): Folha {
  const pronta = folhas.get(corpoDe(p));
  if (pronta) return pronta;
  const usaArte = temArte(corpoDe(p)) && cena.textures.exists(corpoDe(p));
  const folha = usaArte ? dados[`../gerado/${corpoDe(p)}.json`] : criaSilhueta(cena, p);
  if (usaArte) {
    const textura = cena.textures.get(corpoDe(p));
    for (const [nome, q] of Object.entries(folha.quadros)) textura.add(nome, 0, q.x, q.y, q.w, q.h);
  }
  folhas.set(corpoDe(p), folha);
  return folha;
}

/** Textura e quadro de um efeito solto (urso3, fumaca1). Sem a arte, um risco claro faz a vez. */
export function imagemDoEfeito(cena: Scene, id: string, nome: string): [string, string | undefined] {
  if (id === 'thaluxo') { // as coisas das viagens: uma casa da folha, a mesma em todos os quadros
    if (nome.startsWith('coracao') && cena.textures.exists('cena-pecas-coracao')) return ['cena-pecas-coracao', '__BASE'];
    const casa = COISAS.indexOf(nome.replace(/\d+$/, ''));
    if (casa < 0 || !cena.textures.exists('cena-pecas-viagem')) return ['risco', undefined];
    const t = cena.textures.get('cena-pecas-viagem');
    const [w, h] = [t.getSourceImage().width / 4, t.getSourceImage().height / 4];
    if (!t.has(`c${casa}`)) t.add(`c${casa}`, 0, (casa % 4) * w, Math.floor(casa / 4) * h, w, h);
    return ['cena-pecas-viagem', `c${casa}`];
  }
  const chave = `${id}-efeitos`;
  const quadros = dados[`../gerado/${chave}.json`]?.quadros;
  if (!cena.textures.exists(chave) || !quadros?.[`corpo_${nome}`]) return ['risco', undefined];
  const textura = cena.textures.get(chave);
  if (!textura.has(`corpo_${nome}`)) for (const [n, q] of Object.entries(quadros)) textura.add(n, 0, q.x, q.y, q.w, q.h);
  return [chave, `corpo_${nome}`];
}

/** Uma casa de uma folha solta de assets/cenas/pecas, contando do 0. Nulo se a folha nao carregou. */
const CASAS = { papa: [3, 3], ratos: [5, 4], abraco: [5, 1], puxa: [4, 2], pangare: [4, 2], duelo: [4, 4], metrao: [4, 3], malva: [4, 4], vcoisas: [4, 4], vlugar: [6, 5], vmonstro: [4, 4], vninja: [4, 4], 'bearbie-coisas': [4, 4] } as const;
export function peca(cena: Scene, nome: keyof typeof CASAS, casa: number): [string, string] | null {
  return casaDe(cena, `cena-pecas-${nome}`, CASAS[nome], casa);
}

/** A adversaria assustada (assets/cenas/susto/<id>.png): 2 sentada na cadeira, 3 chamuscada. */
export const susto = (cena: Scene, id: string, casa: number) => casaDe(cena, `cena-susto-${id}`, [4, 1], casa);

function casaDe(cena: Scene, chave: string, [colunas, linhas]: readonly [number, number], casa: number): [string, string] | null {
  if (!cena.textures.exists(chave)) return null;
  const t = cena.textures.get(chave);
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
