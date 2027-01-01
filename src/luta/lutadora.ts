import { AEREO, BARRA, COMBATE, COMBO, FLUIDEZ, GOLE, PAREDE, RASTEIRA, TONTA, VIAGEM } from '../config/ajustes';
import type { Acao, Botao, Especial, Golpe, GolpeDeMana, Personagem } from '../config/personagens';
import type { Comando } from './controles';

export type Estado = 'livre' | 'golpe' | 'especial' | 'pulo' | 'aereo' | 'corre' | 'presa' | 'mana' | 'tonta' | 'viagem' | 'bebada' | 'carimbada' | 'surda' | 'torrada' | 'zonza' | 'entrada' | 'defesa' | 'agachada' | 'apanha' | 'caida' | 'vitoria';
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
  trombou = false; // golpe de corpo: ja bateu, para de avancar
  trombouEm = 0; // quadro em que isso foi visto
  soltou: Especial | null = null; // saiu neste quadro; a luta pega e cria o efeito
  recargas = [0, 0, 0];
  private ultimo: Acao | null = null;
  cura: { resta: number; porQuadro: number } | null = null;
  curaCortada = false;
  barra = 0;
  mana: GolpeDeMana | null = null; // o golpe de cinema que esta tentando
  errou = false; // passou direto neste quadro
  divina = 0; // quadros que faltam transformada
  usouForma = false; // uma vez por luta
  transforma = false; // pediu neste quadro; a luta abre a cena
  borrada = false; // maquiada pelo Augusto: ate o fim do round
  cansada = false; // a lerdeza e de tanto rolê, nao de cha
  lerda = 0; // quadros que faltam com os controles lentos
  sofre = 0; // presa apanhando (LOTADA): quadros desde a ultima pancada; 0 = so se debate
  semOuvido = 0; // quadros ate as orelhas voltarem
  invertida = 0; // quadros que faltam com esquerda e direita trocadas
  private ritmo = 1;
  sentidoDaCorrida: 1 | -1 = 1; // 1 = para cima dela, -1 = recuando
  private bateuNoAr = false;
  sofridos = 0; // acertos seguidos sem conseguir reagir
  salva = 0; // quadros em que nada acerta
  levanta = false; // caiu mas ainda tem vida
  private noChao: number = TONTA.levanta; // quadros ate levantar
  quebrou = false; // a ultima pancada quebrou a defesa
  private travada = 0;
  private memoria: { botao: Acao; resta: number } | null = null;

  constructor(readonly p: Personagem, public x: number, public lado: 1 | -1) {
    this.vida = p.vida;
  }

  get ativo() {
    const g = this.golpe;
    return (this.estado === 'golpe' || this.estado === 'aereo') && !!g && !this.acertou && this.t >= g.preparo && this.t < g.preparo + g.ativo;
  }

  muda(e: Estado) {
    this.estado = e;
    this.t = 0;
    this.ritmo = this.lerda > 0 && ['golpe', 'aereo', 'especial', 'mana'].includes(e) ? VIAGEM.ritmo : 1;
  }

  /** Guarda o aperto, mesmo com a tela congelada, para o golpe nunca "engolir" botao. */
  ouve(c: Comando) {
    const botao = c.apertos.pop();
    c.apertos.length = 0;
    if (botao) this.memoria = { botao: botao === 'chute' && c.baixo && this.y === 0 ? 'rasteira' : botao, resta: COMBATE.memoriaDoBotao };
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

  /** Em que ato da forma ela esta: 0, 1, 2... */
  get ato() {
    const f = this.p.forma;
    return f?.atos ? Math.min(f.atos.length - 1, Math.floor((1 - this.divina / f.dura) * f.atos.length)) : 0;
  }

  /** Quanto a forma muda o dano que ela da, o que leva e a cura por quadro. */
  get poder() {
    const f = this.p.forma;
    if (!f || this.divina <= 0) return { bate: 1, leva: 1, cura: 0 };
    const a = f.atos?.[this.ato];
    return a ? { bate: a.bate, leva: a.leva, cura: (a.cura * f.atos!.length) / f.dura } : { bate: f.bate, leva: f.leva, cura: f.cura / f.dura };
  }

  get formaPronta() {
    return !!(this.p.forma ?? this.p.frota) && !this.usouForma && this.divina <= 0 && this.barra >= 100;
  }

  /** Avancando para o golpe de cinema: se alcancar, a cena comeca. */
  get buscando() {
    const m = this.mana;
    return this.estado === 'mana' && !!m && !this.acertou && this.t >= m.preparo && this.t < m.preparo + m.ativo;
  }

  /** Bater nela agora so piora: o golpe de cinema acontece do mesmo jeito. */
  get revida() {
    return this.estado === 'mana' && !!this.mana?.revida && !this.acertou;
  }

  enche(dano: number) {
    this.barra = Math.min(100, this.barra + dano);
  }

  /** Ninguem encosta nela agora: ja caiu ou ainda esta voltando de uma cena. */
  get fora() {
    return ['caida', 'tonta', 'viagem', 'bebada', 'carimbada', 'surda', 'torrada'].includes(this.estado);
  }

  erraMana() {
    this.acertou = true;
    this.barra -= this.mana!.custo / 2;
  }

  /** Acertou: o golpe pode virar outro mais forte. Soco, chute, especial, mana. */
  private podeEmendar(proxima: Acao) {
    const nivel = (a: Acao) => (a === 'soco' ? 1 : a === 'chute' || a === 'rasteira' ? 2 : a.startsWith('esp') ? 3 : a.startsWith('mana') ? 4 : 0);
    if (this.estado === 'especial') return nivel(proxima) === 4;
    if (proxima === 'soco') return this.botao === 'soco' && this.passo < 2;
    return nivel(proxima) > nivel(this.botao);
  }

  /** O golpe ainda nao pode sair agora? Entao o aperto nao deve cortar o que ela esta fazendo. */
  private disponivel(acao: Acao) {
    if (acao.startsWith('esp')) return this.pronto(Number(acao[3]) - 1);
    if (acao === 'forma') return this.formaPronta;
    if (acao.startsWith('mana')) return this.manaPronta(Number(acao[4]) - 1);
    return true;
  }

  private comeca(acao: Acao, andar = 0) {
    this.memoria = null;
    const emendado = this.estado === 'golpe';
    if (acao === 'correE' || acao === 'correD') {
      this.sentidoDaCorrida = ((acao === 'correD' ? 1 : -1) * (this.invertida > 0 ? -1 : 1) * this.lado) as 1 | -1;
      this.muda('corre');
      return;
    }
    if (acao === 'forma') {
      this.transforma = this.formaPronta;
      return;
    }
    if (acao === 'mana1' || acao === 'mana2') {
      const i = Number(acao[4]) - 1;
      if (!this.manaPronta(i)) return;
      this.mana = this.p.mana![i];
      this.acertou = false;
      this.muda('mana');
      return;
    }
    if (acao === 'pulo') {
      this.bateuNoAr = false;
      this.vy = COMBATE.pulo;
      this.vx = andar * this.p.velocidade * 1.15;
      this.muda('pulo');
    } else if (acao === 'soco' || acao === 'chute' || acao === 'rasteira') {
      this.ultimo = acao;
      this.bate(acao);
    } else {
      const i = Number(acao[3]) - 1;
      if (!this.pronto(i)) return;
      this.golpe = null;
      this.especial = this.p.especiais![i];
      this.trombou = false;
      this.trombouEm = 0;
      this.muda('especial');
      if (emendado) this.t = Math.floor(this.especial.preparo / 2); // vindo de um acerto, sai mais rapido
    }
  }

  /** O cipo fechou. Quem esta no ar ou ja caiu escapa. */
  prende(quadros: number) {
    if (this.y > COMBATE.alturaQueEscapa || this.fora || this.estado === 'vitoria' || this.estado === 'zonza') return false;
    this.golpe = this.especial = this.memoria = null;
    this.vx = 0;
    this.travada = quadros;
    this.sofre = 0;
    this.muda('presa');
    return true;
  }

  private get daForma() {
    return this.divina > 0 ? this.p.forma?.golpes : undefined;
  }

  private golpeDe(botao: Botao): Golpe {
    return { ...this.p[botao], ...(botao === 'rasteira' ? undefined : this.daForma?.[botao]) };
  }

  private bate(botao: Botao) {
    const emenda = botao === 'soco' && this.estado === 'golpe' && this.botao === 'soco' && this.acertou;
    this.passo = emenda ? this.passo + 1 : 0;
    this.botao = botao;
    this.golpe = botao === 'soco' && this.passo === 2 ? { ...this.golpeDe('soco'), ...this.p.socoFinal, ...this.daForma?.socoFinal } : this.golpeDe(botao);
    this.acertou = false;
    this.muda('golpe');
  }

  private bateNoAr(botao: 'soco' | 'chute') {
    const g = this.golpeDe(botao);
    this.memoria = null;
    this.bateuNoAr = true;
    this.passo = 0;
    this.botao = botao;
    this.golpe = { ...g, preparo: AEREO.preparo, ativo: AEREO.ativo, avanco: AEREO.avanco, empurrao: AEREO.empurrao[botao], travado: g.travado + AEREO.travadoMais };
    this.acertou = false;
    this.muda('aereo');
  }

  anda(comando: Comando, outra: Lutadora) {
    if (this.invertida > 0) this.invertida--;
    const c = this.invertida > 0 ? { ...comando, andar: -comando.andar } : comando;
    this.t += this.ritmo;
    if (this.lerda > 0) this.lerda--;
    if (this.divina > 0) {
      if (this.vida > 0) this.vida = Math.min(this.p.vida, this.vida + this.poder.cura);
      this.divina--;
    }
    this.errou = false;
    if (this.salva > 0) this.salva--;
    if (['livre', 'defesa', 'agachada', 'pulo', 'corre'].includes(this.estado)) this.sofridos = 0;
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
      const quer = this.memoria?.botao;
      const volta = (this.t - g.preparo - g.ativo) / g.retorno; // 0 a 1 no retorno
      const errouFeio = !!g.derruba && !this.acertou; // rasteira no vazio: fica la embaixo ate o fim
      const mexe = c.andar !== 0 || c.defesa || quer === 'pulo' || quer === 'correE' || quer === 'correD';
      if (quer && this.acertou && this.t >= g.preparo + 2 && this.podeEmendar(quer) && this.disponivel(quer)) this.comeca(quer);
      else if (volta >= 1 || (!errouFeio && volta >= FLUIDEZ.soltaPernas && mexe) || (!errouFeio && volta >= FLUIDEZ.soltaBraco && quer)) this.muda('livre');
    }
    const e = this.especial;
    if (this.estado === 'especial' && e) {
      if (this.trombou && !this.trombouEm) this.trombouEm = this.t;
      if (this.t === e.preparo) {
        const i = this.p.especiais!.indexOf(e);
        this.soltou = e;
        this.recargas[i] = e.recarga;
        this.ultimo = `esp${i + 1}` as Acao;
      } else if (this.t >= e.preparo + 4 && this.memoria && this.podeEmendar(this.memoria.botao) && this.disponivel(this.memoria.botao)) {
        this.especial = null;
        this.comeca(this.memoria.botao);
      } else if (this.trombouEm ? this.t >= this.trombouEm + GOLE.fim : this.t >= e.preparo + e.retorno) {
        this.especial = null;
        this.muda('livre');
      } else if (e.tipo === 'projetil' && e.corpo && !this.trombou && this.t >= e.preparo && this.t < e.preparo + (e.dura ?? 0)) this.vx = this.lado * e.velocidade * this.ritmo;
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
    if (this.estado === 'caida' && this.levanta && this.t >= this.noChao) {
      this.levanta = false;
      this.noChao = TONTA.levanta;
      this.muda('livre');
    }
    if (this.estado === 'pulo') {
      this.vx += (c.andar * this.p.velocidade * 1.15 * passo - this.vx) * 0.06;
      const quer = this.memoria?.botao;
      if (this.y === 0) this.muda('livre');
      else if ((quer === 'soco' || quer === 'chute' || quer === 'rasteira') && !this.bateuNoAr) this.bateNoAr(quer === 'soco' ? 'soco' : 'chute');
    }
    if (this.estado === 'aereo' && this.y === 0) this.muda('livre'); // caiu: ja emenda no chao
    if (this.estado === 'corre') {
      const r = this.sentidoDaCorrida > 0 ? FLUIDEZ.corre : FLUIDEZ.recua;
      this.vx = this.lado * this.sentidoDaCorrida * r.velocidade * passo * (1 - 0.45 * (this.t / r.dura) ** 2);
      if (this.t >= r.dura || (this.t >= r.bateEm && (this.memoria || c.defesa))) this.muda('livre');
    }
    if (this.estado === 'presa' && this.t >= this.travada) this.muda('livre');
    if (this.estado === 'apanha' && this.t >= this.travada) this.muda('livre');
    if (this.estado === 'defesa' && (!c.defesa || this.memoria) && this.t >= this.travada) this.muda('livre');

    if (this.estado === 'agachada' && (!c.baixo || c.defesa || this.memoria)) this.muda('livre');

    if (this.estado === 'livre') {
      this.lado = outra.x >= this.x ? 1 : -1;
      if (this.memoria && this.y === 0) this.comeca(this.memoria.botao, c.andar);
      else if (c.defesa) {
        this.travada = 0;
        this.muda('defesa');
      } else if (c.baixo) this.muda('agachada');
      else {
        this.andando = c.andar * this.lado;
        const v = c.andar * this.p.velocidade * (this.andando < 0 ? COMBATE.andarParaTras : 1) * passo;
        this.vx += (v - this.vx) * 0.35;
      }
    }
    // Nocaute voa longe; no chao, o atrito segura.
    if (this.estado === 'caida' && this.t < 34) this.vx *= 0.98;
    else if (this.estado === 'tonta') this.vx *= 0.955;
    else if (this.andando === 0 && !['pulo', 'aereo', 'corre'].includes(this.estado)) this.vx *= COMBATE.atrito;
    if (this.memoria && --this.memoria.resta <= 0) this.memoria = null;
    this.x += this.vx;
  }

  /** Embaixo: o soco passa por cima da cabeca. */
  get baixa() {
    return this.estado === 'agachada' || (this.estado === 'golpe' && !!this.golpe?.derruba);
  }

  alcanca(outra: Lutadora, alcance = this.golpe?.alcance ?? 0) {
    const d = (outra.x - this.x) * this.lado;
    if (outra.y > (this.golpe?.derruba ? 12 : COMBATE.alturaQueDesvia)) return false;
    if (outra.baixa && this.estado === 'golpe' && this.botao === 'soco') return false;
    return d > -20 && d - outra.p.largura <= alcance;
  }

  /** `poupa`: sem vida, fica zonza de pe em vez de cair, esperando a finalizacao. */
  recebe(g: Golpe, de: Pick<Lutadora, 'lado' | 'vx'>, poupa = false): Resultado {
    const segurava = this.estado === 'defesa' && this.lado === -de.lado;
    const defendeu = segurava && !g.derruba;
    this.quebrou = segurava && !defendeu;
    // Cada acerto seguido tira um pouco menos; o do limite joga longe e da um respiro.
    const cansa = defendeu ? 1 : Math.max(COMBO.minimo, 1 - COMBO.perde * this.sofridos);
    if (!defendeu) this.sofridos++;
    const chega = this.sofridos >= COMBO.limite;
    this.vida = Math.max(0, this.vida - (defendeu ? g.dano * COMBATE.danoNaDefesa : g.dano * cansa));
    this.enche(g.dano * BARRA.porDanoLevado * (defendeu ? BARRA.naDefesa : 1));
    // Defesa nunca perde a luta: sobra um fiapo de vida.
    if (defendeu) this.vida = Math.max(1, this.vida);
    this.golpe = this.especial = null;
    const forca = chega ? COMBO.empurrao : g.empurrao * (defendeu ? 0.65 : 1);
    this.vx = de.lado * forca;
    if (g.puxa && !defendeu && !chega) this.vx = -de.lado * g.puxa;
    else if (Math.abs(this.x + this.vx * 3) > PAREDE) de.vx = -de.lado * forca * 0.8; // encurralada: quem bate recua
    if (defendeu) {
      this.travada = Math.round(g.travado * 0.6);
      this.muda('defesa');
      return 'defendido';
    }
    this.memoria = null;
    this.curaCortada = this.cura !== null;
    this.cura = null;
    if (this.vida <= 0 && poupa) {
      this.salva = COMBO.salvaZonza; // o soco que ja vinha nao rouba a finalizacao
      this.muda('zonza');
      return 'acerto';
    }
    if (this.vida <= 0) {
      this.vx = de.lado * 11;
      this.muda('caida');
      return 'final';
    }
    if (g.joga) this.vx = de.lado * g.joga;
    if (g.derruba || g.joga) {
      this.levanta = true;
      this.noChao = RASTEIRA.noChao;
      this.salva = RASTEIRA.noChao + RASTEIRA.salva;
      this.muda('caida');
      return 'acerto';
    }
    this.travada = g.travado;
    if (chega) this.salva = COMBO.salva;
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
