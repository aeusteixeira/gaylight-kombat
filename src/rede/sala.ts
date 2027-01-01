import type { DataConnection, Peer } from 'peerjs';
import type { Pacote } from './passos';

/** Sala para duas: quem cria manda o link, quem abre o link entra. Os aparelhos conversam direto; o servico publico do PeerJS so apresenta um ao outro. */
const PREFIXO = 'gaylight-kombat-';
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sem as que se confundem
const PACIENCIA = 20000;
export const TAMANHO_DO_CODIGO = 6;

export type Problema = 'sem-sala' | 'cheia' | 'sem-conexao' | 'saiu';
export interface Ouvinte {
  entrou: () => void;
  recado: (r: unknown) => void;
  botoes: (p: Pacote) => void;
  caiu: (p: Problema) => void;
}

const novoCodigo = () => Array.from(crypto.getRandomValues(new Uint8Array(TAMANHO_DO_CODIGO)), (n) => LETRAS[n % LETRAS.length]).join('');
/** O codigo que veio no link, ja limpo; qualquer outra coisa nao serve. */
export function codigoDoLink(busca = location.search) {
  const c = new URLSearchParams(busca).get('sala')?.toUpperCase() ?? '';
  return c.length === TAMANHO_DO_CODIGO && [...c].every((l) => LETRAS.includes(l)) ? c : null;
}

export class Sala {
  /** Ida e volta, em ms. */
  demora = 0;
  readonly codigo: string;
  readonly dona: boolean;
  private peer: Peer | null = null;
  private papo: DataConnection | null = null; // conversa que nao pode se perder: escolhas, prontas, revanche
  private luta: DataConnection | null = null; // os botoes: sem fila, o que perder vai de novo no proximo
  private ouve: Ouvinte;
  private pronta = false;
  private fim = false;
  private relogio = 0;
  private prazo = 0;

  private constructor(codigo: string, dona: boolean, ouve: Ouvinte) {
    this.codigo = codigo;
    this.dona = dona;
    this.ouve = ouve;
  }

  static async cria(ouve: Ouvinte) {
    const s = new Sala(novoCodigo(), true, ouve);
    await s.liga(PREFIXO + s.codigo);
    s.peer?.on('connection', (c) => {
      const vaga = c.label === 'luta' ? !s.luta && s.papo?.peer === c.peer : c.label === 'papo' && !s.papo;
      if (!vaga) return void c.on('open', () => { c.send({ cheia: true }); setTimeout(() => c.close(), 500); });
      s.recebe(c);
    });
    return s;
  }

  static async entra(codigo: string, ouve: Ouvinte) {
    const s = new Sala(codigo, false, ouve);
    s.prazo = window.setTimeout(() => !s.pronta && s.cai('sem-conexao'), PACIENCIA);
    await s.liga();
    const papo = s.peer?.connect(PREFIXO + codigo, { label: 'papo', reliable: true, serialization: 'json' });
    if (!papo) return s;
    s.recebe(papo);
    papo.on('open', () => s.peer && s.recebe(s.peer.connect(PREFIXO + codigo, { label: 'luta', reliable: false, serialization: 'json' })));
    return s;
  }

  get link() {
    const u = new URL(location.href);
    u.search = `?sala=${this.codigo}`;
    u.hash = '';
    return u.href;
  }

  diz(recado: unknown) {
    if (this.papo?.open) this.papo.send({ r: recado });
  }

  mandaBotoes(p: Pacote) {
    if (this.luta?.open) this.luta.send(p);
  }

  sai() {
    this.fim = true;
    clearInterval(this.relogio);
    clearTimeout(this.prazo);
    this.peer?.destroy();
    this.peer = this.papo = this.luta = null;
  }

  private async liga(id?: string) {
    const { Peer } = await import('peerjs'); // so baixa quem joga online
    if (this.fim) return;
    await new Promise<void>((pronto) => {
      const p = id ? new Peer(id) : new Peer();
      this.peer = p;
      p.on('open', () => pronto());
      p.on('error', (e) => {
        // Com a sala ja formada, o servico de apresentacao nao faz mais falta.
        if (!this.pronta) this.cai(e.type === 'peer-unavailable' ? 'sem-sala' : 'sem-conexao');
        pronto();
      });
    });
  }

  private recebe(c: DataConnection) {
    const qual = c.label === 'luta' ? 'luta' : 'papo';
    this[qual] = c;
    c.on('open', () => this.confere());
    c.on('close', () => this.cai('saiu'));
    c.on('error', () => this.cai('saiu'));
    c.on('data', (d) => {
      const m = d as { cheia?: boolean; vai?: number; volta?: number; r?: unknown } & Partial<Pacote>;
      if (!m || typeof m !== 'object') return;
      if (m.cheia) return this.cai('cheia');
      if (qual === 'luta') return void (Array.isArray(m.botoes) && this.ouve.botoes(m as Pacote));
      if (typeof m.vai === 'number') return void c.send({ volta: m.vai });
      if (typeof m.volta === 'number') {
        const foi = performance.now() - m.volta;
        this.demora = this.demora ? this.demora * 0.7 + foi * 0.3 : foi;
      } else if ('r' in m) this.ouve.recado(m.r);
    });
  }

  private confere() {
    if (this.pronta || !this.papo?.open || !this.luta?.open) return;
    this.pronta = true;
    clearTimeout(this.prazo);
    const mede = () => this.papo?.open && this.papo.send({ vai: performance.now() });
    mede();
    this.relogio = window.setInterval(mede, 1000);
    this.ouve.entrou();
  }

  private cai(p: Problema) {
    if (this.fim) return;
    this.sai();
    this.ouve.caiu(p);
  }
}
