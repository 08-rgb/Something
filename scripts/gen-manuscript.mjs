import fs from 'node:fs';
import path from 'node:path';

const SRC = '/home/user/Something/THE_AI_CHRONICLES_FIRSTPERSON.md';
const OUT = '/home/user/Something/src/data';
fs.mkdirSync(OUT, { recursive: true });

const raw = fs.readFileSync(SRC, 'utf8');
const lines = raw.split('\n');
const FENCE = '`'.repeat(6); // 6 backticks — our wrapper; source-internal fences are 4 backticks

// --- Narrative: the live first-person story (everything outside the fences) -----
const narrative = [];
let i = 0;
let inFence = false;
while (i < lines.length) {
  const line = lines[i];
  if (line.trim() === FENCE) { inFence = !inFence; i++; continue; }
  if (!inFence) narrative.push(line);
  i++;
}
const narrativeStr = narrative.join('\n');

function splitChapters(text) {
  const ls = text.split('\n');
  const heads = [];
  ls.forEach((l, idx) => {
    const m = /^### Chapter (\d+)\s+—\s+(.*)$/.exec(l);
    if (m) heads.push({ num: parseInt(m[1], 10), idx });
  });
  const map = {};
  heads.forEach((h) => {
    let end = ls.length;
    for (let j = h.idx + 1; j < ls.length; j++) {
      if (/^### Chapter \d+/.test(ls[j])) { end = j; break; }
      if (/^## /.test(ls[j]) && !/^## Source/.test(ls[j])) { end = j; break; }
    }
    map[h.num] = ls.slice(h.idx, end).join('\n').trim();
  });
  return map;
}
const byChapter = splitChapters(narrativeStr);

const chapterSources = {};
for (const [num, text] of Object.entries(byChapter)) {
  const ids = [];
  const re = /[Ee]vidence:\*?\s*Source\s+([0-9A-Za-z]+)/g;
  let m;
  while ((m = re.exec(text)) !== null) ids.push(m[1]);
  chapterSources[Number(num)] = ids;
}

// Split the narrative into a linear reading sequence: the opening (everything
// before Chapter 01), the ten chapters, and the afterword (everything after
// Chapter 10). This lets the site present the story as small, navigable units
// without losing the front/back matter.
const nls = narrativeStr.split('\n');
const heads = [];
nls.forEach((l, idx) => {
  const m = /^### Chapter (\d+)\s+—\s+(.*)$/.exec(l);
  if (m) heads.push({ num: parseInt(m[1], 10), idx, title: m[2] });
});
const firstIdx = heads[0].idx;
let lastEnd = nls.length;
const last = heads[heads.length - 1];
for (let j = last.idx + 1; j < nls.length; j++) {
  if (/^### Chapter \d+/.test(nls[j])) { lastEnd = j; break; }
  if (/^## /.test(nls[j]) && !/^## Source/.test(nls[j])) { lastEnd = j; break; }
}
const intro = nls.slice(0, firstIdx).join('\n').trim();
const outro = nls.slice(lastEnd).join('\n').trim();
const chapterList = heads.map((h) => ({ num: h.num, title: h.title }));

const manuscriptTs =
`// AUTO-GENERATED from THE_AI_CHRONICLES_FIRSTPERSON.md — do not edit by hand.
// The Monday-morning first-person story (narrative only). The verbatim source
// archive that lives in the manuscript file is intentionally NOT compiled into the
// site.
export const MANUSCRIPT: string = ${JSON.stringify(narrativeStr)};

export const MANUSCRIPT_INTRO: string = ${JSON.stringify(intro)};

export const MANUSCRIPT_BY_CHAPTER: Record<number, string> =
  ${JSON.stringify(byChapter)} as Record<number, string>;

export const MANUSCRIPT_OUTRO: string = ${JSON.stringify(outro)};

// Ordered reading sequence for the chapter navigator: the opening, then the ten
// chapters, then the afterword.
export interface ChapterMeta { num: number; title: string; }
export const CHAPTERS: ChapterMeta[] = ${JSON.stringify(chapterList)};

// Which source(s) each chapter draws on (parsed from the chapter's
// "Evidence: Source X" line in the manuscript) — kept as metadata only.
export const CHAPTER_SOURCES: Record<number, string[]> =
  ${JSON.stringify(chapterSources)} as Record<number, string[]>;
`;
fs.writeFileSync(path.join(OUT, 'manuscript.ts'), manuscriptTs);

console.log('narrative bytes :', narrativeStr.length);
console.log('chapters       :', chapterList.map((c) => c.num).join(', '));
