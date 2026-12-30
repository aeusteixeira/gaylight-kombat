/** Andamento de uma tomada: pares [tempo, caminho], os dois subindo. Passa por todos sem tranco na troca de velocidade. */
export type Ritmo = [tempo: number, caminho: number][];

export function noRitmo(r: Ritmo, t: number): number {
  const n = r.length;
  if (t <= r[0][0]) return r[0][1];
  if (t >= r[n - 1][0]) return r[n - 1][1];
  const vel = (i: number) => (r[i + 1][1] - r[i][1]) / (r[i + 1][0] - r[i][0]);
  // Media harmonica dos dois lados: nunca anda para tras.
  const m = (i: number) => (i === 0 ? vel(0) : i === n - 1 ? 0 : (2 * vel(i - 1) * vel(i)) / (vel(i - 1) + vel(i)));
  const i = r.findIndex(([x]) => x > t) - 1;
  const h = r[i + 1][0] - r[i][0];
  const s = (t - r[i][0]) / h;
  return (1 + 2 * s) * (1 - s) ** 2 * r[i][1] + s * (1 - s) ** 2 * h * m(i) + s * s * (3 - 2 * s) * r[i + 1][1] + s * s * (s - 1) * h * m(i + 1);
}

/** O contrario: em que tempo passa por aquele ponto do caminho. */
export function quandoPassa(r: Ritmo, caminho: number): number {
  let [a, b] = [r[0][0], r[r.length - 1][0]];
  for (let i = 0; i < 40; i++) {
    const meio = (a + b) / 2;
    if (noRitmo(r, meio) < caminho) a = meio;
    else b = meio;
  }
  return a;
}
