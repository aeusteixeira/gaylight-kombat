import type { Acao } from '../config/personagens';
import type { Comando } from './controles';
import type { Lutadora } from './lutadora';

/** O que a parceira de treino faz. `manual` e so para os testes automaticos: ninguem mexe nela. */
export type Modo = 'parada' | 'defende' | 'pula' | 'bate' | 'versus' | 'manual';
export const MODOS: Modo[] = ['parada', 'defende', 'pula', 'bate'];

const DESCANSO = 70; // quadros sem apanhar ate a vida voltar

export class Treino {
  private espera = 100;
  private guarda = 0;
  private recua = 0;
  private apanhou = 0;
  private parede: 'dela' | 'minha' | null = null;
  private viu: 'raiz' | 'voo' | null = null;

  /** calma: no modo historia as primeiras rivais pensam mais antes de bater. 1 = a do versus; 2 = metade da pressa. */
  constructor(public modo: Modo = 'parada', private calma = 1) {}

  pensa(eu: Lutadora, outra: Lutadora, c: Comando, ameaca: 'raiz' | 'voo' | null = null, parede: 'dela' | 'minha' | null = null) {
    this.parede = parede;
    if (this.modo === 'manual') return;
    c.andar = 0;
    c.defesa = c.baixo = false;
    if (outra.estado === 'caida' || eu.fora || eu.estado === 'zonza') return;
    if (this.modo === 'versus') return this.briga(eu, outra, c, ameaca !== this.viu ? (this.viu = ameaca) : null, true);
    if ((eu.estado === 'livre' || eu.estado === 'defesa') && eu.t > DESCANSO) eu.vida = Math.min(eu.p.vida, eu.vida + 0.8);
    const nova = ameaca !== this.viu;
    this.viu = ameaca;
    if (this.modo === 'defende') c.defesa = true;
    else if (this.modo === 'pula') {
      if (nova && ameaca === 'raiz') c.apertos.push('pulo');
      else if (!ameaca && --this.espera <= 0) {
        this.espera = 80;
        c.apertos.push('pulo');
      }
    } else if (this.modo === 'bate') this.briga(eu, outra, c, nova ? ameaca : null);
  }

  /** Chega perto, ameaca e bate devagar. `serio`: a oponente do versus, que emenda, defende e usa os golpes de cinema. */
  private briga(eu: Lutadora, outra: Lutadora, c: Comando, ameaca: 'raiz' | 'voo' | null, serio = false) {
    // Reage uma vez a cada magia, e nem sempre: tem que apanhar tambem.
    if (ameaca === 'raiz' && Math.random() < (serio ? 0.55 : 0.3)) c.apertos.push('pulo');
    if (ameaca === 'voo' && Math.random() < (serio ? 0.5 : 0.35)) this.guarda = 40;
    if (eu.estado === 'apanha') {
      if (eu.t === 1 && ++this.apanhou >= (serio ? 3 : 5)) {
        this.guarda = 55;
        this.apanhou = 0;
      }
      return;
    }
    if (this.guarda > 0) {
      this.guarda--;
      c.defesa = true;
      return;
    }
    const d = Math.abs(outra.x - eu.x);
    if (serio) {
      // Emenda quando acerta, le o golpe da outra de vez em quando e recua depois de apertar.
      if (eu.estado === 'golpe' && eu.acertou && eu.t % 5 === 0 && Math.random() < 0.6) {
        const [m] = [1, 0].filter((i) => eu.manaPronta(i));
        c.apertos.push(m !== undefined && Math.random() < 0.3 ? (`mana${m + 1}` as Acao) : Math.random() < 0.7 ? 'soco' : 'chute');
        return;
      }
      if (outra.estado === 'golpe' && outra.t === 1 && d < 270 && Math.random() < 0.34 / this.calma) {
        // Rasteira nao se defende: pula.
        if (outra.golpe?.derruba) c.apertos.push('pulo');
        else this.guarda = 24;
        return;
      }
      if (this.recua > 0) {
        this.recua--;
        c.andar = eu.lado === 1 ? -1 : 1;
        return;
      }
    }
    const chegou = --this.espera <= 0;
    if (chegou) this.espera = serio ? (20 + Math.random() * 42) * this.calma : 55 + Math.random() * 90;
    // De longe quase sempre, de perto de vez em quando: usa um especial que esteja pronto.
    const prontos = [0, 1, 2].filter((i) => eu.pronto(i));
    if (chegou && prontos.length && eu.estado === 'livre' && Math.random() < (d > 245 ? 0.7 : 0.25)) {
      c.apertos.push(`esp${prontos[Math.floor(Math.random() * prontos.length)] + 1}` as Acao);
      return;
    }
    // Parede no caminho: quebra ou pula. Parede dela com a outra atras: derruba.
    if (this.parede && eu.estado === 'livre') {
      if (chegou || Math.random() < 0.035) {
        c.andar = eu.lado;
        c.apertos.push(this.parede === 'dela' && Math.random() < 0.3 ? 'pulo' : 'chute');
      }
      return;
    }
    if (d > 245) {
      c.andar = eu.lado;
      return;
    }
    if (!chegou) return;
    if (serio) {
      const [m] = [1, 0].filter((i) => eu.manaPronta(i));
      if (m !== undefined && Math.random() < 0.35) return void c.apertos.push(`mana${m + 1}` as Acao);
      if (Math.random() < 0.16) this.recua = 26;
    }
    // Quem so se defende leva rasteira.
    c.baixo = Math.random() < (outra.estado === 'defesa' ? 0.5 : 0.1);
    c.apertos.push(c.baixo || Math.random() < 0.3 ? 'chute' : 'soco');
  }
}
