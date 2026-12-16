import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { createMaterials } from './lib/materials.js';
import { softShadowTexture } from './lib/textures.js';
import { buildRoom } from './scene/room.js';
import { buildLeftWallDecor } from './scene/leftwall.js';
import { buildBackCounter, buildDisplayCase } from './scene/counter.js';
import { buildSetDressing } from './scene/seating.js';
import { createDust, createSteam, createHearts, createZzz } from './scene/fx.js';
import { optimizeScene } from './lib/optimize.js';
import { TREATS } from './scene/treats.js';

/* ================================================================== */
/*  Boot                                                              */
/* ================================================================== */
const app = document.getElementById('app');
const loaderEl = document.getElementById('loader');
const toastEl = document.getElementById('toast');
const toastBadge = document.getElementById('toast-badge');
const toastName = document.getElementById('toast-name');
const toastFr = document.getElementById('toast-fr');
const toastDesc = document.getElementById('toast-desc');
const toastPrice = document.getElementById('toast-price');
const btnRotate = document.getElementById('btn-rotate');
const btnMood = document.getElementById('btn-mood');
const btnReset = document.getElementById('btn-reset');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  loaderEl.innerHTML = '<div class="loader-title">Le Petit Four</div><div class="loader-sub">当前浏览器不支持 WebGL，请更换 Chrome / Edge 打开</div>';
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);

// Detect software renderers so we can gracefully lower the load.
const gl = renderer.getContext();
const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
const rendererName = dbgInfo ? String(gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL)) : '';
const urlParams = new URLSearchParams(window.location.search);
const forceHq = urlParams.get('hq') === '1';
const lowPower = !forceHq && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(rendererName);
if (lowPower) renderer.setPixelRatio(1);
const shadowOverride = parseInt(urlParams.get('shadow') || '0', 10);
const SHADOW_SIZE = shadowOverride || (lowPower ? 1024 : 2048);
const useComposer = urlParams.get('nopost') !== '1';

/* ================================================================== */
/*  Scene, camera, controls                                           */
/* ================================================================== */
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 120);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.62;
controls.zoomSpeed = 0.75;
controls.enablePan = false;
controls.minDistance = 6.5;
controls.maxDistance = 52;
controls.minPolarAngle = 0.32;
controls.maxPolarAngle = 1.45;
controls.autoRotate = false;

function smoothstep(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function homeView() {
  const aspect = window.innerWidth / window.innerHeight;
  const fit = Math.min(2.9, Math.max(1, 1.3 / aspect));
  const pos = new THREE.Vector3(8.45, 6.25, 10.05).multiplyScalar(fit);
  const target = new THREE.Vector3(0, 1.36, 0.4);
  return { pos, target };
}
const home = homeView();
controls.target.copy(home.target);
camera.position.copy(home.pos);
controls.update();

/* ================================================================== */
/*  Environment & lights                                              */
/* ================================================================== */
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new RoomEnvironment();
const envRT = pmrem.fromScene(envScene, 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.36;
pmrem.dispose();

const hemi = new THREE.HemisphereLight(0xfff2e0, 0xe8c7ad, 0.35);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.5);
keyLight.position.set(6.6, 9.8, 7.6);
keyLight.target.position.set(0, 0.9, 0);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(SHADOW_SIZE, SHADOW_SIZE);
keyLight.shadow.camera.left = -7.2;
keyLight.shadow.camera.right = 7.2;
keyLight.shadow.camera.top = 7.6;
keyLight.shadow.camera.bottom = -5.6;
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 32;
keyLight.shadow.bias = -0.00035;
keyLight.shadow.normalBias = 0.025;
scene.add(keyLight);
scene.add(keyLight.target);

const fillLight = new THREE.DirectionalLight(0xbfd9ff, 0.34);
fillLight.position.set(-7.5, 4.6, 6.0);
fillLight.target.position.set(0, 1.2, 0);
scene.add(fillLight);
scene.add(fillLight.target);

const rimLight = new THREE.DirectionalLight(0xffd2ad, 0.26);
rimLight.position.set(1, 5.5, -7.5);
rimLight.target.position.set(0, 1.5, 0);
scene.add(rimLight);
scene.add(rimLight.target);

/* ================================================================== */
/*  Background gradient sphere                                        */
/* ================================================================== */
const bgMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    top: { value: new THREE.Color(0xf6d9c4) },
    mid: { value: new THREE.Color(0xfdeee0) },
    bottom: { value: new THREE.Color(0xfffaf2) },
  },
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec3 vDir;
    uniform vec3 top;
    uniform vec3 mid;
    uniform vec3 bottom;
    void main() {
      vec3 d = normalize(vDir);
      float h = d.y;
      vec3 col = mix(bottom, mid, smoothstep(-0.62, -0.34, h));
      col = mix(col, top, smoothstep(-0.36, -0.04, h));
      // gentle warm haze behind the diorama
      float glow = exp(-pow((h - 0.12) * 3.2, 2.0)) * 0.06;
      col += vec3(1.0, 0.84, 0.68) * glow;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const bgSphere = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), bgMat);
bgSphere.frustumCulled = false;
bgSphere.renderOrder = -10;
scene.add(bgSphere);

// soft grounding shadow beneath the diorama base
const groundShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(11.2, 9.2),
  new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, opacity: 0.6, depthWrite: false })
);
groundShadow.rotation.x = -Math.PI / 2;
groundShadow.position.set(0.1, -0.515, 0.05);
scene.add(groundShadow);

/* ================================================================== */
/*  Build the diorama                                                 */
/* ================================================================== */
const M = createMaterials();
const refs = {};

const room = buildRoom(M);
Object.assign(refs, room.refs);
scene.add(room.group);
scene.add(buildLeftWallDecor(M, refs));
scene.add(buildBackCounter(M));
scene.add(buildDisplayCase(M));
scene.add(buildSetDressing(M, refs));

/* ---- draw-call optimization (bake static meshes per material) ---- */
scene.updateMatrixWorld(true);
const animatedExclusions = [];
if (refs.clock) animatedExclusions.push(refs.clock.hour, refs.clock.minute, refs.clock.second);
if (refs.menuBoard) animatedExclusions.push(refs.menuBoard);
if (refs.doorSign) animatedExclusions.push(refs.doorSign);
const optResult = optimizeScene(scene, animatedExclusions);
window.__opt = optResult;

/* ---- FX ---- */
const dust = createDust(lowPower ? 60 : 150);
scene.add(dust.points);
const hearts = createHearts(64);
scene.add(hearts.group);

// world-space steam anchors above the two café cups
scene.updateMatrixWorld(true);
const steamAnchors = (refs.tableCups || []).map((cup) => {
  const v = new THREE.Vector3();
  cup.getWorldPosition(v);
  return new THREE.Vector3(v.x, v.y + 0.1, v.z);
});
// plus one over the espresso machine's portafilter area & the kettle shelf
steamAnchors.push(new THREE.Vector3(1.01, 1.06, -2.5));
const steam = createSteam(steamAnchors, 5);
scene.add(steam.group);

// sleepy Zzz above the cat
let zzz = null;
if (refs.cat) {
  const headPos = new THREE.Vector3();
  refs.cat.head.getWorldPosition(headPos);
  headPos.x += 0.08;
  headPos.y += 0.26;
  headPos.z += 0.06;
  zzz = createZzz(headPos);
  scene.add(zzz.group);
}

/* ================================================================== */
/*  Interactives                                                      */
/* ================================================================== */
const interactives = [];
const raycastMeshes = [];
scene.updateMatrixWorld(true);

scene.traverse((o) => {
  if (o.userData.treat && !o.userData._isReg) {
    o.userData._isReg = true;
    const entry = {
      root: o,
      info: o.userData.treat,
      base: { x: o.position.x, y: o.position.y, z: o.position.z },
      baseScale: o.scale.x,
      hop: -1,
      isCat: !!o.userData.catRig,
    };
    interactives.push(entry);
    o.traverse((c) => {
      if (c.isMesh) {
        c.userData.rootRef = o;
        raycastMeshes.push(c);
      }
    });
  }
});
const cat = refs.cat || null;

/* ================================================================== */
/*  Post-processing                                                   */
/* ================================================================== */
let composer = null;
let bloomPass = null;
if (!lowPower && useComposer) {
  try {
    const rt = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
      type: THREE.HalfFloatType,
      samples: urlParams.get('msaa') === '0' ? 0 : (urlParams.get('msaa') === '2' ? 2 : 4),
    });
    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(window.innerWidth, window.innerHeight);
    composer.addPass(new RenderPass(scene, camera));
    if (urlParams.get('bloom') !== '0') {
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.12, 0.3, 2.3
      );
      composer.addPass(bloomPass);
    }
    composer.addPass(new OutputPass());
  } catch (err) {
    console.warn('Composer unavailable, falling back to direct rendering.', err);
    composer = null;
    bloomPass = null;
  }
}

/* ================================================================== */
/*  Mood (day / dusk)                                                 */
/* ================================================================== */
function readMood() {
  return {
    bgTop: bgMat.uniforms.top.value.clone(),
    bgMid: bgMat.uniforms.mid.value.clone(),
    bgBottom: bgMat.uniforms.bottom.value.clone(),
    hemiSky: hemi.color.clone(),
    hemiGround: hemi.groundColor.clone(),
    hemiInt: hemi.intensity,
    keyColor: keyLight.color.clone(),
    keyInt: keyLight.intensity,
    fillColor: fillLight.color.clone(),
    fillInt: fillLight.intensity,
    rimColor: rimLight.color.clone(),
    rimInt: rimLight.intensity,
    envInt: scene.environmentIntensity,
    exposure: renderer.toneMappingExposure,
    bloom: bloomPass ? bloomPass.strength : 0,
    bloomThreshold: bloomPass ? bloomPass.threshold : 0,
    lampInt: refs.lamps[0].light.intensity,
    lampBulb: refs.lamps[0].bulbMat.emissiveIntensity,
    lampInner: refs.lamps[0].innerMat.emissiveIntensity,
    lampGlow: refs.lamps[0].glowMat.opacity,
    stringWarm: refs.stringLights.warmMat.emissiveIntensity,
    stringPink: refs.stringLights.pinkMat.emissiveIntensity,
    stringGlow: refs.stringLights.glowMats[0].opacity,
    skyColor: refs.windowSkyMat.color.clone(),
    dustOpacity: dust.mat.opacity,
  };
}

function applyMood(st) {
  bgMat.uniforms.top.value.copy(st.bgTop);
  bgMat.uniforms.mid.value.copy(st.bgMid);
  bgMat.uniforms.bottom.value.copy(st.bgBottom);
  hemi.color.copy(st.hemiSky);
  hemi.groundColor.copy(st.hemiGround);
  hemi.intensity = st.hemiInt;
  keyLight.color.copy(st.keyColor);
  keyLight.intensity = st.keyInt;
  fillLight.color.copy(st.fillColor);
  fillLight.intensity = st.fillInt;
  rimLight.color.copy(st.rimColor);
  rimLight.intensity = st.rimInt;
  scene.environmentIntensity = st.envInt;
  renderer.toneMappingExposure = st.exposure;
  if (bloomPass) {
    bloomPass.strength = st.bloom;
    bloomPass.threshold = st.bloomThreshold;
  }
  refs.lamps.forEach((l) => {
    l.light.intensity = st.lampInt;
    l.light._baseInt = st.lampInt;
    l.bulbMat.emissiveIntensity = st.lampBulb;
    l.innerMat.emissiveIntensity = st.lampInner;
    l.glowMat.opacity = st.lampGlow;
  });
  refs.stringLights.warmMat.emissiveIntensity = st.stringWarm;
  refs.stringLights.pinkMat.emissiveIntensity = st.stringPink;
  refs.stringLights.glowMats.forEach((m) => { m.opacity = st.stringGlow; });
  refs.windowSkyMat.color.copy(st.skyColor);
  dust.mat.opacity = st.dustOpacity;
  dust._baseOpacity = st.dustOpacity;
}

const MOOD_DAY = {
  bgTop: new THREE.Color(0xf6d9c4),
  bgMid: new THREE.Color(0xfdeee0),
  bgBottom: new THREE.Color(0xfffaf2),
  hemiSky: new THREE.Color(0xfff2e0),
  hemiGround: new THREE.Color(0xe8c7ad),
  hemiInt: 0.35,
  keyColor: new THREE.Color(0xfff1dc),
  keyInt: 2.5,
  fillColor: new THREE.Color(0xbfd9ff),
  fillInt: 0.34,
  rimColor: new THREE.Color(0xffd2ad),
  rimInt: 0.26,
  envInt: 0.36,
  exposure: 0.95,
  bloom: 0.1,
  bloomThreshold: 2.5,
  lampInt: 1.0,
  lampBulb: 3.4,
  lampInner: 0.35,
  lampGlow: 0.5,
  stringWarm: 3.5,
  stringPink: 3.0,
  stringGlow: 0.44,
  skyColor: new THREE.Color(0xffffff),
  dustOpacity: 0.6,
};

const MOOD_DUSK = {
  bgTop: new THREE.Color(0x272a55),
  bgMid: new THREE.Color(0x744b78),
  bgBottom: new THREE.Color(0xe89b76),
  hemiSky: new THREE.Color(0x8f84d8),
  hemiGround: new THREE.Color(0xff9a6a),
  hemiInt: 0.24,
  keyColor: new THREE.Color(0xffab72),
  keyInt: 1.05,
  fillColor: new THREE.Color(0x7682e6),
  fillInt: 0.3,
  rimColor: new THREE.Color(0xffb890),
  rimInt: 0.24,
  envInt: 0.18,
  exposure: 0.95,
  bloom: 0.38,
  bloomThreshold: 2.1,
  lampInt: 2.8,
  lampBulb: 5.4,
  lampInner: 1.3,
  lampGlow: 0.95,
  stringWarm: 4.4,
  stringPink: 3.9,
  stringGlow: 0.9,
  skyColor: new THREE.Color(0xc98f7c),
  dustOpacity: 0.95,
};

let dusk = false;
let moodAnim = null;
let moodCurrent = MOOD_DAY;

// populate _baseInt for flicker
applyMood(MOOD_DAY);
moodCurrent = MOOD_DAY;
if (urlParams.get('mood') === 'dusk') {
  dusk = true;
  document.body.classList.add('dusk');
  moodCurrent = MOOD_DUSK;
  applyMood(MOOD_DUSK);
  btnMood.classList.add('active');
  const lbl = btnMood.querySelector('span');
  if (lbl) lbl.textContent = '日光模式';
}

function lerpMood(a, b, k) {
  const c = new THREE.Color();
  const col = (ca, cb) => c.copy(ca).lerp(cb, k).clone();
  return {
    bgTop: col(a.bgTop, b.bgTop),
    bgMid: col(a.bgMid, b.bgMid),
    bgBottom: col(a.bgBottom, b.bgBottom),
    hemiSky: col(a.hemiSky, b.hemiSky),
    hemiGround: col(a.hemiGround, b.hemiGround),
    hemiInt: a.hemiInt + (b.hemiInt - a.hemiInt) * k,
    keyColor: col(a.keyColor, b.keyColor),
    keyInt: a.keyInt + (b.keyInt - a.keyInt) * k,
    fillColor: col(a.fillColor, b.fillColor),
    fillInt: a.fillInt + (b.fillInt - a.fillInt) * k,
    rimColor: col(a.rimColor, b.rimColor),
    rimInt: a.rimInt + (b.rimInt - a.rimInt) * k,
    envInt: a.envInt + (b.envInt - a.envInt) * k,
    exposure: a.exposure + (b.exposure - a.exposure) * k,
    bloom: a.bloom + (b.bloom - a.bloom) * k,
    bloomThreshold: a.bloomThreshold + (b.bloomThreshold - a.bloomThreshold) * k,
    lampInt: a.lampInt + (b.lampInt - a.lampInt) * k,
    lampBulb: a.lampBulb + (b.lampBulb - a.lampBulb) * k,
    lampInner: a.lampInner + (b.lampInner - a.lampInner) * k,
    lampGlow: a.lampGlow + (b.lampGlow - a.lampGlow) * k,
    stringWarm: a.stringWarm + (b.stringWarm - a.stringWarm) * k,
    stringPink: a.stringPink + (b.stringPink - a.stringPink) * k,
    stringGlow: a.stringGlow + (b.stringGlow - a.stringGlow) * k,
    skyColor: col(a.skyColor, b.skyColor),
    dustOpacity: a.dustOpacity + (b.dustOpacity - a.dustOpacity) * k,
  };
}

function toggleMood() {
  dusk = !dusk;
  document.body.classList.toggle('dusk', dusk);
  const target = dusk ? MOOD_DUSK : MOOD_DAY;
  moodAnim = { from: moodCurrent, to: target, t: 0 };
  btnMood.classList.toggle('active', dusk);
  const label = btnMood.querySelector('span');
  if (label) label.textContent = dusk ? '日光模式' : '暮色模式';
}

/* ================================================================== */
/*  UI & picking                                                      */
/* ================================================================== */
let toastTimer = 0;
function showToast(info) {
  toastBadge.textContent = info === TREATS.cat ? '喵' : info.name[0];
  toastName.textContent = info.name;
  toastFr.textContent = info.fr;
  toastDesc.textContent = info.desc;
  toastPrice.textContent = info.price;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3400);
}

let autoRotateOn = true;
let autoDir = -1;
let userInteracting = false;
const autoOffset = new THREE.Vector3();
const autoSph = new THREE.Spherical();
const AUTO_THETA_MIN = 0.5;
const AUTO_THETA_MAX = 0.96;

function setAutoRotate(on) {
  autoRotateOn = on;
  btnRotate.classList.toggle('active', on);
}
/** Gentle back-and-forth sweep so the diorama always shows its best 3/4 angle. */
function updateAutoOrbit(dt) {
  if (!autoRotateOn || camAnim || userInteracting) return;
  autoOffset.copy(camera.position).sub(controls.target);
  autoSph.setFromVector3(autoOffset);
  if (autoSph.theta <= AUTO_THETA_MIN) autoDir = 1;
  else if (autoSph.theta >= AUTO_THETA_MAX) autoDir = -1;
  // if the user left the camera outside the sweet spot, steer it back gently
  if (autoSph.theta < AUTO_THETA_MIN - 0.02) autoDir = 1;
  if (autoSph.theta > AUTO_THETA_MAX + 0.02) autoDir = -1;
  autoSph.theta += autoDir * 0.036 * dt;
  autoSph.theta = Math.min(AUTO_THETA_MAX, Math.max(AUTO_THETA_MIN, autoSph.theta));
  autoOffset.setFromSpherical(autoSph);
  camera.position.copy(controls.target).add(autoOffset);
  camera.lookAt(controls.target);
}
btnRotate.addEventListener('click', () => setAutoRotate(!autoRotateOn));
btnMood.addEventListener('click', toggleMood);

let camAnim = null;
btnReset.addEventListener('click', () => {
  const h = homeView();
  camAnim = {
    fromPos: camera.position.clone(),
    fromTarget: controls.target.clone(),
    toPos: h.pos,
    toTarget: h.target,
    t: 0,
    dur: 1.0,
  };
  controls.enabled = false;
  autoDir = -1;
});

controls.addEventListener('start', () => { userInteracting = true; });
controls.addEventListener('end', () => { userInteracting = false; });
// stop auto-orbit once the user actually drags (wheel zoom keeps it alive)
function onDragMove(ev) {
  if (!pointerDown) return;
  if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 8 && autoRotateOn) {
    setAutoRotate(false);
  }
}
renderer.domElement.addEventListener('pointermove', onDragMove);

const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
let catTwitch = 0;
const tmpV = new THREE.Vector3();

function pickAtEvent(ev) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(raycastMeshes, false);
  for (const h of hits) {
    const root = h.object.userData.rootRef;
    if (!root) continue;
    return { root, hit: h, info: root.userData.treat };
  }
  return null;
}

function handlePick(ev) {
  const found = pickAtEvent(ev);
  if (!found) return;
  const { root, hit, info } = found;
  const entry = interactives.find((it) => it.root === root);
  showToast(info);
  if (entry && entry.isCat) {
    catTwitch = 1;
    if (cat) {
      cat.head.getWorldPosition(tmpV);
      tmpV.y += 0.2;
      hearts.spawn(tmpV, 11);
    }
  } else {
    if (entry && entry.hop < 0) entry.hop = 0;
    hearts.spawn(hit.point.clone().add(new THREE.Vector3(0, 0.08, 0)), 7);
  }
}

let downX = 0, downY = 0, downTime = 0, pointerDown = false;
renderer.domElement.addEventListener('pointerdown', (ev) => {
  pointerDown = true;
  downX = ev.clientX;
  downY = ev.clientY;
  downTime = performance.now();
});
renderer.domElement.addEventListener('pointerup', (ev) => {
  if (!pointerDown) return;
  pointerDown = false;
  const moved = Math.hypot(ev.clientX - downX, ev.clientY - downY);
  const dt = performance.now() - downTime;
  if (moved < 7 && dt < 600) handlePick(ev);
});
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (pointerDown) return;
  if (ev.pointerType && ev.pointerType !== 'mouse') return;
  const found = pickAtEvent(ev);
  renderer.domElement.style.cursor = found ? 'pointer' : 'grab';
});
renderer.domElement.addEventListener('pointerleave', () => {
  renderer.domElement.style.cursor = '';
});

/* ================================================================== */
/*  Resize                                                            */
/* ================================================================== */
function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  if (composer) {
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
  }
  if (bloomPass) bloomPass.setSize(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
}
window.addEventListener('resize', onResize);

/* ================================================================== */
/*  Animation loop                                                    */
/* ================================================================== */
let started = false;
let lastFrameTime = performance.now();
let elapsedTime = 0;
let frameCount = 0;
const stillMode = urlParams.get('still') === '1';
if (urlParams.get('cam')) {
  const nums = urlParams.get('cam').split(',').map(Number);
  if (nums.length >= 3 && nums.every((n) => Number.isFinite(n))) {
    camera.position.set(nums[0], nums[1], nums[2]);
  }
  if (nums.length >= 6) controls.target.set(nums[3], nums[4], nums[5]);
  controls.update();
}

function updateClockHands() {
  if (!refs.clock) return;
  const now = new Date();
  const s = now.getSeconds() + now.getMilliseconds() / 1000;
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;
  refs.clock.second.rotation.z = -(s / 60) * Math.PI * 2;
  refs.clock.minute.rotation.z = -(m / 60) * Math.PI * 2;
  refs.clock.hour.rotation.z = -(h / 12) * Math.PI * 2;
}

function updateHops(dt) {
  for (const it of interactives) {
    if (it.hop < 0) continue;
    it.hop += dt;
    const p = it.hop / 0.62;
    if (p >= 1) {
      it.hop = -1;
      it.root.position.y = it.base.y;
      it.root.scale.setScalar(it.baseScale);
      it.root.rotation.z = 0;
      continue;
    }
    const bounce = Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p * 0.55);
    it.root.position.y = it.base.y + bounce * 0.08;
    const s = it.baseScale * (1 + Math.sin(p * Math.PI) * 0.09);
    it.root.scale.setScalar(s);
    it.root.rotation.z = Math.sin(p * Math.PI * 2) * 0.07;
  }
}

function animate() {
  if (stillMode && frameCount >= 2) return;
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;
  elapsedTime += dt;
  const t = elapsedTime;
  frameCount += 1;
  window.__frames = frameCount;

  /* ---- mood tween ---- */
  if (moodAnim) {
    moodAnim.t += dt / 0.9;
    const k = smoothstep(Math.min(1, moodAnim.t));
    moodCurrent = lerpMood(moodAnim.from, moodAnim.to, k);
    applyMood(moodCurrent);
    if (moodAnim.t >= 1) {
      moodCurrent = moodAnim.to;
      applyMood(moodCurrent);
      moodAnim = null;
    }
  }

  /* ---- camera reset tween ---- */
  if (camAnim) {
    camAnim.t += dt / camAnim.dur;
    const k = smoothstep(Math.min(1, camAnim.t));
    camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, k);
    controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, k);
    camera.lookAt(controls.target);
    if (camAnim.t >= 1) {
      camAnim = null;
      controls.enabled = true;
    }
  }
  updateAutoOrbit(dt);
  controls.update(dt);

  /* ---- clock ---- */
  updateClockHands();

  /* ---- cat ---- */
  if (cat) {
    const breathe = Math.sin(t * 1.7);
    cat.body.scale.y = 1 + breathe * 0.022;
    cat.body.scale.x = 1 - breathe * 0.005;
    catTwitch = Math.max(0, catTwitch - dt * 1.5);
    const tw = catTwitch;
    const wiggle = Math.sin(tw * 26) * tw;
    cat.earL.rotation.z = 0.3 + wiggle * 0.38;
    cat.earR.rotation.z = -0.3 - wiggle * 0.38;
    cat.tail.rotation.y = Math.sin(t * 1.2) * 0.14 + Math.sin(tw * 17) * 0.28 * tw;
    cat.tail.rotation.x = Math.sin(t * 0.9 + 1) * 0.04;
    cat.head.rotation.z = Math.sin(t * 0.55) * 0.035 + wiggle * 0.07;
    cat.head.rotation.x = Math.sin(t * 0.8 + 0.5) * 0.025;
    cat.head.position.y = 0.225 + Math.sin(t * 1.7 + 0.5) * 0.005;
  }

  /* ---- gentle decor motion ---- */
  if (refs.menuBoard) refs.menuBoard.rotation.z = 0.016 + Math.sin(t * 0.85) * 0.013;
  if (refs.doorSign) refs.doorSign.rotation.z = -0.07 + Math.sin(t * 1.15 + 0.4) * 0.055;

  /* ---- lamp flicker ---- */
  refs.lamps.forEach((l, i) => {
    const baseInt = l.light._baseInt ?? l.light.intensity;
    l.light.intensity = baseInt * (1 + 0.028 * Math.sin(t * 6.2 + i * 1.9) + 0.012 * Math.sin(t * 13.7 + i));
  });

  /* ---- fx ---- */
  updateHops(dt);
  dust.update(t);
  if (dust._baseOpacity !== undefined) {
    dust.mat.opacity = dust._baseOpacity * (0.86 + Math.sin(t * 0.7) * 0.14);
  }
  steam.update(dt, t);
  hearts.update(dt);
  if (zzz) zzz.update(dt, t);

  /* ---- render ---- */
  if (composer) composer.render(dt);
  else renderer.render(scene, camera);

  if (!started) {
    started = true;
    lastFrameTime = performance.now();
    setTimeout(() => {
      loaderEl.classList.add('done');
      document.body.classList.add('ready');
    }, 280);
  }
}

// ---- optional debug / profiling toggles via URL ----
if (urlParams.get('res')) {
  const rs = Math.max(0.25, Math.min(2, parseFloat(urlParams.get('res')) || 1));
  renderer.setPixelRatio(rs);
  if (composer) composer.setPixelRatio(rs);
}
if (urlParams.get('shadows') === '0') renderer.shadowMap.enabled = false;
if (urlParams.get('hideglass') === '1') {
  scene.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.visible = false; });
}
if (urlParams.get('lights') === 'simple') {
  fillLight.visible = false;
  rimLight.visible = false;
  refs.lamps.forEach((l) => { l.light.visible = false; });
}

// Debug / test hooks (also handy for taking custom screenshots)
window.__bakery = {
  THREE, scene, camera, controls, renderer, refs, interactives, homeView, groundShadow,
  setAutoRotate, toggleMood, updateAutoOrbit, get dusk() { return dusk; },
};
if (urlParams.get('auto') === '0') setAutoRotate(false);

animate();
