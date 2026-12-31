// ═══════════════════════════════════════════════════════
// THE TITLE AND THE OPENING — their pictures and what moves in them
// ═══════════════════════════════════════════════════════
// Seen at eye level, unlike the rest of the game: the title from the south
// road, the first sight of the village from the west road, where the player
// wakes. Same village, same renderer as the towns (tools/art/opening.py).
// All positions below are in painted pixels of a 900 x 420 picture.
const OPENING_FILES = ['title', 'traveller', 'dawn', 'lights', 'land', 'earth', 'blades0', 'blades1', 'blades2', 'beetle', 'hands0', 'hands4'];
function preloadOpening(scene) {
  OPENING_FILES.forEach((k) => { if (!scene.textures.exists('op_' + k)) scene.load.image('op_' + k, 'assets/opening/' + k + '.png'); });
  if (!scene.cache.json.exists('opening')) scene.load.json('opening', 'assets/opening/opening.json');
}

// A stage is a container that covers the window whatever its shape. The
// picture is enlarged twice with hard edges first, so its pixels stay crisp
// at every size.
// cut: how much of what does not fit is lost at the top
function makeStage(scene, depth, cut = 0.5, { prefix = 'op_', art = scene.cache.json.get('opening') } = {}) {
  const st = scene.add.container(0, 0).setDepth(depth);
  st.art = art;
  st.fit = () => {
    const W = scene.cameras.main.width, H = scene.cameras.main.height;
    const s = Math.max(W / art.w, H / art.h);
    st.setScale(s).setPosition((W - art.w * s) / 2, (H - art.h * s) * cut);
    st.view = { x: -st.x / s, y: -st.y / s, w: W / s, h: H / s, s };   // the part on screen
  };
  st.fit();
  const made = [];
  st.picture = (name, x = 0, y = 0, from = prefix) => {
    const key = from + name, big = key + '_x2';
    if (!scene.textures.exists(big)) {
      const src = scene.textures.get(key).getSourceImage();
      const c = scene.textures.createCanvas(big, src.width * 2, src.height * 2), g = c.getContext();
      g.imageSmoothingEnabled = false;
      g.drawImage(src, 0, 0, src.width * 2, src.height * 2);
      c.refresh();
    }
    if (!made.includes(big)) made.push(big);
    const im = scene.add.image(x, y, big).setOrigin(0).setScale(0.5);
    st.add(im);
    return im;
  };
  st.glow = (x, y, r, alpha, cold) => {
    const key = cold ? 'op_glow_cold' : 'op_glow_warm';
    if (!scene.textures.exists(key)) {
      const c = scene.textures.createCanvas(key, 128, 128), g = c.getContext();
      const q = g.createRadialGradient(64, 64, 0, 64, 64, 64), rgb = cold ? '130,160,230' : '255,150,50';
      q.addColorStop(0, cold ? 'rgba(200,222,255,0.7)' : 'rgba(255,214,130,0.75)');
      q.addColorStop(0.45, `rgba(${rgb},0.28)`); q.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = q; g.fillRect(0, 0, 128, 128); c.refresh();
    }
    const im = scene.add.image(x, y, key).setDisplaySize(r * 2, r * 2).setAlpha(alpha).setBlendMode(Phaser.BlendModes.ADD);
    im._base = alpha; im._ph = x * 0.7;
    st.add(im);
    return im;
  };
  st.brush = () => { const g = scene.add.graphics(); st.add(g); return g; };
  // The enlarged copies are only needed here; the towns want the memory
  const drop = () => made.forEach((k) => { if (scene.textures.exists(k)) scene.textures.remove(k); });
  scene.events.once('shutdown', drop);
  st.free = () => { scene.events.off('shutdown', drop); st.destroy(); drop(); };
  return st;
}

// Flames in whole painted pixels. s = size, 1 is a small lamp.
function drawFlames(g, flames, t) {
  flames.forEach((o, i) => {
    const k = Math.floor(t / 110) + i * 7, s = o.s;               // ~9 frames a second
    const flick = [0, 1, 0, 2, 1, 0, 2, 1][k % 8];
    const tongue = (half, tall, col) => {
      g.fillStyle(col, 1);
      const rows = Math.max(1, Math.round(tall));
      for (let r = 0; r < rows; r++) {
        const q = r / rows;                                        // 0 = bowl, 1 = tip
        const wd = half * Math.sin(Math.PI * (0.32 + q * 0.68)) * 1.1;
        const lean = (flick - 1) * q * q * 2.2 * s + Math.sin(k * 0.9 + q * 5) * q * s * 0.8;
        g.fillRect(Math.round(o.x + lean - wd), Math.round(o.y) - r - 1, Math.max(1, Math.round(wd * 2)), 1);
      }
    };
    tongue(3.8 * s, (8 + flick) * s, 0xc8501e);
    tongue(2.8 * s, (6.2 + flick) * s, 0xf08a2c);
    tongue(1.5 * s, (4 + flick * 0.6) * s, 0xffdc78);
  });
}

// Chimney smoke. Each source: { x, y, s = size, dx = drift }
function drawSmoke(g, sources, delta, tint) {
  for (const src of sources) {
    src.puffs = src.puffs || [];
    src.wait = (src.wait || 0) - delta;
    if (src.wait <= 0) { src.puffs.push({ life: 0, w: Math.random() * 6 }); src.wait = 380 + Math.random() * 260; }
    for (let i = src.puffs.length - 1; i >= 0; i--) {
      const p = src.puffs[i]; p.life += delta / 7000;
      if (p.life >= 1) { src.puffs.splice(i, 1); continue; }
      const size = Math.max(1, Math.round((2.5 + p.life * 9) * src.s));
      const x = src.x + (Math.sin(p.life * 5 + p.w) * 3 + p.life * 18 * src.dx) * src.s;
      g.fillStyle(tint, 0.30 * (1 - p.life) * Math.min(1, p.life * 8));
      g.fillRect(Math.round(x - size / 2), Math.round(src.y - p.life * 52 * src.s), size, Math.max(1, Math.round(size * 0.8)));
      g.fillRect(Math.round(x - size / 2 + size * 0.3), Math.round(src.y - p.life * 52 * src.s - size * 0.4), Math.max(1, Math.round(size * 0.6)), Math.max(1, Math.round(size * 0.6)));
    }
  }
}
