const ambientAudio = new AmbientAudio();

// ═══════════════════════════════════════════════════════════════════════
//  MUSIC MANAGER  —  layered MP3 score on top of the procedural ambience
// ═══════════════════════════════════════════════════════════════════════
// Uses Phaser's WebAudio sound manager so we can pitch-shift via setRate
// without breaking the existing AmbientAudio (Web Audio API) drone.
// All tracks are gated behind the player's first keypress (handled by
// GameScene which calls ambientAudio.init() — we piggyback on the same
// gesture by deferring playback until music.unlock() is called).
// Add 'miedzno_theme' here once assets/music/miedzno_theme.mp3 exists
const TOWN_TRACKS_READY = [];
// One recording. To the rest of the manager it behaves like a Phaser sound
// that is always there; in truth it may still be on its way, or packed up
// again. Asked to play before it has arrived, it starts as soon as it has,
// and comes in softly.
class MusicTrack {
  constructor(owner, key) {
    this.owner = owner; this.key = key;
    this.bytes = null; this.real = null; this._on = false; this._loop = false;
    this._vol = 0; this._rate = 1; this._in = 1; this.idleSince = 0; this._fetching = null; this._unpacking = null;
  }
  get isPlaying() { return this._on; }
  get volume() { return this._vol; }
  get loop() { return this._loop; }
  set loop(v) { this._loop = v; if (this.real) this.real.setLoop(v); }
  setVolume(v) { this._vol = v; if (this.real) this.real.setVolume(v * this._in); return this; }
  setRate(r) { this._rate = r; if (this.real) this.real.setRate(r); return this; }
  play() {
    this._on = true;
    if (this.real) { this._in = 1; this._go(); return; }
    this._asked = performance.now();
    this._in = 0;
    this.unpack();
  }
  stop() { this._on = false; this.idleSince = performance.now(); if (this.real) this.real.stop(); }
  _go() {
    const r = this.real;
    r.setVolume(this._vol * this._in); r.setRate(this._rate); r.setLoop(this._loop);
    r.play();
    this.late = this._asked ? Math.round(performance.now() - this._asked) : 0; this._asked = 0;
    if (this._in < 1) {
      const t0 = performance.now(), t = setInterval(() => {
        this._in = Math.min(1, (performance.now() - t0) / 1200);
        if (this.real) this.real.setVolume(this._vol * this._in);
        if (this._in === 1 || !this.real) clearInterval(t);
      }, 30);
    }
  }
  // From the internet into memory, still packed (half a megabyte to five)
  fetch() {
    return this._fetching || (this._fetching = fetchPatiently('assets/music/' + (this.owner.files[this.key] || this.key) + '.mp3')
      .then((b) => { this.bytes = b; }, (e) => { this._fetching = null; console.warn('[music]', e.message); throw e; }));
  }
  // Ready to play: 21 MB for every minute, so only what is needed soon
  unpack() {
    if (this.real || this._unpacking) return;
    const game = this.owner.game;
    if (!game || !game.sound.context) return;
    this._unpacking = this.fetch()
      .then(() => unpackAudio(game.sound.context, this.bytes.slice(0)))
      .then((buffer) => { game.cache.audio.add(this.key, buffer); this.adopt(game); })
      .catch(() => {})
      .then(() => { this._unpacking = null; });
  }
  adopt(game) {
    if (this.real || !game.cache.audio.exists(this.key)) return;
    this.real = game.sound.add(this.key, { volume: 0, loop: false });
    this.real.on('complete', () => { this._on = false; this.idleSince = performance.now(); });
    this.idleSince = performance.now();
    if (this._on) this._go();
  }
  packUp() {
    const game = this.owner.game, r = this.real;
    this.real = null;
    game.sound.remove(r);
    game.cache.audio.remove(this.key);
  }
}

class MusicManager {
  constructor() {
    this.scene = null;            // last scene that registered the manager
    this.sounds = {};             // key → Phaser sound object
    this.unlocked = false;        // becomes true on first keypress
    this.muted = false;
    this.baseVolumes = {
      wyrdow_ambient:     0.65,
      theme_awakening:    0.40,
      baba_elzbieta_theme:0.75,
      crossroads_quest:   0.10,
      vision_theme:       0.80,
      poludnica_theme:    0.90,
      miedzno_theme:      0.65,
    };
    // A town's own tune. Until its file is in assets/music and named in
    // TOWN_TRACKS_READY below, the town borrows Wyrdów's.
    this.townBeds = { miedzno: 'miedzno_theme' };
    // Active duck requests (lowest target wins for ambient)
    this._duckRequests = new Set();
    this._ambientNaturalTarget = 0.65;
    // Track which sources have triggered the awakening theme
    this._awakeningPlays = 0;
    // Pending plays queued before the manager is unlocked
    this._queue = [];
    // Two recordings are much longer than the scenes they belong to. Only
    // their opening is ever heard, so only the opening is shipped.
    this.files = { vision_theme: 'vision_theme_opening', poludnica_theme: 'poludnica_theme_opening' };
    this._soon = {};   // key → until when it may be needed at any moment
  }

  // Every recording the game owns, in the order a new player needs them
  _all() {
    return ['wyrdow_ambient', 'theme_awakening', 'vision_theme', 'poludnica_theme',
      'baba_elzbieta_theme', 'crossroads_quest', ...TOWN_TRACKS_READY];
    // NOTE: brel_theme.mp3 is not yet generated. The Wellness Officer scene
    // uses the procedural cold-piano fallback. When the track is created,
    // drop it in assets/music/ and add 'brel_theme' here.
  }

  // Only for browsers without Web Audio, which load everything beforehand.
  // All others fetch the music in the background (fetchAhead).
  preload(scene) {
    if (scene.sound.context) return;
    for (const f of this._all()) {
      try { scene.load.audio(f, 'assets/music/' + (this.files[f] || f) + '.mp3'); } catch (e) {}
    }
  }

  // The village tune at once, the rest one after the other
  async fetchAhead() {
    const all = this._all();
    this._keepHouse();
    this._house = setInterval(() => this._keepHouse(), 1000);
    for (const k of all) { await this._track(k).fetch().catch(() => {}); this._keepHouse(); }
  }
  _track(key) { return this.sounds[key] || (this.sounds[key] = new MusicTrack(this, key)); }

  // Something will want this recording within the next minutes
  prepare(key, ms = 90000) { this._soon[key] = performance.now() + ms; this._keepHouse(); }

  // Which recordings must be ready to start this very moment
  _needed() {
    const need = new Set([this._bedNow || 'wyrdow_ambient']), now = performance.now(), g = gameState;
    for (const k of Object.keys(this._soon)) if (this._soon[k] > now) need.add(k);
    const sm = this.game.scene;
    if (sm.isActive('TravelScene')) return null;                 // between towns nothing changes
    if (!sm.isActive('GameScene')) { need.add('theme_awakening'); return need; }
    if (townKeyOf() !== 'wyrdow') return need;
    const s = sm.getScene('GameScene');
    const nearBaba = g.currentTown !== 'wyrdow'
      || Math.hypot(s.playerCartX - BABA.cartX, s.playerCartY - BABA.cartY) < 7;
    const ending = g.knotsPlaced >= 5 && !g.act1Complete;
    if (nearBaba || ending) need.add('baba_elzbieta_theme');
    if (!g.questComplete && (g.knotsGiven || nearBaba)) { need.add('crossroads_quest'); need.add('vision_theme'); }
    if (g.knotsPlaced >= 3 && !g.questComplete) need.add('poludnica_theme');
    if (ending) need.add('theme_awakening');
    return need;
  }
  // Unpacks what is needed, one at a time; packs up what has been silent
  _keepHouse() {
    try {
      const need = this._needed(); if (!need) return;
      const now = performance.now();
      let busy = Object.values(this.sounds).some((t) => t._unpacking);
      for (const k of need) {
        const t = this.sounds[k];
        if (t && !t.real && t.bytes && !busy) { t.unpack(); busy = true; }
      }
      for (const t of Object.values(this.sounds)) {
        if (t.real && !t._on && !need.has(t.key) && now - t.idleSince > 20000) t.packUp();
      }
    } catch (e) { console.warn('[music]', e.message); }
  }

  // Bind to the active scene and instantiate sound objects from cache.
  bind(scene) {
    this.scene = scene;
    this.game = scene.game;
    for (const key of this._all()) this._track(key).adopt(scene.game);
  }

  // ── master volume / mute ────────────────────────────────────────
  _master() {
    if (this.muted) return 0;
    return (gameState && typeof gameState.musicVolume === 'number')
      ? gameState.musicVolume : 0.8;
  }
  _applyMaster() {
    for (const key of Object.keys(this.sounds)) {
      const s = this.sounds[key]; if (!s) continue;
      const target = (s._desiredBase != null ? s._desiredBase : 0) * this._master();
      try { s.setVolume(target); } catch (e) {}
    }
  }
  toggleMute() {
    this.muted = !this.muted;
    this._applyMaster();
    return this.muted;
  }

  // Called once on first keypress (gesture unlock).
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (this.scene && this.scene.sound && this.scene.sound.unlock) {
      try { this.scene.sound.unlock(); } catch (e) {}
    }
    for (const fn of this._queue) { try { fn(); } catch (e) {} }
    this._queue.length = 0;
  }
  _gated(fn) {
    if (!this.unlocked) { this._queue.push(fn); return; }
    fn();
  }

  // ── set a sound's natural (un-ducked) target volume ─────────────
  // Every legacy caller that used _tweenTo(key, value, ms) to change
  // a track's target volume now goes through _setNatural, which stores
  // the natural target and re-applies the priority-stack duck scalar
  // to every playing sound.
  _tweenTo(key, target, ms) {
    const s = this.sounds[key]; if (!s || !this.scene) return;
    s._natural = target;
    this._applyAll(ms);
  }
  _start(key, { loop = false, base = null } = {}) {
    const s = this.sounds[key]; if (!s) return null;
    s.loop = loop;
    if (!s.isPlaying) {
      s._desiredBase = 0;
      try { s.setVolume(0); s.play(); } catch (e) {}
    }
    return s;
  }
  // From the first note, even if the same recording is still running
  _startAfresh(key) {
    const s = this.sounds[key];
    if (s && s.isPlaying) s.stop();
    return this._start(key, { loop: false });
  }
  _stopAfterFade(key, ms) {
    const s = this.sounds[key]; if (!s) return;
    this._tweenTo(key, 0, ms);
    // (unless somebody has asked for it again in the meantime)
    setTimeout(() => { try { if (s.isPlaying && !s._natural) s.stop(); } catch (e) {} }, ms + 60);
  }

  // ── ambient ducking (multi-source, lowest target wins) ──────────
  // NOTE: legacy API kept so older callers still work. New code should
  // use the priority stack via duckAllExcept/restoreAll below.
  _recomputeAmbient(ms) {
    let target = this._ambientNaturalTarget; // 0.65 baseline
    for (const r of this._duckRequests) target = Math.min(target, r);
    // Natural ambient target is the lowest legacy duck request. The
    // priority stack layers on top of this via _applyAll.
    const s = this.sounds[this._bedNow || 'wyrdow_ambient'];
    if (s) s._natural = target;
    this._applyAll(ms);
  }
  _duckAmbient(target, ms) {
    this._duckRequests.add(target);
    this._recomputeAmbient(ms);
  }
  _undoDuck(target, ms) {
    this._duckRequests.delete(target);
    this._recomputeAmbient(ms);
  }

  // ── PRIORITY-BASED DUCK STACK ────────────────────────────────────
  // DUCK_TARGETS from the audio mix spec:
  //   dialogue (NPC themes)     : others → 15% of natural
  //   event    (vision / Poł.)  : others → 20% of natural
  //   quest    (crossroads 1-3) : others → 35% of natural
  // Południca is ceremonial: uses 0.10.
  // wyrdow_ambient and theme_awakening are baseline — they never push
  // onto the stack, they only yield.
  _priorityOf(name) {
    // higher = more authoritative
    if (name === 'officer_scene')      return 6; // Brel: no tune at all
    if (name === 'poludnica_theme')    return 5;
    if (name === 'baba_elzbieta_theme') return 4;
    if (name === 'vision_theme')       return 3;
    if (name === 'crossroads_quest')   return 2;
    return 0;
  }
  // Set a track's natural (un-ducked) target and re-apply the current
  // duck scalar to every playing sound.
  _setNatural(key, target, ms) {
    const s = this.sounds[key]; if (!s) return;
    s._natural = target;
    this._applyAll(ms);
  }
  // Compute the effective volume for every playing sound based on the
  // top of the priority stack, then tween each over `ms`.
  _applyAll(ms = 1500) {
    const stack = this._stack || (this._stack = []);
    const top = stack.length ? stack[stack.length - 1] : null;
    for (const key of Object.keys(this.sounds)) {
      const s = this.sounds[key]; if (!s) continue;
      if (s._natural == null) s._natural = 0;
      let scalar = 1;
      if (top && key !== top.name) scalar = top.duck;
      const target = s._natural * scalar;
      // Use the existing tween pipeline but bypass natural writeback.
      if (s._desiredBase == null) s._desiredBase = 0;
      const fromBase = s._desiredBase;
      const proxy = { v: fromBase };
      s._desiredBase = target;
      if (!this.scene) continue;
      this.scene.tweens.add({
        targets: proxy, v: target, duration: ms,
        onUpdate: () => { try { s.setVolume(proxy.v * this._master()); } catch (e) {} },
        onComplete: () => { try { s.setVolume(target * this._master()); } catch (e) {} },
      });
    }
  }
  // Push a new focused track onto the duck stack. Non-focused tracks
  // are faded to their natural × duck scalar.
  duckAllExcept(name, duck, ms = 1500) {
    const stack = this._stack || (this._stack = []);
    // Remove any prior entry for the same track so re-entry is idempotent
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i].name === name) stack.splice(i, 1);
    stack.push({ name, duck, priority: this._priorityOf(name) });
    // Keep stack sorted by priority ascending so the top entry is the
    // highest-priority active focus.
    stack.sort((a, b) => a.priority - b.priority);
    this._applyAll(ms);
  }
  // Remove a track from the stack. If a higher-priority track is still
  // active, its scalar continues to apply. Only when the stack empties
  // do we restore to true natural volumes (over `ms`, default 3000).
  restoreAll(name, ms = 3000) {
    const stack = this._stack || (this._stack = []);
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i].name === name) { stack.splice(i, 1); break; }
    }
    this._applyAll(ms);
  }

  // ── trigger API ─────────────────────────────────────────────────
  // The tune under everything: the town's own if there is one
  _bedFor(town) {
    const own = this.townBeds[town];
    return own && this.sounds[own] ? own : 'wyrdow_ambient';
  }
  startAmbient(town = townKeyOf()) {
    this._gated(() => {
      const bed = this._bedFor(town);
      if (this._bedNow && this._bedNow !== bed) this._stopAfterFade(this._bedNow, 1800);
      this._bedNow = bed;
      const s = this._start(bed, { loop: true });
      if (s) this._tweenTo(bed, this._ambientNaturalTarget, 2500);
    });
  }
  stopAmbient(ms = 2000) { this._gated(() => this._stopAfterFade(this._bedNow || 'wyrdow_ambient', ms)); }

  playAwakening(volume = 0.40, fadeOutMs = null) {
    this._gated(() => {
      const s = this._start('theme_awakening', { loop: false });
      if (!s) return;
      this._tweenTo('theme_awakening', volume, 1500);
      if (fadeOutMs != null) {
        setTimeout(() => this._stopAfterFade('theme_awakening', fadeOutMs), 20000);
      }
    });
  }
  fadeOutAwakening(ms = 2000) { this._gated(() => this._stopAfterFade('theme_awakening', ms)); }

  startBaba() {
    this._gated(() => {
      this._start('baba_elzbieta_theme', { loop: true });
      this._tweenTo('baba_elzbieta_theme', 0.75, 1500);
      // LEVEL 1 — focused dialogue: everything else → 15%
      this.duckAllExcept('baba_elzbieta_theme', 0.15, 1500);
    });
  }
  stopBaba() {
    this._gated(() => {
      this.restoreAll('baba_elzbieta_theme', 3000);
      this._stopAfterFade('baba_elzbieta_theme', 2000);
    });
  }

  // Crossroads quest — staged volumes per knot count
  onKnotPlaced(knotsPlaced) {
    this._gated(() => {
      // Lazily start at knot 0 if not already playing
      const s = this.sounds['crossroads_quest'];
      if (s && !s.isPlaying) this._start('crossroads_quest', { loop: true });
      const stages = [
        { base: 0.10, ms: 3000 },
        { base: 0.25, ms: 4000 },
        { base: 0.45, ms: 4000 },
        { base: 0.65, ms: 4000 },
        { base: 0.80, ms: 4000 },
        { base: 1.00, ms: 6000 },
      ];
      const stage = stages[Math.max(0, Math.min(5, knotsPlaced))];
      this._tweenTo('crossroads_quest', stage.base, stage.ms);
      // Push crossroads onto the priority stack. At knots 1-3 it sits
      // at LEVEL 3 (quest, 0.35 duck on ambient); at knots ≥ 4 it
      // escalates to LEVEL 2 (event, 0.20 duck).
      const duckLevel = (knotsPlaced >= 4) ? 0.20 : 0.35;
      this.duckAllExcept('crossroads_quest', duckLevel, stage.ms);
      if (knotsPlaced >= 5) {
        // Hold 10s at full, then fade out 8s
        setTimeout(() => {
          this.restoreAll('crossroads_quest', 8000);
          this._stopAfterFade('crossroads_quest', 8000);
        }, 10000);
      }
    });
  }
  startCrossroadsIfIdle() {
    this._gated(() => {
      const s = this.sounds['crossroads_quest'];
      if (s && !s.isPlaying) this.onKnotPlaced(0);
    });
  }

  playVision(visionIndex /* 0..4 */) {
    this._gated(() => {
      const s = this._start('vision_theme', { loop: false });
      if (!s) return;
      // Pitch shift via setRate: rate = 2^(semitones/12)
      const semis = Math.max(0, Math.min(4, visionIndex));
      try { s.setRate(Math.pow(2, semis / 12)); } catch (e) {}
      this._tweenTo('vision_theme', 0.80, 1200);
      // LEVEL 2 — event track: everything else → 20%
      this.duckAllExcept('vision_theme', 0.20, 1500);
    });
  }
  stopVision() {
    this._gated(() => {
      this.restoreAll('vision_theme', 3000);
      this._stopAfterFade('vision_theme', 1500);
    });
  }

  // The recording runs over three minutes, but she stays a quarter of one.
  // Only its quiet opening belongs to her: it fades as she dissolves,
  // instead of running on under Baba's reveal and Brel's arrival.
  playPoludnica(onFinished, holdMs = 13000, fadeMs = 4000) {
    this._gated(() => {
      const s = this._start('poludnica_theme', { loop: false });
      if (!s) {
        if (onFinished) onFinished();
        return;
      }
      this._tweenTo('poludnica_theme', 0.90, 2000);
      this.prepare('theme_awakening');
      // SACRED MOMENT — everything else ducks to 10% over 2s (ceremonial)
      this.duckAllExcept('poludnica_theme', 0.10, 2000);
      setTimeout(() => {
        this.restoreAll('poludnica_theme', fadeMs);
        this._stopAfterFade('poludnica_theme', fadeMs);
        if (onFinished) setTimeout(onFinished, fadeMs);
      }, holdMs);
    });
  }

  // One phrase of the awakening melody (it closes by itself at ~18s),
  // with the village tune out of its way. Used after Południca.
  playAwakeningPhrase(volume = 0.50) {
    this._gated(() => {
      const s = this._startAfresh('theme_awakening');
      if (!s) return;
      this._tweenTo('theme_awakening', volume, 500);
      this.duckAllExcept('theme_awakening', 0.15, 2000);
      setTimeout(() => {
        this.restoreAll('theme_awakening', 5000);
        this._stopAfterFade('theme_awakening', 1500);
      }, 17000);
    });
  }

  // Officer Brel brings his own silence: every tune sinks, only the cold
  // drone (startBrelTheme) is left. endOfficerScene gives the village back.
  beginOfficerScene() {
    this._gated(() => {
      this.duckAllExcept('officer_scene', 0.12, 5000);
      this.prepare('theme_awakening', 300000);
      for (const k of ['theme_awakening', 'poludnica_theme', 'crossroads_quest']) {
        const s = this.sounds[k];
        if (s && s.isPlaying) this._stopAfterFade(k, 4000);
      }
    });
  }
  // The title card: complete silence, then the melody alone.
  playTitleCardPhrase() {
    this._gated(() => {
      const s = this._startAfresh('theme_awakening');
      if (!s) return;
      this._tweenTo('theme_awakening', 0.45, 500);
      this.restoreAll('officer_scene', 500);
      this.duckAllExcept('theme_awakening', 0, 1500);
    });
  }
  endOfficerScene() {
    this._gated(() => {
      this._stopAfterFade('theme_awakening', 2000);
      this.restoreAll('officer_scene', 100);
      this.restoreAll('theme_awakening', 6000);
    });
  }

  // Comfort wisp aftermath
  playComfortAwakening() {
    this._gated(() => {
      const s = this._start('theme_awakening', { loop: false });
      if (!s) return;
      this._tweenTo('theme_awakening', 0.35, 1200);
      setTimeout(() => this._stopAfterFade('theme_awakening', 4000), 16000);
    });
  }
}
const music = new MusicManager();
window.music = music;

// ═══════════════════════════════════════════════════════════════════════
//  SFX MANAGER — 18 one-shot / looped recordings (.flac)
//  Layered on top of existing procedural audio (does not replace
//  ambientAudio drones, the chimney crackle, the bell tone, etc. — it
//  simply adds sampled sounds for specific triggers).
// ═══════════════════════════════════════════════════════════════════════
class SfxManager {
  constructor() {
    this.scene = null;
    this.sounds = {};
    this.unlocked = false;
    this.muted = false;
    this._queue = [];
    // Per-trigger base volumes as specified in the integration brief.
    // These are multiplied by gameState.sfxVolume (master SFX slider).
    this.base = {
      dialogue_advance:   0.70,
      dialogue_open:      0.65,
      choice_select:      0.75,
      thread_knot:        0.85,
      shrine_glow:        0.60,
      door_baba:          0.80,
      knock_brel:         0.85,
      footsteps_dirt:     0.50,
      footsteps_grass:    0.45,
      firefly_jar:        0.80,
      codex_reveal:       0.85,
      quest_complete:     0.90,
      perimeter_complete: 0.55,
      observation_breath: 0.40,
      domovoi_crackle:    0.50,
      vision_whoosh:      0.70,
      idol_eyes:          0.95,
      crow_caw:           0.65,
    };
    this._keys = Object.keys(this.base);
  }
  preload(scene) {
    if (scene.sound.context) return;        // they come in the background, see fetchAhead
    for (const key of this._keys) {
      try {
        if (!scene.cache.audio.exists(key)) {
          scene.load.audio(key, 'assets/audio/sfx/' + key + '.flac');
        }
      } catch (e) {}
    }
    // Any loaderror is silently ignored (game continues without that SFX).
    scene.load.on('loaderror', (file) => {
      if (file && file.key && this.base[file.key] != null) {
        console.warn('[sfx] failed to load', file.key);
      }
    });
  }
  // The first words and steps come before the rare moments
  async fetchAhead() {
    const game = this.scene.game, first = ['dialogue_open', 'dialogue_advance', 'choice_select', 'footsteps_dirt', 'footsteps_grass', 'crow_caw'];
    await fewAtATime([...first, ...this._keys.filter((k) => !first.includes(k))], 4, async (key) => {
      try {
        const buffer = await unpackAudio(game.sound.context, await fetchPatiently('assets/audio/sfx/' + key + '.flac'));
        game.cache.audio.add(key, buffer);
        this._adopt();
      } catch (e) { console.warn('[sfx] failed to load', key); }
    });
  }
  bind(scene) {
    this.scene = scene;
    this._adopt();
  }
  _adopt() {
    const scene = this.scene;
    for (const key of this._keys) {
      try {
        if (scene.cache.audio.exists(key) && !this.sounds[key]) {
          this.sounds[key] = scene.sound.add(key, { volume: 0, loop: false });
          // Footsteps: nudge the playback rate on every loop cycle so a
          // long walk never settles into a mechanical rhythm.
          if (/^footsteps_/.test(key)) {
            const snd = this.sounds[key];
            snd.on('looped', () => {
              try { snd.setRate(0.94 + Math.random() * 0.12); } catch (e) {}
            });
          }
        }
      } catch (e) {}
    }
  }
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    const q = this._queue.slice(); this._queue.length = 0;
    for (const fn of q) { try { fn(); } catch (e) {} }
  }
  _gated(fn) {
    if (!this.unlocked) { this._queue.push(fn); return; }
    fn();
  }
  _master() {
    if (this.muted) return 0;
    const v = (gameState && typeof gameState.sfxVolume === 'number')
      ? gameState.sfxVolume : 0.85;
    return v;
  }
  // Play a one-shot sample at its base volume × master.
  play(key, opts = {}) {
    this._gated(() => {
      const s = this.sounds[key]; if (!s) return;
      const base = (opts.volume != null ? opts.volume : this.base[key]) || 0.5;
      const vol = base * this._master();
      try {
        if (s.isPlaying && !opts.overlap) s.stop();
        s.setVolume(vol);
        // Positional pan (-1 left .. 1 right); reset when not specified so
        // a reused sound doesn't inherit its previous position
        if (s.setPan) s.setPan(opts.pan != null ? Phaser.Math.Clamp(opts.pan, -1, 1) : 0);
        s.setLoop(false);
        s.play();
      } catch (e) {}
    });
  }
  // Start a looped sample with a fade-in.
  loop(key, targetMul = 1, fadeMs = 250) {
    this._gated(() => {
      const s = this.sounds[key]; if (!s) return;
      const target = this.base[key] * targetMul * this._master();
      try {
        s.setLoop(true);
        if (!s.isPlaying) {
          s.setVolume(0);
          if (/^footsteps_/.test(key)) s.setRate(0.94 + Math.random() * 0.12);
          s.play();
        }
        s._sfxTargetMul = targetMul;
        this._tween(key, target, fadeMs);
      } catch (e) {}
    });
  }
  // Stop a looped sample with a fade-out.
  stopLoop(key, fadeMs = 250) {
    this._gated(() => {
      const s = this.sounds[key]; if (!s || !s.isPlaying) return;
      this._tween(key, 0, fadeMs, () => { try { s.stop(); } catch (e) {} });
    });
  }
  _tween(key, targetVol, ms, onDone) {
    const s = this.sounds[key]; if (!s || !this.scene) return;
    const proxy = { v: s.volume || 0 };
    this.scene.tweens.add({
      targets: proxy, v: targetVol, duration: ms,
      onUpdate: () => { try { s.setVolume(proxy.v); } catch (e) {} },
      onComplete: () => { try { s.setVolume(targetVol); } catch (e) {}
                          if (onDone) onDone(); },
    });
  }
  // Re-apply the master multiplier to any currently playing looped sfx
  // (called when the Settings slider moves or mute toggles).
  applyMaster() {
    for (const key of this._keys) {
      const s = this.sounds[key]; if (!s || !s.isPlaying) continue;
      const mul = s._sfxTargetMul != null ? s._sfxTargetMul : 1;
      const target = this.base[key] * mul * this._master();
      try { s.setVolume(target); } catch (e) {}
    }
  }
  toggleMute() { this.muted = !this.muted; this.applyMaster(); return this.muted; }
}
const sfx = new SfxManager();
window.sfx = sfx;

// ═══════════════════════════════════════════════════════════════════════
//  MAIN GAME SCENE
// ═══════════════════════════════════════════════════════════════════════
