import { bedValue, buildCroupierSnap, getFdiRule, getKevDemoForContext, GOLDEN_44_VISUAL_LINKS, KEV_BOARD_DEMOS, RED_OUTLAW_SCORES } from '../engine.mjs?v=74';
import { DIFFICULTY_PROFILES } from '../game/config.mjs?v=74';
import { mastery } from '../game/mastery.mjs?v=74';
import { audio, formatRichPubText } from '../audio/mix.mjs?v=74';
import { trevClips, kokoro, KOKORO_VOICES } from '../audio/voices.mjs?v=74';
import { TREV_IMG_URI } from './trev-portrait.mjs?v=74';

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
  CALIBRATION: "Six to ten quick arrows across Levels 0 to 8 so I can see where you're sharp and where you need a hand. Don't overthink it — just throw natural!",
  LEVEL_0: "Level 0, Meet the Board! Outer thin ring is Double, inner thin ring is Treble, green center is 25, red bull is 50 — click the right spot!",
  LEVEL_1: "Level 1 — gotta know your doubles in your sleep, mate! Hit the double I call, or tell me what a lit double's worth. Keep an eye on 20 down to 15 and their neighbors!",
  LEVEL_2: "Level 2 — trebles all round the clock! Hit the treble or call the score fast. 20 down to 15 pop up most, and don't let T14 being 42 mug you off!",
  LEVEL_3: "Level 3 — proper pub chalking! Three darts land together. Stop counting one by one like it's primary school — snap two easy darts first, then slap the third one on!",
  LEVEL_4: "Level 4 — 301 chalk and countdown! Throw your three arrows, add the visit, then take it off the slate in clean round hops. Fast chalk widens your aim bars!",
  LEVEL_5: "Level 5 — Below-60 Double Smiths! Last-digit tricks (D16 -2, D18/D8 +4, D14/D4 +2), the 50 Playbook, 46/48 safe wedges & aiming high!",
  LEVEL_6: "Level 6 — The Golden 44 & 25/30/35 FDIs! Shrink the 44 with Greens & Bulls first, master Rules 25, 30 & 35 with exact holes, then lock the 5 Red Outlaws cold!",
  LEVEL_7: "Level 7 — Miss Rules & Ton-Plus Bridges! Drop 20 & add back for big singles, then drop the 1 and add +40 (T20), +43 (T19), or -14 after Two-T19!",
  LEVEL_8: "Level 8 — Board Management & Bogey Warfare! Track darts in hand, dodge stray splash traps on 101–129, and never leave a dead bogey!",
  LEVEL_9: "Championship 501! Double out, chalk your own arrows, mark your rival on the slate, and remember — me, Bev, and Kev are watching every single board-management call like a hawk!",
};
const TREV_STAGE_CLIPS = {
  CALIBRATION: 'stage_cal', LEVEL_0: 'stage_0', LEVEL_1: 'stage_1', LEVEL_2: 'stage_2', LEVEL_3: 'kev_lesson_l3_croupier',
  LEVEL_4: 'kev_lesson_l4', LEVEL_5: 'kev_below60_d20', LEVEL_6: 'kev_g44_greens_demo', LEVEL_7: 'kev_lesson_l7_bridges',
  LEVEL_8: 'kev_lesson_l8_tactics', LEVEL_9: 'stage_9',
};

export const TREV_PINT_LINE = "Blimey, mate, you are so accurate I'd let you have a go at knocking this off — except I don't want to part with a perfectly good pint!";
export const TREV_PINT_ALT  = "Five on the spin! I'd balance my pint on my head for ya — if it weren't over seven quid a pop in London! Tidy throwing, mate!";
export const TREV_SUB_TRICK_LINE = "Quick chalker's trick, mate: don't wrestle with big numbers in your head! Knock a clean hundred off first, then chuck the spare back on — hit Tab if you want me to hop the slate for ya.";
export const TREV_BEV_DARTS_LINE = "Wahey! You've unlocked Bev's leopard-print flights, mate — love her to bits, don't tell her I nicked the pattern off her cardigan!";

// No-repeat Cockney banter decks (each entry maps 1-to-1 to a Chatterbox MP3 in assets/trev_voice/)
export const TREV_DECKS = {
  praise: [
    { cid: 'praise_01', txt: "Oh, that's filthy — right in the lipstick, mate!" },
    { cid: 'praise_02', txt: "Tidy arrow, pal — sweet as a nut!" },
    { cid: 'praise_03', txt: "Go on then! Making it look easy now." },
    { cid: 'praise_04', txt: "Spot on, mate — didn't even blink!" },
    { cid: 'praise_05', txt: "Look at that grouping — proper pub league darts, pal!" },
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
    { cid: 'breakfast_3', txt: "Twenty-six! Classic five, twenty, and one — at least you're near the top of the board, mate!" },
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
    { cid: 'bust_2', txt: "Bust! Bit too much mustard on that dart, mate — no drama, you'll get another crack!" },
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
    { cid: 'bev_bell', txt: "Bell beat ya, pal! Faster than Bev ringing my mobile at ten past nine — she's got a sixth sense for last orders!" },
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
    { cid: 'rival_bust_2', txt: "Oh, they've bottled it and busted! Step up and take the leg, mate!" },
  ],
  rival_miss_dbl: [
    { cid: 'rival_miss_dbl_1', txt: "Ooh, knees are knocking at double — step up right now and nick their pint money!" },
    { cid: 'rival_miss_dbl_2', txt: "They've left the double begging, mate! Stay cool and put this leg to bed!" },
    { cid: 'bev_rival_miss', txt: "Knees are knocking at double! Even Bev throws straighter than that when she's lobbing my slippers at me — love her to bits! Go nick the leg!" },
    { cid: 'bev_voice_rival_miss', who: 'bev', txt: "Ha! Look at your rival missing that double — door's wide open, sweetheart, go put them out of their misery!" },
  ],
  trev_stick_bev: [
    { cid: 'trev_stick_bev_1', who: 'trev', txt: "Oi, that one's not sticking yet, mate — miss one more and I'm sticking the missus on ya!" },
    { cid: 'trev_stick_bev_2', who: 'trev', txt: "Right, that's it! Bev, come over 'ere and sort this one out — they're bouncing off the wires!" },
    { cid: 'trev_stick_bev_3', who: 'trev', txt: "Blimey, still rattling the spider wire, pal — hold tight, I'm calling Bev over from the bar!" },
  ],
  bev_scold: [
    { cid: 'bev_voice_scold_1', who: 'bev', txt: "Dead right he will! Step aside Trevor — alright sweetheart, take a breath, stop rushing the sums, and stick the next arrow straight in!" },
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
    { cid: 'kev_praise_1', who: 'kev', txt: "Textbook maths! Cleanest route on the board — I'm putting that one straight in my notebook!" },
    { cid: 'kev_praise_2', who: 'kev', txt: "Bang on! Fast recall keeps your throw rhythm locked in — Dad, take notes!" },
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
    if (/(banked|match_call|streak|cardigan|141_taxi)/.test(cid)) return 'hype';
    if (/(marbella|straw|frosties|kev_t14|roast_trev|scold|bust|seagull|rival_miss|madhouse_kettle|chalker_defend)/.test(cid)) return 'tease';
    if (/(praise|g44|jumper)/.test(cid)) return 'proud';
    if (/(tap|nerves|wire_dart3)/.test(cid)) return 'neutral';
  }
  if (who === 'kev' && cid) {
    if (/(_step_|g44_glint|trap_dodge|g44_greens)/.test(cid)) return 'hype';
    if (/(roast_dad|mum_regulars|red5|board_audit|bogey_stat|stats_memorise|praise_2|downstairs_roast|tops_stats)/.test(cid)) return 'tease';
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
      .replace(/\bWeymouth\b/gi, 'Way-muth')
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
    const deckImg = document.querySelector('#theater-deck .theater-slide-img');
    if (deckImg) deckImg.classList.toggle('talking', !!on);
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
  speakNow(text, clipId = null, onClipEnded = null, onAudioMeta = null, { forceReplay = false } = {}) {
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
        forceReplay,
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
      document.body.classList.remove('m-coach-peek');
    });
    this.bubbleHovered = false;
    if (this.elBubble) {
      this.elBubble.addEventListener('mouseenter', () => { this.bubbleHovered = true; });
      this.elBubble.addEventListener('mouseleave', () => { this.bubbleHovered = false; });
    }
    this.elStage.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!audio.ctx) { audio.unlock(); _castDeps.syncSoundPillUI(); }
      this.elStage.classList.remove('m-coach-unread');
      const isCompactChip = window.innerWidth <= 780
        && !document.body.classList.contains('phone-landscape')
        && (document.body.classList.contains('aim-open') || document.body.classList.contains('numpad-open'));
      if (isCompactChip) {
        const opening = !document.body.classList.contains('m-coach-peek');
        document.body.classList.toggle('m-coach-peek', opening);
        if (opening) {
          this.bubbleHidden = false;
          this.elBubble.classList.remove('hidden');
          if (!this.elText.textContent.trim()) this.onTapped();
        } else {
          this.elBubble.classList.add('hidden');
        }
        return;
      }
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
  canUseKev() {
    if (typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metKev) return true;
    const st = _state();
    return Boolean(
      ['LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(st.stage)
      || st.chalkerMatch || st.extraChallenge
    );
  }
  canUseBev() {
    if (typeof mastery !== 'undefined' && mastery && mastery.data && mastery.data.metBev) return true;
    const st = _state();
    return Boolean(
      ['LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'].includes(st.stage)
      || st.chalkerMatch
    );
  }
  _canFireRoutineChatter(cooldownMs = 7200) {
    const now = Date.now();
    if (now - (this._lastRoutineChatterAt || 0) < cooldownMs) return false;
    this._lastRoutineChatterAt = now;
    return true;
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
    if (clipId && (clipId.startsWith('bev_voice_') || clipId.startsWith('bev_reply_'))) return 'bev';
    return 'trev';
  }
  cancelExchange() {
    this.exchangeSeq++;
    this._activeExchangeTag = null;
    this._altHandoverUntil = 0;
    if (this.exchangeTimer) { clearTimeout(this.exchangeTimer); this.exchangeTimer = null; }
  }
  isAltHandoverActive() {
    return this._activeExchangeTag === 'alt_handover' && Date.now() < (this._altHandoverUntil || 0);
  }
  sayExchange(steps = [], { allowInGhost = false, tag = null } = {}) {
    if (!steps || !steps.length) return;
    this.cancelExchange();
    const mySeq = this.exchangeSeq;
    this._activeExchangeTag = tag;
    const runStep = (idx) => {
      if (mySeq !== this.exchangeSeq || idx >= steps.length) return;
      const st = steps[idx];
      const hasNext = idx + 1 < steps.length;
      const finishExchange = () => {
        if (mySeq !== this.exchangeSeq) return;
        this._activeExchangeTag = null;
        this._altHandoverUntil = 0;
      };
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
        onClipEnded: willSpeak ? (hasNext ? advance : finishExchange) : null,
      });
      if (!willSpeak) {
        const waitMs = Math.max(2400, Math.min(4800, st.txt.length * 42));
        this.exchangeTimer = setTimeout(() => {
          this.exchangeTimer = null;
          if (hasNext) runStep(idx + 1);
          else finishExchange();
        }, waitMs);
      }
    };
    runStep(0);
  }
  getFdiRuleTip(fdi) {
    if (!fdi) return null;
    if (fdi.sum === 25) {
      return {
        who: 'kev',
        clipId: 'kev_try_nudge',
        demoId: 'kev_rule_25',
        txt: "Rule of 25 (61–69 & 70): stick a 1 in front for your treble, then add to 25 for the double!",
      };
    }
    if (fdi.sum === 30) {
      return {
        who: 'kev',
        clipId: 'kev_try_nudge',
        demoId: 'kev_rule_30',
        txt: "Rule of 30 (72, 74–76, 78–79): stick a 1 in front for your treble, then add to 30 for the double!",
      };
    }
    return {
      who: 'kev',
      clipId: 'kev_try_nudge',
      demoId: 'kev_rule_35',
      txt: "Rule of 35 (85, 87, 89 & 90): stick a 1 in front for your treble, then add to 35 for the double!",
    };
  }
  getKevMethodTipForChallenge(ch) {
    if (!ch) return null;
    // Every live in-round reminder is short (1 sentence), board-accurate to the EXACT darts/score on screen,
    // and plays only a short (~4s) voice clip — keeping 15–31s narrations strictly inside Watch & Try With Kev demos!
    if (ch.kind === 'board_basics') {
      const cue = ch.item && ch.item.cue ? ch.item.cue : "Outer thin ring is Double (×2), inner thin ring is Treble (×3), green is 25, red is 50!";
      return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_board0', txt: cue };
    }
    if (ch.kind === 'miss_rule') {
      const it = ch.item;
      const txt = it && it.landed && (it.landed === 'BULL' || it.landed === '25')
        ? `${it.score} − ${it.landed}: ${it.cue}`
        : it
          ? `${it.score} − ${it.landed}: drop 20 first, then add back (e.g. −19 = −20, +1)!`
          : "Drop 20 first, then add the difference back!";
      return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_miss20', txt };
    }
    if (ch.kind === 'fdi_pair') {
      const fdi = ch.fdi || getFdiRule(ch.score);
      if (!fdi) return null;
      const demoId = fdi.sum === 25 ? 'kev_rule_25' : fdi.sum === 30 ? 'kev_rule_30' : 'kev_rule_35';
      const txt = ch.foundT
        ? `${ch.score} (Rule of ${fdi.sum}): ${fdi.tNum} + ? = ${fdi.sum} — circle its partner on the ring!`
        : `${ch.score} (Rule of ${fdi.sum}): start with ${fdi.tNum} (T${fdi.tNum}), then add to ${fdi.sum}!`;
      return { who: 'kev', clipId: 'kev_try_nudge', demoId, txt };
    }
    if (ch.kind === 'g44') {
      const it = ch.item;
      const sc = it && it.score;
      if (RED_OUTLAW_SCORES.includes(sc)) {
        return {
          who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_red5',
          txt: `${sc} is a Red Outlaw (no formula) — lock ${it.route.join(' ')} by sight!`,
        };
      }
      const fdi = getFdiRule(sc);
      if (fdi) {
        const demoId = fdi.sum === 25 ? 'kev_rule_25' : fdi.sum === 30 ? 'kev_rule_30' : 'kev_rule_35';
        return {
          who: 'kev', clipId: 'kev_try_nudge', demoId,
          txt: `${sc} (Rule of ${fdi.sum}): open ${fdi.treble}, then ${fdi.tNum} + ? = ${fdi.sum} for the double!`,
        };
      }
      return {
        who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_rule_25',
        txt: it && it.cue ? `${sc}: ${it.cue}` : `${sc} is one of the Golden 44 — open on the key treble!`,
      };
    }
    if (ch.kind === 'below60') {
      const it = ch.item;
      const sc = it && it.score;
      const td = it && it.targetD;
      if (td === 'ANY' || sc === 46 || sc === 48 || sc === 50) {
        const txt = sc === 46 ? "46 Safe Wedge: aim the 10/6 wire — S10 leaves D18, S6 leaves D20!"
          : sc === 48 ? "48 Safe Wedge: aim the 16/8 wire — S16 leaves D16, S8 leaves D20!"
          : "50 Playbook (2+ darts): T10 leaves D10 (miss S10 → D20), or aim high on S18/S14/S10!";
        return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_safe_wedge', txt };
      }
      if (td === 'D20') return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_below60_d20', txt: `${sc} → D20 (40): just read how far above 40 you are!` };
      if (td === 'D18' || td === 'D8') return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_below60_d18', txt: `${sc} → ${td}: add +4 to the last digit (watch 42 → S6)!` };
      if (td === 'D14' || td === 'D4') return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_below60', txt: `${sc} → ${td}: add +2 to the last digit!` };
      if (td === 'D12') return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_below60', txt: `${sc} → D12 (24): add +6 to the last digit!` };
      return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_below60', txt: `${sc} → D16 (32): subtract 2 from the last digit (cap 52)!` };
    }
    if (ch.kind === 'sods') {
      return {
        who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_sods',
        txt: (ch.item && ch.item.cue) || "Check darts in hand — down to 1 dart in the 60s? Use T10 Hub!",
      };
    }
    if (ch.kind === 'sector_combo') {
      const demoId = ch.isSwitch ? 'kev_switch_combos' : 'kev_sector_combos';
      if (ch.phase === 'chalk' && Array.isArray(ch.darts) && ch.darts.length >= 2) {
        const snap = buildCroupierSnap(ch.darts);
        return { who: 'kev', clipId: 'kev_try_nudge', demoId, txt: `Snap two darts first: ${snap.snapPrompt}!` };
      }
      const txt = ch.isSwitch
        ? `Follow the gold ring (${ch.routeLabel || '20 → 19 → 18'}) — snap the 2 biggest darts first!`
        : `Watch the gold ${ch.targetSector}s ring — group 2 easy darts first, then add the 3rd!`;
      return { who: 'kev', clipId: 'kev_try_nudge', demoId, txt };
    }
    if (ch.kind === 'marking') {
      const it = ch.item;
      const darts = (it && Array.isArray(it.darts)) ? it.darts : [];
      const hasTS = darts.some((d, i) => d && d[0] === 'T' && darts.some((d2, j) => i !== j && d2 && d2[0] === 'S' && d2.slice(1) === d.slice(1)));
      const demoId = (hasTS || ch.l3SubStage === '1a_ts' || ch.l3SubStage === '2_anchor3') ? 'kev_tip_croupier' : null;
      if (darts.length === 2) {
        const d0 = darts[0], d1 = darts[1];
        const v0 = bedValue(d0), v1 = bedValue(d1);
        const txt = hasTS
          ? `${d0} + ${d1} is a 4× anchor pair (${v0} + ${v1}) — lock it cold!`
          : `Snap ${d0} (${v0}) + ${d1} (${v1}) straight together!`;
        return { who: 'kev', clipId: 'kev_try_nudge', demoId, txt };
      }
      if (darts.length === 3) {
        const snap = buildCroupierSnap(darts);
        const g0 = Array.isArray(it.groupIdx) ? it.groupIdx[0] : snap.groupIdx[0];
        const g1 = Array.isArray(it.groupIdx) ? it.groupIdx[1] : snap.groupIdx[1];
        const oddIdx = (typeof it.oddIdx === 'number' && it.oddIdx >= 0) ? it.oddIdx : snap.oddIdx;
        const dA = darts[g0], dB = darts[g1], dOdd = darts[oddIdx];
        const pairSum = bedValue(dA) + bedValue(dB);
        const txt = (ch.twoStep && ch.markingStep === 'pair')
          ? `Call the gold pair first: ${dA} (${bedValue(dA)}) + ${dB} (${bedValue(dB)})!`
          : dOdd === 'MISS'
            ? `Pair ${dA} + ${dB} = ${pairSum} (+ Miss 0)!`
            : `Pair ${dA} + ${dB} = ${pairSum} first, then add ${dOdd} (${bedValue(dOdd)})!`;
        return { who: 'kev', clipId: 'kev_try_nudge', demoId, txt };
      }
      return { who: 'kev', clipId: 'kev_try_nudge', demoId, txt: "Snap two familiar darts into one pair first, then add the 3rd!" };
    }
    if (ch.kind === 'countdown301' || ch.kind === 'chalker' || (ch.kind === 'match501' && (ch.phase === 'chalk_rem' || ch.phase === 'chalk_visit'))) {
      if (ch.phase === 'chalk_visit' && Array.isArray(ch.darts) && ch.darts.length >= 2) {
        const snap = buildCroupierSnap(ch.darts);
        return { who: 'kev', clipId: 'kev_try_nudge', demoId: null, txt: `Snap two darts first: ${snap.snapPrompt}!` };
      }
      if (ch.phase === 'chalk_rem' && Number.isFinite(ch.startScore) && Number.isFinite(ch.visitTotal)) {
        const v = ch.visitTotal, s = ch.startScore;
        const txt = (v >= 40 && v < 100 && s >= 100)
          ? `${s} − ${v}: drop 100 (${s - 100}), then add +${100 - v} back!`
          : `Take ${v} off ${s} cleanly — tap the Hop button if you want a step breakdown!`;
        return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_roundhop', txt };
      }
      return { who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_roundhop', txt: "Drop 100 first, then add what's left to 100 back on!" };
    }
    if (ch.kind === 'bogey') {
      const it = ch.item;
      return {
        who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_bogey_stat',
        txt: it && it.rem ? `On ${it.rem}: aim a safe single to dodge the dead bogeys (169, 168, 166, 165, 163, 162, 159)!` : "Dodge the 7 dead bogeys — leave 170, 167, 164, 161 or 160!",
      };
    }
    if (ch.kind === 'board_audit') {
      const it = ch.item;
      return {
        who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_board_audit',
        txt: it && it.score ? `On ${it.score}, check the neighbouring singles on both sides so a stray wire never leaves a bogey!` : "Check both neighbour singles before throwing — zero dead wires!",
      };
    }
    if (ch.kind === 'tonplus' || ch.kind === 'gauntlet170') {
      const sc = ch.score || (ch.item && ch.item.score);
      if (ch.item && ch.item.twoT19) {
        return {
          who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_tip_two_t19',
          txt: `On ${sc}: two T19s = 114, then subtract 14 from ${sc % 100} for your double!`,
        };
      }
      return {
        who: 'kev', clipId: 'kev_try_nudge', demoId: 'kev_rule40_43',
        txt: sc ? `On ${sc}: drop the 1 — add +40 after T20 (or +43 after T19) into a 2-dart out!` : "Drop the leading 1: +40 after T20, +43 after T19!",
      };
    }
    if (ch.kind === 'double_find' || ch.kind === 'double_val' || ch.kind === 'halving') {
      const txt = ch.target && ch.kind === 'halving'
        ? `Missed ${ch.start} inside? Just halve the remaining number to find the next double!`
        : "Lock every double off by heart so you never hesitate at the oche!";
      return { who: 'kev', clipId: 'kev_miss_tip', demoId: 'kev_memorise_doubles_heart', txt };
    }
    if (ch.kind === 'treble_find' || ch.kind === 'treble_val') {
      return { who: 'kev', clipId: 'kev_miss_tip', demoId: 'kev_memorise_trebles_heart', txt: "Lock the 10 essential trebles (T10, T12–T20) both ways — watch T14 = 42!" };
    }
    return null;
  }
  explainFdiRule(fdi, { allowInGhost = false, withProudDad = false } = {}) {
    const tip = this.getFdiRuleTip(fdi);
    if (!tip) return;
    const demoId = tip.demoId || tip.clipId;
    if (!_state().ghostMode && !_state().theaterOpen && !_state().inTrial && !_state().spectator.active && KEV_BOARD_DEMOS[demoId]) {
      _castDeps.startKevBoardDemo(demoId);
      return;
    }
    this.say(tip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost, clipId: tip.clipId, demoId });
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
    if (activeTip) {
      this.say(activeTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, allowInGhost: true, clipId: activeTip.clipId, demoId: activeTip.demoId || null });
      return;
    }
    this.say("Check the chalkboard cue and tap Watch Kev whenever you want a live board walkthrough!", {
      speaker: 'kev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: false, allowInGhost: true,
    });
  }
  triggerBevFinishingHandover() {
    this.unlockCast('bev');
    if (typeof mastery !== 'undefined' && mastery && mastery.data) {
      mastery.data.bevFinishingIntroDone = true;
      mastery.save();
    }
    this.sayExchange([
      { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_handover_nervous', txt: "Right mate, you're on the finishing doubles now — whatever you do, don't twitch, don't drop your elbow, don't look at the wire!" },
      { who: 'bev',  mood: 'cheer', holdMs: 4400, clipId: 'bev_voice_marbella_gt', txt: "Move over Trevor, you're giving them palpitations! Finishing's all about breathing out and keeping steady — just like my G&T in a straight glass, not that Marbella goldfish bowl!" },
      { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_reply_sangria', txt: "Oi! That sangria pitcher in Marbella was for the whole table, Bev, and you know it!" },
      { who: 'bev',  mood: 'cheer', holdMs: 3600, clipId: 'bev_reply_straw', txt: "Was it, treacle? Funny, I didn't see anyone else holding a straw! Now come on love, breathe out, nice and steady — let's pin this double." },
    ], { allowInGhost: true });
  }
  summonBevBanter() {
    this.unlockCast('bev');
    const routines = [
      [
        { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_handover_nervous', txt: "Right mate, you're on the finishing doubles now — whatever you do, don't twitch, don't drop your elbow, don't look at the wire!" },
        { who: 'bev',  mood: 'tease', holdMs: 4400, clipId: 'bev_voice_marbella_gt', txt: "Move over Trevor, you're giving them palpitations! Finishing's all about breathing out and keeping steady — just like my G&T in a straight glass, not that Marbella goldfish bowl!" },
        { who: 'trev', mood: 'wince', holdMs: 2600, clipId: 'trev_reply_sangria', txt: "Oi! That sangria pitcher in Marbella was for the whole table, Bev, and you know it!" },
        { who: 'bev',  mood: 'proud', holdMs: 3200, clipId: 'bev_reply_straw', txt: "Was it, treacle? Funny, I didn't see anyone else holding a straw! Now come on love, breathe out, nice and steady — let's pin this double." },
      ],
      [
        { who: 'bev',  mood: 'hype', holdMs: 3600, clipId: 'bev_voice_streak', txt: "Look at you flying now! Even my gin's rattling on the table — keep that streak rolling, love!" },
      ],
      [
        { who: 'bev',  mood: 'tease', holdMs: 4200, clipId: 'bev_voice_kev_frosties', txt: "Listen to my little boffin, love — muttering Rule of 25 into his Frosties! Gets his brains from my side; Trevor takes his shoes off to count past ten!" },
      ],
      [
        { who: 'bev',  mood: 'proud', holdMs: 3200, clipId: 'bev_voice_kev_jumper', txt: "Go on Kev, darling, show 'em the clever bridge — and zip your jumper up, it's brass monkeys by that dartboard!" },
        { who: 'kev',  mood: 'tease', holdMs: 3000, clipId: 'kev_reply_mum_regulars', txt: "Muuuum, not in front of the regulars! I'm doing the maths demonstration! Right, back to the board!" },
      ],
      [
        { who: 'bev',  mood: 'tease', holdMs: 3800, clipId: 'bev_voice_kev_t14', txt: "Trevor tells half the pub he taught Kev everything he knows — truth is, Kev had to explain Treble 14 to his dad last Tuesday!" },
      ],
      [
        { who: 'bev',  mood: 'neutral', holdMs: 3200, clipId: 'bev_voice_tap', txt: "Alright sweetheart? Bev's keeping an eye on Trevor for you — make sure you listen to Kev's maths tricks, he's cleverer than the pair of us!" },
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
  dismissBubble() {
    if (this.elBubble) this.elBubble.classList.add('hidden');
  }
  say(text, { speaker = null, mood = '', holdMs = 0, actions = [], speak = true, forceOpen = false, allowInGhost = false, clipId = null, demoId = null, fromExchange = false, onClipEnded = null, onAudioMeta = null } = {}) {
    if (!fromExchange) this.cancelExchange();
    const who = this.inferSpeaker(speaker, clipId);
    this.setSpeaker(who);
    if (forceOpen) this.bubbleHidden = false;
    if (!this.bubbleHidden) this.elBubble.classList.remove('hidden');
    this.elText.innerHTML = formatRichPubText(text, { playChime: !_state().ghostMode || allowInGhost });
    const allActions = Array.isArray(actions) ? actions.slice() : [];
    const targetDemoId = (demoId && KEV_BOARD_DEMOS[demoId]) ? demoId : ((clipId && KEV_BOARD_DEMOS[clipId]) ? clipId : null);
    if (
      targetDemoId
      && !_state().kevDemoActive && !_state().theaterOpen && !_state().spectator.active
      && _state().stage !== 'LEVEL_9'
      && !allActions.some(a => a && a._isKevDemo)
    ) {
      allActions.push({
        label: '🎬 Watch & Try With Kev',
        ghost: true,
        _isKevDemo: true,
        onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(targetDemoId); },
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

    const isMobileChipActive = typeof window !== 'undefined'
      && window.innerWidth <= 780
      && !document.body.classList.contains('phone-landscape')
      && (document.body.classList.contains('aim-open') || document.body.classList.contains('numpad-open'));
    if (isMobileChipActive && this.elStage) {
      if (forceOpen && document.body.classList.contains('numpad-open')) {
        document.body.classList.add('m-coach-peek');
        this.elStage.classList.remove('m-coach-unread');
      } else if (!document.body.classList.contains('m-coach-peek')) {
        this.elStage.classList.add('m-coach-unread');
      }
    }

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
        document.body.classList.remove('m-coach-peek');
        this.bubbleAutoTimer = null;
      }, waitMs);
    };
    if (!this.bubbleHidden && !_state().tutorialActive && !_state().kevDemoActive) {
      const autoMs = isMobileChipActive
        ? 3800
        : allActions.length > 0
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

  onBigFish170(key = '') {
    if (_state().ghostMode) return false;
    const now = Date.now();
    if (key && this._lastFishKey === key && now - (this._lastFishAt || 0) < 9000) return false;
    if (now - (this._lastFishAt || 0) < 2500) return false;
    this._lastFishKey = key || String(now);
    this._lastFishAt = now;
    this.unlockCast('bev');
    this.say('Here fishy, fishy!', {
      speaker: 'bev',
      mood: 'tease',
      holdMs: 3400,
      forceOpen: true,
      speak: true,
      clipId: 'bev_voice_big_fish',
    });
    return true;
  }

  onBedAndBreakfast26({ isRival = false, allowInGhost = false } = {}) {
    if (_state().ghostMode && !allowInGhost) return false;
    this.count26 = (this.count26 || 0) + 1;
    if (this.count26 === 1) {
      this.say('I went to a lovely little bed and breakfast down in Weymouth!', {
        speaker: 'trev',
        mood: 'toast',
        holdMs: 3200,
        forceOpen: true,
        speak: true,
        allowInGhost,
        clipId: 'trev_weymouth_1',
      });
      return true;
    }
    if (this.count26 >= 3 && this.count26 % 2 === 1) {
      this.say('Bloody hell, he loves it down in Weymouth!', {
        speaker: 'trev',
        mood: 'wince',
        holdMs: 2800,
        forceOpen: true,
        speak: true,
        allowInGhost,
        clipId: 'trev_weymouth_2',
      });
      return true;
    }
    this.sayDeck(isRival ? 'rival_26' : 'breakfast', {
      speaker: 'trev',
      mood: isRival ? 'cheer' : 'wince',
      holdMs: 2500,
      speak: true,
      allowInGhost,
    });
    return true;
  }

  onAltRouteHandover(tradeoff, { force = false } = {}) {
    if (!tradeoff || _state().ghostMode) return false;
    const now = Date.now();
    const key = `${tradeoff.reasonKey}:${tradeoff.chosenLabel}:${tradeoff.proLabel}`;
    if (!force && this._lastAltKey === key && now - (this._lastAltAt || 0) < 8000) return false;
    if (!force && now - (this._lastAltAt || 0) < 2800) return false;
    this._lastAltKey = key;
    this._lastAltAt = now;
    this.unlockCast('kev');
    this.sayExchange([
      {
        who: 'trev',
        mood: 'toast',
        holdMs: 3600,
        clipId: 'trev_alt_handover',
        txt: "Fair play mate, still gets the job done — Kev, tell 'em why the pros prefer the other route!",
      },
      {
        who: 'kev',
        mood: 'cheer',
        holdMs: 5600,
        clipId: tradeoff.clipId || 'kev_alt_single_miss',
        txt: tradeoff.kevLine,
      },
    ], { tag: 'alt_handover' });
    this._altHandoverUntil = Date.now() + 14000;
    return true;
  }

  onKevRoutingInterjection(audit, { allowDemo = true } = {}) {
    if (!audit || _state().ghostMode) return false;
    this.unlockCast('kev');
    const demoId = (audit.demoId && KEV_BOARD_DEMOS[audit.demoId]) ? audit.demoId : null;
    const actions = [];
    if (allowDemo && demoId && !_state().inTrial && !_state().kevDemoActive) {
      actions.push({
        label: '🎬 Kev Shows Why',
        ghost: true,
        _isKevDemo: true,
        onClick: () => { _castDeps.claimPlayerControl(); _castDeps.startKevBoardDemo(demoId); },
      });
    }
    const leadTag = audit.tag ? `[${audit.tag}] ` : '';
    // Keep custom exact score-specific Kev text visual (no mismatched generic voice clip!) with generous 5.4s read hold.
    this.say(`${leadTag}${audit.msg}`, {
      speaker: 'kev',
      mood: 'tease',
      holdMs: 5400,
      forceOpen: true,
      speak: false,
      demoId,
      actions,
    });
    return true;
  }

  _canFireLore(key, cooldownMs = 7000) {
    if (_state().ghostMode) return false;
    this._loreTimes = this._loreTimes || {};
    const now = Date.now();
    if (now - (this._loreTimes[key] || 0) < cooldownMs) return false;
    this._loreTimes[key] = now;
    return true;
  }

  onWrongBedNeighbour({ aimedCode = '', landedCode = '' } = {}) {
    if (!this._canFireLore('wrong_bed', 4200)) return false;
    const note = (aimedCode && landedCode) ? ` (${aimedCode} → ${landedCode})` : '';
    this.say(`Wrong bed, don't tell 'em!${note}`, {
      speaker: 'trev', mood: 'tease', holdMs: 2600, forceOpen: true, speak: true, clipId: 'trev_wrong_bed',
    });
    return true;
  }

  on180Bray() {
    if (!this._canFireLore('180_bray', 12000)) return false;
    this.say("ONE HUNDRED AND EIGHTY! Blimey, nearly blew me vocal cords doing me Russ Bray there, mate! Only one word for that — magic darts!", {
      speaker: 'trev', mood: 'crown', holdMs: 5200, forceOpen: true, speak: true, clipId: 'trev_180_bray',
    });
    return true;
  }

  onCantSpake() {
    if (!this._canFireLore('cant_spake', 15000)) return false;
    this.say("I can't spake! I literally can't spake, mate! They left the door open a crack and you kicked it clean off the hinges!", {
      speaker: 'trev', mood: 'hype', holdMs: 4800, forceOpen: true, speak: true, clipId: 'trev_cant_spake',
    });
    return true;
  }

  onDoublesForDough() {
    if (!this._canFireLore('doubles_dough', 18000)) return false;
    this.say("Trebles for show, doubles for dough, mate! They can hit all the tons they like — it's the outer ring that buys the pints!", {
      speaker: 'trev', mood: 'proud', holdMs: 4600, forceOpen: true, speak: true, clipId: 'trev_doubles_dough',
    });
    return true;
  }

  onNineDarter141(key = '') {
    if (!this._canFireLore('141:' + key, 14000)) return false;
    this.unlockCast('bev');
    this.sayExchange([
      { who: 'trev', mood: 'hype', holdMs: 4200, clipId: 'trev_141_nine', txt: "141 — the nine-darter finish! Treble twenty, treble nineteen, double twelve… pin this and I'm ringing Sky Sports!" },
      { who: 'bev',  mood: 'hype', holdMs: 4200, clipId: 'bev_voice_141_taxi', txt: "Forget Sky Sports, Trevor — if they hit 141 you're ringing a cab, 'cos I'm having two large gins!" },
    ]);
    return true;
  }

  onSnakebiteSwitch() {
    if (!this._canFireLore('snakebite', 12000)) return false;
    this.say("Steady on Snakebite — it's not the arrows, mate, it's the bloke holding 'em! Keep your elbow still and stick it in!", {
      speaker: 'trev', mood: 'tease', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_snakebite',
    });
    return true;
  }

  onKebabFinish() {
    if (!this._canFireLore('kebab', 15000)) return false;
    this.say("Proper Ally Pally stuff, mate — straight down the kebab shop after that checkout, extra garlic sauce on Trev!", {
      speaker: 'trev', mood: 'toast', holdMs: 4400, forceOpen: true, speak: true, clipId: 'trev_kebab_finish',
    });
    return true;
  }

  onShanghai() {
    if (!this._canFireLore('shanghai', 12000)) return false;
    this.say("SHANGHAI! Single, double, treble — somebody ring the bell behind the bar!", {
      speaker: 'trev', mood: 'hype', holdMs: 3800, forceOpen: true, speak: true, clipId: 'trev_shanghai',
    });
    return true;
  }

  onMadhouseEscape() {
    if (!this._canFireLore('madhouse_out', 12000)) return false;
    this.unlockCast('bev');
    this.sayExchange([
      { who: 'trev', mood: 'hype', holdMs: 4400, clipId: 'trev_madhouse_out', txt: "OUT OF THE MADHOUSE! Double one pinned! Frame that dart, mate — I've seen grown men age ten years stuck on double one!" },
      { who: 'bev',  mood: 'tease', holdMs: 3600, clipId: 'bev_voice_madhouse_kettle', txt: "Thank goodness for that, love — I was about to put the kettle on while we waited!" },
    ]);
    return true;
  }

  onDownstairsCoverT19() {
    if (!this._canFireLore('downstairs_t19', 16000)) return false;
    this.unlockCast('kev');
    this.sayExchange([
      { who: 'trev', mood: 'proud', holdMs: 4000, clipId: 'trev_downstairs_t19', txt: "Straight downstairs to treble nineteen! Proper pro cover shot — I always do that when me first two block the wire." },
      { who: 'kev',  mood: 'tease', holdMs: 3400, clipId: 'kev_downstairs_roast', txt: "Dad, your first two darts are usually in single five and the surround." },
    ]);
    return true;
  }

  onTopsDebate() {
    if (!this._canFireLore('tops_debate', 20000)) return false;
    this.unlockCast('kev');
    this.sayExchange([
      { who: 'trev', mood: 'proud', holdMs: 3800, clipId: 'trev_tops_debate', txt: "Tops! Double twenty — proper dart player's double, none of this hiding down on double sixteen!" },
      { who: 'kev',  mood: 'tease', holdMs: 4600, clipId: 'kev_tops_stats', txt: "Statistically, Dad, double sixteen halves four times without hitting an odd number, whereas Tops breaks on double five." },
    ]);
    return true;
  }

  onThreeInABed() {
    if (!this._canFireLore('three_in_bed', 12000)) return false;
    this.say("Three in a bed! Proper tight grouping, mate — you could cover all three with a beer mat!", {
      speaker: 'trev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_three_in_bed',
    });
    return true;
  }

  onNelson111(key = '') {
    if (!this._canFireLore('nelson:' + key, 14000)) return false;
    this.say("111 — Nelson! Lift your feet off the carpet, mate, don't jinx the leg!", {
      speaker: 'trev', mood: 'tease', holdMs: 3400, forceOpen: true, speak: true, clipId: 'trev_nelson_111',
    });
    return true;
  }

  onChampagneBreakfast9() {
    if (!this._canFireLore('champagne9', 14000)) return false;
    this.say("Champagne breakfast! Nine points — well, at least nobody can accuse you of showing off, mate!", {
      speaker: 'trev', mood: 'tease', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_champagne_9',
    });
    return true;
  }

  onBevDefendChalker() {
    if (!this._canFireLore('bev_chalker_defend', 16000)) return false;
    this.unlockCast('bev');
    this.say("Give 'em a break, Dave — you couldn't add up your own bar tab last Friday!", {
      speaker: 'bev', mood: 'tease', holdMs: 3400, forceOpen: true, speak: true, clipId: 'bev_voice_chalker_defend',
    });
    return true;
  }

  onStageBriefing(stageId) {
    const isKevStage = ['LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8'].includes(stageId);
    const q = TREV_STAGE_QUOTES[stageId] || "Right then, mate — have a look at the rules and toe the oche!";
    this.elBriefQuote.innerHTML = `<strong>${isKevStage ? 'Kev says:' : 'Trev says:'}</strong> "${q}"`;
    if (isKevStage) this.unlockCast('kev');
    this.say(q, { speaker: isKevStage ? 'kev' : 'trev', mood: 'cheer', holdMs: 1200, speak: true, clipId: TREV_STAGE_CLIPS[stageId] || null });
  }

  onTapped() {
    this.clickCount++;
    if (this.speaker === 'bev') {
      this.summonBevBanter();
      return;
    }
    if (this.speaker === 'kev') {
      const chLive = _state().challenge;
      const liveTip = chLive ? this.getKevMethodTipForChallenge(chLive) : null;
      if (liveTip && this.clickCount % 2 === 1) {
        this.say(liveTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3200, forceOpen: true, speak: true, allowInGhost: true, clipId: liveTip.clipId, demoId: liveTip.demoId || null });
        return;
      }
      const kevQuips = [
        { mood: 'proud',   clipId: 'kev_praise_1',       txt: "Textbook maths! Cleanest route on the board — I'm putting that one straight in my notebook!" },
        { mood: 'hype',    clipId: 'kev_praise_2',       txt: "Bang on! Fast recall keeps your throw rhythm locked in — Dad, take notes!" },
        { mood: 'neutral', clipId: 'kev_stats_memorise', txt: "Fun stat for ya: players who memorise their doubles and trebles cold spend way less time calculating and hit way more winning doubles!" },
        { mood: 'hype',    clipId: 'kev_g44_glint',      txt: "Ooh, memorise the Golden 44 two-dart routes and your checkout percentage shoots right up!" },
      ];
      const q = kevQuips[this.clickCount % kevQuips.length];
      this.say(q.txt, { speaker: 'kev', mood: q.mood, holdMs: 3200, forceOpen: true, speak: true, allowInGhost: true, clipId: q.clipId });
      return;
    }
    const ch = _state().challenge;
    // If the player is already on a solid streak (4+) or taps for a laugh every 4th tap, show off the Pint gag!
    if (mastery.data.streak >= 4 || (this.clickCount % 4 === 0 && mastery.data.totalCorrect >= 2)) {
      this.sayDeck('pint', { speaker: 'trev', mood: 'pint', holdMs: 8500, forceOpen: true, speak: true, allowInGhost: true });
      return;
    }
    if (ch) {
      // Short, board-accurate Kev reminder only once Kev has joined the pub cast (Level 3+ or unlocked)!
      const kevTip = this.canUseKev() ? this.getKevMethodTipForChallenge(ch) : null;
      if (kevTip) {
        this.say(kevTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: false, allowInGhost: true, demoId: kevTip.demoId || null });
        return;
      }
      if (ch.kind === 'match501') {
        this.say(TREV_STAGE_QUOTES.LEVEL_9, { speaker: 'trev', mood: 'toast', holdMs: 2600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'stage_9' });
        return;
      }
      this.say("Have a good look at the board, mate, or hit the Cue button up top if you're blank!", { speaker: 'trev', mood: 'toast', holdMs: 2600, forceOpen: true, speak: true, allowInGhost: true, clipId: 'trev_tap_generic' });
    }
  }

  onMistake(reason, ch) {
    if (_state().ghostMode) return;
    this.missStreak = (this.missStreak || 0) + 1;
    this.recent.push({ ok: false, fast: false, bell: false });
    if (this.recent.length > 6) this.recent.shift();

    // Check if we should gently recommend slowing down the countdown!
    if (this.maybeSuggestPace()) return;

    // On a 3-miss slump: Bev takes the player's side once unlocked (Level 5+ / Match Night); on Levels 0-4 Coach Trev stays warm & solo!
    if (this.missStreak >= 3 && this.missStreak % 3 === 0) {
      if (!this.canUseBev()) {
        this.say("Steady up, mate — three clips off the wire happens to the best of us! Take a breath, glance at the yellow cue, and stick the next one in!", {
          speaker: 'trev', mood: 'toast', holdMs: 4200, forceOpen: true, speak: true, clipId: 'trev_slump_calm',
        });
        return;
      }
      this.unlockCast('bev');
      if (this.missStreak === 3) {
        this.sayExchange([
          { who: 'trev', mood: 'wince', holdMs: 2200, clipId: 'trev_call_bev_calm', txt: "Oi Bev! Come 'ave a word, love — they've clipped the wire three times on the trot!" },
          { who: 'bev',  mood: 'cheer', holdMs: 4200, clipId: 'bev_voice_tilt_seagull', txt: "Leave 'em alone, Trevor, you're hovering over their shoulder like a seagull over a chip shop! You're doing lovely, darling — forget the last dart, drop your shoulders, and let your arm swing through." },
          { who: 'trev', mood: 'wince', holdMs: 2400, clipId: 'trev_reply_back_bar', txt: "Fair play, alright — I'm going back to the bar to finish me pint!" },
        ]);
        return;
      }
      const bevLine = this.pickFresh('bev_scold');
      if (bevLine) {
        const trevSetup = bevLine.cid === 'bev_voice_scold_1'
          ? { who: 'trev', mood: 'wince', holdMs: 2200, clipId: 'trev_stick_bev_1', txt: "Oi, that one's not sticking yet, mate — miss one more and I'm sticking the missus on ya!" }
          : { who: 'trev', mood: 'wince', holdMs: 2100, clipId: 'trev_call_bev_calm', txt: "Oi Bev! Come 'ave a word, love — they've clipped the wire three times on the trot!" };
        this.sayExchange([
          trevSetup,
          { who: 'bev', mood: 'cheer', holdMs: 3600, clipId: bevLine.cid, txt: bevLine.txt },
        ]);
        return;
      }
    }

    const r = String(reason || '');
    if (/103|104/.test(r) && /T18|S1/.test(r)) {
      this.unlockCast('kev');
      this.say("Hold on — with three darts on 104, T18 risks a stray S1 leaving 103 (dead!). Switch to T19 or T16 so both wire neighbours still leave a 2-dart finish!", { speaker: 'kev', mood: 'tease', holdMs: 4200, forceOpen: true, speak: false, demoId: 'kev_tip_board_audit' });
      return;
    }
    if (/163|228|268|308/.test(r)) {
      this.unlockCast('kev');
      this.say("Watch out — never throw 25 on 188, 228, 268, or 308! That leaves dead bogey 163. Use Teen Cover S18 to leave the Big Fish (170) cleanly!", { speaker: 'kev', mood: 'tease', holdMs: 4200, forceOpen: true, speak: false, demoId: 'kev_bogey_stat' });
      return;
    }
    if (/99/.test(r) && /T17|S2|S20/.test(r)) {
      this.unlockCast('kev');
      this.say("Careful — 99 is the ONLY two-digit score you can't finish in two darts! Dodge that trap wire so you keep a 2-dart out alive!", { speaker: 'kev', mood: 'tease', holdMs: 4200, forceOpen: true, speak: false, demoId: 'kev_tip_board_audit' });
      return;
    }

    // Short, board-accurate Kev reminder ONLY once Kev has joined (Level 3+ or unlocked); kept visual-silent so audio never mismatches custom formula text!
    const kevMethodTip = this.canUseKev() ? this.getKevMethodTipForChallenge(ch) : null;
    if (kevMethodTip) {
      const isCoreMethod = ch && ['miss_rule', 'fdi_pair', 'g44', 'below60', 'sods', 'marking', 'sector_combo', 'countdown301', 'board_audit', 'tonplus', 'gauntlet170', 'bogey'].includes(ch.kind);
      if (isCoreMethod || this.missStreak >= 2) {
        const demoId = (kevMethodTip.demoId && KEV_BOARD_DEMOS[kevMethodTip.demoId])
          ? kevMethodTip.demoId
          : null;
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
        this.say(kevMethodTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3600, forceOpen: true, speak: false, demoId, actions });
        return;
      }
    }

    const m = this.pickFresh('miss');
    const displayTxt = r ? `${m.txt} (${r})` : m.txt;
    const speakNow = this._canFireRoutineChatter(6200);
    this.say(displayTxt, { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: speakNow, clipId: speakNow ? m.cid : null });
  }

  onBellTimeout() {
    if (_state().ghostMode) return;
    this.missStreak = (this.missStreak || 0) + 1;
    this.recent.push({ ok: false, fast: false, bell: true });
    if (this.recent.length > 6) this.recent.shift();
    if (this.maybeSuggestPace()) return;
    if (this.missStreak >= 3 && this.canUseBev()) {
      this.say("Honestly, if I can count a round of gins at closing time, you can nail this bed, sweetheart! Deep breath, look at the yellow cue, and go again!", { speaker: 'bev', mood: 'cheer', holdMs: 3200, speak: true, clipId: 'bev_voice_scold_3' });
      return;
    }
    const kevTip = this.canUseKev() ? this.getKevMethodTipForChallenge(_state().challenge) : null;
    if (kevTip && Math.random() < 0.65) {
      this.say(kevTip.txt, { speaker: 'kev', mood: 'cheer', holdMs: 3400, forceOpen: true, speak: false, demoId: kevTip.demoId || null });
      return;
    }
    const speakNow = this._canFireRoutineChatter(6200);
    this.sayDeck('bell', { speaker: 'trev', mood: 'wince', holdMs: 1200, speak: speakNow });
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
      if (streak === 8 && this.canUseBev() && Math.random() < 0.5) {
        this.sayDeck('bev_praise', { mood: 'cheer', holdMs: 4200, forceOpen: true, speak: true });
      } else {
        this.sayDeck('streak8', { speaker: 'trev', mood: 'crown', holdMs: 7500, forceOpen: true, speak: true });
      }
      return;
    }

    // 3. Smart Pace Recommendation Check (Speed up when flying!)
    if (this.maybeSuggestPace()) return;

    // 4. Streak 3 Cheeky Pub Toast / Family Banter (Trev boasts FIRST -> Kev cuts in -> Bev chimes in!)
    if (streak === 3) {
      if (this.canUseBev() && this.canUseKev() && Math.random() < 0.45) {
        this.sayExchange([
          { who: 'trev', mood: 'toast', holdMs: 2800, clipId: 'streak_3b', txt: "Three in a row, mate! Starting to make me look like a proper darts coach now!" },
          { who: 'kev',  mood: 'tease', holdMs: 3200, clipId: 'kev_roast_dad_1', txt: "Actually Dad, you missed double 8 three times on Tuesday because you forgot 64 splits into T16 and D8!" },
          { who: 'bev',  mood: 'cheer', holdMs: 3200, clipId: 'bev_voice_roast_trev_2', txt: "Leave your dad alone, Kevin! Although the boy's not wrong, Trevor — you still owe me a gin and tonic from Tuesday night!" },
        ]);
      } else {
        this.sayDeck('streak3', { speaker: 'trev', mood: 'toast', holdMs: 4200, speak: true });
      }
      return;
    }

    // 5. Kev & Bev contextual Golden 44 / FDI / Board Audit / Bogey / Ton-Plus praise (throttled so pub breathes!)
    if (ch && (ch.kind === 'g44' || ch.kind === 'fdi_pair') && (streak % 2 === 1 || fast)) {
      if (!this._canFireRoutineChatter(6500)) return;
      const sc = ch.score || (ch.item && ch.item.score);
      const isRule25Score = sc >= 61 && sc <= 70;
      if (Math.random() < 0.65 || !this.canUseBev()) {
        this.sayDeck('kev_g44', { mood: 'cheer', holdMs: 2800, speak: true });
      } else if (isRule25Score && Math.random() < 0.5) {
        this.say("Listen to my little boffin, love — muttering Rule of 25 into his Frosties! Gets his brains from my side; Trevor takes his shoes off to count past ten!", { speaker: 'bev', mood: 'cheer', holdMs: 4200, speak: true, clipId: 'bev_voice_kev_frosties' });
      } else {
        this.say("Ooh, one of Kev's Golden 44 finishes! Listen to me little boffin, love — he's got more brains in his little finger than his dad's got in his whole head!", { speaker: 'bev', mood: 'cheer', holdMs: 3200, speak: true, clipId: 'bev_voice_g44' });
      }
      return;
    }
    if (ch && ch.kind === 'board_audit') {
      if (!this._canFireRoutineChatter(6500)) return;
      this.say("Brilliant board management! Dodging those stray-wire splash traps on 101–109 statistically saves you an entire extra visit!", { speaker: 'kev', mood: 'cheer', holdMs: 2800, speak: true, clipId: 'kev_trap_dodge' });
      return;
    }
    if (ch && ch.kind === 'bogey') {
      if (!this._canFireRoutineChatter(6500)) return;
      this.say("Textbook maths! Cleanest bogey dodge on the board — I'm putting that one straight in my notebook!", { speaker: 'kev', mood: 'proud', holdMs: 2600, speak: true, clipId: 'kev_praise_1' });
      return;
    }
    if (ch && (ch.kind === 'tonplus' || ch.kind === 'gauntlet170')) {
      if (!this._canFireRoutineChatter(6500)) return;
      if (Math.random() < 0.50) {
        this.say("Bang on! Fast recall keeps your throw rhythm locked in — Dad, take notes!", { speaker: 'kev', mood: 'proud', holdMs: 2400, speak: true, clipId: 'kev_praise_2' });
      } else {
        this.sayDeck('tonplus', { speaker: 'trev', mood: 'cheer', holdMs: 2200, speak: true });
      }
      return;
    }

    // 6. Routine praise — paced with 7.2s cooldown so comedy & milestones land with real punch!
    if ((streak <= 2 || streak % 3 === 0) && this._canFireRoutineChatter(7200)) {
      const roll = Math.random();
      if (this.canUseKev() && fast && roll < 0.30) {
        this.sayDeck('kev_praise', { mood: 'cheer', holdMs: 2200, speak: true });
      } else if (this.canUseBev() && roll < 0.48) {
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
        `Easy tiger, mate — no shame easing the clock back while it beds in. Fancy dropping down to ${slowerName} for a bit?`,
        {
          mood: 'wince', holdMs: 1400, forceOpen: true, speak: true, clipId: 'trev_suggest_slower',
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
        `Blimey, you're flying through these, mate! Reckon it's time to crank the clock up to ${fasterName}?`,
        {
          mood: 'toast', holdMs: 3600, forceOpen: true, speak: true, clipId: 'trev_suggest_faster',
          actions: [
            { label: `Speed Up -> ${fasterName}`, onClick: () => { _castDeps.setDifficulty(faster, true); this.say(`Yes mate! Faster pace is live — show 'em what you're made of!`, { mood: 'cheer', holdMs: 1800, clipId: 'trev_pace_fast_done' }); } },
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
