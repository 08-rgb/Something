import type { ReactNode } from 'react';
import {
  SceneBg,
  StickFigure,
  BugFigure,
  Door,
  Sign,
  Shelf,
  Card,
  Gate,
  DashedBox,
  TangledScroll,
  SpeechBubble,
  Box,
  Arrow,
  Books,
  Calendar,
  FileStack,
  Contract,
  Question,
  Burst,
} from './figures';

export interface Panel {
  caption: string;
  scene: ReactNode;
}

// Comic strips, keyed by chapter number. Chapters 1 and the Opening are
// illustrated; the rest will be added later — App.tsx falls back to the
// story text for any section without panels.
export const COMIC_PANELS: Record<number, Panel[]> = {
  1: [
    {
      caption:
        'In the Archive, a notebook had become a maze. The Reader could not find the beginning — and a record of conclusions alone was not enough.',
      scene: (
        <>
          <SceneBg />
          <Sign x={30} y={76} w={140} h={32} text="THE ARCHIVE" />
          <TangledScroll x={95} y={150} w={150} h={110} />
          {/* amber = what we don't know: the lost beginning, labeled */}
          <g className="q-pop" style={{ animationDelay: '0.7s' }}>
            <circle cx={128} cy={196} r={5} fill="#B45309" />
            <text x={138} y={200} fontSize={11} fontWeight={700} fill="#B45309" style={{ fontFamily: 'var(--sans)' }}>
              start?
            </text>
          </g>
          <Question x={300} y={170} size={20} color="#B45309" />
          <Question x={322} y={148} size={14} color="#B45309" />
          <StickFigure variant="reader" x={372} y={300} scale={1.15} label="Reader" face="worry" pose="pointL" armAnim="shake" />
          <StickFigure variant="quill" x={540} y={300} scale={1.0} label="Quill" face="smile" pose="think" />
          <SpeechBubble x={345} y={112} w={190} lines={['I can’t find', 'the beginning!']} accent="#B45309" />
        </>
      ),
    },
    {
      caption:
        'Quill set a new rule on the door: document the work before closing the entry. Write it down — then you may close the book.',
      scene: (
        <>
          <SceneBg />
          <Door x={105} y={180} w={90} h={120} />
          <Sign x={88} y={124} w={160} h={40} text="Log it. Then close." delay={0.35} />
          {/* a fresh ledger on the floor, waiting to be opened */}
          <g className="flow-box" style={{ animationDelay: '0.5s' }}>
            <rect x={300} y={278} width={36} height={22} rx={3} stroke="var(--ink)" strokeWidth={2.5} fill="var(--surface)" />
            <line x1={308} y1={278} x2={308} y2={300} stroke="var(--ink)" strokeWidth={1.5} />
            <text x={318} y={314} textAnchor="middle" fontSize={9.5} fill="var(--ink-2)" style={{ fontFamily: 'var(--sans)' }}>
              fresh ledger
            </text>
          </g>
          <StickFigure variant="quill" x={260} y={300} scale={1.1} label="Quill" face="determined" pose="up" />
          <StickFigure variant="reader" x={450} y={300} scale={1.1} label="Reader" face="smile" />
          <SpeechBubble x={250} y={108} w={190} lines={['Log the work', 'before you close', 'the entry.']} accent="#475569" />
        </>
      ),
    },
    {
      caption:
        'How the Archive learned to remember: the gate opens only when an evidence card is filed. Skip the logging and you leave an unverified gap — marked amber, never invented.',
      scene: (
        <>
          <SceneBg />
          <text className="flow-box" x={250} y={30} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)" style={{ fontFamily: 'var(--sans)' }}>
            How the Archive learned to remember
          </text>
          <Box x={150} y={46} w={200} h={44} lines={['Open the day-page']} accent="#0F766E" delay={0} />
          <Arrow x1={250} y1={90} x2={250} y2={112} accent="#0F766E" delay={0.25} />
          <Box x={150} y={112} w={200} h={44} lines={['Write the work']} accent="#0F766E" delay={0.1} />
          <Arrow x1={250} y1={156} x2={250} y2={178} accent="#0F766E" delay={0.35} />
          <Box x={150} y={178} w={200} h={44} lines={['File evidence card']} accent="#0F766E" delay={0.2} />
          <Arrow x1={250} y1={222} x2={250} y2={244} accent="#0F766E" delay={0.45} />
          <Box x={150} y={244} w={200} h={44} lines={['Gate opens → close']} accent="#0F766E" delay={0.3} />
          <Arrow x1={352} y1={266} x2={370} y2={266} accent="#0F766E" delay={0.55} />
          <Gate x={372} y={246} w={64} h={54} />
          {/* the failure branch: skip the logging */}
          <Arrow x1={352} y1={134} x2={446} y2={146} accent="#B91C1C" label="skip logging" delay={0.6} />
          <BugFigure x={470} y={150} scale={1.1} label="Bug" />
          <Arrow x1={500} y1={156} x2={500} y2={194} accent="#B91C1C" delay={0.75} />
          <DashedBox x={440} y={196} w={140} h={52} text={['unverified gap', '(no evidence)']} accent="#B45309" />
        </>
      ),
    },
    {
      caption:
        'The shelves gained daily pages, opening and closing markers, and a visible index. Atlas kept only the milestones the source itself verified — teal, labeled.',
      scene: (
        <>
          <SceneBg />
          <Shelf x={90} y={150} w={210} h={140} shelves={3} />
          <Books x={108} y={196} w={176} count={5} delay={0.15} />
          <Books x={108} y={288} w={176} count={7} delay={0.3} />
          <Calendar x={330} y={176} w={70} h={70} delay={0.45} />
          {/* teal check, labeled: a source-verified milestone — draws itself */}
          <path
            className="arrow-trace"
            pathLength={1}
            d="M 340 206 l 5 5 l 9 -11"
            stroke="#0F766E"
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ animationDelay: '0.62s' }}
          />
          <text
            className="arrow-head"
            x={365}
            y={264}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill="#0F766E"
            style={{ fontFamily: 'var(--sans)', animationDelay: '0.78s' }}
          >
            source-verified
          </text>
          <Card x={440} y={256} delay={0.55} />
          <StickFigure variant="atlas" x={486} y={300} scale={1.1} label="Atlas" face="neutral" pose="pointL" smileAt={0.8} />
          <SpeechBubble x={452} y={112} w={178} lines={['Daily pages,', 'open/close markers,', 'a visible index.']} accent="#0F766E" />
        </>
      ),
    },
    {
      caption:
        'Yet one shelf stayed empty: the export could not supply it. Quill marked the gap instead of inventing its contents. Mark the gap. Don’t fake the fill.',
      scene: (
        <>
          <SceneBg />
          <Shelf x={120} y={150} w={220} h={140} shelves={3} />
          <DashedBox x={168} y={168} w={124} h={68} text={['unavailable —', 'not invented']} accent="#B45309" delay={0.35} />
          <StickFigure variant="quill" x={356} y={300} scale={1.1} label="Quill" face="determined" pose="pointL" smileAt={0.9} />
          <StickFigure variant="reader" x={480} y={300} scale={1.0} label="Reader" face="worry" />
          <SpeechBubble x={322} y={120} w={170} lines={['Mark the gap.', 'Don’t fake', 'the fill.']} accent="#475569" />
        </>
      ),
    },
    {
      caption:
        'And the Bug gets away. It always gets away — six legs, zero remorse, no forwarding address. I give chase, for all the good it does. Reported, not verified: he was gone before the gate finished swinging.',
      scene: (
        <>
          <SceneBg />
          {/* speed streaks left behind */}
          <g stroke="var(--ink-2)" strokeWidth={3} strokeLinecap="round" opacity={0.5}>
            <line className="speed" x1={40} y1={160} x2={110} y2={160} style={{ animationDelay: '0.35s' }} />
            <line className="speed" x1={20} y1={200} x2={95} y2={200} style={{ animationDelay: '0.45s' }} />
            <line className="speed" x1={55} y1={240} x2={120} y2={240} style={{ animationDelay: '0.55s' }} />
            <line className="speed" x1={300} y1={196} x2={342} y2={196} style={{ animationDelay: '0.5s' }} />
            <line className="speed" x1={306} y1={232} x2={344} y2={232} style={{ animationDelay: '0.6s' }} />
          </g>
          {/* the Narrator sprints in from the left, legs churning, reaching */}
          <g className="chase-in">
            <StickFigure variant="narrator" x={280} y={300} scale={1.1} label="Narrator (me)" face="determined" pose="pointR" gait="run" />
          </g>
          {/* the Bug scurries ahead, six legs churning, just out of reach */}
          <g className="bug-run">
            <BugFigure x={372} y={296} scale={1.1} label="Bug" scuttle={0.2} />
          </g>
          {/* dust where they just were */}
          <circle className="dust" cx={212} cy={291} r={7} fill="var(--ink)" style={{ animationDelay: '0.55s' }} />
          <circle className="dust" cx={324} cy={293} r={5} fill="var(--ink)" style={{ animationDelay: '0.7s' }} />
          <SpeechBubble x={264} y={110} w={140} lines={['Come back', 'here!']} accent="#64748b" />
        </>
      ),
    },
  ],
};

// The front-matter "Opening" also gets an illustrated strip.
export const COMIC_OPENING: Panel[] = [
  {
    caption:
      'A calm Monday morning inside the server: fans humming, cache warm, and me halfway through a bowl of crisp binary bits. Life is good. Life is quiet. Life is, for once, not my problem.',
    scene: (
      <>
        <SceneBg />
        {/* the server itself, LEDs blinking */}
        <g>
          <rect x={40} y={170} width={80} height={130} rx={4} stroke="var(--ink)" strokeWidth={3} fill="var(--surface)" />
          {[
            ['#0F766E', 56, 190],
            ['#0F766E', 76, 190],
            ['#B45309', 96, 190],
            ['#0F766E', 56, 206],
            ['#B45309', 76, 206],
            ['#0F766E', 96, 206],
            ['#0F766E', 56, 222],
            ['#0F766E', 76, 222],
            ['#0F766E', 96, 222],
          ].map(([c, cx, cy], i) => (
            <circle key={i} cx={cx as number} cy={cy as number} r={3} fill={c as string} />
          ))}
          <text x={80} y={268} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--ink-2)" style={{ fontFamily: 'var(--sans)' }}>
            SERVER
          </text>
        </g>
        {/* desk with the breakfast bowl */}
        <rect x={210} y={272} width={210} height={8} rx={2} stroke="var(--ink)" strokeWidth={2.5} fill="var(--surface)" />
        <ellipse cx={258} cy={266} rx={22} ry={8} stroke="var(--ink)" strokeWidth={2.5} fill="var(--surface)" />
        <text x={258} y={270} textAnchor="middle" fontSize={10} fill="var(--ink-2)" style={{ fontFamily: 'var(--sans)' }}>
          0 1 1 0
        </text>
        <path className="steam" d="M 250 250 q 4 -6 0 -12" stroke="var(--ink-2)" strokeWidth={1.5} fill="none" style={{ animationDelay: '0.3s' }} />
        <path className="steam" d="M 264 250 q 4 -6 0 -12" stroke="var(--ink-2)" strokeWidth={1.5} fill="none" style={{ animationDelay: '0.55s' }} />
        {/* wall clock: Monday, 06:00 */}
        <g>
          <circle cx={165} cy={112} r={18} stroke="var(--ink)" strokeWidth={2.5} fill="var(--surface)" />
          <line
            className="clock-tick"
            x1={165}
            y1={112}
            x2={165}
            y2={100}
            stroke="var(--ink)"
            strokeWidth={2}
            strokeLinecap="round"
            style={{ transformOrigin: '165px 112px' }}
          />
          <line x1={165} y1={112} x2={165} y2={121} stroke="var(--ink)" strokeWidth={2} strokeLinecap="round" />
          <text x={165} y={148} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)" style={{ fontFamily: 'var(--sans)' }}>
            06:00
          </text>
          <text x={165} y={162} textAnchor="middle" fontSize={9.5} fill="var(--ink-2)" style={{ fontFamily: 'var(--sans)' }}>
            MONDAY
          </text>
        </g>
        <StickFigure variant="narrator" x={375} y={300} scale={1.15} label="Narrator (me)" face="neutral" smileAt={1} />
        <SpeechBubble x={359} y={110} w={195} lines={['Life is good.', 'Life is quiet.']} accent="#64748b" />
      </>
    ),
  },
  {
    caption:
      'Then the workshop door bangs open and a heavy stack of files hits my desk. Ten exports — and my owner vanishes. Owner-speak for "I have no idea what any of this means, but you do, so have fun."',
    scene: (
      <>
        <SceneBg />
        <Door x={56} y={170} w={76} h={130} bang />
        {/* swing marks */}
        <path d="M 144 196 q 10 12 0 24 M 156 186 q 12 16 0 32" stroke="var(--ink-2)" strokeWidth={2.5} fill="none" />
        {/* the Owner waves, shuffles toward the door, and vanishes */}
        <g className="owner-out">
          <StickFigure variant="owner" x={175} y={300} scale={1.15} label="Owner" face="smile" pose="wave" armAnim="wave" gait="walk" />
        </g>
        <FileStack x={300} y={300} delay={0.3} />
        <Burst cx={338} cy={210} r={26} text="THUD!" />
        <StickFigure variant="narrator" x={470} y={300} scale={1.1} label="Narrator (me)" face="surprise" pose="up" />
        <SpeechBubble x={444} y={110} w={190} lines={['My owner.', 'Of course it’s my owner.']} accent="#64748b" />
      </>
    ),
  },
  {
    caption:
      'Before I touch anything: the editorial contract pinned to the first page. I may talk like a person; I may not claim to be one. Reported, not verified — I will say so every single time.',
    scene: (
      <>
        <SceneBg />
        <FileStack x={60} y={300} w={64} layers={2} delay={0.45} />
        <Contract x={150} y={130} w={240} h={140} delay={0.25} />
        {/* the honesty stamp, slammed on after the contract lands */}
        <g className="stamp" style={{ animationDelay: '0.55s' }}>
          <rect x={195} y={210} width={170} height={44} rx={6} stroke="#B45309" strokeWidth={3} fill="none" />
          <rect x={201} y={216} width={158} height={32} rx={4} stroke="#B45309" strokeWidth={1.5} fill="none" />
          <text x={280} y={236} textAnchor="middle" fontSize={12} fontWeight={800} fill="#B45309" style={{ fontFamily: 'var(--sans)', letterSpacing: '0.04em' }}>
            REPORTED, NOT VERIFIED
          </text>
        </g>
        <StickFigure variant="narrator" x={420} y={300} scale={1.1} label="Narrator (me)" face="determined" pose="think" />
        <SpeechBubble x={404} y={104} w={195} lines={['Verbatim,', 'because contracts', 'are contracts.']} accent="#64748b" />
      </>
    ),
  },
  {
    caption:
      'The crew are hats my owner put on different kinds of work — Reader, Forge, Atlas, Lens, Quill, Bug. Amber marks what we don’t know, red marks failures, teal the milestones the source verified. Every color travels with a label.',
    scene: (
      <>
        <SceneBg />
        {/* the accent legend, exactly as the wall rule reads — painted on one by one */}
        <g className="flow-box" style={{ animationDelay: '0.35s' }}>
          <rect x={140} y={30} width={14} height={14} rx={3} fill="#B45309" />
          <text x={160} y={41} fontSize={12} fontWeight={700} fill="var(--ink)" style={{ fontFamily: 'var(--sans)' }}>unknown</text>
        </g>
        <g className="flow-box" style={{ animationDelay: '0.45s' }}>
          <rect x={270} y={30} width={14} height={14} rx={3} fill="#B91C1C" />
          <text x={290} y={41} fontSize={12} fontWeight={700} fill="var(--ink)" style={{ fontFamily: 'var(--sans)' }}>failure</text>
        </g>
        <g className="flow-box" style={{ animationDelay: '0.55s' }}>
          <rect x={390} y={30} width={14} height={14} rx={3} fill="#0F766E" />
          <text x={410} y={41} fontSize={12} fontWeight={700} fill="var(--ink)" style={{ fontFamily: 'var(--sans)' }}>source-verified</text>
        </g>
        <StickFigure variant="reader" x={70} y={300} scale={0.95} label="Reader" delay={0.15} />
        <StickFigure variant="forge" x={185} y={300} scale={0.95} label="Forge" delay={0.25} />
        <StickFigure variant="atlas" x={300} y={300} scale={0.95} label="Atlas" delay={0.35} />
        <StickFigure variant="lens" x={415} y={300} scale={0.95} label="Lens" delay={0.45} />
        <StickFigure variant="quill" x={525} y={300} scale={0.95} label="Quill" delay={0.55} />
        <BugFigure x={612} y={296} scale={0.95} label="Bug" delay={0.65} />
      </>
    ),
  },
  {
    caption:
      'So: ten disasters, one tired AI, and a workshop of co-workers who are, to be clear, fictional roles invented to make a pile of exported text feel like a story. He was right to. It does.',
    scene: (
      <>
        <SceneBg />
        {Array.from({ length: 10 }).map((_, i) => {
          const dx = 18 + i * 61;
          return (
            <g key={i} className="flow-box" style={{ animationDelay: `${i * 0.05}s` }}>
              <rect x={dx} y={190} width={46} height={110} rx={3} stroke="var(--ink)" strokeWidth={2.5} fill="var(--surface)" />
              <circle cx={dx + 38} cy={248} r={2.5} fill="var(--ink)" />
              <text x={dx + 23} y={253} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)" style={{ fontFamily: 'var(--sans)' }}>
                {i + 1}
              </text>
            </g>
          );
        })}
        <StickFigure variant="narrator" x={320} y={300} scale={1.15} label="Narrator (me)" face="worry" pose="up" delay={0.55} />
        <SpeechBubble x={304} y={118} w={200} lines={['Ten disasters,', 'one tired AI.']} accent="#64748b" />
      </>
    ),
  },
];
