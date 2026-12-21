import type { ReactNode } from 'react';
import { SceneLayer } from '../SemanticScenePrimitives';
import { Field, paint, rand } from './paint';
import type { IllustrationProps } from './catalog';

// Each landscape is clipped to the painted paper. The atmospheric foreground
// is kept distinct from the contextual backdrop for the staged vocabulary hint.
function Landscape({
  scene,
  room,
  sky,
  children,
  accent,
}: {
  scene: IllustrationProps;
  room: string;
  sky: string;
  children: ReactNode;
  accent: ReactNode;
}) {
  const { sceneId: id, hintStage } = scene;
  const { url: u, linear: l, radial: r } = paint(id);
  return (
    <>
      <Field {...scene} room={'scene-' + room} wash={0.42} glow={0.55} focus={1.4} />
      <defs>
        {l('sky', sky, 0.04, 1)}
        {l('ridge', '6a9393 27576a 173849 101d33', 0.26, 0.94)}
        {l('forest', 'b8c551 6a994e 205349 12313d', 0.4, 0.89)}
        {l('grass', 'ffee94 cdc85c 82a841 3f6943', 0.24, 0.91)}
        {l('trail', 'fff3be f2ac6e 94533e 532e32', 0.3, 0.81)}
        {l('stone', 'bfcdbd 78959a 324558 192238', 0.45, 0.8)}
        {l('bark', 'ffc77c a35936 69372f 402933 1d2031', 0.95, 0.08)}
        {l('cloud', 'fffce4 f4ddd7 979ebe 4f6188 36436c', 0.13, 0.99)}
        {r('landGlow', 'fff8cb:0:1 ffd986:.26:.73 ffb770:.55:.26 ff7347:1:0')}
        {r('beam', 'fffef1:0:.65 fff2af:.46:.16 ffde85:1:0')}
        {l('water', 'd3ffdf 67d0d1 278cb4 185782 153456', 0.12, 0.92)}
        {l('olive', 'fffbb9 c2cb6a 519469 1f5350 132d40', 0.31, 1)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <g clipPath={u('land')}>
          <rect width="240" height="180" fill={u('sky')} opacity=".68" />
          {children}
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g clipPath={u('land')}>{accent}</g>
      </SceneLayer>
    </>
  );
}

function Light({ id, x, y, size }: { id: string; x: number; y: number; size: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <g className="atelier-daylight">
        <circle r={size * 4.5} fill={paint(id).url('landGlow')} />
        <circle r={size} fill="#fff5b6" />
        <circle r={size * 0.86} fill="#fff9df" />
      </g>
    </g>
  );
}

function Swifts({ x, y }: { x: number; y: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <g className="atelier-swifts" fill="#283546">
        <path d="M0 0Q7-2 11 4Q14-2 23-2Q16 0 11 8Q7 2 0 0 M-17 11Q-10 10-8 14Q-6 10 1 10Q-5 12-8 17Q-11 13-17 11 M28 9Q33 9 35 12Q38 8 43 9Q38 11 35 15Z" />
      </g>
    </g>
  );
}

function Pines({
  x,
  y,
  height = 40,
  count = 9,
  step = 22,
  ink = '#214947',
}: {
  x: number;
  y: number;
  height?: number;
  count?: number;
  step?: number;
  ink?: string;
}) {
  const t = rand(93 + Math.round(x));
  return (
    <g fill={ink}>
      {Array.from({ length: count }, (_, i) => {
        const h = height * (0.5 + t() * 0.59);
        return (
          <g
            key={i}
            transform={'translate(' + (x + i * step) + ' ' + (y + t() * 10) + ') scale(' + h / 80 + ')'}
          >
            <path d="M-2 0L-1-14L-20-10L-10-21L-21-19L-9-36L-17-31L-7-50L-13-46L0-80L13-46L7-50L18-30L10-35L22-18L10-22L20-10L2-14L2 0Z" />
            <path
              d="M-12-46L0-80L-4-56L1-57L-11-39L-4-41L-18-20L-7-35L-16-30L-6-49Z"
              fill="#ffdf81"
              opacity=".24"
            />
          </g>
        );
      })}
    </g>
  );
}

// A wind-shaped olive canopy. Small groups of individual leaves sit in the
// light-facing half, with darker contiguous masses underneath for legibility.
function Olive({ id }: { id: string }) {
  const { url: u } = paint(id);
  const t = rand(278);
  return (
    <>
      <path
        d="M-38 0Q-11-4-12-25C-9-52-42-51-49-86L-43-86Q-34-58-18-62L-19-83L-12-82Q-12-54 2-55Q18-63 8-99L14-99L20-70Q30-72 41-85L45-80Q33-56 20-57C-12-36 35-21 11-9Q24-5 35 0H13L3-3Z"
        fill={u('bark')}
        stroke="#55312c"
        strokeWidth="1.2"
      />
      <path
        d="M-19-6C11-23-28-42 10-57M-9-16Q-3-25-9-44Q-14-54-25-59M14-31Q5-46 14-50M-5-2Q10-18 5-27"
        stroke="#e6aa68"
        strokeWidth="2"
        fill="none"
        opacity=".68"
      />
      <g className="atelier-olive-crown">
        {(
          [
            [-42, -67, 27],
            [-17, -76, 29],
            [36, -67, 26],
            [11, -79, 27],
            [-53, -87, 24],
            [52, -85, 21],
            [-24, -103, 24],
            [24, -101, 27],
            [4, -100, 31],
          ] as const
        ).map(([x, y, scale], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + scale / 25 + ')'}>
            <path
              d="M-25 12Q-36 2-22-10Q-22-20-9-20Q2-30 13-20Q21-21 24-8Q37 4 25 15Q14 26 4 19Q-18 27-25 12"
              fill={u('olive')}
            />
            {Array.from({ length: 19 }, (_, j) => (
              <path
                key={j}
                d="M0 0Q-3-6 1-11Q5-5 0 0"
                transform={
                  'translate(' +
                  (t() * 46 - 24) +
                  ' ' +
                  (t() * 27 - 11) +
                  ') rotate(' +
                  (t() * 170 - 100) +
                  ')'
                }
                fill={['#f7d879', '#b5d373', '#23624e', '#5f955b', '#fffdb2'][j % 5]}
                opacity={0.24 + t() * 0.55}
              />
            ))}
          </g>
        ))}
      </g>
    </>
  );
}

function Wildflowers({
  x,
  y,
  count = 8,
  step = 15,
}: {
  x: number;
  y: number;
  count?: number;
  step?: number;
}) {
  const t = rand(Math.round(x) + 421);
  return (
    <g className="atelier-wilds">
      {Array.from({ length: count }, (_, i) => (
        <g
          key={i}
          transform={
            'translate(' +
            (x + i * step) +
            ' ' +
            (y + t() * 13) +
            ') rotate(' +
            (t() * 56 - 25) +
            ') scale(' +
            (0.5 + t() * 0.61) +
            ')'
          }
        >
          <path
            d="M0 14Q5-9-2-20M2 0L-6-8Q1-7 2 0M2 7L10-3Q10 4 2 7"
            fill="#598050"
            stroke="#435932"
            strokeWidth=".9"
          />
          <path
            d="M-1-18Q-11-19-8-24Q-6-28-3-25Q0-32 3-25Q8-26 7-22Q6-16-1-18"
            fill={i % 3 === 0 ? '#f04228' : i % 3 === 1 ? '#ffdf69' : '#fff5d3'}
          />
          <circle cx="0" cy="-22" r="1.8" fill="#7c4021" />
        </g>
      ))}
    </g>
  );
}

export function Tree(p: IllustrationProps) {
  const { url: u } = paint(p.sceneId);
  return (
    <Landscape
      scene={p}
      room="tree"
      sky="479eb6 ffd28a ffd394 457551"
      accent={
        <>
          <Wildflowers x={11} y={163} count={5} />
          <Wildflowers x={172} y={167} count={5} />
          <g className="atelier-olive-fall">
            <ellipse cx="167" cy="84" rx="4" ry="6" fill="#332445" />
            <path d="M166 80Q167 71 180 73Q175 80 166 80Z" fill="#d7db6c" />
          </g>
        </>
      }
    >
      <Light id={p.sceneId} x={44} y={69} size={18} />
      <path d="M0 106Q67 69 113 118Q179 67 240 96V180H0Z" fill={u('forest')} />
      <path d="M0 126Q93 115 142 126Q188 137 240 111V178H0Z" fill={u('grass')} />
      <ellipse cx="128" cy="152" rx="86" ry="15" fill={u('grounded')} opacity=".7" />
      <g transform="translate(121 152)">
        <Olive id={p.sceneId} />
      </g>
    </Landscape>
  );
}

export function Desert(p: IllustrationProps) {
  const { url: u, linear: l } = paint(p.sceneId);
  const t = rand(465);
  return (
    <Landscape
      scene={p}
      room="desert"
      sky="443c71 d3654c f8b060 c44e25"
      accent={
        <>
          <g className="atelier-sand-drift" fill="#fff39d">
            {Array.from({ length: 54 }, (_, i) => (
              <ellipse
                key={i}
                cx={44 + t() * 146}
                cy={104 + 18 * Math.sin(i) + t() * 11}
                rx={0.2 + t() * 2.3}
                ry={0.55 * t()}
              />
            ))}
          </g>
          <g className="atelier-sand-track" fill="#702831">
            {Array.from({ length: 11 }, (_, i) => (
              <ellipse
                key={i}
                cx={112 + 2.2 * i + Math.sin(i * 0.55) * 9 + 4 * (i % 2)}
                cy={120 + 1.8 * i + i * i * 0.29}
                rx={0.72 + i * 0.21}
                ry={0.45 + i * 0.1}
                transform={
                  'rotate(' +
                  (i % 2 === 0 ? 13 : -12) +
                  ' ' +
                  (112 + 2.2 * i) +
                  ' ' +
                  (120 + 1.8 * i + i * i * 0.29) +
                  ')'
                }
              />
            ))}
          </g>
        </>
      }
    >
      <defs>
        {l('dune', 'fff0a8 ffac4f e55928 a0362a', 0.31, 0.97)}
        {l('shadeHill', 'bf4d31 8b2d2b 481d33 211e33', 0.8, 0.57)}
      </defs>
      <Light id={p.sceneId} x={79} y={57} size={27} />
      <path
        d="M0 88L44 70L59 71L71 82L116 74L124 67L140 66L145 58L164 58L179 72L203 72L240 55V140H0Z"
        fill="#964354"
        opacity=".68"
      />
      <path d="M0 88Q62 73 103 95Q173 71 240 81V179H0Z" fill={u('dune')} />
      <path d="M0 111Q51 87 110 96Q168 104 193 82L240 87V180H0Z" fill={u('shadeHill')} />
      <g className="atelier-dune">
        <path
          d="M-10 164Q55 129 111 100Q164 72 193 85Q135 93 137 116Q132 133 204 166L186 180H0Z"
          fill={u('dune')}
        />
        <path d="M193 85Q157 81 118 100Q54 141 0 160" fill="none" stroke="#ffda83" strokeWidth="1.8" />
        <path d="M0 134Q30 105 74 108Q95 110 110 100Q48 107 64 123L23 169H0Z" fill={u('dune')} />
        <path d="M10 145Q48 113 63 117Q64 137 126 149L169 185H0Z" fill={u('shadeHill')} />
        <path d="M240 98Q205 101 155 131Q141 147 89 171H246Z" fill={u('dune')} />
        <path d="M240 120Q178 140 182 155Q173 166 120 176H240Z" fill={u('shadeHill')} />
        <g className="atelier-art-fine" stroke="#ffbc64" fill="none" strokeWidth=".53" opacity=".48">
          {Array.from({ length: 19 }, (_, i) => (
            <path key={i} d={'M' + (4 + i * 2) + ' ' + (160 + i * 0.9) + 'q26 -20 57 -15'} />
          ))}
        </g>
      </g>
      <Swifts x={97} y={34} />
    </Landscape>
  );
}

export function Mountain(p: IllustrationProps) {
  const { url: u, linear: l } = paint(p.sceneId);
  return (
    <Landscape
      scene={p}
      room="mountain"
      sky="39527c 8bb7c2 ffd6ae f7c18a"
      accent={
        <>
          <Pines x={7} y={169} height={73} count={4} step={15} ink="#0a2837" />
          <Pines x={185} y={173} height={50} count={5} step={12} ink="#122532" />
          <g className="atelier-summit-flag">
            <path d="M139 43L139 21" stroke="#5a3445" strokeWidth="1.6" />
            <path d="M140 21Q151 20 159 26L140 31Z" fill="#f45629" stroke="#fda365" strokeWidth=".7" />
          </g>
        </>
      }
    >
      <defs>{l('granite', 'ffe4b7 e69566 965763 364368 163854', 0.44, 0.85)}</defs>
      <Light id={p.sceneId} x={66} y={73} size={24} />
      <path d="M0 104L41 58L67 95L115 71L180 91L208 59L240 95V156H0" fill="#635979" opacity=".68" />
      <g className="atelier-crag">
        <path
          d="M-5 137L45 92L66 88L89 69L104 72L135 34L165 68L178 70L208 102L241 118V166H0"
          fill={u('granite')}
        />
        <path
          d="M135 34L165 68L178 70L208 102L241 118V156H150L114 120L137 111L130 88L144 96L122 66Z"
          fill={u('ridge')}
        />
        <path
          d="M91 89L135 34L154 58L139 51L146 68L126 56L113 72L116 61ZM90 70L74 86L96 77L92 89L110 73Z"
          fill="#ffebcf"
        />
        <path
          d="M47 115L93 87L82 103L110 83L91 113L120 94L100 129ZM148 65L170 78L153 72L184 99L164 98L178 109L159 103Z"
          fill="#f5a776"
          opacity=".65"
        />
      </g>
      <path d="M0 118Q79 99 130 116L155 101L171 107L240 97V180H0Z" fill={u('forest')} />
      <Pines x={37} y={129} height={23} count={13} step={15} />
      <path d="M-6 144Q49 125 91 137Q160 106 245 132V180H-6" fill={u('grass')} />
      <path
        d="M116 180Q163 162 109 155Q64 144 132 133Q171 124 121 111L99 103L128 106Q186 126 139 135Q94 145 135 149Q184 159 145 180Z"
        fill={u('trail')}
      />
      <path
        className="atelier-trail"
        d="M126 176Q167 160 116 151Q78 145 136 134Q174 123 116 106"
        fill="none"
        stroke="#fff9a3"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Swifts x={55} y={35} />
    </Landscape>
  );
}

function Stones({ id, bank }: { id: string; bank: number }) {
  const { url: u } = paint(id);
  const t = rand(992 + bank);
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const x = bank < 0 ? 21 + i * 6 : 208 - i * 5;
        return (
          <g
            key={i}
            transform={
              'translate(' + (x + t() * 18) + ' ' + (104 + i * 8) + ') scale(' + (0.42 + i * 0.082) + ')'
            }
          >
            <path d="M-18 3Q-18-12-1-15L10-13L19-5L17 3Q4 10-18 3" fill={u('stone')} stroke="#173040" />
            <path d="M-17-3L-8-13L4-15L10-11L-3-9L-7-2Z" fill="#abc0a0" />
            <path d="M-19 3Q-2 8 24 4Q13 12-19 3Z" fill="#d4fff1" />
          </g>
        );
      })}
    </g>
  );
}

export function Stream(p: IllustrationProps) {
  const { url: u } = paint(p.sceneId);
  const t = rand(1324);
  return (
    <Landscape
      scene={p}
      room="stream"
      sky="518797 bde6d8 97c687 285449"
      accent={
        <>
          <Stones id={p.sceneId} bank={-1} />
          <Stones id={p.sceneId} bank={1} />
          <Wildflowers x={10} y={162} count={4} />
          <Wildflowers x={195} y={163} count={3} />
          <g className="atelier-fish-leap">
            <path
              d="M106 129Q114 112 138 114Q126 134 108 133L98 143L100 131L94 125Z"
              fill="#ff8242"
              stroke="#973725"
              strokeWidth="1.2"
            />
            <path d="M107 131Q120 129 133 118Q129 131 107 131" fill="#ffdda1" />
            <circle cx="131" cy="118" r="1.5" fill="#152641" />
          </g>
          <g className="atelier-current-splash" fill="#e3fffc">
            <path d="M100 140Q85 122 92 119Q96 119 100 140 M106 134Q101 109 107 113Q112 111 106 134 M112 135Q124 109 128 115Q129 117 112 135" />
            <circle cx="97" cy="106" r="2.3" />
            <circle cx="133" cy="103" r="1.8" />
          </g>
        </>
      }
    >
      <Light id={p.sceneId} x={138} y={54} size={20} />
      <path d="M0 29Q54 38 118 79Q200 37 240 43V118H0Z" fill={u('forest')} />
      <Pines x={0} y={84} height={86} count={9} step={11} />
      <Pines x={150} y={92} height={91} count={11} step={9} />
      <path d="M0 79L102 87L121 84L155 95L240 76V184H0Z" fill={u('grass')} />
      <path
        d="M95 85Q157 80 167 96Q174 106 134 109C67 112 225 107 230 154L237 180H2Q-13 130 63 117Q92 111 124 101Q160 89 95 85"
        fill={u('water')}
        stroke="#efffb2"
        strokeWidth="1.2"
      />
      <path
        d="M16 166Q53 130 124 119Q89 132 81 145L109 138L82 161Z M172 110Q204 142 149 171L231 175L205 133Z"
        fill="#105c7e"
        opacity=".48"
      />
      <path d="M100 87Q155 86 148 93Q161 87 100 87M58 120Q105 112 134 100Q111 115 58 120" fill="#fff1ae" />
      <g className="atelier-running-water" fill="#cdfcf3">
        {Array.from({ length: 88 }, (_, i) => {
          const y = t(),
            x = (t() - 0.5) * (57 + 100 * y);
          return (
            <ellipse
              key={i}
              cx={110 + x}
              cy={116 + 53 * y}
              rx={0.4 + t() * 6}
              ry={0.34 + t() * 0.65}
              opacity={0.22 + t() * 0.63}
            />
          );
        })}
      </g>
      <g className="atelier-current" fill="none" stroke="#b9ffed" strokeWidth="1.5" strokeLinecap="round">
        <path d="M120 86Q205 94 114 107Q82 109 109 118Q179 133 85 168" />
        <path d="M161 107Q217 140 119 171" />
      </g>
    </Landscape>
  );
}

export function Forest(p: IllustrationProps) {
  const { url: u } = paint(p.sceneId);
  const t = rand(989);
  return (
    <Landscape
      scene={p}
      room="forest"
      sky="12324a 7e9972 d8c282 2a503d"
      accent={
        <>
          <g className="atelier-fireflies" fill="#fffbd0">
            {Array.from({ length: 19 }, (_, i) => (
              <g key={i} transform={'translate(' + (20 + t() * 198) + ' ' + (70 + t() * 92) + ')'}>
                <circle r="8" fill={u('landGlow')} />
                <circle r={0.63 + t()} />
              </g>
            ))}
          </g>
          <Wildflowers x={9} y={172} count={5} />
          <Wildflowers x={175} y={170} count={6} />
        </>
      }
    >
      <Light id={p.sceneId} x={152} y={63} size={18} />
      <Pines x={13} y={119} height={102} count={23} step={10} ink="#527860" />
      <path d="M0 83L120 123L240 78V180H0" fill={u('forest')} />
      <path
        d="M139 101Q94 113 127 120C197 140 85 128 76 176L164 178Q111 165 159 147Q189 132 134 120Q106 113 139 101Z"
        fill={u('trail')}
      />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(243 -5) scale(-1 1)' : ''}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g
              key={i}
              transform={
                'translate(' + (95 - i * 16) + ' ' + (103 + i * 11) + ') scale(' + (0.48 + i * 0.16) + ')'
              }
            >
              <path
                d="M-19 1Q-6-1-9-33L-12-79L-5-141L6-140L2-90L24-105L3-81L6-44L15-56L6-39Q4-10 20 4L10 0L25 6L2 5L-5 12L-3 1Z"
                fill={i < 2 ? '#385650' : u('bark')}
              />
              <path
                d="M1-117L0-60L3-45L2-11L7-2"
                fill="none"
                stroke="#e2a668"
                strokeWidth="1.5"
                opacity=".68"
              />
              <g className="atelier-canopy">
                <path
                  d="M-48-81L-25-108Q-35-134-21-146L-38-167L48-169L40-127L55-105L36-108L48-91L31-97L37-81L5-90L-18-77L-13-92Z"
                  fill={i < 2 ? '#38584b' : '#103c3f'}
                />
              </g>
            </g>
          ))}
        </g>
      ))}
      <g className="atelier-sunbeams" opacity=".49">
        <path
          d="M164 18L175 25L71 152L21 162Z M187 10L189 22L116 127L102 131Z"
          fill="#ffe892"
          opacity=".44"
        />
        <ellipse cx="119" cy="100" rx="104" ry="30" transform="rotate(-45 119 100)" fill={u('beam')} />
      </g>
    </Landscape>
  );
}

function Village({ id }: { id: string }) {
  const { url: u } = paint(id);
  return (
    <g>
      {(
        [
          [-42, 4, 0.68],
          [-23, -3, 0.92],
          [-3, 2, 0.8],
          [16, 0, 1.2],
          [43, 4, 0.7],
        ] as const
      ).map(([x, y, s], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
          <path d="M-10-13L-2-24L8-14L8 0H-10Z" fill="#ffdaa3" />
          <path d="M-2-24H10L20-14H7Z" fill="#ad482a" />
          <path d="M7-14H20V0H7Z" fill={u('trail')} />
          <path d="M-10-13L-2-24L8-14" fill="none" stroke="#973226" strokeWidth="2" />
          <path d="M-5 0V-8H0V0M10-6V-10H14V-6Z" fill="#384153" />
        </g>
      ))}
    </g>
  );
}
export function FieldView(p: IllustrationProps) {
  const { url: u } = paint(p.sceneId);
  return (
    <Landscape
      scene={p}
      room="field"
      sky="398cb3 ffde95 f7de81 819753"
      accent={
        <>
          <Wildflowers x={7} y={165} count={16} />
          <Swifts x={101} y={34} />
        </>
      }
    >
      <Light id={p.sceneId} x={56} y={61} size={20} />
      <path d="M0 77Q29 54 81 74Q106 86 157 67Q201 49 240 74V131H0Z" fill="#538384" />
      <Pines x={101} y={94} step={9} height={38} count={16} ink="#376252" />
      <g transform="translate(157 97)">
        <Village id={p.sceneId} />
      </g>
      <path d="M0 97Q68 83 150 92Q207 101 240 88V180H0Z" fill={u('grass')} />
      <path d="M0 88Q83 87 240 120V146Q82 110 0 120Z" fill={u('forest')} />
      <path d="M240 107Q64 111 0 146V180H240" fill={u('grass')} />
      <g className="atelier-furrows" fill="none">
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d={'M' + (178 + i * 4) + ' 111 Q' + (21 + i * 15) + ' 132 ' + (-74 + i * 29) + ' 183'}
            stroke={i % 2 ? '#e6dc66' : '#365b36'}
            strokeWidth={i % 2 ? 5 : 3}
            opacity=".57"
          />
        ))}
      </g>
      <g transform="translate(62 91)">
        <path d="M-9 6L-6-24H6L11 6Z" fill="#fdefd7" />
        <path d="M-10-23L0-34L11-23Z" fill="#b54529" />
        <rect x="-3" y="-5" width="6" height="11" fill="#163844" />
        <g className="atelier-mill">
          {[0, 90, 180, 270].map((ang) => (
            <path
              key={ang}
              transform={'rotate(' + ang + ' 0 -18)'}
              d="M0-18L0-47L7-47L5-30L1-29Z"
              stroke="#683f2e"
              strokeWidth="1"
              fill="#fff0b2"
            />
          ))}
          <circle cy="-18" r="3.6" fill="#af4729" />
        </g>
      </g>
    </Landscape>
  );
}

function Cumulus({ id }: { id: string }) {
  const { url: u } = paint(id);
  return (
    <g>
      <path
        d="M-81 19Q-87-2-64-6Q-62-27-42-27C-32-70 26-70 33-34Q60-33 65-10Q92-4 81 21C64 43 25 25 5 33Q-5 37-31 33Q-76 45-81 19"
        fill={u('cloud')}
      />
      <path
        d="M-70 13Q-51-14-31-8Q-31-35-7-38Q-28-36-40-19Q-61-20-59-4Q-73-2-70 13M-25-40Q-2-68 25-39Q1-57-25-40"
        fill="#fff4de"
        opacity=".84"
      />
      <path
        d="M-74 23Q-66 5-42 16Q-25-10-4 8Q16-12 36 10Q59-1 69 11L79 14Q76 33 45 25L31 26Q4 37-21 28Q-65 41-74 23"
        fill="#314065"
        opacity=".47"
      />
    </g>
  );
}

export function Cloud(p: IllustrationProps) {
  const { url: u } = paint(p.sceneId);
  return (
    <Landscape
      scene={p}
      room="sky"
      sky="285882 68abcf eeb893 445974"
      accent={
        <g className="atelier-drips" fill="none" stroke="#c5edff" strokeLinecap="round" strokeWidth="2.4">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={'M' + (48 + i * 10) + ' ' + (105 + Math.sin(i * 5) * 7) + 'l-4 11'} />
          ))}
        </g>
      }
    >
      <Light id={p.sceneId} x={178} y={53} size={28} />
      <g transform="translate(46 65) scale(.58)">
        <g className="atelier-cloud-a">
          <Cumulus id={p.sceneId} />
        </g>
      </g>
      <g transform="translate(182 86) scale(.62)">
        <g className="atelier-cloud-b">
          <Cumulus id={p.sceneId} />
        </g>
      </g>
      <g transform="translate(111 82) scale(1.03)">
        <g className="atelier-cumulus">
          <Cumulus id={p.sceneId} />
        </g>
      </g>
      <path d="M0 135Q46 126 127 154Q194 116 240 129V180H0" fill={u('ridge')} />
      <Pines x={5} y={174} step={14} count={18} height={30} ink="#173c4c" />
    </Landscape>
  );
}

export function Wind(p: IllustrationProps) {
  const { url: u } = paint(p.sceneId);
  return (
    <Landscape
      scene={p}
      room="hills"
      sky="367499 71afc5 ffe7ad 628d78"
      accent={
        <>
          <g className="atelier-gust" fill="none" stroke="#fff8df" strokeWidth="2.4" strokeLinecap="round">
            <path d="M13 48Q67 27 135 55C209 89 223 26 189 31Q171 35 180 48" />
            <path d="M-2 76Q46 50 120 79C194 113 242 82 224 69" />
            <path d="M73 95Q155 127 201 112" />
          </g>
          <g className="atelier-flying-leaves">
            {Array.from({ length: 11 }, (_, i) => (
              <path
                key={i}
                d="M-8 1Q-4-8 7 0Q6 6-8 1"
                transform={
                  'translate(' +
                  (42 + i * 14) +
                  ' ' +
                  (47 + Math.sin(i * 2) * 28 + i * 4) +
                  ') rotate(' +
                  i * 108 +
                  ')'
                }
                fill={i % 2 ? '#feae43' : '#a8cf67'}
              />
            ))}
          </g>
        </>
      }
    >
      <path d="M0 107Q54 76 166 124L240 84V176H0" fill={u('ridge')} />
      <path d="M0 128Q47 107 148 128L240 151V180H0" fill={u('grass')} />
      {(
        [
          [141, 132, 0.47],
          [94, 137, 0.72],
          [47, 151, 1.05],
        ] as const
      ).map(([x, y, s], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
          <g className="atelier-wind-tree">
            <path d="M-8 3Q19-40 20-78L26-79L25-61L40-68L45-66L23-49L7-8L12 1Z" fill={u('bark')} />
            <path
              d="M6-68Q-2-91 28-104Q60-112 76-89L87-88L75-82Q100-76 111-61Q94-64 92-57Q56-53 59-57Q58-48 30-53L25-60Q12-56 6-68"
              fill={u('olive')}
            />
            <path d="M12-81Q34-108 63-89Q42-93 31-83M35-74Q64-80 83-67Q46-75 35-74" fill="#cde17f" />
          </g>
        </g>
      ))}
    </Landscape>
  );
}
