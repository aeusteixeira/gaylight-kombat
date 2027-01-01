// Recorta assets/folhas/<id>.png em um atlas por personagem (src/gerado/<id>.webp + .json).
//
// Convencao da folha: 7 poses, lidas da esquerda para a direita e de cima para baixo:
//   parada, soco, chute, especial, apanha, caida, vitoria     (todas olhando para a direita)
// O fundo pode ser transparente ou de cor lisa. Efeitos soltos do corpo viram imagens separadas.
//
// Mais poses soltas: <id>-2.png, <id>-3.png... A pose repetida na folha de numero maior ganha.
// Sequencia de quadros de uma pose: <id>-<pose>.png (velha-andar.png, matilda-soco.png). O script
// conta os quadros. Em golpe, o penultimo e o do impacto; em defesa, o ultimo e o de levar o golpe.
//
// O mesmo vale em pasta: <id>/<acao>.png (matilda/parada.png). Nela os quadros sao alinhados pela
// cabeca e pela base; andando usa o tronco, para nao perder a inclinacao.
//
// No .json da sequencia: "referencia" e o quadro sentado que da o tamanho, "impacto" e o quadro em que
// o golpe acerta, "alinha" e "tronco" (cabeca se mexe), "linha" (todos na mesma altura do desenho) ou
// "queda" (guarda a altura de cada quadro). "efeito": true vai para o atlas <id>-efeitos, sem corpo.
//
// Folha com outras poses ou outra ordem: crie o .json de mesmo nome (tudo opcional):
//   { "poses": ["parada", "defesa", "efeito_soco"], "escala": { "chute": 1.1 }, "opaco": 248 }
// "centros" diz onde fica o meio do corpo em cada quadro (fracao da largura), para quem nao tem cabeca.
// "opaco" mais alto (ate 255) solta um efeito que ficou grudado no corpo.
// "caixas": { "efeito_soco": [x0, y0, x1, y1] } junta num desenho so tudo que estiver na area.
// "semEfeito": ["defesa"] ignora os desenhos soltos perto daquela pose.
// "quadros": 4, em efeito: a folha tem 4 casas iguais e tudo que estiver em cada uma e um desenho so (notas voando).
// "efeito_<pose>" e um desenho so do efeito (fumaca, urso); ele e encaixado na ponta da mao ou do pe.
import sharp from 'sharp';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

const ENTRADA = process.argv[2] ?? 'assets/folhas';
const SAIDA = process.argv[3] ?? 'src/gerado';
const POSES = ['parada', 'soco', 'chute', 'especial', 'apanha', 'caida', 'vitoria'];
const ALTURA = 340; // altura da pose parada no atlas, igual para todo mundo
const FOLGA = 3; // espaco entre recortes, evita vazamento de cor
const OPACO = 200; // neste alpha, corpo e efeito ainda estao separados
const COM_EFEITO = ['soco', 'chute', 'especial', 'defesa', 'poder', 'arremesso', 'barraca']; // o resto e enfeite: fica fora do atlas
const ACOES = { andando: 'andar', apanhando: 'apanha', caindo: 'caida' }; // nome do arquivo -> nome no jogo
const TENUE = 24; // abaixo disto e sujeira

const vizinhos = (p, W, H) => {
  const x = p % W;
  return [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p >= W ? p - W : -1, p < W * (H - 1) ? p + W : -1];
};

function componentes(W, H, dentro, minimo) {
  const visto = new Uint8Array(W * H);
  const fila = new Int32Array(W * H);
  const achados = [];
  for (let i = 0; i < W * H; i++) {
    if (visto[i] || !dentro(i)) continue;
    let ini = 0;
    let fim = 0;
    let [x0, y0, x1, y1] = [W, H, 0, 0];
    fila[fim++] = i;
    visto[i] = 1;
    while (ini < fim) {
      const p = fila[ini++];
      const x = p % W;
      const y = (p / W) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (const n of vizinhos(p, W, H)) {
        if (n >= 0 && !visto[n] && dentro(n)) {
          visto[n] = 1;
          fila[fim++] = n;
        }
      }
    }
    if (fim >= minimo) achados.push({ px: fila.slice(0, fim), x0, y0, x1, y1 });
  }
  return achados;
}

/**
 * Sobra da cor do fundo misturada com sombra: buraco pequeno entre os dedos, risco na borda.
 * Mede so o excesso das cores do fundo, entao pega tambem o magenta escuro.
 */
function limpaVazamento(d, W, H, cor, fora) {
  const fortes = [0, 1, 2].filter((c) => cor[c] > 128);
  const fracas = [0, 1, 2].filter((c) => cor[c] <= 128);
  const excesso = (p) => Math.min(...fortes.map((c) => d[p * 4 + c])) - Math.max(...fracas.map((c) => d[p * 4 + c]));
  for (const c of componentes(W, H, (p) => !fora[p] && excesso(p) > 110, 3)) c.px.forEach((p) => (fora[p] = 1));
  let frente = [];
  for (let p = 0; p < W * H; p++) if (fora[p]) frente.push(p);
  const visto = Uint8Array.from(fora);
  for (let passo = 0; passo < 4; passo++) {
    const nova = [];
    for (const p of frente) for (const n of vizinhos(p, W, H)) {
      if (n < 0 || visto[n]) continue;
      visto[n] = 1;
      nova.push(n);
      const e = excesso(n);
      if (e > 60) fora[n] = 1;
      else if (e > 8) for (const c of fortes) d[n * 4 + c] -= e;
    }
    frente = nova;
  }
}

/** Fundo de cor lisa vira transparente. Folha que ja tem transparencia passa direto. */
function removeFundo(d, W, H) {
  const beira = [];
  for (let x = 0; x < W; x++) beira.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) beira.push(y * W, y * W + W - 1);
  if (beira.filter((p) => d[p * 4 + 3] < 10).length > beira.length / 2) return false;

  const mediana = (c) => beira.map((p) => d[p * 4 + c]).sort((a, b) => a - b)[beira.length >> 1];
  const cor = [0, 1, 2].map(mediana);
  const dist = (p) => Math.hypot(d[p * 4] - cor[0], d[p * 4 + 1] - cor[1], d[p * 4 + 2] - cor[2]);
  const vivo = Math.max(...cor) - Math.min(...cor) > 90; // verde ou magenta: nada na personagem tem essa cor
  const perto = vivo ? 95 : 45;
  const fora = new Uint8Array(W * H);
  const pilha = beira.filter((p) => dist(p) < perto);
  pilha.forEach((p) => (fora[p] = 1));
  while (pilha.length) {
    for (const n of vizinhos(pilha.pop(), W, H)) {
      if (n >= 0 && !fora[n] && dist(n) < perto) {
        fora[n] = 1;
        pilha.push(n);
      }
    }
  }
  // Buracos fechados (entre o braco e o corpo, dentro do cacho). Em fundo branco, so some o branco
  // neutro igual ao do fundo: estrela e papel sao um branco mais quente e ficam.
  const claro = (p) => Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) > 225;
  for (const c of componentes(W, H, (p) => !fora[p] && (vivo ? dist(p) < perto : dist(p) < 45 && claro(p)), vivo ? 12 : 20)) {
    const calor = c.px.reduce((t, p) => t + Math.max(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) - Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]), 0) / c.px.length;
    if (vivo || calor < 4.6) c.px.forEach((p) => (fora[p] = 1));
  }
  if (vivo) limpaVazamento(d, W, H, cor, fora);
  for (let volta = 0; volta < 2; volta++) {
   const borda = [];
   for (let p = 0; p < W * H; p++) {
    if (fora[p]) d[p * 4 + 3] = 0;
    else if (vizinhos(p, W, H).some((n) => n >= 0 && fora[n])) {
      // Borda misturada com o fundo: tira a cor do fundo e deixa translucida.
      borda.push(p);
      const a = Math.min(1, dist(p) / 200);
      for (let c = 0; c < 3; c++) d[p * 4 + c] = Math.max(0, Math.min(255, (d[p * 4 + c] - cor[c] * (1 - a)) / Math.max(a, 0.3)));
      d[p * 4 + 3] = Math.round(255 * a);
    }
   }
   borda.forEach((p) => (fora[p] = 2));
   if (volta) break;
   for (let p = 0; p < W * H; p++) if (fora[p] === 1) d[p * 4 + 3] = 0;
  }
  return true;
}

function ordemDeLeitura(corpos) {
  const linhas = [];
  for (const c of [...corpos].sort((a, b) => a.y0 + a.y1 - b.y0 - b.y1)) {
    const cy = (c.y0 + c.y1) / 2;
    const linha = linhas.find((l) => cy > l.y0 && cy < l.y1);
    if (linha) {
      linha.itens.push(c);
      linha.y0 = Math.min(linha.y0, c.y0);
      linha.y1 = Math.max(linha.y1, c.y1);
    } else linhas.push({ y0: c.y0, y1: c.y1, itens: [c] });
  }
  return linhas.flatMap((l) => l.itens.sort((a, b) => a.x0 - b.x0));
}

/** Centro da faixa vertical com mais massa: acha o tronco e ignora braco ou perna esticada. */
function centroDoTronco(corpo, W, faixa) {
  const col = new Float64Array(W + 1);
  for (const p of corpo.px) col[(p % W) + 1]++;
  for (let x = 1; x <= W; x++) col[x] += col[x - 1];
  let melhor = -1;
  let soma = 0;
  let n = 0;
  for (let x = corpo.x0; x + faixa <= Math.max(corpo.x1 + 1, corpo.x0 + faixa) && x + faixa <= W; x++) {
    const m = col[x + faixa] - col[x];
    if (m > melhor) [melhor, soma, n] = [m, x, 1];
    else if (m === melhor) [soma, n] = [soma + x, n + 1];
  }
  return n ? soma / n + faixa / 2 : (corpo.x0 + corpo.x1) / 2;
}

const limites = (partes) => ({
  x0: Math.min(...partes.map((c) => c.x0)),
  y0: Math.min(...partes.map((c) => c.y0)),
  x1: Math.max(...partes.map((c) => c.x1)),
  y1: Math.max(...partes.map((c) => c.y1)),
});

async function recorte(d, W, partes, fator) {
  const b = limites(partes);
  const w = b.x1 - b.x0 + 1;
  const h = b.y1 - b.y0 + 1;
  const saida = Buffer.alloc(w * h * 4);
  for (const parte of partes) {
    for (const p of parte.px) {
      const o = (((p / W) | 0) - b.y0) * w + (p % W) - b.x0;
      d.copy(saida, o * 4, p * 4, p * 4 + 4);
    }
  }
  const nw = Math.max(1, Math.round(w * fator));
  const nh = Math.max(1, Math.round(h * fator));
  const img = await sharp(saida, { raw: { width: w, height: h, channels: 4 } }).resize(nw, nh, { fit: 'fill' }).png().toBuffer();
  return { ...b, w: nw, h: nh, img };
}

function empacota(itens) {
  const LARGURA = 4090; // celular mais antigo nao abre imagem com lado maior que 4096
  let [x, y, alto, larg] = [0, 0, 0, 0];
  for (const i of [...itens].sort((a, b) => b.h - a.h)) {
    if (x + i.w > LARGURA) [x, y, alto] = [0, y + alto + FOLGA, 0];
    [i.x, i.y] = [x, y];
    x += i.w + FOLGA;
    alto = Math.max(alto, i.h);
    larg = Math.max(larg, x);
  }
  return [larg, y + alto];
}

/**
 * Separa a folha em pecas. Parte do que e opaco e desce o alpha nivel a nivel: cada pixel
 * suave vai para a peca vizinha mais opaca, entao a borda volta inteira sem juntar corpo e fumaca.
 */
function separa(d, W, H, opaco) {
  const pecas = componentes(W, H, (p) => d[p * 4 + 3] >= opaco, 30).map((c) => ({ ...c, px: [...c.px] }));
  const dono = new Int32Array(W * H);
  const niveis = Array.from({ length: opaco }, () => []);
  const entra = (p, i) => {
    dono[p] = i + 1;
    for (const n of vizinhos(p, W, H)) if (n >= 0 && !dono[n] && d[n * 4 + 3] > TENUE) niveis[Math.min(opaco - 1, d[n * 4 + 3])].push([n, i]);
  };
  pecas.forEach((c, i) => c.px.forEach((p) => (dono[p] = i + 1)));
  pecas.forEach((c, i) => c.px.forEach((p) => entra(p, i)));
  for (let nivel = opaco - 1; nivel > TENUE; ) {
    const proximo = niveis[nivel].pop();
    if (!proximo) {
      nivel--;
      continue;
    }
    const [p, i] = proximo;
    if (dono[p]) continue;
    pecas[i].px.push(p);
    entra(p, i);
    // Um vizinho mais opaco que o nivel atual so apareceu agora: volta para ele primeiro.
    while (nivel < opaco - 1 && niveis[nivel + 1].length) nivel++;
  }
  pecas.push(...componentes(W, H, (p) => !dono[p] && d[p * 4 + 3] > 60, 50).map((c) => ({ ...c, px: [...c.px] })));
  for (const c of pecas) {
    for (const p of c.px) {
      const x = p % W;
      const y = (p / W) | 0;
      c.x0 = Math.min(c.x0, x);
      c.x1 = Math.max(c.x1, x);
      c.y0 = Math.min(c.y0, y);
      c.y1 = Math.max(c.y1, y);
    }
  }
  return pecas.sort((a, b) => b.px.length - a.px.length);
}

/** Pedaco pequeno colado no corpo por uma divisa comprida e parte dele (ponta de folha), nao efeito. */
function devolveLascas(pecas, corpos, W, H) {
  const dono = new Map();
  corpos.forEach((c) => c.px.forEach((p) => dono.set(p, c)));
  return pecas.filter((e) => {
    const contato = new Map();
    for (const p of e.px) for (const n of vizinhos(p, W, H)) {
      const c = dono.get(n);
      if (c) contato.set(c, (contato.get(c) ?? 0) + 1);
    }
    const [c, n] = [...contato].sort((a, b) => b[1] - a[1])[0] ?? [];
    if (!c || n < Math.sqrt(e.px.length) * 0.8 || e.px.length > 250) return true;
    for (const p of e.px) c.px.push(p);
    Object.assign(c, limites([c, e]));
    return false;
  });
}

/** Ponta do golpe: o ponto mais a frente do corpo (mao, pe, cachimbo). */
function ponta(corpo, W) {
  const frente = corpo.px.filter((p) => p % W >= corpo.x1 - 6);
  return { x: corpo.x1, y: frente.reduce((s, p) => s + ((p / W) | 0), 0) / frente.length };
}

/** Meio da cabeca pelo topo do cranio: mais abaixo ja entram folha e mao levantada. */
function centroDaCabeca(corpo, W, altura) {
  const topo = corpo.px.filter((p) => ((p / W) | 0) < corpo.y0 + altura * 0.11);
  const xs = topo.map((p) => p % W);
  const [a, b] = [xs.reduce((m, x) => Math.min(m, x), W), xs.reduce((m, x) => Math.max(m, x), 0)];
  return { x: (a + b + 1) / 2, largura: b - a + 1 };
}

async function leFolha(nome, id, ref) {
  const semFim = basename(nome, extname(nome));
  const emPasta = nome.includes('/');
  const extra = join(ENTRADA, nome.replace(/\.\w+$/, '.json'));
  const opcoes = existsSync(extra) ? JSON.parse(readFileSync(extra, 'utf8')) : {};
  const sequencia = (emPasta ? (ACOES[semFim] ?? semFim) : semFim.slice(id.length + 1)).match(/^[a-z]+$/i)?.[0].toLowerCase();
  const { data: d, info } = await sharp(join(ENTRADA, nome)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  removeFundo(d, W, H);

  let pecas = separa(d, W, H, opcoes.opaco ?? OPACO);
  const porNome = {};
  for (const [chave, [x0, y0, x1, y1]] of Object.entries(opcoes.caixas ?? {})) {
    const dentro = (c) => (c.x0 + c.x1) / 2 > x0 && (c.x0 + c.x1) / 2 < x1 && (c.y0 + c.y1) / 2 > y0 && (c.y0 + c.y1) / 2 < y1;
    const partes = pecas.filter(dentro);
    if (!partes.length) throw new Error(`a caixa de ${chave} esta vazia`);
    pecas = pecas.filter((c) => !dentro(c));
    porNome[chave] = { ...limites(partes), px: partes.flatMap((c) => c.px) };
  }
  const grandes = pecas.filter((c) => c.px.length >= pecas[0].px.length * 0.25);
  const nomes = sequencia ? grandes.map((_, i) => `${sequencia}${i + 1}`) : (opcoes.poses ?? POSES);
  const principais = grandes.slice(0, nomes.length);
  if (principais.length < nomes.length) {
    throw new Error(`esperava ${nomes.length} desenhos separados e achei ${principais.length}. Ha poses encostadas, ou falta o .json com a lista de poses`);
  }
  ordemDeLeitura(principais).forEach((c, i) => (porNome[nomes[i]] = c));
  const corpos = Object.entries(porNome).filter(([n]) => !n.startsWith('efeito_'));
  principais.forEach((c) => (c.efeitos = []));
  const soltos = devolveLascas(pecas.filter((c) => !principais.includes(c)), principais, W, H);
  for (const e of soltos) {
    const longe = (c) => Math.hypot(Math.max(c.x0 - e.x1, e.x0 - c.x1, 0), Math.max(c.y0 - e.y1, e.y0 - c.y1, 0));
    principais.reduce((a, b) => (longe(b) < longe(a) ? b : a)).efeitos.push(e);
  }

  // Escala da folha: a pose parada define a altura. Sem ela, compara com a primeira folha.
  const parada = porNome.parada;
  const alto = (c) => c.y1 - c.y0 + 1;
  const mediana = (v) => v.sort((a, b) => a - b)[v.length >> 1];
  if (!parada && !ref) throw new Error('a primeira folha precisa da pose "parada"');
  const porArea = parada ? 0 : Math.sqrt(ref.area / mediana(corpos.map(([, c]) => c.px.length)));
  const porAltura = parada ? 0 : ALTURA / mediana(corpos.map(([, c]) => alto(c)));
  // Meio-termo: so a area erra com braco esticado, so a altura erra com pose abaixada.
  const modelo = sequencia && opcoes.referencia ? corpos[opcoes.referencia - 1][1] : null;
  const base = modelo ? ((ALTURA + 5) / alto(modelo)) * (opcoes.tamanho ?? 1) : parada ? ALTURA / alto(parada) : Math.sqrt(porArea * porAltura) * (opcoes.tamanho ?? 1);
  if (!parada) console.log(`  ${nome}: ${corpos.length} quadros, altura ${Math.round(mediana(corpos.map(([, c]) => alto(c))) * base)}`);
  const faixa = Math.round(parada ? (parada.x1 - parada.x0) * 0.6 : ref.faixa / base);

  const pelaCabeca = emPasta && sequencia !== 'andar' && !['tronco', 'queda'].includes(opcoes.alinha);
  const chao = opcoes.alinha === 'linha' ? modelo.y1 : Math.max(...corpos.map(([, c]) => c.y1));
  const cabecas = corpos.map(([, c]) => centroDaCabeca(c, W, ALTURA / base));
  if (emPasta) console.log(`    topo da cabeca: ${cabecas.map((c) => Math.round(c.largura * base)).join(', ')}`);
  // A cabeca fica onde estava em media sobre o tronco: alinha entre si sem deslocar a personagem.
  const desvio = corpos.reduce((t, [, c], i) => t + cabecas[i].x - centroDoTronco(c, W, faixa), 0) / corpos.length;

  const itens = [];
  const guarda = async (tipo, pose, partes, fator, ancora, mais = {}) => {
    const r = await recorte(d, W, partes, fator);
    // ox/oy: distancia do centro do recorte ate a base do corpo.
    itens.push({ tipo, pose, w: r.w, h: r.h, img: r.img, ...ancora(r), ...mais });
  };
  for (const [i, [pose, c]] of corpos.entries()) {
    // Pose desenhada em outro tamanho: area e altura mudam juntas. So uma delas mudando e braco esticado.
    let ajuste = opcoes.escala?.[pose] ?? 1;
    if (parada && opcoes.escala?.[pose] === undefined && pose !== 'caida') {
      const area = Math.sqrt(parada.px.length / c.px.length);
      const altura = alto(parada) / alto(c);
      if (Math.abs(area - 1) > 0.13 && Math.abs(area / altura - 1) < 0.08) ajuste = area;
    }
    if (ajuste !== 1) console.log(`  ${nome} ${pose}: escala x${ajuste.toFixed(2)}`);
    const fator = base * ajuste;
    const cx = opcoes.centros ? opcoes.centros[i] * W : pelaCabeca ? cabecas[i].x - desvio : centroDoTronco(c, W, faixa);
    const pe = opcoes.alinha === 'linha' ? chao : c.y1;
    const ancora = (r) => ({ ox: ((r.x0 + r.x1 + 1) / 2 - cx) * fator, oy: ((r.y0 + r.y1 + 1) / 2 - pe - 1) * fator });
    const sobe = opcoes.alinha === 'queda' ? Math.round((chao - c.y1) * fator) : undefined;
    const p = ponta(c, W);
    await guarda('corpo', pose, [c], fator, ancora, { sequencia, sobe, ponta: { x: (p.x - cx) * fator, y: (p.y - pe - 1) * fator } });
    if (sequencia || !COM_EFEITO.includes(pose) || opcoes.semEfeito?.includes(pose)) continue;
    const efeitos = c.efeitos.sort((a, b) => b.px.length - a.px.length);
    if (efeitos.length) await guarda('efeito', pose, [efeitos[0]], fator, ancora);
    if (efeitos.length > 1 && !porNome[`efeito_${pose}`]) await guarda('detalhe', pose, efeitos.slice(1), fator, ancora);
  }
  for (const [chave, c] of Object.entries(porNome)) {
    if (!chave.startsWith('efeito_')) continue;
    const pose = chave.slice(7);
    const antigo = itens.findIndex((i) => i.tipo === 'efeito' && i.pose === pose);
    if (antigo >= 0) itens.splice(antigo, 1);
    await guarda('efeito', pose, [c], base, () => ({ ox: 0, oy: 0 }), { solto: true });
  }
  return { itens, sequencia, impacto: opcoes.impacto, ref: ref ?? { area: parada.px.length * base * base, faixa: faixa * base } };
}

/** Quadros de um efeito sem personagem: cada um centrado, todos no mesmo tamanho do desenho. */
async function leEfeito(nome) {
  const { data: d, info } = await sharp(join(ENTRADA, nome)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  removeFundo(d, info.width, info.height);
  const pecas = separa(d, info.width, info.height, OPACO);
  const n = JSON.parse(readFileSync(join(ENTRADA, nome.replace(/\.\w+$/, '.json')), 'utf8')).quadros;
  const quadros = n
    ? Array.from({ length: n }, (_, i) => pecas.filter((c) => Math.floor((((c.x0 + c.x1) / 2) * n) / info.width) === i)).map((l) => ({ ...limites(l), px: l.flatMap((c) => c.px) }))
    : ordemDeLeitura(pecas.filter((c) => c.px.length >= pecas[0].px.length * 0.04));
  console.log(`  ${nome}: ${quadros.length} quadros`);
  return Promise.all(quadros.map(async (c, i) => {
    const r = await recorte(d, info.width, [c], 0.7);
    return { tipo: 'corpo', pose: `${basename(nome, extname(nome))}${i + 1}`, w: r.w, h: r.h, img: r.img, ox: 0, oy: -ALTURA / 2 };
  }));
}

const ehEfeito = (nome) => {
  const extra = join(ENTRADA, nome.replace(/\.\w+$/, '.json'));
  return existsSync(extra) && JSON.parse(readFileSync(extra, 'utf8')).efeito === true;
};

async function montaPersonagem(id, todos) {
  const arquivos = todos.filter((a) => !ehEfeito(a));
  const efeitos = todos.filter(ehEfeito);
  if (efeitos.length) await gravaAtlas(`${id}-efeitos`, (await Promise.all(efeitos.map(leEfeito))).flat(), efeitos.length);
  const impacto = {};
  let itens = [];
  let ref;
  for (const nome of arquivos) {
    const folha = await leFolha(nome, id, ref);
    ref = folha.ref;
    if (folha.sequencia) {
      if (folha.impacto) impacto[folha.sequencia] = folha.impacto - 1;
      // A sequencia troca so o corpo daquela pose; fumaca e folhas da pose antiga continuam valendo.
      itens = itens.filter((i) => i.tipo !== 'corpo' || i.pose !== folha.sequencia).concat(folha.itens);
      continue;
    }
    const refeitas = new Set(folha.itens.filter((i) => i.tipo === 'corpo').map((i) => i.pose));
    const chaves = new Set(folha.itens.map((i) => `${i.tipo}_${i.pose}`));
    itens = itens.filter((i) => !refeitas.has(i.pose) && !chaves.has(`${i.tipo}_${i.pose}`)).concat(folha.itens);
  }
  // Efeito desenhado solto encaixa na ponta do corpo, no quadro do impacto.
  for (const e of itens.filter((i) => i.solto)) {
    const quadros = itens.filter((i) => i.tipo === 'corpo' && (i.pose === e.pose || i.sequencia === e.pose));
    const p = quadros[impacto[e.pose] ?? Math.max(0, quadros.length - 2)]?.ponta ?? { x: ALTURA * 0.4, y: -ALTURA * 0.6 };
    [e.ox, e.oy] = [p.x + e.w / 2 - 12, p.y];
  }
  await gravaAtlas(id, itens, arquivos.length, impacto);
}

async function gravaAtlas(id, itens, folhas, impacto = {}) {
  const [lw, lh] = empacota(itens);
  await sharp({ create: { width: lw, height: lh, channels: 4, background: '#0000' } })
    .composite(itens.map((i) => ({ input: i.img, left: i.x, top: i.y })))
    .webp({ quality: 78, alphaQuality: 85, effort: 6 })
    .toFile(join(SAIDA, `${id}.webp`));
  const quadros = Object.fromEntries(
    itens.map((i) => [`${i.tipo}_${i.pose}`, { x: i.x, y: i.y, w: i.w, h: i.h, ox: Math.round(i.ox), oy: Math.round(i.oy), sobe: i.sobe }]),
  );
  writeFileSync(join(SAIDA, `${id}.json`), JSON.stringify({ altura: ALTURA, impacto, quadros }, null, 1));
  const poses = itens.filter((i) => i.tipo === 'corpo').map((i) => i.pose);
  console.log(`${id}: ${folhas} folha(s), atlas ${lw}x${lh}, poses: ${poses.join(', ')}`);
}

// So refaz o que mudou: a marca de cada personagem junta os arquivos dela e este script.
const SO = process.env.RECORTA_SO; // processo filho: recorta uma personagem e sai
const MARCAS = 'node_modules/.cache/recorte.json';
const guarda = !process.argv[2]; // com pasta avulsa, sempre do zero
const marcas = guarda && existsSync(MARCAS) ? JSON.parse(readFileSync(MARCAS, 'utf8')) : {};
const marca = (caminhos) => {
  const h = createHash('sha1').update(readFileSync(fileURLToPath(import.meta.url)));
  for (const c of [...caminhos].sort()) h.update(c).update(readFileSync(c));
  return h.digest('hex');
};
const novas = {};
if (!SO && (!guarda || !existsSync(MARCAS))) rmSync(SAIDA, { recursive: true, force: true });
mkdirSync(SAIDA, { recursive: true });
// Imagens das cenas: so diminui e comprime. assets/cenas/matilda/olhos.png -> src/gerado/cenas/matilda-olhos.webp
// assets/cenas/rostos/<id>.png: duas caras de perfil olhando para a esquerda, lado a lado, em fundo liso.
async function rosto(arquivo, destino) {
  const { data: d, info } = await sharp(arquivo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  removeFundo(d, W, H);
  const pecas = componentes(W, H, (p) => d[p * 4 + 3] > TENUE, 30).sort((a, b) => b.px.length - a.px.length);
  const fica = new Uint8Array(W * H);
  for (const c of pecas.slice(0, 2)) for (const p of c.px) fica[p] = 1;
  for (let p = 0; p < W * H; p++) if (!fica[p]) d[p * 4 + 3] = 0;
  const base = Math.min(pecas[0].y1, pecas[1].y1) - 3; // corta reto o peito, sem o contorno de baixo
  const caras = pecas.slice(0, 2).sort((a, b) => a.x0 - b.x0);
  const grava = (img) => img.webp({ quality: 80, alphaQuality: 88, effort: 6 }).toFile(destino);
  const inteira = () => sharp(d, { raw: { width: W, height: H, channels: 4 } });
  if (caras[0].x1 < W / 2 && caras[1].x0 >= W / 2) return grava(inteira().extract({ left: 0, top: 0, width: W, height: base }));
  // Uma das caras passa da metade: cada uma ganha a sua casa, encostada pelo ombro da direita.
  const casa = Math.max(...caras.map((c) => c.x1 - c.x0 + 1)) + 20;
  const partes = await Promise.all(caras.map((c) => inteira().extract({ left: c.x0, top: 0, width: c.x1 - c.x0 + 1, height: base }).png().toBuffer()));
  await grava(sharp({ create: { width: casa * 2, height: base, channels: 4, background: '#0000' } }).composite(partes.map((input, i) => ({ input, top: 0, left: casa * (i + 1) - 10 - (caras[i].x1 - caras[i].x0 + 1) }))));
}
// Sprites soltos das cenas: cada desenho do arquivo, em fundo liso, vira uma imagem. Um so: <nome>. Varios: <nome>1, <nome>2...
const SOLTOS = { planta: 620, caras: 420, bichos: 300, objetos: 520, plateia: 260 }; // pasta -> altura maxima
async function soltos(arquivo, destino, altura) {
  const { data: d, info } = await sharp(arquivo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  removeFundo(d, W, H);
  const pecas = componentes(W, H, (p) => d[p * 4 + 3] > TENUE, 30);
  const maior = Math.max(...pecas.map((c) => c.px.length));
  const boas = pecas.filter((c) => c.px.length > maior * 0.15).sort((a, b) => a.x0 - b.x0);
  await Promise.all(boas.map(async (c, i) => {
    const [w, h] = [c.x1 - c.x0 + 1, c.y1 - c.y0 + 1];
    const s = Buffer.alloc(w * h * 4);
    for (const p of c.px) d.copy(s, (((p / W | 0) - c.y0) * w + (p % W) - c.x0) * 4, p * 4, p * 4 + 4);
    await sharp(s, { raw: { width: w, height: h, channels: 4 } }).resize({ height: altura, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${destino}${boas.length > 1 ? i + 1 : ''}.webp`);
  }));
}
// Folha de pecas em casas iguais (assets/cenas/pecas): so perde o fundo, e o jogo separa as casas.
async function folhaDePecas(arquivo, destino) {
  const { data: d, info } = await sharp(arquivo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Ja veio recortada: tirar o fundo de novo comeria o contorno preto (foi o que furou a cortina).
  let recortada = false;
  for (let p = 3; p < d.length && !recortada; p += 4) recortada = d[p] < 10;
  if (!recortada) removeFundo(d, info.width, info.height);
  await sharp(d, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${destino}.webp`);
}
// Arte da tela de selecao, em pe (3:4), ja com os cantos redondos da carta.
const carta = (arquivo, destino) => sharp(arquivo).resize(630, 840, { fit: 'cover', position: 'top' })
  .composite([{ input: Buffer.from('<svg width="630" height="840"><rect width="630" height="840" rx="27"/></svg>'), blend: 'dest-in' }])
  .webp({ quality: 80, effort: 6 }).toFile(destino);
// Da cena inteira sai so a miniatura da tela de escolha; a luta usa as camadas de assets/cenas/mapas.
const fundo = (arquivo, nome) => Promise.all([
  sharp(arquivo).resize(480, 270, { fit: 'cover' }).webp({ quality: 74, effort: 6 }).toFile(join(SAIDA, 'cenas', `miniaturas-${nome}.webp`)),
]);
/** Faixa bem comprida (mata, chao, fumaca) guarda a altura: com 1440 de largura ela chegava achatada e borrada no jogo. */
const comum = async (de, para) => {
  const { width, height } = await sharp(de).metadata();
  await sharp(de).resize({ width: width / height > 6 ? 4096 : 1440, withoutEnlargement: true }).webp({ quality: 76, effort: 6 }).toFile(para);
};
const CENAS = 'assets/cenas';
if (!SO && guarda && existsSync(CENAS)) {
  const imagens = readdirSync(CENAS, { withFileTypes: true }).filter((e) => e.isDirectory())
    .flatMap((e) => readdirSync(join(CENAS, e.name)).filter((a) => /\.(png|webp|jpg)$/i.test(a)).map((a) => [e.name, a]));
  novas.cenas = marca(imagens.map(([p, a]) => join(CENAS, p, a)));
  if (novas.cenas === marcas.cenas && existsSync(join(SAIDA, 'cenas'))) imagens.length = 0;
  else {
    rmSync(join(SAIDA, 'cenas'), { recursive: true, force: true });
    mkdirSync(join(SAIDA, 'cenas'));
  }
  await Promise.all(imagens.map(([p, a]) => p === 'mapas' ? sharp(join(CENAS, p, a)).resize({ width: 1672, withoutEnlargement: true }).webp({ quality: 76, alphaQuality: 90, effort: 6 }).toFile(join(SAIDA, 'cenas', `mapas-${basename(a, extname(a))}.webp`)) : p === 'pecas' || p === 'poses' || p === 'caretas' || p === 'porre' || p === 'sumida' || p === 'pinga' || p === 'estica' || p === 'elastica' || p === 'noitada' ? folhaDePecas(join(CENAS, p, a), join(SAIDA, 'cenas', `${p}-${basename(a, extname(a))}`)) : SOLTOS[p] ? soltos(join(CENAS, p, a), join(SAIDA, 'cenas', `${p}-${basename(a, extname(a))}`), SOLTOS[p]) : p === 'fundos' ? fundo(join(CENAS, p, a), basename(a, extname(a))) : p === 'cartas' ? carta(join(CENAS, p, a), join(SAIDA, 'cenas', `cartas-${basename(a, extname(a))}.webp`)) : p === 'rostos' ? rosto(join(CENAS, p, a), join(SAIDA, 'cenas', `rostos-${basename(a, extname(a))}.webp`)) : comum(join(CENAS, p, a), join(SAIDA, 'cenas', `${p}-${basename(a, extname(a))}.webp`))));
  console.log(imagens.length ? `cenas: ${imagens.length} imagem(ns)` : 'cenas: sem mudanca');
}
const grupos = new Map();
/** Primeiro a folha principal, depois as numeradas, por ultimo as sequencias. */
const ordem = (a) => (/-\d+\.\w+$/.test(a) ? Number(a.match(/-(\d+)\./)[1]) : /[-/]/.test(a) ? 1000 : 1);
const entradas = existsSync(ENTRADA) ? readdirSync(ENTRADA, { withFileTypes: true }) : [];
const arquivos = entradas.flatMap((e) => (e.isDirectory() ? readdirSync(join(ENTRADA, e.name)).map((a) => `${e.name}/${a}`) : e.name));
for (const arquivo of arquivos) {
  if (!/\.(png|webp)$/i.test(arquivo)) continue;
  const id = arquivo.split(/[/.-]/)[0].toLowerCase();
  grupos.set(id, [...(grupos.get(id) ?? []), arquivo].sort((a, b) => ordem(a) - ordem(b)));
}
const limpa = (id) => readdirSync(SAIDA).filter((a) => a.replace(/(-efeitos)?\.(webp|json)$/, '') === id).forEach((a) => rmSync(join(SAIDA, a)));
async function recorta(id) {
  try {
    await montaPersonagem(id, grupos.get(id));
    return true;
  } catch (e) {
    // Folha com problema nao derruba o jogo: o personagem continua de silhueta.
    console.warn(`AVISO ${id}: ${e.message}. Vai de silhueta.`);
    return false;
  }
}
if (SO) process.exitCode = (await recorta(SO)) ? 0 : 3;
else {
  const fila = [];
  for (const [id, lista] of grupos) {
    const jsons = arquivos.filter((a) => /\.json$/i.test(a) && a.split(/[/.-]/)[0].toLowerCase() === id);
    novas[id] = marca([...lista, ...jsons].map((a) => join(ENTRADA, a)));
    if (novas[id] === marcas[id] && existsSync(join(SAIDA, `${id}.webp`))) console.log(`${id}: sem mudanca`);
    else fila.push(id);
  }
  for (const id of Object.keys(marcas)) if (id !== 'cenas' && !grupos.has(id)) limpa(id);
  const trabalha = async () => {
    for (let id = fila.shift(); id; id = fila.shift()) {
      limpa(id);
      const ok = await new Promise((pronto) => {
        const f = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, RECORTA_SO: id } });
        let texto = '';
        f.stdout.on('data', (d) => (texto += d));
        f.stderr.on('data', (d) => (texto += d));
        f.on('close', (codigo) => { process.stdout.write(texto); if (codigo && codigo !== 3) process.exitCode = 1; pronto(codigo === 0); });
      });
      if (!ok) delete novas[id]; // com aviso, tenta de novo na proxima
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, Math.max(1, availableParallelism() >> 1)) }, trabalha));
  if (guarda) {
    mkdirSync('node_modules/.cache', { recursive: true });
    writeFileSync(MARCAS, JSON.stringify(novas));
  }
}
