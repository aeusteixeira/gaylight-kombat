import { COMENTARIOS, NARRADOR, REACOES, ROUND_FINAL, type Momento, type Narracao } from '../config/narrador';
import { duraCanto, preparaCanto } from '../som/musicas';

let ligado = true;
try {
  ligado = localStorage.getItem('gk-narrador') !== '0';
} catch { /* sem armazenamento: comeca ligado */ }
export const narra = () => ligado;
export function trocaNarrador() {
  ligado = !ligado;
  try {
    localStorage.setItem('gk-narrador', ligado ? '1' : '0');
  } catch { /* tudo bem */ }
}

/** As ultimas ditas, para nao repetir; vale de uma luta para a outra. */
const ditas: string[] = [];

/** O Thaluxo comentando a luta: uma reacao e, as vezes, um comentario emendado. */
export class Narrador {
  private livre = 0; // a partir de quando pode falar de novo
  private falando = 0;
  private espera: { em: number; vale: number; o: Narracao; emenda: boolean } | null = null;

  constructor(private diz: (o: Narracao) => void, private folga: number) {
    for (const o of [...Object.values(REACOES).flat(), ...COMENTARIOS, ROUND_FINAL]) preparaCanto(`fala-n-${o.fala}`);
  }

  /** Alguma coisa aconteceu. `sempre`: fala mesmo que tenha acabado de falar. */
  viu(m: Momento, agora: number, { sempre = false, atraso = 320 } = {}) {
    if (!ligado || (!sempre && (agora < this.livre || Math.random() > NARRADOR.chance))) return;
    this.espera = { em: agora + atraso, vale: agora + atraso + 900, o: this.sorteia(REACOES[m]), emenda: m !== 'fim' && Math.random() < NARRADOR.emenda };
    this.livre = agora + this.folga * 1000;
  }

  ocupado(agora: number) {
    return !!this.espera || agora < this.falando;
  }

  /** Outra voz vai falar: fica quieto. */
  cala(agora: number, ms: number) {
    this.espera = null;
    this.livre = Math.max(this.livre, agora + ms);
  }

  passo(agora: number) {
    const e = this.espera;
    if (!e || agora < e.em) return;
    this.espera = null;
    if (agora > e.vale) return; // passou uma cena no meio: perdeu a graca
    this.diz(e.o);
    const dura = duraCanto(`fala-n-${e.o.fala}`, 2.4) * 1000 - 850; // o fim da gravacao e so eco
    this.falando = agora + dura;
    if (e.emenda) this.espera = { em: agora + dura + 120, vale: agora + dura + 1000, o: this.sorteia(COMENTARIOS), emenda: false };
    this.livre = Math.max(this.livre, agora + dura + 3500);
  }

  private sorteia(lista: Narracao[]) {
    const novas = lista.filter((o) => !ditas.includes(o.fala));
    const o = (novas.length ? novas : lista)[Math.floor(Math.random() * (novas.length || lista.length))];
    ditas.push(o.fala);
    if (ditas.length > 9) ditas.shift();
    return o;
  }
}
