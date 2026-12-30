// ═══ THE PAINTED WORLD — GameScene prototype extension ═══
// Both towns are painted, not drawn: every building, room, person and hen
// comes from pictures in assets/act1 and assets/act2 (see tools/art for how
// they are made). Each picture exists twice, by day and by night with the
// lamps lit, and the game fades between the two as the hours pass.
const PAINT_FILES = {
  act1: ['wyrdow_day', 'wyrdow_night', 'wyrdow_objects_day', 'wyrdow_objects_night', 'folk_day', 'folk_night', 'faces', 'room_baba', 'room_baba_items'],
  act2: ['miedzno_day', 'miedzno_night', 'miedzno_objects_day', 'miedzno_objects_night',
    'miedzno_eye', 'people_day', 'people_night', 'room_lamphouse', 'room_lamphouse_items',
    'room_ladder', 'room_ladder_items', 'room_office', 'room_office_items', 'portraits', 'road_day', 'road_night'],
};
function preloadPaint(scene) {
  Object.entries(PAINT_FILES).forEach(([act, files]) => {
    files.forEach((k) => { if (!scene.textures.exists(k)) scene.load.image(k, 'assets/' + act + '/' + k + '.png'); });
    if (!scene.cache.json.exists(act)) scene.load.json(act, 'assets/' + act + '/' + act + '.json');
  });
}
// One storey of the world in pixels: how far one unit of height lifts a body
const LIFT = 39.2;
// Compass of the drawn figures: eight ways to face, 0 = down-right on screen
const FACING8 = { se: 1, sw: 3, nw: 5, ne: 7 };
const FIG = { idle: 0, walk: 2, act: 10, knock: 14, more: 18, perDir: 22 };

// Lamps that throw light on people and glow at night. z = height of the flame.
const MIEDZNO_LAMPS = [
  { x: 7.61, y: 10.75, z: 1.16, r: 2.6 }, { x: 11.86, y: 13.2, z: 1.16, r: 2.6 },
  { x: 16.46, y: 13.9, z: 1.16, r: 2.6 }, { x: 15.46, y: 18.3, z: 1.16, r: 2.6 },
  { x: 7.36, y: 14.4, z: 1.16, r: 2.6 },
  { x: 6, y: 9, z: 2.66, r: 3.6, big: 1.5 }, { x: 6.2, y: 10.4, z: 1.0, r: 2.6, big: 1.2, flat: true },
  { x: 9.2, y: 10.12, z: 1.0, r: 2.2 }, { x: 10.0, y: 10.12, z: 1.0, r: 2.2 },
  { x: 18.74, y: 16.05, z: 1.12, r: 2.0 },
  { x: 10, y: 17.0, z: 0.66, r: 2.8, fire: true }, { x: 7.1, y: 22.1, z: 0.8, r: 2.6, fire: true },
  { x: 16.3, y: 4.16, z: 3.85, r: 1.8, up: true }, { x: 19.75, y: 4.55, z: 3.62, r: 1.5, up: true },
  { x: 17.29, y: 9.42, z: 0.55, r: 1.6 }, { x: 15.06, y: 2.0, z: 7.35, r: 1.6, up: true },
];
// Chimneys, and the one smoke in town nobody finds beautiful
const MIEDZNO_SMOKE = [
  { x: 9.62, y: 15.42, z: 2.95 }, { x: 8.55, y: 8.7, z: 4.25 }, { x: 17.45, y: 20.62, z: 2.75 },
  { x: 1.45, y: 14.62, z: 2.75 }, { x: 2.5, y: 18.62, z: 2.75 }, { x: 19.5, y: 17.62, z: 2.75 },
  { x: 7.1, y: 22.1, z: 1.0, foul: true },
];
const MIEDZNO_STREAM = [[18.35, 9.3], [18.5, 10.9], [19.5, 11.7], [21.3, 12.9], [22.1, 15.2],
  [21.9, 18.2], [20.9, 20.6], [20.5, 23]];
// Pines that stand in front of the player, so they cannot be in the backdrop
const MIEDZNO_PINES = [[23.5, 12.5, 1], [23.4, 15.5, 3], [23.5, 18.5, 2], [22.5, 20.5, 1], [23.5, 22.5, 3],
  [18.6, 23.5, 2], [22.4, 23.5, 1], [14.5, 23.5, 2], [0.5, 22.5, 3], [0.5, 12.8, 2],
  [12.5, 6.5, 2], [10.4, 5.5, 1], [2.5, 6.5, 3], [1.4, 4.5, 1], [11.5, 3.6, 3], [3.6, 3.5, 2], [7.5, 3.4, 1]];


// ── Wyrdów: lamps, smoke, and where the repeated things stand ──────────
const WYRDOW_LAMPS = [
  { x: 12.55, y: 10.45, z: 0.95, r: 3.6, fire: true, big: 1.25 }, { x: 10.45, y: 12.55, z: 0.95, r: 3.6, fire: true, big: 1.25 },
  { x: 7.9, y: 7.1, z: 1.12, r: 1.9 }, { x: 16.95, y: 8.08, z: 1.02, r: 1.9 }, { x: 17.45, y: 17.1, z: 1.0, r: 1.9 },
  { x: 18.2, y: 16.9, z: 0.5, r: 2.8, fire: true }, { x: 7.25, y: 7.1, z: 0.9, r: 1.9, dim: true },
  { x: 16.55, y: 11.1, z: 0.76, r: 2.0, dim: true }, { x: 4.55, y: 17.1, z: 0.74, r: 1.7, dim: true },
  ...[[2, 12], [12, 2], [21, 12], [12, 21]].map(([x, y]) => ({ x: x + 0.05, y: y + 0.05, z: 1.2, r: 0, tint: 0x7fb0ff, always: 0.75 })),
];
const WYRDOW_SMOKE = [
  { x: 5.73, y: 5.7, z: 3.25 }, { x: 16.7, y: 5.8, z: 3.35 }, { x: 18.13, y: 15.62, z: 3.65, foul: true }, { x: 16.38, y: 9.66, z: 3.25 },
];
const WYRDOW_PLACES = [
  ['SHRINE', 2, 12], ['SHRINE', 12, 2], ['SHRINE', 21, 12], ['SHRINE', 12, 21],
  ['SIGN', 1, 11.5], ['SIGN', 22, 11.5], ['SIGN', 11.5, 1], ['SIGN', 11.5, 22], ['SIGN', 21, 1],
  ['HAY', 8.6, 19.8], ['HAY', 20.5, 8.4], ['HAY', 8.5, 3.2],
  ['FENX', 2.7, 7.1], ['FENX', 3.7, 7.1], ['FENY', 2.6, 5.05], ['FENY', 2.6, 6.05],
  ['FENX', 18.6, 14.42], ['FENX', 19.55, 14.42], ['FENY', 20.55, 12.95], ['FENX', 8.5, 6.42],
  ['DEAD1', 20.6, 2.5], ['DEAD2', 1.2, 3.1], ['DEAD1', 2, 20.2], ['DEAD2', 22.2, 19.2], ['DEAD1', 0.4, 9.4],
  ['BIRCH1', 9.4, 1.5], ['BIRCH3', 14.9, 1.3], ['BIRCH2', 1.3, 7.7], ['BIRCH3', 2.4, 21.9], ['BIRCH2', 22.9, 22.3],
  ['BIRCH3', 24.4, 10.2], ['PINE2', 25.6, 13.5], ['BIRCH1', 24.1, 16.2], ['PINE1', 24.5, 18.4], ['BIRCH2', 24.9, 20.4], ['PINE2', 25.6, 6.4],
];

// Everything a painted town needs. dusk: from which hour to which night falls.
const PAINTED = {
  miedzno: { art: 'act2', sheet: 'miedzno', people: 'people', lamps: MIEDZNO_LAMPS, smoke: MIEDZNO_SMOKE,
    places: MIEDZNO_PINES.map(([x, y, v]) => ['TREE' + v, x, y]), dusk: [17.2, 20],
    mist: { day: [38, 52, 56], night: [10, 17, 25], tint: [0x9fb4b4, 0x4a6a78] },
    mistAt: [[2, 25.2], [9, 26], [17, 25.8], [24.6, 21], [25.6, 13], [-1.6, 20], [-2.2, 8], [6, -1], [13, -1.4], [21, 9.6]] },
  wyrdow: { art: 'act1', sheet: 'wyrdow', people: 'folk', lamps: WYRDOW_LAMPS, smoke: WYRDOW_SMOKE,
    places: WYRDOW_PLACES, dusk: [17.8, 20.4],
    mist: { day: [58, 42, 46], night: [15, 16, 29], tint: [0xb89c8c, 0x5a5c86] },
    mistAt: [[3, 24.6], [8, 25.4], [15, 25.2], [20, 25], [25, 19], [25.8, 11], [-1.8, 18], [-2.4, 9], [5, -1.4], [16, -1.6], [24, 1], [5.5, 22.8]] },
};

Object.assign(GameScene.prototype, {
  // Which set of pictures this place uses, and whether it has arrived
  _paintKey() { return (this.town && this.town.paintedFrom) || 'act2'; },
  hasPaint() {
    const k = this._paintKey();
    return PAINT_FILES[k].slice(0, 6).every((f) => this.textures.exists(f)) && this.cache.json.exists(k);
  },

  // Pixel pictures stay sharp at any zoom if they are first enlarged with
  // hard edges and then shown at half size
  _crispArt(key) {
    const out = key + '_x2';
    if (this.textures.exists(out)) return { key: out, k: 2 };
    const src = this.textures.get(key).getSourceImage();
    const gl = this.renderer && this.renderer.gl;
    const max = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 8192;
    if (src.width * 2 > max || src.height * 2 > max) return { key, k: 1 };
    const cnv = this.textures.createCanvas(out, src.width * 2, src.height * 2);
    const ctx = cnv.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0, src.width * 2, src.height * 2);
    cnv.refresh();
    return { key: out, k: 2 };
  },
  // A picture, or one piece of a sheet: rect = { ax, ay, w, h }
  _artImage(key, x, y, name, rect) {
    const { key: tex, k } = this._crispArt(key);
    if (name) {
      const t = this.textures.get(tex);
      if (!t.has(name)) t.add(name, 0, rect.ax * k, rect.ay * k, rect.w * k, rect.h * k);
    }
    return this.add.image(x, y, tex, name || undefined).setOrigin(0, 0).setScale(1 / k);
  },

  // ── A TOWN ─────────────────────────────────────────────────────────
  paintTown() {
    const T = PAINTED[this.town.painted], art = this.cache.json.get(T.art), off = this.worldOffset;
    this._look = T;
    // The other town's enlarged pictures can go: they are made again when needed
    Object.keys(PAINT_FILES).filter((k) => k !== T.art).forEach((k) => PAINT_FILES[k].forEach((f) => {
      if (this.textures.exists(f + '_x2')) this.textures.remove(f + '_x2');
    }));
    this._pairs = [];                           // [day, night] pictures
    this._props = [];                           // things you can walk behind
    this._flames = []; this._actors = []; this._eyeFrames = null;
    const pair = (layer, name, rect, x, y, sheet) => {
      const d = this._artImage(sheet + '_day', x, y, name, rect);
      const n = this._artImage(sheet + '_night', x, y, name, rect);
      layer.add([d, n]);
      this._pairs.push([d, n]);
    };
    pair(this.groundLayer, null, null, art.base.x + off.x, art.base.y + off.y, T.sheet);
    if (art.eye) this._layEye(art.eye, off);

    const shade = this.add.graphics();
    this.groundLayer.add(shade);
    const place = this._placeProp = (name, rect, x, y, sortY) => {
      const c = this.add.container(x, y);
      pair(c, name, rect, 0, 0, T.sheet + '_objects');
      c._sortY = sortY;
      this.objectLayer.add(c);
      // (the idol is thin enough to look past)
      this._props.push({ c, name, rect, sortY, fade: 1, tall: rect.h > 70 && name !== 'IDOL' });
      return c;
    };
    const often = new Set(T.places.map((p) => p[0]).concat(['KNOT0', 'KNOT1']));
    Object.entries(art.objects).forEach(([name, r]) => {
      if (!often.has(name) && r.s) place(name, r, r.x + off.x, r.y + off.y, r.s + off.y);
    });
    T.places.forEach(([name, x, y]) => {
      const r = art.objects[name], w = this._cartToWorld(x, y);
      if (/TREE|BIRCH|PINE/.test(name)) {
        shade.fillStyle(0x05090c, 0.34); shade.fillEllipse(w.x + 5, w.y - 1, 44, 20);
        shade.fillStyle(0x05090c, 0.30); shade.fillEllipse(w.x + 2, w.y, 26, 11);
      } else if (/HAY|DEAD/.test(name)) {
        shade.fillStyle(0x05090c, 0.32); shade.fillEllipse(w.x + 5, w.y, 38, 16);
      } else if (/SHRINE|SIGN/.test(name)) {
        shade.fillStyle(0x05090c, 0.30); shade.fillEllipse(w.x + 3, w.y + 1, 24, 10);
      }
      place(name, r, r.x + w.x, r.y + w.y, w.y);
    });

    // Lamp halos, water glints, smoke
    this._makeRadialTexture('lamp_grad', [
      [0, 'rgba(255,214,140,0.55)'], [0.18, 'rgba(255,180,84,0.26)'],
      [0.5, 'rgba(255,150,50,0.08)'], [1, 'rgba(255,140,40,0)'],
    ]);
    this._makeRadialTexture('cold_grad', [
      [0, 'rgba(190,215,255,0.50)'], [0.25, 'rgba(120,165,255,0.20)'], [1, 'rgba(90,130,255,0)'],
    ]);
    this._halos = T.lamps.filter((l) => !l.dim).map((l) => {
      const w = this._cartToWorld(l.x, l.y), big = (l.big || 1) * (l.fire ? 1.5 : 1);
      const im = this.add.image(w.x, w.y - l.z * LIFT, l.tint ? 'cold_grad' : 'lamp_grad').setBlendMode(Phaser.BlendModes.ADD)
        .setDisplaySize((l.tint ? 62 : 96) * big, (l.flat ? 60 : l.tint ? 62 : 84) * big).setDepth(992);
      im._lamp = l; im._seed = Math.random() * 9;
      return im;
    });
    this._waterGfx = this.add.graphics();
    this.lightLayer.add(this._waterGfx);
    this._glints = [];
    this._smokeGfx = this.add.graphics().setDepth(991);
    this._puffs = [];

    // Mist along the rim of the world
    this._makeRadialTexture('mist_grad', [
      [0, 'rgba(255,255,255,0.40)'], [0.5, 'rgba(255,255,255,0.17)'], [1, 'rgba(255,255,255,0)'],
    ]);
    this._mist = T.mistAt.map(([x, y], i) => {
      const w = this._cartToWorld(x, y);
      const im = this.add.image(w.x, w.y, 'mist_grad').setDisplaySize(460 + (i % 3) * 120, 130 + (i % 4) * 26).setDepth(990);
      im._home = w; im._seed = i * 1.7;
      return im;
    });
    this._nightMix = -1;
    this._lightTown(true);
  },
  paintMiedzno() {
    this.paintTown();
    if (gameState.miedznoState.eyeOpened) this.showEye('after');
  },
  // The Sleeper's face changes: frames 0 to 6 wake him, 7 and 8 are after
  _layEye(E, off) {
    const cell = (i) => ({ ax: (i % E.cols) * E.step_x, ay: Math.floor(i / E.cols) * E.step_y, w: E.w, h: E.h });
    this._eyeFrames = [];
    for (let i = 0; i < E.n; i++) {
      const im = this._artImage('miedzno_eye', E.x + off.x, E.y + off.y, 'eye' + i, cell(i)).setVisible(false);
      this.groundLayer.add(im);
      this._eyeFrames.push(im);
    }
    this._eyeShown = -1;
  },

  // How much night there is, 0 to 1. A staged scene may set it itself.
  _townNight() {
    if (this._nightHeld != null) return this._nightHeld;
    const h = gameState.gameHour, s = (t) => t * t * (3 - 2 * t);
    const [from, to] = ((this.town && PAINTED[this.town.painted]) || PAINTED.miedzno).dusk;
    if (h >= from && h < to) return s((h - from) / (to - from));
    if (h >= 5.2 && h < 7.4) return 1 - s((h - 5.2) / 2.2);
    return h >= to || h < 5.2 ? 1 : 0;
  },
  _lightTown(force) {
    const n = this._townNight();
    if (!force && Math.abs(n - this._nightMix) < 0.004) return;
    this._nightMix = n;
    this._pairs.forEach(([d, k]) => { d.setVisible(n < 0.996); k.setVisible(n > 0.004); k.setAlpha(n); });
    if (this._eyeFrames && this._eyeShown === 'after') {
      this._eyeFrames[8].setVisible(n < 0.996); this._eyeFrames[7].setVisible(n > 0.004).setAlpha(n);
    }
    const tint = this._look.mist.tint[n > 0.5 ? 1 : 0];
    this._mist.forEach((m) => m.setTint(tint));
    this._drawPaintedSky(n);
  },
  // Which face the hill shows: null, a waking frame 0 to 6, or 'after'
  showEye(which) {
    this._eyeShown = which;
    this._eyeFrames.forEach((im, i) => im.setVisible(i === which).setAlpha(1));
    if (which === 'after') { this._nightMix = -1; this._lightTown(true); }
  },

  updatePaintedTown(time, delta) {
    if (!this._pairs || !this._pairs.length || !this._pairs[0][0].scene) return;
    this._lightTown(false);
    const n = this._nightMix, dt = Math.min(delta, 100);
    // Halos breathe, fires burn by day as well
    for (const h of this._halos) {
      const on = h._lamp.always || (h._lamp.fire ? 0.28 + 0.72 * n : n);
      const f = 0.86 + 0.09 * Math.sin(time * 0.005 + h._seed) + 0.05 * Math.sin(time * 0.017 + h._seed * 3);
      h.setAlpha(on * f * (h._lamp.big ? 0.9 : 0.8)).setVisible(on > 0.02);
    }
    if (this._idolGlow && this._idolGlow.scene) this._idolGlow.setAlpha(0.34 + 0.56 * n + 0.05 * Math.sin(time * 0.0016));
    for (const m of this._mist) {
      m.x = m._home.x + Math.sin(time * 0.00007 + m._seed) * 90;
      m.y = m._home.y + Math.sin(time * 0.00011 + m._seed * 2) * 8;
      m.setAlpha(0.62 + 0.2 * Math.sin(time * 0.0002 + m._seed));
    }
    if (this.town.id === 'miedzno') this._updateWater(time, dt);
    this._standAndListen();
    this._updateFlames(time);
    this._updateActors(time, dt);
    this._updateChimneys(dt);
    this._updateSeeThrough(time, dt);
    if (this._folk) this._folk.forEach((a) => { if (a.fig && a.sprite.visible) this._lightFigure(a.fig, a.pos.x, a.pos.y); });
    if (this._heroFig) this._lightFigure(this._heroFig, this.playerCartX, this.playerCartY);
  },
  // Whoever is spoken to stops walking and turns to the speaker
  _standAndListen() {
    if (!this.dialogueActive || this._cutsceneActive || !this._heroFig) { this._listening = false; return; }
    if (this._listening) return;
    this._listening = true;
    this.isWalking = false;
    const who = (this._folk || []).find((a) => a.name && a.name.test(this.dialogueSpeaker || ''));
    if (who) this._heroDir = this._dir8(who.pos.x - this.playerCartX, who.pos.y - this.playerCartY);
    this.drawPlayerFrame(0, this.playerFacing);
  },
  _updateWater(time, dt) {
    const g = this._waterGfx;
    while (this._glints.length < 26) {
      const i = Math.floor(Math.random() * (MIEDZNO_STREAM.length - 1)), t = Math.random();
      const a = MIEDZNO_STREAM[i], b = MIEDZNO_STREAM[i + 1];
      const w = this._cartToWorld(a[0] + (b[0] - a[0]) * t + (Math.random() - 0.5) * 0.42,
        a[1] + (b[1] - a[1]) * t + (Math.random() - 0.5) * 0.3);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      this._glints.push({ x: Math.round(w.x), y: Math.round(w.y), len: 2 + Math.floor(Math.random() * 4),
        vx: ((b[0] - a[0]) - (b[1] - a[1])) / d * 7, vy: ((b[0] - a[0]) + (b[1] - a[1])) / d * 3.5,
        t: -Math.random() * 1.5, life: 1 + Math.random() * 1.2 });
    }
    g.clear();
    this._glints = this._glints.filter((p) => {
      p.t += dt / 1000;
      if (p.t < 0) return true;
      if (p.t > p.life) return false;
      p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000;
      const a = Math.sin(p.t / p.life * Math.PI);
      g.fillStyle(0xbff0d8, 0.75 * a); g.fillRect(Math.round(p.x), Math.round(p.y), p.len, 1);
      return true;
    });
  },
  _updateChimneys(dt) {
    const g = this._smokeGfx, wind = this._gustMul || 1;
    this._puffT = (this._puffT || 0) - dt;
    if (this._puffT <= 0) {
      this._puffT = 230;
      this._look.smoke.forEach((s) => {
        if (Math.random() > (s.foul ? 0.8 : 0.42)) return;
        const w = this._cartToWorld(s.x, s.y);
        this._puffs.push({ x: w.x + (Math.random() - 0.5) * 3, y: w.y - s.z * LIFT, s: s.foul ? 3 : 2,
          vx: 3 + Math.random() * 3, vy: -9 - Math.random() * 4, t: 0, life: s.foul ? 4.2 : 3.2, foul: s.foul });
      });
    }
    g.clear();
    const night = this._nightMix;
    this._puffs = this._puffs.filter((p) => {
      const s = dt / 1000;
      p.t += s;
      if (p.t > p.life) return false;
      const k = p.t / p.life;
      p.vx += 5 * s * wind; p.x += p.vx * s * wind; p.y += p.vy * s * (1 - k * 0.5);
      const size = Math.round(p.s + k * (p.foul ? 10 : 7));
      const a = Math.min(1, p.t * 3) * (1 - k) * (p.foul ? 0.42 : 0.30);
      g.fillStyle(p.foul ? (night > 0.5 ? 0x3a3340 : 0x56505a) : (night > 0.5 ? 0x5b6f7c : 0xa9b4b0), a);
      const x = Math.round(p.x), y = Math.round(p.y), q = Math.max(1, Math.round(size / 4));
      g.fillRect(x - size / 2 + q, y - size / 2, size - q * 2, size);   // a square with its corners off
      g.fillRect(x - size / 2, y - size / 2 + q, size, size - q * 2);
      return true;
    });
  },
  // Buildings the player walks behind turn glassy, so nobody gets lost
  _updateSeeThrough(time, dt) {
    const p = this.playerSprite;
    if (!p) return;
    this._seeT = (this._seeT || 0) - dt;
    if (this._seeT <= 0) {
      this._seeT = 90;
      for (const o of this._props) {
        o.hide = false;
        if (o.sortY <= p._sortY || !o.tall) continue;
        const { key, k } = this._crispArt(this._look.sheet + '_objects_day');
        for (const [ox, oy] of [[0, -30], [0, -16], [-6, -22], [6, -22]]) {
          const lx = p.x + ox - o.c.x, ly = p.y + oy - o.c.y;
          if (lx < 0 || ly < 0 || lx >= o.rect.w || ly >= o.rect.h) continue;
          if (this.textures.getPixelAlpha(Math.floor(lx * k), Math.floor(ly * k), key, o.name) > 0) { o.hide = true; break; }
        }
      }
    }
    for (const o of this._props) {
      const want = o.hide ? (o.rect.w < 130 ? 0.62 : 0.42) : 1;   // a house more than a well
      if (o.fade !== want) {
        o.fade += Phaser.Math.Clamp(want - o.fade, -dt / 260, dt / 260);
        o.c.setAlpha(o.fade);
      }
    }
  },

  // The sky over Miedźno: the colour of the mist, darker overhead
  _drawPaintedSky(n) {
    if (!this._paintSky) return;
    const cam = this.cameras.main, w = cam.width, h = cam.height, g = this._paintSky, bands = 36;
    const M = (PAINTED[this.town.painted] || PAINTED.miedzno).mist;
    g.clear();
    for (let i = 0; i < bands; i++) {
      const t = Math.min(1, i / (bands * 0.55)), c = [0, 1, 2].map((j) => {
        const low = M.day[j] + (M.night[j] - M.day[j]) * n;
        return Math.round(low * (0.52 + 0.48 * t));
      });
      g.fillStyle((c[0] << 16) | (c[1] << 8) | c[2], 1);
      g.fillRect(0, Math.floor(i * h / bands), w, Math.ceil(h / bands) + 1);
    }
    if (this._paintStars) this._paintStars.setAlpha(n);
  },
  createPaintedSky() {
    const cam = this.cameras.main, w = cam.width, h = cam.height;
    this._paintSky = this.add.graphics().setScrollFactor(0).setDepth(-10);
    this._paintStars = this.add.graphics().setScrollFactor(0).setDepth(-9);
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(Math.random() * w), y = Math.floor(Math.random() * Math.random() * h * 0.7), b = Math.random();
      this._paintStars.fillStyle(b > 0.85 ? 0xdff2ea : 0x9fb8b8, 0.35 + b * 0.5);
      this._paintStars.fillRect(x, y, b > 0.93 ? 2 : 1, b > 0.93 ? 2 : 1);
    }
    this._drawPaintedSky(this._townNight());
  },

  // ── ROOMS ──────────────────────────────────────────────────────────
  paintRoom() {
    const art = this.cache.json.get(this._paintKey()), room = this.town.painted, R = art['room_' + room], off = this.worldOffset;
    this.groundLayer.add(this._artImage('room_' + room, R.x + off.x, R.y + off.y));
    Object.entries(R.items).forEach(([name, r]) => {
      const im = this._artImage('room_' + room + '_items', r.x + off.x, r.y + off.y, name, r);
      im._sortY = r.s + off.y;
      this.objectLayer.add(im);
    });
    this._makeRadialTexture('lamp_grad', [
      [0, 'rgba(255,214,140,0.55)'], [0.18, 'rgba(255,180,84,0.26)'],
      [0.5, 'rgba(255,150,50,0.08)'], [1, 'rgba(255,140,40,0)'],
    ]);
    this._halos = (this.town.glows || []).map((l) => {
      const w = this._cartToWorld(l.x, l.y);
      const im = this.add.image(w.x, w.y - l.z * LIFT, 'lamp_grad').setBlendMode(Phaser.BlendModes.ADD)
        .setDisplaySize(l.size || 70, (l.size || 70) * 0.9).setDepth(992);
      if (l.tint) im.setTint(l.tint);
      im._lamp = l; im._seed = Math.random() * 9;
      return im;
    });
  },
  updateRoom(time) {
    (this._halos || []).forEach((h) => h.setAlpha((h._lamp.a || 0.6)
      * (0.84 + 0.10 * Math.sin(time * 0.005 + h._seed) + 0.06 * Math.sin(time * 0.019 + h._seed * 3))));
  },

  // ── PEOPLE ─────────────────────────────────────────────────────────
  makeFigure(who) {
    const act = this._paintKey ? this._paintKey() : 'act2', F = this.cache.json.get(act).people[who];
    if (!F) return null;
    const small = who === 'mendel' || who === 'zuzka';
    const c = this.add.container(0, 0), sh = this.add.graphics();
    sh.fillStyle(0x04070a, 0.34); sh.fillEllipse(1, 1, small ? 16 : 21, 8);
    sh.fillStyle(0x04070a, 0.22); sh.fillEllipse(3, 0, small ? 22 : 29, 11);
    c.add(sh);
    const pics = (act === 'act1' ? ['folk_day', 'folk_night'] : ['people_day', 'people_night']).map((sheet) => {
      const { key, k } = this._crispArt(sheet), t = this.textures.get(key);
      F.forEach((r, i) => {
        if (!r || t.has(who + i)) return;
        const f = t.add(who + i, 0, r[0] * k, r[1] * k, r[2] * k, r[3] * k);
        f.customPivot = true; f.pivotX = -r[4] / r[2]; f.pivotY = -r[5] / r[3];
      });
      const im = this.add.image(0, 0, key, who + FIG.perDir).setScale(1 / k);
      c.add(im);
      return im;
    });
    const fig = { c, sh, pics, who, frame: -1, light: -1 };
    this.poseFigure(fig, 1, 0);
    pics[1].setAlpha(0);
    return fig;
  },
  // dir: 0 to 7 clockwise from down-right; f: a frame number from FIG
  poseFigure(fig, dir, f) {
    const i = (dir & 7) * FIG.perDir + f;
    if (i === fig.frame) return;
    fig.frame = i;
    fig.pics.forEach((im) => im.setFrame(fig.who + i, true, true));
  },
  _dir8(dx, dy) { return Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7; },
  // Night falls on people too, and lamps light them as they pass under
  _lightFigure(fig, x, y) {
    let L = 0;
    if (this.town.isInterior) L = 1;
    else {
      for (const l of this._look.lamps) {
        if (l.up && y > 6) continue;
        const d = Math.hypot(l.x - x, l.y - y);
        if (d < l.r) L += (1 - d / l.r) * 1.3;
      }
      if (this._eyeLight) L += this._eyeLight * Math.max(0, 1 - Math.hypot(18.7 - x, 5 - y) / 7);
    }
    L = Math.min(1, L);
    const n = this.town.isInterior ? 0 : this._nightMix, key = Math.round(L * 20) * 100 + Math.round(n * 50);
    if (key === fig.light) return;
    fig.light = key;
    fig.pics[1].setAlpha(n * (1 - 0.62 * L));
    const lerp = (a, b) => Math.round(a + (b - a) * L * (this.town.isInterior ? 1 : n));
    const warm = this.town.figureTint || [255, 206, 146];
    fig.pics[0].setTint((lerp(255, warm[0]) << 16) | (lerp(255, warm[1]) << 8) | lerp(255, warm[2]));
  },
  // The traveller, in the same hand as the town
  _poseHero(bob, facing) {
    const fig = this._heroFig;
    if (facing !== this._heroFacing) { this._heroFacing = facing; if (!this.isWalking) this._heroDir = FACING8[facing]; }
    let dir = this._heroDir === undefined ? FACING8[facing] || 1 : this._heroDir;
    if (this._heroPose != null) this.poseFigure(fig, dir, this._heroPose);
    else if (this.isWalking) {
      const d = Math.hypot(this.playerCartX - (this._lastHX || 0), this.playerCartY - (this._lastHY || 0));
      this._heroSteps = (this._heroSteps || 0) + (d < 1 ? d : 0);
      this.poseFigure(fig, dir, FIG.walk + Math.floor(this._heroSteps * 8 / 1.02) % 8);
    } else this.poseFigure(fig, dir, Math.floor((this.animTime || 0) / 1500) % 2);
    this._lastHX = this.playerCartX; this._lastHY = this.playerCartY;
  },
  // Woodcut portraits of everybody with a name, one row of pictures per act
  _showEngraving(name) {
    const SHEETS = { faces: [/Baba/, /Zuzka/, /Ezra/, /Marta/, /Ibbur/, /Dziadek|Józef/, /Brel|Officer/],
      portraits: [/Srulik/, /Golda/, /Cyla/, /Hana/, /Mendel/, /Vosk/, /Pin$/] };
    const sheet = Object.keys(SHEETS).find((k) => this.textures.exists(k) && SHEETS[k].some((r) => r.test(name)));
    if (!sheet) return false;
    const i = SHEETS[sheet].findIndex((r) => r.test(name));
    if (this._portraitC) this._portraitC.setVisible(false);
    if (this._engraving && this._engraving._sheet !== sheet) { this._engraving.destroy(); this._engraving = null; }
    if (!this._engraving) {
      this._engraving = this._artImage(sheet, 0, 0, 'face0', { ax: 0, ay: 0, w: 116, h: 120 })
        .setScrollFactor(0).setDepth(1002);
      this._engraving._sheet = sheet;
      const t = this._engraving.texture, k = t.key === sheet ? 1 : 2;
      for (let n = 1; n < 7; n++) if (!t.has('face' + n)) t.add('face' + n, 0, n * 116 * k, 0, 116 * k, 120 * k);
    }
    const panelH = this.dialogueStyle === 'simple' ? 114 : 132;
    this._engraving.setFrame('face' + i).setOrigin(0, 1)
      .setPosition(30, this.cameras.main.height - panelH - 14 - 5).setVisible(true);
    return true;
  },
  // Height of the ground under a point, in units (terraces, stairs)
  heightAt(x, y) { return this.town && this.town.heightAt ? this.town.heightAt(x, y) : 0; },
  // Screen height for a prompt over a place on the map
  _liftPx(x, y) { return this.heightAt(x, y) * LIFT; },
});
