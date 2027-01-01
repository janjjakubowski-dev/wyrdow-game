// ═══════════════════════════════════════════════════════
// BEHIND THE CURTAIN — what arrives while the title is already on screen
// ═══════════════════════════════════════════════════════
// The title needs half a megabyte. Everything else used to be loaded before
// it, twenty seconds on an ordinary line. Now it comes in the background:
// the pictures first (the village cannot open without them), then the sound
// effects, then the music in the order it will be needed.

// The folk loading thread: a line that fills, with a knot travelling on it
function threadScreen(scene, label = 'spooling the thread…') {
  const W = scene.cameras.main.width, H = scene.cameras.main.height, cx = W / 2, cy = H / 2;
  const barW = Math.min(W * 0.5, 420), dpr = window.devicePixelRatio || 1;
  const title = scene.add.text(cx, cy - 46, 'W Y R D Ó W', {
    fontFamily: 'Georgia, serif', fontSize: '28px', color: '#c8922a',
  }).setOrigin(0.5).setResolution(dpr);
  const note = scene.add.text(cx, cy + 34, label, {
    fontFamily: 'Georgia, serif', fontSize: '13px', fontStyle: 'italic', color: '#8a7a5a',
  }).setOrigin(0.5).setResolution(dpr);
  const track = scene.add.graphics();
  track.fillStyle(0x2a1f14, 1);
  track.fillRect(cx - barW / 2, cy - 2, barW, 4);
  const fill = scene.add.graphics(), knot = scene.add.graphics();
  return {
    progress(p) {
      fill.clear();
      fill.fillStyle(0xc8922a, 1);
      fill.fillRect(cx - barW / 2, cy - 2, barW * p, 4);
      knot.clear();
      const kx = cx - barW / 2 + barW * p;
      knot.fillStyle(0xffd97a, 1);
      knot.fillTriangle(kx, cy - 7, kx + 6, cy, kx, cy + 7);
      knot.fillTriangle(kx, cy - 7, kx - 6, cy, kx, cy + 7);
    },
    done() {
      [title, note, track, fill, knot].forEach((o) => {
        scene.tweens.add({ targets: o, alpha: 0, duration: 400, onComplete: () => o.destroy() });
      });
    },
  };
}

// Fetch with patience: a dropped line is tried again twice
async function fetchPatiently(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status + ' ' + url);
      return await r.arrayBuffer();
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((k) => setTimeout(k, 1200 * i));
    }
  }
}
// Unpack a recording (older Safari only knows the two callbacks)
function unpackAudio(ctx, bytes) {
  return new Promise((ok, no) => {
    const p = ctx.decodeAudioData(bytes, ok, no);
    if (p && p.catch) p.catch(no);
  });
}
// Work through a list, a few at a time
async function fewAtATime(list, n, work) {
  const rest = list.slice();
  await Promise.all(Array.from({ length: n }, async () => { while (rest.length) await work(rest.shift()); }));
}

const backstage = {
  started: false, picturesReady: false, done: 0, total: 0, _waiting: [],

  begin(game) {
    if (this.started) return;
    this.started = true;
    this.game = game;
    // The lists stay where the pictures are described; here they are only noted
    const list = [], textures = game.textures, cache = game.cache;
    const note = { textures, cache, load: {
      image: (key, url) => list.push({ key, url }),
      spritesheet: (key, url, frame) => list.push({ key, url, frame }),
      json: (key, url) => list.push({ key, url, json: true }),
    } };
    preloadPaint(note);
    preloadVisions(note);
    this.total = list.length;
    const tune = game.sound.context ? music.fetchAhead() : null;
    fewAtATime(list, 5, (f) => this._picture(f)).then(() => {
      this.picturesReady = true;
      const w = this._waiting.splice(0);
      w.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
      if (tune) music._track('wyrdow_ambient').fetch().catch(() => {}).then(() => sfx.fetchAhead());
    });
  },

  async _picture(f) {
    const { textures, cache } = this.game;
    for (let i = 1; i <= 3; i++) {
      try {
        if (f.json) {
          const r = await fetch(f.url);
          if (!r.ok) throw new Error(r.status + ' ' + f.url);
          cache.json.add(f.key, await r.json());
        } else {
          const im = await new Promise((ok, no) => {
            const p = new Image();
            p.onload = () => ok(p); p.onerror = () => no(new Error('picture ' + f.url)); p.src = f.url;
          });
          if (!textures.exists(f.key)) {
            if (f.frame) textures.addSpriteSheet(f.key, im, f.frame); else textures.addImage(f.key, im);
          }
        }
        break;
      } catch (e) {
        if (i === 3) console.warn('[pictures] gave up on', f.url);   // the game falls back to its older drawing
        else await new Promise((k) => setTimeout(k, 1200 * i));
      }
    }
    this.done++;
  },

  // For a scene that cannot open yet: shows the thread, then starts it again.
  // Returns true if the scene has to wait.
  holdUp(scene) {
    if (this.picturesReady) return false;
    this.begin(scene.game);
    const thread = threadScreen(scene), data = scene.sys.settings.data;
    const tick = scene.time.addEvent({ delay: 80, loop: true, callback: () => thread.progress(this.total ? this.done / this.total : 0) });
    this._waiting.push(() => { tick.remove(); if (scene.sys.isActive()) scene.scene.restart(data); });
    return true;
  },
};
window.backstage = backstage;
