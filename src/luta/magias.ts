import type { GameObjects, Scene } from 'phaser';
import { CHAO, LOTADA, PAREDE } from '../config/ajustes';
import type { Especial, Golpe } from '../config/personagens';
import { imagemDoEfeito, peca, susto } from '../arte/folhas';
import type { Lutadora } from './lutadora';

type Imagem = GameObjects.Image;
interface Rato { img: Imagem; casa: number; atras: number; y: number; alto: number; fase: number }
interface Voo { vento?: true; bando?: Rato[]; origem: number; de: Lutadora; em: Lutadora; g: Golpe; img: Imagem; id: string; x: number; antes: number; lado: 1 | -1; v: number; y: number; t: number; fim: number; gira: number; tamanho: number; dura: number; fumaca: boolean; pula: number; acertou: boolean; bicho?: { gruda: number; arranha: number; grito: string[] }; preso: number; quica: number; quadro?: number; tabelou?: boolean; eco?: boolean; laco?: number; volta?: number; corpo?: boolean; corda?: GameObjects.Graphics }
/** Parede: `cai` conta desde que ele derrubou. `lados`: de que lado dela cada uma esta; so pulando se troca. */
interface Parede { de: Lutadora; em: Lutadora; g: Golpe; img: Imagem; id: string; x: number; lado: 1 | -1; t: number; dura: number; aguenta: number; treme: number; cai: number; caida: boolean; fim: number; lados: Map<Lutadora, number> }
interface Raiz { x?: number; de: Lutadora; em: Lutadora; e: Especial; img: Imagem; id: string; t: number; pegou: boolean; fim: number; mata?: Puxada; cadeira?: { de: number } }
/** A viagem por baixo da terra: `t` conta desde que a raiz fechou. */
interface Puxada { t: number; de: number; ate: number; buraco: Imagem; monte: Imagem; tatu: Imagem }
interface Colo { de: Lutadora; img: Imagem; bracos: Imagem; t: number; fim: number; bate: number; x: number }
interface Nuvem { de: Lutadora; bolas: Imagem[]; id: string; t: number; fim: number }

export interface Avisos {
  acerta: (de: Lutadora, em: Lutadora, g: Golpe, x: number, y: number, lado: 1 | -1, tabelou?: boolean) => void;
  rastro: (x: number, y: number, brilho?: boolean) => void;
  tabela: (x: number, y: number) => void;
  arranha: (em: Lutadora, dano: number, grito?: string[]) => void;
  prendeu: (de: Lutadora, em: Lutadora, e: Especial & { tipo: 'prisao' }) => void;
  terra: (x: number, forte: boolean) => void;
  selecionou: (em: Lutadora) => void;
  parede: (x: number, como: 'sobe' | 'segura' | 'racha' | 'quebra' | 'empurra' | 'caiu') => void;
  cuspiu: (de: Lutadora, em: Lutadora, e: Especial & { tipo: 'prisao' }) => void;
  /** Agenda lotada: `n` conta os carimbos. */
  lota: (de: Lutadora, em: Lutadora, e: Especial & { tipo: 'prisao' }, que: 'caiu' | 'carimba' | 'fecha' | 'cospe', n?: number) => void;
  escapou: (em: Lutadora, gritos: string[]) => void;
  enrolou: (de: Lutadora) => void;
}

/** A rataiada, de frente para tras: casa do primeiro passo em pecas/ratos.png, quanto vem atras, altura no chao (positivo: na frente das lutadoras) e tamanho. */
const RATAIADA: [casa: number, atras: number, y: number, alto: number][] = [
  [0, 0, 26, 150], [5, 70, -20, 128], [2, 130, 34, 158], [12, 190, -14, 150], [7, 250, 22, 160], [0, 300, -24, 120], [10, 350, 30, 180],
  [2, 420, -18, 128], [5, 470, 36, 162], [14, 540, 12, 170], [12, 600, -22, 140], [0, 650, 32, 150], [15, 800, 24, 280], [7, 960, -16, 130], [5, 1010, 34, 140],
];
const PULA_RATO = 45; // altura a partir da qual a rataiada passa por baixo

/** Da parede, em quadros e pixels: quanto demora para subir e para tombar, o quanto e alta e grossa. */
const PAREDE_DELE = { sobe: 16, tomba: 13, alto: 300, meia: 44, fina: 0.64, some: 30 };
const BROTA = 26; // quadros entre a terra mexer e o cipo fechar: e o tempo de pular
const SOME = 16;
const CAIU = 17; // quadros que a agenda gigante leva para chegar no chao
/** Tempos do puxao, em quadros: afunda, viaja, voa. Depois fica tonta com o tatu na cabeca. */
const PUXAO = { afunda: 16, viaja: 36, voa: 28 };
const SAI = PUXAO.afunda + PUXAO.viaja;
const CAI = SAI + PUXAO.voa;
const TAPA = 30; // quadros do urso batendo

/** Golpes que vivem fora do corpo: o que voa, o que brota do chao e a nuvem em volta. */
export class Magias {
  private voos: Voo[] = [];
  private raizes: Raiz[] = [];
  private nuvens: Nuvem[] = [];
  private colos: Colo[] = [];
  private paredes: Parede[] = [];

  constructor(private cena: Scene, private avisa: Avisos) {}

  private poe(img: Imagem, id: string, nome: string) {
    const [textura, quadro] = imagemDoEfeito(this.cena, id, nome);
    if (img.frame.name !== quadro || img.texture.key !== textura) img.setTexture(textura, quadro);
  }

  private nova(id: string, nome: string, camada: number) {
    const [textura, quadro] = imagemDoEfeito(this.cena, id, nome);
    return this.cena.add.image(0, 0, textura, quadro).setDepth(camada).setVisible(false);
  }

  solta(e: Especial, de: Lutadora, em: Lutadora) {
    const { id } = de.p;
    if (e.tipo === 'projetil') {
      if (e.come) de.vida = Math.min(de.p.vida, de.vida + e.come);
      for (let i = 0; i < (e.leque ?? 1); i++) {
      const x = de.x + (e.bando ? de.lado * 40 : de.lado * (150 - i * 95));
      this.voos.push({ de, em, g: e.golpe, img: this.nova(id, `${e.efeito}1`, 18), id: `${id}/${e.efeito}`, x, antes: x, lado: de.lado, v: e.velocidade, y: CHAO - (e.altura ?? 262) + (i % 2 ? 34 : i * -17), t: 0, fim: 0, gira: e.gira ?? 0, tamanho: e.tamanho ?? 1, dura: e.dura ?? Infinity, fumaca: !!e.fumaca, pula: e.pula ?? 0, acertou: false, bicho: e.bicho, preso: 0, quica: e.quica ?? 0, eco: !!(e.quica || e.leque), laco: e.laco, volta: e.volta, corpo: !!e.corpo, corda: e.laco ? this.cena.add.graphics().setDepth(17) : undefined, quadro: e.leque ? 1 + (i % 4) : undefined,
        vento: e.vento && peca(this.cena, 'papa', 0) ? true : undefined, origem: de.x, bando: e.bando && peca(this.cena, 'ratos', 0) ? RATAIADA.map(([casa, atras, y, alto], n) => ({ casa, atras, y, alto, fase: n * 3, img: this.cena.add.image(0, 0, ...peca(this.cena, 'ratos', casa)!).setOrigin(0.5, 1).setDepth(y > 0 ? 16 + y / 100 : 8).setVisible(false) })) : undefined });
      }
    } else if (e.tipo === 'parede') {
      for (const p of this.paredes) if (p.de === de) p.fim ||= 1; // uma por vez
      const x = Math.max(-PAREDE + 40, Math.min(PAREDE - 40, de.x + de.lado * (de.p.largura + 92)));
      this.paredes.push({ de, em, g: e.golpe, id: `${id}/${e.efeito}`, img: this.nova(id, `${e.efeito}1`, 12).setOrigin(0.5, 1), x, lado: de.lado, t: 0, dura: e.dura, aguenta: e.aguenta, treme: 0, cai: 0, caida: false, fim: 0, lados: new Map([[de, -de.lado], [em, (em.x - de.x) * de.lado > 0 ? de.lado : -de.lado]]) });
      this.avisa.parede(x, 'sobe');
    } else if (e.tipo === 'cura') {
      de.cura = { resta: e.duracao, porQuadro: e.cura / e.duracao };
      const urso = e.abraco && peca(this.cena, 'abraco', 0);
      if (urso) this.colos.push({ de, t: 0, fim: 0, bate: 0, x: de.x, img: this.cena.add.image(0, 0, ...urso).setOrigin(0.5, 1).setDepth(8).setVisible(false), bracos: this.cena.add.image(0, 0, ...peca(this.cena, 'abraco', 4)!).setOrigin(0.5, 1).setDepth(12).setVisible(false) });
      else this.nuvens.push({ de, id: `${id}/${e.efeito}`, t: 0, fim: 0, bolas: [0, 1, 2, 3, 4, 5].map(() => this.nova(id, `${e.efeito}1`, 13)) });
    } else {
      this.raizes.push({ de, em, e, id: `${id}/${e.efeito}`, t: 0, fim: 0, pegou: false, img: this.nova(id, `${e.efeito}1`, 19).setOrigin(0.5, 1), cadeira: e.tipo === 'prisao' && e.cadeira && peca(this.cena, 'vcoisas', 5) ? { de: de.x + de.lado * 130 } : undefined });
    }
  }

  /** Tudo que esta solto se desfaz sem acertar ninguem. */
  dissolve() {
    for (const o of [...this.voos, ...this.raizes, ...this.nuvens, ...this.colos, ...this.paredes]) o.fim ||= 1;
  }

  /** A parede de pe na frente dela, dentro do alcance, antes de chegar em `outra`. */
  private naFrente(l: Lutadora, alcance: number, outra?: Lutadora) {
    return this.paredes.find((p) => {
      const d = (p.x - l.x) * l.lado;
      return !p.fim && !p.cai && l.y < PAREDE_DELE.alto * 0.5 && d > 0 && d <= alcance + 30 && !(outra && (outra.x - l.x) * l.lado < d && (outra.x - l.x) * l.lado > 0);
    });
  }

  /** Bateu e tinha parede no meio? Quem fez derruba em cima da outra; a outra so racha. */
  seguraGolpe(l: Lutadora, outra: Lutadora, alcance = l.golpe?.alcance ?? 0) {
    const p = this.naFrente(l, alcance, outra);
    if (!p) return false;
    if (p.de === l) {
      p.cai = 1;
      p.lado = l.lado;
      this.avisa.parede(p.x, 'empurra');
    } else this.racha(p, 1);
    return true;
  }

  /** O golpe que esta comecando vai so derrubar a parede dele? */
  vaiDerrubar(l: Lutadora, outra: Lutadora) {
    return this.naFrente(l, l.golpe?.alcance ?? 0, outra)?.de === l;
  }

  private racha(p: Parede, quanto: number) {
    p.aguenta -= quanto;
    p.treme = 12;
    if (p.aguenta <= 0) p.fim = 1;
    this.avisa.parede(p.x, p.fim ? 'quebra' : 'racha');
  }

  /** O que a maquina ve: a parede da outra no caminho, ou a dela pronta para derrubar. */
  paredeDe(l: Lutadora, outra: Lutadora): 'dela' | 'minha' | null {
    const p = this.naFrente(l, 260, outra);
    return !p ? null : p.de !== l ? 'dela' : Math.abs(outra.x - p.x) < 330 ? 'minha' : null;
  }

  private passoParede(p: Parede) {
    p.t++;
    if (p.treme) p.treme--;
    if (p.fim) return void p.fim++;
    if (p.cai) {
      p.cai++;
      if (p.cai === PAREDE_DELE.tomba) {
        this.avisa.parede(p.x + p.lado * PAREDE_DELE.alto * 0.5, 'caiu');
        const d = (p.em.x - p.x) * p.lado;
        // Embaixo dela na hora em que chega ao chao: so o pulo escapa.
        if (!p.em.fora && p.em.salva <= 0 && p.em.y < 70 && d > -20 && d < PAREDE_DELE.alto + p.em.p.largura * 0.6) this.avisa.acerta(p.de, p.em, p.g, p.em.x, CHAO - 150, p.lado);
      }
      if (p.cai > PAREDE_DELE.tomba + PAREDE_DELE.some) p.fim = 1;
      return;
    }
    if (p.t >= p.dura) {
      p.fim = 1;
      this.avisa.parede(p.x, 'quebra');
      return;
    }
    // Ninguem atravessa. Por cima da: quem pula muda de lado.
    for (const [l, lado] of p.lados) {
      const passou = Math.sign(l.x - p.x) || lado;
      if (l.y > PAREDE_DELE.alto * 0.36 || l.fora || Math.abs(l.x - p.x) > 260) { p.lados.set(l, passou); continue; }
      const falta = l.p.largura * 0.62 + PAREDE_DELE.meia - (l.x - p.x) * lado;
      if (falta <= 0) continue;
      l.x = Math.max(-PAREDE, Math.min(PAREDE, l.x + lado * (p.t < PAREDE_DELE.sobe ? Math.min(falta, 14) : falta)));
      if (l.vx * lado < 0) l.vx = 0;
    }
  }

  private desenhaParede(p: Parede, a: number) {
    const [id, nome] = p.id.split('/');
    const queda = p.cai ? Math.min(1, (p.cai - 1 + a) / (PAREDE_DELE.tomba - 1)) ** 2.2 : 0;
    const quebrou = p.fim && !p.cai;
    const deitou = p.cai >= PAREDE_DELE.tomba;
    this.poe(p.img, id, `${nome}${deitou ? 6 : quebrou ? 5 : p.t < 6 ? 1 : p.t < 12 ? 2 : p.aguenta < 2 ? 4 : 3}`);
    const s = (PAREDE_DELE.alto / 320) * (p.t < PAREDE_DELE.sobe ? 0.86 + 0.14 * Math.min(1, p.t / 10) : 1);
    if (deitou) {
      // No chao: o desenho deitado, com um quique curto.
      const depois = p.cai - PAREDE_DELE.tomba + a;
      const quica = Math.abs(Math.sin(depois * 0.4)) * Math.max(0, 1 - depois / 14) * 22;
      p.img.setPosition(p.x + p.lado * PAREDE_DELE.alto * 0.5, CHAO + 16 - quica).setScale(s * p.lado, s).setRotation(0).setDepth(8).setAlpha(1 - p.fim / SOME).setVisible(true);
      return;
    }
    const giro = queda * Math.PI * 0.44;
    const infla = quebrou ? 1 + p.fim * 0.02 : 1;
    // Tomba apoiada no canto: sobe o que a base entraria no chao.
    p.img.setPosition(p.x + (p.treme ? Math.sin(p.treme * 2.6) * p.treme * 0.7 : 0) + p.lado * queda * 26, CHAO + 12 - (quebrou ? 40 : 0) - Math.sin(giro) * 62)
      .setScale(s * p.lado * infla * (quebrou ? 1 : PAREDE_DELE.fina), s * infla).setRotation(p.lado * giro).setDepth(p.cai ? 19 : 12).setAlpha(1 - p.fim / SOME).setVisible(true);
  }

  /** O urso esta abracando? Entao quem bate leva o tapa dele. */
  abracada(l: Lutadora) {
    return this.colos.some((c) => c.de === l && !c.fim && !c.bate);
  }
  revida(l: Lutadora) {
    for (const c of this.colos) if (c.de === l && !c.fim) c.bate = 1;
  }

  /** Por baixo da terra ninguem alcanca. */
  soterrada(l: Lutadora) {
    return this.raizes.some((r) => r.em === l && r.mata && !r.fim && r.mata.t < CAI);
  }

  /** Como o corpo aparece enquanto a mata leva. */
  corpo(l: Lutadora) {
    if (this.raizes.some((r) => r.em === l && r.cadeira && r.pegou && !r.fim && l.estado === 'presa') && susto(this.cena, l.p.id, 2)) return { some: true, baixo: 0, alto: 0, giro: 0 };
    const m = this.raizes.find((r) => r.em === l && r.mata && !r.fim)?.mata;
    if (!m || m.t >= CAI) return null;
    if (m.t < PUXAO.afunda) return { some: false, baixo: (m.t / PUXAO.afunda) ** 2 * l.p.altura * 1.1, alto: 0, giro: 0 };
    if (m.t < SAI) return { some: true, baixo: 0, alto: 0, giro: 0 };
    const p = (m.t - SAI) / PUXAO.voa;
    return { some: false, baixo: 0, alto: Math.sin(Math.min(1, p) * Math.PI) * 210, giro: Math.PI * (p < 0.55 ? 1 : 1 + (p - 0.55) / 0.45) };
  }

  private lota = (r: Raiz) => (r.e.tipo === 'prisao' && peca(this.cena, 'papa', 0) ? r.e.lota : undefined);

  private passoLota(r: Raiz, g: Golpe) {
    const q = r.t - BROTA;
    const e = r.e as Especial & { tipo: 'prisao' };
    const n = LOTADA.carimba.indexOf(q);
    if (n >= 0) this.avisa.lota(r.de, r.em, e, 'carimba', n);
    // Presa com cara de dor; cada carimbo (que leva 4 quadros para bater) e uma pancada nova.
    r.em.sofre = q - Math.max(0, ...[...LOTADA.carimba.map((c) => c + 4), LOTADA.fecha].filter((c) => c < q)) || 1;
    if (q === LOTADA.fecha) {
      r.em.salva = LOTADA.cospe - LOTADA.fecha + 1; // dentro da agenda ninguem alcanca
      this.avisa.lota(r.de, r.em, e, 'fecha');
    }
    if (q < LOTADA.cospe) return;
    r.fim = 1;
    r.em.salva = 0;
    const lado = r.em.x >= r.de.x ? 1 : -1;
    this.avisa.acerta(r.de, r.em, g, r.em.x, CHAO - 200, lado);
    this.avisa.lota(r.de, r.em, e, 'cospe');
  }

  /** Cai fechada, abre no chao debaixo da outra, ergue as capas, fecha estufada e abre de estalo. */
  private desenhaLota(r: Raiz, a: number) {
    const t = r.t + a;
    const q = r.pegou ? t - BROTA : -1;
    const lado = r.em.x >= r.de.x ? 1 : -1;
    const some = Math.min(1, r.fim / SOME);
    const cai = Math.min(1, t / CAIU);
    const casa = r.fim && r.pegou ? 5 : q >= LOTADA.fecha ? 4 : q >= LOTADA.fecha - 9 ? 3 : t < CAIU ? 1 : 2;
    // Altura de cada desenho no jogo; a folha tem casas quadradas.
    const alto = [0, 400, 500, 520, 440, 520][casa];
    const bate = casa === 4 ? Math.max(0, 1 - (q - LOTADA.fecha) / 7) : casa === 2 ? Math.max(0, 1 - (t - CAIU) / 6) : 0;
    const treme = casa === 4 ? Math.sin(q * 1.9) * 7 * Math.min(1, (q - LOTADA.fecha) / 12) : 0;
    r.img.setTexture(...peca(this.cena, 'papa', casa)!);
    const s = alto / r.img.height;
    const x = r.fim ? (r.x ??= r.em.x) : r.em.x;
    r.img.setPosition(x + treme, CHAO + (casa === 2 || casa === 3 ? 40 : 14) - (1 - cai * cai) * 720).setDepth(casa === 1 || casa >= 4 ? 19 : 8)
      .setScale(s * (1 + bate * 0.16) * (casa === 5 ? lado : 1), s * (1 - bate * 0.2)).setRotation(casa === 1 ? (1 - cai) * -0.5 : treme * 0.004).setAlpha(1 - some).setVisible(true);
  }

  private passoPuxada(r: Raiz, m: Puxada) {
    m.t++;
    if (m.t <= PUXAO.afunda) {
      r.em.x = m.de;
      if (m.t % 5 === 0) this.avisa.terra(m.de, false);
    } else if (m.t <= SAI) {
      const p = (m.t - PUXAO.afunda) / PUXAO.viaja;
      r.em.x = m.de + (m.ate - m.de) * p * p * (3 - 2 * p);
      if (m.t % 4 === 0) this.avisa.terra(r.em.x, false);
    }
    if (m.t === SAI) {
      this.avisa.terra(m.ate, true);
      this.avisa.cuspiu(r.de, r.em, r.e as Especial & { tipo: 'prisao' });
    }
    if (m.t === CAI) this.avisa.terra(m.ate, false);
  }

  private desenhaPuxada(r: Raiz, m: Puxada, a: number) {
    const some = Math.min(1, r.fim / SOME);
    const t = m.t + a;
    const troca = (img: Imagem, casa: number) => img.setTexture(...peca(this.cena, 'puxa', casa)!);
    // A mao agarra e desce junto.
    r.img.setVisible(m.t < PUXAO.afunda && !r.fim);
    troca(r.img, 1).setPosition(m.de, CHAO + 20 + (t / PUXAO.afunda) ** 2 * 170).setScale(0.62).setAlpha(1 - Math.max(0, t / PUXAO.afunda - 0.55) * 2);
    m.buraco.setPosition(m.de, CHAO + 34).setScale(0.86, 0.7 * Math.min(1, t / 6)).setAlpha(Math.max(0, Math.min(1, (SAI + 26 - t) / 20)) * (1 - some)).setVisible(true);
    const anda = m.t >= PUXAO.afunda && m.t < SAI;
    if (anda) troca(m.monte, 3).setPosition(r.em.x, CHAO + 22).setScale(0.66 * (m.ate > m.de ? -1 : 1), 0.66 + Math.sin(t * 1.3) * 0.07).setAlpha(1);
    else if (m.t >= SAI) troca(m.monte, 4).setPosition(m.ate, CHAO + 26).setScale(0.72, 0.72 * Math.min(1.1, 0.5 + (t - SAI) * 0.12)).setAlpha(Math.max(0, 1 - (t - SAI) / 26));
    m.monte.setVisible(m.t >= PUXAO.afunda && !(r.fim && anda));
    const cabeca = CHAO - r.em.p.flutua - r.em.p.altura;
    if (m.t >= CAI && !r.fim) m.tatu.setPosition(r.em.x, cabeca + 26 + Math.sin(t * 0.55) * 4).setScale(0.36).setRotation(Math.sin(t * 0.3) * 0.12).setAlpha(1).setVisible(true);
    else if (r.fim && m.t >= CAI) { // vira bola e vai embora quicando
      const p = r.fim / SOME;
      troca(m.tatu, 6).setPosition(r.em.x + (m.ate > m.de ? 1 : -1) * p * 150, cabeca + p * p * 330).setScale(0.36).setRotation(p * 6).setAlpha(1 - p * p).setVisible(true);
    }
  }

  private desenhaColo(c: Colo) {
    const some = c.fim / SOME;
    const casa = c.bate ? 3 : c.t < 12 ? 0 : c.t < 30 ? 1 : 2;
    c.img.setTexture(...peca(this.cena, 'abraco', casa)!);
    const respira = Math.sin(c.t * 0.07) * 0.012;
    const k = (0.98 * Math.min(1, 0.55 + c.t * 0.035) + some * 0.2) * (c.bate && c.bate < 10 ? 1.08 : 1);
    // Batendo, ele se debruca para a frente: a cara e o braco saem de tras dela.
    const vai = c.bate ? Math.min(1, c.bate / 6) : 0;
    const y = CHAO + 16 - c.de.y - vai * 62;
    for (const img of [c.img, c.bracos]) img.setPosition(c.x + vai * 70 * c.de.lado, y).setScale(k * (1 - respira) * c.de.lado, k * (1 + respira)).setAlpha(1 - some);
    c.img.setVisible(true);
    c.bracos.setVisible(casa === 2 && !c.fim);
  }

  /** O cipo ainda esta brotando embaixo dela? A maquina usa isto para decidir pular. */
  ameaca(l: Lutadora) {
    return this.raizes.some((r) => r.em === l && !r.pegou && !r.fim) ? 'raiz' : this.voos.some((v) => v.em === l && !v.fim && !(v.bando && v.acertou)) ? 'voo' : null;
  }

  passo() {
    for (const p of this.paredes) this.passoParede(p);
    for (const v of this.voos) {
      v.t++;
      v.antes = v.x;
      if (v.fim) {
        v.fim++;
        v.x += v.lado * 2;
        continue;
      }
      if (v.preso > 0 && v.laco) {
        // Selecionada: vem arrastada ate a frente dele. Apanhou ou acabou o tempo, solta.
        v.preso--;
        const alvo = v.de.x + v.lado * (v.de.p.largura + v.em.p.largura + 48);
        if ((v.em.x - alvo) * v.lado > 0) v.em.x += (alvo - v.em.x) * 0.15;
        v.x = v.em.x;
        if (v.em.estado !== 'presa') v.fim = 1;
        continue;
      }
      if (v.preso > 0 && v.bicho) {
        // Grudada: vai junto com ela, arranhando, ate cansar ou a outra cair.
        v.x = v.em.x - v.lado * 34;
        v.y = CHAO - v.em.y - v.em.p.flutua - v.em.p.altura * 0.72;
        const passou = v.bicho.gruda - --v.preso;
        if (v.em.fora || v.em.vida <= 1) v.preso = 0;
        else if (passou % Math.floor(v.bicho.gruda / 4) === 0) this.avisa.arranha(v.em, v.bicho.arranha);
        if (v.preso === 0) {
          v.fim = 1;
          v.y = CHAO - 62;
        }
        continue;
      }
      if (v.volta !== undefined && (v.acertou || v.t >= v.volta)) {
        // Volta sozinho para o cabelo, venha ela de onde vier.
        const falta = v.de.x - v.x;
        if (Math.abs(falta) <= v.v + 6) {
          v.fim = SOME + 1;
          this.avisa.enrolou(v.de);
          continue;
        }
        v.x += Math.sign(falta) * v.v;
        v.y += (CHAO - v.de.y - v.de.p.flutua - v.de.p.altura * 0.9 - v.y) * 0.12;
        continue;
      }
      if (v.corpo) {
        if (v.de.estado !== 'especial' || v.t >= v.dura) {
          v.fim = SOME + 1;
          continue;
        }
        v.x = v.de.x + v.lado * 95;
      } else v.x += v.lado * v.v;
      const muro = this.paredes.find((p) => p.de === v.em && !p.fim && !p.cai && (p.x - v.antes) * v.lado >= 0 && (p.x - v.x) * v.lado <= 0);
      if (muro) { // a magia da outra morre na parede
        v.x = muro.x - v.lado * 30;
        v.fim = 1;
        if (v.corpo) v.de.trombou = true;
        this.racha(muro, 1);
        continue;
      }
      if (v.eco && v.t > 4 && v.t % 2 === 0) { // o rastro: copias dela se apagando
        const c = this.cena.add.image(v.img.x, v.img.y, v.img.texture.key, v.img.frame.name).setOrigin(v.img.originX, v.img.originY).setScale(v.img.scaleX, v.img.scaleY).setRotation(v.img.rotation).setDepth(v.img.depth - 0.1).setAlpha(0.42);
        this.cena.tweens.add({ targets: c, alpha: 0, scaleY: v.img.scaleY * 0.55, duration: 230, onComplete: () => c.destroy() });
      }
      if (v.vento && v.t % 3 === 0) this.avisa.rastro(v.x - v.lado * 40, CHAO - 40 - Math.random() * 260, true);
      if (v.bando && v.t % 4 === 0) this.avisa.terra(v.x - v.lado * Math.random() * 600, false);
      if (v.fumaca && v.t % 3 === 0) this.avisa.rastro(v.x - v.lado * 110, v.y + (Math.random() - 0.5) * 70);
      if (!v.acertou && !v.em.fora && !(v.bando && v.em.y > PULA_RATO) && (v.corpo ? Math.abs(v.em.x - v.de.x) < v.em.p.largura + v.de.p.largura + 14 /* `separa` nao deixa chegar mais perto que os dois corpos */ : Math.abs(v.em.x - v.x) < v.em.p.largura + 40)) {
        v.acertou = true;
        if (v.volta === undefined && !v.bando) v.fim = 1; // os ratos passam por cima e seguem
        if (v.corpo) v.de.trombou = true;
        v.img.setDepth(9); // passa por ela e se desfaz atras: a careta aparece
        this.avisa.acerta(v.de, v.em, v.g, v.em.x - v.lado * v.em.p.largura * 0.4, v.y, v.lado, v.tabelou);
        if (v.laco && v.em.estado === 'apanha' && v.em.prende(v.laco)) {
          v.fim = 0;
          v.preso = v.laco;
          this.avisa.selecionou(v.em);
        }
        if (v.bicho && v.em.estado === 'apanha' && v.em.prende(v.bicho.gruda)) {
          v.fim = 0;
          v.preso = v.bicho.gruda;
          v.img.setDepth(19);
          this.avisa.arranha(v.em, 0, v.bicho.grito);
        }
      } else if (v.quica > 0 && Math.abs(v.x) > PAREDE - 20 && Math.sign(v.x) === v.lado) { // bateu na tabela e volta
        v.quica--;
        v.tabelou = true;
        v.lado = -v.lado as 1 | -1;
        this.avisa.tabela(v.x, v.y);
      } else if (Math.abs(v.x) > PAREDE + (v.bando ? 1500 : 260) || v.t >= v.dura || v.t > 240) v.fim = 1;
    }
    for (const r of this.raizes) {
      r.t++;
      if (r.fim) r.fim++;
      else if (r.pegou) {
        if (r.mata) this.passoPuxada(r, r.mata);
        const lota = r.em.estado === 'presa' && this.lota(r);
        if (lota) this.passoLota(r, lota.golpe);
        if (r.em.estado !== 'presa') r.fim ||= 1; // apanhou ou o tempo acabou: solta
      } else if (r.t === CAIU && this.lota(r)) this.avisa.lota(r.de, r.em, r.e as Especial & { tipo: 'prisao' }, 'caiu');
      else if (r.t === BROTA) {
        if (r.e.tipo !== 'prisao') continue;
        if (r.em.prende(r.e.prende)) {
          r.pegou = true;
          if (r.e.tipo === 'prisao' && r.e.puxa && peca(this.cena, 'puxa', 0)) {
            const nova = (casa: number, camada: number) => this.cena.add.image(0, 0, ...peca(this.cena, 'puxa', casa)!).setOrigin(0.5, 1).setDepth(camada).setVisible(false);
            const ate = r.de.x + r.de.lado * 235;
            r.mata = { t: 0, de: r.em.x, ate: Math.abs(ate) > PAREDE ? r.de.x - r.de.lado * 235 : ate, buraco: nova(2, 9), monte: nova(3, 19), tatu: nova(5, 21) };
            r.em.salva = CAI;
          }
          this.avisa.prendeu(r.de, r.em, r.e);
        } else {
          r.fim = 1;
          if (r.e.lota && r.de.especial === r.e) r.de.t = r.e.preparo + r.e.retorno - 16; // errou: nao fica presa na pose
          this.avisa.escapou(r.em, r.e.escapou);
        }
      }
    }
    for (const n of this.nuvens) {
      n.t++;
      if (n.fim) n.fim++;
      else if (!n.de.cura) n.fim = 1;
    }
    for (const c of this.colos) {
      c.t++;
      c.x += (c.de.x - c.de.lado * 26 - c.x) * (c.t < 3 ? 1 : 0.22);
      if (c.fim) c.fim++;
      else if (c.bate) { if (++c.bate > TAPA) c.fim = 1; }
      else if (!c.de.cura || c.de.fora) c.fim = 1;
    }
    this.colos = this.varre(this.colos, (c) => { c.img.destroy(); c.bracos.destroy(); });
    this.paredes = this.varre(this.paredes, (p) => p.img.destroy());
    this.voos = this.varre(this.voos, (v) => { v.img.destroy(); v.corda?.destroy(); v.bando?.forEach((r) => r.img.destroy()); });
    this.raizes = this.varre(this.raizes, (r) => [r.img, r.mata?.buraco, r.mata?.monte, r.mata?.tatu].forEach((o) => o?.destroy()));
    this.nuvens = this.varre(this.nuvens, (n) => n.bolas.forEach((b) => b.destroy()));
  }

  private varre<T extends { fim: number }>(lista: T[], apaga: (o: T) => void) {
    return lista.filter((o) => o.fim <= SOME || (apaga(o), false));
  }

  /** A corda de luz da caneta ate o laco e, com a outra dentro, a selecao pontilhada andando e a setinha que puxa. */
  private desenhaLaco(v: Voo, a: number) {
    const g = v.corda!.clear();
    const some = 1 - v.fim / SOME;
    const { em, de } = v;
    const x = v.antes + (v.x - v.antes) * a;
    const mao = { x: de.x + v.lado * (v.preso ? 160 : 185), y: CHAO - (v.preso ? 188 : 214) - de.y };
    const [w, alto] = [em.p.largura * 2 + 60, em.p.altura + 46];
    const base = CHAO - em.y - em.p.flutua + 14;
    const ponta = v.preso ? { x: em.x - v.lado * w / 2, y: base - alto * 0.5 } : { x: x - v.lado * 70, y: v.y };
    const barriga = v.preso ? 6 : 46;
    if ((ponta.x - mao.x) * v.lado > 12) for (const [grossa, cor, alfa] of [[15, 0x150a1e, 1], [9, 0x20c8e8, 1], [3, 0xe0ffff, 1]] as const) {
      g.lineStyle(grossa, cor, alfa * some).beginPath().moveTo(mao.x, mao.y);
      for (let i = 1; i <= 12; i++) {
        const p = i / 12;
        g.lineTo(mao.x + (ponta.x - mao.x) * p, mao.y + (ponta.y - mao.y) * p + Math.sin(p * Math.PI) * barriga + Math.sin(p * 9 + v.t * 0.7) * 5 * (1 - p));
      }
      g.strokePath();
    }
    if (!v.preso) return;
    const [x0, y0] = [em.x - w / 2, base - alto];
    const traco = 18;
    const corre = (v.t * 1.6) % (traco * 2);
    const lados: [number, number, number, number, number][] = [[x0, y0, 1, 0, w], [x0 + w, y0, 0, 1, alto], [x0 + w, y0 + alto, -1, 0, w], [x0, y0 + alto, 0, -1, alto]];
    for (const [cor, larga] of [[0x150a1e, 11], [0x5ff0ff, 5]] as const) {
      g.lineStyle(larga, cor);
      for (const [lx, ly, dx, dy, tam] of lados) for (let s = corre - traco * 2; s < tam; s += traco * 2) {
        const [i, f] = [Math.max(0, s), Math.min(tam, s + traco)];
        if (f > i) g.lineBetween(lx + dx * i, ly + dy * i, lx + dx * f, ly + dy * f);
      }
    }
    for (const px of [0, 0.5, 1]) for (const py of [0, 0.5, 1]) if (px !== 0.5 || py !== 0.5) g.fillStyle(0x150a1e).fillRect(x0 + w * px - 11, y0 + alto * py - 11, 22, 22).fillStyle(0xffffff).fillRect(x0 + w * px - 7, y0 + alto * py - 7, 14, 14);
    const seta = (cor: number, k: number) => g.fillStyle(cor).fillPoints([[0, 0], [0, 17], [4, 13.6], [7, 20], [10.4, 18.4], [7.4, 12.4], [12.6, 12]].map(([px, py]) => ({ x: em.x + 26 + (px - 5) * k, y: base - alto * 0.34 + (py - 9) * k })), true);
    seta(0x150a1e, 5); seta(0xffffff, 3.7);
  }

  /** Vem deslizando pelo chao; a outra senta, se debate; quando sai, a cadeira fica aberta. */
  private desenhaCadeira(r: Raiz, de: number, a: number) {
    const { em } = r;
    const lado = em.x >= r.de.x ? 1 : -1;
    const some = r.fim / SOME;
    const sentada = r.pegou && !r.fim && susto(this.cena, em.p.id, 2);
    r.img.setTexture(...(sentada || peca(this.cena, 'vcoisas', r.pegou ? 6 : 5)!)).setAlpha(1 - some).setVisible(true).setDepth(sentada ? 11 : 9);
    if (sentada) {
      const s = em.p.altura / 410;
      const cai = Math.max(0, 1 - (r.t - BROTA) / 8);
      r.img.setPosition(em.x, CHAO + 8 - cai * 26).setScale(s * lado, s * (1 + Math.sin(r.t * 0.55) * 0.02)).setRotation(Math.sin(r.t * 0.5) * 0.05);
      return;
    }
    const p = Math.min(1, (r.t + a) / BROTA);
    r.img.setPosition(r.pegou ? em.x : de + (em.x + lado * 14 - de) * p * (2 - p), CHAO + 8).setScale(0.56 * lado, 0.56).setRotation(r.pegou ? 0 : Math.sin(r.t * 0.9) * 0.05);
  }

  /** Cada rato alterna os dois passos na sua vez e so aparece depois de passar por quem chamou. */
  private desenhaRatos(v: Voo, bando: Rato[], a: number) {
    const frente = v.antes + (v.x - v.antes) * a;
    for (const r of bando) {
      const x = frente - v.lado * r.atras;
      const passo = Math.floor((v.t + r.fase) / 5) % 2;
      const pula = Math.abs(Math.sin((v.t + a + r.fase) * 0.31)) * (r.casa === 15 ? 16 : 11);
      const casa = r.casa === 14 ? 14 : r.casa + passo; // a bola de ratos rola, os outros correm
      const nasce = Math.max(0, Math.min(1, ((x - v.origem) * v.lado + 150) / 110));
      r.img.setTexture(...peca(this.cena, 'ratos', casa)!).setPosition(x, CHAO + r.y - pula - (r.casa === 14 ? r.alto / 2 : 0)).setOrigin(0.5, r.casa === 14 ? 0.5 : 1)
        .setScale((v.lado * r.alto) / r.img.height, r.alto / r.img.height).setAlpha(nasce * (1 - Math.min(1, v.fim / SOME))).setVisible(nasce > 0);
      if (r.casa === 14) r.img.setRotation((v.t + a) * 0.2 * v.lado);
    }
  }

  desenha(a: number) {
    const parte = (id: string) => id.split('/') as [string, string];
    for (const v of this.voos) {
      const [id, nome] = parte(v.id);
      const some = v.fim / SOME;
      this.poe(v.img, id, `${nome}${v.quadro ? v.quadro : v.fim ? 4 : v.preso ? 3 : v.bicho ? 1 + (Math.floor(v.t / 6) % 2) : v.t < 5 ? 1 : v.pula ? 2 + (Math.floor(v.t / 7) % 2) : v.t < 10 || v.gira ? 2 : 3}`);
      if (v.corda) this.desenhaLaco(v, a);
      const cresce = (Math.min(1, 0.45 + v.t * 0.06) + some * 0.35) * v.tamanho;
      v.img.setPosition(v.antes + (v.x - v.antes) * a, v.y + Math.sin(v.t * (v.preso ? 1.4 : 0.35)) * (v.bicho && !v.preso ? 9 : 5) - (v.fim ? 0 : Math.abs(Math.sin(v.t * 0.2)) * v.pula)).setScale(v.lado * cresce, cresce).setAlpha(1 - some).setVisible(true);
      if (v.vento) {
        v.img.setTexture(...peca(this.cena, 'papa', v.fim ? 7 : 6 + (Math.floor(v.t / 5) % 2))!);
        const s = ((250 + Math.min(1, v.t / 8) * 130) / v.img.height) * (1 + some * 0.25);
        v.img.setPosition(v.antes + (v.x - v.antes) * a, CHAO + 8 - (v.img.height * s) / 2).setScale(v.lado * s, s).setRotation(0);
        continue;
      }
      if ((v.laco && v.preso) || v.corpo || v.bando) v.img.setVisible(false);
      if (v.bando) this.desenhaRatos(v, v.bando, a);
      v.img.setRotation(v.fim ? 0 : (v.t + a) * v.gira * Math.PI * 2 * v.lado);
    }
    for (const p of this.paredes) this.desenhaParede(p, a);
    for (const c of this.colos) this.desenhaColo(c);
    for (const r of this.raizes) {
      if (r.mata) {
        this.desenhaPuxada(r, r.mata, a);
        continue;
      }
      if (this.lota(r)) {
        this.desenhaLota(r, a);
        continue;
      }
      if (r.cadeira) {
        this.desenhaCadeira(r, r.cadeira.de, a);
        continue;
      }
      if (r.e.tipo === 'prisao' && r.e.puxa && !r.fim) {
        const mao = peca(this.cena, 'puxa', 0);
        if (mao) {
          const sobe = Math.min(1, (r.t + a) / BROTA);
          r.img.setTexture(...mao).setPosition(r.em.x, CHAO + 20 + (1 - sobe) * 60).setScale(0.62, 0.62 * (0.25 + 0.75 * sobe)).setVisible(true);
          continue;
        }
      }
      const [id, nome] = parte(r.id);
      const some = Math.min(1, r.fim / SOME);
      const q = r.fim ? 4 : r.pegou ? 3 : r.t < BROTA * 0.6 ? 1 : 2;
      this.poe(r.img, id, `${nome}${q}`);
      const aperta = r.pegou && !r.fim ? Math.sin(r.t * 0.5) * 0.025 : 0;
      const sobe = r.pegou || r.fim ? 1 : 0.55 + 0.45 * Math.min(1, (r.t + a) / (BROTA * 0.6));
      const tam = r.e.tipo === 'prisao' ? r.e.tamanho : 1;
      r.img.setPosition(r.em.x, CHAO + 14).setScale(tam * (1 + aperta), tam * (sobe - aperta) * (1 - some * 0.5)).setAlpha(1 - some).setVisible(true);
    }
    for (const n of this.nuvens) {
      const [id, nome] = parte(n.id);
      const entra = Math.min(1, n.t / 18);
      const some = n.fim / SOME;
      n.bolas.forEach((b, i) => {
        const volta = n.t * 0.035 + (i / n.bolas.length) * Math.PI * 2;
        const frente = Math.sin(volta) > 0;
        this.poe(b, id, `${nome}${n.fim ? 4 : 2 + (i % 2)}`);
        const tam = (0.42 + 0.1 * Math.sin(n.t * 0.07 + i * 2)) * entra + some * 0.3;
        // Metade passa por tras do corpo; na frente fica baixa e clara, para nunca tapar o rosto.
        const y = CHAO - n.de.y - (frente ? 70 : 190) - (i % 3) * 36 - Math.sin(n.t * 0.05 + i) * 10;
        b.setPosition(n.de.x + Math.cos(volta) * (125 + some * 90), y);
        b.setDepth(frente ? 14 : 9).setScale(tam * (i % 2 ? -1 : 1), tam).setAlpha((frente ? 0.72 : 0.85) * (1 - some)).setVisible(true);
      });
    }
  }
}
