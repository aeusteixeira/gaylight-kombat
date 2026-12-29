import type { GameObjects } from 'phaser';

/** Um olho de anjo: dourado, em degraus. aberto de 0 a 1; mira de -1 a 1 em cada eixo. */
export function pintaOlho(g: GameObjects.Graphics, x: number, y: number, tam: number, aberto: number, mx = 0, my = 0) {
  if (aberto <= 0.02) return;
  const [w, h] = [tam, tam * 0.58 * aberto];
  g.fillStyle(0x7a4a10).fillEllipse(x, y, w * 2 + tam * 0.3, h * 2 + tam * 0.3);
  g.fillStyle(0xffe27a).fillEllipse(x, y, w * 2 + tam * 0.12, h * 2 + tam * 0.12);
  g.fillStyle(0xfffdf2).fillEllipse(x, y, w * 2, h * 2);
  const [px, py, r] = [x + mx * w * 0.42, y + my * h * 0.35, Math.min(tam * 0.46, h * 0.95)];
  g.fillStyle(0x2f7fd0).fillCircle(px, py, r).fillStyle(0x8fe0ff).fillCircle(px, py + r * 0.25, r * 0.6);
  g.fillStyle(0x0a0a2a).fillCircle(px, py, r * 0.45).fillStyle(0xffffff).fillCircle(px - r * 0.35, py - r * 0.35, r * 0.2);
}
