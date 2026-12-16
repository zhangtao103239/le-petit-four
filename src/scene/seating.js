import * as THREE from 'three';
import {
  TAU, PI, rbox, box, cyl, ball, lathe, tube, torus, fluteGeo,
} from '../lib/utils.js';
import {
  makePlate, makeCup, makeFlowerVase, makeSmallPot, makeMonstera, makeFlourSack,
  makeBasket, makeBaguetteBasket, makeWrappedBaguette, makeAFrame, labelPlane,
  makeFlowerHead, makeFlowerBucket, makeMilkBowl, makeYarnBall, makeWateringCan,
  makeStool,
} from './props.js';
import { makeCroissant, makeBaguette, TREATS } from './treats.js';
import { jarLabelTexture, priceTagTexture } from '../lib/textures.js';

/* ------------------------------------------------------------------ */
/*  Round marble bistro table                                          */
/* ------------------------------------------------------------------ */
function buildTable(M, refs) {
  const g = new THREE.Group();
  g.position.set(-2.5, 0, 1.3);

  // cast-iron pedestal
  const baseProfile = [
    [0.24, 0], [0.255, 0.018], [0.215, 0.036], [0.11, 0.055], [0.07, 0.09],
    [0.048, 0.2], [0.038, 0.45], [0.048, 0.62], [0.1, 0.675], [0.15, 0.7], [0.15, 0.72], [0, 0.72],
  ];
  g.add(lathe(baseProfile, M.charcoal, 36));
  const ring = torus(0.25, 0.02, M.gold, 8, 40);
  ring.rotation.x = PI / 2;
  ring.position.y = 0.024;
  g.add(ring);
  const collar = torus(0.062, 0.022, M.gold, 8, 30);
  collar.rotation.x = PI / 2;
  collar.position.y = 0.56;
  g.add(collar);

  // marble top
  const top = cyl(0.46, 0.46, 0.052, M.marble, 48);
  top.position.y = 0.745;
  g.add(top);
  const edge = torus(0.456, 0.014, M.gold, 10, 60);
  edge.rotation.x = PI / 2;
  edge.position.y = 0.75;
  g.add(edge);
  const underside = cyl(0.44, 0.4, 0.025, M.charcoal, 40);
  underside.position.y = 0.708;
  g.add(underside);
  const TOP = 0.771;

  // croissant plate
  const plate = makePlate(M, 0.185, M.rose);
  plate.position.set(-0.02, TOP, -0.07);
  g.add(plate);
  const croissant = makeCroissant(M);
  croissant.scale.setScalar(1.04);
  croissant.position.set(-0.04, TOP + plate.userData.top, -0.06);
  croissant.rotation.y = 0.7;
  g.add(croissant);

  // cups
  const cupA = makeCup(M, { mat: M.creamCeramic, saucer: true });
  cupA.position.set(0.24, TOP, 0.17);
  cupA.rotation.y = -0.7;
  g.add(cupA);
  const cupB = makeCup(M, { mat: M.pinkCeramic, saucer: true });
  cupB.position.set(-0.23, TOP, -0.22);
  cupB.rotation.y = 2.4;
  g.add(cupB);

  // vase
  const vase = makeFlowerVase(M);
  vase.scale.setScalar(0.92);
  vase.position.set(-0.27, TOP, 0.13);
  g.add(vase);

  // little standing menu card
  const card = new THREE.Group();
  const cardBack = rbox(0.13, 0.17, 0.008, 0.004, M.creamPaint, 1);
  card.add(cardBack);
  const cardArt = labelPlane(jarLabelTexture('MENU', '今日甜点', '#fff8ec', '#8a6247'), 0.12, 0.16);
  cardArt.position.z = 0.005;
  card.add(cardArt);
  card.position.set(0.13, TOP + 0.082, -0.26);
  card.rotation.set(-0.22, 0.55, 0);
  g.add(card);
  // folded napkin + spoon
  const nap = rbox(0.11, 0.008, 0.16, 0.004, M.napkin, 1);
  nap.position.set(0.35, TOP + 0.004, -0.02);
  nap.rotation.y = 0.3;
  g.add(nap);
  const spoon = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.09, 4, 6), M.steel);
  spoon.rotation.x = PI / 2;
  spoon.rotation.z = 0.3;
  spoon.position.set(0.35, TOP + 0.015, -0.02);
  spoon.castShadow = true;
  g.add(spoon);

  refs.tableCups = [cupA, cupB];
  refs.tableGroup = g;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Bentwood bistro chair                                              */
/* ------------------------------------------------------------------ */
function buildChair(M, cushionMat = M.velvet) {
  const g = new THREE.Group();
  const wood = M.walnut;
  // legs
  const legPos = [[-0.155, 0.15, 'front'], [0.155, 0.15, 'front'], [-0.155, -0.145, 'back'], [0.155, -0.145, 'back']];
  legPos.forEach(([x, z]) => {
    const leg = cyl(0.02, 0.014, 0.47, wood, 12);
    leg.position.set(x * 1.06, 0.235, z * 1.06);
    leg.rotation.z = -x * 0.2;
    leg.rotation.x = z * 0.2;
    g.add(leg);
  });
  // stretcher ring
  const ring = torus(0.157, 0.011, wood, 8, 32);
  ring.rotation.x = PI / 2;
  ring.position.y = 0.2;
  ring.scale.set(1.02, 1.0, 0.98);
  g.add(ring);

  // seat
  const seatWood = cyl(0.205, 0.195, 0.028, wood, 32);
  seatWood.position.y = 0.465;
  g.add(seatWood);
  const cushion = ball(0.196, cushionMat, 26, 14);
  cushion.scale.set(1, 0.32, 1);
  cushion.position.y = 0.49;
  g.add(cushion);
  const piping = torus(0.192, 0.009, M.gold, 6, 40);
  piping.rotation.x = PI / 2;
  piping.position.y = 0.48;
  g.add(piping);
  const button = ball(0.018, M.gold, 10, 8);
  button.position.y = 0.548;
  button.scale.y = 0.5;
  g.add(button);

  // backrest
  const back = new THREE.Group();
  back.position.set(0, 0.675, -0.15);
  back.rotation.x = -0.14;
  const hoop = torus(0.19, 0.017, wood, 10, 36, PI);
  back.add(hoop);
  // small decorative inner arc
  const innerArc = torus(0.13, 0.009, wood, 8, 28, PI);
  innerArc.position.y = 0.02;
  back.add(innerArc);
  g.add(back);

  // spindles from seat to hoop
  const spindles = [
    { x: -0.19, yTop: 0.675 + 0.0 * 0.98, zTop: -0.15 - 0.0 },
    { x: -0.095, yTop: 0.675 + Math.sqrt(0.19 * 0.19 - 0.095 * 0.095) * 0.98, zTop: -0.172 },
    { x: 0.0, yTop: 0.675 + 0.19 * 0.98, zTop: -0.178 },
    { x: 0.095, yTop: 0.675 + Math.sqrt(0.19 * 0.19 - 0.095 * 0.095) * 0.98, zTop: -0.172 },
    { x: 0.19, yTop: 0.675, zTop: -0.15 },
  ];
  spindles.forEach(({ x, yTop, zTop }) => {
    const y0 = 0.48, z0 = -0.13;
    const len = Math.hypot(yTop - y0, zTop - z0);
    const sp = cyl(0.012, 0.014, len, wood, 10);
    sp.position.set(x, (y0 + yTop) / 2, (z0 + zTop) / 2);
    sp.rotation.x = Math.atan2(zTop - z0, yTop - y0);
    g.add(sp);
  });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Sleeping cat                                                       */
/* ------------------------------------------------------------------ */
function buildCat(M, refs) {
  const root = new THREE.Group();
  root.position.set(-0.95, 0.21, 2.17);
  root.rotation.y = 0.32;
  root.scale.setScalar(1.12);

  const body = new THREE.Group();
  root.add(body);

  const torso = ball(0.225, M.furCream, 26, 18);
  torso.scale.set(0.96, 0.56, 0.86);
  torso.position.set(-0.02, 0.145, -0.04);
  body.add(torso);

  // orange patches on the back
  const patch1 = ball(0.13, M.furOrange, 20, 12);
  patch1.scale.set(1.05, 0.22, 1.12);
  patch1.position.set(0.03, 0.252, -0.075);
  patch1.rotation.y = 0.3;
  body.add(patch1);
  const patch2 = ball(0.085, M.furOrange, 16, 10);
  patch2.scale.set(1.0, 0.22, 1.1);
  patch2.position.set(-0.13, 0.235, 0.02);
  patch2.rotation.y = -0.4;
  body.add(patch2);
  const patch3 = ball(0.07, M.furWhite, 14, 10);
  patch3.scale.set(1.0, 0.2, 1.1);
  patch3.position.set(0.08, 0.24, 0.09);
  body.add(patch3);
  // tabby stripes
  for (const [x, z, ry] of [[-0.02, -0.14, 0.1], [0.05, -0.07, 0.45], [-0.09, -0.06, -0.4]]) {
    const stripe = ball(0.05, M.furOrange, 12, 8);
    stripe.scale.set(0.36, 0.2, 1.0);
    stripe.position.set(x + 0.02, 0.262, z - 0.02);
    stripe.rotation.y = ry;
    body.add(stripe);
  }

  // head
  const head = new THREE.Group();
  head.position.set(0.1, 0.225, 0.135);
  body.add(head);
  const skull = ball(0.125, M.furCream, 26, 18);
  skull.scale.set(1.06, 0.95, 0.98);
  head.add(skull);
  const crown = ball(0.078, M.furOrange, 18, 12);
  crown.scale.set(1.22, 0.55, 1.0);
  crown.position.set(-0.032, 0.086, -0.012);
  head.add(crown);
  const crownStripe = ball(0.04, M.furOrange, 12, 8);
  crownStripe.scale.set(0.4, 0.3, 0.9);
  crownStripe.position.set(0.012, 0.12, 0.0);
  head.add(crownStripe);

  // ears
  const makeEar = (sx) => {
    const ear = new THREE.Group();
    ear.position.set(sx * 0.076, 0.088, -0.005);
    ear.rotation.z = -sx * 0.3;
    const outerEar = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.085, 12), sx < 0 ? M.furOrange : M.furOrange);
    outerEar.position.y = 0.036;
    outerEar.castShadow = true;
    ear.add(outerEar);
    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.055, 10), M.catPink);
    innerEar.position.set(0, 0.03, 0.012);
    ear.add(innerEar);
    head.add(ear);
    return ear;
  };
  const earL = makeEar(-1);
  const earR = makeEar(1);

  // muzzle / cheeks
  for (const sx of [-1, 1]) {
    const cheek = ball(0.05, M.furWhite, 16, 12);
    cheek.scale.set(1.0, 0.8, 0.68);
    cheek.position.set(sx * 0.033, -0.036, 0.1);
    head.add(cheek);
    // whiskers
    for (let k = 0; k < 2; k++) {
      const w = cyl(0.0022, 0.0012, 0.075, M.furWhite, 5);
      w.position.set(sx * 0.085, -0.028 - k * 0.012, 0.085);
      w.rotation.z = PI / 2 + sx * (k === 0 ? 0.12 : -0.08);
      w.rotation.y = sx * 0.35;
      w.castShadow = false;
      head.add(w);
    }
  }
  const nose = ball(0.014, M.catPink, 10, 8);
  nose.scale.set(1.25, 0.8, 0.7);
  nose.position.set(0, -0.014, 0.134);
  head.add(nose);
  const mouth = torus(0.014, 0.003, M.furDark, 5, 12, PI);
  mouth.rotation.z = PI;
  mouth.position.set(0, -0.036, 0.128);
  head.add(mouth);

  // closed happy eyes
  for (const sx of [-1, 1]) {
    const eye = torus(0.026, 0.006, M.catDark, 6, 14, PI);
    eye.position.set(sx * 0.05, 0.024, 0.117);
    eye.rotation.x = -0.12;
    eye.castShadow = false;
    head.add(eye);
  }
  // blush cheeks
  for (const sx of [-1, 1]) {
    const blush = ball(0.022, M.catPink, 10, 8);
    blush.scale.set(1.2, 0.7, 0.25);
    blush.position.set(sx * 0.083, -0.01, 0.092);
    blush.castShadow = false;
    head.add(blush);
  }

  // front paws
  for (const [x, z, mat, ry] of [[0.06, 0.14, M.furWhite, -0.1], [0.17, 0.125, M.furOrange, 0.15]]) {
    const paw = ball(0.058, mat, 16, 12);
    paw.scale.set(0.95, 0.6, 1.35);
    paw.position.set(x, 0.05, z);
    paw.rotation.y = ry;
    body.add(paw);
    for (let k = -1; k <= 1; k++) {
      const toe = ball(0.008, M.catPink, 6, 5);
      toe.scale.set(0.7, 0.6, 1);
      toe.position.set(x + k * 0.02, 0.048, z + 0.078);
      toe.castShadow = false;
      body.add(toe);
    }
  }

  // tail wrapped around the front (smooth overlapping segments)
  const tail = new THREE.Group();
  tail.position.set(-0.2, 0.07, 0.0);
  body.add(tail);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(-0.1, 0.005, 0.05),
    new THREE.Vector3(-0.16, 0.01, 0.125),
    new THREE.Vector3(-0.15, 0.012, 0.2),
    new THREE.Vector3(-0.075, 0.012, 0.255),
    new THREE.Vector3(0.02, 0.012, 0.268),
    new THREE.Vector3(0.105, 0.012, 0.238),
    new THREE.Vector3(0.168, 0.012, 0.188),
  ]);
  const TAIL_N = 16;
  for (let i = 0; i < TAIL_N; i++) {
    const t = i / (TAIL_N - 1);
    const pp = tailCurve.getPoint(t);
    const seg = ball(0.044 - 0.014 * t, t > 0.68 ? M.furCream : M.furOrange, 12, 10);
    seg.position.copy(pp);
    tail.add(seg);
  }

  root.userData.treat = { ...TREATS.cat };
  root.userData.catRig = { root, head, body, tail, earL, earR };
  refs.cat = root.userData.catRig;
  return root;
}

function buildCushion(M) {
  const g = new THREE.Group();
  const pouf = ball(0.36, M.velvet, 32, 20);
  pouf.scale.set(1, 0.33, 1);
  pouf.position.y = 0.118;
  g.add(pouf);
  const piping = torus(0.325, 0.018, M.gold, 8, 48);
  piping.rotation.x = PI / 2;
  piping.position.y = 0.118;
  g.add(piping);
  // tufted top ring & center button
  const button = ball(0.035, M.gold, 14, 10);
  button.scale.y = 0.5;
  button.position.y = 0.236;
  g.add(button);
  const crease = torus(0.16, 0.007, M.blushDeep, 6, 36);
  crease.rotation.x = PI / 2;
  crease.position.y = 0.232;
  g.add(crease);
  g.position.set(-0.93, 0, 2.18);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Braided rug & gingham runner                                       */
/* ------------------------------------------------------------------ */
function buildRug(M) {
  const g = new THREE.Group();
  const base = cyl(1.3, 1.3, 0.016, M.basketDark, 72);
  base.position.y = 0.008;
  base.castShadow = false;
  base.receiveShadow = true;
  g.add(base);
  const top = new THREE.Mesh(new THREE.CircleGeometry(1.285, 72), M.rug);
  top.rotation.x = -PI / 2;
  top.position.y = 0.0175;
  top.receiveShadow = true;
  g.add(top);
  g.position.set(-1.82, 0, 1.9);
  return g;
}

function buildRunner(M) {
  const g = new THREE.Group();
  const mat = rbox(2.92, 0.014, 0.62, 0.006, M.gingham, 1);
  mat.position.y = 0.009;
  mat.castShadow = false;
  mat.receiveShadow = true;
  g.add(mat);
  for (const sx of [-1, 1]) {
    const trim = rbox(0.045, 0.016, 0.64, 0.006, M.cream, 1);
    trim.position.set(sx * 1.46, 0.0095, 0);
    trim.castShadow = false;
    g.add(trim);
    for (let i = 0; i < 13; i++) {
      const tassel = cyl(0.0055, 0.008, 0.055, M.cream, 5);
      tassel.rotation.z = PI / 2;
      tassel.position.set(sx * 1.515, 0.007, -0.26 + i * (0.52 / 12));
      tassel.castShadow = false;
      g.add(tassel);
    }
  }
  g.position.set(1.45, 0, 0.1);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Bakery handcart                                                    */
/* ------------------------------------------------------------------ */
function buildCart(M) {
  const g = new THREE.Group();
  // big wooden wheels
  for (const sz of [-1, 1]) {
    const wheel = new THREE.Group();
    wheel.position.set(0.34, 0.32, sz * 0.37);
    wheel.add(torus(0.285, 0.042, M.walnutDark, 12, 40));
    wheel.add(torus(0.325, 0.012, M.steel, 8, 40));
    wheel.add(torus(0.232, 0.02, M.brass, 10, 36));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const spoke = cyl(0.012, 0.012, 0.24, M.woodWarm, 8);
      spoke.position.set(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0);
      spoke.rotation.z = a - PI / 2;
      wheel.add(spoke);
    }
    const hub = cyl(0.045, 0.045, 0.085, M.brassDark, 16);
    hub.rotation.x = PI / 2;
    wheel.add(hub);
    const hubCap = ball(0.032, M.brass, 12, 10);
    hubCap.position.z = sz * 0.05;
    wheel.add(hubCap);
    g.add(wheel);
  }
  const axle = cyl(0.022, 0.022, 0.82, M.walnutDark, 12);
  axle.rotation.x = PI / 2;
  axle.position.set(0.34, 0.32, 0);
  g.add(axle);

  // slatted bed
  const bedTop = 0.668;
  for (const z of [-0.216, -0.108, 0, 0.108, 0.216]) {
    const slat = rbox(1.02, 0.028, 0.092, 0.008, M.lightWood, 2);
    slat.position.set(0, 0.653, z);
    g.add(slat);
  }
  for (const sz of [-1, 1]) {
    const rail = rbox(1.1, 0.08, 0.055, 0.016, M.walnut, 2);
    rail.position.set(0, 0.63, sz * 0.292);
    g.add(rail);
    const side = rbox(1.0, 0.105, 0.036, 0.012, M.woodWarm, 2);
    side.position.set(0, 0.725, sz * 0.292);
    g.add(side);
    for (const sx of [-0.48, 0.48]) {
      const post = rbox(0.055, 0.2, 0.055, 0.014, M.walnut, 2);
      post.position.set(sx, 0.69, sz * 0.292);
      g.add(post);
    }
  }
  for (const sx of [-1, 1]) {
    const end = rbox(0.055, 0.08, 0.62, 0.016, M.walnut, 2);
    end.position.set(sx * 0.52, 0.63, 0);
    g.add(end);
  }
  // front legs
  for (const sz of [-1, 1]) {
    const leg = cyl(0.026, 0.02, 0.62, M.wood, 12);
    leg.position.set(-0.42, 0.31, sz * 0.25);
    leg.rotation.x = sz * 0.06;
    g.add(leg);
    const foot = ball(0.028, M.brassDark, 10, 8);
    foot.position.set(-0.42, 0.022, sz * 0.268);
    g.add(foot);
  }
  // pull handles
  for (const sz of [-1, 1]) {
    g.add(tube([[-0.5, 0.68, sz * 0.29], [-0.72, 0.79, sz * 0.29], [-0.9, 0.875, sz * 0.29], [-1.02, 0.92, sz * 0.29]], 0.021, M.woodWarm, 18, 8));
    const grip = cyl(0.029, 0.029, 0.17, M.walnutDark, 12);
    grip.position.set(-0.96, 0.9, sz * 0.29);
    grip.rotation.z = 1.14;
    g.add(grip);
    const cap = ball(0.032, M.brassDark, 10, 8);
    cap.position.set(-1.055, 0.95, sz * 0.29);
    g.add(cap);
  }

  // load: basket of baguettes
  const basket = makeBaguetteBasket(M, { rTop: 0.17, rBot: 0.12, h: 0.2, count: 4, lean: 0.1 });
  basket.scale.setScalar(0.84);
  basket.position.set(-0.14, bedTop, 0.0);
  basket.rotation.y = 0.55;
  g.add(basket);

  // tray of croissants
  const tray = rbox(0.43, 0.026, 0.4, 0.01, M.paleWood, 2);
  tray.position.set(0.27, bedTop + 0.013, 0.01);
  g.add(tray);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.32), M.parchment);
  paper.rotation.x = -PI / 2;
  paper.rotation.z = 0.06;
  paper.position.set(0.27, bedTop + 0.028, 0.01);
  paper.receiveShadow = true;
  g.add(paper);
  [[-0.075, -0.045, 0.4], [0.085, -0.05, -0.5], [0.005, 0.075, 1.0]].forEach(([dx, dz, ry]) => {
    const c = makeCroissant(M);
    c.scale.setScalar(0.72);
    c.position.set(0.27 + dx, bedTop + 0.029, 0.01 + dz);
    c.rotation.y = ry;
    g.add(c);
  });
  // little price card
  const cardG = new THREE.Group();
  const card = rbox(0.2, 0.095, 0.008, 0.004, M.creamPaint, 1);
  cardG.add(card);
  const face = labelPlane(priceTagTexture('Baguette', '法棍', '6'), 0.195, 0.09);
  face.position.z = 0.0045;
  cardG.add(face);
  cardG.position.set(0.33, bedTop + 0.055, 0.215);
  cardG.rotation.x = -0.5;
  cardG.rotation.y = -0.12;
  g.add(cardG);

  // tiny flower bucket tucked in the corner
  const bucket = makeFlowerBucket(M);
  bucket.scale.setScalar(0.62);
  bucket.position.set(-0.41, bedTop, 0.12);
  bucket.rotation.y = 0.4;
  g.add(bucket);

  return g;
}

/* ------------------------------------------------------------------ */
/*  Set dressing                                                       */
/* ------------------------------------------------------------------ */
export function buildSetDressing(M, refs) {
  const g = new THREE.Group();

  /* ---- rugs ---- */
  g.add(buildRug(M));
  g.add(buildRunner(M));

  /* ---- table & chairs ---- */
  g.add(buildTable(M, refs));

  const chairA = buildChair(M, M.velvet);
  chairA.position.set(-2.5, 0, 2.2);
  chairA.rotation.y = PI;
  g.add(chairA);
  const chairB = buildChair(M, M.cushion || M.velvet);
  chairB.position.set(-1.57, 0, 1.32);
  chairB.rotation.y = -PI / 2;
  g.add(chairB);

  /* ---- cat & cushion ---- */
  g.add(buildCushion(M));
  g.add(buildCat(M, refs));

  /* ---- big monstera ---- */
  const monstera = makeMonstera(M);
  monstera.position.set(-3.42, 0, -2.34);
  monstera.rotation.y = 0.45;
  g.add(monstera);

  /* ---- A-frame chalkboard ---- */
  const aframe = makeAFrame(M);
  aframe.position.set(2.58, 0, 2.02);
  aframe.rotation.y = -0.34;
  g.add(aframe);

  /* ---- crate of wrapped baguettes ---- */
  const crateGroup = new THREE.Group();
  crateGroup.position.set(3.58, 0, 1.16);
  crateGroup.rotation.y = 0.14;
  g.add(crateGroup);
  // build crate using props' makeCrate via import
  const crate = makeCrateLocal(M, 0.64, 0.34, 0.46);
  crateGroup.add(crate);
  const wrapPositions = [[-0.17, -0.06, 0.12, 0.16], [0.04, 0.04, -0.08, -0.05], [0.2, -0.07, 0.05, -0.18]];
  wrapPositions.forEach(([x, z, lx, lz]) => {
    const holder = new THREE.Group();
    holder.position.set(x, 0.4, z);
    holder.rotation.set(lz * 0.6, z * 2, lx);
    const wb = makeWrappedBaguette(M, 0.66);
    wb.rotation.z = PI / 2;
    holder.add(wb);
    crateGroup.add(holder);
  });

  /* ---- wicker basket of baguettes on the floor ---- */
  const floorBasket = makeBaguetteBasket(M, { rTop: 0.21, rBot: 0.15, h: 0.34, count: 5, lean: 0.14 });
  floorBasket.position.set(3.6, 0, -0.3);
  floorBasket.rotation.y = 0.6;
  g.add(floorBasket);

  /* ---- flour sack ---- */
  const sack = makeFlourSack(M);
  sack.position.set(3.68, 0, 0.44);
  sack.rotation.y = -0.35;
  g.add(sack);

  /* ---- bakery handcart in the foreground ---- */
  const cart = buildCart(M);
  cart.position.set(0.62, 0, 1.88);
  cart.rotation.y = 0.2;
  g.add(cart);

  /* ---- baker's stool with a little basket of croissants ---- */
  const stool = makeStool(M);
  stool.position.set(-1.74, 0, -2.2);
  g.add(stool);
  const smallBasket = makeBasket(M, { rTop: 0.155, rBot: 0.11, h: 0.14, handles: false });
  smallBasket.position.set(-1.74, 0.452, -2.2);
  g.add(smallBasket);
  [[-0.035, 0.0, 0.5, 0.74], [0.04, 0.02, -0.6, 0.7]].forEach(([dx, dz, ry, sc]) => {
    const c = makeCroissant(M);
    c.scale.setScalar(sc);
    c.position.set(-1.74 + dx, 0.492, -2.2 + dz);
    c.rotation.y = ry;
    g.add(c);
  });

  /* ---- watering can by the monstera ---- */
  const can = makeWateringCan(M);
  can.scale.setScalar(0.95);
  can.position.set(-3.03, 0, -1.82);
  can.rotation.y = 0.55;
  g.add(can);

  /* ---- baker's peel leaning between rack and counter ---- */
  const peel = new THREE.Group();
  const peelHandle = cyl(0.02, 0.022, 1.25, M.lightWood, 12);
  peelHandle.position.y = 0.625;
  peel.add(peelHandle);
  const peelNeck = rbox(0.07, 0.12, 0.03, 0.012, M.lightWood, 2);
  peelNeck.position.y = 1.28;
  peel.add(peelNeck);
  const paddle = rbox(0.3, 0.42, 0.028, 0.014, M.paleWood, 3);
  paddle.position.y = 1.5;
  peel.add(paddle);
  const peelBand = rbox(0.08, 0.03, 0.034, 0.008, M.brass, 1);
  peelBand.position.y = 1.32;
  peel.add(peelBand);
  peel.position.set(0.23, 0, -2.77);
  peel.rotation.x = -0.13;
  peel.rotation.z = 0.07;
  g.add(peel);

  /* ---- cat's milk bowl & yarn ball ---- */
  const bowl = makeMilkBowl(M);
  bowl.position.set(-0.53, 0, 2.42);
  bowl.rotation.y = -0.4;
  g.add(bowl);
  const yarn = makeYarnBall(M, M.rose);
  yarn.position.set(-0.43, 0, 1.98);
  yarn.rotation.y = 0.6;
  g.add(yarn);

  /* ---- potted flower on a little stand at the front-right corner ---- */
  const standG = new THREE.Group();
  const standTop = cyl(0.2, 0.17, 0.06, M.wood, 24);
  standTop.position.y = 0.16;
  standG.add(standTop);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.4;
    const leg = cyl(0.022, 0.018, 0.16, M.wood, 10);
    leg.position.set(Math.cos(a) * 0.13, 0.08, Math.sin(a) * 0.13);
    leg.rotation.z = -Math.cos(a) * 0.16;
    leg.rotation.x = Math.sin(a) * 0.16;
    standG.add(leg);
  }
  const pot = makeSmallPot(M, 'flower', M.creamCeramic);
  pot.scale.setScalar(2.15);
  pot.position.y = 0.19;
  standG.add(pot);
  standG.position.set(3.86, 0, 2.62);
  standG.rotation.y = -0.5;
  g.add(standG);

  return g;
}

/* Local crate builder (avoids circular import weirdness in bundlers) */
function makeCrateLocal(M, w, h, d) {
  const g = new THREE.Group();
  const t = 0.028;
  const matA = M.woodWarm;
  const matB = M.lightWood;
  const bottom = rbox(w, t, d, 0.008, matA, 1);
  bottom.position.y = 0.06;
  g.add(bottom);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = rbox(0.052, h, 0.052, 0.012, matA, 2);
      post.position.set(sx * (w / 2 - 0.03), h / 2 + 0.01, sz * (d / 2 - 0.03));
      g.add(post);
    }
  }
  const slatH = 0.09;
  for (const y of [0.115, 0.26]) {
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
  for (const sz of [-1, 1]) {
    const sl = rbox(w, 0.04, 0.042, 0.012, matA, 2);
    sl.position.set(0, h - 0.02, sz * (d / 2 - 0.02));
    g.add(sl);
  }
  for (const sx of [-1, 1]) {
    const sl = rbox(0.042, 0.04, d, 0.012, matA, 2);
    sl.position.set(sx * (w / 2 - 0.02), h - 0.02, 0);
    g.add(sl);
  }
  return g;
}
