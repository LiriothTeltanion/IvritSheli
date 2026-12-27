// Module: atelier greetings
// Purpose: Draw the first words a learner meets as close, warm portraits instead of small distant figures.

import type { ReactNode } from 'react';
import type { IllustrationProps } from './catalog';
import { PersonHead } from '../PersonHead';
import { SceneLayer, SemanticBus, SemanticPerson, SpeechBubble, type SemanticPersonPose } from '../SemanticScenePrimitives';
import { Field, paint } from './paint';
import './greetings.css';

type Shirt = 'teal' | 'coral' | 'gold' | 'blue';
type Studio = ReturnType<typeof paint>;

/** Waist-up framing: the hips fall below the card, so faces and hands stay readable at thumbnail size. */
const PORTRAIT_SCALE = 2.05;

function Portrait({ x, y = 107, shirt, pose, facing = 'right', scale = PORTRAIT_SCALE }: {
  x: number;
  y?: number;
  shirt: Shirt;
  pose: SemanticPersonPose;
  facing?: 'left' | 'right';
  scale?: number;
}) {
  return <SemanticPerson x={x} y={y} shirt={shirt} pose={pose} facing={facing} scale={scale} />;
}

function Stage({ sceneId, hintStage, room, wash = 0.42, glow = 0.62, focus = 1.7, meaning, anchor }: IllustrationProps & {
  room: string;
  wash?: number;
  glow?: number;
  focus?: number;
  meaning: ReactNode;
  anchor: ReactNode;
}) {
  const { url, linear, radial } = paint(sceneId);
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} room={room} wash={wash} glow={glow} focus={focus} />
      <defs>
        {linear('ribbon', 'ffb08a f2664a b8323a', 0.3, 1)}
        {linear('parcel', 'fff0b8 f8c45c d98a2e', 0.9, 0.7)}
        {linear('parcelSide', 'd9892f a75a26 6f3326', 0.4, 1)}
        {linear('water', 'd9fbff:0:.92 7fd3ea:.5:.86 2f86b4:1:.92', 0.3, 1)}
        {linear('glass', 'ffffff:0:.72 dff6ff:.4:.24 ffffff:1:.6')}
        {linear('paperCard', 'fffdf3 f6e8cd dcc199', 0.35, 1)}
        {linear('leaf', '8fe0a2 2f9e6b 0f5c4b', 0.5, 1)}
        {linear('rose', 'ffae93 e2553f 9b2536', 0.5, 1)}
        {linear('tabletop', 'f0b878 b56d3c 6b3529', 0.06, 1)}
        {radial('halo', 'fff3c4:0:.95 ffcf7a:.45:.42 ffb35c:1:0')}
        {linear('linen', 'ffffff eee6f5 b9b3d6', 0.4, 1)}
        {linear('quilt', '6fc7cf 2d7f98 173f63', 0.7, 0.8)}
        {linear('night', '16264f 2c4682 6a78b4', 0.1, 1)}
        {radial('moon', 'fffef0 ffeeb0 f3c765', 0.36, 0.32, 0.75)}
        {linear('timber', 'cf8d55 8a4c30 47242a', 0.8, 0.5)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <g clipPath={url('land')}>{meaning}</g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g clipPath={url('land')}>{anchor}</g>
      </SceneLayer>
    </>
  );
}

function Tabletop({ url }: Studio) {
  return (
    <>
      <path d="M0 152Q120 145 240 152V180H0Z" fill={url('tabletop')} stroke="#5d2f28" strokeWidth=".9" />
      <path d="M4 155Q120 148 236 155" fill="none" stroke="#ffe0ab" strokeWidth="1.1" opacity=".75" />
    </>
  );
}

/** Origin is the middle of the base, so the parcel rests on the open hand. */
function Parcel({ studio: { url }, x, y }: { studio: Studio; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="atelier-greeting-offer">
        <path d="M-20-26L13-30L21-24V-2L13 2L-20 0Z" fill={url('parcelSide')} stroke="#7a3f22" strokeWidth=".9" />
        <path d="M-20-26L13-29V2L-20 0Z" fill={url('parcel')} />
        <path d="M-23-33L15-37L24-30V-23L15-25L-23-22Z" fill={url('parcelSide')} stroke="#7a3f22" strokeWidth=".9" />
        <path d="M-23-33L15-36V-25L-23-22Z" fill={url('parcel')} />
        <path d="M-8-34L0-35V1L-8 .5Z" fill={url('ribbon')} />
        <path d="M-4-35C-20-39-23-52-13-53C-5-53-2-43-4-35C-2-45 4-55 12-52C20-48 11-38-4-35Z" fill={url('ribbon')} stroke="#92293a" strokeWidth=".9" />
        <path d="M-15-48Q-9-47-6-39M10-48Q3-45-1-38" fill="none" stroke="#ffd9bd" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="-4" cy="-36" r="3.4" fill="#d9473f" stroke="#92293a" strokeWidth=".7" />
        <path d="M-18-20V-4" stroke="#fff6d4" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
      </g>
    </g>
  );
}

function Heart({ studio: { url }, x, y }: { studio: Studio; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="25" fill={url('halo')} opacity=".85" />
      <g className="atelier-greeting-heart">
        <path d="M0 12C-19-1-15-14-7-14C-3-14-1-11 0-8C1-11 3-14 7-14C15-14 19-1 0 12Z" fill={url('rose')} stroke="#fff1dc" strokeWidth="1.8" />
        <path d="M-9-7Q-8-11-5-10.5" fill="none" stroke="#ffe3d3" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    </g>
  );
}

function WaterGlass({ studio: { url }, x, y }: { studio: Studio; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="-20" r="33" fill={url('halo')} opacity=".5" />
      <g className="atelier-greeting-offer">
        <path d="M-14-30H14L10 0Q0 3-10 0Z" fill={url('water')} />
        <path d="M-16-42H16L10.5 1Q0 4-10.5 1Z" fill={url('glass')} stroke="#f2fdff" strokeWidth="1.5" />
        <ellipse cy="-30" rx="14.3" ry="2.8" fill="#e6fbff" stroke="#8fd8ea" strokeWidth=".7" />
        <ellipse cy="-42" rx="16" ry="3" fill="#ffffff" fillOpacity=".3" stroke="#f5feff" strokeWidth="1.2" />
        <path d="M-10-35L-7-6" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" opacity=".85" />
        <path d="M8-20L6-7" stroke="#d2f6ff" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
      </g>
    </g>
  );
}

function Bubble({ studio: { url }, place, children }: { studio: Studio; place: string; children: ReactNode }) {
  return (
    <g transform={place}>
      <circle r="58" fill={url('halo')} opacity=".6" />
      <g className="atelier-greeting-answer">
        <path
          d="M-34-41H34Q48-41 48-27V21Q48 35 34 35H-14L-41 52L-32 35H-34Q-48 35-48 21V-27Q-48-41-34-41Z"
          transform="translate(2 4)" fill="#241428" opacity=".34"
        />
        <path
          d="M-34-41H34Q48-41 48-27V21Q48 35 34 35H-14L-41 52L-32 35H-34Q-48 35-48 21V-27Q-48-41-34-41Z"
          fill={url('paperCard')} stroke="#8f6a48" strokeWidth="1.3"
        />
        <path d="M-41-25Q-40-35-30-35H26" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity=".9" />
        {children}
      </g>
    </g>
  );
}

/** The answer sits inside the speaker's bubble: a shape first, a color second. */
function AnswerCard({ studio, tone, mark }: { studio: Studio; tone: 'leaf' | 'rose'; mark: string }) {
  return (
    <Bubble studio={studio} place="translate(169 67)">
      <g transform="translate(0 -3) scale(1.7)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={mark} stroke="#3a1a22" strokeWidth="11.4" opacity=".9" />
        <path d={mark} stroke={studio.url(tone)} strokeWidth="9" />
      </g>
    </Bubble>
  );
}

export function Thanks(props: IllustrationProps) {
  const studio = paint(props.sceneId);
  return (
    <Stage
      {...props} room="scene-neighborhood"
      meaning={<>
        <Portrait x={61} shirt="blue" pose="reach" />
        <Portrait x={186} shirt="coral" pose="hold" facing="left" />
        <Parcel studio={studio} x={124} y={99} />
      </>}
      anchor={<Heart studio={studio} x={186} y={128} />}
    />
  );
}

export function Please(props: IllustrationProps) {
  const studio = paint(props.sceneId);
  return (
    <Stage
      {...props} room="scene-please"
      meaning={<>
        <Portrait x={55} shirt="gold" pose="request" />
        <Portrait x={183} shirt="teal" pose="reach" facing="left" />
        <Tabletop {...studio} />
      </>}
      anchor={<WaterGlass studio={studio} x={121} y={99} />}
    />
  );
}

export function Yes(props: IllustrationProps) {
  return (
    <Stage
      {...props} room="scene-garden" wash={0.16} glow={0.8}
      meaning={<Portrait x={62} y={112} shirt="coral" pose="answer" scale={2.35} />}
      anchor={<AnswerCard studio={paint(props.sceneId)} tone="leaf" mark="M-14 0L-4 10L15-11" />}
    />
  );
}

export function No(props: IllustrationProps) {
  return (
    <Stage
      {...props} room="scene-street" wash={0.16} glow={0.8}
      meaning={<Portrait x={66} y={112} shirt="teal" pose="neutral" scale={2.35} />}
      anchor={<AnswerCard studio={paint(props.sceneId)} tone="rose" mark="M-11-11L11 11M11-11L-11 11" />}
    />
  );
}

export function GoodNight(props: IllustrationProps) {
  const { url } = paint(props.sceneId);
  return (
    <Stage
      {...props} room="scene-good-night" wash={0.86} glow={0.16} focus={2.2}
      meaning={<>
        <path d="M7 66Q9 52 24 52H37Q50 54 50 70V180H7Z" fill={url('timber')} stroke="#33191f" strokeWidth="1.2" />
        <path d="M15 72Q16 61 27 61H34" fill="none" stroke="#f0b47a" strokeWidth="1.7" strokeLinecap="round" opacity=".75" />
        <path d="M34 128H233V180H34Z" fill={url('linen')} />
        <path d="M38 98Q34 90 46 90Q76 84 107 91Q117 93 113 102Q109 118 116 134Q80 143 42 135Q46 116 38 98Z" fill={url('linen')} stroke="#8a86b2" strokeWidth="1" />
        <path d="M48 97Q75 91 104 97" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        <g className="atelier-greeting-sleeper">
          <g transform="translate(84 104) rotate(-76) scale(2.1) translate(0 25)">
            <PersonHead shirt="coral" expression="sleep" />
          </g>
          <path d="M104 126Q126 101 160 105Q206 99 240 112V180H92Q98 154 104 126Z" fill={url('quilt')} stroke="#12324f" strokeWidth="1.1" />
          <path d="M104 126Q126 101 146 103Q128 116 118 138Q110 142 100 141Z" fill={url('linen')} stroke="#8a86b2" strokeWidth=".9" />
          <path d="M150 111Q136 138 137 173M184 108Q174 138 176 173M216 109Q211 138 213 173M113 151Q170 138 238 145" fill="none" stroke="#b9ecec" strokeWidth="1.3" opacity=".5" />
        </g>
      </>}
      anchor={<>
        <rect x="131" y="17" width="84" height="74" rx="5" fill={url('timber')} stroke="#33191f" strokeWidth="1.2" />
        <rect x="137" y="23" width="72" height="62" rx="2" fill={url('night')} />
        <g className="atelier-greeting-moon">
          <circle cx="180" cy="49" r="31" fill={url('halo')} opacity=".62" />
          <path d="M187 30A20 20 0 1 0 198 60A16.5 16.5 0 1 1 187 30Z" fill={url('moon')} />
        </g>
        <g fill="#fff8d8">
          {([[147, 33, 1.5], [155, 72, 1.2], [149, 53, 1], [199, 36, 1.3], [203, 72, 1.5], [166, 29, 1]] as const).map(([cx, cy, r]) => (
            <circle key={cx} cx={cx} cy={cy} r={r} />
          ))}
        </g>
        <path d="M173 23V85M137 54H209" stroke="#5a2f2a" strokeWidth="2.6" opacity=".9" />
        <path d="M127 91H219V97H127Z" fill={url('timber')} stroke="#33191f" strokeWidth=".9" />
      </>}
    />
  );
}

export function Goodbye(props: IllustrationProps) {
  const { url } = paint(props.sceneId);
  return (
    <Stage
      {...props} room="scene-bus-stop" wash={0.34} focus={1.2}
      meaning={<>
        <ellipse cx="194" cy="158" rx="58" ry="7" fill={url('grounded')} opacity=".6" />
        <g transform="translate(126 82) scale(1.32)"><SemanticBus x={0} y={0} departing /></g>
        <ellipse cx="124" cy="169" rx="20" ry="4" fill={url('grounded')} opacity=".7" />
        <g className="atelier-greeting-step"><Portrait x={122} y={108} shirt="teal" pose="walk" scale={1.1} /></g>
      </>}
      anchor={<Portrait x={52} y={112} shirt="coral" pose="wave" scale={2.1} />}
    />
  );
}

export function ExcuseMe(props: IllustrationProps) {
  return (
    <Stage
      {...props} room="scene-excuse-me" wash={0.3} glow={0.5} focus={1.1}
      meaning={<>
        <Portrait x={187} shirt="gold" pose="neutral" facing="left" />
        {/* Rail and straps are drawn, not painted: they keep this a bus when the room is hidden in forced colors. */}
        <path d="M0 13H240" stroke="#5d7f92" strokeWidth="6" />
        <path d="M0 11.5H240" stroke="#eaf8ff" strokeWidth="1.8" />
        {[24, 88, 158, 220].map((x) => (
          <g key={x} fill="none">
            <path d={`M${x} 13V27`} stroke="#d9a441" strokeWidth="4" />
            <path d={`M${x} 27L${x - 7} 39H${x + 7}Z`} stroke="#eaf8ff" strokeWidth="3" strokeLinejoin="round" />
          </g>
        ))}
        <path d="M123 0V180" stroke="#5d7f92" strokeWidth="8" />
        <path d="M121 0V180" stroke="#eaf8ff" strokeWidth="2.4" />
        <Portrait x={57} shirt="teal" pose="ask" />
      </>}
      anchor={(
        <Bubble studio={paint(props.sceneId)} place="translate(122 46) scale(.68)">
          <circle cx="-29" cy="-3" r="7" fill="#16707a" />
          <path d="M-14-3H28M13-18L29-3L13 12" fill="none" stroke="#16707a" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </Bubble>
      )}
    />
  );
}

export function HowAreThings(props: IllustrationProps) {
  const { url } = paint(props.sceneId);
  return (
    <Stage
      {...props} room="scene-park" wash={0.18} glow={0.8}
      meaning={<>
        <path d="M14 104H226V118H14ZM14 126H226V140H14Z" fill={url('timber')} stroke="#33191f" strokeWidth="1.2" />
        <path d="M18 107H222M18 129H222" stroke="#f3bd84" strokeWidth="1.3" opacity=".7" />
        <Portrait x={57} shirt="coral" pose="ask" />
        <Portrait x={184} shirt="teal" pose="listen" facing="left" />
      </>}
      anchor={<g>
        <circle cx="121" cy="40" r="42" fill={url('halo')} opacity=".5" />
        <g className="atelier-greeting-answer">
          <g transform="translate(96 14) scale(1.05)"><SpeechBubble x={0} y={0} question /></g>
        </g>
      </g>}
    />
  );
}

export function NiceToMeetYou(props: IllustrationProps) {
  const { url } = paint(props.sceneId);
  return (
    <Stage
      {...props} room="scene-street" wash={0.18} glow={0.85}
      meaning={<>
        <circle cx="120" cy="103" r="34" fill={url('halo')} opacity=".75" />
        <g className="atelier-greeting-shake"><Portrait x={59} shirt="coral" pose="reach" /></g>
      </>}
      anchor={<g className="atelier-greeting-shake"><Portrait x={181} shirt="blue" pose="reach" facing="left" /></g>}
    />
  );
}

export function GoodEvening(props: IllustrationProps) {
  const { url, linear } = paint(props.sceneId);
  const towers = [[7, 92, 26], [35, 78, 22], [59, 98, 30], [91, 84, 20], [150, 90, 24], [176, 74, 24], [202, 94, 31]] as const;
  return (
    <Stage
      {...props} room="scene-evening" wash={0.2} glow={0.3} focus={2.4}
      meaning={<>
        <defs>
          {linear('eveningSky', '3b2f6b b1567c ff9d5c ffd88a', 0.04, 1)}
          {linear('eveningTown', '4a3560 2a2244 171a33', 0.1, 1)}
        </defs>
        <rect x="0" y="0" width="240" height="132" fill={url('eveningSky')} />
        <circle cx="120" cy="104" r="62" fill={url('halo')} opacity=".95" />
        <g className="atelier-greeting-moon"><circle cx="120" cy="104" r="25" fill="#ffe9ad" stroke="#ffc262" strokeWidth="1.6" /></g>
        {towers.map(([x, top, width]) => (
          <g key={x}>
            <path d={`M${x} 134V${top}H${x + width}V134Z`} fill={url('eveningTown')} />
            <path d={`M${x + 5} ${top + 8}h5v6h-5Zm${width - 14} 0h5v6h-5ZM${x + 5} ${top + 22}h5v6h-5Z`} fill="#ffd883" />
          </g>
        ))}
        <path d="M0 131H240V180H0Z" fill="#241c3a" />
      </>}
      anchor={<>
        <Portrait x={48} y={122} shirt="gold" pose="wave" scale={1.75} />
        <Portrait x={192} y={122} shirt="blue" pose="wave" facing="left" scale={1.75} />
        <path d="M0 160H240V180H0Z" fill={url('timber')} />
        <path d="M0 161.5H240" stroke="#ffcf97" strokeWidth="1.6" opacity=".8" />
      </>}
    />
  );
}
