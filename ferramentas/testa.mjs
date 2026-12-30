import { setPriority } from 'node:os';
// Abre o jogo num celular simulado, joga com toque de verdade e grava capturas em capturas/.
// Uso: npm run build && npm run testa [toque|golpes|especiais|maximo|cha|fatality|entrada|fluidez|velha|manavelha|manapepe|manasoriri|menu|mapas [cenario]|vitimas [quem]|finais|luz|formas|supremo-velha|supremo-papareli|supremo-leo|supremo-pepe|supremo-soriri|abertura|telas|fps]   (sem nada: roda tudo, em paralelo)
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';

mkdirSync('capturas', { recursive: true });
const parte = process.argv[2];
if (!parte) {
  const roda = (p) => new Promise((r) => spawn(process.execPath, [process.argv[1], p], { stdio: 'inherit' }).on('exit', r));
  // Uma por vez e em prioridade baixa: seis navegadores juntos travavam o computador de quem esta jogando.
  const fila = ['toque', 'golpes', 'especiais', 'maximo', 'cha', 'fatality', 'entrada', 'fluidez', 'velha', 'papareli', 'leo', 'pepe', 'soriri', 'manaleo', 'manapepe', 'manasoriri', 'menu', 'mapas', 'placar', 'sons', 'vitimas', 'fundos', 'manavelha', 'finais', 'luz', 'formas', 'supremo-velha', 'supremo-papareli', 'supremo-leo', 'supremo-pepe', 'supremo-soriri', 'telas'];
  const saidas = [];
  while (fila.length) saidas.push(await roda(fila.shift()));
  saidas.push(await roda('abertura')); // anda sozinha pelo relogio: nao pode disputar a maquina
  saidas.push(await roda('fps')); // sozinho, para a medida nao sofrer com os outros
  process.exit(saidas.some(Boolean) ? 1 : 0);
}

const servidor = await preview({ preview: { port: 4199, strictPort: false }, logLevel: 'silent' });
const url = servidor.resolvedUrls.local[0] + '?teste';
setPriority(process.pid, 10); // o navegador herda: quem usa o computador vem primeiro
const nav = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'],
});
const erros = [];
const abre = async (w, h, dpr, toque, eu = 'matilda') => {
  const p = await nav.newPage();
  p.on('pageerror', (e) => erros.push(String(e)));
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && erros.push(m.text()));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, hasTouch: toque, isMobile: toque });
  await p.goto(url + (['pepe', 'soriri'].includes(eu) ? '&obra' : ''));
  await p.waitForFunction('window.jogo?.scene.isActive("selecao")', { timeout: 15000 });
  await p.evaluate((eu) => jogo.scene.getScene('selecao').escolhe(eu), eu);
  await p.waitForFunction('window.jogo?.scene.isActive("placar")', { timeout: 15000 });
  return p;
};
const cdpLento = async (p, rate) => (await p.createCDPSession()).send('Emulation.setCPUThrottlingRate', { rate });
const foto = (p, nome) => p.screenshot({ path: `capturas/${nome}.png` });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const estado = (p) => p.evaluate(() => jogo.scene.getScene('luta').lutadoras.map((l) => ({ x: Math.round(l.x), vida: +l.vida.toFixed(1), estado: l.estado })));

/** Congela o relogio e avanca quadro a quadro, para ver a animacao do golpe. */
async function tira(p, nome, quadros, prepara, y0 = 90) {
  await p.evaluate(prepara);
  const fotos = [];
  for (const q of quadros) {
    const png = await p.evaluate((q) => {
      window.qAgora ??= 0;
      while (window.qAgora < q) { window.qAgora++; window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); }
      return jogo.canvas.toDataURL('image/png');
    }, q);
    const img = sharp(Buffer.from(png.split(',')[1], 'base64'));
    const { width } = await img.metadata();
    fotos.push(await img.extract({ left: Math.round(width / 2 - 440), top: y0, width: 880, height: 560 }).resize(440).png().toBuffer());
  }
  const col = 4;
  await sharp({ create: { width: 440 * col, height: 280 * Math.ceil(fotos.length / col), channels: 3, background: '#000' } })
    .composite(fotos.map((input, i) => ({ input, left: (i % col) * 440, top: Math.floor(i / col) * 280 }))).png().toFile(`capturas/${nome}.png`);
}
const congela = () => {
  jogo.loop.stop();
  window.tempo = performance.now();
  window.qAgora = 0;
  const l = jogo.scene.getScene('luta');
  l.treino.modo = 'manual';
  l.lutadoras.forEach((x, i) => { x.x = i ? 130 : -130; x.vx = 0; });
};

if (parte === 'toque' || parte === 'fps') {
const cel = await abre(844, 390, 3, true);
await espera(500);
if (parte === 'toque') await foto(cel, '1-abertura');
await espera(900);
if (parte === 'toque') {

// Toque de verdade: segura "direita", depois soca varias vezes.
const ponto = (nome) => cel.evaluate((nome) => {
  const b = jogo.scene.getScene('luta').controles.botoes.find((b) => b.tecla === nome) ?? ({ direita: { x: 272, y: 560 }, pulo: { x: 190, y: 480 } })[nome];
  const r = jogo.canvas.getBoundingClientRect();
  return [r.left + (b.x / jogo.scale.width) * r.width, r.top + (b.y / jogo.scale.height) * r.height];
}, nome);
const antes = await estado(cel);
const dir = await cel.touchscreen.touchStart(...(await ponto('direita')));
await espera(450);
await foto(cel, '2-andando');
await dir.end();
{ // A bolinha: nasce no dedo, vira de lado sem levantar, agacha e pula.
  const px = await cel.evaluate(() => { const q = jogo.canvas.getBoundingClientRect(); return [q.left, q.top, q.width / jogo.scale.width, q.height / jogo.scale.height]; });
  const em = (x, y) => [px[0] + x * px[2], px[1] + y * px[3]];
  const le = () => cel.evaluate(() => { const l = jogo.scene.getScene('luta'); const c = l.controles.comandos[0]; return { andar: c.andar, baixo: !!c.baixo, y: l.lutadoras[0].y }; });
  const d = await cel.touchscreen.touchStart(...em(330, 400)); await espera(80);
  const vale = async (nome, x, y, ok, ms = 120) => { await d.move(...em(x, y)); await espera(ms); const v = await le(); if (!ok(v)) erros.push(`bolinha ${nome}: ${JSON.stringify(v)}`); };
  if ((await le()).andar) erros.push('a bolinha andou so de encostar');
  await vale('esquerda', 260, 400, (v) => v.andar === -1);
  await vale('direita', 400, 400, (v) => v.andar === 1);
  await vale('baixo', 330, 480, (v) => v.baixo);
  await foto(cel, '2b-bolinha');
  await vale('cima', 330, 320, (v) => v.y > 0, 160);
  await d.end(); await espera(900);
  const v = await le(); if (v.andar || v.baixo) erros.push('a bolinha nao soltou');
}
const depois = await estado(cel);
console.log('andou por toque:', antes[0].x, '->', depois[0].x);
for (let i = 0; i < 12; i++) {
  await cel.touchscreen.tap(...(await ponto('soco')));
  await espera(110);
}
await foto(cel, '3-pancadaria');
console.log('depois de 12 toques em soco:', JSON.stringify(await estado(cel)));
const def = await cel.touchscreen.touchStart(...(await ponto('defesa')));
await espera(300);
await foto(cel, '4-defesa');
await def.end();
} else {
// 60 fps com o processador 4x mais lento, no meio da briga.
const cdp = await cel.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const fps = await cel.evaluate(async () => {
  const l = jogo.scene.getScene('luta');
  l.treino.modo = 'bate';
  const custo = [];
  const original = jogo.step.bind(jogo);
  jogo.step = (t, d) => { const a = performance.now(); original(t, d); custo.push(performance.now() - a); };
  jogo.loop.callback = jogo.step;
  const t = [];
  let ult = performance.now();
  await new Promise((fim) => {
    const f = (n) => {
      t.push(n - ult); ult = n;
      if (t.length % 9 === 0) l.controles.comandos[0].apertos.push(t.length % 27 ? 'soco' : 'chute');
      // Pior caso: nuvem, urso e cipo na tela ao mesmo tempo que a pancadaria.
      if (t.length % 60 === 30) { l.lutadoras[0].recargas = [0, 0, 0]; l.controles.comandos[0].apertos.push(`esp${1 + ((t.length / 30) >> 1) % 3}`); }
      l.lutadoras[1].vida = 100; l.lutadoras[0].vida = 100;
      t.length < 300 ? requestAnimationFrame(f) : fim();
    };
    requestAnimationFrame(f);
  });
  const ord = (v) => v.slice(5).sort((a, b) => a - b);
  const [a, c] = [ord(t), ord(custo)];
  return { quadroMediano: a[a.length >> 1].toFixed(1), quadroP95: a[Math.floor(a.length * 0.95)].toFixed(1), custoMediano: c[c.length >> 1]?.toFixed(1), custoP95: c[Math.floor(c.length * 0.95)]?.toFixed(1) };
});
console.log('CPU 4x mais lenta (ms):', JSON.stringify(fps));
const cenas = await cel.evaluate(async () => {
  const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; const saida = {};
  for (const id of ['o-cha', 'ursa-maior', 'a-saideira', 'a-conta', 'lugar-de-fala', 'lixo', 'ramal-japeri', 'o-role', 'a-palestra', 'pinga-curtida', 'ser-de-luz', 'velha-fumaca', 'a-peca', 'dona-do-morro']) {
    l.scene.launch('cinema', { id, eu: a.p, ela: b.p, fim: () => {} }); l.scene.bringToTop('cinema'); if (l.scene.isActive()) l.scene.pause();
    await new Promise((r) => setTimeout(r, 200));
    const t = []; let ult = performance.now();
    await new Promise((fim) => { const f = (n) => { t.push(n - ult); ult = n; jogo.scene.isActive('cinema') ? requestAnimationFrame(f) : fim(); }; requestAnimationFrame(f); });
    const o = t.slice(3).sort((x, y) => x - y);
    saida[id] = { mediano: o[o.length >> 1].toFixed(1), p95: o[Math.floor(o.length * 0.95)].toFixed(1), pior: o.at(-1).toFixed(0) };
  }
  return saida;
});
console.log('cenas, CPU 4x mais lenta (ms):', JSON.stringify(cenas));
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
}
await cel.close();
}

if (parte === 'golpes') {
const q = await abre(844, 390, 1, true);
await espera(1200);
await q.evaluate(congela);
await tira(q, '5-soco', [2, 3, 4, 6, 9, 11, 13, 16], () => jogo.scene.getScene('luta').controles.comandos[0].apertos.push('soco'));
await tira(q, '6-sequencia', [4, 14, 18, 30, 34, 38, 48, 58], () => {
  const c = jogo.scene.getScene('luta').controles.comandos[0];
  window.qAgora = 0;
  const k = jogo.scene.getScene('luta').controles;
  k.le = () => { Object.getPrototypeOf(k).le.call(k); if (window.qAgora < 60 && window.qAgora % 6 === 0) c.apertos.push('soco'); };
});
await q.evaluate(() => { delete jogo.scene.getScene('luta').controles.le; });
const assenta = () => q.evaluate(() => { for (let i = 0; i < 70; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } });
await assenta();
await q.evaluate(congela);
await tira(q, '7-chute', [4, 8, 10, 14, 18, 22, 28, 34], () => { window.qAgora = 0; jogo.scene.getScene('luta').controles.comandos[0].apertos.push('chute'); });
await assenta();
await q.evaluate(congela);
await tira(q, '8-velha-chuta', [6, 10, 14, 18, 22, 26, 32, 44], () => { window.qAgora = 0; jogo.scene.getScene('luta').controles.comandos[1].apertos.push('chute'); });
await assenta();
await q.evaluate(congela);
await tira(q, '8b-caminhada', [6, 12, 18, 24, 30, 36, 42, 60], () => {
  window.qAgora = 0;
  const l = jogo.scene.getScene('luta');
  [l.lutadoras[0].x, l.lutadoras[1].x] = [-400, 400];
  const k = l.controles;
  k.le = () => { k.comandos[0].andar = window.qAgora < 45 ? 1 : 0; k.comandos[1].andar = window.qAgora < 45 ? -1 : 0; };
});
await assenta();
await tira(q, '8c-defesa', [3, 8, 14, 20, 24, 28, 34, 40], () => {
  window.qAgora = 0;
  const l = jogo.scene.getScene('luta');
  [l.lutadoras[0].x, l.lutadoras[1].x] = [-130, 130];
  const k = l.controles;
  k.le = () => { k.comandos[0].defesa = true; if (window.qAgora === 10) k.comandos[1].apertos.push('soco'); };
});
await q.evaluate(() => { const k = jogo.scene.getScene('luta').controles; delete k.le; k.comandos[0].defesa = false; });
await assenta();
await q.evaluate(congela);
await tira(q, '9-final', [10, 24, 50, 80, 110, 130, 180, 290], () => { window.qAgora = 0; const l = jogo.scene.getScene('luta'); l.lutadoras[1].vida = 3; l.controles.comandos[0].apertos.push('chute'); });
await q.evaluate(() => jogo.loop.wake());
await espera(600);
await foto(q, '10-vitoria');
const botao = await q.evaluate(() => { const r = jogo.canvas.getBoundingClientRect(); return [r.left + r.width / 2, r.top + (655 / 720) * r.height]; });
await q.touchscreen.tap(...botao);
await espera(1500);
console.log('depois de DE NOVO:', JSON.stringify(await estado(q)));
await q.evaluate(congela);
await tira(q, '9b-matilda-cai', [60, 85, 100, 125, 140, 150, 165, 230], () => { window.qAgora = 0; const l = jogo.scene.getScene('luta'); [l.lutadoras[0].x, l.lutadoras[1].x] = [120, 380]; l.lutadoras[0].vida = 3; l.controles.comandos[1].apertos.push('chute'); });
await q.close();
}

if (parte === 'especiais') {
  // Regras primeiro, sem imagem: cada uma numa luta limpa, com as duas paradas.
  const r = await abre(844, 390, 1, true);
  await espera(900);
  await r.evaluate(congela);
  const regras = await r.evaluate(() => {
    const luta = jogo.scene.getScene('luta');
    const [m, v] = luta.lutadoras;
    const [cm, cv] = luta.controles.comandos;
    const saida = {};
    const roda = (n, cada) => { for (let i = 0; i < n; i++) { cada?.(i); window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } };
    const limpa = (dx = 260) => {
      luta.controles.le = () => {};
      Object.assign(cm, { andar: 0, defesa: false }); Object.assign(cv, { andar: 0, defesa: false });
      roda(150);
      m.x = -dx; v.x = dx; m.vida = v.vida = 100; m.recargas = [0, 0, 0]; m.ultimo = null; m.cura = null;
      roda(2);
    };
    limpa(); cm.apertos.push('esp1'); roda(90); saida.ursoAcerta = 100 - v.vida;
    limpa(); cv.defesa = true; cm.apertos.push('esp1'); roda(90); saida.ursoDefendido = +(100 - v.vida).toFixed(1);
    limpa(); m.vida = 50; cm.apertos.push('esp2'); roda(300); saida.curou = +(m.vida - 50).toFixed(1);
    limpa(130); m.vida = 50; cm.apertos.push('esp2'); roda(80); cv.apertos.push('soco'); roda(20); const corte = m.vida; roda(200); saida.curaParou = m.vida === corte && m.cura === null;
    limpa(); cm.apertos.push('esp3'); let presa = 0; roda(200, () => { if (v.estado === 'presa') presa++; }); saida.quadrosPresa = presa;
    m.recargas = [0, 0, 0]; saida.cipoRepete = m.pronto(2); cm.apertos.push('soco'); roda(30); saida.cipoDepoisDoSoco = m.pronto(2);
    limpa(); cm.apertos.push('esp3'); presa = 0; roda(200, (i) => { if (i === 26) cv.apertos.push('pulo'); if (v.estado === 'presa') presa++; }); saida.presaPulando = presa;
    limpa(130); cm.apertos.push('esp3'); roda(134); const antes = v.estado; cm.apertos.push('chute'); roda(12); saida.presaApanha = [antes, v.estado, 100 - v.vida];
    luta.controles.le = () => {};
    const comModo = (modo, dx, acao, n) => { limpa(dx); Object.assign(cv, { defesa: false }); luta.treino.modo = modo; m.recargas = [0, 0, 0]; roda(3); cm.apertos.push(acao); roda(n); luta.treino.modo = 'manual'; };
    comModo('defende', 260, 'esp1', 60); saida.modoDefende = +(100 - v.vida).toFixed(1);
    comModo('pula', 200, 'esp3', 46); saida.modoPulaEscapa = v.estado !== 'presa';
    comModo('parada', 130, 'chute', 12); const doeu = v.vida; luta.treino.modo = 'parada'; roda(200); saida.vidaVolta = doeu < 100 && v.vida === 100; luta.treino.modo = 'manual';
    return saida;
  });
  console.log('regras:', JSON.stringify(regras));
  const certo = { ursoAcerta: 12, ursoDefendido: 1.8, curou: 16, curaParou: true, quadrosPresa: 122, cipoRepete: false, cipoDepoisDoSoco: true, presaPulando: 0, presaApanha: ['presa', 'apanha', 14], modoDefende: 1.8, modoPulaEscapa: true, vidaVolta: true };
  for (const [k, x] of Object.entries(certo)) if (JSON.stringify(regras[k]) !== JSON.stringify(x)) erros.push(`regra ${k}: esperava ${JSON.stringify(x)}, veio ${JSON.stringify(regras[k])}`);
  const prepara = (acao, dx, extra = '') => `window.qAgora = 0; (() => { const l = jogo.scene.getScene('luta'); l.treino.modo = 'manual'; const [m, v] = l.lutadoras; m.x = -${dx}; v.x = ${dx}; m.vida = 60; v.vida = 100; m.recargas = [0, 0, 0]; m.ultimo = null; const c = l.controles.comandos; ${extra} c[0].apertos.push('${acao}'); })()`;
  const assenta = () => r.evaluate(() => { const l = jogo.scene.getScene('luta'); l.controles.comandos[1].defesa = false; for (let i = 0; i < 300; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } });
  await assenta();
  await tira(r, '14-urso', [8, 18, 24, 28, 34, 40, 50, 60], prepara('esp1', 290));
  await assenta();
  await tira(r, '15-urso-defendido', [26, 32, 38, 44], prepara('esp1', 290, 'c[1].defesa = true;'));
  await assenta();
  await tira(r, '16-abraco', [22, 34, 60, 100, 128, 138, 150, 165], prepara('esp2', 120, "const k = l.controles; k.le = () => { if (window.qAgora === 110) c[1].apertos.push('soco'); };"));
  await assenta();
  await tira(r, '17-puxao', [30, 44, 52, 76, 97, 106, 118, 140], prepara('esp3', 290));
  await assenta();
  await tira(r, '18-cipo-pulado', [20, 30, 38, 44, 50, 60, 68, 76], prepara('esp3', 200, "const k = l.controles; k.le = () => { if (window.qAgora === 28) c[1].apertos.push('pulo'); };"));
  await r.close();
  // Toque de verdade nos botoes novos, com o placar inteiro na foto.
  const t = await abre(844, 390, 2, true);
  await espera(1200);
  for (const [tecla, nome] of [['esp1', '19-botoes'], ['pulo', '20-pulo']]) {
    const [x, y] = await t.evaluate((n) => { const b = jogo.scene.getScene('luta').controles.botoes.find((b) => b.tecla === n) ?? ({ direita: { x: 272, y: 560 }, pulo: { x: 190, y: 480 } })[n]; const q = jogo.canvas.getBoundingClientRect(); return [q.left + (b.x / jogo.scale.width) * q.width, q.top + (b.y / jogo.scale.height) * q.height]; }, tecla);
    await t.touchscreen.tap(x, y);
    await espera(tecla === 'pulo' ? 220 : 480);
    await foto(t, nome);
    await espera(900);
  }
}

if (parte === 'maximo') {
  const m = await abre(844, 390, 1.5, true);
  await espera(1500); // da tempo de as imagens da cena chegarem
  await m.evaluate(congela);
  const passo = (n) => m.evaluate((n) => { for (let i = 0; i < n; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } }, n);
  const arma = (extra = '') => m.evaluate(`(() => { const l = jogo.scene.getScene('luta'); l.controles.le = () => {}; const [a, b] = l.lutadoras; const c = l.controles.comandos; a.x = -170; b.x = 170; a.vida = b.vida = 100; a.barra = 100; a.y = b.y = 0; c[1].defesa = false; ${extra} c[0].apertos.push('mana2'); })()`);
  const ve = () => m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; return { cena: jogo.scene.isActive('cinema'), barra: a.barra, vida: +b.vida.toFixed(1), estado: b.estado, x: [Math.round(a.x), Math.round(b.x)] }; });
  const confere = (nome, ok, veio) => { if (!ok) erros.push(`${nome}: ${JSON.stringify(veio)}`); };

  await arma("c[1].defesa = true;"); await passo(60); let v = await ve(); confere('defendido devia gastar metade e nao abrir a cena', !v.cena && Math.abs(v.barra - 50) < 3, v);
  await arma('b.x = 520; a.x = -500;'); await passo(70); v = await ve(); confere('errar devia gastar metade', !v.cena && v.barra === 50, v);
  await arma('a.barra = 80;'); await passo(40); v = await ve(); confere('sem barra cheia nao sai', !v.cena && v.barra === 80, v);

  const tela = async (nome) => { const b = await m.evaluate(() => { window.tempo += 0.01; jogo.step(window.tempo, 0.01); return jogo.canvas.toDataURL('image/png'); }); return sharp(Buffer.from(b.split(',')[1], 'base64')).resize(nome ?? 640).png().toBuffer(); };
  const grade = async (nome, fotos) => { const meta = await sharp(fotos[0]).metadata(); await sharp({ create: { width: 640 * 3, height: meta.height * Math.ceil(fotos.length / 3), channels: 3, background: '#000' } }).composite(fotos.map((input, i) => ({ input, left: (i % 3) * 640, top: Math.floor(i / 3) * meta.height }))).png().toFile(`capturas/${nome}.png`); };
  await arma();
  let n = 0;
  while (!(await ve()).cena && n++ < 40) await passo(1);
  v = await ve(); confere('acertar devia abrir a cena e zerar a barra', v.cena && v.barra === 0, v);
  const fotos = [];
  let q = 0;
  for (const em of [40, 85, 105, 130, 330, 440, 480, 530, 600, 640, 638, 643, 670, 740, 832, 837, 845, 870]) { await passo(em - q); q = em; fotos.push(await tela()); }
  await grade('24-ursa-cena', fotos);
  while ((await ve()).cena && q < 1200) { await passo(1); q++; }
  await passo(1); v = await ve(); confere('volta amassada no chao', !v.cena && v.estado === 'carimbada' && v.vida === 68, v);
  const volta = [];
  let k = 0;
  for (const em of [8, 20, 34, 50, 59, 82, 90, 119, 138, 150, 185, 235]) { await passo(em - k); k = em; volta.push(await tela()); }
  await grade('25-ursa-volta', volta);
  v = await ve(); confere('tira 32 e ela segue de pe', v.vida === 68 && v.estado === 'livre' && v.x[1] - v.x[0] > 300, v);
  console.log(`cena: ${(q / 60).toFixed(1)} s + ${(142 / 60).toFixed(1)} s ate cair =`, ((q + 142) / 60).toFixed(1), 's');

  // Segunda vez: da para pular. E com pouca vida, a cena nocauteia.
  await arma('b.vida = 20;'); await passo(40);
  const temPular = await m.evaluate(() => jogo.scene.getScene('cinema').children.list.some((o) => o.text === 'PULAR >'));
  confere('na segunda vez tem PULAR', temPular, temPular);
  await m.evaluate(() => jogo.scene.getScene('cinema').children.list.find((o) => o.text === 'PULAR >').emit('pointerup'));
  await passo(3); v = await ve(); confere('PULAR volta para a luta', !v.cena && v.estado === 'carimbada', v);
  await passo(230); v = await ve(); confere('nocaute pela cena', v.vida === 0 && v.estado === 'caida', v);
  await m.close();

  // Toque de verdade no botao dourado.
  const t = await abre(844, 390, 2, true);
  await espera(900);
  await foto(t, '26-botao-maximo');
  await t.evaluate(() => { const [a, b] = jogo.scene.getScene('luta').lutadoras; a.x = -150; b.x = 150; });
  const [x, y] = await t.evaluate(() => { const b = jogo.scene.getScene('luta').controles.botoes.find((b) => b.tecla === 'mana2'); const q = jogo.canvas.getBoundingClientRect(); return [q.left + (b.x / jogo.scale.width) * q.width, q.top + (b.y / jogo.scale.height) * q.height]; });
  await t.touchscreen.tap(x, y);
  await espera(900);
  if (!(await t.evaluate(() => jogo.scene.isActive('cinema')))) erros.push('tocar no botao dourado nao abriu a cena');
}

if (parte === 'cha') {
  const m = await abre(844, 390, 1.5, true);
  await espera(2000);
  await m.evaluate(congela);
  const passo = (n) => m.evaluate((n) => { for (let i = 0; i < n; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } }, n);
  const arma = (extra = '') => m.evaluate(`(() => { const l = jogo.scene.getScene('luta'); l.controles.le = () => {}; const [a, b] = l.lutadoras; const c = l.controles.comandos; a.x = -170; b.x = 170; a.vida = b.vida = 100; a.barra = 100; a.y = b.y = 0; b.lerda = 0; c[1].defesa = false; c[1].andar = 0; ${extra} c[0].apertos.push('mana1'); })()`);
  const ve = () => m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; return { cena: jogo.scene.isActive('cinema'), barra: a.barra, vida: +b.vida.toFixed(1), estado: b.estado, lerda: b.lerda, x: [Math.round(a.x), Math.round(b.x)] }; });
  const confere = (nome, ok, veio) => { if (!ok) erros.push(`${nome}: ${JSON.stringify(veio)}`); };
  const tela = async (larg = 640) => { const b = await m.evaluate(() => { window.tempo += 0.01; jogo.step(window.tempo, 0.01); return jogo.canvas.toDataURL('image/png'); }); return sharp(Buffer.from(b.split(',')[1], 'base64')).resize(larg).png().toBuffer(); };
  const grade = async (nome, fotos) => { const meta = await sharp(fotos[0]).metadata(); await sharp({ create: { width: 640 * 3, height: meta.height * Math.ceil(fotos.length / 3), channels: 3, background: '#000' } }).composite(fotos.map((input, i) => ({ input, left: (i % 3) * 640, top: Math.floor(i / 3) * meta.height }))).png().toFile(`capturas/${nome}.png`); };

  await arma('b.x = 520; a.x = -500;'); await passo(70); let v = await ve(); confere('errar o cha devia gastar 25', !v.cena && v.barra === 75, v);
  await arma('a.barra = 40;'); await passo(40); v = await ve(); confere('sem meia barra nao sai', !v.cena && v.barra === 40, v);
  await arma('a.barra = 60;');
  let n = 0;
  while (!(await ve()).cena && n++ < 40) await passo(1);
  v = await ve(); confere('com 60 de mana o cha abre a cena e sobra 10', v.cena && Math.abs(v.barra - 10) < 0.01, v);
  const fotos = [];
  let q = 0;
  for (const em of [215, 365, 385, 486, 570, 630, 678, 699, 732, 786, 822, 852, 882, 912, 933, 954, 975, 996, 1026, 1068, 1116, 1164, 1212, 1242, 1272, 1302, 1338, 1380, 1422, 1464, 1506, 1548, 1590, 1632, 1674, 1760, 1880, 1960, 2000, 2100, 2230]) { await passo(em - q); q = em; fotos.push(await tela()); }
  await grade('27-cha-cena', fotos);
  while ((await ve()).cena && q < 2400) { await passo(1); q++; }
  await passo(2); v = await ve(); confere('volta abracada nos joelhos e tira 18', v.estado === 'viagem' && v.vida === 82 && v.x[1] - v.x[0] > 350, v);
  const volta = [];
  let k = 0;
  for (const em of [22, 50, 72, 100, 112, 140]) { await passo(em - k); k = em; volta.push(await tela()); }
  await grade('29-cha-volta', volta);
  console.log(`cha: ${(q / 60).toFixed(1)} s de cena + ${(96 / 60).toFixed(1)} s nos joelhos =`, ((q + 96) / 60).toFixed(1), 's');
  v = await ve(); confere('levanta lerda', v.estado === 'livre' && v.lerda > 100, v);
  // Lerda de verdade: anda menos e o soco demora o dobro.
  const mede = (lerda) => m.evaluate((lerda) => {
    const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; const c = l.controles.comandos[1];
    const roda = () => { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); };
    a.x = -500; b.x = 100; b.vx = 0; b.lerda = lerda; c.andar = 1;
    for (let i = 0; i < 30; i++) roda();
    const andou = Math.round(b.x - 100); c.andar = 0; c.apertos.push('soco');
    let soco = 0; roda(); while (b.estado === 'golpe' && soco < 100) { roda(); soco++; }
    return { andou, soco };
  }, lerda);
  const lenta = await mede(180);
  const normal = await mede(0);
  console.log('lerda', JSON.stringify(lenta), 'normal', JSON.stringify(normal));
  confere('lerda anda menos e soca mais devagar', lenta.andou < normal.andou * 0.55 && lenta.soco >= normal.soco * 1.8, { lenta, normal });
  await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[1].lerda = 180; }); await passo(181); v = await ve(); confere('passa em 3 segundos', v.lerda === 0, v);
  await arma('b.vida = 10;'); await passo(40);
  await m.evaluate(() => jogo.scene.getScene('cinema').children.list.find((o) => o.text === 'PULAR >').emit('pointerup'));
  await passo(150); v = await ve(); confere('nocaute pelo cha', v.vida === 0 && v.estado === 'caida', v);
  await m.close();

  // Quem nao tem medo cadastrado encara o espelho; toque de verdade no botao azul.
  const t = await abre(844, 390, 2, true);
  await espera(1500);
  await foto(t, '30-botoes-mana');
  await t.evaluate(() => { const [a, b] = jogo.scene.getScene('luta').lutadoras; a.x = -150; b.x = 150; });
  const [x, y] = await t.evaluate(() => { const b = jogo.scene.getScene('luta').controles.botoes.find((b) => b.tecla === 'mana1'); const q = jogo.canvas.getBoundingClientRect(); return [q.left + (b.x / jogo.scale.width) * q.width, q.top + (b.y / jogo.scale.height) * q.height]; });
  await t.touchscreen.tap(x, y);
  await espera(900);
  if (!(await t.evaluate(() => jogo.scene.isActive('cinema')))) erros.push('tocar no botao do cha nao abriu a cena');
  await t.evaluate(() => jogo.scene.getScene('cinema').acaba());
  for (const quem of ['matilda', 'leo']) {
    await t.evaluate((quem) => {
      const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras;
      l.scene.launch('cinema', { id: 'o-cha', eu: a.p, ela: quem === 'leo' ? { ...b.p, id: 'leo', nome: 'LEO', olhar: undefined, rosto: undefined } : a.p, fim: () => {} });
      l.scene.bringToTop('cinema');
    }, quem);
    await t.waitForFunction("jogo.scene.isActive('cinema')");
    await espera(1200); await foto(t, `31-cha-${quem}`);
    
    await t.evaluate(() => jogo.scene.getScene('cinema').acaba()); await espera(300);
  }
}

if (parte === 'fatality') {
  const m = await abre(844, 390, 1.5, true);
  await espera(2500);
  await m.evaluate(congela);
  const passo = (n) => m.evaluate((n) => { for (let i = 0; i < n; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } }, n);
  const ve = () => m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; return { cena: jogo.scene.isActive('cinema'), eu: a.estado, vida: +b.vida.toFixed(1), estado: b.estado, pode: l.podeFinalizar, acabou: l.acabou, aviso: jogo.scene.getScene('placar').acabaCom.visible }; });
  const confere = (nome, ok, veio) => { if (!ok) erros.push(`${nome}: ${JSON.stringify(veio)}`); };
  const tela = async (larg = 640) => { const b = await m.evaluate(() => { window.tempo += 0.01; jogo.step(window.tempo, 0.01); return jogo.canvas.toDataURL('image/png'); }); return sharp(Buffer.from(b.split(',')[1], 'base64')).resize(larg).png().toBuffer(); };
  const grade = async (nome, fotos) => { const meta = await sharp(fotos[0]).metadata(); await sharp({ create: { width: 640 * 3, height: meta.height * Math.ceil(fotos.length / 3), channels: 3, background: '#000' } }).composite(fotos.map((input, i) => ({ input, left: (i % 3) * 640, top: Math.floor(i / 3) * meta.height }))).png().toFile(`capturas/${nome}.png`); };
  const soca = () => m.evaluate(() => { const l = jogo.scene.getScene('luta'); l.controles.le = () => {}; const [a, b] = l.lutadoras; a.x = -100; b.x = 120; a.vx = b.vx = 0; b.vida = Math.min(b.vida, 3); l.controles.comandos[0].apertos.push('soco'); });
  const denovo = async () => { await m.evaluate(() => { jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({ revanche: true }); }); await passo(20); await m.evaluate(congela); };

  // Soco que zera a vida: fica zonza; mais um soco: nocaute comum.
  await soca(); await passo(30); let v = await ve(); confere('soco final devia deixar zonza', v.estado === 'zonza' && v.vida === 0 && v.pode && v.aviso, v);
  await sharp(await tela(1500)).toFile('capturas/50-zonza.png');
  await soca(); await passo(30); v = await ve(); confere('o soco seguinte nao rouba a finalizacao', v.estado === 'zonza', v);
  await passo(30); await soca(); await passo(30); v = await ve(); confere('bater na zonza nocauteia', v.estado === 'caida' && v.acabou && !v.aviso, v);
  await passo(330); v = await ve(); confere('ganhou por nocaute', v.eu === 'vitoria', v);
  await sharp(await tela(1500)).toFile('capturas/53-vitoria.png');
  await denovo();
  // Ninguem finaliza: cai sozinha.
  await m.evaluate(() => jogo.scene.getScene('luta').deixaZonza()); await passo(345); v = await ve(); confere('zonza cai sozinha', v.estado === 'caida' && v.acabou, v);
  await denovo();
  // Fatality.
  await m.evaluate(() => jogo.scene.getScene('luta').deixaZonza()); await passo(5);
  await m.evaluate(() => jogo.scene.getScene('luta').fatality()); await passo(2); v = await ve(); confere('fatality abre a cena', v.cena, v);
  const fotos = []; let q = 0;
  for (const em of [12, 45, 70, 82, 100, 125, 145, 165, 200, 225, 262, 278, 308, 325, 395]) { await passo(em - q); q = em; fotos.push(await tela()); if (em === 395) await sharp(await tela(1500)).toFile('capturas/52-fatality-fim.png'); }
  await grade('51-fatality', fotos);
  while ((await ve()).cena && q < 900) { await passo(1); q++; }
  console.log('fatality:', (q / 60).toFixed(1), 's');
  await passo(60); const volta = [await tela()]; await passo(75); volta.push(await tela()); await passo(100); volta.push(await tela());
  await grade('54-fatality-volta', volta);
  v = await ve(); confere('vence depois da fatality', v.eu === 'vitoria' && v.acabou, v);
  await denovo(); v = await ve(); confere('de novo limpa tudo', !v.acabou && v.estado === 'livre' && v.vida === 100, v);
  await m.close();

  // Em tempo real e no dedo: menu FATALITY, botao FATALITY, cena, vitoria.
  const t = await abre(844, 390, 1.5, true);
  await espera(1800);
  const toca = async (y) => { if (!y) { await t.evaluate(() => jogo.scene.getScene('placar').abrePausa()); await espera(150); } const [px, py] = await t.evaluate((y) => { const o = jogo.scene.getScene('placar').children.list.flatMap((o) => o.list ?? [o]).find((o) => o.text === (y ? 'FATALITY' : 'TESTAR FATALITY')); const b = o.getBounds(), q = jogo.canvas.getBoundingClientRect(); return [q.left + (b.centerX / jogo.scale.width) * q.width, q.top + (b.centerY / jogo.scale.height) * q.height]; }, y); await t.touchscreen.tap(px, py); };
  await toca(false); await espera(500); await toca(true); await espera(600);
  if (!(await t.evaluate(() => jogo.scene.isActive('cinema')))) erros.push('tocar em FATALITY nao abriu a cena');
  await t.waitForFunction("!jogo.scene.isActive('cinema')", { timeout: 12000 });
  await espera(5200); await foto(t, '59-fatality-real');
}

/** Ferramentas para testar golpe de cinema quadro a quadro, com a pagina ja congelada. */
function bancada(m) {
  const passo = (n) => m.evaluate((n) => { for (let i = 0; i < n; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } }, n);
  const arma = (acao, extra = '') => m.evaluate(`(() => { const l = jogo.scene.getScene('luta'); l.treino.modo = 'manual'; l.controles.le = () => {}; const [a, b] = l.lutadoras; const c = l.controles.comandos; a.x = -170; b.x = 170; a.vida = b.vida = 100; a.barra = 100; a.y = b.y = 0; b.invertida = 0; c[1].defesa = false; c[1].andar = 0; ${extra} c[0].apertos.push('${acao}'); })()`);
  const ve = () => m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; return { cena: jogo.scene.isActive('cinema'), barra: a.barra, vida: +b.vida.toFixed(1), estado: b.estado, invertida: b.invertida, lerda: b.lerda, x: [Math.round(a.x), Math.round(b.x)] }; });
  const confere = (nome, ok, veio) => { if (!ok) erros.push(`${nome}: ${JSON.stringify(veio)}`); };
  const tela = async () => { const b = await m.evaluate(() => { window.tempo += 0.01; jogo.step(window.tempo, 0.01); return jogo.canvas.toDataURL('image/png'); }); return sharp(Buffer.from(b.split(',')[1], 'base64')).resize(640).png().toBuffer(); };
  const grade = async (nome, fotos) => { const meta = await sharp(fotos[0]).metadata(); await sharp({ create: { width: 640 * 3, height: meta.height * Math.ceil(fotos.length / 3), channels: 3, background: '#000' } }).composite(fotos.map((input, i) => ({ input, left: (i % 3) * 640, top: Math.floor(i / 3) * meta.height }))).png().toFile(`capturas/${nome}.png`); };
  const pula = () => m.evaluate(() => jogo.scene.getScene('cinema').children.list.find((o) => o.text === 'PULAR >').emit('pointerup'));
  const cena = async (acao, nome, momentos) => {
    await arma(acao);
    let n = 0; while (!(await ve()).cena && n++ < 40) await passo(1);
    confere(`${acao} abre a cena`, (await ve()).cena, await ve());
    const fotos = []; let q = 0;
    for (const em of momentos) { await passo(em - q); q = em; fotos.push(await tela()); }
    await grade(nome, fotos);
    while ((await ve()).cena && q < 900) { await passo(1); q++; }
    console.log(`${acao}: ${(q / 60).toFixed(1)} s`);
    await passo(1);
  };
  const volta = async (nome, momentos) => { const fotos = []; let k = 0; for (const em of momentos) { await passo(em - k); k = em; fotos.push(await tela()); } await grade(nome, fotos); };
  return { passo, arma, ve, confere, pula, cena, volta, tela, grade };
}

if (parte === 'manavelha') {
  const m = await abre(844, 390, 1.5, true, 'velha');
  await espera(2000);
  await foto(m, '81-velha-mana');
  await m.evaluate(congela);
  const { passo, arma, ve, confere, pula, cena, volta } = bancada(m);

  await arma('mana1', 'b.x = 520; a.x = -500;'); await passo(70); let v = await ve(); confere('errar a saideira gasta 25', !v.cena && v.barra === 75, v);
  await arma('mana2', 'c[1].defesa = true;'); await passo(60); v = await ve(); confere('defender a conta gasta metade', !v.cena && Math.abs(v.barra - 50) < 3, v);

  await cena('mana2', '82-conta-cena', [8, 30, 60, 85, 100, 130, 160, 190, 212, 230, 260, 290, 312, 325, 332, 345, 360, 385]);
  v = await ve(); confere('volta carimbada', v.estado === 'carimbada' && v.barra === 0, v);
  await volta('83-conta-volta', [4, 25, 46, 58, 80, 110]);
  await passo(110); v = await ve(); confere('a conta tira 32 e ela levanta', v.vida === 68 && v.estado === 'livre', v);

  await cena('mana1', '84-saideira-cena', [12, 40, 65, 78, 90, 105, 120, 145, 172, 190, 225, 258, 275, 330, 365]);
  v = await ve(); confere('volta bebada e tira 18', v.estado === 'bebada' && v.vida === 82, v);
  await volta('85-saideira-volta', [10, 30, 50, 70, 95, 120]);
  // Controles trocados por 3 segundos: mandou para a direita, foi para a esquerda.
  const anda = () => m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; const c = l.controles.comandos[1]; a.x = -500; b.x = 200; b.vx = 0; c.andar = 1; for (let i = 0; i < 20; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } c.andar = 0; return Math.round(b.x - 200); });
  const trocado = await anda(); await passo(180); const normal = await anda();
  confere('controles trocam e voltam', trocado < -40 && normal > 40 && (await ve()).invertida === 0, { trocado, normal });

  for (const [acao, nome] of [['mana1', 'saideira'], ['mana2', 'conta']]) {
    await arma(acao, 'b.vida = 10;'); await passo(40); await pula(); await passo(150);
    v = await ve(); confere(`nocaute pela ${nome}, pulando a cena`, v.vida === 0 && v.estado === 'caida', v);
    await m.evaluate(() => { jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({ revanche: true }); }); await passo(20);
  }
  await m.close();
}

// Menu e versus do jeito que se joga: menu, sua carta, a dela, cenario, luta contra a maquina.
if (parte === 'menu') {
  const m = await nav.newPage();
  m.on('pageerror', (e) => erros.push(String(e)));
  m.on('console', (c) => ['error', 'warn'].includes(c.type()) && erros.push(c.text()));
  await m.setViewport({ width: 844, height: 390, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const cena = (c) => m.waitForFunction(`window.jogo?.scene.isActive("${c}")`, { timeout: 15000 });
  const cartaDe = async (n) => { const c = `jogo.scene.getScene('selecao').cartas[${n}].g`; const antes = await m.evaluate(() => jogo.scene.getScene('selecao').foco); await toca(c); if (antes !== n) { await espera(150); return () => toca(c); } return async () => {}; };
  const toca = async (f) => { const [x, y] = await m.evaluate((f) => { const g = eval(f); const b = g.getBounds(); const q = jogo.canvas.getBoundingClientRect(); return [q.left + ((b.x + b.width / 2) / jogo.scale.width) * q.width, q.top + ((b.y + b.height / 2) / jogo.scale.height) * q.height]; }, f); await m.touchscreen.tap(x, y); await espera(700); };
  await m.goto(url + '&obra'); await cena('selecao');
  await m.evaluate(() => jogo.scene.getScene('selecao').scene.start('menu')); await cena('menu'); await espera(1200);
  await foto(m, '240-menu');
  await toca("jogo.scene.getScene('menu').itens[0].texto");
  await cena('selecao');
  if ((await m.evaluate(() => jogo.registry.get('jogo'))) !== 'historia') erros.push('modo historia nao abriu');
  await foto(m, '241-menu-historia');
  await m.evaluate(() => jogo.scene.getScene('selecao').volta()); await cena('menu'); await espera(1200);
  await toca("jogo.scene.getScene('menu').itens[1].texto"); await cena('selecao');
  let escolhe = await cartaDe(3); await foto(m, '242-ficha'); await escolhe();
  await foto(m, '242-oponente');
  await toca("jogo.scene.getScene('selecao').cartas[3].g"); // a propria nao vale
  if (await m.evaluate(() => jogo.scene.getScene('selecao').lugares.length)) erros.push('deixou escolher ela mesma');
  escolhe = await cartaDe(5); await foto(m, '243-ficha-dela'); await escolhe(); await espera(500);
  if ((await m.evaluate(() => jogo.scene.getScene('selecao').lugares.length)) !== 6) erros.push('nao abriu os seis cenarios');
  await foto(m, '243-cenario');
  await m.evaluate(() => jogo.registry.set('semEntrada', true));
  if ((await m.evaluate(() => jogo.scene.getScene('selecao').foco)) !== 5) { erros.push('nao marcou a casa dela'); await toca("jogo.scene.getScene('selecao').lugares[5].g"); }
  await toca("jogo.scene.getScene('selecao').lugares[4].g"); await espera(900); await foto(m, '243-cenario-2');
  await toca("jogo.scene.getScene('selecao').lugares[5].g"); await espera(300); await toca("jogo.scene.getScene('selecao').lugares[5].g"); await cena('placar'); await espera(900);
  await foto(m, '244-versus');
  // Voce parada: a maquina tem que ganhar sozinha.
  const t0 = Date.now(); let fim = null;
  while (Date.now() - t0 < 70000 && !fim) { await espera(1000); fim = await m.evaluate(() => { const l = jogo.scene.getScene('luta'); return l.acabou ? l.lutadoras.map((x) => x.p.id + ' ' + Math.round(x.vida)) : null; }); }
  console.log('fim do versus:', fim, Math.round((Date.now() - t0) / 1000) + 's');
  { // O relogio: tempo esgotado da a vitoria a quem tem mais vida; empate ganha mais 15 s.
    const recomeca = (va, vb) => m.evaluate((va, vb) => { jogo.scene.getScene('placar').scene.stop(); const l = jogo.scene.getScene('luta'); l.scene.restart({ revanche: true }); setTimeout(() => { l.treino.pensa = () => {}; const [a, b] = l.lutadoras; a.vida = a.p.vida * va; b.vida = b.p.vida * vb; l.relogio = 30; }, 900); }, va, vb);
    await recomeca(0.5, 0.5); await espera(2300);
    let v = await m.evaluate(() => { const l = jogo.scene.getScene('luta'); return { r: l.relogio, fim: l.acabou }; });
    if (v.fim || v.r < 600) erros.push('empate no tempo: ' + JSON.stringify(v));
    await recomeca(0.7, 0.3); await espera(3300); await foto(m, '248-tempo');
    v = await m.evaluate(() => { const l = jogo.scene.getScene('luta'); return { fim: l.acabou, a: l.lutadoras[0].estado }; });
    if (!v.fim || v.a !== 'vitoria') erros.push('fim do tempo: ' + JSON.stringify(v));
  }
  if (!fim || !fim[0].endsWith(' 0')) erros.push('a maquina nao ganhou de quem ficou parada: ' + fim);
  await espera(5500); await foto(m, '245-versus-fim');
}
// Cada mapa: as duas pontas da camera e o que quebra. Uma grade so.
if (parte === 'mapas') {
  const m = await nav.newPage();
  m.on('pageerror', (e) => erros.push(String(e)));
  m.on('console', (c) => ['error', 'warn'].includes(c.type()) && erros.push(c.text()));
  await m.setViewport({ width: 960, height: 540, deviceScaleFactor: 1 });
  const tiras = [];
  const pares = { bar: 'velha', mata: 'matilda', camarim: 'papareli', calcadao: 'leo', ovo: 'pepe', sede: 'soriri' };
  for (const [casa, eu] of Object.entries(pares).filter(([c]) => !process.argv[3] || process.argv[3] === c)) {
    await m.goto(url + '&obra'); await m.waitForFunction('window.jogo?.scene.isActive("selecao")', { timeout: 15000 });
    await m.evaluate((eu, casa) => { jogo.registry.set('modo', 'manual'); jogo.scene.getScene('selecao').escolhe(eu, casa); }, eu, casa);
    await m.waitForFunction('jogo.scene.isActive("placar")', { timeout: 15000 });
    const poe = (a, b) => m.evaluate((a, b) => { const l = jogo.scene.getScene('luta').lutadoras; l[0].x = a; l[1].x = b; }, a, b);
    for (const [a, b] of [[-270, 270], [-545, -360], [360, 545]]) { await poe(a, b); await espera(1300); tiras.push(await m.screenshot()); }
    const quebrou = await m.evaluate(() => { const l = jogo.scene.getScene('luta'); l.fundo.esbarra(545); l.animo = 1; return l.fundo.quebraveis.filter((q) => !q.inteiro).length; });
    if (quebrou !== 1) erros.push(casa + ': quebrou ' + quebrou);
    await espera(420); tiras.push(await m.screenshot());
  }
  const lin = Math.ceil(tiras.length / 4);
  const pecas = await Promise.all(tiras.map(async (t, i) => ({ input: await sharp(t).resize(480).toBuffer(), left: (i % 4) * 484, top: Math.floor(i / 4) * 274 })));
  await sharp({ create: { width: 1936, height: lin * 274, channels: 3, background: '#000' } }).composite(pecas).png().toFile('capturas/246-mapas.png');
}
// Os sons gravados: todos abrem no navegador e a musica certa toca em cada tela.
if (parte === 'sons') {
  const m = await nav.newPage();
  m.on('pageerror', (e) => erros.push(String(e)));
  await m.evaluateOnNewDocument(() => {
    window.abriu = []; window.falhou = 0; window.tocou = [];
    const d = BaseAudioContext.prototype.decodeAudioData;
    BaseAudioContext.prototype.decodeAudioData = function (...a) { return d.apply(this, a).then((b) => { window.abriu.push(b.duration); return b; }, (e) => { window.falhou++; throw e; }); };
    const s = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { (window.todos ??= []).push(this.buffer?.duration ?? 0); if (this.buffer?.duration > 15) window.tocou.push(Math.round(this.buffer.duration) + (this.loop ? 'v' : '')); return s.apply(this, a); };
  });
  await m.setViewport({ width: 960, height: 540 });
  await m.goto(url + '&obra'); await m.waitForFunction('window.jogo?.scene.isActive("selecao")', { timeout: 15000 });
  await m.evaluate(() => jogo.scene.getScene('selecao').scene.start('menu')); await espera(600);
  await m.mouse.click(20, 300); await m.evaluate(() => { const s = jogo.scene.getScene('menu'); s.scene.start('selecao'); }); await espera(500);
  await m.mouse.click(480, 200); await espera(2500);
  const menu = await m.evaluate(() => ({ tocou: window.tocou, abriu: window.abriu.length, falhou: window.falhou }));
  if (!menu.tocou.includes('60v')) erros.push('a musica do menu nao tocou: ' + JSON.stringify(menu));
  for (const casa of ['bar', 'mata', 'camarim', 'calcadao', 'ovo', 'sede']) {
    await m.evaluate((casa) => { window.tocou = []; const l = jogo.scene.getScene('luta'); jogo.registry.set('fundo', casa); jogo.registry.set('modo', 'manual'); if (jogo.scene.isActive('selecao')) jogo.scene.getScene('selecao').escolhe('leo', casa); else { jogo.scene.getScene('placar').scene.stop(); l.scene.restart({ revanche: true }); } }, casa);
    await espera(2600);
    const v = await m.evaluate(() => window.tocou);
    if (!v.includes('60v') || !v.some((x) => x.startsWith('20'))) erros.push(`${casa}: faltou musica ou cenario ${JSON.stringify(v)}`);
  }
  // O urso da Matilda sai cantando.
  await m.evaluate(() => { jogo.registry.set('eu', 'matilda'); jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({ revanche: true }); }); await espera(1800);
  await m.evaluate(() => { window.todos = []; jogo.scene.getScene('luta').controles.comandos[0].apertos.push('esp1'); }); await espera(900);
  const canto = await m.evaluate(() => window.todos);
  if (!canto.some((d) => Math.abs(d - 2) < 0.08)) erros.push('o urso saiu sem o canto: ' + JSON.stringify(canto));
  const fim = await m.evaluate(() => ({ abriu: window.abriu.length, falhou: window.falhou }));
  console.log('sons abertos:', fim); if (fim.falhou) erros.push('som que nao abre: ' + fim.falhou);
  await m.close();
}
// O placar no celular e no PC, com a mais alta dos dois lados.
if (parte === 'placar') {
  const tiras = [];
  for (const [i, [eu, ela, toque]] of [['pepe', 'velha', true], ['matilda', 'pepe', true], ['pepe', 'soriri', false]].entries()) {
    const m = await nav.newPage();
    m.on('pageerror', (e) => erros.push(String(e)));
    m.on('console', (c) => ['error', 'warn'].includes(c.type()) && erros.push(c.text()));
    await m.setViewport(toque ? { width: 844, height: 390, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { width: 1280, height: 720, deviceScaleFactor: 1.3 });
    await m.goto(url + '&obra'); await m.waitForFunction('window.jogo?.scene.isActive("selecao")', { timeout: 15000 });
    await m.evaluate((eu, ela) => { jogo.registry.set('jogo', 'treino'); jogo.registry.set('ela', ela); jogo.registry.set('modo', 'manual'); Object.defineProperty(jogo.scene.getScene('luta'), 'versus', { get: () => true }); jogo.scene.getScene('selecao').escolhe(eu, 'ovo'); }, eu, ela);
    await m.waitForFunction('jogo.scene.isActive("placar")', { timeout: 15000 }); await espera(1300);
    await m.evaluate((i) => { const l = jogo.scene.getScene('luta'); l.treino.passo = () => {}; const [a, b] = l.lutadoras; a.x = [-300, 60, -120][i]; b.x = [100, 330, 90][i]; a.vida *= 0.62; b.vida *= 0.2; a.barra = 100; b.barra = 64; }, i);
    await espera(700); tiras.push(await m.screenshot());
    if (i === 0) { await m.evaluate(() => jogo.scene.getScene('placar').abrePausa()); await espera(200); tiras.push(await m.screenshot()); }
    await m.close();
  }
  const pecas = await Promise.all(tiras.map(async (t, i) => ({ input: await sharp(t).resize(960, 540, { fit: 'contain', background: '#000' }).toBuffer(), left: (i % 2) * 966, top: Math.floor(i / 2) * 545 })));
  await sharp({ create: { width: 1926, height: 1090, channels: 3, background: '#000' } }).composite(pecas).png().toFile('capturas/260-placar.png');
}
if (parte === 'fundos') {
  // Pelo dedo, do jeito que se joga: carta, cenario, luta.
  const s = await nav.newPage();
  s.on('pageerror', (e) => erros.push(String(e)));
  await s.setViewport({ width: 844, height: 390, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const casas = { matilda: 'mata', velha: 'bar', papareli: 'camarim', leo: 'calcadao' };
  for (const [n, [quem, casa]] of Object.entries(casas).entries()) {
    await s.goto(url); await s.waitForFunction('window.jogo?.scene.isActive("selecao")', { timeout: 15000 }); await espera(500);
    const carta = await s.evaluate((n) => { const g = jogo.scene.getScene('selecao').cartas[n].g; const q = jogo.canvas.getBoundingClientRect(); return [q.left + (g.x / jogo.scale.width) * q.width, q.top + (g.y / jogo.scale.height) * q.height]; }, n);
    if (await s.evaluate((n) => jogo.scene.getScene('selecao').foco !== n, n)) { await s.touchscreen.tap(...carta); await espera(250); }
    await s.touchscreen.tap(...carta); await espera(700);
    if (!(await s.evaluate(() => jogo.scene.getScene('selecao').lugares.length === 6))) erros.push('nao abriu a escolha do fundo: ' + quem);
    if (!n) await foto(s, '100-escolhe-fundo');
    const ponto = await s.evaluate(() => { const e = jogo.scene.getScene('selecao'); const g = e.lugares[e.foco].g; const q = jogo.canvas.getBoundingClientRect(); return [q.left + (g.x / jogo.scale.width) * q.width, q.top + (g.y / jogo.scale.height) * q.height]; });
    await s.touchscreen.tap(...ponto);
    await s.waitForFunction('jogo.scene.isActive("placar")', { timeout: 15000 }); await espera(3500);
    const veio = await s.evaluate(() => [jogo.registry.get('eu'), jogo.registry.get('fundo'), jogo.scene.getScene('luta').fundo.gente.length]);
    if (veio.join() !== [quem, casa, 4].join()) erros.push('fundo errado: ' + veio);
    await foto(s, `10${n * 2 + 1}-fundo-${casa}`);
    await s.evaluate(() => { const l = jogo.scene.getScene('luta'); l.animo = 1; }); await espera(700);
    if (!(await s.evaluate(() => jogo.scene.getScene('luta').fundo.chuva.getAliveParticleCount()))) erros.push('o fundo nao reagiu ao golpe: ' + casa);
    await foto(s, `10${n * 2 + 2}-fundo-${casa}-golpe`);
    if (n >= 2) {
      await cdpLento(s, 4);
      const q = await s.evaluate(async () => { const t = []; let u = performance.now(); for (let i = 0; i < 240; i++) { if (i % 60 === 0) jogo.scene.getScene('luta').animo = 1; const a = await new Promise((r) => requestAnimationFrame(r)); t.push(a - u); u = a; } const o = t.slice(5).sort((x, y) => x - y); return [o[o.length >> 1], o[Math.floor(o.length * 0.95)]].map((x) => x.toFixed(1)); });
      console.log(casa + ', CPU 4x mais lenta (ms), mediano e p95:', q.join(' '));
      await cdpLento(s, 1);
    }
  }
}

if (parte === 'leo') {
  const m = await abre(844, 390, 1.5, true, 'leo');
  await espera(1500); await foto(m, '120-leo-botoes'); await m.evaluate(congela);
  const { passo, arma, ve, confere, volta } = bancada(m);
  const pronta = async (acao, extra = '') => { await passo(200); await m.evaluate(() => { const [p] = jogo.scene.getScene('luta').lutadoras; p.recargas = [0, 0, 0]; p.ultimo = null; }); await arma(acao, extra); };
  const vida = async (nome, quer) => { const v = await ve(); confere(nome, v.vida === quer, v); };
  await pronta('soco', 'a.x = -95; b.x = 95;'); await volta('121-leo-soco', [1, 4, 6, 9, 12, 16]); await vida('soco tira 5', 95);
  await pronta('chute', 'a.x = -110; b.x = 110;'); await volta('122-leo-chute', [2, 5, 9, 13, 18, 24]); await vida('chute tira 10', 90);
  await pronta('esp1', 'a.x = -300; b.x = 300;'); await volta('123-leo-38', [6, 14, 19, 22, 27, 34]); await passo(60); await vida('tiro tira 9', 91);
  await pronta('esp1', 'a.x = -300; b.x = 300; c[1].defesa = true;'); await passo(90); await vida('da para defender o tiro', 98.7); await m.evaluate(() => { jogo.scene.getScene('luta').controles.comandos[1].defesa = false; });
  await pronta('esp2'); await volta('124-leo-travou', [8, 24, 40, 60, 95, 135]); await vida('travou nao machuca', 100);
  await pronta('esp3', 'a.x = -130; b.x = 130;'); await volta('125-leo-navalha', [6, 12, 17, 20, 26, 36]); await vida('navalha tira 12', 88);
  await pronta('esp3', 'a.x = -400; b.x = 400;'); await passo(90); await vida('navalha nao pega de longe', 100);
  await pronta('', 'c[0].andar = 1; a.x = -400; b.x = 500;'); await volta('126-leo-anda', [6, 12, 18, 24, 30, 36]); await m.evaluate(() => { jogo.scene.getScene('luta').controles.comandos[0].andar = 0; });
  await pronta('', "a.x = -95; b.x = 95; c[1].apertos.push('chute');"); await volta('127-leo-apanha', [4, 9, 14, 20, 28, 34]);
  await pronta('', "a.x = -95; b.x = 95; c[0].defesa = true; window.depois = 1;"); await passo(12); await m.evaluate(() => jogo.scene.getScene('luta').controles.comandos[1].apertos.push('chute')); await volta('128-leo-defesa', [2, 8, 12]); await m.evaluate(() => { jogo.scene.getScene('luta').controles.comandos[0].defesa = false; });
  await pronta('', "a.x = -95; b.x = 95; a.vida = 3; c[1].apertos.push('chute');"); await volta('129-leo-cai', [8, 16, 26, 40, 60, 90]);
}

if (parte === 'manaleo') {
  const m = await abre(844, 390, 1.5, true, 'leo');
  await espera(1500); await m.evaluate(congela);
  const { passo, arma, ve, confere, pula, cena, volta } = bancada(m);
  await cena('mana1', '130-leo-lixo', [10, 45, 62, 70, 90, 120, 130, 150, 170, 190, 210, 222, 235, 260, 300]);
  let v = await ve(); confere('volta amassada', v.estado === 'carimbada' && v.barra === 50, v);
  await volta('131-leo-lixo-volta', [10, 50, 80, 110, 150, 200]); v = await ve(); confere('lixo tira 22', v.vida === 78, v);
  await passo(150); await cena('mana2', '132-leo-japeri', [10, 40, 60, 80, 98, 115, 150, 190, 220, 245, 260, 290, 320, 345, 360, 385, 420, 460]);
  v = await ve(); confere('volta tostada', v.estado === 'torrada' && v.barra === 0, v);
  await volta('133-leo-japeri-volta', [10, 30, 46, 75, 115, 165]); v = await ve(); confere('japeri tira 34', v.vida === 66, v);
  await passo(200); await arma('mana2', 'b.vida = 10;'); await passo(40); await pula(); await passo(170);
  v = await ve(); confere('nocaute tostada', v.vida === 0 && v.estado === 'caida', v);
  const limpa = async (d) => { await m.evaluate((d) => { jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart(d); }, d); await passo(20); };
  await limpa({ revanche: true }); await m.evaluate(() => jogo.scene.getScene('luta').deixaZonza()); await passo(5);
  await m.evaluate(() => jogo.scene.getScene('luta').fatality()); await passo(2);
  const { tela, grade } = bancada(m); const fotos = []; let q = 2;
  for (const a of [10, 50, 95, 110, 140, 170, 200, 235, 250, 275, 300, 325, 350, 375, 440]) { await passo(a - q); q = a; fotos.push(await tela()); }
  await grade('134-leo-fatality', fotos); await passo(60); v = await ve(); confere('fatality acaba', !v.cena, v);
  await volta('135-leo-vitoria', [30, 60, 75, 90, 105, 150]);
  confere('lixeira ficou', await m.evaluate(() => !!jogo.scene.getScene('luta').lixeira), 'sem lixeira');
  // Entrada: jogando, sem olhar para a outra.
  await m.evaluate(() => { jogo.registry.set('semEntrada', false); jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({}); }); await passo(3);
  await volta('136-leo-entrada', [20, 50, 90, 160, 235, 280]); await passo(90);
  confere('a luta comeca depois da entrada', await m.evaluate(() => jogo.scene.isActive('placar')), 'sem placar');
}

if (parte === 'luz') {
  // Matilda vira ser de luz: barra cheia, uma vez por luta, clarao, bate mais, apanha menos e volta ao normal.
  const m = await abre(844, 390, 1.5, true);
  await espera(1500); await foto(m, '150-luz-botao'); await m.evaluate(congela);
  const { passo, arma, ve, confere, tela, grade } = bancada(m);
  const da = () => m.evaluate(() => { const [a, b] = jogo.scene.getScene('luta').lutadoras; const l = jogo.scene.getScene('luta').controles.botoes.find((x) => x.tecla === 'forma'); return { divina: a.divina, barra: a.barra, eu: +a.vida.toFixed(1), ela: +b.vida.toFixed(1), botao: l.raio }; });
  await arma('forma', 'a.barra = 80;'); await passo(5); let v = await da(); confere('sem barra cheia nao vira', v.divina === 0 && v.barra === 80 && v.botao === 0, v);
  await arma('forma', 'a.vida = 50;'); await passo(2); confere('abre a cena', (await ve()).cena, 'nao abriu');
  const fotos = []; let q = 2;
  for (const a of [20, 60, 90, 104, 120, 140, 165, 175, 195, 230, 270, 284]) { await passo(a - q); q = a; fotos.push(await tela()); }
  await grade('151-luz-cena', fotos); while ((await ve()).cena && q++ < 400) await passo(1);
  await passo(12); v = await da(); confere('virou e o clarao tirou 12', v.divina > 480 && v.barra < 25 && v.ela === 88 && v.botao === 0, v);
  const luta = []; for (const a of [20, 30, 60, 60]) { await passo(a); luta.push(await tela()); } await sharp(await tela(1500)).toFile('capturas/153-luz.png');
  const golpe = async (i) => { await m.evaluate((i) => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; Object.assign(a, { x: -90, vx: 0, vida: 50, sofridos: 0 }); Object.assign(b, { x: 110, vx: 0, vida: 100, sofridos: 0, salva: 0 }); a.muda('livre'); b.muda('livre'); l.controles.comandos[i].apertos.push('chute'); }, i); await passo(26); return da(); };
  v = await golpe(0); luta.push(await tela()); confere('bate 30% mais', Math.abs(100 - v.ela - 9 * 1.3) < 0.3, v);
  const dano = await m.evaluate(() => jogo.scene.getScene('luta').lutadoras[1].p.chute.dano); v = await golpe(1); luta.push(await tela()); confere('leva metade', v.eu > 50 - dano * 0.5 - 0.2 && v.eu < 50 - dano * 0.5 + 1.2, v);
  await grade('152-luz-luta', luta);
  await passo(500); v = await da(); confere('acabou', v.divina === 0, v);
  await arma('forma'); await passo(5); confere('so uma vez por luta', !(await ve()).cena, 'abriu de novo');
}

if (parte === 'formas') {
  // Corpo e golpes de quem se transforma: a Velha genio e a Matilda serafim.
  for (const [eu, letra, n] of [['velha', 'g', 164], ['matilda', 's', 167]]) {
    const m = await abre(1280, 720, 1, false, eu);
    await espera(1500); await m.evaluate(congela);
    const { passo, confere, tela, grade } = bancada(m);
    const da = () => m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; return { quadro: l.bonecos[0].corpo.frame.name, vida: +b.vida.toFixed(1), dela: Math.round(b.x), estado: a.estado }; });
    const poe = (acao, dist) => m.evaluate((acao, dist) => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; Object.assign(a, { x: -190, vx: 0, y: 0, vy: 0, lado: 1, vida: 100, divina: 500, barra: 100, sofridos: 0, recargas: [0, 0, 0] }); Object.assign(b, { x: -190 + dist, vx: 0, lado: -1, vida: 100, sofridos: 0, salva: 0, travada: 0 }); a.muda('livre'); b.muda('livre'); if (acao) l.controles.comandos[0].apertos.push(acao); }, acao, dist);
    const parada = []; await poe(null, 330); for (let i = 0; i < 6; i++) { await passo(12); parada.push(await tela()); }
    let v = await da(); confere(`${eu}: tem o corpo da forma`, v.quadro.startsWith(`corpo_${letra}parada`), v); await grade(`${n}-${eu}-forma`, parada);
    const golpes = [];
    for (const [acao, dist] of [['soco', 330], ['chute', 360], ['esp1', 330]]) {
      await poe(acao, dist); let achou = false;
      for (let i = 0; i < 6; i++) { await passo(i ? 5 : 3); golpes.push(await tela()); achou ||= (await da()).quadro.startsWith(`corpo_${letra}${acao === 'esp1' ? 'magia' : acao}`); }
      await passo(40); v = await da(); confere(`${eu}: ${acao} usa o corpo da forma e acerta de longe`, achou && v.vida < 100, { achou, ...v });
      if (acao === 'chute') confere(`${eu}: ${eu === 'velha' ? 'puxa a outra' : 'joga a outra longe'}`, eu === 'velha' ? v.dela < -190 + dist - 30 : v.dela > -190 + dist + 60, v);
    }
    await grade(`${n + 1}-${eu}-forma-golpes`, golpes);
    const resto = []; await poe(null, 200);
    await m.evaluate(() => jogo.scene.getScene('luta').lutadoras[0].muda('defesa')); await passo(2); resto.push(await tela());
    for (const acao of ['chute', 'chute']) { await poe(null, 200); await m.evaluate((a) => { Math.random = () => 0.9; jogo.scene.getScene('luta').controles.comandos[1].apertos.push(a); }, acao); for (let i = 0; i < 2; i++) { await passo(12); resto.push(await tela()); } }
    await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[0].divina = 1; }); await passo(40); resto.push(await tela());
    v = await da(); confere(`${eu}: volta ao corpo de sempre`, !v.quadro.startsWith(`corpo_${letra}`), v); await grade(`${n + 2}-${eu}-forma-resto`, resto);
    await m.close();
  }
}
if (parte.startsWith('supremo-') && parte !== 'supremo-soriri') {
  // Velha, Papareli e Leo com a barra cheia: cena, clarao de 12, o poder de cada uma e a volta ao normal.
  for (const [eu, n] of [['velha', 155], ['papareli', 158], ['leo', 161], ['pepe', 196]].filter(([e]) => parte.endsWith(e))) {
    const m = await abre(844, 390, 1.5, true, eu);
    await espera(1500); await foto(m, `${n}-${eu}-supremo-botao`); await m.evaluate(congela);
    const { passo, arma, ve, confere, tela, grade } = bancada(m);
    const da = () => m.evaluate(() => { const [a, b] = jogo.scene.getScene('luta').lutadoras; return { divina: a.divina, eu: +a.vida.toFixed(1), ela: +b.vida.toFixed(1), ato: a.ato, x: Math.round(a.x), dela: Math.round(b.x), lado: a.lado, estado: b.estado }; });
    const poe = (quem, acao, sorte) => m.evaluate((quem, acao, sorte) => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; window.dado ??= Math.random; Math.random = sorte === null ? window.dado : () => sorte; Object.assign(a, { x: -95, vx: 0, lado: 1, vida: 50, sofridos: 0, salva: 0 }); Object.assign(b, { x: 105, vx: 0, lado: -1, vida: 100, sofridos: 0, salva: 0 }); a.muda('livre'); b.muda('livre'); l.controles.comandos[quem].apertos.push(acao); }, quem, acao, sorte);
    await arma('forma'); await passo(2); confere(`${eu}: abre a cena`, (await ve()).cena, 'nao abriu');
    const fotos = []; let q = 2; for (const a of [25, 60, 85, 110, 130, 150, 190, 230, 265]) { await passo(a - q); q = a; fotos.push(await tela()); }
    await grade(`${n + 1}-${eu}-supremo-cena`, fotos); while ((await ve()).cena && q++ < 400) await passo(1);
    await passo(12); let v = await da(); confere(`${eu}: virou e o clarao tirou 12`, v.divina > 480 && v.ela === 88, v);
    const luta = []; for (const a of [20, 60, 50]) { await passo(a); luta.push(await tela()); } await sharp(await tela(1500)).toFile(`capturas/${n + 2}-${eu}-supremo.png`);
    const chute = await m.evaluate(() => jogo.scene.getScene('luta').lutadoras.map((l) => l.p.chute.dano));
    if (eu === 'velha') {
      await poe(1, 'chute', 0.1); await passo(26); v = await da(); luta.push(await tela()); confere('velha: o golpe atravessa', v.eu >= 50, v);
      await poe(1, 'chute', 0.9); await passo(26); v = await da(); confere('velha: ou acerta', v.eu < 50 - chute[1] * 0.8 + 1.2, v);
      await poe(0, 'correD', null); await passo(3); v = await da(); luta.push(await tela()); confere('velha: reaparece atras', v.x > v.dela + 100 && v.lado === -1, v);
    } else if (eu === 'papareli') {
      confere('papareli: comeca no primeiro ato', v.ato === 0, v);
      await poe(1, 'chute', null); await passo(26); v = await da(); confere('papareli: no drama quase nao sente', v.eu > 50 - chute[1] * 0.4 - 0.2 && v.eu < 50, v);
      while ((await da()).ato < 1) await passo(5); await poe(0, 'chute', null); await passo(26); v = await da(); luta.push(await tela()); confere('papareli: no musical bate forte', Math.abs(100 - v.ela - chute[0] * 1.6) < 0.3, v);
      while ((await da()).ato < 2) await passo(5); v = await da(); await passo(90); const d = await da(); luta.push(await tela()); confere('papareli: morrendo ela se cura', d.eu > v.eu + 5, [v, d]);
    } else if (eu === 'pepe') {
      await poe(0, 'chute', null); for (const a of [8, 8, 10, 14, 20]) { await passo(a); luta.push(await tela()); } v = await da(); confere('pepe: a patada tira mais 4', Math.abs(100 - v.ela - chute[0] * 1.15 - 4) < 0.3, v);
    } else {
      await poe(0, 'chute', null); await passo(12); luta.push(await tela()); await passo(18); luta.push(await tela()); await passo(20); v = await da(); luta.push(await tela()); confere('leo: o balde tira mais 3', Math.abs(100 - v.ela - chute[0] * 1.15 - 3) < 0.3, v);
      await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[1].vida = 2; }); await poe(0, 'chute', null); await m.evaluate((d) => { jogo.scene.getScene('luta').lutadoras[1].vida = d; }, chute[0] * 1.15 + 1.5); await passo(60); v = await da(); confere('leo: o balde nao derruba sozinho', v.ela === 1 && v.estado !== 'zonza', v);
    }
    await grade(`${n + 2}-${eu}-supremo-luta`, luta);
    await poe(0, 'defesa', null); await passo(520); v = await da(); confere(`${eu}: acabou`, v.divina === 0, v);
    await arma('forma'); await passo(5); confere(`${eu}: so uma vez por luta`, !(await ve()).cena, 'abriu de novo');
    await m.close();
  }
}

if (parte === 'manapepe') {
  const m = await abre(844, 390, 1.5, true, 'pepe');
  await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[0].barra = 100; }); await espera(1500); await foto(m, '204-pepe-mana-botoes'); await m.evaluate(congela);
  const { passo, arma, ve, confere, cena, volta } = bancada(m);
  await arma('mana1', 'b.x = 520; a.x = -500;'); await passo(70); let v = await ve(); confere('pepe: errar a troca gasta 25', !v.cena && v.barra === 75, v);
  await passo(60);
  await cena('mana1', '205-pepe-troca', [10, 60, 105, 130, 170, 210, 225, 270, 330]);
  v = await ve(); confere('pepe: volta da troca', v.estado === 'viagem' && v.barra === 50, v);
  await volta('206-pepe-troca-volta', [10, 40, 80, 130, 170, 200]); v = await ve(); confere('pepe: a troca tira 18', v.vida === 82, v);
  await passo(250); await arma('mana1', 'a.vida = 50;'); for (let i = 0; i < 40 && !(await ve()).cena; i++) await passo(1); for (let i = 0; i < 400 && (await ve()).cena; i++) await passo(1); await passo(3);
  const minha = await m.evaluate(() => jogo.scene.getScene('luta').lutadoras[0].vida); confere('pepe: fica com 10 de vida', Math.abs(minha - 60) < 0.01, minha);
  await passo(450); await cena('mana2', '207-pepe-musical', [10, 60, 105, 125, 132, 140, 155, 170, 200, 250, 290, 305, 320, 350, 375]);
  v = await ve(); confere('pepe: volta cansada', v.estado === 'viagem' && v.barra === 0, v);
  await volta('208-pepe-musical-volta', [10, 40, 80, 130, 170, 200]); v = await ve(); confere('pepe: o musical tira 34', v.vida === 66, v);
  await m.close();
}

if (parte === 'manasoriri') {
  const m = await abre(844, 390, 1.5, true, 'soriri');
  await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[0].barra = 100; }); await espera(1500); await foto(m, '209-soriri-mana-botoes'); await m.evaluate(congela);
  const { passo, arma, ve, confere, cena, volta } = bancada(m);
  await arma('mana1', 'b.x = 520; a.x = -500;'); await passo(80); let v = await ve(); confere('soriri: de longe erra e gasta 25', !v.cena && v.barra === 75, v);
  await passo(60); await cena('mana1', '210-soriri-como', [10, 60, 110, 130, 150, 200, 245, 270, 290]);
  v = await ve(); confere('soriri: volta amassada', v.estado === 'carimbada' && v.barra === 50, v);
  await volta('211-soriri-como-volta', [10, 50, 80, 110, 150, 200]); v = await ve(); confere('soriri: como tira 20', v.vida === 80, v);
  // Bateram nela no meio do mal-entendido: a cena vem mais forte e ela nao leva nada.
  await passo(150); await arma('mana1', "a.x = -105; b.x = 105;"); await passo(2); await m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; l.bate(b, a, b.p.chute); }); await passo(1);
  confere('soriri: bater nela abre a cena', (await ve()).cena, await ve()); for (let i = 0; i < 400 && (await ve()).cena; i++) await passo(1); await passo(130);
  v = await ve(); const minha = await m.evaluate(() => jogo.scene.getScene('luta').lutadoras[0].vida); confere('soriri: sai mais forte', v.vida === 72 && minha === 100, [v, minha]);
  await passo(150); await cena('mana2', '212-soriri-cofres', [50, 90, 100, 110, 122, 140, 164, 170, 176, 184, 200, 210, 222, 240, 272, 290, 305, 322, 335, 345, 355, 362, 370, 378, 388, 398, 410, 430, 455, 480, 500, 515, 530, 560, 592, 598, 606, 620, 650, 660, 668, 685]);
  v = await ve(); confere('soriri: volta dos cofres', v.estado === 'carimbada' && v.barra === 0, v);
  await volta('213-soriri-cofres-volta', [10, 50, 80, 110, 150, 200]); v = await ve(); confere('soriri: cofres tiram 34', v.vida === 66, v);
  await m.close();
}

// Rasteira de cada uma: quebra a defesa, derruba, o pulo escapa, o soco passa por cima de quem agacha. node ferramentas/testa.mjs rasteira [quem]
if (parte === 'rasteira') {
  const fotos = [];
  for (const quem of process.argv[3] ? [process.argv[3]] : ['matilda', 'velha', 'papareli', 'leo', 'pepe', 'soriri']) {
    const m = await abre(844, 390, 1, false, quem); await m.evaluate(congela);
    const { passo, confere, tela, grade } = bancada(m);
    const poe = (js = '') => m.evaluate((js) => { const l = jogo.scene.getScene('luta'); l.treino.modo = 'manual'; const [a, b] = l.lutadoras; const [ca, cb] = l.controles.comandos; l.controles.le = () => {}; for (const c of [ca, cb]) Object.assign(c, { andar: 0, defesa: false, baixo: false, apertos: [] }); for (const [x, n] of [[a, -100], [b, 100]]) Object.assign(x, { x: n, vx: 0, y: 0, vy: 0, vida: 100, salva: 0, sofridos: 0, barra: 0, divina: 0, levanta: false, golpe: null, acertou: false }), x.muda('livre'); new Function('l', 'a', 'b', 'ca', 'cb', js)(l, a, b, ca, cb); }, js);
    const ve = () => m.evaluate(() => { const [a, b] = jogo.scene.getScene('luta').lutadoras; return { eu: a.estado, ela: b.estado, vida: b.vida, minha: a.vida, quebrou: b.quebrou }; });
    await poe('ca.baixo = true;'); await passo(12); let v = await ve(); fotos.push(await tela()); confere(`${quem}: agacha`, v.eu === 'agachada', v);
    await m.evaluate(() => jogo.scene.getScene('luta').controles.comandos[1].apertos.push('soco')); await passo(24); v = await ve(); confere(`${quem}: soco passa por cima`, v.minha === 100, v);
    await m.evaluate(() => jogo.scene.getScene('luta').controles.comandos[1].apertos.push('chute')); await passo(30); v = await ve(); confere(`${quem}: chute pega agachada`, v.minha < 100, v);
    await poe('cb.defesa = true;'); await passo(10); await m.evaluate(() => { const c = jogo.scene.getScene('luta').controles.comandos[0]; c.baixo = true; c.apertos.push('chute'); });
    for (const n of [6, 10, 12, 22]) { await passo(n); fotos.push(await tela()); }
    v = await ve(); confere(`${quem}: quebra a defesa e derruba`, v.ela === 'caida' && v.quebrou && v.vida < 100, v);
    await m.evaluate(() => { const [ca, cb] = jogo.scene.getScene('luta').controles.comandos; ca.baixo = cb.defesa = false; }); await passo(60); v = await ve(); confere(`${quem}: a outra levanta`, v.ela === 'livre', v);
    await poe("cb.apertos.push('pulo');"); await passo(4); await m.evaluate(() => { const c = jogo.scene.getScene('luta').controles.comandos[0]; c.baixo = true; c.apertos.push('chute'); }); await passo(18); v = await ve(); fotos.push(await tela()); confere(`${quem}: o pulo escapa`, v.vida === 100 && v.eu === 'golpe', v);
    await poe("cb.defesa = true; ca.apertos.push('chute');"); await passo(20); v = await ve(); confere(`${quem}: chute comum nao quebra`, v.ela === 'defesa', v);
    await poe("b.vida = 3; ca.baixo = true; ca.apertos.push('chute');"); await passo(40); v = await ve(); confere(`${quem}: sem vida, acaba`, ['zonza', 'caida'].includes(v.ela) && v.vida === 0, v);
    if (quem === (process.argv[3] ?? 'soriri')) await grade(`220-rasteira${process.argv[3] ? '-' + quem : ''}`, fotos);
    await m.close();
  }
}

// Grava uma cena em quadros para virar video: node ferramentas/testa.mjs filme soriri frota-69
if (parte === 'filme') {
  const [quem, id] = process.argv.slice(3);
  const m = await abre(844, 390, 1, true, quem);
  const sonda = () => m.evaluate((id) => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; l.scene.launch('cinema', { id, eu: a.p, ela: b.p, fim: () => {} }); l.scene.bringToTop('cinema'); if (l.scene.isActive()) l.scene.pause(); l.scene.setVisible(false, 'placar'); }, id);
  const cdp = await m.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await sonda(); await espera(300);
  const t = await m.evaluate(() => new Promise((fim) => { const t = []; let u = performance.now(); const f = (n) => { t.push(n - u); u = n; if (jogo.scene.isActive('cinema')) requestAnimationFrame(f); else fim(t.slice(3).sort((x, y) => x - y)); }; requestAnimationFrame(f); }));
  console.log(`${id}, CPU 4x mais lenta: mediano ${t[t.length >> 1].toFixed(1)} ms, p95 ${t[Math.floor(t.length * 0.95)].toFixed(1)} ms, pior ${t.at(-1).toFixed(0)} ms`);
  if (process.argv[5] === 'mede') { await m.close(); await nav.close(); process.exit(0); }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await m.evaluate(congela); await sonda();
  const { passo } = bancada(m); await passo(1);
  mkdirSync(`capturas/filme-${id}`, { recursive: true });
  for (let q = 0; q < 500 && await m.evaluate(() => jogo.scene.isActive('cinema')); q++) { await m.screenshot({ path: `capturas/filme-${id}/${String(q).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88 }); await passo(3); }
  await m.close();
}

if (parte === 'supremo-soriri') {
  // A frota inteira e cena; na volta a outra cai do ceu.
  const m = await abre(844, 390, 1.5, true, 'soriri');
  await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[0].barra = 100; }); await espera(1500);
  await foto(m, '200-soriri-supremo-botao'); await m.evaluate(congela);
  const { passo, arma, ve, confere, cena, volta } = bancada(m);
  await cena('forma', '201-soriri-frota', [8, 30, 55, 64, 100, 136, 144, 160, 190, 235, 246, 260, 276, 290, 296, 304, 330, 360, 390, 420, 440, 450, 456, 466, 480, 500, 520, 550, 580, 592, 596, 602, 615, 630, 650, 670, 690]);
  let v = await ve(); confere('soriri: volta caindo do ceu', v.estado === 'torrada' && v.barra === 0, v);
  await volta('202-soriri-frota-volta', [10, 30, 46, 75, 115, 165]); v = await ve(); confere('soriri: a frota tira 44', v.vida === 56, v);
  await passo(150); await arma('forma'); await passo(5); confere('soriri: so uma vez por luta', !(await ve()).cena, 'abriu de novo');
  await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[0].usouForma = false; }); await arma('forma', 'b.vida = 20;'); for (let i = 0; i < 6 && !(await ve()).cena; i++) await passo(1);
  for (let i = 0; i < 60 && (await ve()).cena; i++) await passo(20); await passo(170); v = await ve(); confere('soriri: com pouca vida, derruba', v.vida <= 1 && v.estado !== 'livre', v);
  await m.close();
}

// Fatality de uma personagem e o que fica no lugar da outra. node ferramentas/testa.mjs finaliza soriri
if (parte === 'finaliza') {
  const quem = process.argv[3]; const m = await abre(844, 390, 1, true, quem); await espera(1200); await m.evaluate(congela);
  const { passo, ve, confere, tela, grade } = bancada(m);
  await m.evaluate(() => jogo.scene.getScene('luta').deixaZonza()); await passo(5);
  confere('da para finalizar', await m.evaluate(() => jogo.scene.getScene('luta').podeFinalizar), 'nao');
  await m.evaluate(() => jogo.scene.getScene('luta').fatality()); await passo(6);
  const fotos = []; for (let i = 0; i < 130 && (await ve()).cena; i++) { fotos.push(await tela()); await passo(Number(process.argv[4] ?? 24)); }
  confere('a cena acaba', !(await ve()).cena, await ve()); await passo(70); fotos.push(await tela()); await passo(60); fotos.push(await tela());
  confere('sobrou alguma coisa no lugar', await m.evaluate(() => !!jogo.scene.getScene('luta').lixeira), 'nada');
  await grade(`230-${quem}-finaliza`, fotos); await m.close();
}

// Toda cena com uma vitima que nao tem caras desenhadas para ela: vitimas <quem ataca>. Uma linha por cena.
if (parte === 'vitimas') {
  const cenas = await (async () => { const m = await abre(844, 390, 1, true, 'pepe'); await espera(500); await m.evaluate(congela); return m; })();
  const { passo, ve, confere, tela, grade } = bancada(cenas);
  const so = process.argv[3]; const fotos = [];
  const quais = { matilda: 'pepe', velha: 'soriri', papareli: 'leo', leo: 'papareli', pepe: 'soriri', soriri: 'pepe' };
  for (const [eu, ela] of Object.entries(quais).filter(([q]) => !so || so === q)) {
    await cenas.evaluate((eu, ela) => { jogo.registry.set('jogo', 'versus'); jogo.registry.set('eu', eu); jogo.registry.set('ela', ela); jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({ revanche: true }); }, eu, ela);
    for (let i = 0; i < 40; i++) { await passo(2); await espera(50); }
    const lista = await cenas.evaluate(() => { const l = jogo.scene.getScene('luta'); l.treino.modo = 'manual'; const { p } = l.lutadoras[0]; return [...p.mana.map((m) => m.cena), p.fatality]; });
    for (const [n, id] of lista.entries()) {
      const fim = id === lista.at(-1);
      await cenas.evaluate((n, fim) => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; if (fim) { l.deixaZonza(); l.fatality(); } else { b.vida = b.p.vida; a.barra = 100; a.mana = a.p.mana[n]; l.comecaCena(a, b); } }, n, fim);
      await passo(3); const daVez = [];
      for (let i = 0; i < 90 && (await ve()).cena; i++) { daVez.push(await tela()); await passo(32); }
      confere(`${eu} ${id} acaba`, !(await ve()).cena, 'presa');
      const oito = Array.from({ length: 7 }, (_, k) => daVez[Math.floor((k * daVez.length) / 7)]);
      await passo(fim ? 50 : 200); fotos.push(...oito, await tela());
      if (!fim) for (let i = 0; i < 14 && (await cenas.evaluate(() => jogo.scene.getScene('luta').lutadoras[1].fora)); i++) await passo(40);
    }
  }
  await grade(`250-vitimas${so ? '-' + so : ''}`, fotos, 8);
}

if (parte === 'finais') {
  // Entrada, fatality, o que fica no lugar da outra e vitoria de quem chegou por ultimo.
  for (const [eu, n] of [['papareli', 140], ['velha', 144]]) {
    const m = await abre(844, 390, 1.5, true, eu);
    await espera(1500); await m.evaluate(congela);
    const { passo, ve, confere, volta, tela, grade } = bancada(m);
    const recomeca = (d) => m.evaluate((d) => { jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart(d); }, d);
    await recomeca({ revanche: true }); await passo(20); await m.evaluate(() => jogo.scene.getScene('luta').deixaZonza()); await passo(5);
    confere(`${eu}: da para finalizar`, await m.evaluate(() => jogo.scene.getScene('luta').podeFinalizar), 'nao');
    await m.evaluate(() => jogo.scene.getScene('luta').fatality()); await passo(2);
    const fotos = []; let q = 2;
    for (const a of eu === 'papareli' ? [20, 70, 100, 130, 160, 200, 230, 265, 300, 325, 350, 380, 420, 440, 500] : [10, 20, 30, 40, 50, 80, 120, 140, 180, 220, 255, 270, 285, 320, 360]) { await passo(a - q); q = a; fotos.push(await tela()); }
    await grade(`${n}-${eu}-fatality`, fotos); await passo(70); const v = await ve(); confere(`${eu}: a fatality acaba`, !v.cena, v);
    await volta(`${n + 1}-${eu}-vitoria`, [30, 60, 75, 100, 130, 165]);
    confere(`${eu}: sobrou alguma coisa no lugar`, await m.evaluate(() => !!jogo.scene.getScene('luta').lixeira), 'nada');
    await m.evaluate(() => jogo.registry.set('semEntrada', false)); await recomeca({}); await passo(3);
    await volta(`${n + 2}-${eu}-entrada`, [15, 40, 60, 80, 105, 115, 135, 180, 225, 270, 300, 330]); await passo(60);
    confere(`${eu}: a luta comeca depois da entrada`, await m.evaluate(() => jogo.scene.isActive('placar')), 'sem placar');
    await m.close();
  }
}

if (parte === 'pepe') {
  const m = await abre(844, 390, 1.5, true, 'pepe');
  await espera(1200); await foto(m, '170-pepe-botoes');
  await m.evaluate(congela);
  const prepara = (acao, dx, extra = '') => `(() => { window.qAgora = 0; const l = jogo.scene.getScene('luta'); const [p, o] = l.lutadoras; const [cp, co] = l.controles.comandos; l.controles.le = () => {}; l.treino.modo = 'manual';
    const passo = () => { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); };
    Object.assign(cp, { andar: 0, defesa: false }); Object.assign(co, { andar: 0, defesa: false }); for (let i = 0; i < 170; i++) passo();
    Object.assign(p, { x: -${dx}, vx: 0, vida: 100 }); Object.assign(o, { x: ${dx}, vx: 0, vida: 100, sofridos: 0, salva: 0 }); passo(); ${acao ? `cp.apertos.push('${acao}');` : ''} ${extra} })()`;
  const vida = () => m.evaluate(() => jogo.scene.getScene('luta').lutadoras[1].vida);
  await tira(m, '171-pepe-soco', [1, 4, 6, 10, 15], prepara('soco', 105)); let v = await vida(); if (v !== 94) erros.push('pepe soco: ' + v);
  await tira(m, '172-pepe-chute', [2, 6, 11, 16, 24], prepara('chute', 125)); v = await vida(); if (v !== 89) erros.push('pepe chute: ' + v);
  for (const [i, nome, dx, dano] of [[1, 'flash', 130, 5], [2, 'gata', 260, 11], [3, 'pisao', 130, 13]]) {
    await tira(m, `19${i}-pepe-${nome}`, [6, 13, 18, 24, 27, 32, 44, 60, 80, 110, 130], prepara('esp' + i, dx));
    const r = await vida();
    if (r !== 100 - dano) erros.push(`pepe ${nome}: ` + r);
  }
  await tira(m, '190-pepe-combo', [6, 14, 20, 26, 30, 33, 37, 42], prepara('', 105, "l.controles.le = () => { if (!(p.estado === 'golpe' && p.passo === 2)) cp.apertos.push('soco'); };"));
  await tira(m, '177-pepe-fala', [12, 60], prepara('', 270, "l.fala(p, 'COMO TÁ O TEMPO AÍ EMBAIXO?', 1350); l.fala(o, 'ABAFADO!', 1350);"));
  await tira(m, '178-pepe-fala-dir', [12, 60], prepara('', 270, "p.x = 400; o.x = 0; l.fala(p, 'A TOUCA NÃO!', 1350); l.grita('SEGURA!', 400, 170, 0.8, '#fff');"));
  await tira(m, '173-pepe-anda', [6, 12, 18, 24, 30, 36], prepara('', 330, 'cp.andar = 1;'));
  await tira(m, '174-pepe-defesa', [2, 6, 14, 18, 24], prepara('', 105, "cp.defesa = true; for (let i = 0; i < 12; i++) passo(); co.apertos.push('chute');"));
  await tira(m, '175-pepe-apanha', [4, 9, 14, 20, 28], prepara('', 105, "co.apertos.push('chute');"));
  await tira(m, '176-pepe-cai', [8, 16, 26, 40, 60, 90], prepara('', 105, "p.vida = 3; co.apertos.push('chute');"));
  // Entrada (a testa no teto) e vitoria (selfie).
  await m.evaluate(() => { jogo.registry.set('semEntrada', false); jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({}); });
  // O recomeco carrega em tempo de verdade, com o relogio do jogo na mao do teste.
  const ativa = () => m.evaluate(() => { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); const l = jogo.scene.getScene('luta'); return l.scene.isActive() && l.entrada > 0 && l.entrada < 30; });
  let ok = false; for (let i = 0; i < 60 && !ok; i++) { ok = await ativa(); if (!ok) await espera(50); }
  if (!ok) erros.push('pepe: a entrada nao comecou ' + await m.evaluate(() => { const l = jogo.scene.getScene('luta'); return JSON.stringify({ status: l.sys.settings.status, entrada: l.entrada, x: jogo.scene.getScenes(true).map((c) => c.sys.settings.key) }); }));
  await tira(m, '194-pepe-entrada', [3, 40, 62, 74, 90, 110, 140, 200], 'window.qAgora = 0');
  await m.evaluate(() => { const l = jogo.scene.getScene('luta'); l.fimDaEntrada(); l.lutadoras[1].vida = 0; l.lutadoras[1].muda('caida'); l.acabou = true; l.vence(l.lutadoras[0]); jogo.registry.set('semEntrada', true); });
  await tira(m, '195-pepe-vitoria', [10, 36, 170, 190], 'window.qAgora = 0');
}
if (parte === 'soriri') {
  const m = await abre(844, 390, 1.5, true, 'soriri');
  await espera(1200); await foto(m, '180-soriri-botoes');
  await m.evaluate(congela);
  const prepara = (acao, dx, extra = '') => `(() => { window.qAgora = 0; const l = jogo.scene.getScene('luta'); const [p, o] = l.lutadoras; const [cp, co] = l.controles.comandos; l.controles.le = () => {}; l.treino.modo = 'manual';
    const passo = () => { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); };
    Object.assign(cp, { andar: 0, defesa: false }); Object.assign(co, { andar: 0, defesa: false }); for (let i = 0; i < 170; i++) passo();
    Object.assign(p, { x: -${dx}, vx: 0, vida: 100 }); Object.assign(o, { x: ${dx}, vx: 0, vida: 100, sofridos: 0, salva: 0 }); passo(); ${acao ? `cp.apertos.push('${acao}');` : ''} ${extra} })()`;
  const vida = () => m.evaluate(() => jogo.scene.getScene('luta').lutadoras[1].vida);
  await tira(m, '181-soriri-soco', [1, 4, 6, 10, 15], prepara('soco', 105)); let v = await vida(); if (v !== 94) erros.push('soriri soco: ' + v);
  await tira(m, '182-soriri-chute', [2, 6, 11, 16, 24], prepara('chute', 125)); v = await vida(); if (v !== 89) erros.push('soriri chute: ' + v);
  for (const [i, nome, dx, dano, cura] of [[1, 'grana', 260, 9, 0], [2, 'marmita', 260, 10, 6], [3, 'black', 105, 13, 0]]) {
    await tira(m, `18${6 + i}-soriri-${nome}`, [6, 14, 19, 24, 28, 34, 40, 48], prepara('esp' + i, dx, 'p.vida = 50;'));
    const r = await m.evaluate(() => jogo.scene.getScene('luta').lutadoras.map((l) => l.vida));
    if (r[1] !== 100 - dano || r[0] !== 50 + cura) erros.push(`soriri ${nome}: ` + r);
  }
  await tira(m, '183-soriri-anda', [6, 12, 18, 24, 30, 36], prepara('', 330, 'cp.andar = 1;'));
  await tira(m, '184-soriri-defesa', [2, 6, 14, 18, 24], prepara('', 105, "cp.defesa = true; for (let i = 0; i < 12; i++) passo(); co.apertos.push('chute');"));
  await tira(m, '185-soriri-apanha', [4, 9, 14, 20, 28], prepara('', 105, "co.apertos.push('chute');"));
  await tira(m, '186-soriri-cai', [8, 16, 26, 40, 60, 90], prepara('', 105, "p.vida = 3; co.apertos.push('chute');"));
}

if (parte === 'papareli') {
  const s = await nav.newPage();
  s.on('pageerror', (e) => erros.push(String(e)));
  await s.setViewport({ width: 844, height: 390, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  await s.goto(url);
  await s.waitForFunction('window.jogo?.scene.isActive("selecao")', { timeout: 15000 });
  await espera(700); await foto(s, '90-selecao'); await s.close();
  const m = await abre(844, 390, 1.5, true, 'papareli');
  await espera(1500); await foto(m, '91-papareli-botoes');
  await m.evaluate(congela);
  const prepara = (acao, dx, extra = '') => `(() => { window.qAgora = 0; const l = jogo.scene.getScene('luta'); const [p, o] = l.lutadoras; const [cp, co] = l.controles.comandos; l.controles.le = () => {}; l.treino.modo = 'manual';
    const passo = () => { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); };
    Object.assign(cp, { andar: 0, defesa: false }); Object.assign(co, { andar: 0, defesa: false }); for (let i = 0; i < 170; i++) passo();
    Object.assign(p, { x: -${dx}, vx: 0, vida: 100, recargas: [0, 0, 0], ultimo: null }); Object.assign(o, { x: ${dx}, vx: 0, vida: 100, sofridos: 0, salva: 0 }); passo(); ${acao ? `cp.apertos.push('${acao}');` : ''} ${extra} })()`;
  const vida = () => m.evaluate(() => jogo.scene.getScene('luta').lutadoras.map((l) => +l.vida.toFixed(1)));
  await tira(m, '92-papareli-soco', [1, 4, 6, 10, 15], prepara('soco', 95)); let v = await vida(); if (v[1] !== 95) erros.push('soco: ' + v);
  await tira(m, '93-papareli-chute', [2, 6, 10, 16, 24], prepara('chute', 110)); v = await vida(); if (v[1] !== 90) erros.push('chute: ' + v);
  await tira(m, '94-papareli-prep', [6, 14, 21, 30, 40, 48], prepara('esp1', 330)); await m.evaluate(() => { for (let i = 0; i < 40; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } }); v = await vida(); if (v[1] !== 92) erros.push('prep: ' + v);
  await tira(m, '95-papareli-anda', [6, 12, 18, 24, 30, 36], prepara('', 330, 'cp.andar = 1;'));
  await tira(m, '96-papareli-defesa', [2, 6, 14, 18, 24], prepara('', 95, "cp.defesa = true; for (let i = 0; i < 12; i++) passo(); co.apertos.push('chute');"));
  await tira(m, '97-papareli-apanha', [4, 9, 14, 20, 28], prepara('', 95, "co.apertos.push('chute');"));
  await tira(m, '98-papareli-cai', [8, 16, 26, 40, 60, 90], prepara('', 95, "p.vida = 3; co.apertos.push('chute');"));
  // AGENDA: prende, responde, solta se remarcar, e pular escapa.
  const { passo, arma, ve, confere, pula, cena, volta } = bancada(m);
  // A queda acabou com a luta: comeca outra, limpa.
  await m.evaluate(() => { jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({ revanche: true }); }); await passo(260);
  const agenda = async (remarca, extra = '') => {
    await m.evaluate((r) => { const l = jogo.scene.getScene('luta'); l.lutadoras[0].p.especiais[1].remarca = r; l.lutadoras[0].recargas = [0, 0, 0]; l.lutadoras[0].ultimo = null; }, remarca);
    await passo(200); await arma('esp2');
    let presa = 0; for (let i = 0; i < 170; i++) { if (extra && i === 24) await m.evaluate(extra); await passo(1); if ((await ve()).estado === 'presa') presa++; }
    return presa;
  };
  const tempos = [await agenda(0), await agenda(1), await agenda(0, "jogo.scene.getScene('luta').controles.comandos[1].apertos.push('pulo')")];
  confere('agenda prende 90, remarcada solta antes, pulo escapa', tempos[0] === 90 && tempos[1] > 30 && tempos[1] < 60 && tempos[2] === 0, tempos);
  await m.evaluate(() => { const [p] = jogo.scene.getScene('luta').lutadoras; p.p.especiais[1].remarca = 0; p.recargas = [0, 0, 0]; p.ultimo = null; });
  await passo(200); await arma('esp2'); await volta('110-agenda', [12, 24, 40, 60, 95, 138]);
  await passo(200); await m.evaluate(() => { jogo.scene.getScene('luta').lutadoras[1].vida = 100; });
  await cena('mana2', '111-lugar-de-fala', [10, 40, 70, 95, 125, 150, 170, 200, 214, 225, 245, 270, 300, 325, 335, 350, 380, 415]);
  v = await ve(); confere('volta surda', v.estado === 'surda' && v.barra === 0, v);
  await volta('112-surda-volta', [14, 55, 95, 135, 330, 385]);
  v = await ve(); confere('lugar de fala tira 32', v.vida === 68, v);
  // BABADO!: um bichinho de cada vez. O ROLÊ: tres rolês e volta lerda.
  for (const [i, nome] of ['bichoa', 'bichob', 'bichoc'].entries()) {
    await passo(420); await m.evaluate((i) => { const l = jogo.scene.getScene('luta'); const [p, o] = l.lutadoras; const e = p.p.especiais[2]; e.todos ??= e.sorteia; e.sorteia = [e.todos[i]]; p.recargas = [0, 0, 0]; p.ultimo = null; o.semOuvido = 0; }, i);
    await arma('esp3', 'a.x = -330; b.x = 330;'); await volta(`116-${nome}`, [12, 20, 27, 34, 44, 54]); await passo(20);
    v = await ve(); confere(`${nome} tira 10`, v.vida === 90, v);
  }
  await passo(200); await cena('mana1', '117-o-role', [10, 50, 86, 100, 130, 165, 180, 220, 250, 270, 300, 328, 345, 380, 420]);
  v = await ve(); confere('volta cansada', v.estado === 'viagem' && v.barra === 50, v);
  await volta('118-o-role-volta', [10, 40, 70, 100, 140, 200]); v = await ve(); confere('o role tira 20 e deixa lerda', v.vida === 80 && v.lerda > 0, v);
  // Entrelinhas: ela comenta o golpe e a outra responde.
  await passo(260); await m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [p, o] = l.lutadoras; p.x = -170; o.x = 170; p.p.tiradas.acerta.splice(1); l.proximaTirada = 0; l.tirada(p, o, 1); });
  await volta('113-tirada', [50, 140]);
  const falas = await m.evaluate(() => jogo.scene.getScene('luta').baloes.map((b) => b.texto.text)); confere('tirada e resposta', falas.join() === 'EU NÃO FALEI NADA.,MAS PENSOU!', falas);
  await passo(260); await m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [p, o] = l.lutadoras; p.x = -170; o.x = 170; p.p.tiradas.acerta.splice(0, 1, ['ADORO UMA PIIII BEM QUENTINHA.', 'QUÊ?!', 'SOPA, GENTE. SOPA.']); l.proximaTirada = 0; l.tirada(p, o, 1); });
  await volta('114-piiii', [50, 140, 235]);
  await passo(260); await m.evaluate(() => { const l = jogo.scene.getScene('luta'); const [p, o] = l.lutadoras; p.p.tiradas.acerta.splice(0, 1, ['VOCÊ NEM SABE ONDE EU...', 'NÃO QUERO SABER!', 'ESTACIONEI.']); l.proximaTirada = 0; l.tirada(p, o, 1); });
  await volta('115-bichinho', [50, 140, 235]);
  await arma('mana2', 'b.vida = 10;'); await passo(40); await pula(); await passo(170);
  v = await ve(); confere('nocaute pelo lugar de fala', v.vida === 0 && v.estado === 'caida', v);
}

if (parte === 'velha') {
  const m = await abre(844, 390, 1.5, true, 'velha');
  await espera(1500);
  await foto(m, '70-velha-botoes');
  await m.evaluate(congela);
  const confere = (nome, ok, veio) => { if (!ok) erros.push(`${nome}: ${JSON.stringify(veio)}`); };
  // v = Velha (jogadora), o = Matilda. Cada luta comeca limpa, com as duas paradas.
  const roda = (acao, dx, quadros, outra = {}) => m.evaluate((acao, dx, quadros, outra) => {
    const l = jogo.scene.getScene('luta'); const [v, o] = l.lutadoras; const [cv, co] = l.controles.comandos;
    l.controles.le = () => {}; l.treino.modo = 'manual';
    const passo = () => { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); };
    Object.assign(cv, { andar: 0, defesa: false }); Object.assign(co, { andar: 0, defesa: false });
    for (let i = 0; i < 170; i++) passo();
    Object.assign(v, { x: -dx, vx: 0, vida: 100, recargas: [0, 0, 0], ultimo: null, sofridos: 0, salva: 0 }); Object.assign(o, { x: dx, vx: 0, vida: 100, sofridos: 0, salva: 0 });
    co.defesa = !!outra.defesa;
    passo(); cv.apertos.push(acao);
    let presa = 0;
    for (let i = 0; i < quadros; i++) { if (i === outra.pula) co.apertos.push('pulo'); passo(); if (o.estado === 'presa') presa++; }
    return { tirou: +(100 - o.vida).toFixed(1), presa, foi: Math.round(o.x - dx), repete: v.pronto(2), estado: v.estado };
  }, acao, dx, quadros, outra);
  let v = await roda('esp1', 330, 90); confere('chinelo acerta de longe', v.tirou === 8, v);
  v = await roda('esp1', 330, 90, { defesa: true }); confere('chinelo defendido', v.tirou === 1.2, v);
  v = await roda('esp2', 130, 80); confere('bafo acerta de perto e joga longe', v.tirou === 10 && v.foi > 120, v);
  v = await roda('esp2', 420, 80); confere('bafo nao alcanca longe', v.tirou === 0, v);
  v = await roda('esp3', 260, 170); confere('fumaceira prende', v.presa === 85 && !v.repete, v);
  v = await roda('esp3', 260, 170, { pula: 24 }); confere('pular escapa da fumaceira', v.presa === 0, v);
  v = await roda('soco', 105, 12); confere('soco acerta', v.tirou === 5, v);
  v = await roda('chute', 105, 16); confere('chute acerta', v.tirou === 9, v);
  // Contra a Velha: no modo "bate" a maquina usa os especiais dela.
  const tira3 = async (nome, acao, dx, quadros, prepara = '') => {
    await roda("defesa", dx, 1);
    const fotos = [];
    let q = 0;
    for (const em of quadros) {
      const b = await m.evaluate((n, acao, dx, prepara) => {
        const l = jogo.scene.getScene('luta'); const [v, o] = l.lutadoras; const [cv, co] = l.controles.comandos;
        if (acao) { v.recargas = [0, 0, 0]; v.ultimo = null; new Function('v', 'o', 'cv', 'co', prepara)(v, o, cv, co); if (acao !== 'nada') cv.apertos.push(acao); }
        for (let i = 0; i < n; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); }
        window.tempo += 0.01; jogo.step(window.tempo, 0.01); return jogo.canvas.toDataURL('image/png');
      }, em - q, q ? '' : acao, dx, prepara);
      q = em;
      const img = sharp(Buffer.from(b.split(',')[1], 'base64')); const { width } = await img.metadata();
      fotos.push(await img.extract({ left: Math.round(width / 2 - 520), top: 110, width: 1040, height: 560 }).resize(520).png().toBuffer());
    }
    await sharp({ create: { width: 2080, height: 280 * Math.ceil(fotos.length / 4), channels: 3, background: '#000' } }).composite(fotos.map((input, i) => ({ input, left: (i % 4) * 520, top: Math.floor(i / 4) * 280 }))).png().toFile(`capturas/${nome}.png`);
  };
  await tira3('71-velha-soco-chute', 'soco', 105, [2, 4, 6, 12, 17, 20], '');
  await tira3('72-velha-chute', 'chute', 105, [3, 7, 9, 16, 24, 28], '');
  await tira3('73-chinelo', 'esp1', 300, [6, 12, 17, 20, 26, 34, 40, 46]);
  await tira3('74-bafo', 'esp2', 150, [8, 16, 21, 26, 32, 38, 46, 60]);
  await tira3('75-fumaceira', 'esp3', 230, [10, 20, 30, 40, 50, 80, 128, 138]);
  await tira3('76-velha-apanha', 'nada', 105, [6, 9, 14, 20], "co.apertos.push('chute');");
  await tira3('77-velha-defende', 'nada', 105, [3, 8, 12, 16], "cv.defesa = true; co.apertos.push('chute');");
  await tira3('79-velha-vence', 'soco', 105, [150, 161, 172, 183, 194, 205, 260, 330], 'o.vida = 1;');
  await m.evaluate(() => { jogo.scene.getScene('placar').scene.stop(); jogo.scene.getScene('luta').scene.restart({ revanche: true }); for (let i = 0; i < 20; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } });
  await tira3('78-velha-cai', 'nada', 105, [10, 40, 60, 90, 110, 140, 200, 300], "v.vida = 1; co.apertos.push('chute');");
  await m.close();
  const b = await abre(844, 390, 1, true);
  await espera(800);
  await b.evaluate(congela);
  const usou = await b.evaluate(() => {
    const l = jogo.scene.getScene('luta'); const [a, v] = l.lutadoras; const visto = new Set(); l.treino.modo = 'bate'; l.controles.le = () => {};
    for (let i = 0; i < 3600; i++) { a.vida = v.vida = 100; window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); if (v.especial) visto.add(v.especial.nome); }
    return [...visto];
  });
  confere('a maquina usa os tres especiais', usou.length === 3, usou);
  await b.close();
}

if (parte === 'fluidez') {
  const m = await abre(1440, 810, 1, false);
  await espera(1500);
  await m.evaluate(congela);
  const confere = (nome, ok, veio) => { if (!ok) erros.push(`${nome}: ${JSON.stringify(veio)}`); };
  // Roda `quadros` passos; em cada quadro de `plano` faz alguma coisa. Devolve o que mudou.
  const roda = (quadros, plano = {}, prepara = '') => m.evaluate((quadros, plano, prepara) => {
    const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; const [c, d] = l.controles.comandos;
    l.controles.le = () => {};
    if (prepara !== 'segue') {
      Object.assign(a, { x: -110, vx: 0, y: 0, vida: 100, barra: 100, recargas: [0, 0, 0], golpe: null, especial: null, salva: 0, sofridos: 0, ultimo: null }); a.muda('livre');
      Object.assign(b, { x: 130, vx: 0, y: 0, vida: 100, golpe: null, salva: 0, sofridos: 0, cura: null }); b.muda('livre');
      c.andar = d.andar = 0; c.defesa = d.defesa = false; c.apertos.length = 0;
      if (prepara) new Function('a', 'b', 'c', 'd', prepara)(a, b, c, d);
    }
    const linha = []; let vida = b.vida, livre = true, seguidos = 0, maior = 0;
    for (let i = 0; i < quadros; i++) {
      const p = plano[i] ?? plano['*'];
      if (p) for (const x of [p].flat()) { if (x === '>') c.andar = 1; else if (x === '<') c.andar = -1; else if (x === '0') c.andar = 0; else if (x === 'guarda') c.defesa = true; else c.apertos.push(x); }
      window.tempo += 16.6667; jogo.step(window.tempo, 16.6667);
      if (['livre', 'defesa'].includes(b.estado)) { livre = true; seguidos = 0; }
      if (b.vida < vida - 0.01) { linha.push([i, +(vida - b.vida).toFixed(2), livre ? 'solta' : 'combo', a.estado]); livre = false; seguidos++; maior = Math.max(maior, seguidos); }
      vida = b.vida;
    }
    return { acertos: linha, maior, a: a.estado, b: b.estado, ax: Math.round(a.x), bx: Math.round(b.x), cena: jogo.scene.isActive('cinema') };
  }, quadros, plano, prepara);

  // 1. Emenda: soco, soco, soco, chute, urso, tudo sem ela conseguir reagir.
  const aperta = { 0: 'soco', 8: 'soco', 18: 'soco', 32: 'chute', 50: 'esp1' };
  let v = await roda(130, aperta); console.log('sequencia:', JSON.stringify(v.acertos));
  confere('soco soco soco chute urso emendam', v.acertos.length === 5 && v.acertos.slice(1).every((x) => x[2] === 'combo'), v);
  confere('cada acerto tira menos', v.acertos[3]?.[1] < 9, v);
  v = await roda(60, { 0: 'chute', 14: 'mana2' }); confere('chute emenda na Forca', v.cena, v);
  await m.evaluate(() => jogo.scene.getScene('cinema').acaba()); await roda(3);
  // 2. Errou: solta as pernas antes do fim.
  const solta = async (plano) => m.evaluate((plano) => { const l = jogo.scene.getScene('luta'); const [a, b] = l.lutadoras; const [c] = l.controles.comandos; a.x = -500; b.x = 500; a.vx = 0; a.muda('livre'); c.andar = 0; c.defesa = false; c.apertos.length = 0; c.apertos.push('chute'); let n = 0; do { if (n === 2) c.andar = plano; window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); n++; } while (a.estado === 'golpe' || n < 3); c.andar = 0; return n; }, plano);
  const [parada, andando] = [await solta(0), await solta(1)]; console.log('chute no ar: parada', parada, 'quadros, andando', andando);
  confere('andar corta o fim do golpe', andando <= parada - 7, { parada, andando });
  // 3. No ar, e emenda ao cair.
  v = await roda(75, { 0: 'pulo', 22: 'chute', 37: 'soco', 44: 'soco' }); console.log('voadora:', JSON.stringify(v.acertos));
  confere('voadora acerta e emenda no chao', v.acertos.length >= 2 && v.acertos[0][3] === 'aereo' && v.acertos[1][2] === 'combo', v);
  v = await roda(45, { 0: 'pulo', 8: 'soco', 24: 'soco', 30: 'chute' }, 'b.x = 540; a.x = -500;'); confere('um golpe por pulo e cai em pe', v.a === 'livre' || v.a === 'golpe', v);
  // 4. Corrida e recuo.
  v = await roda(16, { 0: 'correD' }, 'a.x = -400; b.x = 400;'); const foi = v.ax + 400;
  v = await roda(16, { 0: 'correE' }, 'a.x = -100; b.x = 400;'); const voltou = -100 - v.ax; console.log('corre', foi, 'px, recua', voltou, 'px');
  confere('corre e recua', foi > 130 && voltou > 110, { foi, voltou });
  // Ninguem prende ninguem para sempre.
  for (const [nome, plano] of [['so soco', { '*': 'soco' }], ['soco e chute', Object.fromEntries(Array.from({ length: 600 }, (_, i) => [i, i % 3 ? 'soco' : 'chute']))], ['correndo atras', Object.fromEntries(Array.from({ length: 600 }, (_, i) => [i, ['soco', 'soco', 'chute', 'correD'][Math.floor(i / 4) % 4]]))]]) {
    v = await roda(600, plano, 'b.vida = 100000; b.p = { ...b.p, vida: 100000 };'); console.log(`${nome}: maior sequencia ${v.maior}`);
    confere(`${nome} nao pode ser infinito`, v.maior <= 7, v.maior);
  }
  // Capturas.
  const tira2 = async (nome, quadros, plano, prepara) => { await roda(1, {}, prepara); const fotos = []; let q = 0; for (const em of quadros) { const p = {}; for (const [k, x] of Object.entries(plano)) if (k >= q && k < em) p[k - q] = x; await roda(em - q, p, 'segue'); q = em; const b = await m.evaluate(() => { window.tempo += 0.01; jogo.step(window.tempo, 0.01); return jogo.canvas.toDataURL('image/png'); }); const img = sharp(Buffer.from(b.split(',')[1], 'base64')); const { width } = await img.metadata(); fotos.push(await img.extract({ left: Math.round(width / 2 - 440), top: 90, width: 880, height: 560 }).resize(440).png().toBuffer()); } await sharp({ create: { width: 1760, height: 280 * Math.ceil(fotos.length / 4), channels: 3, background: '#000' } }).composite(fotos.map((input, i) => ({ input, left: (i % 4) * 440, top: Math.floor(i / 4) * 280 }))).png().toFile(`capturas/${nome}.png`); };
  await tira2('60-corre-e-emenda', [3, 6, 9, 13, 16, 19, 24, 29, 34, 38, 42, 47], { 0: 'correD', 9: 'soco', 17: 'soco', 27: 'soco', 38: 'chute' }, 'a.x = -400; b.x = 60;');
  await tira2('61-voadora', [6, 14, 20, 25, 28, 32, 38, 44], { 0: ['pulo', '>'], 22: 'chute', 37: 'soco' }, 'a.x = -330; b.x = 60;');
  await m.close();

  // Dois toques de verdade, no teclado e no dedo.
  const t = await abre(844, 390, 1.5, true); await espera(1500);
  // Anota toda troca de estado, sem depender de olhar na hora certa, e quantos quadros o jogo andou.
  await t.evaluate(() => { const l = jogo.scene.getScene('luta'); const [eu] = l.lutadoras; const muda = eu.muda.bind(eu); window.trocas = []; window.quadros = 0; eu.muda = (e) => { window.trocas.push(`${window.quadros}:${e}`); muda(e); }; l.events.on('update', () => window.quadros++); });
  const viu = async (faz) => {
    await t.evaluate(() => { window.trocas = []; window.quadros = 0; });
    await faz();
    await t.waitForFunction('window.quadros >= 15', { timeout: 8000 });
    return t.evaluate(() => window.trocas.some((x) => x.endsWith(':corre')));
  };
  const ponto = await t.evaluate(() => { const b = { x: 272, y: 560 }; const r = jogo.canvas.getBoundingClientRect(); return [r.left + (b.x / jogo.scale.width) * r.width, r.top + (b.y / jogo.scale.height) * r.height]; });
  if (!(await viu(async () => { await Promise.all([t.touchscreen.tap(...ponto), t.touchscreen.tap(...ponto)]); }))) erros.push('dois toques no dedo nao correu');
  await espera(400);
  if (await viu(async () => { await t.touchscreen.tap(...ponto); await espera(450); await t.touchscreen.tap(...ponto); })) erros.push('dois toques lentos nao deviam correr');
  await espera(300);
  await t.evaluate(() => { window.horas = []; addEventListener('keydown', (e) => window.horas.push(Math.round(e.timeStamp))); });
  // Manda tudo de uma vez, na ordem: desce, sobe, desce, sobe.
  if (!(await viu(() => Promise.all([t.keyboard.down('KeyA'), t.keyboard.up('KeyA'), t.keyboard.down('KeyA'), t.keyboard.up('KeyA')])))) erros.push(`dois toques no teclado nao recuou, horas ${await t.evaluate(() => JSON.stringify([window.horas, window.trocas, window.quadros, jogo.scene.getScene('luta').lutadoras[0].estado]))}`);
  await t.close();
}

if (parte === 'entrada') {
  const a = await nav.newPage();
  a.on('pageerror', (e) => erros.push(String(e)));
  a.on('console', (m) => ['error', 'warn'].includes(m.type()) && erros.push(m.text()));
  await a.setViewport({ width: 844, height: 390, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const fotos = [];
  for (const eu of ['matilda', 'velha']) {
    await a.goto(url + '=abertura');
    await a.waitForFunction('window.jogo?.scene.isActive("abertura")', { timeout: 15000 });
    await a.evaluate(() => jogo.scene.getScene('abertura').acaba());
    await a.waitForFunction('jogo.scene.isActive("menu")');
    await a.evaluate(() => jogo.scene.getScene('menu').scene.start('selecao'));
    await a.waitForFunction('jogo.scene.isActive("selecao")');
    await a.evaluate(() => { jogo.loop.stop(); window.tempo = performance.now(); });
    const passo = (n) => a.evaluate((n) => { for (let i = 0; i < n; i++) { window.tempo += 16.6667; jogo.step(window.tempo, 16.6667); } }, n);
    await a.evaluate((eu) => jogo.scene.getScene('selecao').escolhe(eu), eu);
    await passo(2);
    let q = 0;
    for (const em of eu === 'matilda' ? [15, 45, 75, 105, 118, 150, 185, 225, 350] : [60, 150, 200]) {
      await passo(em - q); q = em;
      const b = await a.evaluate(() => { window.tempo += 0.01; jogo.step(window.tempo, 0.01); return jogo.canvas.toDataURL('image/png'); });
      const img = sharp(Buffer.from(b.split(',')[1], 'base64'));
      if (eu === 'matilda' && em === 150) await img.clone().toFile('capturas/56-olho.png');
      fotos.push(await img.resize(640).png().toBuffer());
      if (em === 45 && (await a.evaluate(() => jogo.scene.isActive('placar')))) erros.push('placar apareceu durante a entrada');
    }
    if (eu === 'matilda' && !(await a.evaluate(() => { const l = jogo.scene.getScene('luta'); return jogo.scene.isActive('placar') && l.lutadoras.every((x) => x.estado === 'livre' && Math.abs(x.x) === 270 && x.y === 0); }))) erros.push('a entrada nao terminou com as duas no lugar: ' + JSON.stringify(await a.evaluate(() => ({ placar: jogo.scene.isActive('placar'), t: jogo.scene.getScene('luta').lutadoras.map((x) => [x.estado, x.x, x.y]) }))));
    if (eu === 'velha') { await a.evaluate(() => jogo.scene.getScene('luta').input.emit('pointerup')); await passo(3); if (!(await a.evaluate(() => jogo.scene.isActive('placar')))) erros.push('toque nao pulou a entrada'); }
  }
  const meta = await sharp(fotos[0]).metadata();
  await sharp({ create: { width: 1920, height: meta.height * 4, channels: 3, background: '#000' } }).composite(fotos.map((input, i) => ({ input, left: (i % 3) * 640, top: Math.floor(i / 3) * meta.height }))).png().toFile('capturas/55-entrada.png');
  await a.close();
}

if (parte === 'abertura') {
  const a = await nav.newPage();
  a.on('pageerror', (e) => erros.push(String(e)));
  a.on('console', (m) => ['error', 'warn'].includes(m.type()) && erros.push(m.text()));
  await a.setViewport({ width: 844, height: 390, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const ativa = (cena) => a.evaluate((c) => jogo.scene.isActive(c), cena);
  const entra = async () => {
    await a.goto(url + '=abertura');
    await a.waitForFunction('window.jogo?.scene.isActive("abertura")', { timeout: 15000 });
    await espera(600);
    await a.touchscreen.tap(300, 150); // o primeiro toque libera o som e comeca
    await a.waitForFunction('jogo.scene.isActive("cinema")', { timeout: 15000 }).catch(() => erros.push('o toque nao comecou a abertura'));
  };
  await entra();
  const planos = await a.evaluate(() => jogo.scene.getScene('cinema').roteiro.planos.length);
  const faltou = await a.evaluate(() => jogo.scene.getScene('cinema').roteiro.planos.flatMap((p) => p.camadas).flatMap((c) => [c.imagem, ...(c.mundo?.atores ?? []).map((o) => o.imagem ?? (o.peca && `pecas/${o.peca[0]}`))]).filter((n) => n && !jogo.textures.exists(`cena-${n.replace('/', '-')}`)));
  if (faltou.length) erros.push('sem imagem: ' + [...new Set(faltou)].join(', '));
  for (let i = 0; i < planos; i++) {
    // Cada toque adianta um plano; o relogio vai para o meio dele, para o texto ja estar inteiro.
    const r = await a.evaluate((i) => { const c = jogo.scene.getScene('cinema'); if (c.plano === i) c.t = c.roteiro.planos[i].dura * 0.4; const { texto } = c; return { plano: c.plano, cabe: texto.x - texto.width / 2 >= 0 && texto.x + texto.width / 2 <= jogo.scale.width && texto.y + texto.height / 2 <= jogo.scale.height }; }, i);
    if (r.plano !== i) erros.push(`esperava o plano ${i}, veio ${r.plano}`);
    await espera(120);
    if (!r.cabe) erros.push(`texto do plano ${i} nao cabe`);
    if (i % 3 === 0) await foto(a, `40-abertura-${i + 1}`);
    await a.evaluate((i) => { const c = jogo.scene.getScene('cinema'); if (c.plano === i) c.t = 500; }, i);
    await a.touchscreen.tap(300, 150);
    await espera(120);
  }
  await a.waitForFunction('jogo.scene.isActive("menu")', { timeout: 5000 }).catch(() => erros.push('a historia nao terminou no menu'));
  await entra();
  await espera(300);
  await a.touchscreen.tap(790, 18);
  await espera(900);
  if (!(await ativa('menu')) || (await ativa('cinema'))) erros.push('PULAR nao foi para o menu');
  if (await ativa('luta')) erros.push('PULAR ja escolheu personagem');
  await a.close();
}

if (parte === 'telas') {
const pe = await nav.newPage();
await pe.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await pe.goto(url);
await espera(1500);
await foto(pe, '11-em-pe');
await pe.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await espera(800);
await foto(pe, '12-virou');
await pe.close();

const pc = await abre(1440, 810, 1, false);
await espera(1200);
const xs = await estado(pc);
await pc.keyboard.down('ArrowRight');
await espera(400);
await pc.keyboard.up('ArrowRight');
await pc.keyboard.press('KeyF');
await espera(130);
await foto(pc, '13-pc');
const depois = await estado(pc);
console.log('teclado:', JSON.stringify(xs), JSON.stringify(depois));
if (depois[0].x <= xs[0].x) erros.push('a seta nao andou com a jogadora 1');
if (depois[1].x < xs[1].x) erros.push('a parceira andou sozinha no modo parada');
await pc.close();

// Caminho de verdade: toca na carta da Velha, joga com ela, muda o modo e volta para a escolha.
const s = await nav.newPage();
s.on('pageerror', (e) => erros.push(String(e)));
await s.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await s.goto(url);
await s.waitForFunction('window.jogo?.scene.isActive("selecao")', { timeout: 15000 });
await espera(500);
await foto(s, '21-selecao');
const toca = async (cena, acha) => {
  const [x, y] = await s.evaluate((cena, acha) => {
    const o = jogo.scene.getScene(cena).children.list.find((o) => (o.text ?? '').startsWith(acha) || o.list?.some((f) => f.text === acha));
    const b = o.getBounds(), q = jogo.canvas.getBoundingClientRect();
    return [q.left + (b.centerX / jogo.scale.width) * q.width, q.top + (b.centerY / jogo.scale.height) * q.height];
  }, cena, acha);
  await s.touchscreen.tap(x, y);
  await espera(300);
};
await toca('selecao', 'SOU EU!'); await espera(400);
await toca('selecao', '< VOLTAR'); await espera(400);
if (await s.evaluate(() => jogo.scene.getScene('selecao').cartas.length !== 6)) erros.push('VOLTAR nao trouxe as cartas de volta');
await s.evaluate(() => jogo.scene.getScene('selecao').anda(1)); await toca('selecao', 'SOU EU!'); await espera(500);
await toca('selecao', 'BORA!');
await s.waitForFunction('jogo.scene.isActive("placar")', { timeout: 5000 });
await espera(1200);
const quem = await s.evaluate(() => jogo.scene.getScene('luta').lutadoras.map((l) => l.p.id).join());
if (quem !== 'velha,matilda') erros.push('escolhi a Velha e veio ' + quem);
const pausa = () => s.evaluate(() => jogo.scene.getScene('placar').abrePausa());
await pausa(); await foto(s, '24-pausa');
if (!(await s.evaluate(() => jogo.scene.isPaused('luta')))) erros.push('a pausa nao parou a luta');
await toca('placar', 'ELA:');
if ((await s.evaluate(() => jogo.scene.getScene('luta').treino.modo)) !== 'defende') erros.push('o botao ELA nao mudou o modo');
await toca('placar', 'CONTINUAR');
if (!(await s.evaluate(() => jogo.scene.isActive('luta')))) erros.push('CONTINUAR nao voltou para a luta');
await foto(s, '22-velha-treina');
await pausa();
await toca('placar', 'TROCAR'); await espera(400);
if (!(await s.evaluate(() => jogo.scene.isActive('selecao') && !jogo.scene.isActive('luta') && !jogo.scene.isActive('placar')))) erros.push('TROCAR nao voltou para a escolha');
await s.evaluate(() => { const c = jogo.scene.getScene('selecao'); while (c.foco !== 0) c.anda(-1); }); await toca('selecao', 'SOU EU!'); await espera(500);
await toca('selecao', 'BORA!');
await s.waitForFunction('jogo.scene.isActive("placar")', { timeout: 5000 });
await espera(1200);
await pausa(); await toca('placar', 'ESPERA:'); await toca('placar', 'CONTINUAR');
await foto(s, '23-matilda-treina');
console.log('selecao:', quem, '-> trocou para', await s.evaluate(() => jogo.scene.getScene('luta').lutadoras[0].p.id));
}
console.log(`[${parte}] erros:`, erros.length ? [...new Set(erros)].join('\n') : 'nenhum');
await nav.close();
await servidor.close();
process.exit(erros.length ? 1 : 0);
