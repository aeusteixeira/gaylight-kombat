// Gera musica, som de cenario e efeitos no ElevenLabs e grava em assets/sons.
// A chave fica no arquivo .env (fora do git): ELEVENLABS_API_KEY=...
//   node ferramentas/gera-sons.mjs            lista o que falta e quanto gasta, sem gerar
//   node ferramentas/gera-sons.mjs musica-menu soco        gera so estes
//   node ferramentas/gera-sons.mjs tudo       gera o que falta
// O que ja existe nunca e refeito: para trocar um som, apague o arquivo dele.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';

const SEM = ' Original composition, instrumental only, no vocals, seamless loop feel: steady from the first bar, no intro, no fade out.';
const musica = (texto, s = 60) => ({ tipo: 'musica', texto: texto + SEM, s });
const lugar = (texto) => ({ tipo: 'efeito', texto: texto + ' Continuous background ambience, no music.', s: 20, volta: true });
const golpe = (texto, s) => ({ tipo: 'efeito', texto: texto + ' Punchy 1990s arcade fighting game sound, dry, no music.', s });

const SONS = {
  'musica-menu': musica('Glamorous and cheeky 1990s arcade fighting game main menu theme: funky slap bass, disco strings, brassy stabs, vogue house piano, Brazilian percussion, confident and funny, 118 BPM.'),
  'musica-bar': musica('Fast rowdy samba for a fight in a shabby neighbourhood bar: cavaquinho, pandeiro, surdo, cheeky trombone, mixed with 1990s arcade fighting game drums and bass, 132 BPM.'),
  'musica-mata': musica('Night forest battle theme: deep hand drums, wooden percussion, breathy bamboo flute riffs, dark synth bass, tense and powerful 1990s arcade fighting game energy, 120 BPM.'),
  'musica-camarim': musica('Drag ballroom battle theme: fierce vogue house, hard crash accents on the four, dramatic orchestral stabs, sassy synth bass, 1990s arcade fighting game energy, 126 BPM.'),
  'musica-calcadao': musica('Rio de Janeiro street battle theme: baile funk tamborzao beat, heavy sub bass, playful synth lead, street percussion and whistles, 1990s arcade fighting game energy, 130 BPM.'),
  'musica-ovo': musica('Live geek TV show battle theme: chiptune arpeggios, electro funk bass, punchy game show brass, bright and hyperactive 1990s arcade fighting game energy, 140 BPM.'),
  'musica-chefe': musica('Vain diva final boss battle theme: dramatic orchestral runway strings, fierce electro house beat, French touch filtered bass, triumphant brass, camp villain energy, glamorous and dangerous, 1990s arcade fighting game final boss, 134 BPM.'),
  'musica-sede': musica('Posh battle theme: elegant harpsichord and string quartet riffs over a hard hip hop beat with big 808 bass, rich, polite and menacing, 1990s arcade fighting game energy, 112 BPM.'),
  // Partes no tempo da cena (src/config/cenas/o-cha.ts). `acerto` e para a gravacao de agora: tira o silencio do comeco
  // (o estouro cai em 0,24 s), esvazia o gelo e engrossa a chegada. Se gerar outra, medir de novo.
  'musica-cha': { tipo: 'musica', s: 27, acerto: "atrim=start=1.78,asetpts=PTS-STARTPTS,volume='1.6-0.8*clip((t-10.6)/0.4,0,1)+0.8*clip((t-12)/0.2,0,1)+0.5*clip((t-20)/0.4,0,1)':eval=frame,alimiter=limit=0.9:level=false", partes: [
    [6.5, 'cinematic orchestral score', 'sacred cosmic journey', 'instrumental', '120 BPM', 'opens instantly with one huge deep orchestral boom', 'warm low strings', 'calm shimmering soft synth pads', 'awe and wonder', 'slowly swelling like ocean waves'],
    [4.3, 'heavy savage primal section', 'huge low taiko drums', 'growling low brass', 'stomping rhythm', 'dangerous and massive', 'instrumental'],
    [3, 'sudden near silence', 'one single long low cello note', 'icy cold wind texture', 'no drums', 'empty and still'],
    [3.5, 'ceremonial hand drums enter in a steady pulse', 'maracas', 'low breathy wooden flute melody', 'warm and human', 'instrumental'],
    [5, 'wordless choir pads growing', 'driving percussion building fast', 'rising strings and brass', 'constant crescendo', 'fastest and most urgent part', 'epic'],
    [4.7, 'overwhelming warm climax', 'full orchestra and wordless choir on a glorious sustained major chord', 'hand drums thundering', 'loudest part', 'held until the end, no fade out'],
  ] },
  // A batalha final (src/config/cenas/conversa-final.ts): suspense ate a espiada, a abertura da cortina, e a discussao.
  'musica-suspense': musica('Comic suspense for a cartoon mystery at night: sneaky pizzicato strings, tiptoeing low marimba, bass clarinet, soft brushed snare, quiet cheeky pauses, curious and funny, low register, 104 BPM.', 45), // a de agora foi cortada em 42,5 s: o resto era silencio
  'musica-show': { tipo: 'musica', s: 14, partes: [
    [6, 'opens instantly with one huge orchestral hit', 'explosive glamorous diva stage entrance', 'big band brass fanfare', 'disco strings', 'funky slap bass', 'crash cymbals', '128 BPM', 'loudest part', 'instrumental'],
    [8, 'full glamorous disco show groove', 'triumphant brass', 'swirling strings', 'hand claps', 'constant energy', 'over the top and vain', 'big final hit at the end', 'instrumental'],
  ] },
  // O congelado de fim de capitulo (src/cenas/novela.ts): pancada na hora em que a imagem para, segura 1,8 s e some.
  'musica-congela': { tipo: 'musica', s: 6, acerto: "silenceremove=start_periods=1:start_threshold=-40dB,atrim=end=3.6,afade=t=out:st=1.9:d=1.7,alimiter=limit=0.9:level=false", partes: [
    [6, 'one single over the top melodramatic television cliffhanger sting', 'opens instantly with one huge orchestral hit', 'low brass and timpani', 'fierce tremolo strings holding one dark suspended minor chord', 'low church organ', 'camp and funny', 'very slow decay', 'no rhythm', 'instrumental'],
  ] },
  'musica-deboche': musica('Sassy argument between vain divas in a comedy: strutting upright bass, finger snaps, muted low trumpet, cheeky baritone saxophone answers, tight dry drums, playful and dramatic, 100 BPM.', 45),
  // No tempo da abertura (src/config/cenas/abertura.ts).
  'musica-abertura': { tipo: 'musica', s: 48, partes: [
    [7, 'warm cheerful Brazilian acoustic groove', 'nylon guitar', 'soft pandeiro', 'friends reunion', 'cosy and funny', 'instrumental'],
    [8.5, 'mysterious tropical forest at night', 'soft hand drums', 'low breathy bamboo flute', 'warm low strings', 'curious and slightly comic', 'instrumental'],
    [10, 'comic suspense', 'sneaky pizzicato strings', 'bass clarinet', 'low marimba', 'soft hand drums', 'building tension', 'instrumental'],
    [9.5, 'sudden huge epic adventure', 'big orchestral boom', 'thundering drums', 'wordless choir', 'swirling low brass', 'loudest part', 'instrumental'],
    [7.5, 'quiet sly villain groove', 'walking upright bass', 'finger snaps', 'muted trumpet low register', 'elegant and vain', 'instrumental'],
    [5.5, 'grand glamorous show entrance', 'big band brass', 'disco strings', 'timpani roll and big final hit', 'theatrical ending', 'instrumental'],
  ] },
  // A travessia (src/config/cenas/travessia.ts): dark room, a casa da Matilda e a correria pelas portas, no tempo da cena.
  'musica-escuro': musica('A dance club heard through a thick wall from a pitch dark corridor: heavily muffled deep house kick and sub bass, sneaky soft bass clarinet and tiny finger snaps in front, funny and suspicious, low register, 112 BPM.', 24),
  'musica-faxina': musica('Comic house cleaning music for a cartoon: brisk Brazilian choro with nylon guitar, cavaquinho, pandeiro and a broom sweeping on the beat, grumpy bassoon melody, cheerful and teasing, 120 BPM.', 24),
  // A de agora foi montada a mao: bar e sauna mais altos, e o fim (calabouco) veio de uma gravacao anterior, porque o novo saiu mudo.
  'musica-correria': { tipo: 'musica', s: 27, partes: [
    [4.2, 'opens instantly', 'lazy warm samba in a neighbourhood bar', 'cavaquinho', 'soft pandeiro', 'relaxed and happy', '100 BPM', 'instrumental'],
    [3.7, 'slow melting baile funk tamborzao beat', 'heavy sub bass', 'lazy synth sliding down', 'hot summer', '100 BPM', 'instrumental'],
    [4.6, 'sudden bright live television show opening', 'punchy brass', 'electro funk bass', 'fast and shiny', '140 BPM', 'instrumental'],
    [4.8, 'huge theatrical stage musical number', 'sweeping strings', 'timpani', 'grand and magical', 'triumphant', 'instrumental'],
    [4.8, 'suddenly very quiet and awkward', 'soft low marimba drops', 'gentle warm pads', 'long comic pauses', 'spa mood', 'instrumental'],
    [4.8, 'frantic comic cartoon chase', 'spooky low church organ', 'galloping drums', 'chiptune bleeps', '160 BPM', 'loudest part', 'big sudden final stop', 'instrumental'],
  ] },
  umbral: lugar('Endless misty empty plain at night: low soft wind, very distant gentle sighs, a far away creaking tree, sad and calm, no screams.'),
  fogueira: { ...lugar('Close campfire at night: warm wood crackling and popping, soft low roar of flames, no crickets, no wind.'), s: 14 },
  bar: lugar('Busy small Brazilian bar at night: chatter, glasses clinking, pool balls, laughter.'),
  mata: lugar('Tropical forest at night: crickets, frogs, an owl, a crackling campfire.'),
  camarim: lugar('Backstage dressing room: excited chatter, hairspray, high heels walking, hand fans snapping.'),
  calcadao: lugar('Busy Brazilian pedestrian shopping street: crowd, vendors far away, motorbikes, a bus, pigeons.'),
  ovo: lugar('Live TV studio with an excited audience: murmurs, camera beeps, air conditioning.'),
  sede: lugar('Elegant taxi garage: echoing hall, passing cars outside, reception bell, ratchet wrench.'),
  'soco-1': golpe('Quick meaty punch impact.', 0.5), 'soco-2': golpe('Sharp slap-like punch impact.', 0.5), 'soco-3': golpe('A boxer hits a heavy punching bag once, loud leathery smack.', 1),
  'pancada-1': golpe('Huge exaggerated heavy kick impact with deep bass.', 0.8), 'pancada-2': golpe('Massive crunchy knockout blow impact.', 0.8),
  defesa: golpe('A sword hits a wooden shield once, loud solid block.', 1), quebra: golpe('Guard shattered: crack with breaking wood and glass.', 0.9), queda: golpe('Heavy body falling flat on the floor.', 0.8),
  vento: golpe('Fast arm swing whoosh.', 0.5), pulo: golpe('Short cartoon jump whoosh.', 0.5),
  plateia: golpe('Small crowd going wild, cheering and laughing at a fight.', 2.5), gongo: golpe('Boxing ring bell, three rings.', 1.8),
  buzina: golpe('Old taxi horn, two cheerful honks.', 0.8), explode: golpe('Big cartoon explosion with debris.', 2), tiro: golpe('Comic revolver gunshot.', 0.8),
  rebobina: golpe('Time rewinding very fast, reversed whoosh, tape rewind, rising pitch.', 1.6),
  sininho: golpe('One single soft celesta music box note, warm, gentle, magical, long smooth reverb tail, no melody.', 2),
  plim: golpe('Cute cartoon hollow wooden bonk on a head, then one tiny glass bell ding.', 1.2),
  urso: golpe('Huge grizzly bear roar, deep, powerful and close.', 1.8),
  miau: golpe('Furious cat meow and hiss.', 0.9), pisao: golpe('Giant foot stomp, ground shaking.', 1.2), derrapa: golpe('Car tyres screeching to a stop.', 1.2), estrela: golpe('Sparkling five star rating chime.', 0.9),
};
const destino = (n) => `assets/sons/${/^musica-/.test(n) || SONS[n].volta ? '' : 'efeitos/'}${n}.${/^musica-/.test(n) || SONS[n].volta ? 'mp3' : 'wav'}`;
// Precos da tabela publica deles: 900 creditos por minuto de musica, 40 por segundo de efeito.
const custo = ({ tipo, s }) => Math.ceil(tipo === 'musica' ? s * 15 : s * 40);

const ffmpeg = (...a) => spawnSync('ffmpeg', ['-hide_banner', '-y', ...a], { encoding: 'utf8' }).stderr;
/** Efeito: tira o silencio de antes (o som tem que sair junto com o golpe) e iguala o pico. Cenario: iguala o volume medio. */
function trata(n, cru) {
  if (SONS[n].acerto) return ffmpeg('-i', cru, '-af', SONS[n].acerto, '-b:a', '128k', destino(n));
  if (SONS[n].tipo === 'musica') return writeFileSync(destino(n), readFileSync(cru));
  const { volta } = SONS[n];
  const mede = (f, o) => Number(ffmpeg('-i', f, '-af', 'volumedetect', '-f', 'null', '-').match(new RegExp(`${o}_volume: ([-0-9.]+)`))?.[1] ?? -99);
  if (mede(cru, 'max') < -32) throw new Error(`${n}: veio mudo, mude o texto`);
  if (volta) return ffmpeg('-i', cru, '-af', `volume=${-26 - mede(cru, 'mean')}dB,alimiter=limit=0.7`, '-b:a', '128k', destino(n));
  ffmpeg('-i', cru, '-af', `volume=${-1.5 - mede(cru, 'max')}dB,silenceremove=start_periods=1:start_threshold=-30dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,afade=d=0.02,areverse`, '-ac', '1', '-ar', '44100', destino(n));
}

const pedidos = process.argv.slice(2);
const errado = pedidos.filter((n) => n !== 'tudo' && !SONS[n]);
if (errado.length) throw new Error('nao conheco: ' + errado.join(', '));
// Cru em mp3 na pasta de efeitos (da primeira leva): so falta tratar.
for (const n of Object.keys(SONS)) {
  const cru = `assets/sons/efeitos/${n}.mp3`;
  if (destino(n) !== cru && existsSync(cru)) { trata(n, cru); unlinkSync(cru); }
}
const falta = Object.keys(SONS).filter((n) => !existsSync(destino(n)) && (!pedidos.length || pedidos.includes('tudo') || pedidos.includes(n)));
console.log(`${falta.length} sons, cerca de ${falta.reduce((t, n) => t + custo(SONS[n]), 0)} creditos:`, falta.join(' ') || 'nada falta');
if (!pedidos.length || !falta.length) process.exit(0);

const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
const chave = process.env.ELEVENLABS_API_KEY ?? env.match(/^ELEVENLABS_API_KEY\s*=\s*["']?([^"'\s]+)/m)?.[1];
if (!chave) throw new Error('falta ELEVENLABS_API_KEY no .env');
mkdirSync('assets/sons/efeitos', { recursive: true });
for (const n of falta) {
  const { tipo, texto, partes, s, volta } = SONS[n];
  const [rota, corpo] = tipo === 'musica'
    ? ['music', partes ? { composition_plan: { chunks: partes.map(([seg, ...estilos]) => ({ text: '[Instrumental]', duration_ms: seg * 1000, positive_styles: estilos, negative_styles: ['vocals with lyrics', 'whistle', 'shrill high notes', 'piercing', 'harsh synth lead'], context_adherence: 'high' })) }, model_id: 'music_v2_5' }
      : { prompt: texto, music_length_ms: s * 1000, force_instrumental: true, model_id: 'music_v2_5' }]
    : ['sound-generation', { text: texto, duration_seconds: s, loop: !!volta, prompt_influence: 0.5, model_id: 'eleven_text_to_sound_v3' }];
  const r = await fetch(`https://api.elevenlabs.io/v1/${rota}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': chave, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  if (!r.ok) { // para no primeiro erro: nao fica gastando nem insistindo
    console.error(n, r.status, (await r.text()).slice(0, 400));
    process.exit(1);
  }
  const cru = `capturas/cru-${n}.mp3`;
  mkdirSync('capturas', { recursive: true });
  writeFileSync(cru, Buffer.from(await r.arrayBuffer()));
  trata(n, cru);
  console.log('ok', destino(n));
}
