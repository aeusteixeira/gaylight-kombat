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
  'musica-bearbie': musica('Joyful bubblegum house for a big queer bear dance party that turns into a cartoon fight: bouncy round synth bass, warm chunky piano chords, catchy toy-like mid-range synth hook, disco strings, tight claps, fat four on the floor kick, funny tuba bass answers now and then, sweet, sweaty and euphoric, 1990s arcade fighting game energy, nothing shrill, no whistles, no horns honking, 128 BPM.'),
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
  // NINJA DE BOTECO. Mudo em 10.65-11.93 (antes da baforada) e em 34.8-35.45 (antes da garrafa, que quebra em 35.47).
  // Pancadas: soco 20.55, chineladas 22.5 e 23.33, sentada 24.95, gancho 27.9, garrafa 35.47, latas 37.65, 37.85 e 38.05, monte 38.3.
  'musica-fogo': { tipo: 'musica', s: 43.9, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,volume=0:enable='between(t,10.65,11.93)+between(t,34.8,35.45)',alimiter=limit=0.9:level=false", partes: [
    [7.45, 'sneaky martial arts movie tension mixed with lazy Brazilian bar swagger', 'single deep taiko hits', 'low plucked strings', 'soft pandeiro', 'upright bass', 'instrumental'],
    [3.4, 'one long rising swell pulling everything in', 'deep taiko roll getting faster', 'low strings', 'instrumental'],
    [3.7, 'gigantic slow wave of sound', 'huge low drums and low brass', 'then dissolving into low rumble', 'instrumental'],
    [5.6, 'near silence', 'sneaky tiptoe low plucked bass', 'sparse muted wood percussion', 'long pauses', 'comic mystery', 'instrumental'],
    [10.1, 'furious martial arts fight with samba swing', 'heavy taiko and surdo from the first beat', 'fast low plucked strings', 'low brass hits', 'each bar bigger', 'loudest part', '150 BPM', 'instrumental'],
    [5.3, 'sudden calm relief, soft low guitar', 'then a very low creeping drone and slow heartbeat drum', 'instrumental'],
    [3.95, 'one gigantic low drum hit, then a tumbling comic run of low drums and one last heavy hit', 'tuba', 'instrumental'],
    [4.6, 'lazy bar samba, very relaxed', 'low plucked strings', 'upright bass', 'soft pandeiro', 'one final low taiko hit', 'instrumental'],
  ] },
  // No tempo da cena (src/config/cenas/especiais-da-velha.ts): bar, banho de garrafas, PLIM em 16,6 s, monstro, cidade, cacada, armario, festa, lua, varal e quarto.
  'musica-partida': { tipo: 'musica', s: 70.4, acerto: "atrim=start=0.2,asetpts=PTS-STARTPTS,aselect='not(between(t,17.35,18.5))',asetpts=N/SR/TB,alimiter=limit=0.9:level=false", partes: [
    [7.6, 'empty shabby bar at three in the morning', 'tired slow drunk samba on low nylon guitar', 'brushed pandeiro', 'sleepy upright bass', 'quiet and funny', 'instrumental'],
    [7.8, 'toxic danger growing step by step', 'bubbling low synth', 'dark low brass stab every second, each one bigger', 'rumbling timpani', 'comic horror', 'ends huge', 'instrumental'],
    [3, 'sudden near silence', 'one very quiet trembling low cello note', 'empty and still', 'instrumental'],
    [3.4, 'giant monster rises', 'huge low taiko hits', 'growling low brass crescendo', 'loud', 'instrumental'],
    [6.6, 'whole city transforms into a haunted game world', 'dark church organ and low choir pads', 'swirling low strings sweeping up', 'epic and magical', 'big hit at the end', 'instrumental'],
    [7.1, 'terrifying fast chase', 'pounding drums like a racing heart', 'aggressive low strings', '170 BPM', 'loud', 'instrumental'],
    [4.4, 'sudden near silence', 'hiding in fear', 'slow soft heartbeat', 'one low held cello note', 'horror suspense', 'instrumental'],
    [8.1, 'heavy monster party groove', 'huge drums', 'distorted bass', 'pandeiro and maracas', 'comic and brutal', 'loudest part', 'instrumental'],
    [6.6, 'gigantic orchestral explosion', 'soaring low brass flying to the moon', 'one huge impact', 'then falling low strings', 'instrumental'],
    [6.9, 'dizzy funny hangover', 'slow wobbling tuba', 'soft bass', 'ends with a sad little retro video game defeat phrase in a low register', 'instrumental'],
    [5.7, 'lazy sunny noon in a bedroom', 'soft lo-fi bass and warm electric piano', 'sleepy drums', 'cheeky', 'instrumental'],
    [3.2, 'sneaky quiet ending', 'two soft plucked low bass notes', 'one final low comic tuba note', 'instrumental'],
  ] },
  // AULA DE PILATES: spa que vai esticando junto com a rival. Para antes do TOIM (20,35 s) e da parede (23,7 s): o silencio e da cena.
  // A MILITANCIA (src/config/cenas/a-militancia.ts), no tempo da cena: comicio, noite, manha, esperanca, desaba, carimbo.
  'musica-militancia': { tipo: 'musica', s: 35.5, acerto: "asplit=10[a][b][c][d][e][f][g][h][i][j];[a]atrim=0.4:11.7,asetpts=PTS-STARTPTS[A];[b]atrim=31:31.7,asetpts=PTS-STARTPTS[B];[c]atrim=11:15.2,asetpts=PTS-STARTPTS,atempo=0.75,lowpass=f=500[C];[d]atrim=15.2:16.73,asetpts=PTS-STARTPTS,atempo=0.6,lowpass=f=350[D];[e]atrim=31:33.85,asetpts=PTS-STARTPTS[E];[f]atrim=19:21,asetpts=PTS-STARTPTS,volume=0.45[F];[g]atrim=26.95:30.6,asetpts=PTS-STARTPTS,volume=1.6[G];[h]atrim=31:32.65,asetpts=PTS-STARTPTS[H];[i]atrim=28.95:30.6,asetpts=PTS-STARTPTS,volume=1.8[I];[j]atrim=19.95:22.95,asetpts=PTS-STARTPTS[J];[A][B][C][D][E][F][G][H][I][J]concat=n=10:v=0:a=1,alimiter=limit=0.9:level=false", partes: [
    [5, 'pompous small town square brass band march', 'tuba', 'low trombones', 'snare drum', 'proud and comic', 'instrumental'],
    [6.6, 'the march grows insistent and heavier', 'big bass drum', 'stubborn low brass', 'comic', 'instrumental'],
    [6, 'night falls', 'very sleepy slow tuba lullaby', 'soft upright bass', 'yawning clarinet', 'quiet', 'instrumental'],
    [3.6, 'gentle early morning', 'soft low clarinet', 'nearly silent', 'instrumental'],
    [3.8, 'hopeful warm strings rising', 'relief', 'sweet', 'instrumental'],
    [3.6, 'sudden furious full brass avalanche', 'pounding timpani', 'loudest part', 'instrumental'],
    [3.3, 'dead silence then one gigantic low orchestral hit', 'instrumental'],
    [3.6, 'lazy smug tuba and snare ending', 'small final low button note', 'instrumental'],
  ] },
  // MULTIVERSO DO LACRE (src/config/cenas/multiverso-do-lacre.ts): uma musica por mundo, cada uma feita sozinha. [texto, comeco do corte, duracao na cena, filtro ('!' na frente: sem igualar o volume)]
  'musica-multiverso': { tipo: 'musica', s: 80, faixas: [
    ['Mystical slow awakening of a third eye: deep temple drone, low singing bowls, warm synth pad swelling with anticipation. No drums.', 2, 2.66, 'afade=in:d=0.4'],
    ['Epic sorcerer battle theme already at full energy from the first second: galloping low strings, heavy drums, warm french horns, sitar riff, heroic and cheeky, 130 BPM.', 0.2, 8.44, ''],
    ['Tiny comic military march of a fairy forest from the first second: marching snare, bassoon, plucked strings, harp, mischievous, 130 BPM. No big drums.', 0, 4.75, ''],
    ['Grand broadway musical showstopper from the first second: big warm brass, swinging drums, sweeping strings, glamorous and joyful, 130 BPM.', 0, 5, ''],
    ['Original retro 8-bit video game platform tune from the first second: bouncy square wave bass, chiptune drums, happy melody in the middle register, 140 BPM.', 0, 3.65, ''],
    ['Huge tension riser: fast rolling low drums, swirling strings and low brass crescendo that never stops growing.', 4.65, 3.4, '!volume=10dB,afade=out:st=2.6:d=0.8'],
    ['Innocent lazy small town square: slow tuba, soft brushes on snare, plucked upright bass, smug and comic, 90 BPM.', 0.2, 4.38, 'volume=-3dB,afade=out:st=3.8:d=0.58'],
  ] },
  // NOITE DA BEARBIE (src/config/cenas/noite-da-bearbie.ts), no tempo da cena; a pista danca a 128 bpm.
  'musica-noite': { tipo: 'musica', s: 42, acerto: "asplit=10[a][b][c][d][e][f][g][h][i][j];[a]atrim=3.4:7.5,asetpts=PTS-STARTPTS[A];[b]atrim=7.5:14,asetpts=PTS-STARTPTS[B];[c]atrim=14:19,asetpts=PTS-STARTPTS,lowpass=f=350,volume=1.3[C];[d]atrim=19:20.5,asetpts=PTS-STARTPTS[D];[e]atrim=20.5:25.3,asetpts=PTS-STARTPTS,lowpass=f=500[E];[f]atrim=7.5:11.18,asetpts=PTS-STARTPTS[F];[g]atrim=0:4.39,asetpts=PTS-STARTPTS,lowpass=f=300,volume=0.6[G];[h]atrim=30:33.88,asetpts=PTS-STARTPTS[H];[i]atrim=11.25:16.75,asetpts=PTS-STARTPTS[I];[j]atrim=37.65:41,asetpts=PTS-STARTPTS,volume=1.5[J];[A][B][C][D][E][F][G][H][I][J]concat=n=10:v=0:a=1,alimiter=limit=0.9:level=false", partes: [
    [3.8, 'dark club before the show', 'low filtered bass pulse', 'slow rising synth swell', 'anticipation', '128 BPM', 'instrumental'],
    [6.8, 'explodes into joyful house party', 'fat round bassline', 'four on the floor kick', 'disco strings and piano chords', '128 BPM', 'loud', 'instrumental'],
    [5, 'same house beat filtered down', 'sneaky comic tiptoe bass', 'muted plucks', '128 BPM', 'instrumental'],
    [3, 'beat stops', 'low drum roll rising then a held breath of near silence', 'instrumental'],
    [3.3, 'big cozy warm hug', 'soft electric piano', 'round slow bass', 'tender and funny', 'instrumental'],
    [3.5, 'house build up', 'claps and snare getting faster', 'rising low synth', '128 BPM', 'instrumental'],
    [4.6, 'one hard low hit then almost silence', 'single suspended low note', 'comic suspense', 'instrumental'],
    [3.6, 'one gigantic bass drop crash', 'loudest hit', 'then rumble fading to silence', 'instrumental'],
    [8.4, 'joyful house party returns at full energy', 'disco strings', 'fat bass', 'piano chords', '128 BPM', 'final warm chord hit', 'instrumental'],
  ] },
  // PINGA CURTIDA (src/config/cenas/pinga-curtida.ts), no tempo da cena: receita, garrafada e mergulho, dentro do vidro, anos 1/4/8/12, conversa, rolha, Guita, foto.
  'musica-pinga': { tipo: 'musica', s: 61, acerto: "aselect='not(between(t,38.25,39)+between(t,42.5,42.85)+between(t,53.8,54.15))',asetpts=N/SR/TB", partes: [
    [4, 'sly kitchen mystery', 'plucked low nylon guitar', 'upright bass tiptoe', 'playful suspense', 'instrumental'],
    [6.4, 'one huge orchestral hit then falling deep underwater', 'dark low strings swirling', 'heavy drums', 'tense', 'instrumental'],
    [8.8, 'almost silent', 'muffled underwater', 'one soft low clarinet', 'sparse plucked bass', 'comic loneliness', 'instrumental'],
    [4.4, 'tender warm brazilian love theme begins', 'nylon seven string guitar', 'soft cello melody', 'homecoming', 'instrumental'],
    [4.6, 'same love theme as a joyful slow samba dance', '120 BPM', 'nylon guitar', 'cavaquinho', 'soft hand percussion', 'romantic', 'instrumental'],
    [4, 'same love theme as a sleepy lullaby', 'very soft nylon guitar and warm cello', 'night', 'instrumental'],
    [5, 'same love theme as a happy family birthday party', 'accordion', 'hand percussion', 'then stops on a held low note', 'instrumental'],
    [5.5, 'curious comic pause', 'plucked low strings', 'bassoon', 'quiet', 'instrumental'],
    [5.1, 'short pressure drum roll then one giant orchestral crash', 'brass and timpani', 'loudest moment', 'instrumental'],
    [5, 'sneaky cute dog tiptoe', 'pizzicato cello', 'low bassoon', 'playful', 'instrumental'],
    [8.2, 'the love theme returns grand and emotional', 'full warm orchestra', 'cello and nylon guitar', 'heartfelt', 'big tender final chord', 'instrumental'],
  ] },
  'musica-pilates': { tipo: 'musica', s: 30.6, acerto: "atrim=start=0.6,asetpts=PTS-STARTPTS,aselect='not(between(t,24.05,24.75))',asetpts=N/SR/TB,alimiter=limit=0.9:level=false", partes: [
    [7.9, 'luxury spa pilates studio', 'soft warm electric piano', 'gentle nylon guitar', 'airy low pads', 'calm and elegant', 'slightly smug and funny', 'instrumental'],
    [3.6, 'low strings sliding slowly upward', 'comic tension stretching', 'soft plucked upright bass', 'instrumental'],
    [3, 'back to calm spa', 'one lazy bass groove', 'cheeky', 'instrumental'],
    [6, 'elegant comic waltz pirouette on low strings and bass clarinet', 'ends on a held low suspense note', 'instrumental'],
    [4.3, 'sudden explosive brass and drums launch', 'huge hit', 'fast rumbling timpani', 'loud', 'instrumental'],
    [5.8, 'luxury spa again as if nothing happened', 'soft warm electric piano', 'nylon guitar', 'gentle final low chord', 'instrumental'],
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
  bearbie: lugar('Inside a packed happy nightclub: warm crowd chatter, deep friendly laughter, cheers, glasses clinking, big paper hand fans snapping open, low register, no whistles.'),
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
  ratos: golpe('Stampede of many small rats scurrying over a wooden floor, dense quick little paws, low rumble, a few soft low funny squeaks, no high pitched squeals.', 1.4),
  leque: golpe('A giant folding hand fan snaps open with one loud dry crack, then a big soft gust of wind, low and full, no whistle.', 1.2),
  livrao: golpe('A gigantic heavy book slams shut once, huge deep thud with leather and paper flutter.', 1.2),
  respingo: golpe('A full glass bottle smashes on the floor behind a wooden counter, muffled, followed by a wet splash.', 1),
  nuvem: golpe('A thick heavy puff of toxic smoke blooms and bubbles, deep soft whoomp, low register.', 1.1),
  risadona: golpe('Deep smoky cackling laugh of a giant funny cartoon skull, low raspy voice, three laughs.', 1.6),
  garra: golpe('A huge glass claw slams on a wooden bar counter and scratches it, heavy low thud with glass clinks.', 1),
  entorta: golpe('An old house bends and twists, long low creaking wood and roof tiles rattling.', 1.4),
  onda: golpe('A giant wave of thick smoke rolls down a street, deep continuous rumbling whoosh, slowly growing.', 5),
  vidrinho: golpe('A tiny fist knocks twice from inside a full beer glass, small muffled dull glass taps.', 0.6),
  blabla: golpe('Muffled megaphone speech heard from far away, a low male voice mumbling nonsense blah blah, no feedback, no squeal.', 1.4),
  pedrada: golpe('A huge stone block drops on a paved square, one deep heavy thud.', 0.9),
  desaba: golpe('A tall wall of giant stone letters collapses, long deep rumbling avalanche of heavy blocks and dust.', 2.4),
  grilos: golpe('Quiet summer night, a few soft low crickets far away.', 3.4),
  teia: golpe('Thick cartoon spider web strands snapping, soft low rubbery plucks.', 0.8),
  corrente: golpe('A heavy disco ball lowered on a thick metal chain, slow low clinking and a motor hum.', 1.6),
  fomp: golpe('Eight big soft people crash into a giant group hug, deep cushioned whoomp, low.', 0.8),
  apertao: golpe('A very tight bear hug squeeze, low leather creak and a muffled comic grunt.', 0.8),
  pleim: golpe('A body slams into a huge hollow mirror ball, deep low metallic gong with a few small glass bits.', 1.8),
  tec: golpe('One thick chain link snaps, short dry low metal crack.', 0.5),
  globao: golpe('A giant disco ball falls and smashes on a dance floor, enormous deep crash, bass boom, mirror tiles scattering.', 2.6),
  rasto: golpe('A heavy broken metal ball slides across a wooden floor, low scraping rumble.', 1.2),
  panqueca: golpe('A flattened cartoon body peels off the floor, low rubbery wobble.', 0.9),
  flashao: golpe('Vintage flash camera shot, solid mechanical clunk and a soft flash bulb poof.', 0.8),
  hurra: golpe('A group of big happy men with deep voices cheer hey together once in a club.', 1.2),
  rolha: golpe('A big cork pushed into a glass bottle neck, short dull woody thunk.', 0.6),
  estouro: golpe('A giant cork pops out of a bottle under pressure, deep loud hollow pop then liquid gushing.', 1.3),
  funga: golpe('A curious dog sniffing up close against glass, quick soft low sniffs.', 1),
  lambida: golpe('A big dog tongue licks a window slowly, wet cartoon slurp, low.', 0.8),
  vidrada: golpe('A fist bangs once from inside a thick glass bottle full of liquid, muffled deep glass thud.', 0.5),
  abraco: golpe('Two happy people hug tightly and laugh warmly together, short, soft, low voices.', 1.5),
  esborracha: golpe('A soaked wet body splats hard on a plaster wall, heavy low wet smack with crumbling plaster.', 1.2),
  brinquedo: golpe('A dog bites a soft rubber toy once, short low squeak, mellow.', 0.5),
  olhao: golpe('A giant mystical eye slowly opens, wet low blink, then a deep warm magical swell.', 1.6),
  redemo: golpe('Fast swirling magic vortex whoosh passing by, deep and airy.', 1),
  portal: golpe('A magic portal rips open, deep electric hum and warm low whoosh.', 0.9),
  fadas: golpe('A swarm of many tiny fluttering wings charging, soft low flutter, comic little army.', 1.5),
  bolha: golpe('A giant soap bubble bursts, fat wet low pop.', 0.6),
  varinha: golpe('A magic wand bonks a head, hollow wooden bonk with a soft magical shimmer.', 0.9),
  pula: golpe('Heavy cartoon stomp on a head with bouncy low rubber boing.', 0.7),
  realidade: golpe('Reality shatters, enormous deep magical explosion, bass boom, thick glass breaking, long rumble.', 2.4),
  retrato: golpe('An old family photo camera shutter, one solid mechanical clunk.', 0.6),
  borracha: golpe('A giant thick rubber band being slowly stretched, deep low creaking groan, tension growing.', 1.1),
  corda: golpe('One very low thick double bass string plucked hard, deep wobbling cartoon vibration fading out.', 1.8),
  no: golpe('A fat rubber balloon twisted tight into a knot, short low squish and a dull thump.', 0.7),
  toim: golpe('A giant low spring released, deep cartoon boing with heavy wobble, low register.', 1.5),
  bochecha: golpe('Cartoon cheeks suddenly filled with held air, short muffled low pop.', 0.5),
  tijolo: golpe('A brick wall breaks through, heavy low crash, bricks tumbling on wooden floor.', 1.6),
  fivela: golpe('A heavy strap buckle locks, short dull metal clack.', 0.5),
  derrota: golpe('Short retro arcade video game over jingle, four descending low square wave notes, sad and funny.', 1.8),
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
const pede = async (n, rota, corpo) => {
  const r = await fetch(`https://api.elevenlabs.io/v1/${rota}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': chave, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  if (!r.ok) { // para no primeiro erro: nao fica gastando nem insistindo
    console.error(n, r.status, (await r.text()).slice(0, 400));
    process.exit(1);
  }
  return Buffer.from(await r.arrayBuffer());
};
/** Trilha de pedacos: cada um vira um arquivo cru, que fica guardado; apagar um refaz so ele. */
async function costura(n) {
  const { faixas } = SONS[n];
  const cru = (i) => `capturas/cru-${n}-${i}.mp3`;
  const fila = faixas.map(([prompt], i) => [prompt, i]).filter(([, i]) => !existsSync(cru(i)));
  const vez = async () => { for (let f; (f = fila.shift());) writeFileSync(cru(f[1]), await pede(n, 'music', { prompt: `${f[0]} Instrumental, no shrill high notes, no whistles.`, music_length_ms: 10000, force_instrumental: true, model_id: 'music_v2_5' })); };
  await Promise.all([vez(), vez()]); // a conta so aceita dois de cada vez
  const cortes = faixas.map(([, de, dura, filtro], i) => `[${i}]atrim=${de}:${de + dura},asetpts=PTS-STARTPTS,${filtro[0] === '!' ? filtro.slice(1) : `loudnorm=I=-15:TP=-2${filtro && `,${filtro}`}`},aresample=44100,afade=in:d=0.02,apad=whole_dur=${dura}[f${i}]`);
  ffmpeg(...faixas.flatMap((_, i) => ['-i', cru(i)]), '-filter_complex', `${cortes.join(';')};${faixas.map((_, i) => `[f${i}]`).join('')}concat=n=${faixas.length}:v=0:a=1,alimiter=limit=0.9:level=false`, '-b:a', '128k', destino(n));
}
for (const n of falta) {
  if (SONS[n].faixas) { await costura(n); console.log('ok', destino(n)); continue; }
  const { tipo, texto, partes, s, volta } = SONS[n];
  const [rota, corpo] = tipo === 'musica'
    ? ['music', partes ? { composition_plan: { chunks: partes.map(([seg, ...estilos]) => ({ text: '[Instrumental]', duration_ms: seg * 1000, positive_styles: estilos, negative_styles: ['vocals with lyrics', 'whistle', 'shrill high notes', 'piercing', 'harsh synth lead'], context_adherence: 'high' })) }, model_id: 'music_v2_5' }
      : { prompt: texto, music_length_ms: s * 1000, force_instrumental: true, model_id: 'music_v2_5' }]
    : ['sound-generation', { text: texto, duration_seconds: s, loop: !!volta, prompt_influence: 0.5, model_id: 'eleven_text_to_sound_v3' }];
  const audio = await pede(n, rota, corpo);
  const cru = `capturas/cru-${n}.mp3`;
  mkdirSync('capturas', { recursive: true });
  writeFileSync(cru, audio);
  trata(n, cru);
  console.log('ok', destino(n));
}
