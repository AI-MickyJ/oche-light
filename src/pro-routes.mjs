/* ============================================================================
   OCHE LIGHT — Statistically Proven Pro EV Routing Engine (src/pro-routes.mjs)
   Auto-generated from exact 2D Gaussian Bellman Dynamic Programming over
   regulation dartboard geometry (tools/darts_mdp_solver.mjs).
   Zero external dependencies: safe to import from index.html AND Node.js sims.
   ============================================================================ */

export const PRO_SKILL_TIERS = {
  "pub": {
    "id": "pub",
    "label": "Pub Regular",
    "sigmaMm": 24,
    "desc": "~55–62 avg · wide dispersion, wire-safe setups matter most"
  },
  "county": {
    "id": "county",
    "label": "League / County",
    "sigmaMm": 14,
    "desc": "~78–86 avg · solid doubles & trebles, 2-way single insurance shines"
  },
  "pro": {
    "id": "pro",
    "label": "Tour Pro",
    "sigmaMm": 8.5,
    "desc": "~98–105 avg · elite precision, Bull & Double-Double EV routes unlock"
  }
};

export const SHORTCUT_EFFICIENCY_PCT = {"pub":93.7,"county":96.5,"pro":97.8};

export const DOUBLE_VALUE_RANKING = [
  {
    "score": 32,
    "bed": "D16",
    "pub3d": 24.5,
    "county3d": 49.8,
    "pro3d": 73.8,
    "pubV": 5,
    "countyV": 2.14,
    "proV": 1.37
  },
  {
    "score": 40,
    "bed": "D20",
    "pub3d": 24.5,
    "county3d": 51.2,
    "pro3d": 73.8,
    "pubV": 5.21,
    "countyV": 2.21,
    "proV": 1.41
  },
  {
    "score": 16,
    "bed": "D8",
    "pub3d": 21.3,
    "county3d": 48.5,
    "pro3d": 73.6,
    "pubV": 5.22,
    "countyV": 2.23,
    "proV": 1.4
  },
  {
    "score": 24,
    "bed": "D12",
    "pub3d": 24.2,
    "county3d": 50.5,
    "pro3d": 74.1,
    "pubV": 5.13,
    "countyV": 2.25,
    "proV": 1.42
  },
  {
    "score": 36,
    "bed": "D18",
    "pub3d": 24.5,
    "county3d": 47.6,
    "pro3d": 70.7,
    "pubV": 5.15,
    "countyV": 2.29,
    "proV": 1.44
  },
  {
    "score": 20,
    "bed": "D10",
    "pub3d": 21.7,
    "county3d": 46.7,
    "pro3d": 69.8,
    "pubV": 5.54,
    "countyV": 2.38,
    "proV": 1.48
  },
  {
    "score": 8,
    "bed": "D4",
    "pub3d": 22.2,
    "county3d": 48.3,
    "pro3d": 73.9,
    "pubV": 5.26,
    "countyV": 2.32,
    "proV": 1.43
  },
  {
    "score": 28,
    "bed": "D14",
    "pub3d": 21.7,
    "county3d": 46.8,
    "pro3d": 70.2,
    "pubV": 5.48,
    "countyV": 2.38,
    "proV": 1.47
  },
  {
    "score": 38,
    "bed": "D19",
    "pub3d": 18.7,
    "county3d": 40.3,
    "pro3d": 62.6,
    "pubV": 5.51,
    "countyV": 2.41,
    "proV": 1.54
  },
  {
    "score": 30,
    "bed": "D15",
    "pub3d": 21,
    "county3d": 41.1,
    "pro3d": 63.2,
    "pubV": 5.44,
    "countyV": 2.45,
    "proV": 1.54
  },
  {
    "score": 12,
    "bed": "D6",
    "pub3d": 23.5,
    "county3d": 49,
    "pro3d": 70.5,
    "pubV": 5.21,
    "countyV": 2.38,
    "proV": 1.5
  },
  {
    "score": 4,
    "bed": "D2",
    "pub3d": 21.1,
    "county3d": 45.8,
    "pro3d": 70.3,
    "pubV": 5.5,
    "countyV": 2.42,
    "proV": 1.49
  },
  {
    "score": 26,
    "bed": "D13",
    "pub3d": 19.9,
    "county3d": 40.9,
    "pro3d": 62.6,
    "pubV": 5.54,
    "countyV": 2.46,
    "proV": 1.55
  },
  {
    "score": 50,
    "bed": "BULL",
    "pub3d": 13.8,
    "county3d": 36,
    "pro3d": 59.1,
    "pubV": 5.7,
    "countyV": 2.49,
    "proV": 1.58
  },
  {
    "score": 2,
    "bed": "D1",
    "pub3d": 15,
    "county3d": 32.6,
    "pro3d": 51.4,
    "pubV": 6.67,
    "countyV": 3.07,
    "proV": 1.95
  }
];

export const PRO_EV_UPGRADES = [
  {
    "id": "ev_61_3d",
    "score": 61,
    "dartsLeft": 3,
    "principle": "Center-Ring 2-Way Insurance",
    "shortcutBed": "T11",
    "shortcutRoute": "T11 → D14",
    "proBed": "BULL",
    "proAccept": [
      "BULL",
      "25"
    ],
    "proRoute": "25/BULL → D18 (or S3 D4)",
    "whyShortcutEasier": "Rule of 25 (11 + 14 = 25) needs zero special memorisation when learning the 60s.",
    "whyProHigherEv": "The 25 + Bull center ring is a giant 31.8 mm circle (82% Pro / 48% County hit vs 34% / 18% on T11): 25 leaves 2 full darts at D18, and Bull still leaves S3 → D4!",
    "stats": {
      "pub": {
        "shortcutPct": 7.1,
        "proPct": 8.2,
        "gainPp": 1.1,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 22.5,
        "proPct": 26.1,
        "gainPp": 3.6,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 43.7,
        "proPct": 49.4,
        "gainPp": 5.7,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_65_3d",
    "score": 65,
    "dartsLeft": 3,
    "principle": "Center-Ring 2-Way Insurance",
    "shortcutBed": "T15",
    "shortcutRoute": "T15 → D10",
    "proBed": "BULL",
    "proAccept": [
      "BULL",
      "25"
    ],
    "proRoute": "25/BULL → D20 (or S7 D4)",
    "whyShortcutEasier": "Rule of 25 (15 + 10 = 25) keeps every 60s score on one simple formula.",
    "whyProHigherEv": "Aiming the center ring (25/Bull) turns 65 into 2 clean darts at Tops (D20) on Outer Bull, while Inner Bull still leaves S7 → D4 — beating T15 across Pub, County & Pro!",
    "stats": {
      "pub": {
        "shortcutPct": 6,
        "proPct": 7.2,
        "gainPp": 1.2,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 21.2,
        "proPct": 25.4,
        "gainPp": 4.2,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 43.4,
        "proPct": 49,
        "gainPp": 5.6,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_70_3d",
    "score": 70,
    "dartsLeft": 3,
    "principle": "Fat-Double + Single Insurance",
    "shortcutBed": "T20",
    "shortcutRoute": "T20 → D5",
    "proBed": "T10",
    "proAccept": [
      "T10",
      "T18"
    ],
    "proRoute": "T10 → D20 (S10 → 60 → S20 D20)",
    "whyShortcutEasier": "Zero-ending shortcut (T20 leaves 10) is instant under pressure.",
    "whyProHigherEv": "T20 leaves ugly odd D5 (which breaks to odd 5 on an inside slip). T10 leaves Tops (D20) AND a single S10 leaves 60 → S20 D20, guaranteeing a dart at Tops with no second treble!",
    "stats": {
      "pub": {
        "shortcutPct": 5,
        "proPct": 5.7,
        "gainPp": 0.7,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 19,
        "proPct": 21.5,
        "gainPp": 2.5,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 39.4,
        "proPct": 43.6,
        "gainPp": 4.2,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_64_3d",
    "score": 64,
    "dartsLeft": 3,
    "principle": "Fat-Double + Single Insurance",
    "shortcutBed": "T14",
    "shortcutRoute": "T14 → D11",
    "proBed": "T16",
    "proAccept": [
      "T16",
      "T8"
    ],
    "proRoute": "T16 → D8 (S16 → 48 → S16 D16)",
    "whyShortcutEasier": "Rule of 25 (14 + 11 = 25) is effortless to recall in one second.",
    "whyProHigherEv": "T14 leaves odd D11. T16 leaves cascading D8 (4 halvings), AND missing into S16 leaves 48 → S16 D16 — keeping all 3 darts on the same 16 bed!",
    "stats": {
      "pub": {
        "shortcutPct": 6.9,
        "proPct": 7.6,
        "gainPp": 0.7,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 21.5,
        "proPct": 23.5,
        "gainPp": 2,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 40,
        "proPct": 44.1,
        "gainPp": 4.1,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_68_3d",
    "score": 68,
    "dartsLeft": 3,
    "principle": "Fat-Double + Single Insurance",
    "shortcutBed": "T18",
    "shortcutRoute": "T18 → D7",
    "proBed": "T12",
    "proAccept": [
      "T12",
      "T20"
    ],
    "proRoute": "T12 → D16 (S12 → 56 → S16 D20)",
    "whyShortcutEasier": "Rule of 25 (18 + 7 = 25) requires zero extra memory.",
    "whyProHigherEv": "T18 leaves awkward odd D7. T12 leaves #1 double D16 (5 straight halvings!) AND single S12 leaves 56 → S16 D20 (guaranteed Tops shot!).",
    "stats": {
      "pub": {
        "shortcutPct": 5.1,
        "proPct": 6.1,
        "gainPp": 1,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 18.8,
        "proPct": 21.3,
        "gainPp": 2.5,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 39.6,
        "proPct": 43.7,
        "gainPp": 4.1,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_66_3d",
    "score": 66,
    "dartsLeft": 3,
    "principle": "Fat-Double + Single Insurance",
    "shortcutBed": "T16",
    "shortcutRoute": "T16 → D9",
    "proBed": "T10",
    "proAccept": [
      "T10",
      "T14"
    ],
    "proRoute": "T10 → D18 (S10 → 56 → S16 D20)",
    "whyShortcutEasier": "Rule of 25 (16 + 9 = 25) keeps 66 unified with the rest of the 60s.",
    "whyProHigherEv": "T16 leaves odd D9 (breaks on inside slip). T10 leaves crisp D18 AND single S10 leaves 56 → S16 D20 — beating T16 across both County and Pro tiers!",
    "stats": {
      "pub": {
        "shortcutPct": 6.7,
        "proPct": 6.6,
        "gainPp": -0.1,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 21.1,
        "proPct": 22.3,
        "gainPp": 1.2,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 40.1,
        "proPct": 43.8,
        "gainPp": 3.7,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_62_3d",
    "score": 62,
    "dartsLeft": 3,
    "principle": "Fat-Double + Single Insurance",
    "shortcutBed": "T12",
    "shortcutRoute": "T12 → D13",
    "proBed": "T10",
    "proAccept": [
      "T10",
      "T18",
      "T14"
    ],
    "proRoute": "T10 → D16 (or T18 → D4)",
    "whyShortcutEasier": "Rule of 25 (12 + 13 = 25) lets learners solve 62 instantly.",
    "whyProHigherEv": "T12 leaves odd D13. Switching to T10 leaves #1 double D16 (S10 → 52 → S20 D16) — or T18 leaves cascading D4 (S18 → 44 → S12 D16)!",
    "stats": {
      "pub": {
        "shortcutPct": 6.8,
        "proPct": 6.9,
        "gainPp": 0.1,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 21.1,
        "proPct": 22.4,
        "gainPp": 1.3,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 39.8,
        "proPct": 43.8,
        "gainPp": 4,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_67_3d",
    "score": 67,
    "dartsLeft": 3,
    "principle": "Fat-Double + Single Insurance",
    "shortcutBed": "T17",
    "shortcutRoute": "T17 → D8",
    "proBed": "T9",
    "proAccept": [
      "T9",
      "T17"
    ],
    "proRoute": "T9 → D20 (S9 → 58 → S18 D20)",
    "whyShortcutEasier": "Rule of 25 (17 + 8 = 25) already leaves a clean cascading D8.",
    "whyProHigherEv": "T9 leaves Tops (D20) AND its single/neighbour misses (S9→58, S14→53, S12→55) ALL leave clean 1-single setups to Tops/D16 — giving higher EV for Pub & County dispersion!",
    "stats": {
      "pub": {
        "shortcutPct": 5.2,
        "proPct": 6.7,
        "gainPp": 1.5,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 20.1,
        "proPct": 22.5,
        "gainPp": 2.4,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 43.2,
        "proPct": 43.8,
        "gainPp": 0.6,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_75_3d",
    "score": 75,
    "dartsLeft": 3,
    "principle": "Fat-Double + Single Insurance",
    "shortcutBed": "T15",
    "shortcutRoute": "T15 → D15",
    "proBed": "T17",
    "proAccept": [
      "T17"
    ],
    "proRoute": "T17 → D12 (S17 → 58 → S18 D20)",
    "whyShortcutEasier": "All the 15s (15 + 15 = 30) is the easiest Rule-of-30 anchor to remember.",
    "whyProHigherEv": "T15 leaves odd D15 (breaks to 15 on inside miss). With 3 darts, T17 leaves cascading D12 (24 → 12 → 6) while single S17 still leaves 58 → S18 D20!",
    "stats": {
      "pub": {
        "shortcutPct": 4.4,
        "proPct": 4.6,
        "gainPp": 0.2,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 18.1,
        "proPct": 18.9,
        "gainPp": 0.8,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 39.4,
        "proPct": 42.8,
        "gainPp": 3.4,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_80_2d",
    "score": 80,
    "dartsLeft": 2,
    "principle": "Double-Double 1.61× Area Edge",
    "shortcutBed": "T20",
    "shortcutRoute": "T20 → D10",
    "proBed": "D20",
    "proAccept": [
      "D20"
    ],
    "proRoute": "D20 → D20 (Tops-Tops!)",
    "whyShortcutEasier": "Zero-ending shortcut (T20 D10) works identically with 2 or 3 darts.",
    "whyProHigherEv": "A Double bed is 1.61× bigger in area than a Treble bed (166 mm vs 103 mm radius)! With 2 darts left, a single miss off T20 is dead anyway — so D20 → D20 gives a 61% wider Dart-1 target AND leaves Tops!",
    "stats": {
      "pub": {
        "shortcutPct": 0.7,
        "proPct": 1.1,
        "gainPp": 0.4,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 3.7,
        "proPct": 5,
        "gainPp": 1.3,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 12.2,
        "proPct": 13.2,
        "gainPp": 1,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_76_2d",
    "score": 76,
    "dartsLeft": 2,
    "principle": "Double-Double 1.61× Area Edge",
    "shortcutBed": "T16",
    "shortcutRoute": "T16 → D14",
    "proBed": "D20",
    "proAccept": [
      "D20",
      "D18"
    ],
    "proRoute": "D20 → D18 (or D18 → D20)",
    "whyShortcutEasier": "Rule of 30 (16 + 14 = 30) works smoothly for 3 darts and 2 darts alike.",
    "whyProHigherEv": "With 2 darts left, S16 (60) is dead on 1 dart anyway — going D20 → D18 (or D18 → D20) uses two 61%-larger double beds instead of a narrow treble!",
    "stats": {
      "pub": {
        "shortcutPct": 0.6,
        "proPct": 1,
        "gainPp": 0.4,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 3.5,
        "proPct": 4.7,
        "gainPp": 1.2,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 12.2,
        "proPct": 13.2,
        "gainPp": 1,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_72_2d",
    "score": 72,
    "dartsLeft": 2,
    "principle": "Double-Double 1.61× Area Edge",
    "shortcutBed": "T12",
    "shortcutRoute": "T12 → D18",
    "proBed": "D16",
    "proAccept": [
      "D16",
      "D18",
      "D20"
    ],
    "proRoute": "D16 → D20 (or D18 → D18)",
    "whyShortcutEasier": "Rule of 30 (12 + 18 = 30) is a clean 1-second recall.",
    "whyProHigherEv": "With 2 darts left, a single miss is already dead — so D16 → D20 (or D18 → D18) exploits the 1.61× wider double ring and lands straight on Tops or D18!",
    "stats": {
      "pub": {
        "shortcutPct": 0.7,
        "proPct": 1,
        "gainPp": 0.3,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 3.5,
        "proPct": 4.7,
        "gainPp": 1.2,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 12.4,
        "proPct": 13.2,
        "gainPp": 0.8,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_95_2d",
    "score": 95,
    "dartsLeft": 2,
    "principle": "2-Dart vs 3-Dart Split",
    "shortcutBed": "T15",
    "shortcutRoute": "T15 → BULL",
    "proBed": "T19",
    "proAccept": [
      "T19"
    ],
    "proRoute": "T19 → D19",
    "whyShortcutEasier": "95 groups visually with the 90–95 Bull-finish cluster.",
    "whyProHigherEv": "With 2 darts left, T19 → D19 MORE THAN DOUBLES County checkout rate (and +3.7 pp Pro) over T15 → BULL because D19 is far wider than the 6.35 mm Inner Bull!",
    "stats": {
      "pub": {
        "shortcutPct": 0.2,
        "proPct": 0.6,
        "gainPp": 0.4,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 1.7,
        "proPct": 3.5,
        "gainPp": 1.8,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 8.5,
        "proPct": 12.2,
        "gainPp": 3.7,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_95_3d",
    "score": 95,
    "dartsLeft": 3,
    "principle": "2-Dart vs 3-Dart Split",
    "shortcutBed": "T15",
    "shortcutRoute": "T15 → BULL (S15 → 80)",
    "proBed": "BULL",
    "proAccept": [
      "BULL",
      "T19"
    ],
    "proRoute": "BULL → S13 D16 (25 → 70 → T10 D20)",
    "whyShortcutEasier": "Opening T15 keeps 95 in the easy 90–95 Bull cluster without switching openers.",
    "whyProHigherEv": "With 3 darts left at Tour-Pro accuracy (82% Bull+25), BULL jumps +5.7 pp over T15: hitting 50 leaves 45 (guaranteed dart at D16!) and 25 leaves 70 (T10 D20 still live)!",
    "stats": {
      "pub": {
        "shortcutPct": 1.3,
        "proPct": 1.1,
        "gainPp": -0.2,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 7.2,
        "proPct": 7.6,
        "gainPp": 0.4,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 21,
        "proPct": 26.7,
        "gainPp": 5.7,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_132_3d",
    "score": 132,
    "dartsLeft": 3,
    "principle": "Pro 2-Way Bull Ton-Plus",
    "shortcutBed": "T20",
    "shortcutRoute": "T20 → T16 → D12",
    "proBed": "BULL",
    "proAccept": [
      "BULL"
    ],
    "proRoute": "BULL → BULL → D16 (25 → 107 → T19 BULL)",
    "whyShortcutEasier": "Rule of 40 (32 + 40 = 72) solves 132 with zero special cases.",
    "whyProHigherEv": "At Pro accuracy, BULL → BULL → D16 nearly DOUBLES checkout probability (8.0% vs 4.5%) because BOTH 50 (82) and 25 (107 → T19 BULL) keep the 3-dart checkout alive!",
    "stats": {
      "pub": {
        "shortcutPct": 0.1,
        "proPct": 0.1,
        "gainPp": 0,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 0.8,
        "proPct": 1.1,
        "gainPp": 0.3,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 4.5,
        "proPct": 8,
        "gainPp": 3.5,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_135_3d",
    "score": 135,
    "dartsLeft": 3,
    "principle": "Pro 2-Way Bull Ton-Plus",
    "shortcutBed": "T20",
    "shortcutRoute": "T20 → T15 → D15",
    "proBed": "BULL",
    "proAccept": [
      "BULL"
    ],
    "proRoute": "BULL → T15 → D20 (25 → 110 → T20 BULL)",
    "whyShortcutEasier": "Rule of 40 (35 + 40 = 75) bridges straight into All the 15s.",
    "whyProHigherEv": "Opening BULL keeps BOTH 50 (85 → T15 D20) and 25 (110 → T20 BULL) live on Dart 2, lifting Pro checkout % from 4.9% → 8.0% (+3.1 pp)!",
    "stats": {
      "pub": {
        "shortcutPct": 0.1,
        "proPct": 0.1,
        "gainPp": 0,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 0.7,
        "proPct": 1.1,
        "gainPp": 0.4,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 4.9,
        "proPct": 8,
        "gainPp": 3.1,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_125_3d",
    "score": 125,
    "dartsLeft": 3,
    "principle": "Pro 2-Way Bull Ton-Plus",
    "shortcutBed": "T20",
    "shortcutRoute": "T20 → T15 → D10",
    "proBed": "BULL",
    "proAccept": [
      "BULL",
      "25"
    ],
    "proRoute": "25/BULL → T20 → D20 (or T15 D15)",
    "whyShortcutEasier": "Rule of 40 (25 + 40 = 65) bridges directly into the 60s.",
    "whyProHigherEv": "Aiming 25/BULL keeps BOTH 25 (100 → T20 D20) and 50 (75 → T17 D12) alive on an 82% Pro hit zone — lifting Pro checkout % from 9.4% → 10.9% (+1.5 pp)!",
    "stats": {
      "pub": {
        "shortcutPct": 0.2,
        "proPct": 0.2,
        "gainPp": 0,
        "metric": "thisVisitOut"
      },
      "county": {
        "shortcutPct": 1.7,
        "proPct": 2,
        "gainPp": 0.3,
        "metric": "thisVisitOut"
      },
      "pro": {
        "shortcutPct": 9.4,
        "proPct": 10.9,
        "gainPp": 1.5,
        "metric": "thisVisitOut"
      }
    }
  },
  {
    "id": "ev_188_1d",
    "score": 188,
    "dartsLeft": 1,
    "principle": "Zero-Bogey Aggressive Treble Cover",
    "shortcutBed": "S18",
    "shortcutRoute": "S18 → 170 (Big Fish)",
    "proBed": "T18",
    "proAccept": [
      "T18",
      "S18"
    ],
    "proRoute": "T18 → 134 (S18 miss still leaves 170!)",
    "whyShortcutEasier": "Teen Cover S18 guarantees 170 and dodges bogey 168 (S20) & 163 (25).",
    "whyProHigherEv": "Aiming T18 gives a free shot at leaving 134 (much easier 3-dart finish than 170!) while missing into S18 STILL lands safely on 170 — zero bogey risk either way!",
    "stats": {
      "pub": {
        "shortcutPct": 0,
        "proPct": 0,
        "gainPp": 0,
        "metric": "nextVisitOut"
      },
      "county": {
        "shortcutPct": 0.3,
        "proPct": 0.3,
        "gainPp": 0,
        "metric": "nextVisitOut"
      },
      "pro": {
        "shortcutPct": 2.9,
        "proPct": 3.3,
        "gainPp": 0.4,
        "metric": "nextVisitOut"
      }
    }
  }
];

const UPGRADE_BY_KEY = new Map(PRO_EV_UPGRADES.map(u => [`${u.score}_${u.dartsLeft}`, u]));

export const PRO_MDP_TABLES = {"pub":{"calibration":{"t20Avg3":46.7,"t20HitPct":7.4,"d16HitPct":9.8,"bullHitPct":2.6,"bullOr25Pct":18.3},"byScore":{"2":{"p":[8.9,13.1,15],"a":["D1","D1","D1"],"v":6.67,"s1":null,"s1p":null},"3":{"p":[0,4.4,6.8],"a":["BULL","S1","S1"],"v":9.15,"s1":null,"s1p":null},"4":{"p":[9.8,16.7,21.1],"a":["D2","D2","D2"],"v":5.5,"s1":null,"s1p":null},"5":{"p":[0,5.1,9.3],"a":["BULL","S1","S1"],"v":7.29,"s1":null,"s1p":null},"6":{"p":[10.2,14.9,18.3],"a":["D3","D3","D3"],"v":6.09,"s1":null,"s1p":null},"7":{"p":[0,5.4,8.8],"a":["BULL","S1","S3"],"v":7.41,"s1":null,"s1p":null},"8":{"p":[9.8,17,22.2],"a":["D4","D4","D4"],"v":5.26,"s1":null,"s1p":null},"9":{"p":[0,5.2,9.6],"a":["BULL","S1","S1"],"v":6.69,"s1":null,"s1p":null},"10":{"p":[8.9,13.1,16.4],"a":["D5","D5","D5"],"v":6.05,"s1":null,"s1p":null},"11":{"p":[0,5.2,9.5],"a":["BULL","S5","S3"],"v":6.68,"s1":null,"s1p":null},"12":{"p":[10.2,18.3,23.5],"a":["D6","D6","D6"],"v":5.21,"s1":null,"s1p":null},"13":{"p":[0,5.4,10.2],"a":["BULL","S1","S1"],"v":6.78,"s1":null,"s1p":null},"14":{"p":[9.8,14.3,17.8],"a":["D7","D7","D7"],"v":5.87,"s1":null,"s1p":null},"15":{"p":[0,5.4,10.3],"a":["BULL","S3","S3"],"v":6.79,"s1":null,"s1p":null},"16":{"p":[8.9,15.8,21.3],"a":["D8","D8","D8"],"v":5.22,"s1":null,"s1p":null},"17":{"p":[0,5.4,11],"a":["BULL","S5","S5"],"v":6.48,"s1":null,"s1p":null},"18":{"p":[9.8,15.5,20.3],"a":["D9","D9","D9"],"v":5.51,"s1":null,"s1p":null},"19":{"p":[0,6.4,11],"a":["BULL","T3","S3"],"v":6.28,"s1":null,"s1p":null},"20":{"p":[8.9,16.3,21.7],"a":["D10","D10","D10"],"v":5.54,"s1":null,"s1p":null},"21":{"p":[0,8.7,14.2],"a":["BULL","T3","T3"],"v":6.23,"s1":null,"s1p":null},"22":{"p":[10.2,16.4,21.4],"a":["D11","D11","D11"],"v":5.35,"s1":null,"s1p":null},"23":{"p":[0,8.6,14.7],"a":["BULL","T3","T3"],"v":6.07,"s1":null,"s1p":null},"24":{"p":[9.8,17.5,24.2],"a":["D12","D12","D12"],"v":5.13,"s1":null,"s1p":null},"25":{"p":[0,9.1,14.9],"a":["BULL","T3","T3"],"v":6,"s1":null,"s1p":null},"26":{"p":[8.9,14.7,19.9],"a":["D13","D13","D13"],"v":5.54,"s1":null,"s1p":null},"27":{"p":[0,8.7,15.2],"a":["BULL","T3","T19"],"v":5.82,"s1":null,"s1p":null},"28":{"p":[8.9,16.2,21.7],"a":["D14","D14","D14"],"v":5.48,"s1":null,"s1p":null},"29":{"p":[0,8.4,14.1],"a":["BULL","T3","T3"],"v":6.01,"s1":null,"s1p":null},"30":{"p":[9.8,15.7,21],"a":["D15","D15","D15"],"v":5.44,"s1":null,"s1p":null},"31":{"p":[0,8.8,15.7],"a":["BULL","T19","T19"],"v":5.89,"s1":null,"s1p":null},"32":{"p":[9.8,17.7,24.5],"a":["D16","D16","D16"],"v":5,"s1":null,"s1p":null},"33":{"p":[0,8.7,14.4],"a":["BULL","T3","T3"],"v":5.84,"s1":null,"s1p":null},"34":{"p":[8.9,14.1,19.3],"a":["D17","D17","D17"],"v":5.46,"s1":null,"s1p":null},"35":{"p":[0,8.6,15.3],"a":["BULL","T3","T3"],"v":5.64,"s1":null,"s1p":null},"36":{"p":[9.8,17.9,24.5],"a":["D18","D18","D18"],"v":5.15,"s1":null,"s1p":null},"37":{"p":[0,8.5,14],"a":["BULL","T19","T3"],"v":5.8,"s1":null,"s1p":null},"38":{"p":[8.9,13.5,18.7],"a":["D19","D19","D19"],"v":5.51,"s1":null,"s1p":null},"39":{"p":[0,8.8,15.7],"a":["BULL","T3","T3"],"v":5.75,"s1":null,"s1p":null},"40":{"p":[10.2,17.7,24.5],"a":["D20","D20","D20"],"v":5.21,"s1":null,"s1p":null},"41":{"p":[0,8.6,14.2],"a":["BULL","T19","T3"],"v":5.76,"s1":"T3","s1p":20.4},"42":{"p":[0,7.4,15.3],"a":["BULL","S10","S10"],"v":5.59,"s1":"T10","s1p":22},"43":{"p":[0,8.8,15.9],"a":["BULL","T3","T19"],"v":5.67,"s1":"T19","s1p":23.1},"44":{"p":[0,7.4,14.9],"a":["BULL","S4","S8"],"v":5.67,"s1":"S4","s1p":21.3},"45":{"p":[0,6.3,13.3],"a":["BULL","T19","S9"],"v":5.73,"s1":"S9","s1p":19.7},"46":{"p":[0,7.4,15.1],"a":["BULL","S6","S10"],"v":5.68,"s1":"S10","s1p":21.8},"47":{"p":[0,6.8,14.1],"a":["BULL","S7","S7"],"v":5.73,"s1":"S7","s1p":20.8},"48":{"p":[0,7.5,15.1],"a":["BULL","S8","S8"],"v":5.6,"s1":"S8","s1p":21.7},"49":{"p":[0,5.5,13.1],"a":["BULL","S9","S9"],"v":5.72,"s1":"S9","s1p":19.6},"50":{"p":[3.1,6.3,13.8],"a":["25","S10","S14"],"v":5.7,"s1":"S10","s1p":20.2},"51":{"p":[0,5.4,13],"a":["BULL","S11","S11"],"v":5.7,"s1":"S11","s1p":19.6},"52":{"p":[0,6,13.4],"a":["BULL","S12","S12"],"v":5.71,"s1":"S12","s1p":20.2},"53":{"p":[0,5.8,12.3],"a":["BULL","T17","S13"],"v":5.79,"s1":"S13","s1p":19.1},"54":{"p":[0,6,13.3],"a":["BULL","S14","S14"],"v":5.77,"s1":"S14","s1p":20.1},"55":{"p":[0,5.5,12.3],"a":["BULL","S15","S15"],"v":5.79,"s1":"S19","s1p":19.1},"56":{"p":[0,6.1,13.1],"a":["BULL","S16","S16"],"v":5.73,"s1":"S16","s1p":20.2},"57":{"p":[0,5.4,12.1],"a":["BULL","S17","S17"],"v":5.83,"s1":"S17","s1p":18.8},"58":{"p":[0,5.9,12.6],"a":["BULL","S18","S18"],"v":5.81,"s1":"S18","s1p":19.3},"59":{"p":[0,5.5,12.2],"a":["BULL","S19","S19"],"v":5.82,"s1":"S19","s1p":18.9},"60":{"p":[0,5.5,11.9],"a":["BULL","S20","S20"],"v":5.85,"s1":"S20","s1p":18.7},"61":{"p":[0,2,8.2],"a":["BULL","T11","25"],"v":5.98,"s1":"BULL","s1p":15.1},"62":{"p":[0,2.2,7.4],"a":["BULL","S12","S19"],"v":6,"s1":"T14","s1p":14.5},"63":{"p":[0,2,7.2],"a":["BULL","T13","T19"],"v":6.04,"s1":"T19","s1p":14.1},"64":{"p":[0,2.2,7.6],"a":["BULL","S14","T16"],"v":5.97,"s1":"T16","s1p":14.7},"65":{"p":[0,1.9,7.2],"a":["BULL","T15","BULL"],"v":6.04,"s1":"BULL","s1p":13.9},"66":{"p":[0,2.2,6.7],"a":["BULL","S16","T14"],"v":6.04,"s1":"T14","s1p":13.7},"67":{"p":[0,2,6.7],"a":["BULL","T17","T9"],"v":6.07,"s1":"T9","s1p":13.4},"68":{"p":[0,2.2,6.5],"a":["BULL","S18","T14"],"v":6.08,"s1":"T14","s1p":13.4},"69":{"p":[0,2.1,6.1],"a":["BULL","T19","T14"],"v":6.11,"s1":"T14","s1p":12.8},"70":{"p":[0,2.1,5.9],"a":["BULL","S20","T14"],"v":6.12,"s1":"T14","s1p":12.6},"71":{"p":[0,0.8,5.4],"a":["BULL","T19","T11"],"v":6.19,"s1":"T11","s1p":11.6},"72":{"p":[0,1,5.3],"a":["BULL","D16","S16"],"v":6.14,"s1":"S16","s1p":11.6},"73":{"p":[0,0.8,5.1],"a":["BULL","T11","T19"],"v":6.2,"s1":"T19","s1p":10.9},"74":{"p":[0,0.9,4.9],"a":["BULL","D20","T14"],"v":6.21,"s1":"T14","s1p":10.8},"75":{"p":[0,0.7,4.9],"a":["BULL","T17","T19"],"v":6.22,"s1":"T19","s1p":10.6},"76":{"p":[0,1,4.8],"a":["BULL","D18","T16"],"v":6.23,"s1":"S20","s1p":10.4},"77":{"p":[0,0.7,4.7],"a":["BULL","T15","T19"],"v":6.29,"s1":"T19","s1p":10.1},"78":{"p":[0,0.9,4.3],"a":["BULL","D20","T20"],"v":6.3,"s1":"S19","s1p":9.8},"79":{"p":[0,0.7,4.3],"a":["BULL","T19","T19"],"v":6.31,"s1":"T19","s1p":9.5},"80":{"p":[0,1.1,4.2],"a":["BULL","D20","S20"],"v":6.32,"s1":"S20","s1p":9.4},"81":{"p":[0,0.7,2.9],"a":["BULL","T17","T19"],"v":6.39,"s1":"T19","s1p":7.6},"82":{"p":[0,0.8,2.9],"a":["BULL","T20","T14"],"v":6.39,"s1":"T14","s1p":7.6},"83":{"p":[0,0.7,2.7],"a":["BULL","T17","T17"],"v":6.42,"s1":"T19","s1p":7.2},"84":{"p":[0,0.7,2.8],"a":["BULL","T20","T16"],"v":6.42,"s1":"T16","s1p":7.3},"85":{"p":[0,0.7,2.7],"a":["BULL","T15","T15"],"v":6.48,"s1":"T19","s1p":6.5},"86":{"p":[0,0.7,2.6],"a":["BULL","T18","T18"],"v":6.47,"s1":"T16","s1p":6.3},"87":{"p":[0,0.7,2.6],"a":["BULL","T17","T19"],"v":6.51,"s1":"T19","s1p":6.3},"88":{"p":[0,0.7,2.6],"a":["BULL","T16","T20"],"v":6.49,"s1":"T16","s1p":6.1},"89":{"p":[0,0.7,2.6],"a":["BULL","T19","T19"],"v":6.51,"s1":"T19","s1p":6},"90":{"p":[0,0.8,2.5],"a":["BULL","T20","T20"],"v":6.55,"s1":"T20","s1p":5.7},"91":{"p":[0,0.7,2],"a":["BULL","T17","T17"],"v":6.56,"s1":"T17","s1p":5.3},"92":{"p":[0,0.7,2.2],"a":["BULL","T20","T20"],"v":6.57,"s1":"T20","s1p":5.5},"93":{"p":[0,0.7,2],"a":["BULL","T19","T19"],"v":6.59,"s1":"T19","s1p":5.3},"94":{"p":[0,0.7,2.1],"a":["BULL","T18","T18"],"v":6.64,"s1":"T18","s1p":5},"95":{"p":[0,0.6,1.8],"a":["BULL","T19","T19"],"v":6.64,"s1":"T19","s1p":4.8},"96":{"p":[0,0.7,2.1],"a":["BULL","T20","T20"],"v":6.65,"s1":"T20","s1p":5},"97":{"p":[0,0.7,2],"a":["BULL","T19","T19"],"v":6.67,"s1":"T19","s1p":4.9},"98":{"p":[0,0.7,1.8],"a":["BULL","T20","T20"],"v":6.72,"s1":"T20","s1p":4.4},"99":{"p":[0,0,1.4],"a":["BULL","BULL","T19"],"v":6.71,"s1":"T19","s1p":4.1},"100":{"p":[0,0.8,2],"a":["BULL","T20","T20"],"v":6.72,"s1":"T20","s1p":4.6},"101":{"p":[0,0.2,1.3],"a":["BULL","T17","T20"],"v":6.78,"s1":"T19","s1p":3.4},"102":{"p":[0,0,1.1],"a":["BULL","BULL","T20"],"v":6.79,"s1":"T20","s1p":3.3},"103":{"p":[0,0,1.2],"a":["BULL","BULL","T19"],"v":6.81,"s1":"T19","s1p":3.4},"104":{"p":[0,0.2,1.1],"a":["BULL","T18","T16"],"v":6.82,"s1":"T16","s1p":3.2},"105":{"p":[0,0,1],"a":["BULL","BULL","T19"],"v":6.86,"s1":"T19","s1p":3.1},"106":{"p":[0,0,1],"a":["BULL","BULL","T20"],"v":6.88,"s1":"T20","s1p":3},"107":{"p":[0,0.2,1],"a":["BULL","T19","T7"],"v":6.88,"s1":"T19","s1p":3},"108":{"p":[0,0,1],"a":["BULL","BULL","T16"],"v":6.91,"s1":"T20","s1p":2.9},"109":{"p":[0,0,0.8],"a":["BULL","BULL","T17"],"v":6.94,"s1":"T20","s1p":2.7},"110":{"p":[0,0.2,0.9],"a":["BULL","T20","T20"],"v":6.96,"s1":"T20","s1p":2.7},"111":{"p":[0,0,0.8],"a":["BULL","BULL","T19"],"v":6.97,"s1":"T19","s1p":2.5},"112":{"p":[0,0,0.9],"a":["BULL","BULL","T20"],"v":6.99,"s1":"T20","s1p":2.5},"113":{"p":[0,0,0.8],"a":["BULL","BULL","T19"],"v":7.02,"s1":"T19","s1p":2.4},"114":{"p":[0,0,0.8],"a":["BULL","BULL","T20"],"v":7.04,"s1":"T20","s1p":2.4},"115":{"p":[0,0,0.8],"a":["BULL","BULL","T19"],"v":7.05,"s1":"T19","s1p":2.3},"116":{"p":[0,0,0.8],"a":["BULL","BULL","T20"],"v":7.07,"s1":"T20","s1p":2.4},"117":{"p":[0,0,0.8],"a":["BULL","BULL","T19"],"v":7.1,"s1":"T20","s1p":2.2},"118":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":7.12,"s1":"T20","s1p":2.2},"119":{"p":[0,0,0.5],"a":["BULL","BULL","T19"],"v":7.14,"s1":"T20","s1p":1.9},"120":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":7.16,"s1":"T20","s1p":2.1},"121":{"p":[0,0,0.2],"a":["BULL","BULL","T17"],"v":7.19,"s1":"T20","s1p":1.6},"122":{"p":[0,0,0.3],"a":["BULL","BULL","T18"],"v":7.21,"s1":"T19","s1p":1.4},"123":{"p":[0,0,0.3],"a":["BULL","BULL","T19"],"v":7.23,"s1":"T20","s1p":1.4},"124":{"p":[0,0,0.3],"a":["BULL","BULL","T20"],"v":7.25,"s1":"T20","s1p":1.3},"125":{"p":[0,0,0.2],"a":["BULL","BULL","T15"],"v":7.27,"s1":"T20","s1p":1.3},"126":{"p":[0,0,0.2],"a":["BULL","BULL","T19"],"v":7.29,"s1":"T19","s1p":1.1},"127":{"p":[0,0,0.2],"a":["BULL","BULL","T20"],"v":7.31,"s1":"T19","s1p":1.1},"128":{"p":[0,0,0.2],"a":["BULL","BULL","T20"],"v":7.34,"s1":"T20","s1p":1.1},"129":{"p":[0,0,0.2],"a":["BULL","BULL","T19"],"v":7.35,"s1":"T20","s1p":1},"130":{"p":[0,0,0.3],"a":["BULL","BULL","T20"],"v":7.37,"s1":"T20","s1p":1},"131":{"p":[0,0,0.1],"a":["BULL","BULL","T17"],"v":7.39,"s1":"T20","s1p":0.9},"132":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.42,"s1":"T20","s1p":0.9},"133":{"p":[0,0,0.1],"a":["BULL","BULL","T11"],"v":7.43,"s1":"T20","s1p":0.9},"134":{"p":[0,0,0.1],"a":["BULL","BULL","T18"],"v":7.45,"s1":"T20","s1p":0.8},"135":{"p":[0,0,0.1],"a":["BULL","BULL","T19"],"v":7.48,"s1":"T20","s1p":0.8},"136":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.5,"s1":"T20","s1p":0.8},"137":{"p":[0,0,0.1],"a":["BULL","BULL","T19"],"v":7.52,"s1":"T20","s1p":0.7},"138":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.54,"s1":"T20","s1p":0.7},"139":{"p":[0,0,0.1],"a":["BULL","BULL","T19"],"v":7.56,"s1":"T19","s1p":0.6},"140":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.58,"s1":"T20","s1p":0.7},"141":{"p":[0,0,0.1],"a":["BULL","BULL","T17"],"v":7.6,"s1":"T19","s1p":0.4},"142":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.62,"s1":"T20","s1p":0.4},"143":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.65,"s1":"T20","s1p":0.4},"144":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.67,"s1":"T20","s1p":0.4},"145":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.68,"s1":"T19","s1p":0.3},"146":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.71,"s1":"T20","s1p":0.3},"147":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.73,"s1":"T20","s1p":0.3},"148":{"p":[0,0,0.1],"a":["BULL","BULL","T19"],"v":7.75,"s1":"T20","s1p":0.3},"149":{"p":[0,0,0.1],"a":["BULL","BULL","T19"],"v":7.77,"s1":"T20","s1p":0.3},"150":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.79,"s1":"T20","s1p":0.3},"151":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.81,"s1":"T20","s1p":0.2},"152":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.83,"s1":"T20","s1p":0.2},"153":{"p":[0,0,0],"a":["BULL","BULL","T20"],"v":7.85,"s1":"T20","s1p":0.2},"154":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.87,"s1":"T20","s1p":0.2},"155":{"p":[0,0,0],"a":["BULL","BULL","T19"],"v":7.9,"s1":"T20","s1p":0.2},"156":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.91,"s1":"T20","s1p":0.2},"157":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":7.94,"s1":"T20","s1p":0.2},"158":{"p":[0,0,0],"a":["BULL","BULL","T20"],"v":7.96,"s1":"T20","s1p":0.2},"159":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":7.98,"s1":"T20","s1p":0.2},"160":{"p":[0,0,0.1],"a":["BULL","BULL","T20"],"v":8,"s1":"T20","s1p":0.2},"161":{"p":[0,0,0],"a":["BULL","BULL","T17"],"v":8.02,"s1":"T20","s1p":0.2},"162":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":8.04,"s1":"T20","s1p":0.1},"163":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":8.06,"s1":"T20","s1p":0.1},"164":{"p":[0,0,0],"a":["BULL","BULL","T18"],"v":8.08,"s1":"T19","s1p":0.1},"165":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":8.11,"s1":"T20","s1p":0.1},"166":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":8.13,"s1":"T20","s1p":0.1},"167":{"p":[0,0,0],"a":["BULL","BULL","T20"],"v":8.15,"s1":"T20","s1p":0.1},"168":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":8.17,"s1":"T20","s1p":0.1},"169":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":8.19,"s1":"T20","s1p":0.1},"170":{"p":[0,0,0],"a":["BULL","BULL","T20"],"v":8.21,"s1":"T20","s1p":0.1},"171":{"p":[0,0,0],"a":[null,null,null],"v":8.23,"s1":"T20","s1p":0.1},"172":{"p":[0,0,0],"a":[null,null,null],"v":8.25,"s1":"T20","s1p":0.1},"173":{"p":[0,0,0],"a":[null,null,null],"v":8.27,"s1":"T20","s1p":0.1},"174":{"p":[0,0,0],"a":[null,null,null],"v":8.29,"s1":"T20","s1p":0.1},"175":{"p":[0,0,0],"a":[null,null,null],"v":8.31,"s1":"T20","s1p":0.1},"176":{"p":[0,0,0],"a":[null,null,null],"v":8.33,"s1":"T20","s1p":0.1},"177":{"p":[0,0,0],"a":[null,null,null],"v":8.36,"s1":"T19","s1p":0.1},"178":{"p":[0,0,0],"a":[null,null,null],"v":8.38,"s1":"T20","s1p":0.1},"179":{"p":[0,0,0],"a":[null,null,null],"v":8.4,"s1":"T19","s1p":0},"180":{"p":[0,0,0],"a":[null,null,null],"v":8.42,"s1":"T20","s1p":0.1},"181":{"p":[0,0,0],"a":[null,null,null],"v":8.44,"s1":"T20","s1p":0},"182":{"p":[0,0,0],"a":[null,null,null],"v":8.46,"s1":"T20","s1p":0},"183":{"p":[0,0,0],"a":[null,null,null],"v":8.48,"s1":"T19","s1p":0},"184":{"p":[0,0,0],"a":[null,null,null],"v":8.5,"s1":"T20","s1p":0},"185":{"p":[0,0,0],"a":[null,null,null],"v":8.53,"s1":"T20","s1p":0},"186":{"p":[0,0,0],"a":[null,null,null],"v":8.54,"s1":"T19","s1p":0},"187":{"p":[0,0,0],"a":[null,null,null],"v":8.56,"s1":"T20","s1p":0},"188":{"p":[0,0,0],"a":[null,null,null],"v":8.59,"s1":"T20","s1p":0},"189":{"p":[0,0,0],"a":[null,null,null],"v":8.61,"s1":"T19","s1p":0}}},"county":{"calibration":{"t20Avg3":70,"t20HitPct":18,"d16HitPct":20.9,"bullHitPct":10.3,"bullOr25Pct":47.7},"byScore":{"2":{"p":[20.8,29.2,32.6],"a":["D1","D1","D1"],"v":3.07,"s1":null,"s1p":null},"3":{"p":[0,17.2,24.3],"a":["BULL","S1","S1"],"v":3.74,"s1":null,"s1p":null},"4":{"p":[20.9,36.6,45.8],"a":["D2","D2","D2"],"v":2.42,"s1":null,"s1p":null},"5":{"p":[0,17.6,31.1],"a":["BULL","S1","S1"],"v":3.01,"s1":null,"s1p":null},"6":{"p":[22.5,31.4,40.7],"a":["D3","D3","D3"],"v":2.7,"s1":null,"s1p":null},"7":{"p":[0,18.8,30.4],"a":["BULL","S1","S3"],"v":3.03,"s1":null,"s1p":null},"8":{"p":[20.9,36.6,48.3],"a":["D4","D4","D4"],"v":2.32,"s1":null,"s1p":null},"9":{"p":[0,18.6,31.2],"a":["BULL","S3","S1"],"v":2.8,"s1":null,"s1p":null},"10":{"p":[20.8,29.2,38.7],"a":["D5","D5","D5"],"v":2.63,"s1":null,"s1p":null},"11":{"p":[0,18.6,31.2],"a":["BULL","S5","S3"],"v":2.8,"s1":null,"s1p":null},"12":{"p":[22.5,39.2,49],"a":["D6","D6","D6"],"v":2.38,"s1":null,"s1p":null},"13":{"p":[0,18.8,33.3],"a":["BULL","S1","S1"],"v":2.82,"s1":null,"s1p":null},"14":{"p":[20.9,29.4,39.3],"a":["D7","D7","D7"],"v":2.63,"s1":null,"s1p":null},"15":{"p":[0,18.9,33.4],"a":["BULL","S3","S3"],"v":2.83,"s1":null,"s1p":null},"16":{"p":[20.8,36.4,48.5],"a":["D8","D8","D8"],"v":2.23,"s1":null,"s1p":null},"17":{"p":[0,18.8,34.4],"a":["BULL","S5","S5"],"v":2.67,"s1":null,"s1p":null},"18":{"p":[20.9,30,40.4],"a":["D9","D9","D9"],"v":2.48,"s1":null,"s1p":null},"19":{"p":[0,18.9,33.9],"a":["BULL","S3","S7"],"v":2.62,"s1":null,"s1p":null},"20":{"p":[20.8,36.8,46.7],"a":["D10","D10","D10"],"v":2.38,"s1":null,"s1p":null},"21":{"p":[0,20.3,35.2],"a":["BULL","S3","S9"],"v":2.63,"s1":null,"s1p":null},"22":{"p":[22.5,32.1,42.6],"a":["D11","D11","D11"],"v":2.4,"s1":null,"s1p":null},"23":{"p":[0,20.3,35.7],"a":["BULL","S3","S3"],"v":2.58,"s1":null,"s1p":null},"24":{"p":[20.9,37.4,50.5],"a":["D12","D12","D12"],"v":2.25,"s1":null,"s1p":null},"25":{"p":[0,21.7,35.2],"a":["BULL","S3","S13"],"v":2.6,"s1":null,"s1p":null},"26":{"p":[20.8,30.1,40.9],"a":["D13","D13","D13"],"v":2.46,"s1":null,"s1p":null},"27":{"p":[0,20.3,36.1],"a":["BULL","S3","S3"],"v":2.56,"s1":null,"s1p":null},"28":{"p":[20.8,36.7,46.8],"a":["D14","D14","D14"],"v":2.38,"s1":null,"s1p":null},"29":{"p":[0,20.3,35.9],"a":["BULL","S3","S17"],"v":2.58,"s1":null,"s1p":null},"30":{"p":[20.9,30.3,41.1],"a":["D15","D15","D15"],"v":2.45,"s1":null,"s1p":null},"31":{"p":[0,21.3,37.4],"a":["BULL","S19","S19"],"v":2.58,"s1":null,"s1p":null},"32":{"p":[20.9,37.2,49.8],"a":["D16","D16","D16"],"v":2.14,"s1":null,"s1p":null},"33":{"p":[0,20.3,34.4],"a":["BULL","S3","S9"],"v":2.51,"s1":null,"s1p":null},"34":{"p":[20.8,29.8,40.6],"a":["D17","D17","D17"],"v":2.41,"s1":null,"s1p":null},"35":{"p":[0,20.3,35.9],"a":["BULL","S3","S3"],"v":2.46,"s1":null,"s1p":null},"36":{"p":[20.9,37.2,47.6],"a":["D18","D18","D18"],"v":2.29,"s1":null,"s1p":null},"37":{"p":[0,20.2,34.3],"a":["BULL","S3","S5"],"v":2.5,"s1":null,"s1p":null},"38":{"p":[20.8,29.5,40.3],"a":["D19","D19","D19"],"v":2.41,"s1":null,"s1p":null},"39":{"p":[0,20.4,36.2],"a":["BULL","S3","S3"],"v":2.48,"s1":null,"s1p":null},"40":{"p":[22.5,38.7,51.2],"a":["D20","D20","D20"],"v":2.21,"s1":null,"s1p":null},"41":{"p":[0,21.3,35.5],"a":["BULL","S19","S1"],"v":2.5,"s1":"S1","s1p":48.5},"42":{"p":[0,19.5,35.9],"a":["BULL","S10","S2"],"v":2.47,"s1":"S2","s1p":48.8},"43":{"p":[0,21.5,37.3],"a":["BULL","S3","S3"],"v":2.49,"s1":"S3","s1p":49.9},"44":{"p":[0,20.6,36.7],"a":["BULL","S4","S4"],"v":2.48,"s1":"S4","s1p":49.4},"45":{"p":[0,18.8,35.7],"a":["BULL","S5","S5"],"v":2.49,"s1":"S5","s1p":48.5},"46":{"p":[0,20.7,37.1],"a":["BULL","S6","S6"],"v":2.48,"s1":"S6","s1p":49.5},"47":{"p":[0,20.2,36.7],"a":["BULL","S7","S7"],"v":2.49,"s1":"S7","s1p":49.4},"48":{"p":[0,20.7,37.1],"a":["BULL","S8","S8"],"v":2.46,"s1":"S8","s1p":49.8},"49":{"p":[0,18.8,35.6],"a":["BULL","S9","S9"],"v":2.5,"s1":"S9","s1p":48.5},"50":{"p":[10.3,19.4,36],"a":["BULL","S10","S10"],"v":2.49,"s1":"S10","s1p":48.9},"51":{"p":[0,18.9,35.7],"a":["BULL","S11","S11"],"v":2.49,"s1":"S11","s1p":48.6},"52":{"p":[0,19.2,36.1],"a":["BULL","S12","S12"],"v":2.49,"s1":"S12","s1p":49},"53":{"p":[0,18.8,35.5],"a":["BULL","S13","S13"],"v":2.53,"s1":"S13","s1p":48.6},"54":{"p":[0,19.3,35.9],"a":["BULL","S14","S14"],"v":2.52,"s1":"S14","s1p":48.9},"55":{"p":[0,18.8,35.4],"a":["BULL","S15","S15"],"v":2.53,"s1":"S15","s1p":48.5},"56":{"p":[0,19.3,36],"a":["BULL","S16","S16"],"v":2.52,"s1":"S16","s1p":49.1},"57":{"p":[0,18.9,35.5],"a":["BULL","S17","S17"],"v":2.54,"s1":"S17","s1p":48.6},"58":{"p":[0,19.2,35.7],"a":["BULL","S18","S18"],"v":2.53,"s1":"S18","s1p":48.8},"59":{"p":[0,18.9,35.5],"a":["BULL","S19","S19"],"v":2.53,"s1":"S19","s1p":48.5},"60":{"p":[0,19,35.4],"a":["BULL","S20","S20"],"v":2.54,"s1":"S20","s1p":48.7},"61":{"p":[0,9.6,26.1],"a":["BULL","T11","BULL"],"v":2.75,"s1":"BULL","s1p":39.8},"62":{"p":[0,9.4,23],"a":["BULL","T12","T14"],"v":2.76,"s1":"T10","s1p":38.4},"63":{"p":[0,9.5,22.6],"a":["BULL","T13","BULL"],"v":2.78,"s1":"T13","s1p":38.3},"64":{"p":[0,9.8,23.5],"a":["BULL","T14","T16"],"v":2.75,"s1":"T16","s1p":39.2},"65":{"p":[0,9.4,25.4],"a":["BULL","T15","BULL"],"v":2.75,"s1":"BULL","s1p":40.1},"66":{"p":[0,9.4,22.3],"a":["BULL","T16","T10"],"v":2.78,"s1":"T14","s1p":38.3},"67":{"p":[0,9.5,22.5],"a":["BULL","T17","T9"],"v":2.8,"s1":"T9","s1p":38.3},"68":{"p":[0,9.4,21.3],"a":["BULL","T18","T12"],"v":2.8,"s1":"T12","s1p":36.9},"69":{"p":[0,9.8,21.5],"a":["BULL","T19","T11"],"v":2.83,"s1":"T11","s1p":36.9},"70":{"p":[0,9.6,21.5],"a":["BULL","T20","T10"],"v":2.83,"s1":"T10","s1p":36.9},"71":{"p":[0,3.8,20.3],"a":["BULL","T19","T13"],"v":2.84,"s1":"T13","s1p":35.8},"72":{"p":[0,4.7,20.4],"a":["BULL","D16","T16"],"v":2.84,"s1":"T16","s1p":36.1},"73":{"p":[0,4,20],"a":["BULL","T11","T19"],"v":2.86,"s1":"T19","s1p":35},"74":{"p":[0,4.7,20.3],"a":["BULL","D20","T14"],"v":2.84,"s1":"T14","s1p":35.6},"75":{"p":[0,3.8,18.9],"a":["BULL","BULL","T17"],"v":2.89,"s1":"T17","s1p":34.4},"76":{"p":[0,4.7,20.1],"a":["BULL","D18","T16"],"v":2.88,"s1":"T16","s1p":34.5},"77":{"p":[0,3.5,19.6],"a":["BULL","T17","T19"],"v":2.9,"s1":"T19","s1p":34.3},"78":{"p":[0,4.7,18.4],"a":["BULL","D20","T18"],"v":2.91,"s1":"T18","s1p":33.9},"79":{"p":[0,3.8,18.2],"a":["BULL","T19","T19"],"v":2.92,"s1":"S19","s1p":33.4},"80":{"p":[0,5,18.6],"a":["BULL","D20","T20"],"v":2.91,"s1":"S20","s1p":33.5},"81":{"p":[0,3.5,13.3],"a":["BULL","T17","T19"],"v":3.04,"s1":"BULL","s1p":28.4},"82":{"p":[0,4,14.3],"a":["BULL","T20","BULL"],"v":3.01,"s1":"BULL","s1p":29.1},"83":{"p":[0,3.5,12.8],"a":["BULL","T17","T17"],"v":3.05,"s1":"BULL","s1p":27.4},"84":{"p":[0,3.8,13.4],"a":["BULL","T20","T20"],"v":3.04,"s1":"BULL","s1p":27.7},"85":{"p":[0,3.7,13.4],"a":["BULL","T15","T15"],"v":3.06,"s1":"BULL","s1p":26.9},"86":{"p":[0,3.7,12.6],"a":["BULL","T20","T18"],"v":3.1,"s1":"BULL","s1p":24.3},"87":{"p":[0,3.5,12.8],"a":["BULL","T17","T17"],"v":3.14,"s1":"T17","s1p":24},"88":{"p":[0,3.7,12.9],"a":["BULL","T16","T20"],"v":3.11,"s1":"T16","s1p":24.8},"89":{"p":[0,3.5,13],"a":["BULL","T19","T19"],"v":3.11,"s1":"T19","s1p":24.6},"90":{"p":[0,3.8,11.8],"a":["BULL","T20","T20"],"v":3.15,"s1":"BULL","s1p":23.5},"91":{"p":[0,3.8,10.1],"a":["BULL","T17","T17"],"v":3.14,"s1":"T17","s1p":23.7},"92":{"p":[0,3.8,10.3],"a":["BULL","T20","T20"],"v":3.13,"s1":"T20","s1p":23.7},"93":{"p":[0,3.5,9.9],"a":["BULL","T19","T19"],"v":3.15,"s1":"T19","s1p":23.1},"94":{"p":[0,3.7,10.1],"a":["BULL","T18","T18"],"v":3.17,"s1":"T18","s1p":23},"95":{"p":[0,3.5,8.7],"a":["BULL","T19","T19"],"v":3.19,"s1":"T19","s1p":21.6},"96":{"p":[0,3.8,10.3],"a":["BULL","T20","T20"],"v":3.17,"s1":"T20","s1p":22.5},"97":{"p":[0,3.8,10.2],"a":["BULL","T19","T19"],"v":3.18,"s1":"T19","s1p":22.3},"98":{"p":[0,3.7,8.9],"a":["BULL","T20","T20"],"v":3.22,"s1":"T20","s1p":20.3},"99":{"p":[0,0,7.2],"a":["BULL","BULL","T19"],"v":3.25,"s1":"T19","s1p":19.7},"100":{"p":[0,4,10.4],"a":["BULL","T20","T20"],"v":3.2,"s1":"T20","s1p":22},"101":{"p":[0,1.7,6.8],"a":["BULL","T17","T20"],"v":3.29,"s1":"T19","s1p":17.2},"102":{"p":[0,0,6.5],"a":["BULL","BULL","T14"],"v":3.3,"s1":"T20","s1p":16.9},"103":{"p":[0,0,6.6],"a":["BULL","BULL","T19"],"v":3.31,"s1":"T19","s1p":16.7},"104":{"p":[0,1.7,6.4],"a":["BULL","T18","T16"],"v":3.33,"s1":"T16","s1p":16.4},"105":{"p":[0,0,6.2],"a":["BULL","BULL","T19"],"v":3.34,"s1":"T20","s1p":16.2},"106":{"p":[0,0,6.1],"a":["BULL","BULL","T20"],"v":3.35,"s1":"T20","s1p":15.6},"107":{"p":[0,1.7,6.2],"a":["BULL","T19","T19"],"v":3.35,"s1":"T19","s1p":15.8},"108":{"p":[0,0,6.1],"a":["BULL","BULL","T20"],"v":3.36,"s1":"T20","s1p":15.7},"109":{"p":[0,0,5.7],"a":["BULL","BULL","T17"],"v":3.37,"s1":"T20","s1p":15.5},"110":{"p":[0,1.8,5.8],"a":["BULL","T20","T20"],"v":3.4,"s1":"T20","s1p":14.8},"111":{"p":[0,0,5.8],"a":["BULL","BULL","T20"],"v":3.39,"s1":"T20","s1p":13.8},"112":{"p":[0,0,5.9],"a":["BULL","BULL","T20"],"v":3.39,"s1":"T20","s1p":14},"113":{"p":[0,0,5.7],"a":["BULL","BULL","T19"],"v":3.42,"s1":"T20","s1p":13.6},"114":{"p":[0,0,5.6],"a":["BULL","BULL","T20"],"v":3.43,"s1":"T20","s1p":13.7},"115":{"p":[0,0,5.7],"a":["BULL","BULL","T20"],"v":3.44,"s1":"T19","s1p":13.6},"116":{"p":[0,0,5.7],"a":["BULL","BULL","T20"],"v":3.44,"s1":"T20","s1p":13.8},"117":{"p":[0,0,5.7],"a":["BULL","BULL","T19"],"v":3.45,"s1":"T20","s1p":13.6},"118":{"p":[0,0,5.6],"a":["BULL","BULL","T20"],"v":3.47,"s1":"T20","s1p":12.9},"119":{"p":[0,0,4.1],"a":["BULL","BULL","T19"],"v":3.49,"s1":"T20","s1p":11.9},"120":{"p":[0,0,5.7],"a":["BULL","BULL","T20"],"v":3.46,"s1":"T20","s1p":13.6},"121":{"p":[0,0,2.7],"a":["BULL","BULL","T20"],"v":3.58,"s1":"T20","s1p":10},"122":{"p":[0,0,2.6],"a":["BULL","BULL","T18"],"v":3.59,"s1":"T19","s1p":9.4},"123":{"p":[0,0,2.6],"a":["BULL","BULL","T19"],"v":3.61,"s1":"T20","s1p":9},"124":{"p":[0,0,2.7],"a":["BULL","BULL","T20"],"v":3.62,"s1":"T20","s1p":8.8},"125":{"p":[0,0,2],"a":["BULL","BULL","T15"],"v":3.62,"s1":"T20","s1p":9.2},"126":{"p":[0,0,2.6],"a":["BULL","BULL","T19"],"v":3.66,"s1":"T19","s1p":8.2},"127":{"p":[0,0,2.7],"a":["BULL","BULL","T20"],"v":3.66,"s1":"T20","s1p":8.3},"128":{"p":[0,0,1.8],"a":["BULL","BULL","T18"],"v":3.68,"s1":"T20","s1p":8.1},"129":{"p":[0,0,1.9],"a":["BULL","BULL","T19"],"v":3.69,"s1":"T20","s1p":7.8},"130":{"p":[0,0,2.8],"a":["BULL","BULL","T20"],"v":3.71,"s1":"T20","s1p":7.8},"131":{"p":[0,0,0.8],"a":["BULL","BULL","T17"],"v":3.7,"s1":"T20","s1p":7.7},"132":{"p":[0,0,1.1],"a":["BULL","BULL","BULL"],"v":3.71,"s1":"T20","s1p":7.6},"133":{"p":[0,0,0.8],"a":["BULL","BULL","T11"],"v":3.73,"s1":"T19","s1p":7.4},"134":{"p":[0,0,0.8],"a":["BULL","BULL","T18"],"v":3.74,"s1":"T20","s1p":7.3},"135":{"p":[0,0,1.1],"a":["BULL","BULL","BULL"],"v":3.75,"s1":"T20","s1p":7.2},"136":{"p":[0,0,0.8],"a":["BULL","BULL","T20"],"v":3.75,"s1":"T20","s1p":7.1},"137":{"p":[0,0,0.8],"a":["BULL","BULL","T19"],"v":3.76,"s1":"T20","s1p":7},"138":{"p":[0,0,0.8],"a":["BULL","BULL","T20"],"v":3.78,"s1":"T20","s1p":6.8},"139":{"p":[0,0,0.7],"a":["BULL","BULL","T19"],"v":3.79,"s1":"T19","s1p":6.2},"140":{"p":[0,0,0.9],"a":["BULL","BULL","T20"],"v":3.79,"s1":"T20","s1p":6.9},"141":{"p":[0,0,0.6],"a":["BULL","BULL","T17"],"v":3.85,"s1":"T20","s1p":4.2},"142":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":3.86,"s1":"T20","s1p":4.3},"143":{"p":[0,0,0.6],"a":["BULL","BULL","T20"],"v":3.88,"s1":"T20","s1p":4},"144":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":3.89,"s1":"T20","s1p":4.2},"145":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":3.9,"s1":"T19","s1p":4},"146":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":3.93,"s1":"T19","s1p":4},"147":{"p":[0,0,0.6],"a":["BULL","BULL","T20"],"v":3.94,"s1":"T20","s1p":4},"148":{"p":[0,0,0.7],"a":["BULL","BULL","T16"],"v":3.95,"s1":"T20","s1p":3.5},"149":{"p":[0,0,0.6],"a":["BULL","BULL","T19"],"v":3.96,"s1":"T20","s1p":3.6},"150":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":3.98,"s1":"T20","s1p":3.9},"151":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":3.98,"s1":"T19","s1p":2.5},"152":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":3.98,"s1":"T20","s1p":2.6},"153":{"p":[0,0,0.6],"a":["BULL","BULL","T20"],"v":4,"s1":"T20","s1p":2.4},"154":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":4.01,"s1":"T19","s1p":2.5},"155":{"p":[0,0,0.6],"a":["BULL","BULL","T19"],"v":4.02,"s1":"T20","s1p":2.3},"156":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":4.03,"s1":"T20","s1p":2.5},"157":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":4.04,"s1":"T20","s1p":2.5},"158":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":4.06,"s1":"T20","s1p":2.2},"159":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":4.07,"s1":"T20","s1p":1.8},"160":{"p":[0,0,0.7],"a":["BULL","BULL","T20"],"v":4.06,"s1":"T20","s1p":2.5},"161":{"p":[0,0,0.3],"a":["BULL","BULL","T17"],"v":4.12,"s1":"T20","s1p":1.8},"162":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":4.14,"s1":"T20","s1p":1.7},"163":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":4.16,"s1":"T20","s1p":1.7},"164":{"p":[0,0,0.3],"a":["BULL","BULL","T18"],"v":4.17,"s1":"T19","s1p":1.6},"165":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":4.18,"s1":"T20","s1p":1.6},"166":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":4.21,"s1":"T20","s1p":1.5},"167":{"p":[0,0,0.3],"a":["BULL","BULL","T20"],"v":4.23,"s1":"T20","s1p":1.5},"168":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":4.24,"s1":"T20","s1p":1.5},"169":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":4.25,"s1":"T20","s1p":1.4},"170":{"p":[0,0,0.3],"a":["BULL","BULL","T20"],"v":4.27,"s1":"T20","s1p":1.5},"171":{"p":[0,0,0],"a":[null,null,null],"v":4.27,"s1":"T20","s1p":1.5},"172":{"p":[0,0,0],"a":[null,null,null],"v":4.28,"s1":"T20","s1p":1.5},"173":{"p":[0,0,0],"a":[null,null,null],"v":4.29,"s1":"T20","s1p":1.4},"174":{"p":[0,0,0],"a":[null,null,null],"v":4.3,"s1":"T20","s1p":1.4},"175":{"p":[0,0,0],"a":[null,null,null],"v":4.32,"s1":"T20","s1p":1.4},"176":{"p":[0,0,0],"a":[null,null,null],"v":4.32,"s1":"T20","s1p":1.4},"177":{"p":[0,0,0],"a":[null,null,null],"v":4.33,"s1":"T19","s1p":1.4},"178":{"p":[0,0,0],"a":[null,null,null],"v":4.35,"s1":"T20","s1p":1.4},"179":{"p":[0,0,0],"a":[null,null,null],"v":4.36,"s1":"T19","s1p":0.9},"180":{"p":[0,0,0],"a":[null,null,null],"v":4.36,"s1":"T20","s1p":1.4},"181":{"p":[0,0,0],"a":[null,null,null],"v":4.42,"s1":"T20","s1p":0.7},"182":{"p":[0,0,0],"a":[null,null,null],"v":4.43,"s1":"T18","s1p":0.5},"183":{"p":[0,0,0],"a":[null,null,null],"v":4.45,"s1":"T19","s1p":0.6},"184":{"p":[0,0,0],"a":[null,null,null],"v":4.46,"s1":"T20","s1p":0.7},"185":{"p":[0,0,0],"a":[null,null,null],"v":4.47,"s1":"BULL","s1p":0.4},"186":{"p":[0,0,0],"a":[null,null,null],"v":4.5,"s1":"T19","s1p":0.5},"187":{"p":[0,0,0],"a":[null,null,null],"v":4.51,"s1":"T20","s1p":0.7},"188":{"p":[0,0,0],"a":[null,null,null],"v":4.52,"s1":"T18","s1p":0.3},"189":{"p":[0,0,0],"a":[null,null,null],"v":4.53,"s1":"T19","s1p":0.4}}},"pro":{"calibration":{"t20Avg3":98.6,"t20HitPct":34.4,"d16HitPct":36.3,"bullHitPct":24.8,"bullOr25Pct":82.4},"byScore":{"2":{"p":[35.6,47.5,51.4],"a":["D1","D1","D1"],"v":1.95,"s1":null,"s1p":null},"3":{"p":[0,35.1,46.8],"a":["BULL","S1","S1"],"v":2.1,"s1":null,"s1p":null},"4":{"p":[36.3,59.2,70.3],"a":["D2","D2","D2"],"v":1.49,"s1":null,"s1p":null},"5":{"p":[0,35.8,58.3],"a":["BULL","S1","S1"],"v":1.74,"s1":null,"s1p":null},"6":{"p":[36.3,48,62.8],"a":["D3","D3","D3"],"v":1.66,"s1":null,"s1p":null},"7":{"p":[0,35.8,58.3],"a":["BULL","S1","S3"],"v":1.74,"s1":null,"s1p":null},"8":{"p":[36.3,59.3,73.9],"a":["D4","D4","D4"],"v":1.43,"s1":null,"s1p":null},"9":{"p":[0,35.8,58.5],"a":["BULL","S1","S1"],"v":1.66,"s1":null,"s1p":null},"10":{"p":[35.6,47.5,62.5],"a":["D5","D5","D5"],"v":1.62,"s1":null,"s1p":null},"11":{"p":[0,35.8,58.5],"a":["BULL","S3","S3"],"v":1.66,"s1":null,"s1p":null},"12":{"p":[36.3,59.4,70.5],"a":["D6","D6","D6"],"v":1.5,"s1":null,"s1p":null},"13":{"p":[0,35.8,58.5],"a":["BULL","S1","S1"],"v":1.66,"s1":null,"s1p":null},"14":{"p":[36.3,48.2,63.1],"a":["D7","D7","D7"],"v":1.61,"s1":null,"s1p":null},"15":{"p":[0,35.8,58.6],"a":["BULL","S3","S3"],"v":1.66,"s1":null,"s1p":null},"16":{"p":[35.6,58.7,73.6],"a":["D8","D8","D8"],"v":1.4,"s1":null,"s1p":null},"17":{"p":[0,35.8,58.9],"a":["BULL","S3","S9"],"v":1.61,"s1":null,"s1p":null},"18":{"p":[36.3,48.2,63.2],"a":["D9","D9","D9"],"v":1.54,"s1":null,"s1p":null},"19":{"p":[0,35.8,59],"a":["BULL","S5","S11"],"v":1.6,"s1":null,"s1p":null},"20":{"p":[35.6,58.6,69.8],"a":["D10","D10","D10"],"v":1.48,"s1":null,"s1p":null},"21":{"p":[0,36.3,59],"a":["BULL","S3","S9"],"v":1.6,"s1":null,"s1p":null},"22":{"p":[36.3,48.1,63.1],"a":["D11","D11","D11"],"v":1.55,"s1":null,"s1p":null},"23":{"p":[0,36.2,59.1],"a":["BULL","S19","S19"],"v":1.6,"s1":null,"s1p":null},"24":{"p":[36.3,59.4,74.1],"a":["D12","D12","D12"],"v":1.42,"s1":null,"s1p":null},"25":{"p":[0,36.3,59],"a":["BULL","S3","S17"],"v":1.6,"s1":null,"s1p":null},"26":{"p":[35.6,47.5,62.6],"a":["D13","D13","D13"],"v":1.55,"s1":null,"s1p":null},"27":{"p":[0,36.3,59.3],"a":["BULL","S3","S3"],"v":1.6,"s1":null,"s1p":null},"28":{"p":[35.6,58.8,70.2],"a":["D14","D14","D14"],"v":1.47,"s1":null,"s1p":null},"29":{"p":[0,36,59.1],"a":["BULL","S7","S17"],"v":1.6,"s1":null,"s1p":null},"30":{"p":[36.3,48.3,63.2],"a":["D15","D15","D15"],"v":1.54,"s1":null,"s1p":null},"31":{"p":[0,36.3,59.3],"a":["BULL","S19","S19"],"v":1.6,"s1":null,"s1p":null},"32":{"p":[36.3,59.2,73.8],"a":["D16","D16","D16"],"v":1.37,"s1":null,"s1p":null},"33":{"p":[0,36.3,59],"a":["BULL","S3","S9"],"v":1.58,"s1":null,"s1p":null},"34":{"p":[35.6,47.5,62.6],"a":["D17","D17","D17"],"v":1.54,"s1":null,"s1p":null},"35":{"p":[0,36.3,59.1],"a":["BULL","S3","S3"],"v":1.57,"s1":null,"s1p":null},"36":{"p":[36.3,59.4,70.7],"a":["D18","D18","D18"],"v":1.44,"s1":null,"s1p":null},"37":{"p":[0,36.2,59.1],"a":["BULL","S19","S1"],"v":1.58,"s1":null,"s1p":null},"38":{"p":[35.6,47.5,62.6],"a":["D19","D19","D19"],"v":1.54,"s1":null,"s1p":null},"39":{"p":[0,36.3,59.3],"a":["BULL","S3","S3"],"v":1.57,"s1":null,"s1p":null},"40":{"p":[36.3,59.2,73.8],"a":["D20","D20","D20"],"v":1.41,"s1":null,"s1p":null},"41":{"p":[0,36.2,59.1],"a":["BULL","S19","S17"],"v":1.58,"s1":"S17","s1p":73.9},"42":{"p":[0,36,59.2],"a":["BULL","S6","S6"],"v":1.57,"s1":"S18","s1p":73.9},"43":{"p":[0,36.3,59.3],"a":["BULL","S3","S19"],"v":1.57,"s1":"S19","s1p":74},"44":{"p":[0,36,59.2],"a":["BULL","S8","S8"],"v":1.57,"s1":"S20","s1p":73.9},"45":{"p":[0,35.8,59.1],"a":["BULL","S5","S9"],"v":1.57,"s1":"S13","s1p":73.6},"46":{"p":[0,36.1,59.2],"a":["BULL","S6","S10"],"v":1.57,"s1":"S6","s1p":73.6},"47":{"p":[0,36,59.1],"a":["BULL","S7","S11"],"v":1.58,"s1":"S7","s1p":73.6},"48":{"p":[0,36.1,59.1],"a":["BULL","S8","S12"],"v":1.57,"s1":"S16","s1p":73.7},"49":{"p":[0,35.8,59.1],"a":["BULL","S13","S13"],"v":1.58,"s1":"S17","s1p":73.6},"50":{"p":[24.8,35.8,59.1],"a":["BULL","S10","S14"],"v":1.58,"s1":"S18","s1p":73.6},"51":{"p":[0,35.8,59],"a":["BULL","S11","S15"],"v":1.58,"s1":"S19","s1p":73.6},"52":{"p":[0,35.8,59.1],"a":["BULL","S20","S16"],"v":1.58,"s1":"S20","s1p":73.6},"53":{"p":[0,35.9,59.1],"a":["BULL","S17","S17"],"v":1.61,"s1":"S13","s1p":73.6},"54":{"p":[0,35.9,59],"a":["BULL","S18","S18"],"v":1.61,"s1":"S14","s1p":73.6},"55":{"p":[0,35.8,59],"a":["BULL","S15","S19"],"v":1.61,"s1":"S15","s1p":73.6},"56":{"p":[0,35.8,59],"a":["BULL","S20","S20"],"v":1.61,"s1":"S16","s1p":73.6},"57":{"p":[0,35.8,58.8],"a":["BULL","S17","S17"],"v":1.61,"s1":"S17","s1p":73.6},"58":{"p":[0,35.8,58.8],"a":["BULL","S18","S18"],"v":1.61,"s1":"S18","s1p":73.6},"59":{"p":[0,35.8,58.8],"a":["BULL","S19","S19"],"v":1.61,"s1":"S19","s1p":73.6},"60":{"p":[0,35.8,58.8],"a":["BULL","S20","S20"],"v":1.61,"s1":"S20","s1p":73.6},"61":{"p":[0,27.1,49.4],"a":["BULL","T11","BULL"],"v":1.75,"s1":"BULL","s1p":65.6},"62":{"p":[0,27,43.9],"a":["BULL","T12","T18"],"v":1.78,"s1":"T10","s1p":64.1},"63":{"p":[0,27.3,44],"a":["BULL","T13","T9"],"v":1.8,"s1":"T13","s1p":64.2},"64":{"p":[0,27.3,44.1],"a":["BULL","T14","T16"],"v":1.78,"s1":"T8","s1p":64.2},"65":{"p":[0,27,49],"a":["BULL","T15","BULL"],"v":1.75,"s1":"BULL","s1p":66.9},"66":{"p":[0,27.3,43.8],"a":["BULL","T16","T10"],"v":1.8,"s1":"T14","s1p":64.2},"67":{"p":[0,27.1,43.8],"a":["BULL","T17","T9"],"v":1.8,"s1":"T9","s1p":64},"68":{"p":[0,27.3,43.7],"a":["BULL","T18","T12"],"v":1.81,"s1":"T12","s1p":63.8},"69":{"p":[0,27.3,43.7],"a":["BULL","T19","T11"],"v":1.82,"s1":"T15","s1p":63.7},"70":{"p":[0,27.1,43.6],"a":["BULL","T20","T10"],"v":1.8,"s1":"T10","s1p":63.7},"71":{"p":[0,12.6,43.5],"a":["BULL","T19","T13"],"v":1.81,"s1":"T13","s1p":63.5},"72":{"p":[0,13.2,43.6],"a":["BULL","D20","T12"],"v":1.83,"s1":"T16","s1p":63.7},"73":{"p":[0,12.5,43.3],"a":["BULL","T11","T19"],"v":1.82,"s1":"T19","s1p":63.3},"74":{"p":[0,12.9,43.5],"a":["BULL","D20","T14"],"v":1.81,"s1":"T14","s1p":63.5},"75":{"p":[0,14.3,42.8],"a":["BULL","BULL","T17"],"v":1.84,"s1":"T17","s1p":63.2},"76":{"p":[0,13.2,43.3],"a":["BULL","D20","T16"],"v":1.83,"s1":"T20","s1p":63.2},"77":{"p":[0,12.4,42.9],"a":["BULL","T15","T19"],"v":1.85,"s1":"T19","s1p":61.9},"78":{"p":[0,12.9,42.7],"a":["BULL","D20","T18"],"v":1.84,"s1":"T18","s1p":63.2},"79":{"p":[0,12.4,39.1],"a":["BULL","T13","T19"],"v":1.89,"s1":"T19","s1p":59.6},"80":{"p":[0,13.2,42.4],"a":["BULL","D20","T20"],"v":1.85,"s1":"T20","s1p":61.7},"81":{"p":[0,12.4,37.7],"a":["BULL","T15","T15"],"v":1.97,"s1":"BULL","s1p":56.4},"82":{"p":[0,12.5,38.7],"a":["BULL","T20","BULL"],"v":1.89,"s1":"BULL","s1p":59.8},"83":{"p":[0,12.4,37.3],"a":["BULL","T17","T17"],"v":1.96,"s1":"BULL","s1p":56.1},"84":{"p":[0,12.5,37.8],"a":["BULL","T20","T16"],"v":1.94,"s1":"BULL","s1p":56.9},"85":{"p":[0,12.4,37.5],"a":["BULL","T15","T15"],"v":1.97,"s1":"BULL","s1p":56},"86":{"p":[0,12.4,37.3],"a":["BULL","T18","T18"],"v":1.97,"s1":"T18","s1p":53.7},"87":{"p":[0,12.4,37.3],"a":["BULL","T17","T17"],"v":1.99,"s1":"T17","s1p":52.6},"88":{"p":[0,12.4,37.2],"a":["BULL","T16","T20"],"v":2,"s1":"T16","s1p":53.8},"89":{"p":[0,12.4,37.3],"a":["BULL","T19","T19"],"v":1.97,"s1":"T19","s1p":53.7},"90":{"p":[0,12.5,33.5],"a":["BULL","T20","T20"],"v":2.03,"s1":"BULL","s1p":53.6},"91":{"p":[0,12.4,28.7],"a":["BULL","T17","T17"],"v":2.02,"s1":"T17","s1p":53.5},"92":{"p":[0,12.5,28.9],"a":["BULL","T20","T20"],"v":2.02,"s1":"T20","s1p":53.5},"93":{"p":[0,12.4,28.8],"a":["BULL","T19","T19"],"v":2.03,"s1":"T19","s1p":52.4},"94":{"p":[0,12.4,28.9],"a":["BULL","T18","T18"],"v":2.03,"s1":"T18","s1p":53.1},"95":{"p":[0,12.2,26.7],"a":["BULL","T19","BULL"],"v":2.09,"s1":"T19","s1p":49.5},"96":{"p":[0,12.5,29],"a":["BULL","T20","T20"],"v":2.04,"s1":"T20","s1p":51.9},"97":{"p":[0,12.4,28.7],"a":["BULL","T19","T19"],"v":2.04,"s1":"T19","s1p":52.8},"98":{"p":[0,12.2,24.8],"a":["BULL","T20","T20"],"v":2.09,"s1":"T20","s1p":48.8},"99":{"p":[0,0,20.9],"a":["BULL","BULL","T19"],"v":2.15,"s1":"T19","s1p":47.6},"100":{"p":[0,12.5,28.7],"a":["BULL","T20","T20"],"v":2.05,"s1":"T20","s1p":52.3},"101":{"p":[0,8.5,20.6],"a":["BULL","T17","T20"],"v":2.16,"s1":"BULL","s1p":45.3},"102":{"p":[0,0,20.6],"a":["BULL","BULL","T14"],"v":2.17,"s1":"T20","s1p":45},"103":{"p":[0,0,20.5],"a":["BULL","BULL","T19"],"v":2.17,"s1":"T19","s1p":44.7},"104":{"p":[0,8.5,20.4],"a":["BULL","T18","T16"],"v":2.18,"s1":"T16","s1p":44.4},"105":{"p":[0,0,20.4],"a":["BULL","BULL","T16"],"v":2.17,"s1":"T16","s1p":44.3},"106":{"p":[0,0,20.2],"a":["BULL","BULL","T16"],"v":2.18,"s1":"T19","s1p":44},"107":{"p":[0,8.5,20.3],"a":["BULL","T19","T19"],"v":2.19,"s1":"T19","s1p":44.1},"108":{"p":[0,0,20.4],"a":["BULL","BULL","T16"],"v":2.18,"s1":"T19","s1p":44},"109":{"p":[0,0,20],"a":["BULL","BULL","T17"],"v":2.18,"s1":"T20","s1p":43.9},"110":{"p":[0,8.5,20.1],"a":["BULL","T20","T19"],"v":2.2,"s1":"T20","s1p":41.6},"111":{"p":[0,0,20],"a":["BULL","BULL","T19"],"v":2.19,"s1":"T19","s1p":38.8},"112":{"p":[0,0,20],"a":["BULL","BULL","T20"],"v":2.19,"s1":"T20","s1p":38.9},"113":{"p":[0,0,20.1],"a":["BULL","BULL","T19"],"v":2.21,"s1":"T19","s1p":38.8},"114":{"p":[0,0,19.9],"a":["BULL","BULL","T18"],"v":2.21,"s1":"T20","s1p":38.7},"115":{"p":[0,0,19.9],"a":["BULL","BULL","T20"],"v":2.22,"s1":"T19","s1p":38.8},"116":{"p":[0,0,19.9],"a":["BULL","BULL","T19"],"v":2.21,"s1":"T20","s1p":38.8},"117":{"p":[0,0,19.9],"a":["BULL","BULL","T19"],"v":2.22,"s1":"T20","s1p":38.6},"118":{"p":[0,0,19.6],"a":["BULL","BULL","T20"],"v":2.24,"s1":"T20","s1p":36.2},"119":{"p":[0,0,16.9],"a":["BULL","BULL","T19"],"v":2.3,"s1":"T20","s1p":33.9},"120":{"p":[0,0,19.8],"a":["BULL","BULL","T20"],"v":2.23,"s1":"T20","s1p":38.5},"121":{"p":[0,0,14.4],"a":["BULL","BULL","T20"],"v":2.36,"s1":"BULL","s1p":31},"122":{"p":[0,0,14.5],"a":["BULL","BULL","T18"],"v":2.36,"s1":"BULL","s1p":30.8},"123":{"p":[0,0,14.4],"a":["BULL","BULL","T19"],"v":2.38,"s1":"T20","s1p":28.4},"124":{"p":[0,0,14.5],"a":["BULL","BULL","T20"],"v":2.39,"s1":"T16","s1p":28.3},"125":{"p":[0,0,10.9],"a":["BULL","BULL","BULL"],"v":2.38,"s1":"BULL","s1p":30.4},"126":{"p":[0,0,14.4],"a":["BULL","BULL","T19"],"v":2.4,"s1":"T19","s1p":28.1},"127":{"p":[0,0,14.4],"a":["BULL","BULL","T20"],"v":2.39,"s1":"T19","s1p":28.2},"128":{"p":[0,0,9.5],"a":["BULL","BULL","T18"],"v":2.44,"s1":"T20","s1p":28.1},"129":{"p":[0,0,9.6],"a":["BULL","BULL","T19"],"v":2.43,"s1":"T19","s1p":27.9},"130":{"p":[0,0,14.4],"a":["BULL","BULL","T20"],"v":2.42,"s1":"T20","s1p":27.7},"131":{"p":[0,0,4.5],"a":["BULL","BULL","T19"],"v":2.47,"s1":"T20","s1p":27.8},"132":{"p":[0,0,8],"a":["BULL","BULL","BULL"],"v":2.48,"s1":"T20","s1p":27.6},"133":{"p":[0,0,4.5],"a":["BULL","BULL","D20"],"v":2.49,"s1":"T19","s1p":27.6},"134":{"p":[0,0,4.5],"a":["BULL","BULL","D20"],"v":2.49,"s1":"T20","s1p":27.3},"135":{"p":[0,0,8],"a":["BULL","BULL","BULL"],"v":2.49,"s1":"T20","s1p":27.2},"136":{"p":[0,0,4.5],"a":["BULL","BULL","T20"],"v":2.49,"s1":"T20","s1p":27.2},"137":{"p":[0,0,4.5],"a":["BULL","BULL","D20"],"v":2.5,"s1":"T20","s1p":27},"138":{"p":[0,0,4.4],"a":["BULL","BULL","T20"],"v":2.51,"s1":"T20","s1p":26.8},"139":{"p":[0,0,4.3],"a":["BULL","BULL","T18"],"v":2.52,"s1":"T19","s1p":25.7},"140":{"p":[0,0,4.5],"a":["BULL","BULL","T20"],"v":2.51,"s1":"T20","s1p":26.8},"141":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.57,"s1":"T19","s1p":22.1},"142":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.57,"s1":"T20","s1p":22.3},"143":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.58,"s1":"T19","s1p":21.8},"144":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.59,"s1":"T20","s1p":21.9},"145":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.58,"s1":"T19","s1p":21.7},"146":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.6,"s1":"T20","s1p":21.7},"147":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.61,"s1":"T20","s1p":21.7},"148":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.61,"s1":"T18","s1p":18.8},"149":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.61,"s1":"T20","s1p":18.8},"150":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.63,"s1":"T20","s1p":20.4},"151":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.63,"s1":"T19","s1p":15},"152":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.63,"s1":"T20","s1p":15},"153":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.64,"s1":"T19","s1p":12.9},"154":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.64,"s1":"T19","s1p":14.8},"155":{"p":[0,0,4.2],"a":["BULL","BULL","T20"],"v":2.66,"s1":"T20","s1p":14.2},"156":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.65,"s1":"T20","s1p":12.9},"157":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.65,"s1":"T20","s1p":12.8},"158":{"p":[0,0,4.2],"a":["BULL","BULL","T20"],"v":2.67,"s1":"T20","s1p":11.4},"159":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":2.72,"s1":"T20","s1p":10},"160":{"p":[0,0,4.3],"a":["BULL","BULL","T20"],"v":2.66,"s1":"T20","s1p":12.7},"161":{"p":[0,0,2.9],"a":["BULL","BULL","T20"],"v":2.75,"s1":"T20","s1p":9.9},"162":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":2.76,"s1":"T20","s1p":9.8},"163":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":2.79,"s1":"T20","s1p":9.8},"164":{"p":[0,0,2.9],"a":["BULL","BULL","T20"],"v":2.78,"s1":"T19","s1p":9.7},"165":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":2.79,"s1":"T20","s1p":9.7},"166":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":2.81,"s1":"T20","s1p":9.6},"167":{"p":[0,0,2.9],"a":["BULL","BULL","T20"],"v":2.8,"s1":"T19","s1p":9.6},"168":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":2.82,"s1":"T20","s1p":9.7},"169":{"p":[0,0,0],"a":["BULL","BULL","BULL"],"v":2.82,"s1":"T20","s1p":9.5},"170":{"p":[0,0,2.9],"a":["BULL","BULL","T20"],"v":2.81,"s1":"T20","s1p":9.5},"171":{"p":[0,0,0],"a":[null,null,null],"v":2.83,"s1":"T20","s1p":9.5},"172":{"p":[0,0,0],"a":[null,null,null],"v":2.83,"s1":"T20","s1p":9.5},"173":{"p":[0,0,0],"a":[null,null,null],"v":2.85,"s1":"T20","s1p":9.5},"174":{"p":[0,0,0],"a":[null,null,null],"v":2.85,"s1":"T20","s1p":9.4},"175":{"p":[0,0,0],"a":[null,null,null],"v":2.87,"s1":"T20","s1p":9.4},"176":{"p":[0,0,0],"a":[null,null,null],"v":2.86,"s1":"T20","s1p":9.4},"177":{"p":[0,0,0],"a":[null,null,null],"v":2.86,"s1":"T20","s1p":9.4},"178":{"p":[0,0,0],"a":[null,null,null],"v":2.89,"s1":"T20","s1p":9.3},"179":{"p":[0,0,0],"a":[null,null,null],"v":2.9,"s1":"T19","s1p":7.6},"180":{"p":[0,0,0],"a":[null,null,null],"v":2.87,"s1":"T20","s1p":9.4},"181":{"p":[0,0,0],"a":[null,null,null],"v":2.95,"s1":"T20","s1p":6.7},"182":{"p":[0,0,0],"a":[null,null,null],"v":2.95,"s1":"T18","s1p":5},"183":{"p":[0,0,0],"a":[null,null,null],"v":2.97,"s1":"T19","s1p":6.7},"184":{"p":[0,0,0],"a":[null,null,null],"v":2.98,"s1":"T20","s1p":6.7},"185":{"p":[0,0,0],"a":[null,null,null],"v":2.98,"s1":"BULL","s1p":4.5},"186":{"p":[0,0,0],"a":[null,null,null],"v":3,"s1":"T19","s1p":5},"187":{"p":[0,0,0],"a":[null,null,null],"v":3.01,"s1":"T20","s1p":6.7},"188":{"p":[0,0,0],"a":[null,null,null],"v":3.02,"s1":"T18","s1p":3.3},"189":{"p":[0,0,0],"a":[null,null,null],"v":3.02,"s1":"T19","s1p":4.5}}}};

export function getProEvUpgradeCard(score, dartsLeft) {
  return UPGRADE_BY_KEY.get(`${score}_${dartsLeft}`) || null;
}

export function getProEvStats(score, tier = 'county') {
  const t = PRO_MDP_TABLES[tier] || PRO_MDP_TABLES.county;
  return (t && t.byScore && t.byScore[score]) || null;
}

export function getProEvComparison(score, dartsLeft = 3, tier = 'county', shortcutBed = null) {
  const tid = PRO_MDP_TABLES[tier] ? tier : 'county';
  const row = getProEvStats(score, tid);
  if (!row) return null;
  const dl = Math.max(1, Math.min(3, Math.round(Number(dartsLeft) || 3)));
  const card = getProEvUpgradeCard(score, dl);
  const optimalBed = (dl === 1 && score > 50) ? (row.s1 || row.a[0]) : row.a[dl - 1];
  const optimalPct = (dl === 1 && score > 50) ? (row.s1p ?? row.p[0]) : row.p[dl - 1];
  const cardStats = card && card.stats ? card.stats[tid] : null;
  const hasMeaningfulUpgrade = Boolean(card && cardStats && cardStats.gainPp >= 0.8);
  return {
    score,
    dartsLeft: dl,
    tier: tid,
    tierLabel: PRO_SKILL_TIERS[tid].label,
    vTurns: row.v,
    p1d: row.p[0],
    p2d: row.p[1],
    p3d: row.p[2],
    shortcutBed: shortcutBed || (card ? card.shortcutBed : optimalBed),
    optimalBed: hasMeaningfulUpgrade ? card.proBed : optimalBed,
    optimalPct: hasMeaningfulUpgrade ? cardStats.proPct : optimalPct,
    shortcutPct: cardStats ? cardStats.shortcutPct : optimalPct,
    gainPp: cardStats ? cardStats.gainPp : 0,
    metric: (dl === 1 && score > 50) ? 'nextVisitOut' : 'thisVisitOut',
    isUpgrade: hasMeaningfulUpgrade,
    upgradeCard: card,
  };
}

export function isProEvOptimalOpener(score, dartsLeft, aimedCode, tier = 'county') {
  if (!aimedCode) return null;
  const card = getProEvUpgradeCard(score, dartsLeft);
  if (card && Array.isArray(card.proAccept) && card.proAccept.includes(aimedCode)) {
    const tid = PRO_MDP_TABLES[tier] ? tier : 'county';
    const st = card.stats[tid];
    return { card, stats: st, tier: tid };
  }
  return null;
}

export function getProEvMasterclassDeck(tier = 'county') {
  const tid = PRO_MDP_TABLES[tier] ? tier : 'county';
  // Include all cards that show a genuine statistical edge at the selected skill tier (or universal County/Pro core)
  return PRO_EV_UPGRADES.filter(u => {
    const st = u.stats[tid];
    return st && (st.gainPp >= 0.8 || (tid === 'pub' && u.stats.county.gainPp >= 1.5));
  }).map(u => ({
    ...u,
    activeTier: tid,
    activeStats: u.stats[tid],
  }));
}
