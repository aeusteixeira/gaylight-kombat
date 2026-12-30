import type { GameObjects, Scene } from 'phaser';
import { CHAO, PAREDE } from '../config/ajustes';
import type { Especial, Golpe } from '../config/personagens';
import { imagemDoEfeito, peca } from '../arte/folhas';
import type { Lutadora } from './lutadora';

type Imagem = GameObjects.Image;
interface Voo { de: Lutadora; em: Lutadora; g: Golpe; img: Imagem; id: string; x: number; antes: number; lado: 1 | -1; v: number; y: number; t: number; fim: number; gira: number; tamanho: number; dura: number; fumaca: boolean; pula: number; acertou: boolean; bicho?: { gruda: number; arranha: number; grito: string[] }; preso: number }
interface Raiz { de: Lutadora; em: Lutadora; e: Especial; img: Imagem; id: string; t: number; pegou: boolean; fim: number; mata?: Puxada }
/** A viagem por baixo da terra: `t` conta desde que a raiz fechou. */
interface Puxada { t: number; de: number; ate: number; buraco: Imagem; monte: Imagem; tatu: Imagem }
interface Colo { de: Lutadora; img: Imagem; bracos: Imagem; t: number; fim: number; bate: number; x: number }
interface Nuvem { de: Lutadora; bolas: Imagem[]; id: string; t: number; fim: number }

export interface Avisos {
  acerta: (de: Lutadora, em: Lutadora, g: Golpe, x: number, y: number, lado: 1 | -1) => void;
  rastro: (x: number, y: number) => void;
  arranha: (em: Lutadora, dano: number, grito?: string[]) => void;
  prendeu: (de: Lutadora, em: Lutadora, e: Especial & { tipo: 'prisao' }) => void;
  terra: (x: number, forte: boolean) => void;
  cuspiu: (de: Lutadora, em: Lutadora, e: Especial & { tipo: 'prisao' }) => void;
  escapou: (em: Lutadora, gritos: string[]) => void;
}

const BROTA = 26; // quadros entre a terra mexer e o cipo fechar: e o tempo de pular
const SOME = 16;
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
      const x = de.x + de.lado * 150;
      this.voos.push({ de, em, g: e.golpe, img: this.nova(id, `${e.efeito}1`, 18), id: `${id}/${e.efeito}`, x, antes: x, lado: de.lado, v: e.velocidade, y: CHAO - (e.altura ?? 262), t: 0, fim: 0, gira: e.gira ?? 0, tamanho: e.tamanho ?? 1, dura: e.dura ?? Infinity, fumaca: !!e.fumaca, pula: e.pula ?? 0, acertou: false, bicho: e.bicho, preso: 0 });
    } else if (e.tipo === 'cura') {
      de.cura = { resta: e.duracao, porQuadro: e.cura / e.duracao };
      const urso = e.abraco && peca(this.cena, 'abraco', 0);
      if (urso) this.colos.push({ de, t: 0, fim: 0, bate: 0, x: de.x, img: this.cena.add.image(0, 0, ...urso).setOrigin(0.5, 1).setDepth(8).setVisible(false), bracos: this.cena.add.image(0, 0, ...peca(this.cena, 'abraco', 4)!).setOrigin(0.5, 1).setDepth(12).setVisible(false) });
      else this.nuvens.push({ de, id: `${id}/${e.efeito}`, t: 0, fim: 0, bolas: [0, 1, 2, 3, 4, 5].map(() => this.nova(id, `${e.efeito}1`, 13)) });
    } else {
      this.raizes.push({ de, em, e, id: `${id}/${e.efeito}`, t: 0, fim: 0, pegou: false, img: this.nova(id, `${e.efeito}1`, 19).setOrigin(0.5, 1) });
    }
  }

  /** Tudo que esta solto se desfaz sem acertar ninguem. */
  dissolve() {
    for (const o of [...this.voos, ...this.raizes, ...this.nuvens, ...this.colos]) o.fim ||= 1;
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
    const m = this.raizes.find((r) => r.em === l && r.mata && !r.fim)?.mata;
    if (!m || m.t >= CAI) return null;
    if (m.t < PUXAO.afunda) return { some: false, baixo: (m.t / PUXAO.afunda) ** 2 * l.p.altura * 1.1, alto: 0, giro: 0 };
    if (m.t < SAI) return { some: true, baixo: 0, alto: 0, giro: 0 };
    const p = (m.t - SAI) / PUXAO.voa;
    return { some: false, baixo: 0, alto: Math.sin(Math.min(1, p) * Math.PI) * 210, giro: Math.PI * (p < 0.55 ? 1 : 1 + (p - 0.55) / 0.45) };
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
    return this.raizes.some((r) => r.em === l && !r.pegou && !r.fim) ? 'raiz' : this.voos.some((v) => v.em === l && !v.fim) ? 'voo' : null;
  }

  passo() {
    for (const v of this.voos) {
      v.t++;
      v.antes = v.x;
      if (v.fim) {
        v.fim++;
        v.x += v.lado * 2;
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
      v.x += v.lado * v.v;
      if (v.fumaca && v.t % 3 === 0) this.avisa.rastro(v.x - v.lado * 110, v.y + (Math.random() - 0.5) * 70);
      if (!v.acertou && !v.em.fora && Math.abs(v.em.x - v.x) < v.em.p.largura + 40) {
        v.acertou = true;
        v.fim = 1;
        v.img.setDepth(9); // passa por ela e se desfaz atras: a careta aparece
        this.avisa.acerta(v.de, v.em, v.g, v.em.x - v.lado * v.em.p.largura * 0.4, v.y, v.lado);
        if (v.bicho && v.em.estado === 'apanha' && v.em.prende(v.bicho.gruda)) {
          v.fim = 0;
          v.preso = v.bicho.gruda;
          v.img.setDepth(19);
          this.avisa.arranha(v.em, 0, v.bicho.grito);
        }
      } else if (Math.abs(v.x) > PAREDE + 260 || v.t >= v.dura || v.t > 240) v.fim = 1;
    }
    for (const r of this.raizes) {
      r.t++;
      if (r.fim) r.fim++;
      else if (r.pegou) {
        if (r.mata) this.passoPuxada(r, r.mata);
        if (r.em.estado !== 'presa') r.fim = 1; // apanhou ou o tempo acabou: solta
      } else if (r.t === BROTA) {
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
    this.voos = this.varre(this.voos, (v) => v.img.destroy());
    this.raizes = this.varre(this.raizes, (r) => [r.img, r.mata?.buraco, r.mata?.monte, r.mata?.tatu].forEach((o) => o?.destroy()));
    this.nuvens = this.varre(this.nuvens, (n) => n.bolas.forEach((b) => b.destroy()));
  }

  private varre<T extends { fim: number }>(lista: T[], apaga: (o: T) => void) {
    return lista.filter((o) => o.fim <= SOME || (apaga(o), false));
  }

  desenha(a: number) {
    const parte = (id: string) => id.split('/') as [string, string];
    for (const v of this.voos) {
      const [id, nome] = parte(v.id);
      const some = v.fim / SOME;
      this.poe(v.img, id, `${nome}${v.fim ? 4 : v.preso ? 3 : v.bicho ? 1 + (Math.floor(v.t / 6) % 2) : v.t < 5 ? 1 : v.pula ? 2 + (Math.floor(v.t / 7) % 2) : v.t < 10 || v.gira ? 2 : 3}`);
      const cresce = (Math.min(1, 0.45 + v.t * 0.06) + some * 0.35) * v.tamanho;
      v.img.setPosition(v.antes + (v.x - v.antes) * a, v.y + Math.sin(v.t * (v.preso ? 1.4 : 0.35)) * (v.bicho && !v.preso ? 9 : 5) - (v.fim ? 0 : Math.abs(Math.sin(v.t * 0.2)) * v.pula)).setScale(v.lado * cresce, cresce).setAlpha(1 - some).setVisible(true);
      v.img.setRotation(v.fim ? 0 : (v.t + a) * v.gira * Math.PI * 2 * v.lado);
    }
    for (const c of this.colos) this.desenhaColo(c);
    for (const r of this.raizes) {
      if (r.mata) {
        this.desenhaPuxada(r, r.mata, a);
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
