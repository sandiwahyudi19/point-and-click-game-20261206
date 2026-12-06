// Bootstrap and the game loop: input, walking, the cursor, and the frame.
// main.js wires the modules together; it holds no puzzle or painting logic.

import { VIEW_H, VIEW_W, freshState, hasItem, nextDialogue, say } from './state.js';
import { drawScene } from './scene.js';
import { AGAIN_BUTTON, HOTSPOTS, againButtonAt, hotspotAt, inventorySlotAt, verbFor } from './hotspots.js';
import { drawHud } from './hud.js';
import { INTRO_LINE } from './dialogue.js';
import { actOnHotspot, useItemOn } from './puzzle.js';
import { blip, step } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

let state = freshState();
say(state, INTRO_LINE.speaker, INTRO_LINE.text);

const status = document.getElementById('status');
let mouse = { x: -1, y: -1 };
let lastStepAt = 0;

/** Fit the 1280x720 canvas into the window without stretching. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toScene(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  mouse = toScene(event.clientX, event.clientY);
  state.hover = hotspotAt(state, mouse.x, mouse.y);
  state.hoverLabel = state.hover ? `${verbFor(state, state.hover)} ${state.hover.label}` : '';
  canvas.style.cursor = state.hover || inventorySlotAt(mouse.x, mouse.y) >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const point = toScene(event.clientX, event.clientY);
  handleClick(point.x, point.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    state.selected = null;
    if (state.dialogue) nextDialogue(state);
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    if (state.dialogue) {
      nextDialogue(state);
      event.preventDefault();
    }
    return;
  }
  const slot = Number.parseInt(event.key, 10);
  if (slot >= 1 && slot <= state.inventory.length) {
    const id = state.inventory[slot - 1];
    state.selected = state.selected === id ? null : id;
    blip();
  }
});

function handleClick(x, y) {
  // The win panel's button comes first: the game is over.
  if (state.won && Date.now() - state.winShownAt > 1200 && againButtonAt(x, y)) {
    restart();
    return;
  }
  // A dialogue line is showing: any click turns its page.
  if (state.dialogue) {
    nextDialogue(state);
    blip();
    return;
  }
  // Inventory slots: pick an item up in the hand, or put it back down.
  const slot = inventorySlotAt(x, y);
  if (slot >= 0 && state.inventory[slot]) {
    const id = state.inventory[slot];
    state.selected = state.selected === id ? null : id;
    blip();
    return;
  }
  // A hotspot: walk there, then do the thing.
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    state.pendingAction = { kind: 'hotspot', id: hotspot.id };
    state.miraTargetX = hotspot.walkX;
    state.miraFacing = hotspot.walkX >= state.miraX ? 1 : -1;
    state.miraWalking = true;
    return;
  }
  // Bare floor: just walk.
  if (y > 470 && y < 640) {
    state.miraTargetX = Math.max(60, Math.min(1220, x));
    state.miraFacing = state.miraTargetX >= state.miraX ? 1 : -1;
    state.miraWalking = true;
    state.pendingAction = null;
  }
}

function runPendingAction() {
  const action = state.pendingAction;
  state.pendingAction = null;
  if (!action) return;
  if (action.kind === 'hotspot') {
    if (state.selected) {
      const used = useItemOn(state, state.selected, action.id);
      state.selected = null;
      if (!used) say(state, 'Mira', 'That does not work on that. Gus would laugh at me.');
    } else {
      actOnHotspot(state, action.id);
    }
  }
}

function restart() {
  state = freshState();
  say(state, INTRO_LINE.speaker, INTRO_LINE.text);
  window.__lighthouse.state = state;
}

/** The frame: advance Mira's walk, then paint the scene and the HUD. */
function frame(now) {
  const t = now / 1000;
  if (state.miraWalking) {
    const speed = 240;
    const dx = state.miraTargetX - state.miraX;
    const stepSize = speed / 60;
    if (Math.abs(dx) <= stepSize) {
      state.miraX = state.miraTargetX;
      state.miraWalking = false;
      runPendingAction();
    } else {
      state.miraX += Math.sign(dx) * stepSize;
      if (now - lastStepAt > 300) {
        lastStepAt = now;
        step();
      }
    }
  }
  state.miraBob = t;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state, t);
  drawHud(ctx, state, t);
  drawHoverLabel(ctx);
  if (state.dialogue) status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  requestAnimationFrame(frame);
}

/** The verb label that follows the cursor over a hotspot. */
function drawHoverLabel(ctx) {
  if (!state.hover || mouse.x < 0) return;
  ctx.font = 'bold 15px Georgia, serif';
  const label = state.hoverLabel;
  const w = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(VIEW_W - w - 28, mouse.x + 16));
  const ly = Math.max(8, mouse.y - 34);
  ctx.fillStyle = 'rgba(20, 14, 8, 0.9)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w + 20, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffd77a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 10, ly + 14);
  ctx.textBaseline = 'alphabetic';
}

requestAnimationFrame(frame);

// The debug handle the play-test drives: real state, real hotspots.
window.__lighthouse = {
  get state() {
    return state;
  },
  set state(next) {
    state = next;
  },
  hotspots: HOTSPOTS,
  againButton: AGAIN_BUTTON,
  restart,
};
