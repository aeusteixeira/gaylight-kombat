/** Sorteio com semente: os dois aparelhos tiram sempre os mesmos numeros, na mesma ordem. So para o que muda a luta; enfeite continua no Math.random. */
let estado = 0;
let semeada = false;

export function semeia(semente: number | null) {
  semeada = semente !== null;
  estado = (semente ?? 0) | 0;
}

/** De 0 a 1, como o Math.random. Fora do online, e o proprio. */
export function sorte() {
  if (!semeada) return Math.random();
  estado = (estado + 0x6d2b79f5) | 0;
  let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
