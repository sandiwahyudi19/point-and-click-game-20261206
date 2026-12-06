// Dialogue: every line anyone says, and what old Gus remembers.
// Gus reads the flags in state, so his words change with what Mira has done;
// that is the NPC memory the game is built around.

import { addItem, hasItem, say } from './state.js';

export const INTRO_LINE = {
  speaker: 'Mira',
  text: 'The lamp has been dark for a week, and the ships are coming in with the tide. I have to light it before dawn.',
};

/** Gus talks. His first line, his hints and his gift all depend on the flags. */
export function talkToGus(state) {
  if (state.lampLit) {
    say(state, 'Gus', 'There she burns! Just like your grandmother lit her, girl. Marrow Bay can sleep tonight.');
    return;
  }
  if (!state.metGus) {
    state.metGus = true;
    say(state, 'Gus', 'Up late again, Mira? The lamp is dark, the bay is blind, and your grandmother would have my beard for it.');
    say(state, 'Mira', 'Then help me, Gus. Where is the oil?');
    say(state, 'Gus', 'Locked in my sea chest, where it always is. The key is on the side table, where I always leave it.');
    return;
  }
  if (!state.chestOpen) {
    say(state, 'Gus', 'The key is on the side table, girl. My sea chest only opens for that key, and my key only opens for you.');
    return;
  }
  if (!state.gotWick) {
    state.gotWick = true;
    addItem(state, 'wick');
    say(state, 'Gus', 'Oil! Good, you found it. But the wick has gone to rot, look — black as tar.');
    say(state, 'Gus', 'Here. Take mine. I kept a spare in my pocket since the storm of \'62. Trim it straight, mind.');
    say(state, 'Mira', 'Thank you, Gus. I will light her tonight, I promise.');
    return;
  }
  if (!state.lampFilled) {
    say(state, 'Gus', 'Pour the oil in slow, set the wick, then strike the flint. I will watch from here, girl.');
    return;
  }
  say(state, 'Gus', 'The lamp is full and the wick is set. Strike the flint, Mira. Strike it true.');
}

/** Mira's spoken reaction to the world, used by the puzzle chain. */
export function miraSays(state, text) {
  say(state, 'Mira', text);
}

/** What Mira says when she looks at a hotspot without using anything on it. */
export function lookAt(state, id) {
  const lines = {
    key: 'A brass key, warm from the stove. Gus leaves it here every night, and every night he forgets he did.',
    chest: state.chestOpen
      ? 'The sea chest stands open. Salt, rope, and the smell of every voyage Gus ever took.'
      : 'Gus’s sea chest. Iron bands, a brass lock, and forty years of voyages inside. It is locked tight.',
    lamp: state.lampLit
      ? 'The great lamp burns gold and steady. Its light will reach the far rocks tonight.'
      : state.lampFilled
        ? 'The lamp is full of oil and the wick is set. It only wants a spark now.'
        : 'The great brass lamp, cold and dark. Its glass is clean, its oil long gone.',
    window: state.lampLit
      ? 'Dawn is breaking over Marrow Bay, pink and gold. The ships are safe now.'
      : 'Through the round window: the black sea, the far rocks, and ships feeling their way home in the dark.',
    stove: 'The stove ticks as it cools. A kettle, a chipped mug, and the smell of Gus’s evening tea.',
    bookshelf: 'Charts of the bay, a logbook in grandmother’s hand, and a novel Gus swears he has finished.',
    door: 'The door to the lighthouse stair. Up there the lamp room waits, cold as a chapel.',
    gus: state.metGus
      ? 'Old Gus, keeper of this light for forty years. His beard holds more sea stories than the logbook.'
      : 'An old man asleep in the armchair, a blanket over his knees and a pipe gone cold in his hand.',
  };
  miraSays(state, lines[id] ?? 'Nothing much to see there.');
}
