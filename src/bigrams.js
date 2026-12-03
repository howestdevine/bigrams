// The counting logic, kept apart from the page so it can be tested.
// The output format is a contract with the Week 09 spreadsheet: see README.md, "Output format".

// Anything in square brackets on one line: Wikipedia references ([70], [a], [citation needed])
// and song-lyric labels ([Chorus], [Verse 1]). Dropped before counting, as if never written.
const BRACKETED = /\[[^\[\]\n]*\]/g;

// Letters and digits in any script, with ' ’ or - allowed between them.
const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;

const collator = new Intl.Collator(undefined, { sensitivity: 'accent', numeric: true });
// Strict tie-break: two different words must never interleave, or column E breaks.
const cmp = (a, b) => collator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);

/** Lowercase words, bracketed text and punctuation dropped, curly apostrophe made straight. */
export function tokens(text) {
  const clean = text.replace(BRACKETED, ' ').toLowerCase();
  return (clean.match(WORD) || []).map((w) => w.replace(/’/g, "'"));
}

/**
 * Count every "word -> next word" pair once.
 * Returns { words, rows, keys }: rows sorted so all rows of one word sit together, keys the
 * number of words that have a follower.
 */
export function countPairs(text) {
  const words = tokens(text);
  const counts = new Map(); // word -> Map(next -> count)
  for (let i = 0; i + 1 < words.length; i++) {
    const [word, next] = [words[i], words[i + 1]];
    if (!counts.has(word)) counts.set(word, new Map());
    const m = counts.get(word);
    m.set(next, (m.get(next) || 0) + 1);
  }

  const rows = [];
  for (const [word, m] of counts) for (const [next, c] of m) rows.push([word, next, c]);
  rows.sort((a, b) => cmp(a[0], b[0]) || cmp(a[1], b[1]));

  return { words, rows, keys: counts.size };
}

/** Tab-separated, header in row 1: pastes into A1 as columns A word, B next, C count. */
export function toTsv(rows) {
  return ['word\tnext\tcount'].concat(rows.map((r) => r.join('\t'))).join('\n') + '\n';
}
