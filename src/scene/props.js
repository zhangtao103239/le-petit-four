import * as THREE from 'three';
import {
  TAU, PI, rbox, cyl, ball, lathe, tube, torus, fluteGeo, group,
} from '../lib/utils.js';
import {
  jarLabelTexture, sackTexture, aframeTexture, priceTagTexture,
} from '../lib/textures.js';
import { makeBaguette } from './treats.js';

export function canvasMat(tex, extra = {}) {
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0, ...extra });
}

export function labelPlane(tex, w, h, extra = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), canvasMat(tex, extra));
  m.receiveShadow = true;
  return m;
}

/* ------------------------------------------------------------------ */
/*  Tableware                                                          */
/* ------------------------------------------------------------------ */

/** Ceramic plate; inner surface at y = 0.017. */
export function makePlate(M, r = 0.16, rimMat = null) {
  const g = new THREE.Group();
  const profile = [
    [0, 0], [r * 0.58, 0], [r * 0.64, 0.005], [r * 0.97, 0.015], [r, 0.022],
    [r * 0.98, 0.028], [r * 0.62, 0.017], [0, 0.017],
  ];
  g.add(lathe(profile, M.ceramic, 40));
  if (rimMat) {
    const ring = torus(r * 0.975, 0.0045, rimMat, 8, 48);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.0255;
    ring.castShadow = false;
    g.add(ring);
  }
  g.userData.top = 0.017;
  return g;
}

/** Pedestal cake stand; plate inner top at g.userData.top. */
export function makeCakeStand(M, r = 0.16, mat = M.ceramic) {
  const g = new THREE.Group();
  const profile = [
    [0.075, 0], [0.078, 0.007], [0.07, 0.015], [0.034, 0.022], [0.02, 0.038],
    [0.026, 0.052], [0.07, 0.056], [r * 0.82, 0.058], [r, 0.07], [r * 0.985, 0.078],
    [r * 0.9, 0.078], [r * 0.6, 0.065], [0, 0.065],
  ];
  g.add(lathe(profile, mat, 40));
  if (mat !== M.brass) {
    const ring = torus(r * 0.975, 0.0065, M.gold, 8, 48);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.077;
    g.add(ring);
  }
  g.userData.top = 0.065;
  return g;
}

/** Glass cloche / dome. Origin at base; open at bottom. */
export function makeGlassDome(M, r = 0.16, knobMat = M.brass) {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, TAU, 0, PI / 2), M.glassDome);
  dome.scale.y = 1.22;
  dome.castShadow = false;
  g.add(dome);
  const knob = ball(0.022, knobMat, 14, 10);
  knob.position.y = r * 1.22 + 0.02;
  knob.castShadow = false;
  g.add(knob);
  return g;
}

/** Little coffee cup; g.userData.coffee gives steam origin. */
export function makeCup(M, { mat = M.ceramic, rim = M.gold, saucer = true, coffee = true } = {}) {
  const g = new THREE.Group();
  if (saucer) {
    const s = makePlate(M, 0.086, rim);
    g.add(s);
  }
  const baseY = saucer ? 0.017 : 0;
  const cup = new THREE.Group();
  cup.position.y = baseY;
  const profile = [
    [0, 0.002], [0.03, 0.002], [0.04, 0.012], [0.05, 0.055], [0.055, 0.068],
    [0.052, 0.073], [0.047, 0.069], [0.043, 0.056], [0.032, 0.016], [0, 0.012],
  ];
  cup.add(lathe(profile, mat, 32));
  const coffeeMesh = cyl(0.043, 0.043, 0.006, M.chocGloss, 24);
  coffeeMesh.position.y = 0.06;
  coffeeMesh.castShadow = false;
  cup.add(coffeeMesh);
  const handle = torus(0.022, 0.006, mat === M.ceramic ? M.ceramic : mat, 8, 20, PI * 1.15);
  handle.rotation.z = -PI * 0.58;
  handle.position.set(0.052, 0.04, 0);
  handle.castShadow = true;
  cup.add(handle);
  g.add(cup);
  g.userData.coffee = new THREE.Vector3(0, baseY + 0.066, 0);
  return g;
}

export function makeNapkinStack(M, n = 4) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const p = rbox(0.16, 0.012, 0.16, 0.004, i % 2 ? M.towel : M.napkin, 1);
    p.position.y = 0.008 + i * 0.014;
    p.rotation.y = (i - 1) * 0.05;
    g.add(p);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Jars & canisters                                                   */
/* ------------------------------------------------------------------ */
export function makeJar(M, { label = 'CONFITURE', sub = '果酱', kind = 'candy', fillMat = M.icingPink, h = 0.21, r = 0.064 } = {}) {
  const g = new THREE.Group();
  const lidMat = M.lightWood;
  // contents
  if (kind === 'cookie') {
    const cookieMat = [M.croissantLight, M.pastry, M.crustLight];
    for (let ring = 0; ring < 3; ring++) {
      const n = ring === 2 ? 3 : 4;
      const rr = ring === 2 ? 0.02 : 0.032;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + ring * 0.7;
        const c = ball(0.026, cookieMat[(i + ring) % 3], 12, 9);
        c.scale.y = 0.8;
        c.position.set(Math.cos(a) * rr, 0.034 + ring * 0.046, Math.sin(a) * rr);
        g.add(c);
        for (let k = 0; k < 2; k++) {
          const chip = ball(0.005, M.chocolate, 5, 4);
          chip.position.set(c.position.x + (k ? 0.01 : -0.008), c.position.y + 0.02, c.position.z + (k ? -0.006 : 0.009));
          g.add(chip);
        }
      }
    }
  } else if (kind === 'candy') {
    const cols = [M.sprinklePink, M.sprinkleMint, M.sprinkleYellow, M.sprinkleWhite, M.lavender, M.sprinkleBlue];
    const rnd = (i) => {
      const x = Math.sin(i * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < 16; i++) {
      const c = ball(0.017, cols[i % cols.length], 10, 8);
      const a = rnd(i) * TAU;
      const rr = 0.012 + rnd(i + 3) * 0.032;
      c.position.set(Math.cos(a) * rr, 0.026 + rnd(i + 7) * (h * 0.56), Math.sin(a) * rr);
      c.scale.y = 0.85;
      g.add(c);
    }
  } else if (kind === 'macaron') {
    const cols = [M.icingPink, M.icingMatcha, M.icingLemon, M.lavender];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), cols[i]);
      m.position.set(Math.cos(a) * 0.02, 0.04 + (i % 2) * 0.05, Math.sin(a) * 0.02);
      m.rotation.set(0.25, a, 0.2);
      m.castShadow = true;
      g.add(m);
    }
  } else {
    const content = cyl(r * 0.88, r * 0.88, h * 0.72, fillMat, 24);
    content.position.y = 0.015 + (h * 0.72) / 2;
    content.castShadow = false;
    g.add(content);
  }

  const glassH = h;
  const glass = cyl(r, r, glassH, M.glassJar, 28, true);
  glass.position.y = glassH / 2 + 0.008;
  glass.castShadow = false;
  g.add(glass);

  const base = cyl(r * 1.01, r * 1.01, 0.012, M.glassJar, 28);
  base.position.y = 0.006;
  base.castShadow = false;
  g.add(base);

  const lid = cyl(r * 1.08, r * 1.05, 0.028, lidMat, 28);
  lid.position.y = glassH + 0.022;
  g.add(lid);
  const lidTop = cyl(r * 0.99, r * 1.06, 0.012, M.lightWood, 28);
  lidTop.position.y = glassH + 0.042;
  g.add(lidTop);
  const knob = ball(0.016, M.brass, 12, 10);
  knob.position.y = glassH + 0.062;
  g.add(knob);

  const labelTex = jarLabelTexture(label, sub);
  const lab = labelPlane(labelTex, r * 1.75, r * 1.4);
  lab.position.set(0, glassH * 0.52, r + 0.0015);
  g.add(lab);

  g.userData.height = glassH + 0.075;
  return g;
}

export function makeCanister(M, { mat = M.creamCeramic, band = M.deepRose, label = 'CAFÉ', sub = '咖啡豆', h = 0.2, r = 0.062 } = {}) {
  const g = new THREE.Group();
  const body = lathe([
    [0, 0], [r * 0.92, 0], [r, 0.012], [r, h - 0.02], [r * 0.94, h], [0, h],
  ], mat, 28);
  g.add(body);
  const lid = lathe([
    [0, h + 0.022], [r * 0.6, h + 0.022], [r * 1.03, h + 0.01], [r * 1.03, h + 0.002], [r * 0.96, h - 0.008], [0, h - 0.008],
  ], mat, 28);
  g.add(lid);
  const bandMesh = cyl(r * 1.005, r * 1.005, 0.02, band, 28, true);
  bandMesh.position.y = h * 0.72;
  g.add(bandMesh);
  const k = ball(0.015, mat, 12, 10);
  k.position.y = h + 0.034;
  g.add(k);
  const lab = labelPlane(jarLabelTexture(label, sub, '#fff9ee', '#8a654d'), r * 1.6, r * 1.3);
  lab.position.set(0, h * 0.44, r + 0.002);
  g.add(lab);
  g.userData.height = h + 0.05;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Baskets & crates                                                   */
/* ------------------------------------------------------------------ */
export function makeBasket(M, { rTop = 0.2, rBot = 0.14, h = 0.24, handles = true } = {}) {
  const g = new THREE.Group();
  const outerGeo = new THREE.CylinderGeometry(rTop, rBot, h, 32, 1, true);
  const outer = new THREE.Mesh(outerGeo, M.basket);
  outer.position.y = h / 2;
  outer.castShadow = true;
  outer.receiveShadow = true;
  g.add(outer);

  const innerMat = M.basketDark;
  const inner = new THREE.Mesh(outerGeo, new THREE.MeshStandardMaterial({
    color: 0x8a623d, roughness: 0.92, side: THREE.BackSide,
  }));
  inner.position.y = h / 2;
  inner.scale.setScalar(0.975);
  g.add(inner);

  const bottom = cyl(rBot * 0.96, rBot * 0.96, 0.018, M.basketDark, 24);
  bottom.position.y = 0.012;
  g.add(bottom);

  const rim = torus(rTop, 0.018, M.basketRim || M.wood, 10, 40);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = h;
  g.add(rim);
  const rim2 = torus(rTop * 0.96, 0.012, M.basketDark, 8, 36);
  rim2.rotation.x = Math.PI / 2;
  rim2.position.y = h - 0.028;
  g.add(rim2);

  const baseRing = torus(rBot, 0.012, M.wood, 8, 36);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.014;
  g.add(baseRing);

  if (handles) {
    for (const sx of [-1, 1]) {
      const handle = torus(rTop * 0.5, 0.015, M.wood, 8, 24, PI);
      handle.rotation.y = Math.PI / 2;
      handle.rotation.z = 0;
      handle.position.set(sx * (rTop + 0.008), h * 0.92, 0);
      // torus arc in XY plane: rotate so arc is vertical and loop sits on the side
      handle.rotation.set(0, Math.PI / 2, 0);
      g.add(handle);
    }
  }
  g.userData.height = h;
  return g;
}

/** Baguettes standing in a basket. */
export function makeBaguetteBasket(M, { rTop = 0.21, rBot = 0.15, h = 0.3, count = 5, lean = 0.15, wraps = false } = {}) {
  const g = new THREE.Group();
  const basket = makeBasket(M, { rTop, rBot, h });
  g.add(basket);
  const mats = [M.crust, M.croissant, M.crust];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + i * 0.4;
    const b = new THREE.Group();
    const len = 0.55 + (i % 3) * 0.05;
    const bag = makeBaguette(M, len, 0.045 + (i % 2) * 0.004);
    if (i % 2 === 1) bag.traverse((o) => { if (o.isMesh && o.material === M.crust) o.material = M.croissant; });
    b.add(bag);
    if (wraps) {
      const band = cyl(0.054, 0.054, 0.12, M.paper, 18, true);
      band.position.set(0.05, 0.045, 0);
      b.add(band);
    }
    // baguette is along local X; stand it up
    b.children.forEach((c) => { c.rotation.z = Math.PI / 2; });
    b.position.set(Math.cos(a) * rTop * 0.42, h * 0.2 + 0.03, Math.sin(a) * rTop * 0.42);
    b.rotation.z = Math.sin(a) * lean - 0.06;
    b.rotation.x = Math.cos(a) * -lean;
    b.rotation.y = -a;
    g.add(b);
  }
  // a round boule tucked at the front
  g.userData.height = h + 0.5;
  return g;
}

export function makeCrate(M, w = 0.55, h = 0.3, d = 0.42) {
  const g = new THREE.Group();
  const t = 0.026;
  const matA = M.woodWarm;
  const matB = M.lightWood;
  // bottom
  const bottom = rbox(w, t, d, 0.008, matA, 1);
  bottom.position.y = 0.05;
  g.add(bottom);
  // corner posts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = rbox(0.05, h, 0.05, 0.012, matA, 2);
      post.position.set(sx * (w / 2 - 0.03), h / 2, sz * (d / 2 - 0.03));
      g.add(post);
    }
  }
  // horizontal slats
  const slatH = 0.085;
  const ys = [0.105, 0.24];
  for (const y of ys) {
    for (const sz of [-1, 1]) {
      const sl = rbox(w - 0.02, slatH, t, 0.012, matB, 2);
      sl.position.set(0, y, sz * (d / 2 - 0.008));
      g.add(sl);
    }
    for (const sx of [-1, 1]) {
      const sl = rbox(t, slatH, d - 0.02, 0.012, matB, 2);
      sl.position.set(sx * (w / 2 - 0.008), y, 0);
      g.add(sl);
    }
  }
  // top rim
  for (const sz of [-1, 1]) {
    const sl = rbox(w, 0.036, 0.04, 0.01, matA, 2);
    sl.position.set(0, h - 0.02, sz * (d / 2 - 0.02));
    g.add(sl);
  }
  for (const sx of [-1, 1]) {
    const sl = rbox(0.04, 0.036, d, 0.01, matA, 2);
    sl.position.set(sx * (w / 2 - 0.02), h - 0.02, 0);
    g.add(sl);
  }
  g.userData.height = h;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Greens & flowers                                                   */
/* ------------------------------------------------------------------ */
function leafGeometry(len, width, bend = 0.3, seg = 10) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(width * 0.95, len * 0.12, width * 0.98, len * 0.72, 0, len);
  s.bezierCurveTo(-width * 0.98, len * 0.72, -width * 0.95, len * 0.12, 0, 0);
  const geo = new THREE.ShapeGeometry(s, seg);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const z = -bend * len * Math.pow(y / len, 2.2) + (x * x) / (width * width) * len * 0.1;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function makeLeafMesh(len, width, mat, bend = 0.3) {
  const m = new THREE.Mesh(leafGeometry(len, width, bend), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Flower head facing mostly up. */
export function makeFlowerHead(M, petalMat = M.petalPink, scale = 1) {
  const g = new THREE.Group();
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const p = ball(0.024 * scale, petalMat, 12, 8);
    p.scale.set(0.95, 0.32, 0.55);
    p.position.set(Math.cos(a) * 0.026 * scale, 0, Math.sin(a) * 0.026 * scale);
    p.rotation.y = -a;
    p.rotation.z = 0.35;
    g.add(p);
  }
  const c = ball(0.014 * scale, M.flowerCenter, 12, 8);
  c.position.y = 0.008 * scale;
  g.add(c);
  return g;
}

/** Vase with fresh flowers; height ~0.42. */
export function makeFlowerVase(M) {
  const g = new THREE.Group();
  const vase = lathe([
    [0.03, 0], [0.05, 0.008], [0.062, 0.055], [0.058, 0.115], [0.038, 0.168],
    [0.043, 0.198], [0.037, 0.205], [0.032, 0.2], [0.028, 0.14], [0, 0.12],
  ], M.pinkCeramic, 32);
  g.add(vase);
  const stripe = torus(0.06, 0.006, M.gold, 8, 32);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.y = 0.085;
  g.add(stripe);

  const stems = [
    { tip: [-0.085, 0.38, 0.01], mat: M.petalPink, s: 1.12 },
    { tip: [0.072, 0.415, -0.02], mat: M.petalCream, s: 1.02 },
    { tip: [0.012, 0.34, 0.085], mat: M.petalYellow, s: 0.95 },
    { tip: [0.035, 0.445, 0.02], mat: M.petalLavender, s: 0.9 },
    { tip: [-0.025, 0.335, -0.07], mat: M.petalPink, s: 0.82 },
  ];
  stems.forEach(({ tip, mat, s }) => {
    const start = [0, 0.195, 0];
    const mid = [tip[0] * 0.35, 0.275, tip[2] * 0.5 + 0.01];
    g.add(tube([start, mid, [tip[0] * 0.85, tip[1] - 0.045, tip[2] * 0.9], tip], 0.0045, M.stem, 16, 6));
    const head = makeFlowerHead(M, mat, s);
    head.position.set(tip[0], tip[1], tip[2]);
    head.rotation.z = -tip[0] * 1.4;
    head.rotation.x = tip[2] * 1.6;
    g.add(head);
  });
  // little leaves
  for (const [x, y, z, a, m] of [[-0.04, 0.26, 0.02, 2.2, M.leafLight], [0.04, 0.28, -0.015, -0.7, M.leaf]]) {
    const l = makeLeafMesh(0.11, 0.055, m, 0.35);
    l.position.set(x, y, z);
    l.rotation.set(-0.3, a, 0.6);
    g.add(l);
  }
  g.userData.height = 0.44;
  return g;
}

/** Small potted plant for window sills & shelves. */
export function makeSmallPot(M, kind = 'succulent', potMat = M.terracotta) {
  const g = new THREE.Group();
  const pot = lathe([
    [0.052, 0], [0.064, 0.008], [0.08, 0.1], [0.085, 0.125], [0.078, 0.13],
    [0.07, 0.118], [0.068, 0.1], [0, 0.1],
  ], potMat, 28);
  g.add(pot);
  const soil = cyl(0.066, 0.066, 0.012, M.soil, 20);
  soil.position.y = 0.105;
  g.add(soil);

  if (kind === 'succulent') {
    const mats = [M.leafOlive, M.leafLight, M.leaf];
    for (let ring = 0; ring < 3; ring++) {
      const n = [7, 5, 3][ring];
      const rad = [0.05, 0.032, 0.014][ring];
      const tilt = [1.0, 0.65, 0.25][ring];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + ring * 0.5;
        const l = ball(0.03, mats[(i + ring) % 3], 12, 8);
        l.scale.set(0.42, 0.5, 1.05);
        const r = rad;
        l.position.set(Math.cos(a) * r, 0.135 + ring * 0.018, Math.sin(a) * r);
        l.rotation.order = 'YXZ';
        l.rotation.y = -a - Math.PI / 2;
        l.rotation.x = -tilt;
        g.add(l);
      }
    }
  } else if (kind === 'herb') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      const h = 0.13 + (i % 3) * 0.035;
      const tip = [Math.cos(a) * 0.045, 0.12 + h, Math.sin(a) * 0.045];
      g.add(tube([[0, 0.1, 0], [Math.cos(a) * 0.02, 0.14 + h * 0.5, Math.sin(a) * 0.02], tip], 0.004, M.stem, 12, 5));
      for (let k = 0; k < 3; k++) {
        const leaf = makeLeafMesh(0.065, 0.034, k % 2 ? M.leafLight : M.leaf, 0.35);
        leaf.position.set(tip[0] + (k - 1) * 0.012, tip[1] - 0.03 - k * 0.012, tip[2]);
        leaf.rotation.order = 'YXZ';
        leaf.rotation.y = a + k * 2.1;
        leaf.rotation.x = -0.75 + k * 0.25;
        g.add(leaf);
      }
    }
  } else if (kind === 'flower') {
    for (const [a, h, mat, sc] of [[0.2, 0.2, M.petalPink, 0.85], [2.3, 0.25, M.petalCream, 0.8], [4.2, 0.17, M.petalLavender, 0.72]]) {
      const tip = [Math.cos(a) * 0.04, 0.11 + h, Math.sin(a) * 0.04];
      g.add(tube([[0, 0.1, 0], [Math.cos(a) * 0.018, 0.11 + h * 0.5, Math.sin(a) * 0.018], tip], 0.004, M.stem, 12, 5));
      const head = makeFlowerHead(M, mat, sc);
      head.position.set(tip[0], tip[1], tip[2]);
      head.rotation.z = -tip[0] * 2;
      g.add(head);
      const leaf = makeLeafMesh(0.08, 0.04, M.leafLight, 0.3);
      leaf.position.set(0.01, 0.16, 0.015);
      leaf.rotation.set(-0.5, a + 0.6, 0.4);
      g.add(leaf);
    }
  } else if (kind === 'cactus') {
    const body = ball(0.062, M.leaf, 18, 14);
    body.scale.set(0.85, 1.35, 0.85);
    body.position.y = 0.19;
    g.add(body);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4;
      const rib = ball(0.008, M.leafLight, 6, 5);
      rib.position.set(Math.cos(a) * 0.048, 0.13 + (i % 4) * 0.035, Math.sin(a) * 0.048);
      g.add(rib);
    }
    const flower = makeFlowerHead(M, M.petalPink, 0.55);
    flower.position.set(0.01, 0.275, 0);
    g.add(flower);
  }
  return g;
}

/** Trailing plant in a pot, vines hang below the pot origin. */
export function makeTrailingPlant(M, { potMat = M.mintCeramic, vineLen = 0.45, flowers = false } = {}) {
  const g = new THREE.Group();
  const pot = makeSmallPot(M, 'none', potMat);
  g.add(pot);
  // bush on top
  for (let i = 0; i < 9; i++) {
    const a = i * 2.2;
    const l = makeLeafMesh(0.085, 0.045, i % 2 ? M.leaf : M.leafLight, 0.4);
    l.position.set(Math.cos(a) * 0.02, 0.115, Math.sin(a) * 0.02);
    l.rotation.order = 'YXZ';
    l.rotation.y = -a - Math.PI / 2;
    l.rotation.x = -0.9 - (i % 3) * 0.2;
    g.add(l);
  }
  // vines
  for (const [a, len, side] of [[0.5, vineLen, 1], [2.2, vineLen * 0.85, -1], [4.1, vineLen * 0.7, 1]]) {
    const dx = Math.cos(a) * 0.085, dz = Math.sin(a) * 0.085;
    const pts = [
      [dx * 0.3, 0.14, dz * 0.3],
      [dx, 0.12, dz],
      [dx * 1.15, 0.1 - len * 0.35, dz * 1.15],
      [dx * 1.05 + 0.02 * side, 0.1 - len * 0.72, dz * 1.1],
      [dx * 1.1 - 0.015 * side, 0.12 - len, dz * 1.0],
    ];
    g.add(tube(pts, 0.005, M.stem, 24, 5));
    for (let k = 0; k < 5; k++) {
      const t = 0.3 + (k / 5) * 0.66;
      const y = 0.14 - len * Math.max(0, t - 0.2) * 1.15;
      const l = makeLeafMesh(0.07, 0.045, k % 2 ? M.leafLight : M.leaf, 0.45);
      l.position.set(dx * (1 + t * 0.1) + (k % 2 ? 0.025 : -0.025), Math.max(y, -len + 0.1) * 1.0 + 0.02, dz * 1.1);
      l.rotation.order = 'YXZ';
      l.rotation.y = a + (k % 2 ? 1.2 : -1.2);
      l.rotation.x = -1.1;
      g.add(l);
      if (flowers && k % 2 === 0) {
        const f = makeFlowerHead(M, M.petalPink, 0.45);
        f.position.copy(l.position).add(new THREE.Vector3(0.02, 0.02, 0.02));
        g.add(f);
      }
    }
  }
  return g;
}

/** Big monstera in a terracotta pot by the corner. */
export function makeMonstera(M) {
  const g = new THREE.Group();
  const saucer = cyl(0.23, 0.25, 0.03, M.terracottaDark, 32);
  saucer.position.y = 0.015;
  g.add(saucer);
  const pot = lathe([
    [0.185, 0.02], [0.21, 0.03], [0.255, 0.34], [0.275, 0.4], [0.288, 0.42],
    [0.272, 0.43], [0.25, 0.4], [0.238, 0.36],
  ], M.terracotta, 36);
  g.add(pot);
  const soil = cyl(0.235, 0.235, 0.03, M.soil, 28);
  soil.position.y = 0.372;
  g.add(soil);

  const leaves = [
    { a: 0.35, reach: 0.42, h: 0.95, len: 0.58, w: 0.4, mat: M.leaf },
    { a: 1.35, reach: 0.5, h: 0.72, len: 0.52, w: 0.36, mat: M.leafLight },
    { a: 2.3, reach: 0.36, h: 1.12, len: 0.6, w: 0.42, mat: M.leafDark },
    { a: 3.25, reach: 0.44, h: 0.84, len: 0.54, w: 0.37, mat: M.leaf },
    { a: 4.2, reach: 0.38, h: 0.62, len: 0.48, w: 0.34, mat: M.leafLight },
    { a: 5.15, reach: 0.46, h: 1.02, len: 0.56, w: 0.4, mat: M.leafDark },
    { a: 0.95, reach: 0.2, h: 1.34, len: 0.52, w: 0.36, mat: M.leafLight },
    { a: 3.85, reach: 0.18, h: 1.24, len: 0.5, w: 0.34, mat: M.leaf },
  ];
  leaves.forEach(({ a, reach, h, len, w, mat }, i) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    const p0 = [ca * 0.06, 0.38, sa * 0.06];
    const p1 = [ca * 0.12, 0.38 + h * 0.55, sa * 0.12];
    const p2 = [ca * reach * 0.82, 0.38 + h, sa * reach * 0.82];
    g.add(tube([p0, p1, p2], 0.013, M.stem, 18, 6));
    const leaf = makeLeafMesh(len, w, mat, 0.42);
    leaf.position.set(p2[0], p2[1], p2[2]);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = -a - Math.PI / 2;
    leaf.rotation.x = -0.5 - (i % 3) * 0.16;
    leaf.rotation.z = (i % 2 ? 1 : -1) * 0.18;
    g.add(leaf);
    // midrib
    const rib = cyl(0.006, 0.004, len * 0.8, M.leafDark, 5);
    rib.position.set(0, len * 0.42, -0.008);
    rib.castShadow = false;
    leaf.add(rib);
  });
  g.userData.height = 1.8;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Copper kettle & misc                                               */
/* ------------------------------------------------------------------ */
export function makeKettle(M) {
  const g = new THREE.Group();
  const body = ball(0.1, M.copper, 24, 16);
  body.scale.set(1, 0.85, 1);
  body.position.y = 0.095;
  g.add(body);
  const base = cyl(0.075, 0.085, 0.02, M.brassDark, 24);
  base.position.y = 0.014;
  g.add(base);
  const lid = lathe([[0, 0.185], [0.045, 0.182], [0.055, 0.172], [0.045, 0.165]], M.copper, 24);
  g.add(lid);
  const knob = ball(0.018, M.black, 12, 10);
  knob.position.y = 0.2;
  g.add(knob);
  const spout = tube([[0.08, 0.09, 0], [0.125, 0.1, 0], [0.155, 0.14, 0], [0.165, 0.185, 0]], 0.016, M.copper, 16, 8);
  g.add(spout);
  const handle = tube([[-0.085, 0.14, 0], [-0.1, 0.24, 0], [-0.03, 0.29, 0], [0.04, 0.26, 0], [0.075, 0.17, 0]], 0.01, M.black, 20, 6);
  g.add(handle);
  return g;
}

/** Stack of bowls/plates on the wall shelf. */
export function makePlateStack(M, n = 4, r = 0.11, rimMat = M.rose) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const p = makePlate(M, r, rimMat);
    p.position.y = i * 0.018;
    p.rotation.y = i * 0.3;
    g.add(p);
  }
  g.userData.top = n * 0.018 + 0.017;
  return g;
}

export function makeTeaTin(M, mat = M.mint) {
  const g = new THREE.Group();
  const body = rbox(0.14, 0.17, 0.1, 0.02, mat, 2);
  body.position.y = 0.085;
  g.add(body);
  const lid = rbox(0.146, 0.03, 0.106, 0.012, mat, 2);
  lid.position.y = 0.18;
  g.add(lid);
  const label = labelPlane(jarLabelTexture('THÉ', '红茶', '#fff7eb', '#7c5a43'), 0.1, 0.08);
  label.position.set(0, 0.085, 0.051);
  g.add(label);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Flour sack                                                         */
/* ------------------------------------------------------------------ */
export function makeFlourSack(M) {
  const g = new THREE.Group();
  const body = lathe([
    [0.02, 0], [0.2, 0.02], [0.24, 0.12], [0.23, 0.28], [0.18, 0.42], [0.1, 0.48],
    [0.085, 0.52], [0.11, 0.56], [0.14, 0.57], [0.1, 0.6], [0.04, 0.58], [0, 0.5],
  ], M.clothCream || M.cream, 28);
  body.scale.z = 0.72;
  g.add(body);
  // cloth folds near the neck
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const fold = ball(0.045, M.cream, 10, 8);
    fold.scale.set(0.7, 1.3, 0.5);
    fold.position.set(Math.cos(a) * 0.1, 0.5, Math.sin(a) * 0.1 * 0.72);
    g.add(fold);
  }
  const twine = torus(0.105, 0.011, M.wood, 8, 28);
  twine.rotation.x = PI / 2;
  twine.scale.z = 0.75;
  twine.position.y = 0.485;
  g.add(twine);
  const lab = labelPlane(sackTexture(), 0.3, 0.3);
  lab.position.set(0, 0.25, 0.173);
  lab.rotation.x = -0.05;
  g.add(lab);
  g.scale.setScalar(0.82);
  g.userData.height = 0.5;
  return g;
}

/* ------------------------------------------------------------------ */
/*  A-frame chalkboard                                                 */
/* ------------------------------------------------------------------ */
export function makeAFrame(M) {
  const g = new THREE.Group();
  const tex = aframeTexture();
  const mkPanel = (isFront, rotX, z) => {
    const panel = new THREE.Group();
    panel.position.set(0, 0.47, z);
    panel.rotation.x = rotX;
    const board = rbox(0.64, 0.95, 0.04, 0.014, M.walnut, 2);
    panel.add(board);
    const inner = rbox(0.575, 0.885, 0.046, 0.008, M.walnutDark, 1);
    panel.add(inner);
    const art = labelPlane(tex, 0.545, 0.855, { roughness: 0.92 });
    art.position.set(0, 0, 0.0245);
    panel.add(art);
    if (!isFront) {
      // back is painted with a simple heart & text
      const backArt = labelPlane(tex, 0.545, 0.855, { roughness: 0.92 });
      backArt.rotation.y = Math.PI;
      backArt.position.set(0, 0, -0.0245);
      panel.add(backArt);
    }
    return panel;
  };
  const front = mkPanel(true, -0.2, 0.094);
  const back = mkPanel(false, 0.2, -0.094);
  g.add(front, back);
  // top hinge
  const hinge = cyl(0.022, 0.022, 0.66, M.walnutDark, 16);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.94, 0);
  g.add(hinge);
  for (const sx of [-1, 1]) {
    const cap = ball(0.032, M.gold, 12, 10);
    cap.position.set(sx * 0.33, 0.94, 0);
    g.add(cap);
  }
  // feet
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const foot = rbox(0.07, 0.03, 0.06, 0.01, M.walnutDark, 2);
      foot.position.set(sx * 0.27, 0.014, sz * 0.172);
      g.add(foot);
    }
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Paper bag with baguettes (used on crate / counter)                 */
/* ------------------------------------------------------------------ */
export function makeWrappedBaguette(M, len = 0.6) {
  const g = new THREE.Group();
  const bag = new THREE.Group();
  const baguette = makeBaguette(M, len, 0.046);
  bag.add(baguette);
  // kraft paper sleeve around the lower half
  const sleeveLen = len * 0.42;
  const sleeveGeo = new THREE.CylinderGeometry(0.068, 0.06, sleeveLen, 20, 1, true);
  sleeveGeo.rotateZ(Math.PI / 2);
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: 0xcf9f6b, roughness: 0.94, side: THREE.DoubleSide,
  });
  const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeve.position.set(-len * 0.22, 0.046, 0);
  sleeve.castShadow = true;
  bag.add(sleeve);
  // paper band
  const band = cyl(0.054, 0.054, 0.05, M.rose, 20, true);
  band.rotation.z = Math.PI / 2;
  band.position.set(len * 0.01, 0.046, 0);
  bag.add(band);
  // a little twisted paper tip
  const tip = cyl(0.03, 0.058, 0.08, sleeveMat, 16, true);
  tip.rotation.z = -Math.PI / 2;
  tip.position.set(-len * 0.46, 0.046, 0);
  bag.add(tip);
  g.add(bag);
  return g;
}

/** Blue ribbon / label card for display case tags. */
export function makePriceTag(M, fr, zh, price) {
  const g = new THREE.Group();
  const card = rbox(0.27, 0.12, 0.012, 0.006, M.creamPaint, 1);
  g.add(card);
  const tex = priceTagTexture(fr, zh, price);
  const art = labelPlane(tex, 0.26, 0.112, { roughness: 0.85 });
  art.position.set(0, 0, 0.0068);
  g.add(art);
  const back = labelPlane(tex, 0.26, 0.112, { roughness: 0.85 });
  back.rotation.y = Math.PI;
  back.position.set(0, 0, -0.0068);
  g.add(back);
  g.rotation.x = -0.2;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Extra set-dressing pieces                                          */
/* ------------------------------------------------------------------ */

/** Hanging mug; origin at the hook on top, mug hangs below. */
export function makeHangingMug(M, mat = M.creamCeramic) {
  const g = new THREE.Group();
  const hook = torus(0.014, 0.0045, M.brass, 6, 14);
  hook.position.y = -0.012;
  g.add(hook);
  const wire = cyl(0.004, 0.004, 0.034, M.brass, 6);
  wire.position.y = -0.032;
  g.add(wire);
  const body = new THREE.Group();
  body.position.y = -0.125;
  const prof = [
    [0.042, 0], [0.047, 0.008], [0.05, 0.068], [0.054, 0.088], [0.051, 0.093],
    [0.046, 0.088], [0.042, 0.07], [0.036, 0.012], [0, 0.008],
  ];
  body.add(lathe(prof, mat, 24));
  const coffee = cyl(0.044, 0.044, 0.006, M.chocGloss, 18);
  coffee.position.y = 0.078;
  coffee.castShadow = false;
  body.add(coffee);
  const handle = torus(0.024, 0.007, mat, 8, 18, PI * 1.15);
  handle.rotation.z = -PI * 0.58;
  handle.position.set(0.052, 0.048, 0);
  body.add(handle);
  body.rotation.z = 0.05;
  g.add(body);
  return g;
}

/** Hanging copper pan; origin at hook. */
export function makeCopperPan(M, r = 0.105) {
  const g = new THREE.Group();
  const ring = torus(0.016, 0.005, M.brass, 6, 14);
  ring.position.y = -0.012;
  g.add(ring);
  const handle = rbox(0.032, 0.2, 0.016, 0.007, M.brassDark, 2);
  handle.position.y = -0.12;
  g.add(handle);
  const pan = new THREE.Group();
  pan.position.y = -0.3;
  const back = cyl(r, r * 0.95, 0.05, M.copper, 32);
  back.rotation.x = PI / 2;
  pan.add(back);
  const inner = cyl(r * 0.86, r * 0.8, 0.02, M.copper, 32);
  inner.rotation.x = PI / 2;
  inner.position.z = 0.022;
  pan.add(inner);
  const rim = torus(r, 0.008, M.brass, 8, 36);
  rim.position.z = 0.028;
  pan.add(rim);
  pan.rotation.x = 0.1;
  g.add(pan);
  return g;
}

/** Hanging whisk; origin at hook. */
export function makeWhisk(M) {
  const g = new THREE.Group();
  const ring = torus(0.015, 0.0045, M.brass, 6, 12);
  ring.position.y = -0.01;
  g.add(ring);
  const handle = cyl(0.016, 0.02, 0.13, M.lightWood, 12);
  handle.position.y = -0.085;
  g.add(handle);
  const ferrule = cyl(0.017, 0.017, 0.018, M.brass, 12);
  ferrule.position.y = -0.155;
  g.add(ferrule);
  for (let i = 0; i < 3; i++) {
    const wire = torus(0.052, 0.0035, M.steel, 6, 22, PI);
    wire.rotation.y = (i / 3) * PI;
    wire.rotation.z = PI;
    wire.scale.set(0.62, 1.25, 1);
    wire.position.y = -0.155;
    g.add(wire);
  }
  return g;
}

/** Hanging ladle; origin at hook. */
export function makeLadle(M) {
  const g = new THREE.Group();
  const ring = torus(0.015, 0.0045, M.brass, 6, 12);
  ring.position.y = -0.01;
  g.add(ring);
  const handle = cyl(0.011, 0.013, 0.26, M.steel, 12);
  handle.position.y = -0.14;
  g.add(handle);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 12, 0, TAU, PI / 2, PI / 2), M.steel);
  bowl.scale.y = 0.75;
  bowl.position.y = -0.27;
  bowl.castShadow = true;
  g.add(bowl);
  return g;
}

/** Little ceramic milk bowl. */
export function makeMilkBowl(M, mat = M.pinkCeramic) {
  const g = new THREE.Group();
  g.add(lathe([
    [0.032, 0], [0.06, 0.008], [0.088, 0.038], [0.096, 0.056], [0.09, 0.06],
    [0.08, 0.052], [0.052, 0.022], [0, 0.016],
  ], mat, 32));
  const milk = cyl(0.074, 0.066, 0.008, M.icingWhite, 28);
  milk.position.y = 0.044;
  milk.castShadow = false;
  g.add(milk);
  const band = torus(0.093, 0.005, M.gold, 6, 32);
  band.rotation.x = PI / 2;
  band.position.y = 0.052;
  g.add(band);
  return g;
}

/** Ball of yarn with a loose thread. */
export function makeYarnBall(M, mat = M.rose) {
  const g = new THREE.Group();
  const ballMesh = ball(0.055, mat, 20, 14);
  ballMesh.position.y = 0.055;
  g.add(ballMesh);
  for (let i = 0; i < 3; i++) {
    const wrap = torus(0.055, 0.007, mat === M.rose ? M.blushDeep : mat, 8, 24);
    wrap.position.y = 0.055;
    wrap.rotation.set(i * 1.1, i * 1.9, i * 0.7);
    g.add(wrap);
  }
  g.add(tube([[0.03, 0.02, 0.03], [0.1, 0.012, 0.06], [0.16, 0.008, 0.03], [0.2, 0.01, 0.08]], 0.006, mat, 18, 5));
  return g;
}

/** Painted metal watering can, garden green. */
export function makeWateringCan(M) {
  const g = new THREE.Group();
  const bodyMat = M.machineMint;
  const body = lathe([
    [0.095, 0], [0.13, 0.006], [0.135, 0.03], [0.115, 0.2], [0.118, 0.235],
    [0.108, 0.24], [0.1, 0.2], [0, 0.19],
  ], bodyMat, 28);
  g.add(body);
  const rim = torus(0.118, 0.01, M.brass, 8, 30);
  rim.rotation.x = PI / 2;
  rim.position.y = 0.236;
  g.add(rim);
  const water = cyl(0.102, 0.102, 0.006, M.glassShelf, 24);
  water.position.y = 0.2;
  water.castShadow = false;
  g.add(water);
  // spout
  g.add(tube([[0.1, 0.08, 0], [0.2, 0.11, 0], [0.3, 0.2, 0], [0.33, 0.25, 0]], 0.026, bodyMat, 18, 10));
  const rose = cyl(0.052, 0.036, 0.03, M.brass, 20);
  rose.rotation.z = -1.05;
  rose.position.set(0.345, 0.265, 0);
  g.add(rose);
  // handle
  const handle = tube([[-0.105, 0.2, 0], [-0.18, 0.31, 0], [-0.1, 0.39, 0], [0.02, 0.36, 0], [0.06, 0.25, 0]], 0.017, bodyMat, 20, 8);
  g.add(handle);
  return g;
}

/** Small three-leg wooden stool, seat at y=0.42. */
export function makeStool(M) {
  const g = new THREE.Group();
  const seat = cyl(0.215, 0.205, 0.05, M.woodWarm, 32);
  seat.position.y = 0.43;
  g.add(seat);
  const rim = torus(0.21, 0.016, M.wood, 8, 36);
  rim.rotation.x = PI / 2;
  rim.position.y = 0.407;
  g.add(rim);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    const leg = cyl(0.024, 0.018, 0.43, M.wood, 12);
    leg.position.set(Math.cos(a) * 0.17, 0.21, Math.sin(a) * 0.17);
    leg.rotation.z = -Math.cos(a) * 0.18;
    leg.rotation.x = Math.sin(a) * 0.18;
    g.add(leg);
  }
  const ring = torus(0.135, 0.014, M.wood, 8, 30);
  ring.rotation.x = PI / 2;
  ring.position.y = 0.14;
  g.add(ring);
  g.userData.top = 0.455;
  return g;
}

/** Two/three tier dessert stand; tiers top surfaces in userData.tiers. */
export function makeTieredStand(M) {
  const g = new THREE.Group();
  // base
  g.add(lathe([
    [0.115, 0], [0.125, 0.01], [0.1, 0.02], [0.045, 0.03], [0.02, 0.045], [0, 0.045],
  ], M.brass, 32));
  const rod = cyl(0.013, 0.013, 0.54, M.brass, 12);
  rod.position.y = 0.31;
  g.add(rod);
  const knob = ball(0.028, M.gold, 16, 12);
  knob.position.y = 0.585;
  g.add(knob);
  const specs = [
    { r: 0.225, y: 0.036, rim: M.rose },
    { r: 0.172, y: 0.245, rim: M.mint },
    { r: 0.122, y: 0.44, rim: M.gold },
  ];
  specs.forEach(({ r, y, rim }) => {
    const plate = makePlate(M, r, rim);
    plate.position.y = y;
    g.add(plate);
    const collar = cyl(0.022, 0.026, 0.022, M.brass, 14);
    collar.position.y = y - 0.01;
    g.add(collar);
  });
  g.userData.tiers = specs.map((s) => s.y + 0.017);
  g.userData.tierRadius = specs.map((s) => s.r);
  return g;
}

/** Slim flavoured syrup bottle with pump. */
export function makeSyrupBottle(M, colorMat = M.icingCaramel, label = 'VANILLE', sub = '香草糖浆') {
  const g = new THREE.Group();
  const glassMat = M.glassJar;
  const body = lathe([
    [0.036, 0], [0.042, 0.01], [0.044, 0.13], [0.036, 0.17], [0.018, 0.2], [0.017, 0.22], [0, 0.22],
  ], glassMat, 24);
  body.castShadow = false;
  g.add(body);
  const liquid = lathe([
    [0, 0.006], [0.034, 0.008], [0.038, 0.02], [0.04, 0.122], [0.034, 0.15], [0, 0.152],
  ], colorMat, 20);
  liquid.castShadow = false;
  g.add(liquid);
  const cap = cyl(0.02, 0.022, 0.025, M.brass, 16);
  cap.position.y = 0.232;
  g.add(cap);
  const pump = cyl(0.006, 0.006, 0.07, M.brass, 8);
  pump.position.y = 0.27;
  g.add(pump);
  const spout = tube([[0, 0.3, 0], [0.01, 0.315, 0], [0.05, 0.3, 0], [0.065, 0.285, 0]], 0.006, M.brass, 10, 6);
  g.add(spout);
  const lab = labelPlane(jarLabelTexture(label, sub, '#fff8ec', '#7a523c'), 0.068, 0.058);
  lab.position.set(0, 0.09, 0.045);
  g.add(lab);
  return g;
}

/** Little galvanized flower bucket with a posy. */
export function makeFlowerBucket(M) {
  const g = new THREE.Group();
  const bucket = lathe([
    [0.075, 0], [0.09, 0.006], [0.105, 0.17], [0.11, 0.175], [0.098, 0.17], [0.082, 0.02], [0, 0.015],
  ], M.steel, 28);
  g.add(bucket);
  const rim = torus(0.108, 0.008, M.steel, 8, 28);
  rim.rotation.x = PI / 2;
  rim.position.y = 0.174;
  g.add(rim);
  const handle = torus(0.105, 0.006, M.steel, 6, 24, PI);
  handle.position.y = 0.175;
  handle.rotation.z = 0.35;
  g.add(handle);
  const flowers = [
    [0.0, 0.34, 0.0, M.petalPink, 1.0],
    [-0.07, 0.3, 0.03, M.petalCream, 0.85],
    [0.065, 0.31, 0.02, M.petalYellow, 0.85],
    [0.02, 0.29, -0.07, M.petalLavender, 0.8],
    [-0.03, 0.27, 0.07, M.petalPink, 0.72],
  ];
  flowers.forEach(([x, y, z, mat, s]) => {
    g.add(tube([[0, 0.14, 0], [x * 0.5, y * 0.7, z * 0.5], [x, y, z]], 0.004, M.stem, 12, 5));
    const head = makeFlowerHead(M, mat, s);
    head.position.set(x, y, z);
    head.rotation.z = -x * 2.2;
    head.rotation.x = z * 2.2;
    g.add(head);
    const leaf = makeLeafMesh(0.09, 0.045, M.leafLight, 0.35);
    leaf.position.set(x * 0.5, y * 0.62, z * 0.5);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = x * 6 + 1;
    leaf.rotation.x = -0.75;
    g.add(leaf);
  });
  g.userData.height = 0.4;
  return g;
}

/** Small stack of cookbooks. */
export function makeBookStack(M, n = 3) {
  const g = new THREE.Group();
  const covers = [M.sageDeep, M.rose, M.butter, M.lavender];
  const sizes = [[0.22, 0.03, 0.16], [0.19, 0.026, 0.14], [0.2, 0.028, 0.15]];
  for (let i = 0; i < n; i++) {
    const [w, h, d] = sizes[i % sizes.length];
    const book = new THREE.Group();
    const cover = rbox(w, h, d, 0.008, covers[i % covers.length], 2);
    book.add(cover);
    const pages = rbox(w - 0.014, h * 0.72, d - 0.014, 0.006, M.paper, 1);
    pages.position.set(0, -0.004, 0.012);
    book.add(pages);
    book.position.set((i % 2 ? 0.012 : -0.008), h / 2 + i * 0.03, (i % 2 ? -0.008 : 0.006));
    book.rotation.y = (i % 2 ? 0.22 : -0.12) + i * 0.1;
    g.add(book);
  }
  g.userData.top = 0.11;
  return g;
}
