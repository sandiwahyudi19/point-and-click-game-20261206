// The painted scene: the lighthouse keeper's cottage at night, drawn fresh
// every frame on the canvas. Wall, floor, round window, the great lamp,
// the sea chest, the stove, old Gus in his armchair, and Mira herself.
// When the lamp is lit the whole room warms and dawn breaks in the window.

import { ITEMS, VIEW_H, VIEW_W } from './state.js';
import { HOTSPOTS } from './hotspots.js';

const FLOOR_Y = 470;

/** Draw the whole world. `t` is seconds since the game started. */
export function drawScene(ctx, state, t) {
  drawWall(ctx, state, t);
  drawWindow(ctx, state, t);
  drawDoor(ctx);
  drawBookshelf(ctx);
  drawPicture(ctx);
  drawFloor(ctx, state);
  drawRug(ctx);
  drawLampTable(ctx, state, t);
  drawChest(ctx, state, t);
  drawSideTable(ctx, state, t);
  drawStove(ctx, state, t);
  drawArmchairAndGus(ctx, state, t);
  drawMira(ctx, state, t);
  drawHotspotGlints(ctx, state, t);
  if (state.lampLit) drawLampGlow(ctx, t);
}

function drawWall(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, state.lampLit ? '#5a3d24' : '#3d2b1c');
  g.addColorStop(1, state.lampLit ? '#7a5636' : '#4a3524');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);
  // Wood planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 58; y < FLOOR_Y; y += 58) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Wainscot rail.
  ctx.fillStyle = state.lampLit ? '#8a6a44' : '#5d4227';
  ctx.fillRect(0, FLOOR_Y - 14, VIEW_W, 14);
}

function drawWindow(ctx, state, t) {
  const cx = 250, cy = 190, r = 78;
  // Night sky, or dawn once the lamp burns.
  const sky = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  if (state.lampLit) {
    sky.addColorStop(0, '#f7b267');
    sky.addColorStop(0.55, '#e8836b');
    sky.addColorStop(1, '#7a5a8a');
  } else {
    sky.addColorStop(0, '#0b1026');
    sky.addColorStop(1, '#1d2f55');
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (!state.lampLit) {
    // Stars and the moon.
    ctx.fillStyle = '#fff8d6';
    const stars = [[210, 140], [270, 130], [300, 170], [215, 200], [285, 210], [240, 155], [310, 140]];
    for (const [sx, sy] of stars) {
      const tw = 0.6 + 0.4 * Math.sin(t * 2 + sx);
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(285, 150, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9cba6';
    ctx.beginPath();
    ctx.arc(279, 146, 4, 0, Math.PI * 2);
    ctx.arc(291, 156, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Dawn sun rising over the sea.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(cx + 10, cy + 34, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d5a80';
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + 52);
    ctx.quadraticCurveTo(cx, cy + 38, cx + r, cy + 52);
    ctx.lineTo(cx + r, cy + r);
    ctx.lineTo(cx - r, cy + r);
    ctx.closePath();
    ctx.fill();
  }
  // Sea silhouette at the bottom of the glass.
  ctx.fillStyle = state.lampLit ? '#2f4a6b' : '#0a1226';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 56);
  ctx.quadraticCurveTo(cx - 30, cy + 44, cx, cy + 54);
  ctx.quadraticCurveTo(cx + 30, cy + 64, cx + r, cy + 52);
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - r, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Brass ring and crossbars.
  ctx.strokeStyle = '#b98a3e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

function drawDoor(ctx) {
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(28, 220, 92, 250);
  ctx.strokeStyle = '#2e1f13';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 220, 92, 250);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.strokeRect(40, 234, 68, 100);
  ctx.strokeRect(40, 350, 68, 100);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(104, 350, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBookshelf(ctx) {
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(1130, 180, 110, 190);
  const colors = ['#8a4a3a', '#4a6a5a', '#7a6a3a', '#5a4a7a', '#a06a2a'];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = colors[(row * 2 + i) % colors.length];
      ctx.fillRect(1136 + i * 17, 190 + row * 58, 13, 46);
    }
  }
  ctx.fillStyle = '#2e1f13';
  ctx.fillRect(1130, 240, 110, 6);
  ctx.fillRect(1130, 298, 110, 6);
}

function drawPicture(ctx) {
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(560, 130, 86, 66);
  ctx.fillStyle = '#2f4a6b';
  ctx.fillRect(566, 136, 74, 54);
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(603, 158, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2f55';
  ctx.beginPath();
  ctx.moveTo(566, 190);
  ctx.lineTo(590, 168);
  ctx.lineTo(614, 190);
  ctx.closePath();
  ctx.fill();
}

function drawFloor(ctx, state) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, 640);
  g.addColorStop(0, state.lampLit ? '#6a4a2c' : '#4a3018');
  g.addColorStop(1, state.lampLit ? '#8a6a40' : '#5d4227');
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, VIEW_W, 640 - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 40, 640);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(VIEW_W, 560);
  ctx.stroke();
}

function drawRug(ctx) {
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 600, 260, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 600, 230, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 600, 150, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawLampTable(ctx, state, t) {
  // The table the great lamp stands on.
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(600, 420, 210, 14);
  ctx.fillRect(612, 434, 12, 110);
  ctx.fillRect(786, 434, 12, 110);
  ctx.fillStyle = '#5d4227';
  ctx.fillRect(596, 414, 218, 8);
  // The great brass lamp.
  const lx = 700, ly = 330;
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.moveTo(lx - 34, 420);
  ctx.lineTo(lx - 20, 380);
  ctx.lineTo(lx + 20, 380);
  ctx.lineTo(lx + 34, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b98a3e';
  ctx.fillRect(lx - 8, 356, 16, 26);
  // Glass chimney: dark and cold, or glowing with flame.
  if (state.lampLit) {
    const flick = Math.sin(t * 9) * 3 + Math.sin(t * 23) * 1.5;
    const glow = ctx.createRadialGradient(lx, 330, 6, lx, 330, 90);
    glow.addColorStop(0, 'rgba(255, 210, 110, 0.9)');
    glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, 330, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.ellipse(lx, 330 + flick, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a2a';
    ctx.beginPath();
    ctx.ellipse(lx, 336 + flick, 6, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(180, 200, 220, 0.28)';
    ctx.beginPath();
    ctx.ellipse(lx, 330, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6a5a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(lx, 330, 16, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass cap.
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.moveTo(lx - 14, 306);
  ctx.lineTo(lx + 14, 306);
  ctx.lineTo(lx + 8, 292);
  ctx.lineTo(lx - 8, 292);
  ctx.closePath();
  ctx.fill();
}

function drawChest(ctx, state, t) {
  const x = 140, y = 500, w = 130, h = 80;
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(x, y, w, 12);
  ctx.strokeStyle = '#2e1f13';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // Brass bands.
  ctx.fillStyle = '#b98a3e';
  ctx.fillRect(x + 14, y, 10, h);
  ctx.fillRect(x + w - 24, y, 10, h);
  // Lid: closed, or open with the oil and flint gone.
  if (state.chestOpen) {
    ctx.fillStyle = '#6a4526';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 18, y - 46);
    ctx.lineTo(x + w - 18, y - 46);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1410';
    ctx.fillRect(x + 8, y + 4, w - 16, 18);
  } else {
    ctx.fillStyle = '#6a4526';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(x + w / 2 - 9, y - 4, 18, 16);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 4, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#2e1f13';
    ctx.fill();
    // The lock glints: it wants the key.
    const glint = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(255, 230, 150, ${0.35 + glint * 0.4})`;
    ctx.beginPath();
    ctx.arc(x + w / 2, y - 2, 5 + glint * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSideTable(ctx, state, t) {
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(860, 452, 96, 10);
  ctx.fillRect(902, 462, 10, 82);
  if (!state.hasKey) {
    // The brass key, catching the light.
    const glint = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(905, 444, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(913, 444);
    ctx.lineTo(928, 444);
    ctx.moveTo(924, 444);
    ctx.lineTo(924, 452);
    ctx.moveTo(919, 444);
    ctx.lineTo(919, 450);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 240, 170, ${0.25 + glint * 0.35})`;
    ctx.beginPath();
    ctx.arc(905, 444, 14 + glint * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // A chipped mug and a candle.
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(872, 432, 16, 20);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(936, 428, 8, 24);
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath();
  ctx.arc(940, 424, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawStove(ctx, state, t) {
  ctx.fillStyle = '#2e2a28';
  ctx.fillRect(440, 400, 86, 144);
  ctx.fillStyle = '#3d3835';
  ctx.fillRect(448, 408, 70, 50);
  ctx.fillStyle = '#1d1a18';
  ctx.fillRect(458, 470, 50, 44);
  // Warm grate glow.
  const warm = state.lampLit ? 0.9 : 0.55;
  ctx.fillStyle = `rgba(255, 120, 40, ${warm})`;
  ctx.fillRect(466, 482, 34, 20);
  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(428, 380, 110, 12);
  // Kettle.
  ctx.fillStyle = '#5a5a5a';
  ctx.beginPath();
  ctx.arc(483, 372, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(467, 372, 32, 8);
  ctx.fillStyle = '#3d3d3d';
  ctx.fillRect(479, 350, 8, 8);
  // A wisp of steam.
  ctx.strokeStyle = 'rgba(220, 220, 220, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(483, 348);
  ctx.quadraticCurveTo(478 + Math.sin(t * 2) * 4, 336, 483, 324);
  ctx.stroke();
}

function drawArmchairAndGus(ctx, state, t) {
  // Armchair.
  ctx.fillStyle = '#5a2e2e';
  ctx.beginPath();
  ctx.roundRect(1000, 420, 150, 124, 18);
  ctx.fill();
  ctx.fillStyle = '#6a3a3a';
  ctx.beginPath();
  ctx.roundRect(1010, 380, 130, 70, 16);
  ctx.fill();
  ctx.fillStyle = '#4a2424';
  ctx.fillRect(1000, 470, 20, 74);
  ctx.fillRect(1130, 470, 20, 74);
  // Gus: round body, white beard, cap, closed contented eyes.
  const breathe = Math.sin(t * 1.2) * 2;
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath();
  ctx.ellipse(1075, 470 + breathe, 52, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(1075, 408, 26, 0, Math.PI * 2);
  ctx.fill();
  // White beard.
  ctx.fillStyle = '#f0ead8';
  ctx.beginPath();
  ctx.moveTo(1052, 412);
  ctx.quadraticCurveTo(1075, 470, 1098, 412);
  ctx.quadraticCurveTo(1075, 430, 1052, 412);
  ctx.closePath();
  ctx.fill();
  // Nose and moustache.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(1075, 410, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0ead8';
  ctx.fillRect(1064, 416, 22, 5);
  // Eyes: closed arcs, or open when he is talking to Mira.
  ctx.strokeStyle = '#2e1f13';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1066, 402, 5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(1084, 402, 5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  // Cap.
  ctx.fillStyle = '#4a6a3a';
  ctx.beginPath();
  ctx.arc(1075, 392, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1049, 388, 52, 8);
  // His hands rest on a blanket.
  ctx.fillStyle = '#7a5a2e';
  ctx.beginPath();
  ctx.roundRect(1030, 500, 90, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(1052, 512, 8, 0, Math.PI * 2);
  ctx.arc(1098, 512, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawMira(ctx, state, t) {
  const x = state.miraX;
  const bob = state.miraWalking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 1.5) * 1.5;
  const feetY = 560;
  const facing = state.miraFacing;
  ctx.save();
  ctx.translate(x, feetY - bob);
  ctx.scale(facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Teal coat.
  ctx.fillStyle = '#2e6a6a';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-16, -78);
  ctx.lineTo(16, -78);
  ctx.lineTo(22, 0);
  ctx.closePath();
  ctx.fill();
  // Coat hem and belt.
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(-22, -8, 44, 5);
  ctx.fillStyle = '#5d4227';
  ctx.fillRect(-18, -52, 36, 6);
  // Arms.
  ctx.strokeStyle = '#2e6a6a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = state.miraWalking ? Math.sin(t * 10) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.lineTo(-22, -34 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -72);
  ctx.lineTo(22, -34 - swing);
  ctx.stroke();
  // Head and hair bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -96, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2018';
  ctx.beginPath();
  ctx.arc(0, -100, 17, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -112, 8, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf: her grandmother's, and her silhouette.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-16, -82, 32, 10);
  ctx.beginPath();
  ctx.moveTo(8, -74);
  ctx.lineTo(20, -52);
  ctx.lineTo(12, -50);
  ctx.lineTo(6, -72);
  ctx.closePath();
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#2e1f13';
  ctx.fillRect(-18, -8, 14, 8);
  ctx.fillRect(4, -8, 14, 8);
  ctx.restore();
}

/** The small gold glints that mark what can be used, and the hover ring. */
function drawHotspotGlints(ctx, state, t) {
  for (const h of HOTSPOTS) {
    if (h.id === 'key' && state.hasKey) continue;
    if (h.id === 'chest' && state.chestOpen) continue;
    const pulse = 0.45 + 0.35 * Math.sin(t * 2 + h.x);
    ctx.fillStyle = `rgba(255, 215, 120, ${pulse})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y - h.r - 6, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.hover) {
    const h = state.hover;
    ctx.strokeStyle = 'rgba(255, 220, 130, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** Warm light washing over the room once the lamp burns. */
function drawLampGlow(ctx, t) {
  const flick = 0.10 + 0.02 * Math.sin(t * 7) + 0.01 * Math.sin(t * 13);
  const g = ctx.createRadialGradient(700, 330, 40, 700, 330, 620);
  g.addColorStop(0, `rgba(255, 200, 100, ${flick})`);
  g.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 640);
}
