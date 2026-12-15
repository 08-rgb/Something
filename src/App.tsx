import { useEffect, useRef, useState, useCallback } from 'react';
import { Markdown } from './lib/markdown';
import {
  MANUSCRIPT_INTRO,
  MANUSCRIPT_BY_CHAPTER,
  MANUSCRIPT_OUTRO,
  CHAPTERS,
} from './data/manuscript';
import { Comic } from './components/Comic';
import { COMIC_PANELS, COMIC_OPENING } from './components/comicData';

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('chronicles-theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chronicles-theme', theme);
  }, [theme]);
  return { theme, toggle: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) };
}

// Linear reading sequence: the opening, the ten chapters, then the afterword.
const CHAPTER_HEAD_RE = /^###\s+Chapter\s+\d+\s+—\s+.*(\n|$)/;
const SECTIONS: { key: string; label: string; title?: string; md: string }[] = [
  { key: 'intro', label: 'Opening', md: MANUSCRIPT_INTRO },
  ...CHAPTERS.map((c) => ({
    key: `ch${c.num}`,
    label: String(c.num),
    title: c.title,
    // drop the leading "### Chapter N — Title" line; we render it as a header instead
    md: MANUSCRIPT_BY_CHAPTER[c.num].replace(CHAPTER_HEAD_RE, ''),
  })),
  { key: 'outro', label: 'End', md: MANUSCRIPT_OUTRO },
];
const LAST = SECTIONS.length - 1;

// Which reading sections currently have an illustrated comic?
function sectionHasComic(s: { key: string; label: string; title?: string }): boolean {
  if (s.label === 'Opening') return COMIC_OPENING.length > 0;
  const n = Number(s.label);
  return !Number.isNaN(n) && !!COMIC_PANELS[n] && COMIC_PANELS[n].length > 0;
}
const FIRST_COMIC_POS = SECTIONS.findIndex(sectionHasComic);

export default function App() {
  const { theme, toggle } = useTheme();
  const [pos, setPos] = useState(0);
  const [mode, setMode] = useState<'story' | 'comic'>('story');
  const barRef = useRef<HTMLElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = useCallback((p: number) => setPos(Math.max(0, Math.min(LAST, p))), []);
  const scrollTop = useCallback(() => {
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' as any }));
  }, []);
  useEffect(() => { scrollTop(); }, [pos, scrollTop]);

  // keep the active pill centered in the (horizontally scrolling) chapter bar
  useEffect(() => {
    const bar = barRef.current;
    const pill = pillRefs.current[pos];
    if (bar && pill) {
      const target = pill.offsetLeft - bar.clientWidth / 2 + pill.clientWidth / 2;
      bar.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
    }
  }, [pos]);

  // keyboard navigation: ← / → step, Home / End jump to ends
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(pos - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(pos + 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(LAST); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pos, go]);

  const isComic = mode === 'comic';
  const section = SECTIONS[pos];
  const isChapter = section.title !== undefined;
  const chapterNum = isChapter ? Number(section.label) : null;
  const isOpening = section.label === 'Opening';

  // Pick the right comic strip for this section (opening vs chapter).
  const comicPanels = isOpening ? COMIC_OPENING : chapterNum !== null ? COMIC_PANELS[chapterNum] ?? [] : [];
  const hasComicNow = comicPanels.length > 0;
  const comicEyebrow = isOpening ? 'Opening · Comic' : `Chapter ${section.label} · Comic`;
  const comicTitle = isOpening ? 'Monday, 06:00 — breakfast is interrupted' : section.title ?? '';

  // Entering Comic mode jumps to the first illustrated section so you always
  // land on an actual comic instead of a "coming soon" note.
  const toggleMode = () => {
    if (mode === 'story') {
      if (!sectionHasComic(section)) setPos(FIRST_COMIC_POS);
      setMode('comic');
    } else {
      setMode('story');
    }
  };

  const pct = LAST > 0 ? (pos / LAST) * 100 : 100;
  const locLabel = section.title ? `Chapter ${section.label}` : section.label;
  const bodyKey = `${pos}-${mode}-${hasComicNow ? 'c' : 's'}`;

  return (
    <div className="app">
      <div className="reading-progress" aria-hidden="true">
        <div className="reading-progress__fill" style={{ width: `${pct}%` }} />
      </div>

      <header className="topbar">
        <div className="topbar__row">
          <button className="topbar__brand" onClick={() => go(0)} aria-label="Back to opening">
            <span className="topbar__glyph" aria-hidden="true">✦</span>
            <span className="topbar__title">The AI Chronicles</span>
          </button>
          <span className="topbar__loc" aria-current="location">{locLabel}</span>
          <div className="topbar__controls">
            <button
              className={'topbar__mode' + (isComic ? ' is-active' : '')}
              onClick={toggleMode}
              aria-pressed={isComic}
              title="Switch between the written story and the illustrated comic"
            >
              <span className="topbar__mode-ico" aria-hidden="true">{isComic ? '📖' : '🎨'}</span>
              {isComic ? 'Story' : 'Comic'}
            </button>
            <button className="topbar__theme" onClick={toggle} aria-label="Toggle light/dark theme">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </div>
        <nav className="chapterbar" aria-label="Chapter navigation" ref={barRef}>
          {SECTIONS.map((s, i) => {
            const illustrated = isComic && sectionHasComic(s);
            return (
              <button
                key={s.key}
                ref={(el) => { pillRefs.current[i] = el; }}
                className={
                  'chapterbar__pill' +
                  (i === pos ? ' is-active' : '') +
                  (illustrated ? ' has-comic' : '')
                }
                onClick={() => go(i)}
                title={s.title ?? s.label}
                aria-current={i === pos ? 'true' : undefined}
              >
                {s.title ? <span className="chapterbar__num">{s.label}</span> : s.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="main">
        <article className="manuscript">
          {isComic && hasComicNow ? (
            <div className="chapter-anim" key={bodyKey}>
              <Comic eyebrow={comicEyebrow} title={comicTitle} panels={comicPanels} />
            </div>
          ) : (
            <div className="manuscript__wrap chapter-anim" key={bodyKey}>
              {isChapter && (
                <div className="manuscript__chapterhead">
                  <span className="manuscript__chapternum">Chapter {section.label}</span>
                  <span className="manuscript__chaptertitle">{section.title}</span>
                </div>
              )}
              {isComic && (
                <div className="comic__note">
                  <span>The illustrated comic for this part is coming soon — showing the written story for now.</span>
                  <button className="comic__note-btn" onClick={() => setPos(FIRST_COMIC_POS)}>
                    Read the comic →
                  </button>
                </div>
              )}
              <Markdown source={section.md} />
            </div>
          )}

          <div className="manuscript__nav">
            <button className="btn" disabled={pos === 0} onClick={() => go(pos - 1)}>
              ← Previous
            </button>
            <span className="manuscript__progress">
              {pos + 1} / {SECTIONS.length}
            </span>
            <button className="btn" disabled={pos === LAST} onClick={() => go(pos + 1)}>
              Next →
            </button>
          </div>
        </article>
      </main>

      <footer className="footer">
        <p>
          <strong>The AI Chronicles — First-Person.</strong> A fictional first-person telling built from the
          original exported source material. Dialogue and voice are invented; the documented events — the plans,
          the errors, the commands, the reported results — are drawn from those sources. Technical claims are
          reported, not independently verified.
        </p>
      </footer>
    </div>
  );
}
