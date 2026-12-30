
// ═══════════════════════════════════════════════════════════════════════
//  WYRDÓW — The Crossroads Village (Enhanced Edition)
//  A post-apocalyptic folk-magic isometric adventure
//
//  Visual style: dark folk — ochre, moss green, ash grey, deep red.
//  Western Slavic aesthetic — wooden longhouses, wayside shrines,
//  dirt paths, copper details. Candlelit and dusk-toned.
// ═══════════════════════════════════════════════════════════════════════

// ─── COLOR PALETTE ──────────────────────────────────────────────────
const PAL = {
  dirt:        0x4a3d2e,  dirtLight:   0x5a4d3a,  dirtDark:    0x352919,
  grass:       0x3a4a2a,  grassDark:   0x2d3a1f,  grassLight:  0x4a5a35,
  grassBright: 0x5a6a40,
  mud:         0x35291d,  mudLight:    0x443828,
  overgrown:   0x3f4f2f,
  wood:        0x5a4030,  woodDark:    0x3e2c1f,  woodLight:   0x6e5540,
  log:         0x553a28,  logDark:     0x3a2518,  logLight:    0x6b4e38,
  thatch:      0x6b5a3a,  thatchDark:  0x544428,  thatchLight: 0x7d6b48,
  straw:       0x8a7a50,  strawDark:   0x6b5a30,  strawLight:  0x9a8a60,
  stone:       0x6a6a6a,  stoneDark:   0x3a3a3a,  stoneLight:  0x7e7e7e,
  iron:        0x555566,  ironDark:    0x333344,  ironLight:   0x6e6e80,
  copper:      0x8a5533,  copperDark:  0x6a3a22,  copperLight: 0xaa7044,
  fog:         0x4a5a4a,  sky:         0x1a1a28,
  dusk:        0x443355,  duskGlow:    0x664433,
  fire:        0xcc6622,  fireGlow:    0x884411,  candleLight: 0xffaa44,
  warmLight:   0xffcc66,  warmLightDim:0xaa7733,
  skin:        0xc4a882,  skinDark:    0xa08060, hair: 0x3a2a1a,
  cloth:       0x4a4a5a,  clothDark:   0x33333f,
  red:         0x884444,  deepRed:     0x772233,
  ribbon:      0xaa5555,  ribbonDark:  0x773333,
  shrineGlow:  0x88aacc,  shrineGlowDim: 0x556677,
  smoke:       0x666677,  smokeDark:   0x444455,
  dust:        0x887755,
  eerie:       0x667788,  eerieGlow:   0x445566,
  rune:        0x99bbdd,
};

// ─── ISOMETRIC MATH ─────────────────────────────────────────────────
const TILE_W = 64;
const TILE_H = 32;
function cartToIso(cx, cy) {
  return { x: (cx - cy) * (TILE_W / 2), y: (cx + cy) * (TILE_H / 2) };
}
function isoToCart(ix, iy) {
  return {
    x: (ix / (TILE_W / 2) + iy / (TILE_H / 2)) / 2,
    y: (iy / (TILE_H / 2) - ix / (TILE_W / 2)) / 2
  };
}

// ─── MAP LAYOUT ─────────────────────────────────────────────────────
// 0=grass, 1=dirt, 2=crossroads center, 3=house, 4=mud, 5=eerie fifth road
const MAP_SIZE = 24;
const CENTER = 12;
const map = [];
for (let y = 0; y < MAP_SIZE; y++) {
  map[y] = [];
  for (let x = 0; x < MAP_SIZE; x++) map[y][x] = 0;
}

function setPath(x, y, type) {
  if (x >= 0 && x < MAP_SIZE && y >= 0 && y < MAP_SIZE) {
    if (map[y][x] === 0 || map[y][x] === 4) map[y][x] = type || 1;
  }
}

// Four main roads
for (let x = 0; x < MAP_SIZE; x++) { setPath(x, CENTER); setPath(x, CENTER - 1); }
for (let y = 0; y < MAP_SIZE; y++) { setPath(CENTER, y); setPath(CENTER - 1, y); }

// Fifth road — the uncanny diagonal, visually distinct (type 5)
for (let i = 0; i < 12; i++) {
  setPath(CENTER + i, CENTER - i, 5);
  setPath(CENTER + i + 1, CENTER - i, 5);
  setPath(CENTER + i, CENTER - i - 1, 5);
}
// Override where fifth road meets main roads back to type 1
for (let x = CENTER; x <= CENTER + 2; x++)
  for (let y = CENTER - 2; y <= CENTER; y++)
    if (map[y] && map[y][x] && map[y][x] === 5) map[y][x] = 1;

// Crossroads center
map[CENTER][CENTER] = 2; map[CENTER - 1][CENTER] = 2;
map[CENTER][CENTER - 1] = 2; map[CENTER - 1][CENTER - 1] = 2;

// Mud patches
[[9,11],[14,11],[11,14],[11,9],[14,13],[9,13],[8,12],[15,12],[12,8],[12,15],[7,12],[16,12]]
  .forEach(([x, y]) => { if (x >= 0 && x < MAP_SIZE && y >= 0 && y < MAP_SIZE && map[y][x] === 0) map[y][x] = 4; });

// Houses
const houses = [
  { x: 5,  y: 5,  w: 3, h: 2, lean: 0.06,  name: 'Herbalist',      chimney: true },
  { x: 16, y: 5,  w: 2, h: 3, lean: -0.05, name: 'Weaver',         chimney: true },
  { x: 4,  y: 15, w: 2, h: 2, lean: 0.04,  name: 'Healer',         chimney: false },
  { x: 16, y: 15, w: 3, h: 2, lean: -0.13, name: 'Smith',          chimney: true },
  { x: 6,  y: 9,  w: 2, h: 2, lean: 0.05,  name: 'Elder',          chimney: true },
  { x: 16, y: 9,  w: 2, h: 2, lean: -0.09, name: 'Baba Elzbieta',  chimney: true },
];
houses.forEach(h => {
  for (let dy = 0; dy < h.h; dy++)
    for (let dx = 0; dx < h.w; dx++)
      if (map[h.y + dy]) map[h.y + dy][h.x + dx] = 3;
});

// Wayside shrines
const shrines = [{ x:2, y:12 },{ x:12, y:2 },{ x:21, y:12 },{ x:12, y:21 }];

// Signpost positions — at ends of each road
const signposts = [
  { x: 1,  y: CENTER - 0.5, text: '← Żywiec' },
  { x: MAP_SIZE - 2, y: CENTER - 0.5, text: 'Miedźno →' },
  { x: CENTER - 0.5, y: 1, text: '↑ Leszczyny' },
  { x: CENTER - 0.5, y: MAP_SIZE - 2, text: '↓ Moczary' },
  { x: MAP_SIZE - 3, y: 1, text: '⟋ ???' },
];

// Well position
const WELL = { x: CENTER + 1, y: CENTER + 4 };   // in the open, not behind the smith's roof

// ── THREAD KNOT MARKERS — five locations for the crossroads quest ───
// Each corresponds to a vision sequence when the player places a knot.
// Vision 1: Idol's base, 2: Hollow shrine, 3: Symmetrical house,
// 4: Marsh road edge, 5: Dead tree on east road
const MARKERS = [
  { id: 'idol_base',     x: CENTER - 0.5, y: CENTER + 0.5, name: "The Idol's Base",         placed: false },
  { id: 'hollow_shrine', x: 2,            y: 12,           name: 'The Hollow Shrine',       placed: false },
  { id: 'baba_house',    x: 18.6,         y: 9.35,         name: "Behind Baba's House",     placed: false },
  { id: 'marsh_edge',    x: CENTER - 0.5, y: MAP_SIZE - 3, name: "The Marsh Road's Edge",   placed: false },
  { id: 'dead_tree',     x: MAP_SIZE - 4, y: 3,            name: 'The Dead Tree',           placed: false },
];

// ── TOWN REGISTRY — Phase B foundation ──────────────────────────────
// A TownDefinition bundles everything the world loader needs to build a
// place. Wyrdów's definition wraps the existing module constants so the
// current game keeps working unchanged; new towns (and INTERIORS, which
// are just small towns entered through a door trigger) add entries here.
// Schema grows as Phase B lands: id, name, size, map, houses, shrines,
// markers, palette, interiors, patrols, checkpoints, charms, zLevels.
const TOWNS = {
  wyrdow: {
    id: 'wyrdow',
    name: 'Wyrdów',
    subtitle: 'The Crossroads Village',
    size: MAP_SIZE,
    map: map,            // tile grid: 0 grass, 1 dirt, 2 center, 3 house, 4 mud, 5 fifth road
    painted: 'wyrdow',   // pictures: 13-painted-world, 16-wyrdow-painted
    paintedFrom: 'act1',
    // What the traveller walks round: idol, braziers, well, shed, small things
    solids: [[10.95, 10.95, 12.05, 12.05], [12.35, 10.25, 12.75, 10.65], [10.25, 12.35, 10.65, 12.75], [13.0, 16.0, 13.9, 16.9],
      [5.15, 12.4, 7.0, 13.1], [6.66, 13.42, 7.24, 13.84], [7.88, 7.15, 8.56, 7.56], [18.15, 9.88, 18.46, 10.82], [13.7, 7.1, 14.8, 7.9],
      [8.15, 19.35, 9.05, 20.25], [20.05, 7.95, 20.95, 8.85], [8.05, 2.75, 8.95, 3.65], [1.2, 16.95, 1.8, 18.2], [18.6, 17.4, 19.35, 17.75],
      [1.8, 11.8, 2.2, 12.2], [11.8, 1.8, 12.2, 2.2], [20.8, 11.8, 21.2, 12.2], [11.8, 20.8, 12.2, 21.2], [6.68, 18.6, 8.7, 18.8],
      [2.6, 7.02, 4.7, 7.18], [6.7, 21.2, 8.7, 22.2], [4.0, 22.2, 5.9, 23.1], [14.1, 21.0, 15.9, 22.1], [17.0, 22.4, 18.9, 23.1], [2.52, 5.05, 2.68, 7.05], [18.6, 14.34, 20.55, 14.5], [20.47, 12.95, 20.63, 13.95], [8.5, 6.34, 9.5, 6.5]],
    houses: houses,
    shrines: shrines,
    markers: MARKERS,
    journalHeader: 'W Y R D Ó W',
    pageNumeral: 'I.',
    // LBA-mandate fields — deliberately empty in Act 1 (no patrols in
    // Wyrdów; the Regency's arrival on the map IS the story escalation)
    patrols: [],
    checkpoints: [],
    charms: [],
    zLevels: null,       // flat village; Miedźno introduces terraces
    // Doors into interiors: E-prompt when close, gated by story flags
    // Baba stands at (16.5, 11.2) guarding the left of her front face —
    // the doorway is the RIGHT corner, tight radius, so talking to her
    // and entering the house are distinct spots
    doors: [
      { x: 17.4, y: 11.05, radius: 0.6, to: 'baba_house_interior',
        prompt: "[E] Enter Baba's house",
        requires: () => gameState.babaMetOnce },
    ],
    // Roads out — travel triggers (LBA persistent world). The east road
    // opens once Act 1's ending has played.
    travels: [
      { x: 22, y: 11.5, radius: 1.4, to: 'miedzno',
        prompt: '[E] Take the east road to Miedźno',
        spawn: { x: 3.2, y: 11.9 },   // in front of the raised barrier
        line: 'The road east has been waiting. Roads do that.',
        requires: () => gameState.act1Complete },
    ],
  },

  // ── INTERIOR: Baba Elżbieta's house ────────────────────────────────
  // An interior is just a small TownDefinition (LBA mandate). One room:
  // braids on the wall, jar shelves, the covered drawing Zuzka mentioned.
  baba_house_interior: {
    id: 'baba_house_interior',
    name: "Baba Elżbieta's House",
    subtitle: 'It leans toward what is true',
    isInterior: true,
    size: 10,
    map: (() => {
      // 10x10 grid: ring of wall (3), floor (0) inside, doorway gap south
      const g = [];
      for (let y = 0; y < 10; y++) {
        g[y] = [];
        for (let x = 0; x < 10; x++) {
          g[y][x] = (x === 0 || y === 0 || x === 9 || y === 9) ? 3 : 0;
        }
      }
      g[9][4] = 0; g[9][5] = 0; // doorway
      return g;
    })(),
    entry: { x: 4.5, y: 7.6 },              // spawn just inside the door
    exit: { x: 4.5, y: 8.6, radius: 0.7,    // step back through the door
            to: 'wyrdow', spawn: { x: 17.2, y: 12.0 } },
    // Examine points — LBA's poke-everything density, spoken in the
    // traveller's voice. The covered frame earns a journal entry.
    examine: [
      { x: 7.6, y: 1.9, radius: 1.2, prompt: '[E] The covered frame',
        name: 'The Covered Frame', journal: 'observe_drawing',
        lines: [
          ">You lift the corner of the cloth, the way Zuzka once did.",
          ">A charcoal drawing of a hand. On the palm, drawn with more care than anything else in this careful house, is your mark.",
          ">You put the cloth back exactly as you found it. Almost exactly.",
        ] },
      { x: 5.8, y: 1.9, radius: 1.2, prompt: '[E] The braids',
        name: 'The Braid Wall',
        lines: [
          ">Seven braids hang from the pegs. Each one is someone's fate, read and kept.",
          ">One is burnt short. You decide not to ask which year that was.",
        ] },
      { x: 2.2, y: 1.9, radius: 1.2, prompt: '[E] The stove',
        name: 'The Hearth',
        lines: [
          ">The ember never quite goes out. Baba says the day it does, she'll finally sleep in.",
        ] },
      { x: 5, y: 4.5, radius: 1.1, prompt: '[E] The reading dish',
        name: 'The Reading Dish',
        lines: [
          ">The dish holds fine grey ash. It smells faintly of someone's future.",
        ] },
      { x: 7.8, y: 7, radius: 1.1, prompt: '[E] The quilt',
        name: 'The Quilt',
        lines: [
          ">The quilt is pieced from four different lives. The stitching is furious and precise.",
          ">Stitched Circle work. Nothing wasted, nothing forgotten.",
        ] },
    ],
    babaHomeAtNight: true,   // she sleeps here — village sprite hides after dusk
    painted: 'baba', paintedFrom: 'act1',
    figureTint: [255, 212, 156],
    solids: [[1, 1, 3.1, 2.05], [3.95, 1, 7.0, 1.62], [1, 1, 1.35, 9], [4.15, 3.98, 5.85, 5.02], [7.12, 5.9, 8.36, 7.98],
      [8.1, 2.98, 9, 4.3], [1.95, 6.35, 3.3, 6.85]],
    glows: [{ x: 2.1, y: 1.9, z: 0.42, size: 130, a: 0.75 }, { x: 4.7, y: 4.48, z: 0.80, size: 62 }],
  },

  // ── INTERIOR: The Ladder — Cyla's inn ──────────────────────────────
  // Common room: hearth, long table, the bell, the stair that creaks on
  // purpose, and a guest cot. Rest here to meet the hill's hours.
  ladder_interior: {
    id: 'ladder_interior',
    name: 'The Ladder',
    subtitle: 'Every rung of it accounted for, none surrendered',
    isInterior: true,
    size: 10,
    map: (() => {
      const g = [];
      for (let y = 0; y < 10; y++) { g[y] = [];
        for (let x = 0; x < 10; x++) g[y][x] = (x === 0 || y === 0 || x === 9 || y === 9) ? 3 : 0; }
      g[9][4] = 0; g[9][5] = 0; // doorway south
      return g;
    })(),
    entry: { x: 5, y: 7.7 },
    exit: { x: 5, y: 8.7, radius: 0.75, to: 'miedzno', spawn: { x: 9.6, y: 11.25 } },
    // Painted in 13-painted-world. solids: what you cannot walk through.
    painted: 'ladder',
    figureTint: [255, 208, 150],
    solids: [[1, 1, 6.2, 1.55], [1, 1, 1.35, 9], [1.2, 1, 2.9, 2.0], [2.75, 2.55, 5.95, 3.35], [6.4, 1, 7.7, 1.9],
      [3.7, 4.45, 6.7, 6.1], [1, 5.35, 2.2, 7.25], [6.45, 8.1, 6.8, 8.4]],
    heightAt: (x, y) => (x >= 7.95 ? 1.92 * Math.max(0, Math.min(1, (4.72 - y) / 2.9)) : 0),
    glows: [{ x: 2.05, y: 1.5, z: 0.35, size: 130, a: 0.75 }, { x: 2.65, y: 1.32, z: 1.5, size: 44 },
      { x: 5.55, y: 2.92, z: 1.05, size: 56 }, { x: 5.15, y: 5.3, z: 0.79, size: 66 }, { x: 6.15, y: 5.22, z: 0.72, size: 52 }],
    // Cyla keeps the bar at night (daytime she is out front, in the town def)
    npcs: [
      {
        id: 'cyla_inn', name: 'Cyla', x: 4.3, y: 2.25, figure: 'cyla', act: true, faces: 1, interactRadius: 2.0,
        when: () => (gameState.gameHour >= 20 || gameState.gameHour < 6) && !miedznoGathered(),
        dialogue() {
          const ms = gameState.miedznoState;
          if (!ms.cylaInnTalk) {
            return { lines: [
              "Evening. The kettle's always on the edge of boiling. Like the town.",
              ">She polishes a mug that is already clean, and sets it down next to seven other mugs that are already clean.",
              "The cot's yours if the braid sent you. No charge for the first night — charge for the second, double for the third. Staying is a habit, and habits are taxed here.",
              ms.sawRoom
                ? "And you've seen the shut door upstairs by now. Leave it shut. It isn't locked to keep you out. It's locked to keep the room the way she left it."
                : "Don't mind the stairs. They talk. Everything in this town talks, if you give it eleven years.",
            ], onClose: () => { ms.cylaInnTalk = true; try { saveGame(); } catch (e) {} } };
          }
          return { lines: ["Rest. The hill starts knocking at the hour before the deep of night. You'll want to be awake and near a rail."] };
        },
      },
    ],
    examine: [
      { x: 8.5, y: 1.6, radius: 0.85, prompt: '[E] The shut door',
        name: 'The Unrented Room', journal: 'ladder_room',
        lines: [
          ">The door at the head of the stairs. The lock is polished from being checked, not from being opened.",
          ">A small card in a brass frame: VACANT — ADMINISTRATIVE. Under it, in pencil, in different handwriting: no.",
          ">Through the gap at the sill: a made bed, a folded coat, eleven years of held breath.",
        ],
        action(scene) {
          gameState.miedznoState.sawRoom = true;
          try { saveGame(); } catch (e) {}
          scene.openDialogue('The Unrented Room', this.lines,
            () => { try { addJournalEntry('ladder_room'); } catch (e) {} }, 'simple');
        } },
      { x: 8.45, y: 3.85, radius: 0.7, prompt: '[E] The third stair',
        name: 'The Third Stair',
        lines: [
          ">You press the tread with your boot. It creaks — a clear, deliberate, well-maintained creak.",
          ">Cyla oils every hinge in this house and has never once oiled this stair. A door announces guests. A stair announces intentions.",
        ] },
      { x: 6.4, y: 8.0, radius: 0.95, prompt: '[E] The supper bell',
        name: 'The Supper Bell',
        lines: [
          ">Copper, of course. Somebody has scratched a word into the inside of the rim where the Requisition men would have to turn it over to find it.",
          ">The word is: OURS.",
        ] },
      { x: 2.3, y: 6.4, radius: 1.0, prompt: '[E] Rest on the guest cot',
        name: 'The Guest Cot',
        lines: [],
        action(scene) {
          const h = gameState.gameHour;
          if (h >= 6 && h < 20) {
            scene._restUntil(20.4, 'You wake into the blue hour. Somewhere below the floor, something is getting ready to knock.');
          } else {
            scene._restUntil(7.0, 'You wake to bread smoke and cart wheels. Miedźno pretends to be an ordinary town again.');
          }
        } },
    ],
  },

  // ── INTERIOR: The Lamp House — Golda's attendance ──────────────────
  lamphouse_interior: {
    id: 'lamphouse_interior',
    name: 'The Lamp House',
    subtitle: 'Sentimental combustion, per the Regency',
    isInterior: true,
    size: 8,
    map: (() => {
      const g = [];
      for (let y = 0; y < 8; y++) { g[y] = [];
        for (let x = 0; x < 8; x++) g[y][x] = (x === 0 || y === 0 || x === 7 || y === 7) ? 3 : 0; }
      g[7][3] = 0; g[7][4] = 0; // doorway south
      return g;
    })(),
    entry: { x: 4, y: 5.8 },
    exit: { x: 4, y: 6.7, radius: 0.75, to: 'miedzno', spawn: { x: 5.42, y: 11.25 } },
    painted: 'lamphouse',
    figureTint: [255, 214, 158],
    solids: [[1, 1, 7, 1.5], [1, 1, 1.5, 7], [3.9, 3.8, 5.5, 4.8], [6.0, 1.9, 6.7, 2.4], [1, 6.2, 2.35, 7], [1.4, 5.0, 2.2, 5.5]],
    // Every lamp is somebody. One burns a colour the others don't.
    glows: [{ x: 4.25, y: 4.25, z: 0.78, size: 74 }, { x: 6.62, y: 1.99, z: 1.2, size: 46 },
      { x: 5.35, y: 1.15, z: 2.2, size: 62, tint: 0x5ef0c4, a: 0.9 },
      ...[0, 1, 2].flatMap((t) => [1.6, 2.8, 4.1, 6.2].map((x) => ({ x, y: 1.2, z: 0.98 + 0.6 * t, size: 76, a: 0.34 }))),
      ...[0, 1, 2].flatMap((t) => [2.1, 3.7, 5.3].map((y) => ({ x: 1.2, y, z: 0.98 + 0.6 * t, size: 76, a: 0.34 })))],
    npcs: [
      {
        id: 'golda_lamps', name: 'Golda', x: 4.6, y: 3.4, figure: 'golda', act: true, faces: 1, interactRadius: 2.0, // at the wick table
        when: () => (gameState.gameHour >= 20 || gameState.gameHour < 6) && !miedznoGathered(),
        dialogue() {
          const ms = gameState.miedznoState;
          if (ms.sawOddLamp && !ms.goldaOddLampTalk) {
            return { lines: [
              ">She doesn't look up from the wick she is trimming.",
              "You found it, then. Third shelf, ninth from the left.",
              "Every lamp in this room, I lit. That one, I didn't. It lit itself the night the hill closed its eye, and it has never once needed oil.",
              "The Regency inventoried this room twice. Both times, their count came out one lamp short. Their ledgers cannot see it.",
              ">She sets down the scissors, finally, and looks at you.",
              "We don't know whose it is. We keep attendance anyway. That's the whole of religion, if you ask me, which nobody does.",
              ">From under the attendance ledger she takes a worn copper stylus and folds your fingers around it.",
              "When you climb — and you will climb, you have that kind of face — the first stroke is the flame's. A yod, above. Small. The way a lamp looks from far off.",
            ], onClose: () => {
              ms.goldaOddLampTalk = true;
              miedznoStrokes().flame = true;
              try { addJournalEntry('lamp_odd'); addJournalEntry('stroke_flame'); } catch (e) {}
              try { saveGame(); } catch (e) {}
            }, };
          }
          return { lines: [
            "Mind your sleeves near the flames. These lamps have opinions about visitors' coats.",
            "Look, if you must. Count, if you dare. Counting goes strangely in here.",
          ] };
        },
      },
    ],
    examine: [
      { x: 5.35, y: 1.75, radius: 0.95, prompt: '[E] The odd lamp',
        name: 'The Odd Lamp',
        lines: [
          ">Third shelf, ninth from the left. Its flame is verdigris — the exact colour of the hill's tear-streak.",
          ">The glass is warm on the side facing the hill. The other side is cold.",
          ">It is burning without oil. The reservoir is dry, and has been, by the dust in it, for years.",
        ],
        action(scene) {
          gameState.miedznoState.sawOddLamp = true;
          try { saveGame(); } catch (e) {}
          scene.openDialogue('The Odd Lamp', this.lines, null, 'simple');
        } },
      { x: 6.35, y: 2.75, radius: 0.9, prompt: '[E] The attendance ledger',
        name: 'The Attendance Ledger',
        lines: [
          ">Names, in columns, in a fine hand. Not of the living — of the lamps.",
          ">Each has a wick-trimming date and a small note. 'Steady.' 'Guttered twice — his widow visited.' 'Burns tall on Fridays.'",
          ">The last line has no name. Just: 'the ninth one. steady. steady. steady.'",
        ] },
    ],
  },

  // ── INTERIOR: The Requisition Office — where the town is counted ───
  records_interior: {
    id: 'records_interior',
    name: 'The Requisition Office',
    subtitle: 'Forms are provided. Forms are the point.',
    isInterior: true,
    size: 9,
    map: (() => {
      const g = [];
      for (let y = 0; y < 9; y++) { g[y] = [];
        for (let x = 0; x < 9; x++) g[y][x] = (x === 0 || y === 0 || x === 8 || y === 8) ? 3 : 0; }
      g[8][4] = 0; g[8][5] = 0; // doorway south
      return g;
    })(),
    entry: { x: 5, y: 6.8 },
    exit: { x: 5, y: 7.7, radius: 0.75, to: 'miedzno', spawn: { x: 3.5, y: 23.1 } },
    painted: 'office',
    figureTint: [214, 226, 234],
    solids: [[1, 1, 8, 1.55], [3.1, 3.2, 7.75, 4.05], [1, 4.4, 1.7, 7.0], [3.5, 5.1, 6.3, 5.35], [6.7, 1, 8, 1.95]],
    // No fire here. The office is lit by nothing in particular.
    glows: [{ x: 7.25, y: 3.55, z: 1.12, size: 60, tint: 0xa8e8d0, a: 0.5 }],
    npcs: [
      {
        id: 'pin_office', name: 'Enumerator Pin', x: 5.2, y: 2.5, figure: 'pin', act: true, faces: 1, interactRadius: 2.0,
        when: () => gameState.gameHour >= 6 && gameState.gameHour < 20,
        dialogue() {
          const ms = gameState.miedznoState;
          if (!ms.pinOfficeTalk) {
            return { lines: [
              ">Behind the counter, Pin is holding one form up to the light as if it owed him something.",
              "Oh. You. Officially I have to ask if you're here to file. Nobody is ever here to file.",
              ">He lowers the form and his voice at the same time.",
              "You want to know about the sevens. Everyone decent eventually does. Eleven years ago the census sevens started going missing. Person number seven on any street. Seventh child. Seventh year of employment. The files exist — look, drawer after drawer — but page seven is always... elsewhere.",
              "The Overseer says it is a clerical artefact. I have started to think it is a door.",
              ">He stamps the form. The stamp says RECEIVED, though nothing has been.",
            ], onClose: () => { ms.pinOfficeTalk = true; try { addJournalEntry('sevens'); } catch (e) {} try { saveGame(); } catch (e) {} } };
          }
          return { lines: [
            "If the Overseer asks, you were filing. Take a form. Everyone should carry a form; they're better than permits and almost as good as doors.",
          ] };
        },
      },
    ],
    examine: [
      { x: 1.4, y: 3.6, radius: 0.95, prompt: '[E] The poster',
        name: 'The Poster',
        lines: [
          ">SURRENDER SENTIMENT. IT IS SAFER MELTED.",
          ">Below, in smaller print: charms of copper, thread, glass, or seed accepted at the crucible daily. Receipts provided. Grief processed in order of arrival.",
          ">Somebody has drawn, very faintly, in pencil, in the corner: a little bell. Ringing.",
        ] },
      { x: 6.7, y: 4.4, radius: 0.85, prompt: '[E] Ring the counter bell',
        name: 'The Counter Bell',
        lines: [
          ">You ring the bell. It makes a flat, administrative clink — copper, but copper that has given up.",
          ">Nobody comes. Somewhere in the files, something answers it with one soft knock.",
        ] },
      { x: 2.0, y: 1.9, radius: 1.1, prompt: '[E] The census drawers',
        name: 'The Census Drawers', requires: () => gameState.miedznoState.pinOfficeTalk,
        lines: [
          ">You slide one open while Pin is devoted to not noticing.",
          ">MIEDŹNO — RESIDENTS — VOL IV. The pages are numbered 1, 2, 3, 4, 5, 6, 8. The paper between 6 and 8 is not torn out. It is simply not there.",
          ">On page 8, the entries continue mid-sentence, as if the missing page is still happening somewhere.",
        ] },
    ],
  },

  // ── MIEDŹNO — the Copper Hill, v1 topology (Phase C per TOWN2_BRIEF) ──
  // The hill is not a hill. NE quadrant: the Sleeper's mass with a
  // switchback terrace path. Town in the crook of its arm. Requisition
  // Office SW. True z-level traversal lands with B8; v1 walks carved
  // paths on a blocked hill mass.
  miedzno: (() => {
    const N = 24;
    const g = [];
    for (let y = 0; y < N; y++) { g[y] = []; for (let x = 0; x < N; x++) g[y][x] = 0; }
    // Roads (they decide the sound of a footstep and the choice of a path)
    for (let x = 0; x < 17; x++) { g[11][x] = 1; g[12][x] = 1; }
    for (let y = 13; y < 20; y++) { g[y][13] = 1; g[y][14] = 1; }
    // Everything solid in the painted town, one mark per tile. The pines are
    // the forest's edge; the Sleeper lies in the north-east.
    ['#############...........', '#############...........', '#############...........',
      '...#...#...#............', '.#..#####...............', '....#####.#.............',
      '..#.#####...#...........', '....########............', '.....########...........',
      '.....########...........', '..##................#...', '........................',
      '#......................#', '............#...........', '.##...............##....',
      '.##.##...##.......##...#', '.........##.............', '..................##....',
      '.##...............##...#', '.##.....................', '...###..........##....#.',
      '...###..........##......', '#....###..##............', '..........##..#...#...##',
    ].forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') g[y][x] = 3; }));
    // The Sleeper: blocked, except where the town cut a way up him
    for (let y = 0; y <= 9; y++) for (let x = 13; x < N; x++) g[y][x] = 3;
    g[8][13] = 1; g[9][13] = 1;                       // the ramp onto his lower arm
    for (let x = 14; x <= 22; x++) g[8][x] = 1;       // along it
    g[7][21] = 1;                                     // steps between the arms
    for (let x = 15; x <= 22; x++) g[6][x] = 1;       // along the upper arm
    g[5][15] = 1;                                     // the wooden stair
    for (let x = 15; x <= 19; x++) g[4][x] = 1;       // the gallery under his eye
    // How high the ground is there (one unit is a person's height)
    const heightAt = (x, y) => {
      if (y > 10.15 || x < 13 || x >= 23) return 0;
      if (x < 14.05) return y >= 8 ? Math.max(0, Math.min(1, (10.15 - y) / 1.75)) : 0;
      if (y >= 9.2) return 0;
      if (x >= 21 && x < 22 && y >= 7 && y < 8.75) return 2 - (y - 7) / 1.75;
      if (y >= 7.3) return 1;
      if (x >= 15 && x < 16 && y >= 5 && y < 6.55) return 2 + 1.17 * (6.55 - y) / 1.55;
      if (y >= 5) return 2;
      return x < 20 ? 3.17 : 0;
    };

    return {
      id: 'miedzno',
      entry: { x: 3.2, y: 11.9 },   // in front of the raised barrier
      name: 'Miedźno',
      subtitle: 'The Copper Hill',
      size: N,
      map: g,
      heightAt,
      painted: 'miedzno',
      houses: [],
      shrines: [],
      markers: [],
      journalHeader: 'M I E D Ź N O',
      pageNumeral: 'II.',
      interiors: {}, patrols: [], checkpoints: [], charms: [], zLevels: null,
      doors: [
        { x: 9.6, y: 10.35, radius: 0.6, to: 'ladder_interior',
          prompt: '[E] Enter The Ladder' },
        { x: 5.42, y: 10.35, radius: 0.6, to: 'lamphouse_interior',
          prompt: '[E] Enter the lamp house',
          // The lamps are particular about strangers — Golda vouches first
          requires: () => gameState.miedznoState.met.golda },
        { x: 3.5, y: 22.4, radius: 0.6, to: 'records_interior',
          prompt: '[E] Enter the Requisition Office' },
      ],
      // First voice of the Copper Hill — examine beats + the climb
      examines: [
        // The climb — only once all three strokes are taught
        { x: 18.4, y: 4.6, radius: 1.5, prompt: '[E] Touch the eyelid',
          name: 'The Sleeper',
          requires: () => {
            const st = miedznoStrokes();
            return st.flame && st.breath && st.bread && !gameState.miedznoState.eyeOpened;
          },
          action(scene) { scene.playEyeOpening(); } },
        // After — the world remembers what happened here
        { x: 18.4, y: 4.6, radius: 1.5, prompt: '[E] The eyelid',
          name: 'The Sleeper',
          requires: () => gameState.miedznoState.eyeOpened,
          lines: [
            ">Closed again — but differently. The way a door is shut when someone means to come back through it.",
            ">The clay under your palm is warm, and the warmth follows your hand.",
          ] },
        { x: 18.4, y: 4.6, radius: 1.5, prompt: '[E] The tear-streak',
          name: 'The Tear-Streak',
          requires: () => !gameState.miedznoState.eyeOpened,
          lines: [
            ">The verdigris streak runs from the closed eye, as if the hill has been crying very slowly for a very long time.",
            ">Up close, the eyelid is not rock. It is clay. And it is warm.",
          ] },
        { x: 17.05, y: 10.3, radius: 1.1, prompt: '[E] The offering ledge',
          name: 'The Offering Ledge',
          lines: [
            ">Bread crumbs on a stone ledge by the sealed gate. Someone still tears a crust for the Skarbnik, quota or no quota.",
          ] },
        { x: 11.6, y: 15.8, radius: 1.0, prompt: '[E] The recipe shelf',
          name: 'The Recipe Shelf',
          requires: () => gameState.miedznoState.met.hana,
          lines: [
            ">Above the kiln's mouth: papers in a hand that refuses to resolve — until you catch them in the polished flat of the bread peel.",
            ">Reflected, they are recipes. Plain ones. Rye, water, salt, a stone of the oven's own. And under each, a name, and under each name: 'first loaf down.'",
            ">Written backwards, for a reader on the other side of the surface.",
          ],
          action(scene) {
            gameState.miedznoState.sawMirrorRecipes = true;
            try { saveGame(); } catch (e) {}
            scene.openDialogue('The Recipe Shelf', this.lines, null, 'simple');
          } },
        { x: 7.1, y: 23.1, radius: 1.2, prompt: '[E] The crucible',
          name: 'The Crucible',
          lines: [
            ">The pot is half full of surrendered charms. Copper remembers hands. Melted copper remembers nothing.",
            ">That is the point of it.",
          ] },
      ],
      // Listening posts for the Hour of Knocking (21:00-22:00)
      knockPosts: [
        { id: 'rail',  x: 19.2, y: 10.5, label: 'rail',
          pattern: [0, 620, 1500] },
        { id: 'stone', x: 17,   y: 8.3,  label: 'listening stone',
          pattern: [0, 450, 900, 1900] },
      ],
      // ── The residents (generic town-NPC system — see 11-game-townnpcs) ──
      npcs: (() => {
        const met = (id) => gameState.miedznoState.met[id];
        const meet = (id) => { gameState.miedznoState.met[id] = true; try { saveGame(); } catch (e) {} };
        return [
          {
            id: 'srulik', name: 'Srulik',
            dialogue() {
              const st = miedznoStrokes();
              if (met('srulik') && (gameState.miedznoState.knocksAnswered || []).length > 0 && !st.breath) {
                return { lines: [
                  ">He is waiting for you outside the study house, ledger shut. He has heard.",
                  "You answered it. At the rail, at the stone — it doesn't matter where. It knocked, and you knocked back the same, and now I am done pretending this is a hill.",
                  ">He sits down on the study house step, suddenly an old man.",
                  "The town built him. Before the Collapse. Every family gave copper; every family gave a name to be written into the clay. My grandfather held the pen. It was never meant to mine — it was meant to CARRY us out, all of us, the day the seam failed.",
                  "The seam failed early. He was not finished waking. So he lay down over it — over the whole mine, sixty men still under — and he held. He is still holding. Eleven years, and the Regency calls it geology.",
                  ">His inked fingers make one slow stroke in the air: a long diagonal, drawn at the pace of a sleeper's chest.",
                  "The second stroke is breath. When you write it, write it SLOW. He has earned a slow hand.",
                ], onClose: () => {
                  st.breath = true;
                  try { addJournalEntry('stroke_breath'); } catch (e) {}
                  try { saveGame(); } catch (e) {}
                }, };
              }
              if (!met('srulik')) {
                return { lines: [
                  ">The keeper of the study house looks at you the way one reads a difficult ledger: twice.",
                  "You have Elżbieta's knots in your walk. She wrote ahead. She always writes ahead.",
                  "Yes — the hill. No — not now. The office counts everyone who climbs, and you have been counted once already today.",
                  ">He shifts the ledger under his arm. His fingers are inked to the second knuckle.",
                  "Lodge at The Ladder. Ask Cyla for the room that isn't rented. Tell her the braid sent you.",
                  "And if you must know one thing about the hill tonight, know this: it was built kindly. Whatever they say now. It was built kindly, and it is very tired.",
                  ">You sense that, given one more question, he would talk about the golem until winter. You keep the question.",
                ], onClose: () => { meet('srulik'); try { addJournalEntry('srulik_referral'); } catch (e) {} } };
              }
              return { lines: [
                "The Ladder. Cyla. The braid sent you — those five words open more doors here than any permit.",
                "Go, before the office decides you're loitering with intellectuals.",
              ] };
            },
          },
          {
            id: 'golda', name: 'Golda',
            dialogue() {
              if (!met('golda')) {
                return { lines: [
                  ">The lamp house glows through its seams — dozens of small flames behind glass, banked for the night that is always coming.",
                  "Come in? No. Not yet. The lamps are particular about strangers.",
                  "Every miner who ever went down has a lamp here. We keep them lit. The Regency calls it sentimental combustion. We call it attendance.",
                  ">Through the doorway, one lamp at the back burns a colour the others don't.",
                  "You saw nothing. Good. You'll do.",
                ], onClose: () => meet('golda') };
              }
              return { lines: ["The lamps are counting. Don't interrupt them."] };
            },
          },
          {
            id: 'cyla', name: 'Cyla',
            dialogue() {
              if (!met('cyla')) {
                return { lines: [
                  "A room? We have rooms. We have one room I won't rent you, and now you'll want to know why, and I won't tell you, and you'll lodge here anyway just to wonder about it.",
                  "That's how it works. It's good for business.",
                  ">Her eyes go to your hand. She doesn't ask.",
                  "Eleven years ago a woman lodged here who paid in advance and never checked out. The room stays hers. The Regency lists it as 'vacant — administrative'. I list it as none of their business.",
                  "If the braid sent you — supper's at the bell, and the third stair creaks on purpose.",
                ], onClose: () => meet('cyla') };
              }
              return { lines: ["Supper at the bell. Mind the third stair — it creaks on purpose."] };
            },
          },
          {
            id: 'hana', name: 'Hana',
            dialogue() {
              const st = miedznoStrokes();
              if (met('hana') && gameState.miedznoState.sawMirrorRecipes && !st.bread) {
                return { lines: [
                  "You read the shelf. Good. Most people look at the peel, see their own face, and stop there. Faces are the least interesting thing a mirror does.",
                  "Backwards isn't hiding. Backwards is how you write for someone who reads from the other side. My grandmother baked for the mine. Every first loaf went down. Someone down there learned her hand — reflected.",
                  ">She dusts the flour from her fingers and takes your wrist, turning your hand palm up, businesslike.",
                  "The third stroke is bread's. A yod, below. Small, like a crumb, because the crumb is what's torn first and given first.",
                  "Now you have all the hands you need. Go up before you talk yourself out of it.",
                ], onClose: () => {
                  st.bread = true;
                  try { addJournalEntry('stroke_bread'); } catch (e) {}
                  try { saveGame(); } catch (e) {}
                }, };
              }
              if (!met('hana')) {
                return { lines: [
                  "Bread? The first loaf's not for sale. It goes up the hill. Don't ask — or DO ask. I'm not the Regency. Asking is allowed here.",
                  ">The kiln breathes heat at your back. Her forearms are a map of small healed burns.",
                  "You want to be useful, come at baking hour and carry. The hill likes people who carry.",
                  ">Above the kiln: a shelf of papers in a handwriting that only makes sense reflected in the polished side of the bread peel.",
                  "Family recipes. Backwards ones. Keeps them... fresh.",
                ], onClose: () => meet('hana') };
              }
              return { lines: ["Baking hour. Carry. The hill notices who carries."] };
            },
          },
          {
            id: 'mendel', name: 'Mendel',
            interactRadius: 1.9,
            dialogue(scene) {
              if (!met('mendel')) {
                return { lines: [
                  "You hear it?",
                  ">The boy has one ear an inch from the rail and doesn't look up.",
                  "It knocks. In the hour before the deep of night, it knocks. One — two — ... — three. Everyone thinks I'm counting carts.",
                  "Listen FIRST. That's the whole secret. It knocks, then you knock back the same. Not fast. The same.",
                  ">He taps the rail, soft: knock, knock — a held breath — knock.",
                  "The grown-ups answer at their doors at knocking hour. But the rail hears better. Rails always hear better.",
                ], onClose: () => meet('mendel') };
              }
              return { lines: [
                "One — two — ... — three. You'll get it. The hill is patient. It's been practising for eleven years.",
              ] };
            },
          },
          {
            id: 'vosk', name: 'Overseer Vosk',
            dialogue() {
              if (!met('vosk')) {
                return { lines: [
                  ">The Overseer looks up at the exact moment you decide not to approach.",
                  "Visitor. Your entry is logged; your permit is provisional; your presence is, for the moment, unobjectionable.",
                  "Miedźno produces copper and nostalgia. We requisition the former and discourage the latter. You will find the distinction easy to respect.",
                  ">Her pen does not stop. You realise it has not stopped once during the entire conversation.",
                  "Enjoy the hill. It is scheduled.",
                ], onClose: () => meet('vosk'), style: 'ornate' };
              }
              return { lines: ["Still unobjectionable. Keep it so."], style: 'ornate' };
            },
          },
          {
            id: 'pin', name: 'Enumerator Pin',
            dialogue() {
              if (!met('pin')) {
                return { lines: [
                  ">The Enumerator's fingers are inked to the second knuckle. He is recounting a column he has plainly already counted.",
                  "Oh — don't mind me. Four hundred and— hm. Hm. It's the sevens. The sevens in this town go missing.",
                  ">He looks at you one moment too long. Then he writes something down that is not a seven.",
                  "If anyone asks: you were never counted.",
                ], onClose: () => meet('pin') };
              }
              return { lines: ["You were never counted. Keep walking."] };
            },
          },
        ];
      })(),
      travels: [
        { x: 0.9, y: 11.8, radius: 1.2, to: 'wyrdow',
          prompt: '[E] Take the west road home to Wyrdów',
          // a few steps in, so that nobody arrives standing on the way back
          spawn: { x: 20.1, y: 11.5 },
          line: 'The road west smells of woodsmoke and thread.' },
      ],
      // The pictures are laid out in 13-painted-world; how they were made is in
      // tools/art
      dress(scene) { if (scene.hasPaint()) scene.paintMiedzno(); },
    };
  })(),
};
function activeTown() {
  return TOWNS[gameState.currentTown || 'wyrdow'] || TOWNS.wyrdow;
}

// ── QUEST STATE ─────────────────────────────────────────────────────
// Global quest object that all game elements read from. Mirrors a few
// fields in gameState so the existing systems (dialogue branches, NPC
// triggers) keep working unchanged.
// questState removed — gameState is the single authoritative source.

// All ritual / regency / observation / Ezra state lives on gameState.
// adjustAttention is the single helper for the hidden Regency meter.
function adjustAttention(amount, reason) {
  gameState.regencyAttention += amount;
  // Quiet by design — uncomment for debugging:
  // console.log('[regency]', reason, amount, '=>', gameState.regencyAttention);
  // Threshold crossings leave one diegetic tell each (GameScene consumes)
  if (gameState.regencyAttention >= 3)       gameState._attnTell = 'high';
  else if (gameState.regencyAttention <= -3) gameState._attnTell = 'low';
}

// ── Baba Elżbieta — NPC position & full dialogue tree ───────────────
// Per the bible: "Prickly matriarch of the Stitched Circle."
// She has five conversation states depending on quest progress.
const BABA = {
  cartX: 16.5,
  cartY: 11.2,
  interactRadius: 2.2,
};

// ── GAME STATE ──────────────────────────────────────────────────────
// Tracks quest progress, items, and which dialogue Baba should deliver.
// This is the single source of truth for Act 1's crossroads quest.
// ── Zuzka — child NPC at the crossroads ─────────────────────────────
// Age ~9. Sits on the idol base. Carries a jar of dead fireflies she
// insists are sleeping. Unnervingly calm. First contact in Wyrdów.
const ZUZKA = {
  cartX: CENTER + 0.75,   // on the edge of the idol's stone steps
  cartY: CENTER - 0.35,
  interactRadius: 2.0,
};

// ── Ezra the Cobbler — eastern edge of the crossroads ───────────────
// He is one of the Lamed-Vavnik. He thinks he is a cobbler.
// He is mending the same pair of boots through all of Act 1.
const EZRA = {
  // Moved north — sits just outside the Weaver's house on the northern row
  // of buildings, well clear of Baba Elżbieta on the eastern side.
  cartX: 7.3,
  cartY: 7.5, // under the awning of the top-left house, before its open window
  interactRadius: 2.2,
};

// ── Dziadek Józef — the old man at the end of the left wisp path ───
// Found only by following the LEFT wisps (the "truth" branch) past the
// dead tree on the north-eastern edge. He remembers the village from
// before the Regency and carries a half-burnt page of the Cure Codex.
const DZIADEK = {
  cartX: MAP_SIZE - 4.5,
  cartY: 3.5,
  interactRadius: 2.0,
};

// ── Marta the Herbalist / The Ibbur ─────────────────────────────────
// Sits outside her drying-shed on the western lane sorting bundled herbs.
// During the day she IS Marta. At dawn and dusk an Ibbur — a wandering
// righteous soul — speaks through her with eyes half-closed.
const MARTA = {
  cartX: 6.2,
  cartY: 13.5,
  interactRadius: 2.0,
};

// ── GAME STATE ──────────────────────────────────────────────────────
// Single authoritative source of truth for all game state — do not create parallel state objects
// Tracks quest progress, items, and which dialogue NPCs should deliver.
const gameState = {
  act: 1,                 // 1 = Wyrdów quest, 2+ = post-quest
  babaMetOnce: false,     // has the player spoken to Baba at all?
  knotsGiven: false,      // has Baba given the five thread knots?
  knotsPlaced: 0,         // 0–5: how many knots placed at road markers
  markersFound: [],       // ids of markers whose knots have been placed
  questActive: false,     // true once Baba hands over the thread
  questComplete: false,   // true after all 5 knots placed & codex revealed
  codexFragmentCollected: false, // true after Cure Codex fragment received
  hasGlassCharm: false,   // true after quest-complete dialogue
  hasBurntBraid: false,   // true after Act 2 repeat visit
  zuzkaMetOnce: false,    // has the player spoken to Zuzka at all?
  zuzkaSecondTalk: false, // did the player linger and talk again before Baba?
  zuzkaFarewellDone: false,// has the farewell scene (firefly) played?
  hasFirefly: false,       // did the player accept the firefly?
  firstVillageEntry: false, // becomes true after Zuzka's auto-approach has played
  inventory: [],

  // ── Memory Journal ──
  journal: {
    entries: [],        // array of entry IDs in collection order
    unread: [],         // array of unread entry IDs
    selectedEntry: null,// currently selected entry ID
  },

  // ── Observation mechanic ──
  observedZones: [],          // array of zone IDs already observed this session

  // ── Ritual system ──
  ritualState: {
    perimeter_walked: false,
    domovoi_offering_correct: false,
    domovoi_offering_attempted: false,
    noon_silence_kept: false,
    nocnica_found: false,
    wisp_choice: null,        // 'truth' | 'comfort' | 'ignored' | null
  },

  // ── Regency Attention ──
  regencyAttention: 0,        // negative = low visibility, positive = high visibility
  brelMode: 'neutral',        // 'low' | 'neutral' | 'high' — calculated at Codex collection
  brelArrivalDelay: 0,        // ms offset applied to Brel's arrival timer
  brelSceneFired: false,      // closing scene one-shot guard
  act1Complete: false,        // true only after the title card has played
  worldItemsTaken: [],        // ids of picked-up ground items (persisted)
  currentTown: 'wyrdow',      // active TownDefinition id (Phase B)

  // ── Miedźno (Act 2) ──
  miedznoState: {
    met: {},                  // npc id -> true after first talk
    knocksAnswered: [],       // knock post ids answered during the hour
    strokes: { flame: false, breath: false, bread: false }, // the aleph
  },
  regencyFired: {},           // per-trigger dedupe map; keys set true after firing

  // ── Ezra the Cobbler ──
  ezraState: {
    sceneShown: null,         // last scene id played: '1' | '1b' | '2' | '3' | '4' | '5' | '7' | '8'
    copperWireGiven: false,
    codexShown: false,
  },

  // ── Domovoi state ──
  domovoiState: {
    sceneShown: null,         // 0 | 1 (wrong) | 2 (correct first) | 3 (post-fragment) | 4 (post-Brel) | 5 (act2)
    sceneShownAct2: false,
    signpostFragmentFound: false,
  },

  // ── Dziadek Józef ──
  dziadekState: {
    revealed: false,        // becomes true once wisp_choice === 'truth'
    sceneShown: 0,          // 0 not met, 1 met, 2 page given, 3 farewell
    pageGiven: false,
  },

  // ── Marta / The Ibbur ──
  // Marta is a daytime herbalist. At dawn and dusk an ibbur (a benevolent
  // soul-passenger) speaks through her. Tracks which scenes have played
  // for each persona so the dialogue advances naturally.
  martaState: {
    martaScene: 0,            // 0 = not met, 1 = greeted, 2 = warned about Brel
    ibburScene: 0,            // 0 = not met, 1 = first message, 2 = farewell
    lastSeenAs: null,         // 'marta' | 'ibbur' — used to narrate the handover
    handoverShown: false,
  },

  // ── Game clock (real-time advancing) ──
  gameHour: 8.0,              // 0..24 decimal — starts at 8:00 AM on village entry
  wispsVisible: false,        // updated each game-hour
  iburActive: false,          // updated each game-hour
  _noonBellRung: false,       // one-shot guard per in-game day

  // ── Save system & settings ──
  hasSave: false,             // true once any save has been written
  musicVolume: 0.8,           // 0..1 — applied as master multiplier on MusicManager
  ambientVolume: 0.65,        // 0..1 — natural target for procedural ambient bed
  sfxVolume: 0.8,             // 0..1 — reserved for future SFX bus
  instantText: false,         // skip the dialogue typewriter entirely
  textScale: 1,               // 1 = normal, 1.2 = large dialogue text
};

// ── SAVE SYSTEM ─────────────────────────────────────────────────────
// Persists gameState into localStorage under 'wyrdow_save'.
// Settings live in 'wyrdow_settings' so they survive a New Game.
const SAVE_KEY = 'wyrdow_save';
const SETTINGS_KEY = 'wyrdow_settings';

// ── Save v2: town-scoped state namespacing ──────────────────────────
// The flat fields on gameState are the ACTIVE town's working state.
// stashTownState() copies them into gameState.towns[<town>] before a
// save or a journey; loadTownState() restores them on arrival. Interiors
// share their parent town's namespace.
const TOWN_SCOPED_FIELDS = [
  'markersFound', 'observedZones', 'worldItemsTaken', 'perimeterHits',
  'domovoiSequence', 'memoryFragments', 'ritualState', 'ezraState',
  'domovoiState', 'dziadekState', 'martaState', 'knotsPlaced',
  'questActive', 'questComplete', 'codexFragmentCollected', 'babaMetOnce',
  'knotsGiven', 'zuzkaMetOnce', 'zuzkaSecondTalk', 'zuzkaFarewellDone',
  'firstVillageEntry',
  // NOTE: miedznoState is deliberately NOT here — Wyrdów must see
  // fragment 2 to react to it. One arc, one truth, carried flat.
];
// The aleph is written in three strokes: a yod above, a diagonal vav,
// a yod below. Miedźno's three threads each teach one. Lazy-init so
// saves from before the strokes existed repair themselves on touch.
function miedznoStrokes() {
  const ms = gameState.miedznoState;
  if (!ms.strokes) ms.strokes = { flame: false, breath: false, bread: false };
  return ms.strokes;
}
function townKeyOf(townId) {
  const def = TOWNS[townId || gameState.currentTown || 'wyrdow'];
  if (def && def.isInterior && def.exit) return def.exit.to; // parent town
  return def ? def.id : 'wyrdow';
}
function stashTownState() {
  if (!gameState.towns) gameState.towns = {};
  const key = townKeyOf();
  const bucket = {};
  TOWN_SCOPED_FIELDS.forEach(f => {
    bucket[f] = JSON.parse(JSON.stringify(gameState[f] === undefined ? null : gameState[f]));
  });
  gameState.towns[key] = bucket;
}
function loadTownState(townId) {
  if (!gameState.towns) gameState.towns = {};
  const key = townKeyOf(townId);
  const bucket = gameState.towns[key];
  if (!bucket) return; // fresh town — flat fields keep their defaults
  TOWN_SCOPED_FIELDS.forEach(f => {
    if (bucket[f] !== null && bucket[f] !== undefined) {
      gameState[f] = JSON.parse(JSON.stringify(bucket[f]));
    }
  });
}

function saveGame() {
  try {
    stashTownState(); // keep the active town's namespace current
    const snap = JSON.parse(JSON.stringify(gameState));
    snap.saveVersion = 2;
    snap._savedAt = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(snap));
    gameState.hasSave = true;
    return true;
  } catch (e) { console.warn('saveGame failed', e); return false; }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); if (!raw) return false;
    const snap = JSON.parse(raw);
    Object.assign(gameState, snap);
    // Ensure journal structure for old saves
    if (!gameState.journal) gameState.journal = { entries: [], unread: [], selectedEntry: null };
    if (!gameState.journal.entries) gameState.journal.entries = [];
    if (!gameState.journal.unread) gameState.journal.unread = [];
    if (!gameState.worldItemsTaken) gameState.worldItemsTaken = [];
    // Save v2 migration: v1 saves had no town namespaces — the flat
    // fields ARE Wyrdów's state, so stash them under 'wyrdow'
    if (!snap.saveVersion || !gameState.towns) {
      gameState.towns = gameState.towns || {};
      const wasTown = gameState.currentTown;
      gameState.currentTown = 'wyrdow';
      stashTownState();
      gameState.currentTown = wasTown || 'wyrdow';
    }
    // MARKERS is a module const — rebuild its placed flags from the save
    // (they were previously never restored: knots were re-placeable and
    // visions replayed after every reload)
    try {
      MARKERS.forEach(m => { m.placed = (gameState.markersFound || []).includes(m.id); });
    } catch (e) {}
    // Repair: older saves could count a knot without recording where it was
    // tied (written mid-knot). Trust the places, not the count — the lost
    // knot can simply be tied again.
    if (!gameState.questComplete && !gameState.codexFragmentCollected
      && Array.isArray(gameState.markersFound)
      && (gameState.knotsPlaced || 0) !== gameState.markersFound.length) {
      gameState.knotsPlaced = gameState.markersFound.length;
    }
    // Repair: leaving during a vision used to lose its journal page
    MARKERS.forEach((m, i) => {
      const id = 'vision_' + (i + 1);
      if (m.placed && !gameState.journal.entries.includes(id)) {
        gameState.journal.entries.push(id);
        gameState.journal.unread.push(id);
      }
    });
    // Repair: a save taken mid-Brel-scene has brelSceneFired=true but the
    // ending never finished (act1Complete unset) — let it re-fire so the
    // Act 1 ending isn't permanently lost
    if (gameState.brelSceneFired && !gameState.act1Complete) gameState.brelSceneFired = false;
    // miedznoState went global (Wyrdów reacts to fragment 2). Older saves
    // kept per-town copies: adopt the richest one, strip the rest.
    try {
      let best = gameState.miedznoState;
      let bestLen = JSON.stringify(best || {}).length;
      Object.values(gameState.towns || {}).forEach(b => {
        if (b && b.miedznoState) {
          const len = JSON.stringify(b.miedznoState).length;
          if (len > bestLen) { best = b.miedznoState; bestLen = len; }
          delete b.miedznoState;
        }
      });
      if (best) gameState.miedznoState = best;
    } catch (e) {}
    // Fragment 2 predates its inventory item — repair on load
    if (gameState.miedznoState && gameState.miedznoState.fragment2Collected
      && !(gameState.inventory || []).includes('cure_codex_fragment_2')) {
      gameState.inventory.push('cure_codex_fragment_2');
    }
    gameState.hasSave = true;
    return true;
  } catch (e) { console.warn('loadGame failed', e); return false; }
}
function hasSavedGame() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
}
function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      musicVolume: gameState.musicVolume,
      ambientVolume: gameState.ambientVolume,
      sfxVolume: gameState.sfxVolume,
      instantText: gameState.instantText,
      textScale: gameState.textScale,
    }));
  } catch (e) {}
}
function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY); if (!raw) return;
    const s = JSON.parse(raw);
    if (typeof s.musicVolume === 'number') gameState.musicVolume = s.musicVolume;
    if (typeof s.ambientVolume === 'number') gameState.ambientVolume = s.ambientVolume;
    if (typeof s.sfxVolume === 'number') gameState.sfxVolume = s.sfxVolume;
    if (typeof s.instantText === 'boolean') gameState.instantText = s.instantText;
    if (typeof s.textScale === 'number') gameState.textScale = s.textScale;
  } catch (e) {}
}
loadSettings();

// ═══════════════════════════════════════════════════════════════════════
//  MEMORY JOURNAL — entry definitions + helper
// ═══════════════════════════════════════════════════════════════════════
function addJournalEntry(entryId) {
  if (!gameState.journal) gameState.journal = { entries: [], unread: [], selectedEntry: null };
  if (!gameState.journal.entries.includes(entryId)) {
    gameState.journal.entries.push(entryId);
    gameState.journal.unread.push(entryId);
    try { saveGame(); } catch (e) {}
    // Quiet toast so the player knows the journal has something new
    try {
      const gs = game.scene.getScene('GameScene');
      if (gs && gs.scene.isActive() && gs._showJournalToast) gs._showJournalToast();
    } catch (e) {}
  }
}

const JOURNAL_ENTRIES = {
  // ── Visions ──
  vision_1: {
    title: 'The Hands at the Crossroads', type: 'vision', category: 'Vision',
    text: "I looked at my hands and one of them was answering a question I hadn\u2019t asked yet. Someone stopped the woman who was writing. Someone with larger hands and a calm voice. It isn\u2019t time, they said. I am beginning to think it never was, for them.",
  },
  vision_2: {
    title: 'The Counting Child', type: 'vision', category: 'Vision',
    text: "A child counting in three languages, stopping at three. A door with wrong light under it. The counting resumed after the door closed \u2014 quieter, but it resumed. That matters. The counting resumed.",
  },
  vision_3: {
    title: 'The Laboratory Window', type: 'vision', category: 'Vision',
    text: "Someone understood something important and was about to show me their face. The vision ended there. I think that\u2019s deliberate. I think I have to earn the rest.",
  },
  vision_4: {
    title: 'The Runner in the Night', type: 'vision', category: 'Vision',
    text: "Five pieces. Five towns. They can\u2019t search everywhere. The person running knew exactly what they were doing. The cold lights behind them did not need to hurry. That detail stays with me.",
  },
  vision_5: {
    title: 'The Last Song', type: 'vision', category: 'Vision',
    text: "They sang until they couldn\u2019t. Then one voice kept going. Then silence. Then someone said: you are carrying it now. I didn\u2019t choose this. I am choosing to carry it anyway. I think that\u2019s the difference.",
  },
  // ── NPC revelations ──
  baba_revelation: {
    title: 'Baba El\u017Cbieta: The Roads Are Wrong', type: 'npc', category: 'Conversation',
    text: "She read my fate from a burnt braid and told me not to be flattered that the mark chose me. She said it chose someone ordinary enough not to break. I am trying to decide if that\u2019s an insult. I don\u2019t think it is.",
  },
  ezra_boots: {
    title: 'Ezra: The Boots Without an Owner', type: 'npc', category: 'Conversation',
    text: "He has been mending the same boots for eleven years. He says the owner will come back eventually. He says this with complete certainty. The sole pattern matches someone from the third vision. I didn\u2019t tell him. I\u2019m not sure he needs to know.",
  },
  domovoi_watching: {
    title: 'The Domovoi: Eleven Days of Watching', type: 'npc', category: 'Conversation',
    text: "A house spirit, two hundred years old, frightened by a man with a clipboard. Not because he\u2019s cruel, he said. Because he\u2019s certain. I keep thinking about that. Certainty as the thing that doesn\u2019t stop.",
  },
  ibbur_rivka: {
    title: 'The Ibbur: Rivka\u2019s Name', type: 'npc', category: 'Conversation',
    text: "She borrowed someone else\u2019s voice to tell me: the cure worked. The Regency erased it not because it failed but because it required something they couldn\u2019t control. Belief. Community. The old ways working. Her name was Rivka. I will not forget it.",
  },
  nocnica_cost: {
    title: 'Nocnica: What the Mark Costs', type: 'npc', category: 'Conversation',
    text: "She watched my hand the entire time. Not my face. She had seen the mark before, on someone who didn\u2019t reach the end. She said that person made it far enough. I am still deciding what far enough means.",
  },
  // ── Observations ──
  observe_idol: {
    title: 'The Idol\u2019s Eyes', type: 'observe', category: 'Discovery',
    text: "They were closed when I arrived. I am certain of this. They are open now. I have decided not to think too hard about when the change happened.",
  },
  observe_board: {
    title: 'The Board Replaced From Inside', type: 'observe', category: 'Discovery',
    text: "One board on the inn window is newer than the others. It was replaced from the inside. The Domovoi doesn\u2019t touch the ground. Something is maintaining that building carefully. I find this more comforting than I probably should.",
  },
  observe_firefly: {
    title: 'The Firefly That Matches the Mark', type: 'observe', category: 'Discovery',
    text: "Zuzka\u2019s jar contains several fireflies. One pulses in the same rhythm as the mark on my hand. She has been carrying it for some time. I don\u2019t think she knows what it means. I don\u2019t think I do either.",
  },
  observe_drawing: {
    title: 'The Drawing Behind the Cloth', type: 'observe', category: 'Discovery',
    text: "Baba keeps a charcoal drawing behind a cloth on her wall. It is a hand, and on the palm — drawn with more care than anything else in that careful house — is my mark. She was not surprised when I arrived. She had been looking at me for years.",
  },
  // ── Document ──
  doc_rivka: {
    title: 'Project RIVKA \u2014 Internal Memorandum', type: 'document', category: 'Document',
    text: "They knew before the Collapse. They were watching before they had a reason to watch. Which means someone told them. The report says the methodology is more viable than expected. It says this like a warning to itself.",
  },
  // ── Ritual ──
  ritual_roads: {
    title: 'The Roads Remember', type: 'ritual', category: 'Ritual',
    text: "The roads straightened. Not dramatically \u2014 just became more certain about where they go. Po\u0142udnica appeared at noon and looked at my hand and nodded. Baba El\u017Cbieta\u2019s bells rang on their own. I think I did something real today.",
  },
};

// ── Miedźno entries (Act 2) — grouped under M I E D Ź N O in the journal ──
Object.assign(JOURNAL_ENTRIES, {
  baba_names: {
    title: 'Six Knots and a Seventh', type: 'npc', category: 'Conversation', town: 'wyrdow',
    text: "I said the names aloud in Baba's half-packed house — she would not let me show her paper. Her hands tied six knots in blue thread while she pretended not to listen. She knew Rivka: the thread-seller who stopped coming when the mine closed. And she said the thing she has hated suspecting for thirty years — the Cure is not a tincture. It is a recipe of attendances, which cannot be confiscated, only interrupted. I carry the braid now. Six knots. The seventh is mine to tie, when I learn the name. She looked at my hand when she said it.",
  },
  stroke_flame: {
    title: 'The First Stroke: Flame', type: 'npc', category: 'Conversation', town: 'miedzno',
    text: "Golda gave me a worn copper stylus and the first stroke of a letter: a yod, above, small — the way a lamp looks from far off. Every lamp in her house is somebody kept lit. The stroke is attendance, written down.",
  },
  stroke_breath: {
    title: 'The Second Stroke: Breath', type: 'npc', category: 'Conversation', town: 'miedzno',
    text: "Srulik stopped pretending it is a hill. The town BUILT him, before the Collapse — every family gave copper and a name, and Srulik's grandfather held the pen. He was made to carry the town out; the seam failed before he finished waking, so he lay down over the mine and held. Eleven years. The second stroke is the long diagonal, drawn slow. He has earned a slow hand.",
  },
  stroke_bread: {
    title: 'The Third Stroke: Bread', type: 'npc', category: 'Conversation', town: 'miedzno',
    text: "Hana's grandmother baked for the mine, and someone down there learned her hand reflected — that is why the recipes are written backwards. The third stroke is a yod, below, small like a crumb, because the crumb is torn first and given first. I have all three strokes now. The hill is waiting.",
  },
  sleeper_eye: {
    title: 'The Eye Opened', type: 'observe', category: 'Discovery', town: 'miedzno',
    text: "I wrote the aleph on the eyelid in three strokes — flame, breath, bread — and the hill opened its eye. It was not like being seen. It was like being counted, by something that has never lost count of anyone. Then the lid came down slow, a sleeper turning over, and the tear-streak ran dry for the first time in eleven years.",
  },
  fragment_two: {
    title: 'Cure Codex — The Second Fragment', type: 'quest', category: 'The Cure', town: 'miedzno',
    text: "Seven names, arranged like a recipe, held in the amber of the Sleeper's iris. Not ingredients — attendances. To be read reflected, the way Hana reads. Attended nightly, the way Golda attends. Answered the same, not fast, the way the hill answers. The seventh line is empty — VACANT, you might say. ADMINISTRATIVE. The Cure is not a substance. It is a way of keeping people lit.",
  },
  one_short: {
    title: 'One Entry Short', type: 'observe', category: 'Discovery', town: 'miedzno',
    text: "The Overseer's ledger came out one entry short on the evening I left. The Enumerator looked at me for as long as it takes to read a name, and wrote nothing. I think that was the bravest thing anyone did in Miedźno all week.",
  },
  ladder_room: {
    title: 'The Room That Stays Hers', type: 'observe', category: 'Discovery', town: 'miedzno',
    text: "At the head of The Ladder's stairs there is a door marked VACANT — ADMINISTRATIVE, and under it, in pencil, in a second hand: no. Eleven years ago a woman lodged here, paid in advance, and went up the hill. Cyla keeps the room made. The lock is polished from being checked, never from being opened. Some vacancies are a kind of attendance.",
  },
  lamp_odd: {
    title: 'The Ninth Lamp', type: 'observe', category: 'Discovery', town: 'miedzno',
    text: "In the lamp house, third shelf, ninth from the left: a flame the colour of the hill's tear-streak, burning steady in a lamp with no oil. Golda didn't light it. It lit itself the night the hill closed its eye, and the Regency's inventories cannot see it. The lamp keepers keep attendance on it anyway. 'Steady. Steady. Steady.'",
  },
  sevens: {
    title: 'The Missing Sevens', type: 'npc', category: 'Conversation', town: 'miedzno',
    text: "Enumerator Pin, quietly, behind the counter: eleven years of census files where page seven is always elsewhere. Not torn out — simply not there, while the entries on page eight continue mid-sentence. The seventh person on any street. The seventh child. The Overseer calls it a clerical artefact. Pin has started to think it is a door.",
  },
  srulik_referral: {
    title: 'Srulik: Written Ahead', type: 'npc', category: 'Conversation', town: 'miedzno',
    text: "The keeper of the study house read me twice before speaking once. Baba wrote ahead — she always writes ahead. He would not talk about the hill with the office watching, but he said one thing anyway, quietly, like a man leaving a door unlocked: it was built kindly. And it is very tired.",
  },
  knock_first: {
    title: 'The Hill Knocks Back', type: 'observe', category: 'Discovery', town: 'miedzno',
    text: "In the hour before the deep of night, something under Miedźno knocks. Mendel taught me the whole secret in one sentence: listen first, then knock back the same. Not fast. The same. I answered at the rail and the rail answered back — and something very large shifted its attention half a degree toward me.",
  },
});

// ── CUSTOMS — the folklore appendix (Black Book's most-loved idea) ──
// Unlocked when a ritual completes: what the custom IS, in the world's
// own memory. The traveller records what the locals half-remember.
Object.assign(JOURNAL_ENTRIES, {
  custom_perimeter: {
    title: 'Custom: Walking the Bounds', type: 'custom', category: 'Custom',
    text: "The old villages walked their own edges once a year — obchod granic, the beating of the bounds — sunwise, always sunwise, so the fields would know their keepers and the wards would know their names. The Regency calls it trespass-adjacent perambulation. The wards call it being greeted. I walked it. Something noticed.",
  },
  custom_offering: {
    title: 'Custom: Bread First, Always Bread', type: 'custom', category: 'Custom',
    text: "For the domowik — the house's grandfather-spirit — the order is the courtesy: bread, that the house never hunger; salt, that the friendship never spoil; then one thing that matters to you, so the spirit knows you are not paying a toll but keeping company. Zuzka's grandmother was strict about the order. Now I understand she was being polite to someone.",
  },
  custom_noon: {
    title: 'Custom: The Noon Silence', type: 'custom', category: 'Custom',
    text: "The południca walks the field-roads at midday, and the old rule is not to hide but to REST — to stop the scythe, still the tongue, and let the hour pass through you. Noon is hers the way midnight belongs to others. The village stops. Even the chickens. The custom is not fear. It is manners.",
  },
  custom_nocnica: {
    title: 'Custom: What Watches After Dusk', type: 'custom', category: 'Custom',
    text: "Nocnice come with the dark at the edges of settled places, and the lore is exact: they are drawn to motion and quieted by stillness. The old mothers did not bar the door against them — they sat still by the marsh and let themselves be seen. What watches from the corner of your eye is shy, not cruel. Baba said there was a difference. She was right.",
  },
  custom_wisps: {
    title: 'Custom: The Lights That Ask', type: 'custom', category: 'Custom',
    text: "Błędne ognie — the wandering fires. The rationalists said marsh-gas; the old folk said souls with one errand left. Both agreed on the rule: the lights do not lead you anywhere. They ask you to CHOOSE, and the choosing is the point. Truth's road is longer. It was longer for them too.",
  },
});

// Display names for inventory item ids — shown in the journal's
// "Carried" section on the left page.
const ITEM_NAMES = {
  thread_knots:          'Enchanted Thread Knots',
  cure_codex_fragment_1: 'Cure Codex Fragment',
  cure_codex_fragment_2: 'Cure Codex Fragment II',
  waiting_braid:         'The Waiting Braid',
  glass_charm:           'Glass Charm',
  firefly:               'Sleeping Firefly',
  burnt_braid:           'Burnt Braid',
  copper_wire:           'Copper Wire',
  codex_page_burnt:      'Burnt Codex Page',
  bread:                 'Bread',
  salt:                  'Salt',
  memory_fragment:       'Memory Fragment',
};
function itemDisplayName(id) {
  if (ITEM_NAMES[id]) return ITEM_NAMES[id];
  // Fallback: prettify the raw id
  return String(id).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

gameState.hasSave = hasSavedGame();
window.saveGame = saveGame;
window.loadGame = loadGame;

// ── Game clock constants ───────────────────────────────────────────
// 1 game-hour = 2 real minutes (full day = 48 real minutes)
const GAME_HOUR_MS = 2 * 60 * 1000;
const TIME_WINDOWS = {
  dawn:      { start: 6,  end: 7  },
  morning:   { start: 7,  end: 12 },
  noon:      { start: 12, end: 13 },
  afternoon: { start: 13, end: 19 },
  dusk:      { start: 19, end: 20 },
  night:     { start: 20, end: 24 },
  latenight: { start: 0,  end: 6  },
};
function isTimeWindow(name) {
  const w = TIME_WINDOWS[name];
  if (!w) return false;
  return gameState.gameHour >= w.start && gameState.gameHour < w.end;
}

// ── BABA'S DIALOGUE SCRIPTS ────────────────────────────────────────
// Full dialogue tree from the game script. Each state returns an array
// of lines. Stage directions in [brackets] become italic system text.
// ">" prefix marks a line as a stage direction (rendered differently).

const BABA_DIALOGUE = {

  // ─── SCENE 1: First Meeting ───────────────────────────────────────
  // Triggered when the player approaches for the first time.
  // Baba reads the player's fate, explains the crossroads quest,
  // and gives them five enchanted thread knots.
  firstMeeting: [
    ">The door opens before you knock.",
    "Wipe your feet. Both of them.",
    ">You step inside.",
    "Sit. Don't touch the braids. Don't touch the jars. Don't touch that either — I don't know what that is anymore and neither should you.",
    ">She looks at your hand without being asked.",
    "Yes, I can see it. I'm old, not blind. There's a difference, though my nephew has never understood this.",
    ">She sits. Picks up a braid. Holds it over a candle flame.",
    "Hold still. I'm going to read you. It won't hurt. It might itch. If you smell something burning that isn't the braid, tell me immediately.",
    ">The braid catches. She watches the smoke.",
    "Hmm.",
    ">A long pause.",
    "You didn't come here on purpose, did you. No. The road brought you. The road has been doing that since the Collapse — taking people where they're needed rather than where they're going. Rude, but effective.",
    "The mark on your hand is old. Older than you. Older than this village. It was waiting for someone to be ordinary enough to carry it without breaking. Apparently that's you. Try not to be flattered.",
    "The roads here are wrong. Have been since the Collapse. Five paths, none of them true anymore. Something was cut that should have been knotted. Or knotted that should have been cut. Either way, the paths don't remember where they go, and that means the things that use paths — spirits, memories, the occasional lost cure — can't find their way either.",
    "You're going to fix it. Before you ask why you — don't. The mark chose. I didn't. I would have chosen someone taller.",
    ">She produces five thread knots — blue, faintly damp — and places them on the table one by one.",
    "Five knots. Five markers around the village. You'll know them when you see them — they'll make your hand itch. Place a knot at each one. Don't rush. Południca owns the noon hour and she doesn't like rushing. Or noise. Or questions. You'll do fine.",
    "When you're done, come back. I'll have something for you. I've had it for eleven years. I was beginning to think no one was coming.",
    ">She turns away — conversation over.",
    "Close the door on your way out. The domovoi gets anxious when it's open too long.",
  ],

  // ─── SCENE 3: Mid-Quest Check-ins ────────────────────────────────
  // Triggered when the player returns before placing all five knots.

  // 0–1 knots placed
  checkIn_early: [
    "You're back already? Did you forget something? ...You forgot where to go, didn't you. The markers will itch your hand. Walk slowly. Pay attention. The village will show you.",
    "And when you have a spare evening — walk the village bounds. All the way round, sunwise. The old wards remember who bothers to greet them.",
  ],

  // 2–3 knots placed
  checkIn_mid: [
    "You can feel it, can't you? The roads pulling a little straighter. Like a spine after a long sleep. Good. Keep going. You're doing well. Don't tell anyone I said that.",
    "One more thing. If you're out past dusk near the marsh — the quiet places — stand still a while. What watches from the corner of your eye is shy, not cruel. There's a difference.",
  ],

  // 4 knots placed
  checkIn_almost: [
    "One more. The last one is the hardest to find — not because it's hidden, but because you'll walk past it twice thinking it's just a tree. It isn't just a tree. Nothing in Wyrdów is just anything.",
  ],

  // ─── SCENE 4: Quest Complete ──────────────────────────────────────
  // Triggered when the player returns after placing all five knots.
  // Baba reveals the Cure Codex fragment, gives the glass charm,
  // and points the player toward Miedźno and Pławica.
  questComplete: [
    ">She is standing at the window. She doesn't turn around.",
    "I felt it. The moment the last knot caught. Like a shoulder clicking back into place. The village felt it too — they won't know what changed, but they'll sleep better tonight. They always do when the roads remember themselves.",
    ">She turns. She's holding a woven amulet — small, dense, clearly very old.",
    "I found this eleven years ago in the lining of my mother's coat. She'd sewn it there and never told me. My mother kept secrets the way other women kept recipes — carefully, and with the assumption that someone would eventually need them.",
    ">She holds it out. You take it.",
    "Open it. Carefully. The thread on the left side is load-bearing.",
    ">You open the amulet. Inside: the first Cure Codex fragment — one page, folk art over technical diagrams, both only half-legible.",
    "I don't know what it says. I've spent eleven years not knowing. What I do know is that four more pieces exist, and that they were scattered deliberately, and that whoever scattered them was either very frightened or very careful. Possibly both.",
    "Miedźno has one — the copper hill. Ask for Srulik. Don't let him talk about the golem for more than an hour or you'll be there until winter. Pławica may have another, though getting a straight answer out of anyone on that marsh is its own kind of quest.",
    "The others — I don't know yet. But the roads are straighter now. Things will find their way to you more easily. Including trouble, so be thoughtful.",
    ">She presses a small glass charm into your hand — on a cord, cloudy green, faintly warm.",
    "If you meet a Wellness Officer — and you will — tuck your marked hand into your sleeve and hold this against your palm. It won't fool them indefinitely. But indefinitely isn't what we need. We need enough time. That's all anyone ever needs.",
    ">She sits back down. Picks up a new braid.",
    "Go. The roads are waiting. And eat something before you leave — you look like you've been unconscious in a ditch.",
    ">A beat.",
    "...I made soup. It's on the stove. Don't read anything into it.",
  ],

  // ─── SCENE 5: Act 2+ — First Return ──────────────────────────────
  // Act 1 is over and the traveller has not left yet
  act2_beforeRoad: [
    ">She looks at you, then at the east road, then at you again.",
    "Miedźno. Srulik. I have said it once already, and I don't enjoy repeating good advice.",
  ],

  // Optional callback scene for later acts.
  // Baba gives the burnt braid keepsake.
  act2_firstReturn: [
    "You came back. I didn't think you would. I hoped, but I'm old enough not to confuse hoping with expecting.",
    "Sit down. Tell me what the roads showed you. Leave nothing out — even the parts that don't make sense. Especially those parts.",
    ">After you share your progress.",
    "Hmm. Yes. I suspected. My mother suspected before me. There's a difference between a cure that fails and a cure that is made to fail. One is tragedy. The other is a choice someone made and hoped you'd never find out about.",
    "You're going to find out about it. That's what the mark is for.",
    ">She stands, slower than before.",
    "I won't be here when you come back next time. Don't make that face — I'm not dying. I'm moving. The Regency has filed a compliance review on the village and I have approximately four days before they send someone who actually knows what they're looking for. I'll be in the forest. The domovoi knows where.",
    "The Stitched Circle will carry on. We always do. That's rather the point of us.",
    ">She presses something small into your hand — a burnt braid, tied into a bracelet.",
    "My mother's. Keep it. When you reach the Tenth City — and I believe you will — burn it at the gate. She always wanted to see what was inside. One of us should get to.",
  ],

  // The return with the second fragment — the names, said aloud
  act2_names: [
    ">Half the jars are in crates. She is packing the house the way she does everything: furiously, and in the correct order.",
    ">You start to unfold what the hill gave you. She puts her hands behind her back, like a woman refusing to touch a hot stove.",
    "Not on paper. Paper can be requisitioned. Say them.",
    ">So you say them, the way the eye held them: Rivka. Icyk. Sura. Mendel the Elder. Bronia. Szymon. And the seventh line, held open.",
    ">Somewhere in the middle, her hands come out from behind her back, find a length of blue thread, and begin — without her once looking down — to tie knots.",
    "Rivka. There was a Miedźno thread-seller at the autumn fairs. Wouldn't sell to just anyone — you had to show her your mending first. When the mine closed she stopped coming, and I let myself believe that towns simply drift.",
    ">The needle-quick fingers stop on the sixth knot.",
    "So. The Cure is not a tincture. I have suspected that for thirty years and hated every single day of the suspicion. A recipe of attendances. Kept lit. Read reflected. Answered the same, not fast. A thing that cannot be confiscated — only interrupted.",
    ">She holds the thread up between you: six knots, and a seventh length left deliberately smooth.",
    "Carry it. When you learn who the seventh is — and child, I am very much afraid you already suspect — you will tie that knot yourself. My hands would want to do it for you. It is not mine to do.",
    ">She looks at the mark on your hand exactly one moment too long. Then she is loudly busy with jars.",
  ],

  // Act 2+ repeat visits once the names have been said
  act2_afterNames: [
    "Six knots. Keep them dry, keep them named, keep walking.",
    "The Circle is stitching your seven into the waystones — quietly. If an attendance can be interrupted, then an attendance in forty places is forty separate interruptions, each requiring its own form. We have become very fond of paperwork, suddenly.",
    "Go on, cure-bearer. The seventh knot is waiting for its name.",
  ],

  // Subsequent Act 2+ visits after giving the braid
  act2_repeat: [
    "Still alive? Good. I'd hate to have wasted a perfectly good braid on a corpse.",
    "The Stitched Circle sends its regards. We've been strengthening the waystones since you fixed the roads. The village sleeps easier now.",
    "Południca appeared at noon yesterday. Full form, scythe and all. She looked toward the east road and nodded. I think that's approval. With her, it's hard to tell.",
    "Go on, cure-bearer. You don't need my permission. But you have it anyway.",
  ],
};

// ── EZRA'S DIALOGUE SCRIPTS ─────────────────────────────────────────
// Eight conversation states + a Codex-show interaction. Stage directions
// are prefixed with ">". Choice objects offer the player options.
const EZRA_DIALOGUE = {
  // ─── SCENE 1: First Meeting ──────────────────────────────────────
  scene1: [
    ">He doesn't look up from the boots.",
    "Sit down if you like. I don't charge for company.",
    ">He holds the boot up to the light, squints at the sole, sets it back down.",
    "You've got the look of someone who arrived somewhere they didn't intend to. It's in the way you're standing. Like you're not sure the ground is going to stay where you put it.",
    ">He looks up briefly — warm eyes, not unkind, slightly amused.",
    "Let me see your shoes.",
    { type: 'choice', options: [
      { label: 'Hold out your shoes.',
        response: [
          "Mm. Come a long way recently. Not in distance — in circumstance. The heel on the right is worn outward, which means you've been turning away from something repeatedly. Not running. Just... angling away. Like you keep deciding not to decide.",
          ">He sets down his needle.",
          "The left is more worn than the right, which means you lead with doubt and follow with conviction. That's not a bad way to be. Safer than the opposite.",
          ">He picks the needle back up.",
          "You're in the right place, for what it's worth. Which in my experience is quite a lot.",
        ]},
      { label: "I'd rather not.",
        response: [
          "That's fine. Shoes tell the truth and sometimes people aren't ready for that.",
          ">He keeps working.",
          "Come back when you've walked a bit more. The village has a way of giving people things to think about. You'll have more to show me after.",
        ]},
      { label: 'What do shoes tell you?',
        response: [
          "Everything a person won't say out loud. Where they've been, what they were feeling when they went there, whether they were moving toward something or away from it. Fear wears differently than hope. Grief leaves a very specific pattern on the inner sole — people don't realise how much of sadness lives in the feet.",
          ">Small smile.",
          "My wife used to say I paid more attention to shoes than to faces. She wasn't wrong. Faces can lie. Shoes have no reason to.",
        ]},
    ]},
  ],

  // ─── SCENE 1B: First meeting AFTER perimeter walk ────────────────
  scene1b: [
    ">Ezra looks up the moment you approach — before you speak.",
    "You walked the whole boundary. I felt it — the village settles differently when someone takes the time. Like a held breath releasing.",
    ">He sets the boots aside entirely — unusual.",
    "Sit down properly. I have something to tell you and I want to say it right.",
    ">He looks at your shoes for a long moment.",
    "You've been turning away from something — you know that. But underneath the turning-away pattern, there's something else. A very old wear mark. Not from your walking. From someone else's. Which means you're carrying something that was put in motion before you were part of it.",
    ">He reaches into his apron pocket and produces a small piece of copper wire, coiled neatly.",
    "Someone left this with me eleven years ago. Asked me to give it to the next person who walked the whole boundary. Said they'd know what it was for. I've been waiting.",
    ">He holds it out.",
    "I don't know what it does. I'm a cobbler. But they were very specific about the boundary-walking. Very specific.",
    "Good. I always wondered if anyone would come. It gets heavy, holding things for people who might not arrive.",
    ">Small exhale — something released.",
    "The boots I'm mending belong to the same person, I think. They left in a hurry. They'll come back for them, or they won't. Either way the boots will be ready.",
  ],

  // ─── SCENE 2: After Quest Begins, knots_placed = 0 ───────────────
  scene2: [
    "The thread-work. Yes. The roads have needed it for a while — you can feel it in the cobblestones, or you could if we had cobblestones. The dirt knows.",
    ">He doesn't look up.",
    "The markers will find you as much as you find them. That's how the old paths work. Walk slowly. Pay attention to where your feet want to go.",
    ">Beat.",
    "The east road marker is near the dead tree. In case your feet are uncertain.",
  ],

  // ─── SCENE 3: Mid-quest, knots 2-3 ───────────────────────────────
  scene3: [
    "I can feel the roads pulling straighter. It's subtle — like a table with one short leg being shimmed. Most people won't notice. But I notice. The ground notices.",
    ">He holds the boot up to light again.",
    "The visions you're seeing at the markers — don't try to understand them yet. They're not for understanding right now. They're for carrying. Understanding comes later, if you're lucky and patient. Usually in that order.",
    ">He looks up briefly.",
    "Are you eating? You look like someone who forgets to eat when they're thinking. That's an old habit of people who care too much about the wrong things in the right direction.",
  ],

  // ─── SCENE 4: After all knots placed ─────────────────────────────
  scene4: [
    "There. Can you feel that?",
    ">He sets the boots down on the ground beside him — the first time he's not holding them.",
    "The roads remember where they go now. Things will find their way here more easily. Good things and difficult things. The roads don't discriminate. They just connect.",
    ">He looks at your shoes again — longer than usual.",
    "Your shoes look different now. The heel pattern changed. You're not turning away from something anymore. You're turned toward it.",
    ">Small smile — warm, slightly sad.",
    "That's the harder stance, in my experience. Turning toward things. The shoes wear faster. But they wear true.",
    ">He picks the boots back up.",
    "Go see Baba Elżbieta. She's been holding something for eleven years. It would be unkind to make it twelve.",
  ],

  // ─── SCENE 5: After Codex Fragment collected ─────────────────────
  scene5: [
    "You have it. I can tell — not from the shoes this time. From the way you're holding yourself. Like you've picked up something heavier than it looks.",
    ">He keeps working.",
    "The Codex pages were scattered by someone who was running. I think you know that now. What you don't know yet is that running was the right choice — not the brave choice, not the comfortable choice, but the right one. There's a difference.",
    ">He pauses — needle still.",
    "Miedźno will be harder than Wyrdów. The copper hill holds older things. Srulik is a good man but he's been alone with his grief for a long time. Be patient with him.",
    ">He resumes.",
    "And eat something before you go. I'm serious about that.",
  ],

  // ─── SCENE 7: Showing the Codex fragment ─────────────────────────
  scene7_showCodex: [
    ">Ezra looks at the page for a long time without touching it.",
    "I've seen this handwriting before. Not this page — a different page. Someone showed me a different page eleven years ago and asked me if I could read it.",
    ">He looks up.",
    "I couldn't. I'm a cobbler. But I remembered the handwriting because it moved like someone who was writing fast and carefully at the same time. The way you write when you're afraid of running out of time.",
    ">He looks back at the boots in his lap.",
    "She had good shoes. Practical. The soles were reinforced — she'd done it herself, added an extra layer. Someone who planned to walk a long way.",
    ">Beat.",
    "I don't know where she went. I hope the shoes held.",
  ],

  // ─── SCENE 8: Wellness Officer scene (post-Brel) ─────────────────
  scene8_postBrel: [
    ">Ezra doesn't look up from the boots, but he speaks more quietly than usual.",
    "Clean shoes. Not a mark on them. You can tell everything about a person from their shoes.",
    ">Beat.",
    "His soles are completely even. No wear pattern at all. You know what that means?",
    ">He looks up at you.",
    "It means he never hesitates. Never turns away, never turns toward. Just moves in straight lines toward what he's been told to move toward.",
    ">He looks back down.",
    "Very clean shoes. Very.",
  ],
};

// ── ZUZKA'S DIALOGUE SCRIPTS ────────────────────────────────────────
// Lines prefixed with ">" are stage directions (italic, dimmer).
// Objects with type:'choice' present player options (1/2/3 keys).
// Each choice option has a label and response lines that play after.

const ZUZKA_DIALOGUE = {

  // ─── SCENE 1: First Encounter ─────────────────────────────────────
  firstEncounter: [
    "You've got the mark.",
    ">She hops down from the idol and walks closer, studying your hand with scientific interest.",
    "I've seen drawings of it. In Baba Elżbieta's house, on the wall behind the big jar. She covers it with a cloth when visitors come but I looked once when she was asleep.",
    "She said someone with the mark would come eventually. She also said don't bring them to her directly because she'd rather pretend she wasn't expecting anyone.",
    ">She points at the crookedest house without looking at it.",
    "That's her house. The one that leans the most. She says it leans toward what's true. I think it leans because the foundations are bad, but I didn't say that to her.",
    ">She looks back at your hand.",
    "Does it hurt?",
    { type: 'choice', options: [
      { label: 'No. It just pulses.',
        response: [
          "Like a second heartbeat. Yes. That's what the drawings showed. A heartbeat for something that isn't yours yet.",
        ]},
      { label: 'A little.',
        response: [
          "That means it's working. Baba Elżbieta says useful things are usually uncomfortable. She says this about her shoes also.",
        ]},
      { label: "I don't know what it is.",
        response: [
          "Neither does anyone here. But Baba Elżbieta knows what it's for. That's different from knowing what something is. Most important things are like that.",
        ]},
    ]},
  ],

  // ─── SCENE 2: Lingering Before Visiting Baba ─────────────────────
  beforeBaba: [
    "You're still here. Most people with the mark in the drawings were moving faster.",
    ">She shakes her jar of fireflies gently.",
    "These are sleeping. They'll wake up when conditions are right. That's what I've decided.",
    ">Beat.",
    "My mother says I make up reasons for things that don't have reasons. But I think everything has a reason. I think some reasons are just very far away from the thing they belong to.",
    "Like you. You're here for a reason that started somewhere else, a long time ago. I can tell.",
    "Go see Baba Elżbieta. She's been waiting eleven years. It would be rude to make it twelve.",
  ],

  // ─── SCENE 3: During the Crossroads Quest ────────────────────────
  quest_early: [
    "I can feel something changing. Like when a tooth comes loose — you can't see it moving but you can feel it will.",
    "One of the markers is near the dead tree on the east road. I used to climb it before it died. It's still a good tree. Just tired.",
    "Oh — when the noon bell rings, stand still until it stops. Everyone does. Even the chickens. Especially the chickens.",
  ],

  quest_mid: [
    "The roads look different. Not to my eyes — to my feet. They feel more certain about where they're going.",
    ">She looks at her jar.",
    "I think the fireflies felt it too. One of them moved.",
    "My grandmother used to leave food in the bowl by the inn door. For the house-spirit. Bread first — always bread first, then salt, then something that matters to you. She was very strict about the order.",
  ],

  quest_done: [
    "There. Can you feel that?",
    ">She closes her eyes.",
    "My grandmother said the roads used to sing before the Collapse. Not loudly. More like humming. She said if you put your ear to the ground at the crossroads on a still day you could hear them deciding where to go.",
    "I've tried many times. I've never heard it. But I haven't stopped trying. That's the important part, I think.",
  ],

  // ─── SCENE 4: Farewell — Before the Player Leaves ────────────────
  farewell: [
    "You're leaving.",
    ">Not a question.",
    "I thought you would. The mark people never stay. In the drawings they're always moving — never standing still, never sitting. It looks exhausting.",
    ">She holds out the jar of fireflies.",
    "Take one.",
    { type: 'choice', options: [
      { label: "I couldn't.",
        response: [
          "They're sleeping anyway. They won't mind. And you'll need light in places that don't have any.",
          ">She unscrews the jar and carefully places one firefly in your palm. It glows faintly — just once.",
          "See? It knows.",
        ]},
      { label: 'Thank you.',
        response: [
          "Don't thank me. It isn't really a gift. It's more like — a loan. Bring back the light when you're done with it.",
        ]},
      { label: 'Will you be okay here?',
        response: [
          ">Long pause. She looks back at the village.",
          "The roads are straighter now. The village will be safer for a while. And Baba Elżbieta is here.",
          ">Beat.",
          "She pretends not to like children. But she feeds me soup when I knock on her door, and she's never once told me to go away. So.",
        ]},
    ]},
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  WELLNESS OFFICER — Tomáš Brel
// ═══════════════════════════════════════════════════════════════════════
// The Regency arrives at the end of Act 1. Bureaucratic dread in soft
// voices. Brel is polite, even gentle — which is what makes him terrible.

// Per-mode opening lines, swapped in by triggerWellnessOfficer based on
// gameState.brelMode.
const OFFICER_OPENERS = {
  low: [
    ">A figure steps out of the road that wasn't there a moment ago.",
    ">Grey coat. Clipboard. He glances at the paper, then at you. He almost looks unsure.",
    "Safe travels. The roads here are unusually straight.",
    ">He tips his hat. He does not linger.",
  ],
  high: [
    ">A figure is already standing at the edge of the village. He has been waiting.",
    ">Grey coat. Clipboard. The paper on it is very full.",
    "You've been spending time near the marsh road, I understand. And near the inn. Old building. Interesting place to be curious about.",
    ">He smiles.",
    "I'm sure it's nothing.",
  ],
};

const OFFICER_DIALOGUE = {
  arrival: [
    ">A figure steps out of the road that wasn't there a moment ago.",
    ">Grey coat. Clipboard. Polished buttons.",
    ">He stops. He smiles. He does not blink.",
    "Good evening. Please — stay where you are. This will only take a moment.",
    "My name is Officer Brel. Tomáš Brel. I'm with the Wellness Authority.",
    "I've been asked to conduct a routine check on this settlement. A welfare visit. Nothing more.",
    ">He lifts the clipboard. The paper on it is very white.",
    "I see you have a mark on your hand. May I ask — how long have you had it?",
    { type: 'choice', options: [
      { label: "I don't remember.",
        response: [
          ">Brel writes something down. He nods kindly.",
          "Of course. Memory is such a fragile thing, isn't it. The Authority has programmes for that.",
          "I'll note you down as \"presenting with unexplained dermal luminescence and transient amnesia.\" Don't worry — it's very common.",
          ">He smiles. His pen does not stop moving.",
        ],
      },
      { label: "It's none of your business.",
        response: [
          ">Brel's smile does not move. His pen writes faster.",
          "I understand. Really, I do. Nobody likes paperwork.",
          "But I must tell you — refusal to cooperate is itself a symptom. A mild one. We have a programme for that too.",
          ">He ticks two boxes on the form. You did not see which.",
        ],
      },
      { label: "A woman named Baba Elzbieta read my fate.",
        response: [
          ">Brel's pen stops. For exactly one second. Then it resumes.",
          "Baba Elzbieta. Yes. That name is in my files.",
          "I would strongly advise you not to repeat that sentence to any other Officer. For your own wellness.",
          ">He underlines something on the form. Twice.",
        ],
      },
    ]},
    ">He tears the top sheet from the clipboard and holds it out.",
    "This is a Wellness Assessment Notice. Please read it carefully. It is not a summons. It is an invitation.",
    "You are invited to present yourself at the nearest Regency Wellness Office within seven days. Bring the mark. Bring this paper.",
    "Failure to attend is, of course, entirely your choice. We respect personal autonomy. The Authority simply keeps... records.",
    ">He tips his hat. The brass badge on it catches no light.",
    "Good evening. And — good wellness to you.",
    ">He turns. He walks back down the road that wasn't there.",
    ">The road closes behind him.",
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  AMBIENT SOUND ENGINE (Web Audio API)
// ═══════════════════════════════════════════════════════════════════════
class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.started = false;
  }

  // Start audio on first user interaction (browser policy)
  init() {
    if (this.started) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.started = true;
      this.playDrone();
      this.scheduleCrickets();
      this.scheduleWindGusts();
    } catch (e) { /* Audio not supported — fail silently */ }
  }

  // Drone, crickets and wind all pass through this one tap, so a scene
  // can hush the whole village at once and bring it back
  _villageBus() {
    if (!this._bus) {
      this._bus = this.ctx.createGain();
      this._bus.connect(this.ctx.destination);
    }
    return this._bus;
  }
  setVillageLevel(level, seconds = 1) {
    if (!this.ctx) return;
    const g = this._villageBus().gain, now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(level, now + seconds);
  }

  // Low continuous drone — eerie village atmosphere
  playDrone() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 55; // low A
    gain.gain.value = 0.03;
    osc.connect(gain);
    gain.connect(this._villageBus());
    osc.start();

    // Second harmonic for richness
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.value = 82.5;
    gain2.gain.value = 0.015;
    osc2.connect(gain2);
    gain2.connect(this._villageBus());
    osc2.start();
  }

  // Periodic cricket-like chirps
  scheduleCrickets() {
    if (!this.ctx) return;
    const chirp = () => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 3800 + Math.random() * 1200;
      gain.gain.value = 0;
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.02 + Math.random() * 0.015, this.ctx.currentTime + 0.02);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this._villageBus());
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    };
    const loop = () => {
      chirp();
      if (Math.random() < 0.4) setTimeout(chirp, 60 + Math.random() * 40);
      setTimeout(loop, 1500 + Math.random() * 4000);
    };
    setTimeout(loop, 2000);
  }

  // Occasional wind gusts — filtered noise bursts
  scheduleWindGusts() {
    if (!this.ctx) return;
    const gust = () => {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 300 + Math.random() * 200;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.025, this.ctx.currentTime + 0.8);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 2.5);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this._villageBus());
      source.start();
      source.stop(this.ctx.currentTime + 3);
    };
    const loop = () => {
      gust();
      setTimeout(loop, 6000 + Math.random() * 12000);
    };
    setTimeout(loop, 4000);
  }

  // ── Awakening atmosphere — wind through grass + distant crow ───
  // Used by OpeningScene before the player gains control. Doesn't
  // start the village drone — that begins on first input.
  startAwakeningAmbience() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { return; }
    }
    const ctx = this.ctx;
    // Long wind bed — filtered noise that swells and fades
    const bufferSize = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 380;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.5);
    src.connect(filt); filt.connect(gain); gain.connect(ctx.destination);
    src.start();
    this._awakWind = { src, gain };

    // Distant crow caw at ~1.5s
    setTimeout(() => this.crowCall(), 1500);
  }

  crowCall() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, t0);
    osc.frequency.exponentialRampToValueAtTime(220, t0 + 0.35);
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = 800; filt.Q.value = 4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.04, t0 + 0.05);
    gain.gain.linearRampToValueAtTime(0, t0 + 0.4);
    osc.connect(filt); filt.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + 0.5);
  }

  // Slow folk melody — solo "instrument" (sine + soft bandpass)
  // playing an unresolved minor phrase. Returns a stop() function.
  playFolkMelody(loop) {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { return () => {}; }
    }
    const ctx = this.ctx;
    // A minor pentatonic-ish phrase, half-remembered, ends unresolved
    const notes = [
      { f: 220.00, d: 0.6 },  // A3
      { f: 261.63, d: 0.5 },  // C4
      { f: 293.66, d: 0.4 },  // D4
      { f: 329.63, d: 0.9 },  // E4
      { f: 261.63, d: 0.5 },  // C4
      { f: 246.94, d: 1.2 },  // B3 — unresolved
    ];
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.05;
    masterGain.connect(ctx.destination);
    const oscs = [];
    let stopped = false;
    const playPhrase = (startAt) => {
      if (stopped) return;
      let t = startAt;
      notes.forEach(n => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = n.f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.7, t + 0.06);
        g.gain.linearRampToValueAtTime(0.4, t + n.d * 0.6);
        g.gain.linearRampToValueAtTime(0, t + n.d);
        osc.connect(g); g.connect(masterGain);
        osc.start(t); osc.stop(t + n.d + 0.05);
        oscs.push(osc);
        t += n.d * 0.95;
      });
      if (loop) setTimeout(() => playPhrase(ctx.currentTime + 0.4), (t - startAt) * 1000 + 800);
    };
    playPhrase(ctx.currentTime + 0.2);
    return () => {
      stopped = true;
      try { masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5); } catch (e) {}
    };
  }

  fadeOutAwakening() {
    if (this._awakWind) {
      try {
        this._awakWind.gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);
      } catch (e) {}
    }
  }
}
