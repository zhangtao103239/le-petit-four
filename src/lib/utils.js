import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const TAU = Math.PI * 2;
export const PI = Math.PI;

/** Deterministic pseudo-random generator (mulberry32). */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rounded box mesh with arm-friendly radius clamping. */
export function rbox(w, h, d, radius, mat, seg = 2) {
  const r = Math.max(0.001, Math.min(radius, Math.min(w, h, d) * 0.49));
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function box(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cyl(rTop, rBottom, h, mat, seg = 24, open = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function ball(r, mat, ws = 20, hs = 14) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Lathe mesh from [[radius, y], ...] profile. */
export function lathe(profile, mat, seg = 32) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Tube along a smooth curve through [x,y,z] points. */
export function tube(points, radius, mat, tubular = 28, radial = 8, closed = false, tension = 0.5) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2]))),
    closed,
    'catmullrom',
    tension
  );
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, tubular, radius, radial, closed), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function torus(r, tubeR, mat, seg = 10, rad = 32, arc = TAU) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, tubeR, seg, rad, arc), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function plane(w, h, mat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
}

/** Position helper. */
export function put(obj, x = 0, y = 0, z = 0, parent = null) {
  obj.position.set(x, y, z);
  if (parent) parent.add(obj);
  return obj;
}

/** Create a group positioned in its parent. */
export function group(x = 0, y = 0, z = 0, parent = null, ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  if (parent) parent.add(g);
  return g;
}

/** Traverse + set shadow flags. */
export function castShadow(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast;
      o.receiveShadow = receive;
    }
  });
  return obj;
}

/** Set receiveShadow only (for walls, big surfaces). */
export function receiveOnly(obj) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = true;
    }
  });
  return obj;
}

/** Arch shape (flat bottom, semicircular top), origin at bottom center. */
export function archShape(w, h) {
  const r = w / 2;
  const rectH = Math.max(0, h - r);
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, rectH);
  s.absarc(0, rectH, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  return s;
}

/** Arch frame: outer arch with an inner arch hole, extruded. */
export function archFrameGeo(wOuter, hOuter, wInner, hInner, depth, bevel = 0.012) {
  const outer = archShape(wOuter, hOuter);
  const inner = archShape(wInner, hInner);
  inner.getPoints(48).reverse(); // hole as path (reverse order)
  // build hole path manually for reliability
  const hole = new THREE.Path();
  const r = wInner / 2;
  const rectH = hInner - r;
  hole.moveTo(-r, 0);
  hole.lineTo(-r, rectH);
  hole.absarc(0, rectH, r, Math.PI, 0, true);
  hole.lineTo(r, 0);
  hole.lineTo(-r, 0);
  outer.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 40,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/** Modify an existing cylinder/lathe geometry radially to add fluting. */
export function fluteGeo(geo, lobes = 12, amp = 0.05, phase = 0) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 1e-5) continue;
    const a = Math.atan2(z, x);
    const s = 1 + amp * Math.sin(a * lobes + phase);
    pos.setX(i, x * s);
    pos.setZ(i, z * s);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Spiral curve (used by cinnamon rolls & icing). */
export class SpiralCurve extends THREE.Curve {
  constructor(turns = 2, r0 = 0.02, r1 = 0.085, y = 0) {
    super();
    this.turns = turns;
    this.r0 = r0;
    this.r1 = r1;
    this.y = y;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const a = -t * this.turns * TAU + 0.6;
    const r = this.r0 + (this.r1 - this.r0) * t;
    return target.set(Math.cos(a) * r, this.y, Math.sin(a) * r);
  }
}

/** Smooth spiral tube. */
export function spiralTube(turns, r0, r1, y, tubeR, mat, tubular = 60) {
  const geo = new THREE.TubeGeometry(new SpiralCurve(turns, r0, r1, y), tubular, tubeR, 8, false);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Soft contact-shadow blob texture-like plane material is in fx.js. */

/** Register an interactive treat on a root group. */
export function markTreat(root, treat, meshRoots) {
  if (treat) root.userData.treat = treat;
  if (meshRoots) root.traverse((o) => { if (o.isMesh) o.userData.root = root; });
  return root;
}
