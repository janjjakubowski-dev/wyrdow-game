class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenuScene'); }

  preload() {
    // ── Loading screen — the music files are the heavy part of the
    // first visit, so show a folk-styled progress thread while they load.
    const W = this.cameras.main.width, H = this.cameras.main.height;
    const cx = W / 2, cy = H / 2;
    const barW = Math.min(W * 0.5, 420);
    const loadTitle = this.add.text(cx, cy - 46, 'W Y R D Ó W', {
      fontFamily: 'Georgia, serif', fontSize: '28px', color: '#c8922a',
    }).setOrigin(0.5).setResolution(window.devicePixelRatio || 1);
    const loadLabel = this.add.text(cx, cy + 34, 'spooling the thread…', {
      fontFamily: 'Georgia, serif', fontSize: '13px', fontStyle: 'italic', color: '#8a7a5a',
    }).setOrigin(0.5).setResolution(window.devicePixelRatio || 1);
    const track = this.add.graphics();
    track.fillStyle(0x2a1f14, 1);
    track.fillRect(cx - barW / 2, cy - 2, barW, 4);
    const fill = this.add.graphics();
    const knot = this.add.graphics(); // little diamond travelling the thread
    this.load.on('progress', (p) => {
      fill.clear();
      fill.fillStyle(0xc8922a, 1);
      fill.fillRect(cx - barW / 2, cy - 2, barW * p, 4);
      knot.clear();
      const kx = cx - barW / 2 + barW * p;
      knot.fillStyle(0xffd97a, 1);
      knot.fillTriangle(kx, cy - 7, kx + 6, cy, kx, cy + 7);
      knot.fillTriangle(kx, cy - 7, kx - 6, cy, kx, cy + 7);
    });
    this.load.on('complete', () => {
      [loadTitle, loadLabel, track, fill, knot].forEach(o => {
        this.tweens.add({ targets: o, alpha: 0, duration: 400, onComplete: () => o.destroy() });
      });
    });
    music.preload(this);
    sfx.preload(this);
    preloadPaint(this);
  }

  create() {
    music.bind(this);
    sfx.bind(this);
    const cam = this.cameras.main;
    const W = cam.width, H = cam.height;
    cam.setBackgroundColor(0x0d0818);
    this._W = W; this._H = H;

    // Unlock audio on first input
    this.input.keyboard.on('keydown', () => { music.unlock(); sfx.unlock(); }, { once: false });
    this.input.on('pointerdown',     () => { music.unlock(); sfx.unlock(); }, { once: false });

    // ── THE PICTURE ───────────────────────────────────────────────
    // Painted small in 23-menu-picture.js and enlarged with hard edges.
    // S is how many screen pixels one painted pixel covers.
    const S = Math.max(2, Math.round(H / 250));
    this._S = S;
    const pw = Math.ceil(W / S), ph = Math.ceil(H / S);
    if (this.textures.exists('menu_picture')) this.textures.remove('menu_picture');
    const canvas = this.textures.createCanvas('menu_picture', pw, ph);
    const spots = paintMenuPicture(canvas.getContext(), pw, ph);
    canvas.refresh();
    canvas.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.add.image(0, 0, 'menu_picture').setOrigin(0).setScale(S).setDepth(-20);
    this._spots = spots;

    // ── What lives in it: firelight, flames, eyes, smoke, fireflies ──
    const glowTexture = (key, inner, outer) => {
      if (this.textures.exists(key)) return;
      const c = this.textures.createCanvas(key, 128, 128), x = c.getContext();
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, inner); g.addColorStop(0.45, outer.replace('A', '0.28')); g.addColorStop(1, outer.replace('A', '0'));
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); c.refresh();
    };
    glowTexture('menu_glow_warm', 'rgba(255,214,130,0.75)', 'rgba(255,150,50,A)');
    glowTexture('menu_shade_tex', 'rgba(6,4,10,0.95)', 'rgba(6,4,10,A)');
    glowTexture('menu_glow_cold', 'rgba(200,222,255,0.7)', 'rgba(120,150,220,A)');
    const glow = (x, y, r, key, alpha) => this.add.image(x * S, y * S, key)
      .setDisplaySize(r * 2 * S, r * 2 * S).setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(alpha).setDepth(-12);
    // each glow breathes at its own pace
    this._glows = [
      { img: glow(spots.idol.x, spots.idol.y - 4 * spots.u, 92 * spots.u, 'menu_glow_warm', 0.30), base: 0.30, sp: 0.0021, ph: 0 },
      ...spots.windows.map((o, i) => ({
        img: glow(o.x, o.y, o.r, o.cold ? 'menu_glow_cold' : 'menu_glow_warm', 0.5),
        base: o.cold ? 0.62 : 0.42, sp: o.cold ? 0.0011 : 0.003 + (i % 3) * 0.0011, ph: i * 1.9,
      })),
      ...spots.flames.filter(f => f.s > 1).map((f, i) => ({
        img: glow(f.x, f.y - 5 * spots.u, 30 * spots.u, 'menu_glow_warm', 0.6), base: 0.6, sp: 0.006 + i * 0.0013, ph: i * 2.4,
      })),
    ];
    this._smokeSources = spots.smoke.map(o => ({ x: o.x * S, y: o.y * S, s: o.s, puffs: [] }));
    this._smokeGfx = this.add.graphics().setDepth(-11);
    this._flameGfx = this.add.graphics().setDepth(-10);
    this._flies = [];
    this._flyGfx = this.add.graphics().setDepth(-9);
    for (let i = 0; i < 14; i++) {
      this._flies.push({
        x: Math.random() * W, y: H * (0.62 + Math.random() * 0.28),
        vx: (Math.random() - 0.5) * 0.022, vy: (Math.random() - 0.5) * 0.012,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // ── TITLE — WYRDÓW ────────────────────────────────────────────
    // Phaser Text has no letter-spacing API, so we space the glyphs manually.
    const titleY = H * 0.125;
    // Sized to the window, so a small one never crops the name
    const titlePx = Math.round(Phaser.Math.Clamp(Math.min(H * 0.125, W * 0.085), 40, 132));
    this.titleText = this.add.text(W / 2, titleY, 'W Y R D Ó W', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: titlePx + 'px', fontStyle: 'normal',
      color: '#c8922a',
      stroke: '#1a0e08', strokeThickness: 5,
    }).setOrigin(0.5).setAlpha(0).setDepth(950);
    this.titleText.setResolution(window.devicePixelRatio || 1);
    // soft drop shadow text
    this.titleShadow = this.add.text(W / 2 + 2, titleY + 2, 'W Y R D Ó W', {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontSize: titlePx + 'px', color: '#1a0e08',
    }).setOrigin(0.5).setAlpha(0).setDepth(949);
    this.titleShadow.setResolution(window.devicePixelRatio || 1);

    // Decorative diamond rule
    this.titleRule = this.add.graphics().setDepth(950).setAlpha(0);
    const ruleY = titleY + titlePx * 0.66;
    const ruleHalf = Math.min(180, W * 0.3);
    this.titleRule.lineStyle(1, 0xc8922a, 0.6);
    this.titleRule.beginPath();
    this.titleRule.moveTo(W / 2 - ruleHalf, ruleY);
    this.titleRule.lineTo(W / 2 + ruleHalf, ruleY);
    this.titleRule.strokePath();
    for (let i = -3; i <= 3; i++) {
      const dx = W / 2 + i * 30;
      this.titleRule.fillStyle(0xc8922a, 0.6);
      this.titleRule.fillTriangle(dx, ruleY - 4, dx + 4, ruleY, dx, ruleY + 4);
      this.titleRule.fillTriangle(dx, ruleY - 4, dx - 4, ruleY, dx, ruleY + 4);
    }

    // Fade in title
    this.tweens.add({ targets: [this.titleText, this.titleShadow, this.titleRule],
      alpha: 1, duration: 2000, ease: 'Sine.easeOut' });

    // ── MENU OPTIONS ──────────────────────────────────────────────
    // Below the idol's feet, on the road that leads to the player
    const menuSpacing = Math.round(Phaser.Math.Clamp(H * 0.054, 20, 54));
    const menuPx = Math.round(menuSpacing * 0.66);
    const menuStartY = Math.round(H * 0.775);
    const labels = ['New Game', 'Continue', 'Settings', 'Credits'];
    this.menuItems = [];
    // A soft dark behind the words, so they read against the road
    const menuShade = this.add.image(W / 2, menuStartY + menuSpacing * 1.5, 'menu_shade_tex');
    menuShade.setDisplaySize(menuPx * 15, menuSpacing * 6.4).setDepth(949).setAlpha(0);
    this.tweens.add({ targets: menuShade, alpha: 0.72, duration: 1500, delay: 1500 });

    labels.forEach((label, i) => {
      const y = menuStartY + i * menuSpacing;
      const isContinue = (label === 'Continue');
      const greyed = isContinue && !gameState.hasSave;
      const baseColor = greyed ? '#6b5a40' : '#e8dfc0';
      const t = this.add.text(W / 2, y, label, {
        fontFamily: 'Georgia, serif', fontSize: menuPx + 'px',
        color: baseColor, stroke: '#120a08', strokeThickness: 4,
      }).setOrigin(0.5).setDepth(951).setAlpha(0).setInteractive({ useHandCursor: !greyed });
      t.setResolution(window.devicePixelRatio || 1);

      // Diamond marker (hidden until selected)
      const marker = this.add.text(W / 2 - 110, y, '◆', {
        fontFamily: 'Georgia, serif', fontSize: '20px', color: '#c8922a',
      }).setOrigin(0.5).setDepth(951).setAlpha(0);
      marker.setResolution(window.devicePixelRatio || 1);

      const item = { label, text: t, marker, y, greyed };
      this.menuItems.push(item);

      // sequential fade-in: bottom-up — Credits first, New Game last
      const order = (labels.length - 1 - i); // Credits=0, Settings=1, Continue=2, NewGame=3
      const delay = 2200 + order * 300;
      this.tweens.add({ targets: t, alpha: 1, duration: 500, delay });

      t.on('pointerover', () => { if (!item.greyed) this._setSelection(i); });
      t.on('pointerdown', () => { if (!item.greyed) this._activate(i); });
    });

    // Initial selection: New Game (index 0)
    this._selection = 0;
    this._setSelection(0);

    // Keyboard nav
    this.input.keyboard.on('keydown-UP', () => this._move(-1));
    this.input.keyboard.on('keydown-DOWN', () => this._move(+1));
    this.input.keyboard.on('keydown-ENTER', () => this._activate(this._selection));
    this.input.keyboard.on('keydown-E', () => this._activate(this._selection));

    // ── AUDIO ─────────────────────────────────────────────────────
    // Both tracks loop on the menu — theme_awakening loops here only.
    music.startAmbient('wyrdow'); // ambient at its natural target (we set 0.55 below)
    music._ambientNaturalTarget = 0.55;
    music._recomputeAmbient(2000);
    // Force theme_awakening to loop on menu
    music._gated(() => {
      const s = music.sounds.theme_awakening;
      if (s) {
        s.loop = true;
        if (s._desiredBase == null) s._desiredBase = 0;
        if (!s.isPlaying) { try { s.setVolume(0); s.play(); } catch (e) {} }
        music._tweenTo('theme_awakening', 0.40, 2000);
      }
    });

    // "No save" message slot
    this.noSaveMsg = this.add.text(W / 2, menuStartY - menuSpacing * 0.9, '', {
      fontFamily: 'Georgia, serif', fontSize: '14px', fontStyle: 'italic',
      color: '#e8dfc0',
    }).setOrigin(0.5).setDepth(951).setAlpha(0);
    this.noSaveMsg.setResolution(window.devicePixelRatio || 1);

    this._t0 = 0;
  }

  _setSelection(i) {
    this._selection = i;
    this.menuItems.forEach((it, idx) => {
      const sel = (idx === i);
      const greyed = it.greyed;
      const color = greyed ? '#6b5a40' : (sel ? '#c8922a' : '#e8dfc0');
      it.text.setColor(color);
      it.text.setScale(sel && !greyed ? 1.05 : 1.0);
      it.marker.setAlpha(sel && !greyed ? 1 : 0);
      it.marker.setPosition(this._W / 2 - it.text.displayWidth / 2 - 22, it.y);
    });
  }

  _move(dir) {
    if (this._settingsOpen || this._creditsOpen || this._activating) return;
    let i = this._selection;
    for (let n = 0; n < this.menuItems.length; n++) {
      i = (i + dir + this.menuItems.length) % this.menuItems.length;
      if (!this.menuItems[i].greyed) break;
    }
    this._setSelection(i);
  }

  _activate(i) {
    if (this._activating) return;
    // E/Enter used to start a New Game underneath an open Settings or
    // Credits overlay, wiping state while the panel stayed on screen
    if (this._settingsOpen || this._creditsOpen) return;
    const item = this.menuItems[i];
    if (!item || item.greyed) {
      if (item && item.label === 'Continue') this._showNoSaveMessage();
      return;
    }
    switch (item.label) {
      case 'New Game':  this._startNewGame(); break;
      case 'Continue':  this._continueGame(); break;
      case 'Settings':  this._openSettings(); break;
      case 'Credits':   this._openCredits();  break;
    }
  }

  _showNoSaveMessage() {
    this.noSaveMsg.setText('No save found.');
    this.noSaveMsg.setAlpha(0);
    this.tweens.add({ targets: this.noSaveMsg, alpha: 1, duration: 400 });
    this.time.delayedCall(2000, () => {
      this.tweens.add({ targets: this.noSaveMsg, alpha: 0, duration: 600 });
    });
  }

  _fadeAudioOut(ms = 3000) {
    music._gated(() => {
      music._tweenTo('wyrdow_ambient', 0, ms);
      music._tweenTo('theme_awakening', 0, ms);
    });
  }

  _startNewGame() {
    this._activating = true;
    this._fadeAudioOut(1500);
    // Remove the existing save so a fresh run starts clean
    // (settings remain — they live under a different key)
    try { localStorage.removeItem(SAVE_KEY); gameState.hasSave = false; } catch (e) {}
    this.cameras.main.fadeOut(1500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // Reset ALL runtime state — a partial reset leaked NPC sub-states,
      // item flags, and MARKERS.placed from the previous run
      gameState.act = 1;
      gameState.knotsPlaced = 0; gameState.markersFound = [];
      gameState.questActive = false; gameState.questComplete = false;
      gameState.codexFragmentCollected = false;
      gameState.babaMetOnce = false; gameState.knotsGiven = false;
      gameState.zuzkaMetOnce = false; gameState.firstVillageEntry = false;
      gameState.zuzkaSecondTalk = false; gameState.zuzkaFarewellDone = false;
      gameState.hasFirefly = false; gameState.hasGlassCharm = false;
      gameState.hasBurntBraid = false;
      gameState.inventory = [];
      gameState.worldItemsTaken = [];
      gameState.memoryFragments = [];
      gameState.perimeterHits = [];
      gameState.domovoiSequence = [];
      gameState.observedZones = [];
      gameState.journal = { entries: [], unread: [], selectedEntry: null };
      gameState.ritualState = {
        perimeter_walked: false,
        domovoi_offering_correct: false,
        domovoi_offering_attempted: false,
        noon_silence_kept: false,
        nocnica_found: false,
        wisp_choice: null,
      };
      gameState.ezraState = { sceneShown: null, copperWireGiven: false, codexShown: false };
      gameState.domovoiState = { sceneShown: null, sceneShownAct2: false, signpostFragmentFound: false };
      gameState.dziadekState = { revealed: false, sceneShown: 0, pageGiven: false };
      gameState.martaState = { martaScene: 0, ibburScene: 0, lastSeenAs: null, handoverShown: false };
      gameState.regencyAttention = 0;
      gameState.regencyFired = {};
      gameState.brelSceneFired = false;
      gameState.act1Complete = false;
      gameState.act2Complete = false; gameState.beenToMiedzno = false;
      gameState.brelMode = 'neutral'; gameState.brelArrivalDelay = 0;
      gameState._noonBellRung = false;
      gameState.currentTown = 'wyrdow';
      gameState.miedznoState = { met: {}, knocksAnswered: [], strokes: { flame: false, breath: false, bread: false } };
      gameState.gameHour = 8.0;
      // MARKERS is a module const — its placed flags survive Return to
      // Menu and made replayed quests unwinnable until page refresh
      try { MARKERS.forEach(m => { m.placed = false; }); } catch (e) {}
      this._showTutorialCard(() => this.scene.start('OpeningScene'));
    });
  }

  // ── Traveller's Guide tutorial card ────────────────────────────
  _showTutorialCard(onDone) {
    const cam = this.cameras.main;
    const W = cam.width, H = cam.height;
    // Restore camera from the black fade-out
    cam.fadeIn(600, 0, 0, 0);

    const PANEL_W = 620, PANEL_H = 560;
    const px = Math.round((W - PANEL_W) / 2);
    const py = Math.round((H - PANEL_H) / 2);
    const cx = Math.round(W / 2);

    const container = this.add.container(0, 0);
    container.setAlpha(0);
    container.setDepth(10000);

    // Dim backdrop
    const dim = this.add.graphics();
    dim.fillStyle(0x000000, 0.75);
    dim.fillRect(0, 0, W, H);
    container.add(dim);

    // Parchment panel — same aesthetic as dialogue boxes
    const panel = this.add.graphics();
    // Outer shadow
    panel.fillStyle(0x000000, 0.55);
    panel.fillRoundedRect(px + 4, py + 5, PANEL_W, PANEL_H, 10);
    // Dark backing
    panel.fillStyle(0x1a0e08, 0.96);
    panel.fillRoundedRect(px, py, PANEL_W, PANEL_H, 10);
    // Parchment body
    panel.fillStyle(0x2a1b10, 0.98);
    panel.fillRoundedRect(px + 4, py + 4, PANEL_W - 8, PANEL_H - 8, 8);
    // Inner border
    panel.lineStyle(2, 0x8a6a3a, 0.9);
    panel.strokeRoundedRect(px + 8, py + 8, PANEL_W - 16, PANEL_H - 16, 6);
    panel.lineStyle(1, 0x5a4020, 0.6);
    panel.strokeRoundedRect(px + 12, py + 12, PANEL_W - 24, PANEL_H - 24, 4);
    container.add(panel);

    // Folk-art diamond rule helper
    const drawDiamondRule = (y) => {
      const g = this.add.graphics();
      const ruleW = PANEL_W - 120;
      const left = cx - ruleW / 2;
      const right = cx + ruleW / 2;
      g.lineStyle(1, 0x8a6a3a, 0.75);
      g.beginPath(); g.moveTo(left, y); g.lineTo(cx - 10, y); g.strokePath();
      g.beginPath(); g.moveTo(cx + 10, y); g.lineTo(right, y); g.strokePath();
      g.fillStyle(0xc8922a, 1);
      g.fillTriangle(cx, y - 5, cx + 5, y, cx, y + 5);
      g.fillTriangle(cx, y - 5, cx - 5, y, cx, y + 5);
      container.add(g);
    };

    // Title
    const title = this.add.text(cx, py + 40, 'A  G U I D E   F O R   T H E   T R A V E L L E R', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#c8922a',
      fontStyle: 'normal', letterSpacing: 2,
    }).setOrigin(0.5, 0.5);
    title.setResolution(window.devicePixelRatio || 1);
    container.add(title);

    drawDiamondRule(py + 68);

    // Controls — monospace key labels, serif descriptions
    const controls = [
      ['Arrows · WASD', 'Move your character'],
      ['E',          'Talk · Interact · Advance dialogue'],
      ['1  2  3',    'Choose a dialogue response'],
      ['O  (hold)',  'Observe your surroundings carefully'],
      ['ESC',        'Pause · Return to menu'],
      ['Shift (hold)', 'Walk briskly'],
      ['Q',          'Quiet Step — slow, silent, keen-eyed'],
      ['J',          'Open the Memory Journal'],
      ['M',          'Mute music'],
    ];
    const ctrlY = py + 92;
    const keyX = px + 70;
    const descX = px + 230;
    controls.forEach((row, i) => {
      const y = ctrlY + i * 26;
      const k = this.add.text(keyX, y, row[0], {
        fontFamily: 'Menlo, Monaco, Courier New, monospace',
        fontSize: '13px', color: '#e8d4a8',
      }).setOrigin(0, 0.5);
      k.setResolution(window.devicePixelRatio || 1);
      container.add(k);
      const d = this.add.text(descX, y, row[1], {
        fontFamily: 'Georgia, serif', fontSize: '14px', color: '#ddccaa',
      }).setOrigin(0, 0.5);
      d.setResolution(window.devicePixelRatio || 1);
      container.add(d);
    });

    drawDiamondRule(ctrlY + controls.length * 26 + 10);

    // Tips — italic, smaller
    const tips = [
      'The game saves automatically.',
      'Pay attention to the time of day.',
      'The old folk customs are not decoration.',
      'Standing still is sometimes the right move.',
    ];
    const tipsY = ctrlY + controls.length * 26 + 32;
    tips.forEach((line, i) => {
      const t = this.add.text(cx, tipsY + i * 22, line, {
        fontFamily: 'Georgia, serif', fontSize: '13px', fontStyle: 'italic',
        color: '#c8b898',
      }).setOrigin(0.5, 0.5);
      t.setResolution(window.devicePixelRatio || 1);
      container.add(t);
    });

    drawDiamondRule(tipsY + tips.length * 22 + 10);

    // Bottom line — poetic italic
    const bottom = this.add.text(cx, tipsY + tips.length * 22 + 32,
      '"The roads remember. So should you."', {
        fontFamily: 'Georgia, serif', fontSize: '14px', fontStyle: 'italic',
        color: '#c8922a',
    }).setOrigin(0.5, 0.5);
    bottom.setResolution(window.devicePixelRatio || 1);
    container.add(bottom);

    // Dismiss prompt
    const prompt = this.add.text(cx, py + PANEL_H - 28,
      '[E] or [Space] to begin', {
        fontFamily: 'Georgia, serif', fontSize: '12px', fontStyle: 'italic',
        color: '#a89878',
    }).setOrigin(0.5, 0.5);
    prompt.setResolution(window.devicePixelRatio || 1);
    container.add(prompt);

    // Fade in over 1s
    this.tweens.add({ targets: container, alpha: 1, duration: 1000, ease: 'Sine.easeOut' });

    // Gentle pulse on the prompt
    this.tweens.add({
      targets: prompt, alpha: 0.55, duration: 900,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    // Dismiss handler
    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      this.input.keyboard.off('keydown-E', dismiss);
      this.input.keyboard.off('keydown-SPACE', dismiss);
      this.tweens.add({
        targets: container, alpha: 0, duration: 1000, ease: 'Sine.easeIn',
        onComplete: () => {
          container.destroy();
          if (onDone) onDone();
        },
      });
    };
    this.input.keyboard.on('keydown-E', dismiss);
    this.input.keyboard.on('keydown-SPACE', dismiss);
  }

  _continueGame() {
    this._activating = true;
    this._fadeAudioOut(1500);
    loadGame();
    this.cameras.main.fadeOut(1500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameScene', { firstVisit: false });
    });
  }

  // ── SETTINGS OVERLAY ──────────────────────────────────────────
  _openSettings() {
    if (this._settingsOpen) return;
    this._settingsOpen = true;
    const W = this._W, H = this._H;
    const layer = this.add.container(0, 0).setDepth(2000);
    // dim
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0, 0);
    layer.add(dim);
    // parchment panel
    const pw = 460, ph = 408;
    const px = (W - pw) / 2, py = (H - ph) / 2;
    const panel = this.add.graphics();
    panel.fillStyle(0x1a1410, 0.96); panel.fillRoundedRect(px, py, pw, ph, 6);
    panel.lineStyle(1, 0xc8922a, 0.6); panel.strokeRoundedRect(px, py, pw, ph, 6);
    layer.add(panel);
    const title = this.add.text(W / 2, py + 28, 'Settings', {
      fontFamily: 'Georgia, serif', fontSize: '24px', color: '#c8922a',
    }).setOrigin(0.5);
    layer.add(title);

    const sliders = [
      { label: 'Music',   key: 'musicVolume',
        apply: (v) => { gameState.musicVolume = v; music._applyMaster(); } },
      { label: 'Ambient', key: 'ambientVolume',
        apply: (v) => { gameState.ambientVolume = v;
                        music._ambientNaturalTarget = v;
                        music._recomputeAmbient(200); } },
      { label: 'SFX',     key: 'sfxVolume',
        apply: (v) => { gameState.sfxVolume = v; try { sfx.applyMaster(); } catch (e) {} } },
    ];
    sliders.forEach((sl, idx) => {
      const sy = py + 80 + idx * 56;
      const lbl = this.add.text(px + 30, sy, sl.label, {
        fontFamily: 'Georgia, serif', fontSize: '16px', color: '#e8dfc0',
      });
      layer.add(lbl);
      // slider track
      const tx = px + 130, ty = sy + 12, tw = 280;
      const track = this.add.graphics();
      track.fillStyle(0x3a2a18, 1); track.fillRect(tx, ty, tw, 4);
      layer.add(track);
      // knob
      const knob = this.add.circle(tx + tw * gameState[sl.key], ty + 2, 8, 0xc8922a)
        .setInteractive({ draggable: true, useHandCursor: true });
      this.input.setDraggable(knob);
      layer.add(knob);
      knob.on('drag', (_p, dx) => {
        const nx = Phaser.Math.Clamp(dx, tx, tx + tw);
        knob.x = nx;
        const v = (nx - tx) / tw;
        sl.apply(v);
        saveSettings();
      });
    });

    // Text options — instant text + text size toggles
    const textToggles = [
      { label: 'Instant text',
        get: () => (gameState.instantText ? 'On' : 'Off'),
        cycle: () => { gameState.instantText = !gameState.instantText; } },
      { label: 'Text size',
        get: () => ((gameState.textScale || 1) > 1 ? 'Large' : 'Normal'),
        cycle: () => { gameState.textScale = (gameState.textScale || 1) > 1 ? 1 : 1.2; } },
    ];
    textToggles.forEach((tgl, tIdx) => {
      const tRowY = py + 248 + tIdx * 36;
      const tLbl = this.add.text(px + 30, tRowY, tgl.label, {
        fontFamily: 'Georgia, serif', fontSize: '16px', color: '#e8dfc0',
      });
      layer.add(tLbl);
      const tBtn = this.add.text(px + pw - 130, tRowY, '[ ' + tgl.get() + ' ]', {
        fontFamily: 'Georgia, serif', fontSize: '16px', color: '#c8922a',
      }).setInteractive({ useHandCursor: true });
      tBtn.on('pointerdown', () => {
        tgl.cycle();
        tBtn.setText('[ ' + tgl.get() + ' ]');
        saveSettings();
      });
      layer.add(tBtn);
    });

    // Fullscreen toggle
    const fsY = py + ph - 80;
    const fsLabel = this.add.text(px + 30, fsY, 'Fullscreen', {
      fontFamily: 'Georgia, serif', fontSize: '16px', color: '#e8dfc0',
    });
    layer.add(fsLabel);
    const fsBtn = this.add.text(px + pw - 100, fsY, '[ Toggle ]', {
      fontFamily: 'Georgia, serif', fontSize: '16px', color: '#c8922a',
    }).setInteractive({ useHandCursor: true });
    fsBtn.on('pointerdown', () => {
      if (this.scale.isFullscreen) this.scale.stopFullscreen();
      else this.scale.startFullscreen();
    });
    layer.add(fsBtn);

    // Close
    const close = this.add.text(W / 2, py + ph - 28, '[ Close ]', {
      fontFamily: 'Georgia, serif', fontSize: '16px', color: '#c8922a',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    layer.add(close);
    const doClose = () => {
      layer.destroy(); this._settingsOpen = false;
      this.input.keyboard.off('keydown-ESC', doClose);
    };
    close.on('pointerdown', doClose);
    this.input.keyboard.on('keydown-ESC', doClose);
  }

  // ── CREDITS OVERLAY ───────────────────────────────────────────
  _openCredits() {
    if (this._creditsOpen) return;
    this._creditsOpen = true;
    const W = this._W, H = this._H;
    const layer = this.add.container(0, 0).setDepth(2000);
    const dim = this.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0, 0);
    layer.add(dim);
    const pw = 520, ph = 480;
    const px = (W - pw) / 2, py = (H - ph) / 2;
    const panel = this.add.graphics();
    panel.fillStyle(0x1a1410, 0.96); panel.fillRoundedRect(px, py, pw, ph, 6);
    panel.lineStyle(1, 0xc8922a, 0.6); panel.strokeRoundedRect(px, py, pw, ph, 6);
    layer.add(panel);
    const lines = [
      { t: 'WYRDÓW', size: 28, color: '#c8922a', gap: 30 },
      { t: '', size: 6 },
      { t: 'Game Design & Story', size: 14, color: '#a89878' },
      { t: '[Your name here]', size: 16, color: '#e8dfc0', gap: 22 },
      { t: '', size: 6 },
      { t: 'Built with Claude Code', size: 14, color: '#a89878' },
      { t: 'Anthropic', size: 16, color: '#e8dfc0', gap: 22 },
      { t: '', size: 6 },
      { t: 'Music generated with Suno', size: 14, color: '#a89878' },
      { t: '', size: 18 },
      { t: 'A world of Slavic and Chasidic folklore',
        size: 13, color: '#c8b878', italic: true },
      { t: 'reimagined after the Collapse.', size: 13, color: '#c8b878', italic: true },
    ];
    let y = py + 40;
    for (const ln of lines) {
      if (ln.t) {
        const txt = this.add.text(W / 2, y, ln.t, {
          fontFamily: 'Georgia, serif', fontSize: ln.size + 'px',
          fontStyle: ln.italic ? 'italic' : 'normal',
          color: ln.color || '#e8dfc0',
        }).setOrigin(0.5);
        layer.add(txt);
      }
      y += (ln.size || 14) + (ln.gap != null ? ln.gap - ln.size : 8);
    }
    const close = this.add.text(W / 2, py + ph - 28, '[ Close — Esc ]', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: '#c8922a',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    layer.add(close);
    const doClose = () => {
      layer.destroy(); this._creditsOpen = false;
      this.input.keyboard.off('keydown-ESC', doClose);
    };
    close.on('pointerdown', doClose);
    this.input.keyboard.on('keydown-ESC', doClose);
  }

  update(time, delta) {
    this._t0 += delta;
    const t = this._t0, S = this._S, u = this._spots.u * S;
    // Everything moves in whole painted pixels, like the picture itself
    const snap = (v) => Math.round(v / S) * S;

    for (const g of this._glows) {
      g.img.setAlpha(g.base * (0.86 + 0.14 * Math.sin(t * g.sp + g.ph)));
    }

    // Flames and the idol's open eyes
    const f = this._flameGfx; f.clear();
    this._spots.flames.forEach((o, i) => {
      const k = Math.floor(t / 110) + i * 7;                 // ~9 frames a second
      const flick = [0, 1, 0, 2, 1, 0, 2, 1][k % 8];
      const x = o.x * S, y = o.y * S, s = o.s * u;
      // A teardrop, row by row: wide at the bowl, leaning at the tip
      const tongue = (half, tall, col) => {
        f.fillStyle(col, 1);
        const rows = Math.max(1, Math.round(tall / S));
        for (let r = 0; r < rows; r++) {
          const q = r / rows;                                  // 0 = bowl, 1 = tip
          const wd = half * Math.sin(Math.PI * (0.32 + q * 0.68)) * 1.1;
          const lean = (flick - 1) * q * q * 2.2 * s + Math.sin(k * 0.9 + q * 5) * q * s * 0.8;
          f.fillRect(snap(x + lean - wd), snap(y) - (r + 1) * S, Math.max(S, snap(wd * 2)), S);
        }
      };
      tongue(3.6 * s, (9 + flick) * s, 0xd8541e);
      tongue(2.5 * s, (7 + flick) * s, 0xf08a2c);
      tongue(1.3 * s, (4 + flick * 0.6) * s, 0xffdc78);
    });
    const lit = 0.8 + 0.2 * Math.sin(t * 0.002);
    // Once in a while the idol blinks. Nobody is ever sure.
    const blink = (t % 11000) > 10820;
    if (!blink) this._spots.eyes.forEach(e => {
      f.fillStyle(0xff9a2c, 0.28 * lit); f.fillCircle(e.x * S, e.y * S, 4.6 * u);
      f.fillStyle(0xffb347, lit); f.fillRect(snap(e.x * S - 1.4 * u), snap(e.y * S - 1.4 * u), snap(3 * u), snap(3 * u));
      f.fillStyle(0xfff2c0, lit); f.fillRect(snap(e.x * S - 0.5 * u), snap(e.y * S - 0.5 * u), snap(1.4 * u) || S, snap(1.4 * u) || S);
    });

    // Fireflies over the grass
    const g2 = this._flyGfx; g2.clear();
    for (const o of this._flies) {
      o.x += (o.vx + Math.sin(t * 0.0006 + o.phase) * 0.012) * delta;
      o.y += (o.vy + Math.cos(t * 0.0008 + o.phase) * 0.008) * delta;
      if (o.x < 0) o.x = this._W; if (o.x > this._W) o.x = 0;
      if (o.y < this._H * 0.6 || o.y > this._H * 0.93) o.vy = (o.y < this._H * 0.6 ? 1 : -1) * Math.abs(o.vy || 0.01);
      const a = Math.max(0, Math.sin(t * 0.0014 + o.phase * 3));
      g2.fillStyle(0xffb347, a * 0.22); g2.fillRect(snap(o.x) - S, snap(o.y) - S, S * 3, S * 3);
      g2.fillStyle(0xffe0a0, a * 0.95); g2.fillRect(snap(o.x), snap(o.y), S, S);
    }

    // Chimney smoke, drifting toward the moon
    const g3 = this._smokeGfx; g3.clear();
    for (const src of this._smokeSources) {
      src.wait = (src.wait || 0) - delta;
      if (src.wait <= 0) { src.puffs.push({ life: 0, w: Math.random() * 6 }); src.wait = 420 + Math.random() * 260; }
      for (let i = src.puffs.length - 1; i >= 0; i--) {
        const p = src.puffs[i]; p.life += delta / 6500;
        if (p.life >= 1) { src.puffs.splice(i, 1); continue; }
        const size = (2.5 + p.life * 8) * src.s * u;
        const x = src.x + (Math.sin(p.life * 5 + p.w) * 4 + p.life * 16 * (src.x < this._W / 2 ? 1 : -1)) * u;
        g3.fillStyle(0x8f7f9c, 0.30 * (1 - p.life) * Math.min(1, p.life * 8));
        g3.fillRect(snap(x - size / 2), snap(src.y - p.life * 46 * u), snap(size) || S, snap(size * 0.8) || S);
      }
    }
  }
}

