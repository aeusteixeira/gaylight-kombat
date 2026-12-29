import type { Scene } from 'phaser';

/** Texturas pequenas de efeito, desenhadas uma vez na carga. */
export function criaMiudezas(cena: Scene) {
  const faz = (nome: string, w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void) => {
    const t = cena.textures.createCanvas(nome, w, h)!;
    pinta(t.getContext());
    t.refresh();
  };
  const estrela = (c: CanvasRenderingContext2D, meio: number, pontas: number, fora: number, dentro: number, cor: string) => {
    c.fillStyle = cor;
    c.beginPath();
    for (let i = 0; i < pontas * 2; i++) {
      const r = i % 2 ? dentro : fora * (i % 4 ? 0.78 : 1);
      const a = (i / pontas) * Math.PI;
      c.lineTo(meio + Math.cos(a) * r, meio + Math.sin(a) * r);
    }
    c.fill();
  };
  faz('estouro', 256, 256, (c) => {
    estrela(c, 128, 12, 126, 62, '#d81e5b');
    estrela(c, 128, 12, 106, 52, '#ffd23f');
    estrela(c, 128, 12, 74, 38, '#ffffff');
  });
  faz('escudo', 120, 260, (c) => {
    const g = c.createRadialGradient(-15, 130, 60, -15, 130, 128);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.85, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 120, 260);
    // Some aos poucos do lado de dentro, sem corte seco.
    const some = c.createLinearGradient(10, 0, 80, 0);
    some.addColorStop(0, 'rgba(0,0,0,0)');
    some.addColorStop(1, '#000');
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = some;
    c.fillRect(0, 0, 120, 260);
  });
  faz('risco', 220, 60, (c) => {
    const g = c.createLinearGradient(0, 0, 220, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,.95)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 30);
    c.quadraticCurveTo(140, 0, 220, 14);
    c.quadraticCurveTo(200, 30, 220, 46);
    c.quadraticCurveTo(140, 60, 0, 30);
    c.fill();
  });
  faz('sombra', 200, 40, (c) => {
    c.scale(1, 0.2);
    const g = c.createRadialGradient(100, 100, 20, 100, 100, 100);
    g.addColorStop(0, 'rgba(0,0,0,.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 200, 200);
  });
  const pixels = (nome: string, desenho: string[], cores: Record<string, string>) =>
    faz(nome, desenho[0].length * 3, desenho.length * 3, (c) =>
      desenho.forEach((l, y) => [...l].forEach((k, x) => {
        if (!cores[k]) return;
        c.fillStyle = cores[k];
        c.fillRect(x * 3, y * 3, 3, 3);
      })));
  pixels('folha', ['....11..', '..1221..', '.122321.', '1223221.', '123221..', '.1111...'], { 1: '#1d3a12', 2: '#4f8f2a', 3: '#a5d94f' });
  pixels('cachaca', ['..1..', '.121.', '12321', '12221', '.111.'], { 1: '#7a4a12', 2: '#ffc94a', 3: '#fff6cf' });
  pixels('rosa', ['..11.', '.1221', '.1231', '..11.', '..4..', '.44..', '..4..'], { 1: '#8e0a20', 2: '#ff4d6d', 3: '#ffc0cc', 4: '#3f8a3a' });
  pixels('gota', ['..1..', '.121.', '.121.', '12321', '12221', '.111.'], { 1: '#1d5fa8', 2: '#4ab8ff', 3: '#d8f4ff' });
  pixels('bloco', ['111', '111', '111'], { 1: '#ffffff' });
  pixels('faisca', ['.1.', '121', '.1.'], { 1: '#ffd23f', 2: '#ffffff' });
  pixels('poeira', ['.11.', '1111', '1111', '.11.'], { 1: '#d9b48a' });
}
