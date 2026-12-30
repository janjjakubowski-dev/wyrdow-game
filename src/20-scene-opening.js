

// ═══════════════════════════════════════════════════════════════════════
// OPENING AWAKENING SCENE
// ═══════════════════════════════════════════════════════════════════════
class OpeningScene extends Phaser.Scene {
  constructor() { super('OpeningScene'); }

  preload() {
    music.preload(this);
    sfx.preload(this);
    preloadOpening(this);
  }

  create() {
    music.bind(this);
    sfx.bind(this);
    this.input.keyboard.on('keydown', () => { music.unlock(); sfx.unlock(); }, { once: false });
    // M — global music + sfx mute toggle (does not affect procedural ambience)
    this.input.keyboard.on('keydown-M', () => { music.toggleMute(); sfx.toggleMute(); });
    this.cameras.main.setBackgroundColor(0x000000);

    // Stage 1 — black hold + audio
    ambientAudio.startAwakeningAmbience();

    // ── The picture, back to front ────────────────────────────────
    // Dawn over the village; the village; then, close to the eye, the
    // earth you are lying on. Standing up means the earth sinks away.
    const st = this._stage = makeStage(this, 0);
    const art = st.art;
    this._t = 0; this._standing = false; this._drop = null; this._hands = null; this._voice = null;
    this._parts = {
      dawn: st.picture('dawn'), lights: st.picture('lights'), land: st.picture('land').setAlpha(0),
    };
    this._villageGfx = st.brush().setAlpha(0);
    this._parts.earth = st.picture('earth');
    this._smoke = art.land.smoke.map(([x, y, d], i) => ({ x, y, s: 12 / d, dx: i % 2 ? -1 : 1 }));

    // The beetle: four steps in one sheet, drawn walking to the left
    const [bw, bh] = art.earth.beetle;
    this.beetle = st.picture('beetle');
    const sheet = this.beetle.texture;
    for (let i = 0; i < 4; i++) if (!sheet.has('b' + i)) sheet.add('b' + i, 0, i * bw * 2, 0, bw * 2, bh * 2);
    this.beetle.setFrame('b0').setOrigin(0.5, 1).setFlipX(true);
    this._beetle = { x: st.view.x + st.view.w * 0.26, step: 0, rest: 0 };

    // Grass right in front of the face: three drawings of the same blades
    this._blades = [0, 1, 2].map((i) => st.picture('blades' + i).setVisible(i === 1));
    this._moteGfx = st.brush();
    this._motes = Array.from({ length: 18 }, () => ({
      x: st.view.x + Math.random() * st.view.w, y: 150 + Math.random() * 260,
      v: 0.0022 + Math.random() * 0.0045, sway: Math.random() * 6.28, warm: Math.random() < 0.5,
    }));

    // Dimmed while you look at your hands
    this._dim = this.add.rectangle(-60, -60, art.w + 120, art.h + 120, 0x04050a, 1).setOrigin(0).setAlpha(0);
    st.add(this._dim);

    // ── Eyelids ───────────────────────────────────────────────────
    if (!this.textures.exists('op_lids')) {
      const c = this.textures.createCanvas('op_lids', 256, 256), g = c.getContext();
      const q = g.createRadialGradient(128, 128, 60, 128, 128, 128);
      q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.62, 'rgba(0,0,0,0.72)'); q.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = q; g.fillRect(0, 0, 256, 256); c.refresh();
    }
    this._lidGfx = this.add.graphics().setDepth(40);
    this._lids = this.add.image(0, 0, 'op_lids').setDepth(40);
    this._eye = { open: 0 };                          // 0 shut, 1 wide open
    this._drawLids();

    // ── Words ─────────────────────────────────────────────────────
    this.pressPromptBg = this.add.graphics().setDepth(19).setAlpha(0);
    this.pressPrompt = this.add.text(0, 0, '[ Press any key ]', {
      fontFamily: 'Georgia, serif', fontSize: '25px',
      color: '#d8c08a', fontStyle: 'italic', stroke: '#0a0808', strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0).setDepth(20).setResolution(window.devicePixelRatio || 1);
    this._layout();
    const onResize = () => { st.fit(); this._layout(); };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => this.scale.off('resize', onResize));

    // ── Sequence ──────────────────────────────────────────────────
    // Stage 1: 3s black. Stage 2: 4s, the eyes open, close once, open.
    this.time.delayedCall(3000, () => {
      this.tweens.chain({ targets: this._eye, tweens: [
        { open: 0.34, duration: 1100, ease: 'Sine.easeOut' },
        { open: 0.05, duration: 420, ease: 'Sine.easeIn', delay: 260 },
        { open: 1, duration: 2100, ease: 'Cubic.easeInOut' },
      ] });
      this.time.delayedCall(4000, () => {
        // Stage 3: prompt. A key, or a touch
        this.tweens.add({ targets: [this.pressPrompt, this.pressPromptBg], alpha: 1, duration: 1200 });
        let gone = false;
        const go = () => {
          if (gone) return;
          gone = true;
          this.input.keyboard.off('keydown', go); this.input.off('pointerdown', go);
          this.tweens.killTweensOf([this.pressPrompt, this.pressPromptBg]);
          this.tweens.add({ targets: [this.pressPrompt, this.pressPromptBg], alpha: 0, duration: 400 });
          this.startStandUp();
        };
        this.input.keyboard.on('keydown', go);
        this.input.on('pointerdown', () => { music.unlock(); sfx.unlock(); });
        this.input.on('pointerdown', go);
      });
    });
  }

  _layout() {
    const W = this.cameras.main.width, H = this.cameras.main.height, y = H * 0.83;
    this.pressPrompt.setPosition(W / 2, y);
    this.pressPromptBg.clear().fillStyle(0x000000, 0.45).fillRoundedRect(W / 2 - 140, y - 21, 280, 42, 10);
    if (this._voice) this._voice.setPosition(W / 2, H * 0.12);
  }

  _drawLids() {
    const W = this.cameras.main.width, H = this.cameras.main.height, o = this._eye.open, g = this._lidGfx;
    g.clear();
    const on = o < 0.999;
    this._lids.setVisible(on);
    if (!on) return;
    const h = Math.max(2, H * (0.02 + 2.9 * o * o)), w = W * (1.9 + 1.2 * o);
    this._lids.setPosition(W / 2, H / 2).setDisplaySize(w, h).setAlpha(1 - Math.max(0, o - 0.8) * 5);
    g.fillStyle(0x000000, 1);
    if (h < H) { g.fillRect(0, 0, W, (H - h) / 2 + 1); g.fillRect(0, (H + h) / 2 - 1, W, (H - h) / 2 + 2); }
  }

  startStandUp() {
    // Stage 4: 2.2s. The earth sinks, the near grass faster, and the
    // village comes up behind it.
    const P = this._parts, ms = 2200, ease = 'Sine.easeInOut';
    this._standing = true;
    this._drop = { near: 0, earth: 0, land: 1 };
    this.tweens.add({ targets: this._drop, earth: 1, duration: ms, ease });
    this.tweens.add({ targets: this._drop, near: 1, duration: ms * 0.72, ease });
    this.tweens.add({ targets: this._drop, land: 0, duration: ms, ease });
    this.tweens.add({ targets: P.lights, alpha: 0, duration: ms * 0.45 });
    this.tweens.add({ targets: [P.land, this._villageGfx], alpha: 1, duration: ms * 0.4 });
    this.time.delayedCall(ms + 1300, () => this.handReveal());   // a moment to look
  }

  _placeHands() {
    const st = this._stage, v = st.view, H = this._hands;
    // On a narrow window the hands come closer together and get smaller
    const k = 0.88 * Math.min(1, v.w / 520), off = Math.min(182 * k / 0.88, v.w * 0.25), sink = H.low * 380 * k;
    H.pairs.forEach((pair, side) => pair.forEach((im) => im.setScale(0.5 * k)
      .setPosition(st.art.w / 2 + (side ? off : -off), v.y + v.h + 3 + sink + Math.sin(this._t * 0.0011 + side) * 1.6)));
    H.halo.setPosition(st.art.w / 2 + off, v.y + v.h - 174 * k + sink).setDisplaySize(330 * k, 330 * k);
  }

  handReveal() {
    const st = this._stage, art = st.art.hands;
    this.tweens.add({ targets: this._dim, alpha: 0.52, duration: 700 });

    // Stage 5: the hands. The left one is only a hand: earth, and a scar
    // somebody stitched. The right one is not. Two drawings of each, the
    // rune asleep and awake; the light breathes between them.
    const pairs = [0, 1].map((side) => ['hands0', 'hands4'].map((name) => {
      const im = st.picture(name), f = 'h' + side;      // one sheet, two hands
      if (!im.texture.has(f)) im.texture.add(f, 0, side * art.w, 0, art.w, art.h * 2);
      return im.setFrame(f).setOrigin(0.5, 1);
    }));
    this._hands = { pairs, low: 1, halo: st.glow(0, 0, 165, 0) };
    this._placeHands();
    this.tweens.add({ targets: this._hands, low: 0, duration: 1300, ease: 'Cubic.easeOut' });

    // Stage 6: voice text after 1.2s
    this.time.delayedCall(1200, () => {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      const voice = this._voice = this.add.text(W / 2, H * 0.12, "Don't show anyone your hand. Not yet.", {
        fontFamily: 'Georgia, serif', fontSize: Math.round(Phaser.Math.Clamp(Math.min(H * 0.038, W * 0.05), 17, 40)) + 'px',
        color: '#e8d8a8', fontStyle: 'italic', stroke: '#0a0810', strokeThickness: 4, align: 'center',
        wordWrap: { width: W * 0.9 },
      }).setOrigin(0.5).setAlpha(0).setDepth(30).setResolution(window.devicePixelRatio || 1);
      this.tweens.add({
        targets: voice, alpha: 1, duration: 900,
        hold: 2400, yoyo: true,
        onComplete: () => {
          voice.destroy(); this._voice = null;
          // Awakening theme — Play 1: after the voice line fades, 40%, no loop
          music.playAwakening(0.40);
        },
      });
    });

    // Stage 7: fade, transition to GameScene
    this.time.delayedCall(5200, () => {
      this.cameras.main.fadeOut(1500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('GameScene', { firstVisit: true }));
    });
  }

  update(time, delta) {
    if (!this._stage) return;
    const dt = Math.min(delta, 100), v = this._stage.view, P = this._parts;
    this._t += dt;
    const t = this._t;
    this._drawLids();

    // How far the earth has sunk, in whole painted pixels
    const d = this._drop || { near: 0, earth: 0, land: 1 };
    const down = Math.round(d.earth * 330), near = Math.round(d.near * 440), up = Math.round(d.land * 46);
    P.earth.setY(down).setVisible(down < 328); P.lights.setY(down);
    P.land.setY(up); this._villageGfx.setY(up);
    if (!this._standing) P.lights.setAlpha(0.82 + 0.14 * Math.sin(t * 0.0013));
    const sway = [1, 2, 1, 0][Math.floor(t / 620) % 4];
    this._blades.forEach((b, i) => b.setVisible(i === sway && near < 438).setY(near));

    // The beetle walks across, stops to think, and walks on
    const b = this._beetle;
    if (b.rest > 0) b.rest -= dt;
    else {
      b.x += dt * 0.0105; b.step += dt * 0.0088;
      if (Math.random() < dt * 0.00022) b.rest = 700 + Math.random() * 1500;
      if (b.x > v.x + v.w + 60) b.x = v.x - 60;
    }
    this.beetle.setVisible(down < 200).setFrame('b' + (Math.floor(b.step) % 4))
      .setPosition(Math.round(b.x), 300 + Math.round(1.5 * Math.sin(b.x * 0.06)) + down);

    // Dust and pollen, drifting up
    const g = this._moteGfx; g.clear();
    for (const m of this._motes) {
      m.y -= m.v * dt; m.sway += dt * 0.0012;
      if (m.y < 130) { m.y = 412; m.x = v.x + Math.random() * v.w; }
      g.fillStyle(m.warm ? 0xe8b868 : 0x9aa8b8, (1 - d.earth * 0.6) * 0.6 * Math.min(1, (m.y - 130) / 60));
      g.fillRect(Math.round(m.x + Math.sin(m.sway) * 5), Math.round(m.y), 1, 1);
    }

    // Smoke in the village, once you can see it
    if (this._standing) { this._villageGfx.clear(); drawSmoke(this._villageGfx, this._smoke, dt, 0x7c7c94); }
    if (this._hands) {
      const H = this._hands, p = Math.sin(t * 0.0021) * 0.5 + 0.5;
      H.pairs.forEach((pair) => pair[1].setAlpha(p));
      H.halo.setAlpha((0.14 + 0.30 * p) * (1 - H.low));
      this._placeHands();
    }
  }
}

// ─────────────────────────────────────────────────────────────────────
// TRAVEL SCENE — the road between towns ("the roads remember")
// A short walking vignette: dark pines drifting past, footsteps, one
// line of text. Arrives with the destination town's namespace loaded.
// ─────────────────────────────────────────────────────────────────────
