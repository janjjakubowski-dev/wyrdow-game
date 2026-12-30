
// ═══ TOWN NPC SYSTEM + THE KNOCK — GameScene prototype extension ═══
// Generic, data-driven NPCs for non-Wyrdów towns: a TownDefinition
// declares `npcs: [{ id, x, y, frames, frameMs, draw(scene, g, frame),
// dialogue(scene) -> { lines, onClose }, hideAtNight }]` and the engine
// does the rest — creation, breathing, schedules, prompts, talk.
// Wyrdów's hand-built cast stays as it is; every town after learns this.
const PLAIN_LOOK = { kind: 'man', skin: 0xc4a184, top: 0x4c5a66, bottom: 0x33302e, head: 0x3a3a40, trim: 0xb0a890 };
Object.assign(GameScene.prototype, {
  createTownNpcs() {
    this._townNpcs = [];
    const defs = (this.town && this.town.npcs) || [];
    for (const def of defs) {
      if (def.x === undefined) continue;          // lives a day of its own: createTownFolk
      const iso = cartToIso(def.x, def.y);
      const c = this.add.container(iso.x + this.worldOffset.x, iso.y + this.worldOffset.y);
      const fig = def.figure && this.town.painted && this.hasPaint() ? this.makeFigure(def.figure) : null;
      if (fig) {
        c.add(fig.c); c._sortY = c.y; this.objectLayer.add(c);
        this._townNpcs.push({ def, sprite: c, fig, frame: 0, frameTimer: 0 });
        continue;
      }
      const g = this.add.graphics();
      c.add(g);
      c._sortY = c.y;
      this.objectLayer.add(c);
      const npc = { def, sprite: c, gfx: g, frame: 0, frameTimer: 0 };
      if (!def.draw) def.draw = (scene, gg, f) => scene.drawVillagerFrame(gg, PLAIN_LOOK, { step: null, breath: f, act: 'stand', frame: 0 });
      def.draw(this, g, 0);
      this._townNpcs.push(npc);
    }
  },

  updateTownNpcs(time, delta) {
    if (!this._townNpcs) return;
    const night = gameState.gameHour >= 20 || gameState.gameHour < 6;
    for (const npc of this._townNpcs) {
      if (npc.folk) continue;                      // walks by himself
      // Schedules — def.when(scene) overrides the simple hideAtNight rule
      // (interior casts use it: Cyla tends the inn at night, Pin files by day)
      const wantVisible = npc.def.when ? !!npc.def.when(this)
        : (npc.def.hideAtNight ? !night : true);
      if (npc.sprite.visible !== wantVisible) npc.sprite.setVisible(wantVisible);
      if (!npc.sprite.visible) continue;
      if (npc.fig) {                               // painted, at work, looks up when you come near
        const px = this.playerCartX - npc.def.x, py = this.playerCartY - npc.def.y, near = Math.hypot(px, py) < 2.4;
        this.poseFigure(npc.fig, near ? this._dir8(px, py) : (npc.def.faces || 1),
          near || !npc.def.act ? Math.floor(time / 1400) % 2 : FIG.act + Math.floor(time / 330) % 4);
        this._lightFigure(npc.fig, npc.def.x, npc.def.y);
        continue;
      }
      // Breathing frames
      const frames = npc.def.frames || 2;
      npc.frameTimer += delta;
      if (npc.frameTimer >= (npc.def.frameMs || 1400)) {
        npc.frameTimer = 0;
        npc.frame = (npc.frame + 1) % frames;
        npc.def.draw(this, npc.gfx, npc.frame);
      }
    }
  },

  // Called from handleInteraction before examines. Returns true if an
  // NPC owned the prompt this frame.
  tryTownNpcInteraction() {
    if (!this._townNpcs) return false;
    // Two people may be standing together: the nearer one answers
    const reach = this._townNpcs.filter((npc) => npc.sprite.visible).map((npc) => {
      const at = npc.folk ? npc.folk.pos : npc.def;
      return { npc, at, d: Math.hypot(this.playerCartX - at.x, this.playerCartY - at.y) };
    }).filter((r) => r.d <= (r.npc.def.interactRadius || 1.7)).sort((a, b) => a.d - b.d);
    // Something to look at that is closer than a person you already know
    // comes first; nobody can stand in front of the quest
    const thing = Math.min(99, ...((this.town && (this.town.examines || this.town.examine)) || [])
      .filter((p) => !p.requires || p.requires())
      .map((p) => ({ p, d: Math.hypot(this.playerCartX - p.x, this.playerCartY - p.y) }))
      .filter((r) => r.d <= r.p.radius).map((r) => r.d));
    const met = gameState.miedznoState.met || {};
    for (const { npc, at, d } of reach) {
      if (thing < d && met[npc.def.id]) continue;
      const iso = cartToIso(at.x, at.y);
      this.interactPrompt.setText('[E] Talk to ' + npc.def.name);
      this.interactPrompt.setPosition(
        iso.x + this.worldOffset.x,
        iso.y + this.worldOffset.y - (npc.fig || npc.folk ? 50 : 40)
      );
      this.interactPrompt.setVisible(true);
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.interactPrompt.setVisible(false);
        const branch = (this.afterTheEye && this.afterTheEye(npc.def.id)) || npc.def.dialogue(this);
        this.openDialogue(npc.def.name, branch.lines, branch.onClose || null,
          branch.style || 'simple');
      }
      return true;
    }
    return false;
  },

  // ═══ THE HOUR OF KNOCKING — Miedźno's core mechanic (rhythm-lite) ═══
  // The Sleeper's heartbeat is audible from 21:00 to 22:00. At listening
  // posts the hill knocks a short pattern; the player answers by tapping
  // E in loose, forgiving windows. Listen first. Then knock back the
  // same. Not fast. The same.
  isKnockingHour() {
    return gameState.gameHour >= 21 && gameState.gameHour < 22;
  },

  // A soft sub-bass thump with a woody click — the hill's heartbeat.
  playKnockThump(strong) {
    try {
      if (!ambientAudio.ctx) ambientAudio.init();
      const ctx = ambientAudio.ctx;
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(52, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
      g.gain.setValueAtTime(strong ? 0.22 : 0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.32);
      // Woody click on top
      const click = ctx.createOscillator();
      const cg = ctx.createGain();
      click.type = 'triangle';
      click.frequency.value = 220;
      cg.gain.setValueAtTime(strong ? 0.08 : 0.04, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      click.connect(cg); cg.connect(ctx.destination);
      click.start(now); click.stop(now + 0.06);
    } catch (e) {}
  },

  // Ambient heartbeat while the hour lasts (Miedźno only, outdoors)
  updateHeartbeatAmbience(time) {
    if (!this.town || this.town.id !== 'miedzno' || !this.isKnockingHour()) return;
    // The hill knocks. A breath later the town knocks back, at its doors.
    if (this._knock) { this._round = null; return; }
    const beats = [0, 620, 1500], r = this._round;
    if (!r || time > r.t0 + 8200) { this._round = { t0: time + 300, hill: 0, town: 0 }; return; }
    if (r.hill < 3 && time >= r.t0 + beats[r.hill]) { r.hill++; this.playKnockThump(false); }
    if (r.town < 3 && time >= r.t0 + 3400 + beats[r.town]) { r.town++; this.playDoorKnocks(); }
  },

  // Knuckles on wood, near and far, never quite together
  playDoorKnocks() {
    const at = (this._folk || []).filter((a) => a.sprite.visible && a.state === 'idle' && a.day.stops[a.stop].act === 'knock');
    at.forEach((a) => {
      const d = Math.hypot(a.pos.x - this.playerCartX, a.pos.y - this.playerCartY);
      const vol = 0.13 / (1 + d * d * 0.06);
      if (vol < 0.006) return;
      this._woodKnock(vol, 150 + a.id.length * 12, a.id.length * 9 % 40 / 1000, this._panFor(a.sprite.x));
    });
  },
  _woodKnock(vol, pitch, after = 0, pan = 0) {
    try {
      if (!ambientAudio.ctx) ambientAudio.init();
      const ctx = ambientAudio.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime + after, g = ctx.createGain();
      const out = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (out) { out.pan.value = Phaser.Math.Clamp(pan || 0, -0.8, 0.8); g.connect(out); out.connect(ctx.destination); }
      else g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol * (gameState.sfxVolume == null ? 1 : gameState.sfxVolume), now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.13);
      [[pitch, 'triangle'], [pitch * 2.7, 'sine']].forEach(([f, type]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(f * 1.25, now);
        o.frequency.exponentialRampToValueAtTime(f, now + 0.03);
        o.connect(g); o.start(now); o.stop(now + 0.15);
      });
    } catch (e) {}
  },

  // Interaction-chain hook: returns true while a knock post (or an
  // active session) owns the prompt/E-key.
  tryKnockPostInteraction(time) {
    const posts = (this.town && this.town.knockPosts) || [];
    if (!posts.length) return false;
    if (this._knock) return true; // session consumes E via its own update

    for (const post of posts) {
      const d = Math.hypot(this.playerCartX - post.x, this.playerCartY - post.y);
      if (d > 1.3) continue;
      const iso = cartToIso(post.x, post.y);
      const done = (gameState.miedznoState.knocksAnswered || []).includes(post.id);
      const label = !this.isKnockingHour()
        ? '[E] Listen at the ' + post.label
        : (done ? '[E] Knock again' : '[E] Answer the knocking');
      this.interactPrompt.setText(label);
      this.interactPrompt.setPosition(iso.x + this.worldOffset.x,
        iso.y + this.worldOffset.y - (this._paintedTown ? 50 : 36) - this._liftPx(post.x, post.y));
      this.interactPrompt.setVisible(true);
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.interactPrompt.setVisible(false);
        if (!this.isKnockingHour()) {
          this.openDialogue(post.label, [
            ">Quiet. The metal is colder than the air.",
            ">Mendel said the hill knocks in the hour before the deep of night. Come back when the day is nearly done with itself.",
          ], null, 'simple');
        } else {
          this._startKnockSession(post, time);
        }
      }
      return true;
    }
    return false;
  },

  _startKnockSession(post, time) {
    // Patterns are interval lists in ms from the first beat. Forgiving
    // by design (±380ms) — the feel of rhythm, not a rhythm game.
    const pattern = post.pattern || [0, 620, 1500];
    this._knock = {
      post, pattern,
      phase: 'listen',
      t0: time + 700,
      beatIdx: 0,
      taps: [],
      ghost: [],
    };
    this._knockGfx = this._knockGfx || this.add.graphics().setDepth(996);
    try { music.duckAllExcept && music.duckAllExcept('__knock__', 0.35, 800); } catch (e) {}
  },

  _updateKnockSession(time) {
    const k = this._knock;
    const iso = cartToIso(k.post.x, k.post.y);
    const wx = iso.x + this.worldOffset.x, wy = iso.y + this.worldOffset.y - 10 - this._liftPx(k.post.x, k.post.y);
    const g = this._knockGfx;
    g.clear();

    if (k.phase === 'listen') {
      // The hill knocks its pattern; rings mark each beat
      while (k.beatIdx < k.pattern.length && time >= k.t0 + k.pattern[k.beatIdx]) {
        this.playKnockThump(true);
        k.ghost.push(time);
        k.beatIdx++;
      }
      for (const gt of k.ghost) {
        const age = time - gt;
        if (age < 900) {
          g.lineStyle(2, 0x5ec0a4, 0.7 * (1 - age / 900));
          g.strokeCircle(wx, wy, 10 + age * 0.05);
        }
      }
      if (k.beatIdx >= k.pattern.length && time >= k.t0 + k.pattern[k.pattern.length - 1] + 1100) {
        k.phase = 'answer';
        k.t0 = time;
        k.ghost = [];
        this.showItemNotification('Now you. The same.');
      }
      return;
    }

    // ── answer phase ──
    // The rhythm begins with the player's own first knock, whenever that
    // is. Nobody has to guess the moment; only the spacing matters.
    const first = k.taps.length ? k.taps[0] : null;
    if (first !== null) {
      for (let i = 1; i < k.pattern.length; i++) {      // where the rest would fall
        const dt = Math.abs(time - (first + k.pattern[i] - k.pattern[0]));
        if (dt < 380) {
          g.lineStyle(1, 0xc8e8d8, 0.35 * (1 - dt / 380));
          g.strokeCircle(wx, wy, 16);
        }
      }
    } else {                                            // the hill is waiting
      g.lineStyle(1, 0xc8e8d8, 0.16 + 0.10 * Math.sin(time * 0.006));
      g.strokeCircle(wx, wy, 14);
    }
    // Player taps
    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      k.taps.push(time);
      this.playKnockThump(false);
      g.lineStyle(2, 0xffc878, 0.8);
      g.strokeCircle(wx, wy, 12);
    }
    for (const tp of k.taps) {
      const age = time - tp;
      if (age < 600) {
        g.lineStyle(2, 0xffc878, 0.6 * (1 - age / 600));
        g.strokeCircle(wx, wy, 10 + age * 0.04);
      }
    }
    // Judge when all knocks are in, or when the player has plainly stopped
    const tooLong = first === null ? time > k.t0 + 12000
      : time > first + k.pattern[k.pattern.length - 1] - k.pattern[0] + 1600;
    if (k.taps.length >= k.pattern.length || tooLong) this._resolveKnockSession(time);
  },

  _resolveKnockSession(time) {
    const k = this._knock;
    this._knock = null;
    this._knockGfx.clear();
    try { music.restoreAll && music.restoreAll('__knock__', 1500); } catch (e) {}

    const ok = k.taps.length === k.pattern.length && k.pattern.every((p, i) =>
      Math.abs((k.taps[i] - k.taps[0]) - (p - k.pattern[0])) <= 380);

    const iso = cartToIso(k.post.x, k.post.y);
    const wx = iso.x + this.worldOffset.x, wy = iso.y + this.worldOffset.y - 10 - this._liftPx(k.post.x, k.post.y);

    if (!ok) {
      this.showItemNotification(k.taps.length ? 'The rhythm scatters. The hill waits. Listen first.'
        : 'You did not answer. The hill does not mind. It will knock again.');
      return;
    }
    // Answered: the post flares verdigris, and something very large
    // shifts its attention half a degree toward you.
    const flare = this.add.graphics().setDepth(997);
    const proxy = { t: 0 };
    this.tweens.add({
      targets: proxy, t: 1, duration: 2400, ease: 'Sine.easeOut',
      onUpdate: () => {
        flare.clear();
        flare.fillStyle(0x5ec0a4, 0.5 * (1 - proxy.t));
        flare.fillCircle(wx, wy, 8 + proxy.t * 34);
        flare.fillStyle(0xa8e8d0, 0.7 * (1 - proxy.t));
        flare.fillCircle(wx, wy, 4 + proxy.t * 12);
      },
      onComplete: () => flare.destroy(),
    });
    this.playKnockThump(true);
    this.time.delayedCall(650, () => this.playKnockThump(true));

    const ms = gameState.miedznoState;
    if (!ms.knocksAnswered) ms.knocksAnswered = [];
    if (!ms.knocksAnswered.includes(k.post.id)) {
      ms.knocksAnswered.push(k.post.id);
      try { addJournalEntry('knock_first'); } catch (e) {}
      try { saveGame(); } catch (e) {}
      this.showItemNotification('The ' + k.post.label + ' answered back.');
    } else {
      this.showItemNotification('The hill remembers you.');
    }
  },
});
