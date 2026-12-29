import { BARRA, COMBATE, PAREDE, TONTA, VIAGEM } from '../config/ajustes';
import type { Acao, Botao, Especial, Golpe, GolpeDeMana, Personagem } from '../config/personagens';
import type { Comando } from './controles';

export type Estado = 'livre' | 'golpe' | 'especial' | 'pulo' | 'presa' | 'mana' | 'tonta' | 'viagem' | 'zonza' | 'entrada' | 'defesa' | 'apanha' | 'caida' | 'vitoria';
export type Resultado = 'acerto' | 'defendido' | 'final';

/** Regras de uma lutadora. Nao sabe nada de imagem: quem desenha e o Boneco. */
export class Lutadora {
  vida: number;
  estado: Estado = 'livre';
  t = 0; // quadros no estado atual
  vx = 0;
  andando = 0; // -1 recuando, 1 avancando, em relacao a quem ela encara
  golpe: Golpe | null = null;
  botao: Botao = 'soco';
  passo = 0; // qual soco da sequencia: 0, 1 ou 2 (o que fecha)
  acertou = false;
  y = 0; // altura do pulo
  yAntes = 0;
  private vy = 0;
  especial: Especial | null = null;
  soltou: Especial | null = null; // saiu neste quadro; a luta pega e cria o efeito
  recargas = [0, 0, 0];
  private ultimo: Acao | null = null;
  cura: { resta: number; porQuadro: number } | null = null;
  curaCortada = false;
  barra = 0;
  mana: GolpeDeMana | null = null; // o golpe de cinema que esta tentando
  errou = false; // passou direto neste quadro
  lerda = 0; // quadros que faltam com os controles lentos
  private ritmo = 1;
  levanta = false; // caiu mas ainda tem vida
  private travada = 0;
  private memoria: { botao: Acao; resta: number } | null = null;

  constructor(readonly p: Personagem, public x: number, public lado: 1 | -1) {
    this.vida = p.vida;
  }

  get ativo() {
    const g = this.golpe;
    return this.estado === 'golpe' && !!g && !this.acertou && this.t >= g.preparo && this.t < g.preparo + g.ativo;
  }

  muda(e: Estado) {
    this.estado = e;
    this.t = 0;
    this.ritmo = this.lerda > 0 && ['golpe', 'especial', 'mana'].includes(e) ? VIAGEM.ritmo : 1;
  }

  /** Guarda o aperto, mesmo com a tela congelada, para o golpe nunca "engolir" botao. */
  ouve(c: Comando) {
    const botao = c.apertos.pop();
    c.apertos.length = 0;
    if (botao) this.memoria = { botao, resta: COMBATE.memoriaDoBotao };
  }

  /** Da para usar este especial agora? O placar usa a mesma regra para apagar o botao. */
  pronto(i: number) {
    const e = this.p.especiais?.[i];
    return !!e && this.recargas[i] <= 0 && !(e.naoRepete && this.ultimo === `esp${i + 1}`);
  }

  manaPronta(i: number) {
    const m = this.p.mana?.[i];
    return !!m && this.barra >= m.custo;
  }

  /** Avancando para o golpe de cinema: se alcancar, a cena comeca. */
  get buscando() {
    const m = this.mana;
    return this.estado === 'mana' && !!m && !this.acertou && this.t >= m.preparo && this.t < m.preparo + m.ativo;
  }

  enche(dano: number) {
    this.barra = Math.min(100, this.barra + dano);
  }

  /** Ninguem encosta nela agora: ja caiu ou ainda esta voltando de uma cena. */
  get fora() {
    return this.estado === 'caida' || this.estado === 'tonta' || this.estado === 'viagem';
  }

  erraMana() {
    this.acertou = true;
    this.barra -= this.mana!.custo / 2;
  }

  private comeca(acao: Acao, andar = 0) {
    this.memoria = null;
    if (acao === 'mana1' || acao === 'mana2') {
      const i = Number(acao[4]) - 1;
      if (!this.manaPronta(i)) return;
      this.mana = this.p.mana![i];
      this.acertou = false;
      this.muda('mana');
      return;
    }
    if (acao === 'pulo') {
      this.vy = COMBATE.pulo;
      this.vx = andar * this.p.velocidade * 1.15;
      this.muda('pulo');
    } else if (acao === 'soco' || acao === 'chute') {
      this.ultimo = acao;
      this.bate(acao);
    } else {
      const i = Number(acao[3]) - 1;
      if (!this.pronto(i)) return;
      this.especial = this.p.especiais![i];
      this.muda('especial');
    }
  }

  /** O cipo fechou. Quem esta no ar ou ja caiu escapa. */
  prende(quadros: number) {
    if (this.y > COMBATE.alturaQueEscapa || this.fora || this.estado === 'vitoria' || this.estado === 'zonza') return false;
    this.golpe = this.especial = this.memoria = null;
    this.vx = 0;
    this.travada = quadros;
    this.muda('presa');
    return true;
  }

  private bate(botao: Botao) {
    const emenda = botao === 'soco' && this.estado === 'golpe' && this.botao === 'soco' && this.acertou;
    this.passo = emenda ? this.passo + 1 : 0;
    this.botao = botao;
    this.golpe = botao === 'soco' && this.passo === 2 ? { ...this.p.soco, ...this.p.socoFinal } : this.p[botao];
    this.acertou = false;
    this.muda('golpe');
  }

  anda(c: Comando, outra: Lutadora) {
    this.t += this.ritmo;
    if (this.lerda > 0) this.lerda--;
    this.errou = false;
    const passo = this.lerda > 0 ? VIAGEM.passo : 1;
    this.recargas = this.recargas.map((r) => Math.max(0, r - 1));
    this.yAntes = this.y;
    if (this.y > 0 || this.vy > 0) {
      this.y = Math.max(0, this.y + this.vy);
      this.vy = this.y > 0 ? this.vy - COMBATE.gravidade : 0;
    }
    if (this.cura) {
      this.vida = Math.min(this.p.vida, this.vida + this.cura.porQuadro);
      if (--this.cura.resta <= 0) this.cura = null;
    }
    const g = this.golpe;
    this.andando = 0;
    if (this.estado === 'golpe' && g) {
      if (this.t === g.preparo) this.vx = this.lado * g.avanco;
      // Acertou: ja pode emendar o proximo, menos depois do golpe que fecha a sequencia.
      const emenda = this.acertou && this.botao === 'soco' && this.passo < 2 && this.t >= g.preparo + 2;
      if (emenda && this.memoria) this.comeca(this.memoria.botao);
      else if (this.t >= g.preparo + g.ativo + g.retorno) this.muda('livre');
    }
    const e = this.especial;
    if (this.estado === 'especial' && e) {
      if (this.t === e.preparo) {
        const i = this.p.especiais!.indexOf(e);
        this.soltou = e;
        this.recargas[i] = e.recarga;
        this.ultimo = `esp${i + 1}` as Acao;
      } else if (this.t >= e.preparo + e.retorno) {
        this.especial = null;
        this.muda('livre');
      }
    }
    const m = this.mana;
    if (this.estado === 'mana' && m) {
      if (this.buscando) this.vx = this.lado * m.avanco * this.ritmo;
      else if (this.t >= m.preparo + m.ativo && !this.acertou) {
        this.erraMana();
        this.errou = true;
      }
      if (this.t >= m.preparo + m.ativo + m.retorno) this.muda('livre');
    }
    if (this.estado === 'caida' && this.levanta && this.t >= TONTA.levanta) {
      this.levanta = false;
      this.muda('livre');
    }
    if (this.estado === 'pulo') {
      this.vx += (c.andar * this.p.velocidade * 1.15 * passo - this.vx) * 0.06;
      if (this.y === 0) this.muda('livre');
    }
    if (this.estado === 'presa' && this.t >= this.travada) this.muda('livre');
    if (this.estado === 'apanha' && this.t >= this.travada) this.muda('livre');
    if (this.estado === 'defesa' && !c.defesa && this.t >= this.travada) this.muda('livre');

    if (this.estado === 'livre') {
      this.lado = outra.x >= this.x ? 1 : -1;
      if (this.memoria && this.y === 0) this.comeca(this.memoria.botao, c.andar);
      else if (c.defesa) {
        this.travada = 0;
        this.muda('defesa');
      } else {
        this.andando = c.andar * this.lado;
        const v = c.andar * this.p.velocidade * (this.andando < 0 ? COMBATE.andarParaTras : 1) * passo;
        this.vx += (v - this.vx) * 0.35;
      }
    }
    // Nocaute voa longe; no chao, o atrito segura.
    if (this.estado === 'caida' && this.t < 34) this.vx *= 0.98;
    else if (this.estado === 'tonta') this.vx *= 0.955;
    else if (this.andando === 0 && this.estado !== 'pulo') this.vx *= COMBATE.atrito;
    if (this.memoria && --this.memoria.resta <= 0) this.memoria = null;
    this.x += this.vx;
  }

  alcanca(outra: Lutadora, alcance = this.golpe?.alcance ?? 0) {
    const d = (outra.x - this.x) * this.lado;
    if (outra.y > COMBATE.alturaQueDesvia) return false;
    return d > -20 && d - outra.p.largura <= alcance;
  }

  /** `poupa`: sem vida, fica zonza de pe em vez de cair, esperando a finalizacao. */
  recebe(g: Golpe, de: Pick<Lutadora, 'lado' | 'vx'>, poupa = false): Resultado {
    const defendeu = this.estado === 'defesa' && this.lado === -de.lado;
    this.vida = Math.max(0, this.vida - (defendeu ? g.dano * COMBATE.danoNaDefesa : g.dano));
    this.enche(g.dano * BARRA.porDanoLevado * (defendeu ? BARRA.naDefesa : 1));
    // Defesa nunca perde a luta: sobra um fiapo de vida.
    if (defendeu) this.vida = Math.max(1, this.vida);
    this.golpe = this.especial = null;
    const forca = g.empurrao * (defendeu ? 0.65 : 1);
    this.vx = de.lado * forca;
    if (Math.abs(this.x + this.vx * 3) > PAREDE) de.vx = -de.lado * forca * 0.8; // encurralada: quem bate recua
    if (defendeu) {
      this.travada = Math.round(g.travado * 0.6);
      this.muda('defesa');
      return 'defendido';
    }
    this.memoria = null;
    this.curaCortada = this.cura !== null;
    this.cura = null;
    if (this.vida <= 0 && poupa) {
      this.muda('zonza');
      return 'acerto';
    }
    if (this.vida <= 0) {
      this.vx = de.lado * 11;
      this.muda('caida');
      return 'final';
    }
    this.travada = g.travado;
    this.muda('apanha');
    return 'acerto';
  }
}

/** Ninguem atravessa ninguem nem sai da tela. */
export function separa(a: Lutadora, b: Lutadora) {
  const cerca = (l: Lutadora) => (l.x = Math.max(-PAREDE, Math.min(PAREDE, l.x)));
  cerca(a);
  cerca(b);
  if (a.fora || b.fora) return;
  const minimo = a.p.largura + b.p.largura;
  const d = b.x - a.x;
  const sobra = minimo - Math.abs(d);
  if (sobra <= 0) return;
  const s = d >= 0 ? 1 : -1;
  a.x -= (s * sobra) / 2;
  b.x += (s * sobra) / 2;
  const antes = b.x - a.x;
  cerca(a);
  cerca(b);
  const falta = Math.abs(antes) - Math.abs(b.x - a.x);
  if (falta > 0) {
    if (Math.abs(a.x) >= PAREDE) b.x += s * falta;
    else a.x -= s * falta;
  }
}
