# Foto da luta (Luta.fotografa)

Tira uma foto de verdade da luta e deixa na textura `luta/foto`, para uma cena usar. Ideia: aparecer com VIRALIZOU! quando o Augusto vence.

```ts
  /** A foto que o Augusto posta: esta luta de verdade, com a cara dela na hora da pancada. */
  private fotografa(em: Lutadora) {
    const chave = chaveDe('luta/foto');
    const [w, h] = [800, 450];
    if (!this.textures.exists(chave)) this.textures.createCanvas(chave, w, h);
    const tela = this.textures.get(chave) as Textures.CanvasTexture;
    const k = tela.context;
    k.fillStyle = '#2a1450';
    k.fillRect(0, 0, w, h);
    tela.refresh();
    em.golpe = em.especial = null;
    em.muda('apanha');
    const v = this.cameras.main.worldView;
    const [mx, my] = [(em.x - v.x) / v.width, (CHAO - em.y - em.p.altura * 0.6 - v.y) / v.height];
    this.game.renderer.snapshot((foto) => {
      if (!(foto instanceof HTMLImageElement) || !this.textures.exists(chave)) return;
      const alto = foto.height * 0.72;
      const larg = (alto * w) / h;
      const [x, y] = [Math.max(0, Math.min(foto.width - larg, mx * foto.width - larg / 2)), Math.max(0, Math.min(foto.height - alto, my * foto.height - alto / 2))];
      k.imageSmoothingEnabled = true;
      k.drawImage(foto, x, y, larg, alto, 0, 0, w, h);
      tela.refresh();
    });
  }

```
