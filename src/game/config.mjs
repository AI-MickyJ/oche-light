/* ============================================================================
   1. 10-LEVEL PUB CAREER & CURRICULUM STAGES (Geometry & Data live in src/engine.mjs)
   ============================================================================ */
export const STAGES = [
  { id: 'CALIBRATION', chapter: 'diagnostic', short: '60s Placement', title: 'Oche Warm-Up (60s Placement Check)', tag: 'Diagnostic',
    desc: '12 quick shots across Levels 0–8 to pinpoint your ideal starting level and queue slow beds for spaced review.' },
  { id: 'LEVEL_0', chapter: 'basics', short: 'Level 0 · Meet the Board', title: 'Level 0 · Meet the Board (Pure Beginner)', tag: 'Skippable',
    desc: 'Learn the 4 rings (Double/Treble/25/Bull), clock-face number map & wire neighbors, plus Odd→Even Double-Out basics!' },
  { id: 'LEVEL_1', chapter: 'basics', short: 'Level 1 · Doubles', title: 'Level 1 · Doubles by Heart', tag: '1.4× Weighted',
    desc: 'Two-way Doubles recall (Hit Double ↔ Call Value) + Halving Escapes. 20–15 & neighbors appear 1.4× more often!' },
  { id: 'LEVEL_2', chapter: 'basics', short: 'Level 2 · Trebles', title: 'Level 2 · Trebles by Heart', tag: '10 Essential + All',
    desc: 'Two-way Trebles recall — 10 Essential Trebles (T10, T12–T20) first, then wire neighbors & full clock T1–T20!' },
  { id: 'LEVEL_3', chapter: 'method', short: 'Level 3 · Croupier Adding', title: 'Level 3 · Croupier 3-Dart Adding & Shapes', tag: 'Croupier Chalk',
    desc: '4×–9× Core Four shapes (19/18/17), the 4 Cross-Segment batches (54–57, 117/114/111, 97/95/93), stray misses & Bull/25!' },
  { id: 'LEVEL_4', chapter: 'method', short: 'Level 4 · 301 Countdown', title: 'Level 4 · 301 / 260 Chalk & Subtract', tag: 'Round-Hop Flow',
    desc: 'Throw 3 darts, chalk the visit total, then subtract using −100 / −60 round hops to earn ⚡ IN FLOW wider aim sweet spots!' },
  { id: 'LEVEL_5', chapter: 'method', short: 'Level 5 · Below-60 Setups', title: 'Level 5 · Below-60 Double Smiths', tag: 'Single → Double',
    desc: 'Last-digit formulas (D20, D16 −2, D18/D8 +4, D14/D4 +2, D12 +6), 50 Playbook (T10 D10), 46/48 safe wedges & Aim High!' },
  { id: 'LEVEL_6', chapter: 'method', short: 'Level 6 · Golden 44 & FDIs', title: 'Level 6 · The Golden 44 & 25 / 30 / 35 FDIs', tag: '44 Outs · No-Peek',
    desc: '5 Red Outlaws first (73/81/83/86/93), Rule of 25 (60s), Rule of 30 / Complement-to-10 (70s), Rule of 35 (80s), 95 FDI & visual links!' },
  { id: 'LEVEL_7', chapter: 'method', short: 'Level 7 · Miss Rule & 101–170', title: 'Level 7 · The Miss Rule & 101–170 Bridges', tag: '+40 / +43 / −14',
    desc: 'Single-miss −20 add-back & 90–95 Bull/25 shortcuts, Rule of 40 (+40), Rule of 43 (+43), Two-T19 (114/−14) & T18 starts!' },
  { id: 'LEVEL_8', chapter: 'method', short: 'Level 8 · Board Management', title: 'Level 8 · Board Management & Bogey Warfare', tag: 'Tactics · Boss Prep',
    desc: 'Sod\'s Law 1-dart switches (T10 hub, <70 rule, 76/64 bottom-wire), 5-Treble Splash Audits (101–129) & 7 Bogeys Teen Cover!' },
  { id: 'LEVEL_9', chapter: 'match', short: 'Level 9 · Match Night', title: 'Level 9 · Championship Match Night (301 / 301 DI / 501)', tag: '5 Rivals · Bo3',
    desc: 'Play 301, 301 Double In, or Championship 501 (Single Leg or Best of 3) against the 5-Rival Pub Ladder — or watch Bot vs Bot live in 3D!' },
];

export const LEVEL_FLOW_ORDER = ['LEVEL_0', 'LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'LEVEL_7', 'LEVEL_8', 'LEVEL_9'];
export const PRACTICE_PIPS_NEEDED = 8;

export const LEVEL_TRIAL_TARGETS = {
  LEVEL_0: 5, // 5 board-anatomy & odd->even basics
  LEVEL_1: 5, // 5 rapid mixed doubles + halving
  LEVEL_2: 5, // 5 rapid trebles
  LEVEL_3: 5, // Beat the Caller: 5 rapid 3-dart visits
  LEVEL_4: 3, // Chalk & subtract 3 clean visits down from ~260
  LEVEL_5: 5, // 5 below-60 setups (incl. 50 playbook & 46/48 wedges)
  LEVEL_6: 4, // 4 Golden 44 & 25/30/35 FDI finishes (incl. Red Outlaw + Pair Hunter)
  LEVEL_7: 4, // 4 Miss Rule (-20) + Ton-Plus (+40/+43/Two-T19) finishes
  LEVEL_8: 4, // 4 Board Management (Sod's Law, Splash Audit & Bogey Teen Cover)
  LEVEL_9: 1, // Complete 1 full Championship 501 leg!
};

/* ============================================================================
   2. SPACED REPETITION, DIFFICULTY PACE, PUB RANKS & MASTERY ENGINE
   ============================================================================ */
export const STORAGE_KEY = 'oche_light_mastery_v1';

export const DIFFICULTY_PROFILES = {
  adaptive: {
    id: 'adaptive', label: 'Adaptive (Auto)', short: 'Auto',
    timerMult: 1.35, hintPauseMs: 3600, masteryMult: 1.08, ghostStepSec: 1.55,
    desc: 'Fair auto-scaling clock — tightens ~6% after 3 fast clean calls, eases +15% after 2 misses',
  },
  relaxed: {
    id: 'relaxed', label: 'Relaxed', short: 'Relaxed',
    timerMult: 2.1, hintPauseMs: 5200, masteryMult: 1.45, ghostStepSec: 2.25,
    desc: '2.1× slower countdown — plenty of time to read cues & learn formulas',
  },
  league: {
    id: 'league', label: 'Pub League', short: 'League',
    timerMult: 1.25, hintPauseMs: 3400, masteryMult: 1.0, ghostStepSec: 1.55,
    desc: 'Balanced @yourdarts training clock — builds smooth oche rhythm',
  },
  pro: {
    id: 'pro', label: 'Pro Oche', short: 'Pro',
    timerMult: 0.72, hintPauseMs: 2000, masteryMult: 0.85, ghostStepSec: 1.15,
    desc: 'Fast brass-bell match countdown — trains instant sub-2s recall',
  },
};
const DIFFICULTY_ORDER = ['adaptive', 'relaxed', 'league', 'pro'];

export const DART_SETS = [
  // 4 Career Star Unlocks (0★ / 3★ / 9★ / 18★)
  {
    id: 'pub_brass', name: 'Pub Brass Classics', starsNeeded: 0,
    desc: 'Oxblood flights, steel tungsten & knurled brass rings',
    barrelHex: 0x868c94, stemHex: 0x181412, flightHex: 0xa4261e, trimHex: 0xebca7e, pattern: null,
  },
  {
    id: 'oxblood_gold', name: 'East End Gold', starsNeeded: 3,
    desc: 'Gilded championship barrels with deep burgundy-gold vanes',
    barrelHex: 0xd4aa52, stemHex: 0x2a1412, flightHex: 0x6b141a, trimHex: 0xffe494, pattern: 'stripe',
  },
  {
    id: 'black_tungsten', name: 'Alley-Cat Black Tungsten', starsNeeded: 9,
    desc: 'Stealth matte-obsidian tungsten with emerald pub-felt flights',
    barrelHex: 0x26292e, stemHex: 0x101315, flightHex: 0x196b3d, trimHex: 0xa8f0c0, pattern: 'chevron',
  },
  {
    id: 'bev_leopard', name: "Bev's Leopard-Print", starsNeeded: 18,
    desc: "Nicked off Bev's best cardigan — rose-brass collar & leopard flights!",
    barrelHex: 0xb88664, stemHex: 0x281814, flightHex: 0xd8a24a, trimHex: 0x3b2212, pattern: 'leopard',
  },
  // 5 Match Night Rival Wall Unlocks
  {
    id: 'dave_bombers', name: "Dave's Brass Bombers", unlockRivalId: 'big_dave', unlockLabel: 'Beat Big Dave',
    desc: 'Won off Big Dave — hefty pub-brass bombers with bitter-navy striped flights',
    barrelHex: 0xc2984b, stemHex: 0x1d2633, flightHex: 0x265685, trimHex: 0xf2cf7e, pattern: 'stripe',
  },
  {
    id: 'eddie_metro', name: "Eddie's Metro Steel", unlockRivalId: 'steady_eddie', unlockLabel: 'Beat Steady Eddie',
    desc: 'Won off Steady Eddie — brushed chrome barrels with cobalt-steel metro chevrons',
    barrelHex: 0xb6c2cf, stemHex: 0x162235, flightHex: 0x2b6cb0, trimHex: 0xdbeeff, pattern: 'chevron',
  },
  {
    id: 'nigel_spark', name: "Nigel's Emerald Spark", unlockRivalId: 'nervy_nigel', unlockLabel: 'Beat Nervy Nigel',
    desc: 'Won off Nervy Nigel — burnished copper grips with emerald & amber-gold chevrons',
    barrelHex: 0xb8763c, stemHex: 0x1e1810, flightHex: 0x1c7a52, trimHex: 0xf5c04a, pattern: 'chevron',
  },
  {
    id: 'guvnor_obsidian', name: "Guv'nor's Gilded Obsidian", unlockRivalId: 'treble_hunter', unlockLabel: "Beat The Guv'nor",
    desc: "Won off The Guv'nor — smoked obsidian tungsten with racing-green & gold cover stripes",
    barrelHex: 0x1f2428, stemHex: 0x121716, flightHex: 0x1b5e46, trimHex: 0xe6be5c, pattern: 'stripe',
  },
  {
    id: 'rita_pearls', name: "Rita's Razor Pearls", unlockRivalId: 'pub_shark', unlockLabel: 'Beat "Razor" Rita',
    desc: 'Championship Trophy set — silver-platinum barrels with royal plum & brass vanes',
    barrelHex: 0xd9dce3, stemHex: 0x26142b, flightHex: 0x6b2e75, trimHex: 0xf7d788, pattern: 'chevron',
  },
];
export function getDartSetSpec(id = 'pub_brass') {
  return DART_SETS.find(s => s.id === id) || DART_SETS[0];
}

export const EXTRA_CHALLENGES = [
  {
    id: 'bobs27',
    title: "Bob's 27",
    name: "Bob's 27",
    icon: '🎯',
    subtitle: 'Doubles Survival',
    unlockStage: 'LEVEL_1',
    unlockStars: 1,
    unlockHint: 'Earn 1★ on Level 1 (Doubles) to unlock',
    desc: 'Start on 27 pts; 3 darts each at D1 → D20 → Bull. Hits add the double value, 3 misses subtract it; bust at ≤ 0.',
    unit: 'pts',
  },
  {
    id: 'catch40',
    title: 'Catch 40',
    name: 'Catch 40',
    icon: '🎯',
    subtitle: '61–100 Checkouts',
    unlockStage: 'LEVEL_6',
    unlockStars: 1,
    unlockHint: 'Earn 1★ on Level 6 (Golden 44) to unlock',
    desc: 'Check out 61 → 100 (10-target Pub Sprint) in up to 6 darts each: 3 pts (2d), 2 pts (3d), 1 pt (4–6d).',
    unit: 'pts',
  },
  {
    id: 'climb121',
    title: '121 Climb',
    name: '121 Climb',
    icon: '🔥',
    subtitle: 'Ton-Plus 9-Darter',
    unlockStage: 'LEVEL_7',
    unlockStars: 1,
    unlockHint: 'Earn 1★ on Level 7 (101–170 Bridges) to unlock',
    desc: '9 darts to pin 121 Double-Out. Clear it to climb to 122, 123, 124…; fail to step back −1 (floor 121).',
    unit: 'highest',
  },
];

export const PUB_RANKS = [
  { xp: 0,    title: 'Oche Rookie' },
  { xp: 100,  title: 'Chalk Apprentice' },
  { xp: 260,  title: 'Double Smith' },
  { xp: 520,  title: 'Golden 44 Caller' },
  { xp: 900,  title: "Sod's Law Survivor" },
  { xp: 1400, title: 'Ton-Plus Finisher' },
  { xp: 2050, title: 'Pub Croupier' },
  { xp: 2800, title: 'Oche Legend' },
];

export const STAGE_FLOW_ORDER = LEVEL_FLOW_ORDER;

export const STAGE_BRIEFS = {
  CALIBRATION: '60s Placement Check: 12 quick shots across Levels 0–8 to pinpoint your starting level.',
  LEVEL_0: 'Level 0 (Meet the Board): Learn the 4 rings (Double/Treble/25/Bull), clock-face geography & Odd→Even Double-Out basics!',
  LEVEL_1: 'Level 1 (Doubles by Heart): Alternate hitting the double from a total & calling double values — 20–15 & neighbors hit 1.4× more often!',
  LEVEL_2: 'Level 2 (Trebles by Heart): Lock in the 10 Essential Trebles (T10, T12–T20) & full T1–T20 both ways!',
  LEVEL_3: 'Level 3 (Croupier Adding): 4×–9× Core Four shapes, 4 tiny Cross-Segment batches (54–57, 117/114/111, 97/95/93), misses & Bull/25!',
  LEVEL_4: 'Level 4 (301/260 Countdown): Throw 3 darts, enter the visit total, then subtract using −100 / −60 round hops for ⚡ IN FLOW aim!',
  LEVEL_5: 'Level 5 (Below-60 Double Smiths): Last-digit setups (D20, D16 −2, D18/D8 +4, D14/D4 +2, D12 +6), 50 Playbook & 46/48 safe wedges!',
  LEVEL_6: 'Level 6 (The Golden 44 & FDIs): Knock out the 5 Red Outlaws first, then Rule of 25 (60s), Rule of 30 / Comp-10 (70s), Rule of 35 (80s) & 95 FDI!',
  LEVEL_7: 'Level 7 (Miss Rule & 101–170 Bridges): −20 add-back single misses, 90–95 Bull/25, Rule of 40 (+40), Rule of 43 (+43) & Two-T19 (−14)!',
  LEVEL_8: 'Level 8 (Board Management & Bogeys): 1-dart Sod\'s Law switches (T10 hub, <70 rule), 5-Treble Splash Audits (101–129) & Bogey Teen Covers!',
  LEVEL_9: 'Level 9 (Championship 501): Full Double-Out leg vs. Big Dave! Chalk & subtract every visit while Trev grades every board-management choice!',
};

export const STAGE_BRIEFING_CARDS = {
  CALIBRATION: {
    tag: 'PLACEMENT DIAGNOSTIC', title: '60s Oche Placement Check',
    goal: '12 quick shots sampling Levels 0–8 to place pure beginners at Level 0 and experienced pub players at their exact edge.',
    html: `<strong>How it works:</strong> Throw naturally at your chosen <strong>Pace</strong>. Slow or missed beds enter your spaced-repetition queue, and we recommend your ideal starting Level (0–9).`,
  },
  LEVEL_0: {
    tag: 'LEVEL 0 · PURE BEGINNER (SKIPPABLE)', title: 'Meet the Board (Rings, Clock & Double-Out)',
    goal: 'Get comfortable with dartboard rings, where every number sits, and why odd scores need an odd single before finishing on a double.',
    html: `<strong>3 Beginner Acts:</strong><br/>
      &bull; <strong>Act 1 (Rings):</strong> Outer thin ring = <code>Double (2×)</code> · Inner thin ring = <code>Treble (3×)</code> · Green = <code>25</code> · Red Bull = <code>50</code>.<br/>
      &bull; <strong>Act 2 (Clock Map):</strong> Learn where <code>20, 19, 18, 16, 11 ("Quarter To"), 6 ("Quarter Past")</code> and wire neighbors live.<br/>
      &bull; <strong>Act 3 (Double-Out):</strong> Leaving <code>1</code> busts because <code>D1 (2)</code> is the smallest double — turn odd scores even first!`,
  },
  LEVEL_1: {
    tag: 'LEVEL 1 · 1.4× MATCH-WEIGHTED', title: 'Doubles Mastery (Values ↔ Board)',
    goal: 'Wire instant two-way recall for every double (D1–D20 & Bull = 50), plus inside-miss Halving Escapes.',
    html: `<strong>Game styles mixed in Level 1:</strong><br/>
      &bull; <strong>Hit the Double:</strong> Score called (e.g., <code>36</code>) &rarr; click/tap <strong>D18</strong> on the 3D board.<br/>
      &bull; <strong>Call the Value:</strong> A double lights up (e.g., <strong>D14</strong>) &rarr; call <code>28</code> on the slate.<br/>
      &bull; <strong>Halving Escape:</strong> Inside miss on <code>D16</code> &rarr; halve it cleanly (<code>D16&rarr;D8&rarr;D4&rarr;D2&rarr;D1</code>, <code>D20&rarr;D10&rarr;D5</code>).<br/>
      &bull; <strong>Real-Pub Odds:</strong> <code>20–15</code> &amp; their wire neighbors (<code>5, 1, 4, 10, 2, 3, 7, 8</code>) appear <strong>1.4&times;</strong> more often!<br/>
      &bull; <strong>Level Up:</strong> Fill <strong>8 Practice Pips</strong>, then pass Trev's 5-shot <strong>Pub Trial</strong> (hints off) for 1–3 Brass Stars!`,
  },
  LEVEL_2: {
    tag: 'LEVEL 2 · 1.4× MATCH-WEIGHTED', title: 'Trebles Mastery (T1–T20)',
    goal: 'Build fast (<2s) two-way recall for every treble — especially 20–15 and their stray-wire neighbors!',
    html: `<strong>High-priority trebles to lock in cold:</strong>
      <div class="briefing-grid">
        <div class="b-chip"><b>T20</b> = 60</div><div class="b-chip"><b>T19</b> = 57</div>
        <div class="b-chip"><b>T18</b> = 54</div><div class="b-chip"><b>T17</b> = 51</div>
        <div class="b-chip"><b>T16</b> = 48</div><div class="b-chip"><b>T15</b> = 45</div>
        <div class="b-chip"><b>T14</b> = 42</div><div class="b-chip"><b>T13</b> = 39</div>
        <div class="b-chip"><b>T12</b> = 36</div><div class="b-chip"><b>T10</b> = 30</div>
      </div>
      <div style="margin-top:6px"><strong>Real-Pub Odds:</strong> <code>20–15</code> plus wire neighbors (<code>T5=15, T1=3, T7=21, T3=9, T4=12, T8=24</code>) appear <strong>1.4&times;</strong> more often. Fill <strong>8 Pips</strong> &rarr; pass the 5-shot Trial!</div>`,
  },
  LEVEL_3: {
    tag: 'LEVEL 3 · CROUPIER MARKING', title: '3-Dart Addition, Misses & Bull/25',
    goal: 'Stop adding dart 1 + dart 2 + dart 3! Spot 2-dart visual shapes across 20–15, stray misses, Bull (50) & Outer Bull (25).',
    html: `<strong>Core Three Shapes (4&times;–9&times; on 19, 18, 17):</strong>
      <div class="briefing-grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="b-chip"><b>4&times;</b> 76 / 72 / 68</div>
        <div class="b-chip"><b>5&times;</b> 95 / 90 / 85</div>
        <div class="b-chip"><b>6&times;</b> 114 / 108 / 102</div>
        <div class="b-chip"><b>7&times;</b> 133 / 126 / 119</div>
        <div class="b-chip"><b>8&times;</b> 152 / 144 / 136</div>
        <div class="b-chip"><b>9&times;</b> 171 / 162 / 153</div>
      </div>
      <div style="margin-top:6px"><strong>"What do I know?" Rule:</strong> Snap the 2 known darts (or pair <code>Bull=50</code> / <code>25</code> first), then attach the stray 3rd dart using nearest-10/20 rounding!</div>`,
  },
  LEVEL_4: {
    tag: 'LEVEL 4 · LIVE CHALK & SUBTRACT', title: '301 / Under-260 Chalk & Countdown',
    goal: 'Play real pub chalking! Throw 3 darts with the 3-Beat Oche Rhythm (Focus → Line → Height), chalk your visit, then subtract live on the pub scoreboard.',
    html: `<strong>3-Step Pub Chalk Loop:</strong><br/>
      &bull; <strong>1. Throw (3-Beat Oche Rhythm):</strong> Click a bed, then lock <strong>1·Focus/Grip</strong>, <strong>2·Horizontal Line</strong> (stay inside the wire!), and <strong>3·Vertical Height</strong> — or toggle <em>2-Beat</em> / <em>Instant Scatter</em> in the Pub Ladder.<br/>
      &bull; <strong>2. Chalk the Visit:</strong> Add the 3 darts in the board and call the visit total onto the slate.<br/>
      &bull; <strong>3. Subtract with Rounding Methods:</strong> Practice <code>-100, +?</code> and <code>-60, +?</code> badges live on the chalkboard (+10 Method XP)!<br/>
      &bull; <strong>Bogey Watch:</strong> On <code>179–189</code> with 1 dart left, throw the Teen Cover <code>S(10+d)</code> for <strong>+20 XP</strong> instead of leaving a bogey (<code>159–169</code>)!`,
  },
  LEVEL_5: {
    tag: 'LEVEL 5 · BELOW-60 DOUBLE SMITHS', title: 'Below-60 Setup Formulas, 50 Playbook & Safe Wedges',
    goal: 'Stop counting up from a double! Wire the last-digit formulas, lower/upper-half split, 50 Playbook, 46/48 safe wedges & Aim High anti-bust.',
    html: `<strong>Last-Digit Formulas (Lower half = 1–9 · Upper half = 10–19):</strong><br/>
      &bull; <code>D20 (40)</code> / <code>D10 (20)</code>: read straight off 40 / 20 &nbsp;|&nbsp; <code>D16 (-2)</code>: cap 52!<br/>
      &bull; <strong>All the 8s (<code>D18 &amp; D8</code>): <code>+4</code></strong> (<code>42&rarr;S6</code>, NOT S16!) &nbsp;|&nbsp; <strong>All the 4s (<code>D14 &amp; D4</code>): <code>+2</code></strong> &nbsp;|&nbsp; <code>D12: +6</code>.<br/>
      &bull; <strong>50 Playbook &amp; Safe Wedges:</strong> <code>50 (2-3d) &rarr; T10 D10</code> · <code>46 &rarr; 10/6 pizza slice</code> · <code>48 &rarr; 16/8 real estate</code> · NEVER aim <code>25</code> on <code>41/45/49</code>!`,
  },
  LEVEL_6: {
    tag: 'LEVEL 6 · THE GOLDEN 44 & FDIS', title: 'The Golden 44: Red 5 + Rules of 25, 30 (Comp-10) & 35',
    goal: 'Knock out the 5 patternless Red Outlaws first, then lock in every 60–110 checkout using 25/30/35 FDIs, Complement-to-10 & visual board links!',
    html: `<strong>5 Red Outlaws (Drill First!):</strong> <code>73 (T19 D8)</code> · <code>81 (T19 D12)</code> · <code>83 (T17 D16)</code> · <code>86 (T18 D16)</code> · <code>93 (T19 D18)</code>.<br/>
      <strong>Golden 44 FDI Staircase (Last digit + 10 = Treble · No Chalkboard Peek!):</strong>
      <div class="briefing-grid" style="grid-template-columns:1fr">
        <div class="b-chip" style="text-align:left"><b>60s (+70): Rule of 25 (T + D = 25)</b> · Single miss ALWAYS leaves <b>50 (Bull)</b>!</div>
        <div class="b-chip" style="text-align:left"><b>70s: Rule of 30 (T + D = 30) OR "10 &minus; d" + 1</b> · <code>72, 74, 75 (15+15!), 76, 78, 79</code> · Miss <b>60</b></div>
        <div class="b-chip" style="text-align:left"><b>80s (+90): Rule of 35 (T + D = 35)</b> · <code>85, 87, 89, 90</code> · Miss <b>70</b> · + <code>95 (T15 Bull)</code></div>
      </div>`,
  },
  LEVEL_7: {
    tag: 'LEVEL 7 · MISS RULE & 101–170 BRIDGES', title: 'Single-Miss (−20 Add-Back) & 3-Digit Bridges (+40/+43/−14)',
    goal: 'Master instant single-miss leaves (−20 add-back & 90–95 Bull/25), then bridge every 101–170 checkout straight into the Golden 44!',
    html: `<strong>Act 1 (Miss Rule):</strong> <code>-19 = -20,+1</code> · <code>-18 = -20,+2</code> · <code>-17 = -20,+3</code> · <code>-16 = -20,+4</code> · <code>-15 = -20,+5</code> · <code>90–95</code> Bull/25!<br/>
      <strong>Act 2–3 (3-Digit Reductions — drop the leading 1):</strong><br/>
      &bull; <strong>Rule of 40 (T20):</strong> <code>+40</code> (works on ALL <code>101–170</code>, e.g. <code>147&rarr;87</code>, <code>115&rarr;55</code>)!<br/>
      &bull; <strong>Rule of 43 (T19):</strong> <code>+40, +3</code> (<code>126&rarr;69</code>, <code>129&rarr;72</code>) &nbsp;|&nbsp; <strong>Two-T19 (114):</strong> <code>-14</code> double finder (<code>130..154, 164</code>) &nbsp;|&nbsp; <strong>T18 starts:</strong> <code>122, 128, 108</code>!`,
  },
  LEVEL_8: {
    tag: 'LEVEL 8 · BOARD MANAGEMENT & BOGEYS', title: 'Darts-in-Hand, 5-Treble Splash Audits & Bogey Warfare',
    goal: 'Make pro tactical calls BEFORE Championship 501 — track darts in hand, audit all 5 trebles on 101–129, and dodge all 7 bogey numbers!',
    html: `<strong>3 Tactical Matchcraft Pillars:</strong><br/>
      &bull; <strong>Darts-in-Hand (Sod's Law):</strong> <code>1 dart</code> left on <code>62–70</code> &rarr; bin FDI, go <code>T10 Hub</code>! Drop <code>&lt;70</code> safely + bottom-wire <code>76/64</code>.<br/>
      &bull; <strong>Splash Audits (101–129):</strong> <code>129/126/123/119/107/103 &rarr; T19</code> · <code>128/122 &rarr; T18</code> · <code>104</code> (3d) <code>&rarr; T19/T16</code> · <code>101</code> (3d) <code>&rarr; T20</code>.<br/>
      &bull; <strong>7 Bogeys (147 Snooker Break):</strong> <code>161/164/167</code> are sweet; dodge <code>159/162/163/165/166/168/169</code> via Teen Cover <code>S(10+d)</code> (<strong>NEVER 25 on 228/268/308!</strong>).`,
  },
  LEVEL_9: {
    tag: 'FINAL LEVEL 9 · CHAMPIONSHIP 501', title: 'Full 501 Match + Board-Management Auditor',
    goal: 'Beat pub rival "Big Dave" from 501 to 0 (Double Out)! Throw with the 3-Beat Oche Rhythm, chalk every visit onto the 2-column pub scoreboard, and pass live @yourdarts method tests!',
    html: `<strong>How Trev Grades Your 501 Match IQ:</strong><br/>
      &bull; <strong>Live 2-Column Pub Chalkboard:</strong> Every visit gets chalked under <code>SCORED | TO GO</code> with classic chalk strike-throughs — take your time on the generous maths clock!<br/>
      &bull; <strong>Live No-Peek 25 / 30 / 35 FDIs:</strong> Nail the FDI treble on <code>61–90</code> and the score holds without peeking — solve <code>T + D(?) = 25/30/35</code> for <strong>+25 XP</strong>!<br/>
      &bull; <strong>Sod's Law Miss-Rule Checks:</strong> Slip off a checkout treble into its single? Call the remaining score live (<code>+15 XP</code>) before your next dart!<br/>
      &bull; <strong>≤189 Board-Management Audit:</strong> Trev grades Bogey Teen Covers, Splash Trap dodges (<code>129, 128, 126, 104, 101</code>), 1-dart FDI switches (<code>62–70</code>), and Double-Out finishes!`,
  },
};
