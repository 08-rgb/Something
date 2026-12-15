// Stick-figure characters + scene props for the comic view.
// Visual grammar follows the manuscript's own art direction:
//   SVG viewBox 0 0 640 360, 3px rounded ink strokes, heads at radius ~14,
//   accessories as simple silhouettes. Each character's accent color travels
//   with a text label (amber = unknown, teal = source-verified milestone,
//   red = failure), so color is never decoration alone.

const INK = 'var(--ink)';
const SURF = 'var(--surface)';

export type Variant =
  | 'reader'
  | 'quill'
  | 'atlas'
  | 'lens'
  | 'forge'
  | 'narrator'
  | 'owner';

// Accent colors are the exact hex assigned in the character bible.
const ACCENT: Record<Variant, string> = {
  reader: '#B45309',
  quill: '#475569',
  atlas: '#0F766E',
  lens: '#7C3AED',
  forge: '#2563EB',
  narrator: '#0F766E',
  owner: '#64748b',
};

// Simple two-dot faces + mouths, drawn inside the head silhouette.
export type Face = 'smile' | 'worry' | 'surprise' | 'determined' | 'neutral';
// Arm poses for storytelling beats.
export type Pose = 'idle' | 'pointR' | 'pointL' | 'up' | 'think' | 'wave';

// Arms are kept as separate left/right paths so a single arm can be
// animated (wave / shake) without touching the other.
const ARM_L: Record<Pose, string> = {
  idle: 'M 0 -66 L -16 -50',
  pointR: 'M 0 -66 L -16 -50',
  pointL: 'M 0 -66 L -24 -62',
  up: 'M 0 -66 L -18 -86',
  think: 'M 0 -66 L -16 -50',
  wave: 'M 0 -66 L -16 -50',
};
const ARM_R: Record<Pose, string> = {
  idle: 'M 0 -66 L 16 -50',
  pointR: 'M 0 -66 L 24 -62',
  pointL: 'M 0 -66 L 16 -50',
  up: 'M 0 -66 L 18 -86',
  think: 'M 0 -66 L 13 -78',
  wave: 'M 0 -66 L 22 -84',
};

function Mouth({
  face,
  square,
  smileAt,
}: {
  face: Face;
  square: boolean;
  smileAt?: number;
}) {
  const y = square ? -91 : -86;
  const smileD = `M -5 ${y - 1} q 5 5 10 0`;
  const d =
    face === 'smile'
      ? smileD
      : face === 'worry'
        ? `M -5 ${y + 1} q 2.5 -3 5 0 t 5 0`
        : face === 'determined'
          ? `M -5 ${y + 1} L 5 ${y - 2}`
          : `M -4 ${y} L 4 ${y}`;
  const outStyle = smileAt !== undefined ? { animationDelay: `${smileAt}s` } : undefined;
  const base =
    face === 'surprise' ? (
      <ellipse cx={0} cy={y} rx={3} ry={3.5} stroke={INK} strokeWidth={1.8} fill="none" className={smileAt !== undefined ? 'mouth-out' : undefined} style={outStyle} />
    ) : (
      <path d={d} stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" className={smileAt !== undefined ? 'mouth-out' : undefined} style={outStyle} />
    );
  if (smileAt === undefined) return base;
  // crossfade: base mouth fades out, the smile fades in at the same beat
  return (
    <>
      {base}
      <path
        className="mouth-in"
        d={smileD}
        stroke={INK}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        style={{ animationDelay: `${smileAt}s` }}
      />
    </>
  );
}

export function StickFigure({
  variant,
  x,
  y,
  scale = 1,
  label,
  face = 'smile',
  pose = 'idle',
  delay,
  armAnim,
  smileAt,
  gait,
}: {
  variant: Variant;
  x: number;
  y: number;
  scale?: number;
  label?: string;
  face?: Face;
  pose?: Pose;
  delay?: number;
  armAnim?: 'wave' | 'shake';
  smileAt?: number;
  gait?: 'walk' | 'run';
}) {
  const accent = ACCENT[variant];
  const squareHead = variant === 'forge' || variant === 'narrator';
  const eyeY = squareHead ? -97 : -96;
  const isRun = gait === 'run';
  const isWalk = gait === 'walk';
  // limbs are separate paths so each can swing from its joint:
  //  - legs from the hips, arms from the shoulders (fill-box origins)
  //  - run swaps in a stride geometry; walk keeps the standing legs
  const legLd = isRun ? 'M -2 -42 L -14 0' : 'M -9 -42 L 0 0';
  const legRd = isRun ? 'M 2 -42 L 12 0' : 'M 9 -42 L 0 0';
  const legLcls = isRun ? 'gait-leg-l' : isWalk ? 'gait-walk-l' : undefined;
  const legRcls = isRun ? 'gait-leg-r' : isWalk ? 'gait-walk-r' : undefined;
  const armLcls =
    armAnim === 'shake' ? 'arm-shake' : isRun ? 'gait-arm-l' : isWalk ? 'gait-walk-arm-l' : undefined;
  const armRcls = armAnim === 'wave' ? 'arm-wave' : isRun && pose === 'pointR' ? 'gait-reach' : undefined;
  // the walk starts when the Owner begins shuffling out (see comicData)
  const walkStyle = isWalk ? { animationDelay: '0.7s' } : undefined;
  // When animating, an outer <g> carries the CSS transform so it can't
  // clobber the inner SVG transform attribute (CSS transform wins outright).
  const inner = (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <ellipse cx={0} cy={3} rx={18} ry={4} fill="var(--ink)" opacity={0.12} />
      {/* legs + spine + arms */}
      <path className={legLcls} style={walkStyle} d={legLd} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path className={legRcls} style={walkStyle} d={legRd} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M 0 -42 L 0 -70" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path className={armLcls} style={walkStyle} d={ARM_L[pose]} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path className={armRcls} d={ARM_R[pose]} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* head */}
      {squareHead ? (
        <rect x={-14} y={-106} width={28} height={26} rx={4} stroke={INK} strokeWidth={3} fill={SURF} />
      ) : (
        <circle cx={0} cy={-92} r={14} stroke={INK} strokeWidth={3} fill={SURF} />
      )}
      {/* face: two dots + a mouth */}
      <circle cx={-5} cy={eyeY} r={1.7} fill={INK} />
      <circle cx={5} cy={eyeY} r={1.7} fill={INK} />
      <Mouth face={face} square={squareHead} smileAt={smileAt} />
      {/* Reader: scarf + notebook */}
      {variant === 'reader' && (
        <>
          <path d="M -10 -80 Q 0 -70 10 -80" stroke={accent} strokeWidth={5} fill="none" strokeLinecap="round" />
          <rect x={14} y={-58} width={14} height={18} rx={2} stroke={accent} strokeWidth={2.5} fill="none" />
          <line x1={17} y1={-53} x2={25} y2={-53} stroke={accent} strokeWidth={1.5} />
          <line x1={17} y1={-48} x2={25} y2={-48} stroke={accent} strokeWidth={1.5} />
        </>
      )}
      {/* Quill: satchel + pen */}
      {variant === 'quill' && (
        <>
          <rect x={-20} y={-44} width={12} height={16} rx={2} stroke={accent} strokeWidth={2.5} fill="none" />
          <line x1={16} y1={-50} x2={26} y2={-62} stroke={accent} strokeWidth={3} strokeLinecap="round" />
          <path d="M 26 -62 L 31 -67 L 28 -59 Z" fill={accent} />
        </>
      )}
      {/* Atlas: triangular ruler */}
      {variant === 'atlas' && (
        <path d="M 14 -54 L 26 -54 L 20 -42 Z" stroke={accent} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
      )}
      {/* Lens: glasses + magnifier */}
      {variant === 'lens' && (
        <>
          <circle cx={-6} cy={-92} r={4.5} stroke={accent} strokeWidth={2} fill="none" />
          <circle cx={6} cy={-92} r={4.5} stroke={accent} strokeWidth={2} fill="none" />
          <line x1={-1.5} y1={-92} x2={1.5} y2={-92} stroke={accent} strokeWidth={2} />
          <circle cx={22} cy={-56} r={6} stroke={accent} strokeWidth={2.5} fill="none" />
          <line x1={26} y1={-52} x2={32} y2={-46} stroke={accent} strokeWidth={2.5} strokeLinecap="round" />
        </>
      )}
      {/* Forge: wrench */}
      {variant === 'forge' && (
        <>
          <line x1={16} y1={-52} x2={28} y2={-64} stroke={accent} strokeWidth={3} strokeLinecap="round" />
          <path d="M 28 -64 q 4 -2 2 3" stroke={accent} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      )}
      {label && (
        <text x={0} y={18} textAnchor="middle" fontSize={13} fontWeight={700} fill={accent}>
          {label}
        </text>
      )}
    </g>
  );
  if (delay === undefined) return inner;
  return (
    <g className="flow-box" style={{ animationDelay: `${delay}s` }}>
      {inner}
    </g>
  );
}

// Tiny six-legged ink creature — the comic personification of defects.
export function BugFigure({
  x,
  y,
  scale = 1,
  label,
  delay,
  scuttle,
}: {
  x: number;
  y: number;
  scale?: number;
  label?: string;
  delay?: number;
  scuttle?: number;
}) {
  const accent = '#B91C1C';
  const inner = (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <ellipse cx={0} cy={1} rx={14} ry={3} fill="var(--ink)" opacity={0.12} />
      <ellipse cx={0} cy={0} rx={12} ry={8} stroke={INK} strokeWidth={2.5} fill={accent} fillOpacity={0.15} />
      <circle cx={0} cy={-9} r={6} stroke={INK} strokeWidth={2.5} fill={accent} fillOpacity={0.2} />
      <circle cx={-2.5} cy={-10} r={1} fill={INK} />
      <circle cx={2.5} cy={-10} r={1} fill={INK} />
      <line x1={-3} y1={-14} x2={-7} y2={-20} stroke={INK} strokeWidth={2} />
      <line x1={3} y1={-14} x2={7} y2={-20} stroke={INK} strokeWidth={2} />
      <path
        className={scuttle !== undefined ? 'bug-scuttle' : undefined}
        style={scuttle !== undefined ? { animationDelay: `${scuttle}s` } : undefined}
        d="M -10 -2 L -20 -6 M -11 0 L -22 0 M -10 2 L -20 8 M 10 -2 L 20 -6 M 11 0 L 22 0 M 10 2 L 20 8"
        stroke={INK}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {label && (
        <text x={0} y={24} textAnchor="middle" fontSize={13} fontWeight={700} fill={accent}>
          {label}
        </text>
      )}
    </g>
  );
  if (delay === undefined) return inner;
  return (
    <g className="flow-box" style={{ animationDelay: `${delay}s` }}>
      {inner}
    </g>
  );
}

// ── Scene props ────────────────────────────────────────────────────────────

export function SceneBg() {
  return (
    <g>
      {/* back wall band + rail give the room depth without clutter */}
      <rect x={0} y={48} width={640} height={252} fill="var(--ink)" opacity={0.03} />
      <line x1={0} y1={48} x2={640} y2={48} stroke="var(--border-strong)" strokeWidth={1.5} opacity={0.7} />
      {/* subtle floor tone below the ground line so figures stand in a room */}
      <rect x={0} y={300} width={640} height={60} fill="var(--ink)" opacity={0.04} />
      <line x1={0} y1={300} x2={640} y2={300} stroke="var(--border-strong)" strokeWidth={2} />
    </g>
  );
}

export function Door({
  x,
  y,
  w = 70,
  h = 120,
  bang = false,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  bang?: boolean;
}) {
  return (
    <g
      className={bang ? 'door-bang' : undefined}
      style={bang ? { transformOrigin: `${x}px ${y + h / 2}px` } : undefined}
    >
      <rect x={x} y={y} width={w} height={h} rx={3} stroke={INK} strokeWidth={3} fill={SURF} />
      <circle cx={x + w - 12} cy={y + h / 2} r={3} fill={INK} />
    </g>
  );
}

export function Sign({
  x,
  y,
  w,
  h = 36,
  text,
  delay,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  text: string;
  delay?: number;
}) {
  return (
    <g className={delay !== undefined ? 'drop-in' : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={4} stroke={INK} strokeWidth={2.5} fill={SURF} />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
        {text}
      </text>
    </g>
  );
}

export function Shelf({ x, y, w = 160, h = 110, shelves = 3 }: { x: number; y: number; w?: number; h?: number; shelves?: number }) {
  const divH = h / shelves;
  const lines = [];
  for (let i = 1; i < shelves; i++) {
    lines.push(<line key={i} x1={x} y1={y + i * divH} x2={x + w} y2={y + i * divH} stroke={INK} strokeWidth={2} />);
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} stroke={INK} strokeWidth={3} fill="none" />
      {lines}
    </g>
  );
}

export function Card({
  x,
  y,
  w = 46,
  h = 34,
  delay,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  delay?: number;
}) {
  return (
    <g className={delay !== undefined ? 'slide-in' : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={4} stroke={INK} strokeWidth={2.5} fill={SURF} />
      <path
        d={`M ${x + 10} ${y + h / 2} l 6 6 l 12 -14`}
        stroke="#0F766E"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function Gate({ x, y, w = 90, h = 90 }: { x: number; y: number; w?: number; h?: number }) {
  // Bar is drawn OPEN (swung up from the hinge); CSS swings it closed→open
  // on mount, honoring prefers-reduced-motion via the global blanket rule.
  const L = w + 14;
  const ang = (-55 * Math.PI) / 180;
  const ex = x + L * Math.cos(ang);
  const ey = y + L * Math.sin(ang);
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y + h} stroke={INK} strokeWidth={4} />
      <line x1={x + w} y1={y} x2={x + w} y2={y + h} stroke={INK} strokeWidth={4} />
      <line
        className="gate-bar"
        x1={x}
        y1={y}
        x2={ex}
        y2={ey}
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
        style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}
      />
      <circle cx={x} cy={y} r={3} fill={INK} />
    </g>
  );
}

export function DashedBox({
  x,
  y,
  w = 80,
  h = 60,
  text,
  accent = 'var(--ink)',
  delay,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  text: string | string[];
  accent?: string;
  delay?: number;
}) {
  const rows = Array.isArray(text) ? text : [text];
  const lineH = 13;
  const ty = y + h / 2 - ((rows.length - 1) * lineH) / 2 + 4;
  return (
    <g className={delay !== undefined ? 'flow-box' : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={4} stroke={accent} strokeWidth={2.5} strokeDasharray="6 5" fill="none" />
      <text
        x={x + w / 2}
        y={ty}
        textAnchor="middle"
        fontSize={11}
        fontStyle="italic"
        fill={accent}
        style={{ fontFamily: 'var(--sans)' }}
      >
        {rows.map((t, i) => (
          <tspan key={i} x={x + w / 2} dy={i === 0 ? 0 : lineH}>
            {t}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export function TangledScroll({ x, y, w = 130, h = 90 }: { x: number; y: number; w?: number; h?: number }) {
  const d = [
    `M ${x} ${y + 12} q 32 -34 64 0 t 64 0`,
    `M ${x} ${y + 34} q 32 34 64 0 t 64 0`,
    `M ${x} ${y + 56} q 32 -26 64 0 t 64 0`,
    `M ${x + 12} ${y} L ${x + 12} ${y + h}`,
    `M ${x + 64} ${y} L ${x + 64} ${y + h}`,
    `M ${x + 116} ${y} L ${x + 116} ${y + h}`,
  ];
  return (
    <g stroke={INK} strokeWidth={2} fill="none" opacity={0.8}>
      {d.map((p, i) => (
        <path key={i} d={p} className="tangle-trace" pathLength={1} style={{ animationDelay: `${0.15 + i * 0.07}s` }} />
      ))}
    </g>
  );
}

// ── Comic extras: bubbles, diagrams, set dressing ───────────────────────────

// Speech bubble with a tail. `lines` is an array of short strings (one per row).
export function SpeechBubble({
  x,
  y,
  w = 160,
  lines,
  accent = 'var(--ink)',
  tail = 'bl',
  h,
}: {
  x: number;
  y: number;
  w?: number;
  lines: string[];
  accent?: string;
  tail?: 'bl' | 'br';
  h?: number;
}) {
  const r = 12;
  const lineH = 16;
  const hh = h ?? Math.max(46, lineH * lines.length + 22);
  const tx = tail === 'bl' ? 28 : w - 28;
  const tipx = tail === 'bl' ? tx - 12 : tx + 12;
  const tipy = y + hh + 14;
  const d = [
    `M ${x + r} ${y}`,
    `L ${x + w - r} ${y}`,
    `A ${r} ${r} 0 0 1 ${x + w} ${y + r}`,
    `L ${x + w} ${y + hh - r}`,
    `A ${r} ${r} 0 0 1 ${x + w - r} ${y + hh}`,
    `L ${tx + 12} ${y + hh}`,
    `L ${tipx} ${tipy}`,
    `L ${tx} ${y + hh}`,
    `L ${x + r} ${y + hh}`,
    `A ${r} ${r} 0 0 1 ${x} ${y + hh - r}`,
    `L ${x} ${y + r}`,
    `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
    'Z',
  ].join(' ');
  const textY = y + (hh - (lines.length - 1) * lineH) / 2 + 5;
  return (
    <g>
      <path d={d} fill="var(--surface)" stroke={accent} strokeWidth={2.5} strokeLinejoin="round" />
      <text
        x={x + w / 2}
        y={textY}
        textAnchor="middle"
        fontSize={13}
        fontWeight={600}
        fill="var(--ink)"
        style={{ fontFamily: 'var(--sans)' }}
      >
        {lines.map((ln, i) => (
          <tspan key={i} x={x + w / 2} dy={i === 0 ? 0 : lineH}>
            {ln}
          </tspan>
        ))}
      </text>
    </g>
  );
}

// A labeled box for diagrams / flowcharts.
export function Box({
  x,
  y,
  w,
  h,
  lines,
  accent = 'var(--ink)',
  fill = 'var(--surface)',
  delay,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
  accent?: string;
  fill?: string;
  delay?: number;
}) {
  const lineH = 15;
  return (
    <g className="flow-box" style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={8} stroke={accent} strokeWidth={2.5} fill={fill} />
      <text
        x={x + w / 2}
        y={y + h / 2 - (lines.length - 1) * lineH / 2 + 4}
        textAnchor="middle"
        fontSize={13}
        fontWeight={600}
        fill="var(--ink)"
        style={{ fontFamily: 'var(--sans)' }}
      >
        {lines.map((ln, i) => (
          <tspan key={i} x={x + w / 2} dy={i === 0 ? 0 : lineH}>
            {ln}
          </tspan>
        ))}
      </text>
    </g>
  );
}

// A line arrow with a filled head and optional label.
export function Arrow({
  x1,
  y1,
  x2,
  y2,
  accent = 'var(--ink)',
  label,
  delay = 0.15,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  accent?: string;
  label?: string;
  delay?: number;
}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ah = 9;
  const ax1 = x2 - ah * Math.cos(ang - Math.PI / 7);
  const ay1 = y2 - ah * Math.sin(ang - Math.PI / 7);
  const ax2 = x2 - ah * Math.cos(ang + Math.PI / 7);
  const ay2 = y2 - ah * Math.sin(ang + Math.PI / 7);
  return (
    <g>
      <line
        className="arrow-trace"
        pathLength={1}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={accent}
        strokeWidth={2.5}
        style={{ animationDelay: `${delay}s` }}
      />
      <path
        className="arrow-head"
        d={`M ${ax1} ${ay1} L ${x2} ${y2} L ${ax2} ${ay2} Z`}
        fill={accent}
        style={{ animationDelay: `${delay + 0.35}s` }}
      />
      {label && (
        <text
          x={(x1 + x2) / 2}
          y={(y1 + y2) / 2 - 6}
          textAnchor="middle"
          fontSize={11}
          fontStyle="italic"
          fill={accent}
          style={{ fontFamily: 'var(--sans)' }}
        >
          {label}
        </text>
      )}
    </g>
  );
}

// A row of book spines resting on a shelf line at y.
export function Books({
  x,
  y,
  w,
  count = 6,
  delay,
}: {
  x: number;
  y: number;
  w: number;
  count?: number;
  delay?: number;
}) {
  const colors = ['#B45309', '#2563EB', '#0F766E', '#7C3AED', '#475569', '#B91C1C'];
  const bw = w / (count * 1.4);
  const items = [];
  for (let i = 0; i < count; i++) {
    const bx = x + i * (bw * 1.4);
    const bh = 26 + (i % 3) * 8;
    items.push(
      <rect
        key={i}
        x={bx}
        y={y - bh}
        width={bw}
        height={bh}
        rx={2}
        stroke="var(--ink)"
        strokeWidth={2}
        fill={colors[i % colors.length]}
        fillOpacity={0.22}
      />,
    );
  }
  return (
    <g className={delay !== undefined ? 'grow-up' : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      {items}
    </g>
  );
}

// A small calendar / day-page grid.
export function Calendar({
  x,
  y,
  w = 70,
  h = 70,
  cols = 4,
  rows = 4,
  delay,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  cols?: number;
  rows?: number;
  delay?: number;
}) {
  const cw = w / cols;
  const ch = h / rows;
  const lines = [];
  for (let i = 1; i < cols; i++) {
    lines.push(<line key={'v' + i} x1={x + i * cw} y1={y} x2={x + i * cw} y2={y + h} stroke="var(--ink)" strokeWidth={1.5} />);
  }
  for (let i = 1; i < rows; i++) {
    lines.push(<line key={'h' + i} x1={x} y1={y + i * ch} x2={x + w} y2={y + i * ch} stroke="var(--ink)" strokeWidth={1.5} />);
  }
  return (
    <g className={delay !== undefined ? 'flow-box' : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={4} stroke="var(--ink)" strokeWidth={2.5} fill="var(--surface)" />
      {lines}
    </g>
  );
}

// A dropped stack of export folders.
export function FileStack({
  x,
  y,
  w = 76,
  layers = 4,
  delay,
}: {
  x: number;
  y: number;
  w?: number;
  layers?: number;
  delay?: number;
}) {
  const palette = ['#B45309', '#2563EB', '#0F766E', '#7C3AED'];
  const fh = 16;
  const items = [];
  for (let i = 0; i < layers; i++) {
    const top = y - (i + 1) * fh;
    items.push(
      <rect
        key={i}
        x={x + (i % 2 ? 5 : -3)}
        y={top}
        width={w}
        height={fh}
        rx={3}
        stroke="var(--ink)"
        strokeWidth={2}
        fill={palette[i % palette.length]}
        fillOpacity={0.2}
      />,
    );
  }
  return (
    <g className={delay !== undefined ? 'drop-in' : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      {items}
    </g>
  );
}

// The pinned editorial-contract sheet.
export function Contract({
  x,
  y,
  w = 150,
  h = 120,
  delay,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  delay?: number;
}) {
  const lines = [];
  for (let i = 1; i < 7; i++) {
    lines.push(
      <line key={i} x1={x + 14} y1={y + 26 + i * 13} x2={x + w - 14} y2={y + 26 + i * 13} stroke="var(--ink-2)" strokeWidth={1.5} />,
    );
  }
  return (
    <g className={delay !== undefined ? 'flow-box' : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
      <circle cx={x + w / 2} cy={y - 6} r={4} fill="var(--ink)" />
      <rect x={x} y={y} width={w} height={h} rx={4} stroke="var(--ink)" strokeWidth={2.5} fill="var(--surface)" />
      <text
        x={x + w / 2}
        y={y + 18}
        textAnchor="middle"
        fontSize={12}
        fontWeight={700}
        fill="var(--ink)"
        style={{ fontFamily: 'var(--sans)' }}
      >
        EDITORIAL CONTRACT
      </text>
      {lines}
    </g>
  );
}

// Floating "?" marks for confusion / thought beats.
export function Question({ x, y, size = 18, color = 'var(--ink-2)' }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <text
      className="q-pop"
      x={x}
      y={y}
      fontSize={size}
      fontWeight={800}
      fill={color}
      style={{ fontFamily: 'var(--sans)' }}
      textAnchor="middle"
    >
      ?
    </text>
  );
}

// Spiky impact burst for a bang / thud beat.
export function Burst({
  cx,
  cy,
  r = 22,
  color = 'var(--ink)',
  text,
}: {
  cx: number;
  cy: number;
  r?: number;
  color?: string;
  text?: string;
}) {
  const pts: string[] = [];
  const spikes = 9;
  for (let i = 0; i < spikes * 2; i++) {
    const ang = (Math.PI * i) / spikes;
    const rad = i % 2 === 0 ? r : r * 0.62;
    pts.push(`${(cx + rad * Math.cos(ang)).toFixed(1)},${(cy + rad * Math.sin(ang)).toFixed(1)}`);
  }
  return (
    <g className="burst-pop">
      <polygon
        points={pts.join(' ')}
        fill="var(--surface)"
        stroke={color}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {text && (
        <text
          x={cx}
          y={cy + 5}
          textAnchor="middle"
          fontSize={14}
          fontWeight={800}
          fill={color}
          style={{ fontFamily: 'var(--sans)' }}
        >
          {text}
        </text>
      )}
    </g>
  );
}
