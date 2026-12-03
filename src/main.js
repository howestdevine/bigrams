import './style.css';
import { countPairs, toTsv } from './bigrams.js';

const $ = (id) => document.getElementById(id);
const src = $('src'), out = $('out'), stats = $('stats'), status = $('status');
let rows = [];

function build() {
  const result = countPairs(src.value);
  rows = result.rows;
  render(result.words.length, new Set(result.words).size, result.keys);
}

function render(nWords, nUnique, nKeys) {
  stats.innerHTML =
    stat('words in text', nWords) +
    stat('different words', nUnique) +
    stat('words with a follower', nKeys) +
    stat('rows', rows.length, ` (A2 to A${rows.length + 1})`);

  // Row 1 of the sheet is the header, so the first pair lands on row 2.
  let html = row(1, ['word', 'next', 'count'], 'pairs__row pairs__row--header');
  if (!rows.length) {
    out.innerHTML = html + '<tr><td colspan="4" class="pairs__empty">Paste at least 2 words.</td></tr>';
    return;
  }
  // A line above the first row of each word, so each word's block of followers stands out.
  rows.forEach((r, i) => {
    const starts = i > 0 && r[0] !== rows[i - 1][0];
    html += row(i + 2, r, starts ? 'pairs__row pairs__row--group-start' : 'pairs__row');
  });
  out.innerHTML = html;
}

function stat(label, value, extra = '') {
  return `<span class="stats__item">${label}: <b class="stats__value">${value}</b>${extra}</span>`;
}

function row(n, [a, b, c], cls) {
  return (
    `<tr class="${cls}">` +
    `<td class="pairs__cell pairs__cell--rownum">${n}</td>` +
    `<td class="pairs__cell">${esc(a)}</td>` +
    `<td class="pairs__cell">${esc(b)}</td>` +
    `<td class="pairs__cell pairs__cell--count">${esc(String(c))}</td>` +
    `</tr>`
  );
}

function esc(s) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function say(msg) {
  status.textContent = msg;
  clearTimeout(say.t);
  say.t = setTimeout(() => (status.textContent = ''), 4000);
}

$('copy').addEventListener('click', async () => {
  if (!rows.length) return say('Nothing to copy yet.');
  try {
    await navigator.clipboard.writeText(toTsv(rows));
  } catch {
    // No clipboard access (old browser, blocked permission): the download always works.
    return say('Copy failed: use Download .tsv instead.');
  }
  say(`Copied ${rows.length} rows. Click cell A1 and paste.`);
});

$('dl').addEventListener('click', () => {
  if (!rows.length) return say('Nothing to download yet.');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([toTsv(rows)], { type: 'text/tab-separated-values' }));
  a.download = 'bigrams.tsv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

src.addEventListener('input', build);
build();
