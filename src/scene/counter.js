import * as THREE from 'three';
import { TAU, PI, rbox, box, cyl, ball, lathe, tube, torus, put, group } from '../lib/utils.js';
import {
  makePlate, makeCakeStand, makeGlassDome, makeCup, makeJar, makeCanister,
  makeBasket, makeSmallPot, makeTrailingPlant, makeFlowerVase, makePriceTag, labelPlane,
  makePlateStack, makeFlowerHead, makeTieredStand, makeSyrupBottle,
} from './props.js';
import {
  makeCroissant, makePainAuChocolat, makeCinnamonRoll, makeDonut, makeCupcake,
  makeMacaron, makeEclair, makeTart, makeCake, makeBrioche, makeCookie,
} from './treats.js';
import { jarLabelTexture } from '../lib/textures.js';

/* ------------------------------------------------------------------ */
/*  Espresso machine                                                   */
/* ------------------------------------------------------------------ */
export function makeEspressoMachine(M) {
  const g = new THREE.Group();
  // feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const f = cyl(0.024, 0.026, 0.03, M.dark, 12);
      f.position.set(sx * 0.21, 0.015, sz * 0.14);
      g.add(f);
    }
  }
  const body = rbox(0.52, 0.36, 0.38, 0.055, M.machineMint, 3);
  body.position.y = 0.24;
  g.add(body);
  // cream side panels
  for (const sx of [-1, 1]) {
    const side = rbox(0.02, 0.22, 0.26, 0.01, M.machineCream, 2);
    side.position.set(sx * 0.262, 0.25, 0);
    g.add(side);
  }
  // cream front panel
  const front = rbox(0.44, 0.21, 0.025, 0.012, M.machineCream, 2);
  front.position.set(0, 0.285, 0.192);
  g.add(front);
  // badge
  const badge = rbox(0.13, 0.035, 0.012, 0.005, M.gold, 1);
  badge.position.set(0.105, 0.35, 0.207);
  g.add(badge);
  // top tray & rail
  const tray = rbox(0.5, 0.028, 0.34, 0.012, M.machineCream, 2);
  tray.position.y = 0.432;
  g.add(tray);
  for (const sx of [-1, 1]) {
    const rail = cyl(0.007, 0.007, 0.3, M.brass, 8);
    rail.rotation.x = PI / 2;
    rail.position.set(sx * 0.22, 0.475, 0);
    g.add(rail);
    for (const sz of [-1, 1]) {
      const post = cyl(0.007, 0.007, 0.05, M.brass, 8);
      post.position.set(sx * 0.22, 0.452, sz * 0.15);
      g.add(post);
    }
  }
  for (const sz of [-1, 1]) {
    const rail = cyl(0.007, 0.007, 0.45, M.brass, 8);
    rail.rotation.z = PI / 2;
    rail.position.set(0, 0.475, sz * 0.15);
    g.add(rail);
  }
  // cups on top
  for (const [x, z, mat] of [[-0.14, 0.02, M.creamCeramic], [0.0, -0.02, M.creamCeramic], [0.14, 0.02, M.pinkCeramic]]) {
    const cup = makeCup(M, { mat, saucer: false });
    cup.scale.setScalar(0.82);
    cup.position.set(x, 0.446, z);
    g.add(cup);
  }
  // group head + portafilter
  const groupHead = cyl(0.05, 0.056, 0.075, M.brass, 20);
  groupHead.position.set(-0.11, 0.14, 0.205);
  g.add(groupHead);
  const pfBasket = cyl(0.044, 0.042, 0.04, M.steel, 20);
  pfBasket.position.set(-0.11, 0.095, 0.205);
  g.add(pfBasket);
  const pfSpout = cyl(0.012, 0.014, 0.028, M.steel, 10);
  pfSpout.position.set(-0.11, 0.058, 0.205);
  g.add(pfSpout);
  const pfHandle = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.12, 4, 10), M.black);
  pfHandle.rotation.x = PI / 2;
  pfHandle.position.set(-0.11, 0.1, 0.32);
  pfHandle.castShadow = true;
  g.add(pfHandle);
  // steam wand
  g.add(tube([[0.16, 0.25, 0.18], [0.2, 0.22, 0.26], [0.215, 0.12, 0.295], [0.2, 0.045, 0.31]], 0.008, M.steel, 20, 6));
  const wandTip = cyl(0.014, 0.01, 0.03, M.steel, 10);
  wandTip.position.set(0.198, 0.035, 0.312);
  g.add(wandTip);
  // drip tray
  const drip = rbox(0.45, 0.04, 0.14, 0.012, M.dark, 2);
  drip.position.set(0, 0.075, 0.225);
  g.add(drip);
  const grill = rbox(0.4, 0.008, 0.095, 0.003, M.steel, 1);
  grill.position.set(0, 0.098, 0.228);
  g.add(grill);
  for (let i = 0; i < 6; i++) {
    const slit = rbox(0.026, 0.004, 0.08, 0.002, M.dark, 1);
    slit.position.set(-0.15 + i * 0.06, 0.103, 0.228);
    slit.castShadow = false;
    g.add(slit);
  }
  // pressure gauge
  const gaugeBack = cyl(0.036, 0.036, 0.016, M.brass, 20);
  gaugeBack.rotation.x = PI / 2;
  gaugeBack.position.set(0.16, 0.3, 0.206);
  g.add(gaugeBack);
  const gaugeFace = cyl(0.03, 0.03, 0.004, M.creamPaint, 20);
  gaugeFace.rotation.x = PI / 2;
  gaugeFace.position.set(0.16, 0.3, 0.216);
  g.add(gaugeFace);
  const needle = box(0.006, 0.026, 0.004, M.deepRose);
  needle.position.set(0.165, 0.31, 0.22);
  needle.rotation.z = -0.6;
  needle.castShadow = false;
  g.add(needle);
  // knobs
  for (const x of [-0.18, -0.1]) {
    const stem = cyl(0.012, 0.012, 0.03, M.brass, 10);
    stem.rotation.x = PI / 2;
    stem.position.set(x, 0.29, 0.21);
    g.add(stem);
    const knob = ball(0.023, M.black, 12, 10);
    knob.position.set(x, 0.29, 0.228);
    g.add(knob);
  }
  // indicator light
  const lamp = ball(0.012, new THREE.MeshStandardMaterial({
    color: 0xffb06a, emissive: 0xff8a3d, emissiveIntensity: 2.2, roughness: 0.4,
  }), 10, 8);
  lamp.position.set(0.225, 0.385, 0.2);
  lamp.castShadow = false;
  g.add(lamp);
  g.userData.height = 0.5;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Coffee grinder                                                     */
/* ------------------------------------------------------------------ */
export function makeGrinder(M) {
  const g = new THREE.Group();
  const base = rbox(0.2, 0.07, 0.2, 0.025, M.dark, 2);
  base.position.y = 0.035;
  g.add(base);
  const body = lathe([
    [0.06, 0.06], [0.075, 0.075], [0.08, 0.16], [0.07, 0.24], [0.05, 0.27], [0, 0.27],
  ], M.machineCream, 28);
  g.add(body);
  const band = cyl(0.081, 0.081, 0.022, M.brass, 28, true);
  band.position.y = 0.19;
  g.add(band);
  const chute = rbox(0.08, 0.035, 0.09, 0.012, M.machineCream, 2);
  chute.position.set(0, 0.1, 0.09);
  g.add(chute);
  // glass hopper
  const hopper = cyl(0.072, 0.045, 0.12, M.glassJar, 24, true);
  hopper.position.y = 0.335;
  hopper.castShadow = false;
  g.add(hopper);
  for (let i = 0; i < 9; i++) {
    const a = i * 1.9;
    const bean = ball(0.019, M.chocolate, 10, 8);
    bean.scale.y = 0.75;
    bean.position.set(Math.cos(a) * 0.026, 0.3 + (i % 3) * 0.022, Math.sin(a) * 0.026);
    g.add(bean);
  }
  const lid = cyl(0.075, 0.075, 0.022, M.lightWood, 24);
  lid.position.y = 0.405;
  g.add(lid);
  const knob = cyl(0.016, 0.02, 0.03, M.brass, 12);
  knob.position.y = 0.43;
  g.add(knob);
  g.userData.height = 0.45;
  return g;
}

/** Small utensil crock with wooden spoons. */
export function makeUtensilCrock(M) {
  const g = new THREE.Group();
  const crock = lathe([
    [0.055, 0], [0.065, 0.012], [0.075, 0.11], [0.079, 0.135], [0.068, 0.14], [0.062, 0.125], [0, 0.11],
  ], M.mintCeramic, 24);
  g.add(crock);
  const band = torus(0.076, 0.006, M.gold, 8, 28);
  band.rotation.x = PI / 2;
  band.position.y = 0.085;
  g.add(band);
  const spoons = [
    { a: 0.2, tilt: 0.25, len: 0.27, mat: M.lightWood },
    { a: 1.5, tilt: 0.38, len: 0.3, mat: M.wood },
    { a: 3.0, tilt: 0.3, len: 0.25, mat: M.paleWood },
  ];
  spoons.forEach(({ a, tilt, len, mat }) => {
    const s = new THREE.Group();
    const stick = cyl(0.011, 0.013, len, mat, 10);
    stick.position.y = len / 2;
    s.add(stick);
    const head = ball(0.036, mat, 14, 10);
    head.scale.set(0.9, 1.3, 0.32);
    head.position.y = len + 0.02;
    s.add(head);
    s.position.set(Math.cos(a) * 0.03, 0.09, Math.sin(a) * 0.03);
    s.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    g.add(s);
  });
  g.userData.height = 0.4;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Cash register & bell                                               */
/* ------------------------------------------------------------------ */
export function makeRegister(M) {
  const g = new THREE.Group();
  // drawer
  const drawer = rbox(0.36, 0.115, 0.34, 0.03, M.machineMint, 3);
  drawer.position.y = 0.058;
  g.add(drawer);
  const drawerFace = rbox(0.3, 0.078, 0.022, 0.014, M.machineCream, 2);
  drawerFace.position.set(0, 0.058, 0.17);
  g.add(drawerFace);
  const handle = cyl(0.008, 0.008, 0.12, M.brass, 10);
  handle.rotation.z = PI / 2;
  handle.position.set(0, 0.06, 0.188);
  g.add(handle);
  // upper body
  const upper = rbox(0.33, 0.14, 0.27, 0.035, M.machineMint, 3);
  upper.position.set(0, 0.185, -0.01);
  g.add(upper);
  // sloped display
  const dispFrame = rbox(0.27, 0.03, 0.19, 0.012, M.machineCream, 2);
  dispFrame.position.set(0, 0.265, 0.0);
  dispFrame.rotation.x = 0.32;
  g.add(dispFrame);
  const disp = labelPlane(jarLabelTexture('¥ 0.00', 'TOTAL', '#3f483f', '#f5e2a8'), 0.19, 0.07);
  disp.position.set(0, 0.283, 0.032);
  disp.rotation.x = -0.32 + 0.0;
  // tilt plane to match display frame
  disp.rotation.x = -0.32;
  disp.position.set(0, 0.282, 0.018);
  g.add(disp);
  // key pad (front slope with round keys)
  const keyPlate = rbox(0.27, 0.025, 0.12, 0.012, M.creamPaint, 2);
  keyPlate.position.set(0, 0.215, 0.115);
  keyPlate.rotation.x = 0.55;
  g.add(keyPlate);
  const keyMats = [M.deepRose, M.creamCeramic, M.creamCeramic, M.creamCeramic];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const k = ball(0.015, keyMats[(r + c) % 4], 12, 8);
      k.scale.y = 0.62;
      k.position.set(-0.096 + c * 0.064, 0.228 - r * 0.02, 0.14 - r * 0.032);
      g.add(k);
    }
  }
  // side crank
  const crankRod = cyl(0.01, 0.01, 0.05, M.brass, 10);
  crankRod.rotation.z = PI / 2;
  crankRod.position.set(0.18, 0.2, -0.02);
  g.add(crankRod);
  const crankKnob = ball(0.026, M.walnutDark, 12, 10);
  crankKnob.position.set(0.212, 0.232, -0.02);
  g.add(crankKnob);
  // little receipt slot
  const slot = box(0.14, 0.008, 0.02, M.dark);
  slot.position.set(0, 0.252, -0.14);
  g.add(slot);
  g.userData.height = 0.32;
  return g;
}

export function makeBell(M) {
  const g = new THREE.Group();
  const base = cyl(0.06, 0.07, 0.018, M.dark, 24);
  base.position.y = 0.009;
  g.add(base);
  const dome = lathe([
    [0.07, 0.015], [0.068, 0.03], [0.056, 0.05], [0.038, 0.064], [0.016, 0.07], [0.008, 0.075], [0, 0.075],
  ], M.gold, 28);
  g.add(dome);
  const knob = ball(0.018, M.brass, 12, 10);
  knob.position.y = 0.095;
  g.add(knob);
  const handle = torus(0.022, 0.007, M.walnutDark, 8, 20, PI);
  handle.position.y = 0.115;
  g.add(handle);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Back counter                                                       */
/* ------------------------------------------------------------------ */
export function buildBackCounter(M) {
  const g = new THREE.Group();

  // cabinet body
  const body = rbox(3.38, 0.88, 0.52, 0.03, M.woodWarm, 3);
  body.position.set(2.275, 0.46, -2.7);
  g.add(body);
  const toe = box(3.2, 0.1, 0.42, M.walnutDark);
  toe.position.set(2.275, 0.05, -2.64);
  g.add(toe);
  // shaker doors
  const doorX = [1.135, 1.895, 2.655, 3.415];
  doorX.forEach((x, i) => {
    const door = rbox(0.7, 0.62, 0.035, 0.022, M.sage, 2);
    door.position.set(x, 0.52, -2.43);
    g.add(door);
    const inner = rbox(0.54, 0.46, 0.02, 0.02, M.trim, 2);
    inner.position.set(x, 0.52, -2.415);
    g.add(inner);
    const inset = rbox(0.47, 0.39, 0.016, 0.016, M.sage, 2);
    inset.position.set(x, 0.52, -2.41);
    g.add(inset);
    const knobX = x + (i % 2 === 1 ? -0.29 : 0.29);
    const knob = ball(0.025, M.brass, 14, 10);
    knob.position.set(knobX, 0.54, -2.39);
    g.add(knob);
    const rose = cyl(0.012, 0.02, 0.02, M.brass, 12);
    rose.rotation.x = PI / 2;
    rose.position.set(knobX, 0.54, -2.402);
    g.add(rose);
  });
  // marble top
  const top = rbox(3.5, 0.08, 0.62, 0.022, M.marble, 3);
  top.position.set(2.275, 0.94, -2.7);
  g.add(top);
  const topY = 0.98;

  // ---- items on the top ----
  const espresso = makeEspressoMachine(M);
  espresso.scale.setScalar(1.1);
  espresso.position.set(1.1, topY, -2.7);
  espresso.rotation.y = 0.06;
  g.add(espresso);

  const grinder = makeGrinder(M);
  grinder.position.set(1.78, topY, -2.72);
  g.add(grinder);

  // stacked cups & saucers
  for (let i = 0; i < 3; i++) {
    const cup = makeCup(M, { mat: i === 2 ? M.pinkCeramic : M.creamCeramic, saucer: false });
    cup.scale.setScalar(0.88);
    cup.position.set(2.24, topY + i * 0.032, -2.72);
    cup.rotation.y = i * 0.8;
    g.add(cup);
  }
  const saucerStack = makePlateStack(M, 4, 0.086, M.rose);
  saucerStack.position.set(2.42, topY, -2.63);
  g.add(saucerStack);

  // cake under glass dome on the right
  const stand = makeCakeStand(M, 0.165, M.ceramic);
  stand.position.set(3.08, topY, -2.68);
  g.add(stand);
  const cake = makeCake(M, 'strawberry');
  cake.scale.setScalar(0.86);
  cake.position.set(3.08, topY + stand.userData.top, -2.68);
  g.add(cake);
  const dome = makeGlassDome(M, 0.165);
  dome.position.set(3.08, topY + stand.userData.top + 0.004, -2.68);
  dome.rotation.y = 0.6;
  g.add(dome);

  // tray of macarons
  const tray = new THREE.Group();
  const board = rbox(0.34, 0.022, 0.24, 0.008, M.paleWood, 2);
  board.position.y = 0.011;
  tray.add(board);
  const macCols = [M.icingPink, M.icingMatcha, M.icingLemon, M.lavender, M.icingRose, M.icingBerry];
  let mi = 0;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const m = makeMacaron(M, macCols[mi % macCols.length]);
      m.scale.setScalar(0.72);
      m.position.set(-0.1 + c * 0.1, 0.024, -0.055 + r * 0.1);
      m.rotation.y = mi * 0.5;
      tray.add(m);
      mi++;
    }
  }
  tray.position.set(3.62, topY, -2.65);
  tray.rotation.y = -0.15;
  g.add(tray);

  // utensil crock on the left end
  const crock = makeUtensilCrock(M);
  crock.position.set(0.68, topY, -2.72);
  g.add(crock);

  // a cup of coffee and two syrup bottles by the grinder
  const counterCup = makeCup(M, { mat: M.mintCeramic, saucer: true });
  counterCup.scale.setScalar(0.86);
  counterCup.position.set(1.55, topY, -2.52);
  counterCup.rotation.y = -0.5;
  g.add(counterCup);

  const syrupA = makeSyrupBottle(M, M.icingCaramel, 'VANILLE', '香草糖浆');
  syrupA.scale.setScalar(0.88);
  syrupA.position.set(2.58, topY, -2.84);
  g.add(syrupA);
  const syrupB = makeSyrupBottle(M, M.icingPink, 'FRAISE', '草莓糖浆');
  syrupB.scale.setScalar(0.88);
  syrupB.position.set(2.69, topY, -2.8);
  syrupB.rotation.y = 0.4;
  g.add(syrupB);

  // a little trailing plant at the far left corner
  const trailing = makeTrailingPlant(M, { potMat: M.butterCeramic, vineLen: 0.32 });
  trailing.scale.setScalar(0.85);
  trailing.position.set(3.84, topY + 0.06, -2.78);
  g.add(trailing);

  return g;
}

/* ------------------------------------------------------------------ */
/*  Display case (hero)                                                */
/* ------------------------------------------------------------------ */
export function buildDisplayCase(M) {
  const g = new THREE.Group();
  const CX = 1.38;
  const CZ = -1.45;
  const TOP = 0.83;

  // ---- wooden counter base ----
  const body = rbox(3.28, 0.7, 0.92, 0.04, M.wood, 3);
  body.position.set(1.45, 0.42, CZ);
  g.add(body);
  const toe = box(3.06, 0.09, 0.8, M.walnutDark);
  toe.position.set(1.45, 0.045, CZ);
  g.add(toe);

  // fluted front: slim vertical slats
  for (let i = 0; i < 29; i++) {
    const x = -0.08 + i * (3.06 / 28);
    const slat = rbox(0.052, 0.6, 0.03, 0.018, i % 2 ? M.paleWood : M.lightWood, 2);
    slat.position.set(x, 0.425, CZ + 0.468);
    g.add(slat);
  }
  const railTop = rbox(3.36, 0.075, 0.065, 0.022, M.creamPaint, 2);
  railTop.position.set(1.45, 0.755, CZ + 0.465);
  g.add(railTop);
  const railBottom = rbox(3.36, 0.07, 0.065, 0.022, M.creamPaint, 2);
  railBottom.position.set(1.45, 0.095, CZ + 0.465);
  g.add(railBottom);
  for (const sx of [-1, 1]) {
    const trim = rbox(0.07, 0.62, 0.065, 0.022, M.creamPaint, 2);
    trim.position.set(1.45 + sx * 1.62, 0.425, CZ + 0.465);
    g.add(trim);
  }

  // marble top
  const marbleTop = rbox(3.46, 0.06, 1.06, 0.024, M.marble, 3);
  marbleTop.position.set(1.45, TOP - 0.03, CZ);
  g.add(marbleTop);

  // ---- glass case ----
  const caseBase = rbox(2.92, 0.04, 0.86, 0.014, M.walnut, 2);
  caseBase.position.set(CX, TOP + 0.02, CZ);
  g.add(caseBase);
  const trayTop = TOP + 0.04; // 0.87

  // posts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = rbox(0.032, 0.68, 0.032, 0.01, M.brass, 2);
      post.position.set(CX + sx * 1.43, TOP + 0.38, CZ + sz * 0.4);
      g.add(post);
    }
  }
  // top rails
  for (const sz of [-1, 1]) {
    const rail = rbox(2.94, 0.04, 0.038, 0.012, M.walnut, 2);
    rail.position.set(CX, TOP + 0.72, CZ + sz * 0.4);
    g.add(rail);
  }
  for (const sx of [-1, 1]) {
    const rail = rbox(0.038, 0.04, 0.84, 0.012, M.walnut, 2);
    rail.position.set(CX + sx * 1.43, TOP + 0.72, CZ);
    g.add(rail);
  }

  // glass panels
  const glassOpts = { castShadow: false, receiveShadow: false };
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.66, 0.01), M.glass);
  frontGlass.position.set(CX, TOP + 0.365, CZ + 0.4);
  Object.assign(frontGlass, glassOpts);
  g.add(frontGlass);
  const backGlass = frontGlass.clone();
  backGlass.position.z = CZ - 0.4;
  g.add(backGlass);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.66, 0.76), M.glass);
    side.position.set(CX + sx * 1.43, TOP + 0.365, CZ);
    Object.assign(side, glassOpts);
    g.add(side);
  }
  const topGlass = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.012, 0.76), M.glass);
  topGlass.position.set(CX, TOP + 0.705, CZ);
  Object.assign(topGlass, glassOpts);
  g.add(topGlass);

  // glass shelves with brass lips
  const shelfY = [1.1, 1.325];
  shelfY.forEach((y) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.022, 0.74), M.glassShelf);
    shelf.position.set(CX, y, CZ);
    Object.assign(shelf, glassOpts);
    g.add(shelf);
    for (const dz of [-1, 1]) {
      const lip = rbox(2.82, 0.018, 0.02, 0.006, M.brass, 1);
      lip.position.set(CX, y, CZ + dz * 0.365);
      lip.castShadow = false;
      g.add(lip);
    }
  });

  // ---- bottom level ----
  const y0 = trayTop + 0.022; // 0.892
  const sections = [0.43, 1.38, 2.33];
  const boardY = trayTop + 0.01;
  sections.forEach((x, i) => {
    const board = rbox(0.82, 0.02, 0.52, 0.008, M.paleWood, 2);
    board.position.set(x, boardY, CZ);
    g.add(board);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.45), M.parchment);
    paper.rotation.x = -PI / 2;
    paper.rotation.z = (i - 1) * 0.05 + 0.02;
    paper.position.set(x, boardY + 0.011, CZ);
    paper.receiveShadow = true;
    g.add(paper);
  });

  // board A: croissants
  const bA = sections[0];
  [[-0.205, -0.085, 0.35, 1.08], [0.205, -0.075, -0.5, 1.06], [0.0, 0.115, 1.15, 1.1]].forEach(([dx, dz, ry, sc]) => {
    const c = makeCroissant(M);
    c.position.set(bA + dx, y0, CZ + dz);
    c.rotation.y = ry;
    c.scale.setScalar(sc);
    g.add(c);
  });

  // board B: pain au chocolat + cinnamon rolls
  const bB = sections[1];
  [[-0.255, -0.085, 0.12], [0.0, -0.065, -0.1], [0.255, -0.085, 0.18]].forEach(([dx, dz, ry]) => {
    const p = makePainAuChocolat(M);
    p.scale.setScalar(1.1);
    p.position.set(bB + dx, y0, CZ + dz);
    p.rotation.y = ry;
    g.add(p);
  });
  [[-0.16, 0.155, 0.3], [0.16, 0.15, -0.4]].forEach(([dx, dz, ry]) => {
    const r = makeCinnamonRoll(M);
    r.scale.setScalar(1.02);
    r.position.set(bB + dx, y0, CZ + dz);
    r.rotation.y = ry;
    g.add(r);
  });

  // board C: cupcakes + macarons
  const bC = sections[2];
  const wrapperMats = [M.machinePink, M.mint, M.butterCeramic];
  const creamMats = [M.cream, M.creamPink, M.cream];
  [-0.26, 0.0, 0.26].forEach((dx, i) => {
    const c = makeCupcake(M, wrapperMats[i], creamMats[i]);
    c.scale.setScalar(0.98);
    c.position.set(bC + dx, y0, CZ - 0.105);
    c.rotation.y = i * 0.7;
    g.add(c);
  });
  const macS = [M.icingPink, M.icingMatcha, M.icingLemon];
  [-0.25, 0.0, 0.25].forEach((dx, i) => {
    const m = makeMacaron(M, macS[i], i === 0 ? M.fillingBerry : i === 1 ? M.fillingCustard : M.icingWhite, 'macaron');
    m.scale.setScalar(1.26);
    m.position.set(bC + dx, y0, CZ + 0.155);
    m.rotation.y = i * 0.6;
    g.add(m);
  });

  // ---- middle shelf ----
  const y1 = shelfY[0] + 0.011;

  // plate of donuts
  const plate1 = makePlate(M, 0.27, M.rose);
  plate1.position.set(sections[0], y1, CZ);
  g.add(plate1);
  const donutMats = [M.icingPink, M.icingMatcha, M.icingChoc, M.icingLemon];
  [[-0.126, -0.052, 0.2], [0.126, -0.056, -0.3], [-0.085, 0.095, 0.9], [0.105, 0.09, 0.5]].forEach(([dx, dz, ry], i) => {
    const d = makeDonut(M, donutMats[i]);
    d.scale.setScalar(1.04);
    d.position.set(sections[0] + dx, y1 + plate1.userData.top, CZ + dz);
    d.rotation.y = ry;
    g.add(d);
  });

  // strawberry cake on a stand + tarts
  const stand2 = makeCakeStand(M, 0.158, M.ceramic);
  stand2.scale.set(1, 0.8, 1);
  stand2.position.set(1.22, y1, CZ - 0.06);
  g.add(stand2);
  const cake2 = makeCake(M, 'strawberry');
  cake2.scale.setScalar(0.9);
  cake2.position.set(1.22, y1 + 0.065 * 0.8, CZ - 0.06);
  g.add(cake2);
  const tartA = makeTart(M, 'lemon');
  tartA.scale.setScalar(1.16);
  tartA.position.set(1.53, y1, CZ + 0.2);
  tartA.rotation.y = 0.5;
  g.add(tartA);
  const tartB = makeTart(M, 'berry');
  tartB.scale.setScalar(1.16);
  tartB.position.set(1.21, y1, CZ + 0.19);
  tartB.rotation.y = -0.4;
  g.add(tartB);
  const doily = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.24), M.parchment);
  doily.rotation.x = -PI / 2;
  doily.position.set(1.37, y1 + 0.002, CZ + 0.195);
  g.add(doily);

  // plate of éclairs
  const plate3 = makePlate(M, 0.26, M.mint);
  plate3.position.set(sections[2], y1, CZ);
  g.add(plate3);
  const glazeMats = [M.icingChoc, M.icingPink, M.icingCaramel];
  [-0.085, 0.0, 0.085].forEach((dz, i) => {
    const e = makeEclair(M, glazeMats[i]);
    e.scale.setScalar(1.16);
    e.position.set(sections[2], y1 + plate3.userData.top, CZ + dz);
    e.rotation.y = Math.sin(i) * 0.08;
    g.add(e);
  });

  // ---- top shelf ----
  const y2 = shelfY[1] + 0.011;

  // brioches & cookies board
  const boardT = rbox(0.82, 0.02, 0.5, 0.008, M.paleWood, 2);
  boardT.position.set(sections[0], y2 + 0.01, CZ);
  g.add(boardT);
  const yT = y2 + 0.02;
  [[-0.17, -0.03, 0.2], [0.12, -0.02, -0.4]].forEach(([dx, dz, ry]) => {
    const b = makeBrioche(M);
    b.scale.setScalar(1.03);
    b.position.set(sections[0] + dx, yT, CZ + dz);
    b.rotation.y = ry;
    g.add(b);
  });
  [[0.0, 0.16, 0.4], [0.22, 0.15, -0.2]].forEach(([dx, dz, ry]) => {
    const c = makeCookie(M);
    c.scale.setScalar(1.22);
    c.position.set(sections[0] + dx, yT, CZ + dz);
    c.rotation.y = ry;
    g.add(c);
  });

  // chocolate cake + macarons
  const stand3 = makeCakeStand(M, 0.155, M.ceramic);
  stand3.scale.set(1, 0.78, 1);
  stand3.position.set(1.38, y2, CZ - 0.06);
  g.add(stand3);
  const cake3 = makeCake(M, 'chocolate');
  cake3.scale.setScalar(0.84);
  cake3.position.set(1.38, y2 + 0.065 * 0.78, CZ - 0.06);
  g.add(cake3);
  const macTop = [
    [1.26, 0.2, M.icingRose], [1.49, 0.2, M.icingMatcha],
  ];
  macTop.forEach(([x, dz, mat], i) => {
    const m = makeMacaron(M, mat, M.fillingCustard);
    m.scale.setScalar(1.06);
    m.position.set(x, y2, CZ + dz);
    m.rotation.y = i;
    g.add(m);
  });

  // row of macarons + lemon tart
  const macRow = [M.icingPink, M.icingMatcha, M.icingLemon, M.lavender, M.icingRose];
  [-0.31, -0.155, 0.0, 0.155, 0.31].forEach((dx, i) => {
    const m = makeMacaron(M, macRow[i], i % 2 ? M.fillingCustard : M.fillingBerry);
    m.position.set(sections[2] + dx, y2, CZ - 0.14 + (i === 0 || i === 4 ? 0.04 : 0));
    m.rotation.y = i * 0.7;
    g.add(m);
  });
  const tartTop = makeTart(M, 'lemon');
  tartTop.scale.setScalar(1.16);
  tartTop.position.set(sections[2], y2, CZ + 0.2);
  tartTop.rotation.y = 0.3;
  g.add(tartTop);

  // ---- a few loose macarons filling the shelf gaps ----
  const gapMacarons = [
    [0.93, y1, CZ + 0.24, M.icingRose, 1.06],
    [1.86, y1, CZ + 0.25, M.icingLemon, 1.02],
    [0.93, y2, CZ + 0.21, M.icingMint, 1.02],
    [1.86, y2, CZ + 0.22, M.icingBerry, 1.0],
  ];
  gapMacarons.forEach(([x, y, z, mat, sc], i) => {
    const m = makeMacaron(M, mat, i % 2 ? M.fillingBerry : M.fillingCustard);
    m.scale.setScalar(sc);
    m.position.set(x, y, z);
    m.rotation.y = i * 0.9;
    g.add(m);
  });

  // ---- case top: tray of jars + a tiered macaron stand ----
  const topY = TOP + 0.74; // 1.57 (top of the wooden rails)
  const topTray = rbox(0.68, 0.03, 0.3, 0.012, M.wood, 2);
  topTray.position.set(0.45, topY + 0.015, -1.45);
  g.add(topTray);
  const jarTop1 = makeJar(M, { label: 'CONFITURE', sub: '果酱', kind: 'jam', fillMat: M.fillingBerry, h: 0.13, r: 0.046 });
  jarTop1.position.set(0.25, topY + 0.03, -1.45);
  g.add(jarTop1);
  const jarTop2 = makeJar(M, { label: 'BONBONS', sub: '糖果', kind: 'candy', h: 0.12, r: 0.046 });
  jarTop2.position.set(0.45, topY + 0.03, -1.46);
  g.add(jarTop2);
  const potTop = makeSmallPot(M, 'herb', M.mintCeramic);
  potTop.scale.setScalar(0.62);
  potTop.position.set(0.64, topY + 0.03, -1.45);
  g.add(potTop);

  const tiered = makeTieredStand(M);
  tiered.position.set(2.02, topY, -1.5);
  g.add(tiered);
  const [t0, t1, t2] = tiered.userData.tiers;
  const tierMats = [M.icingPink, M.icingMatcha, M.icingLemon, M.lavender, M.icingRose, M.icingBerry];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.2;
    const m = makeMacaron(M, tierMats[i], i % 2 ? M.fillingCustard : M.fillingBerry);
    m.scale.setScalar(0.9);
    m.position.set(2.02 + Math.cos(a) * 0.132, topY + t0, -1.5 + Math.sin(a) * 0.132);
    m.rotation.y = -a;
    g.add(m);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.55;
    const m = makeMacaron(M, tierMats[(i + 2) % 6], M.fillingCustard);
    m.scale.setScalar(0.88);
    m.position.set(2.02 + Math.cos(a) * 0.094, topY + t1, -1.5 + Math.sin(a) * 0.094);
    m.rotation.y = -a + 0.4;
    g.add(m);
  }
  [[-0.05, 0, M.icingRose], [0.052, 0.01, M.icingMint]].forEach(([dx, dz, mat], i) => {
    const m = makeMacaron(M, mat, M.fillingCustard);
    m.scale.setScalar(0.86);
    m.position.set(2.02 + dx, topY + t2, -1.5 + dz);
    m.rotation.y = i * 1.2;
    g.add(m);
  });

  // ---- price tags on the glass front ----
  const tags = [
    [0.43, 'Croissant', '可颂', '12'],
    [1.38, 'Pâtisserie', '甜点', '28'],
    [2.33, 'Macaron', '马卡龙', '8'],
  ];
  tags.forEach(([x, fr, zh, price]) => {
    const t = makePriceTag(M, fr, zh, price);
    t.scale.setScalar(1.06);
    t.position.set(x, 0.955, CZ + 0.418);
    t.rotation.x = -0.12;
    g.add(t);
  });

  // ---- cash register, bell, and a bud vase on the marble ----
  const register = makeRegister(M);
  register.position.set(2.97, TOP, -1.5);
  register.rotation.y = -0.2;
  register.scale.setScalar(0.95);
  g.add(register);

  const bell = makeBell(M);
  bell.position.set(3.02, TOP, -1.14);
  bell.scale.setScalar(0.8);
  g.add(bell);

  // tiny bud vase on the left end of the marble
  const vase = new THREE.Group();
  vase.add(lathe([
    [0.02, 0], [0.04, 0.008], [0.048, 0.04], [0.04, 0.085], [0.026, 0.115], [0.03, 0.13], [0.024, 0.132],
  ], M.mintCeramic, 24));
  const stemPts = [[0, 0.12, 0], [0.005, 0.19, 0.01], [0.015, 0.25, 0.02]];
  vase.add(tube(stemPts, 0.004, M.stem, 12, 5));
  const head = makeFlowerHead(M, M.petalPink, 0.95);
  head.position.set(0.015, 0.255, 0.02);
  vase.add(head);
  const bud = makeFlowerHead(M, M.petalCream, 0.65);
  const stem2 = tube([[0, 0.12, 0], [-0.03, 0.17, 0.02], [-0.05, 0.205, 0.03]], 0.0035, M.stem, 10, 5);
  vase.add(stem2);
  bud.position.set(-0.05, 0.21, 0.03);
  bud.rotation.z = 0.4;
  vase.add(bud);
  const leafv = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M.leaf);
  leafv.scale.set(0.5, 0.25, 1);
  leafv.position.set(-0.022, 0.16, 0.01);
  leafv.rotation.set(0.4, 0.5, 0.4);
  vase.add(leafv);
  vase.position.set(-0.17, TOP, -1.35);
  g.add(vase);

  g.userData.trayTop = trayTop;
  return g;
}
