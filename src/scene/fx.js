import * as THREE from 'three';
import { dustTexture, steamTexture, heartTexture, zzzTexture } from '../lib/textures.js';
import { rng } from '../lib/utils.js';

/** Warm floating dust motes catching the light. */
export function createDust(count = 140) {
  const rnd = rng(1234);
  const pos = new Float32Array(count * 3);
  const base = [];
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = -4.2 + rnd() * 8.4;
    const y = 0.25 + rnd() * 3.9;
    const z = -2.8 + rnd() * 6.0;
    base.push([x, y, z]);
    phases[i] = rnd() * Math.PI * 2;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: dustTexture(),
    size: 0.06,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: 0xffe2b4,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const ref = { points, mat, base, phases, count };
  ref.update = (t) => {
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const [bx, by, bz] = base[i];
      const ph = phases[i];
      arr[i * 3] = bx + Math.sin(t * 0.22 + ph) * 0.14 + Math.sin(t * 0.05 + ph * 2) * 0.08;
      arr[i * 3 + 1] = by + Math.sin(t * 0.3 + ph * 1.7) * 0.12;
      arr[i * 3 + 2] = bz + Math.cos(t * 0.19 + ph) * 0.12;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = 0.45 + Math.sin(t * 0.7) * 0.12;
  };
  return ref;
}

/** Soft looping steam puffs over coffee cups. */
export function createSteam(anchors, perSource = 5) {
  const group = new THREE.Group();
  const tex = steamTexture();
  const puffs = [];
  anchors.forEach((anchor, si) => {
    for (let i = 0; i < perSource; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex, transparent: true, opacity: 0, depthWrite: false, color: 0xfffaf2,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      group.add(sprite);
      puffs.push({
        sprite, mat, anchor,
        offset: i / perSource + si * 0.17,
        sway: 0.022 + (i % 3) * 0.008,
        size: 0.075 + (i % 2) * 0.02,
        speed: 0.26 + (i % 3) * 0.03,
      });
    }
  });
  return {
    group,
    update(dt, t) {
      for (const p of puffs) {
        const phase = (t * p.speed + p.offset) % 1;
        const a = p.anchor;
        p.sprite.visible = true;
        p.sprite.position.set(
          a.x + Math.sin(phase * 5.2 + p.offset * 13) * p.sway * (0.4 + phase),
          a.y + phase * 0.32,
          a.z + Math.cos(phase * 4.1 + p.offset * 9) * p.sway * 0.6
        );
        const sc = p.size + phase * 0.2;
        p.sprite.scale.set(sc * 1.5, sc * 2.0, 1);
        p.mat.opacity = Math.pow(Math.sin(Math.PI * Math.min(1, phase * 1.08)), 0.85) * 0.36 * (1 - phase * 0.35);
      }
    },
  };
}

/** Pool of floating hearts for click feedback. */
export function createHearts(max = 64) {
  const group = new THREE.Group();
  const tex = heartTexture();
  const items = [];
  for (let i = 0; i < max; i++) {
    const mat = new THREE.SpriteMaterial({
      map: tex, transparent: true, opacity: 0, depthWrite: false, color: 0xffffff,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    group.add(sprite);
    items.push({
      sprite, mat, alive: false, age: 0, life: 1.3,
      vel: new THREE.Vector3(), spin: 0, rot: 0, size: 0.2, sway: 0,
    });
  }
  let cursor = 0;
  const rnd = rng(88);
  function spawn(position, count = 7) {
    for (let k = 0; k < count; k++) {
      const it = items[cursor];
      cursor = (cursor + 1) % max;
      it.alive = true;
      it.age = 0;
      it.life = 1.05 + rnd() * 0.6;
      it.size = 0.13 + rnd() * 0.12;
      it.rot = (rnd() - 0.5) * 0.5;
      it.spin = (rnd() - 0.5) * 1.6;
      it.sway = rnd() * Math.PI * 2;
      const ang = rnd() * Math.PI * 2;
      const spread = 0.12 + rnd() * 0.26;
      it.vel.set(Math.cos(ang) * spread, 0.5 + rnd() * 0.45, Math.sin(ang) * spread);
      it.sprite.position.set(
        position.x + (rnd() - 0.5) * 0.1,
        position.y + rnd() * 0.08,
        position.z + (rnd() - 0.5) * 0.1
      );
      it.sprite.material.color.setHex(k % 3 === 0 ? 0xffd0d8 : 0xffffff);
      it.sprite.visible = true;
    }
  }
  function update(dt) {
    for (const it of items) {
      if (!it.alive) continue;
      it.age += dt;
      const p = it.age / it.life;
      if (p >= 1) {
        it.alive = false;
        it.sprite.visible = false;
        continue;
      }
      // decelerating rise + gentle horizontal drift
      it.sprite.position.x += (it.vel.x + Math.sin(it.age * 3.4 + it.sway) * 0.1) * dt;
      it.sprite.position.y += it.vel.y * (1 - p * 0.55) * dt;
      it.sprite.position.z += (it.vel.z + Math.cos(it.age * 2.8 + it.sway) * 0.08) * dt;
      it.rot += it.spin * dt;
      it.sprite.material.rotation = it.rot;
      const grow = Math.min(1, p / 0.16);
      const sc = it.size * (0.5 + grow * 0.65) * (1 + Math.sin(p * Math.PI) * 0.18);
      it.sprite.scale.set(sc, sc, 1);
      it.mat.opacity = p < 0.12 ? p / 0.12 : 1 - Math.pow((p - 0.12) / 0.88, 1.6);
    }
  }
  return { group, spawn, update };
}

/** Sleepy "z z z" floating above the cat. */
export function createZzz(basePos) {
  const group = new THREE.Group();
  const tex = zzzTexture();
  const items = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    group.add(sprite);
    items.push({ sprite, mat, offset: i / 3 });
  }
  return {
    group,
    update(dt, t) {
      for (const it of items) {
        const p = (t * 0.2 + it.offset) % 1;
        it.sprite.visible = true;
        it.sprite.position.set(
          basePos.x + 0.05 + Math.sin(p * 5.2 + it.offset * 6) * 0.035 + p * 0.2,
          basePos.y + p * 0.34,
          basePos.z + 0.04 + it.offset * 0.03
        );
        const sc = 0.085 + p * 0.11;
        it.sprite.scale.set(sc, sc, 1);
        it.mat.opacity = Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.04)), 0.85) * 0.92;
        it.mat.rotation = -0.12 + Math.sin(p * 4 + it.offset * 4) * 0.1;
      }
    },
  };
}
