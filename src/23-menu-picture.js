
// ═══════════════════════════════════════════════════════════════════════
//  MENU PICTURE — the title screen's painting of Wyrdów
// ═══════════════════════════════════════════════════════════════════════
// Painted pixel by pixel on a small canvas, then enlarged with hard edges,
// so the menu is real pixel art at any window size. Everything is placed
// from three numbers: cx (middle), hy (the horizon) and u (one unit =
// 1/240 of the picture's height). Returns where the living parts go
// (flames, eyes, chimneys, windows); MainMenuScene animates those on top.
function paintMenuPicture(ctx, w, h) {
  const u = h / 240;
  const cx = Math.round(w / 2);
  const hy = Math.round(h * 0.585);
  const img = ctx.createImageData(w, h);
  const D = img.data;

  // ── small tools ─────────────────────────────────────────────────────
  let seed = 7331;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const rgb = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const set = (x, y, c, a = 1) => {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    D[i] = D[i] * (1 - a) + c[0] * a; D[i + 1] = D[i + 1] * (1 - a) + c[1] * a;
    D[i + 2] = D[i + 2] * (1 - a) + c[2] * a; D[i + 3] = 255;
  };
  const box = (x, y, bw, bh, c, a = 1) => {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.max(1, Math.round(bh)); j++)
      for (let i = 0; i < Math.max(1, Math.round(bw)); i++) set(x + i, y + j, c, a);
  };
  // Ordered dithering: the checkered blending old pixel painters used
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  // Smooth repeatable noise for ridges and road edges
  const noise = (x, s) => Math.sin(x * 0.071 + s) * 0.5 + Math.sin(x * 0.173 + s * 2.1) * 0.3
    + Math.sin(x * 0.41 + s * 3.7) * 0.2;

  // ── sky: bruised purple down to an ember horizon ────────────────────
  const SKY = [[0, 0x0a0615], [0.3, 0x150d2b], [0.55, 0x2a1a45], [0.75, 0x4d2a50],
    [0.89, 0x7d4148], [1, 0xad6238]].map(([t, c]) => [t, rgb(c)]);
  const skyAt = (t) => {
    let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
    return mix(SKY[i][1], SKY[i + 1][1], clamp01((t - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0])));
  };
  const BANDS = 22;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = clamp01(y / hy);
    set(x, y, skyAt(clamp01((Math.floor(t * BANDS + dith(x, y) + 0.5)) / BANDS)));
  }
  // stars, thinning toward the glow
  for (let i = 0; i < w * 0.34; i++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * rnd() * hy * 0.8);
    const big = rnd() < 0.1;
    set(x, y, rgb(big ? 0xfff0d8 : 0xc9c4e6), big ? 0.95 : 0.3 + rnd() * 0.5);
    if (big) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => set(x + a, y + b, rgb(0xb8a8d8), 0.35));
  }

  // ── the moon, low and too large, behind the idol ────────────────────
  const mx = cx, my = hy - 45 * u, mr = 35 * u;
  for (let y = Math.floor(my - mr * 2.2); y < my + mr * 2.2; y++)
    for (let x = Math.floor(mx - mr * 2.2); x < mx + mr * 2.2; x++) {
      const d = Math.hypot(x - mx, y - my) / mr;
      if (d <= 1) {
        const shade = clamp01(0.5 + (y - my) / mr * 0.42 + noise(x * 1.7 + y * 0.9, 2) * 0.16 + dith(x, y) * 0.22);
        set(x, y, mix(rgb(0xf0cf94), rgb(0xc07f48), Math.round(shade * 5) / 5));
      } else if (d < 2.2) {
        const a = Math.pow(1 - (d - 1) / 1.2, 2) * 0.42 + dith(x, y) * 0.07;
        if (a > 0.02) set(x, y, rgb(0xd08a50), a);
      }
    }
  [[-12, -8, 6], [9, 4, 8], [-6, 13, 5], [16, -14, 4]].forEach(([dx, dy, r]) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
      if (x * x + y * y < r * r && dith(x + 40, y + 40) > -0.1) set(mx + (dx + x) * u, my + (dy + y) * u, rgb(0xb87a48), 0.4);
  });

  // ── hills and the forest edge ───────────────────────────────────────
  const ridge = (base, amp, s, col, top) => {
    for (let x = 0; x < w; x++) {
      const y0 = Math.round(base - (noise(x / u, s) * 0.5 + 0.5) * amp);
      for (let y = y0; y <= hy + 2; y++) set(x, y, y === y0 ? top : col);
    }
  };
  ridge(hy - 4 * u, 15 * u, 1.3, rgb(0x3a2140), rgb(0x5a3048));
  ridge(hy - 1 * u, 9 * u, 4.1, rgb(0x271734), rgb(0x3c2140));
  const spruce = (x, y, th, col, lit) => {
    const half = th * 0.24;
    for (let j = 0; j < th; j++) {
      const t = j / th;                             // 0 = tip
      const tier = (t * 5.2) % 1;                   // branches step outward
      const r = Math.max(0.5, half * t * (0.62 + tier * 0.5));
      for (let i = -Math.round(r); i <= Math.round(r); i++) set(x + i, y - th + j, col);
      // the side toward the moon catches a little light
      if (lit && tier > 0.72) set(x + (x < cx ? 1 : -1) * Math.round(r), y - th + j, lit, 0.75);
    }
  };
  const wood = (y, minH, maxH, step, col, lit, gap) => {
    for (let x = -6; x < w + 6; x += step * u * (0.6 + rnd() * 0.8)) {
      const far = clamp01((Math.abs(x - cx) / u - gap) / 95);
      if (Math.abs(x - cx) < gap * u) continue;     // keep the moon clear
      spruce(Math.round(x), Math.round(y + rnd() * 2 * u), (minH + (maxH - minH) * far) * (0.72 + rnd() * 0.5) * u, col, lit);
    }
  };
  wood(hy + 1 * u, 9, 30, 5, rgb(0x1b1128), rgb(0x46283c), 34);
  wood(hy + 4 * u, 11, 45, 8, rgb(0x100b1a), rgb(0x33203a), 62);

  // ── the ground and the five roads ───────────────────────────────────
  const C = { x: cx, y: hy + 25 * u };              // where the roads meet
  const roads = [
    { x: cx + 4 * u, y: h + 30 * u, w0: 13, w1: 62 },          // toward us
    { x: cx - 215 * u, y: hy + 60 * u, w0: 11, w1: 26 },       // front left
    { x: cx + 215 * u, y: hy + 54 * u, w0: 11, w1: 24 },       // front right
    { x: cx - 96 * u, y: hy + 1 * u, w0: 9, w1: 2.2 },         // to the hills
    { x: cx + 108 * u, y: hy + 1 * u, w0: 9, w1: 2.2 },        // to the hills
  ];
  const SQ = 2.1;                                   // ground is seen aslant
  for (let y = hy; y < h; y++) for (let x = 0; x < w; x++) {
    const depth = (y - hy) / (h - hy);
    let c = mix(rgb(0x33301c), rgb(0x10150d), clamp01(depth * 1.25 + dith(x, y) * 0.16));
    const patch = noise(x * 0.9 / u + y * 2.3 / u, 6) + noise(y * 3.1 / u - x * 0.5 / u, 9);
    if (patch > 0.52) c = mix(c, rgb(0x3e4a22), 0.32);
    else if (patch < -0.6) c = mix(c, rgb(0x2a1c12), 0.45);
    let road = 0, rut = 0;
    for (const r of roads) {
      const vx = r.x - C.x, vy = (r.y - C.y) * SQ, L2 = vx * vx + vy * vy;
      const qx = x - C.x, qy = (y - C.y) * SQ;
      const t = clamp01((qx * vx + qy * vy) / L2);
      const off = (qx * vy - qy * vx) / Math.sqrt(L2);
      const dist = Math.hypot(qx - vx * t, qy - vy * t);
      const half = (r.w0 + (r.w1 - r.w0) * t) * u;
      const edge = half * (1 + noise(t * 160 + r.x, 3) * 0.13);
      if (dist < edge) {
        road = Math.max(road, dist > edge * 0.86 ? 0.55 : 1);
        if (t > 0.08 && Math.abs(Math.abs(off) - half * 0.42) < half * 0.09) rut = 1;
      }
    }
    if (road) {
      let rc = mix(rgb(0x6d4a2a), rgb(0x3a2618), clamp01(depth * 1.05 + dith(x, y) * 0.24));
      if (rut) rc = mix(rc, rgb(0x20140c), 0.45);
      c = mix(c, rc, road);
    }
    // firelight from the crossroads reaches the ground around it
    const dl = Math.hypot(x - C.x, (y - C.y) * SQ) / (74 * u);
    const lit = Math.pow(clamp01(1 - dl), 1.6);
    if (lit > 0) c = mix(c, rgb(road ? 0xe09a48 : 0x9a7a34), Math.round((lit * 0.72 + dith(x, y) * 0.1) * 9) / 9 > 0
      ? clamp01(Math.round((lit * 0.72 + dith(x, y) * 0.1) * 9) / 9) : 0);
    set(x, y, c);
  }
  // grass, thicker and taller toward us
  for (let i = 0; i < w * 3.2; i++) {
    const y = hy + 3 * u + Math.pow(rnd(), 0.8) * (h - hy), x = rnd() * w;
    const near = (y - hy) / (h - hy);
    if (Math.abs(x - cx) < (16 + near * 58) * u && y > C.y) continue;
    const col = rgb([0x2c3a1a, 0x3d4d22, 0x1d2814][Math.floor(rnd() * 3)]);
    for (let j = 0; j < 1 + near * 3.2 * u; j++) set(x + (j > 1 ? (rnd() < 0.5 ? 1 : 0) : 0), y - j, col, 0.85);
  }

  // ── cottages: steep roofs, log walls, a window either side of the door ─
  const smoke = [], windows = [];
  const cottage = (hx, by, s, o = {}) => {
    const W0 = 48 * s * u, wallH = 15 * s * u, roofH = 25 * s * u, eave = 4.5 * s * u;
    const lean = o.lean || 0, dim = o.dim || 0;     // dim: distance haze
    const haze = (c) => mix(c, rgb(0x2a1830), dim);
    const X = (x, y) => hx + x + (by - y) * lean;   // leaning houses lean whole
    const toward = hx < cx ? 1 : -1;                // the side facing the fire
    // shadow, thrown away from the fire
    for (let j = 0; j < 5 * s * u; j++) box(hx - W0 / 2 - (toward > 0 ? 9 * s * u - j : 2), by + j * 0.6, W0 + 9 * s * u, 1, rgb(0x080608), 0.42);
    // log wall
    for (let y = Math.round(by - wallH); y < by; y++) {
      const row = Math.floor((by - y) / Math.max(1.5, 2.6 * s * u));
      for (let x = -W0 / 2; x < W0 / 2; x++) {
        const side = clamp01(0.5 + toward * x / W0);
        let c = mix(rgb(row % 2 ? 0x33211a : 0x412a1c), rgb(0x7a4c28), side * 0.55);
        if (((by - y) % Math.max(2, Math.round(2.6 * s * u))) < 1) c = mix(c, rgb(0x140c0a), 0.6);
        set(X(x, y), y, haze(c));
      }
    }
    // log ends at the corners
    for (let k = 0; k < 5; k++) [-1, 1].forEach(sd =>
      box(X(sd * (W0 / 2 + 0.6 * s * u) - (sd < 0 ? 1 : 0), by - k * 3 * s * u), by - 2 * s * u - k * 3 * s * u, 2 * s * u, 1.6 * s * u, haze(rgb(0x4a3020))));
    // door with blue thread on the frame, and the folk paper-cut beside it
    const dw = 6.5 * s * u, dh = 11 * s * u;
    box(X(-dw / 2 - 1, by - dh / 2), by - dh - 1, dw + 2, dh + 1, haze(rgb(0x5a3a22)));
    box(X(-dw / 2, by - dh / 2), by - dh, dw, dh, haze(rgb(0x1a0f0c)));
    if (s > 0.8) {
      for (let j = 0; j < dh; j += 2) set(X(-dw / 2 - 1, by - j), by - j, rgb(0x5f86b4), 0.9);
      [-1, 1].forEach(sd => {
        const qx = X(sd * 8.2 * s * u, by - 8 * s * u), qy = by - 8 * s * u, q = Math.round(1.9 * s * u);
        for (let j = -q; j <= q; j++) for (let i = -(q - Math.abs(j)); i <= q - Math.abs(j); i++)
          if ((i + j) % 2 === 0) set(qx + i, qy + j, haze(rgb(0xa8322a)), 0.95);
      });
    }
    // equal windows, one each side
    [-1, 1].forEach(sd => {
      const ww = Math.max(2, Math.round(7 * s * u)), wh = Math.max(2, Math.round(6.4 * s * u));
      const wx = Math.round(X(sd * 15.5 * s * u, by - 9 * s * u) - ww / 2), wy = Math.round(by - 12.4 * s * u);
      box(wx - 1, wy - 1, ww + 2, wh + 2, haze(rgb(0x20120c)));
      for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++)
        set(wx + i, wy + j, mix(rgb(0xffd98c), rgb(0xe08a34), clamp01(j / wh + dith(i, j) * 0.5)));
      if (s > 0.8) { box(wx + (ww >> 1), wy, 1, wh, rgb(0x3a2010)); box(wx, wy + (wh >> 1), ww, 1, rgb(0x3a2010)); }
      windows.push({ x: wx + ww / 2, y: wy + wh / 2, r: 13 * s * u });
      // light spilling on the grass
      for (let j = 0; j < 6 * s * u; j++) box(wx - j * 0.5, by + 1 + j, ww + j, 1, rgb(0xd88a3a), 0.2 * (1 - j / (6 * s * u)));
    });
    // the roof: rows of thatch, ragged at the eaves, ridge catching the moon
    const top = by - wallH - roofH + 2 * s * u;
    for (let j = 0; j < roofH; j++) {
      const t = j / roofH, y = Math.round(top + j);
      const half = (W0 / 2 + eave) * (0.4 + 0.6 * t);
      for (let i = -Math.round(half); i <= Math.round(half); i++) {
        const row = Math.floor(j / Math.max(2, 3.1 * s * u));
        const side = clamp01(0.5 + toward * i / (half * 2));
        let c = mix(rgb(row % 2 ? 0x2e1f1a : 0x3a2820), rgb(0x8a5c30), side * side * 0.55);
        if ((j % Math.max(2, Math.round(3.1 * s * u))) < 1) c = mix(c, rgb(0x120b0c), 0.5);
        if ((i * 7 + row * 5) % 6 === 0) c = mix(c, rgb(0x120b0c), 0.28);
        if (t > 0.93 && (i * 13 + 7) % 5 < 2) continue;           // ragged eave
        if (Math.abs(i) > half - 1.2) c = mix(c, rgb(toward * i > 0 ? 0xc98a4c : 0x120b0c), 0.6);
        set(X(i, y), y, haze(c));
      }
    }
    for (let i = -Math.round(W0 * 0.23); i <= W0 * 0.23; i++) set(X(i, top), top, haze(rgb(0xb98652)));
    // crossed beams at the ridge ends — sparogi
    if (s > 0.8) [-1, 1].forEach(sd => { for (let k = 0; k < 5 * s * u; k++) {
      set(X(sd * W0 * 0.23 + k * 0.55, top - k), top - k, haze(rgb(0x4a3020)));
      set(X(sd * W0 * 0.23 - k * 0.55, top - k), top - k, haze(rgb(0x4a3020)));
    } });
    if (o.chimney) {
      const chx = X(o.chimney * W0 * 0.14, top), chy = top - 6 * s * u;
      box(chx, chy, 5 * s * u, 9 * s * u, haze(rgb(0x3c3038)));
      box(chx - 1, chy, 5 * s * u + 2, 1.5 * s * u, haze(rgb(0x5a4850)));
      smoke.push({ x: chx + 2.5 * s * u, y: chy - 1, s });
    }
  };
  const fence = (x0, y0, x1, y1, n) => {
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      box(x, y - (8 + rnd() * 3) * u, 1.4 * u, 10 * u, rgb(0x231610));
    }
    for (let k = 0; k < 2; k++) for (let t = 0; t <= 1; t += 1 / Math.max(1, Math.abs(x1 - x0)))
      set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - (3 + k * 3.4) * u + Math.sin(t * 26 + k) * 0.8, rgb(0x33211a));
  };
  cottage(cx - 124 * u, hy + 10 * u, 0.56, { dim: 0.42, chimney: -1 });
  cottage(cx + 62 * u, hy + 8 * u, 0.44, { dim: 0.5 });
  cottage(cx - 74 * u, hy + 13 * u, 0.5, { dim: 0.42 });
  fence(cx - 196 * u, hy + 40 * u, cx - 138 * u, hy + 33 * u, 9);
  cottage(cx - 168 * u, hy + 35 * u, 1.2, { chimney: 1 });
  cottage(cx + 158 * u, hy + 39 * u, 1.25, { chimney: -1, lean: 0.17 });   // Baba's
  fence(cx + 112 * u, hy + 36 * u, cx + 126 * u, hy + 41 * u, 3);

  // ── a wayside shrine and a signpost by the roads ────────────────────
  const shx = cx - 78 * u, shy = hy + 51 * u;
  box(shx - 5 * u, shy - 2 * u, 11 * u, 3 * u, rgb(0x3a3842));
  box(shx - 3 * u, shy - 20 * u, 7 * u, 19 * u, rgb(0x575462));
  box(shx - 3 * u, shy - 20 * u, 1.5 * u, 19 * u, rgb(0x7a7488));
  for (let j = 0; j < 7 * u; j++) box(shx - j * 0.75 + 0.5, shy - 27 * u + j, j * 1.5 + 1, 1, rgb(j % 2 ? 0x4a3038 : 0x5e3c44));
  box(shx - 1 * u, shy - 16 * u, 3 * u, 5 * u, rgb(0xbfd8ff));
  box(shx, shy - 14 * u, 1 * u, 3 * u, rgb(0xffffff));
  windows.push({ x: shx + 0.5 * u, y: shy - 13 * u, r: 15 * u, cold: true });
  const sgx = cx + 74 * u, sgy = hy + 53 * u;
  box(sgx, sgy - 21 * u, 2 * u, 22 * u, rgb(0x6a4a2e));
  box(sgx - 10 * u, sgy - 20 * u, 17 * u, 5 * u, rgb(0x9a6c3e)); box(sgx - 12 * u, sgy - 18.6 * u, 2 * u, 2.4 * u, rgb(0x9a6c3e));
  box(sgx - 10 * u, sgy - 16 * u, 17 * u, 1 * u, rgb(0x4a3020)); box(sgx - 7 * u, sgy - 18 * u, 10 * u, 1 * u, rgb(0x4a3020));
  box(sgx - 4 * u, sgy - 13 * u, 16 * u, 4.4 * u, rgb(0x7e5632)); box(sgx + 12 * u, sgy - 12 * u, 2 * u, 2.2 * u, rgb(0x7e5632));
  box(sgx - 4 * u, sgy - 9.6 * u, 16 * u, 1 * u, rgb(0x3e2818));

  // ── the idol: straw, iron and ribbon, against the moon ──────────────
  const ix = C.x, iy = C.y;
  for (let y = -6; y <= 6; y++) for (let x = -24; x <= 24; x++) {
    const e = (x * x) / 576 + (y * y) / 36;
    if (e <= 1) box(ix + x * u, iy + (2 + y) * u, u + 0.5, u + 0.5, mix(rgb(0x7d7068), rgb(0x2a2428), clamp01(e * 0.6 + (y + 6) / 26 + dith(x + 30, y + 30) * 0.2)));
  }
  const strawL = rgb(0xd9a85a), straw = rgb(0xa87a3c), strawD = rgb(0x5a3c20), iron = rgb(0x2b2a34), ironL = rgb(0x6a6878);
  for (let j = 0; j < 72; j++) for (let i = -4; i <= 4; i++) {           // body
    const k = (i + 4) / 8, y = iy - j * u;
    let c = k < 0.25 ? strawL : (k > 0.7 ? strawD : straw);
    if ((j * 3 + i * 5) % 7 === 0) c = mix(c, strawD, 0.6);
    box(ix + i * u, y, u + 0.5, u + 0.5, c);
  }
  for (let i = -13; i <= 13; i++) for (let j = 0; j < 9 - Math.abs(i) * 0.25; j++)   // straw skirt
    if ((i * 5 + j) % 4 !== 0) box(ix + i * (0.55 + j * 0.07) * u, iy - (9 - j) * u, u, u, i % 3 ? straw : strawD);
  [12, 30, 48].forEach(j => { box(ix - 5 * u, iy - j * u, 11 * u, 3 * u, iron); box(ix - 5 * u, iy - j * u, 11 * u, u, ironL); });
  box(ix - 31 * u, iy - 60 * u, 63 * u, 5.5 * u, strawD);                // arms
  box(ix - 31 * u, iy - 60 * u, 63 * u, 2.6 * u, straw); box(ix - 31 * u, iy - 60 * u, 63 * u, 1 * u, strawL);
  [-34, 29].forEach(x => { box(ix + x * u, iy - 62 * u, 6 * u, 9.5 * u, iron); box(ix + x * u, iy - 62 * u, 6 * u, 1.2 * u, ironL); });
  [-26, -19, -12, 12, 19, 26].forEach((x, n) => {                        // ribbons
    const len = [26, 34, 20, 23, 31, 27][n];
    for (let j = 0; j < len; j += 0.5) box(ix + (x + Math.sin(j * 0.22 + n) * 1.6) * u, iy - (55 - j) * u, 1.3 * u, u, rgb(j > len - 5 ? 0x6e1c1c : (n % 2 ? 0xb4342c : 0x8c2622)));
  });
  for (let j = 0; j < 34; j += 0.5) box(ix + Math.sin(j * 0.3) * 1.6 * u, iy - (54 - j) * u, 1.6 * u, u, rgb(0xc0392e));
  for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) {      // face
    const d = Math.hypot(x, y); if (d > 11.6) continue;
    const c = d > 9 ? strawD : mix(strawL, straw, clamp01(0.5 + (x + y) / 20 + dith(x + 30, y + 30) * 0.5));
    box(ix + x * u, iy - (76 - y) * u, u + 0.5, u + 0.5, c);
  }
  for (let a = -1.25; a <= 1.25; a += 0.03) {                            // iron crown
    const r = 16.5; box(ix + Math.sin(a) * r * u, iy - (77 + Math.cos(a) * r) * u, 1.8 * u, 1.8 * u, Math.abs(a) < 0.7 ? ironL : iron);
  }
  [-0.95, -0.48, 0, 0.48, 0.95].forEach(a => { for (let k = 0; k < 8; k++)
    box(ix + Math.sin(a) * (17 + k) * u, iy - (77 + Math.cos(a) * (17 + k)) * u, Math.max(1, (2.4 - k * 0.25) * u), u, k < 3 ? ironL : iron); });
  [-5, 4].forEach(x => { box(ix + (x - 1) * u, iy - 80 * u, 4 * u, 4 * u, rgb(0x1a0c08)); });
  // offerings: candles round the foot
  const flames = [];
  [[-17, 4, 5], [-11, 6.5, 7], [12, 6.5, 6], [18, 4, 4], [3, 8, 4]].forEach(([x, y, t]) => {
    box(ix + x * u, iy + (y - t) * u, 1.8 * u, t * u, rgb(0xe8dcc0)); flames.push({ x: ix + (x + 0.9) * u, y: iy + (y - t) * u, s: 0.55 });
  });
  // the two braziers
  [-40, 40].forEach(x => {
    for (let i = -7; i <= 7; i++) box(ix + (x + i) * u, iy + (1 + (i * i) / 60) * u, u + 0.5, (4 - (i * i) / 16) * u, i < -2 ? rgb(0xb06a3c) : rgb(0x5a3220));
    [-5, 4].forEach(l => box(ix + (x + l) * u, iy + 4 * u, 1.4 * u, 7 * u, iron));
    flames.push({ x: ix + (x + 0.5) * u, y: iy + 1 * u, s: 1.7 });
  });
  // the crow, on the left arm, already looking at you
  const bk = rgb(0x0a0910), bl = rgb(0x2b3350), kx = ix - 27 * u, ky = iy - 60 * u;
  [[-5, -5, 10, 4], [-4, -7, 7, 3], [-9, -4, 5, 2], [3, -10, 5, 5], [8, -8, 3, 1.4], [-1, -1, 1, 2], [2, -1, 1, 2]]
    .forEach(([a, b, c, d]) => box(kx + a * u, ky + b * u, c * u, d * u, bk));
  box(kx - 3 * u, ky - 6 * u, 5 * u, 1 * u, bl);
  box(kx + 5 * u, ky - 9 * u, 1.2 * u, 1.2 * u, rgb(0xffb347));

  // ── reeds close to us, framing the picture ──────────────────────────
  const reed = rgb(0x07050c);
  for (let i = 0; i < w * 1.5; i++) {
    const side = rnd() < 0.5 ? -1 : 1, t = Math.pow(rnd(), 1.5);         // 0 = very edge
    const x = side < 0 ? t * w * 0.33 : w - t * w * 0.33;
    const len = (1 - t) * (0.45 + rnd() * 0.75) * 58 * u + 3 * u, bend = (rnd() - 0.5) * 12 * u;
    for (let j = 0; j < len; j++) {
      const q = j / len; set(x + bend * q * q, h - j, reed); if (q < 0.55) set(x + bend * q * q + 1, h - j, reed);
    }
    if (rnd() < 0.05 && len > 34 * u) box(x + bend - 0.5 * u, h - len - 5 * u, 2 * u, 7 * u, reed);  // cattail
  }
  for (let y = Math.round(h * 0.86); y < h; y++) for (let x = 0; x < w; x++)
    set(x, y, reed, clamp01((y - h * 0.86) / (h * 0.14)) * 0.55);        // the foot of the picture falls dark
  // a quiet frame: corners a shade darker
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot((x - cx) / (w * 0.5), (y - h / 2) / (h * 0.5));
    const a = clamp01((d - 0.95) / 0.5) * 0.5 + dith(x, y) * 0.03;
    if (a > 0.02) set(x, y, reed, a);
  }

  ctx.putImageData(img, 0, 0);
  return {
    idol: { x: ix, y: iy }, u, smoke, windows, flames,
    eyes: [{ x: ix - 4 * u, y: iy - 78 * u }, { x: ix + 5 * u, y: iy - 78 * u }],
    moon: { x: mx, y: my, r: mr }, horizon: hy,
  };
}
