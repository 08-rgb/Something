import React from 'react';

// Minimal, safe Markdown -> React renderer. All text is emitted as React children,
// so it is escaped by React by default (never injected as raw HTML). Handles the
// subset used by the manuscript: #/##/### headings, paragraphs, blockquotes (>),
// tables (| ... |), horizontal rules (---), fenced code (````), and inline `code`,
// **bold** and *italic*. The raw source archive is shown inside <pre> and is also
// escaped by React.

function parseInline(text: string, prefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('`')) {
      nodes.push(<code key={`${prefix}-c${k++}`}>{tok.slice(1, -1)}</code>);
    } else if (tok.startsWith('**')) {
      nodes.push(<strong key={`${prefix}-b${k++}`}>{tok.slice(2, -2)}</strong>);
    } else {
      nodes.push(<em key={`${prefix}-i${k++}`}>{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((c) => c.trim());
}

const FENCE_RE = /^`{3,}\s*$/;
const HEAD_RE = /^(#{1,3})\s+(.*)$/;
const TABLE_SEP_RE = /^\s*\|?[\s:|-]+\|?\s*$/;

export function Markdown({ source }: { source: string }) {
  const lines = source.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // skip HTML anchors like <a id="source-6"></a>
    if (/^<a\s/i.test(line)) { i++; continue; }

    // fenced code block
    if (FENCE_RE.test(line)) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !FENCE_RE.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      blocks.push(<pre key={key++} className="md-code"><code>{buf.join('\n')}</code></pre>);
      continue;
    }

    // heading
    const h = HEAD_RE.exec(line);
    if (h) {
      const lvl = h[1].length;
      const txt = h[2];
      const k = key++;
      blocks.push(
        lvl === 1 ? <h1 key={k} className="md-h1">{parseInline(txt, `h${k}`)}</h1>
        : lvl === 2 ? <h2 key={k} className="md-h2">{parseInline(txt, `h${k}`)}</h2>
        : <h3 key={k} className="md-h3">{parseInline(txt, `h${k}`)}</h3>,
      );
      i++;
      continue;
    }

    // horizontal rule
    if (/^\s*---+\s*$/.test(line)) { blocks.push(<hr key={key++} />); i++; continue; }

    // blockquote
    if (/^>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, '')); i++; }
      blocks.push(
        <blockquote key={key++} className="md-quote">
          {buf.map((b, bi) => <p key={bi}>{parseInline(b, `q${bi}`)}</p>)}
        </blockquote>,
      );
      continue;
    }

    // table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      TABLE_SEP_RE.test(lines[i + 1]) &&
      lines[i + 1].includes('-')
    ) {
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        if (/^#{1,3}\s|^>\s?|^<a\s/i.test(lines[i])) break;
        if (FENCE_RE.test(lines[i])) break;
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push(
        <table key={key++} className="md-table">
          <thead>
            <tr>{header.map((c, ci) => <th key={ci}>{parseInline(c, `th${ci}`)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri}>{r.map((c, ci) => <td key={ci}>{parseInline(c, `td${ri}-${ci}`)}</td>)}</tr>
            ))}
          </tbody>
        </table>,
      );
      continue;
    }

    // blank line
    if (line.trim() === '') { i++; continue; }

    // paragraph (gather until a block boundary)
    const buf = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,3}\s|>|`{3,}\s*$|---+\s*$)/.test(lines[i]) &&
      !(/^<a\s/i.test(lines[i])) &&
      !(lines[i].includes('|') && i + 1 < lines.length && lines[i + 1].includes('-') && TABLE_SEP_RE.test(lines[i + 1]))
    ) {
      buf.push(lines[i]);
      i++;
    }
    blocks.push(<p key={key++} className="md-p">{parseInline(buf.join(' '), `p${key}`)}</p>);
  }

  return <div className="md">{blocks}</div>;
}
