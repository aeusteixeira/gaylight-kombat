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
  // PANGARE 2.0 (src/config/cenas/pangare.ts), no tempo da cena: rabisco, nasce o cavalo, galope, placa, silencio, coice, assento.
  // `acerto` e para a gravacao de agora: explode em 3,3 s, cala na placada (9,1 s) e volta no coice (13,9 s).
  'musica-pangare': { tipo: 'musica', s: 22, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,aselect='not(between(t,10,10.6))',asetpts=N/SR/TB,volume=0:enable='between(t,9.1,13.9)',alimiter=limit=0.9:level=false", partes: [
    [3.2, 'lonely old west showdown', 'one low twangy baritone guitar', 'soft wind', 'dry sparse percussion', 'lazy and funny', 'low register', 'instrumental'],
    [9.3, 'explodes into a galloping epic western movie theme', 'galloping snare and timpani', 'twangy surf guitar melody', 'heroic low brass', 'wordless male choir', 'modern electronic bass underneath', '150 BPM', 'loudest part', 'instrumental'],
    [3.5, 'sudden stop, near silence', 'one low held double bass note', 'a single dry wood block tick', 'comic suspense', 'instrumental'],
    [6, 'one huge orchestral hit then lazy cowboy lounge ending', 'slow upright bass', 'brushed snare', 'low twangy guitar', 'warm and funny', 'final soft chord', 'instrumental'],
  ] },
  // Especiais da VELHA (src/config/cenas/especiais-da-velha.ts), no tempo das cenas.
  // Mudo em 6.25-7.5 (depois do gole) e em 25.6-27.8 (a ultima garrafa balancando).
  'musica-rodando': { tipo: 'musica', s: 35.95, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,volume=0:enable='between(t,6.25,7.5)+between(t,25.6,27.8)',alimiter=limit=0.9:level=false", partes: [
    [7.7, 'calm lazy tipsy bar waltz', 'warm accordion in low register', 'upright bass', 'brushed drums', 'instrumental'],
    [6.8, 'the same waltz getting drunk, stumbling and swaying, growing', 'tuba', 'clumsy low drum hits', 'comic', 'instrumental'],
    [4.6, 'sweet slow romantic low accordion and cello, then a low creaking tension rising', 'instrumental'],
    [6.5, 'one gigantic low drum hit, then comic chase with heavy low hits one after another', 'tuba', 'low brass', 'loudest part', 'instrumental'],
    [4.45, 'one huge final low hit then a slow dizzy comic slide down', 'low strings', 'tuba', 'instrumental'],
    [6.1, 'calm lazy tipsy bar waltz again', 'warm low accordion and upright bass', 'one final low soft chord', 'instrumental'],
  ] },
  'musica-fogo': { tipo: 'musica', s: 38.9, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,alimiter=limit=0.9:level=false", partes: [
    [4.2, 'lazy cinematic blues', 'slow upright bass', 'finger snaps', 'low muted guitar', 'instrumental'],
    [10.2, 'epic adventurous climb into space', 'each bar bigger than the last', 'low brass', 'marching drums', 'orchestral', 'instrumental'],
    [9.2, 'sudden near silence', 'sneaky night', 'low tiptoe bass', 'soft brushed drums', 'long pauses', 'instrumental'],
    [6.4, 'full volume furious rock storm', 'pounding drums from the first beat', 'distorted guitar riff', 'low brass', '170 BPM', 'loudest part', 'instrumental'],
    [4.1, 'one gigantic final hit then slow comic falling low strings', 'instrumental'],
    [5, 'lazy blues again', 'slow upright bass', 'finger snaps', 'warm final chord', 'instrumental'],
  ] },
  'musica-partida': { tipo: 'musica', s: 62.4, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,alimiter=limit=0.9:level=false", partes: [
    [9.4, 'late night dark synth drone', 'slow heartbeat kick', 'low pulsing bass', 'tension slowly growing', 'instrumental'],
    [4.9, 'foggy haunted forest', 'low cellos', 'deep wind', 'distant slow low piano', 'horror movie suspense', 'instrumental'],
    [7.9, 'monster growing', 'three rising low brass stabs', 'rumbling drums', 'ends huge and orchestral', 'instrumental'],
    [8.8, 'terrifying fast chase', 'pounding drums like a racing heart', 'aggressive low strings', '170 BPM', 'loud', 'instrumental'],
    [4.4, 'sudden near silence', 'one low held cello note', 'slow heartbeat', 'horror suspense', 'instrumental'],
    [8, 'heavy monster party groove', 'huge drums', 'distorted bass', 'maracas', 'comic and brutal', 'loudest part', 'instrumental'],
    [7.4, 'gigantic orchestral explosion', 'soaring low brass flying to the moon', 'one huge impact', 'then falling low strings', 'instrumental'],
    [11.8, 'dizzy funny hangover ending', 'slow tuba', 'soft bass', 'then low synth drone with slow heartbeat', 'final low note', 'instrumental'],
  ] },
  // Especiais da PEPE: MALVADONA (voz sem palavra nenhuma, musica nossa) e DOIS METRAO.
  'musica-malvadona': { tipo: 'musica', s: 18, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,volume='1.8+1.4*clip((t-8.6)/1.8,0,1)-1.2*clip((t-10.7)/0.1,0,1)+3*clip((t-12)/1.6,0,1)':eval=frame,alimiter=limit=0.9:level=false", partes: [
    [3.5, 'grand theatrical musical overture', 'mysterious low strings', 'timpani', 'magical and glamorous', 'no vocals'],
    [4, 'building show tune', 'rising brass', 'marching drums', 'powerful female voice humming low', 'wordless'],
    [3, 'everything stops', 'huge drum roll growing louder and louder', 'suspense', 'no vocals'],
    [6, 'gigantic final note', 'powerful female chest voice holding one long wordless ah', 'full orchestra and choir', 'triumphant', 'big final orchestral crash ending'],
  ] },
  // NOVELO MORTAL (src/config/cenas/novelo-mortal.ts), no tempo da cena: telhado, clone, furacao, silencio, desfia, trico.
  'musica-novelo': { tipo: 'musica', s: 28, partes: [
    [5.7, 'mysterious ninja night', 'low bamboo flute', 'deep slow taiko drum', 'plucked koto', 'moonlight tension', 'low register', 'instrumental'],
    [4.2, 'sneaky comic tiptoe', 'plucked shamisen', 'wood blocks', 'tension rising', 'instrumental'],
    [3.9, 'explodes into a furious ninja chase', 'thundering taiko ensemble', 'distorted electric guitar and fast shamisen riff', '170 BPM', 'loudest part', 'instrumental'],
    [4.5, 'sudden stop, near silence', 'one dry wood block tick', 'one low held string note', 'comic suspense', 'instrumental'],
    [3, 'frantic accelerating shamisen spinning faster and faster', 'rolling small drums', 'comic', 'instrumental'],
    [6.2, 'cozy lazy grandma lullaby', 'soft koto', 'warm upright bass', 'gentle and funny', 'one deep soft gong at the end', 'instrumental'],
  ] },
  'musica-trico': { tipo: 'musica', s: 9, partes: [
    [6, 'cozy funny japanese living room tune', 'soft plucked koto melody', 'warm upright bass', 'brushed drums', 'starts immediately at full volume', 'low register', 'instrumental'],
    [3, 'same cozy tune resolves', 'one big deep soft gong final hit', 'instrumental'],
  ] },
  'musica-laser': { tipo: 'musica', s: 13, partes: [
    [5.5, 'sneaky jazzy cat burglar tune', 'tiptoe upright bass', 'finger snaps', 'muted trumpet', 'night city', 'playful', 'instrumental'],
    [3, 'tension rising fast', 'low drums and brass crescendo', 'instrumental'],
    [4, 'after one big low hit', 'lazy bored slow jazz bass', 'very quiet', 'comic', 'instrumental'],
  ] },
  'musica-metrao': { tipo: 'musica', s: 19, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,aselect='not(between(t,10.2,13))',asetpts=N/SR/TB", partes: [
    [5.5, 'epic orchestral rise', 'low heavy brass and huge drums', 'each bar bigger than the last', 'adventure movie score', 'instrumental'],
    [4.5, 'sudden calm above the clouds', 'soft low choir', 'gentle wind', 'harp', 'instrumental'],
    [4, 'sneaky comic pizzicato strings', 'bassoon', 'tension growing', 'instrumental'],
    [4.5, 'explosive brass and drums whirlwind', 'then short funny tuba ending', 'instrumental'],
  ] },
  // DUELO (src/config/cenas/duelo.ts): a primeira cala antes da espera; a outra serve para os dois finais e tem a pancada em 4,6 s.
  'musica-duelo': { tipo: 'musica', s: 9, acerto: 'atrim=start=1,asetpts=PTS-STARTPTS', partes: [
    [5.3, 'spaghetti western standoff', 'slow low twangy baritone guitar', 'deep wordless male choir', 'heavy slow drum', 'tense', 'low register', 'instrumental'],
    [3.2, 'fades to near silence', 'one low held double bass note', 'instrumental'],
  ] },
  'musica-duelo-fim': { tipo: 'musica', s: 10, acerto: "aselect='not(between(t,3,4.5))',asetpts=N/SR/TB,volume='if(gt(t,4.9),3,1)':eval=frame,alimiter=limit=0.9:level=false", partes: [
    [4.6, 'instant fast silly western chase', 'galloping snare', 'twangy surf guitar', 'plucky banjo', 'low tuba', '160 BPM', 'comic', 'instrumental'],
    [4.6, 'one huge orchestral hit then lazy sleepy cowboy ending', 'slow upright bass', 'low twangy guitar', 'funny and relaxed', 'final soft chord', 'instrumental'],
  ] },
  // A LENDA DE MAUA e BOLA 8 (src/config/cenas/sinuca-gigante.ts), no tempo de cada cena.
  'musica-lenda': { tipo: 'musica', s: 19, acerto: "atrim=start=0.4,asetpts=PTS-STARTPTS,aselect='not(between(t,7.5,8.3))',asetpts=N/SR/TB", partes: [
    [3.2, 'smoky pool hall suspense', 'solo upright bass walking slowly', 'soft finger snaps', 'low register', 'instrumental'],
    [4.6, 'giant ominous reveal', 'huge low brass swells', 'slow timpani', 'tense pizzicato strings', 'then almost silence at the end', 'instrumental'],
    [6.9, 'explodes into a furious big band chase', 'galloping swing drums', 'roaring low trombones and baritone sax riff', 'electric bass', '170 BPM', 'loudest part', 'instrumental'],
    [4, 'one last big band hit then cool lazy bar jazz ending', 'brushed drums', 'upright bass', 'funny and relaxed', 'final soft chord', 'instrumental'],
  ] },
  'musica-bola8': { tipo: 'musica', s: 17, acerto: 'atrim=start=1.1,asetpts=PTS-STARTPTS', partes: [
    [4.8, 'dark epic pool hall doom', 'slow heavy drums', 'low brass', 'growing tension', 'instrumental'],
    [3, 'held breath suspense', 'one low trembling double bass note', 'sparse ticking wood block', 'instrumental'],
    [3, 'wild falling rollercoaster', 'fast tumbling toms', 'crazy low piano runs', 'galloping big band', 'loudest part', 'instrumental'],
    [6.2, 'sudden stop, sad comic emptiness', 'lonely muted trombone low register', 'soft upright bass', 'bored and funny', 'final soft chord', 'instrumental'],
  ] },
  sinuca: lugar('Small beauty salon and billiard bar at night: soft hairdryer far away, billiard balls clicking, low chatter, a distant train passing.'),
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
  plateia: golpe('Small crowd going wild, cheering and laughing at a fight.', 2.5), desfia: golpe('Cartoon sweater unravelling very fast, yarn zipping off a spinning spool, soft low whirr getting faster, then a small plop.', 2.4), agulhas: golpe('Knitting needles clicking absurdly fast, dry light wooden ticks.', 2), furacao: golpe('Two powerful whirlwinds drilling past, deep roaring spinning wind.', 2), fanfarra: golpe('Grand theatre musical finale: full brass and strings orchestra hits a triumphant final chord with cymbal roll, big last hit, crowd cheering.', 4), sino: golpe('One huge deep bronze church bell struck hard once, very low pitch, long rumbling ring.', 3), gongo: golpe('Boxing ring bell, three rings.', 1.8),
  buzina: golpe('Old taxi horn, two cheerful honks.', 0.8), explode: golpe('Big cartoon explosion with debris.', 2), tiro: golpe('Comic revolver gunshot.', 0.8),
  tacada: golpe('One hard billiard cue strike, two pool balls clack loudly.', 0.7), giz: golpe('Billiard chalk rubbed on a cue tip, three short dry squeaky twists.', 1),
  rola: golpe('A heavy pool ball rolling fast on felt over wood, low rumble.', 1.6), cacapa: golpe('Pool ball falls in the pocket and rolls down a wooden chute, hollow knock.', 1.4),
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
