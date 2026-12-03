import { getFdiRule, getKevDemoForContext, GOLDEN_44_VISUAL_LINKS, KEV_BOARD_DEMOS, RED_OUTLAW_SCORES } from '../engine.mjs?v=36';
import { DIFFICULTY_PROFILES } from '../game/config.mjs?v=36';
import { mastery } from '../game/mastery.mjs?v=36';
import { audio, formatRichPubText } from '../audio/mix.mjs?v=36';
import { trevClips, kokoro, KOKORO_VOICES } from '../audio/voices.mjs?v=36';
import { TREV_IMG_URI } from './trev-portrait.mjs?v=36';

const _castDeps = {
  getState: () => ({}),
  getElSoundPill: () => document.getElementById('sound-pill'),
  syncSoundPillUI: () => {},
  getElDrawerBg: () => document.getElementById('drawer-backdrop'),
  renderDrawer: null,
  setFeedback: () => {},
  setDifficulty: () => {},
  currentProfile: () => DIFFICULTY_PROFILES.adaptive,
  claimPlayerControl: () => {},
  startKevBoardDemo: () => {},
  isAimActive: () => false,
};
const _state = () => _castDeps.getState();

export function bindCastDeps(deps = {}) {
  Object.assign(_castDeps, deps);
}


const TREV_STAGE_QUOTES = {
  CALIBRATION: "Twelve quick arrows across Levels 0 to 8 so I can see where you're sharp and where you need a hand. Don't overthink it — just throw natural!",
  LEVEL_0: "Level 0, Meet the Board! Outer thin ring is Double, inner thin ring is Treble, green center is 25, red bull is 50 — click the right spot!",
  LEVEL_1: "Level 1 — gotta know your doubles in your sleep, mate! Hit the double I call, or tell me what a lit double's worth. Keep an eye on 20 down to 15 and their neighbors!",
  LEVEL_2: "Level 2 — trebles all round the clock! Hit the treble or call the score fast. 20 down to 15 pop up most, and don't let T14 being 42 mug you off!",
  LEVEL_3: "Level 3 — proper pub chalking! Three darts land together. Stop counting one by one like it's primary school — snap two easy darts first, then slap the third one on!",
  LEVEL_4: "Level 4 — 301 chalk and countdown! Throw your three arrows, add the visit, then take it off the slate in clean round hops. Fast chalk widens your aim bars!",
  LEVEL_5: "Level 5 — Below-60 Double Smiths! Last-digit tricks (D16 -2, D18/D8 +4, D14/D4 +2), the 50 Playbook, 46/48 safe wedges & aiming high!",
  LEVEL_6: "Level 6 — The Golden 44 & 25/30/35 FDIs! Knock out the 5 Red Outlaws first, then Rule of 25, Rule of 30 / Complement-to-10 & Rule of 35 with no peeking!",
  LEVEL_7: "Level 7 — Miss Rules & Ton-Plus Bridges! Drop 20 & add back for big singles, then drop the 1 and add +40 (T20), +43 (T19), or -14 after Two-T19!",
  LEVEL_8: "Level 8 — Board Management & Bogey Warfare! Track darts in hand, dodge stray splash traps on 101–129, and never leave a dead bogey!",
  LEVEL_9: "Championship 501! Double out, chalk your own arrows, mark your rival on the slate, and remember — I'm watching every single board-management call like a hawk!",
};
const TREV_STAGE_CLIPS = {
  CALIBRATION: 'stage_cal', LEVEL_0: 'stage_0', LEVEL_1: 'stage_1', LEVEL_2: 'stage_2', LEVEL_3: 'stage_3',
  LEVEL_4: 'stage_4', LEVEL_5: 'kev_lesson_l5_below60', LEVEL_6: 'kev_lesson_l6_g44', LEVEL_7: 'kev_lesson_l7_bridges',
  LEVEL_8: 'stage_8', LEVEL_9: 'stage_9',
};

export const TREV_PINT_LINE = "Blimey, mate, you are so accurate I'd let you have a go at knocking this off — except I don't want to part with a perfectly good pint!";
export const TREV_PINT_ALT  = "Five on the spin! I'd balance my pint on my head for ya — if it weren't over seven quid a pop in London! Tidy throwing, mate!";
export const TREV_SUB_TRICK_LINE = "Quick chalker's trick, mate: don't wrestle with big numbers in your head! Knock a clean hundred off first, then chuck the spare back on — hit Tab if you want me to hop the slate for ya.";
export const TREV_BEV_DARTS_LINE = "Wahey! You've unlocked Bev's leopard-print flights, mate — love her to bits, don't tell her I nicked the pattern off her favorite cardigan!";

// No-repeat Cockney banter decks (each entry maps 1-to-1 to a Chatterbox MP3 in assets/trev_voice/)
export const TREV_DECKS = {
  praise: [
    { cid: 'praise_01', txt: "Oh, that's filthy — bang in the lipstick, mate!" },
    { cid: 'praise_02', txt: "Tidy arrow, pal — sweet as a nut!" },
    { cid: 'praise_03', txt: "Go on then! Making it look easy now." },
    { cid: 'praise_04', txt: "Spot on, mate — didn't even blink!" },
    { cid: 'praise_05', txt: "Look at that grouping — proper pub league stuff, pal!" },
    { cid: 'praise_06', txt: "Even Big Dave's gone quiet over by the fruit machine!" },
    { cid: 'praise_07', txt: "Right on the button, mate — lovely stuff!" },
    { cid: 'praise_08', txt: "Who needs a warm-up when you're throwing like that?!" },
    { cid: 'praise_09', txt: "Clean as a whistle, pal — keep that arm nice and loose!" },
    { cid: 'praise_10', txt: "That dart had eyes on it, mate — class!" },
    { cid: 'praise_11', txt: "Boom! Straight in the paint, no messing about." },
    { cid: 'praise_12', txt: "Tell you what, mate, you've definitely had your Weetabix today!" },
    { cid: 'praise_13', txt: "Smooth as a fresh pint of bitter, pal!" },
    { cid: 'praise_14', txt: "Dead center, mate — the spider wire didn't even flinch!" },
    { cid: 'bev_praise_1', txt: "Lovely arrow, mate! Even my missus Bev would put the tea towel down to clap that one — love her to bits, she never claps mine!" },
    { cid: 'bev_praise_2', txt: "Proper class, pal! If I threw like that, Bev might actually let me keep the dartboard in the kitchen — bless her, not a chance!" },
    { cid: 'bev_praise_3', txt: "Bang on the money, mate! Wait till I tell Bev about that one — love her dearly, she'll still ask if I remembered the milk!" },
  ],
  miss: [
    { cid: 'miss_01', txt: "Clang! Kissed the spider wire, mate — shake it off and stick the next one in." },
    { cid: 'miss_02', txt: "Ooh, cheeky bounce-out, pal! Have a quick look and nail the next one." },
    { cid: 'miss_03', txt: "Unlucky, mate — that wire's thicker than a bus ticket today! Go again." },
    { cid: 'miss_04', txt: "Bit shy there, pal — don't worry, we'll pretend nobody at the bar saw that!" },
    { cid: 'miss_05', txt: "Ooh, close! Right idea, mate — tighten it up a touch and it's sorted." },
    { cid: 'miss_06', txt: "Haha, the dartboard's fighting back a bit! Brush it off, you've got the next one." },
    { cid: 'miss_07', txt: "Nearly had it, mate — even the pros clip the odd wire. Reset and go again!" },
    { cid: 'miss_08', txt: "Bit rusty on that one, pal — good job we're practising before Friday league night!" },
    { cid: 'miss_09', txt: "Not quite, mate — keep your head up, the rhythm's coming together nicely." },
    { cid: 'miss_10', txt: "Ooh, harsh bounce! Have a quick breather and pop the next one straight in." },
    { cid: 'bev_miss_1', txt: "Nearly took the crisp rack out, pal! Reminds me of when I put a hole in Bev's kitchen wallpaper — love her dearly, didn't speak to me till Tuesday!" },
    { cid: 'bev_miss_2', txt: "Unlucky off the wire, mate — still less grief than I got from Bev for turning up ten minutes late for Sunday roast! Shake it off." },
  ],
  streak3: [
    { cid: 'streak_3a', txt: "Three on the spin — hang on, who are you and what have you done with my student? Keep 'em flying!" },
    { cid: 'streak_3b', txt: "Three in a row, mate! Starting to make me look like a proper darts coach now!" },
  ],
  pint: [
    { cid: 'pint_classic', txt: TREV_PINT_LINE },
    { cid: 'pint_london', txt: TREV_PINT_ALT },
    { cid: 'pint_tab', txt: "Five clean shots in a row! Keep this up and I'm putting you on the pub team — first round's on the house, pal!" },
    { cid: 'bev_pint', txt: "Five on the spin! I'd buy you a pint, mate, except Bev's got me on a strict tenner a night — bless her, she knows me too well!" },
  ],
  streak8: [
    { cid: 'streak_8a', txt: "Leave it out, pal! You're making treble twenty look like a dinner plate — Ally Pally's gonna be ringing your mobile in a minute!" },
    { cid: 'streak_8b', txt: "Proper Bobby Dazzler, mate! Even the blokes by the fruit machine have stopped playing to watch you throw!" },
    { cid: 'streak_8c', txt: "Are you having a laugh?! Eight straight — someone check his arrows, they've got magnets in 'em!" },
    { cid: 'bev_streak8', txt: "Eight straight?! Leave it out, mate — Bev's gonna think I've been sneaking Luke Littler into the boozer behind her back!" },
  ],
  tonplus: [
    { cid: 'tonplus_1', txt: "Boom! Ton-plus checkout, clean as a whistle — I'm getting the next round in, mate!" },
    { cid: 'tonplus_2', txt: "Proper diamond finish, pal! Collapsed three digits without even breaking a sweat." },
    { cid: 'tonplus_3', txt: "Look at that checkout, mate — ice in your veins! Proper match-winner!" },
  ],
  tonbig: [
    { cid: 'ton_big_1', txt: "Lovely ton-plus visit, mate — you're throwing arrows like a machine!" },
    { cid: 'ton_big_2', txt: "Heavy scoring, pal! That'll make 'em sweat over by the bar!" },
  ],
  breakfast: [
    { cid: 'breakfast_1', txt: "Awright mate! Twenty-six — bed and breakfast! Toast is burnt an' all. Laugh it off, next visit's a ton." },
    { cid: 'breakfast_2', txt: "Full English twenty-six, pal — sausage, egg, and beans! Every pub player's favourite score. Shake it off!" },
    { cid: 'breakfast_3', txt: "Twenty-six! Classic five, twenty, one — at least you're hitting the top of the board, mate! Go again." },
    { cid: 'breakfast_4', txt: "Bed and breakfast served piping hot, pal! Leave it behind ya and bang a ton in next visit." },
    { cid: 'bev_breakfast', txt: "Twenty-six — bed and breakfast, mate! Still better than the burnt toast Bev makes me when I'm late back from the pub — love her to bits, though!" },
  ],
  wire_miss: [
    { cid: 'wire_miss_1', txt: "Bit wide there, pal — nearly took the landlord's crisp rack out! Deep breath, next arrow's right on it." },
    { cid: 'wire_miss_2', txt: "Whoops, hit the black stuff for zero, mate! Mind the wallpaper — steady up and go again." },
    { cid: 'wire_miss_3', txt: "Just outside the double wire, pal — right postcode, wrong door! Next one's in." },
    { cid: 'wire_miss_4', txt: "Giving the surround a bit of wear and tear there, mate! Deep breath, bring it inside the wire." },
  ],
  wire_pull: [
    { cid: 'wire_pull_1', txt: "Snuck into the wrong bedroom there, mate! Happens to the best of us — reset the wrist and go again." },
    { cid: 'wire_pull_2', txt: "Bit of a pull across the wire, pal — good news is you're still on the board. Adapt and carry on!" },
    { cid: 'wire_pull_3', txt: "Dragged that one into the neighbor's garden, mate! Loosen the grip and straighten it up." },
    { cid: 'wire_pull_4', txt: "Classic pub drift into the neighbor, pal — keep your elbow still and watch it fly straight!" },
    { cid: 'bev_wire_pull', txt: "Snuck into the wrong bedroom there, mate! Don't tell Bev I said that — bless her, she'd have my arrows in the wheelie bin!" },
  ],
  bust: [
    { cid: 'bust_1', txt: "Ooh, bust! Got a bit greedy there, didn't ya? Score goes right back — shake it off, leg's still wide open." },
    { cid: 'bust_2', txt: "Bust! Bit too much mustard on that dart, mate — no drama, you'll get another crack at it." },
    { cid: 'bust_3', txt: "Overcooked it, pal — bust! Take a sip, clear the head, and nail it next visit." },
    { cid: 'bev_bust', txt: "Ooh, bust! Got greedy, mate — like me telling Bev I'm only popping out for one swift half. Bless her, she never buys it either!" },
  ],
  madhouse: [
    { cid: 'madhouse_1', txt: "Welcome to the Madhouse, mate — nobody wants to live on double one! Deep breath, stick it in the basement." },
    { cid: 'madhouse_2', txt: "Oh no, down in the Madhouse on double one! Don't panic, pal — nice soft throw, get yourself out of there!" },
    { cid: 'bev_madhouse', txt: "Welcome to the Madhouse, mate! Still less scary than walking through the front door with muddy boots on Bev's new carpet — bless her!" },
  ],
  bell: [
    { cid: 'bell_1', txt: "Bell beat ya, pal — even Big Dave's pint went flat waiting! No sweat, keep the next one smooth." },
    { cid: 'bell_2', txt: "Ding-ding, clock got ya, mate! Don't overthink it — trust your first instinct next go." },
    { cid: 'bell_3', txt: "Out of time, pal — the barman nearly called last orders! Shake it off, you'll get quicker every round." },
    { cid: 'bev_bell', txt: "Bell beat ya, pal! Faster than Bev ringing my mobile at ten past nine — love her dearly, she's got a sixth sense for last orders!" },
  ],
  flow_hot: [
    { cid: 'flow_hot_1', txt: "Lightning chalking, mate! You're right in the flow now — watch your aim bars slow down and open wide!" },
    { cid: 'flow_hot_2', txt: "Sharp as a tack on that slate, pal — you've earned yourself a massive sweet spot!" },
  ],
  two_t20: [
    { cid: 'two_in_t20_1', txt: "Two in the lipstick! Shhh — whole boozer's gone quiet, mate. Don't bottle it now, stick the third one in!" },
    { cid: 'two_in_t20_2', txt: "Two in treble twenty, pal! Hold your breath — one more arrow and the roof's coming off this pub!" },
  ],
  marking_miss: [
    { cid: 'marking_miss_1', txt: "Don't count 'em one by one like it's primary school, mate! Snap the two amber darts together first, then slap the stray one on." },
    { cid: 'marking_miss_2', txt: "Easy on the fingers, pal! Pair up the two familiar darts first, then add the odd one on top." },
  ],
  rival_26: [
    { cid: 'rival_26_1', txt: "Haha, they just ordered bed and breakfast! Step up and put 'em out of their misery, mate!" },
    { cid: 'rival_26_2', txt: "Twenty-six from your rival! Even the barman's chuckling — go on, punish 'em now, pal!" },
  ],
  rival_bust: [
    { cid: 'rival_bust_1', txt: "Wahey, they've gone and busted! Door's wide open — step up and punish 'em!" },
    { cid: 'rival_bust_2', txt: "Haha, they've bottled it and busted! Step up to the oche and take the leg, mate!" },
  ],
  rival_miss_dbl: [
    { cid: 'rival_miss_dbl_1', txt: "Ooh, knees are knocking at double — step up right now and nick their pint money!" },
    { cid: 'rival_miss_dbl_2', txt: "They've left the double begging, pal! Stay cool and put this leg to bed!" },
    { cid: 'bev_rival_miss', txt: "Knees are knocking at double! Even Bev throws straighter than that when she's lobbing my slippers at me — love her to bits! Go nick the leg!" },
    { cid: 'bev_voice_rival_miss', who: 'bev', txt: "Ha! Look at your rival missing that double — door's wide open, sweetheart, go put them out of their misery!" },
  ],
  trev_stick_bev: [
    { cid: 'trev_stick_bev_1', who: 'trev', txt: "Oi, that one's not sticking yet, mate — miss one more and I'm sticking the missus on ya!" },
    { cid: 'trev_stick_bev_2', who: 'trev', txt: "Right, that's it! Bev, come over 'ere and sort this one out — they're bouncing off the wires!" },
    { cid: 'trev_stick_bev_3', who: 'trev', txt: "Blimey, still rattling the spider wire, pal — hold tight, I'm calling Bev over from the bar!" },
  ],
  bev_scold: [
    { cid: 'bev_voice_scold_1', who: 'bev', txt: "Too right he will! Step aside Trevor — alright sweetheart, take a breath, stop rushing the sums, and stick the next arrow straight in!" },
    { cid: 'bev_voice_scold_2', who: 'bev', txt: "Trevor sent me over, love! Don't let that wire bounce wind you up — listen to Kev's trick, trust your head, and show my husband how it's done!" },
    { cid: 'bev_voice_scold_3', who: 'bev', txt: "Honestly, if I can count a round of gins at closing time, you can nail this bed, sweetheart! Deep breath, look at the yellow cue, and go again!" },
  ],
  bev_praise: [
    { cid: 'bev_voice_praise_1', who: 'bev', txt: "Ooh, lovely arrow, darling! Neat as you like! Trevor, get them a drink!" },
    { cid: 'bev_voice_praise_2', who: 'bev', txt: "That's the way, sweetheart! Put my husband to shame — proper tidy finishing!" },
    { cid: 'bev_voice_streak', who: 'bev', txt: "Look at you flying now! Even my gin's rattling on the table — keep that streak rolling, love!" },
  ],
  kev_praise: [
    { cid: 'kev_praise_1', who: 'kev', txt: "Textbook maths! Cleanest route on the board — I'm putting that one straight in my notebook!" },
    { cid: 'kev_praise_2', who: 'kev', txt: "Bang on! Fast recall keeps your throw rhythm locked in — Dad, take notes!" },
    { cid: 'kev_stats_memorise', who: 'kev', txt: "Fun stat for ya: players who memorise their doubles and trebles cold spend way less time calculating and hit way more winning doubles — tell Dad I said so!" },
  ],
  kev_g44: [
    { cid: 'kev_g44_glint', who: 'kev', txt: "Ooh, that's one of the Golden 44! Memorise those 44 two-dart routes and your checkout percentage shoots right up — zero hesitation, zero wasted darts!" },
    { cid: 'kev_fdi_explain', who: 'kev', txt: "See how the FDI works? In the 60s, treble + double = 25 (like T18 + D7 for 68)! Statistically, even if you hit S18, you still leave 50 for the Bull — proper board management!" },
    { cid: 'kev_rule40_43', who: 'kev', txt: "Classic bridge! Drop the leading 1 — add +40 after T20, or +43 after T19, and you land straight inside the Golden 44! Way better odds than winging it!" },
  ],
};

const CAST_EXPR_VER = '31';
function castPortraitUrl(who, expr = 'neutral') {
  const safeWho = (who === 'bev' || who === 'kev') ? who : 'trev';
  const safeExpr = (expr === 'proud' || expr === 'tease' || expr === 'hype') ? expr : 'neutral';
  return `./assets/cast/${safeWho}_${safeExpr}.webp?v=${CAST_EXPR_VER}`;
}
function moodToExpression(mood = '', who = 'trev', clipId = null) {
  const m = String(mood || '').toLowerCase();
  const cid = String(clipId || '').toLowerCase();
  // On Trev's iconic pint-on-head gag, use his clean arms-down grin so the wobbling pint sits squarely on his head!
  if (who === 'trev' && m === 'pint') return 'neutral';
  // Rich clip-matched poses for Bev & Kev so all 4 expressions shine naturally across banter, tips & cheers!
  if (who === 'bev' && cid) {
    if (/(banked|match_call|streak|cardigan)/.test(cid)) return 'hype';
    if (/(marbella|straw|frosties|kev_t14|roast_trev|scold|bust|seagull|rival_miss)/.test(cid)) return 'tease';
    if (/(praise|g44|jumper)/.test(cid)) return 'proud';
    if (/(tap|nerves|wire_dart3)/.test(cid)) return 'neutral';
  }
  if (who === 'kev' && cid) {
    if (/(_step_|g44_glint|trap_dodge)/.test(cid)) return 'hype';
    if (/(roast_dad|mum_regulars|red5|board_audit|bogey_stat|stats_memorise|praise_2)/.test(cid)) return 'tease';
    if (/(rule_25|rule_30|rule_35|rule40_43|two_t19|praise_1)/.test(cid)) return 'proud';
    if (/(board0|croupier|roundhop|below60|miss20|sods|safe_wedge|memorise_)/.test(cid)) return 'neutral';
  }
  if (m === 'pint' || m === 'crown' || m === 'hype' || m === 'zone') return 'hype';
  if (m === 'toast' || m === 'cheer' || m === 'proud') return 'proud';
  if (m === 'wince' || m === 'tease' || m === 'cheeky') return 'tease';
  return 'neutral';
}

export const FAMILY_CAST = {
  trev: { id: 'trev', name: 'TREV · COACH', badge: 'Coach Trev · East End Oche', img: (expr = 'neutral') => castPortraitUrl('trev', expr), cls: 'char-trev', alt: 'Coach Trev' },
  bev:  { id: 'bev',  name: 'BEV · MISSUS', badge: 'Bev · The Missus (Leopard Print)', img: (expr = 'neutral') => castPortraitUrl('bev', expr), cls: 'char-bev', alt: 'Bev (Trev\'s Wife)' },
  kev:  { id: 'kev',  name: 'KEV · BOFFIN', badge: 'Kev · Darts Boffin (Age 11)', img: (expr = 'neutral') => castPortraitUrl('kev', expr), cls: 'char-kev', alt: 'Kev (Darts Boffin)' },
};


export class CoachTrev {
  constructor() {
    this.elDock = document.getElementById('trev-dock');
    this.elSpeakerName = document.getElementById('trev-speaker-name');
    this.elStage = document.getElementById('trev-stage');
    this.elBubble = document.getElementById('trev-bubble');
    this.elText = document.getElementById('trev-text');
    this.elActs = document.getElementById('trev-acts');
    this.elHdBtn = document.getElementById('trev-hd-btn');
    this.elVoiceBtn = document.getElementById('trev-voice-btn');
    this.elMutedChip = document.getElementById('trev-muted-chip');
    this.elHideBtn = document.getElementById('trev-hide-btn');
    this.elImg = document.getElementById('trev-img');
    this.elBriefImg = document.getElementById('briefing-trev-img');
    this.elBriefQuote = document.getElementById('briefing-trev-quote');
    this.elTheaterImg = document.getElementById('theater-trev-img');
    this.famTabBtns = Array.from(document.querySelectorAll('.fam-tab'));

    this.speaker = 'trev';
    this.expression = 'neutral';
    this.exchangeTimer = null;
    this.exchangeSeq = 0;
    this.missStreak = 0;
    this.elImg.src = castPortraitUrl('trev', 'neutral');
    this.elBriefImg.src = castPortraitUrl('trev', 'proud');
    if (this.elTheaterImg) this.elTheaterImg.src = castPortraitUrl('trev', 'neutral');
    // Warm-preload all 12 tiny harmonized WebP cutouts on idle so expression swaps are instant!
    if (typeof window !== 'undefined') {
      const preloadCast = () => {
        for (const ch of ['trev', 'bev', 'kev']) {
          for (const ex of ['neutral', 'proud', 'tease', 'hype']) {
            const im = new Image();
            im.decoding = 'async';
            im.src = castPortraitUrl(ch, ex);
          }
        }
      };
      if ('requestIdleCallback' in window) window.requestIdleCallback(preloadCast, { timeout: 1500 });
      else setTimeout(preloadCast, 500);
    }

    this.voiceOn = true;
    try {
      if (localStorage.getItem('oche_trev_voice_on') === '0') this.voiceOn = false;
    } catch (_) {}
    this.voiceMode = 'cockney'; // 'cockney' (Chatterbox studio MP3 clips) | 'kokoro' | 'browser'
    this.kokoroOn = false;
    this.kokoroVoice = 'bm_george';
    this.announcedKokoroReady = false;
    try {
      const savedMode = localStorage.getItem('oche_trev_voice_mode');
      if (savedMode === 'cockney' || savedMode === 'kokoro' || savedMode === 'browser') {
        this.voiceMode = savedMode;
        this.kokoroOn = savedMode === 'kokoro';
      } else if (localStorage.getItem('oche_trev_kokoro_on') === '1') {
        this.voiceMode = 'kokoro';
        this.kokoroOn = true;
      }
      const savedV = localStorage.getItem('oche_trev_kokoro_voice');
      if (savedV && KOKORO_VOICES[savedV]) this.kokoroVoice = savedV;
    } catch (_) {}
    this.bubbleHidden = false;
    this.moodTimer = null;
    this.talkTimer = null;
    this.ukVoice = null;
    this.recent = []; // { ok, fast, bell }
    this.lastPaceTipAt = 0;
    this.clickCount = 0;

    kokoro.onState((status, pct) => this.onKokoroState(status, pct));
    this.initVoice();
    this.bindUI();
    this.updateHdButton();
    this.syncVoiceToggleUI();
  }
  syncVoiceToggleUI() {
    if (this.elVoiceBtn) {
      this.elVoiceBtn.textContent = this.voiceOn ? '🔊' : '🔇';
      this.elVoiceBtn.classList.toggle('on', this.voiceOn);
    }
    if (this.elMutedChip) {
      this.elMutedChip.classList.toggle('visible', !this.voiceOn);
    }
    const elVP = document.getElementById('voice-pill');
    if (elVP) {
      elVP.textContent = this.voiceOn ? 'Voices: On' : 'Voices: Off';
      elVP.classList.toggle('on', this.voiceOn);
    }
    const elDVP = document.getElementById('drawer-voice-btn');
    if (elDVP) {
      elDVP.textContent = this.voiceOn ? '🔊 Voices: On' : '🔇 Voices: Off';
      elDVP.classList.toggle('on', this.voiceOn);
    }
  }
  toggleVoice(announce = true) {
    if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
    this.voiceOn = !this.voiceOn;
    try { localStorage.setItem('oche_trev_voice_on', this.voiceOn ? '1' : '0'); } catch (_) {}
    this.syncVoiceToggleUI();
    if (!this.voiceOn) {
      trevClips.cancelPending();
      kokoro.cancelPending();
      audio.stopVoice();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      this._setTalking(false);
    } else if (announce) {
      this.say("Alright mate, Trev's loud and clear — let's put some arrows in the board!", {
        mood: 'cheer', holdMs: 1500, speak: true, allowInGhost: true, clipId: 'voice_on',
      });
    }
  }
  onKokoroState(status, pct) {
    this.updateHdButton();
    const _db = _castDeps.getElDrawerBg(); if (_db && _db.classList.contains('open') && _castDeps.renderDrawer) {
      _castDeps.renderDrawer();
    }
    if (status === 'ready' && this.kokoroOn && !this.announcedKokoroReady) {
      this.announcedKokoroReady = true;
      this.say("Wahey! Pub voice is live, mate — proper atmosphere now!", {
        mood: 'toast', holdMs: 3200, forceOpen: true, speak: true, allowInGhost: true,
      });
    } else if (status === 'error' && this.kokoroOn) {
      _castDeps.setFeedback('Extra voice pack unavailable right now — using standard pub voices.', 'warn');
    }
  }
  updateHdButton() {
    if (!this.elHdBtn) return;
    this.elHdBtn.style.display = 'none';
  }
  setVoiceMode(mode, voiceId = this.kokoroVoice, audition = false) {
    this.voiceMode = mode;
    this.kokoroOn = mode === 'kokoro';
    if (voiceId && KOKORO_VOICES[voiceId]) this.kokoroVoice = voiceId;
    try {
      localStorage.setItem('oche_trev_voice_mode', this.voiceMode);
      localStorage.setItem('oche_trev_kokoro_on', this.kokoroOn ? '1' : '0');
      localStorage.setItem('oche_trev_kokoro_voice', this.kokoroVoice);
    } catch (_) {}
    if (mode !== 'kokoro') kokoro.cancelPending();
    if (mode !== 'cockney') trevClips.cancelPending();

    if (mode === 'browser') {
      this.updateHdButton();
      return;
    }
    if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
    if (!audio.enabled) { audio.toggle(); _castDeps.syncSoundPillUI(); }
    this.voiceOn = true;
    this.syncVoiceToggleUI();

    if (mode === 'cockney') {
      this.updateHdButton();
      trevClips.preload(['welcome_pips', 'first_pip', 'praise_01', 'praise_02', 'miss_01', 'pint_classic']);
      if (audition) {
        this.say("Alright mate! Proper East End Trev on the mic now — grab your arrows and let's get some trebles in the lipstick!", {
          mood: 'cheer', holdMs: 2800, forceOpen: true, speak: true, allowInGhost: true, clipId: 'voice_cockney_demo',
        });
      }
      return;
    }
    // mode === 'kokoro'
    if (kokoro.status === 'idle' || kokoro.status === 'error') {
      this.announcedKokoroReady = false;
      kokoro.status = 'idle';
      kokoro.load();
      this.updateHdButton();
      this.say("Hang on mate — warming up alternate pub voice. Won't be a tick!", {
        mood: 'toast', holdMs: 3200, forceOpen: true, speak: true, allowInGhost: true,
      });
    } else {
      this.updateHdButton();
      if (audition && kokoro.status === 'ready') {
        const vName = KOKORO_VOICES[this.kokoroVoice].label;
        this.say(`Alright mate! ${vName} on the mic — let's get some trebles in the lipstick!`, {
          mood: 'cheer', holdMs: 2600, forceOpen: true, speak: true, allowInGhost: true,
        });
      }
    }
  }
  setKokoroConfig(enabled, voiceId = this.kokoroVoice, audition = false) {
    this.setVoiceMode(enabled ? 'kokoro' : 'browser', voiceId, audition);
  }
  initVoice() {
    if (!('speechSynthesis' in window)) return;
    this.pickVoice = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return;
      // Prefer authentic British male voices (Daniel on macOS, Arthur, Google UK English Male, George, Ryan)
      this.ukVoice =
        voices.find(v => /en[-_]GB/i.test(v.lang) && /(Google UK English Male|Daniel|Arthur|George|Ryan|Malcolm|Oliver)/i.test(v.name)) ||
        voices.find(v => /en[-_]GB/i.test(v.lang)) ||
        voices.find(v => /en[-_]AU|en[-_]IE/i.test(v.lang)) ||
        voices.find(v => /^en/i.test(v.lang)) ||
        null;
    };
    this.pickVoice();
    window.speechSynthesis.onvoiceschanged = this.pickVoice;
  }
  toSpokenText(raw, forKokoro = false) {
    let s = String(raw || '')
      .replace(/->/g, ', leaves ')
      .replace(/\s*[·—|]\s*/g, ', ')
      .replace(/\bT(\d+)\b/g, 'treble $1')
      .replace(/\bD(\d+)\b/g, 'double $1')
      .replace(/\bS(\d+)\b/g, 'single $1')
      .replace(/\bFDI(s?)\b/g, 'first dart indicator$1')
      .replace(/\ban'\b/gi, 'and')
      .replace(/\bav'\b/gi, 'have')
      .replace(/'em\b/gi, 'them')
      .replace(/'specially\b/gi, 'especially')
      .replace(/\byer\b/gi, forKokoro ? 'ya' : 'your')
      .replace(/\bme\b/gi, 'my');
    if (forKokoro) {
      s = s
        .replace(/([a-z]{3,})in'\b/gi, '$1ing')
        .replace(/\baht\b/gi, 'out')
        .replace(/\(\s*~\d+MB[^)]*\)/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }
    return s;
  }
  _setTalking(on) {
    this.elStage.classList.toggle('talking', !!on);
    if (this.elTheaterImg) this.elTheaterImg.classList.toggle('talking', !!on);
  }
  speakBrowser(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      if (!this.ukVoice && this.pickVoice) this.pickVoice();
      const synth = window.speechSynthesis;
      const wasActive = synth.speaking || synth.pending;
      if (wasActive) synth.cancel();
      const runSpeak = () => {
        try {
          if (synth.paused) synth.resume();
          const u = new SpeechSynthesisUtterance(this.toSpokenText(text, false));
          if (this.ukVoice) u.voice = this.ukVoice;
          u.lang = (this.ukVoice && this.ukVoice.lang) || 'en-GB';
          u.rate = 1.02;
          u.pitch = 0.85; // warm gruff East End bloke timbre
          u.volume = 0.96;
          this._activeUtterance = u; // prevent Chrome GC cutting off onend!
          u.onstart = () => { audio.duckAmbience(true); this._setTalking(true); };
          u.onend = u.onerror = () => { audio.duckAmbience(false); this._setTalking(false); };
          synth.speak(u);
        } catch (_) {}
      };
      // Chromium/macOS workaround: brief 45ms gap after cancel() prevents speak() from being swallowed
      if (wasActive) setTimeout(runSpeak, 45);
      else runSpeak();
    } catch (_) {}
  }
  speakNow(text, clipId = null, onClipEnded = null, onAudioMeta = null) {
    if (!this.voiceOn || !audio.enabled) return;
    trevClips.cancelPending();
    if (this.voiceMode === 'cockney') {
      kokoro.cancelPending();
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      // NEVER drop into robotic browser speechSynthesis when in Cockney Studio Voice mode!
      if (!clipId) {
        if (onClipEnded) onClipEnded();
        return;
      }
      trevClips.play(clipId, {
        onAudioMeta,
        onStart: () => { this._setTalking(true); },
        onEnd: () => { this._setTalking(false); if (onClipEnded) onClipEnded(); },
        onFallback: () => { this._setTalking(false); if (onClipEnded) onClipEnded(); },
      });
      return;
    }
    if (this.kokoroOn) {
      if (kokoro.status === 'idle') kokoro.load();
      if (kokoro.status === 'ready') {
        if ('speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (_) {}
        }
        const cfg = KOKORO_VOICES[this.kokoroVoice] || KOKORO_VOICES.bm_george;
        kokoro.speak(this.toSpokenText(text, true), cfg.id, {
          rate: cfg.rate,
          onStart: () => { this._setTalking(true); },
          onEnd: () => { this._setTalking(false); },
          onFallback: () => { this.speakBrowser(text); },
        });
        return;
      }
    }
    this.speakBrowser(text);
  }
  bindUI() {
    if (this.elHdBtn) {
      this.elHdBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.voiceMode === 'cockney') {
          this.setVoiceMode('browser');
          this.say("Switched to browser voice, mate — tap UK anytime for Cockney Trev!", {
            mood: 'cheer', holdMs: 1800, speak: true, allowInGhost: true,
          });
        } else {
          this.setVoiceMode('cockney', this.kokoroVoice, true);
        }
      });
    }
    if (this.elVoiceBtn) {
      this.elVoiceBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleVoice(true);
      });
    }
    if (this.elMutedChip) {
      this.elMutedChip.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!audio.ctx || !audio.enabled) { audio.unlock(); _castDeps.syncSoundPillUI(); }
        this.toggleVoice(true);
      });
    }
    this.elHideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.bubbleAutoTimer) { clearTimeout(this.bubbleAutoTimer); this.bubbleAutoTimer = null; }
      this.bubbleHidden = true;
      this.elBubble.classList.add('hidden');
    });
    this.bubbleHovered = false;
    if (this.elBubble) {
      this.elBubble.addEventListener('mouseenter', () => { this.bubbleHovered = true; });
      this.elBubble.addEventListener('mouseleave', () => { this.bubbleHovered = false; });
    }
    this.elStage.addEventListener('click', () => {
      if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
      this.bubbleHidden = false;
      this.elBubble.classList.remove('hidden');
      this.onTapped();
    });
    this.famTabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
        this.bubbleHidden = false;
        this.elBubble.classList.remove('hidden');
        const who = btn.dataset.char || 'trev';
        if (who === 'kev') this.summonKevForStage();
        else if (who === 'bev') this.summonBevBanter();
        else { this.setSpeaker('trev'); this.onTapped(); }
      });
    });
    this.bevBanterIdx = 0;
    this.syncCastDock();
  }
  syncCastDock() {
    const metKev = Boolean(typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metKev);
    const metBev = Boolean(typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metBev);
    this.famTabBtns.forEach(b => {
      const ch = b.dataset.char;
      if (ch === 'kev') b.classList.toggle('locked', !metKev);
      else if (ch === 'bev') b.classList.toggle('locked', !metBev);
    });
  }
  unlockCast(who) {
    if (typeof mastery === 'undefined' || !mastery || !mastery.data) return;
    let changed = false;
    if (who === 'kev' && !mastery.data.metKev) { mastery.data.metKev = true; changed = true; }
    if (who === 'bev' && !mastery.data.metBev) { mastery.data.metBev = true; changed = true; }
    if (changed) mastery.save();
    this.syncCastDock();
  }
  setSpeaker(who = 'trev', expr = null) {
    const spec = FAMILY_CAST[who] || FAMILY_CAST.trev;
    const changed = this.speaker !== spec.id;
    this.speaker = spec.id;
    if (expr) this.expression = expr;
    else if (changed) this.expression = 'neutral';
    if (this.elDock) {
      this.elDock.classList.remove('char-trev', 'char-bev', 'char-kev');
      this.elDock.classList.add(spec.cls);
    }
    if (this.elSpeakerName) this.elSpeakerName.textContent = spec.name;
    if (this.elImg) {
      const nextUrl = spec.img(this.expression);
      if (this.elImg.getAttribute('src') !== nextUrl) this.elImg.src = nextUrl;
      this.elImg.alt = spec.alt;
    }
    this.famTabBtns.forEach(b => b.classList.toggle('active', b.dataset.char === spec.id));
  }
  inferSpeaker(speaker, clipId) {
    if (speaker && FAMILY_CAST[speaker]) return speaker;
    if (clipId && clipId.startsWith('kev_')) return 'kev';
    if (clipId && clipId.startsWith('bev_voice_')) return 'bev';
    return 'trev';
  }
  cancelExchange() {
    this.exchangeSeq++;
    if (this.exchangeTimer) { clearTimeout(this.exchangeTimer); this.exchangeTimer = null; }
  }
  sayExchange(steps = [], { allowInGhost = false } = {}) {
    if (!steps || !steps.length) return;
    this.cancelExchange();
    const mySeq = this.exchangeSeq;
    const runStep = (idx) => {
      if (mySeq !== this.exchangeSeq || idx >= steps.length) return;
      const st = steps[idx];
      const hasNext = idx + 1 < steps.length;
      const advance = () => {
        if (mySeq !== this.exchangeSeq || !hasNext) return;
        this.exchangeTimer = setTimeout(() => {
          this.exchangeTimer = null;
          runStep(idx + 1);
        }, st.pauseMs ?? 380);
      };
      const willSpeak = this.voiceOn && audio.enabled && (!_state().ghostMode || allowInGhost) && this.voiceMode === 'cockney' && !!st.clipId;
      this.say(st.txt, {
        speaker: st.who || st.speaker,
        mood: st.mood || 'cheer',
        holdMs: st.holdMs || 2600,
        forceOpen: st.forceOpen ?? true,
        speak: st.speak !== false,
        allowInGhost,
        clipId: st.clipId || null,
        fromExchange: true,
        onClipEnded: willSpeak && hasNext ? advance : null,
      });
      if (!willSpeak && hasNext) {
        this.exchangeTimer = setTimeout(() => {
          this.exchangeTimer = null;
          runStep(idx + 1);
        }, Math.max(2400, Math.min(4800, st.txt.length * 42)));
      }
    };
    runStep(0);
  }
  getFdiRuleTip(fdi) {
    if (!fdi) return null;
    if (fdi.sum === 25) {
      return {
        who: 'kev',
        clipId: 'kev_rule_25',
        txt: "Rule of 25 (61–69 + Zero-Ending 70): On 61–69 put a 1 in front of the last digit for your Treble (68 → T18), then add to 25 for your Double (18 + 7 = 25 → D7)! On Zero-Ending 70 (any 0-ending except 60), start on T20 → D5 (20 + 5 = 25)! Single miss ALWAYS leaves 50 (Bull)!",
      };
    }
    if (fdi.sum === 30) {
      return {
        who: 'kev',
        clipId: 'kev_rule_30',
        txt: "Rule of 30 / Complement to 10 (72, 74, 75, 76, 78, 79 — NEVER 71, 73, or 77!): Put a 1 in front of the last digit for your Treble (74 → T14), then ask what it needs to make 10 & stick a 1 in front (4→6 → D16; 75 = All the 15s T15 D15)! Single slip ALWAYS leaves 60!",
      };
    }
    return {
      who: 'kev',
      clipId: 'kev_rule_35',
      txt: "Rule of 35 (85, 87, 89 + Zero-Ending 90): Put a 1 in front on 85/87/89 (87 → T17), then add to 35 for your Double (17 + 18 = 35 → D18)! On Zero-Ending 90, start on T20 → D15 (20 + 15 = 35)! Single slip ALWAYS leaves 70 — still a live 2-dart finish!",
    };
  }
  getKevMethodTipForChallenge(ch) {
    if (!ch) return null;
    if (ch.kind === 'board_basics') {
      return { who: 'kev', clipId: 'kev_tip_board0', txt: "Quick board check! Outer thin ring is Double (×2), inner thin ring is Treble (×3), green center is 25, red bull is 50! Remember: on an odd score, hit an odd single first to leave an even double!" };
    }
    if (ch.kind === 'miss_rule') {
      return { who: 'kev', clipId: 'kev_tip_miss20', txt: "Miss Rule shortcut! To subtract a big single fast, drop 20 & add back (−19 = −20,+1; −18 = −20,+2; −17 = −20,+3)! And on 90–95: Bull leaves 40–45 same last digit, 25 adds +5 for an instant 60s FDI!" };
    }
    if (ch.kind === 'fdi_pair') return this.getFdiRuleTip(ch.fdi || getFdiRule(ch.score));
    if (ch.kind === 'g44') {
      const sc = ch.item && ch.item.score;
      const vlink = sc && GOLDEN_44_VISUAL_LINKS[sc] ? ` Visual link: ${GOLDEN_44_VISUAL_LINKS[sc]}` : '';
      if (RED_OUTLAW_SCORES.includes(sc)) {
        return { who: 'kev', clipId: 'kev_tip_red5', txt: `Watch out, ${sc} is one of the 5 Red Outlaws (no formula): 73=T19 D8, 81=T19 D12, 83=T17 D16, 86=T18 D16, 93=T19 D18! Knock these 5 out first!${vlink}` };
      }
      const fdi = getFdiRule(sc);
      if (fdi) {
        const base = this.getFdiRuleTip(fdi);
        return vlink ? { ...base, txt: `${base.txt}${vlink}` } : base;
      }
      return { who: 'kev', clipId: 'kev_g44_glint', txt: `Ooh, that's one of the Golden 44! Memorise those 44 two-dart routes and your checkout % shoots right up!${vlink}` };
    }
    if (ch.kind === 'below60') {
      const sc = ch.item && ch.item.score;
      if (sc === 46 || sc === 48 || sc === 50) {
        return { who: 'kev', clipId: 'kev_tip_safe_wedge', txt: "Aim between two neighbours! On 46 aim the 10/6 slice (S10→D18, S6→D20); on 48 aim 16/8; on 50 with 2–3 darts go T10 D10 (S10 leaves Tops!) or Aim High S18 above T18!" };
      }
      if (_state().favDouble === 'D20') {
        return { who: 'kev', clipId: 'kev_below60_d20', txt: "Tops (D20 = 40) is the easiest below-60 rule! Just read how far you are above 40: 47 → S7, 54 → S14, 59 → S19! Even below 40? Just halve it!" };
      }
      if (_state().favDouble === 'D18') {
        return { who: 'kev', clipId: 'kev_below60_d18', txt: "D18 (36) shortcut: add +4 to the last digit! 43 → 3+4 = S7 (leaves 36), 49 → 9+4 = S13 (leaves 36)! Only watch 42: hit S6 → D18, not S16!" };
      }
      return { who: 'kev', clipId: 'kev_tip_below60', txt: "D16 (32) shortcut: subtract 2 from the last digit! Under 42 pick 1–9 (38 → S6); 42–51 pick 10–19 (49 → S17)! Hard cap 52 (S20 → D16)." };
    }
    if (ch.kind === 'sods') {
      return { who: 'kev', clipId: 'kev_tip_sods', txt: "Sod's Law check! Always count darts left in hand — down to 1 dart in the 60s? Bin the FDI and go T10 Hub to leave D16, D18 or D20 next visit!" };
    }
    if (ch.kind === 'sector_combo') {
      return ch.isSwitch
        ? { who: 'kev', clipId: 'kev_switch_combos', txt: "Cover-Shot Switches (20 → 19 → 18 / 17)! Follow the gold circle around the clock — snap the two biggest darts together first (like T20+T19 = 117), and use +20 minus 2 or 3 for sneaky 18s and 17s!" }
        : { who: 'kev', clipId: 'kev_sector_combos', txt: "Target-Sector Combos! Watch the gold circle around 20 down to 15 — add Trebles, ±1/±2 wire strays, Doubles, 25/Bull & Miss (0) fast by snapping 2 familiar darts together first ([Tab])!" };
    }
    if (ch.kind === 'marking') {
      return { who: 'kev', clipId: 'kev_tip_croupier', txt: "Don't add three darts one by one! Part 1: lock the 2-dart Treble + Single anchors (T20+S20 = 80, T19+S19 = 76, T18+S18 = 72, T17+S17 = 68). Part 2: start counting from that anchor and add the 3rd dart on top!" };
    }
    if (ch.kind === 'countdown301' || (ch.kind === 'match501' && ch.phase === 'chalk_rem')) {
      return { who: 'kev', clipId: 'kev_tip_roundhop', txt: "3-Part Bridge-to-100 Subtraction! Say you're on 217 and score 63: ① work out what's left to make 100 (37 carry-over), ② drop 100 off 217 (117), ③ add the +37 carry-over onto 117 = 154! Hit Watch Kev to see it drawn on the chalkboard!" };
    }
    if (ch.kind === 'bogey') {
      return { who: 'kev', clipId: 'kev_bogey_stat', txt: "7 Bogeys (147 Snooker Trick): In the 160s only 161, 164, 167 (+160/170) finish! On 189 hit S19 → 170; on 179 hit S19 → 160; NEVER throw 25 on 228/268/308 (leaves bogey 163)!" };
    }
    if (ch.kind === 'board_audit') {
      return { who: 'kev', clipId: 'kev_tip_board_audit', txt: "5-Treble Trap check (104 with 3 darts): T18 risks stray S1 leaving dead 103! Switch to T19 — S3 leaves 101 and S7 leaves 97, zero dead wires on either side!" };
    }
    if (ch.kind === 'tonplus' || ch.kind === 'gauntlet170') {
      if (ch.item && ch.item.twoT19) {
        return { who: 'kev', clipId: 'kev_tip_two_t19', txt: "Two treble 19s = 114! On 130, 134, 138, 142, 146, 150, 154 & 164, subtract 14 from the last two digits for your Double (like 146 − 14 = 32 → D16)!" };
      }
      return { who: 'kev', clipId: 'kev_rule40_43', txt: "Drop the leading 1: after T20 add +40 (147 → 87 → T17 D18)! After T19 add +43 (split as +40 then +3: 126 → 69 → T19 D6) — straight into the Golden 44!" };
    }
    if (ch.kind === 'double_find' || ch.kind === 'double_val' || ch.kind === 'halving') {
      return { who: 'kev', clipId: 'kev_memorise_doubles_heart', txt: "Listen, you have to learn the value of every single double off by heart — not working it out, actually memorised cold! Once D18 = 36 and D14 = 28 in half a second, you never hesitate at the oche!" };
    }
    if (ch.kind === 'treble_find' || ch.kind === 'treble_val') {
      return { who: 'kev', clipId: 'kev_memorise_trebles_heart', txt: "Start with the 10 Essential Trebles (T10, T12–T20) BOTH ways in under 2 seconds! Hearing T17 should snap 51, and hearing 42 should snap T14 (#1 tripwire)!" };
    }
    return null;
  }
  explainFdiRule(fdi, { allowInGhost = false, withProudDad = false } = {}) {
    const tip = this.getFdiRuleTip(fdi);
    if (!tip) return;
    if (!_state().ghostMode && !_state().theaterOpen && !_state().inTrial && !_state().spectator.active && KEV_BOARD_DEMOS[tip.clipId]) {
      _castDeps.startKevBoardDemo(tip.clipId);
      return;
    }
    if (withProudDad) {
      this.sayExchange([
        { who: 'trev', mood: 'toast', holdMs: 2800, clipId: 'trev_intro_kev_proud', txt: "Right mate, bring in our boy Kev! Eleven years old, proper little darts genius, proud as punch of 'im — and between you and me, I taught 'im every single trick he knows! Go on son, explain the method!" },
        { who: 'kev',  mood: 'cheer', holdMs: 4200, clipId: tip.clipId, txt: tip.txt },
      ], { allowInGhost });
    } else {
      this.say(tip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 4200, forceOpen: true, speak: true, allowInGhost, clipId: tip.clipId });
    }
  }
  summonKevForStage() {
    const ch = _state().challenge;
    if (!_state().spectator.active && !_castDeps.isAimActive() && _state().stage !== 'LEVEL_9' && !_state().inTrial) {
      const demoId = getKevDemoForContext(ch, _state().stage, _state().favDouble);
      if (demoId && KEV_BOARD_DEMOS[demoId]) {
        _castDeps.claimPlayerControl();
        _castDeps.startKevBoardDemo(demoId);
        return;
      }
    }
    const activeTip = this.getKevMethodTipForChallenge(ch);
    const introFirst = !_state().introducedKevLive;
    if (introFirst) _state().introducedKevLive = true;

    if (activeTip) {
      if (introFirst) {
        this.sayExchange([
          { who: 'trev', mood: 'toast', holdMs: 2600, clipId: 'trev_intro_kev_proud', txt: "Right mate, bring in our boy Kev! Eleven years old, proper little darts genius, proud as punch of 'im — and between you and me, I taught 'im every single trick he knows! Go on son, explain the method!" },
          { who: 'kev',  mood: 'cheer', holdMs: 4000, clipId: activeTip.clipId, txt: activeTip.txt },
        ], { allowInGhost: true });
      } else {
        this.say(activeTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: activeTip.clipId });
      }
      return;
    }

    const st = _state().stage || 'LEVEL_0';
    if (st === 'LEVEL_0') {
      this.say("Board geography first: outer thin ring is Double, inner thin ring is Treble, green is 25, red Bull is 50 — and remember 20 at the top, 19 bottom-left, 18 right, 16 left! And to finish on a double, turn any odd score even with one odd single first!", { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_tip_board0' });
    } else if (st === 'LEVEL_1') {
      this.say("Listen, you have to learn the value of every single double off by heart — not working it out, actually memorised cold! Once D18 = 36 and D14 = 28 in half a second, you never hesitate at the oche!", { speaker: 'kev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_memorise_doubles_heart' });
    } else if (st === 'LEVEL_2') {
      this.say("Start with the 10 Essential Trebles (T10, T12–T20) BOTH ways in under 2 seconds! T17 ↔ 51 and watch the #1 tripwire: T14 ↔ 42!", { speaker: 'kev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_memorise_trebles_heart' });
    } else if (st === 'LEVEL_3') {
      this.say("Don't add three darts one by one! Part 1: lock the 2-dart Treble + Single anchors (T20+S20 = 80, T19+S19 = 76, T18+S18 = 72, T17+S17 = 68). Part 2: start counting from that anchor and add the 3rd dart on top!", { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_tip_croupier' });
    } else if (st === 'LEVEL_4') {
      this.say("3-Part Bridge-to-100 Subtraction! Say you're on 217 and score 63: ① work out what's left to make 100 (37 carry-over), ② drop 100 off 217 (117), ③ add the +37 carry-over onto 117 = 154! Hit Watch Kev to see it drawn on the chalkboard!", { speaker: 'kev', mood: 'cheer', holdMs: 3800, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_tip_roundhop' });
    } else if (st === 'LEVEL_5') {
      if (_state().favDouble === 'D20') {
        this.say("Tops (D20 = 40) is the easiest below-60 rule! Just read how far you are above 40: 47 → S7, 54 → S14, 59 → S19!", { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_below60_d20' });
      } else if (_state().favDouble === 'D18') {
        this.say("D18 (36) shortcut: add +4 to the last digit! 43 → S7, 49 → S13! Only watch 42: hit S6 → D18, not S16!", { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_below60_d18' });
      } else {
        this.say("D16 (32) shortcut: subtract 2 from the last digit! Under 42 pick 1–9 (38 → S6); 42–51 pick 10–19 (49 → S17)! Hard cap 52 (S20 → D16).", { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_tip_below60' });
      }
    } else if (st === 'LEVEL_6') {
      this.sayExchange([
        { who: 'kev', clipId: 'kev_rule_25', txt: "Rule of 25: On 61–69 put a 1 in front of the last digit for your Treble (68 → T18) and add to 25 for your Double (D7)! On Zero-Ending 70 start on T20 → D5 (20+5=25)! Single miss ALWAYS leaves 50!" },
        { who: 'bev', clipId: 'bev_voice_g44', txt: "Ooh, one of Kev's Golden 44 finishes! Listen to me little boffin, love — he's got more brains in his little finger than his dad's got in his whole head!" },
      ], { allowInGhost: true });
    } else if (st === 'LEVEL_7') {
      this.sayExchange([
        { who: 'kev', clipId: 'kev_rule40_43', txt: "Drop the leading 1: add +40 after T20 (147 → 87), or +43 (+40 then +3) after T19 (126 → 69), and you land straight inside the Golden 44!" },
        { who: 'trev', clipId: 'trev_intro_kev_proud_2', txt: "Oi Kev, step up to the oche, son! Sharpest darts brain in East London — takes straight after his old man, taught 'im everything he knows!" },
      ], { allowInGhost: true });
    } else if (st === 'LEVEL_8') {
      this.say("5-Treble Audit time! On 104 with 3 darts, T18 risks stray S1 leaving dead 103 — switch to T19 where S3 leaves 101 and S7 leaves 97!", { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_tip_board_audit' });
    } else {
      this.say("7 Bogeys (147 Snooker Trick): In the 160s only 161, 164, 167 (+160/170) finish! On 189 hit S19 → 170, on 179 hit S19 → 160, and NEVER throw 25 on 228/268/308!", { speaker: 'kev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: true, allowInGhost: true, clipId: 'kev_bogey_stat' });
    }
  }
  triggerBevFinishingHandover() {
    this.unlockCast('bev');
    if (typeof mastery !== 'undefined' && mastery && mastery.data) {
      mastery.data.bevFinishingIntroDone = true;
      mastery.save();
    }
    this.sayExchange([
      { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_handover_nervous', txt: "Right mate, you're on the finishing doubles now — whatever you do, don't twitch, don't drop your elbow, don't look at the wire!" },
      { who: 'bev',  mood: 'cheer', holdMs: 5200, clipId: 'bev_voice_marbella_gt', txt: "Oh, move over Trevor, you're giving the poor soul palpitations! Ignore him, sweetheart — finishing's all about keeping your head still and breathing out. Same way I like me G&T: in a proper straight glass, not like that stuff they served me on holiday in Marbella that looked like a big enough bowl for a goldfish to live in! (Trev says I can drink like a goldfish, mind, but he can talk!)" },
      { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_reply_sangria', txt: "Oi! That sangria pitcher in Marbella was for the whole table, Bev, and you know it!" },
      { who: 'bev',  mood: 'cheer', holdMs: 3600, clipId: 'bev_reply_straw', txt: "Was it, treacle? Funny, I didn't see anyone else holding a straw! Now come on love, breathe out, nice and steady — let's pin this double." },
    ], { allowInGhost: true });
  }
  summonBevBanter() {
    this.unlockCast('bev');
    const routines = [
      [
        { who: 'bev',  mood: 'tease', holdMs: 5000, clipId: 'bev_voice_marbella_gt', txt: "Finishing's all about keeping your head still and breathing out — same way I like me G&T: in a proper straight glass, not like that Marbella goldfish bowl! Trev says I can drink like a goldfish, mind, but he can talk!" },
        { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_reply_sangria', txt: "Oi! That sangria pitcher in Marbella was for the whole table, Bev, and you know it!" },
        { who: 'bev',  mood: 'proud', holdMs: 3200, clipId: 'bev_reply_straw', txt: "Was it, treacle? Funny, I didn't see anyone else holding a straw! Now come on love, breathe out, nice and steady — let's pin this double." },
      ],
      [
        { who: 'bev',  mood: 'hype', holdMs: 3600, clipId: 'bev_voice_streak', txt: "Look at you flying now! Even my gin's rattling on the table — keep that streak rolling, love!" },
      ],
      [
        { who: 'bev',  mood: 'tease', holdMs: 4200, clipId: 'bev_voice_kev_frosties', txt: "Listen to me little boffin, love — sits at the kitchen table with his glasses slipping down his nose muttering 'Rule of 25' into his Frosties! Definitely gets his brains from my side of the family — Trevor still has to take his shoes off to count past ten!" },
      ],
      [
        { who: 'bev',  mood: 'proud', holdMs: 3200, clipId: 'bev_voice_kev_jumper', txt: "Go on Kev, darling, show 'em the clever bridge — and zip your jumper up, it's brass monkeys by that dartboard!" },
        { who: 'kev',  mood: 'tease', holdMs: 3000, clipId: 'kev_reply_mum_regulars', txt: "Muuuum, not in front of the regulars! I'm doing the maths demonstration! Right, back to the board!" },
      ],
      [
        { who: 'bev',  mood: 'tease', holdMs: 4000, clipId: 'bev_voice_kev_t14', txt: "Bless him, he's eleven going on forty-five! Trevor tells half the pub he taught Kev everything he knows — truth is, Kev had to explain what treble fourteen was to his dad last Tuesday!" },
      ],
      [
        { who: 'bev',  mood: 'neutral', holdMs: 3200, clipId: 'bev_voice_tap', txt: "Alright sweetheart? Bev's keeping an eye on Trevor for you — make sure you listen to Kev's maths tricks, he's cleverer than the pair of us!" },
        { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_reply_bev', txt: "Oi, watch it Bev! That 42 bust on our anniversary was a dodgy dart flight and you know it!" },
      ],
    ];
    const pick = routines[this.bevBanterIdx % routines.length];
    this.bevBanterIdx = (this.bevBanterIdx + 1) % routines.length;
    this.sayExchange(pick, { allowInGhost: true });
  }
  triggerBevCardiganUnlock() {
    this.unlockCast('bev');
    this.sayExchange([
      { who: 'trev', mood: 'hype', holdMs: 6500, clipId: 'bev_darts_unlock', txt: TREV_BEV_DARTS_LINE },
      { who: 'bev', mood: 'hype', holdMs: 4200, clipId: 'bev_voice_cardigan', txt: "OI TREVOR! I heard that from the bar! You nicked my favourite leopard-print cardigan for dart flights?! Lucky for you they look fabulous on the board!" },
    ], { allowInGhost: true });
  }
  setMood(mood = '', holdMs = 0, clipId = null) {
    if (this.moodTimer) { clearTimeout(this.moodTimer); this.moodTimer = null; }
    this.elStage.classList.remove('mood-pint', 'mood-toast', 'mood-crown', 'mood-cheer', 'mood-wince');
    // Only balance the wobbling pint glass on Trev's head for his exact "knocking this off" pint-on-head line (pint_classic)!
    const isPintHeadClip = clipId === 'pint_classic';
    const effectiveMood = (mood === 'pint' && !isPintHeadClip)
      ? ((clipId === 'pint_london' || clipId === 'bev_pint' || clipId === 'pint_tab') ? 'proud' : 'hype')
      : mood;
    const expr = moodToExpression(effectiveMood, this.speaker, clipId);
    this.expression = expr;
    const spec = FAMILY_CAST[this.speaker] || FAMILY_CAST.trev;
    if (this.elImg) {
      const nextUrl = spec.img(expr);
      if (this.elImg.getAttribute('src') !== nextUrl) this.elImg.src = nextUrl;
    }
    const cssMood = (effectiveMood === 'tease' || effectiveMood === 'cheeky') ? 'wince'
      : (effectiveMood === 'proud') ? 'cheer'
      : (effectiveMood === 'hype' || effectiveMood === 'zone') ? 'cheer'
      : effectiveMood;
    if (cssMood) {
      void this.elStage.offsetWidth; // restart keyframe animation cleanly
      this.elStage.classList.add('mood-' + cssMood);
    }
    if (holdMs > 0) {
      this.moodTimer = setTimeout(() => {
        if (cssMood) this.elStage.classList.remove('mood-' + cssMood);
        this.expression = 'neutral';
        const sp = FAMILY_CAST[this.speaker] || FAMILY_CAST.trev;
        if (this.elImg) {
          const idleUrl = sp.img('neutral');
          if (this.elImg.getAttribute('src') !== idleUrl) this.elImg.src = idleUrl;
        }
        this.moodTimer = null;
      }, holdMs);
    }
  }
  say(text, { speaker = null, mood = '', holdMs = 0, actions = [], speak = true, forceOpen = false, allowInGhost = false, clipId = null, fromExchange = false, onClipEnded = null, onAudioMeta = null } = {}) {
    if (!fromExchange) this.cancelExchange();
    const who = this.inferSpeaker(speaker, clipId);
    this.setSpeaker(who);
    if (forceOpen) this.bubbleHidden = false;
    if (!this.bubbleHidden) this.elBubble.classList.remove('hidden');
    this.elText.innerHTML = formatRichPubText(text, { playChime: !_state().ghostMode || allowInGhost });
    const allActions = Array.isArray(actions) ? actions.slice() : [];
    if (
      clipId && KEV_BOARD_DEMOS[clipId]
      && !_state().kevDemoActive && !_state().theaterOpen && !_state().spectator.active
      && _state().stage !== 'LEVEL_9'
      && !allActions.some(a => a && a._isKevDemo)
    ) {
      allActions.push({
        label: '🎬 Watch & Try With Kev',
        ghost: true,
        _isKevDemo: true,
        onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(clipId); },
      });
    }
    this.elActs.innerHTML = '';
    for (const act of allActions) {
      const b = document.createElement('button');
      b.className = 'chip-btn' + (act.ghost ? ' ghost' : '') + (act.cls ? ' ' + act.cls : '');
      b.textContent = act.label;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (act.onClick) act.onClick();
      });
      this.elActs.appendChild(b);
    }
    this.setMood(mood || '', holdMs || (clipId ? 3600 : 0), clipId);
    this.pulseTalk(Math.min(3400, Math.max(1100, text.length * 32)));

    if (this.bubbleAutoTimer) { clearTimeout(this.bubbleAutoTimer); this.bubbleAutoTimer = null; }
    const scheduleAutoTuck = (waitMs) => {
      if (this.bubbleAutoTimer) clearTimeout(this.bubbleAutoTimer);
      this.bubbleAutoTimer = setTimeout(() => {
        const st = _state();
        if (st.tutorialActive || st.kevDemoActive || st.theaterOpen || this.bubbleHovered) {
          scheduleAutoTuck(2500);
          return;
        }
        this.elBubble.classList.add('hidden');
        this.bubbleAutoTimer = null;
      }, waitMs);
    };
    if (!this.bubbleHidden && !_state().tutorialActive && !_state().kevDemoActive) {
      const autoMs = allActions.length > 0
        ? Math.max(11000, (holdMs || 4000) + 6000)
        : Math.max(6800, (holdMs || 3200) + 3400);
      scheduleAutoTuck(autoMs);
    }

    if (speak && (!_state().ghostMode || allowInGhost)) {
      this.speakNow(text, clipId, onClipEnded, onAudioMeta);
    }
  }
  pulseTalk(ms = 1400) {
    if (this.talkTimer) clearTimeout(this.talkTimer);
    this._setTalking(true);
    this.talkTimer = setTimeout(() => {
      this._setTalking(false);
      this.talkTimer = null;
    }, ms);
  }
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  pickFresh(deckKey) {
    const src = TREV_DECKS[deckKey];
    if (!src || !src.length) return null;
    this._bags = this._bags || {};
    this._lastPick = this._lastPick || {};
    let bag = this._bags[deckKey];
    if (!bag || !bag.length) {
      bag = src.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      // Guarantee zero back-to-back repeats across reshuffles!
      if (bag.length > 1 && bag[bag.length - 1].cid === this._lastPick[deckKey]) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
      this._bags[deckKey] = bag;
    }
    const chosen = bag.pop();
    this._lastPick[deckKey] = chosen.cid;
    return chosen;
  }
  sayDeck(deckKey, { textOverride = null, ...opts } = {}) {
    const item = this.pickFresh(deckKey);
    if (!item) return;
    this.say(textOverride || item.txt, { speaker: item.who || null, ...opts, clipId: item.cid });
  }

  onStageBriefing(stageId) {
    const q = TREV_STAGE_QUOTES[stageId] || "Right then, mate — have a look at the rules and toe the oche!";
    this.elBriefQuote.innerHTML = `<strong>Trev says:</strong> "${q}"`;
    this.say(q, { mood: 'cheer', holdMs: 1200, speak: true, clipId: TREV_STAGE_CLIPS[stageId] || null });
  }

  onTapped() {
    this.clickCount++;
    if (this.speaker === 'bev') {
      this.summonBevBanter();
      return;
    }
    if (this.speaker === 'kev') {
      const kevQuips = [
        { mood: 'tease',   clipId: 'kev_roast_dad_1',  txt: "Actually Dad, you missed double 8 three times on Tuesday because you forgot 64 splits into T16 and D8!" },
        { mood: 'hype',    clipId: 'kev_g44_glint',    txt: "Ooh, that's one of the Golden 44! Memorise those 44 two-dart routes and your checkout percentage shoots right up!" },
        { mood: 'proud',   clipId: 'kev_praise_1',     txt: "Textbook maths! Cleanest route on the board — I'm putting that one straight in my notebook!" },
        { mood: 'neutral', clipId: 'kev_tip_croupier', txt: "Don't add three darts one by one! Snap two easy anchor darts first, then add the third dart straight on top!" },
      ];
      const q = kevQuips[this.clickCount % kevQuips.length];
      this.say(q.txt, { speaker: 'kev', mood: q.mood, holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: q.clipId });
      return;
    }
    const ch = _state().challenge;
    // If the player is already on a solid streak (4+) or taps for a laugh every 4th tap, show off the Pint gag!
    if (mastery.data.streak >= 4 || (this.clickCount % 4 === 0 && mastery.data.totalCorrect >= 2)) {
      this.sayDeck('pint', { speaker: 'trev', mood: 'pint', holdMs: 8500, forceOpen: true, speak: true, allowInGhost: true });
      return;
    }
    if (ch) {
      // Kev always explains every @yourdarts source-material method with his authentic recorded voice!
      const kevTip = this.getKevMethodTipForChallenge(ch);
      if (kevTip) {
        this.say(kevTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: kevTip.clipId });
        return;
      }
      if (ch.kind === 'match501') {
        this.say(TREV_STAGE_QUOTES.LEVEL_9, { speaker: 'trev', mood: 'toast', holdMs: 2600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'stage_9' });
        return;
      }
      this.say("Have a look at the board, mate — hit Cue if you're blank!", { speaker: 'trev', mood: 'toast', holdMs: 2600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'trev_tap_generic' });
    }
  }

  onMistake(reason, ch) {
    if (_state().ghostMode) return;
    this.missStreak = (this.missStreak || 0) + 1;
    this.recent.push({ ok: false, fast: false, bell: false });
    if (this.recent.length > 6) this.recent.shift();

    // Check if we should gently recommend slowing down the countdown!
    if (this.maybeSuggestPace()) return;

    // When a player hits a rough 3-miss slump, Trev calls Bev over — and Bev immediately flips it, takes the player's side, and calms the room!
    if (this.missStreak >= 3 && this.missStreak % 3 === 0) {
      this.unlockCast('bev');
      if (this.missStreak === 3) {
        this.sayExchange([
          { who: 'trev', mood: 'wince', holdMs: 2200, clipId: 'trev_call_bev_calm', txt: "Oi Bev! Come 'ave a word, love — they've clipped the wire three times on the trot!" },
          { who: 'bev',  mood: 'cheer', holdMs: 4200, clipId: 'bev_voice_tilt_seagull', txt: "Leave 'em alone, Trevor, you're hovering over their shoulder like a seagull over a chip shop! You're doing lovely, darling — forget the last dart, drop your shoulders, and let your arm swing through." },
          { who: 'trev', mood: 'wince', holdMs: 2400, clipId: 'trev_reply_back_bar', txt: "Alright, alright, fair play — I'm going back to the bar to finish me pint!" },
        ]);
        return;
      }
      const bevLine = this.pickFresh('bev_scold');
      if (bevLine) {
        this.sayExchange([
          { who: 'trev', mood: 'wince', holdMs: 2100, clipId: 'trev_call_bev_calm', txt: "Oi Bev! Come 'ave a word, love — they've clipped the wire three times on the trot!" },
          { who: 'bev',  mood: 'cheer', holdMs: 3600, clipId: bevLine.cid, txt: bevLine.txt },
        ]);
        return;
      }
    }

    const r = String(reason || '');
    if (/103|104/.test(r) && /T18|S1/.test(r)) {
      this.say("Whoa there, mate! With three darts on 104, T18 risks stray S1 — leaves 103, dead in the water! Go T19 or T16.", { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: true, clipId: 'trap_104' });
      return;
    }
    if (/163|228|268|308/.test(r)) {
      this.say("Blimey, no! Never chuck 25 on 228, 268, or 308 — leaves bogey 163! Stick to S18 for the Big Fish.", { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: true, clipId: 'trap_163' });
      return;
    }
    if (/99/.test(r) && /T17|S2|S20/.test(r)) {
      this.say("Walked straight into the 99 trap, pal! 99's the only two-digit three-darter — dodge that wire next time!", { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: true, clipId: 'trap_99' });
      return;
    }

    // Whenever a player is struggling on ANY @yourdarts method (Rule of 25/30/35, Below-60, Sod's Law, Croupier Snap, Round-Hop, +40/+43, Trap Audit, Doubles/Trebles by heart), Kev jumps in and offers his live Watch → Try It! board demo!
    const kevMethodTip = this.getKevMethodTipForChallenge(ch);
    if (kevMethodTip) {
      const isCoreMethod = ch && ['board_basics', 'miss_rule', 'fdi_pair', 'g44', 'below60', 'sods', 'marking', 'countdown301', 'board_audit', 'tonplus', 'gauntlet170', 'bogey'].includes(ch.kind);
      if (isCoreMethod || this.missStreak >= 1) {
        const demoId = (kevMethodTip.clipId && KEV_BOARD_DEMOS[kevMethodTip.clipId])
          ? kevMethodTip.clipId
          : getKevDemoForContext(ch, _state().stage, _state().favDouble);
        const actions = [];
        if (this.missStreak >= 2 && demoId && KEV_BOARD_DEMOS[demoId] && !_state().inTrial && _state().stage !== 'LEVEL_9' && !_state().kevDemoActive) {
          if (KEV_BOARD_DEMOS[demoId].practice) {
            actions.push({
              label: '🎯 Try It With Kev',
              cls: 'try-chip',
              _isKevDemo: true,
              onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(demoId, { startInPractice: true }); },
            });
          }
          actions.push({
            label: '🎬 Watch First',
            ghost: true,
            _isKevDemo: true,
            onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(demoId); },
          });
        }
        this.say(kevMethodTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: kevMethodTip.clipId, actions });
        return;
      }
    }

    const m = this.pickFresh('miss');
    const displayTxt = r ? `${m.txt} (${r})` : m.txt;
    this.say(displayTxt, { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: true, clipId: m.cid });
  }

  onBellTimeout() {
    if (_state().ghostMode) return;
    this.missStreak = (this.missStreak || 0) + 1;
    this.recent.push({ ok: false, fast: false, bell: true });
    if (this.recent.length > 6) this.recent.shift();
    if (this.maybeSuggestPace()) return;
    if (this.missStreak >= 3 && mastery.data.metBev) {
      this.say("Leave 'em alone, Trevor, you're hovering over their shoulder like a seagull over a chip shop! You're doing lovely, darling — forget the last dart, drop your shoulders, and let your arm swing through.", { speaker: 'bev', mood: 'cheer', holdMs: 3400, speak: true, clipId: 'bev_voice_tilt_seagull' });
      return;
    }
    const kevTip = mastery.data.metKev ? this.getKevMethodTipForChallenge(_state().challenge) : null;
    if (kevTip && Math.random() < 0.65) {
      this.say(kevTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: true, clipId: kevTip.clipId });
      return;
    }
    this.sayDeck('bell', { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: true });
  }

  onCorrect(ms, ch, { rankedUp = null, stageCleared = false } = {}) {
    if (_state().ghostMode) return;
    this.missStreak = 0;
    const prof = _castDeps.currentProfile();
    const targetMs = (ch?.speedMs || 3200) * prof.timerMult;
    const fast = ms <= targetMs * 0.65 && !_state().usedHint;
    this.recent.push({ ok: true, fast, bell: false });
    if (this.recent.length > 6) this.recent.shift();

    const streak = mastery.data.streak;

    // 1. ICONIC PINT-ON-HEAD CELEBRATION! (Streak 5, 10, 15... OR Stage Cleared OR Rank Up!)
    if (stageCleared || rankedUp || (streak >= 5 && streak % 5 === 0)) {
      this.sayDeck('pint', { speaker: 'trev', mood: 'pint', holdMs: 9500, forceOpen: true, speak: true });
      return;
    }

    // 2. Crown Legend Celebration on Streak 8, 12, 16...
    if (streak >= 8 && streak % 4 === 0) {
      if (streak === 8 && mastery.data.metBev && Math.random() < 0.5) {
        this.sayDeck('bev_praise', { mood: 'cheer', holdMs: 4200, forceOpen: true, speak: true });
      } else {
        this.sayDeck('streak8', { speaker: 'trev', mood: 'crown', holdMs: 7500, forceOpen: true, speak: true });
      }
      return;
    }

    // 3. Smart Pace Recommendation Check (Speed up when flying!)
    if (this.maybeSuggestPace()) return;

    // 4. Streak 3 Cheeky Pub Toast / Family Banter (respects staggered Kev/Bev progression!)
    if (streak === 3) {
      if (mastery.data.metBev && mastery.data.metKev && Math.random() < 0.45) {
        this.sayExchange([
          { who: 'kev', clipId: 'kev_roast_dad_1', txt: "Actually Dad, you missed double 8 three times on Tuesday because you forgot 64 splits into T16 and D8!" },
          { who: 'bev', clipId: 'bev_voice_roast_trev_2', txt: "Leave your dad alone, Kevin! Although the boy's not wrong, Trevor — you still owe me a gin and tonic from Tuesday night!" },
        ]);
      } else {
        this.sayDeck('streak3', { speaker: 'trev', mood: 'toast', holdMs: 4200, speak: true });
      }
      return;
    }

    // 5. Kev & Bev contextual Golden 44 / FDI / +40/+43 / Board Audit / Bogey praise!
    if (ch && (ch.kind === 'g44' || ch.kind === 'fdi_pair') && (streak % 2 === 1 || fast)) {
      if (Math.random() < 0.65) {
        this.sayDeck('kev_g44', { mood: 'cheer', holdMs: 3200, speak: true });
      } else if (Math.random() < 0.5) {
        this.say("Listen to me little boffin, love — sits at the kitchen table with his glasses slipping down his nose muttering 'Rule of 25' into his Frosties! Definitely gets his brains from my side of the family — Trevor still has to take his shoes off to count past ten!", { speaker: 'bev', mood: 'cheer', holdMs: 4200, speak: true, clipId: 'bev_voice_kev_frosties' });
      } else {
        this.say("Ooh, one of Kev's Golden 44 finishes! Listen to me little boffin, love — he's got more brains in his little finger than his dad's got in his whole head!", { speaker: 'bev', mood: 'cheer', holdMs: 3200, speak: true, clipId: 'bev_voice_g44' });
      }
      return;
    }
    if (ch && ch.kind === 'board_audit') {
      this.say("Brilliant board management! Dodging those stray-wire splash traps on 101–109 statistically saves you an entire extra visit!", { speaker: 'kev', mood: 'cheer', holdMs: 2800, speak: true, clipId: 'kev_trap_dodge' });
      return;
    }
    if (ch && ch.kind === 'bogey') {
      this.say("Smart bogey dodge! Leaving 170 instead of a dead bogey like 169 statistically keeps your leg alive for an extra dart at double!", { speaker: 'kev', mood: 'cheer', holdMs: 2800, speak: true, clipId: 'kev_bogey_stat' });
      return;
    }
    if (ch && (ch.kind === 'tonplus' || ch.kind === 'gauntlet170')) {
      if (Math.random() < 0.55) {
        this.say("Classic bridge! Drop the leading 1 — add +40 after T20, or +43 after T19, and you land straight inside the Golden 44! Way better odds than winging it!", { speaker: 'kev', mood: 'cheer', holdMs: 3000, speak: true, clipId: 'kev_rule40_43' });
      } else {
        this.sayDeck('tonplus', { speaker: 'trev', mood: 'cheer', holdMs: 2200, speak: true });
      }
      return;
    }

    // 6. Fast Doubles/Trebles/Adding praise — weave Kev's memorisation stat & Bev's cheers only once unlocked!
    if (streak <= 2 || streak % 2 === 1) {
      const roll = Math.random();
      if (mastery.data.metKev && fast && roll < 0.30) {
        this.sayDeck('kev_praise', { mood: 'cheer', holdMs: 2200, speak: true });
      } else if (mastery.data.metBev && roll < 0.48) {
        this.sayDeck('bev_praise', { mood: 'cheer', holdMs: 2200, speak: true });
      } else {
        this.sayDeck('praise', { speaker: 'trev', mood: 'cheer', holdMs: 1400, speak: true });
      }
    }
  }

  maybeSuggestPace() {
    const now = performance.now();
    if (now - this.lastPaceTipAt < 32000) return false;
    const last4 = this.recent.slice(-4);
    if (last4.length < 3) return false;

    // Skip manual pace nudges when Adaptive (Auto) is already scaling the clock seamlessly!
    if (_state().difficulty === 'adaptive') return false;
    const misses = last4.filter(x => !x.ok).length;
    const bells = last4.filter(x => x.bell).length;
    const fastHits = last4.filter(x => x.ok && x.fast).length;

    // Recommend SLOWING DOWN if hitting bells or missing 3 of last 4 on Pro / League
    if ((bells >= 2 || misses >= 3) && _state().difficulty !== 'relaxed') {
      this.lastPaceTipAt = now;
      const slower = _state().difficulty === 'pro' ? 'league' : 'relaxed';
      const slowerName = DIFFICULTY_PROFILES[slower].label;
      this.say(
        `Easy tiger, mate — no shame knocking the clock back while it beds in. Reckon we drop the pace to ${slowerName} for a bit?`,
        {
          mood: 'wince', holdMs: 1400, forceOpen: true, speak: true, clipId: 'bell_1',
          actions: [
            { label: `Slow Down -> ${slowerName}`, onClick: () => { _castDeps.setDifficulty(slower, true); this.say(`Smart move, mate — ${slowerName} clock's on. Take your time and build that rhythm!`, { mood: 'cheer', holdMs: 1500, clipId: 'trev_pace_slow_done' }); } },
            { label: 'Nah, I Got This', ghost: true, onClick: () => this.say("Fair play, pal — love the bottle! Let's have it then!", { mood: 'toast', holdMs: 2000, clipId: 'pace_decline_slow' }) },
          ],
        }
      );
      return true;
    }

    // Recommend SPEEDING UP if smashing 4/4 fast & clean on Relaxed / League
    if (last4.length === 4 && fastHits >= 4 && _state().difficulty !== 'pro') {
      this.lastPaceTipAt = now;
      const faster = _state().difficulty === 'relaxed' ? 'league' : 'pro';
      const fasterName = DIFFICULTY_PROFILES[faster].label;
      this.say(
        `Blimey, you're flying through these, mate! Reckon it's time to crank the clock up to ${fasterName} for a proper match test?`,
        {
          mood: 'toast', holdMs: 3600, forceOpen: true, speak: true, clipId: 'streak_3a',
          actions: [
            { label: `Speed Up -> ${fasterName}`, onClick: () => { _castDeps.setDifficulty(faster, true); this.say(`Yes mate! ${fasterName} pace is live — show 'em what you're made of!`, { mood: 'cheer', holdMs: 1800, clipId: 'trev_pace_fast_done' }); } },
            { label: 'Stay Here For Now', ghost: true, onClick: () => this.say("No rush, mate — lock it in nice and steady at your own pace.", { mood: 'cheer', holdMs: 1200, clipId: 'pace_decline_fast' }) },
          ],
        }
      );
      return true;
    }
    return false;
  }
}


export const trev = new CoachTrev();
