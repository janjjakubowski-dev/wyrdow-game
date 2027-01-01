// ═══ MIEDŹNO, STAGED SCENES — GameScene prototype extension ═══
// The eye opens; the ledger comes out one short; the act closes.

// The Sleeper's head is turned a little toward the town. A point on his
// face (across, forward, up) as a place in the world, in the painting's own
// measurements (tools/art/town.cpp, HW).
function onHisFace(across, forward, up) {
  const c = Math.cos(0.42), s = Math.sin(0.42);
  return { x: 19.2 + across * c + forward * s, y: 0.55 - across * s + forward * c, z: up };
}
// The aleph: three strokes, as the three of them taught it. [from, to] in a
// letter box one unit wide, on the patch where the first letter was scraped.
const ALEPH_STROKES = [
  { from: [0.90, 0.98], to: [0.66, 0.44], ms: 900 },       // the flame's: small, above
  { from: [0.14, 0.95], to: [0.88, 0.05], ms: 2600 },      // breath's: long, slow
  { from: [0.12, 0.04], to: [0.36, 0.60], ms: 900 },       // bread's: small, below
];
const DEPARTURE = [
  ['Overseer Vosk', [
    '>Vosk has the great ledger open on the barrier post. Pin stands beside her with the day\'s sheets.',
    'Residents, present. Visitors, present. Copper surrendered, by weight.',
    '>She turns the page back. Then she turns it forward again.',
    'One entry short. Enumerator. Which.',
    '>Pin looks up. He looks at you. It takes him about as long as it takes to read a name.',
    '>He looks down again. He writes nothing.',
  ]],
  ['Enumerator Pin', ['A clerical artefact, Overseer.']],
  ['Overseer Vosk', [
    '>Her pen waits above the line. Then she closes the book.',
    'Then it will correct itself. The road is open, visitor.',
  ]],
];

Object.assign(GameScene.prototype, {
  _facePoint(across, forward, up) {
    const p = onHisFace(across, forward, up), w = this._cartToWorld(p.x, p.y);
    return { x: w.x, y: w.y - p.z * LIFT };
  },
  // Lines one after another, waiting for the player after each
  _say(name, lines, style = 'ornate') {
    return new Promise((done) => this.openDialogue(name, lines, () => done(), style));
  },
  _pause(ms) { return new Promise((done) => this.time.delayedCall(ms, done)); },
  // Run a number from a to b; the scene decides what it means
  _run(a, b, ms, fn, ease = 'Sine.easeInOut') {
    return new Promise((done) => {
      const o = { v: a };
      this.tweens.add({ targets: o, v: b, duration: ms, ease, onUpdate: () => fn(o.v), onComplete: () => { fn(b); done(); } });
    });
  },
  // Something very large, a long way down
  _rumble(seconds, strength = 0.2) {
    try {
      const ctx = ambientAudio.ctx;
      if (!ctx) return;
      const now = ctx.currentTime, n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 95;
      const vol = strength * (gameState.sfxVolume == null ? 1 : gameState.sfxVolume);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + seconds * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, now + seconds);
      src.connect(lp); lp.connect(g); g.connect(ctx.destination);
      src.start(now); src.stop(now + seconds + 0.1);
    } catch (e) {}
  },
  // One clear note, like a struck string on a dulcimer
  _dulcimer(freq, vol = 0.12, after = 0) {
    try {
      const ctx = ambientAudio.ctx;
      if (!ctx) return;
      const now = ctx.currentTime + after, v = vol * (gameState.sfxVolume == null ? 1 : gameState.sfxVolume);
      [[1, 1, 2.6], [2.003, 0.45, 1.7], [3.01, 0.22, 1.0], [0.998, 0.6, 2.8]].forEach(([m, a, len]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = freq * m;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(v * a, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0004, now + len);
        o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + len + 0.05);
      });
    } catch (e) {}
  },

  // ── THE EYE OPENS ──────────────────────────────────────────────────
  async playEyeOpening() {
    if (this._cutsceneActive || gameState.miedznoState.eyeOpened) return;
    this._cutsceneActive = true;
    const m = gameState.miedznoState, painted = this._paintedTown;
    this.interactPrompt.setVisible(false);
    try { music.duckAllExcept('__eye__', 0.10, 2500); music.prepare('theme_awakening'); } catch (e) {}
    const eye = painted ? this._facePoint(-1.75, 2.57, 4.57) : this._cartToWorld(18, 4.4);
    // The light goes, whatever the hour; the traveller steps to the lid
    if (painted) this._run(this._townNight(), 1, 2600, (v) => { this._nightHeld = v; });
    this.focusCamera({ x: eye.x + 24, y: eye.y + 4, zoom: 1.18 });
    const from = { x: this.playerCartX, y: this.playerCartY };
    this._heroDir = this._dir8(17.1 - from.x, 4.62 - from.y);
    this.isWalking = true;
    await this._run(0, 1, 250 + Math.hypot(17.1 - from.x, 4.62 - from.y) * 620, (t) => {
      this.playerCartX = from.x + (17.1 - from.x) * t; this.playerCartY = from.y + (4.62 - from.y) * t;
      this.isWalking = t < 1; this.drawPlayerFrame(0, this.playerFacing); this.updatePlayerPosition();
    }, 'Linear');
    this.isWalking = false; this._heroDir = 7;
    this._heroPose = FIG.act + 1; this.drawPlayerFrame(0, this.playerFacing);
    await this._pause(700);

    await this._say('The Sleeper', [
      '>The clay is warm. Under your palm, very far down, something turns its attention upward.',
      '>You take out the copper stylus, and you write, the way three people taught you.',
    ]);
    // The letter, stroke by stroke, on the forehead
    const g = this.add.graphics().setDepth(995), drawn = [];
    const at = ([u, v]) => this._facePoint(0.62 + u * 1.02, 2.98, 6.12 + v * 1.02);
    const ink = (upTo) => {
      g.clear();
      drawn.concat(upTo ? [upTo] : []).forEach(({ a, b }) => {
        const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.5));
        [[0xff9a3c, 0.28, 7], [0xffb850, 0.9, 4], [0xfff0c0, 1, 2]].forEach(([col, al, w]) => {
          g.fillStyle(col, al);
          for (let i = 0; i <= n; i++) {
            g.fillRect(Math.round(a.x + (b.x - a.x) * i / n - w / 2), Math.round(a.y + (b.y - a.y) * i / n - w / 2), w, w);
          }
        });
      });
    };
    const words = [
      ['>The flame\'s stroke, small, above. Golda\'s yod. A lamp seen from far off.', 440],
      ['>The breath\'s stroke, the long slow diagonal. Srulik\'s line, drawn at the pace of a sleeper\'s chest.', 330],
      ['>The bread\'s stroke, small, below. Hana\'s yod. The crumb that is torn first and given first.', 494],
    ];
    for (let i = 0; i < 3; i++) {
      const s = ALEPH_STROKES[i], a = at(s.from), b = at(s.to);
      this._dulcimer(words[i][1]); if (i === 1) this._dulcimer(words[i][1] * 0.75, 0.08, 1.2);
      const said = this._say('The Sleeper', [words[i][0]]);
      await this._run(0, 1, s.ms, (t) => ink({ a, b: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t } }), i === 1 ? 'Sine.easeInOut' : 'Sine.easeOut');
      drawn.push({ a, b }); ink(null);
      await said;
    }
    if (painted) this.showEye(0);
    await this._say('The Sleeper', ['>Aleph. The letter closes.']);
    [440, 554, 660].forEach((f, i) => this._dulcimer(f, 0.10, i * 0.05));
    if (painted) { this.showEye(1); this.tweens.add({ targets: g, alpha: 0, duration: 900, onComplete: () => g.destroy() }); } else g.destroy();
    await this._pause(1200);

    // Three knocks, and the hill opens its eye
    [0, 620, 1500].forEach((ms) => this.time.delayedCall(ms, () => { this.playKnockThump(true); this.cameras.main.shake(180, 0.0016); }));
    await this._pause(2300);
    this._rumble(7, 0.34);
    try { music.playAwakeningPhrase(0.5); } catch (e) {}
    this.focusCamera({ x: eye.x + 6, y: eye.y + 6, zoom: 1.75 });
    this._shedDust(eye);
    if (painted) {
      await this._run(0, 1, 3600, (v) => {
        this._eyeLight = v;
        this.showEye(1 + Math.min(5, Math.round(v * 5)));
      }, 'Sine.easeInOut');
    }
    this._heroPose = null; this.drawPlayerFrame(0, this.playerFacing);
    await this._pause(1900);
    await this._say('The Sleeper', [
      '>It is not like being seen. It is like being counted, by something that has never once lost count of anyone.',
      '>In the amber of the iris, seven names hang arranged like a recipe. You know, without being told, how they are to be taken: read reflected. Attended nightly. Answered the same, not fast.',
      '>The seventh name is not written yet. The eye holds your gaze a moment on that empty line. It is not a threat. It is a vacancy. ADMINISTRATIVE.',
    ]);
    // The lid comes down
    this._rumble(5, 0.2);
    if (painted) {
      await this._run(1, 0, 4200, (v) => { this._eyeLight = v; this.showEye(1 + Math.round(v * 5)); }, 'Sine.easeInOut');
      this.showEye('after');
    }
    this.focusCamera({ x: eye.x + 24, y: eye.y + 30, zoom: 1.2 });
    await this._say('The Sleeper', [
      '>Then the lid comes down, slow, a sleeper turning over. And the tear-streak, for the first time in eleven years, is dry.',
    ]);

    m.eyeOpened = true; m.fragment2Collected = true; m.eyeHour = gameState.gameHour;
    if (!gameState.inventory.includes('cure_codex_fragment_2')) gameState.inventory.push('cure_codex_fragment_2');
    try { addJournalEntry('sleeper_eye'); addJournalEntry('fragment_two'); } catch (e) {}
    try { saveGame(); } catch (e) {}
    this.showItemNotification('The second fragment of the Cure Codex, the names, is yours.');

    // Down in the lane the doors are opening
    if (painted && this._folk) {
      this._folk.forEach((a) => { a.goingIn = false; });
      const lane = this._cartToWorld(14.6, 13.2);
      this.focusCamera({ x: lane.x, y: lane.y, dy: -20, zoom: 1.05 });
      await this._pause(6500);
      this._run(1, this._hourNight(), 5000, (v) => { this._nightHeld = v; }).then(() => { this._nightHeld = null; });
    }
    this.releaseCamera();
    this._cutsceneActive = false;
    try { music.restoreAll('__eye__', 5000); } catch (e) {}
  },
  _hourNight() { const k = this._nightHeld; this._nightHeld = null; const n = this._townNight(); this._nightHeld = k; return n; },
  // Eleven years of dust and small stones come off the lid
  _shedDust(eye) {
    const g = this.add.graphics().setDepth(994), bits = [];
    for (let i = 0; i < 60; i++) {
      bits.push({ x: eye.x + (Math.random() - 0.5) * 62, y: eye.y - 14 + Math.random() * 10, vx: (Math.random() - 0.5) * 9, vy: 0,
        t: -Math.random() * 3.2, s: Math.random() < 0.25 ? 2 : 1, c: Math.random() < 0.5 ? 0x8fa79c : 0xc8a878 });
    }
    const ev = this.time.addEvent({ delay: 33, loop: true, callback: () => {
      if (!g.scene) { ev.remove(); return; }
      g.clear();
      let live = false;
      bits.forEach((b) => {
        b.t += 0.033;
        if (b.t < 0) { live = true; return; }
        if (b.t > 1.5) return;
        live = true;
        b.vy += 5.5; b.x += b.vx * 0.033; b.y += b.vy * 0.033;
        g.fillStyle(b.c, 0.85 * (1 - b.t / 1.5)); g.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s);
      });
      if (!live) { ev.remove(); g.destroy(); }
    } });
  },

  // ── ONE ENTRY SHORT ────────────────────────────────────────────────
  // On the way out, with the names in the bag. Nobody says what happened.
  checkDeparture() {
    const m = gameState.miedznoState;
    if (!m.eyeOpened || m.departed || this._cutsceneActive || this.dialogueActive || this._paused || this._pauseLayer || this._knock) return;
    // A saved game is taken up again right here at the gate. That is not
    // leaving: they wait until the player comes back to it, or makes for the road.
    if (this.playerCartX > 6.5) this._wasInTown = true;
    if (this.playerCartX > (this._wasInTown ? 4.9 : 2.6) || this.playerCartY < 10.9 || this.playerCartY > 13.6) return;
    this.playDeparture();
  },
  async playDeparture() {
    this._cutsceneActive = true;
    try { music.prepare('theme_awakening'); } catch (e) {}   // for the card at the end
    this.interactPrompt.setVisible(false);
    try { sfx.stopLoop('footsteps_dirt', 200); sfx.stopLoop('footsteps_grass', 200); } catch (e) {}
    const stand = (id, x, y) => new Promise((done) => {
      const a = this._folkById(id);
      if (!a) { done(); return; }
      if (a.state === 'inside' || Math.hypot(a.pos.x - x, a.pos.y - y) > 7) { a.pos = { x: 2.5 + (id === 'pin' ? 0.5 : 0), y: 9.55 }; a.goingIn = false; this._placeFolk(a); } // out from behind the booth
      this.sendFolk(id, { x, y }, { pace: 1.25, done });
      this.time.delayedCall(9000, done);                 // never leave the player waiting
    });
    this.isWalking = false;
    this.drawPlayerFrame(0, this.playerFacing);
    const mid = this._cartToWorld(3.7, 12.1);
    this.focusCamera({ x: mid.x, y: mid.y, dy: -22, zoom: 1.3 });
    await Promise.all([stand('vosk', 3.2, 11.6), stand('pin', 3.35, 12.7)]);
    const vosk = this._folkById('vosk'), pin = this._folkById('pin');
    const face = (a, x, y) => { if (a) this._turnFolk(a, x - a.pos.x, y - a.pos.y); };
    this._heroDir = this._dir8(3.3 - this.playerCartX, 12.2 - this.playerCartY); this.drawPlayerFrame(0, this.playerFacing);
    if (vosk) { vosk.pose = FIG.act; face(vosk, 4.6, 12.6); }
    if (pin) { pin.pose = FIG.act; face(pin, 3.4, 11.6); }
    await this._pause(700);
    this._lineHook = (i, line) => {
      if (/He looks at you/.test(line) && pin) { pin.pose = null; face(pin, this.playerCartX, this.playerCartY); this._dulcimer(330, 0.09); }
      if (/He writes nothing/.test(line) && pin) { pin.pose = FIG.act; face(pin, 3.4, 11.6); }
    };
    for (const [who, lines] of DEPARTURE) await this._say(who, lines, who.includes('Vosk') ? 'ornate' : 'simple');
    this._lineHook = null;
    if (vosk) vosk.pose = null;
    if (pin) pin.pose = null;
    gameState.miedznoState.departed = true;
    gameState.act2Complete = true;
    try { addJournalEntry('one_short'); } catch (e) {}
    try { saveGame(); } catch (e) {}
    await this._pause(900);
    await this.showActCard('What Copper Keeps', 'Act II', '#8fe0c0', 0x5ec0a4);
    this.freeFolk('vosk'); this.freeFolk('pin');
    this.releaseCamera();
    this._cutsceneActive = false;
  },

  // ── THE CARD AT THE END OF AN ACT ──────────────────────────────────
  // The same card that closes Act 1, for any act and colour
  async showActCard(title, under, colour, hex) {
    const cam = this.cameras.main, w = cam.width, h = cam.height, all = [];
    const add = (o, depth) => { o.setDepth(depth).setScrollFactor(0).setAlpha(0); all.push(o); return o; };
    const show = (o, alpha, ms, delay = 0) => this.tweens.add({ targets: o, alpha, duration: ms, delay, ease: 'Sine.easeOut' });
    try { music.playTitleCardPhrase(); } catch (e) {}
    const bg = this.add.graphics().setDepth(1300).setScrollFactor(0).setAlpha(0);
    bg.fillStyle(0x000000, 1); bg.fillRect(0, 0, w, h);
    show(bg, 1, 1400);
    const dust = add(this.add.graphics(), 1301);
    for (let i = 0; i < 220; i++) { dust.fillStyle(0xffffff, 0.1); dust.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
    show(dust, 1, 2000);
    const cy = h / 2 - 20, ruleW = Math.min(w * 0.6, 760);
    const rule = (y) => {
      const r = add(this.add.graphics(), 1302), x0 = (w - ruleW) / 2;
      r.fillStyle(hex, 0.9); r.fillRect(x0, y, ruleW, 1);
      for (let i = 0; i < 9; i++) {
        const x = x0 + i * ruleW / 8;
        [[0, -2, 1], [-1, -1, 3], [-2, 0, 5], [-1, 1, 3], [0, 2, 1]].forEach(([dx, dy, n]) => r.fillRect(x + dx, y + dy, n, 1));
      }
      return r;
    };
    const size = Math.round(Math.min(72, w / 13));
    show(rule(cy - 60), 1, 1000, 1200);
    const style = { fontFamily: 'Georgia, serif', fontSize: size + 'px', fontStyle: 'italic', color: colour, stroke: '#000000', strokeThickness: 2 };
    const letters = [...title].map((ch) => add(this.add.text(0, cy, ch, style), 1303).setOrigin(0, 0.5));
    let x = (w - letters.reduce((s, t) => s + t.width, 0)) / 2;
    letters.forEach((t, i) => { t.x = x; x += t.width; show(t, 1, 600, 1900 + i * 2000 / title.length); });
    const sub = add(this.add.text(w / 2, cy + 80, under, { fontFamily: 'Georgia, serif', fontSize: '24px', fontStyle: 'italic', color: colour }), 1303).setOrigin(0.5);
    show(sub, 0.65, 1000, 5600);
    show(rule(cy + 120), 1, 1000, 5600);
    await this._pause(10800);
    this.tweens.add({ targets: all, alpha: 0, duration: 1800, ease: 'Sine.easeIn' });
    await this._pause(1900);
    all.forEach((o) => o.destroy());
    try { music.restoreAll('theme_awakening', 4000); music.restoreAll('officer_scene', 100); } catch (e) {}
    show(bg, 0, 1600);
    await this._pause(1700);
    bg.destroy();
  },
});
