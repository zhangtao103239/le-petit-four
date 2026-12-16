import * as THREE from 'three';
import { TAU, rng } from './utils.js';

const FONT_SERIF = '"Noto Serif CJK SC", "Noto Serif SC", "Songti SC", Georgia, "DejaVu Serif", serif';
const FONT_SANS = '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", "DejaVu Sans", sans-serif';

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  return c;
}

function toTexture(c, { srgb = true, repeat = null } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  t.needsUpdate = true;
  return t;
}

/** Flexible text drawing with letter-spacing fallback. */
function drawText(ctx, str, x, y, o = {}) {
  const {
    size = 32, weight = 600, italic = false, family = FONT_SERIF,
    color = '#fff', align = 'left', baseline = 'alphabetic', spacing = 0, alpha = 1, stroke = null, strokeW = 2,
  } = o;
  ctx.save();
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.globalAlpha = alpha;
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; ctx.lineJoin = 'round'; }
  const draw = (s, px) => {
    if (stroke) ctx.strokeText(s, px, y);
    ctx.fillText(s, px, y);
  };
  if (spacing && 'letterSpacing' in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    draw(str, x);
  } else if (spacing) {
    const chars = [...str];
    const total = chars.reduce((s, c) => s + ctx.measureText(c).width + spacing, -spacing);
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    ctx.textAlign = 'left';
    for (const c of chars) {
      draw(c, cx);
      cx += ctx.measureText(c).width + spacing;
    }
  } else {
    draw(str, x);
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Stylised croissant icon: two-pass union silhouette. */
export function drawCroissantIcon(ctx, cx, cy, s, fill = '#eab066', stroke = '#b9773b', opts = {}) {
  const { rotate = -0.34, alpha = 1, outline = true } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotate);
  ctx.globalAlpha *= alpha;
  const R = 0.84 * s;
  const cy0 = 0.64 * s;
  const lobes = [
    [-1.04, 0.4], [-0.54, 0.66], [0, 0.84], [0.54, 0.66], [1.04, 0.4],
  ];
  const lw = Math.max(1.2, s * 0.05);
  const pass = (color, grow) => {
    ctx.fillStyle = color;
    for (const [a, sz] of lobes) {
      const x = Math.sin(a) * R;
      const y = cy0 - Math.cos(a) * R;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * s * 0.6 + grow, sz * s * 0.88 + grow, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  };
  if (outline) pass(stroke, lw);
  pass(fill, 0);
  // tender ridges
  ctx.strokeStyle = 'rgba(255,240,210,0.55)';
  ctx.lineWidth = Math.max(1, s * 0.035);
  ctx.lineCap = 'round';
  for (const [a, sz] of lobes) {
    const x = Math.sin(a) * R;
    const y = cy0 - Math.cos(a) * R;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -sz * s * 0.12, sz * s * 0.3, sz * s * 0.46, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawHeart(ctx, cx, cy, s, color = '#e58d9d') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s / 100, s / 100);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.bezierCurveTo(-56, -6, -40, -52, -4, -30);
  ctx.bezierCurveTo(0, -27, 0, -24, 0, -22);
  ctx.bezierCurveTo(0, -24, 0, -27, 4, -30);
  ctx.bezierCurveTo(40, -52, 56, -6, 0, 34);
  ctx.fill();
  ctx.restore();
}

function drawWheat(ctx, x, y, h, color = '#d8b26a', lw = 4, rotate = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotate);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(h * 0.06, -h * 0.5, 0, -h);
  ctx.stroke();
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = 0.32 + (i / n) * 0.66;
    const yy = -h * t;
    const side = i % 2 === 0 ? 1 : -1;
    ctx.save();
    ctx.translate(h * 0.015, yy);
    ctx.rotate(side * 0.6);
    ctx.beginPath();
    ctx.ellipse(side * h * 0.075, 0, h * 0.05, h * 0.105, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(0, -h, h * 0.05, h * 0.1, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/*  Surface textures                                                   */
/* ------------------------------------------------------------------ */

export function woodFloorTexture() {
  return toTexture(
    makeCanvas(1024, 1024, (ctx, W, H) => {
      const rnd = rng(913);
      const rows = 22;
      const rh = H / rows;
      const tones = ['#c99565', '#c28c5c', '#d09d6d', '#bb8454', '#d5a475', '#c6905f'];
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        let x = -rnd() * 340;
        while (x < W) {
          const len = 280 + rnd() * 430;
          ctx.fillStyle = tones[Math.floor(rnd() * tones.length)];
          ctx.fillRect(x, y, len + 1.5, rh + 1);
          // grain
          for (let g = 0; g < 15; g++) {
            const dark = rnd() > 0.48;
            ctx.strokeStyle = dark
              ? `rgba(112,68,36,${0.05 + rnd() * 0.09})`
              : `rgba(248,220,182,${0.05 + rnd() * 0.08})`;
            ctx.lineWidth = 0.6 + rnd() * 1.6;
            const gy = y + rnd() * rh;
            ctx.beginPath();
            ctx.moveTo(x + 4, gy);
            ctx.bezierCurveTo(x + len * 0.3, gy + (rnd() - 0.5) * 6, x + len * 0.7, gy + (rnd() - 0.5) * 6, x + len - 4, gy + (rnd() - 0.5) * 4);
            ctx.stroke();
          }
          // rounded knot occasionally
          if (rnd() < 0.3) {
            const kx = x + 30 + rnd() * (len - 60);
            const ky = y + rh * (0.3 + rnd() * 0.4);
            for (let k = 4; k >= 1; k--) {
              ctx.strokeStyle = `rgba(105,62,32,${0.08 + (4 - k) * 0.03})`;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.ellipse(kx, ky, k * 3.4, k * 1.9, 0.2, 0, TAU);
              ctx.stroke();
            }
          }
          // plank end seam
          ctx.fillStyle = 'rgba(84,51,29,0.4)';
          ctx.fillRect(x + len - 1.6, y, 2, rh);
          ctx.fillStyle = 'rgba(255,236,208,0.12)';
          ctx.fillRect(x, y + 1, len, 1.6);
          x += len;
        }
        // seam between boards
        ctx.fillStyle = 'rgba(78,46,26,0.5)';
        ctx.fillRect(0, y, W, 2.4);
        ctx.fillStyle = 'rgba(255,240,214,0.14)';
        ctx.fillRect(0, y + 2.4, W, 1.6);
      }
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, 'rgba(255,226,190,0.12)');
      g.addColorStop(0.55, 'rgba(255,220,180,0)');
      g.addColorStop(1, 'rgba(86,48,28,0.14)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    })
  );
}

export function plasterTexture() {
  return toTexture(
    makeCanvas(512, 512, (ctx, W, H) => {
      const rnd = rng(233);
      ctx.fillStyle = '#fbf2e4';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) {
        const x = rnd() * W, y = rnd() * H, r = 40 + rnd() * 110;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const warm = rnd() > 0.5 ? '255,236,210' : '240,222,200';
        g.addColorStop(0, `rgba(${warm},${0.10 + rnd() * 0.12})`);
        g.addColorStop(1, `rgba(${warm},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 5200; i++) {
        const x = rnd() * W, y = rnd() * H, s = 0.6 + rnd() * 1.8;
        ctx.fillStyle = rnd() > 0.5
          ? `rgba(190,160,128,${0.03 + rnd() * 0.06})`
          : `rgba(255,252,246,${0.04 + rnd() * 0.07})`;
        ctx.fillRect(x, y, s, s);
      }
    }),
    { repeat: [2, 1] }
  );
}

export function marbleTexture() {
  return toTexture(
    makeCanvas(512, 512, (ctx, W, H) => {
      const rnd = rng(771);
      ctx.fillStyle = '#fbf8f2';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 14; i++) {
        const x = rnd() * W, y = rnd() * H, r = 70 + rnd() * 130;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(186,178,166,${0.05 + rnd() * 0.07})`);
        g.addColorStop(1, 'rgba(186,178,166,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const startX = rnd() * W, startY = rnd() * H;
        const warm = rnd() > 0.68;
        ctx.strokeStyle = warm
          ? `rgba(205,176,130,${0.16 + rnd() * 0.16})`
          : `rgba(150,146,140,${0.14 + rnd() * 0.2})`;
        ctx.lineWidth = 0.7 + rnd() * 2.6;
        let x = startX, y = startY;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < 4; s++) {
          const nx = x + (rnd() - 0.3) * 170;
          const ny = y + (rnd() - 0.5) * 150;
          ctx.quadraticCurveTo(x + (rnd() - 0.5) * 100, y + (rnd() - 0.5) * 100, nx, ny);
          x = nx;
          y = ny;
        }
        ctx.stroke();
        // soft echo
        ctx.strokeStyle = warm ? 'rgba(214,190,150,0.12)' : 'rgba(166,160,152,0.12)';
        ctx.lineWidth *= 3.2;
        ctx.stroke();
      }
      // sparkle
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.1 + rnd() * 0.25})`;
        ctx.fillRect(rnd() * W, rnd() * H, 1.2, 1.2);
      }
    })
  );
}

export function tileTexture() {
  return toTexture(
    makeCanvas(512, 512, (ctx, W, H) => {
      const rnd = rng(415);
      ctx.fillStyle = '#cfc3b3';
      ctx.fillRect(0, 0, W, H);
      const n = 4;
      const ts = W / n;
      const palette = ['#fbf4e7', '#fbf4e7', '#a9d8c7', '#fbf4e7', '#f3c3ca', '#fbf4e7', '#a9d8c7', '#fbf4e7'];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = c * ts + 3, y = r * ts + 3, w = ts - 6;
          const col = palette[Math.floor(rnd() * palette.length)];
          roundRect(ctx, x, y, w, w, 5);
          ctx.fillStyle = col;
          ctx.fill();
          // glossy sheen
          const g = ctx.createLinearGradient(x, y, x + w, y + w);
          g.addColorStop(0, 'rgba(255,255,255,0.5)');
          g.addColorStop(0.4, 'rgba(255,255,255,0.04)');
          g.addColorStop(0.75, 'rgba(0,0,0,0.03)');
          g.addColorStop(1, 'rgba(255,255,255,0.16)');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          // tiny speckle
          if (rnd() < 0.5) {
            ctx.fillStyle = 'rgba(160,190,175,0.16)';
            ctx.beginPath();
            ctx.arc(x + rnd() * w, y + rnd() * w, 2 + rnd() * 4, 0, TAU);
            ctx.fill();
          }
        }
      }
    })
  );
}

export function basketTexture() {
  return toTexture(
    makeCanvas(256, 256, (ctx, W, H) => {
      const rnd = rng(55);
      ctx.fillStyle = '#c08a54';
      ctx.fillRect(0, 0, W, H);
      const cell = 32;
      for (let row = -1; row < 9; row++) {
        for (let col = -1; col < 9; col++) {
          const off = Math.abs(row) % 2 ? cell / 2 : 0;
          const x = col * cell + off + cell / 2;
          const y = row * cell + cell / 2;
          const light = (row + col) % 2 === 0;
          // shadow base under the weave loop
          ctx.fillStyle = 'rgba(84,52,24,0.35)';
          ctx.beginPath();
          ctx.ellipse(x + 1.5, y + 3, cell * 0.44, cell * 0.4, 0, 0, TAU);
          ctx.fill();
          const g = ctx.createLinearGradient(x - cell / 2, y - cell / 2, x + cell / 2, y + cell / 2);
          g.addColorStop(0, light ? '#e0b27c' : '#d2a068');
          g.addColorStop(1, light ? '#c28e58' : '#b47e4a');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(x, y, cell * 0.42, cell * 0.38, 0, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,236,200,0.32)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(x - 1, y - 2, cell * 0.33, cell * 0.28, -0.2, Math.PI * 1.05, Math.PI * 1.85);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(96,60,28,0.28)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(x, y, cell * 0.42, cell * 0.38, 0, 0, TAU);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = `rgba(${rnd() > 0.5 ? '255,230,195' : '80,50,25'},${0.03 + rnd() * 0.07})`;
        ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
      }
    })
  );
}

/* ------------------------------------------------------------------ */
/*  Signage & chalkboards                                              */
/* ------------------------------------------------------------------ */

export function signTexture() {
  return toTexture(
    makeCanvas(1400, 440, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fffaf1');
      g.addColorStop(1, '#faeeda');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // inner soft glow
      const rg = ctx.createRadialGradient(W / 2, H * 0.46, 30, W / 2, H * 0.46, 640);
      rg.addColorStop(0, 'rgba(255,255,255,0.75)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);

      // mint border
      ctx.strokeStyle = '#7cbfa5';
      ctx.lineWidth = 14;
      roundRect(ctx, 22, 22, W - 44, H - 44, 26);
      ctx.stroke();
      ctx.strokeStyle = '#e2b877';
      ctx.lineWidth = 2.5;
      roundRect(ctx, 44, 44, W - 88, H - 88, 16);
      ctx.stroke();
      // corner berries
      for (const [x, y] of [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]]) {
        ctx.fillStyle = '#e59aa7';
        ctx.beginPath();
        ctx.arc(x, y, 6.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#fff6ea';
        ctx.beginPath();
        ctx.arc(x - 2, y - 2, 2, 0, TAU);
        ctx.fill();
      }

      // croissant emblems
      drawCroissantIcon(ctx, 148, 218, 74);
      drawCroissantIcon(ctx, 1252, 218, 74);

      // title
      drawText(ctx, 'Le Petit Four', W / 2 + 6, 232, {
        size: 142, weight: 700, italic: true, color: 'rgba(120,62,42,0.22)', align: 'center',
      });
      drawText(ctx, 'Le Petit Four', W / 2, 226, {
        size: 142, weight: 700, italic: true, color: '#b9556d', align: 'center',
        stroke: '#fffaf2', strokeW: 6,
      });
      drawText(ctx, 'Le Petit Four', W / 2, 226, {
        size: 142, weight: 700, italic: true, color: '#b9556d', align: 'center',
      });

      // subtitle with flourishes
      const subY = 322;
      drawText(ctx, 'BOULANGERIE  ·  PÂTISSERIE', W / 2, subY, {
        size: 34, weight: 600, color: '#5f9780', align: 'center', spacing: 8, family: FONT_SANS,
      });
      for (const dir of [-1, 1]) {
        ctx.strokeStyle = '#e0b877';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        const x0 = W / 2 + dir * 335, x1 = W / 2 + dir * 388;
        ctx.beginPath();
        ctx.moveTo(x0, subY - 12);
        ctx.lineTo(x1, subY - 12);
        ctx.stroke();
        drawHeart(ctx, x1 + dir * 4, subY - 16, 15, '#e59aa7');
      }
      drawText(ctx, '—  Fait main avec amour depuis 2018  —', W / 2, 372, {
        size: 22, weight: 500, italic: true, color: '#b28c73', align: 'center', spacing: 1.5,
      });
    })
  );
}

/** Shared chalkboard finishing touches. */
function chalkboardBase(ctx, W, H, rnd) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#313e35');
  g.addColorStop(0.5, '#2a352e');
  g.addColorStop(1, '#242e28');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // smudges
  for (let i = 0; i < 18; i++) {
    const x = rnd() * W, y = rnd() * H, r = 60 + rnd() * 160;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(226,236,228,${0.025 + rnd() * 0.035})`);
    rg.addColorStop(1, 'rgba(226,236,228,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // eraser streaks
  for (let i = 0; i < 10; i++) {
    ctx.strokeStyle = `rgba(230,238,230,${0.02 + rnd() * 0.02})`;
    ctx.lineWidth = 12 + rnd() * 24;
    ctx.lineCap = 'round';
    const y = rnd() * H;
    ctx.beginPath();
    ctx.moveTo(rnd() * W * 0.3, y);
    ctx.lineTo(W - rnd() * W * 0.3, y + (rnd() - 0.5) * 40);
    ctx.stroke();
  }
}

function chalkNoise(ctx, W, H, rnd, n = 2600) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = rnd() > 0.5
      ? `rgba(255,250,240,${0.015 + rnd() * 0.05})`
      : `rgba(10,16,12,${0.02 + rnd() * 0.05})`;
    ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
  }
}

/** Chalk-style text with faint double stroke. */
function chalkText(ctx, str, x, y, o = {}) {
  drawText(ctx, str, x + 0.8, y + 0.9, { ...o, color: 'rgba(248,244,232,0.35)' });
  drawText(ctx, str, x, y, { ...o, color: o.color || 'rgba(250,246,235,0.94)' });
}

function chalkFrame(ctx, W, H, inset = 26) {
  ctx.save();
  ctx.strokeStyle = 'rgba(248,244,232,0.62)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  // hand-drawn double border
  const pts = [
    [inset, inset], [W - inset, inset], [W - inset, H - inset], [inset, H - inset],
  ];
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(248,244,232,0.3)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, inset + 8, inset + 8, W - (inset + 8) * 2, H - (inset + 8) * 2, 8);
  ctx.stroke();
  ctx.restore();
}

export function menuTexture() {
  return toTexture(
    makeCanvas(768, 1024, (ctx, W, H) => {
      const rnd = rng(2024);
      chalkboardBase(ctx, W, H, rnd);
      chalkFrame(ctx, W, H, 24);

      chalkText(ctx, 'MENU', W / 2, 132, { size: 92, weight: 700, italic: true, align: 'center', spacing: 10 });
      chalkText(ctx, '— 今日 · 新鲜出炉 —', W / 2, 182, { size: 25, weight: 500, align: 'center', spacing: 2 });
      // ornament
      ctx.strokeStyle = 'rgba(248,244,232,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 110, 204);
      ctx.quadraticCurveTo(W / 2, 218, W / 2 + 110, 204);
      ctx.stroke();
      drawCroissantIcon(ctx, W / 2, 207, 15, 'rgba(248,244,232,0.9)', 'rgba(248,244,232,0.9)', { outline: false });

      const items = [
        ['Croissant', '可颂', '12'],
        ['Pain au chocolat', '巧克力酥', '14'],
        ['Brioche', '布里欧修', '16'],
        ['Macaron', '马卡龙', '8'],
        ['Café au lait', '拿铁咖啡', '18'],
      ];
      const xL = 82, xR = W - 78;
      items.forEach(([fr, zh, price], i) => {
        const y = 292 + i * 102;
        chalkText(ctx, fr, xL, y, { size: 40, weight: 600, italic: true });
        chalkText(ctx, `¥${price}`, xR, y, { size: 40, weight: 700, italic: true, align: 'right' });
        chalkText(ctx, zh, xL + 4, y + 34, { size: 24, weight: 400, alpha: 0.9 });
        // dotted leader
        ctx.fillStyle = 'rgba(248,244,232,0.45)';
        ctx.font = `400 30px ${FONT_SERIF}`;
        const frW = ctx.measureText(fr).width;
        const priceW = 60;
        const startX = xL + Math.max(frW, 150) + 26;
        const endX = xR - priceW - 22;
        for (let x = startX; x < endX; x += 13) {
          ctx.beginPath();
          ctx.arc(x, y - 9, 1.7, 0, TAU);
          ctx.fill();
        }
        if (i < items.length - 1) {
          ctx.strokeStyle = 'rgba(248,244,232,0.12)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(xL, y + 62);
          ctx.lineTo(xR, y + 62);
          ctx.stroke();
        }
      });

      // footer doodles
      drawCroissantIcon(ctx, 168, 886, 48, 'rgba(244,201,138,0.92)', 'rgba(244,201,138,0.92)', { outline: false });
      drawWheat(ctx, 590, 938, 112, 'rgba(244,220,170,0.75)', 3, 0.22);
      ctx.strokeStyle = 'rgba(248,244,232,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(264, 872);
      ctx.quadraticCurveTo(388, 884, 512, 872);
      ctx.stroke();
      chalkText(ctx, 'Bonne journée !', W / 2, 926, {
        size: 44, weight: 500, italic: true, align: 'center',
      });
      drawHeart(ctx, W / 2, 966, 22, 'rgba(240,150,165,0.9)');
      drawHeart(ctx, W / 2 - 44, 964, 12, 'rgba(240,150,165,0.6)');
      drawHeart(ctx, W / 2 + 44, 964, 12, 'rgba(240,150,165,0.6)');
      chalkNoise(ctx, W, H, rnd);
    })
  );
}

export function aframeTexture() {
  return toTexture(
    makeCanvas(640, 900, (ctx, W, H) => {
      const rnd = rng(88);
      chalkboardBase(ctx, W, H, rnd);
      chalkFrame(ctx, W, H, 22);
      chalkText(ctx, "AUJOURD'HUI", W / 2, 108, {
        size: 29, weight: 600, align: 'center', spacing: 6, family: FONT_SANS,
      });
      chalkText(ctx, '今日推荐', W / 2, 186, { size: 62, weight: 700, align: 'center', spacing: 6 });
      // divider
      ctx.strokeStyle = 'rgba(248,244,232,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(130, 218);
      ctx.quadraticCurveTo(W / 2, 232, W - 130, 218);
      ctx.stroke();

      drawCroissantIcon(ctx, W / 2, 338, 106, 'rgba(242,190,112,0.95)', 'rgba(242,190,112,0.95)', { outline: false, rotate: -0.15 });
      chalkText(ctx, 'Croissant', W / 2, 510, { size: 68, weight: 700, italic: true, align: 'center' });
      chalkText(ctx, '可 颂', W / 2, 552, { size: 28, weight: 500, align: 'center', spacing: 6 });
      chalkText(ctx, '+', W / 2, 608, { size: 40, weight: 500, align: 'center', alpha: 0.8 });
      chalkText(ctx, 'Café au lait', W / 2, 668, { size: 52, weight: 600, italic: true, align: 'center' });
      chalkText(ctx, '拿 铁 咖 啡', W / 2, 706, { size: 24, weight: 500, align: 'center', spacing: 5 });

      // price medallion
      ctx.save();
      ctx.strokeStyle = 'rgba(246,214,160,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, 786, 52, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(246,214,160,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(W / 2, 786, 44, 0, TAU);
      ctx.stroke();
      ctx.restore();
      chalkText(ctx, '¥26', W / 2, 802, { size: 44, weight: 700, italic: true, align: 'center', color: '#f6d9a6' });
      drawHeart(ctx, W / 2, 860, 16, 'rgba(240,150,165,0.9)');
      chalkNoise(ctx, W, H, rnd, 2000);
    })
  );
}

export function openSignTexture() {
  return toTexture(
    makeCanvas(384, 256, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      roundRect(ctx, 6, 6, W - 12, H - 12, 22);
      ctx.fillStyle = '#fff8ec';
      ctx.fill();
      ctx.strokeStyle = '#e9a3ae';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = '#e7c489';
      ctx.lineWidth = 2;
      roundRect(ctx, 20, 20, W - 40, H - 40, 14);
      ctx.stroke();
      drawText(ctx, 'OUVERT', W / 2, 112, { size: 68, weight: 700, italic: true, color: '#c8697a', align: 'center', spacing: 2 });
      drawText(ctx, '营 业 中', W / 2, 162, { size: 30, weight: 600, color: '#7f9e8c', align: 'center', spacing: 4 });
      drawHeart(ctx, W / 2, 204, 26, '#e9a3ae');
      drawHeart(ctx, W / 2 - 54, 204, 13, '#f1c2c8');
      drawHeart(ctx, W / 2 + 54, 204, 13, '#f1c2c8');
    })
  );
}

export function doormatTexture() {
  return toTexture(
    makeCanvas(512, 768, (ctx, W, H) => {
      const rnd = rng(31);
      ctx.fillStyle = '#b98a5c';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = rnd() > 0.5
          ? `rgba(238,205,160,${0.08 + rnd() * 0.2})`
          : `rgba(96,62,32,${0.06 + rnd() * 0.18})`;
        const x = rnd() * W, y = rnd() * H;
        if (rnd() > 0.5) ctx.fillRect(x, y, 10 + rnd() * 18, 2);
        else ctx.fillRect(x, y, 2, 8 + rnd() * 14);
      }
      ctx.strokeStyle = 'rgba(255,238,208,0.5)';
      ctx.lineWidth = 11;
      roundRect(ctx, 30, 30, W - 60, H - 60, 22);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(88,56,30,0.5)';
      ctx.lineWidth = 3;
      roundRect(ctx, 48, 48, W - 96, H - 96, 16);
      ctx.stroke();
      drawText(ctx, 'BONJOUR', W / 2, 350, {
        size: 86, weight: 700, italic: true, color: '#6a4429', align: 'center', spacing: 3,
      });
      drawText(ctx, '欢迎光临', W / 2, 430, {
        size: 44, weight: 600, color: '#6a4429', align: 'center', spacing: 12,
      });
      drawCroissantIcon(ctx, W / 2, 570, 56, '#6a4429', '#6a4429', { outline: false });
    })
  );
}

export function priceTagTexture(fr, zh, price) {
  return toTexture(
    makeCanvas(512, 224, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fffaf0');
      g.addColorStop(1, '#f9eedb');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#d9a955';
      ctx.lineWidth = 7;
      roundRect(ctx, 8, 8, W - 16, H - 16, 18);
      ctx.stroke();
      ctx.strokeStyle = '#e58fa0';
      ctx.lineWidth = 2.4;
      roundRect(ctx, 22, 22, W - 44, H - 44, 11);
      ctx.stroke();
      drawCroissantIcon(ctx, 62, 74, 20, '#d99a55', '#b9773b', { outline: true, rotate: -0.3 });
      drawText(ctx, fr, 96, 92, { size: 47, weight: 700, italic: true, color: '#4f3427' });
      drawText(ctx, zh, 84, 140, { size: 30, weight: 600, color: '#8a6552', spacing: 3 });
      drawText(ctx, `¥${price}`, W - 40, 136, { size: 68, weight: 700, italic: true, color: '#b94c63', align: 'right' });
      drawHeart(ctx, W - 62, 172, 18, '#e58fa0');
    })
  );
}

export function jarLabelTexture(top, bottom, bg = '#fbf1e2', ink = '#7a523c') {
  return toTexture(
    makeCanvas(320, 256, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      roundRect(ctx, 8, 8, W - 16, H - 16, 20);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.65;
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawText(ctx, top, W / 2, 118, { size: 58, weight: 700, italic: true, color: ink, align: 'center', spacing: 1 });
      drawText(ctx, bottom, W / 2, 172, { size: 28, weight: 600, color: ink, align: 'center', spacing: 4, alpha: 0.8 });
      drawHeart(ctx, W / 2, 210, 18, '#e59aa7');
    })
  );
}

export function sackTexture() {
  return toTexture(
    makeCanvas(320, 320, (ctx, W, H) => {
      ctx.fillStyle = '#f3e4ca';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#b98652';
      ctx.lineWidth = 7;
      roundRect(ctx, 16, 16, W - 32, H - 32, 24);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(185,134,82,0.45)';
      ctx.lineWidth = 2.5;
      roundRect(ctx, 32, 32, W - 64, H - 64, 16);
      ctx.stroke();
      drawText(ctx, 'FARINE', W / 2, 148, { size: 64, weight: 700, color: '#7d5636', align: 'center', spacing: 3 });
      drawText(ctx, 'DE BLÉ', W / 2, 192, { size: 28, weight: 600, color: '#9c7856', align: 'center', spacing: 6 });
      drawWheat(ctx, 92, 268, 80, '#b98652', 3, -0.25);
      drawWheat(ctx, 228, 268, 80, '#b98652', 3, 0.25);
      drawText(ctx, '1 kg', W / 2, 268, { size: 28, weight: 700, italic: true, color: '#b07a4a', align: 'center' });
    })
  );
}

export function artTexture(kind) {
  return toTexture(
    makeCanvas(384, 480, (ctx, W, H) => {
      const bg = { croissant: '#fbe4d8', cupcake: '#e0efe6', wheat: '#fbf0d4', coffee: '#f6e0d6' }[kind] || '#fbe4d8';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      // grain paper
      const rnd = rng(kind.length * 97 + 3);
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.04 + rnd() * 0.08})`;
        ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 8;
      roundRect(ctx, 16, 16, W - 32, H - 32, 12);
      ctx.stroke();

      if (kind === 'croissant') {
        drawCroissantIcon(ctx, W / 2, 208, 94, '#e9aa5c', '#b9773b');
        drawText(ctx, 'délicieux', W / 2, 388, { size: 50, weight: 600, italic: true, color: '#b0606f', align: 'center' });
        drawText(ctx, ' fait main ', W / 2, 428, { size: 20, weight: 500, color: '#a5816b', align: 'center', spacing: 4, family: FONT_SANS });
        drawHeart(ctx, 86, 96, 20, '#eaa0ab');
        drawHeart(ctx, 302, 112, 13, '#f0bcc4');
      } else if (kind === 'cupcake') {
        // wrapper
        ctx.fillStyle = '#e99aa5';
        ctx.beginPath();
        ctx.moveTo(W / 2 - 58, 318);
        ctx.lineTo(W / 2 + 58, 318);
        ctx.lineTo(W / 2 + 44, 404);
        ctx.lineTo(W / 2 - 44, 404);
        ctx.closePath();
        ctx.fill();
        // stripes
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 4;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(W / 2 + i * 24, 322);
          ctx.lineTo(W / 2 + i * 18, 400);
          ctx.stroke();
        }
        // cream swirl
        ctx.fillStyle = '#fff5e6';
        ctx.strokeStyle = '#e7c9a4';
        ctx.lineWidth = 4;
        const puffs = [[0, 300, 74], [-10, 252, 60], [8, 210, 46], [0, 176, 30]];
        puffs.forEach(([dx, y, r]) => {
          ctx.beginPath();
          ctx.arc(W / 2 + dx, y, r, 0, TAU);
          ctx.fill();
          ctx.stroke();
        });
        // sprinkles
        const cols = ['#ee8d9c', '#9ccdb6', '#f3cf77', '#9db8e0'];
        for (let i = 0; i < 12; i++) {
          ctx.strokeStyle = cols[i % 4];
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          const a = rnd() * TAU, rr = 20 + rnd() * 48;
          const x = W / 2 + Math.cos(a) * rr, y = 278 + Math.sin(a) * rr * 0.7;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (rnd() - 0.5) * 12, y + (rnd() - 0.5) * 12);
          ctx.stroke();
        }
        // cherry
        ctx.fillStyle = '#dc5468';
        ctx.beginPath();
        ctx.arc(W / 2, 144, 20, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#6d9a6f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(W / 2 + 4, 126);
        ctx.quadraticCurveTo(W / 2 + 22, 104, W / 2 + 34, 108);
        ctx.stroke();
        drawText(ctx, 'sweet', W / 2, 448, { size: 46, weight: 700, italic: true, color: '#7fa38f', align: 'center' });
      } else if (kind === 'wheat') {
        ctx.fillStyle = '#f3c878';
        ctx.beginPath();
        ctx.arc(W / 2, 180, 62, 0, TAU);
        ctx.fill();
        drawWheat(ctx, W / 2 - 60, 400, 230, '#c79a58', 7, -0.22);
        drawWheat(ctx, W / 2 + 6, 412, 270, '#b98652', 8, 0);
        drawWheat(ctx, W / 2 + 72, 400, 230, '#c79a58', 7, 0.22);
        drawText(ctx, 'bonne journée', W / 2, 448, { size: 40, weight: 600, italic: true, color: '#9b7455', align: 'center' });
      } else {
        // coffee cup
        ctx.fillStyle = '#fff8ec';
        ctx.strokeStyle = '#c88f72';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 76, 236);
        ctx.lineTo(W / 2 + 56, 236);
        ctx.quadraticCurveTo(W / 2 + 54, 336, W / 2 - 10, 344);
        ctx.quadraticCurveTo(W / 2 - 74, 336, W / 2 - 76, 236);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(W / 2 + 66, 274, 34, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.fillStyle = '#b9774d';
        ctx.beginPath();
        ctx.ellipse(W / 2 - 10, 242, 62, 14, 0, 0, TAU);
        ctx.fill();
        // steam
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        for (const dx of [-34, 0, 34]) {
          ctx.beginPath();
          ctx.moveTo(W / 2 + dx, 206);
          ctx.bezierCurveTo(W / 2 + dx - 18, 178, W / 2 + dx + 18, 156, W / 2 + dx, 128);
          ctx.stroke();
        }
        drawText(ctx, 'café', W / 2, 420, { size: 62, weight: 700, italic: true, color: '#b0606f', align: 'center' });
      }
    })
  );
}

export function skyTexture() {
  return toTexture(
    makeCanvas(512, 768, (ctx, W, H) => {
      const rnd = rng(404);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#82c1e6');
      g.addColorStop(0.42, '#bfe2ef');
      g.addColorStop(0.68, '#f7ead7');
      g.addColorStop(0.86, '#ffe2c4');
      g.addColorStop(1, '#ffd6b8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // sun
      const sg = ctx.createRadialGradient(352, 226, 0, 352, 226, 170);
      sg.addColorStop(0, 'rgba(255,248,214,0.95)');
      sg.addColorStop(0.25, 'rgba(255,240,196,0.55)');
      sg.addColorStop(1, 'rgba(255,236,190,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(352, 226, 40, 0, TAU);
      ctx.fill();

      // clouds
      const cloud = (cx, cy, s, alpha = 0.9) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        const blobs = [[0, 0, 46], [-52, 14, 34], [50, 12, 36], [-22, -22, 34], [24, -26, 38], [-82, 26, 22], [84, 24, 24]];
        blobs.forEach(([dx, dy, r]) => {
          ctx.beginPath();
          ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU);
          ctx.fill();
        });
        ctx.restore();
      };
      cloud(120, 170, 1.05, 0.92);
      cloud(390, 360, 0.8, 0.78);
      cloud(190, 470, 0.62, 0.65);
      cloud(470, 130, 0.5, 0.72);

      // distant soft hills
      ctx.fillStyle = 'rgba(182,214,204,0.5)';
      ctx.beginPath();
      ctx.moveTo(0, 660);
      ctx.quadraticCurveTo(120, 600, 250, 646);
      ctx.quadraticCurveTo(390, 596, 512, 650);
      ctx.lineTo(512, 768);
      ctx.lineTo(0, 768);
      ctx.closePath();
      ctx.fill();

      // Parisian rooftops silhouette
      const roofCols = ['#b9c7df', '#c5d1e6', '#aebdd8', '#cbd5e8'];
      const buildings = [
        [8, 628, 74, 140], [78, 600, 58, 168], [132, 640, 86, 128], [214, 616, 62, 152],
        [272, 634, 84, 134], [350, 648, 60, 120], [414, 606, 70, 162], [480, 630, 44, 138],
      ];
      buildings.forEach(([x, y, w, h], i) => {
        ctx.fillStyle = roofCols[i % roofCols.length];
        ctx.fillRect(x, y, w, h);
        // mansard roof
        ctx.beginPath();
        ctx.moveTo(x - 4, y);
        ctx.lineTo(x + w * 0.16, y - 22);
        ctx.lineTo(x + w * 0.84, y - 22);
        ctx.lineTo(x + w + 4, y);
        ctx.closePath();
        ctx.fill();
        // chimneys
        ctx.fillRect(x + w * 0.22, y - 40, 9, 20);
        ctx.fillRect(x + w * 0.7, y - 34, 8, 16);
        // windows
        ctx.fillStyle = 'rgba(250,246,235,0.65)';
        for (let wy = y + 18; wy < 748; wy += 32) {
          for (let wx = x + 12; wx < x + w - 12; wx += 22) {
            ctx.fillRect(wx, wy, 9, 14);
          }
        }
      });

      // Eiffel tower silhouette
      ctx.strokeStyle = '#aebcd6';
      ctx.fillStyle = '#aebcd6';
      ctx.lineWidth = 4;
      const ex = 392, top = 418, base = 676;
      ctx.beginPath();
      ctx.moveTo(ex - 26, base);
      ctx.quadraticCurveTo(ex - 8, 548, ex - 2, top);
      ctx.lineTo(ex + 2, top);
      ctx.quadraticCurveTo(ex + 8, 548, ex + 26, base);
      ctx.stroke();
      ctx.lineWidth = 3;
      for (const [y, w] of [[640, 34], [598, 22], [556, 12]]) {
        ctx.beginPath();
        ctx.moveTo(ex - w, y);
        ctx.lineTo(ex + w, y);
        ctx.stroke();
      }
      // base arch
      ctx.beginPath();
      ctx.moveTo(ex - 16, base);
      ctx.quadraticCurveTo(ex, base - 30, ex + 16, base);
      ctx.lineTo(ex + 7, base);
      ctx.quadraticCurveTo(ex, base - 16, ex - 7, base);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(ex - 1, top - 14, 2, 16);

      // foreground trees at the bottom edge
      const tree = (cx, cy, s) => {
        ctx.fillStyle = 'rgba(173,206,176,0.9)';
        const blobs = [[0, 0, 34], [-28, 10, 24], [28, 12, 26], [-8, -20, 26], [14, -18, 22]];
        blobs.forEach(([dx, dy, r]) => {
          ctx.beginPath();
          ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU);
          ctx.fill();
        });
        ctx.fillStyle = 'rgba(160,196,166,0.9)';
        ctx.beginPath();
        ctx.arc(cx + 8 * s, cy + 22 * s, 26 * s, 0, TAU);
        ctx.fill();
      };
      tree(42, 690, 1.15);
      tree(474, 700, 1.0);
      tree(240, 716, 0.8);

      // warm haze near the horizon / bottom
      const hz = ctx.createLinearGradient(0, 560, 0, H);
      hz.addColorStop(0, 'rgba(255,230,205,0)');
      hz.addColorStop(1, 'rgba(255,222,194,0.55)');
      ctx.fillStyle = hz;
      ctx.fillRect(0, 0, W, H);

      // subtle birds
      ctx.strokeStyle = 'rgba(120,146,172,0.55)';
      ctx.lineWidth = 2;
      for (const [bx, by, s] of [[300, 150, 1], [330, 130, 0.8], [268, 128, 0.7]]) {
        ctx.beginPath();
        ctx.moveTo(bx - 9 * s, by);
        ctx.quadraticCurveTo(bx - 4 * s, by - 6 * s, bx, by);
        ctx.quadraticCurveTo(bx + 4 * s, by - 6 * s, bx + 9 * s, by);
        ctx.stroke();
      }
    })
  );
}

export function doorGlowTexture() {
  return toTexture(
    makeCanvas(256, 320, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#ffe6c0');
      g.addColorStop(0.55, '#ffd0a4');
      g.addColorStop(1, '#ffb888');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const rg = ctx.createRadialGradient(W / 2, H * 0.5, 10, W / 2, H * 0.5, 150);
      rg.addColorStop(0, 'rgba(255,248,220,0.9)');
      rg.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      // silhouette of a hanging lamp + hearts
      ctx.fillStyle = 'rgba(200,120,84,0.35)';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.48, 34, Math.PI, 0);
      ctx.lineTo(W / 2 + 46, H * 0.48);
      ctx.lineTo(W / 2 - 46, H * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(W / 2 - 2, 30, 4, H * 0.48 - 64);
      drawHeart(ctx, W / 2, 238, 26, 'rgba(255,250,240,0.85)');
    })
  );
}

export function clockFaceTexture() {
  return toTexture(
    makeCanvas(512, 512, (ctx, W, H) => {
      const cx = W / 2, cy = H / 2;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff8ec';
      ctx.beginPath();
      ctx.arc(cx, cy, 254, 0, TAU);
      ctx.fill();
      const rg = ctx.createRadialGradient(cx, cy - 40, 20, cx, cy, 254);
      rg.addColorStop(0, 'rgba(255,255,255,0.9)');
      rg.addColorStop(0.75, 'rgba(248,235,214,0.4)');
      rg.addColorStop(1, 'rgba(226,204,176,0.65)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 254, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = '#d8b477';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 232, 0, TAU);
      ctx.stroke();

      // minute ticks
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * TAU;
        const r0 = i % 5 === 0 ? 204 : 216;
        const r1 = 228;
        ctx.strokeStyle = i % 5 === 0 ? '#8a674d' : 'rgba(138,103,77,0.45)';
        ctx.lineWidth = i % 5 === 0 ? 6 : 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0);
        ctx.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1);
        ctx.stroke();
      }
      // numerals
      for (let n = 1; n <= 12; n++) {
        const a = (n / 12) * TAU;
        const r = 176;
        drawText(ctx, String(n), cx + Math.sin(a) * r, cy - Math.cos(a) * r + 13, {
          size: 44, weight: 700, italic: true, color: '#74523d', align: 'center',
        });
      }
      drawText(ctx, 'Le Petit Four', cx, cy + 84, {
        size: 24, weight: 600, italic: true, color: '#b07d64', align: 'center',
      });
      drawText(ctx, 'PARIS', cx, cy - 74, {
        size: 17, weight: 600, color: '#b99a7f', align: 'center', spacing: 5, family: FONT_SANS,
      });
      drawCroissantIcon(ctx, cx, cy - 36, 17, '#c9945c', '#c9945c', { outline: false });
    })
  );
}

/* ------------------------------------------------------------------ */
/*  Rug & gingham runner                                               */
/* ------------------------------------------------------------------ */
export function rugTexture() {
  return toTexture(
    makeCanvas(1024, 1024, (ctx, W, H) => {
      const rnd = rng(321);
      const cx = W / 2, cy = H / 2;
      ctx.fillStyle = '#d9a0ab';
      ctx.fillRect(0, 0, W, H);
      const rings = [
        [512, '#d99aa7'], [470, '#f9f0e2'], [430, '#b7dbcb'], [390, '#f6e0ac'],
        [350, '#f0b0bc'], [310, '#fcf4e7'], [270, '#b6d5e2'], [230, '#f6d898'],
        [190, '#ea9dac'], [150, '#fcf5ea'], [112, '#c7e1d3'], [76, '#f6c4ce'], [40, '#fdf6ec'],
      ];
      rings.forEach(([r, col], idx) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
        // braid stitches along the ring just inside the edge
        const rr = r - 20;
        if (rr < 16) return;
        const n = Math.max(10, Math.floor((TAU * rr) / 19));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          const light = i % 2 === 0;
          ctx.strokeStyle = light ? 'rgba(255,255,255,0.34)' : 'rgba(95,60,45,0.16)';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          const x = cx + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(a + 0.55) * 8, y - Math.sin(a + 0.55) * 8);
          ctx.lineTo(x + Math.cos(a + 0.55) * 8, y + Math.sin(a + 0.55) * 8);
          ctx.stroke();
        }
      });
      // soft concentric shading
      for (const [r, a] of [[505, 0.22], [420, 0.08], [330, 0.06], [240, 0.05], [150, 0.05]]) {
        const g = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r);
        g.addColorStop(0, 'rgba(70,40,25,0)');
        g.addColorStop(1, `rgba(70,40,25,${a})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
      }
      // fabric grain
      for (let i = 0; i < 6000; i++) {
        ctx.fillStyle = rnd() > 0.5
          ? `rgba(255,255,255,${0.02 + rnd() * 0.05})`
          : `rgba(80,45,30,${0.02 + rnd() * 0.04})`;
        const x = rnd() * W, y = rnd() * H;
        ctx.fillRect(x, y, 2, 2);
      }
      // irregular edge trim
      ctx.strokeStyle = 'rgba(150,95,75,0.3)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 502, 0, TAU);
      ctx.stroke();
    })
  );
}

export function ginghamTexture() {
  return toTexture(
    makeCanvas(512, 512, (ctx, W, H) => {
      ctx.fillStyle = '#fbf3e6';
      ctx.fillRect(0, 0, W, H);
      const n = 8;
      const step = W / n;
      const bandW = step * 0.56;
      const g = (x0, y0, vertical) => {
        const grad = vertical
          ? ctx.createLinearGradient(x0, 0, x0 + bandW, 0)
          : ctx.createLinearGradient(0, y0, 0, y0 + bandW);
        grad.addColorStop(0, 'rgba(233,138,157,0.12)');
        grad.addColorStop(0.5, 'rgba(233,138,157,0.5)');
        grad.addColorStop(1, 'rgba(233,138,157,0.12)');
        ctx.fillStyle = grad;
        if (vertical) ctx.fillRect(x0, 0, bandW, H);
        else ctx.fillRect(0, y0, W, bandW);
      };
      // weave threads
      ctx.save();
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.5)' : 'rgba(160,110,95,0.12)';
        ctx.fillRect(0, (i / 90) * H, W, 1.2);
        ctx.fillRect((i / 90) * W, 0, 1.2, H);
      }
      ctx.restore();
      for (let i = 0; i < n; i++) g(i * step + (step - bandW) / 2, 0, true);
      for (let i = 0; i < n; i++) g(0, i * step + (step - bandW) / 2, false);
    })
  );
}

export function welcomeTexture() {
  return toTexture(
    makeCanvas(768, 240, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fffaf0');
      g.addColorStop(1, '#f8ecda');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#d9a955';
      ctx.lineWidth = 6;
      roundRect(ctx, 8, 8, W - 16, H - 16, 20);
      ctx.stroke();
      ctx.strokeStyle = '#e58fa0';
      ctx.lineWidth = 2.2;
      roundRect(ctx, 22, 22, W - 44, H - 44, 12);
      ctx.stroke();
      drawCroissantIcon(ctx, 108, 118, 30, '#dfa45c', '#b9773b');
      drawCroissantIcon(ctx, 660, 118, 30, '#dfa45c', '#b9773b');
      drawText(ctx, 'Bienvenue', W / 2, 116, { size: 86, weight: 700, italic: true, color: '#b9556d', align: 'center' });
      drawText(ctx, '欢 迎 光 临  ·  请 进 来 坐 坐', W / 2, 182, { size: 29, weight: 600, color: '#7f9e8c', align: 'center', spacing: 3 });
      drawHeart(ctx, 190, 190, 18, '#e9a3ae');
      drawHeart(ctx, 578, 190, 18, '#e9a3ae');
    })
  );
}

export function plaqueTexture() {
  return toTexture(
    makeCanvas(1024, 96, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#e6c07c');
      g.addColorStop(0.45, '#c99a4f');
      g.addColorStop(1, '#a87a3a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(84,54,24,0.55)';
      ctx.lineWidth = 4;
      roundRect(ctx, 10, 10, W - 20, H - 20, 14);
      ctx.stroke();
      ctx.fillStyle = 'rgba(80,50,24,0.88)';
      ctx.font = `italic 700 52px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Le Petit Four  ·  Boulangerie & Pâtisserie  ·  Paris', W / 2, H / 2 + 3);
      ctx.fillStyle = 'rgba(255,238,200,0.35)';
      ctx.font = `italic 700 52px ${FONT_SERIF}`;
      ctx.fillText('Le Petit Four  ·  Boulangerie & Pâtisserie  ·  Paris', W / 2, H / 2 + 1);
    })
  );
}

/* ------------------------------------------------------------------ */
/*  FX & sprite textures                                               */
/* ------------------------------------------------------------------ */

export function glowTexture() {
  return toTexture(
    makeCanvas(128, 128, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
      g.addColorStop(0, 'rgba(255,244,214,1)');
      g.addColorStop(0.22, 'rgba(255,220,160,0.75)');
      g.addColorStop(0.55, 'rgba(255,190,120,0.22)');
      g.addColorStop(1, 'rgba(255,170,100,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    })
  );
}

export function heartTexture() {
  return toTexture(
    makeCanvas(128, 128, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2, H / 2 + 6);
      ctx.shadowColor = 'rgba(180,60,80,0.35)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      drawHeart(ctx, 0, 0, 86, '#f07f96');
      ctx.restore();
      // highlight
      ctx.save();
      ctx.translate(W / 2 - 16, H / 2 - 14);
      ctx.rotate(-0.5);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    })
  );
}

export function steamTexture() {
  return toTexture(
    makeCanvas(128, 128, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
      g.addColorStop(0, 'rgba(255,255,255,0.75)');
      g.addColorStop(0.4, 'rgba(255,252,246,0.32)');
      g.addColorStop(1, 'rgba(255,250,240,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    })
  );
}

export function dustTexture() {
  return toTexture(
    makeCanvas(64, 64, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
      g.addColorStop(0, 'rgba(255,246,224,1)');
      g.addColorStop(0.3, 'rgba(255,236,198,0.6)');
      g.addColorStop(1, 'rgba(255,226,180,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    })
  );
}

export function zzzTexture() {
  return toTexture(
    makeCanvas(128, 128, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.font = `italic 700 100px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,250,240,0.95)';
      ctx.lineWidth = 12;
      ctx.strokeText('z', W / 2, H / 2 + 6);
      ctx.fillStyle = '#c98a96';
      ctx.fillText('z', W / 2, H / 2 + 6);
      ctx.restore();
    })
  );
}

export function softShadowTexture() {
  return toTexture(
    makeCanvas(256, 256, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
      g.addColorStop(0, 'rgba(112,58,30,0.6)');
      g.addColorStop(0.5, 'rgba(112,58,30,0.5)');
      g.addColorStop(0.74, 'rgba(112,58,30,0.3)');
      g.addColorStop(0.9, 'rgba(112,58,30,0.09)');
      g.addColorStop(1, 'rgba(112,58,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }),
    { srgb: false }
  );
}
