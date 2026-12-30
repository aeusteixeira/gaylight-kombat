import { FLUIDEZ } from '../config/ajustes';
import type { Acao } from '../config/personagens';

/** O que uma jogadora (ou a maquina) quer fazer neste instante. */
export interface Comando {
  andar: -1 | 0 | 1;
  defesa: boolean;
  baixo?: boolean; // agachada; com chute, rasteira
  apertos: Acao[]; // consumidos a cada passo da luta
}
export const comandoVazio = (): Comando => ({ andar: 0, defesa: false, baixo: false, apertos: [] });

type Tecla = 'esquerda' | 'direita' | 'defesa' | 'baixo' | Acao;
/** Uma jogadora por aparelho: letras ou setas, tanto faz. Espaco tambem defende: cinco Shift seguidos abrem um aviso do Windows. */
const TECLAS: Record<string, Tecla> = {
  KeyA: 'esquerda', KeyD: 'direita', KeyS: 'baixo', KeyW: 'pulo', KeyF: 'soco', KeyG: 'chute',
  KeyR: 'esp1', KeyT: 'esp2', KeyE: 'esp3', KeyQ: 'mana2', Digit1: 'mana1', Digit2: 'mana2', Digit3: 'forma', Numpad1: 'mana1', Numpad2: 'mana2', Numpad3: 'forma',
  ArrowLeft: 'esquerda', ArrowRight: 'direita', ArrowDown: 'baixo', ArrowUp: 'pulo',
  ShiftLeft: 'defesa', ShiftRight: 'defesa', Space: 'defesa',
};

export interface BotaoDeToque { tecla: Tecla; x: number; y: number; raio: number; apertado: boolean }

/** A bolinha de andar: nasce onde o dedo encosta, no lado esquerdo da tela. */
export const BOLINHA = { x: 190, y: 560, raio: 92, zona: 0.4, topo: 250 };
const LADO = { entra: 26, sai: 15 };

export class Controles {
  readonly bolinha = { x: BOLINHA.x, y: BOLINHA.y, dx: 0, dy: 0, dedo: -1, lado: 0 as -1 | 0 | 1, baixo: false, cima: false };
  readonly comandos = [comandoVazio(), comandoVazio()] as const;
  readonly botoes: BotaoDeToque[] = [];
  aoTocar: (() => void) | null = null;
  private presas = new Set<Tecla>();
  private dedos = new Map<number, BotaoDeToque>();
  private ultimo = { t: '' as Tecla | '', quando: 0 };
  private limpa: () => void;

  constructor(private canvas: HTMLCanvasElement, private tela: () => { w: number; h: number }) {
    const desce = (e: KeyboardEvent) => {
      const t = TECLAS[e.code];
      if (!t) return;
      e.preventDefault();
      if (e.repeat) return;
      this.presas.add(t);
      this.dispara(t, e.timeStamp);
    };
    const sobe = (e: KeyboardEvent) => {
      const t = TECLAS[e.code];
      if (t) this.presas.delete(t);
    };
    const toque = (e: TouchEvent) => this.toque(e);
    const solta = () => {
      this.presas.clear();
      this.dedos.clear();
      this.soltaBolinha();
      this.botoes.forEach((b) => (b.apertado = false));
    };
    const tipos = ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const;
    addEventListener('keydown', desce);
    addEventListener('keyup', sobe);
    addEventListener('blur', solta);
    tipos.forEach((t) => canvas.addEventListener(t, toque, { passive: false }));
    this.limpa = () => {
      removeEventListener('keydown', desce);
      removeEventListener('keyup', sobe);
      removeEventListener('blur', solta);
      tipos.forEach((t) => canvas.removeEventListener(t, toque));
    };
  }

  /** `agora` e a hora do toque, nao a de agora: celular engasgado nao estraga o toque duplo. */
  private dispara(t: Tecla, agora: number) {
    if (t === 'esquerda' || t === 'direita') {
      // Dois toques no mesmo lado: corridinha. O terceiro comeca outra conta.
      const dois = this.ultimo.t === t && agora - this.ultimo.quando < FLUIDEZ.doisToques;
      if (dois) this.comandos[0].apertos.push(t === 'esquerda' ? 'correE' : 'correD');
      this.ultimo = { t: dois ? '' : t, quando: agora };
      return;
    }
    this.ultimo.t = '';
    if (t !== 'defesa' && t !== 'baixo') this.comandos[0].apertos.push(t);
  }

  private toque(e: TouchEvent) {
    e.preventDefault();
    this.aoTocar?.();
    const area = this.canvas.getBoundingClientRect();
    const { w, h } = this.tela();
    for (const t of e.changedTouches) {
      if (e.type === 'touchend' || e.type === 'touchcancel') {
        this.dedos.delete(t.identifier);
        if (t.identifier === this.bolinha.dedo) this.soltaBolinha();
        continue;
      }
      const x = ((t.clientX - area.left) / area.width) * w;
      const y = ((t.clientY - area.top) / area.height) * h;
      if (e.type === 'touchstart' && this.botoes.length && x < w * BOLINHA.zona && y > BOLINHA.topo) {
        const r = BOLINHA.raio;
        this.soltaBolinha(); // dedo novo manda, mesmo com o velho ainda na tela
        // Encostou em cima dela: ja vale a direcao. Encostou longe: ela vem para o dedo.
        const nela = Math.hypot(x - BOLINHA.x, y - BOLINHA.y) < r * 1.15;
        Object.assign(this.bolinha, { dedo: t.identifier, x: nela ? BOLINHA.x : Math.max(r + 10, x), y: nela ? BOLINHA.y : Math.min(h - r - 10, y) });
      }
      if (t.identifier === this.bolinha.dedo) {
        this.mexeBolinha(x, y, e.timeStamp);
        continue;
      }
      // Folga de 30%: dedo de verdade erra o centro. Ganha o botao mais perto.
      const perto = this.botoes
        .map((b) => ({ b, d: Math.hypot(b.x - x, b.y - y) / b.raio }))
        .filter((o) => o.d < 1.3)
        .sort((a, b) => a.d - b.d)[0]?.b;
      const antes = this.dedos.get(t.identifier);
      if (perto === antes) continue;
      if (perto) {
        this.dedos.set(t.identifier, perto);
        this.dispara(perto.tecla, e.timeStamp);
      } else this.dedos.delete(t.identifier);
    }
    const ativos = new Set(this.dedos.values());
    this.botoes.forEach((b) => (b.apertado = ativos.has(b)));
  }

  /** Passou da borda, a base vai atras do dedo: voltar para o outro lado e sempre rapido. */
  private mexeBolinha(x: number, y: number, agora: number) {
    const b = this.bolinha;
    const d = Math.hypot(x - b.x, y - b.y);
    if (d > BOLINHA.raio) {
      b.x = x - ((x - b.x) / d) * BOLINHA.raio;
      b.y = y - ((y - b.y) / d) * BOLINHA.raio;
    }
    [b.dx, b.dy] = [x - b.x, y - b.y];
    const lado = Math.abs(b.dx) < (b.lado ? LADO.sai : LADO.entra) ? 0 : b.dx > 0 ? 1 : -1;
    if (lado && lado !== b.lado) this.dispara(lado > 0 ? 'direita' : 'esquerda', agora);
    b.lado = lado;
    b.baixo = b.dy > 38 && b.dy > Math.abs(b.dx) * 0.8;
    const cima = b.dy < (b.cima ? -28 : -46) && -b.dy > Math.abs(b.dx) * 0.55;
    if (cima && !b.cima) this.dispara('pulo', agora);
    b.cima = cima;
  }

  private soltaBolinha() {
    Object.assign(this.bolinha, { x: BOLINHA.x, y: BOLINHA.y, dx: 0, dy: 0, dedo: -1, lado: 0, baixo: false, cima: false });
  }

  le() {
    const [c] = this.comandos;
    const tem = (t: Tecla) => this.presas.has(t) || this.botoes.some((b) => b.apertado && b.tecla === t);
    c.andar = (Number(tem('direita')) - Number(tem('esquerda')) || this.bolinha.lado) as -1 | 0 | 1;
    c.defesa = tem('defesa');
    c.baixo = tem('baixo') || this.bolinha.baixo;
  }

  fim() {
    this.limpa();
  }
}
