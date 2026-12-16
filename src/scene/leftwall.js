import * as THREE from 'three';
import {
  PI, TAU, rbox, cyl, ball, tube, torus, lathe, archShape, archFrameGeo, fluteGeo,
} from '../lib/utils.js';
import {
  menuTexture, openSignTexture, artTexture, doorGlowTexture, doormatTexture,
  welcomeTexture,
} from '../lib/textures.js';
import {
  canvasMat, labelPlane, makeSmallPot, makeJar, makeTrailingPlant, makeCup,
} from './props.js';

/* ------------------------------------------------------------------ */
/*  Arched door on the left wall                                       */
/* ------------------------------------------------------------------ */
function buildDoor(M, refs) {
  const g = new THREE.Group();
  g.position.set(-3.955, 0, 0.2);
  g.rotation.y = PI / 2; // local +z -> world +x (into the room), local +x -> world -z

  const FOOT = 0.02;
  // frame
  const frameGeo = archFrameGeo(1.34, 2.38, 1.06, 2.2, 0.15, 0.016);
  const frame = new THREE.Mesh(frameGeo, M.trim);
  frame.position.set(0, FOOT, -0.01);
  frame.castShadow = true;
  frame.receiveShadow = true;
  g.add(frame);
  // accent inner bead
  const beadGeo = archFrameGeo(1.12, 2.27, 1.06, 2.2, 0.035, 0.004);
  const bead = new THREE.Mesh(beadGeo, M.gold);
  bead.position.set(0, FOOT, 0.065);
  g.add(bead);

  // leaf
  const leafShape = archShape(1.02, 2.16);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.055, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012,
    bevelSegments: 2, curveSegments: 36,
  });
  const leafMat = M.machinePink.clone();
  leafMat.color.set(0xf2b3c0);
  const leaf = new THREE.Mesh(leafGeo, leafMat);
  leaf.position.set(0, FOOT + 0.015, 0.0);
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  g.add(leaf);
  const leafFront = 0.055 + 0.014;

  // recessed panels (two columns, two rows)
  const panel = (x, y, w, h) => {
    const outer = rbox(w + 0.055, h + 0.055, 0.024, 0.014, M.trim, 2);
    outer.position.set(x, y, leafFront + 0.002);
    g.add(outer);
    const inner = rbox(w, h, 0.034, 0.018, leafMat, 2);
    inner.position.set(x, y, leafFront + 0.008);
    g.add(inner);
    // decorative inner pin line
    const pin = rbox(w - 0.11, h - 0.11, 0.012, 0.02, M.machinePink, 2);
    pin.position.set(x, y, leafFront + 0.026);
    g.add(pin);
  };
  for (const sx of [-0.225, 0.225]) {
    panel(sx, 0.47, 0.3, 0.5);
    panel(sx, 1.06, 0.3, 0.36);
  }

  // door window
  const winBottom = 1.43;
  const winW = 0.42, winH = 0.46;
  const glowTex = doorGlowTexture();
  const glowShape = archShape(winW, winH);
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, toneMapped: true });
  glowTex.wrapS = glowTex.wrapT = THREE.ClampToEdgeWrapping;
  glowTex.repeat.set(1 / winW, 1 / winH);
  glowTex.offset.set(0.5, 0);
  const glowMesh = new THREE.Mesh(new THREE.ShapeGeometry(glowShape, 32), glowMat);
  glowMesh.position.set(0, winBottom, leafFront + 0.004);
  g.add(glowMesh);
  refs.doorGlowMat = glowMat;

  const winGlass = new THREE.Mesh(new THREE.ShapeGeometry(glowShape, 32), M.glass);
  winGlass.position.set(0, winBottom, leafFront + 0.03);
  winGlass.castShadow = false;
  g.add(winGlass);

  const winFrame = new THREE.Mesh(archFrameGeo(winW + 0.12, winH + 0.12, winW, winH, 0.055, 0.012), M.trim);
  winFrame.position.set(0, winBottom, leafFront + 0.02);
  g.add(winFrame);
  // window mullions
  const mv = rbox(0.024, winH - 0.03, 0.028, 0.008, M.trim, 1);
  mv.position.set(0, winBottom + (winH - 0.03) / 2, leafFront + 0.028);
  g.add(mv);
  const mh = rbox(winW - 0.03, 0.024, 0.028, 0.008, M.trim, 1);
  mh.position.set(0, winBottom + 0.24, leafFront + 0.028);
  g.add(mh);

  // hanging "OUVERT" sign
  const sign = new THREE.Group();
  sign.position.set(0, winBottom + 0.19, leafFront + 0.075);
  const signCard = rbox(0.3, 0.2, 0.012, 0.006, M.creamPaint, 1);
  sign.add(signCard);
  const signTex = openSignTexture();
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex, transparent: true, roughness: 0.85, side: THREE.DoubleSide,
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), signMat);
  signFace.position.z = 0.0075;
  sign.add(signFace);
  const signBack = signFace.clone();
  signBack.position.z = -0.0075;
  signBack.rotation.y = PI;
  sign.add(signBack);
  sign.rotation.z = -0.07;
  g.add(sign);
  // strings to a hook
  const hook = ball(0.022, M.brass, 10, 8);
  hook.position.set(0, winBottom + winH - 0.01, leafFront + 0.07);
  g.add(hook);
  for (const sx of [-0.11, 0.11]) {
    const str = cyl(0.0045, 0.0045, 0.16, M.paperKraft, 6);
    str.position.set(sx + 0.012, winBottom + winH - 0.07, leafFront + 0.073);
    str.rotation.z = sx * -0.45;
    g.add(str);
  }
  refs.doorSign = sign;

  // knob + keyhole
  const rose = cyl(0.042, 0.045, 0.018, M.brass, 20);
  rose.rotation.x = PI / 2;
  rose.position.set(0.385, 1.0, leafFront + 0.012);
  g.add(rose);
  const knob = ball(0.042, M.brass, 18, 14);
  knob.position.set(0.385, 1.0, leafFront + 0.055);
  g.add(knob);
  const knobStem = cyl(0.016, 0.022, 0.045, M.brass, 12);
  knobStem.rotation.x = PI / 2;
  knobStem.position.set(0.385, 1.0, leafFront + 0.03);
  g.add(knobStem);
  const keyPlate = rbox(0.055, 0.1, 0.014, 0.01, M.brass, 2);
  keyPlate.position.set(0.385, 0.83, leafFront + 0.008);
  g.add(keyPlate);
  const keyHole = ball(0.011, M.dark, 8, 6);
  keyHole.position.set(0.385, 0.835, leafFront + 0.018);
  g.add(keyHole);
  // mail slot
  const slotFrame = rbox(0.24, 0.07, 0.014, 0.01, M.brass, 2);
  slotFrame.position.set(0, 0.82, leafFront + 0.008);
  g.add(slotFrame);
  const slotHole = rbox(0.17, 0.022, 0.006, 0.004, M.dark, 1);
  slotHole.position.set(0, 0.82, leafFront + 0.017);
  g.add(slotHole);

  // hinges
  for (const y of [0.36, 1.05, 1.76]) {
    const hinge = rbox(0.04, 0.13, 0.025, 0.008, M.brass, 1);
    hinge.position.set(-0.492, y, leafFront + 0.012);
    g.add(hinge);
  }

  // small heart on the kick plate
  const heartMat = M.deepRose;
  const hg = new THREE.Group();
  for (const sx of [-1, 1]) {
    const lobe = ball(0.022, heartMat, 10, 8);
    lobe.position.set(sx * 0.018, 0.02, 0);
    hg.add(lobe);
  }
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.048, 4), heartMat);
  tip.rotation.x = PI;
  tip.rotation.y = PI / 4;
  tip.position.y = -0.018;
  tip.scale.z = 0.4;
  hg.add(tip);
  hg.rotation.x = 0.0;
  hg.position.set(0, 0.16, leafFront + 0.02);
  g.add(hg);

  return g;
}

/* ------------------------------------------------------------------ */
/*  Chalkboard menu on the left wall                                   */
/* ------------------------------------------------------------------ */
function buildMenuBoard(M, refs) {
  const g = new THREE.Group();
  g.position.set(-3.95, 0, -1.45);
  g.rotation.y = PI / 2;
  const board = new THREE.Group();
  board.position.set(0, 2.22, 0.04);

  const frame = rbox(0.98, 1.32, 0.06, 0.022, M.walnut, 2);
  board.add(frame);
  const innerWood = rbox(0.88, 1.23, 0.07, 0.012, M.walnutDark, 1);
  board.add(innerWood);
  const chalk = labelPlane(menuTexture(), 0.82, 1.16, { roughness: 0.93 });
  chalk.position.set(0, 0, 0.037);
  board.add(chalk);
  // tiny chalk ledge at bottom
  const ledge = rbox(0.7, 0.03, 0.1, 0.012, M.wood, 2);
  ledge.position.set(0, -0.675, 0.085);
  board.add(ledge);
  const chalkStick = cyl(0.012, 0.012, 0.09, M.creamPaint, 8);
  chalkStick.rotation.z = PI / 2;
  chalkStick.position.set(-0.14, -0.66, 0.11);
  board.add(chalkStick);
  const chalkStick2 = cyl(0.011, 0.011, 0.06, M.pinkCeramic, 8);
  chalkStick2.rotation.z = PI / 2;
  chalkStick2.position.set(0.01, -0.66, 0.105);
  board.add(chalkStick2);

  board.rotation.z = 0.016;
  g.add(board);

  // twine & nail
  const nail = ball(0.026, M.brass, 10, 8);
  nail.position.set(0, 3.02, 0.035);
  g.add(nail);
  for (const sx of [-1, 1]) {
    const str = cyl(0.006, 0.006, 0.34, M.paperKraft, 6);
    str.position.set(sx * 0.16, 2.985, 0.045);
    str.rotation.z = sx * 0.5;
    g.add(str);
  }
  refs.menuBoard = board;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Gallery wall                                                       */
/* ------------------------------------------------------------------ */
function buildGallery(M) {
  const g = new THREE.Group();
  const frames = [
    { z: 1.53, y: 2.34, w: 0.46, h: 0.58, kind: 'croissant', mat: M.gold, tilt: -0.02 },
    { z: 2.08, y: 2.15, w: 0.38, h: 0.48, kind: 'cupcake', mat: M.creamPaint, tilt: 0.025 },
    { z: 2.64, y: 2.4, w: 0.43, h: 0.54, kind: 'wheat', mat: M.walnut, tilt: 0.015 },
  ];
  frames.forEach(({ z, y, w, h, kind, mat, tilt }) => {
    const fg = new THREE.Group();
    fg.position.set(-3.94, y, z);
    fg.rotation.y = PI / 2;
    fg.rotation.z = tilt;
    const frame = rbox(w, h, 0.045, 0.016, mat, 2);
    fg.add(frame);
    const matte = labelPlane(artTexture(kind), w - 0.085, h - 0.085, { roughness: 0.88 });
    matte.position.z = 0.024;
    fg.add(matte);
    // glass sheen
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.07, h - 0.07), M.glass);
    glass.position.z = 0.028;
    glass.castShadow = false;
    fg.add(glass);
    // nail & wire
    const nail = ball(0.02, M.brass, 8, 6);
    nail.position.set(0, h / 2 + 0.11, 0.02);
    fg.add(nail);
    for (const sx of [-1, 1]) {
      const str = cyl(0.004, 0.004, 0.17, M.paperKraft, 5);
      str.position.set(sx * 0.08, h / 2 + 0.05, 0.02);
      str.rotation.z = sx * 0.5;
      fg.add(str);
    }
    g.add(fg);
  });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Doormat                                                            */
/* ------------------------------------------------------------------ */
function buildDoormat(M) {
  const g = new THREE.Group();
  const mat = rbox(0.72, 0.035, 1.18, 0.03, M.basketDark, 2);
  mat.position.set(-3.47, 0.018, 0.2);
  g.add(mat);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.1), canvasMat(doormatTexture(), { roughness: 0.98 }));
  top.rotation.x = -PI / 2;
  top.position.set(-3.47, 0.037, 0.2);
  top.receiveShadow = true;
  g.add(top);
  return g;
}

/** Small peg rail with a hanging tote & baguette near the door. */
function buildPegRail(M) {
  const g = new THREE.Group();
  g.position.set(-3.94, 1.92, 1.06);
  g.rotation.y = PI / 2;
  const rail = rbox(0.62, 0.1, 0.045, 0.02, M.wood, 2);
  g.add(rail);
  for (const x of [-0.22, 0.0, 0.22]) {
    const peg = cyl(0.022, 0.026, 0.09, M.wood, 12);
    peg.rotation.x = PI / 2;
    peg.position.set(x, 0.01, 0.07);
    g.add(peg);
    const knobP = ball(0.03, M.wood, 12, 10);
    knobP.position.set(x, 0.01, 0.115);
    g.add(knobP);
  }
  // hanging tote bag on the middle peg
  const bag = new THREE.Group();
  bag.position.set(0.0, 0.0, 0.12);
  bag.rotation.z = 0.025;
  const bagMat = M.machinePink.clone();
  bagMat.color.set(0xeb9aa9);
  const body = rbox(0.25, 0.27, 0.085, 0.035, bagMat, 3);
  body.position.y = -0.37;
  bag.add(body);
  const pocket = rbox(0.15, 0.125, 0.03, 0.015, M.cream, 2);
  pocket.position.set(0, -0.425, 0.048);
  bag.add(pocket);
  const patch = rbox(0.07, 0.045, 0.012, 0.01, M.rose, 1);
  patch.position.set(0, -0.43, 0.066);
  bag.add(patch);
  // straps: two cords from bag top up to the peg
  for (const sx of [-1, 1]) {
    const strap = tube([[sx * 0.075, -0.235, 0.0], [sx * 0.06, -0.13, 0.02], [sx * 0.012, -0.025, 0.04]], 0.012, M.woodWarm, 12, 6);
    bag.add(strap);
  }
  // baguette peeking out
  const baguette = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.36, 5, 12), M.crust);
  stick.position.y = 0.22;
  stick.castShadow = true;
  baguette.add(stick);
  for (let i = 0; i < 3; i++) {
    const slash = ball(0.011, M.crustLight, 8, 6);
    slash.scale.set(0.8, 2.0, 0.5);
    slash.position.set(0.032, 0.12 + i * 0.095, 0);
    slash.rotation.z = -0.3;
    baguette.add(slash);
  }
  baguette.position.set(0.025, -0.27, -0.01);
  baguette.rotation.z = 0.24;
  bag.add(baguette);
  g.add(bag);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Welcome plaque above the door                                      */
/* ------------------------------------------------------------------ */
function buildWelcomePlaque(M) {
  const g = new THREE.Group();
  g.position.set(-3.945, 0, 0.2);
  g.rotation.y = PI / 2;
  const frame = rbox(0.9, 0.3, 0.05, 0.02, M.walnut, 2);
  frame.position.set(0, 2.74, 0.035);
  g.add(frame);
  const inner = rbox(0.82, 0.235, 0.06, 0.012, M.creamPaint, 2);
  inner.position.set(0, 2.74, 0.04);
  g.add(inner);
  const art = labelPlane(welcomeTexture(), 0.78, 0.205, { roughness: 0.85 });
  art.position.set(0, 2.74, 0.073);
  g.add(art);
  for (const sx of [-1, 1]) {
    const screw = ball(0.018, M.brass, 10, 8);
    screw.position.set(sx * 0.42, 2.85, 0.065);
    g.add(screw);
  }
  // little hanging brass bell
  const cord = cyl(0.004, 0.004, 0.085, M.brass, 6);
  cord.position.set(0, 2.565, 0.06);
  g.add(cord);
  const bell = lathe([
    [0.05, 0.02], [0.049, 0.03], [0.04, 0.055], [0.025, 0.072], [0.01, 0.08], [0, 0.08],
  ], M.gold, 24);
  bell.position.set(0, 2.45, 0.06);
  bell.rotation.x = PI;
  g.add(bell);
  const clapper = ball(0.016, M.brassDark, 10, 8);
  clapper.position.set(0, 2.44, 0.06);
  g.add(clapper);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Small corner shelf above the monstera                              */
/* ------------------------------------------------------------------ */
function buildCornerShelf(M) {
  const g = new THREE.Group();
  g.position.set(-3.95, 0, -2.55);
  g.rotation.y = PI / 2;
  const y = 2.36;
  const shelf = rbox(0.74, 0.05, 0.24, 0.018, M.lightWood, 2);
  shelf.position.set(0, y, 0.12);
  g.add(shelf);
  for (const sx of [-0.28, 0.28]) {
    const bar = rbox(0.03, 0.03, 0.2, 0.01, M.brass, 1);
    bar.position.set(sx, y - 0.04, 0.1);
    g.add(bar);
    g.add(tube([[sx, y - 0.16, 0.02], [sx, y - 0.05, 0.2]], 0.013, M.brass, 6, 6));
  }
  const top = y + 0.025;
  const plant = makeSmallPot(M, 'flower', M.butterCeramic);
  plant.scale.setScalar(0.8);
  plant.position.set(-0.21, top, 0.12);
  g.add(plant);
  const jam = makeJar(M, { label: 'CONFITURE', sub: '果酱', kind: 'jam', fillMat: M.icingLemon, h: 0.125, r: 0.05 });
  jam.position.set(0.02, top, 0.12);
  g.add(jam);
  const trailing = makeTrailingPlant(M, { potMat: M.pinkCeramic, vineLen: 0.34 });
  trailing.scale.setScalar(0.66);
  trailing.position.set(0.25, top, 0.12);
  trailing.rotation.y = 0.5;
  g.add(trailing);
  // tiny framed print leaning against the wall
  const frame = new THREE.Group();
  const fr = rbox(0.17, 0.22, 0.028, 0.01, M.gold, 2);
  frame.add(fr);
  const art = labelPlane(artTexture('cupcake'), 0.12, 0.16);
  art.position.z = 0.015;
  frame.add(art);
  frame.position.set(-0.06, top + 0.11, 0.02);
  frame.rotation.set(-0.16, 0.02, -0.04);
  g.add(frame);
  return g;
}

/* ------------------------------------------------------------------ */
/*  Decorative wall plates above the gallery frames                    */
/* ------------------------------------------------------------------ */
function buildWallPlates(M) {
  const g = new THREE.Group();
  g.position.set(-3.945, 0, 0);
  g.rotation.y = PI / 2;
  const specs = [
    { z: 1.42, y: 3.08, r: 0.105, rim: M.rose, ring: M.sageDeep },
    { z: 1.76, y: 2.97, r: 0.085, rim: M.mintDeep, ring: M.gold },
    { z: 2.06, y: 3.12, r: 0.098, rim: M.butter, ring: M.deepRose },
  ];
  specs.forEach(({ z, y, r, rim, ring }) => {
    const pg = new THREE.Group();
    pg.position.set(z, y, 0.035);
    const plate = lathe([
      [0, 0], [r * 0.5, 0.004], [r * 0.86, 0.016], [r, 0.026], [r * 0.975, 0.032],
      [r * 0.85, 0.026], [r * 0.5, 0.018], [0, 0.016],
    ], M.creamCeramic, 36);
    pg.add(plate);
    const rimRing = torus(r * 0.965, 0.011, rim, 8, 36);
    rimRing.position.z = 0.03;
    pg.add(rimRing);
    const decorRing = torus(r * 0.52, 0.007, ring, 6, 28);
    decorRing.position.z = 0.024;
    pg.add(decorRing);
    const center = ball(r * 0.2, rim, 12, 8);
    center.scale.z = 0.35;
    center.position.z = 0.027;
    pg.add(center);
    // little wall hook & ribbon
    const nail = ball(0.018, M.brass, 8, 6);
    nail.position.set(0, r + 0.05, 0.0);
    pg.add(nail);
    for (const sx of [-1, 1]) {
      const ribbon = cyl(0.004, 0.004, 0.1, M.rose, 5);
      ribbon.position.set(sx * 0.03, r + 0.005, 0.004);
      ribbon.rotation.z = sx * 0.5;
      pg.add(ribbon);
    }
    g.add(pg);
  });
  return g;
}

export function buildLeftWallDecor(M, refs) {
  const g = new THREE.Group();
  g.add(buildDoor(M, refs));
  g.add(buildMenuBoard(M, refs));
  g.add(buildGallery(M));
  g.add(buildDoormat(M));
  g.add(buildPegRail(M));
  g.add(buildWelcomePlaque(M));
  g.add(buildCornerShelf(M));
  g.add(buildWallPlates(M));
  return g;
}
