// «Дополнительно»: a short Russian block beside the shared core, for writers
// who are already in the dataset. It fills what the core leaves out:
//
//   * capitals — in the core every capital is a word's first letter, 188 in
//     758 words, and Ё Й Х Ц Ю never occur (Ж and О once each);
//   * words written entirely in capitals (the core has none, so capital
//     Ы Ъ Ь never occur at all);
//   * lowercase ё, ф and й in every position and beside many neighbours;
//   * the words of a school notebook (Дано, Найти, Ответ…);
//   * short phrases on one line — capitals inside a line, word spacing and
//     letters written in a flow rather than one word at a time.
//
// The block is its own delivery with its own cursor (`progress.extra_cursor`)
// and `prompt_id` prefix (`ru_extra_v1/<id>`), so it never moves the core
// cursor and its samples are told apart on the server without a schema
// change. Words are `prompted_word` like core words; a phrase has spaces in
// its label and is `prompted_phrase`, so word pipelines that take
// `prompted_word` never mistake it for one word.

import { sha256 } from './util.js';
import { SeededGenerator } from './tasks.js';

export const EXTRA_PLAN_VERSION = 'ru_extra_v1';
const EXTRA_FILE = './data/russian_extra_tasks.json';
/// One phrase after every this many words: the line sheet comes up often
/// enough to break the rhythm, rarely enough to stay a word block.
const WORDS_PER_PHRASE = 5;

let cachedRows = null;

/// The block, fetched once; labels NFC like the core's.
export async function loadExtraRows() {
  if (cachedRows) return cachedRows;
  const response = await fetch(EXTRA_FILE, { cache: 'force-cache' });
  if (!response.ok) throw new Error(`extra tasks: HTTP ${response.status}`);
  const raw = await response.json();
  cachedRows = raw.map((row, index) => ({
    id: String(row.id),
    task_index: index,
    kind: row.kind === 'phrase' ? 'phrase' : 'word',
    group: String(row.group),
    text: String(row.text).normalize('NFC'),
  }));
  return cachedRows;
}

function seedFor(writerID) {
  // Salted, so the block's order is not the core's order in disguise.
  const digest = sha256(`${String(writerID).toLowerCase()}:${EXTRA_PLAN_VERSION}`);
  let seed = 0n;
  for (let i = 0; i < 8; i++) seed = (seed << 8n) | BigInt(digest[i]);
  return seed;
}

/// This writer's block in the order they meet it: words and phrases each
/// shuffled by the writer's seed (so a writer who stops halfway still leaves
/// a spread of every group), a phrase after every few words. Pure: same
/// writer + same file → same list, so a reload never reshuffles the tail.
export function buildExtraDelivery(writerID, rows) {
  if (!rows || rows.length === 0) return [];
  const rng = new SeededGenerator(seedFor(writerID));
  const words = rows.filter((r) => r.kind === 'word');
  const phrases = rows.filter((r) => r.kind === 'phrase');
  rng.shuffle(words);
  rng.shuffle(phrases);
  const sequence = [];
  let phrase = 0;
  words.forEach((row, index) => {
    sequence.push(row);
    if ((index + 1) % WORDS_PER_PHRASE === 0 && phrase < phrases.length) sequence.push(phrases[phrase++]);
  });
  while (phrase < phrases.length) sequence.push(phrases[phrase++]);
  return sequence.map((row, index) => ({
    language: 'ru',
    extra: true,
    kind: row.kind,
    group: row.group,
    task_index: row.task_index,
    order: index + 1,
    text: row.text,
    word_group: `extra_${row.group}`,
    prompt_id: `${EXTRA_PLAN_VERSION}/${row.id}`,
  }));
}

/// True for a sample of this block (an import must not let its `order`
/// move the core word cursor).
export function isExtraSample(sample) {
  return String(sample?.prompt_id ?? '').startsWith(`${EXTRA_PLAN_VERSION}/`);
}
