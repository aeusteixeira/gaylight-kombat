import type { GameObjects, Scene } from 'phaser';
import type { GolpeDeMana, Personagem } from '../config/personagens';
import { imagemDoEfeito, peca } from './folhas';
import { pintaOlho } from './olhos';

/** Desenhos dos botoes de mana e de supremo: usados na luta e na ficha da tela de escolha. */
export function iconeDaMana(cena: Scene, tipo: GolpeDeMana['icone'], raio: number): GameObjects.Graphics | GameObjects.Image {
  // O cavalo robo com cara de tedio: a mesma cara que aparece na cena.
  const cavalo = tipo === 'cavalo' && peca(cena, 'pangare', 4);
  const sino = tipo === 'sino' && peca(cena, 'duelo', 4);
  const casa = tipo === 'copinho' ? peca(cena, 'vcoisas', 7) : tipo === 'sol' && peca(cena, 'vlugar', 20);
  // A Velha de pano de prato na testa, espiando com a brasa acesa.
  const ninja = tipo === 'ninja' && peca(cena, 'vninja', 13);
  if (ninja) return cena.add.image(0, -raio * 0.2, ...ninja).setScale((raio * 1.6) / 440);
  if (casa) return cena.add.image(0, -raio * 0.24, ...casa).setScale((raio * 1.75) / 440).setRotation(tipo === 'copinho' ? 0.2 : 0);
  const desenho = tipo === 'nuvem' ? peca(cena, 'metrao', 6) : tipo === 'lua' && peca(cena, 'malva', 6);
  if (desenho) return cena.add.image(0, tipo === 'nuvem' ? -raio * 0.55 : -raio * 0.3, ...desenho).setScale((raio * (tipo === 'nuvem' ? 2 : 1.7)) / 440);
  if (sino) return cena.add.image(0, -raio * 0.14, ...sino).setScale((raio * 1.4) / 400);
  if (cavalo) return cena.add.image(0, -raio * 0.14, ...cavalo).setScale((raio * 1.55) / (cena.textures.getFrame(...cavalo)?.height ?? 420));
  const icone = cena.add.graphics();
  const u = raio / 10;
  const bloco = (c: number, bx: number, by: number, bw: number, bh: number) => icone.fillStyle(c).fillRect(bx * u, by * u, bw * u, bh * u);
  if (tipo === 'olho') {
    icone.fillStyle(0x150a1e).fillEllipse(0, -raio * 0.12, raio * 1.62, raio * 0.94).fillStyle(0xf3ead2).fillEllipse(0, -raio * 0.12, raio * 1.46, raio * 0.78);
    icone.fillStyle(0x1f7a2c).fillCircle(0, -raio * 0.12, raio * 0.38).fillStyle(0x8df04a).fillCircle(0, -raio * 0.05, raio * 0.26).fillStyle(0x0a1408).fillCircle(0, -raio * 0.12, raio * 0.16).fillStyle(0xffffff).fillCircle(-raio * 0.14, -raio * 0.27, raio * 0.08);
  } else if (tipo === 'estrelas') {
    // A constelacao do urso: orelhas, cara e queixo ligados.
    const p = [[-5, -5], [-2, -3.6], [2, -3.6], [5, -5], [5.4, 0], [2, 4], [-2, 4], [-5.4, 0]].map(([x, y]) => [x * u, y * u]);
    p.forEach(([x, y], i) => {
      const [x2, y2] = p[(i + 1) % p.length];
      icone.lineStyle(u * 1.6, 0x150a1e).lineBetween(x, y, x2, y2).lineStyle(u * 0.6, 0x7ae8ff).lineBetween(x, y, x2, y2);
    });
    for (const [x, y] of [...p, [0, 1.4 * u]]) icone.fillStyle(0x150a1e).fillCircle(x, y, u * 1.5).fillStyle(0xffffff).fillCircle(x, y, u);
  } else if (tipo === 'xicara') {
    bloco(0x150a1e, -5, -4, 10, 7); bloco(0x150a1e, -4, 2, 8, 2);
    bloco(0xb5622f, -4.2, -3.2, 8.4, 5.4); bloco(0xb5622f, -3.2, 2, 6.4, 1.2);
    bloco(0xd98a4e, -4.2, -1, 8.4, 0.9); bloco(0x3a1d10, -3.6, -3, 7.2, 1.4);
    for (const s of [-1.8, 1.4]) { bloco(0xfff6df, s, -5.6, 0.8, 1.2); bloco(0xfff6df, s + 0.8, -6.9, 0.8, 1.3); bloco(0xfff6df, s, -8, 0.8, 1.1); }
  } else if (tipo === 'copo' || tipo === 'copinho') {
    // Copo americano cheio, com colarinho.
    bloco(0x150a1e, -4, -7, 8, 10.6);
    bloco(0xffb627, -3.2, -4.4, 6.4, 7.2); bloco(0xffd97a, -2.4, -4.4, 1, 7.2); bloco(0xffd97a, 1.2, -4.4, 0.8, 7.2);
    bloco(0xfff6df, -3.2, -6.2, 6.4, 2.2); bloco(0xfff6df, -2.4, -7, 2.6, 1);
  } else if (tipo === 'ninja') {
    // Cara no escuro com o pano xadrez e a brasa.
    bloco(0x150a1e, -5, -8, 10, 11); bloco(0xe0a070, -4.2, -4, 8.4, 6); bloco(0xe8203c, -4.6, -6.4, 9.2, 2.2);
    for (const s of [-3.6, -0.6, 2.4]) bloco(0xfff6df, s, -6.4, 1.4, 2.2); for (const s of [-2.8, 1.2]) bloco(0x150a1e, s, -2.6, 1.8, 0.8);
    bloco(0xfff6df, 1, 0.4, 4, 1); bloco(0xff7a20, 5, 0.2, 1.4, 1.4);
  } else if (tipo === 'mola') {
    // A mola do aparelho esticada entre duas argolas da tira lilas.
    for (const s of [-1, 1]) { bloco(0x150a1e, s < 0 ? -7.4 : 4.8, -5.4, 2.6, 6.8); bloco(0xb46af0, s < 0 ? -6.7 : 5.5, -4.7, 1.2, 5.4); }
    const volta = Array.from({ length: 9 }, (_, i) => [(-4.6 + i * 1.15) * u, (i % 2 ? -5.6 : 1.6) * u]);
    for (const [largo, cor] of [[2.3, 0x150a1e], [1.1, 0xe6ecff]]) volta.forEach(([x, y], i) => { if (i) icone.lineStyle(u * largo, cor).lineBetween(...(volta[i - 1] as [number, number]), x, y); icone.fillStyle(cor).fillCircle(x, y, (u * largo) / 2); });
  } else if (tipo === 'terceiro-olho') {
    // O terceiro olho da Papareli: cilios, brilho rosa e a iris de arco-iris.
    icone.fillStyle(0xff7ad8, 0.35).fillEllipse(0, -1.2 * u, 19 * u, 12.6 * u);
    for (const [x, y, x2, y2] of [[-5.6, -4.2, -7.4, -7.2], [-3, -5.4, -3.9, -8.9], [0, -5.8, 0, -9.6], [3, -5.4, 3.9, -8.9], [5.6, -4.2, 7.4, -7.2]]) icone.lineStyle(1.5 * u, 0x150a1e).lineBetween(x * u, y * u, x2 * u, y2 * u);
    icone.fillStyle(0x150a1e).fillEllipse(0, -1.2 * u, 17 * u, 10.4 * u).fillStyle(0xfff6df).fillEllipse(0, -1.2 * u, 15 * u, 8.6 * u);
    [0x150a1e, 0xff4d6d, 0xffa02a, 0xffe14a, 0x4ad87a, 0x3aa0ff, 0x9a5aff, 0x150a1e].forEach((c, i) => icone.fillStyle(c).fillCircle(0, -1.2 * u, [4.6, 4.1, 3.6, 3.1, 2.6, 2.1, 1.7, 1.3][i] * u));
    icone.fillStyle(0xffffff).fillCircle(-1.5 * u, -2.8 * u, 1 * u);
  } else if (tipo === 'caixote') {
    // O megafone em cima da palavra de pedra que acabou de cair.
    bloco(0x150a1e, -6.2, -0.6, 12.4, 4.6); bloco(0xe8203c, -5.4, 0.2, 10.8, 3); bloco(0xff7a8a, -5.4, 0.2, 10.8, 0.8); for (const s of [-2.8, 0, 2.8]) bloco(0x7a0c20, s - 0.3, 0.2, 0.6, 3);
    icone.fillStyle(0x150a1e).fillTriangle(-6.4 * u, -4 * u, 5.4 * u, -9.6 * u, 5.4 * u, 0.4 * u).fillStyle(0xff7ad8).fillTriangle(-4.6 * u, -4.2 * u, 4.4 * u, -8 * u, 4.4 * u, -1 * u);
    bloco(0x150a1e, 4, -9, 2.4, 8.6); bloco(0xfff6df, 4.6, -8.2, 1.2, 7); bloco(0x150a1e, -6.6, -5.6, 2.8, 3); bloco(0xffd23f, -6, -5, 1.6, 1.8);
  } else if (tipo === 'microfone') {
    bloco(0x150a1e, -3.4, -8, 6.8, 7); bloco(0x150a1e, -2, -2, 4, 6.4);
    bloco(0xff4d6d, -2.6, -7.2, 5.2, 1.5); bloco(0xffd23f, -2.6, -5.7, 5.2, 1.4); bloco(0x4aa8ff, -2.6, -4.3, 5.2, 1.5);
    bloco(0xcfd6e6, -2.6, -2.6, 5.2, 0.9); bloco(0x5a5470, -1.2, -1.4, 2.4, 5); bloco(0x8f88a8, -1.2, -1.4, 0.8, 5);
  } else if (tipo === 'lixeira') {
    bloco(0x150a1e, -5.6, -7.4, 11.2, 3); bloco(0x150a1e, -1.8, -8.6, 3.6, 2); bloco(0xcfd6e6, -4.8, -6.6, 9.6, 1.4);
    bloco(0x150a1e, -4.8, -4.2, 9.6, 9.6); for (const s of [-4, -1.1, 1.8]) { bloco(0xff7a2a, s, -4.2, 2.2, 8.8); bloco(0xffb06a, s, -4.2, 0.7, 8.8); }
  } else if (tipo === 'ingresso') {
    // Dois ingressos picotados, um atras do outro.
    bloco(0x150a1e, -4.4, -8, 10, 6.6); bloco(0xff7ad8, -3.6, -7.2, 8.4, 5);
    bloco(0x150a1e, -6.2, -5, 11.4, 7.4); bloco(0xffb52e, -5.4, -4.2, 9.8, 5.8); bloco(0xffe08a, -5.4, -4.2, 9.8, 1.2);
    for (const s of [-3.4, -1.4, 0.6]) bloco(0x150a1e, 1.4, s, 0.8, 1); bloco(0x7a1f6a, -4.2, -2, 4.4, 1); bloco(0x7a1f6a, -4.2, -0.2, 3, 1);
  } else if (tipo === 'conta') {
    // Notinha do bar, com a ponta picotada e o total em vermelho.
    bloco(0x150a1e, -4.8, -8.6, 9.6, 12.4); bloco(0xfff6df, -4, -7.8, 8, 10); for (const s of [-4, -1.4, 1.2]) bloco(0xfff6df, s, 2, 1.6, 1);
    for (const s of [-6.4, -4.6, -2.8]) { bloco(0x8a7a90, -3, s, 3.6, 0.8); bloco(0x8a7a90, 1.6, s, 1.4, 0.8); } bloco(0xe8203c, -3, -0.8, 6, 1.6);
  } else if (tipo === 'trem') {
    bloco(0x150a1e, -5.6, -8.4, 11.2, 12.6); bloco(0xcfd6e6, -4.8, -7.6, 9.6, 11); bloco(0x2a5bd7, -4.8, -1.4, 9.6, 2.2);
    bloco(0x150a1e, -4, -6.4, 8, 4.2); bloco(0x8ff0ff, -3.4, -5.8, 3, 3); bloco(0x8ff0ff, 0.4, -5.8, 3, 3);
    bloco(0xffd23f, -4, 1.4, 1.8, 1.4); bloco(0xffd23f, 2.2, 1.4, 1.8, 1.4); bloco(0x150a1e, -4.4, 4, 2.4, 1.4); bloco(0x150a1e, 2, 4, 2.4, 1.4);
  } else if (tipo === 'carta') {
    // A rara atras, brilhando; a batata na frente.
    bloco(0x150a1e, -0.6, -8.4, 7, 10); bloco(0xffd23f, 0.2, -7.6, 5.4, 8.4); bloco(0xfff6c8, 1.6, -5.8, 2.6, 2.6);
    bloco(0x150a1e, -6, -6.4, 7.6, 10.4); bloco(0xd8cba8, -5.2, -5.6, 6, 8.8); bloco(0x6a8a58, -4.4, -4.6, 4.4, 4.4); bloco(0xa8743a, -3.6, -3.4, 2.8, 2.8); bloco(0x150a1e, -3.2, -2.8, 0.7, 0.8); bloco(0x150a1e, -1.9, -2.8, 0.7, 0.8);
  } else if (tipo === 'bola') {
    // Bola de basquete com uma nota musical.
    icone.fillStyle(0x150a1e).fillCircle(-u, -u * 1.6, u * 5.6).fillStyle(0xff8a2a).fillCircle(-u, -u * 1.6, u * 4.8);
    bloco(0x7a2f08, -5.6, -2, 9.2, 0.8); bloco(0x7a2f08, -1.4, -6.2, 0.8, 9.2);
    bloco(0x150a1e, 2, -9, 5.4, 3); bloco(0x150a1e, 2, -9, 2, 8.4); bloco(0xfff6df, 2.6, -8.4, 4.2, 1.6); bloco(0xfff6df, 2.6, -8.4, 0.9, 7); bloco(0x150a1e, 0.2, -3, 3.8, 3.2); bloco(0xfff6df, 0.8, -2.4, 2.7, 2);
  } else if (tipo === 'balao') {
    bloco(0x150a1e, -6.4, -8.4, 12.8, 9.6); icone.fillTriangle(-4 * u, u, 0, u, -4.6 * u, 4.4 * u); bloco(0xfff6df, -5.6, -7.6, 11.2, 8);
    bloco(0xe8203c, -3.6, -6.4, 3.4, 1.3); bloco(0xe8203c, -1.5, -6.4, 1.3, 3); bloco(0xe8203c, -2.6, -3.9, 1.3, 1.6); bloco(0xe8203c, -2.6, -1.6, 1.3, 1.2);
    bloco(0xe8203c, 2, -6.4, 1.4, 4.1); bloco(0xe8203c, 2, -1.6, 1.4, 1.2);
  } else if (tipo === 'cofre') {
    bloco(0x150a1e, -5.8, -8.2, 11.6, 11.4); bloco(0x6a7288, -5, -7.4, 10, 9.4); bloco(0x9aa3b5, -5, -7.4, 10, 1.2); bloco(0x4a5268, -3.8, -5.6, 7.6, 6.6);
    icone.fillStyle(0x150a1e).fillCircle(0, -2.3 * u, 2.7 * u).fillStyle(0xffd23f).fillCircle(0, -2.3 * u, 2 * u).fillStyle(0x150a1e).fillCircle(0, -2.3 * u, 0.8 * u);
    bloco(0x150a1e, -4.6, 3, 2.4, 1.2); bloco(0x150a1e, 2.2, 3, 2.4, 1.2);
  } else if (tipo === 'pincel') {
    bloco(0x150a1e, -1.8, -1.6, 3.6, 7); bloco(0xb5622f, -1, -1, 2, 5.8); bloco(0x150a1e, -2.6, -3.4, 5.2, 2.6); bloco(0xcfd6e6, -1.8, -2.8, 3.6, 1.4);
    icone.fillStyle(0x150a1e).fillEllipse(0, -5.8 * u, 7.4 * u, 6.8 * u).fillStyle(0xffb0d8).fillEllipse(0, -5.8 * u, 5.9 * u, 5.3 * u); bloco(0xff5aa8, -2, -8, 4, 1.4);
  } else if (tipo === 'espelho') {
    // Espelho de camarim com lampadas em volta.
    icone.fillStyle(0x150a1e).fillCircle(0, -2.6 * u, 6.4 * u).fillStyle(0xff8ac8).fillCircle(0, -2.6 * u, 5.6 * u).fillStyle(0xd8f4ff).fillCircle(0, -2.6 * u, 3.7 * u); bloco(0xffffff, -1.8, -4.8, 1.2, 3);
    for (let i = 0; i < 8; i++) icone.fillStyle(0xfff0a0).fillCircle(Math.cos((i * Math.PI) / 4) * 4.7 * u, -2.6 * u + Math.sin((i * Math.PI) / 4) * 4.7 * u, 0.8 * u);
  } else {
    // Carimbo: cabo, base e a tinta pingando.
    bloco(0x150a1e, -2.6, -8, 5.2, 6); bloco(0x150a1e, -5.8, -2.6, 11.6, 5.4);
    bloco(0xb5622f, -1.8, -7.2, 3.6, 5); bloco(0xd98a4e, -1.8, -7.2, 1.2, 5);
    bloco(0x8a4522, -5, -1.8, 10, 2.4); bloco(0x3f74ff, -5, 0.6, 10, 1.5); bloco(0x3f74ff, -3, 2, 1, 1.4); bloco(0x3f74ff, 2.4, 2, 1, 1);
  }
  return icone;
}

/** Disco de raio 54 com o desenho do supremo. */
export function iconeDaForma(cena: Scene, tipo: NonNullable<Personagem['forma']>['tipo'] | NonNullable<Personagem['selo']>): [GameObjects.Graphics, GameObjects.Image | null] {
  const [escura, cor, clara] = { luz: [0x3a2408, 0xffe27a, 0xfff6c8], fumaca: [0x21143a, 0xb49ae0, 0xe8def8], peca: [0x3a0612, 0xd02848, 0xffd23f], laje: [0x0a2a5a, 0x4ab8ff, 0xfff066], gata: [0x3a0a34, 0xff7ab8, 0xffd0e4], taxi: [0x2a2408, 0xffd23f, 0xfff6df], bola8: [0x06281a, 0x2f9a5c, 0xd8ffe8], monstro: [0x140c30, 0x6a5ad8, 0xffa040], urso: [0x3a0f48, 0xc060d8, 0xffd0f0] }[tipo];
  const disco = cena.add.graphics().fillStyle(escura, 0.8).fillCircle(0, 0, 58).fillStyle(cor, 0.45).fillCircle(0, 0, 54).lineStyle(6, clara, 1).strokeCircle(0, 0, 54);
  let icone: GameObjects.Image | null = null;
  const bloco = (c: number, bx: number, by: number, bw: number, bh: number) => disco.fillStyle(c).fillRect(bx, by, bw, bh);
  if (tipo === 'luz') {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      disco.fillStyle(0xfff0b0, 0.8).fillTriangle(Math.cos(a - 0.1) * 34, Math.sin(a - 0.1) * 34 - 6, Math.cos(a + 0.1) * 34, Math.sin(a + 0.1) * 34 - 6, Math.cos(a) * 50, Math.sin(a) * 50 - 6);
    }
    pintaOlho(disco, 0, -8, 25, 1);
  } else if (tipo === 'fumaca') {
    // Os oculos dela dentro da nuvem, e a brasa.
    disco.fillStyle(0xe8def8).fillCircle(-18, -12, 19).fillCircle(16, -14, 21).fillCircle(0, -28, 17).fillCircle(0, 2, 18);
    disco.lineStyle(5, 0x150a1e).strokeCircle(-12, -14, 10).strokeCircle(13, -14, 10);
    bloco(0x150a1e, -2, -16, 5, 4); bloco(0xfff6df, 2, 3, 18, 6); bloco(0xff6a1f, 20, 3, 8, 6);
  } else if (tipo === 'peca') {
    // Cortina aberta e a mascara que ri.
    for (const s of [-1, 1]) { bloco(0xb01030, s < 0 ? -36 : 22, -38, 14, 50); bloco(0xff6a80, s < 0 ? -32 : 26, -38, 4, 50); }
    bloco(0xffd23f, -36, -40, 72, 6);
    disco.fillStyle(0x150a1e).fillEllipse(0, -10, 42, 46).fillStyle(0xfff6df).fillEllipse(0, -10, 36, 40);
    bloco(0x150a1e, -11, -18, 7, 6); bloco(0x150a1e, 4, -18, 7, 6); bloco(0x150a1e, -10, -5, 20, 4); bloco(0x150a1e, -7, -1, 14, 5);
  } else if (tipo === 'gata') {
    disco.fillStyle(0x150a1e).fillTriangle(-32, -20, -26, -48, -6, -30).fillTriangle(32, -20, 26, -48, 6, -30).fillEllipse(0, -12, 68, 50);
    disco.fillStyle(0xff8ab4).fillTriangle(-26, -26, -23, -40, -13, -31).fillTriangle(26, -26, 23, -40, 13, -31).fillTriangle(-5, -6, 5, -6, 0, 0);
    disco.fillStyle(0x9ae04a).fillEllipse(-15, -15, 20, 16).fillEllipse(15, -15, 20, 16).fillStyle(0x150a1e).fillEllipse(-15, -15, 6, 15).fillEllipse(15, -15, 6, 15);
  } else if (tipo === 'bola8') {
    disco.fillStyle(0x150a1e).fillCircle(0, -8, 32).fillStyle(0xfff6df).fillCircle(0, -10, 16).fillStyle(0x8a80a8).fillEllipse(-14, -28, 12, 7);
    disco.lineStyle(5, 0x150a1e).strokeCircle(0, -15, 4.5).strokeCircle(0, -5, 5.5);
  } else if (tipo === 'monstro') {
    const olhos = peca(cena, 'vmonstro', 13);
    if (olhos) icone = cena.add.image(0, -14, ...olhos).setScale(100 / 440);
  } else if (tipo === 'urso') {
    const globo = peca(cena, 'bearbie-coisas', 4);
    if (globo) icone = cena.add.image(0, -14, ...globo).setScale(104 / 440);
  } else if (tipo === 'taxi') {
    const [textura, quadro] = imagemDoEfeito(cena, 'soriri', 'taxi1');
    icone = cena.add.image(0, -9, textura, quadro);
    icone.setScale(92 / icone.width);
  } else {
    // Coroa em cima do balde.
    disco.fillStyle(0xffd23f).fillTriangle(-24, -18, -24, -40, -8, -18).fillTriangle(-12, -18, 0, -44, 12, -18).fillTriangle(8, -18, 24, -40, 24, -18);
    bloco(0x150a1e, -26, -18, 52, 34); bloco(0x2a7fe0, -22, -14, 44, 28); bloco(0x8fe0ff, -22, -14, 44, 7); bloco(0x5ab0ff, -18, -5, 6, 17);
  }
  return [disco, icone];
}
