// Monta um GIF de aprovacao a partir de um atlas ja recortado, com o mesmo alinhamento do jogo.
// Uso: node ferramentas/monta-gif.mjs <pasta do atlas> <id> <pose> <saida.gif> [ms por quadro]
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const [pasta, id, pose, saida, ms = '110'] = process.argv.slice(2);
const { quadros } = JSON.parse(readFileSync(`${pasta}/${id}.json`, 'utf8'));
const atlas = await sharp(`${pasta}/${id}.webp`).png().toBuffer();
const alto = Math.max(440, ...Object.entries(quadros).filter(([n]) => n.startsWith(`corpo_${pose}`)).map(([, q]) => (q.sobe ?? 0) + q.h + 60));
const [W, H, CX, CHAO] = [600, alto, 270, alto - 40];
const telas = [];
for (let i = 1; quadros[`corpo_${pose}${i}`]; i++) {
  const q = quadros[`corpo_${pose}${i}`];
  const corpo = await sharp(atlas).extract({ left: q.x, top: q.y, width: q.w, height: q.h }).png().toBuffer();
  const [left, top] = [Math.round(CX + q.ox - q.w / 2), Math.round(CHAO + q.oy - (q.sobe ?? 0) - q.h / 2)];
  if (left < 0 || top < 0 || left + q.w > W || top + q.h > H) throw new Error(`quadro ${i} nao cabe`);
  telas.push(await sharp({ create: { width: W, height: H, channels: 3, background: '#24544a' } }).composite([{ input: corpo, left, top }]).png().toBuffer());
  console.log(`quadro ${i}: ${q.w}x${q.h}`);
}
await sharp(telas, { join: { animated: true } }).gif({ delay: telas.map(() => Number(ms)), loop: 0, dither: 0.4 }).toFile(saida);
await sharp({ create: { width: W * 3, height: H * Math.ceil(telas.length / 3), channels: 3, background: '#000' } })
  .composite(telas.map((input, i) => ({ input, left: (i % 3) * W, top: Math.floor(i / 3) * H }))).png().toFile(saida.replace(/\.gif$/, '-quadros.png'));
const m = await sharp(saida, { animated: true }).metadata();
console.log(`${saida}: ${m.pages} quadros, atraso ${m.delay}, repete ${m.loop === 0 ? 'sempre' : m.loop}`);
