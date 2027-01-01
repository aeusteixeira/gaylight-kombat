import type { GameObjects, Scene } from 'phaser';
import { CARIMBADA, CHAO, CHEGADA, ENTRADA, GOLE, LOTADA, TONTA, VIAGEM } from '../config/ajustes';
import { type Folha, type Pose, type PoseDaForma, corpoDe, preparaFolha, quadroDoEfeito, quadrosDaPose, temArte } from '../arte/folhas';
import type { Lutadora } from './lutadora';

/** Mola: recebe um tranco e volta passando um pouco do ponto. E o que da vida a uma pose so. */
class Mola {
  v = 0;
  antes: number;
  constructor(public x: number, public alvo = x) {
    this.antes = x;
  }
  passo(forca: number, freio: number) {
    this.antes = this.x;
    this.v = (this.v + (this.alvo - this.x) * forca) * freio;
    this.x += this.v;
  }
  tranco(x: number, v = 0) {
    this.x = x;
    this.v = v;
  }
  entre(a: number) {
    return this.antes + (this.x - this.antes) * a;
  }
}

/** Altura de cada andar da torre da vitoria do Augusto. */
export const ANDAIME = 88;
const NA_FORMA: Partial<Record<Pose, 'parada' | 'soco' | 'chute' | 'defesa' | 'apanha' | 'magia'>> = {
  parada: 'parada', andar: 'parada', soco: 'soco', chute: 'chute', rasteira: 'chute', defesa: 'defesa', apanha: 'apanha', especial: 'magia', conjura: 'magia', bafo: 'magia', navalha: 'magia', cartao: 'magia', marmita: 'magia', ofendida: 'magia', pisao: 'magia', gata: 'magia', rata: 'magia', leque: 'magia', fecha: 'magia', danca: 'magia', socao: 'soco', vitoria: 'magia',
};

interface EfeitoVivo { img: GameObjects.Image; t: number; dura: number; ox: number; oy: number; de: number; ate: number }

/** Corpo na tela. Le o estado da Lutadora e transforma em pose, esticada, inclinada e salto. */
export class Boneco {
  private folha: Folha;
  private base: Folha; // a de sempre: guarda os efeitos e o corpo transformado, que nao mudam com a roupa
  private escala: number;
  private corpo: GameObjects.Image;
  private sombra: GameObjects.Image;
  private escudo: GameObjects.Image;
  private anel: GameObjects.Image[] = [];
  private nome: GameObjects.Text | null = null;
  private efeitos: EfeitoVivo[] = [];
  private sx = new Mola(1);
  private sy = new Mola(1);
  private giro = new Mola(0);
  private dx = new Mola(0);
  private cortada = false;
  private y = 0; // altura do salto (so visual)
  private yAntes = 0;
  private vy = 0;
  private xAntes: number;
  private relogio = Math.random() * 100;
  private noAr: number; // quanto ela flutua com a roupa de sempre
  private ocio = 0; // quadros seguidos parada
  private ultimaVez = 0;
  private pose: Pose = 'parada';
  private quadros = new Map<Pose | PoseDaForma, string[]>();
  private passada = 0; // andamento da caminhada, em quadros do desenho
  private inclinada = 0; // quanto ja se inclinou para voar: 0 a 1
  private nevoa = false;
  private levou = 0; // resta mostrando o quadro de defesa atingida
  private branco = 0;
  private treme = 0;
  private quicadas = 0;
  /** O que a mata faz com ela: some na terra, sai voando de ponta-cabeca. Nulo na luta comum. */
  mata: { some: boolean; baixo: number; alto: number; giro: number } | null = null;
  colo = 0; // sentada no urso: sobe um pouco
  /** Pose forcada, por cima do que ela estiver fazendo: a selfie do Thaluxo. */
  posa: [Pose, number] | null = null;
  chutaParede = false; // o golpe desta vez e so para derrubar a parede dele: nem olha
  subida = 0; // quanto ja subiu em meditacao na vitoria
  private vultos: { img: GameObjects.Image; resta: number }[] = [];
  aoCair: (() => void) | null = null;

  constructor(private cena: Scene, private l: Lutadora) {
    this.noAr = l.p.flutua;
    this.folha = this.base = preparaFolha(cena, l.p);
    this.escala = l.p.altura / this.folha.altura;
    this.xAntes = l.x;
    this.sombra = cena.add.image(0, CHAO + 4, 'sombra').setDepth(5).setScale(1.5, 1.3);
    this.corpo = cena.add.image(0, 0, l.p.id, this.lista('parada')[0]).setDepth(10);
    this.escudo = cena.add.image(0, 0, 'escudo').setDepth(20).setTint(l.p.cor).setVisible(false);
    for (const camada of ['efeito', 'detalhe'] as const) {
      const q = quadroDoEfeito(this.folha, camada, 'defesa');
      if (q) this.anel.push(cena.add.image(0, 0, l.p.id, q).setDepth(19).setVisible(false));
    }
    for (let i = 0; i < 6; i++) this.vultos.push({ img: cena.add.image(0, 0, l.p.id, this.corpo.frame.name).setDepth(9).setVisible(false), resta: 0 });
    if (!temArte(l.p.id)) {
      this.nome = cena.add.text(0, 0, l.p.nome, { fontFamily: '"Press Start 2P"', fontSize: '20px', color: '#fff', stroke: '#150a1e', strokeThickness: 8 }).setOrigin(0.5).setDepth(21);
    }
  }

  /** Transformada e com o corpo da forma desenhado? */
  private get formada() {
    const { l } = this;
    const letra = l.divina > 0 && l.estado !== 'caida' ? l.p.forma?.corpo : undefined;
    return letra && `corpo_${letra}parada1` in this.base.quadros ? letra : null;
  }

  /** A pose que vale agora: a da forma no lugar da de sempre. */
  private vale(p: Pose): Pose | PoseDaForma {
    const letra = this.formada;
    const nova = letra && (p === 'vitoria' && this.l.estado !== 'mana' ? 'parada' : NA_FORMA[p]);
    return nova ? `${letra}${nova}` : p;
  }

  private lista(p: Pose) {
    const vale = this.vale(p);
    let l = this.quadros.get(vale);
    if (!l) this.quadros.set(vale, (l = quadrosDaPose(vale === p ? this.folha : this.base, vale)));
    return l;
  }

  /** Mostra um quadro da pose. Com um desenho so, qualquer indice da nele mesmo. */
  private mostra(p: Pose, i = 0) {
    const l = this.lista(p);
    this.pose = p;
    const nome = l[Math.max(0, Math.min(l.length - 1, Math.floor(i)))];
    const textura = this.vale(p) === p ? corpoDe(this.l.p) : this.l.p.id;
    if (textura !== this.corpo.texture.key) this.corpo.setTexture(textura);
    if (nome !== this.corpo.frame.name) this.corpo.setFrame(nome, true, false);
  }

  /** Indice do quadro em que o golpe acerta. */
  private impacto(p: Pose) {
    return (this.vale(p) === p ? this.folha : this.base).impacto?.[this.vale(p)] ?? Math.max(0, this.lista(p).length - 2);
  }

  /** Quem tem pose de encanto joga charme: pisca, manda beijo, morde a rosa, joga o cabelo. */
  private encanta(t: number) {
    const l = this.lista('encanto');
    if (!l[0].startsWith('corpo_encanto')) return false;
    this.mostra('encanto', Math.floor(t / 55) % l.length);
    if (t % 55 === 0) this.sy.tranco(1.07);
    return true;
  }

  private respira() {
    this.ocio = this.relogio - this.ultimaVez > 1.5 ? 0 : this.ocio + 1;
    this.ultimaVez = this.relogio;
    const vez = this.ocio % 400; // parada uns segundos: dois charmes e volta para a guarda
    if (vez >= 180 && vez < 290 && this.encanta(vez - 180 + Math.floor(this.ocio / 400) * 110)) return;
    this.mostra('parada', (this.relogio / 13) % this.lista('parada').length);
  }

  /** Quadros de caminhada de quem pisa: o passo acompanha a distancia, sem patinar. */
  private caminha() {
    const n = this.lista('andar').length;
    this.passada = (this.passada + (this.l.vx * this.l.lado) / 30 + n) % n;
    this.mostra('andar', this.passada);
  }

  private caminhaFilmando() {
    this.mostra('entrada', 0);
    this.giro.alvo = Math.sin(this.l.t * 0.24) * 0.06;
    this.sy.alvo = 1 + Math.abs(Math.sin(this.l.t * 0.24)) * 0.05 - 0.02;
  }

  /** RATA: 0 e 1 chama a mata com a mao no alto, 2 espera de olho fechado (e vem um rato so), 3 da a ordem, 4 lambe os beicos. */
  private mandaRatos(pose: Pose, preparo: number) {
    const { t } = this.l;
    if (t < preparo) this.mostra(pose, t < 5 ? 0 : t < 18 ? 1 : 2);
    else if (t < preparo + 18) this.mostra(pose, 3);
    else this.mostra(pose, 4);
    if (t === 5) this.sy.tranco(1.14); // a mao sobe
    if (t === preparo) {
      this.sx.tranco(1.18);
      this.sy.tranco(0.88);
    }
    if (t >= preparo + 18) this.sy.alvo = 1 + Math.sin(t * 0.5) * 0.02;
  }

  /** LOTADA: 0 anota os compromissos, 1 fecha a agenda de estalo (e a gigante fecha junto), 2 da tchauzinho. */
  private anota(pose: Pose, fecha: number) {
    const { t } = this.l;
    this.mostra(pose, t < fecha - 1 ? 0 : t < fecha + 24 ? 1 : 2);
    if (t < fecha - 1) this.giro.alvo = Math.sin(t * 0.7) * 0.015; // a caneta correndo
    if (t === fecha - 1) {
      this.sx.tranco(0.82);
      this.sy.tranco(1.12);
    }
  }

  /** TROPECAO: 0 prende o chinelo, 1 e 2 rodopio, 3 voo de cabeca, 4 confere o copo, 5 gole, 6 pose de sempre. */
  private tropeca(pose: Pose, preparo: number, dura: number) {
    const { l } = this;
    const prende = 14;
    if (l.trombouEm) {
      const t = l.t - l.trombouEm;
      this.mostra(pose, t < GOLE.bebe ? 4 : 5);
      if (t === 0) {
        this.sx.tranco(0.8);
        this.sy.tranco(1.14);
        this.giro.tranco(0);
      }
      if (t === GOLE.bebe) this.giro.tranco(-0.12);
    } else if (l.t < prende) {
      this.mostra(pose, 0);
      if (l.t === 1) this.giro.tranco(0.2);
      this.giro.alvo = 0.06;
      this.dx.alvo = 16;
    } else if (l.t < preparo) {
      const volta = Math.floor((l.t - prende) / 5);
      this.mostra(pose, 1 + (volta % 2));
      if ((l.t - prende) % 5 === 0) this.sx.tranco(0.45); // vira de lado antes de cada meia volta
      this.giro.alvo = Math.sin(l.t * 0.5) * 0.1;
    } else if (l.t < preparo + dura) {
      this.mostra(pose, 3);
      if (l.t === preparo) {
        this.sx.tranco(1.24);
        this.sy.tranco(0.86);
        this.giro.tranco(0);
      }
    } else {
      this.mostra(pose, l.t < preparo + dura + 14 ? 0 : 6);
      this.giro.alvo = l.t < preparo + dura + 14 ? 0.14 : 0;
    }
  }

  /** Copia o corpo como estava no ultimo desenho. Em golpe rapido, liga uma pose a outra. */
  private deixaVulto() {
    const v = this.vultos.shift()!;
    this.vultos.push(v);
    const { corpo } = this;
    v.resta = 9;
    v.img.setTexture(corpo.texture.key).setFrame(corpo.frame.name, true, false).setOrigin(corpo.originX, corpo.originY).setPosition(corpo.x, corpo.y).setScale(corpo.scaleX, corpo.scaleY).setRotation(corpo.rotation);
    v.img.setTintFill(this.formada ? { g: 0xb9a4e8, s: 0xffe27a }[this.formada] : this.l.p.cor).setVisible(true);
  }

  private apagaVultos() {
    for (const v of this.vultos) {
      if (v.resta <= 0) continue;
      v.resta--;
      v.img.setAlpha((v.resta / 9) * 0.5).setVisible(v.resta > 0);
    }
  }

  private soltaEfeito(camada: 'efeito' | 'detalhe', pose: Pose, dura: number, de: number, ate: number) {
    if (this.formada) return; // o golpe ja esta no desenho
    const nome = quadroDoEfeito(this.base, camada, pose);
    if (nome) {
      const q = this.base.quadros[nome];
      const img = this.cena.add.image(0, 0, this.l.p.id, nome).setDepth(18);
      this.efeitos.push({ img, t: 0, dura, ox: q.ox, oy: q.oy, de, ate });
    } else if (camada === 'efeito') {
      const img = this.cena.add.image(0, 0, 'risco').setDepth(18).setTint(this.l.p.cor);
      this.efeitos.push({ img, t: 0, dura, ox: 130, oy: pose === 'chute' ? -190 : -225, de, ate });
    }
  }

  /** Chamado quando a lutadora leva: tranco no corpo, branco e pulinho. */
  leva(forte: boolean, defendeu: boolean) {
    if (defendeu) {
      this.sx.tranco(0.84);
      this.sy.tranco(1.08);
      this.dx.tranco(-16);
      this.treme = 4;
      this.levou = 12;
      this.mostra('defesa', 99);
      return;
    }
    this.mostra('apanha');
    this.sx.tranco(forte ? 0.66 : 0.78);
    this.sy.tranco(forte ? 1.22 : 1.14);
    this.giro.tranco(forte ? -0.4 : -0.22);
    this.branco = 4;
    this.treme = forte ? 14 : 8;
    if (forte) this.vy = 9;
  }

  /** Levou um susto na conversa. */
  pula() {
    this.vy = 8;
    this.sy.tranco(1.16);
    this.sx.tranco(0.88);
  }

  /** Troca de roupa: a folha inteira muda, com todos os golpes. Sem a arte, volta para a de sempre. */
  veste(id: string, tamanho = 1) {
    const tem = temArte(id) && this.cena.textures.exists(id);
    if (!tem) [id, tamanho] = [this.l.p.id, 1];
    this.l.p.flutua = tem ? 0 : this.noAr; // de roupa nova a Matilda pisa no chao
    this.inclinada = 0;
    this.l.p.corpo = id; // a cena do fatality veste a mesma
    this.folha = preparaFolha(this.cena, this.l.p);
    this.escala = (this.l.p.altura / this.folha.altura) * tamanho;
    this.quadros.clear();
    const q = this.lista('parada')[0];
    this.corpo.setTexture(id, q);
    for (const v of this.vultos) v.img.setTexture(id, q);
    this.apagaVultos();
    return tem;
  }

  /** Virou planta: o corpo sai de cena. */
  some() {
    this.corpo.setAlpha(0);
    for (const v of this.vultos) {
      v.resta = 0;
      v.img.setVisible(false);
    }
    this.sombra.setVisible(false);
  }

  aparece() {
    this.corpo.setAlpha(1);
    this.sombra.setVisible(true);
  }

  /** Quem bate fica por cima: o golpe nunca some atras da outra. */
  frente(sim: boolean) {
    this.corpo.setDepth(sim ? 12 : 10);
  }

  /** Um quadro de 1/60 s. `parado` = tela congelada no impacto. */
  passo(parado: boolean) {
    const { l } = this;
    if (this.branco > 0) this.branco--;
    this.xAntes = l.x - (parado ? 0 : l.vx);
    if (parado) return this.congela();
    this.treme = 0;
    this.apagaVultos();
    const g0 = l.golpe;
    const batendo = !!g0 && (l.estado === 'golpe' || l.estado === 'aereo') && l.t >= g0.preparo && l.t <= g0.preparo + 3;
    if (batendo || (l.estado === 'corre' && l.t % 2 === 0) || l.buscando) this.deixaVulto();
    this.relogio++;
    for (const m of [this.sx, this.sy]) m.alvo = 1;
    this.giro.alvo = 0;
    this.dx.alvo = 0;
    let [forca, freio] = [0.3, 0.72];
    if (this.levou > 0) this.levou--;
    const voando = l.estado === 'livre' && l.andando > 0 && l.p.flutua > 0;
    this.inclinada = Math.max(0, Math.min(1, this.inclinada + (voando ? 0.07 : -0.12)));

    if (this.posa) this.mostra(...this.posa);
    else if (this.chutaParede && l.estado === 'golpe' && l.golpe) {
      this.mostra(l.t < l.golpe.preparo * 0.6 ? 'parada' : 'pisao');
      if (l.t === l.golpe.preparo) this.dx.tranco(16);
    }
    else if (l.estado === 'golpe' && l.golpe) {
      const g = l.golpe;
      const fim = g.preparo + g.ativo + g.retorno;
      // Quem tem o desenho da mao gigante usa no soco que fecha a sequencia.
      const pose: Pose = l.botao === 'soco' && l.passo === 2 && 'corpo_socao1' in this.folha.quadros && !this.formada ? 'socao' : l.botao;
      if (l.t < g.preparo) {
        // Preparo: encolhe e puxa para tras.
        [forca, freio] = [0.6, 0.6];
        const quadros = this.lista(pose).length;
        // Sequencia: os quadros antes do impacto sao o preparo. Pose unica: prepara com a parada.
        if (quadros > 2) this.mostra(pose, (l.t / g.preparo) * this.impacto(pose));
        else this.mostra('parada');
        this.sx.alvo = 0.84;
        this.sy.alvo = 1.08;
        this.giro.alvo = -0.2;
        this.dx.alvo = -26;
      } else if (l.t === g.preparo) {
        // Impacto: estica de uma vez para a frente. Cada soco da sequencia sai diferente.
        this.mostra(pose, this.impacto(pose));
        const chute = l.botao === 'chute';
        const fecha = !chute && l.passo === 2;
        this.sx.tranco(fecha ? 1.36 : 1.24);
        this.sy.tranco(fecha ? 0.8 : 0.87);
        this.giro.tranco(chute ? -0.08 : [0.1, -0.09, 0.2][l.passo]);
        this.dx.tranco(fecha ? 44 : 30);
        if (l.botao === 'rasteira') this.giro.tranco(0);
        if (fecha) this.vy = 5;
        this.soltaEfeito('efeito', l.botao, chute || fecha ? 16 : 11, 0.45, fecha ? 1.35 : 1);
        if (chute) this.soltaEfeito('detalhe', 'chute', 18, 0.7, 1.15);
      } else if (l.t > fim - 4) {
        this.mostra('parada');
      } else if (l.t > g.preparo + g.ativo + g.retorno * 0.4 && this.lista(pose).length > 2) {
        // Recolhe: divide o resto do retorno entre os quadros depois do impacto.
        const volta = g.preparo + g.ativo + g.retorno * 0.4;
        const resto = this.lista(pose).length - 1 - this.impacto(pose);
        this.mostra(pose, this.impacto(pose) + 1 + ((l.t - volta) / (fim - 3 - volta)) * resto);
      }
    } else if (l.estado === 'especial' && l.especial) {
      const e = l.especial;
      const n = this.lista(e.pose).length;
      const imp = Math.min(e.impacto, n - 1);
      if (e.tipo === 'projetil' && e.corpo) this.tropeca(e.pose, e.preparo, e.dura ?? 0);
      else if (e.tipo === 'projetil' && e.bando) this.mandaRatos(e.pose, e.preparo);
      else if (e.tipo === 'prisao' && e.lota) this.anota(e.pose, e.preparo + 26 + LOTADA.fecha);
      else if (l.t < e.preparo) {
        this.mostra(e.pose, (l.t / e.preparo) * imp);
        this.sx.alvo = 0.93;
        this.sy.alvo = 1.05;
        this.giro.alvo = -0.05;
      } else if (l.t === e.preparo) {
        this.mostra(e.pose, imp);
        this.sx.tranco(1.14);
        this.sy.tranco(0.92);
        if (e.tipo === 'projetil' && !e.corpo) this.dx.tranco(-16); // o sopro empurra ela de volta
      } else if (l.t > e.preparo + e.retorno * 0.6) this.mostra(e.pose, n - 1);
    } else if (l.estado === 'mana' && l.mana) {
      const m = l.mana;
      if (l.t < m.preparo) {
        this.mostra(m.pose, (l.t / m.preparo) * m.quadros[0]);
        this.sx.alvo = 0.86;
        this.sy.alvo = 1.08;
        this.giro.alvo = -0.16;
        this.dx.alvo = -20;
      } else if (l.buscando) {
        this.mostra(m.pose, m.quadros[1]);
        this.sx.alvo = 1.1;
        this.sy.alvo = 0.95;
        this.giro.alvo = 0.17;
      } else this.mostra(m.pose, m.quadros[2]);
    } else if (l.estado === 'viagem') {
      // Balanca abracada nos joelhos; no fim olha para cima, iluminada.
      if (l.cansada) {
        this.mostra('apanha', this.lista('apanha').length > 2 ? 2 : 0);
        this.sy.alvo = 0.9 + Math.sin(l.t * 0.16) * 0.035; // ofegante
        this.giro.alvo = 0.12;
      } else {
        this.mostra('abalada', l.t < VIAGEM.falaEu ? 1 : 2);
        this.giro.alvo = Math.sin(l.t * 0.11) * 0.05;
      }
    } else if (l.estado === 'bebada') {
      // Vai e volta sem sair do lugar, com o tronco atrasado em relacao aos pes.
      this.mostra('apanha', this.lista('apanha').length > 2 ? 2 : 0);
      this.giro.alvo = Math.sin(l.t * 0.13) * 0.24;
      this.dx.alvo = Math.sin(l.t * 0.13 - 0.7) * 34;
      [forca, freio] = [0.12, 0.8];
    } else if (l.estado === 'torrada') {
      // Vem de cabeca para baixo, estatela e fica fumegando.
      this.mostra('apanha', l.y > 0 ? 1 : this.lista('apanha').length > 2 ? 2 : 0);
      this.giro.alvo = l.y > 0 ? 2.6 : Math.sin(l.t * 0.14) * 0.13;
      if (l.y > 0) this.giro.tranco(2.6);
      else if (l.yAntes > 0) {
        this.giro.tranco(0);
        this.sx.tranco(1.6);
        this.sy.tranco(0.3);
      }
    } else if (l.estado === 'surda') {
      // Inclina a cabeca para o lado, tentando ouvir.
      this.mostra('apanha', this.lista('apanha').length > 2 ? 2 : 0);
      this.giro.alvo = 0.12 + Math.sin(l.t * 0.1) * 0.08;
    } else if (l.estado === 'carimbada') {
      this.mostra('apanha', this.lista('apanha').length > 2 ? 2 : 0);
      if (l.t <= CARIMBADA.solta) {
        this.sx.alvo = 1.5;
        this.sy.alvo = 0.24;
        if (l.t === 1) {
          this.sx.tranco(1.6);
          this.sy.tranco(0.2);
        }
        if (l.t === CARIMBADA.solta) this.vy = 9;
        [forca, freio] = [0.5, 0.6];
      } else this.giro.alvo = Math.sin(l.t * 0.22) * 0.2;
    } else if (l.estado === 'entrada' && l.p.chega === 'joga') {
      // Joga sem tirar o olho do controle; na fala, reclama.
      this.mostra('entrada', l.t < ENTRADA.fala ? [0, 1, 0, 2][Math.floor(l.t / 14) % 4] : 3);
      this.giro.alvo = l.t < ENTRADA.fala ? Math.sin(l.t * 0.11) * 0.05 : 0;
    } else if (l.estado === 'entrada' && l.p.chega === 'filma') {
      // Gravando, a testa no teto, o pedido de desculpa e de volta ao video como se nada fosse.
      const { bate } = CHEGADA;
      if (l.t < bate) this.caminhaFilmando();
      else this.mostra('entrada', l.t < bate + 26 ? 1 : l.t < ENTRADA.fala ? 2 : 3);
      if (l.t === bate) {
        this.sy.tranco(0.72);
        this.sx.tranco(1.2);
        this.giro.tranco(-0.2);
      }
    } else if (l.estado === 'entrada' && l.p.chega === 'cambaleia') {
      // Tres tropecos em roda, e de repente fica parada como se nada fosse.
      const anda = l.t < CHEGADA.anda;
      this.mostra('entrada', anda ? Math.floor(l.t / 16) % 3 : l.t < ENTRADA.fecha ? 3 : 4);
      this.giro.alvo = anda ? Math.sin(l.t * 0.13) * 0.16 : 0;
      this.sy.alvo = anda ? 1 + Math.sin(l.t * 0.26) * 0.04 : 1;
    } else if (l.estado === 'entrada' && l.p.chega === 'leque') {
      // So o leque; espia por cima; fecha de estalo; e ajeita o cabelo.
      this.mostra('entrada', l.t < CHEGADA.espia ? 0 : l.t < ENTRADA.olho ? 1 : l.t < ENTRADA.fecha - 20 ? 2 : 3);
      if (l.t === ENTRADA.olho) this.sx.tranco(1.14);
      this.giro.alvo = Math.sin(l.t * 0.06) * 0.025;
    } else if (l.estado === 'entrada') {
      // Desce de olhos fechados, abre um so, e debocha.
      this.mostra('entrada', l.t < ENTRADA.olho ? 0 : l.t < ENTRADA.fecha ? 1 : 2);
      this.giro.alvo = Math.sin(l.t * 0.05) * 0.04;
    } else if (l.estado === 'zonza') {
      this.mostra('apanha', this.lista('apanha').length > 2 ? 2 : 0);
      this.giro.alvo = Math.sin(l.t * 0.09) * 0.17;
      this.dx.alvo = Math.sin(l.t * 0.09) * 16;
      [forca, freio] = [0.1, 0.8];
    } else if (l.estado === 'tonta') {
      this.espirra();
    } else if (l.estado === 'aereo' && l.golpe) {
      const imp = this.impacto(l.botao);
      if (l.t < l.golpe.preparo) this.mostra(l.botao, imp - 1);
      else {
        this.mostra(l.botao, imp);
        if (l.t === l.golpe.preparo) {
          this.sx.tranco(1.24);
          this.sy.tranco(0.86);
          this.soltaEfeito('efeito', l.botao, 12, 0.45, 1);
        }
      }
      this.giro.alvo = l.botao === 'chute' ? 0.3 : 0.2; // mergulha para cima dela
    } else if (l.estado === 'corre') {
      const vai = l.sentidoDaCorrida > 0;
      const n = this.lista('andar').length;
      this.mostra(vai ? 'andar' : 'parada', l.p.flutua || this.formada ? n / 2 : l.t / 2);
      this.giro.alvo = vai ? 0.2 : -0.2;
      this.sx.alvo = 1.14;
      this.sy.alvo = 0.92;
      [forca, freio] = [0.5, 0.6];
    } else if (l.estado === 'pulo') {
      this.mostra('parada');
      const subindo = l.t < 16;
      if (l.t === 1) {
        this.sx.tranco(0.8);
        this.sy.tranco(1.2);
      }
      this.sy.alvo = subindo ? 1.07 : 0.98;
      this.sx.alvo = subindo ? 0.95 : 1.02;
      this.giro.alvo = l.vx * l.lado * 0.014;
    } else if (l.estado === 'presa' && l.sofre) {
      // LOTADA: encolhe a cada carimbo e nao desfaz a cara de dor ate ser cuspida.
      this.mostra('apanha', Math.min(this.lista('apanha').length > 2 ? 2 : 0, l.sofre / 4));
      if (l.sofre === 1) {
        this.sx.tranco(1.14);
        this.sy.tranco(0.84);
        this.treme = 9;
      }
      this.giro.alvo = -0.06 + Math.sin(l.t * 0.55) * 0.05;
      [forca, freio] = [0.4, 0.7];
    } else if (l.estado === 'presa') {
      this.mostra('parada');
      this.sx.alvo = 0.93;
      this.sy.alvo = 1.03;
      // Se debate: puxa para um lado e para o outro sem sair do lugar.
      this.giro.alvo = Math.sin(l.t * 0.55) * 0.09;
      [forca, freio] = [0.4, 0.7];
    } else if (l.estado === 'agachada') {
      // Transformada nao tem este desenho: encolhe a pose de defesa.
      if (this.formada) this.mostra('defesa');
      else this.mostra('rasteira', this.lista('rasteira').length > 2 ? 1 : 0);
      if (l.t === 1) {
        this.sx.tranco(1.12);
        this.sy.tranco(this.formada ? 0.7 : 0.88);
      }
      this.sy.alvo = (this.formada ? 0.72 : 1) + Math.sin(l.t * 0.12) * 0.012;
      [forca, freio] = [0.5, 0.6];
    } else if (l.estado === 'defesa') {
      const n = this.lista('defesa').length;
      this.mostra('defesa', n < 3 ? 0 : this.levou > 0 ? n - 1 : Math.min(n - 2, l.t / 3));
      this.sx.alvo = 0.96;
      this.sy.alvo = 0.95;
      this.giro.alvo = -0.05;
    } else if (l.estado === 'apanha') {
      this.mostra('apanha', l.t / 5);
      this.giro.alvo = -0.1;
      [forca, freio] = [0.22, 0.76];
    } else if (l.estado === 'caida') {
      this.cai();
    } else if (l.estado === 'vitoria') {
      const pose = l.p.vitoria?.show && this.lista('show')[0].startsWith('corpo_show') ? 'show' : 'vitoria';
      if (l.t < 130 || !this.encanta(l.t - 130)) this.mostra(pose, (this.relogio / (pose === 'show' ? 24 : 11)) % this.lista(pose).length);
      if (l.p.vitoria?.torre) this.subida += ((l.t < 14 ? 0 : l.t < 34 ? ANDAIME : ANDAIME * 2) - this.subida) * 0.28;
      if (l.p.flutua) this.subida += (34 - this.subida) * 0.03;
      this.sy.alvo = 1 + Math.sin(this.relogio * 0.16) * 0.045;
      this.sx.alvo = 1 - Math.sin(this.relogio * 0.16) * 0.03;
      if (l.p.flutua === 0 && this.y === 0 && this.relogio % 36 < 1) this.vy = 9;
    } else {
      const ritmo = this.relogio * 0.085;
      const temPasso = this.lista('andar')[0].startsWith('corpo_andar');
      if (l.p.flutua && temPasso && this.inclinada > 0) {
        // Voo: inclina ate o meio da sequencia, fica balancando ali, e volta quando para.
        const meio = this.lista('andar').length / 2;
        const balanca = this.inclinada === 1 ? Math.sin(this.relogio * 0.13) * 0.6 : 0;
        this.mostra('andar', this.inclinada * (meio + 0.4) + balanca);
        this.giro.alvo = this.inclinada * 0.04;
      } else if (l.andando && (l.p.flutua || this.formada)) {
        this.respira();
        this.giro.alvo = l.andando * 0.13;
      } else if (l.andando && temPasso) {
        this.caminha();
        this.giro.alvo = l.andando * 0.03 + Math.sin(this.relogio * 0.1) * l.p.balanco;
      } else if (l.andando) {
        this.mostra('parada');
        // Sem quadros de caminhada: pulinho e gingado fazem o passo.
        const passada = this.relogio * 0.34;
        this.giro.alvo = Math.sin(passada) * 0.09 + l.andando * 0.05;
        this.sy.alvo = 1 + Math.abs(Math.sin(passada)) * 0.06 - 0.03;
      } else {
        this.respira();
        this.sy.alvo = 1 + Math.sin(ritmo) * 0.018;
        this.sx.alvo = 1 - Math.sin(ritmo) * 0.012;
        this.giro.alvo = Math.sin(ritmo * 0.6) * l.p.balanco;
      }
    }

    this.sx.passo(forca, freio);
    this.sy.passo(forca, freio);
    this.giro.passo(forca, freio);
    this.dx.passo(forca, freio);
    this.yAntes = this.y;
    if (this.vy !== 0 || this.y > 0) {
      this.y += this.vy;
      this.vy -= 0.95;
      if (this.y <= 0) {
        const batida = -this.vy;
        this.y = this.vy = 0;
        if (l.estado === 'caida') this.bate(batida);
      }
    }
    for (const e of this.efeitos) e.t++;
    this.efeitos = this.efeitos.filter((e) => e.t < e.dura || (e.img.destroy(), false));
  }

  private congela() {
    for (const m of [this.sx, this.sy, this.giro, this.dx]) m.antes = m.x;
    this.yAntes = this.y;
    this.treme *= 0.86;
  }

  /** Rodopia, puxa o ar e espirra. Quem conta os espirros e derruba e a luta. */
  private espirra() {
    const { t } = this.l;
    const [primeiro] = TONTA.espirros;
    if (t < primeiro - 16) {
      this.mostra('apanha', 0);
      this.giro.alvo = Math.sin(t * 0.3) * 0.12;
      return;
    }
    const falta = TONTA.espirros.find((e) => e > t);
    if (TONTA.espirros.includes(t)) {
      this.mostra('apanha', 1);
      this.sx.tranco(1.28);
      this.sy.tranco(0.76);
      this.giro.tranco(0.34);
      this.vy = 6;
    } else if (falta !== undefined && falta - t < 17) {
      // Aaa... a cabeca vai para tras.
      this.mostra('apanha', 2);
      this.sx.alvo = 0.86;
      this.sy.alvo = 1.13;
      this.giro.alvo = -0.24;
    } else if (falta === undefined) this.giro.alvo = Math.sin(t * 0.5) * 0.16;
  }

  private cai() {
    if (this.l.t === 1) {
      this.vy = 17;
      this.quicadas = 0;
    }
    if (this.lista('caida').length >= 5) {
      // Queda desenhada: perde o ar, despenca, bate, quica e fica de brucos.
      if (this.quicadas === 0) this.mostra('caida', this.l.t < 14 ? 0 : 1);
      else if (this.quicadas === 1 && this.vy < 4) this.mostra('caida', 3);
      this.giro.alvo = this.quicadas === 0 ? -0.12 : 0;
    } else if (this.quicadas === 0) {
      this.mostra('apanha', this.l.t / 5);
      this.giro.alvo = -1.15;
    }
  }

  private bate(forca: number) {
    this.mostra('caida', this.quicadas === 0 ? 2 : 4);
    this.giro.tranco(0);
    this.sx.tranco(1.3);
    this.sy.tranco(0.6);
    this.quicadas++;
    if (this.quicadas === 1) this.vy = forca * 0.38;
    this.aoCair?.();
  }

  /** Desenha entre um passo e outro: liso em tela de 120 Hz e na camera lenta. */
  desenha(a: number) {
    const { l, escala } = this;
    const caida = this.pose === 'caida';
    const base = l.p.flutua || (this.formada ? 10 : 0);
    const flutua = base && l.estado !== 'caida' ? base + Math.sin(this.relogio * 0.06) * 7 : 0;
    const altura = this.yAntes + (this.y - this.yAntes) * a + l.yAntes + (l.y - l.yAntes) * a + flutua + this.subida + this.colo + (this.mata?.alto ?? 0);
    const treme = this.treme > 0.5 ? Math.sin(this.cena.game.loop.frame * 2.4) * this.treme : 0;
    const x = this.xAntes + (l.x - this.xAntes) * a + this.dx.entre(a) * l.lado + treme;
    const y = CHAO - altura;
    const giro = this.giro.entre(a) * (this.formada === 's' ? 0.3 : 1); // o serafim gira em volta do olho, nao dos pes
    // Rodopio: a largura passa por zero e volta, como um peao de papel.
    const ate = TONTA.espirros[0] - 18;
    const roda = l.estado === 'tonta' && l.t < ate ? Math.cos(((l.t + a) / ate) ** 0.7 * Math.PI * 6) : 1;
    const sx = this.sx.entre(a) * escala * (Math.abs(roda) < 0.12 ? 0.12 * Math.sign(roda || 1) : roda);
    const sy = this.sy.entre(a) * escala;

    const q = (this.corpo.texture.key === l.p.id ? this.base : this.folha).quadros[this.corpo.frame.name];
    this.corpo.setOrigin(0.5 - q.ox / q.w, 0.5 - q.oy / q.h);
    this.corpo.setPosition(x, y).setScale(sx * l.lado, sy).setRotation(giro * l.lado);
    if (this.branco > 0) this.corpo.setTintFill(0xffffff);
    else if (l.estado === 'torrada') this.corpo.setTint(0xffa08a); // insolacao: vermelha de sol, nunca mais escura
    else if (l.divina > 0 && l.p.forma?.tipo === 'fumaca' && !this.formada) this.corpo.setTint(0xd8c8f4);
    else this.corpo.clearTint();
    // Virou fumaca: da para ver atraves dela.
    const nevoa = l.divina > 0 && l.p.forma?.tipo === 'fumaca' && !this.formada;
    if (nevoa) this.corpo.setAlpha(0.62 + Math.sin(this.relogio * 0.09) * 0.12);
    else if (this.nevoa) this.corpo.setAlpha(1);
    this.nevoa = nevoa;
    this.corpo.setVisible(!this.mata?.some);
    if (this.mata) {
      const { baixo, giro: volta } = this.mata;
      // Entrando no chao: desce e perde a parte de baixo. Voando: gira em volta da barriga.
      this.corpo.setCrop(0, 0, q.w, Math.max(1, Math.min(q.h, q.h / 2 - q.oy - (baixo - altura) / sy)));
      const meio = l.p.altura / 2;
      this.corpo.setPosition(x - Math.sin(volta) * meio, y + baixo + (Math.cos(volta) - 1) * meio).setRotation(volta);
      if (!baixo) this.corpo.setCrop();
      this.cortada = true;
    } else if (this.cortada) {
      this.corpo.setCrop();
      this.cortada = false;
    }
    const s = Math.max(0.5, 1 - altura / 420) * (caida ? 1.7 : 1);
    this.sombra.setPosition(x, CHAO + 4).setScale(1.6 * s, 1.3 * s).setAlpha(this.mata?.some ? 0 : s);

    for (const e of this.efeitos) {
      const p = Math.min(1, (e.t + a) / e.dura);
      const abre = 1 - (1 - p) ** 3;
      const k = (e.de + (e.ate - e.de) * abre) * escala;
      e.img.setPosition(x + (e.ox + abre * 14) * escala * l.lado, y + e.oy * escala);
      e.img.setScale(k * l.lado, k).setAlpha(p < 0.55 ? 1 : (1 - p) / 0.45);
    }
    const defende = l.estado === 'defesa';
    const pulsa = 1 + Math.sin(this.relogio * 0.2) * 0.03;
    this.escudo.setVisible(defende && this.nome !== null);
    if (defende) this.escudo.setPosition(x + 95 * l.lado, y - 165).setScale(1.1 * l.lado * pulsa, 1.25);
    for (const [i, img] of this.anel.entries()) {
      img.setVisible(defende && !this.formada);
      if (!defende) continue;
      const f = this.base.quadros[img.frame.name];
      img.setPosition(x + f.ox * escala * l.lado, y + f.oy * escala).setScale(escala * l.lado * pulsa, escala * pulsa);
      img.setRotation(i ? Math.sin(this.relogio * 0.07) * 0.08 : 0);
    }
    this.nome?.setPosition(x, y - l.p.altura - 34).setVisible(l.estado !== 'caida');
  }
}
