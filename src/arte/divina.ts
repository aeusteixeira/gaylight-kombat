import { Math as M, type GameObjects, type Scene } from 'phaser';
import { carregaImagem, chaveDe } from '../cenas/cinema';
import { CHAO } from '../config/ajustes';
import type { Lutadora } from '../luta/lutadora';
import { temForma } from './folhas';
import { pintaOlho } from './olhos';

export const carregaDivina = (cena: Scene) => ['objetos/asas', 'objetos/roda'].forEach((n) => carregaImagem(cena, n));

/** As asas, as rodas e os olhos em volta de quem virou ser de luz. Segue o corpo e aparece e some aos poucos. */
export class Divina {
  private g: GameObjects.Graphics;
  private olhos: GameObjects.Graphics;
  private halo: GameObjects.Image;
  private frente: GameObjects.Image;
  private asas: GameObjects.Image | null = null;
  private rodas: GameObjects.Image[] = [];
  private forca = 0;

  constructor(private cena: Scene, private l: Lutadora) {
    this.g = cena.add.graphics().setDepth(6).setBlendMode('ADD');
    this.halo = cena.add.image(0, 0, 'luzinha').setDepth(6).setTint(0xffe27a).setBlendMode('ADD');
    this.frente = cena.add.image(0, 0, 'luzinha').setDepth(13).setTint(0xfff0b0).setBlendMode('ADD');
    this.olhos = cena.add.graphics().setDepth(8);
  }

  passo(ms: number, outra: Lutadora) {
    const { l } = this;
    const quer = l.divina > 0 ? 1 : 0;
    this.forca += (quer - this.forca) * Math.min(1, ms / 260);
    const f = this.forca;
    const visivel = f > 0.02;
    for (const o of [this.g, this.olhos, this.halo, this.frente, this.asas, ...this.rodas]) o?.setVisible(visivel);
    if (!visivel) return;
    if (!this.asas && !temForma(l.p) && this.cena.textures.exists(chaveDe('objetos/asas'))) this.asas = this.cena.add.image(0, 0, chaveDe('objetos/asas')).setDepth(7);
    if (!this.rodas.length && this.cena.textures.exists(chaveDe('objetos/roda'))) this.rodas = [0, 1].map(() => this.cena.add.image(0, 0, chaveDe('objetos/roda')).setDepth(7));
    const t = this.cena.time.now / 1000;
    const [x, y] = [l.x, CHAO - l.y - l.p.flutua - l.p.altura * 0.6];
    // Acabando, a luz treme antes de ir embora.
    const fim = l.divina > 0 && l.divina < 90 ? 0.75 + 0.25 * Math.sin(t * 16) : 1;
    this.halo.setPosition(x, y).setScale((15 + Math.sin(t * 2.4)) * f).setAlpha(0.75 * f * fim);
    this.frente.setPosition(x, y).setScale(8 * f).setAlpha(0.3 * f * fim);
    this.g.clear();
    for (let i = 0; i < 12; i++) {
      const a = t * 0.22 + (i * Math.PI) / 6;
      const [r, larg] = [(i % 2 ? 330 : 450) * f, 0.055 + 0.02 * Math.sin(t * 2 + i)];
      this.g.fillStyle(0xffd86a, 0.16 * f * fim).fillTriangle(x, y, x + Math.cos(a - larg) * r, y + Math.sin(a - larg) * r, x + Math.cos(a + larg) * r, y + Math.sin(a + larg) * r);
    }
    const bate = 1 + Math.sin(t * 3.1) * 0.045;
    if (this.asas) {
      const k = (430 / this.asas.height) * f;
      this.asas.setPosition(x, y - 20).setScale(k * bate, k * (2 - bate)).setAlpha(f * fim);
    }
    // Duas rodas, uma dentro da outra, girando ao contrario e em planos diferentes.
    this.rodas.forEach((r, i) => {
      const k = ((i ? 300 : 385) / r.height) * f;
      r.setPosition(x, y).setRotation(t * (i ? -0.8 : 0.5)).setScale(k).setAlpha(f * fim * (i ? 0.75 : 0.95));
    });
    // Olhos soltos em orbita: piscam cada um na sua hora e todos seguem a outra.
    this.olhos.clear().setAlpha(f * fim);
    for (let i = 0; i < 9; i++) {
      const a = t * 0.45 + (i * Math.PI * 2) / 9;
      const [ox, oy] = [x + Math.cos(a) * 225 * f, y + Math.sin(a) * 185 * f];
      const pisca = Math.sin(t * 1.3 + i * 2.7);
      const d = M.Angle.Between(ox, oy, outra.x, CHAO - outra.y - 220);
      pintaOlho(this.olhos, ox, oy, 19 + (i % 3) * 4, f * (pisca > 0.96 ? 0.1 : 1), Math.cos(d), Math.sin(d));
    }
  }
}
