// Grava as falas do narrador da abertura (o Thaluxo) no ElevenLabs, em assets/sons/fala-<nome>.mp3.
// A voz e inventada, nao imita ninguem. Chave em ELEVENLABS_API_KEY.
//   node ferramentas/gera-voz.mjs <id da voz>        grava as que faltam (apague o arquivo para refazer uma)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const FALAS = {
  dia: '[warmly, storytelling] Um belo dia, depois de muito esforço, a turma se reuniu em São Paulo.',
  leo: '[surprised, laughing] Gente, até a Léo foi!',
  surpresa: '[mysterious] Matilda, a anta, preparou uma surpresa: uma cerimônia de ayahuasca!',
  erva: '[amused] Com uma erva que ela mesma cultivou.',
  cheiro: '[gossiping] A Velha e a Pepe não confiaram no cheiro...',
  beberam: '[deadpan] Mas todas beberam.',
  tudo: '[shocked] Beberam TUDO!',
  errado: '[dramatic] Foi quando tudo deu errado!',
  canto: '[dramatic] E cada uma caiu num canto.',
  horas: '[calm] Duas horas depois...',
  cheguei: '[vain, proud] E aí foi quando EU cheguei.',
  melhor: '[smug, laughing softly] O melhor de todos!',
  portal: '[grand, theatrical] Eu sou a voz do portal!',
  fabuloso: '[vain] Eu sou fabuloso. Eu sou incrível!',
  luta: '[teasing] Quer voltar pra casa? [shouting] Então luta!',
};
/** Eco so depois que ele pega o microfone. O `portal` que esta no jogo teve o eco montado a mao: so a ultima palavra se repete. */
const ECO = { portal: 'aecho=0.8:0.75:330|660|990:0.5|0.32|0.18', luta: 'aecho=0.8:0.8:240|480:0.35|0.18' };

const [voz] = process.argv.slice(2);
if (!voz) throw new Error('falta o id da voz');
mkdirSync('capturas/voz', { recursive: true });
const falta = Object.keys(FALAS).filter((n) => !existsSync(`assets/sons/fala-${n}.mp3`));
await Promise.all([0, 1, 2].map(async () => {
  while (falta.length) {
    const n = falta.shift();
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: FALAS[n], model_id: 'eleven_v3', language_code: 'pt', voice_settings: { stability: 0.5 } }) });
    if (!r.ok) throw new Error(`${n} ${r.status} ${(await r.text()).slice(0, 300)}`);
    writeFileSync(`capturas/voz/${n}.mp3`, Buffer.from(await r.arrayBuffer()));
    const limpa = 'silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,loudnorm=I=-15:TP=-1.5';
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `capturas/voz/${n}.mp3`, '-af', limpa + (ECO[n] ? `,apad=pad_dur=0.9,${ECO[n]}` : ''), '-ac', '1', '-ar', '44100', '-b:a', '96k', `assets/sons/fala-${n}.mp3`]);
    console.log('ok', n);
  }
}));
