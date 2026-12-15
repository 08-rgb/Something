import type { Panel } from './comicData';

export function Comic({ eyebrow, title, panels }: { eyebrow: string; title: string; panels: Panel[] }) {
  return (
    <div className="comic">
      <div className="manuscript__chapterhead">
        <span className="manuscript__chapternum">{eyebrow}</span>
        <span className="manuscript__chaptertitle">{title}</span>
      </div>
      {panels.map((p, i) => (
        <figure className="comic__panel" key={i}>
          <div className="comic__frame">
            <span className="comic__badge" aria-hidden="true">{i + 1}</span>
            <svg viewBox="0 0 640 360" role="img" aria-label={p.caption}>
              {p.scene}
            </svg>
          </div>
          <figcaption className="comic__caption">{p.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
