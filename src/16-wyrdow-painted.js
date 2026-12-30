
// ═══ WYRDÓW, PAINTED — GameScene prototype extension ═══
// Act 1 with the painted world's pictures. The story, the quest and
// everybody's day are the same as before; only what you see is new.

const IDOL_FACE = 101;                                   // px from the idol's feet to its eyes
// What each villager's picture sheet holds: act name → first frame
const VILLAGE_ACTS = {
  baba: { stoop: 10, sit: 14, speak: 18 },
  zuzka: { perch: 10, crouch: 14, speak: 18 },
  ezra: { mend: 10, lookUp: 14, light: 18 },
  marta: { sort: 10, stoop: 14, ibbur: 18 },
  sweeper: { sweep: 10 }, sweeperB: { draw: 10, setdown: 14 },
  carrier: { setdown: 10 }, carrierB: { stretch: 10 },
  skywatcher: { gaze: 10, gazeStand: 14 },
};
const SEATED = ['perch', 'mend', 'sort', 'sit', 'gaze'];

Object.assign(GameScene.prototype, {
  paintWyrdow() {
    this.paintTown();
    const art = this.cache.json.get('act1'), idol = this._cartToWorld(CENTER - 0.5, CENTER - 0.5);
    this.idolScreenX = idol.x; this.idolScreenY = idol.y;
    // Names on the signposts
    signposts.forEach((sp) => {
      const w = this._cartToWorld(sp.x, sp.y);
      const t = this.add.text(w.x, w.y - 41, sp.text, {
        fontFamily: 'Georgia, serif', fontSize: '8px', color: '#2c1c0e', align: 'center',
      }).setOrigin(0.5).setResolution(3);
      t._sortY = w.y + 0.5;
      this.objectLayer.add(t);
    });
    // Fires that move: two braziers at the idol, the smith's hearth
    [[12.55, 10.45, 0.80, 7, 15], [10.45, 12.55, 0.80, 7, 15], [18.22, 16.5, 0.52, 7, 9]].forEach(([x, y, z, r, h]) => {
      const w = this._cartToWorld(x, y), g = this.add.graphics();
      g._sortY = w.y + (y > 16 ? 14 : 1);
      this.objectLayer.add(g);
      this._flames.push({ g, x: w.x, y: w.y - z * LIFT, r, h, seed: x * 3 });
    });
    this._flameT = 0;
    // Firelight that belongs to the place
    this._makeRadialTexture('warm_grad', [
      [0, 'rgba(255,206,110,0.30)'], [0.35, 'rgba(255,176,76,0.17)'],
      [0.7, 'rgba(255,150,50,0.06)'], [1, 'rgba(255,150,50,0)'],
    ]);
    this._idolGlow = this.add.image(idol.x, idol.y - 10, 'warm_grad').setDisplaySize(TILE_W * 8, TILE_W * 4.6)
      .setBlendMode(Phaser.BlendModes.ADD).setDepth(990);
    // the hens, the cat, the crow
    this._animals = {};
    const A = art.animals, sheets = ['folk_day', 'folk_night'];
    this._makeAnimal = (kind) => {
      const c = this.add.container(0, 0), sh = this.add.graphics();
      if (kind !== 'crow') { sh.fillStyle(0x04070a, 0.30); sh.fillEllipse(0, 0, kind === 'cat' ? 15 : 10, 4); c.add(sh); }
      const pics = sheets.map((sheet) => {
        const { key, k } = this._crispArt(sheet), t = this.textures.get(key);
        A[kind].forEach((r, i) => {
          if (!r || t.has(kind + i)) return;
          const f = t.add(kind + i, 0, r[0] * k, r[1] * k, r[2] * k, r[3] * k);
          f.customPivot = true; f.pivotX = -r[4] / r[2]; f.pivotY = -r[5] / r[3];
        });
        const im = this.add.image(0, 0, key, kind + 8).setScale(1 / k);
        c.add(im);
        return im;
      });
      this.objectLayer.add(c);
      return { c, pics, kind, dir: 1, f: -1 };
    };
  },
  _poseAnimal(a, x, y, dir, f, lift = 0) {
    const w = this._cartToWorld(x, y), i = (dir & 7) * 8 + f;
    a.c.x = Math.round(w.x); a.c.y = Math.round(w.y - lift); a.c._sortY = w.y + (lift ? 2 : 0);
    if (i !== a.f) { a.f = i; a.pics.forEach((im) => im.setFrame(a.kind + i, true, true)); }
    a.pics[1].setAlpha(this._nightMix * 0.85);
  },
  // Called by updateCreatures with everything already decided: where, and doing what
  drawPaintedCreatures(time) {
    const L = this._animals;
    // Crow: breathes, and after a while turns its head to you
    if (!L.crow) L.crow = this._makeAnimal('crow');
    const c = this.crow;
    this._poseAnimal(L.crow, c.cx, c.cy, 3, c.headTurn > 0.5 ? 2 : (Math.sin(c.breathPhase) > 0 ? 1 : 0), 118);
    // Cat
    if (!L.cat) L.cat = this._makeAnimal('cat');
    const cat = this.cat, going = cat.state === 'walk' || cat.state === 'crossroads';
    if (going) {
      const t = cat.state === 'crossroads' ? cat.target : cat.waypoints[cat.wpIdx];
      L.cat.dir = this._dir8(t.x - cat.x, t.y - cat.y);
    }
    this._poseAnimal(L.cat, cat.x, cat.y, going ? L.cat.dir : 1,
      going ? Math.floor(cat.walkPhase * 0.95) % 4
        : cat.state === 'wash' ? (Math.sin(cat.washTimer * 0.0012) > 0.1 ? 6 + Math.floor(cat.washTimer / 260) % 2 : 4)
          : 4 + Math.floor(time / 900) % 2);
    // Hens
    if (!L.hens) L.hens = this.chickens.map((h, i) => this._makeAnimal('hen' + (i % 3)));
    this.chickens.forEach((h, i) => {
      const a = L.hens[i], dx = h.x - (a.lx === undefined ? h.x : a.lx), dy = h.y - (a.ly === undefined ? h.y : a.ly);
      if (Math.hypot(dx, dy) > 0.0004) a.dir = this._dir8(dx, dy);
      a.lx = h.x; a.ly = h.y;
      const walking = h.state === 'walk' || h.scatterT > 0, pecks = h.state === 'peck' && Math.sin(h.peckPhase * 0.5) > -0.2;
      this._poseAnimal(a, h.x, h.y, a.dir, walking ? 1 + Math.floor(h.bobPhase * (h.scatterT > 0 ? 2.6 : 1.3)) % 2
        : pecks ? 4 + (Math.sin(h.peckPhase * 2) > 0 ? 1 : 0) : (Math.floor(time / 1300 + i) % 4 === 0 ? 3 : 0));
    });
    // Moths are a pixel with two wings
    const g = this.creatureGfx;
    this.moths.forEach((m) => {
      if (m.alpha < 0.02) return;
      const w = this._cartToWorld(m.sx + Math.cos(m.phase) * m.rx, m.sy + Math.sin(m.phase) * m.ry);
      const x = Math.round(w.x), y = Math.round(w.y - 40 + Math.sin(m.phase * 1.7) * 8), open = Math.sin(m.wing) > 0;
      g.fillStyle(0xdfe6ff, 0.8 * m.alpha); g.fillRect(x, y, 1, 1);
      g.fillStyle(0xaebce8, 0.55 * m.alpha);
      if (open) { g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); } else g.fillRect(x, y - 1, 1, 1);
    });
  },

  // ── FIRE ───────────────────────────────────────────────────────────
  _updateFlames(time) {
    if (!this._flames || !this._flames.length || time < this._flameT) return;
    this._flameT = time + 85;
    for (const f of this._flames) {
      const g = f.g;
      if (!g.scene) continue;
      g.clear();
      const X = Math.round(f.x), Y = Math.round(f.y);
      [[1, 0xc8501c, 0.95], [0.72, 0xf0882c, 1], [0.46, 0xffc95c, 1], [0.22, 0xfff0b8, 1]].forEach(([k, col, al]) => {
        const r = Math.max(1, Math.round(f.r * k));
        g.fillStyle(col, al);
        for (let i = -r; i <= r; i++) {
          const u = i / (r + 0.5);
          const lick = 0.62 + 0.24 * Math.sin(time * 0.013 + i * 1.3 + f.seed) + 0.20 * Math.sin(time * 0.021 - i * 2.1 + f.seed * 2);
          const h = Math.round(f.h * k * (1 - u * u) * lick);
          if (h > 0) g.fillRect(X + i, Y - h, 1, h);
        }
      });
      if (Math.random() < 0.5) {
        g.fillStyle(0xffc060, 0.9);
        g.fillRect(X + Math.round((Math.random() - 0.5) * f.r * 2), Y - f.h - Math.floor(Math.random() * 12), 1, 1);
      }
    }
  },

  // Things to pick up: a loaf in a cloth, a pouch of salt, a folded page.
  // A glint now and then, so that they can be told from the scenery.
  paintWorldItem(g, it, x, y, time) {
    const r = (dx, dy, w, h, c, a = 1) => { g.fillStyle(c, a); g.fillRect(x + dx, y + dy, w, h); };
    g.fillStyle(0x04070a, 0.4); g.fillEllipse(x, y + 2, 14, 5);
    if (it.id === 'bread') {
      r(-6, 0, 12, 2, 0xd8ccb0); r(-7, 1, 3, 1, 0xa03434); r(4, 1, 3, 1, 0xa03434);
      r(-4, -4, 8, 4, 0xa8662e); r(-3, -5, 6, 1, 0xc88a48); r(-4, -4, 8, 1, 0xd89c58); r(-2, -4, 1, 2, 0x7a4420); r(1, -4, 1, 2, 0x7a4420);
    } else if (it.id === 'salt') {
      r(-3, -4, 6, 6, 0xb8a888); r(-3, -4, 2, 6, 0xd8ccb0); r(-2, -6, 4, 2, 0xc8b898); r(-2, -5, 4, 1, 0x34508a);
      r(3, 1, 3, 1, 0xf4f0e8); r(4, 0, 1, 1, 0xf4f0e8);
    } else {
      r(-4, -2, 8, 4, 0xd8c89a); r(-4, -2, 8, 1, 0xf0e4c0); r(0, -2, 1, 4, 0xa8946a); r(-3, 0, 2, 1, 0x6a5a3a); r(2, 0, 2, 1, 0x6a5a3a);
    }
    const t = (time * 0.001 + it.x) % 3;
    if (t < 0.45) { const k = Math.round(2 * Math.sin(t / 0.45 * Math.PI)); r(3 - k, -6, k * 2 + 1, 1, 0xfff4d0, 0.9); r(3, -6 - k, 1, k * 2 + 1, 0xfff4d0, 0.9); }
  },

  // ── THE FIVE MARKERS ───────────────────────────────────────────────
  paintMarkers() {
    const art = this.cache.json.get('act1').objects;
    MARKERS.forEach((m, idx) => {
      const w = this._cartToWorld(m.x, m.y), g = this.add.graphics();
      g._sortY = w.y; g._markerIdx = idx; g._mx = w.x; g._my = w.y;
      g._stones = ['KNOT0', 'KNOT1'].map((k) => this._placeProp(k, art[k], art[k].x + w.x, art[k].y + w.y, w.y));
      g._stones[1].setVisible(false);
      this.markerGraphics.push(g);
      this.objectLayer.add(g);
    });
    this._lightTown(true);                // these came after the village was lit
  },

  // ── THE VILLAGERS ──────────────────────────────────────────────────
  // The old drawing stays underneath, hidden, so that every scene that
  // moves or fades these people keeps working.
  paintVillagers() {
    const OTHER = { sweeper: 'sweeperB', carrier: 'carrierB' };
    this._folk.forEach((a) => {
      a.fig = this.makeFigure(a.id);
      a.sprite.add(a.fig.c);
      if (a.gfx) a.gfx.setVisible(false);
      if (OTHER[a.id]) { a.fig2 = this.makeFigure(OTHER[a.id]); a.fig2.c.setVisible(false); a.sprite.add(a.fig2.c); }
    });
    if (this.dziadekSprite) {
      const fig = this.makeFigure('jozef');
      this.dziadekSprite.add(fig.c); this.dziadekGfx.setVisible(false);
      this._actors.push({ sprite: this.dziadekSprite, fig, still: true, at: DZIADEK, talk: () => this._dziadekSpeaking });
    }
  },
  _poseVillager(a, time, walking, { shy, hold, still }) {
    const act = a.state === 'idle' && !a.order ? a.day.stops[a.stop].act : 'stand';
    const talking = this.dialogueActive && a.name && a.name.test(this.dialogueSpeaker || '');
    let fig = a.fig, who = a.id, f, dir = a.dir;
    // the same person with something else in their hands is another picture
    if (a.fig2) {
      const second = a.id === 'sweeper' ? /bucket/.test(a.carry || '') : a.carry !== 'bundle';
      fig = second ? a.fig2 : a.fig; who = second ? a.id + 'B' : a.id;
      a.fig.c.setVisible(!second); a.fig2.c.setVisible(second);
    }
    const A = VILLAGE_ACTS[who] || {}, beat = (ms, n) => Math.floor(time / ms + a.id.length) % n;
    const seated = SEATED.includes(act), busy = !shy && !hold && !still;
    if (walking) f = FIG.walk + Math.floor(a.steps * 8) % 8;
    else if (act === 'mend') {
      dir = 1;
      const up = hold || this._near(a) < 2.6;
      f = still ? A.mend : up ? A.lookUp : (Math.floor(time / 700) % 40 > 33 ? A.light : A.mend + beat(420, 4));
    } else if (act === 'sort') {
      dir = 1;
      const ib = isTimeWindow('dawn') || isTimeWindow('dusk') || gameState.iburActive;
      f = ib ? A.ibbur : A.sort + (busy || this._martaSpeaking ? beat(430, 4) : 0);
    } else if (A[act] && (busy || seated)) {
      if (act === 'perch') dir = 1;
      if (act === 'sit') dir = 0;
      f = A[act] + (still ? 0 : beat(act === 'sweep' ? 190 : act === 'perch' ? 520 : 400, 4));
    } else if (talking && A.speak) f = A.speak + beat(520, 4);
    else f = still ? 0 : beat(1450, 2);
    this.poseFigure(fig, dir, f);
    this._lightFigure(fig, a.pos.x, a.pos.y);
  },
  _near(a) { return Math.hypot(this.playerCartX - a.pos.x, this.playerCartY - a.pos.y); },

  // People who are moved about by a scene (Brel, the old man): their body
  // follows whatever the scene does with them
  addActor(sprite, who, more = {}) {
    if (!this._paintedTown) return null;
    const fig = this.makeFigure(who);
    sprite.list.forEach((o) => o.setVisible(false));
    sprite.add(fig.c);
    const act = { sprite, fig, x: null, y: null, steps: 0, dir: 1, idleFor: 0, ...more };
    this._actors.push(act);
    return act;
  },
  _updateActors(time, dt) {
    if (!this._actors) return;
    this._actors = this._actors.filter((k) => k.sprite.scene);
    for (const k of this._actors) {
      if (!k.sprite.visible) continue;
      const at = k.at ? { x: k.at.cartX, y: k.at.cartY } : k.sprite._cart || null;
      if (k.still) {
        const px = this.playerCartX - at.x, py = this.playerCartY - at.y, near = Math.hypot(px, py) < 4;
        this.poseFigure(k.fig, near ? this._dir8(px, py) : 1, k.talk && k.talk() ? FIG.more + Math.floor(time / 600) % 4 : FIG.act + Math.floor(time / 700) % 4);
      } else if (at) {
        const dx = at.x - (k.x === null ? at.x : k.x), dy = at.y - (k.y === null ? at.y : k.y), d = Math.hypot(dx, dy);
        k.x = at.x; k.y = at.y;
        if (d > 0.0015) {
          k.dir = this._dir8(dx, dy); k.steps += d; k.idleFor = 0;
          this.poseFigure(k.fig, k.dir, FIG.walk + Math.floor(k.steps * 8 / 1.05) % 8);
        } else {
          k.idleFor += dt;
          if (k.idleFor > 90) {
            const until = (what) => k[what] && time < k[what];
            this.poseFigure(k.fig, k.face === undefined ? k.dir : k.face, until('knock') ? FIG.knock + Math.floor(time / 150) % 4
              : until('pin') ? FIG.more + Math.floor(time / 300) % 4
                : k.idle ? k.idle + Math.floor(time / 300) % 4 : Math.floor(time / 1300) % 2);
          }
        }
      }
      if (at) this._lightFigure(k.fig, at.x, at.y);
    }
  },

  // The mark on the traveller's hand: brighter with every vision, and out
  // when the visions put it out
  updateMarkGlow(time) {
    if (!this._heroFig || !this._heroFig.c.scene) return;
    if (!this._markGlow || !this._markGlow.scene) {
      this._makeRadialTexture('lamp_grad', [
        [0, 'rgba(255,214,140,0.55)'], [0.18, 'rgba(255,180,84,0.26)'],
        [0.5, 'rgba(255,150,50,0.08)'], [1, 'rgba(255,140,40,0)'],
      ]);
      this._markGlow = this.add.image(0, 0, 'lamp_grad').setBlendMode(Phaser.BlendModes.ADD);
      this._heroFig.c.add(this._markGlow);
    }
    const lv = this.handGlowLevel || 0, dir = Math.floor(this._heroFig.frame / FIG.perDir), a = dir * Math.PI / 4;
    const hx = 0.05 * Math.cos(a) + 0.17 * Math.sin(a), hy = 0.05 * Math.sin(a) - 0.17 * Math.cos(a);   // where the right hand is
    this._markGlow.setPosition((hx - hy) * 32, (hx + hy) * 16 - 0.42 * LIFT);
    const boost = this._markProximityBoost || 0, pulse = 0.5 + 0.5 * Math.sin(time * 0.0016);
    this._markGlow.setAlpha(lv < 0 ? 0 : Math.min(1, 0.30 + lv * 0.09 + pulse * 0.10 + boost * 0.3))
      .setDisplaySize(26 + lv * 5 + boost * 14, 24 + lv * 5 + boost * 12);
  },
});
