import * as THREE from 'three';
import {
  woodFloorTexture, plasterTexture, marbleTexture, tileTexture, basketTexture,
  rugTexture, ginghamTexture,
} from './textures.js';

const S = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...extra });
const P = (color, extra = {}) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.45, metalness: 0, clearcoat: 0.45, clearcoatRoughness: 0.3, ...extra,
});

/**
 * Central material library. Everything in the diorama shares these instances
 * so draw calls can be batched and the palette stays cohesive.
 */
export function createMaterials() {
  const M = {};

  /* ---- surfaces ---- */
  M.wall = S(0xf7ecdc, { map: plasterTexture(), roughness: 0.95, envMapIntensity: 0.25 });
  M.floor = S(0xfbf1e4, { map: woodFloorTexture(), roughness: 0.5, envMapIntensity: 0.45 });
  M.marble = S(0xffffff, { map: marbleTexture(), roughness: 0.2, envMapIntensity: 0.9 });
  const tileTx = tileTexture();
  tileTx.repeat.set(6.98, 1.875);
  M.tile = S(0xffffff, { map: tileTx, roughness: 0.25, envMapIntensity: 0.85 });
  const basketTx = basketTexture();
  basketTx.repeat.set(3, 2);
  M.basket = S(0xffffff, { map: basketTx, roughness: 0.82, envMapIntensity: 0.2 });
  M.basketDark = S(0x8a623d, { roughness: 0.9 });
  M.clothCream = S(0xf3e4ca, { roughness: 0.95 });
  M.basketRim = S(0xa97749, { roughness: 0.78 });
  M.rug = S(0xffffff, { map: rugTexture(), roughness: 0.98, envMapIntensity: 0.1 });
  const ginghamTx = ginghamTexture();
  ginghamTx.repeat.set(1.8, 0.38);
  M.gingham = S(0xffffff, { map: ginghamTx, roughness: 0.95, envMapIntensity: 0.1 });

  /* ---- wood & paint ---- */
  M.walnut = S(0x74492f, { roughness: 0.5 });
  M.walnutDark = S(0x5b3824, { roughness: 0.55 });
  M.wood = S(0xb47c52, { roughness: 0.55 });
  M.woodWarm = S(0xc99262, { roughness: 0.58 });
  M.lightWood = S(0xd9ae7d, { roughness: 0.56 });
  M.paleWood = S(0xecd0a8, { roughness: 0.62 });
  M.creamPaint = S(0xf5e8d5, { roughness: 0.55 });
  M.trim = S(0xf9f0e2, { roughness: 0.52 });
  M.cream = S(0xfff4e4, { roughness: 0.72 });
  M.sage = S(0xbfdccd, { roughness: 0.76 });
  M.sageDeep = S(0x9ccab5, { roughness: 0.7 });
  M.mint = S(0xa7dcc6, { roughness: 0.42, envMapIntensity: 0.5 });
  M.mintDeep = S(0x79bfa5, { roughness: 0.45, envMapIntensity: 0.5 });
  M.blush = S(0xf6bcc6, { roughness: 0.66 });
  M.blushDeep = S(0xee9fae, { roughness: 0.62 });
  M.rose = S(0xe98fa2, { roughness: 0.55 });
  M.deepRose = S(0xc8687c, { roughness: 0.55 });
  M.butter = S(0xf6d68c, { roughness: 0.62 });
  M.lavender = S(0xcbb8e4, { roughness: 0.66 });
  M.skyBlue = S(0xafd4e6, { roughness: 0.66 });

  /* ---- metals ---- */
  M.brass = S(0xd9a955, { metalness: 0.9, roughness: 0.28, envMapIntensity: 1.2 });
  M.brassDark = S(0xb4863c, { metalness: 0.88, roughness: 0.36, envMapIntensity: 1.1 });
  M.gold = S(0xe7c077, { metalness: 0.85, roughness: 0.3, envMapIntensity: 1.2 });
  M.copper = S(0xc57b52, { metalness: 0.85, roughness: 0.3, envMapIntensity: 1.2 });
  M.steel = S(0xc9d1d6, { metalness: 0.85, roughness: 0.3, envMapIntensity: 1.1 });
  M.iron = S(0x3d3835, { metalness: 0.6, roughness: 0.55 });

  /* ---- ceramics ---- */
  M.ceramic = S(0xfffaf2, { roughness: 0.24, envMapIntensity: 0.85 });
  M.creamCeramic = S(0xfbf0df, { roughness: 0.3, envMapIntensity: 0.7 });
  M.pinkCeramic = S(0xf7c9d1, { roughness: 0.28, envMapIntensity: 0.75 });
  M.mintCeramic = S(0xb9e3d2, { roughness: 0.28, envMapIntensity: 0.75 });
  M.butterCeramic = S(0xf8e0a8, { roughness: 0.28, envMapIntensity: 0.75 });
  M.terracotta = S(0xcc7d56, { roughness: 0.82 });
  M.terracottaDark = S(0xb9744f, { roughness: 0.85 });

  /* ---- glass ---- */
  const glassBase = {
    color: 0xf0fbfb,
    transparent: true,
    opacity: 0.09,
    roughness: 0.03,
    metalness: 0,
    clearcoat: 0.85,
    clearcoatRoughness: 0.04,
    envMapIntensity: 0.95,
    depthWrite: false,
    side: THREE.DoubleSide,
  };
  M.glass = new THREE.MeshPhysicalMaterial(glassBase);
  M.glassJar = new THREE.MeshPhysicalMaterial({ ...glassBase, opacity: 0.2, envMapIntensity: 1.1 });
  M.glassDome = new THREE.MeshPhysicalMaterial({ ...glassBase, opacity: 0.16, envMapIntensity: 1.0 });
  M.glassTint = new THREE.MeshPhysicalMaterial({ ...glassBase, color: 0xf7dfe4, opacity: 0.2 });
  M.glassShelf = new THREE.MeshPhysicalMaterial({ ...glassBase, color: 0xcfe9ec, opacity: 0.3, envMapIntensity: 1.1, roughness: 0.05 });

  /* ---- equipment ---- */
  M.machineMint = P(0x7cc9ae, { roughness: 0.28, clearcoat: 0.85, clearcoatRoughness: 0.12, envMapIntensity: 0.9 });
  M.machineCream = P(0xf6ead8, { roughness: 0.3, clearcoat: 0.8, envMapIntensity: 0.8 });
  M.machinePink = P(0xefabb9, { roughness: 0.3, clearcoat: 0.8, envMapIntensity: 0.8 });
  M.dark = S(0x3a2a22, { roughness: 0.5 });
  M.black = S(0x241a16, { roughness: 0.4 });
  M.charcoal = S(0x4a4440, { roughness: 0.6 });

  /* ---- bakery goods ---- */
  M.croissant = S(0xc47931, { roughness: 0.56 });
  M.croissantDark = S(0xa96025, { roughness: 0.58 });
  M.croissantLight = S(0xd79246, { roughness: 0.58 });
  M.crust = S(0xb96d2c, { roughness: 0.6 });
  M.crustLight = S(0xeec488, { roughness: 0.72 });
  M.dough = S(0xf6dcb4, { roughness: 0.82 });
  M.pastry = S(0xd99f53, { roughness: 0.6 });
  M.sponge = S(0xe8c081, { roughness: 0.8 });
  M.chocolate = S(0x5b3a2a, { roughness: 0.42 });
  M.chocGloss = P(0x45281c, { roughness: 0.2, clearcoat: 0.95, clearcoatRoughness: 0.12, envMapIntensity: 0.9 });
  M.icingPink = P(0xee869f, { roughness: 0.26, clearcoat: 0.85, clearcoatRoughness: 0.15 });
  M.icingRose = P(0xf2a0b2, { roughness: 0.26, clearcoat: 0.85 });
  M.icingChoc = P(0x4f2e20, { roughness: 0.2, clearcoat: 0.95, envMapIntensity: 0.9 });
  M.icingMatcha = P(0xa5c681, { roughness: 0.3, clearcoat: 0.75 });
  M.icingLemon = P(0xf1c748, { roughness: 0.24, clearcoat: 0.9 });
  M.icingBerry = P(0xdd7591, { roughness: 0.26, clearcoat: 0.85 });
  M.icingWhite = P(0xfdf2e2, { roughness: 0.3, clearcoat: 0.7 });
  M.icingCaramel = P(0xd8944a, { roughness: 0.26, clearcoat: 0.85 });
  M.icingMint = P(0x96d5bd, { roughness: 0.28, clearcoat: 0.8 });
  M.cream = S(0xfdf2e3, { roughness: 0.56 });
  M.creamPink = S(0xf6bcc8, { roughness: 0.56 });
  M.creamMatcha = S(0xdfe9c6, { roughness: 0.6 });
  M.creamChoc = S(0x7c5540, { roughness: 0.55 });
  M.strawberry = P(0xd6354d, { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  M.blueberry = P(0x413e76, { roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.25 });
  M.cherry = P(0xc52f44, { roughness: 0.24, clearcoat: 0.95, clearcoatRoughness: 0.1 });
  M.fillingCustard = P(0xfbe6b0, { roughness: 0.36, clearcoat: 0.5 });
  M.fillingBerry = P(0xd9647f, { roughness: 0.32, clearcoat: 0.6 });
  M.fillingChoc = P(0x593626, { roughness: 0.35, clearcoat: 0.6 });
  M.sprinklePink = S(0xf08fa3, { roughness: 0.5 });
  M.sprinkleMint = S(0x9dd6bf, { roughness: 0.5 });
  M.sprinkleYellow = S(0xf7d574, { roughness: 0.5 });
  M.sprinkleBlue = S(0x9db9e6, { roughness: 0.5 });
  M.sprinkleWhite = S(0xfffaf0, { roughness: 0.5 });

  /* ---- plants, fabric, misc ---- */
  M.leaf = S(0x448150, { roughness: 0.68, side: THREE.DoubleSide });
  M.leafLight = S(0x74a563, { roughness: 0.68, side: THREE.DoubleSide });
  M.leafDark = S(0x336745, { roughness: 0.7, side: THREE.DoubleSide });
  M.leafOlive = S(0x8aa76a, { roughness: 0.75, side: THREE.DoubleSide });
  M.soil = S(0x4a3527, { roughness: 0.96 });
  M.petalPink = S(0xf5a7b6, { roughness: 0.6 });
  M.petalCream = S(0xfff2dc, { roughness: 0.6 });
  M.petalYellow = S(0xf7d16f, { roughness: 0.6 });
  M.petalLavender = S(0xcbb5e6, { roughness: 0.6 });
  M.flowerCenter = S(0xe8b04e, { roughness: 0.6 });
  M.stem = S(0x5f8f56, { roughness: 0.75 });
  M.paper = S(0xf6ead6, { roughness: 0.9 });
  M.paperKraft = S(0xd8b48a, { roughness: 0.92 });
  M.parchment = S(0xfbf2df, { roughness: 0.96, side: THREE.DoubleSide });
  M.napkin = S(0xf8e2e2, { roughness: 0.95 });
  M.cloth = S(0xf3b5bf, { roughness: 0.95, side: THREE.DoubleSide });
  M.velvet = S(0xe17c90, { roughness: 0.98, side: THREE.DoubleSide });

  /* ---- cat ---- */
  M.furCream = S(0xf7e6cc, { roughness: 0.93 });
  M.furOrange = S(0xe2a566, { roughness: 0.92 });
  M.furWhite = S(0xfff8ee, { roughness: 0.95 });
  M.furDark = S(0xb97a45, { roughness: 0.92 });
  M.catPink = S(0xf0a6ae, { roughness: 0.8 });
  M.catDark = S(0x4a3327, { roughness: 0.6 });

  /* ---- set dressing ---- */
  M.cushion = S(0xe17c90, { roughness: 0.98 });
  M.towel = S(0xfdf3e6, { roughness: 0.95 });
  M.cork = S(0xb98a5e, { roughness: 0.9 });

  return M;
}
