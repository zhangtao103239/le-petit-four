import * as THREE from 'three';
import {
  TAU, PI, rbox, box, cyl, ball, lathe, tube, torus, archShape, archFrameGeo,
} from '../lib/utils.js';
import {
  signTexture, skyTexture, clockFaceTexture, glowTexture, plaqueTexture,
} from '../lib/textures.js';
import {
  makeCakeStand, makeGlassDome, makeJar, makeCanister, makeBasket,
  makeSmallPot, makeTrailingPlant, makeKettle, makePlateStack, makeFlourSack,
  makeHangingMug, makeCopperPan, makeWhisk, makeLadle,
  labelPlane,
} from './props.js';
import {
  makeCake as makeCakeFn, makeBoule, makeLoaf, makeCookie, makeBaguette,
} from './treats.js';

/* ------------------------------------------------------------------ */
/*  Curtains                                                           */
/* ------------------------------------------------------------------ */
function makeCurtain(M, side, w = 0.62, h = 1.9, pleats = 4.5) {
  const g = new THREE.Group();
  const segX = 28, segY = 22;
  const geo = new THREE.PlaneGeometry(1, 1, segX, segY);
  const pos = geo.attributes.position;
  const vTie = 0.56;
  const smooth = (t) => t * t * (3 - 2 * t);
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2; // -1..1
    const v = pos.getY(i) + 0.5; // 0..1
    let f;
    if (v > vTie) {
      const t = (v - vTie) / (1 - vTie);
      f = 0.36 + 0.64 * smooth(t);
    } else {
      const t = (vTie - v) / vTie;
      f = 0.36 + 0.28 * smooth(t);
    }
    const x = u * (w / 2) * f + side * 0.17 * (1 - f);
    const y = v * h;
    const z = 0.052 * Math.sin(u * Math.PI * pleats) * (0.45 + 0.55 * f) + 0.012 * Math.sin(v * 9 + u * 2);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf4b9c3, roughness: 0.96, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  // gingham-like soft stripes overlay via slightly lighter second layer? keep simple
  // tieback ring at tie height
  const ty = vTie * h;
  const tie = torus(0.058, 0.016, M.gold, 8, 28);
  tie.rotation.x = PI / 2;
  tie.scale.z = 0.75;
  tie.position.set(side * 0.17 * (1 - 0.36), ty, 0);
  g.add(tie);
  const knot = ball(0.026, M.gold, 10, 8);
  knot.position.set(side * (0.17 * (1 - 0.36) + 0.06), ty - 0.01, 0);
  g.add(knot);

  // rings at the rod
  for (const rx of [-0.24, -0.08, 0.08, 0.24]) {
    const ring = torus(0.032, 0.008, M.brass, 6, 16);
    ring.position.set(rx, h, 0);
    g.add(ring);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Arched window                                                      */
/* ------------------------------------------------------------------ */
function buildWindow(M, refs) {
  const g = new THREE.Group();
  const CX = -2.55;
  const BOTTOM = 1.45;
  const W = 1.8, H = 2.0;

  // sky view
  const shape = archShape(W, H);
  const skyGeo = new THREE.ShapeGeometry(shape, 40);
  const skyTex = skyTexture();
  skyTex.wrapS = skyTex.wrapT = THREE.ClampToEdgeWrapping;
  skyTex.repeat.set(1 / W, 1 / H);
  skyTex.offset.set(0.5, 0);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: true });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  sky.position.set(CX, BOTTOM, -2.945);
  g.add(sky);
  refs.windowSkyMat = skyMat;

  // glass
  const glass = new THREE.Mesh(skyGeo, M.glass);
  glass.position.set(CX, BOTTOM, -2.885);
  glass.castShadow = false;
  glass.receiveShadow = false;
  g.add(glass);

  // outer frame
  const frameGeo = archFrameGeo(2.1, 2.25, W, H, 0.16, 0.012);
  const frame = new THREE.Mesh(frameGeo, M.trim);
  frame.position.set(CX, BOTTOM, -2.925);
  frame.castShadow = true;
  frame.receiveShadow = true;
  g.add(frame);

  // inner accent line
  const innerFrameGeo = archFrameGeo(W + 0.05, H + 0.05, W, H, 0.03, 0);
  const innerFrame = new THREE.Mesh(innerFrameGeo, M.gold);
  innerFrame.position.set(CX, BOTTOM, -2.86);
  g.add(innerFrame);

  // mullions
  const vbar = rbox(0.042, H - 0.04, 0.04, 0.012, M.trim, 2);
  vbar.position.set(CX, BOTTOM + (H - 0.04) / 2, -2.885);
  g.add(vbar);
  const hbar1 = rbox(W - 0.06, 0.042, 0.04, 0.012, M.trim, 2);
  hbar1.position.set(CX, BOTTOM + 0.68, -2.885);
  g.add(hbar1);
  const hbar2 = rbox(1.52, 0.042, 0.04, 0.012, M.trim, 2);
  hbar2.position.set(CX, BOTTOM + 1.36, -2.885);
  g.add(hbar2);

  // sill
  const sill = rbox(2.3, 0.09, 0.38, 0.032, M.trim, 2);
  sill.position.set(CX, BOTTOM - 0.045, -2.87);
  g.add(sill);
  for (const sx of [-1, 1]) {
    const corbel = rbox(0.1, 0.16, 0.2, 0.03, M.trim, 2);
    corbel.position.set(CX + sx * 0.92, BOTTOM - 0.17, -2.91);
    g.add(corbel);
  }

  // curtain rod
  const rod = cyl(0.022, 0.022, 2.26, M.brass, 14);
  rod.rotation.z = PI / 2;
  rod.position.set(CX, 3.53, -2.8);
  g.add(rod);
  for (const sx of [-1, 1]) {
    const finial = ball(0.048, M.brass, 14, 10);
    finial.position.set(CX + sx * 1.15, 3.53, -2.8);
    g.add(finial);
    const bracket = rbox(0.035, 0.035, 0.16, 0.012, M.brass, 1);
    bracket.position.set(CX + sx * 0.92, 3.53, -2.885);
    g.add(bracket);
  }

  // curtains
  const curtainL = makeCurtain(M, -1);
  curtainL.position.set(CX - 0.63, 1.6, -2.79);
  g.add(curtainL);
  const curtainR = makeCurtain(M, 1);
  curtainR.position.set(CX + 0.63, 1.6, -2.79);
  g.add(curtainR);

  // window sill plants
  const sillY = BOTTOM + 0.002;
  const p1 = makeSmallPot(M, 'succulent', M.pinkCeramic);
  p1.scale.setScalar(0.86);
  p1.position.set(CX - 0.63, sillY, -2.82);
  g.add(p1);
  const p2 = makeSmallPot(M, 'herb', M.mintCeramic);
  p2.scale.setScalar(0.9);
  p2.position.set(CX - 0.02, sillY, -2.83);
  p2.rotation.y = 0.4;
  g.add(p2);
  const p3 = makeSmallPot(M, 'flower', M.butterCeramic);
  p3.scale.setScalar(0.82);
  p3.position.set(CX + 0.6, sillY, -2.82);
  g.add(p3);
  // tiny stack of books? a little ceramic cat figurine on the sill
  const fig = new THREE.Group();
  const figBody = ball(0.045, M.creamCeramic, 14, 10);
  figBody.scale.set(0.85, 1.25, 0.8);
  figBody.position.y = 0.06;
  fig.add(figBody);
  const figHead = ball(0.038, M.creamCeramic, 14, 10);
  figHead.position.y = 0.13;
  fig.add(figHead);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.025, 8), M.creamCeramic);
    ear.position.set(sx * 0.022, 0.168, 0);
    fig.add(ear);
  }
  fig.position.set(CX + 0.24, sillY, -2.76);
  fig.rotation.y = 0.3;
  g.add(fig);

  return g;
}

/* ------------------------------------------------------------------ */
/*  Wall sign                                                          */
/* ------------------------------------------------------------------ */
function buildSign(M) {
  const g = new THREE.Group();
  const CX = 2.1, CY = 3.47;
  const frame = rbox(2.86, 0.95, 0.075, 0.03, M.mint, 2);
  frame.position.set(CX, CY, -2.955);
  g.add(frame);
  const inner = rbox(2.76, 0.87, 0.06, 0.02, M.creamPaint, 2);
  inner.position.set(CX, CY, -2.93);
  g.add(inner);
  const tex = signTexture();
  const art = labelPlane(tex, 2.7, 0.85, { roughness: 0.85 });
  art.position.set(CX, CY, -2.895);
  g.add(art);
  for (const sx of [-1, 1]) {
    const screw = ball(0.028, M.gold, 12, 10);
    screw.position.set(CX + sx * 1.32, CY + 0.4, -2.915);
    g.add(screw);
  }
  // little hanging rods
  for (const sx of [-1, 1]) {
    const rod = cyl(0.009, 0.009, 0.18, M.brass, 8);
    rod.position.set(CX + sx * 0.96, CY + 0.55, -2.92);
    rod.rotation.z = sx * 0.34;
    g.add(rod);
    const pin = ball(0.028, M.brass, 10, 8);
    pin.position.set(CX + sx * 1.01, CY + 0.64, -2.93);
    g.add(pin);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Wall shelf above the back counter                                  */
/* ------------------------------------------------------------------ */
function buildWallShelf(M) {
  const g = new THREE.Group();
  const Y = 2.2;
  const shelf = rbox(3.34, 0.055, 0.28, 0.02, M.wood, 2);
  shelf.position.set(2.26, Y, -2.85);
  g.add(shelf);
  for (const x of [0.82, 2.26, 3.7]) {
    const bar = rbox(0.032, 0.032, 0.25, 0.01, M.brass, 1);
    bar.position.set(x, Y - 0.045, -2.85);
    g.add(bar);
    g.add(tube([[x, Y - 0.17, -2.98], [x, Y - 0.06, -2.76]], 0.014, M.brass, 6, 6));
  }
  const top = Y + 0.0275;
  const items = new THREE.Group();

  const cookieJar = makeJar(M, { label: 'BISCUITS', sub: '黄油曲奇', kind: 'cookie', h: 0.195, r: 0.06 });
  cookieJar.position.set(0.83, top, -2.84);
  items.add(cookieJar);

  const candyJar = makeJar(M, { label: 'BONBONS', sub: '水果糖', kind: 'candy', h: 0.17, r: 0.056 });
  candyJar.position.set(1.03, top, -2.85);
  items.add(candyJar);

  const plates = makePlateStack(M, 4, 0.105, M.rose);
  plates.position.set(1.29, top, -2.85);
  plates.rotation.y = 0.3;
  items.add(plates);

  const kettle = makeKettle(M);
  kettle.scale.setScalar(0.86);
  kettle.position.set(1.63, top, -2.86);
  kettle.rotation.y = -0.35;
  items.add(kettle);

  const trailing = makeTrailingPlant(M, { potMat: M.mintCeramic, vineLen: 0.4 });
  trailing.scale.setScalar(0.85);
  trailing.position.set(1.98, top, -2.84);
  trailing.rotation.y = 0.4;
  items.add(trailing);

  const can1 = makeCanister(M, { mat: M.creamCeramic, band: M.deepRose, label: 'CAFÉ', sub: '咖啡豆', h: 0.18, r: 0.058 });
  can1.position.set(2.36, top, -2.85);
  items.add(can1);

  const can2 = makeCanister(M, { mat: M.butterCeramic, band: M.sageDeep, label: 'THÉ', sub: '伯爵红茶', h: 0.16, r: 0.054 });
  can2.position.set(2.56, top, -2.85);
  items.add(can2);

  const macJar = makeJar(M, { label: 'MACARONS', sub: '马卡龙', kind: 'macaron', h: 0.165, r: 0.058 });
  macJar.position.set(2.82, top, -2.85);
  items.add(macJar);

  const herb = makeSmallPot(M, 'herb', M.creamCeramic);
  herb.scale.setScalar(0.8);
  herb.position.set(3.08, top, -2.85);
  items.add(herb);

  const stand = makeCakeStand(M, 0.13, M.ceramic);
  stand.position.set(3.42, top, -2.85);
  items.add(stand);
  const cake = makeCakeFn(M, 'strawberry');
  cake.scale.setScalar(0.68);
  cake.position.set(3.42, top + stand.userData.top, -2.85);
  items.add(cake);
  const dome = makeGlassDome(M, 0.13);
  dome.position.set(3.42, top + stand.userData.top + 0.004, -2.85);
  items.add(dome);

  const pot = makeSmallPot(M, 'flower', M.pinkCeramic);
  pot.scale.setScalar(0.78);
  pot.position.set(3.72, top, -2.84);
  items.add(pot);

  g.add(items);

  // ---- brass rail with hanging mugs, copper pan & utensils ----
  const rail = cyl(0.012, 0.012, 2.72, M.brass, 12);
  rail.rotation.z = PI / 2;
  rail.position.set(2.15, 2.115, -2.8);
  g.add(rail);
  for (const x of [0.84, 3.46]) {
    const arm = cyl(0.01, 0.01, 0.19, M.brass, 8);
    arm.rotation.x = PI / 2;
    arm.position.set(x, 2.115, -2.895);
    g.add(arm);
    const knob = ball(0.024, M.brass, 10, 8);
    knob.position.set(x, 2.115, -2.72);
    g.add(knob);
  }
  const mugSpecs = [[0.98, M.creamCeramic], [1.16, M.mintCeramic], [1.34, M.pinkCeramic]];
  mugSpecs.forEach(([x, mat], i) => {
    const mug = makeHangingMug(M, mat);
    mug.position.set(x, 2.115, -2.8);
    mug.rotation.y = 0.15 + i * 0.12;
    g.add(mug);
  });
  const pan = makeCopperPan(M, 0.108);
  pan.position.set(2.92, 2.115, -2.795);
  pan.rotation.y = 0.1;
  g.add(pan);
  const whisk = makeWhisk(M);
  whisk.position.set(3.18, 2.115, -2.8);
  g.add(whisk);
  const ladle = makeLadle(M);
  ladle.position.set(3.34, 2.115, -2.8);
  g.add(ladle);

  // dried lavender bunch
  const lavender = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const x = Math.cos(a) * 0.03, z = Math.sin(a) * 0.02;
    lavender.add(tube([[0, 0, 0], [x * 0.6, -0.12, z * 0.6], [x, -0.25, z]], 0.0035, M.stem, 8, 5));
    const bud = ball(0.016, M.petalLavender, 10, 8);
    bud.scale.set(0.8, 1.8, 0.8);
    bud.position.set(x, -0.265, z);
    lavender.add(bud);
    const bud2 = ball(0.013, M.petalLavender, 8, 6);
    bud2.scale.set(0.8, 1.6, 0.8);
    bud2.position.set(x * 0.85, -0.225, z * 0.85);
    lavender.add(bud2);
  }
  const twine = torus(0.028, 0.007, M.paperKraft, 6, 18);
  twine.rotation.x = PI / 2;
  twine.position.y = -0.045;
  lavender.add(twine);
  const hook = torus(0.014, 0.004, M.brass, 6, 12);
  hook.position.y = 0.0;
  lavender.add(hook);
  lavender.position.set(1.76, 2.11, -2.8);
  g.add(lavender);

  return g;
}

/* ------------------------------------------------------------------ */
/*  Clock                                                              */
/* ------------------------------------------------------------------ */
function buildClock(M, refs) {
  const g = new THREE.Group();
  g.position.set(-0.62, 3.12, -2.94);
  const back = cyl(0.33, 0.33, 0.06, M.walnut, 36);
  back.rotation.x = PI / 2;
  back.position.z = -0.02;
  g.add(back);
  const rim = torus(0.31, 0.045, M.gold, 12, 48);
  rim.position.z = 0.02;
  g.add(rim);
  const faceTex = clockFaceTexture();
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.55 });
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.292, 48), faceMat);
  face.position.z = 0.016;
  face.receiveShadow = true;
  g.add(face);

  const hour = new THREE.Group();
  const minute = new THREE.Group();
  const second = new THREE.Group();
  hour.position.z = 0.034;
  minute.position.z = 0.04;
  second.position.z = 0.046;
  const hHand = rbox(0.024, 0.16, 0.012, 0.006, M.walnutDark, 1);
  hHand.position.y = 0.068;
  hour.add(hHand);
  const mHand = rbox(0.018, 0.23, 0.01, 0.005, M.walnutDark, 1);
  mHand.position.y = 0.1;
  minute.add(mHand);
  const sHand = rbox(0.007, 0.26, 0.008, 0.003, M.deepRose, 1);
  sHand.position.y = 0.11;
  second.add(sHand);
  const sTail = ball(0.016, M.deepRose, 10, 8);
  sTail.position.y = -0.055;
  second.add(sTail);
  g.add(hour, minute, second);
  const cap = ball(0.032, M.gold, 14, 10);
  cap.position.z = 0.052;
  g.add(cap);
  refs.clock = { hour, minute, second };
  return g;
}

/* ------------------------------------------------------------------ */
/*  Wall lamps                                                         */
/* ------------------------------------------------------------------ */
function makeArmLamp(M) {
  const g = new THREE.Group();
  const plate = cyl(0.08, 0.08, 0.03, M.brass, 24);
  plate.rotation.x = PI / 2;
  plate.position.z = 0.012;
  g.add(plate);
  const cap = ball(0.03, M.brass, 12, 10);
  cap.position.z = 0.032;
  g.add(cap);
  g.add(tube([[0, 0.02, 0.03], [0, 0.16, 0.13], [0, 0.22, 0.32], [0, 0.16, 0.44], [0, 0.08, 0.47]], 0.018, M.brass, 26, 8));

  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(0, -0.15, 0.47);
  const profile = [
    [0.034, 0.3], [0.05, 0.285], [0.075, 0.22], [0.115, 0.13], [0.165, 0.05], [0.195, 0.0],
  ];
  const shadeOuter = lathe(profile, M.machinePink, 36);
  shadeGroup.add(shadeOuter);
  const innerProfile = profile.map(([r, y]) => [r * 0.965, y]);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xfff3dd, emissive: 0xffbf80, emissiveIntensity: 0.35, roughness: 0.8, side: THREE.BackSide,
  });
  const shadeInner = new THREE.Mesh(new THREE.LatheGeometry(innerProfile.map(([r, y]) => new THREE.Vector2(r, y)), 36), innerMat);
  shadeInner.castShadow = false;
  shadeGroup.add(shadeInner);
  const rim = torus(0.195, 0.012, M.gold, 8, 40);
  rim.rotation.x = PI / 2;
  rim.position.y = 0.0;
  shadeGroup.add(rim);
  // socket
  const socket = cyl(0.04, 0.05, 0.11, M.brass, 18);
  socket.position.y = 0.34;
  shadeGroup.add(socket);
  const capTop = ball(0.045, M.brass, 14, 10);
  capTop.position.y = 0.4;
  capTop.scale.y = 0.7;
  shadeGroup.add(capTop);
  // bulb
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff1d0, emissive: 0xffc27a, emissiveIntensity: 2.4, roughness: 0.35,
  });
  const bulb = ball(0.062, bulbMat, 18, 12);
  bulb.position.y = 0.07;
  bulb.castShadow = false;
  shadeGroup.add(bulb);
  // inner glow disc to make the shade mouth feel lit
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTexture(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending,
    depthWrite: false, color: 0xffd9a0, side: THREE.DoubleSide,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), glowMat);
  glow.rotation.x = PI / 2;
  glow.position.y = -0.005;
  shadeGroup.add(glow);
  g.add(shadeGroup);

  return {
    group: g,
    bulbMat,
    innerMat,
    glowMat,
    shadeGroup,
  };
}

/* ------------------------------------------------------------------ */
/*  String lights & bunting                                            */
/* ------------------------------------------------------------------ */
function buildStringLights(M, refs) {
  const g = new THREE.Group();
  const x0 = -3.94, x1 = 4.24;
  const yBase = 4.13, sag = 0.17, z = -2.86;
  const pts = [];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = x0 + (x1 - x0) * t;
    const y = yBase - sag * 4 * t * (1 - t);
    pts.push([x, y, z]);
  }
  g.add(tube(pts, 0.009, M.walnutDark, 80, 5));

  const warmMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cf, emissive: 0xffb866, emissiveIntensity: 2.4, roughness: 0.4,
  });
  const pinkMat = new THREE.MeshStandardMaterial({
    color: 0xffe1e4, emissive: 0xff8fa0, emissiveIntensity: 1.9, roughness: 0.4,
  });
  const glowMats = [];
  const bulbs = [];
  const count = 23;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = x0 + (x1 - x0) * t;
    const wy = yBase - sag * 4 * t * (1 - t);
    const isPink = i % 5 === 2;
    const mat = isPink ? pinkMat : warmMat;
    const socket = cyl(0.016, 0.02, 0.035, M.brassDark, 8);
    socket.position.set(x, wy - 0.03, z);
    g.add(socket);
    const bulb = ball(0.036, mat, 12, 10);
    bulb.position.set(x, wy - 0.075, z);
    bulb.scale.y = 1.15;
    bulb.castShadow = false;
    g.add(bulb);
    bulbs.push(bulb);
    const gm = new THREE.SpriteMaterial({
      map: glowTexture(), color: isPink ? 0xffa7b4 : 0xffcf95, transparent: true,
      opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    glowMats.push(gm);
    const glow = new THREE.Sprite(gm);
    glow.position.set(x, wy - 0.075, z + 0.02);
    glow.scale.setScalar(0.42);
    g.add(glow);
  }
  // hooks
  for (const x of [x0, x1]) {
    const hook = ball(0.035, M.brass, 10, 8);
    hook.position.set(x, yBase + 0.02, z - 0.01);
    g.add(hook);
  }
  refs.stringLights = { warmMat, pinkMat, glowMats, bulbs };
  return g;
}

function buildBunting(M) {
  const g = new THREE.Group();
  const X = -3.9;
  const z0 = -2.86, z1 = 3.18;
  const yBase = 3.96, sag = 0.26;
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const zz = z0 + (z1 - z0) * t;
    pts.push([X, yBase - sag * 4 * t * (1 - t), zz]);
  }
  g.add(tube(pts, 0.008, M.walnutDark, 60, 5));

  const flagMats = [M.blush, M.mint, M.butter, M.cream, M.lavender];
  const shape = new THREE.Shape();
  shape.moveTo(-0.11, 0);
  shape.lineTo(0.11, 0);
  shape.quadraticCurveTo(0.02, -0.14, 0, -0.26);
  shape.quadraticCurveTo(-0.02, -0.14, -0.11, 0);
  const flagGeo = new THREE.ShapeGeometry(shape);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const zz = z0 + (z1 - z0) * t;
    const yy = yBase - sag * 4 * t * (1 - t) - 0.02;
    const flag = new THREE.Mesh(flagGeo, flagMats[i % flagMats.length]);
    flag.rotation.y = PI / 2;
    flag.rotation.x = 0.06 * Math.sin(i * 2.1);
    flag.position.set(X + 0.02, yy, zz);
    flag.castShadow = true;
    g.add(flag);
  }
  for (const zz of [z0, z1]) {
    const pin = ball(0.03, M.brass, 10, 8);
    pin.position.set(X, yBase + 0.02, zz);
    g.add(pin);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Assemble room                                                      */
/* ------------------------------------------------------------------ */
export function buildRoom(M) {
  const g = new THREE.Group();
  const refs = {};

  /* ---- base & floor ---- */
  const skirt = rbox(9.08, 0.2, 7.08, 0.06, M.walnut, 2);
  skirt.position.set(0, -0.4, 0);
  g.add(skirt);
  const floor = rbox(8.6, 0.3, 6.6, 0.05, M.floor, 2);
  floor.position.set(0, -0.15, 0);
  g.add(floor);
  // little brass name plate on the front of the base
  const plate = rbox(1.62, 0.13, 0.03, 0.02, M.brassDark, 2);
  plate.position.set(0, -0.4, 3.548);
  g.add(plate);
  const plaqueFace = labelPlane(plaqueTexture(), 1.5, 0.095, { roughness: 0.4, metalness: 3 });
  plaqueFace.material.metalness = 0.55;
  plaqueFace.material.roughness = 0.42;
  plaqueFace.position.set(0, -0.4, 3.565);
  g.add(plaqueFace);

  /* ---- walls ---- */
  const backWall = rbox(8.6, 4.3, 0.3, 0.04, M.wall, 3);
  backWall.position.set(0, 2.15, -3.15);
  backWall.castShadow = false;
  g.add(backWall);
  const leftWall = rbox(0.3, 4.3, 6.6, 0.04, M.wall, 3);
  leftWall.position.set(-4.15, 2.15, 0);
  leftWall.castShadow = false;
  g.add(leftWall);
  // top caps & cut edges
  const capBack = rbox(8.76, 0.1, 0.42, 0.03, M.trim, 2);
  capBack.position.set(0, 4.32, -3.15);
  g.add(capBack);
  const capLeft = rbox(0.42, 0.1, 6.76, 0.03, M.trim, 2);
  capLeft.position.set(-4.15, 4.32, 0);
  g.add(capLeft);
  const edgeBack = rbox(0.1, 4.3, 0.42, 0.03, M.trim, 2);
  edgeBack.position.set(4.3, 2.15, -3.15);
  g.add(edgeBack);
  const edgeLeft = rbox(0.42, 4.3, 0.1, 0.03, M.trim, 2);
  edgeLeft.position.set(-4.15, 2.15, 3.3);
  g.add(edgeLeft);

  /* ---- wainscot: back wall ---- */
  const bw = new THREE.Group();
  const backPanel = rbox(8.28, 1.2, 0.035, 0.015, M.sage, 2);
  backPanel.position.set(0.14, 0.62, -2.982);
  bw.add(backPanel);
  const backBase = rbox(8.28, 0.17, 0.085, 0.022, M.trim, 2);
  backBase.position.set(0.14, 0.085, -2.955);
  bw.add(backBase);
  const backRail = rbox(8.28, 0.085, 0.075, 0.022, M.trim, 2);
  backRail.position.set(0.14, 1.245, -2.96);
  bw.add(backRail);
  for (let i = 0; i <= 10; i++) {
    const x = -3.96 + i * (8.2 / 10);
    const stile = rbox(0.075, 1.02, 0.05, 0.016, M.trim, 2);
    stile.position.set(x, 0.685, -2.955);
    bw.add(stile);
  }
  g.add(bw);

  /* ---- wainscot: left wall ---- */
  const lw = new THREE.Group();
  const leftPanel = rbox(0.035, 1.2, 6.28, 0.015, M.sage, 2);
  leftPanel.position.set(-3.982, 0.62, 0.14);
  lw.add(leftPanel);
  const leftBase = rbox(0.085, 0.17, 6.28, 0.022, M.trim, 2);
  leftBase.position.set(-3.955, 0.085, 0.14);
  lw.add(leftBase);
  const leftRail = rbox(0.075, 0.085, 6.28, 0.022, M.trim, 2);
  leftRail.position.set(-3.96, 1.245, 0.14);
  lw.add(leftRail);
  for (let i = 0; i <= 10; i++) {
    const z = -2.95 + i * (6.18 / 10);
    const stile = rbox(0.05, 1.02, 0.075, 0.016, M.trim, 2);
    stile.position.set(-3.955, 0.685, z);
    lw.add(stile);
  }
  g.add(lw);

  /* ---- tile backsplash ---- */
  const tileW = 3.35, tileH = 0.9;
  const tileMesh = new THREE.Mesh(new THREE.PlaneGeometry(tileW, tileH), M.tile);
  tileMesh.position.set(2.15, 1.26 + tileH / 2, -2.983);
  tileMesh.receiveShadow = true;
  g.add(tileMesh);
  const tileTop = rbox(tileW + 0.08, 0.045, 0.065, 0.016, M.lightWood, 2);
  tileTop.position.set(2.15, 2.185, -2.95);
  g.add(tileTop);
  for (const x of [0.455, 3.845]) {
    const sideTrim = rbox(0.04, tileH, 0.04, 0.012, M.lightWood, 2);
    sideTrim.position.set(x, 1.26 + tileH / 2, -2.972);
    g.add(sideTrim);
  }

  /* ---- window, sign, shelf, rack, clock ---- */
  g.add(buildWindow(M, refs));
  g.add(buildSign(M));
  g.add(buildWallShelf(M));
  g.add(buildBakersRackFull(M));
  g.add(buildClock(M, refs));

  /* ---- copper moulds on the empty wall between clock & sign ---- */
  const mouldGroup = new THREE.Group();
  [[0.28, 3.5, 0.1], [0.05, 3.18, 0.08], [0.44, 3.13, 0.068]].forEach(([x, y, r]) => {
    const m = new THREE.Group();
    m.position.set(x, y, -2.975);
    const dish = lathe([
      [0, 0], [r * 0.55, 0.004], [r * 0.86, 0.016], [r, 0.028], [r * 0.96, 0.034],
      [r * 0.82, 0.026], [r * 0.5, 0.016], [0, 0.014],
    ], M.copper, 28);
    dish.rotation.x = PI / 2;
    m.add(dish);
    const rim = torus(r * 0.97, 0.009, M.brass, 8, 28);
    rim.position.z = 0.032;
    m.add(rim);
    const ring = torus(r * 0.52, 0.006, M.brass, 6, 22);
    ring.position.z = 0.026;
    m.add(ring);
    const hook = torus(0.014, 0.004, M.brass, 6, 12);
    hook.position.set(0, r + 0.03, 0.02);
    m.add(hook);
    const cord = cyl(0.004, 0.004, 0.035, M.brass, 5);
    cord.position.set(0, r + 0.012, 0.018);
    m.add(cord);
    mouldGroup.add(m);
  });
  g.add(mouldGroup);

  /* ---- wall lamps ---- */
  refs.lamps = [];
  for (const x of [0.8, 1.78, 2.76]) {
    const lamp = makeArmLamp(M);
    lamp.group.position.set(x, 2.78, -2.96);
    g.add(lamp.group);
    const light = new THREE.PointLight(0xffbf85, 1.0, 3.2, 2);
    light.position.set(x, 2.62, -2.36);
    light.castShadow = false;
    g.add(light);
    refs.lamps.push({ ...lamp, light });
  }

  /* ---- string lights & bunting ---- */
  g.add(buildStringLights(M, refs));
  g.add(buildBunting(M));

  g.userData.refs = refs;
  return { group: g, refs };
}

/* ------------------------------------------------------------------ */
/*  Complete baker's rack (contents composed cleanly)                  */
/* ------------------------------------------------------------------ */
function buildBakersRackFull(M) {
  const g = new THREE.Group();
  const CX = -0.62, CZ = -2.7;
  const W = 1.06, D = 0.42;

  // frame
  for (const x of [CX - W / 2, CX + W / 2]) {
    for (const z of [CZ - 0.21, CZ + 0.21]) {
      const post = rbox(0.055, 2.34, 0.055, 0.018, M.walnut, 2);
      post.position.set(x, 1.17, z);
      g.add(post);
      const fin = ball(0.042, M.walnut, 14, 10);
      fin.position.set(x, 2.375, z);
      g.add(fin);
    }
  }
  const shelfY = [0.22, 0.74, 1.26, 1.78, 2.3];
  shelfY.forEach((y) => {
    const shelf = rbox(W + 0.1, 0.05, D + 0.04, 0.018, M.lightWood, 2);
    shelf.position.set(CX, y, CZ);
    g.add(shelf);
  });
  for (const x of [CX - W / 2, CX + W / 2]) {
    for (const y of [0.48, 1.0, 1.52, 2.04]) {
      const rail = rbox(0.035, 0.04, D - 0.02, 0.01, M.walnut, 1);
      rail.position.set(x, y, CZ);
      g.add(rail);
    }
  }
  for (const s of [-1, 1]) {
    const brace = rbox(0.035, 1.75, 0.025, 0.01, M.walnut, 1);
    brace.position.set(CX, 1.52, CZ - 0.215);
    brace.rotation.z = s * 0.52;
    g.add(brace);
  }
  const arch = torus(0.34, 0.028, M.walnut, 8, 30, PI);
  arch.position.set(CX, 2.38, CZ - 0.205);
  g.add(arch);
  const archInner = torus(0.24, 0.018, M.brass, 8, 30, PI);
  archInner.position.set(CX, 2.38, CZ - 0.195);
  g.add(archInner);

  const [s0, s1, s2, s3, s4] = shelfY.map((y) => y + 0.025);

  /* ---- bottom shelf: flour sack + basket of boules ---- */
  const sack = makeFlourSack(M);
  sack.position.set(CX - 0.28, s0, CZ + 0.01);
  sack.rotation.y = 0.22;
  g.add(sack);

  const basketB = makeBasket(M, { rTop: 0.21, rBot: 0.15, h: 0.22, handles: false });
  basketB.position.set(CX + 0.26, s0, CZ + 0.01);
  g.add(basketB);
  [[-0.09, 0.02, 0.75, 0.3], [0.09, -0.02, 0.7, -0.4]].forEach(([dx, dz, sc, ry]) => {
    const b = makeBoule(M);
    b.scale.setScalar(sc);
    b.position.set(CX + 0.26 + dx, s0 + 0.025, CZ + 0.01 + dz);
    b.rotation.y = ry;
    g.add(b);
  });

  /* ---- shelf 1: loaves & boule ---- */
  [[-0.93, 0.02, 0.15], [-0.66, -0.01, -0.18]].forEach(([x, dz, ry]) => {
    const loaf = makeLoaf(M);
    loaf.position.set(x, s1, CZ + dz);
    loaf.rotation.y = ry;
    g.add(loaf);
  });
  const boule1 = makeBoule(M);
  boule1.scale.setScalar(0.84);
  boule1.position.set(CX + 0.33, s1, CZ + 0.01);
  boule1.rotation.y = 0.5;
  g.add(boule1);
  // little flour dusting pouch / bread crumbs
  const crumbs = ball(0.035, M.paper, 10, 8);
  crumbs.scale.set(1.1, 0.6, 0.9);
  crumbs.position.set(CX - 0.32, s1 + 0.04, CZ + 0.1);
  g.add(crumbs);

  /* ---- shelf 2: jars, plates, herb ---- */
  const jar1 = makeJar(M, { label: 'BISCUITS', sub: '曲奇', kind: 'cookie', h: 0.185, r: 0.055 });
  jar1.position.set(CX - 0.36, s2, CZ);
  g.add(jar1);
  const can1 = makeCanister(M, { mat: M.butterCeramic, band: M.deepRose, label: 'MIEL', sub: '蜂蜜', h: 0.155, r: 0.05 });
  can1.position.set(CX - 0.17, s2, CZ + 0.02);
  g.add(can1);
  const plates = makePlateStack(M, 3, 0.092, M.rose);
  plates.position.set(CX + 0.02, s2, CZ);
  plates.rotation.y = 0.4;
  g.add(plates);
  const herb = makeSmallPot(M, 'herb', M.pinkCeramic);
  herb.scale.setScalar(0.78);
  herb.position.set(CX + 0.21, s2, CZ);
  g.add(herb);
  const jar2 = makeJar(M, { label: 'BONBONS', sub: '糖果', kind: 'candy', h: 0.165, r: 0.052 });
  jar2.position.set(CX + 0.37, s2, CZ);
  g.add(jar2);

  /* ---- shelf 3: flowers, cookie basket, sugar, jam ---- */
  const flowerPot = makeSmallPot(M, 'flower', M.butterCeramic);
  flowerPot.scale.setScalar(0.85);
  flowerPot.position.set(CX - 0.35, s3, CZ);
  g.add(flowerPot);
  const basketC = makeBasket(M, { rTop: 0.165, rBot: 0.115, h: 0.16, handles: true });
  basketC.position.set(CX - 0.02, s3, CZ + 0.01);
  g.add(basketC);
  [[-0.05, 0.0, 0.3], [0.06, -0.03, 1.5], [0.0, 0.05, 2.6]].forEach(([dx, dz, ry]) => {
    const c = makeCookie(M);
    c.scale.setScalar(0.95);
    c.position.set(CX - 0.02 + dx, s3 + 0.04, CZ + 0.01 + dz);
    c.rotation.y = ry;
    g.add(c);
  });
  const sugar = makeCanister(M, { mat: M.creamCeramic, band: M.mintDeep, label: 'SUCRE', sub: '细砂糖', h: 0.16, r: 0.05 });
  sugar.position.set(CX + 0.22, s3, CZ + 0.01);
  g.add(sugar);
  const jam = makeJar(M, { label: 'CONFITURE', sub: '莓果酱', kind: 'jam', fillMat: M.fillingBerry, h: 0.155, r: 0.052 });
  jam.position.set(CX + 0.38, s3, CZ + 0.03);
  g.add(jam);

  /* ---- top shelf: rattan basket with baguettes + trailing plant ---- */
  const topBasket = makeBasket(M, { rTop: 0.24, rBot: 0.17, h: 0.19, handles: true });
  topBasket.position.set(CX - 0.17, s4, CZ);
  g.add(topBasket);
  for (const [dz, ry, dy] of [[-0.05, 0.1, 0.08], [0.05, -0.15, 0.13]]) {
    const bag = makeBaguette(M, 0.62, 0.05);
    bag.position.set(CX - 0.17, s4 + 0.18 + dy, CZ + dz);
    bag.rotation.y = ry;
    bag.rotation.z = 0.04;
    g.add(bag);
  }
  const trail = makeTrailingPlant(M, { potMat: M.mintCeramic, vineLen: 0.42 });
  trail.scale.setScalar(0.82);
  trail.position.set(CX + 0.32, s4, CZ + 0.02);
  trail.rotation.y = 0.2;
  g.add(trail);

  return g;
}
