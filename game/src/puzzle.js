// The puzzle chain: pick up the key, unlock the chest, take oil and flint,
// get the wick from Gus, fill the lamp, strike the flint, win.
// Every step is one small, story-driven action; nothing combines blindly.

import { addItem, hasItem, removeItem, showToast } from './state.js';
import { lookAt, miraSays, talkToGus } from './dialogue.js';
import { blip, chime, clunk } from './audio.js';

/**
 * The default action for a hotspot: walk there first (main.js sets the
 * pending action), then this runs on arrival.
 */
export function actOnHotspot(state, id) {
  switch (id) {
    case 'key':
      if (state.hasKey) {
        miraSays(state, 'The key is already in my pocket. The chest is what wants it.');
        return;
      }
      state.hasKey = true;
      addItem(state, 'key');
      clunk();
      showToast(state, 'Picked up the Brass Key.');
      miraSays(state, 'Got it. Now, the sea chest.');
      break;
    case 'chest':
      if (state.chestOpen) {
        miraSays(state, 'The chest is open. Everything useful is already in my hands.');
        return;
      }
      if (!hasItem(state, 'key')) {
        clunk();
        miraSays(state, 'Locked. The key is on the side table — Gus always leaves it there.');
        return;
      }
      state.chestOpen = true;
      state.hasOil = true;
      state.hasFlint = true;
      addItem(state, 'oil');
      addItem(state, 'flint');
      removeItem(state, 'key');
      chime();
      showToast(state, 'The chest opens: Oil Can and Flint inside.');
      miraSays(state, 'Oil and flint. Gus keeps his lamp kit shipshape, I will give him that.');
      break;
    case 'lamp':
      lightTheLamp(state);
      break;
    case 'gus':
      talkToGus(state);
      break;
    case 'window':
    case 'stove':
    case 'bookshelf':
    case 'door':
      lookAt(state, id);
      break;
    default:
      break;
  }
}

/**
 * Using an inventory item on a hotspot. Returns true when the pair did
 * something, so main.js knows whether to show a shrug instead.
 */
export function useItemOn(state, itemId, hotspotId) {
  if (hotspotId === 'chest' && itemId === 'key') {
    actOnHotspot(state, 'chest');
    return true;
  }
  if (hotspotId === 'lamp' && itemId === 'oil') {
    if (state.lampFilled) {
      miraSays(state, 'The lamp is already full. No sense drowning it.');
      return true;
    }
    state.lampFilled = true;
    removeItem(state, 'oil');
    blip();
    showToast(state, 'Mira pours the oil into the lamp.');
    miraSays(state, 'Oil in. Now the wick — and a spark.');
    return true;
  }
  if (hotspotId === 'lamp' && itemId === 'flint') {
    return strikeFlint(state);
  }
  if (hotspotId === 'lamp' && itemId === 'wick') {
    if (!state.lampFilled) {
      miraSays(state, 'The wick goes in after the oil, or it will only smoke.');
      return true;
    }
    if (state.gotWick && hasItem(state, 'wick')) {
      removeItem(state, 'wick');
      blip();
      showToast(state, 'Mira sets the fresh wick.');
      miraSays(state, 'Wick set, straight and true. Now the flint.');
      return true;
    }
    return true;
  }
  if (hotspotId === 'gus' && itemId === 'oil') {
    talkToGus(state);
    return true;
  }
  return false;
}

/** Clicking the lamp itself: fill it, then strike it, step by step. */
export function lightTheLamp(state) {
  if (state.lampLit) {
    miraSays(state, 'She burns bright. The bay is safe tonight.');
    return;
  }
  if (!state.lampFilled) {
    if (hasItem(state, 'oil')) {
      useItemOn(state, 'oil', 'lamp');
      return;
    }
    miraSays(state, 'The lamp is empty. I need oil — Gus keeps his in the sea chest.');
    return;
  }
  if (hasItem(state, 'wick')) {
    useItemOn(state, 'wick', 'lamp');
    return;
  }
  if (hasItem(state, 'flint')) {
    strikeFlint(state);
    return;
  }
  miraSays(state, 'The lamp is full, but I still need a spark. Where is the flint?');
}

function strikeFlint(state) {
  if (!state.lampFilled) {
    miraSays(state, 'No oil yet — a spark would only burn my fingers.');
    return true;
  }
  state.lampLit = true;
  state.won = true;
  state.winShownAt = Date.now();
  removeItem(state, 'flint');
  chime();
  showToast(state, 'The lamp catches — gold light floods the room.');
  miraSays(state, 'She burns! Look at her burn, Gus — the light is back!');
  return true;
}
