import type { ReactNode } from 'react';
import type { IllustrationProps } from './catalog';
import type { HouseholdKey } from './householdKeys';
import { Field, paint, rand } from './paint';
import { SceneLayer } from '../SemanticScenePrimitives';
import './household.css';

type Studio = ReturnType<typeof paint>;
type Panels = [ReactNode, ReactNode];
type Item = [string, (studio: Studio) => Panels];
const pictures: Record<HouseholdKey, Item> = {
  'actions.listen': ['scene-room', Listening],
  'home.window': ['scene-window', Window],
  'food.food': ['scene-table', Lunch],
  'work.office': ['room-office', Office],
  'home.chair': ['scene-room', Chair],
  'home.refrigerator': ['scene-kitchen', Fridge],
  'home.bed': ['scene-evening', Bed],
  'work.email': ['room-office', Email],
  'home.shower': ['scene-shower', Shower],
  'home.table': ['scene-cafe', Table],
  'work.message': ['room-office', Message],
  'home.door': ['scene-room', Door],
};

// The three hint stages share one painted room and one scoped palette per
// card. This module and its motion rules are only needed by these twelve words.
export default function Household({
  sceneId: id,
  hintStage,
  visualKey,
}: IllustrationProps & {
  visualKey: HouseholdKey;
  fallback: React.JSX.Element;
}) {
  const [room, draw] = pictures[visualKey];
  const studio = paint(id);
  const { url: u, linear: l, radial: r } = studio;
  const [object, accent] = draw(studio);
  return (
    <g data-household={visualKey}>
      <Field sceneId={id} hintStage={hintStage} room={room} wash={0.77} glow={0.73} focus={2.43} />
      <defs>
        {l('oak', 'ffce81 e4984d ac562e 642e26 392034', 0.16, 0.96)}
        {l('mahogany', 'ea974d 953e2c 482634 281a2e', 0.85, 0.22)}
        {l('porcelain', 'ffffe6 ffecc8 ccbaa6 7b7990 485474', 0.27, 0.88)}
        {l('enamel', 'c3fbec 60cccf 28788d 203852 101f39', 0.78, 0.68)}
        {l('mint', 'e6fff2 9be5c8 3db795 0b6975', 0.6, 0.6)}
        {l('duskBlue', '6971b3 403666 16233e 0c1b2e', 0.75, 0.52)}
        {l('metal', 'e2f2f6 89aec6 415475 27384f 8ea9c4', 0.6, 0.58)}
        {l('gilt', 'fff4b0 ffcc59 e0762d 8d4029 ffc25c', 0.66, 0.6)}
        {l('scarlet', 'ffb875 fa5332 b42d37 641933', 0.36, 0.86)}
        {l('indigo', '5b8daa 2b4768 14243c 090f25', 0.2, 0.9)}
        {l('screen', '164961 153353 07162a', 0.3, 0.83)}
        {l('sunset', '3f79b8 8bd6eb ffd583 ff8b5e', 0.15, 1)}
        {r('warm', 'fffbd4:0:1 ffc077:.43:.45 fb9d46:1:0')}
        {r('terra', 'ffdda4 f7964d d0542f 6a2b37', 0.27, 0.2, 0.87)}
        {r('fruit', 'ffc262 fe5033 b62629 651832', 0.32, 0.24, 0.83)}
        {r('herb', 'ffe97d 94b955 36846a 143942', 0.26, 0.24, 0.85)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <g clipPath={u('land')}>
          <ellipse cx="121" cy="153" rx="108" ry="16" fill={u('grounded')} opacity=".72" />
          {object}
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g clipPath={u('land')}>{accent}</g>
      </SceneLayer>
    </g>
  );
}

function Plant({ studio, x, y, s = 1 }: { studio: Studio; x: number; y: number; s?: number }) {
  const { url: u } = studio;
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <g className="atelier-sprout">
        {[-65, -32, 3, 37, 65].map((angle, i) => (
          <g
            key={angle}
            transform={'translate(0 -15) rotate(' + angle + ') scale(' + (i === 2 ? 1.12 : 0.9) + ')'}
          >
            <path d="M0 0Q-12-13-2-32Q11-24 0 0" fill={u('herb')} stroke="#19494c" strokeWidth=".63" />
            <path d="M0 0L-1-28" stroke="#eee17a" strokeWidth=".92" opacity=".68" />
          </g>
        ))}
      </g>
      <path d="M-14-17H14L10-1Q0 4-10-1Z" fill={u('terra')} stroke="#943b2b" strokeWidth=".8" />
      <ellipse cy="-16" rx="14" ry="3" fill="#82352c" stroke="#fbbb6b" strokeWidth="1.5" />
      <path d="M-10-10Q0-6 11-10" stroke="#ffcd84" fill="none" strokeWidth="1.6" />
    </g>
  );
}
function Listening({ url: u, radial: r }: Studio): Panels {
  return [
    <>
      <defs>
        {r('face', 'ffe5ae f3b072 c87648 984134', 0.37, 0.38, 0.75)}
        {r('curl', '7f4334 54232c 2d172b 130f22', 0.21, 0.17, 0.83)}
        {r('cushion', 'fe9253 c73c2d 641530 17152d', 0.39, 0.33, 0.74)}
      </defs>
      <path d="M39 177C42 141 72 133 96 129L152 131Q195 139 201 180" fill={u('enamel')} />
      <path d="M98 115L97 135Q119 161 143 134L142 112Z" fill={u('terra')} />
      <path
        d="M67 140Q71 127 95 126Q97 142 120 154Q141 141 146 126Q174 127 180 141L152 154L146 173H96L89 152Z"
        fill={u('indigo')}
      />
      <path
        d="M84 141Q116 167 159 141M104 154L104 171M139 155L138 171"
        stroke="#a7ded5"
        strokeWidth="2"
        fill="none"
      />
      <g className="atelier-listener">
        <path d="M60 85C47 20 100 18 122 17Q188 14 183 84L164 119Q118 151 77 113Z" fill={u('curl')} />
        <path
          d="M73 73Q72 37 120 35Q166 38 166 78C164 116 141 139 119 138Q74 130 73 73"
          fill={u('face')}
          stroke="#673031"
          strokeWidth="1.1"
        />
        {(
          [
            [70, 63, 13],
            [76, 46, 19],
            [96, 34, 19],
            [118, 33, 19],
            [141, 32, 18],
            [158, 41, 16],
            [166, 55, 14],
            [93, 51, 15],
            [111, 43, 14],
            [134, 43, 11],
          ] as const
        ).map(([x, y, z], i) => (
          <circle key={i} cx={x} cy={y} r={z} fill={u('curl')} />
        ))}
        <path
          d="M94 37Q87 37 84 45M118 26Q107 24 103 34M151 34Q143 25 137 30"
          stroke="#d38a51"
          strokeWidth="1.7"
          fill="none"
          strokeLinecap="round"
        />
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(239 0) scale(-1 1)' : ''}>
            <path
              d="M85 75Q93 67 105 73"
              stroke="#572334"
              strokeWidth="3.9"
              strokeLinecap="round"
              fill="none"
            />
            <g className="atelier-listen-eye">
              <path d="M84 87Q94 74 107 86Q96 101 84 87" fill="#fff2cf" stroke="#9e5137" strokeWidth=".5" />
              <ellipse cx="97" cy="86" rx="7" ry="7.5" fill="#261222" />
              <circle cx="95" cy="83" r="2.4" fill="#fff9e6" />
              <path d="M85 86Q94 76 107 85" stroke="#3b1e25" strokeWidth="1.7" fill="none" />
            </g>
            <ellipse cx="92" cy="100" rx="10" ry="4.2" fill="#ef7050" opacity=".48" />
            <path d="M91 99h1m5 3h1m3-5h1" stroke="#a34c39" strokeLinecap="round" strokeWidth="1.5" />
          </g>
        ))}
        <path
          d="M119 88Q117 96 115 100Q118 103 124 101"
          fill="none"
          stroke="#ac523d"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d="M104 110Q118 117 135 109Q119 133 104 110" fill="#852e35" />
        <path d="M108 112Q120 116 131 112Q124 119 110 115" fill="#fff7d8" />
        <path d="M55 80C47-3 192-9 185 78" stroke="#121a2b" strokeWidth="13" fill="none" />
        <path d="M53 71C53-4 189-4 187 71" stroke="#ffbd56" strokeWidth="5.5" fill="none" />
        <path d="M54 60Q72 4 137 16" stroke="#fff5c1" strokeWidth="1.7" fill="none" />
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(240 0) scale(-1 1)' : ''}>
            <g transform="rotate(-8 62 89)">
              <rect
                x="54"
                y="63"
                width="24"
                height="52"
                rx="11"
                fill={u('indigo')}
                stroke="#0e1124"
                strokeWidth="2.5"
              />
              <rect
                x="43"
                y="65"
                width="26"
                height="47"
                rx="13"
                fill={u('cushion')}
                stroke="#fcaa54"
                strokeWidth="1.4"
              />
              <ellipse cx="53" cy="88" rx="8.5" ry="15.5" fill={u('gilt')} />
              <ellipse cx="53" cy="88" rx="5.5" ry="11.5" fill="#9c372d" />
              <path d="M52 74V59" stroke="#ffc174" strokeWidth="3.7" strokeLinecap="round" />
            </g>
          </g>
        ))}
      </g>
    </>,
    <g className="atelier-head-waves" stroke="#ffe294" strokeWidth="2.4" fill="none" strokeLinecap="round">
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(240 0) scale(-1 1)' : ''}>
          <path d="M37 79Q32 86 37 95M30 73Q21 87 30 100M23 67Q10 86 23 106" />
        </g>
      ))}
    </g>,
  ];
}

function Vista({ studio, x, y, s = 1 }: { studio: Studio; x: number; y: number; s?: number }) {
  const { url: u } = studio;
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
      <rect width="128" height="102" fill={u('sunset')} />
      <circle cx="79" cy="43" r="47" fill={u('warm')} />
      <circle cx="79" cy="43" r="15" fill="#fff6b8" />
      <path d="M0 54Q32 33 61 58L90 62L128 40V101H0Z" fill="#ac6670" />
      <path d="M0 57L36 51L74 63L106 56L128 60V102H0Z" fill="#456d80" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i} transform={'translate(' + i * 17 + ' ' + (69 - 6 * Math.sin(i * 2)) + ')'}>
          <path d="M0 0H18V27H0Z" fill={i % 2 ? '#fff1bc' : '#efab74'} />
          <path d="M14 0H20V27H14Z" fill="#9e5552" />
          <path d="M3 5h4v5H3ZM9 5h3v5H9ZM3 15h4v5H3ZM9 15h3v5H9Z" fill="#41596b" />
          <path d="M2-5h6v5H2Z" fill="#edaf75" />
        </g>
      ))}
      <path d="M0 95Q19 74 49 91Q72 73 88 94Q110 71 128 86V102H0" fill={u('herb')} />
      <g className="atelier-city-birds" fill="#27384e">
        <path d="M15 29Q20 28 24 32Q27 27 35 26Q26 30 24 36Q21 31 15 29 M33 20Q37 19 40 22Q44 18 48 19Q42 20 40 25Z" />
      </g>
    </g>
  );
}

function Window(studio: Studio): Panels {
  const { url: u } = studio;
  return [
    <>
      <rect
        x="42"
        y="21"
        width="158"
        height="126"
        rx="2"
        fill={u('mahogany')}
        stroke="#4e262c"
        strokeWidth="2"
      />
      <Vista studio={studio} x={52} y={31} s={1.06} />
      <g fill={u('oak')} stroke="#713b32" strokeWidth="1.4">
        <rect x="116" y="29" width="8" height="111" />
        <rect x="46" y="77" width="147" height="7" />
      </g>
      <path
        d="M53 34V73L95 33ZM78 136L113 99V124L100 136ZM178 34L126 73H142L187 40"
        fill="#fffbdb"
        opacity=".35"
      />
      <path d="M145 63L17 155L59 172L161 66Z" fill="#fff0a7" opacity=".23" className="atelier-sunpatch" />
      <path d="M28 142H212L220 149L216 157H24L21 149Z" fill={u('oak')} stroke="#704132" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(240 0) scale(-1 1)' : ''}>
          <g className="atelier-linen">
            <path
              d="M26 19H76Q81 60 50 95Q45 110 65 137Q40 144 16 133Q27 97 26 19"
              fill={u('enamel')}
              stroke="#203343"
            />
            <path
              d="M34 23Q41 58 34 88L30 131M49 24Q58 60 40 94L45 132M64 25Q63 54 52 72"
              stroke="#97e2d5"
              fill="none"
              strokeWidth="3"
              opacity=".61"
            />
            <path d="M24 86L54 90L52 96L24 94Z" fill={u('gilt')} />
          </g>
        </g>
      ))}
      <path d="M21 18H219" stroke="#462132" strokeWidth="7" strokeLinecap="round" />
      <path d="M20 16H220" stroke="#ffc171" strokeWidth="2" />
    </>,
    <Plant studio={studio} x={162} y={143} s={0.91} />,
  ];
}

// The wide enamel plate and the chickpeas remain stable behind a separate
// handful of salad leaves. A halved pita lifts when the learner activates it.
function Lunch({ url: u, radial: r }: Studio): Panels {
  const t = rand(3291);
  return [
    <>
      <defs>
        {r('pita', 'ffefb0 f8bc65 d07233 963e20', 0.39, 0.3, 0.78)}
        {r('hummus', 'b77331 f0b548 ffe7a7 bf6836', 0.45, 0.5, 0.63)}
      </defs>
      <ellipse cx="120" cy="100" rx="105" ry="65" fill={u('enamel')} stroke="#284a60" strokeWidth="1.6" />
      <ellipse cx="120" cy="94" rx="103" ry="64" fill={u('porcelain')} stroke="#fff1ce" strokeWidth="1.3" />
      <ellipse
        cx="120"
        cy="94"
        rx="94"
        ry="56"
        fill="none"
        stroke="#287e88"
        strokeWidth="2.2"
        strokeDasharray="2 3"
      />
      <ellipse cx="120" cy="93" rx="89" ry="51" fill="#e5c392" stroke="#198f99" strokeWidth="1.4" />
      <g className="atelier-pita">
        {[0, 1].map((i) => (
          <g
            key={i}
            transform={
              'translate(' + (i ? 96 : 77) + ' ' + (i ? 37 : 52) + ') rotate(' + (i ? 26 : -18) + ')'
            }
          >
            <path d="M-38 26Q-48 3-27-12C-3-31 34-19 37 16L29 26Z" fill={u('pita')} stroke="#95451d" />
            <path d="M-37 23Q3 12 30 25L26 30L-31 30Z" fill="#ffdf93" />
            {Array.from({ length: 22 }, (_, j) => (
              <ellipse
                key={j}
                cx={t() * 48 - 24}
                cy={t() * 23 - 10}
                rx={t() * 2 + 0.5}
                ry={t() * 1.7}
                fill="#a04215"
                opacity={0.2 + t() * 0.5}
              />
            ))}
          </g>
        ))}
      </g>
      <g className="atelier-salad">
        {Array.from({ length: 26 }, (_, i) => {
          const x = 143 + Math.sin(i * 2.12) * (18 + t() * 24),
            y = 82 + Math.cos(i * 2.12) * (20 + t() * 18);
          return (
            <path
              key={i}
              transform={'translate(' + x + ' ' + y + ') rotate(' + i * 63 + ')'}
              d="M0 11Q-22-3-11-10Q-2-16 4-9Q11-17 15-3Q12 8 0 11"
              fill={u('herb')}
              stroke="#496432"
              strokeWidth=".6"
            />
          );
        })}
        {(
          [
            [154, 66],
            [175, 83],
            [149, 102],
            [190, 101],
            [158, 121],
            [182, 66],
            [136, 82],
          ] as const
        ).map(([x, y], i) => (
          <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + i * 37 + ')'}>
            <ellipse
              rx="11"
              ry="9.4"
              fill={u(i % 2 ? 'fruit' : 'herb')}
              stroke={i % 2 ? '#b03123' : '#385e3c'}
            />
            <ellipse rx="8" ry="6.8" fill={i % 2 ? '#f86134' : '#b8e892'} />
            <path d="M-6 0H5M-2-5L2 5" stroke={i % 2 ? '#ffaf67' : '#f3eea7'} strokeWidth="1.6" />
          </g>
        ))}
      </g>
      <ellipse cx="91" cy="115" rx="53" ry="32" fill={u('enamel')} />
      <ellipse cx="91" cy="108" rx="52" ry="31" fill={u('hummus')} stroke="#fff5d6" strokeWidth="3.5" />
      <ellipse cx="91" cy="106" rx="31" ry="16" fill="#bc7415" stroke="#ffe3a0" strokeWidth="3" />
      <ellipse cx="92" cy="107" rx="26" ry="13" fill="#efa319" />
      {Array.from({ length: 13 }, (_, i) => (
        <ellipse
          key={i}
          cx={91 + 19 * Math.sin(i * 2.4)}
          cy={106 + 8 * Math.cos(i * 2.4)}
          rx="4"
          ry="3.3"
          fill={u('pita')}
          stroke="#a55218"
          strokeWidth=".55"
        />
      ))}
    </>,
    <g className="atelier-parsley" fill="#448040">
      {Array.from({ length: 20 }, (_, i) => (
        <path
          key={i}
          transform={
            'translate(' +
            (92 + 31 * Math.sin(i)) +
            ' ' +
            (106 + 15 * Math.cos(i)) +
            ') rotate(' +
            i * 54 +
            ')'
          }
          d="M-2 1L0-3L3 0L1 3Z"
        />
      ))}
    </g>,
  ];
}

function Monitor({ studio, children }: { studio: Studio; children: ReactNode }) {
  const { url: u } = studio;
  return (
    <>
      <path d="M109 102H132L135 131L150 137H89L105 131Z" fill={u('metal')} stroke="#273348" strokeWidth="1" />
      <rect
        x="38"
        y="21"
        width="164"
        height="99"
        rx="7"
        fill={u('metal')}
        stroke="#1d2940"
        strokeWidth="1.3"
      />
      <rect x="39" y="21" width="162" height="93" rx="6" fill="#0d1726" />
      <rect x="45" y="27" width="150" height="81" rx="3" fill={u('screen')} />
      <circle cx="120" cy="24" r="1.3" fill="#68ffe8" />
      {children}
      <path d="M46 27H126L45 77Z" fill="#c3fffe" opacity=".052" />
    </>
  );
}
function Office(studio: Studio): Panels {
  const { url: u } = studio;
  return [
    <>
      <path d="M21 116L214 116L235 143V154H8V143Z" fill={u('oak')} stroke="#632f2c" />
      <path d="M13 145H233" stroke="#502637" strokeWidth="3" />
      <path d="M21 154H33V177H21ZM201 154H214V177H201Z" fill={u('mahogany')} />
      <g transform="translate(24 14) scale(.8)">
        <Monitor studio={studio}>
          <path
            d="M45 49H195M45 69H195M45 91H195M73 27V108M101 27V108M129 27V108M157 27V108"
            stroke="#81b9cf"
            strokeWidth=".4"
            opacity=".5"
          />
          <g className="atelier-equalizer">
            {Array.from({ length: 24 }, (_, i) => (
              <rect
                key={i}
                x={50 + i * 5.8}
                y={98 - 14 - Math.abs(Math.sin(i * 0.41)) * 26 - (i % 3) * 6}
                width="4"
                height={14 + Math.abs(Math.sin(i * 0.41)) * 26 + (i % 3) * 6}
                rx="1.2"
                fill={u('mint')}
              />
            ))}
          </g>
          <path
            d="M48 38L68 38L74 44L80 34L86 46L92 32L96 39L111 40L116 35L122 43L127 37L138 36L141 41L149 35L156 40H191"
            stroke="#ffa463"
            strokeWidth="2.6"
            fill="none"
          />
          <path d="M72 31V104" stroke="#ffe589" strokeWidth="1.7" className="atelier-playline" />
        </Monitor>
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={'translate(' + (i ? 188 : 20) + ' 67)'}>
          <rect width="32" height="57" rx="4" fill={u('mahogany')} stroke="#17192b" strokeWidth="1.2" />
          <rect x="2" y="1" width="27" height="54" rx="3" fill={u('indigo')} />
          <circle cx="16" cy="13" r="7" fill="#142132" stroke="#789594" strokeWidth="1.1" />
          <g className="atelier-cones">
            <circle cx="16" cy="37" r="11" fill={u('gilt')} stroke="#201933" strokeWidth="2" />
            <circle cx="16" cy="37" r="5" fill={u('indigo')} />
          </g>
        </g>
      ))}
      <g className="atelier-piano">
        <path d="M67 118H170L178 142H57Z" fill={u('indigo')} stroke="#101c31" strokeWidth="2" />
        <g transform="translate(75 122) scale(1 .95)">
          {Array.from({ length: 17 }, (_, i) => (
            <rect key={i} x={i * 5.5} width="5" height="16" rx=".66" fill="#fff3ce" />
          ))}
          {Array.from({ length: 16 }, (_, i) =>
            [2, 6].includes(i % 7) ? null : (
              <rect key={i} x={i * 5.5 + 3.5} width="3.5" height="10.5" fill="#121528" />
            ),
          )}
        </g>
        <circle cx="69" cy="126" r="2.2" fill="#ff6836" />
        <circle cx="68" cy="133" r="2.2" fill="#55e7b2" />
      </g>
    </>,
    <g className="atelier-beats" fill="#ffdb79">
      {[0, 1].map((i) => (
        <path
          key={i}
          transform={'translate(' + (i ? 196 : 32) + ' 45)'}
          d="M0 7V-5L14-8V5A4 3 0 1 1 11 2V-4L3-2V9A4 3 0 1 1 0 7"
        />
      ))}
    </g>,
  ];
}
function Email(studio: Studio): Panels {
  const { url: u } = studio;
  return [
    <>
      <Monitor studio={studio}>
        <path
          d="M55 39H79M55 46H71M55 54H69M171 39H185M171 46H178"
          stroke="#72a6bc"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <g className="atelier-envelope">
          <path
            d="M80 59L111 35Q120 29 129 35L160 59V101H80Z"
            fill={u('oak')}
            stroke="#ba6b3c"
            strokeWidth=".9"
          />
          <g className="atelier-letter">
            <rect x="87" y="41" width="66" height="56" rx="4" fill="#fff6d9" stroke="#ffd27a" />
            <circle cx="98" cy="51" r="5" fill={u('enamel')} />
            <path
              d="M108 51H139M95 63H144M95 69H132M95 75H140"
              stroke="#487279"
              strokeWidth="2.7"
              strokeLinecap="round"
            />
          </g>
          <path d="M80 59L120 82L160 59V101H80Z" fill={u('gilt')} />
          <path d="M80 101L110 80Q120 74 130 80L160 101Z" fill="#fac756" stroke="#d6852b" />
        </g>
      </Monitor>
      <path d="M63 139H169L182 154H50Z" fill={u('metal')} stroke="#2f3849" strokeWidth="1.4" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={'M' + (65 - 3 * i) + ' ' + (142 + 4 * i) + 'h' + (103 + 6 * i)}
          stroke="#162940"
          strokeDasharray="5 1"
          strokeWidth="2.5"
        />
      ))}
      <ellipse cx="193" cy="149" rx="11" ry="7" fill={u('metal')} />
    </>,
    <g className="atelier-received">
      <circle cx="163" cy="48" r="14" fill={u('mint')} stroke="#ccfbcf" />
      <path d="M156 47L161 52L170 42" stroke="#17434a" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>,
  ];
}
function Message({ url: u }: Studio): Panels {
  return [
    <>
      <g className="atelier-handset">
        <rect
          x="80"
          y="13"
          width="80"
          height="150"
          rx="16"
          fill={u('metal')}
          stroke="#0c1725"
          strokeWidth="2"
        />
        <rect x="82" y="15" width="76" height="145" rx="14" fill="#0b182a" />
        <rect x="86" y="19" width="68" height="137" rx="11" fill={u('screen')} />
        <rect x="108" y="21" width="24" height="5" rx="3" fill="#050d19" />
        <circle cx="98" cy="37" r="6.7" fill={u('terra')} />
        <path d="M110 34H141M110 40H129" stroke="#68a7ae" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M94 49H148M108 151H133" stroke="#bed7d8" strokeWidth="1.6" />
        <path d="M90 133H149" stroke="#498195" strokeWidth="8" strokeLinecap="round" />
        <path d="M137 130L146 133L137 137Z" fill="#82f1d7" />
      </g>
      <g className="atelier-text-left">
        <path
          d="M51 52H118Q126 52 126 60V76Q126 83 118 83H64L47 91L50 82Q42 82 42 75V61Q42 52 51 52Z"
          fill={u('porcelain')}
          stroke="#fff4c3"
        />
        <path d="M54 62H107M54 71H91" stroke="#36576b" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g className="atelier-text-right">
        <path
          d="M118 86H184Q194 86 194 96V107Q194 116 188 116L193 126L175 117H119Q110 117 110 108V95Q110 86 118 86Z"
          fill={u('mint')}
          stroke="#9ff1ce"
        />
        <path d="M122 96H177M122 106H154" stroke="#205462" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M166 106L170 110L178 102M172 106L176 110L184 102"
          stroke="#196478"
          fill="none"
          strokeWidth="2.2"
        />
      </g>
    </>,
    <g className="atelier-ping">
      <circle cx="161" cy="37" r="17" fill={u('fruit')} stroke="#ffa262" strokeWidth="1.8" />
      <path d="M153 42Q155 40 155 34A6 6 0 0 1 167 34Q167 40 170 42ZM158 44Q161 49 164 44" fill="#fff4d6" />
    </g>,
  ];
}

function Chair({ url: u }: Studio): Panels {
  return [
    <>
      <g className="atelier-seat">
        <path
          d="M66 98L50 152L58 153L79 100M160 99L181 150L190 149L173 97M82 100L82 145L92 144L97 104M142 92L147 142L155 142L155 93"
          fill={u('mahogany')}
          stroke="#5d2f26"
          strokeWidth="1.6"
        />
        <path
          d="M68 95Q47 81 54 45C60 16 163 15 181 41Q193 81 167 98Z"
          fill={u('oak')}
          stroke="#632829"
          strokeWidth="2.3"
        />
        <path
          d="M72 93Q55 47 78 37Q128 17 161 41Q180 62 164 95Z"
          fill={u('enamel')}
          stroke="#ffcc77"
          strokeWidth="2"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={'M' + (82 + 19 * i) + ' 44q-3 20 -1 43'}
            stroke="#183948"
            strokeWidth="1.4"
            opacity=".45"
          />
        ))}
        <path
          d="M62 88H172Q192 91 185 113L176 119H64L52 111Q44 93 62 88"
          fill={u('oak')}
          stroke="#663324"
          strokeWidth="1.7"
        />
        <path
          d="M69 85Q136 75 170 85Q186 97 174 108Q115 113 62 106Q49 90 69 85"
          fill={u('enamel')}
          stroke="#81dbd3"
          strokeWidth=".9"
        />
        <path
          d="M61 103Q119 107 177 102"
          fill="none"
          stroke="#9ee3c6"
          strokeWidth="1.7"
          strokeDasharray="4 2"
        />
        <path
          d="M72 88L49 68L51 101M165 88L188 68L184 100"
          fill="none"
          stroke="#713f2c"
          strokeWidth="8"
          strokeLinejoin="round"
        />
        <path d="M43 69H76M168 69H194" stroke="#f1ad5d" strokeWidth="7" strokeLinecap="round" />
      </g>
    </>,
    <g className="atelier-cushion">
      <path
        d="M89 51Q93 56 111 53L143 46Q138 64 148 87Q125 83 98 94Q101 74 89 51"
        fill={u('scarlet')}
        stroke="#8b3331"
        strokeWidth="1.2"
      />
      <path
        d="M100 63L110 67L118 59L129 63L136 55M102 76L112 80L120 71L132 75L138 68"
        stroke="#ffdf97"
        fill="none"
        strokeWidth="2.6"
      />
    </g>,
  ];
}

function Bottle({ studio, x, y, flavor }: { studio: Studio; x: number; y: number; flavor: string }) {
  const { url: u } = studio;
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path
        d="M-4-28H4V-23Q8-20 8-16V0H-8V-16Q-8-20-4-23Z"
        fill={u(flavor)}
        stroke="#415b63"
        strokeWidth=".8"
      />
      <rect x="-4" y="-30" width="8" height="4" rx="1.6" fill="#ef674c" />
      <rect x="-7" y="-17" width="14" height="10" rx="2" fill="#fff2bd" />
      <path d="M-5-15H4M-5-11H1" stroke="#306076" strokeWidth="1.6" />
    </g>
  );
}

function Fridge(studio: Studio): Panels {
  const { url: u } = studio;
  return [
    <>
      <rect
        x="40"
        y="15"
        width="101"
        height="144"
        rx="11"
        fill={u('metal')}
        stroke="#193248"
        strokeWidth="1.6"
      />
      <rect x="43" y="15" width="98" height="141" rx="9" fill={u('porcelain')} />
      <rect x="46" y="17" width="93" height="33" rx="6" fill={u('mint')} />
      <path d="M56 38H91" stroke="#ecffe6" strokeWidth="5" strokeLinecap="round" />
      <rect x="49" y="55" width="87" height="92" rx="3" fill={u('enamel')} />
      <rect x="52" y="60" width="79" height="84" fill="#cdf4e7" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={'M50 ' + (93 + i * 25) + 'H136'} stroke="#449298" strokeWidth="3" />
      ))}
      <g className="atelier-bottles">
        <Bottle studio={studio} x={65} y={91} flavor="porcelain" />
        <Bottle studio={studio} x={84} y={91} flavor="gilt" />
      </g>
      <path d="M98 89H125L122 74H102Z" fill={u('scarlet')} />
      <rect x="99" y="72" width="26" height="5" rx="2" fill={u('indigo')} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={62 + i * 19} cy="108" r="9" fill={u(i % 2 ? 'fruit' : 'herb')} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={61 + 14 * i} cy="132" rx="9" ry="6" fill={u('herb')} />
      ))}
      <rect x="52" y="127" width="79" height="14" rx="3" fill="#83d2d2" opacity=".47" stroke="#fff7da" />
      <g className="atelier-fridge-panel">
        <path d="M139 53L200 37L202 160L141 153Z" fill={u('porcelain')} stroke="#597486" strokeWidth="2.5" />
        <path d="M145 59L193 48V151L145 145Z" fill={u('mint')} />
        {[0, 1].map((i) => (
          <g key={i} transform={'translate(0 ' + i * 43 + ')'}>
            <Bottle studio={studio} x={158} y={94} flavor={i ? 'scarlet' : 'terra'} />
            <Bottle studio={studio} x={179} y={93} flavor={i ? 'porcelain' : 'enamel'} />
            <path d="M143 85H192V98H143Z" fill="#aedccf" stroke="#fbf8cf" strokeWidth="1.3" />
          </g>
        ))}
      </g>
    </>,
    <g className="atelier-fridge-light">
      <ellipse cx="92" cy="56" rx="44" ry="28" fill={u('warm')} />
      <path d="M79 58H101" stroke="#fffde5" strokeWidth="3.5" strokeLinecap="round" />
    </g>,
  ];
}

function Bed({ url: u }: Studio): Panels {
  return [
    <>
      <path
        d="M28 64Q27 44 48 41H98Q109 41 110 51V139H28Z"
        fill={u('mahogany')}
        stroke="#562732"
        strokeWidth="2"
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={37 + 14 * i} y="49" width="11" height="54" rx="5" fill={u('oak')} />
      ))}
      <path d="M27 119L113 99L204 120V144H32Z" fill={u('oak')} stroke="#622937" strokeWidth="1.9" />
      <path d="M34 139H45V151H33M185 141H199V155H187" fill={u('mahogany')} />
      <path d="M35 96L89 73L204 95V123L192 132L36 121Z" fill={u('porcelain')} stroke="#d68e64" />
      <g className="atelier-pillows">
        {[0, 1].map((i) => (
          <g key={i} transform={'translate(' + (i ? 84 : 62) + ' ' + (i ? 69 : 83) + ') rotate(-12)'}>
            <path
              d="M-21-12Q-4-22 17-12Q15 1 21 13Q-3 19-18 13Q-14 6-21-12"
              fill={u('porcelain')}
              stroke="#c88152"
              strokeWidth=".95"
            />
            <path d="M-16-9Q-6-14 11-11" stroke="#fffde3" strokeWidth="2.5" fill="none" />
          </g>
        ))}
      </g>
      <g className="atelier-quilt">
        <path
          d="M81 95L113 76L208 94L209 123L197 134L74 128Z"
          fill={u('enamel')}
          stroke="#15485c"
          strokeWidth="1"
        />
        <path d="M73 91L108 74L124 76L93 97L88 133L66 129Z" fill={u('mint')} stroke="#267f87" />
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={'M' + (135 + i * 20) + ' ' + (82 + i * 4) + 'l-30 17l-4 27'}
            stroke="#b5e6c6"
            strokeWidth="2"
            fill="none"
            opacity=".7"
          />
        ))}
        <path
          d="M78 95L202 108M79 109L192 120M72 119L185 130"
          stroke="#0e4654"
          strokeWidth="2"
          opacity=".72"
        />
      </g>
      <path
        d="M183 106Q184 97 190 97L208 86Q216 86 216 95V140L182 152Z"
        fill={u('oak')}
        stroke="#763527"
        strokeWidth="1.6"
      />
      <path d="M191 110L209 99V133L191 141Z" stroke="#ffd38b" fill={u('mahogany')} />
    </>,
    <g className="atelier-bed-moon">
      <circle cx="170" cy="43" r="34" fill={u('warm')} />
      <path d="M171 22A20 20 0 1 0 190 50Q162 56 171 22" fill="#ffe999" stroke="#ffeeb0" strokeWidth="1.2" />
      <path
        d="M143 31L145 36L150 37L145 39L143 44L141 39L136 37L141 36ZM191 22L193 26L197 28L193 30L191 34L189 30L185 28L189 26Z"
        fill="#fff9bd"
      />
    </g>,
  ];
}

function Shower(studio: Studio): Panels {
  const { url: u } = studio;
  return [
    <>
      <rect x="21" y="13" width="198" height="151" rx="11" fill={u('enamel')} opacity=".74" />
      <path
        d="M22 42H219M22 73H219M22 104H219M22 135H219M54 13V164M87 13V164M120 13V164M153 13V164M186 13V164"
        stroke="#e1ffe1"
        strokeWidth="1.18"
        opacity=".44"
      />
      <path d="M62 138V38Q62 23 79 23H118Q133 23 133 39V48" stroke="#17314a" strokeWidth="11" fill="none" />
      <path
        d="M61 138V37Q61 22 79 22H118Q132 22 132 39V48"
        stroke={u('porcelain')}
        strokeWidth="7"
        fill="none"
      />
      <path d="M93 59Q105 37 133 37Q162 38 174 59" fill={u('metal')} stroke="#244461" strokeWidth="1.3" />
      <ellipse cx="133" cy="59" rx="41" ry="9" fill={u('indigo')} stroke="#e0fcf3" strokeWidth="2.1" />
      <g className="atelier-spray-line" strokeLinecap="round" stroke="#dffffd" strokeWidth="2.54">
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            d={'M' + (102 + i * 6.2) + ' ' + (61 - 2 * Math.cos(i * 0.6)) + 'l' + (i * 4 - 19) + ' 85'}
            strokeDasharray={i % 2 ? '2 6 4 7' : '6 5 3 6'}
            opacity={i % 3 ? 0.85 : 0.49}
          />
        ))}
      </g>
      <rect x="38" y="127" width="48" height="14" rx="7" fill={u('metal')} />
      <g className="atelier-faucet">
        <circle cx="62" cy="132" r="13" fill={u('porcelain')} stroke="#254760" strokeWidth="1.7" />
        <path d="M62 132L71 124" stroke="#305879" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <path d="M22 150H219L210 166H31Z" fill={u('porcelain')} />
      <Bottle studio={studio} x={195} y={144} flavor="scarlet" />
    </>,
    <g className="atelier-bubbles">
      {(
        [
          [89, 108, 8],
          [104, 135, 10],
          [153, 118, 6],
          [175, 97, 9],
          [134, 144, 5],
          [167, 143, 8],
          [181, 121, 4],
        ] as const
      ).map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} stroke="#e5fff9" strokeWidth=".95" fill="#77ecec" fillOpacity=".43" />
          <circle cx={x - 2} cy={y - 3} r="1.8" fill="#f1fff8" />
        </g>
      ))}
    </g>,
  ];
}

function Table(studio: Studio): Panels {
  const { url: u } = studio;
  return [
    <>
      <path
        d="M42 93H58L52 155H42ZM188 93H202L207 154H197ZM79 81H89V129H79ZM170 81H181V129H172Z"
        fill={u('mahogany')}
        stroke="#64352c"
        strokeWidth="1.5"
      />
      <path d="M23 86L54 51H192L221 86L220 104H24Z" fill={u('oak')} stroke="#583237" strokeWidth="2" />
      <path
        d="M23 87H221M54 60H192M37 73H203M102 94H152M83 66L132 67"
        stroke="#fbbb71"
        fill="none"
        strokeWidth="1.4"
      />
      <path d="M99 51H149L163 88V123H83V87Z" fill={u('scarlet')} stroke="#913437" />
      <path
        d="M84 112L93 105L103 112L113 105L123 112L133 105L143 112L153 105L162 112M86 118H160"
        fill="none"
        stroke="#ffe697"
        strokeWidth="2.6"
      />
      <g className="atelier-saucer">
        <ellipse cx="121" cy="72" rx="31" ry="11.5" fill={u('porcelain')} stroke="#a5624a" />
        <ellipse cx="121" cy="71" rx="25" ry="8.5" fill="none" stroke="#208084" strokeWidth="1.6" />
        <path d="M131 52Q151 46 146 60Q144 67 131 63" stroke="#e5fff7" strokeWidth="4.6" fill="none" />
        <path d="M103 48L105 67Q120 79 135 67L137 48Z" fill={u('porcelain')} />
        <ellipse cx="120" cy="48" rx="17" ry="6.5" fill="#41202a" stroke="#fffad8" strokeWidth="2.5" />
        <path d="M109 48Q122 41 131 48" stroke="#b96237" strokeWidth="1.6" fill="none" />
      </g>
      <Plant studio={studio} x={61} y={75} s={0.88} />
      <path d="M164 68L182 70L187 82L166 77Z" fill="#ffecbc" stroke="#c27545" />
      <ellipse cx="173" cy="67" rx="13" ry="4" fill={u('porcelain')} />
      <ellipse cx="171" cy="64" rx="9" ry="4" fill={u('oak')} />
    </>,
    <g
      className="atelier-table-steam"
      fill="none"
      stroke="#fff6d6"
      strokeLinecap="round"
      strokeWidth="1.9"
      opacity=".8"
    >
      <path d="M115 40Q109 35 115 29Q119 25 116 19M124 41Q130 34 124 31Q120 28 125 22" />
    </g>,
  ];
}

function Door(studio: Studio): Panels {
  const { url: u } = studio;
  return [
    <>
      <path d="M53 150V24H177V150" stroke="#693326" strokeWidth="13" fill="none" />
      <path d="M53 150V24H177V150" stroke={u('oak')} strokeWidth="9" fill="none" />
      <g transform="translate(58 29) scale(.89 1.17)">
        <Vista studio={studio} x={0} y={0} />
      </g>
      <path d="M58 148H172L197 171H20Z" fill="#ffedb0" opacity=".82" className="atelier-welcome" />
      <path d="M51 148H183L187 152H43Z" fill={u('oak')} />
      <path d="M64 153H155L165 166H49Z" fill={u('scarlet')} stroke="#922f32" />
      <path d="M70 157H151M60 163H157" stroke="#ffcf65" strokeDasharray="4 3" />
      <g className="atelier-door-leaf">
        <path d="M174 28L105 13L106 164L174 149Z" fill={u('enamel')} stroke="#103443" strokeWidth="2.7" />
        <path
          d="M116 28L164 37V76L116 73Z M116 102L164 100L164 138L116 148Z"
          fill={u('indigo')}
          stroke="#8be6d1"
          strokeWidth="1.6"
        />
        <path d="M120 34L160 41V71L120 68Z M120 107L160 105V133L120 142Z" fill={u('enamel')} />
        <circle cx="144" cy="53" r="5.5" fill={u('gilt')} stroke="#8b542b" />
        <rect x="112" y="78" width="12" height="22" rx="5" fill={u('gilt')} />
        <path d="M118 84H135" stroke="#ffe38b" strokeWidth="5.3" strokeLinecap="round" />
        <circle cx="118" cy="94" r="2" fill="#362137" />
      </g>
    </>,
    <Plant studio={studio} x={39} y={147} s={1.35} />,
  ];
}
