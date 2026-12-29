import type { GameObjects, Scene } from 'phaser';
import { CHAO, PAREDE } from '../config/ajustes';
import type { Especial, Golpe } from '../config/personagens';
import { imagemDoEfeito } from '../arte/folhas';
import type { Lutadora } from './lutadora';

type Imagem = GameObjects.Image;
interface Voo { de: Lutadora; em: Lutadora; g: Golpe; img: Imagem; id: string; x: number; antes: number; lado: 1 | -1; v: number; y: number; t: number; fim: number; gira: number; tamanho: number; dura: number; fumaca: boolean; pula: number; acertou: boolean; bicho?: { gruda: number; arranha: number; grito: string[] }; preso: number }
interface Raiz { de: Lutadora; em: Lutadora; e: Especial; img: Imagem; id: string; t: number; pegou: boolean; fim: number }
interface Nuvem { de: Lutadora; bolas: Imagem[]; id: string; t: number; fim: number }

export interface Avisos {
  acerta: (de: Lutadora, em: Lutadora, g: Golpe, x: number, y: number, lado: 1 | -1) => void;
  rastro: (x: number, y: number) => void;
  arranha: (em: Lutadora, dano: number, grito?: string[]) => void;
  prendeu: (de: Lutadora, em: Lutadora, e: Especial & { tipo: 'prisao' }) => void;
  escapou: (em: Lutadora, gritos: string[]) => void;
}

const BROTA = 26; // quadros entre a terra mexer e o cipo fechar: e o tempo de pular
const SOME = 16;

/** Golpes que vivem fora do corpo: o que voa, o que brota do chao e a nuvem em volta. */
export class Magias {
  private voos: Voo[] = [];
  private raizes: Raiz[] = [];
  private nuvens: Nuvem[] = [];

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
      this.nuvens.push({ de, id: `${id}/${e.efeito}`, t: 0, fim: 0, bolas: [0, 1, 2, 3, 4, 5].map(() => this.nova(id, `${e.efeito}1`, 13)) });
    } else {
      this.raizes.push({ de, em, e, id: `${id}/${e.efeito}`, t: 0, fim: 0, pegou: false, img: this.nova(id, `${e.efeito}1`, 19).setOrigin(0.5, 1) });
    }
  }

  /** Tudo que esta solto se desfaz sem acertar ninguem. */
  dissolve() {
    for (const o of [...this.voos, ...this.raizes, ...this.nuvens]) o.fim ||= 1;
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
        if (r.em.estado !== 'presa') r.fim = 1; // apanhou ou o tempo acabou: solta
      } else if (r.t === BROTA) {
        if (r.e.tipo !== 'prisao') continue;
        if (r.em.prende(r.e.prende)) {
          r.pegou = true;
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
    this.voos = this.varre(this.voos, (v) => v.img.destroy());
    this.raizes = this.varre(this.raizes, (r) => r.img.destroy());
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
    for (const r of this.raizes) {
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
