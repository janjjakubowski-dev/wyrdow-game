// ═══ THE FIVE VISIONS, PAINTED — GameScene prototype extension ═══
// The words and their timing live in getVisionData(). Here is what is seen
// while they are read: pictures in assets/visions (tools/art/visions.py),
// each vision in two to five states that follow the lines. All times are in
// milliseconds from the moment the knot is tied.
const VISION_FILES = ['hands_a', 'hands_b', 'door_a', 'door_b', 'shoes', 'door_c', 'lab_a', 'lab_b', 'lab_c',
  'road', 'runner', 'page', 'song_0', 'song_3', 'song_5', 'song_7', 'song_8'];
// The drawings in the journal, in the order of the sheet
const JOURNAL_PICTURES = [
  'vision_1', 'vision_2', 'vision_3', 'vision_4', 'vision_5', 'baba_revelation', 'ezra_boots',
  'domovoi_watching', 'ibbur_rivka', 'nocnica_cost', 'observe_board', 'observe_firefly',
  'observe_drawing', 'doc_rivka', 'baba_names', 'stroke_flame', 'stroke_bread', 'fragment_two',
  'one_short', 'ladder_room', 'lamp_odd', 'sevens', 'srulik_referral', 'knock_first',
  'custom_offering', 'custom_noon', 'custom_nocnica', 'custom_wisps', 'observe_idol', 'idle',
  'ritual_roads', 'custom_perimeter', 'sleeper_eye', 'stroke_breath',
];
function preloadVisions(scene) {
  if (!scene.textures.exists('journal_pics')) scene.load.spritesheet('journal_pics', 'assets/journal/journal.png', { frameWidth: 316, frameHeight: 176 });
  VISION_FILES.forEach((k) => { if (!scene.textures.exists('vi_' + k)) scene.load.image('vi_' + k, 'assets/visions/' + k + '.png'); });
  if (!scene.textures.exists('poludnica')) scene.load.spritesheet('poludnica', 'assets/visions/poludnica.png', { frameWidth: 112, frameHeight: 120 });
  if (!scene.cache.json.exists('visions')) scene.load.json('visions', 'assets/visions/visions.json');
}
// [when, picture, how long the change takes]
const VISION_PLAY = [
  [[0, 'hands_a', 0], [8500, 'hands_b', 1500]],
  // the door creaks at five seconds; it is shut again before the counting
  [[0, 'door_a', 0], [5300, 'door_b', 500], [8700, 'shoes', 260], [11400, 'door_c', 500]],
  [[0, 'lab_a', 0], [12500, 'lab_b', 900], [14300, 'lab_c', 700]],
  [[0, 'road', 0], [8200, 'page', 500], [11700, 'road', 600]],
  // the light falls in steps as the voices end
  [[0, 'song_0', 0], [6700, 'song_3', 900], [9700, 'song_5', 900], [12700, 'song_7', 900], [17700, 'song_8', 1100]],
];
// The eight voices of playVisionAudio('singing') end one by one; so do the
// candles. The last one is held a little longer than its voice.
const CANDLES_OUT = [4000, 5500, 7000, 8500, 10000, 11500, 13000, 17900];

Object.assign(GameScene.prototype, {
  // Opens the picture of a vision; returns { fade(ms), free() }, or null if
  // the pictures did not load: then the words appear as before.
  openVisionPicture(index, duration) {
    const art = this.cache.json.get('visions'), play = VISION_PLAY[index];
    if (!art || play.some(([, k]) => !this.textures.exists('vi_' + k))) return null;
    const st = makeStage(this, 1100, 0.5, { prefix: 'vi_', art: { w: 900, h: 420, vision: art } });
    st.setScrollFactor(0).setAlpha(0);
    // Every state is one picture; the newest lies on top and fades in
    const shots = play.map(([at, key, ms], i) => ({ at, ms, im: st.picture(key).setAlpha(i ? 0 : 1) }));
    const live = this['_vision' + index](st, art);
    const W = this.cameras.main.width, H = this.cameras.main.height;
    // A dark foot for the words to stand on
    if (!this.textures.exists('vi_band')) {
      const c = this.textures.createCanvas('vi_band', 4, 128), g = c.getContext(), q = g.createLinearGradient(0, 0, 0, 128);
      q.addColorStop(0, 'rgba(5,6,12,0)'); q.addColorStop(0.45, 'rgba(5,6,12,0.62)'); q.addColorStop(1, 'rgba(5,6,12,0.92)');
      g.fillStyle = q; g.fillRect(0, 0, 4, 128); c.refresh(); c.add('in', 0, 0, 2, 4, 124);     // the inner part only: the edges would bleed into each other
    }
    const band = this.add.image(0, H, 'vi_band', 'in').setOrigin(0, 1).setDisplaySize(W, H * 0.42).setScrollFactor(0).setDepth(1101).setAlpha(0);
    // Real time, like the timers that show the words: they must not drift apart
    const t0 = performance.now();
    let t = 0, out = 1, outMs = 0;
    const step = (time, delta) => {
      if (!st.scene) return;
      const dt = Math.min(delta, 100); t = performance.now() - t0;
      // What is fully covered is not drawn, or it would shine through later
      let top = 0;
      shots.forEach((s, i) => {
        const a = i ? Phaser.Math.Clamp((t - s.at) / Math.max(1, s.ms), 0, 1) : 1;
        s.im.setAlpha(a); if (a === 1) top = i;
      });
      shots.forEach((s, i) => s.im.setVisible(i >= top));
      // drawn slowly closer, the way one leans towards a memory
      st.fit();
      const z = 1 + 0.05 * Math.min(1, t / duration), v = st.view;
      st.setScale(st.scaleX * z).setPosition(st.x - (z - 1) * (450 * v.s), st.y - (z - 1) * (200 * v.s));
      if (live) live(t, dt, st);
      if (outMs) out = Math.max(0, out - dt / outMs);
      const a = Math.min(1, t / 900) * out;
      st.setAlpha(a); band.setAlpha(a);
    };
    this.events.on('update', step);
    const free = () => { this.events.off('update', step); st.free(); band.destroy(); };
    this.events.once('shutdown', free);
    return { fade: (ms) => { outMs = ms; }, free: () => { this.events.off('shutdown', free); free(); } };
  },

  // ── 1. The writing table: only the candle moves ────────────────────
  _vision0(st, art) {
    const [x, y] = art.hands.flame, big = st.glow(x, y, 190, 0.34), small = st.glow(x, y, 46, 0.55);
    return (t) => {
      const f = Math.sin(t * 0.011) * 0.5 + Math.sin(t * 0.0173 + 1) * 0.3 + Math.sin(t * 0.0041) * 0.4;
      big.setAlpha(0.30 + 0.055 * f); small.setAlpha(0.52 + 0.10 * f);
    };
  },
  // ── 2. The door: the light under it is not a lamp ──────────────────
  _vision1(st, art) {
    const [x, y] = art.door.gap, cold = st.glow(x, y, 74, 0.3, true);
    return (t) => cold.setAlpha(t < 5400 || t > 11800 ? 0.26 + 0.05 * Math.sin(t * 0.0021) + (Math.sin(t * 0.037) > 0.96 ? -0.12 : 0) : 0);
  },
  // ── 3. The laboratory: candles beside the glass ────────────────────
  _vision2(st, art) {
    const fl = art.lab.flames.map(([x, y]) => st.glow(x, y, 42, 0.4));
    return (t) => fl.forEach((g, i) => g.setAlpha(t > 14600 ? 0 : 0.38 + 0.07 * Math.sin(t * 0.012 + i * 2) + 0.04 * Math.sin(t * 0.0191 + i)));
  },
  // ── 4. The road: the runner, and what does not need to hurry ───────
  _vision3(st, art) {
    const lights = art.road.lights.map(([x, y]) => ({ x, y, halo: st.glow(x, y, 60, 0.5, true), core: st.glow(x, y, 14, 1, true) }));
    const [w, h] = art.road.runner, runner = st.picture('runner');
    for (let i = 0; i < 8; i++) if (!runner.texture.has('r' + i)) runner.texture.add('r' + i, 0, i * w * 2, 0, w * 2, h * 2);
    runner.setFrame('r0').setOrigin(0.5, 1);
    const rune = st.glow(art.road.rune[0], art.road.rune[1], 60, 0);
    const sparks = st.brush();
    return (t) => {
      const page = t > 8300 && t < 11800, second = t >= 11800;
      // the page covers the road, so the road's own light has to go with it
      lights.forEach((l, i) => {
        const near = second ? 1.55 + (t - 11800) / 9000 : 1 + t / 16000, dx = (i - 1) * (near - 1) * 26;
        const a = page ? 0 : 1;
        l.halo.setPosition(l.x + dx, l.y + (near - 1) * 9).setDisplaySize(96 * near, 96 * near).setAlpha(a * (0.46 + 0.04 * Math.sin(t * 0.0016)));
        l.core.setPosition(l.x + dx, l.y + (near - 1) * 9).setDisplaySize(26 * near, 26 * near).setAlpha(a);
      });
      const q = second ? 0.62 + (t - 11800) / 7600 : t / 9600;              // how far down the road
      const k = 0.26 * Math.pow(5.4, Math.min(1.35, q));
      runner.setVisible(!page).setFrame('r' + (Math.floor(t / 82) % 8)).setScale(0.5 * k)
        .setPosition(446 + 95 * Math.pow(q, 1.7), 236 + 128 * Math.pow(k / 1.4, 1.1) + 14 * k);
      rune.setAlpha(page ? 0.30 + 0.16 * Math.sin(t * 0.0045) : 0);
      // five pieces, five roads
      sparks.clear();
      if (second) for (let i = 0; i < 5; i++) {
        const s = Phaser.Math.Clamp((t - 12000 - i * 260) / 3600, 0, 1); if (s <= 0 || s >= 1) continue;
        const an = -2.75 + i * 0.58, r = 40 + 330 * s * (1.3 - 0.3 * s), x = Math.round(520 + Math.cos(an) * r), y = Math.round(270 + Math.sin(an) * r * 0.62 - 10 * Math.sin(s * 9));
        sparks.fillStyle(0xf08a2c, 0.30 * (1 - s)); sparks.fillRect(x - 4, y - 4, 9, 9);
        sparks.fillStyle(0xffd890, 1 - s * s); sparks.fillRect(x - 2, y - 2, 4, 4);
      }
      const shake = t < 3000 ? 1 - t / 3000 : 0;                             // the first steps lurch
      if (shake) st.setPosition(st.x + Math.sin(t * 0.021) * 7 * shake, st.y + Math.abs(Math.sin(t * 0.0195)) * 9 * shake);
    };
  },
  // ── 5. The last song: eight candles, then seven ────────────────────
  _vision4(st, art) {
    const cs = art.song.flames.map(([x, y, d], i) => ({
      x, y: y + 2, s: 3.1 / d, end: CANDLES_OUT[i], glow: st.glow(x, y, 116 / d, 0.5), smoke: [{ x, y: y - 2, s: 2.2 / d, dx: i % 2 ? 1 : -1, puffs: [] }],
    }));
    const g = st.brush();
    // Then your own hand: dark, and after a moment not
    const hand = ['hands0', 'hands4'].map((k) => {
      const im = st.picture(k, 0, 0, 'op_'), W2 = im.texture.getSourceImage().width / 2;
      if (!im.texture.has('h1')) im.texture.add('h1', 0, W2, 0, W2, im.texture.getSourceImage().height);
      return im.setFrame('h1').setOrigin(0.5, 1).setAlpha(0);
    });
    const halo = st.glow(450, 300, 150, 0);
    return (t, dt) => {
      g.clear();
      cs.forEach((c, i) => {
        const left = c.end - t, a = Phaser.Math.Clamp(left / 260, 0, 1);
        c.glow.setAlpha(a * (0.46 + 0.07 * Math.sin(t * 0.012 + i * 1.7) + 0.05 * Math.sin(t * 0.019 + i)));
        if (left > 0) drawFlames(g, [{ x: c.x, y: c.y, s: c.s * (left < 500 ? 0.55 : 1) }], t + i * 330);
        else if (left > -2600) drawSmoke(g, c.smoke, dt, 0x9a9cb4);
      });
      const up = Phaser.Math.Clamp((t - 18100) / 1100, 0, 1), e = 1 - Math.pow(1 - up, 3), v = st.view;
      const y = v.y + v.h + 6 + (1 - e) * 300, lit = Phaser.Math.Clamp((t - 19500) / 900, 0, 1) * (0.72 + 0.28 * Math.sin(t * 0.004));
      hand.forEach((im, i) => im.setPosition(450, y).setScale(0.5 * 0.80).setAlpha(up ? (i ? lit : 1) : 0));
      halo.setPosition(450, y - 142).setAlpha(0.42 * lit);
    };
  },
});
