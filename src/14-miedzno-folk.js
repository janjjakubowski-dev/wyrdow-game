// ═══ MIEDŹNO'S PEOPLE — GameScene prototype extension ═══
// The same routines engine as Wyrdów (12-game-routines): a list of places
// per person. To change someone's day, change the list.
//
//  · Every evening at nine the hill knocks, and those who still keep the
//    custom come to their doors and knock back. The Overseer writes it down.
//  · Nobody in this town looks long at a stranger, until the eye opens.

const HILL_FACE = { x: 18.6, y: 4 };                    // where everybody looks
const KNOCKING = { from: 20.85, to: 22.03 };            // they come out a little early
// The hour after the eye opens: the town stands in the lane and looks up
function miedznoGathered() {
  const m = gameState.miedznoState;
  if (!m.eyeOpened || m.eyeHour == null) return false;
  return ((gameState.gameHour - m.eyeHour) + 24) % 24 < 1.3;
}
// In for the night, except for the hour of knocking
const inButKnocking = (goesIn, comesOut) => (h) =>
  (h >= goesIn && h < KNOCKING.from) || h >= KNOCKING.to || h < comesOut;

const MIEDZNO_DAYS = {
  // Reads, writes, and goes to look at the hill, the way one visits a grave
  srulik: { pace: 0.66, door: { x: 18.42, y: 16.25 }, inside: inButKnocking(20.2, 6.2), stops: [
    { x: 19.3, y: 16.75, secs: [45, 70], act: 'work' },
    { x: 15.7, y: 11.2, secs: [16, 24], act: 'stand', look: HILL_FACE },
    { x: 16.4, y: 16.4, secs: [14, 20], act: 'work' },
  ], knock: { x: 18.42, y: 16.4, look: { x: 18.42, y: 14 } }, gather: { x: 15.5, y: 11.3 } },
  // Tends every lamp in town, in order. At night she tends the ones indoors.
  golda: { pace: 0.8, door: { x: 5.42, y: 10.3 }, inside: nightFrom(20, 6), stops: [
    { x: 6.4, y: 11.2, secs: [35, 55], act: 'work' },
    { x: 7.4, y: 15.0, secs: [9, 13], act: 'work', look: { x: 7.2, y: 14.4 } },
    { x: 11.4, y: 13.9, secs: [9, 13], act: 'work', look: { x: 11.7, y: 13.2 } },
    { x: 16.0, y: 14.6, secs: [9, 13], act: 'work', look: { x: 16.3, y: 13.9 } },
  ], gather: { x: 14.7, y: 12.3 } },
  cyla: { pace: 0.92, door: { x: 9.6, y: 10.3 }, inside: nightFrom(20.1, 6.1), stops: [
    { x: 10.4, y: 11.0, secs: [40, 60], act: 'work' },
    { x: 12.3, y: 14.8, secs: [9, 13], act: 'stand', look: { x: 12.3, y: 13.9 } },
    { x: 11.4, y: 18.6, secs: [8, 12], act: 'stand', look: { x: 11.2, y: 17.2 } },
  ], gather: { x: 13.4, y: 13.5 } },
  // The first loaf goes up the hill. It is not for sale.
  hana: { pace: 0.86, door: { x: 16.55, y: 22.25 }, inside: inButKnocking(20.3, 5.6), stops: [
    { x: 10.0, y: 17.6, secs: [45, 65], act: 'work', look: { x: 10, y: 16 } },
    { x: 10.9, y: 18.35, secs: [10, 14], act: 'stand', look: { x: 11.2, y: 17.2 } } /* clear of the recipe shelf */,
    { x: 10.0, y: 17.6, secs: [35, 50], act: 'work', look: { x: 10, y: 16 } },
    { x: 17.0, y: 10.4, secs: [10, 14], act: 'stand', look: { x: 17, y: 9 } },
  ], knock: { x: 10.7, y: 17.3, look: { x: 10.7, y: 16 } }, gather: { x: 16.7, y: 11.1 } },
  // One ear on the rail, day and night
  mendel: { pace: 1.45, stepsPerTile: 1.35, door: { x: 18.55, y: 19.3 }, inside: () => false,
    nights: true, stops: [
      { x: 15.2, y: 10.85, secs: [60, 95], act: 'work', look: { x: 15.2, y: 9.8 } },
      { x: 14.75, y: 15.6, secs: [18, 28], act: 'work', look: { x: 13.8, y: 15.6 } },
      { x: 19.9, y: 11.3, secs: [8, 12], act: 'stand', look: { x: 20.6, y: 10.4 } },
    ], gather: { x: 17.7, y: 10.9 } },
  // Her pen does not stop
  vosk: { pace: 0.74, door: { x: 3.5, y: 22.4 }, inside: inButKnocking(20.5, 6.5), stops: [
    { x: 4.7, y: 23.0, secs: [40, 60], act: 'work' },
    { x: 6.2, y: 23.4, secs: [14, 20], act: 'work', look: { x: 7.1, y: 22.2 } },
    { x: 5.0, y: 13.1, secs: [16, 24], act: 'work', look: { x: 3.4, y: 12.2 } },
    { x: 8.5, y: 13.3, secs: [12, 18], act: 'work', look: { x: 10, y: 14 } },
  ], knock: { x: 4.3, y: 23.1, look: { x: 9, y: 16 }, act: 'work' }, gather: { x: 8.0, y: 13.3, act: 'work' } },
  pin: { pace: 0.9, door: { x: 3.5, y: 22.4 }, inside: nightFrom(19.9, 6.2), stops: [
    { x: 4.6, y: 12.9, secs: [50, 80], act: 'work' },
    { x: 3.2, y: 11.3, secs: [10, 15], act: 'stand', look: { x: 3.1, y: 10.4 } },
    { x: 7.7, y: 12.9, secs: [14, 20], act: 'work' },
  ], gather: { x: 8.9, y: 12.5 } },
  // The rest of the town. They have no lines. They have been counted enough.
  miner: { crowd: true, pace: 0.84, door: { x: 18.55, y: 19.3 }, inside: inButKnocking(20.2, 6.3), stops: [
    { x: 14.8, y: 13.6, secs: [20, 32], act: 'work' },
    { x: 15.6, y: 10.95, secs: [14, 22], act: 'work', look: { x: 15.5, y: 9 } },
    { x: 21.0, y: 11.4, secs: [10, 16], act: 'stand', look: { x: 20.6, y: 10.2 } },
    { x: 9.4, y: 13.6, secs: [12, 18], act: 'work' },
  ], knock: { x: 18.55, y: 19.4, look: { x: 18.55, y: 17 } }, gather: { x: 14.0, y: 11.5 } },
  woman: { crowd: true, pace: 0.7, door: { x: 2.45, y: 16.3 }, inside: inButKnocking(20.1, 6.6), stops: [
    { x: 12.6, y: 14.8, secs: [10, 14], act: 'work', look: { x: 12.3, y: 13.9 } },
    { x: 12.0, y: 17.6, secs: [10, 16], act: 'stand', look: { x: 11.3, y: 17.2 } },
    { x: 19.9, y: 20.4, secs: [16, 26], act: 'work', look: { x: 21, y: 20.5 } },
    { x: 3.0, y: 16.9, secs: [20, 30], act: 'stand' },
  ], knock: { x: 2.45, y: 16.4, look: { x: 2.45, y: 14 } }, gather: { x: 12.7, y: 12.7 } },
  // Queues at the crucible with something in his pocket. Goes home with it.
  miner2: { crowd: true, pace: 0.88, door: { x: 16.55, y: 22.25 }, inside: inButKnocking(20.4, 6.0), stops: [
    { x: 7.9, y: 23.4, secs: [18, 30], act: 'stand', look: { x: 7.1, y: 22 } },
    { x: 7.9, y: 17.6, secs: [16, 24], act: 'work' },
    { x: 14.9, y: 17.6, secs: [14, 20], act: 'work' },
  ], knock: { x: 16.55, y: 22.35, look: { x: 16.55, y: 20 } }, gather: { x: 15.1, y: 13.1 } },
};

// What people say once the hill has looked at them. First meeting, then after.
const AFTER_THE_EYE = {
  srulik: { first: [
    '>He is standing with his cap in his hand, which you have not seen before.',
    "He looked at me. Eleven years I have written 'no change' in this ledger, every evening, in a good clear hand. Tonight I do not know what to write.",
    'You wrote it slowly. I could tell from down here. Thank you for that.',
  ], again: ["'No change', I used to write. I have crossed it out. All of them."] },
  golda: { first: [
    '>In the lamp house every flame has leaned the same way, toward the hill. There is no draught.',
    'I counted them at the moment it opened. All of them, and one. The same as always. But it was the first time somebody was counting with me.',
  ], again: ["The lamps are counting. Don't interrupt them. They have company now."] },
  cyla: { first: [
    "I was carrying eight mugs. I'm told I put them down gently. I don't remember putting them down.",
    '>She looks up at the one dark window over her own door.',
    "If he keeps names, then he has hers. That's all I'll say about it.",
  ], again: ['Supper is late. First time in eleven years. Nobody has complained.'] },
  hana: { first: [
    'He woke on my bread. Write that down somewhere the Regency will find it.',
    '>There is flour on her cheeks, and two clean lines through it.',
    "The first loaf goes up warm tomorrow. I used to leave it at the gate. I think now I'll carry it all the way.",
  ], again: ["Careful, that one's hot. It's his."] },
  mendel: { first: [
    "Did you hear? It isn't one, two, three any more. It's slower. That's what he sounds like when he isn't worried.",
    'Everybody wants to know what the eye looked like. I want to know what it heard.',
  ], again: ['>He taps the rail once, and waits. Far below, once.'] },
  vosk: { style: 'ornate', first: [
    '>She is writing when you arrive.',
    'At an hour I have already recorded, the hill experienced a subsidence. In the upward direction. No eye was observed. Hills do not have them.',
    '>Her pen stops. It is the first time you have seen it stop. Then it goes on.',
    'You were on the terraces. I could ask why. I find I would rather not have the answer in writing.',
  ], again: ['A subsidence. In the upward direction. The form has no box for it.'] },
  pin: { first: [
    "I saw it. I'm supposed to put down what I saw.",
    '>The page in front of him is blank. He has ruled the lines very neatly.',
    'It looked at every one of us, one after another. And then at the place beside me, where nobody was standing. It counted that too.',
  ], again: ['You were never counted. Not by us.'] },
};

Object.assign(GameScene.prototype, {
  createTownFolk() {
    if (this.town.id !== 'miedzno' || !this._paintedTown) return;
    this._brelHush = false; this._poludnicaHush = false; this._wasInTown = false;
    // Whoever the player has just left at his counter needs a while to get out
    const sp = this._spawnOverride, day = gameState.gameHour >= 6 && gameState.gameHour < 20;
    const justLeft = sp && day && Math.hypot(sp.x - 3.5, sp.y - 23.1) < 0.5 ? this.time.now + 25000 : 0;
    this._folk = Object.entries(MIEDZNO_DAYS).map(([id, D]) => {
      const stops = D.stops.slice(), at = {};
      ['knock', 'gather'].forEach((k) => {
        if (!D[k]) return;
        at[k] = stops.length;
        stops.push({ act: k === 'knock' ? 'knock' : 'stand', look: HILL_FACE, secs: [30, 40], ...D[k], special: true });
      });
      const fig = this.makeFigure(id), def = this.town.npcs.find((n) => n.id === id);
      this.objectLayer.add(fig.c);
      const a = {
        id, fig, sprite: fig.c, gfx: null, crowd: !!D.crowd, free: () => true,
        day: { ...D, stops, stepsPerTile: D.stepsPerTile || 1,
          inside: (h) => !miedznoGathered() && (D.inside(h) || (id === 'pin' && this.time.now < justLeft)),
          holdAt: (h) => {
            if (at.gather !== undefined && miedznoGathered()) return at.gather;
            if (at.knock !== undefined && h >= KNOCKING.from && h < KNOCKING.to) return at.knock;
            return D.nights && (h >= 20 || h < 6) ? 0 : -1;
          } },
        pos: { x: 0, y: 0 }, state: 'idle', stop: 0, left: 0, path: null, v: 0, steps: 0, carry: null,
        face: { back: false, flip: 1 }, dir: 1, drawn: '', seen: 0, nod: 0, order: null,
      };
      if (def) {
        a.rec = { cartX: 0, cartY: 0, interactRadius: def.interactRadius || 1.7 };
        a.name = { test: (n) => n === def.name };
        this._townNpcs.push({ def, sprite: fig.c, folk: a });
      }
      return a;
    });
    this._folk.forEach((a) => this._seatFolk(a, gameState.gameHour));
  },

  // Which picture of a person to show
  _poseFolk(a, time, walking, { shy, hold }) {
    let f;
    const s = a.day.stops[a.stop];
    if (walking) f = FIG.walk + Math.floor(a.steps * 8) % 8;
    else if (a.pose != null) f = a.pose;                               // a scene decides
    else if (a.state === 'idle' && !a.order && s.act === 'knock' && !hold) {
      const r = this._round, t = r ? time - r.t0 - 3400 : -1;          // together with the sound
      f = FIG.knock + ([0, 620, 1500].some((b) => t > b - 110 && t < b + 90) ? 1 : 2);
    } else if (a.state === 'idle' && !a.order && s.act === 'work' && !hold && !shy) {
      f = FIG.act + Math.floor(time / (a.id === 'mendel' ? 300 : 360) + a.id.length) % 4;
    } else f = Math.floor(time / 1450 + a.id.length * 0.37) % 2;
    this.poseFigure(a.fig, a.dir, f);
  },

  // Lines for someone the hill has looked at, or null
  afterTheEye(id) {
    const m = gameState.miedznoState;
    if (!m.eyeOpened) return null;
    // indoors, a first conversation still comes first
    if ((id === 'cyla_inn' && !m.cylaInnTalk) || (id === 'pin_office' && !m.pinOfficeTalk)) return null;
    const who = { cyla_inn: 'cyla', golda_lamps: 'golda', pin_office: 'pin' }[id] || id, L = AFTER_THE_EYE[who];
    if (!L) return null;
    if (!m.afterTalk) m.afterTalk = {};
    if (m.afterTalk[who]) return { lines: L.again, style: L.style };
    return { lines: L.first, style: L.style, onClose: () => {
      m.afterTalk[who] = true; m.met[who] = true;
      try { saveGame(); } catch (e) {}
    } };
  },
});
