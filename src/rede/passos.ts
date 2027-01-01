import type { Acao } from '../config/personagens';
import type { Comando } from '../luta/controles';

/**
 * Os dois aparelhos rodam a mesma luta e trocam so os botoes. Cada passo so anda quando os botoes das duas chegaram:
 * se a internet engasga, a luta espera, em vez de cada uma ver uma coisa.
 */
const ACOES: Acao[] = ['soco', 'chute', 'pulo', 'correE', 'correD', 'esp1', 'esp2', 'esp3', 'mana1', 'mana2', 'forma'];
const RODADA = 1_000_000; // cada round conta os passos do zero

/** Um passo inteiro de botoes vira um numero so. */
export const junta = (c: Comando) => (c.andar + 1) | (c.defesa ? 4 : 0) | (c.baixo ? 8 : 0) | c.apertos.reduce((n, a) => n | (16 << ACOES.indexOf(a)), 0);
export function abre(n: number, c: Comando) {
  c.andar = ((n & 3) - 1) as Comando['andar'];
  c.defesa = !!(n & 4);
  c.baixo = !!(n & 8);
  c.apertos.push(...ACOES.filter((_, i) => n & (16 << i)));
}

export interface Pacote {
  de: number; // o passo do primeiro botao da lista
  botoes: number[];
  falta: number; // o proximo passo que ainda nao recebi: o que veio antes ja pode esquecer
  soma?: [number, number]; // [passo, resumo da luta], para saber se as duas ainda veem a mesma coisa
}

export class Passos {
  /** Passos que ja andaram neste round. */
  passo = 0;
  /** Quantos quadros seguidos a luta esta esperando a outra. */
  espera = 0;
  aoDesencontrar: ((passo: number) => void) | null = null;
  private lado: 0 | 1;
  private manda: (p: Pacote) => void;
  private atraso: number;
  private base = 0;
  private meus = new Map<number, number>();
  private dela = new Map<number, number>();
  private falta = 0; // o proximo botao dela que eu preciso
  private sabe = 0; // o que ela ja confirmou dos meus
  private gravei = 0;
  private somas = new Map<number, number>();
  private somaDela = new Map<number, number>();
  private ultima: [number, number] | undefined;

  /** `atraso`: quantos passos o botao demora para valer, igual para as duas. E o que esconde a internet. */
  constructor(lado: 0 | 1, atraso: number, manda: (p: Pacote) => void) {
    this.lado = lado;
    this.atraso = atraso;
    this.manda = manda;
    this.comeca(0);
  }

  /** Round novo. Botao que chegou adiantado, do round que vem, nao se perde. */
  comeca(round: number) {
    this.base = round * RODADA;
    this.passo = this.espera = 0;
    for (const m of [this.meus, this.dela, this.somas, this.somaDela]) for (const k of m.keys()) if (k < this.base) m.delete(k);
    // Os primeiros passos ainda nao tem botao de ninguem.
    for (let i = 0; i < this.atraso; i++) {
      this.meus.set(this.base + i, 1);
      this.dela.set(this.base + i, 1);
    }
    this.gravei = this.base + this.atraso;
    this.falta = this.base + this.atraso;
    this.sabe = Math.max(this.sabe, this.base);
    this.ultima = undefined;
    while (this.dela.has(this.falta)) this.falta++;
  }

  /** Guarda o que estou apertando agora. Devolve falso se este passo ja foi gravado: ai o aperto fica para o proximo. */
  grava(c: Comando) {
    if (this.gravei > this.base + this.passo + this.atraso) return false;
    this.meus.set(this.gravei++, junta(c));
    return true;
  }

  /** Os botoes das duas para este passo, ou nada se os dela ainda nao chegaram. */
  tira(): [number, number] | null {
    const k = this.base + this.passo;
    const [eu, ela] = [this.meus.get(k), this.dela.get(k)];
    if (eu === undefined || ela === undefined) {
      this.espera++;
      return null;
    }
    this.espera = 0;
    this.passo++;
    this.dela.delete(k);
    return this.lado ? [ela, eu] : [eu, ela];
  }

  /** Uma vez por quadro: manda tudo que ela ainda nao confirmou. Pacote perdido nao faz falta, o proximo leva de novo. */
  envia() {
    const de = Math.max(this.sabe, this.base);
    const botoes: number[] = [];
    for (let k = de; k < this.gravei && botoes.length < 120; k++) botoes.push(this.meus.get(k)!);
    this.manda({ de, botoes, falta: this.falta, soma: this.ultima });
  }

  recebe(p: Pacote) {
    p.botoes.forEach((b, i) => {
      if (p.de + i >= this.falta) this.dela.set(p.de + i, b);
    });
    while (this.dela.has(this.falta)) this.falta++;
    if (p.falta > this.sabe) {
      this.sabe = p.falta;
      for (const k of this.meus.keys()) if (k < this.sabe && k < this.base + this.passo) this.meus.delete(k);
    }
    if (p.soma) {
      this.somaDela.set(...p.soma);
      this.compara(p.soma[0]);
    }
  }

  /** De tempos em tempos, um resumo da luta (posicao, vida, estado) para conferir com o dela. */
  confere(resumo: number) {
    const k = this.base + this.passo;
    this.somas.set(k, resumo);
    this.ultima = [k, resumo];
    this.compara(k);
  }

  private compara(k: number) {
    const [eu, ela] = [this.somas.get(k), this.somaDela.get(k)];
    if (eu === undefined || ela === undefined) return;
    this.somas.delete(k);
    this.somaDela.delete(k);
    if (eu !== ela) this.aoDesencontrar?.(k - this.base);
  }
}
