import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Draw-call optimizer.
 *
 * The diorama is built from ~1900 small, individually animated-friendly meshes.
 * To keep the scene smooth on integrated GPUs we bake static geometry together
 * per material:
 *   1. inside every interactive treat group (so a croissant still hops as one
 *      group, but is drawn with only a handful of meshes),
 *   2. globally for all remaining static scenery.
 * Transparent glass, sprites, points and explicitly excluded (animated) nodes
 * are left untouched.
 */

function isMergeableMesh(obj) {
  if (!obj.isMesh || obj.isInstancedMesh || obj.isSkinnedMesh) return false;
  const mat = obj.material;
  if (!mat || Array.isArray(mat)) return false;
  if (mat.transparent || mat.isShaderMaterial) return false;
  if (!obj.geometry || !obj.geometry.attributes || !obj.geometry.attributes.position) return false;
  return true;
}

function bucketKey(mesh) {
  return `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
}

function normalizeGeometry(mesh, matrix) {
  let geo = mesh.geometry.clone();
  geo.applyMatrix4(matrix);
  if (geo.index) geo = geo.toNonIndexed();
  // keep only the attributes every geometry shares
  for (const name of Object.keys(geo.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') {
      geo.deleteAttribute(name);
    }
  }
  if (!geo.attributes.normal) geo.computeVertexNormals();
  if (!geo.attributes.uv) {
    const count = geo.attributes.position.count;
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  geo.morphAttributes = {};
  geo.clearGroups();
  geo.boundingBox = null;
  geo.boundingSphere = null;
  return geo;
}

function addToBucket(buckets, mesh, matrix) {
  const key = bucketKey(mesh);
  let b = buckets.get(key);
  if (!b) {
    b = { material: mesh.material, cast: mesh.castShadow, receive: mesh.receiveShadow, items: [], geos: [] };
    buckets.set(key, b);
  }
  b.items.push(mesh);
  b.geos.push(normalizeGeometry(mesh, matrix));
}

function flushBuckets(buckets, target, tag) {
  let mergedCount = 0;
  let removedCount = 0;
  for (const b of buckets.values()) {
    if (b.items.length < 2) {
      // nothing to gain, dispose the cloned geometries and keep originals
      b.geos.forEach((g) => g.dispose());
      continue;
    }
    const merged = mergeGeometries(b.geos, false);
    b.geos.forEach((g) => g.dispose());
    if (!merged) {
      console.warn(`[optimize] merge failed for ${tag}`);
      continue;
    }
    merged.computeBoundingSphere();
    merged.computeBoundingBox();
    const mesh = new THREE.Mesh(merged, b.material);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    mesh.name = `merged-${tag}`;
    target.add(mesh);
    for (const item of b.items) {
      if (item.parent) item.parent.remove(item);
      item.geometry.dispose();
      removedCount++;
    }
    mergedCount++;
  }
  return { mergedCount, removedCount };
}

/** Merge the (static) children of one interactive group, keeping root transforms. */
function mergeInsideGroup(root) {
  root.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const meshes = [];
  root.traverse((o) => {
    if (o !== root && isMergeableMesh(o)) meshes.push(o);
  });
  if (meshes.length < 2) return;
  const buckets = new Map();
  for (const m of meshes) {
    const local = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    addToBucket(buckets, m, local);
  }
  flushBuckets(buckets, root, 'treat');
}

export function optimizeScene(scene, excludeRoots = []) {
  scene.updateMatrixWorld(true);

  // find interactive roots
  const treatRoots = [];
  scene.traverse((o) => {
    if (o.userData && o.userData.treat) treatRoots.push(o);
  });

  // 1) compact each treat group (skip the cat, whose parts are animated)
  for (const root of treatRoots) {
    if (root.userData.catRig) continue;
    mergeInsideGroup(root);
  }

  // 2) global static merge
  const excluded = new Set();
  const markSubtree = (node) => {
    if (!node) return;
    node.traverse((c) => excluded.add(c));
  };
  treatRoots.forEach(markSubtree);
  excludeRoots.forEach(markSubtree);

  const buckets = new Map();
  const allMeshes = [];
  scene.traverse((o) => { if (isMergeableMesh(o)) allMeshes.push(o); });

  for (const m of allMeshes) {
    if (excluded.has(m)) continue;
    // skip anything whose ancestor is excluded
    let anc = m.parent;
    let skip = false;
    while (anc) {
      if (excluded.has(anc)) { skip = true; break; }
      anc = anc.parent;
    }
    if (skip) continue;
    addToBucket(buckets, m, m.matrixWorld);
  }
  const res = flushBuckets(buckets, scene, 'static');
  scene.updateMatrixWorld(true);
  return res;
}
