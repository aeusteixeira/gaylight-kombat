import { type GameObjects, Scene } from 'phaser';
import { BOTECO } from '../arte/boteco';
import { Fundo, carregaFundo } from '../arte/fundo';
import type { IdDoCenario } from '../config/cenarios';
import { criaMiudezas } from '../arte/miudezas';
import { peca, carregaFolha, imagemDoEfeito } from '../arte/folhas';
import { BARRA, BEBADA, CHEGADA, PAREDE, TORRADA, SURDA, CARIMBADA, CHAO, ENTRADA, FLUIDEZ, GOLE, GRITOS, IMPACTO, SANGUE, TELA, TONTA, VIAGEM, ZONZA, ROUNDS, TEMPO } from '../config/ajustes';
import { type Especial, type Golpe, PERSONAGENS, type Personagem } from '../config/personagens';
import type { IdDaCena } from '../config/cenas';
import { conversaFinal } from '../config/cenas/conversa-final';
import { HISTORIAS, type Linha, VOZ_DE_SEMPRE, progresso } from '../config/historias';
import { carregaCena, carregaImagem, carregaSobra, chaveDe, montaSobra, ALTO_DA_CAIXINHA, criaCaixinha, criaCaraDaPlanta, poePlanta } from './cinema';
import { NARRADOR, ROUND_FINAL } from '../config/narrador';
import { APRESENTA } from './apresentacao';
import { CHAPEUS, CHEFE, SUSTOS, VIAGENS } from '../config/thaluxo';
import { Viagens } from '../luta/viagens';
import { ANDAIME, Boneco } from '../luta/boneco';
import { Chegada, pedeChegada } from '../luta/chegada';
import { Controles } from '../luta/controles';
import { Lutadora, separa } from '../luta/lutadora';
import { Magias } from '../luta/magias';
import { Narrador, narra } from '../luta/narrador';
import { type Modo, Treino } from '../luta/treino';
import { type Enfeite, criaEnfeite } from '../arte/formas';
import { canta, esquenta, poeMusica, preparaCanto, tocaMusica } from '../som/musicas';
import { acordaSom, carregaVozes, silencia, toca, tocaDe } from '../som/som';

const PASSO = 1000 / 60;

/** Altura do que fica no lugar da outra, e se escorre sangue. */
const LEMBRANCAS = { lixeira: { alto: 210, sangra: true }, formada: { alto: 330, sangra: false }, garrafa: { alto: 300, sangra: false }, brinquedo: { alto: 110, sangra: false }, buraco: { alto: 110, sangra: false }, bola: { alto: 150, sangra: false }, novelo: { alto: 170, sangra: false } };

export class Luta extends Scene {
  lutadoras!: [Lutadora, Lutadora];
  controles!: Controles;
  combo = 0;
  acabou = false;
  /** Quadros que faltam no versus. Para sozinho nas cenas e na entrada. */
  relogio = 0;
  private bonecos!: [Boneco, Boneco];
  private viagens: Viagens | null = null;
  private fase = -1; // em qual das VIAGENS a luta esta
  private trocou = false; // a roupa dela mudou junto com o lugar
  private viajando = 0; // quadros desde que ele sacou o celular
  private cortina: (GameObjects.Image | GameObjects.Text)[] = [];
  treino!: Treino;
  semRecarga = false;
  private magias!: Magias;
  private fumaca!: GameObjects.Particles.ParticleEmitter;
  private fundo!: Fundo;
  private animo = 0;
  private orelhas: GameObjects.Image[] = [];
  private papeis: GameObjects.Container[] = []; // os compromissos colados na outra
  private compromissos: string[] = [];
  private proximaTirada = 0;
  private sobra = 0;
  private pausa = 0;
  private lento = 0;
  private tremor = 0;
  private zoom = 0;
  private olhar = 0;
  private torto = 0; // a camera inclinada, em radianos
  private tranco = 0;
  private derrotada: Lutadora | null = null; // em quem a camera fecha no golpe final
  private mergulho: { l: Lutadora; ms: number; abre: () => void } | null = null; // a camera entrando em quem solta o especial
  private narrador!: Narrador;
  private inicioDaMusica = 0;
  private semBater = 0; // quadros sem ninguem acertar ninguem
  private perto = 0; // a camera chega mais quando as duas se encostam
  private baloes: { g: GameObjects.Container; fundo: GameObjects.Graphics; texto: GameObjects.Text; meia: number; ate: number; vira: -1 | 0 | 1 }[] = [];
  private chegada: Chegada | null = null; // quem joga caindo do portal, no modo historia
  private entrada = 0; // quadros da entrada; 0 = ja comecou
  private apresenta = false; // versus: a camera passeia e o Thaluxo apresenta as duas
  private revanche = false;
  rounds: [number, number] = [0, 0]; // quantos cada uma ja levou
  /** O que passa de um round para o outro: placar, mana e o modo supremo ja usado. */
  private guardado: { rounds: [number, number]; barra: number[]; usouForma: boolean[] } | null = null;
  private depois = false; // modo historia: a conversa de quando a luta acabou
  private conversa: { quem: 0 | 1 | -1; t: number } | null = null; // com quem a camera esta; -1 = a voz
  private ditas = new Set<string>(); // o que a voz ja falou nesta luta
  private inicio = 0; // quadros de luta
  private lixeira: GameObjects.Image | GameObjects.Container | null = null; // o que ficou no lugar dela, quando nao e o vaso
  private enfeite: Enfeite | null = null;
  private ato = 0; // o ultimo anunciado
  private seloTexto!: GameObjects.Text;
  private calaForma: ((segundos?: number) => void) | null = null;
  private show: Lutadora | null = null;
  private holofote!: GameObjects.Graphics;
  private poca!: GameObjects.Graphics;
  private planta: { vaso: GameObjects.Image; cara: GameObjects.Image; x: number } | null = null;
  private andaime: GameObjects.Image[] = [];
  private bichos: { img: GameObjects.Image; x: number; ate: number; alto: number; voa: boolean; ritmo: number }[] = [];
  private selo!: GameObjects.Container;
  private olhinhos!: GameObjects.Graphics;
  private gritos: GameObjects.Text[] = [];
  private estouros: GameObjects.Image[] = [];
  private particulas!: Record<'folha' | 'cachaca' | 'glitter' | 'pixel' | 'sangue' | 'faisca' | 'poeira' | 'vapor', GameObjects.Particles.ParticleEmitter>;

  constructor() {
    super('luta');
  }

  /** `segue`: outro round da mesma luta. Sem ele, a luta comeca do zero. */
  init(d: { revanche?: boolean; depois?: boolean; segue?: Luta['guardado'] }) {
    this.revanche = !!d.revanche;
    this.guardado = d.segue ?? null;
    this.rounds = d.segue?.rounds ?? [0, 0];
    this.depois = !!d.depois;
  }

  /** Luta valendo, contra a maquina; sem isto e treino. */
  get versus() {
    return this.registry.get('jogo') === 'versus' || !!this.historia;
  }

  /** Contra o Thaluxo: uma luta so, sem rounds nem relogio, e o lugar muda conforme ele apanha. */
  get chefe() {
    return this.historia?.cap?.ela === 'thaluxo';
  }

  /** O modo historia: o roteiro de quem joga e em que parte esta. n 0 e a chegada, sem luta; n 1 e a primeira rival. */
  get historia() {
    if (this.registry.get('jogo') !== 'historia') return null;
    const id = this.registry.get('eu') as keyof typeof PERSONAGENS;
    const h = HISTORIAS[id]!;
    const n = (this.registry.get('parte') as number | undefined) ?? 0;
    return { id, h, n, cap: n ? h.capitulos[n - 1] : null };
  }

  private onde() {
    const { historia } = this;
    if (historia) return historia.cap?.onde ?? historia.h.onde;
    return (this.registry.get('fundo') as IdDoCenario | undefined) ?? 'bar';
  }

  preload() {
    carregaFundo(this, this.onde());
    if (this.historia) carregaImagem(this, 'abertura/micro');
    if (this.historia?.n === 0) carregaCena(this, 'travessia', 'leo');
    if (this.chefe) {
      for (const id of ['thaluxo', ...VIAGENS.map((v) => v.roupa), ...VIAGENS.map((v) => `${v.id}${this.parceria()[0].id}`)]) carregaFolha(this, id);
      Viagens.carrega(this);
      carregaCena(this, 'entrada-do-thaluxo', 'thaluxo');
      for (const id of [...Object.keys(PERSONAGENS), 'thaluxo']) carregaImagem(this, `caretas/${id}`);
      carregaImagem(this, 'pecas/sonhos');
    }
    if (this.historia?.n === 0) pedeChegada(this, this.historia.id);
    if (this.parceria().some((p) => p.id === 'pepe')) for (const n of ['metrao', 'malva']) carregaImagem(this, `pecas/${n}`);
    if (this.parceria().some((p) => p.id === 'velha')) for (const n of ['pecas/vcoisas', 'pecas/vlugar', 'pecas/vmonstro', 'pecas/vninja', ...this.parceria().map((p) => `susto/${p.id}`)]) carregaImagem(this, n);
    if (this.parceria().some((p) => p.id === 'papareli')) carregaImagem(this, 'pecas/bearbie-coisas');
    if (this.parceria().some((p) => p.id === 'augusto')) for (const n of ['pangare', 'duelo']) carregaImagem(this, `pecas/${n}`);
    if (this.parceria().some((p) => p.id === 'matilda')) for (const n of ['abraco', 'puxa', 'ratos']) carregaImagem(this, `pecas/${n}`);
    if (this.parceria().some((p) => p.id === 'papareli')) carregaImagem(this, 'pecas/papa');
  }

  /** Quem joga e quem apanha: a parceira de treino e a Matilda; a da Matilda e a Velha. */
  private parceria(): [Personagem, Personagem] {
    const eu: Personagem = PERSONAGENS[(this.registry.get('eu') as keyof typeof PERSONAGENS | undefined) ?? 'matilda'];
    const ela = this.registry.get('ela') as keyof typeof PERSONAGENS | undefined;
    const rival = this.historia?.cap?.ela;
    if (rival === 'thaluxo') return [{ ...eu }, { ...CHEFE }]; // copias: a roupa e os golpes mudam a cada viagem
    if (rival) return [eu, PERSONAGENS[rival]];
    if (this.versus && ela) return [eu, PERSONAGENS[ela]];
    return [eu, eu.id === 'matilda' ? PERSONAGENS.velha : PERSONAGENS.matilda];
  }

  create() {
    if (!this.textures.exists('estouro')) criaMiudezas(this);
    this.sobra = this.pausa = this.lento = this.tremor = this.zoom = this.combo = this.torto = this.tranco = this.semBater = 0;
    this.derrotada = this.mergulho = null;
    this.narrador = new Narrador((o) => this.events.emit('narra', o), this.versus || this.historia ? NARRADOR.folga : NARRADOR.folgaNoTreino);
    poeMusica(this.chefe && !this.depois ? 'chefe' : this.onde());
    this.viagens = null;
    this.fase = -1;
    this.viajando = 0;
    this.cortina = [];
    this.acabou = false;
    this.relogio = TEMPO.luta * 60;
    this.conversa = null;
    this.chegada = null;
    if (!this.guardado) this.ditas.clear();
    this.inicio = 0;
    this.planta = this.lixeira = null;
    this.bichos = [];
    this.andaime = [];
    this.show = null;
    this.enfeite = null;
    this.ato = -1;
    this.calaForma = null;
    this.orelhas = [];
    this.proximaTirada = 0;

    this.fundo = new Fundo(this, this.onde());
    this.inicioDaMusica = 0;
    if (this.chefe) {
      this.fundo.esvazia();
      this.viagens = new Viagens(this, this.historia!.id);
      if (this.depois) carregaCena(this, 'final', this.historia!.id);
      else for (const v of VIAGENS) preparaCanto(`fala-h-${v.diz.fala}`);
    }
    if (this.roundFinal && !this.depois) {
      this.fundo.anoitece();
      this.narrador.cala(this.time.now, 6000);
      this.time.delayedCall(1500, () => narra() && this.events.emit('narra', ROUND_FINAL));
    }
    this.fundo.aoQuebrar = (x, grito) => {
      this.tremor = Math.max(this.tremor, 9);
      this.particulas.poeira.explode(12, x, 540);
      this.time.delayedCall(180, () => this.grita(grito, x, CHAO - 415, 0.55, '#8fe0ff'));
    };
    this.perto = this.olhar = 0;
    this.semRecarga &&= !this.versus;

    const [minha, dela] = this.parceria();
    this.lutadoras = [new Lutadora(minha, -270, 1), new Lutadora(dela, 270, -1)];
    if (!this.guardado) this.passadas.clear();
    this.bonecos = [new Boneco(this, this.lutadoras[0]), new Boneco(this, this.lutadoras[1])];
    for (const [i, b] of this.bonecos.entries()) b.aoCair = () => this.caiu(this.lutadoras[i]);
    this.treino = new Treino(this.versus ? 'versus' : ((this.registry.get('modo') as Modo | undefined) ?? 'parada'), this.historia ? Math.max(1, 2.1 - this.historia.n * 0.22) : 1);
    this.magias = new Magias(this, {
      acerta: (de, em, g, x, y, lado, tabelou) => {
        const antes = em.vida;
        this.bate(de, em, g, { x, y, lado });
        const bando = de.p.especiais?.flatMap((e) => (e.tipo === 'projetil' && e.golpe === g && e.bando) || [])[0];
        if (bando && em.estado === 'caida' && !this.acabou) {
          const { ela, eu } = bando;
          this.time.delayedCall(750, () => !this.acabou && !this.lutadoras.some((l) => l.estado === 'zonza') && this.fala(em, this.sorteia(ela), 1100));
          this.time.delayedCall(1900, () => !this.acabou && !de.fora && this.fala(de, this.sorteia(eu), 1200));
        }
        if (de.p.id !== 'augusto' || this.acabou || em.vida === antes) return;
        this.zoom = Math.max(this.zoom, tabelou ? 0.16 : 0.07);
        if (!tabelou) return;
        this.lento = 420; // pegou voltando da tabela: um instante para ver
        this.grita('DE TABELA!', x, y - 210, 0.8, '#7affd8');
      },
      rastro: (x, y, brilho) => (brilho ? this.particulas.glitter : this.fumaca).explode(brilho ? 2 : 1, x, y),
      lota: (de, em, e, que, n) => this.passoLotada(de, em, e, que, n),
      tabela: (x, y) => { this.particulas.poeira.explode(5, x, y); toca('tacada', 5); },
      arranha: (em, dano, grito) => {
        if (grito) this.fala(em, this.sorteia(grito), 1000);
        em.vida = Math.max(1, em.vida - dano); // arranhao nao derruba
        const y = CHAO - em.y - em.p.flutua - em.p.altura * 0.72;
        this.particulas[em.p.material].explode(4, em.x, y);
        this.particulas.faisca.explode(5, em.x, y);
        toca(grito ? 'miau' : 'corte');
      },
      selecionou: (em) => {
        this.particulas.faisca.explode(9, em.x, CHAO - 200);
        this.tremor = Math.max(this.tremor, 5);
        this.grita('SELECIONADA', em.x, CHAO - em.p.altura - 110, 0.55, '#5ff0ff');
        toca('trava');
      },
      prendeu: (de, em, e) => {
        this.particulas[de.p.material].explode(9, em.x, CHAO - 60);
        this.particulas.poeira.explode(8, em.x, CHAO - 6);
        this.tremor = Math.max(this.tremor, 6);
        this.grita(this.sorteia(e.presa), em.x, CHAO - (e.resposta ? 462 : 400), 0.6, '#ffffff');
        toca('prende');
        const { resposta } = e;
        if (!resposta) return;
        const remarca = Math.random() < (e.remarca ?? 0);
        this.time.delayedCall(700, () => {
          if (em.estado !== 'presa') return;
          this.fala(de, remarca ? 'VAMOS REMARCAR?' : resposta, 1500);
          if (!remarca) return;
          em.muda('livre');
          em.lerda = 60; // desanimou
        });
      },
      enrolou: (de) => {
        toca('tapinha');
        this.particulas.poeira.explode(2, de.x, CHAO - de.y - de.p.altura * 0.92);
      },
      terra: (x, forte) => {
        this.particulas.poeira.explode(forte ? 14 : 3, x, CHAO - 6);
        if (forte) this.particulas.folha.explode(10, x, CHAO - 40);
        this.tremor = Math.max(this.tremor, forte ? 12 : 3);
        if (forte) toca('queda');
      },
      parede: (x, como) => {
        const forte = como === 'quebra' || como === 'caiu';
        this.particulas.poeira.explode(forte ? 16 : 7, x, CHAO - 8);
        if (como !== 'sobe') this.particulas.faisca.explode(forte ? 10 : 5, x, CHAO - 170);
        this.tremor = Math.max(this.tremor, como === 'caiu' ? 15 : forte ? 8 : 4);
        toca(como === 'sobe' ? 'trava' : como === 'racha' || como === 'segura' ? 'defesa' : como === 'empurra' ? 'vento' : como === 'quebra' ? 'quebra' : 'pancada');
        if (como === 'caiu') toca('quebra');
        if (como === 'racha') this.grita('SEGUROU!', x, CHAO - 380, 0.55, '#ffffff');
        if (como === 'empurra') this.grita('MADEIRA!', x, CHAO - 400, 0.75, '#ffd23f');
      },
      cuspiu: (de, em, e) => {
        em.vida = Math.max(1, em.vida - e.puxa!.dano);
        this.fala(de, e.puxa!.eu, 1300);
        this.time.delayedCall(560, () => em.estado === 'presa' && this.grita(this.sorteia(e.puxa!.ela), em.x, CHAO - 470, 0.55, '#ffffff'));
      },
      escapou: (em, gritos) => this.grita(this.sorteia(gritos), em.x, CHAO - 440, 0.55, '#ffffff'),
    });

    const emissor = (nome: string, g: number, vida: number, v: [number, number], tint = [0xffffff], tam = 1.3) =>
      this.add.particles(0, 0, nome, {
        emitting: false, gravityY: g, lifespan: { min: vida * 0.6, max: vida }, speed: { min: v[0], max: v[1] },
        rotate: { min: 0, max: 360 }, scale: { start: tam, end: tam * 0.35 }, maxAliveParticles: tam > 1.5 ? 90 : 40, tint,
      }).setDepth(30);
    this.particulas = {
      folha: emissor('folha', 700, 800, [200, 620]),
      cachaca: emissor('cachaca', 1500, 650, [250, 700]),
      glitter: emissor('faisca', 1100, 700, [250, 680], [0xff4d6d, 0xffb52e, 0xfff066, 0x4fdc8a, 0x4aa8ff, 0xc77dff]),
      pixel: emissor('bloco', 1200, 700, [250, 700], [0xff7ab8, 0x4de3ff, 0xffd23f, 0x8f5bff]),
      sangue: emissor('bloco', 1700, 750, [220, 780], [0xc8102e, 0x8e0a20, 0xe8203c], 2.1),
      faisca: emissor('faisca', 0, 320, [350, 850]),
      vapor: emissor('poeira', -420, 900, [10, 60], [0xffffff, 0xdfe6ee], 1.5),
      poeira: emissor('poeira', -60, 500, [60, 260]),
    };
    const [textura, quadro] = imagemDoEfeito(this, 'matilda', 'fumaca1');
    this.fumaca = this.add.particles(0, 0, textura, {
      frame: quadro, emitting: false, lifespan: 420, speed: { min: 10, max: 60 }, scale: { start: 0.7, end: 0.2 }, alpha: { start: 0.75, end: 0 }, rotate: { min: -40, max: 40 }, maxAliveParticles: 30,
    }).setDepth(17);
    // Reserva fixa de objetos: nada e criado no meio da pancadaria.
    const estilo = { fontFamily: '"Press Start 2P"', fontSize: '40px', color: '#ffd23f', stroke: '#d81e5b', strokeThickness: 12 };
    this.gritos = [0, 1, 2].map(() => this.add.text(0, 0, '', estilo).setOrigin(0.5).setDepth(41).setVisible(false));
    this.estouros = [0, 1, 2].map(() => this.add.image(0, 0, 'estouro').setDepth(11).setVisible(false));

    this.olhinhos = this.add.graphics().setDepth(19);
    this.holofote = this.add.graphics().setDepth(6);
    this.poca = this.add.graphics().setDepth(4).setPosition(0, CHAO + 6);
    const carimbo = this.add.text(0, 0, 'APROVADO', { fontFamily: '"Press Start 2P"', fontSize: '24px', color: '#2a5bd7', stroke: '#fff1d6', strokeThickness: 6 }).setOrigin(0.5);
    this.seloTexto = carimbo;
    this.selo = this.add.container(0, 0, [this.add.graphics().lineStyle(12, 0xfff1d6).strokeRect(-114, -26, 228, 52).lineStyle(6, 0x2a5bd7).strokeRect(-114, -26, 228, 52), carimbo]).setDepth(15).setVisible(false);
    this.baloes = [0, 1].map(() => {
      const fundo = this.add.graphics();
      const texto = this.add.text(0, 2, '', { fontFamily: '"Press Start 2P"', fontSize: '22px', color: '#150a1e' }).setOrigin(0.5);
      return { fundo, texto, g: this.add.container(0, 0, [fundo, texto]).setDepth(42).setVisible(false), meia: 0, ate: 0, vira: 0 as const };
    });

    this.controles = new Controles(this.game.canvas, () => ({ w: this.scale.width, h: this.scale.height }));
    this.controles.aoTocar = acordaSom;
    const cantos = () => this.lutadoras.forEach((l) => l.p.especiais?.forEach((e) => e.canto && preparaCanto(e.canto)));
    cantos(); // sem toque ainda nao ha audio: tenta de novo no primeiro
    this.input.once('pointerup', cantos);
    this.input.keyboard?.once('keydown', cantos);
    this.input.keyboard?.on('keydown', acordaSom);
    this.input.on('pointerup', acordaSom);
    this.events.once('shutdown', () => {
      esquenta(null);
      this.controles.fim();
      this.calaForma?.(0.3);
    });
    this.preparaEntrada();
    // Treino: ja comeca com a barra cheia, para testar os golpes de cinema de cara.
    this.lutadoras[0].barra = this.versus ? 0 : 100;
    if (this.guardado) for (const [i, l] of this.lutadoras.entries()) {
      l.barra = this.guardado.barra[i];
      l.usouForma = this.guardado.usouForma[i];
    }
    if (this.guardado) this.cameras.main.fadeIn(260, 11, 6, 18);
    if (this.versus) for (const m of this.lutadoras[1].p.mana ?? []) carregaCena(this, m.cena, this.lutadoras[0].p.id);
    const { mana, fatality, forma } = this.lutadoras[0].p;
    if (forma) {
      carregaCena(this, forma.cena, this.lutadoras[1].p.id);
      this.enfeite = criaEnfeite(this, this.lutadoras[0]);
    }
    for (const id of [...(mana ?? []).map((m) => m.cena), ...(fatality ? [fatality] : [])]) carregaCena(this, id, this.lutadoras[1].p.id);
    for (const { p } of this.lutadoras) if (p.tiradas?.bichinho) carregaImagem(this, p.tiradas.bichinho);
    if (this.lutadoras[0].p.lembranca) {
      const { lembranca } = this.lutadoras[0].p;
      carregaImagem(this, `objetos/${lembranca}`);
      carregaSobra(this, lembranca, this.lutadoras[1].p.id);
    }
    if (this.lutadoras.some((l) => l.p.vitoria?.torre)) carregaImagem(this, 'pecas/andaime');
    for (const { p } of this.lutadoras) if (p.vitoria?.bichos) for (let i = 1; i <= 5; i++) carregaImagem(this, `bichos/${p.vitoria.bichos}${i}`);
    this.load.start();
    this.input.once('pointerup', () => carregaVozes(this.lutadoras[0].p.id));
    this.input.keyboard?.once('keydown', () => carregaVozes(this.lutadoras[0].p.id));
  }

  /** Tela vazia, folhas caindo, e quem tem entrada desce flutuando ou ja esta la jogando. Toque ou tecla pula. */
  private preparaEntrada() {
    this.entrada = 0;
    if (this.historia?.n === 0) return this.historia.id === 'augusto' ? this.abreConversa() : this.abreTravessia(); // ele nao estava no ritual: cai direto
    if (this.depois) return this.abreConversa();
    if (this.chefe && this.historia?.cap && !this.revanche) { // a batalha final ja abre em cena de cinema
      this.emPosicao();
      return this.abreConversa();
    }
    const alguem = this.lutadoras.some((l) => l.p.entrada);
    if (!alguem || this.revanche || this.registry.get('semEntrada')) {
      this.abreRound();
      return;
    }
    this.entrada = 1;
    this.apresenta = this.registry.get('jogo') === 'versus';
    if (this.apresenta) this.dentro = { v: 1, x: 330, y: 372, z: 1.34 };
    if (this.apresenta) this.scene.launch('apresentacao', { eu: this.lutadoras[0].p, ela: this.lutadoras[1].p, quadro: () => this.entrada });
    for (const l of this.lutadoras) {
      if (l.p.entrada) {
        l.muda('entrada');
        if (!l.p.chega) l.y = l.yAntes = ENTRADA.alto;
        if (l.p.chega === 'cambaleia') l.x = -l.lado * 900;
      } else l.x = -l.lado * 980;
    }
    const pula = () => this.entrada > 15 && this.fimDaEntrada();
    this.input.on('pointerup', pula);
    this.input.keyboard?.on('keydown', pula);
  }

  private passoEntrada() {
    const t = ++this.entrada;
    const duas = this.lutadoras.every((l) => l.p.entrada); // as duas tem fala: uma de cada vez
    if (this.apresenta && t > APRESENTA.encara) { // as duas prontas, e o close nos olhos por cima
      if (t === APRESENTA.encara + 1) this.emPosicao();
      for (const l of this.lutadoras) {
        l.t++;
        l.yAntes = l.y;
      }
      this.bonecos.forEach((b) => b.passo(false));
      if (t >= APRESENTA.fim) this.fimDaEntrada();
      return;
    }
    const fala = (l: Lutadora) => t === ENTRADA.fala + (duas && l === this.lutadoras[1] ? ENTRADA.vez : 0) && this.fala(l, this.casal(l)?.entrada ?? l.p.entrada!, duas ? 1150 : 1650);
    if (t < ENTRADA.fala && t % 3 === 0 && this.lutadoras.some((l) => l.p.entrada && !l.p.chega)) this.particulas.folha.explode(1, (Math.random() - 0.5) * 1200, CHAO - 260 - Math.random() * 330);
    for (const l of this.lutadoras) {
      l.t = t;
      l.yAntes = l.y;
      if (l.p.entrada && l.p.chega === 'cambaleia') {
        // Dois passos para a frente e um para tras.
        const onde = (q: number) => {
          const p = Math.min(1, q / CHEGADA.anda);
          return -l.lado * (270 + 630 * (1 - p) + Math.sin(p * Math.PI * 5) * 70 * (1 - p));
        };
        l.vx = onde(t) - l.x;
        l.x = onde(t);
        if (t < CHEGADA.anda && t % 32 === 8) toca(t % 64 === 8 ? 'copo' : 'tapinha');
        fala(l);
        continue;
      }
      if (l.p.entrada && l.p.chega === 'leque') {
        if (t === 4 || t === CHEGADA.espia) toca('vento');
        if (t === ENTRADA.olho) toca('pancada');
        if (t % 4 === 0 && t < ENTRADA.fecha) this.particulas.glitter.explode(1, l.x + (Math.random() - 0.5) * 260, CHAO - 250 - Math.random() * 190);
        fala(l);
        continue;
      }
      if (l.p.entrada && l.p.chega === 'filma') {
        // Vem andando de olho no celular ate a cabeca achar o teto.
        const onde = (q: number) => -l.lado * (270 + 560 * (1 - Math.min(1, q / CHEGADA.bate)));
        l.vx = t <= CHEGADA.bate ? onde(t) - l.x : 0;
        l.x = onde(t);
        if (t < CHEGADA.bate && t % 14 === 7) toca('passinhos');
        if (t === CHEGADA.bate) {
          toca('pancada');
          this.tremor = Math.max(this.tremor, 12);
          this.particulas.poeira.explode(12, l.x + l.lado * 30, CHAO - l.p.altura);
          this.particulas.faisca.explode(8, l.x + l.lado * 30, CHAO - l.p.altura);
        }
        if (t === CHEGADA.bate + 14) this.fala(l, 'DESCULPA, TETO!', 700);
        fala(l);
        continue;
      }
      if (l.p.entrada && l.p.chega === 'joga') {
        if (l.p.id === 'augusto') { if (t === 12) toca('giz'); }
        else if (t < ENTRADA.fala && t % 16 === 6) toca(t % 48 === 6 ? 'menu' : 'tapinha');
        fala(l);
        continue;
      }
      if (l.p.entrada) {
        l.y = ENTRADA.alto * (1 - Math.min(1, t / ENTRADA.desce)) ** 2.2;
        fala(l);
        if (t === ENTRADA.olho) toca('broto');
        if (t === 4) toca('maraca');
        continue;
      }
      // A outra chega andando, como quem nao viu nada.
      const falta = Math.abs(l.x) - 270;
      const anda = t >= ENTRADA.outra && falta > 0;
      l.andando = anda ? 1 : 0;
      l.vx = anda ? l.lado * Math.min(falta, 710 / (ENTRADA.fim - ENTRADA.outra - 8)) : 0;
      l.x += l.vx;
    }
    this.bonecos.forEach((b) => b.passo(false));
    if (!this.apresenta && t >= ENTRADA.fim + (duas ? ENTRADA.vez : 0)) this.fimDaEntrada();
  }

  /** As falas de quem esta lutando contra o proprio amor. */
  private casal(l: Lutadora) {
    const outra = this.lutadoras[l === this.lutadoras[0] ? 1 : 0];
    return l.p.par?.id === outra.p.id ? l.p.par : null;
  }

  private fimDaEntrada() {
    if (!this.entrada) return;
    this.entrada = 0;
    if (this.apresenta) this.scene.stop('apresentacao');
    this.apresenta = false;
    this.emPosicao();
    this.abreRound();
  }

  private emPosicao() {
    for (const l of this.lutadoras) {
      l.x = -l.lado * 270;
      l.vx = l.y = l.yAntes = l.andando = 0;
      l.muda('livre');
    }
  }

  /** Para onde a camera olha na apresentacao: -2 passeia pelo lugar, 0 e 1 sao as duas, -1 abre. */
  private focoDaEntrada() {
    if (this.viajando) return { quem: this.viajando < 77 || (this.viajando > 134 && this.viajando < 205) ? 1 : -1 };
    if (!this.apresenta || !this.entrada) return null;
    const t = this.entrada;
    return { quem: t < APRESENTA.eu ? -2 : t < APRESENTA.ela ? 0 : t < APRESENTA.encara ? 1 : -1 };
  }

  // ---------- modo historia

  private abreRound() {
    if (this.historia?.cap && !this.revanche) this.abreConversa();
    else this.scene.launch('placar');
  }

  /** No comeco da historia, as seis procuram a saida pelo mundo de cima (config/cenas/travessia.ts); so depois quem joga cai sozinha. */
  private abreTravessia() {
    const [a, b] = this.lutadoras;
    this.conversa = { quem: 0, t: 0 };
    a.x = -270;
    b.x = 4000;
    this.scene.setVisible(false);
    this.time.delayedCall(1, () => {
      this.scene.pause();
      this.scene.launch('cinema', { id: 'travessia', eu: a.p, ela: b.p, fim: () => {
        this.scene.resume();
        this.scene.setVisible(true);
        this.cameras.main.fadeIn(260, 11, 6, 18);
        this.abreConversa();
      } });
      this.scene.bringToTop('cinema');
    });
  }

  /** A chegada no mundo de cima, a provocacao antes da luta ou o que se diz depois dela. */
  private abreConversa() {
    const { h, n, cap } = this.historia!;
    const [a, b] = this.lutadoras;
    this.conversa = { quem: 0, t: 0 };
    if (!cap) {
      // Caiu do portal, sozinha.
      a.x = -270;
      a.y = a.yAntes = 760;
      b.x = 4000;
      const portal = this.add.graphics().setPosition(-270, 96).setDepth(9);
      for (const [i, cor] of [0x1c7a5a, 0x3affc0, 0x7a4dff, 0xd8fff0].entries()) portal.fillStyle(cor, 0.85).fillEllipse(0, 0, 330 - i * 74, 92 - i * 21);
      const fecha = (delay: number) => this.tweens.add({ targets: portal, scaleX: 0, scaleY: 0, delay, duration: 420, ease: 'Back.In', onComplete: () => portal.destroy() });
      toca('tunel');
      if (Chegada.temDesenho(this, a.p.id)) {
        a.y = a.yAntes = 0;
        this.bonecos[0].some();
        this.conversa.quem = -1; // camera aberta: ve o portal e o mergulho inteiro
        this.chegada = new Chegada(this, a.p.id, a.x, a.p.altura, () => {
          fecha(0);
          this.caiu(a);
          this.conversa!.quem = 0;
          this.particulas.folha.explode(16, a.x, CHAO - 60);
        });
      } else fecha(900);
    } else if (this.depois) {
      b.vida = 1;
      b.cansada = true;
      b.muda('viagem'); // ofegante, pingando suor
      if (this.chefe) this.bonecos[1].posa = ['caida', 2]; // sentado no chao, conferindo o cabelo no celular
    }
    const ultima = !!cap && this.depois && n === h.capitulos.length;
    if (this.chefe && !this.depois) this.montaPalco();
    const linhas = cap ? (this.depois ? cap.depois : cap.antes) : h.chegada;
    const fim = () => {
      this.controles.comandos.forEach((c) => (c.apertos.length = 0));
      if (ultima) return this.encerra(a.p, b.p);
      if (!cap || this.depois) return this.vaiPara(n + 1);
      this.conversa = null;
      this.scene.launch('placar');
    };
    // Um respiro minimo: a cena so pode parar a luta depois que ela terminou de nascer.
    if (this.chefe) {
      if (!this.depois) this.scene.setVisible(false);
      this.time.delayedCall(this.depois ? 1500 : 1, () => this.abreConversaFinal(linhas, fim));
      return;
    }
    this.time.delayedCall(cap ? 250 : this.chegada ? 2700 : 1900, () => this.scene.launch('conversa', { linhas, eu: a.p, ela: b.p, olha: (l: Linha) => this.olhaPara(l), fim }));
  }

  /** Acabou a historia: a cena final e o menu. */
  private encerra(eu: Personagem, ela: Personagem) {
    this.scene.pause();
    this.scene.launch('cinema', { id: 'final', eu, ela, fim: () => {
      this.scene.stop('cinema');
      this.scene.start('menu');
    } });
    this.scene.bringToTop('cinema');
  }

  /** O palco do Thaluxo na arena: a cortina aberta e a faixa dele, ate a primeira viagem. */
  private montaPalco() {
    if (this.cortina.length) return;
    const { x } = this.lutadoras[1];
    for (const n of [0, 1]) {
      const chave = chaveDe(`pecas/pano${n + 1}`);
      if (this.textures.exists(chave)) this.cortina.push(this.add.image(x + (n ? 262 : -262), CHAO - 16, chave).setOrigin(0.5, 1).setDepth(7).setDisplaySize(84, 430));
    }
    this.cortina.push(this.add.text(x, CHAO - 452, 'SEIS BRIGANDO POR MIM', { fontFamily: '"Press Start 2P"', fontSize: '19px', color: '#d81e5b', stroke: '#ffffff', strokeThickness: 5, backgroundColor: '#fff6df', padding: { x: 18, y: 14 } }).setOrigin(0.5).setDepth(8).setRotation(-0.03));
  }

  /** O ultimo capitulo conversa em cena de cinema (config/cenas/conversa-final.ts), com a arena escondida. */
  private abreConversaFinal(linhas: Linha[], fim: () => void) {
    const [a, b] = this.lutadoras;
    const roteiro = conversaFinal(linhas, (l) => {
      if (l.quem === 'voz') return { id: b.p.id, nome: 'A VOZ DO PORTAL', cor: 0xffd23f };
      return l.quem === 'eu' ? a.p : l.de ? PERSONAGENS[l.de] : b.p;
    });
    this.scene.setVisible(false);
    this.scene.pause();
    this.scene.launch('cinema', { id: 'entrada-do-thaluxo', roteiro, eu: a.p, ela: b.p, fim: (inteira: boolean) => {
      this.scene.resume();
      this.scene.setVisible(true);
      if (!inteira || this.depois || !this.caiOCasaco()) this.cameras.main.fadeIn(260, 11, 6, 18);
      fim();
    } });
    this.scene.bringToTop('cinema');
  }

  /** A cena acabou com o casaco dele tapando a lente: ele escorrega para fora, e atras ja e a arena. */
  private caiOCasaco() {
    const chave = chaveDe('pecas/sonhos');
    if (!this.textures.exists(chave) || !this.textures.get(chave).has('p6')) return false;
    const { width: w, height: h } = this.scale;
    const pano = this.add.image(w / 2, h / 2, chave, 'p6').setScrollFactor(0).setDepth(9000);
    const cheio = (h * 11) / pano.height;
    pano.setScale(cheio);
    this.tweens.add({ targets: pano, y: h * 2.1, x: w * 0.38, rotation: 0.7, scale: cheio * 0.14, duration: 520, ease: 'Quad.In', onComplete: () => pano.destroy() });
    return true;
  }

  /** Perdeu mais um quarto da vida e esta de pe: hora de viajar. */
  private querViajar(a: Lutadora, b: Lutadora) {
    const n = this.fase + 1;
    if (n >= VIAGENS.length) return false;
    const cada = b.p.vida / VIAGENS.length;
    const limite = b.p.vida - cada * n;
    if (b.vida > limite) return false;
    b.vida = Math.max(b.vida, limite - cada * 0.5); // nenhum golpe pula uma viagem
    const quieta = (l: Lutadora) => ['livre', 'defesa'].includes(l.estado) && l.y <= 0;
    return quieta(b) && (quieta(a) || a.estado === 'golpe' || a.estado === 'corre') && !this.mergulho;
  }

  /** Saca o celular, tira a selfie, e no clarao o mundo ja e outro. */
  private passoViajando(a: Lutadora, b: Lutadora) {
    const t = ++this.viajando;
    const v = VIAGENS[this.fase + (t < 78 ? 1 : 0)];
    const eu = this.bonecos[1];
    if (t === 1) {
      this.magias.dissolve();
      this.controles.comandos.forEach((c) => (c.apertos.length = 0));
      for (const l of [a, b]) {
        l.golpe = l.especial = l.cura = l.mana = null;
        l.vx = l.andando = 0;
        l.muda('livre');
      }
      eu.posa = this.fase === 0 ? ['bronze', 1] : ['selfie', 0]; // da praia ele sai torrado
    }
    if (t === 14) this.events.emit('voz', v.diz); // o placar ja esta de pe para mostrar a legenda
    if (t === 48) eu.posa = ['selfie', 1];
    if (t === 74) eu.posa = ['selfie', 2];
    if (t === 77) {
      this.fase++;
      toca('flash');
      this.cameras.main.flash(520, 255, 250, 235);
      this.fundo.esvazia(true);
      this.viagens!.vai(this.fase);
      this.cortina.forEach((o) => o.destroy());
      this.cortina = [];
      a.x = -270;
      b.x = 270;
      a.lado = 1;
      b.lado = -1;
      if (this.fase) a.vida = Math.min(a.p.vida, a.vida + 15); // respira entre uma viagem e outra
      this.tremor = 8;
      eu.veste(VIAGENS[this.fase].roupa, VIAGENS[this.fase].tamanho);
      eu.posa = ['selfie', 3]; // de bracos abertos
      const roupa = `${VIAGENS[this.fase].id}${a.p.id}`;
      this.trocou = !!this.bonecos[0].veste(roupa, CHAPEUS[roupa]);
      if (this.trocou) this.bonecos[0].posa = ['entrada', 0]; // olha para a propria roupa
      this.show = b; // o holofote e dele ate o fim da luta
      const escuro = this.add.rectangle(0, 360, 2600, 1100, 0x0b0418, 0).setDepth(5);
      this.tweens.add({ targets: escuro, fillAlpha: 0.55, duration: 260, hold: 1250, yoyo: true, onComplete: () => escuro.destroy() });
    }
    if (t >= 77 && t <= 138) { // desce do ceu, sem pressa, para dar tempo de olhar
      b.yAntes = b.y;
      b.y = 700 * (1 - Math.min(1, (t - 77) / 61)) ** 1.7;
      if (t % 4 === 0) this.particulas.glitter.explode(2, b.x + (Math.random() - 0.5) * 220, CHAO - b.y - 60);
    }
    if (t === 138) {
      b.y = 0;
      this.tremor = 16;
      this.animo = 1;
      this.particulas.glitter.explode(46, b.x, CHAO - 260);
      this.particulas.poeira.explode(14, b.x, CHAO - 6);
      toca('plateia');
      this.cartao(VIAGENS[this.fase]);
    }
    for (const l of [a, b]) {
      l.t++;
      if (l === a || t < 77 || t > 138) l.yAntes = l.y;
    }
    this.magias.passo();
    this.bonecos.forEach((x) => x.passo(false));
    if (t === 168 && this.trocou) {
      this.bonecos[0].pula();
      const susto = SUSTOS[VIAGENS[this.fase].id]?.[a.p.id];
      if (susto) this.fala(a, susto, 1300);
    }
    if (t < 240) return;
    eu.posa = this.bonecos[0].posa = null;
    b.p.especiais = v.golpes;
    b.recargas = [60, 170, 260];
    b.salva = 20;
    this.viajando = 0;
  }

  /** O post dele, por cima do lugar novo. */
  private cartao(v: (typeof VIAGENS)[number]) {
    const letra = (y: number, s: string, tam: number, cor: string) => this.add.text(0, y, s, { fontFamily: '"Press Start 2P"', fontSize: `${tam}px`, color: cor }).setOrigin(0.5);
    const linhas = [letra(-46, 'THALUXO ESTÁ EM', 14, '#8a7a9c'), letra(-8, v.nome, 38, '#d81e5b'), letra(34, `"${v.post}"`, 14, '#150a1e'), letra(62, '1 CURTIDA (FOI ELE)', 12, '#8a7a9c')];
    const w = Math.max(...linhas.map((l) => l.width)) + 56;
    const fundo = this.add.graphics().fillStyle(0x150a1e).fillRect(-w / 2 - 6, -78, w + 12, 168).fillStyle(0xfff6df).fillRect(-w / 2, -72, w, 156);
    const g = this.add.container(-150, 268, [fundo, ...linhas]).setDepth(43).setRotation(-0.05).setScale(0.2);
    this.tweens.add({ targets: g, scale: 0.86, duration: 260, delay: 120, ease: 'Back.Out' });
    this.tweens.add({ targets: g, alpha: 0, y: 230, delay: 1750, duration: 220, onComplete: () => g.destroy() });
  }

  private olhaPara(l: Linha) {
    if (l.de) this.viagens?.pula(l.de);
    const quem: -1 | 0 | 1 = l.quem === 'voz' || l.de ? -1 : l.quem === 'eu' ? 0 : 1;
    this.conversa = { quem, t: this.conversa?.t ?? 0 };
    if (l.faz === 'volta') this.chegaDeVez();
    else if (l.faz) this.chegada?.faz(l.faz);
    if (!l.susto || quem === -1) return;
    this.tremor = 10;
    this.bonecos[quem].pula();
    toca('pancada');
  }

  /** Passou o susto: o corpo da luta toma o lugar do desenho da queda. */
  private chegaDeVez() {
    if (!this.chegada) return;
    this.chegada.fim();
    this.chegada = null;
    this.bonecos[0].aparece();
    this.bonecos[0].pula();
    this.particulas.folha.explode(14, this.lutadoras[0].x, CHAO - 170);
    toca('broto');
  }

  private vaiPara(n: number) {
    progresso.grava(this.historia!.id, n);
    this.registry.set('parte', n);
    this.scene.restart({});
  }

  /** Volta para a queda do portal, do zero. */
  recomeca() {
    this.vaiPara(0);
  }

  /** O placar chama quando quem joga ganhou e apertou SEGUIR. */
  segueHistoria() {
    const { id, h, n } = this.historia!;
    progresso.grava(id, n >= h.capitulos.length ? 0 : n + 1); // zerou: da proxima comeca de novo
    this.scene.restart({ depois: true });
  }

  private passoConversa() {
    const c = this.conversa!;
    c.t++;
    for (const l of this.lutadoras) {
      l.t++;
      l.yAntes = l.y;
    }
    const [a] = this.lutadoras;
    this.chegada?.passo();
    if (a.y > 0 && c.t > 24) {
      a.y = Math.max(0, a.y - (c.t - 24) * 1.1);
      if (a.y === 0) {
        a.muda('caida');
        this.caiu(a);
      }
    }
    if (a.estado === 'caida' && a.t > 62) a.muda('livre');
    this.bonecos.forEach((x) => x.passo(false));
  }

  /** A voz se mete na luta. Cada frase uma vez. */
  private passoVoz(a: Lutadora, b: Lutadora) {
    const cap = this.historia?.cap;
    if (!cap) return;
    this.inicio++;
    const diz = (qual: string, l: Linha) => {
      if (this.ditas.has(qual) || this.narrador.ocupado(this.time.now)) return;
      this.narrador.cala(this.time.now, 7000);
      this.ditas.add(qual);
      this.events.emit('voz', l);
    };
    if (this.inicio > 180) diz('comeco', cap.voz.comeco);
    if (this.inicio > 480 && b.vida <= b.p.vida / 2) diz('metade', cap.voz.metade);
    if (this.inicio > 480 && a.vida <= a.p.vida * 0.35) diz('apanhando', VOZ_DE_SEMPRE.apanhando);
  }

  /** Congela a luta, toca a cena por cima e chama `volta` com tudo ainda parado. */
  private passadas = new Set<string>(); // cenas que ja passaram nesta luta

  private abreCinema(id: IdDaCena, quem: Lutadora, em: Lutadora, volta: (perdeu: boolean) => void) {
    if (this.mergulho) return;
    this.combo = 0;
    this.scene.pause('placar');
    this.scene.setVisible(false, 'placar');
    const passou = `${this.lutadoras.indexOf(quem)}-${id}`;
    const deNovo = this.passadas.has(passou);
    this.passadas.add(passou);
    toca('vento');
    this.mergulho = { l: quem, ms: 0, abre: () => { this.scene.pause(); this.scene.launch('cinema', {
      id, eu: quem.p, ela: em.p, deNovo, maquina: quem !== this.lutadoras[0],
      fim: (_inteira: boolean, perdeu: boolean) => {
        volta(perdeu);
        // A camera volta de dentro de quem soltou, e abre.
        this.dentro = { v: 1, x: quem.x, y: CHAO - quem.p.altura * 0.6, z: 1.45 };
        this.controles.comandos.forEach((c) => (c.apertos.length = 0));
        this.sobra = 0;
        this.scene.setVisible(true, 'placar');
        this.scene.resume('placar');
        this.scene.resume();
      },
    });
    this.scene.bringToTop('cinema'); } };
  }

  /** Vira outra coisa: a cena, o clarao que empurra a outra e a musica ate a forma acabar. */
  private viraForma(quem: Lutadora, em: Lutadora) {
    const f = quem.p.forma!;
    quem.usouForma = !this.semRecarga;
    quem.barra = 0;
    this.calaForma = tocaMusica(f.musica);
    this.abreCinema(f.cena, quem, em, () => {
      quem.divina = f.dura;
      quem.golpe = quem.especial = null;
      quem.muda('livre');
      if (!em.fora && em.estado !== 'zonza') this.bate(quem, em, f.clarao, { x: em.x - quem.lado * 60, y: CHAO - 230, lado: quem.lado });
      this.time.delayedCall(500, () => !this.acabou && this.fala(em, f.falas.ela, 1200));
      this.time.delayedCall(1800, () => !this.acabou && this.fala(quem, f.falas.eu, 1300));
    });
  }

  /** A Soriri chama a frota: a cena inteira e o ataque, e a outra volta caindo do ceu. */
  private chamaFrota(quem: Lutadora, em: Lutadora) {
    if (em.fora || em.estado === 'zonza') return; // espera a outra ficar de pe
    quem.usouForma = !this.semRecarga;
    quem.golpe = quem.especial = null;
    quem.mana = quem.p.frota!;
    this.magias.dissolve();
    this.comecaCena(quem, em);
  }

  /** Atos da peca, e a Velha Fumaca sumindo para aparecer atras. */
  private passoForma(l: Lutadora, outra: Lutadora) {
    const f = l.p.forma!;
    if (f.atos && l.ato !== this.ato) {
      this.ato = l.ato;
      this.grita(f.atos[l.ato].nome, l.x, CHAO - 440, 0.7, '#fff066');
      toca('plateia');
    }
    if (f.golpes && ['golpe', 'aereo'].includes(l.estado) && l.t === l.golpe?.preparo) toca(f.golpes.som);
    if (!f.passa || l.estado !== 'corre' || l.t !== 1 || l.sentidoDaCorrida !== 1 || outra.fora) return;
    const atras = outra.x + l.lado * 210;
    if (Math.abs(atras) > PAREDE) return; // sem espaco atras dela: corre normal
    this.fumaca.explode(7, l.x, CHAO - 180);
    l.x = atras;
    l.vx = 0;
    l.lado = -l.lado as 1 | -1;
    l.muda('livre');
    this.fumaca.explode(7, l.x, CHAO - 180);
    this.grita('CADÊ?', outra.x, CHAO - 440, 0.6, '#e8def8');
    toca('baforada');
  }

  /** Este round pode ser o ultimo, se `quem` levar? No treino, sempre. */
  private valeALuta(quem: Lutadora) {
    return !this.versus || this.chefe || this.rounds[this.lutadoras.indexOf(quem)] >= ROUNDS.vence - 1;
  }

  /** A outra esta zonza e sem vida: da para finalizar? */
  /** Um a um: quem levar este leva a luta. */
  private get roundFinal() {
    return this.versus && this.rounds[0] + this.rounds[1] >= ROUNDS.vence * 2 - 2;
  }

  get podeFinalizar() {
    return !this.acabou && !this.mergulho && this.lutadoras[1].estado === 'zonza' && !!this.lutadoras[0].p.fatality;
  }

  fatality() {
    const [quem, em] = this.lutadoras;
    if (!this.podeFinalizar) return;
    this.acabou = true;
    this.abreCinema(quem.p.fatality!, quem, em, () => {
      quem.x = -150 * quem.lado;
      quem.vx = em.vx = 0;
      quem.cura = quem.golpe = quem.especial = null;
      quem.muda('livre');
      em.x = 170 * quem.lado;
      this.bonecos[1].some();
      const { lembranca } = quem.p;
      if (lembranca === 'caixinha') {
        const caixa = criaCaixinha(this, em.p).setPosition(em.x, CHAO + 8).setDepth(10).setScale(330 / ALTO_DA_CAIXINHA);
        this.lixeira = caixa;
        this.tweens.add({ targets: caixa, angle: { from: -3, to: 3 }, duration: 90, yoyo: true, repeat: 5, repeatDelay: 60 }); // ela ainda tenta sair
      } else if (lembranca === 'taxi') this.voltaVazio(em.x);
      else if (lembranca) {
        const { alto, sangra } = LEMBRANCAS[lembranca];
        montaSobra(this, lembranca, em.p.id);
        const nome = [`objetos/${lembranca}-${em.p.id}`, `objetos/${lembranca}`].map(chaveDe).find((c) => this.textures.exists(c));
        if (nome) {
          this.lixeira = this.add.image(em.x, CHAO + 8, nome).setOrigin(0.5, 1).setDepth(10);
          this.lixeira.setScale(alto / this.lixeira.height);
          // Ainda se mexe la dentro.
          if (lembranca !== 'buraco') this.tweens.add({ targets: this.lixeira, angle: { from: -4, to: 4 }, duration: 90, yoyo: true, repeat: 5, repeatDelay: 60 });
          if (sangra) this.derrama(em.x);
        }
      }
      if (lembranca) {
        this.time.delayedCall(350, () => this.vence(quem));
        return;
      }
      const chave = chaveDe('planta/vaso');
      if (this.textures.exists(chave)) this.planta = { vaso: this.add.image(0, 0, chave).setDepth(10), cara: criaCaraDaPlanta(this, em.p).setDepth(10), x: em.x };
      this.time.delayedCall(350, () => this.vence(quem));
    });
  }

  /** O 69 volta sem passageira: entra, freia no lugar dela e buzina. */
  private voltaVazio(x: number) {
    const chave = chaveDe('pecas/taxi');
    if (!this.textures.exists(chave)) return;
    const t = this.textures.get(chave);
    const { width, height } = t.getSourceImage();
    if (!t.has('p0')) t.add('p0', 0, 0, 0, width / 4, height / 3);
    const taxi = this.add.image(this.scale.width / 2 + 300, CHAO + 20, chave, 'p0').setOrigin(0.5, 0.88).setDepth(9);
    taxi.setScale(300 / taxi.height);
    this.lixeira = taxi;
    toca('derrapa');
    this.tweens.add({ targets: taxi, x: x + 40, duration: 620, ease: 'Cubic.Out', onComplete: () => toca('buzina') });
  }

  /** Atalho do treino: deixa a outra pronta para a finalizacao. */
  deixaZonza() {
    const [, em] = this.lutadoras;
    if (this.acabou || em.fora || em.y > 0 || !this.lutadoras[0].p.fatality) return;
    em.vida = 0;
    em.golpe = em.especial = em.cura = null;
    em.muda('zonza');
  }

  private vence(quem: Lutadora) {
    const decide = this.valeALuta(quem);
    if (this.chefe && quem === this.lutadoras[0]) this.show = null; // apagaram a luz dele
    quem.muda('vitoria');
    if (this.versus) this.rounds[this.lutadoras.indexOf(quem)]++;
    if (!decide) return this.fechaRound(quem);
    this.fundo.festa();
    const { vitoria } = quem.p;
    if (vitoria) {
      const par = this.casal(quem);
      this.fala(quem, par?.vitoria ?? vitoria.fala, 2300);
      if (par) for (const l of this.lutadoras) this.particulas.glitter.explode(18, l.x, CHAO - l.p.altura * 0.7);
      toca(vitoria.show ? 'plateia' : 'maraca');
      if (vitoria.show) this.show = quem;
      // Vem um de cada canto e para perto dela.
      const lugares = [[-235, 118, 0], [250, 104, 250], [-345, 118, 0], [225, 86, 0], [345, 112, 0]];
      const meia = this.scale.width / 2;
      const gente = vitoria.bichos === 'boteco'; // maiores, atras dela, e ninguem voa
      if (vitoria.bichos) for (const [i, [d, alto, voo]] of lugares.entries()) {
        const chave = chaveDe(`bichos/${vitoria.bichos}${i + 1}`);
        if (!this.textures.exists(chave)) continue;
        const ate = Math.max(70 - meia, Math.min(meia - 70, quem.x + d));
        const img = this.add.image(0, 0, chave).setOrigin(0.5, 1).setDepth(gente ? 8 : 14).setFlipX(ate > quem.x);
        img.setScale((gente ? alto + 95 : alto) / img.height);
        this.bichos.push({ img, x: Math.sign(d) * (meia + 120 + i * 40), ate, alto: voo, voa: !gente && voo > 0, ritmo: 0.012 + i * 0.0013 });
      }
    }
    this.time.delayedCall(vitoria ? 2300 : 300, () => this.events.emit('fim', quem.p.nome));
  }

  /** Levou o round, mas a luta continua. */
  private fechaRound(quem: Lutadora) {
    this.events.emit('round', quem.p.nome);
    toca('gongo');
    const segue = { rounds: this.rounds, barra: this.lutadoras.map((l) => l.barra), usouForma: this.lutadoras.map((l) => l.usouForma) };
    this.time.delayedCall(ROUNDS.respiro - 260, () => this.cameras.main.fadeOut(240, 11, 6, 18));
    this.time.delayedCall(ROUNDS.respiro, () => {
      this.scene.stop('placar');
      this.scene.restart({ revanche: true, segue });
    });
  }

  /** Acertou o golpe de cinema: congela a luta, roda a cena e volta com as duas afastadas. */
  private comecaCena(quem: Lutadora, em: Lutadora) {
    const m = quem.mana!;
    quem.acertou = true;
    quem.barra -= m.custo;
    this.seloTexto.setText(m.selo ?? 'APROVADO');
    this.abreCinema(m.cena, quem, em, (perdeu) => {
        if (perdeu) {
          // Perdeu o duelo: quem soltou o golpe e que apanha, metade.
          em.golpe = em.especial = em.cura = quem.golpe = quem.especial = quem.cura = null;
          em.x = 170 * quem.lado;
          em.y = em.vx = quem.vx = 0;
          em.lado = -quem.lado as 1 | -1;
          em.muda('livre');
          quem.x = -90 * quem.lado;
          quem.vida = Math.max(0, quem.vida - m.dano / 2);
          quem.levanta = quem.vida > 0;
          quem.muda('caida');
          this.tremor = 16;
          this.particulas.poeira.explode(14, quem.x, CHAO - 10);
          if (m.perdeu) this.fala(em, m.perdeu, 1300);
          if (quem.vida <= 0) this.termina(em);
          return;
        }
        const { lado } = quem;
        const viaja = m.depois === 'viaja' || m.depois === 'inverte' || m.depois === 'surda' || m.depois === 'torra' || m.depois === 'cansa'; // volta de pe, longe, sem voar
        quem.x = (viaja ? -210 : -270) * lado;
        quem.vx = 0;
        quem.muda('livre');
        em.x = (viaja ? 190 : -10) * lado;
        em.y = 0;
        em.lado = -lado as 1 | -1;
        em.vx = viaja ? 0 : lado * 9;
        em.golpe = em.especial = em.cura = null;
        if (m.depois === 'surda' && !this.orelhas.length) {
          for (const n of [1, 2]) {
            const chave = chaveDe(`objetos/orelhas${n}`);
            if (!this.textures.exists(chave)) continue;
            const img = this.add.image(0, 0, chave).setOrigin(0.5, 1).setDepth(14).setVisible(false);
            this.orelhas.push(img.setScale(110 / img.height));
          }
        }
        if (m.depois === 'torra') {
          em.y = em.yAntes = TORRADA.alto;
        }
        em.cansada = m.depois === 'cansa';
        if (m.borra) em.borrada = true;
        if (m.rouba && em.vida > m.dano) {
          quem.vida = Math.min(quem.p.vida, quem.vida + m.rouba);
          this.time.delayedCall(250, () => this.grita(`+${m.rouba}`, quem.x, CHAO - 430, 0.7, '#8df04a'));
        }
        em.muda(({ viaja: 'viagem', cansa: 'viagem', inverte: 'bebada', espirra: 'tonta', carimba: 'carimbada', amassa: 'carimbada', surda: 'surda', torra: 'torrada' } as const)[m.depois]);
        this.tremor = viaja ? 0 : 16;
        if (m.depois === 'carimba' || m.depois === 'amassa') {
          em.x = 90 * lado;
          em.vx = 0;
          this.particulas.poeira.explode(14, em.x, CHAO - 10);
        }
        if (m.depois === 'espirra') this.particulas.folha.explode(16, em.x, CHAO - 180);
    });
  }

  /** Tres espirros e desaba. O dano da cena sai aqui, um pouco em cada. */
  private passoTonta(l: Lutadora, de: Lutadora) {
    const parte = de.mana!.dano / 4;
    const i = TONTA.espirros.indexOf(l.t);
    if (i >= 0) {
      l.vida = Math.max(0, l.vida - parte);
      this.tremor = Math.max(this.tremor, 7);
      this.particulas.poeira.explode(7, l.x + l.lado * 60, CHAO - 240);
      this.fumaca.explode(4, l.x + l.lado * 90, CHAO - 250);
      this.grita(GRITOS.espirro[i], l.x, CHAO - 400, 0.62 + i * 0.16, '#b9f29a');
      toca('espirro');
    } else if (l.t === TONTA.cai) {
      l.vida = Math.max(0, l.vida - parte);
      l.vx = -l.lado * 4;
      l.levanta = l.vida > 0;
      l.muda('caida');
      if (l.vida <= 0) this.termina(de);
    }
  }

  /** Volta da Saideira: cambaleia jurando que esta otima, e depois anda para o lado errado. */
  private passoBebada(l: Lutadora, de: Lutadora) {
    const m = de.mana!;
    if (l.t === 1) l.vida = Math.max(0, l.vida - m.dano);
    if (l.t === BEBADA.falaEla && m.falas) this.fala(l, m.falas.ela, 1000);
    if (l.t === BEBADA.falaEu && m.falas) this.fala(de, m.falas.eu, 1300);
    if (l.t < BEBADA.dura) return;
    l.invertida = BEBADA.invertida;
    l.muda(l.vida > 0 ? 'livre' : 'caida');
    if (l.vida <= 0) this.termina(de);
  }

  /** Volta das cenas que esmagam: chapada no chao, desamassa e segue de pe. So desaba se a vida acabou. */
  private passoCarimbada(l: Lutadora, de: Lutadora) {
    const { dano, falas } = de.mana!;
    if (l.t === 1) l.vida = Math.max(0, l.vida - dano);
    if (l.t === CARIMBADA.solta) {
      toca('pulo');
      this.grita(falas?.ela ?? 'APROVADO POR QUEM?', l.x, CHAO - 430, 0.5, '#ffffff');
    }
    if (l.t === CARIMBADA.solta + 22 && falas) this.fala(de, falas.eu, 1300);
    if (l.t < CARIMBADA.cai) return;
    if (l.vida > 0) return l.muda('livre');
    l.vx = -l.lado * 4;
    l.muda('caida');
    this.termina(de);
  }

  /** Volta do Ramal Japeri: cuspida pelo vulcao, cai vermelha de sol, pede agua e desaba. */
  private passoTorrada(l: Lutadora, de: Lutadora) {
    const m = de.mana!;
    if (l.y > 0) this.particulas.vapor.explode(1, l.x, CHAO - l.y - 150);
    if (l.y === 0 && l.yAntes > 0) {
      l.vida = Math.max(0, l.vida - m.dano / 2);
      this.tremor = Math.max(this.tremor, 18);
      this.particulas.poeira.explode(16, l.x, CHAO - 8);
      toca('queda');
    }
    if (l.y === 0 && l.t % 5 === 0) this.particulas.vapor.explode(1, l.x + (Math.random() - 0.5) * 150, CHAO - 260);
    if (l.t === TORRADA.ela && m.falas) this.fala(l, m.falas.ela, 1000);
    if (l.t === TORRADA.eu && m.falas) this.fala(de, m.falas.eu, 1300);
    if (l.t < TORRADA.cai) return;
    l.vida = Math.max(0, l.vida - m.dano / 2);
    l.vx = -l.lado * 4;
    l.levanta = l.vida > 0;
    l.muda('caida');
    if (l.vida <= 0) this.termina(de);
  }

  /** Volta do Lugar de Fala: nao escuta nada, desaba, e as orelhas so voltam depois. */
  private passoSurda(l: Lutadora, de: Lutadora) {
    const m = de.mana!;
    if (l.t === 1 || l.t === SURDA.cai) l.vida = Math.max(0, l.vida - m.dano / 2);
    // Militou tanto que o ouvido sangrou: umas gotas de cada lado da cabeca.
    if (SANGUE.forte && l.t < 66 && l.t % 5 === 0) this.particulas.sangue.explode(1, l.x + (l.t % 10 ? 48 : -48), CHAO - l.p.flutua - l.p.altura * 0.8);
    if (l.t === SURDA.ela && m.falas) this.fala(l, m.falas.ela, 800);
    if (l.t === SURDA.eu && m.falas) this.fala(de, m.falas.eu, 1200);
    if (l.t === SURDA.denovo) this.fala(l, 'HÃÃÃ???', 700);
    if (l.t < SURDA.cai) return;
    l.semOuvido = SURDA.dura;
    l.vx = -l.lado * 4;
    l.levanta = l.vida > 0;
    l.muda('caida');
    if (l.vida <= 0) this.termina(de);
  }

  /** As orelhas voltam correndo, arrependidas, e param na dona. */
  private voltamOrelhas(l: Lutadora) {
    l.semOuvido--;
    if (l.semOuvido === 150 && l.vida > 0) this.fala(l, 'HÃ?', 700);
    const falta = l.semOuvido / 80; // 1 = fora da tela, 0 = chegou
    this.orelhas.forEach((img, i) => {
      const de = -l.lado * (this.scale.width / 2 + 120 + i * 90);
      img.setVisible(falta > 0 && falta <= 1).setFlipX(de < l.x);
      img.setPosition(l.x + (de - l.x) * falta, CHAO - l.p.flutua * falta - Math.abs(Math.sin(l.semOuvido * 0.35 + i)) * 26);
    });
    if (l.semOuvido === 79) toca('passinhos');
    if (l.semOuvido > 0) return;
    toca('broto');
    this.particulas.poeira.explode(8, l.x, CHAO - 230);
    if (l.vida > 0) this.fala(l, 'AH, TÁ.', 900);
  }

  /** Volta do Cha: sentada no chao, com o dano ja sentido, e depois tres segundos em camera lenta. */
  private passoViagem(l: Lutadora, de: Lutadora) {
    const m = de.mana!;
    if (l.t === 1) l.vida = Math.max(0, l.vida - m.dano);
    if (l.t === VIAGEM.falaEla && m.falas) this.fala(l, m.falas.ela, 1000);
    if (l.t === VIAGEM.falaEu && m.falas) this.fala(de, m.falas.eu, 1500);
    if (l.t < VIAGEM.dura) return;
    l.lerda = VIAGEM.lerda;
    l.muda(l.vida > 0 ? 'livre' : 'caida');
    if (l.vida <= 0) this.termina(de);
  }

  /** Alta demais para ter algo em cima da cabeca sem tapar o rosto? */
  private alta = (l: Lutadora) => l.p.altura > 400 || (l.estado === 'vitoria' && !!l.p.vitoria?.torre);

  /** Balao de fala que acompanha a cabeca dela. Nas altas ele fica do lado, com a ponta virada para o rosto. */
  /** RATA: chama a mata, vem um ratinho perdido, ela da a ordem e vem o resto. No fim ele repara na fome dela e foge. */
  private passoRatos(l: Lutadora) {
    const e = l.especial;
    if (e?.tipo !== 'projetil' || !e.bando || this.acabou) return;
    const ratinho = (casa: number, x: number, alto: number) => {
      const q = peca(this, 'ratos', casa);
      const img = q && this.add.image(x, CHAO + 10, ...q).setOrigin(0.5, 1).setDepth(15);
      return img && img.setScale(alto / img.height);
    };
    const frente = l.x + l.lado * (l.p.largura + 70);
    if (l.t === 14) {
      toca('maraca');
      this.fumaca.explode(7, frente, CHAO - 40);
    }
    if (l.t === 19) {
      const r = ratinho(4, frente, 120);
      this.grita(e.bando.chama, frente, CHAO - 170, 0.5, '#ffffff');
      if (r) {
        const tam = r.scale;
        r.setFlipX(l.lado > 0).setScale(0);
        this.tweens.add({ targets: r, scale: tam, duration: 130, ease: 'Back.Out' });
        this.time.delayedCall(((e.preparo - 19) / 60) * 1000, () => r.destroy()); // a rataiada passa e leva ele junto
      }
    }
    if (l.t === e.preparo) this.fala(l, e.bando.ordem, 900);
    if (l.t === e.preparo + 22) {
      const r = ratinho(9, l.x + l.lado * (l.p.largura + 60), 110);
      if (r) this.tweens.add({ targets: r.setFlipX(l.lado > 0), x: r.x + l.lado * 760, duration: 1000, delay: 260, ease: 'Quad.In', onComplete: () => r.destroy() });
    }
  }

  /** LOTADA: cada carimbo cola um compromisso nela; a agenda fecha e, quando cospe, os papeis voam junto. */
  private passoLotada(de: Lutadora, em: Lutadora, e: Especial & { tipo: 'prisao' }, que: 'caiu' | 'carimba' | 'fecha' | 'cospe', n = 0) {
    const { x } = em;
    if (que === 'caiu') {
      toca('livrao');
      this.particulas.poeira.explode(14, x, CHAO - 6);
      this.tremor = Math.max(this.tremor, 10);
    } else if (que === 'carimba') {
      if (n === 0) {
        this.papeis.forEach((p) => p.destroy());
        this.papeis = [];
        this.compromissos = [...e.lota!.compromissos].sort(() => Math.random() - 0.5);
      }
      const nome = this.compromissos[n];
      const [dx, dy] = ([[-48, 0.5], [50, 0.4], [-36, 0.27], [44, 0.16]] as const)[n];
      const y = CHAO - em.p.flutua - em.p.altura * dy;
      const t = this.add.text(0, 0, nome, { fontFamily: '"Press Start 2P"', fontSize: '15px', color: '#33102e' }).setOrigin(0.5);
      const [w, h] = [t.width + 24, 44];
      const g = this.add.graphics().fillStyle(0x150a1e).fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8).fillStyle([0xff8ad0, 0xffe04a, 0x7adfff, 0xffa04a][n]).fillRect(-w / 2, -h / 2, w, h).fillStyle(0xffffff, 0.35).fillRect(-w / 2, -h / 2, w, 9);
      const papel = this.add.container(x + dx, y, [g, t]).setDepth(15).setRotation([-0.12, 0.1, 0.08, -0.09][n]).setScale(0);
      this.papeis.push(papel);
      const q = peca(this, 'papa', 0);
      if (q) {
        const c = this.add.image(x + dx, y - 230, ...q).setOrigin(0.5, 1).setDepth(16);
        c.setScale(150 / c.height);
        this.tweens.add({ targets: c, y: y + 12, duration: 70, ease: 'Quad.In', yoyo: true, hold: 25, onComplete: () => c.destroy() });
      }
      this.time.delayedCall(70, () => {
        papel.active && papel.setScale(1.25);
        papel.active && this.tweens.add({ targets: papel, scale: 1, duration: 90 });
        toca('carimbo');
        this.tremor = Math.max(this.tremor, 5);
      });
    } else if (que === 'fecha') {
      this.papeis.forEach((p) => p.setVisible(false));
      toca('livrao');
      this.grita('PLAFT!', x, CHAO - 480, 1, '#ffd23f');
      this.particulas.poeira.explode(16, x, CHAO - 10);
      this.particulas.faisca.explode(12, x, CHAO - 200);
      this.tremor = Math.max(this.tremor, 16);
      this.zoom = Math.max(this.zoom, 0.06);
    } else {
      toca('papel');
      const lado = x >= de.x ? 1 : -1;
      this.papeis.forEach((p, i) => {
        p.setVisible(true).setDepth(20);
        this.tweens.add({ targets: p, x: p.x + lado * (220 + i * 120), y: CHAO - 330 - (i % 2) * 90, rotation: lado * (3 + i), duration: 420, ease: 'Quad.Out' });
        this.tweens.add({ targets: p, y: CHAO - 10, alpha: 0, delay: 420, duration: 480, ease: 'Quad.In', onComplete: () => p.destroy() });
      });
      this.papeis = [];
      this.time.delayedCall(500, () => !this.acabou && !de.fora && this.fala(de, this.sorteia(e.lota!.eu), 1400));
      this.time.delayedCall(1950, () => !this.acabou && !this.lutadoras.some((l) => l.estado === 'zonza') && this.fala(em, this.sorteia(e.lota!.ela), 1200));
    }
  }

  /** TROPECAO: o tropeco avisa, e a fala so vem no fim, quando se ve se o copo derramou. */
  private passoTropeco(l: Lutadora) {
    const e = l.especial;
    if (e?.tipo !== 'projetil' || !e.corpo || this.acabou) return;
    if (l.t === 1) {
      toca('derrapa');
      this.particulas.poeira.explode(8, l.x + l.lado * 40, CHAO - 8);
      this.grita(e.corpo.opa, l.x, CHAO - 430, 0.7, '#fff2a0');
    }
    if (l.trombouEm && l.t === l.trombouEm + GOLE.bebe) {
      toca('gole');
      this.fala(l, this.sorteia(e.corpo.bateu), 1300);
    }
    if (!l.trombouEm && l.t === e.preparo + (e.dura ?? 0)) {
      toca('copos');
      this.particulas.poeira.explode(6, l.x, CHAO - 8);
      this.fala(l, this.sorteia(e.corpo.errou), 1100);
    }
  }

  private fala(l: Lutadora, texto: string, ms: number) {
    const b = this.baloes[this.lutadoras.indexOf(l)];
    // Com o balao do lado, os dois se cobririam: fala uma de cada vez.
    if (this.lutadoras.some(this.alta)) for (const o of this.baloes) if (o !== b) o.g.setVisible(false);
    b.texto.setText(texto);
    const [w, h] = [b.texto.width + 44, 58];
    const fundo = (cor: number, f: number) => b.fundo.fillStyle(cor).fillRect(-w / 2 - f, -h / 2 - f, w + 2 * f, h + 2 * f);
    b.vira = this.alta(l) ? (l.x > 0 ? -1 : 1) : 0; // para o lado do meio da tela, onde cabe
    const ponta = (f: number) => b.vira ? b.fundo.fillTriangle((-b.vira * w) / 2, -12 - f, (-b.vira * w) / 2, 14 + f, -b.vira * (w / 2 + 22 + f), 18) : b.fundo.fillTriangle(-14 - f, h / 2, 14 + f, h / 2, 0, h / 2 + 20 + f);
    b.fundo.clear();
    fundo(0x150a1e, 6);
    ponta(6);
    fundo(0xfff6df, 0);
    ponta(0);
    b.meia = w / 2 + 10;
    b.ate = this.time.now + ms;
    this.tweens.add({ targets: b.g.setVisible(true).setScale(0.3), scale: 1, duration: 120, ease: 'Back.Out' });
  }

  /** Baloes e os olhinhos girando em volta de quem ainda esta na viagem. */
  private enfeita() {
    const agora = this.time.now;
    const carimbada = this.lutadoras.find((l) => l.estado === 'carimbada');
    this.selo.setVisible(!!carimbada && this.lutadoras.some((l) => l !== carimbada && l.mana?.depois === 'carimba'));
    if (carimbada) this.selo.setPosition(carimbada.x, CHAO - (carimbada.t < CARIMBADA.solta ? 40 : 165) - carimbada.p.flutua).setRotation(-0.13);
    this.olhinhos.clear();
    this.lutadoras.forEach((l, i) => {
      const sentada = l.estado === 'viagem';
      const topo = CHAO - l.y - l.p.flutua - l.p.altura * (sentada ? 0.78 : 1);
      const b = this.baloes[i];
      if (b.g.visible) {
        const borda = this.scale.width / 2 - b.meia;
        if (b.vira) b.g.setPosition(Math.max(-borda, Math.min(borda, l.x + b.vira * (b.meia + 118))), Math.max(146, topo + 14 - this.bonecos[i].subida));
        else b.g.setPosition(Math.max(-borda, Math.min(borda, l.x)), Math.max(160, topo - this.bonecos[i].subida - (sentada || l.lerda > 0 || l.invertida > 0 || l.estado === 'bebada' ? 88 : 62)));
        if (agora > b.ate) b.g.setVisible(false);
      }
      if (!sentada && l.lerda <= 0 && l.invertida <= 0 && l.estado !== 'bebada' && (l.estado !== 'zonza' || this.planta || this.lixeira)) return;
      if (l.cansada && (sentada || l.lerda > 0)) {
        // Gotas de suor escorrendo dos dois lados.
        for (let n = 0; n < 4; n++) {
          const p = (agora * 0.0011 + n / 4) % 1;
          const [x, y] = [l.x + (n % 2 ? 1 : -1) * (52 + n * 9 + p * 16), topo + 6 + p * p * 90];
          this.olhinhos.fillStyle(0x150a1e).fillRect(x - 8, y - 12, 16, 24).fillStyle(0x4aa8ff).fillRect(x - 5, y - 9, 10, 18).fillStyle(0xd8f4ff).fillRect(x - 5, y - 9, 4, 7);
        }
        return;
      }
      for (let n = 0; n < 4; n++) {
        const a = agora * 0.004 + (n * Math.PI) / 2;
        const [x, y, r] = [l.x + Math.cos(a) * 86, topo - 24 + Math.sin(a) * 16, 11 + Math.sin(a) * 3];
        this.olhinhos.fillStyle(0x150a1e).fillEllipse(x, y, r * 3 + 6, r * 2 + 6).fillStyle(0xfff6df).fillEllipse(x, y, r * 3, r * 2);
        this.olhinhos.fillStyle([0xff4d8d, 0x4de3ff, 0xffa21f, 0x8df04a][n]).fillCircle(x, y, r * 0.85).fillStyle(0x150a1e).fillCircle(x, y, r * 0.42);
      }
    });
  }

  update(_: number, dt: number) {
    const ms = Math.min(dt, 60);
    if (this.mergulho) { // tudo parado, so a camera anda
      const m = this.mergulho;
      m.ms += ms;
      this.camera(ms);
      if (m.ms >= IMPACTO.mergulho) {
        this.mergulho = null;
        m.abre();
      }
      return;
    }
    if (!this.entrada && !this.conversa && !this.chefe) this.narrador.passo(this.time.now);
    if (this.lento > 0) this.lento -= ms;
    const ritmo = this.lento > 0 ? IMPACTO.lentidaoFinal : 1;
    this.tweens.timeScale = this.lento > 0 ? 0.4 : 1;
    for (const p of Object.values(this.particulas)) p.timeScale = this.lento > 0 ? 0.3 : 1;
    this.sobra += ms * ritmo;
    while (this.sobra >= PASSO && !this.mergulho) {
      this.sobra -= PASSO;
      this.umPasso();
    }
    const a = this.sobra / PASSO;
    this.bonecos.forEach((b) => b.desenha(a));
    this.magias.desenha(a);
    this.enfeita();
    this.festeja(ms);
    this.enfeite?.passo(ms, this.lutadoras[1]);
    this.camera(ms);
  }

  /** O vaso no lugar dela e os bichos chegando perto de quem ganhou. */
  private festeja(ms: number) {
    const agora = this.time.now;
    // A torre do Augusto: cada andar aparece embaixo dele quando ele sobe.
    const [quem, corpo] = this.lutadoras.map((l, i) => [l, this.bonecos[i]] as const).find(([l]) => l.estado === 'vitoria' && l.p.vitoria?.torre) ?? [];
    for (const n of [0, 1]) {
      const sobe = corpo ? Math.min(1, Math.max(0, corpo.subida / ANDAIME - n)) : 0;
      if (sobe > 0.15 && !this.andaime[n] && this.textures.exists(chaveDe('pecas/andaime'))) {
        this.andaime[n] = this.add.image(0, 0, chaveDe('pecas/andaime')).setOrigin(0.5, 1).setDepth(9);
        toca('trava');
        this.particulas.poeira.explode(8, quem!.x, CHAO - n * ANDAIME);
      }
      const img = this.andaime[n];
      img?.setPosition(quem!.x, CHAO + 6 - n * ANDAIME).setDisplaySize(ANDAIME * 1.75, ANDAIME * sobe + 6);
    }
    if (this.planta) poePlanta(this.planta.vaso, this.planta.cara, this.planta.x, CHAO + 8, 300, 1, 0, Math.sin(agora * 0.003) * 0.02);
    this.holofote.clear();
    if (this.show) {
      // Dois fachos no palco dela e glitter caindo do teto.
      const pes = this.show.x;
      for (const [i, cor] of [0xff7ad8, 0xffd23f].entries()) {
        const de = pes + (i ? 330 : -330) + Math.sin(agora * 0.0013 + i * 2) * 110;
        this.holofote.fillStyle(cor, 0.2).fillTriangle(de, -200, pes - 150, CHAO + 10, pes + 150, CHAO + 10).fillEllipse(pes, CHAO + 10, 320, 40);
      }
      if (Math.random() < ms * 0.02) this.particulas.glitter.explode(1, pes + (Math.random() - 0.5) * 760, 90 + Math.random() * 120);
    }
    for (const b of this.bichos) {
      const falta = b.ate - b.x;
      const passo = Math.min(Math.abs(falta), ms * 0.36);
      b.x += Math.sign(falta) * passo;
      const andando = Math.abs(falta) > 1;
      const pulo = Math.abs(Math.sin(agora * b.ritmo)) * (andando ? 13 : 0);
      const y = b.voa ? CHAO - b.alto - Math.sin(agora * 0.005) * 12 : CHAO + 14 - pulo;
      b.img.setPosition(b.x, y).setRotation(andando && !b.voa ? Math.sin(agora * b.ritmo * 2) * 0.05 : 0);
    }
  }

  private umPasso() {
    if (this.entrada) return this.passoEntrada();
    if (this.conversa) return this.passoConversa();
    const [a, b] = this.lutadoras;
    if (this.chefe && !this.acabou && !this.pausa && (this.viajando || this.querViajar(a, b))) return this.passoViajando(a, b);
    this.controles.le();
    const [ca, cb] = this.controles.comandos;
    if (this.semRecarga) {
      a.recargas = [0, 0, 0];
      a.barra = 100;
    }
    this.treino.pensa(b, a, cb, this.magias.ameaca(b), this.magias.paredeDe(b, a));
    if (!this.acabou) {
      a.ouve(ca);
      b.ouve(cb);
    } else for (const c of [ca, cb]) Object.assign(c, { andar: 0, defesa: false, apertos: [] });

    const parado = this.pausa > 0;
    if (parado) this.pausa--;
    else {
      a.anda(ca, b);
      b.anda(cb, a);
      separa(a, b);
      if (a.estado === 'livre' || b.estado === 'livre') this.confereCombo();
    }
    if (this.versus && !this.chefe && !this.acabou) this.passoRelogio(a, b);
    // A musica esquenta com quem esta pior de vida; no round final ja comeca quente.
    if (this.versus && !this.acabou && this.inicioDaMusica++ % 20 === 0) esquenta(Math.max(this.roundFinal ? 0.75 : 0.1, Math.min(1, (1 - Math.min(a.vida / a.p.vida, b.vida / b.p.vida)) * 1.2)));
    if ((this.versus || this.historia) && !this.acabou && a.estado !== 'zonza' && b.estado !== 'zonza' && ++this.semBater > NARRADOR.parado * 60) {
      this.semBater = 0;
      this.narrador.viu('parado', this.time.now);
    }
    if (!this.acabou) this.passoVoz(a, b);
    this.bonecos.forEach((x) => x.passo(parado));
    if (parado) return;
    for (const l of this.lutadoras) if (l.borrada && !l.fora && Math.random() < 0.12) this.particulas.glitter.explode(1, l.x + (Math.random() - 0.5) * 70, CHAO - l.y - l.p.altura * 0.85);
    for (const [l, outra] of [[a, b], [b, a]] as const) {
      if (l.soltou && !this.acabou) {
        const { soltou } = l;
        const vez = soltou.tipo === 'projetil' && soltou.sorteia ? soltou.sorteia[Math.floor(Math.random() * soltou.sorteia.length)] : soltou;
        toca(soltou.som);
        if (soltou.canto) canta(soltou.canto);
        this.magias.solta({ ...soltou, efeito: vez.efeito }, l, outra);
        if (soltou.tipo === 'projetil' && soltou.vento) {
          toca('vento'); // o estalo gravado e curtinho
          this.grita('VRÁ!', l.x + l.lado * 210, CHAO - 430, 1, '#ff8ad0');
          this.tremor = Math.max(this.tremor, 8);
        }
        if (vez.fala) this.fala(l, this.sorteia([vez.fala].flat()), 1100);
      }
      l.soltou = null;
      if (l.estado === 'especial') {
        this.passoTropeco(l);
        this.passoRatos(l);
      }
      if (this.papeis.length && !this.lutadoras.some((o) => o.estado === 'presa')) this.papeis.splice(0).forEach((p) => p.destroy()); // soltou antes da hora
      if (l.estado === 'pulo' && l.t === 1) toca('pulo');
      if (l.estado === 'corre' && l.t === 1) {
        toca('vento');
        this.particulas.poeira.explode(5, l.x, CHAO - 6);
      }
      if (l.estado === 'tonta') this.passoTonta(l, outra);
      if (l.estado === 'zonza' && l.t >= ZONZA) {
        // Ninguem finalizou: cai sozinha.
        l.vx = -l.lado * 4;
        l.muda('caida');
        this.termina(outra);
      }
      if (l.estado === 'viagem') this.passoViagem(l, outra);
      if (l.estado === 'bebada') this.passoBebada(l, outra);
      if (l.estado === 'carimbada') this.passoCarimbada(l, outra);
      if (l.estado === 'surda') this.passoSurda(l, outra);
      if (l.estado === 'torrada') this.passoTorrada(l, outra);
      if (l.semOuvido > 0) this.voltamOrelhas(l);
      if (l.transforma) {
        l.transforma = false;
        return l.p.frota ? this.chamaFrota(l, outra) : this.viraForma(l, outra);
      }
      if (l === a && l.divina <= 0 && this.calaForma) {
        this.calaForma(1.2);
        this.calaForma = null;
        this.ato = -1;
        const fim = l.p.forma?.fim;
        if (fim && !this.acabou) this.fala(l, fim, 1300);
      }
      if (l.divina > 0) this.passoForma(l, outra);
      if (l.estado === 'mana' && l.t === 1) tocaDe(l.p.id, l.mana?.som ?? 'maraca');
      if (l.buscando) {
        const rastro = l.p.material === 'folha' ? this.fumaca : this.particulas[l.p.material];
        if (l.t % 3 === 0) rastro.explode(1, l.x - l.lado * 80, CHAO - 160 - Math.random() * 90);
        if (this.magias.seguraGolpe(l, outra, 40)) l.erraMana();
        else if (!outra.fora && !this.magias.soterrada(outra) && l.alcanca(outra, l.mana!.alcance)) {
          if (outra.estado !== 'defesa') return this.comecaCena(l, outra);
          l.erraMana();
          this.bonecos[this.lutadoras.indexOf(outra)].leva(false, true);
          this.grita(this.sorteia(GRITOS.defesa), outra.x, CHAO - 400, 0.7, '#ffffff');
          toca('defesa');
        }
      } else if (l.errou) {
        this.grita(this.sorteia(l.mana!.errou), l.x, CHAO - 420, 0.6, '#ffffff');
      }
      if (l.cura && l.cura.resta % 24 === 0) this.particulas.folha.explode(1, l.x + (Math.random() - 0.5) * 160, CHAO - 120);
    }
    this.magias.passo();
    for (const [i, l] of [a, b].entries()) {
      if (l.estado === 'golpe' && l.t <= 1) this.bonecos[i].chutaParede = this.magias.vaiDerrubar(l, i ? a : b);
      this.bonecos[i].mata = this.magias.corpo(l);
      this.bonecos[i].colo += ((this.magias.abracada(l) ? 58 : 0) - this.bonecos[i].colo) * 0.14;
    }
    for (const l of this.lutadoras) if (l.golpe && (l.estado === 'golpe' || l.estado === 'aereo') && l.t === l.golpe.preparo) toca('vento');
    for (const [x, y] of [[a, b], [b, a]] as const) if (x.ativo && this.magias.seguraGolpe(x, y)) {
      x.acertou = true;
      this.pausa = 4;
    }
    // Le as duas antes de aplicar: golpe trocado no mesmo quadro acerta as duas.
    const batem = ([[a, b], [b, a]] as const).filter(([x, y]) => x.ativo && !y.fora && y.salva <= 0 && x.alcanca(y));
    for (const [x, y] of batem) if (x.golpe) this.bate(x, y, x.golpe);
  }

  /** Acabou o tempo: vence quem tem mais vida. Empatou, entra mais um pouco. */
  private passoRelogio(a: Lutadora, b: Lutadora) {
    if (a.estado === 'zonza' || b.estado === 'zonza') return; // hora de finalizar
    if (this.relogio > 0) {
      this.relogio--;
      if (this.relogio > 0 && this.relogio <= TEMPO.aperta * 60 && this.relogio % 60 === 0) toca('tique');
      return;
    }
    const comum = ['livre', 'defesa', 'apanha', 'golpe', 'corre'];
    if (![a, b].every((l) => comum.includes(l.estado) && l.y <= 0)) return; // espera terminar o que comecou
    const [va, vb] = [a.vida / a.p.vida, b.vida / b.p.vida];
    toca('gongo');
    if (Math.abs(va - vb) < 0.005) {
      this.relogio = TEMPO.empate * 60;
      this.grita(`EMPATOU! +${TEMPO.empate}`, 0, 300, 1, '#ffd23f');
      return;
    }
    const [ganhou, perdeu] = va > vb ? [a, b] : [b, a];
    this.acabou = true;
    for (const l of [a, b]) {
      l.golpe = l.especial = l.cura = null;
      l.vx = 0;
      l.muda('livre');
    }
    this.magias.dissolve();
    this.grita('ACABOU O TEMPO!', 0, 300, 1, '#ff3b3b');
    this.time.delayedCall(1100, () => this.vence(ganhou));
    this.time.delayedCall(3300, () => this.fala(perdeu, this.sorteia(['ROUBO!', 'QUERO RECONTAGEM!', 'O RELÓGIO TÁ ERRADO!']), 1500));
  }

  private confereCombo() {
    if (this.lutadoras[1].estado !== 'apanha') this.combo = 0;
  }

  private sorteia(l: string[]) {
    return l[Math.floor(Math.random() * l.length)];
  }

  /** `voando`: o golpe chegou sozinho (urso), nao pela mao de quem bate. */
  private bate(quem: Lutadora, em: Lutadora, g: Golpe, voando?: { x: number; y: number; lado: 1 | -1 }) {
    const estava = em.estado;
    this.semBater = 0;
    if (em.revida && g !== quem.p.forma?.clarao) {
      // Bateram nela bem na hora do mal-entendido: a cena vem do mesmo jeito, e mais forte.
      em.mana = { ...em.mana!, dano: em.mana!.revida! };
      this.magias.dissolve();
      this.comecaCena(em, quem);
      return;
    }
    const urso = em.cura && this.magias.abracada(em) && em.p.especiais?.find((e) => e.tipo === 'cura')?.abraco;
    if (!voando && urso) {
      // Bateu em quem esta no colo do urso.
      quem.acertou = true;
      em.cura = null;
      em.salva = 40;
      this.magias.revida(em);
      toca('urso');
      const lado = quem.x >= em.x ? 1 : -1;
      this.time.delayedCall(130, () => {
        if (this.acabou || quem.fora) return;
        this.bate(em, quem, urso.golpe, { x: quem.x, y: CHAO - 250, lado });
        this.time.delayedCall(560, () => !this.acabou && this.fala(em, urso.eu, 1100)); // depois da patada, para nao tapar a cara dele
        this.time.delayedCall(1500, () => !this.acabou && this.fala(quem, urso.ela, 1200));
      });
      return;
    }
    const forte = g.empurrao >= FLUIDEZ.forte;
    const poupa = quem === this.lutadoras[0] && !!quem.p.fatality && em.estado !== 'zonza' && this.valeALuta(quem);
    if (em.divina > 0 && Math.random() < (em.p.forma!.passa ?? 0)) {
      if (!voando) quem.acertou = true;
      this.fumaca.explode(6, em.x, CHAO - 200);
      this.grita('PASSOU RETO!', em.x, CHAO - 430, 0.55, '#e8def8');
      toca('vento');
      return;
    }
    const clarao = g === quem.p.forma?.clarao;
    if (quem.divina > 0 || em.divina > 0) g = { ...g, dano: g.dano * (clarao ? 1 : quem.poder.bate) * em.poder.leva };
    const r = em.recebe(g, voando ? { lado: voando.lado, vx: 0 } : quem, poupa);
    if (!voando) quem.acertou = true;
    quem.enche(g.dano * BARRA.porDanoDado * (r === 'defendido' ? BARRA.naDefesa : 1));
    const alvo = this.bonecos[this.lutadoras.indexOf(em)];
    const x = voando?.x ?? em.x - quem.lado * em.p.largura * (quem.botao === 'chute' ? 0.05 : 0.5);
    const y = voando?.y ?? CHAO - (g.derruba ? 70 : quem.botao === 'chute' ? 235 : 215) - em.p.flutua - em.y + (Math.random() - 0.5) * 30;
    const sorteia = this.sorteia;

    if (r === 'defendido') {
      alvo.leva(false, true);
      this.pausa = 3;
      this.tremor = Math.max(this.tremor, 2);
      this.particulas.faisca.explode(6, x, y);
      if (Math.random() < 0.4) this.grita(sorteia(GRITOS.defesa), em.x, y - 120, 0.55, '#ffffff');
      toca('defesa');
      return;
    }
    if (quem.divina > 0 && forte) {
      this.enfeite?.golpe?.(x, y);
      const { balde } = quem.p.forma!;
      // O balde nunca derruba: sobra um fiapo para o proximo golpe.
      if (balde && !clarao) this.time.delayedCall(260, () => !this.acabou && !em.fora && em.estado !== 'zonza' && this.enfeite?.balde?.(em, () => {
        if (em.vida > 1) em.vida = Math.max(1, em.vida - balde);
        this.grita(quem.p.forma!.grito ?? 'CHUÁ!', em.x, CHAO - 430, 0.6, '#8fe0ff');
      }));
    }
    this.bonecos.forEach((b) => b.frente(b !== alvo));
    if (em === this.lutadoras[1]) this.combo++;
    if (em.curaCortada) this.grita(sorteia(GRITOS.interrompida), em.x, y - 190, 0.55, '#ffffff');
    em.curaCortada = false;
    const final = r === 'final';
    if (g.cega && !final && em.vida > 0) {
      em.invertida = Math.max(em.invertida, g.cega);
      this.time.delayedCall(380, () => !this.acabou && !em.fora && this.fala(em, this.chefe && quem === this.lutadoras[1] ? this.sorteia(['QUE VERGONHA ALHEIA!', 'TONTEEI. DE VERGONHA.', 'GUARDA ISSO, MENINO!']) : 'NÃO TÔ VENDO NADA!', 1100));
    }
    alvo.leva(forte || final, false);
    this.pausa = final ? 14 : g.pausa;
    this.tremor = Math.max(this.tremor, final ? 26 : forte ? IMPACTO.tremorForte : IMPACTO.tremorFraco);
    if (forte || final) this.zoom = final ? 0.12 : IMPACTO.zoomForte;
    if (forte || final) {
      this.torto = IMPACTO.torto * (voando?.lado ?? quem.lado);
      this.tranco = IMPACTO.tranco * (voando?.lado ?? quem.lado);
    }
    if (!final) {
      const agora = this.time.now;
      if (em.estado === 'zonza') {
        if (estava !== 'zonza') this.narrador.viu('zonza', agora, { sempre: true, atraso: 700 });
      } else if (em.quebrou) this.narrador.viu('quebra', agora);
      else if (em === this.lutadoras[1] && this.combo >= 4) this.narrador.viu('combo', agora);
      else if (g.derruba) this.narrador.viu('rasteira', agora);
      else if (forte) this.narrador.viu('forte', agora);
    }
    this.animo = forte ? 1 : Math.max(this.animo, 0.35);
    // No ultimo golpe a estrela vai para tras das duas: a camera lenta e para ver a cara dela.
    this.estoura(x, y, final ? 2.3 : forte ? 1.2 : 0.8, final ? 9 : 11);
    this.particulas.faisca.explode(forte ? 14 : 7, x, y);
    this.particulas[em.p.material].explode(forte ? 12 : 5, x, y);
    const gotas = (final ? SANGUE.final : forte ? SANGUE.forte : 0) + (SANGUE.forte ? (g.sangra ?? 0) : 0);
    if (gotas) this.particulas.sangue.explode(gotas, x, y);
    if (em.quebrou) {
      this.particulas.faisca.explode(22, x, CHAO - 210);
      this.grita('CRAC! QUEBROU A DEFESA!', em.x, CHAO - 440, 0.62, '#8fe0ff');
      toca('quebra');
    } else if (forte || Math.random() < 0.45) this.grita(sorteia(forte ? GRITOS.forte : GRITOS.fraco), x, y - 105, forte ? 1 : 0.65, '#ffd23f');
    toca(final ? 'final' : forte ? 'pancada' : 'soco');
    navigator.vibrate?.(final ? 120 : forte ? 35 : 12);
    if (g.derruba && !final) {
      this.particulas.poeira.explode(8, em.x, CHAO - 6);
      if (Math.random() < 0.6) this.time.delayedCall(320, () => !this.acabou && this.fala(quem, quem.p.falaDaRasteira, 1100));
    }
    if (this.chefe && quem === this.lutadoras[1] && forte) this.particulas.glitter.explode(18, quem.x, CHAO - 330); // cada golpe dele e um numero
    if (forte || final) this.fundo.esbarra(em.x);
    if (final) this.termina(quem);
    else if (forte) this.tirada(quem, em);
  }

  /** Quem tem `tiradas` comenta o golpe de vez em quando, e a outra responde. */
  private tirada(quem: Lutadora, em: Lutadora, chance = 0.4) {
    const agora = this.time.now;
    const [l, outra] = em.p.tiradas ? [em, quem] : [quem, em];
    const lista = l.p.tiradas?.[l === em ? 'leva' : 'acerta'];
    if (!lista || agora < this.proximaTirada || Math.random() > chance) return;
    this.proximaTirada = agora + 6000;
    const [ela, resposta, denovo] = lista[Math.floor(Math.random() * lista.length)];
    this.time.delayedCall(260, () => {
      if (this.acabou) return;
      this.fala(l, ela, 1350);
      if (ela.includes('PIIII')) toca('pii');
      const bicho = l.p.tiradas?.bichinho;
      if (bicho && ela.endsWith('...') && this.textures.exists(chaveDe(bicho))) this.tapaOlhos(l, chaveDe(bicho));
    });
    if (denovo) this.time.delayedCall(3150, () => !this.acabou && this.fala(l, denovo, 1300));
    if (resposta) this.time.delayedCall(1800, () => !this.acabou && this.fala(outra, resposta, 1300));
  }

  /** O bichinho do ombro pula na frente dela com as patinhas nos olhos. */
  private tapaOlhos(l: Lutadora, chave: string) {
    const img = this.add.image(l.x - l.lado * 105, CHAO - 300, chave).setDepth(16).setFlipX(l.lado < 0);
    const k = 120 / img.height;
    this.tweens.add({ targets: img.setScale(0), scale: k, y: CHAO - 340, duration: 200, ease: 'Back.Out' });
    this.tweens.add({ targets: img, scale: 0, delay: 1800, duration: 160, onComplete: () => img.destroy() });
  }

  private termina(quem: Lutadora) {
    this.acabou = true;
    // O ultimo golpe: o som some, a camera fecha em quem perdeu, e tudo volta de uma vez.
    const dura = this.valeALuta(quem) ? IMPACTO.duracaoDecide : IMPACTO.duracaoFinal;
    this.lento = dura;
    this.derrotada = this.lutadoras.find((l) => l !== quem)!;
    this.time.delayedCall(170, () => silencia((dura - 350) / 1000));
    this.time.delayedCall(dura - 160, () => toca('grave'));
    this.narrador.viu('fim', this.time.now, { sempre: true, atraso: dura + 150 });
    this.time.delayedCall(dura + 700, () => this.vence(quem));
  }

  /** Mancha em degraus que se espalha debaixo de quem perdeu. */
  private derrama(x: number) {
    const largura = { v: 0 };
    this.tweens.add({ targets: largura, v: 1, duration: 1400, ease: 'Cubic.Out', onUpdate: () => {
      this.poca.clear();
      for (const [i, w] of [90, 150, 176, 150, 84].entries()) this.poca.fillStyle(i === 1 ? 0xb01530 : 0x8e0a20).fillRect(Math.round(x - w * largura.v), i * 7, Math.round(w * 2 * largura.v), 7);
    } });
  }

  private caiu(l: Lutadora) {
    if (l.vida <= 0 && this.acabou && SANGUE.poca) this.derrama(l.x);
    this.tremor = Math.max(this.tremor, 14);
    this.animo = 1;
    this.particulas.poeira.explode(14, l.x, CHAO - 6);
    toca('queda');
    this.fundo.esbarra(l.x);
  }

  private estoura(x: number, y: number, tam: number, camada: number) {
    const e = this.estouros.shift()!;
    this.estouros.push(e);
    this.tweens.killTweensOf(e);
    e.setPosition(x, y).setDepth(camada).setVisible(true).setAlpha(1).setScale(tam * 0.55).setRotation(Math.random() * 6);
    this.tweens.add({ targets: e, scale: tam, duration: 70, ease: 'Back.Out' });
    this.tweens.add({ targets: e, scale: tam * 0.7, alpha: 0, delay: 90, duration: 110, onComplete: () => e.setVisible(false) });
  }

  private grita(s: string, x: number, y: number, tam: number, cor: string) {
    const t = this.gritos.shift()!;
    this.gritos.push(t);
    this.tweens.killTweensOf(t);
    // Nunca em cima do rosto de quem e alta: vai para o lado.
    const metade = (s.length * 40 * tam) / 2;
    const rosto = this.lutadoras.find((l) => this.alta(l) && !l.fora && Math.abs(x - l.x) < 170 + metade && y < CHAO - l.y - l.p.altura + 190);
    if (rosto) x = rosto.x + (Math.abs(x - rosto.x) > 40 ? Math.sign(x - rosto.x) : rosto.x > 0 ? -1 : 1) * (190 + metade);
    const meia = this.scale.width / 2 - 40 - (s.length * 40 * tam) / 2;
    t.setText(s).setColor(cor).setPosition(Math.max(-meia, Math.min(meia, x)), Math.max(150, y)).setAlpha(1).setVisible(true).setScale(tam * 0.3).setRotation((Math.random() - 0.5) * 0.35);
    this.tweens.add({ targets: t, scale: tam, duration: 110, ease: 'Back.Out' });
    this.tweens.add({ targets: t, y: '-=50', alpha: 0, delay: 380, duration: 220, onComplete: () => t.setVisible(false) });
  }

  private camera(ms: number) {
    const k = ms / PASSO;
    this.tremor *= 0.86 ** k;
    if (this.lento <= 0) this.zoom *= 0.85 ** k;
    this.animo *= 0.96 ** k;
    const cam = this.cameras.main;
    const s = () => (Math.random() - 0.5) * 2 * (this.tremor > 0.4 ? this.tremor : 0);
    const meio = (this.lutadoras[0].x + this.lutadoras[1].x) / 2;
    const w = this.scale.width;
    // Com a de dois metros em cena, a camera abre e desce o chao: a cabeca dela fica livre das barras.
    const alta = this.lutadoras.some((l) => this.alta(l));
    const base = alta ? Math.max(0.92, w / (BOTECO.largura - 30)) : 1;
    // Encostadas na parede, a camera acompanha um pouco, sem mostrar o fim do cenario.
    const longe = Math.abs(this.lutadoras[0].x - this.lutadoras[1].x);
    const quer = this.entrada || this.acabou ? 0 : (alta ? 0.04 : IMPACTO.chegaPerto) * Math.min(1, Math.max(0, (640 - longe) / 380));
    this.perto += (quer - this.perto) * (1 - 0.965 ** k);
    // Golpe forte entorta um pouco e volta; combo grande segura a inclinacao.
    const segura = this.combo >= 4 && !this.acabou ? IMPACTO.torto * this.lutadoras[0].lado : 0;
    this.torto += (segura - this.torto) * (1 - 0.9 ** k);
    this.tranco *= 0.84 ** k;
    const z = this.zoom + this.perto + Math.abs(this.torto) * 2.4; // o zoom a mais esconde os cantos da tela torta
    const folga = Math.max(0, (BOTECO.largura - w / (base * (1 + z))) / 2 - (alta ? 10 : 30));
    const alvo = Math.max(-folga, Math.min(folga, meio * 0.36));
    this.olhar += (alvo - this.olhar) * (1 - 0.86 ** k);
    const foco = Math.max(-folga, Math.min(folga, this.olhar));
    cam.setZoom(base * (1 + z));
    cam.setRotation(this.torto);
    cam.setScroll(-w / 2 + foco + this.tranco + s(), Math.min(18, Math.max(-18, s())) + z * 300 - (alta ? 26 : 0));
    this.fundo.passo(this.animo, k, foco);
    this.viagens?.passo(this.animo, k, foco);
    this.close(ms, w, s);
  }

  /** Na conversa a camera chega em quem fala, sem perder a outra de vista; a voz abre o quadro. Na volta, desliza ate a da luta. */
  private dentro = { v: 0, x: 0, y: 360, z: 1 };
  private close(ms: number, w: number, s: () => number) {
    const d = this.dentro;
    const c: { quem: number } | null = this.conversa ?? this.focoDaEntrada();
    const cai = this.lento > 0 ? this.derrotada : null;
    const fecha = this.mergulho?.l ?? cai;
    const puxa = 1 - (this.mergulho ? 0.82 : cai ? 0.93 : 0.9) ** (ms / PASSO);
    d.v += ((c || fecha ? 1 : 0) - d.v) * puxa;
    if (!c && !fecha && d.v < 0.01) return;
    if (fecha) {
      const z = this.mergulho ? 2 : IMPACTO.closeFinal;
      const folga = Math.max(0, (BOTECO.largura - w / z) / 2 - 30);
      const y = CHAO - fecha.p.flutua - fecha.y - fecha.p.altura * (this.mergulho ? 0.72 : 0.5);
      d.x += (Math.max(-folga, Math.min(folga, fecha.x)) - d.x) * puxa;
      d.y += (Math.max(364 / z, Math.min(724 - 360 / z, y)) - d.y) * puxa;
      d.z += (z - d.z) * puxa;
    } else if (c) {
      const l = this.lutadoras[Math.max(0, c.quem)];
      const so = this.lutadoras[1].x > 2000;
      const z = c.quem === -2 ? 1.34 : c.quem < 0 ? 1.06 : so ? 1.55 : 1.34;
      const rosto = CHAO - l.p.flutua - l.p.altura * 0.84;
      const folga = Math.max(0, (BOTECO.largura - w / z) / 2 - 30);
      const x = c.quem === -2 ? 330 - (this.entrada / APRESENTA.eu) * 420 : c.quem < 0 ? 0 : so ? l.x + 70 : l.x * 0.5;
      const y = c.quem < 0 ? 372 : Math.max(364 / z, rosto + 118 / z);
      d.x += (Math.max(-folga, Math.min(folga, x)) - d.x) * puxa;
      d.y += (y - d.y) * puxa;
      d.z += (z - d.z) * puxa;
    }
    const cam = this.cameras.main;
    cam.setZoom(cam.zoom + (d.z - cam.zoom) * d.v);
    const [sx, sy] = [cam.scrollX, cam.scrollY];
    cam.setScroll(sx + (d.x - w / 2 + s() - sx) * d.v, sy + (d.y - 360 - sy) * d.v);
  }
}

export const larguraDaTela = (w: number, h: number) =>
  Math.round(Math.max(TELA.larguraMin, Math.min(TELA.larguraMax, (TELA.altura * w) / Math.max(1, h))));
