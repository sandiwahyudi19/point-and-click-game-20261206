// The HUD: the dialogue box, the inventory strip, the toast line and the
// win panel. All of it is drawn on the same canvas as the scene, so the
// screenshots show the whole game at once.

import { ITEMS, VIEW_H, VIEW_W } from './state.js';
import { AGAIN_BUTTON, INVENTORY } from './hotspots.js';

/** The dialogue box rect, shared with main.js hit-testing. It sits at the
 *  top as a banner, so the scene, the character and the inventory below it
 *  stay fully visible while someone is talking. */
export const DIALOGUE_BOX = { x: 60, y: 12, w: 1160, h: 96 };

export function drawHud(ctx, state, t) {
  drawBottomBar(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
  drawToast(ctx, state);
  if (state.won && Date.now() - state.winShownAt > 1200) drawWinPanel(ctx, state, t);
}

/** The dark wood bar along the bottom, with the game's name. */
function drawBottomBar(ctx, state) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 640, VIEW_W, VIEW_H - 640);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, 640, VIEW_W, 4);
  ctx.fillStyle = '#c9a24a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Mira Lights the Lighthouse', 24, 682);
  ctx.fillStyle = '#a08a68';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click to walk · click a glowing thing to use it', 24, 706);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.lampLit ? '#ffd77a' : '#8a7a62';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(state.lampLit ? 'The lamp burns!' : 'Light the lamp before dawn', VIEW_W - 24, 682);
  ctx.textAlign = 'left';
}

/** The inventory strip: slots with the objects Mira carries. */
function drawInventory(ctx, state) {
  const inv = INVENTORY;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#a08a68';
  ctx.fillText('POCKET', inv.x, inv.y - 6);
  for (let i = 0; i < inv.slots; i++) {
    const sx = inv.x + i * (inv.slot + inv.gap);
    const sy = inv.y;
    ctx.fillStyle = '#33261a';
    ctx.strokeStyle = state.selected && state.inventory[i] === state.selected ? '#ffd77a' : '#6a563e';
    ctx.lineWidth = state.selected && state.inventory[i] === state.selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(sx, sy, inv.slot, inv.h, 8);
    ctx.fill();
    ctx.stroke();
    const id = state.inventory[i];
    if (id) drawItemIcon(ctx, id, sx + inv.slot / 2, sy + inv.h / 2 - 4, 20);
  }
  if (state.selected) {
    ctx.fillStyle = '#ffd77a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`${ITEMS[state.selected].name} — click something to use it`, inv.x + inv.slots * (inv.slot + inv.gap) + 8, inv.y + 34);
  }
}

/** A small painted icon for an inventory item. */
export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = Math.max(2, s / 7);
    ctx.beginPath();
    ctx.arc(-s * 0.25, 0, s * 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.7, 0);
    ctx.moveTo(s * 0.5, 0);
    ctx.lineTo(s * 0.5, s * 0.3);
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.32, s * 0.24);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a6a2e';
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.4);
    ctx.lineTo(-s * 0.35, -s * 0.2);
    ctx.lineTo(s * 0.2, -s * 0.2);
    ctx.lineTo(s * 0.45, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(-s * 0.1, -s * 0.55, s * 0.2, s * 0.4);
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s * 0.2, -s * 0.15);
    ctx.quadraticCurveTo(s * 0.7, -s * 0.3, s * 0.55, s * 0.1);
    ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#7a7a7a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.3);
    ctx.lineTo(-s * 0.2, -s * 0.45);
    ctx.lineTo(s * 0.45, -s * 0.2);
    ctx.lineTo(s * 0.2, s * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8a8a8';
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, -s * 0.45);
    ctx.lineTo(s * 0.1, -s * 0.45);
    ctx.lineTo(-s * 0.05, s * 0.1);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'wick') {
    ctx.strokeStyle = '#f0ead8';
    ctx.lineWidth = Math.max(2, s / 6);
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.4);
    ctx.quadraticCurveTo(0, -s * 0.5, s * 0.4, -s * 0.4);
    ctx.stroke();
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.arc(s * 0.4, -s * 0.4, s * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The dialogue box: speaker, wrapped text, and a "click to continue" hint. */
function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const box = DIALOGUE_BOX;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd77a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.speaker, box.x + 22, box.y + 28);
  ctx.fillStyle = '#f0e6d0';
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, box.w - 44);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, box.x + 22, box.y + 56 + i * 24);
  });
  if (state.dialogueQueue.length > 0) {
    ctx.fillStyle = '#a08a68';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', box.x + box.w - 16, box.y + box.h - 12);
    ctx.textAlign = 'left';
  }
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A short narration line that fades after a few seconds. */
function drawToast(ctx, state) {
  if (!state.toast || Date.now() > state.toastUntil) return;
  ctx.font = 'italic 16px Georgia, serif';
  const w = ctx.measureText(state.toast).width;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.85)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - w / 2 - 16, 116, w + 32, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#ffd77a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, VIEW_W / 2, 132);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** The win panel: the lamp is lit, dawn is breaking, Marrow Bay is safe. */
function drawWinPanel(ctx, state, t) {
  ctx.fillStyle = 'rgba(10, 8, 5, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 560, h = 300;
  const x = (VIEW_W - w) / 2, y = 150;
  const glow = 0.5 + 0.3 * Math.sin(t * 2);
  ctx.fillStyle = `rgba(255, 210, 120, ${0.12 + glow * 0.1})`;
  ctx.beginPath();
  ctx.roundRect(x - 20, y - 20, w + 40, h + 40, 20);
  ctx.fill();
  ctx.fillStyle = '#1d1410';
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd77a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Light Is Lit', VIEW_W / 2, y + 58);
  ctx.fillStyle = '#f0e6d0';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Dawn breaks over Marrow Bay. The ships', VIEW_W / 2, y + 108);
  ctx.fillText('find their way home by your light, Mira.', VIEW_W / 2, y + 136);
  ctx.fillStyle = '#a08a68';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Old Gus is already snoring again. He earned it.', VIEW_W / 2, y + 172);
  const b = AGAIN_BUTTON;
  ctx.fillStyle = '#b98a3e';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.fillStyle = '#1d1410';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Play again', VIEW_W / 2, b.y + 33);
  ctx.textAlign = 'left';
}
