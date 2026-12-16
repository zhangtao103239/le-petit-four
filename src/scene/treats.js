import * as THREE from 'three';
import {
  TAU, rbox, cyl, ball, lathe, spiralTube, fluteGeo,
} from '../lib/utils.js';

/** Menu info used by the click toast. */
export const TREATS = {
  croissant: { name: '黄油可颂', fr: 'Croissant', price: '¥12', desc: '层层黄油酥皮，咬一口簌簌掉渣的幸福感。' },
  painChoc: { name: '巧克力酥', fr: 'Pain au chocolat', price: '¥14', desc: '酥皮里藏着两条黑巧，法式经典下午茶。' },
  cinnamon: { name: '焦糖肉桂卷', fr: 'Cinnamon Roll', price: '¥15', desc: '肉桂糖霜像初雪，暖暖的甜香。' },
  donut: { name: '粉色甜甜圈', fr: 'Donut', price: '¥10', desc: '糖霜加彩糖粒，一口回到小时候。' },
  cupcake: { name: '云朵纸杯蛋糕', fr: 'Cupcake', price: '¥16', desc: '奶油挤成小云朵，顶上坐着一颗樱桃。' },
  macaron: { name: '少女马卡龙', fr: 'Macaron', price: '¥8', desc: '外壳酥脆、内里软糯，今日限定莓果味。' },
  eclair: { name: '闪电泡芙', fr: 'Éclair', price: '¥18', desc: '巧克力镜面，优雅的长条形小甜心。' },
  tartLemon: { name: '柠檬挞', fr: 'Tarte au citron', price: '¥18', desc: '酸酸甜甜的太阳味，挞底酥得刚刚好。' },
  tartBerry: { name: '莓果挞', fr: 'Tarte aux fruits', price: '¥22', desc: '卡仕达上铺满蓝莓与草莓，维C满满。' },
  cakeStrawberry: { name: '草莓奶油蛋糕', fr: 'Fraisier', price: '¥28', desc: '松软蛋糕夹着整颗草莓，是今天的绝对主角。' },
  cakeChocolate: { name: '浓郁巧克力蛋糕', fr: 'Chocolat', price: '¥26', desc: '70% 可可，治愈一切不开心。' },
  brioche: { name: '布里欧修', fr: 'Brioche', price: '¥16', desc: '云朵般柔软，撕开沾咖啡绝配。' },
  cookie: { name: '黄油曲奇', fr: 'Cookie', price: '¥6', desc: '酥到掉渣的黄油香，配茶最好。' },
  boule: { name: '乡村圆面包', fr: 'Boule', price: '¥20', desc: '老面发酵，外壳脆、内里韧。' },
  cat: { name: '店长 Mochi', fr: 'Le Chat', price: '无价', desc: '一只负责睡觉和卖萌的橘白猫店长，请轻轻摸～' },
};

function tag(group, key, extra = {}) {
  group.userData.treat = { ...TREATS[key], ...extra };
  return group;
}

/* ------------------------------------------------------------------ */
/*  Croissant                                                          */
/* ------------------------------------------------------------------ */
export function makeCroissant(M, key = 'croissant') {
  const g = new THREE.Group();
  const R = 0.13;
  const zc = 0.13;
  const lobes = 7;
  const mats = [M.croissant, M.croissantDark, M.croissantLight, M.croissant];
  for (let i = 0; i < lobes; i++) {
    const t = i / (lobes - 1);
    const a = -1.02 + t * 2.04;
    const s = 0.075 * (0.5 + 0.5 * Math.pow(Math.sin(Math.PI * t), 0.6));
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mats[i % mats.length]);
    m.scale.set(s * 1.42, s * 0.92, s);
    m.position.set(Math.sin(a) * R, s * 0.62, zc - Math.cos(a) * R);
    m.rotation.y = -a;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  // flour dusting
  for (const [x, z] of [[-0.04, 0.055], [0.02, 0.03], [0.07, 0.075], [-0.09, 0.08], [0.0, 0.085]]) {
    const d = ball(0.008, M.crustLight, 8, 6);
    d.position.set(x, 0.083, z);
    g.add(d);
  }
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Baguette (not interactive on its own, used in baskets)             */
/* ------------------------------------------------------------------ */
export function makeBaguette(M, len = 0.62, radius = 0.05) {
  const g = new THREE.Group();
  const geo = new THREE.CapsuleGeometry(radius, len - radius * 2, 6, 14);
  const body = new THREE.Mesh(geo, M.crust);
  body.rotation.z = Math.PI / 2;
  body.position.y = radius;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  // topside scoring
  const slashMat = M.crustLight;
  for (let i = 0; i < 4; i++) {
    const x = -len * 0.3 + i * (len * 0.2);
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), slashMat);
    s.scale.set(0.011, 0.01, radius * 0.62);
    s.position.set(x, radius * 1.82, 0);
    s.rotation.y = 0.85;
    s.castShadow = false;
    g.add(s);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Pain au chocolat                                                   */
/* ------------------------------------------------------------------ */
export function makePainAuChocolat(M, key = 'painChoc') {
  const g = new THREE.Group();
  const body = rbox(0.19, 0.062, 0.095, 0.028, M.croissant, 3);
  body.position.y = 0.036;
  g.add(body);
  const top = rbox(0.172, 0.032, 0.082, 0.016, M.croissantLight, 2);
  top.position.y = 0.062;
  g.add(top);
  for (const sx of [-1, 1]) {
    const choc = rbox(0.016, 0.038, 0.052, 0.007, M.chocGloss, 2);
    choc.position.set(sx * 0.091, 0.036, 0);
    g.add(choc);
    const band = rbox(0.02, 0.012, 0.096, 0.005, M.crust, 2);
    band.position.set(sx * 0.04, 0.075, 0);
    g.add(band);
  }
  const midBand = rbox(0.016, 0.012, 0.096, 0.005, M.crust, 2);
  midBand.position.set(0, 0.079, 0);
  g.add(midBand);
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Cinnamon roll                                                      */
/* ------------------------------------------------------------------ */
export function makeCinnamonRoll(M, key = 'cinnamon') {
  const g = new THREE.Group();
  const base = cyl(0.082, 0.076, 0.042, M.croissant, 24);
  base.position.y = 0.023;
  g.add(base);
  g.add(spiralTube(1.85, 0.014, 0.07, 0.055, 0.024, M.croissant, 56));
  g.add(spiralTube(1.7, 0.018, 0.066, 0.077, 0.0065, M.icingWhite, 52));
  // icing droplets
  for (const [a, r] of [[0.4, 0.078], [2.3, 0.074], [4.2, 0.08], [5.4, 0.07]]) {
    const d = ball(0.011, M.icingWhite, 8, 6);
    d.position.set(Math.cos(a) * r, 0.082, Math.sin(a) * r);
    d.scale.y = 0.7;
    g.add(d);
  }
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Donut                                                              */
/* ------------------------------------------------------------------ */
export function makeDonut(M, icingMat = M.icingPink, key = 'donut') {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.031, 12, 28), M.croissant);
  dough.rotation.x = Math.PI / 2;
  dough.position.y = 0.034;
  dough.castShadow = true;
  dough.receiveShadow = true;
  g.add(dough);

  const icing = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.034, 12, 28), icingMat);
  icing.rotation.x = Math.PI / 2;
  icing.scale.set(1, 1, 0.62);
  icing.position.y = 0.047;
  icing.castShadow = true;
  icing.receiveShadow = true;
  g.add(icing);

  const sprMats = [M.sprinkleWhite, M.sprinkleYellow, M.sprinkleMint, M.sprinkleBlue, M.sprinklePink];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.3;
    const r = 0.062 + (i % 3) * 0.004;
    const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.011, 3, 6), sprMats[i % sprMats.length]);
    s.position.set(Math.cos(a) * r, 0.068, Math.sin(a) * r);
    s.rotation.set(Math.PI / 2 - 0.35, a, i * 0.7);
    s.castShadow = false;
    g.add(s);
  }
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Cupcake                                                            */
/* ------------------------------------------------------------------ */
export function makeCupcake(M, wrapperMat = M.machinePink, creamMat = M.cream, key = 'cupcake') {
  const g = new THREE.Group();
  const wrapperGeo = new THREE.CylinderGeometry(0.072, 0.045, 0.062, 28, 1, false);
  wrapperGeo.translate(0, 0.031, 0);
  fluteGeo(wrapperGeo, 14, 0.045);
  const wrapper = new THREE.Mesh(wrapperGeo, wrapperMat);
  wrapper.castShadow = true;
  wrapper.receiveShadow = true;
  g.add(wrapper);

  const dome = ball(0.068, M.sponge, 18, 12);
  dome.scale.set(1, 0.42, 1);
  dome.position.y = 0.066;
  g.add(dome);

  // piped cream swirl
  const puffs = [
    [0.06, 0.084, 0.0, 0.0],
    [0.051, 0.105, 0.006, 0.004],
    [0.041, 0.124, -0.004, 0.006],
    [0.03, 0.14, 0.003, -0.003],
    [0.019, 0.152, 0, 0],
  ];
  puffs.forEach(([r, y, ox, oz]) => {
    const p = ball(r, creamMat, 16, 12);
    p.position.set(ox, y, oz);
    p.scale.y = 0.85;
    g.add(p);
  });
  const cherry = ball(0.013, M.cherry, 12, 10);
  cherry.position.y = 0.162;
  g.add(cherry);
  const stem = cyl(0.0025, 0.0025, 0.024, M.stem, 6);
  stem.position.set(0.004, 0.182, 0);
  stem.rotation.z = -0.35;
  g.add(stem);

  // sprinkles on the cream
  const spr = [M.sprinklePink, M.sprinkleMint, M.sprinkleYellow, M.sprinkleWhite];
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + 0.5;
    const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.008, 3, 5), spr[i % spr.length]);
    s.position.set(Math.cos(a) * 0.036, 0.128, Math.sin(a) * 0.036);
    s.rotation.set(1.2, a, 0.4);
    s.castShadow = false;
    g.add(s);
  }
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Macaron                                                            */
/* ------------------------------------------------------------------ */
export function makeMacaron(M, shellMat, fillingMat = M.fillingCustard, key = 'macaron') {
  const g = new THREE.Group();
  const r = 0.05;
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, Math.PI / 2), shellMat);
  bottom.rotation.x = Math.PI;
  bottom.scale.y = 0.62;
  bottom.position.y = 0.03;
  bottom.castShadow = true;
  g.add(bottom);

  const footMat = shellMat;
  const footB = cyl(r * 0.985, r * 0.97, 0.007, footMat, 24);
  footB.position.y = 0.033;
  g.add(footB);

  const filling = cyl(r * 0.86, r * 0.86, 0.021, fillingMat, 24);
  filling.position.y = 0.047;
  g.add(filling);

  const footT = cyl(r * 0.985, r * 0.97, 0.007, footMat, 24);
  footT.position.y = 0.061;
  g.add(footT);

  const top = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, Math.PI / 2), shellMat);
  top.scale.y = 0.62;
  top.position.y = 0.065;
  top.castShadow = true;
  g.add(top);
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Éclair                                                             */
/* ------------------------------------------------------------------ */
export function makeEclair(M, glazeMat = M.icingChoc, key = 'eclair') {
  const g = new THREE.Group();
  const body = rbox(0.175, 0.056, 0.068, 0.027, M.pastry, 3);
  body.position.y = 0.033;
  g.add(body);
  const glaze = rbox(0.166, 0.026, 0.066, 0.012, glazeMat, 3);
  glaze.position.y = 0.058;
  g.add(glaze);
  // white drizzle
  for (const x of [-0.048, -0.012, 0.024, 0.056]) {
    const d = rbox(0.008, 0.005, 0.052, 0.002, M.icingWhite, 1);
    d.position.set(x, 0.0735, 0.002);
    d.rotation.y = 0.28;
    d.castShadow = false;
    g.add(d);
  }
  // gold pearl
  const pearl = ball(0.01, M.gold, 10, 8);
  pearl.position.set(0.05, 0.082, -0.008);
  g.add(pearl);
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Fruit tart                                                         */
/* ------------------------------------------------------------------ */
export function makeTart(M, kind = 'lemon', key = null) {
  const g = new THREE.Group();
  const crustGeo = new THREE.CylinderGeometry(0.08, 0.06, 0.038, 32, 1);
  crustGeo.translate(0, 0.019, 0);
  fluteGeo(crustGeo, 16, 0.028);
  const crust = new THREE.Mesh(crustGeo, M.pastry);
  crust.castShadow = true;
  crust.receiveShadow = true;
  g.add(crust);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.008, 8, 32), M.crustLight);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.036;
  rim.castShadow = true;
  g.add(rim);

  const fillMat = kind === 'lemon' ? M.icingLemon : kind === 'berry' ? M.fillingBerry : M.fillingCustard;
  const fill = cyl(0.066, 0.066, 0.018, fillMat, 28);
  fill.position.y = 0.044;
  g.add(fill);

  const leaf = (x, z, ry) => {
    const l = ball(0.017, M.leaf, 8, 6);
    l.scale.set(1, 0.28, 0.55);
    l.position.set(x, 0.058, z);
    l.rotation.y = ry;
    g.add(l);
  };

  if (kind === 'lemon') {
    for (const [x, z] of [[-0.022, -0.012], [0.024, -0.02], [0.0, 0.028]]) {
      const d = ball(0.016, M.icingWhite, 10, 8);
      d.position.set(x, 0.058, z);
      d.scale.y = 0.7;
      g.add(d);
      const zst = ball(0.005, M.icingLemon, 6, 5);
      zst.position.set(x + 0.006, 0.068, z);
      g.add(zst);
    }
    leaf(0.03, 0.022, 0.6);
  } else if (kind === 'berry') {
    const berries = [[-0.026, 0.01], [0.006, -0.02], [0.028, 0.016], [-0.002, 0.028], [-0.03, -0.026]];
    berries.forEach(([x, z], i) => {
      const b = ball(i === 1 ? 0.02 : 0.014, i === 1 ? M.strawberry : M.blueberry, 12, 9);
      b.position.set(x, 0.064, z);
      b.scale.y = i === 1 ? 1.15 : 0.95;
      g.add(b);
    });
    leaf(0.016, 0.004, 0.3);
    leaf(-0.014, 0.016, -0.6);
  } else {
    for (const [x, z] of [[-0.02, 0.01], [0.022, -0.014], [0.002, 0.026]]) {
      const b = ball(0.013, M.cherry, 10, 8);
      b.position.set(x, 0.062, z);
      g.add(b);
    }
    leaf(0.0, -0.01, 0.4);
  }
  return tag(g, key || (kind === 'lemon' ? 'tartLemon' : 'tartBerry'));
}

/* ------------------------------------------------------------------ */
/*  Whole cake                                                         */
/* ------------------------------------------------------------------ */
export function makeCake(M, kind = 'strawberry', key = null) {
  const g = new THREE.Group();
  const R = 0.145;
  const isChoc = kind === 'chocolate';
  const bodyMat = isChoc ? M.creamChoc : M.cream;
  const body = cyl(R, R, 0.084, bodyMat, 32);
  body.position.y = 0.042;
  g.add(body);
  // sponge layer band
  const band = cyl(R + 0.002, R + 0.002, 0.02, M.sponge, 32, true);
  band.position.y = 0.04;
  g.add(band);

  // decorative wrap
  if (isChoc) {
    // drips
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.2;
      const len = 0.028 + ((i * 7) % 4) * 0.01;
      const drip = ball(0.019, M.chocGloss, 10, 8);
      drip.scale.set(1, len / 0.016, 0.6);
      drip.position.set(Math.cos(a) * (R + 0.002), 0.086 - len * 0.35, Math.sin(a) * (R + 0.002));
      g.add(drip);
    }
    // top ring of cream rosettes
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3;
      const r = ball(0.026, M.cream, 12, 10);
      r.scale.y = 0.9;
      r.position.set(Math.cos(a) * 0.096, 0.095, Math.sin(a) * 0.096);
      g.add(r);
    }
    // chocolate shards
    for (const [x, z, ry, rz] of [[-0.035, 0.02, 0.3, 0.25], [0.04, -0.01, -0.4, -0.2], [0.0, 0.045, 0.1, 0.3]]) {
      const shard = rbox(0.012, 0.065, 0.035, 0.004, M.chocGloss, 1);
      shard.position.set(x, 0.126, z);
      shard.rotation.set(rz, ry, 0.15);
      g.add(shard);
    }
    const topper = ball(0.02, M.cherry, 12, 10);
    topper.position.set(0.0, 0.14, -0.005);
    g.add(topper);
    const stem = cyl(0.0028, 0.0028, 0.03, M.stem, 6);
    stem.position.set(0.006, 0.166, -0.005);
    stem.rotation.z = -0.3;
    g.add(stem);
  } else {
    // cream drips
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.15;
      const drip = ball(0.018, M.cream, 10, 8);
      drip.scale.set(1, 1.3, 0.62);
      drip.position.set(Math.cos(a) * (R + 0.002), 0.076, Math.sin(a) * (R + 0.002));
      g.add(drip);
    }
    // strawberry slices peeking on the side
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.5;
      const sl = ball(0.024, M.strawberry, 10, 8);
      sl.scale.set(1, 1.15, 0.35);
      sl.position.set(Math.cos(a) * (R + 0.001), 0.045, Math.sin(a) * (R + 0.001));
      sl.rotation.y = -a + Math.PI / 2;
      g.add(sl);
    }
    // piping on top
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.25;
      const r = ball(0.026, M.cream, 12, 10);
      r.scale.y = 0.9;
      r.position.set(Math.cos(a) * 0.1, 0.094, Math.sin(a) * 0.1);
      g.add(r);
    }
    // strawberries on top
    const berryPos = [[0, 0, 0.052, 0.045], [-0.062, -0.012, 0.032, 0.035], [0.064, 0.018, 0.032, 0.035], [-0.012, 0.066, 0.03, 0.033], [0.022, -0.068, 0.03, 0.033]];
    berryPos.forEach(([x, z, h, rad]) => {
      const b = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 14), M.strawberry);
      b.rotation.x = Math.PI;
      b.position.set(x, 0.098 + h / 2, z);
      b.castShadow = true;
      g.add(b);
      const cap = ball(0.018, M.leaf, 8, 6);
      cap.scale.set(1, 0.3, 1);
      cap.position.set(x, 0.1 + h, z);
      g.add(cap);
    });
    // tiny sugar pearls
    for (let i = 0; i < 7; i++) {
      const a = i * 1.7;
      const p = ball(0.005, M.icingWhite, 6, 5);
      p.position.set(Math.cos(a) * 0.058, 0.107, Math.sin(a) * 0.058);
      g.add(p);
    }
  }
  return tag(g, key || (isChoc ? 'cakeChocolate' : 'cakeStrawberry'));
}

/* ------------------------------------------------------------------ */
/*  Brioche                                                            */
/* ------------------------------------------------------------------ */
export function makeBrioche(M, key = 'brioche') {
  const g = new THREE.Group();
  const baseGeo = new THREE.LatheGeometry(
    [[0.05, 0], [0.07, 0.014], [0.082, 0.048], [0.075, 0.074], [0.054, 0.09], [0.03, 0.095]].map(([r, y]) => new THREE.Vector2(r, y)),
    36
  );
  fluteGeo(baseGeo, 10, 0.045);
  const base = new THREE.Mesh(baseGeo, M.pastry);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  const top = ball(0.038, M.croissantLight, 16, 12);
  top.position.y = 0.108;
  top.scale.y = 0.92;
  g.add(top);
  const sugar = ball(0.006, M.icingWhite, 6, 5);
  sugar.position.set(0.012, 0.143, 0.008);
  g.add(sugar);
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Cookies                                                            */
/* ------------------------------------------------------------------ */
export function makeCookie(M, key = 'cookie') {
  const g = new THREE.Group();
  const c1 = ball(0.046, M.croissantLight, 16, 12);
  c1.scale.set(1, 0.3, 1);
  c1.position.y = 0.016;
  g.add(c1);
  const c2 = ball(0.043, M.pastry, 16, 12);
  c2.scale.set(1, 0.28, 1);
  c2.position.set(0.008, 0.043, -0.006);
  c2.rotation.y = 0.4;
  g.add(c2);
  for (const [x, z] of [[-0.016, 0.012], [0.02, 0.01], [0.0, -0.02], [0.027, -0.01], [-0.024, -0.012]]) {
    const chip = ball(0.0075, M.chocolate, 8, 6);
    chip.position.set(x, 0.056, z);
    chip.scale.y = 0.7;
    g.add(chip);
  }
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Country boule                                                      */
/* ------------------------------------------------------------------ */
export function makeBoule(M, key = 'boule') {
  const g = new THREE.Group();
  const body = ball(0.125, M.crust, 24, 16);
  body.scale.set(1, 0.66, 1);
  body.position.y = 0.082;
  g.add(body);
  // flour cap
  const cap = ball(0.105, M.crustLight, 20, 12);
  cap.scale.set(1, 0.35, 1);
  cap.position.y = 0.135;
  g.add(cap);
  // scoring
  for (const [ry, tilt] of [[0.6, 0.1], [-0.65, -0.1]]) {
    const cut = rbox(0.16, 0.01, 0.02, 0.005, M.crustLight, 2);
    cut.position.set(0, 0.158, 0);
    cut.rotation.set(tilt, ry, 0);
    g.add(cut);
  }
  for (const [x, z] of [[-0.04, 0.03], [0.03, -0.04], [0.05, 0.04]]) {
    const f = ball(0.008, M.icingWhite, 6, 5);
    f.position.set(x, 0.166, z);
    f.scale.y = 0.5;
    g.add(f);
  }
  return tag(g, key);
}

/* ------------------------------------------------------------------ */
/*  Loaf (rack decoration)                                             */
/* ------------------------------------------------------------------ */
export function makeLoaf(M) {
  const g = new THREE.Group();
  const body = rbox(0.24, 0.125, 0.14, 0.055, M.crust, 3);
  body.position.y = 0.065;
  g.add(body);
  for (const x of [-0.068, 0, 0.068]) {
    const cut = rbox(0.022, 0.012, 0.1, 0.005, M.crustLight, 2);
    cut.position.set(x, 0.124, 0);
    cut.rotation.y = 0.5;
    g.add(cut);
  }
  return g;
}
