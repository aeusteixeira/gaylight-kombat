import { AUTO, Game, Scale } from 'phaser';
import { TELA } from './config/ajustes';
import { Abertura } from './cenas/abertura';
import { Apresentacao } from './cenas/apresentacao';
import { Cinema } from './cenas/cinema';
import { Conversa } from './cenas/conversa';
import { Luta, larguraDaTela } from './cenas/luta';
import { Menu } from './cenas/menu';
import { Placar } from './cenas/placar';
import { Selecao } from './cenas/selecao';

const area = document.getElementById('jogo')!;
const largura = () => {
  // Em pe, calcula como se ja estivesse deitado: o jogo so aparece deitado no celular.
  const { clientWidth: w, clientHeight: h } = area;
  return larguraDaTela(Math.max(w, h), Math.min(w, h));
};

const deitar = document.getElementById('deitar') as HTMLButtonElement;
const orientacao = screen.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
if (orientacao?.lock && document.documentElement.requestFullscreen) {
  // Android: tela cheia permite deitar mesmo com a rotacao travada.
  deitar.hidden = false;
  deitar.onclick = async () => {
    try {
      await document.documentElement.requestFullscreen();
      await orientacao.lock!('landscape');
    } catch { /* o aviso de virar o celular continua na tela */ }
  };
}

const fonte = Promise.race([document.fonts.load('8px "Press Start 2P"', 'AÇÃ'), new Promise((r) => setTimeout(r, 2500))]);
// Os testes entram direto na escolha; ?teste=abertura comeca pela historia.
const direto = new URLSearchParams(location.search).get('teste') === '';
void fonte.catch(() => null).then(() => {
  const jogo = new Game({
    type: AUTO,
    parent: area,
    width: largura(),
    height: TELA.altura,
    backgroundColor: '#120a1c',
    scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
    render: { antialias: true, powerPreference: 'high-performance' },
    input: { activePointers: 3 },
    audio: { noAudio: true },
    disableContextMenu: true,
    banner: false,
    callbacks: { preBoot: (j) => j.registry.set('semEntrada', direto) },
    scene: direto ? [Selecao, Menu, Luta, Placar, Cinema, Conversa, Apresentacao] : [Abertura, Menu, Selecao, Luta, Placar, Cinema, Conversa, Apresentacao],
  });
  jogo.events.once('ready', () => {
    const primeira = direto ? 'selecao' : 'abertura';
    const abriu = () => document.getElementById('carregando')?.remove();
    if (jogo.scene.isActive(primeira)) abriu(); // sem nada para baixar, ela ja esta de pe
    else jogo.scene.getScene(primeira).events.once('create', abriu);
  });
  addEventListener('resize', () => {
    const w = largura();
    if (w !== jogo.scale.width) jogo.scale.setGameSize(w, TELA.altura);
  });
  if (import.meta.env.DEV || location.search.includes('teste')) Object.assign(window, { jogo });
});
