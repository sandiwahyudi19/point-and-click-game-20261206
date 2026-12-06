// Hotspots: the clickable things in the scene. Each one has a painted
// position, a radius, the verb the cursor shows, and where Mira walks to.
// The list is the single source of truth for clicks, hover and the debug
// handle the play-test reads.

export const HOTSPOTS = [
  { id: 'key', label: 'Brass Key', verb: 'Take', x: 905, y: 470, r: 34, walkX: 830 },
  { id: 'chest', label: 'Sea Chest', verb: 'Open', x: 205, y: 545, r: 62, walkX: 300 },
  { id: 'lamp', label: 'Great Lamp', verb: 'Light', x: 700, y: 330, r: 70, walkX: 640 },
  { id: 'gus', label: 'Old Gus', verb: 'Talk', x: 1075, y: 470, r: 70, walkX: 890 },
  { id: 'window', label: 'Round Window', verb: 'Look', x: 250, y: 190, r: 78, walkX: 330 },
  { id: 'stove', label: 'Stove', verb: 'Look', x: 480, y: 470, r: 44, walkX: 480 },
  { id: 'bookshelf', label: 'Bookshelf', verb: 'Look', x: 1180, y: 300, r: 48, walkX: 1050 },
  { id: 'door', label: 'Stair Door', verb: 'Look', x: 60, y: 330, r: 46, walkX: 160 },
];

/** The hotspot under a scene point, or null. The key vanishes once taken. */
export function hotspotAt(state, x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (h.id === 'key' && state.hasKey) continue;
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

/** The verb the cursor shows over a hotspot, or over the floor. */
export function verbFor(state, hotspot) {
  if (!hotspot) return 'Walk';
  if (state.selected) return `Use ${itemName(state.selected)} on`;
  if (hotspot.id === 'chest' && state.chestOpen) return 'Look';
  if (hotspot.id === 'lamp' && state.lampLit) return 'Look';
  if (hotspot.id === 'lamp' && !state.lampFilled && state.hasOil) return 'Fill';
  if (hotspot.id === 'lamp' && state.lampFilled) return 'Light';
  return hotspot.verb;
}

function itemName(id) {
  return { key: 'Key', oil: 'Oil', flint: 'Flint', wick: 'Wick' }[id] ?? id;
}

/** Inventory strip geometry, shared by drawing and hit-testing. */
export const INVENTORY = {
  x: 340, y: 648, slot: 64, gap: 10, slots: 6, h: 56,
};

export function inventorySlotAt(x, y) {
  const inv = INVENTORY;
  if (y < inv.y || y > inv.y + inv.h) return -1;
  const rel = x - inv.x;
  if (rel < 0) return -1;
  const slot = Math.floor(rel / (inv.slot + inv.gap));
  if (slot >= inv.slots) return -1;
  const within = rel - slot * (inv.slot + inv.gap);
  return within <= inv.slot ? slot : -1;
}

/** The win panel's "Play again" button, drawn when the game is won. */
export const AGAIN_BUTTON = { x: 540, y: 470, w: 200, h: 52 };

export function againButtonAt(x, y) {
  const b = AGAIN_BUTTON;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}
