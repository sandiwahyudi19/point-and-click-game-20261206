// The whole game state: flags the NPC remembers, the inventory, Mira's walk
// and the dialogue queue. Nothing here draws or listens; main.js owns those.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from the stove. It fits the sea chest.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, sloshing half full. Smells of whale and rain.' },
  flint: { id: 'flint', name: 'Flint', blurb: 'A grey flint striker. One good spark is all it takes.' },
  wick: { id: 'wick', name: 'Fresh Wick', blurb: 'A clean cotton wick, trimmed by Gus himself.' },
};

export function freshState() {
  return {
    // Puzzle flags. Gus reads these, so he remembers what Mira has done.
    hasKey: false,
    chestOpen: false,
    hasOil: false,
    hasFlint: false,
    metGus: false,
    gotWick: false,
    lampFilled: false,
    lampLit: false,
    won: false,
    winShownAt: 0,
    // Inventory: item ids in pick-up order; selected is the id or null.
    inventory: [],
    selected: null,
    // Mira's walk: x is her feet position, targetX where she is headed.
    miraX: 330,
    miraTargetX: 330,
    miraWalking: false,
    miraFacing: 1,
    miraBob: 0,
    // Dialogue queue: { speaker, text } lines, shown one at a time.
    dialogueQueue: [],
    dialogue: null,
    // The last hotspot Mira walked to, for the action that runs on arrival.
    pendingAction: null,
    // Hover state for the cursor and the tooltip.
    hover: null,
    hoverLabel: '',
    // Toast line: a short narration shown under the scene for a few seconds.
    toast: '',
    toastUntil: 0,
    startedAt: Date.now(),
  };
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

/** Queue a line of dialogue; clicking advances through the queue. */
export function say(state, speaker, text) {
  state.dialogueQueue.push({ speaker, text });
  if (!state.dialogue) nextDialogue(state);
}

export function nextDialogue(state) {
  state.dialogue = state.dialogueQueue.shift() ?? null;
}

export function showToast(state, text, ms = 2600) {
  state.toast = text;
  state.toastUntil = Date.now() + ms;
}
