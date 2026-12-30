
// ═══ VILLAGE ROUTINES — GameScene prototype extension ═══
// One small engine that lets the people of Wyrdów live their day: walk on
// their own legs, run errands, go in at night, stop for the noon silence,
// and notice the player. Every villager is a plain record in FOLK_DAYS
// below — to change someone's day, change the list, not the engine.
//
// The custom of the village decides how it looks:
//  · Noon and Południca — everybody stops where they stand, head bowed.
//  · Before the roads are straightened, the village avoids a stranger's
//    eyes. Afterwards the same people turn and nod.
//  · Dziadek Józef is not here on purpose. He has not moved in nine years.

// Where the named cast belongs. Their records (BABA, ZUZKA...) follow them
// as they walk, so "talk to Baba" always works where Baba actually is.
const FOLK_HOME = {
  baba:  { x: BABA.cartX,  y: BABA.cartY },
  zuzka: { x: ZUZKA.cartX, y: ZUZKA.cartY },
  ezra:  { x: EZRA.cartX,  y: EZRA.cartY },
  marta: { x: MARTA.cartX, y: MARTA.cartY },
};
// In for the night from one hour to another. Nobody leaves on the stroke.
const nightFrom = (goesIn, comesOut) => (h) => h >= goesIn || h < comesOut;

// secs: how long they stay (shortest, longest). act: what they do there.
// carry: what is in their hands when they leave. look: a place they face.
const FOLK_DAYS = {
  // Slow and heavy. Never more than three tiles from her own door.
  baba: {
    pace: 0.72, stepsPerTile: 2.7, door: { x: 17.4, y: 11.2 },
    inside: nightFrom(20, 6),
    stops: [
      { x: 16.5, y: 11.2, secs: [45, 70], act: 'stand' },
      { x: 18.9, y: 12.75, secs: [11, 16], act: 'stoop', look: { x: 19.1, y: 13.6 } }, // her herb bed
      { x: 18.36, y: 10.35, secs: [24, 36], act: 'sit', look: { x: 21, y: 10.35 } },   // her bench
      { x: 16.5, y: 11.2, secs: [40, 60], act: 'stand' },
      { x: 14.7, y: 12.5, secs: [12, 18], act: 'stand', look: { x: 12, y: 24 } }, // who is on the road?
    ],
  },
  // Quick from place to place, then completely still. Always within sight
  // of the idol: other parts of the game count on her being near it.
  zuzka: {
    pace: 1.55, stepsPerTile: 2.4, hop: 2, door: { x: 17.4, y: 11.25 },
    inside: nightFrom(19.85, 6.25),
    stops: [
      { x: 12.75, y: 11.65, secs: [26, 42], act: 'perch' },
      { x: 13.3, y: 10.4, secs: [0.4, 1], act: 'stand' },
      { x: 13.2, y: 13.2, secs: [0.4, 1], act: 'stand' },
      { x: 10.0, y: 13.3, secs: [5, 8], act: 'stand', look: { x: 11.5, y: 11.5 } },
      { x: 8.7, y: 14.4, secs: [12, 18], act: 'crouch', look: { x: 7.4, y: 15.6 } }, // the chickens
      { x: 10.2, y: 10.6, secs: [0.4, 1], act: 'stand' },
      { x: 12.75, y: 11.65, secs: [26, 42], act: 'perch' },
      { x: 12.75, y: 15.75, secs: [8, 12], act: 'stand', look: { x: 13.45, y: 16.45 } }, // down the well
    ],
  },
  // He mends. Twice a day he straightens his back and looks at the road,
  // which is to say at everybody's shoes.
  ezra: {
    pace: 0.62, stepsPerTile: 3, door: { x: 5.8, y: 7.3 },
    inside: nightFrom(20.1, 6.1),
    stops: [
      { x: 7.3, y: 7.5, secs: [80, 130], act: 'mend' },
      { x: 9.2, y: 8.2, secs: [10, 15], act: 'stand', look: { x: 12, y: 9 } },
    ],
  },
  // Sorting, then out for more, then sorting. At dawn and dusk she is not
  // herself and does not move at all (see updateMarta).
  marta: {
    pace: 0.85, stepsPerTile: 2.7, door: { x: 5.25, y: 17.25 },
    inside: nightFrom(20.05, 5.8),
    atHome: (h) => h < 7 || h >= 18.7,
    stops: [
      { x: 6.2, y: 13.5, secs: [40, 60], act: 'sort' },
      { x: 1.9, y: 16.0, secs: [10, 14], act: 'stoop' },
      { x: 3.0, y: 17.4, secs: [9, 13], act: 'stoop' },
      { x: 6.2, y: 13.5, secs: [40, 60], act: 'sort' },
      { x: 8.7, y: 14.2, secs: [9, 13], act: 'stoop' },
    ],
  },
  // Sweeps before the shuttered inn, then fetches water
  sweeper: {
    pace: 0.95, stepsPerTile: 2.7, door: { x: 5.8, y: 7.3 }, carry: 'broom',
    inside: nightFrom(19.7, 6.05),
    look: { kind: 'woman', skin: 0xc8a888, top: 0x6a4030, bottom: 0x3a2a34, head: 0x9a8a5a, trim: 0xc8b88c },
    stops: [
      { x: 8.6, y: 9.4, secs: [16, 24], act: 'sweep' },
      { x: 8.5, y: 11.0, secs: [14, 20], act: 'sweep' },
      { x: 7.1, y: 11.6, secs: [14, 20], act: 'sweep' },
      { x: 8.0, y: 11.7, secs: [6, 9], act: 'stand', carry: 'bucket' },
      { x: 12.7, y: 16.5, secs: [7, 9], act: 'draw', carry: 'bucketFull', look: { x: 13.45, y: 16.5 } },
      { x: 8.0, y: 11.7, secs: [4, 6], act: 'setdown', carry: 'broom' },
    ],
  },
  // Carries from the smith to the healer, walks back light
  carrier: {
    pace: 0.88, stepsPerTile: 2.7, door: { x: 17.1, y: 17.3 }, carry: null,
    inside: nightFrom(20.2, 6.4),
    look: { kind: 'man', skin: 0xc09078, top: 0x8a5028, bottom: 0x2a1c10, head: 0x6a4828, trim: 0xd0c09a },
    stops: [
      { x: 17.4, y: 17.6, secs: [5, 8], act: 'setdown', carry: 'bundle' },
      { x: 12.6, y: 18.4, secs: [4, 6], act: 'stand' },               // shifts the weight
      { x: 5.2, y: 17.7, secs: [4, 6], act: 'setdown', carry: null },
      { x: 5.9, y: 18.3, secs: [9, 14], act: 'stretch' },
      { x: 9.3, y: 12.6, secs: [12, 18], act: 'stand', look: { x: 8, y: 11 } },
      { x: 14.6, y: 16.9, secs: [6, 9], act: 'stand', look: { x: 13.45, y: 16.45 } },
    ],
  },
  // Sleeps through the day. Comes out to his stone when the stars do.
  skywatcher: {
    pace: 0.6, stepsPerTile: 3, door: { x: 17.1, y: 17.35 },
    inside: (h) => h >= 5.5 && h < 19.2,
    look: { kind: 'man', skin: 0xb89878, top: 0x3a4a28, bottom: 0x2a2014, head: null, trim: 0xa89870 },
    stops: [
      { x: 14.2, y: 18.3, secs: [90, 160], act: 'gaze' },
      { x: 13.4, y: 19.2, secs: [10, 16], act: 'gazeStand' },
    ],
  },
};

Object.assign(GameScene.prototype, {
  // Called before anyone is drawn: the records remember where people had
  // wandered to before the player went indoors
  resetFolkAnchors() {
    [[BABA, 'baba'], [ZUZKA, 'zuzka'], [EZRA, 'ezra'], [MARTA, 'marta']].forEach(([rec, id]) => {
      rec.cartX = FOLK_HOME[id].x; rec.cartY = FOLK_HOME[id].y;
    });
    this._brelHush = false;
    this._poludnicaHush = false;
  },

  createFolk() {
    this._folk = [];
    const add = (id, sprite, gfx, extra) => {
      const day = FOLK_DAYS[id];
      const a = {
        id, day, sprite, gfx, pos: { x: 0, y: 0 }, state: 'idle', stop: 0, left: 0,
        path: null, v: 0, steps: 0, carry: day.carry || null, face: { back: false, flip: 1 },
        drawn: '', seen: 0, nod: 0, order: null, ...extra,
      };
      this._folk.push(a);
      return a;
    };
    const quest = () => gameState.babaMetOnce
      // the player is on the way back to her: she waits where she was left
      && !(gameState.knotsPlaced >= 5 && !gameState.codexFragmentCollected);
    add('baba', this.babaSprite, this.babaGfx, { rec: BABA, name: /Baba/, free: quest,
      draw: (p) => this.drawBabaFrame(p.breath, p) });
    add('zuzka', this.zuzkaSprite, this.zuzkaGfx, { rec: ZUZKA, name: /Zuzka/,
      free: () => gameState.zuzkaMetOnce && gameState.firstVillageEntry && !this._zuzkaApproaching,
      draw: (p) => this.drawZuzkaFrame(p.breath, p) });
    add('ezra', this.ezraSprite, this.ezraGfx, { rec: EZRA, name: /Ezra/, free: () => true,
      draw: (p) => this.drawEzraFrame(p.mend, p) });
    add('marta', this.martaSprite, this.martaGfx, { rec: MARTA, name: /Marta|Ibbur/, free: () => true,
      draw: (p) => this.drawMartaFrame(p.persona, p.breath, p) });
    ['sweeper', 'carrier', 'skywatcher'].forEach((id) => {
      const c = this.add.container(0, 0), g = this.add.graphics();
      c.add(g);
      this.objectLayer.add(c);
      add(id, c, g, { free: () => true, crowd: true,
        draw: (p) => this.drawVillagerFrame(g, FOLK_DAYS[id].look, p) });
    });
    // the sky-watcher's stone waits for him all day
    const st = this._cartToWorld(14.2, 18.3), stone = this.add.graphics();
    stone.setVisible(!this._paintedTown);
    stone.fillStyle(0x000000, 0.25); stone.fillEllipse(st.x, st.y + 5, 18, 6);
    stone.fillStyle(0x4c4a52, 1); stone.fillRect(st.x - 7, st.y - 1, 14, 6);
    stone.fillStyle(0x66646e, 1); stone.fillRect(st.x - 6, st.y - 2, 12, 2);
    stone._sortY = st.y - 2;
    this.objectLayer.add(stone);

    // Everyone starts the scene already somewhere in their day
    const h = gameState.gameHour;
    this._folk.forEach((a) => this._seatFolk(a, h));
  },

  // Put someone where the hour says, without walking there
  _seatFolk(a, h) {
    a.path = null; a.order = null; a.v = 0;
    if (a.day.inside(h)) {
      a.state = 'inside'; a.pos = { ...a.day.door };
      a.sprite.setVisible(false).setAlpha(1);
    } else {
      const home = a.day.atHome && a.day.atHome(h);
      a.stop = (a.free() && !home) ? Math.floor(h * 2.3 + a.id.length) % a.day.stops.length : 0;
      const held = a.day.holdAt ? a.day.holdAt(h) : -1;
      if (held >= 0) a.stop = held;
      else while (a.day.stops[a.stop].special) a.stop = (a.stop + 1) % a.day.stops.length;
      const s = a.day.stops[a.stop];
      // what they would be carrying by now
      a.carry = a.day.carry || null;
      for (let i = 0; i < a.stop; i++) if ('carry' in a.day.stops[i]) a.carry = a.day.stops[i].carry;
      a.pos = { x: s.x, y: s.y };
      a.state = 'idle';
      a.left = (s.secs[0] + Math.random() * (s.secs[1] - s.secs[0])) * 1000 * (0.4 + Math.random() * 0.6);
      a.sprite.setVisible(true).setAlpha(1);
    }
    this._placeFolk(a);
    this._drawFolk(a, 0);
  },

  _folkById(id) { return (this._folk || []).find((a) => a.id === id); },

  // Send someone somewhere for a scene. They keep still afterwards until
  // freeFolk() or the scene lets the village go.
  sendFolk(id, to, { pace = null, done = null } = {}) {
    const a = this._folkById(id);
    if (!a) { if (done) done(); return; }
    a.sprite.setVisible(true).setAlpha(1);
    a.order = { pace: pace || a.day.pace, done, arrived: false };
    a.path = this._findPath(a.pos, to);
    a.state = 'walk';
  },
  freeFolk(id) {
    const a = this._folkById(id);
    if (!a) return;
    a.order = null; a.path = null; a.v = 0; a.state = 'idle'; a.left = 0;
    a.stop = a.day.stops.length - 1;                 // next stop is home
  },

  // The Regency is in the village: the street empties, quietly
  hushVillage(on) {
    this._brelHush = on;
    if (!on) this._folk.forEach((a) => this._seatFolk(a, gameState.gameHour));
  },

  _placeFolk(a) {
    const w = this._cartToWorld(a.pos.x, a.pos.y);
    a.sprite.x = w.x; a.sprite.y = w.y; a.sprite._sortY = w.y;
    if (a.rec) { a.rec.cartX = a.pos.x; a.rec.cartY = a.pos.y; }
    if (a.id === 'baba') this.babaBaseY = w.y;
    if (a.id === 'zuzka') this.zuzkaBaseY = w.y;
  },
  // Which way a body turns for a direction on the map. The village is seen
  // aslant, so four map directions become front/back and left/right.
  _turnFolk(a, dx, dy) {
    const sx = dx - dy, sy = dx + dy;
    if (Math.abs(sx) + Math.abs(sy) < 0.01) return;
    a.dir = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7;     // painted figures face eight ways
    a.face.back = sy < -0.12 * Math.hypot(sx, sy);
    if (Math.abs(sx) > 0.15 * Math.hypot(sx, sy)) a.face.flip = sx < 0 ? -1 : 1;
  },

  updateFolk(time, delta) {
    if (!this._folk) return;
    if (this._paused || this._pauseLayer) return;
    const dt = Math.min(delta, 100), h = gameState.gameHour;
    // The noon silence is Wyrdów's custom. Miedźno keeps the evening knock.
    const still = this.town.id === 'wyrdow' && (this._poludnicaHush || (isTimeWindow('noon') && !this._brelHush));
    let moved = false;
    for (const a of this._folk) {
      if (a.state === 'gone') continue;
      const px = this.playerCartX - a.pos.x, py = this.playerCartY - a.pos.y;
      const near = Math.hypot(px, py);
      const talking = (this.dialogueActive && a.name && a.name.test(this.dialogueSpeaker || ''))
        || (a.id === 'marta' && this._martaSpeaking);

      // ── Noon: whoever is out stays out, exactly where they are ──
      if (still && !a.order) {
        a.v = 0;
        this._drawFolk(a, time, { bow: !talking, still: true });
        continue;
      }

      // ── In at night, out in the morning ──
      const wantIn = !a.order && (a.day.inside(h) || (this._brelHush && (a.crowd || a.id === 'marta')));
      if (wantIn && a.state !== 'inside' && !a.goingIn && !talking) {
        a.goingIn = true; a.path = this._findPath(a.pos, a.day.door); a.state = 'walk';
      } else if (!wantIn && a.state === 'inside' && !this._brelHush) {
        a.pos = { ...a.day.door }; a.state = 'walk'; a.goingIn = false;
        a.stop = Math.max(0, a.day.holdAt ? a.day.holdAt(h) : 0);
        a.carry = a.day.carry || null;
        a.path = this._findPath(a.pos, a.day.stops[a.stop]);
        a.sprite.setVisible(true).setAlpha(0);
        this.tweens.add({ targets: a.sprite, alpha: 1, duration: 500 });
      }
      if (a.state === 'inside') continue;

      const free = a.free(), sHome = a.day.atHome && a.day.atHome(h);
      // a place they must be at this hour, if any
      const held = a.day.holdAt ? a.day.holdAt(h) : -1;
      let hold = talking;

      // ── Noticing the player ──
      let shy = false;
      if (!a.order && !this._cutsceneActive) {
        if (a.crowd) {
          const friend = this.town.id === 'wyrdow' ? gameState.questComplete : gameState.miedznoState.eyeOpened;
          if (near < 2.4) {
            if (!friend) shy = true;
            else if (time > a.seen) { a.nod = 900; a.seen = time + 25000; }
          }
          if (a.nod > 0) { a.nod -= dt; hold = true; }
        } else if (!a.goingIn && near < (a.rec.interactRadius || 2) + 0.2) {
          // named folk stop and wait to be spoken to, but not for ever
          a.wait = (a.wait || 0) + dt;
          if (a.wait < 12000) hold = true;
        } else if (near > 3.2) a.wait = 0;
      }

      if (a.state === 'walk') {
        // someone in the way: the later one in the list lets the other pass
        let yields = false;
        if (!a.order && a.path && a.path.length) {
          const t = a.path[0], tx = t.x - a.pos.x, ty = t.y - a.pos.y;
          for (const o of this._folk) {
            if (o === a) break;
            const ox = o.pos.x - a.pos.x, oy = o.pos.y - a.pos.y;
            if (o.sprite.visible && Math.hypot(ox, oy) < 0.75 && ox * tx + oy * ty > 0) yields = true;
          }
          a.yield = yields ? (a.yield || 0) + dt : 0;
          if (a.yield > 1800) yields = false;
        }
        const stop = hold || yields;
        this._walkFolk(a, dt, stop, shy ? 1.3 : 1);
        moved = true;
        if (stop && a.v === 0 && (talking || a.nod > 0 || !a.crowd) && near < 3.2) this._turnFolk(a, px, py);
      } else if (!a.order) {
        const s = a.day.stops[a.stop];
        const keep = held >= 0 ? held : (!free || sHome ? 0 : -1);
        if (keep >= 0 && a.stop !== keep && !hold) {
          a.stop = keep; a.path = this._findPath(a.pos, a.day.stops[keep]); a.state = 'walk';
        } else if (keep < 0 && !hold) {
          a.left -= dt;
          if (a.left <= 0) {
            if ('carry' in s) a.carry = s.carry;
            do a.stop = (a.stop + 1) % a.day.stops.length; while (a.day.stops[a.stop].special);
            a.path = this._findPath(a.pos, a.day.stops[a.stop]); a.state = 'walk';
          }
        }
        // Where they look while they stand
        if (a.state === 'idle') {
          if (shy) this._turnFolk(a, -px, -py);                         // eyes elsewhere
          else if (hold || (!a.crowd && near < 3)) this._turnFolk(a, px, py);
          else if (s.look) this._turnFolk(a, s.look.x - a.pos.x, s.look.y - a.pos.y);
          else { a.face.back = false; a.dir = 1; }
        }
      } else if (near < 6 && !this._cutsceneActive) this._turnFolk(a, px, py);

      this._drawFolk(a, time, { shy, hold, near });
    }
    // The main loop only sorts who stands in front of whom outside talks
    if (moved && (this.dialogueActive || this.visionActive)) this.sortObjects();
  },

  // Feet on the ground: speed builds up and dies away, and every step
  // covers the same distance, so nobody slides
  _walkFolk(a, dt, stop, hurry) {
    const s = dt / 1000, pace = (a.order ? a.order.pace : a.day.pace) * hurry
      * (this._brelHush && !a.order ? 1.7 : 1);
    let rest = 0, p = a.pos;
    for (const w of a.path) { rest += Math.hypot(w.x - p.x, w.y - p.y); p = w; }
    const want = stop ? 0 : Math.min(pace, Math.sqrt(2 * 2.2 * rest) + 0.06);
    a.v += Phaser.Math.Clamp(want - a.v, -4.5 * s, 2.4 * s);
    if (stop && a.v < 0.05) a.v = 0;
    let go = a.v * s;
    a.steps += go * a.day.stepsPerTile;
    while (go > 0 && a.path.length) {
      const w = a.path[0], dx = w.x - a.pos.x, dy = w.y - a.pos.y, d = Math.hypot(dx, dy);
      if (d > 0.02) this._turnFolk(a, dx, dy);
      if (d <= go) { a.pos = { x: w.x, y: w.y }; a.path.shift(); go -= d; }
      else { a.pos = { x: a.pos.x + dx / d * go, y: a.pos.y + dy / d * go }; go = 0; }
    }
    this._placeFolk(a);
    if (a.path.length) return;
    // ── Arrived ──
    a.v = 0; a.state = 'idle';
    if (a.order) {
      if (!a.order.arrived) { a.order.arrived = true; if (a.order.done) a.order.done(); }
    } else if (a.goingIn) {
      a.goingIn = false; a.state = 'inside';
      this.tweens.add({ targets: a.sprite, alpha: 0, duration: 450,
        onComplete: () => { if (a.state === 'inside') a.sprite.setVisible(false).setAlpha(1); } });
    } else {
      const st = a.day.stops[a.stop];
      a.left = (st.secs[0] + Math.random() * (st.secs[1] - st.secs[0])) * 1000;
      a.face.back = false;
    }
  },

  // Decide the pose; redraw only when it differs from the one on screen
  _drawFolk(a, time, { shy = false, bow = false, still = false, hold = false, near = 99 } = {}) {
    const walking = a.state === 'walk' && a.v > 0.05;
    if (a.fig) {
      if (this.town.id === 'wyrdow') this._poseVillager(a, time, walking, { shy, hold, still });
      else this._poseFolk(a, time, walking, { shy, hold, near });
      return;
    }
    const act = (a.state === 'idle' && !a.order) ? a.day.stops[a.stop].act : 'stand';
    const p = {
      step: walking ? Math.floor(a.steps * 2) % 4 : null,
      back: a.face.back, carry: a.carry, breath: 0, act: 'stand',
      bow: bow || a.nod > 200, frame: 0, away: shy,
    };
    if (!walking) {
      const busy = !shy && !hold && !still;
      p.act = busy || ['perch', 'mend', 'sort', 'sit', 'gaze'].includes(act) ? act : 'stand';
      if (!still) p.breath = Math.floor(time / (a.id === 'baba' ? 1600 : 1250) + a.id.length * 0.37) % 2;
      if (busy) p.frame = Math.floor(time / (act === 'sweep' ? 170 : 420)) % 8;
    }
    // Seated work faces us, whatever the head is doing
    if (['perch', 'mend', 'sort', 'sit', 'gaze'].includes(p.act)) p.back = false;
    if (a.id === 'ezra') {
      const slot = Math.floor(time / 700);
      // pull, pull, pull — and now and then he holds the boot to the light
      p.mend = still || walking ? 0 : slot % 3;
      p.up = !walking && p.act === 'mend' && !still && (hold || near < 2.6);
      p.light = p.act === 'mend' && !p.up && !still && slot % 40 > 33;
      p.away = a.stop !== 0 || walking || a.goingIn;               // not on his stool
      p.boots = a.goingIn || (a.state === 'walk' && a.pos.y < 7.4 && a.stop === 0);
      if (this.ezraBootsGfx) this.ezraBootsGfx.setVisible(!!(p.away && !p.boots));
    }
    if (a.id === 'marta') {
      const ib = isTimeWindow('dawn') || isTimeWindow('dusk') || gameState.iburActive;
      p.persona = ib && p.act === 'sort' ? 'ibbur' : 'marta';
      p.seated = p.act === 'sort';
    }
    const flip = p.act === 'mend' || p.act === 'sort' ? 1 : a.face.flip;
    const key = JSON.stringify(p) + flip;
    if (key !== a.drawn) {
      a.drawn = key;
      a.draw(p);
      a.gfx.scaleX = flip;
    }
  },

  // Where the two feet are in each walking frame: how far forward (dx) and
  // how high off the ground (lift). Forward is always to the right; the
  // picture is mirrored for the other way. One cycle for the whole village.
  _folkFeet(step, back) {
    if (step === null || step === undefined) return [{ dx: 0, lift: 0 }, { dx: 0, lift: 0 }];
    if (step % 2 === 0) return [{ dx: -1, lift: back ? 0 : 2 }, { dx: 1, lift: back ? 1 : 0 }]; // stride
    return step === 1 ? [{ dx: 1, lift: 0 }, { dx: -1, lift: 2 }]                               // passing
      : [{ dx: 1, lift: 2 }, { dx: -1, lift: 0 }];
  },

  // ── THE VILLAGERS' BODIES ────────────────────────────────────────
  // Same height and pixel language as the named cast. pose.step is one of
  // four walking frames: stride, pass, other stride, pass.
  drawVillagerFrame(g, look, p) {
    g.clear();
    const shade = (col, f) => {
      const c = (n) => Math.max(0, Math.min(255, Math.round(((col >> n) & 0xff) * f)));
      return (c(16) << 16) | (c(8) << 8) | c(0);
    };
    let ox = 0, oy = 0;
    const px = (x, y, w, h, color, a = 1) => { g.fillStyle(color, a); g.fillRect(x + ox, y + oy, w, h); };
    const { skin, top, bottom, head, trim } = look, woman = look.kind === 'woman';
    const st = p.step, walk = st !== null;
    const swing = walk ? [1, 0, -1, 0][st] : 0, pass = walk && st % 2 === 1;
    const sit = p.act === 'gaze', low = p.act === 'setdown' && p.frame % 4 < 2 ? 4 : 0;
    const boot = 0x21160d, bootHi = 0x38271a;

    g.fillStyle(0x000000, 0.25); g.fillEllipse(0, 6, woman ? 18 : 16, 5);

    // ── Legs ──
    if (sit) {
      px(-5, 0, 4, 3, shade(bottom, 1.2)); px(1, 0, 4, 3, shade(bottom, 1.2));
      px(-5, 2, 3, 3, bottom); px(2, 2, 3, 3, bottom);
      px(-6, 4, 4, 2, boot); px(2, 4, 4, 2, boot);
    } else {
      const feet = this._folkFeet(st, p.back);
      [-4, 1].forEach((hip, i) => {
        const { dx, lift } = feet[i];
        if (!woman) {
          px(hip + dx, -7 + low, 3, 11 - lift - low, bottom);
          px(hip + dx + 2, -7 + low, 1, 11 - lift - low, shade(bottom, 0.7));
        }
        px(hip + dx * 2, 4 - lift, 4, 2, boot); px(hip + dx * 2, 4 - lift, 4, 1, bootHi, 0.8);
      });
    }
    oy = (sit ? 5 : low) - (pass || (!walk && p.breath) ? 1 : 0);
    ox = p.act === 'sweep' ? [0, 1, 1, 1, 0, -1, -1, 0][p.frame] : 0;

    // ── Body ──
    if (woman) {
      const sw = walk ? swing : 0;
      px(-6, -8, 12, 5, bottom); px(-7, -4, 14, 4, bottom); px(-8 + sw, -1, 16, 4 - oy, bottom);
      px(-8 + sw, 2 - oy, 16, 1, shade(bottom, 1.5));
      px(-3, -7, 1, 9, shade(bottom, 0.7)); px(3, -7, 1, 9, shade(bottom, 0.7));
      if (!p.back) { px(-4, -9, 8, 9, trim); px(-4, -1, 8, 1, shade(trim, 0.75)); px(-1, -8, 1, 8, shade(trim, 0.88)); }
    }
    px(-6, -20, 12, 12, top); px(-6, -20, 1, 12, shade(top, 1.3)); px(5, -19, 1, 11, shade(top, 0.7));
    px(-5, -9, 10, 1, shade(top, 0.72));
    if (!woman) { px(-6, -9, 12, 2, 0x7a5a30); px(-1, -9, 2, 2, 0xa8834a); px(-6, -7, 12, 2, shade(top, 0.85)); }
    if (p.back) { px(-1, -19, 1, 9, shade(top, 0.8)); }
    else {
      px(-3, -20, 6, 1, trim); px(-1, -19, 2, 2, shade(trim, 0.85));
      px(-1, -16, 1, 1, 0xc8922a); px(-1, -13, 1, 1, 0xc8922a);
    }

    // ── Arms ──
    const arm = (x, dy, dx = 0) => {
      px(x + dx, -19, 3, 6, top); px(x + dx, -14 + dy, 3, 4, shade(top, x < 0 ? 1.12 : 0.82));
      px(x + dx, -10 + dy, 3, 1, trim, 0.8); px(x + dx, -9 + dy, 3, 2, skin);
    };
    const both = p.carry === 'broom' && !walk;
    if (p.act === 'stretch' && p.frame < 5) {           // hands at the small of the back
      px(-8, -19, 3, 7, top); px(5, -19, 3, 7, top); px(-7, -13, 3, 3, shade(top, 0.8)); px(4, -13, 3, 3, shade(top, 0.8));
    } else if (p.act === 'draw') {                      // hand over hand on the rope
      const k = p.frame % 2 ? 2 : 0;
      px(4, -20, 6, 3, top); px(10, -20 + k, 2, 3, skin); px(4, -16, 5, 3, shade(top, 0.8)); px(9, -15 - k, 2, 3, skin);
    } else if (low) { arm(-8, 4); arm(5, 4); }
    else if (p.carry === 'bundle') { arm(-8, walk ? swing : 0); px(5, -21, 3, 5, top); px(5, -24, 3, 3, skin); }
    else if (both) { arm(-7, -2, 1); arm(4, -3); }
    else { arm(-8, walk ? -swing : 0, walk && swing > 0 ? 1 : 0); arm(5, walk ? swing : 0, walk && swing < 0 ? -1 : 0); }

    // ── What they carry ──
    if (p.carry === 'bundle' && !low) {
      px(3, -32, 13, 9, 0x8a6a3a); px(3, -32, 13, 1, 0xa88850); px(3, -24, 13, 1, 0x5a4424); px(6, -32, 1, 9, 0x4a3020); px(12, -32, 1, 9, 0x4a3020);
    }
    if (p.carry === 'bucket' || p.carry === 'bucketFull') {
      const by = -7 + (walk ? swing : 0);
      px(6, by, 1, 3, 0x6a6a72); px(4, by + 3, 6, 6, 0x6a4a2a); px(4, by + 4, 6, 1, 0x8a8a92); px(4, by + 7, 6, 1, 0x8a8a92);
      if (p.carry === 'bucketFull') { px(5, by + 3, 4, 1, 0x7a9ab8); }
    }
    if (p.carry === 'broom') {
      const sweep = p.act === 'sweep' ? [-5, -2, 2, 6, 8, 5, 1, -3][p.frame] : 5;
      if (walk) {                                       // over the shoulder
        g.lineStyle(1.5, 0x7a5a2c, 1); g.beginPath(); g.moveTo(6 + ox, -11 + oy); g.lineTo(-5, -31 + oy); g.strokePath();
        px(-9, -36, 6, 6, 0xa88a4a); px(-9, -36, 6, 1, 0xc8a860);
      } else {
        g.lineStyle(1.5, 0x7a5a2c, 1); g.beginPath(); g.moveTo(6 + ox, -17 + oy); g.lineTo(4 + sweep, 1); g.strokePath();
        g.fillStyle(0xa88a4a, 1); g.fillTriangle(4 + sweep, -1, sweep + 0.5, 6, sweep + 8, 6);
        g.fillStyle(0xc8a860, 1); g.fillRect(sweep + 1, 4, 6, 1);
        if (p.act === 'sweep' && (p.frame === 3 || p.frame === 4)) {   // a little dust
          g.fillStyle(0xb8a078, 0.35); g.fillCircle(sweep + 11, 4, 2); g.fillCircle(sweep + 14, 2, 1.3);
        }
      }
    }

    // ── Head ──
    const up = p.act === 'gaze' || p.act === 'gazeStand';
    const hy = p.bow ? 1 : (up ? -1 : 0);
    oy += hy;
    px(-2, -21, 4, 2, shade(skin, 0.75));
    px(-4, -29, 9, 8, skin); px(4, -28, 1, 6, shade(skin, 1.12)); px(-4, -22, 9, 1, shade(skin, 0.8));
    const face = !p.back;
    if (face) {
      const lx = walk || p.act === 'draw' ? 1 : 0;      // looks where it is going
      if (p.bow) { px(-3 + lx, -25, 3, 1, 0x3a2a20); px(2 + lx, -25, 3, 1, 0x3a2a20); }
      else {
        px(-3 + lx, -27 + (up ? -1 : 0), 2, 2, 0x1a1a20); px(2 + lx, -27 + (up ? -1 : 0), 2, 2, 0x1a1a20);
        px(-3 + lx, -27 + (up ? -1 : 0), 1, 1, 0xd8d0b8, 0.7); px(2 + lx, -27 + (up ? -1 : 0), 1, 1, 0xd8d0b8, 0.7);
      }
      px(0 + lx, -25, 1, 2, shade(skin, 0.8)); px(-1 + lx, -23, 3, 1, shade(skin, 0.62));
    }
    if (woman) {                                        // kerchief, knotted behind
      px(-5, -32, 11, 5, head); px(-4, -33, 9, 1, shade(head, 1.2)); px(-5, -28, 1, 5, head); px(5, -28, 1, 5, head);
      if (!face) { px(-5, -28, 11, 6, head); px(-3, -22, 7, 2, shade(head, 0.85)); px(-1, -20, 3, 3, shade(head, 0.75)); }
      else px(-4, -28, 9, 1, shade(head, 0.8));
      for (let i = -4; i <= 4; i += 4) px(i, -30, 1, 1, 0xb0342a);
    } else if (head !== null) {
      px(-5, -31, 11, 3, head); px(-4, -33, 9, 2, head); px(-4, -33, 9, 1, shade(head, 1.25)); px(-6, -29, 13, 1, shade(head, 1.1));
      if (!face) { px(-4, -28, 9, 4, 0x33251a); }
      else { px(-4, -28, 1, 3, 0x33251a); px(4, -28, 1, 2, 0x33251a); }
    } else {                                            // bare grey head, looking up
      px(-4, -31, 9, 3, 0x8a8478); px(-4, -31, 9, 1, 0xa8a294); px(-5, -29, 1, 4, 0x8a8478); px(5, -29, 1, 4, 0x8a8478);
      if (!face) px(-4, -29, 9, 6, 0x8a8478); else px(-3, -23, 7, 2, 0x9a9486);
    }
  },
});
