import { SceneLayer } from '../SemanticScenePrimitives';
import { Field, paint, rand } from './paint';
import type { IllustrationProps } from './catalog';

// A spaniel, seen at eye level. The ear roots, lids and tail have individual
// pivots. Only the body casts the broad shadow under the two front paws.
export function Dog(p: IllustrationProps) {
  const { sceneId: id, hintStage } = p;
  const { url: u, linear: l, radial: r } = paint(id);
  const t = rand(855);
  return (
    <>
      <Field {...p} room="scene-garden" wash={0.66} glow={0.87} focus={2.4} />
      <defs>
        {r('coat', 'ffd782 fca454 c75423 7d3227 321f29', 0.26, 0.17, 0.9)}
        {r('chin', 'fffbd7 ffe5b2 e4ac75 9f5640', 0.43, 0.24, 0.83)}
        {l('ears', 'f59f48 be5425 7a3427 431f26 291823', 0.33, 0.94)}
        {r('glass', '74412c 492535 130f20 060d16', 0.52, 0.68, 0.7)}
        {l('nose', '565360 241c2a 080f1d', 0.24, 1)}
        {l('scarf', '8cf2da 19afa8 06717b 163756', 0.36, 0.8)}
        {l('tag', 'fff9b0 ffc043 a65727', 0.68, 0.73)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="125" cy="151" rx="96" ry="17" fill={u('grounded')} />
        <g className="atelier-pup-tail">
          <path
            d="M166 132C177 109 206 123 202 79Q212 84 212 93L216 89Q223 115 199 132Q181 147 166 132"
            fill={u('coat')}
          />
          <path
            d="M203 100Q207 90 201 76Q213 80 212 91L216 87Q222 103 212 112L213 105L209 109Z"
            fill={u('chin')}
          />
        </g>
        <path
          d="M96 95Q139 86 167 106C194 117 204 147 181 149L80 149Q59 116 96 95"
          fill={u('coat')}
          stroke="#532733"
        />
        <path d="M161 116C188 105 205 141 180 148L149 147Q142 128 161 116Z" fill={u('coat')} />
        <path d="M83 95L151 96L150 115L154 113Q149 133 131 147H97Q70 131 75 114L81 117Z" fill={u('chin')} />
        <path
          d="M76 90Q112 108 154 88L155 107L137 113L114 142L77 108Z"
          fill={u('scarf')}
          stroke="#164252"
          strokeWidth="1.3"
        />
        <path d="M81 107L114 136L146 104" fill="none" stroke="#b9efe1" strokeDasharray="3 2" />
        <g className="atelier-pup-head">
          <path
            d="M55 69C56 45 74 21 99 24L96 18L114 22L117 17Q124 19 129 24C165 26 178 63 163 89C147 115 79 115 60 92Z"
            fill={u('coat')}
            stroke="#552b24"
            strokeWidth=".86"
          />
          <path
            d="M108 24C97 36 110 55 94 72Q88 73 83 80Q78 100 111 107Q146 102 136 77C114 63 122 46 114 23L111 30Z"
            fill={u('chin')}
          />
          {[0, 1].map((side) => (
            <g key={side} transform={side ? 'translate(221 1) scale(-1 1)' : ''}>
              <g className="atelier-pup-ear">
                <path
                  d="M78 36C64 21 32 51 33 84Q30 93 39 99L38 94C46 109 62 106 65 96Q76 78 71 57Z"
                  fill={u('ears')}
                  stroke="#45212a"
                  strokeWidth=".9"
                />
                <path
                  d="M69 37Q45 44 40 74L43 68Q37 83 44 90M67 43Q53 49 53 74Q53 89 49 93M60 89Q69 78 67 64"
                  fill="none"
                  stroke="#ffa957"
                  strokeWidth="1.9"
                  opacity=".56"
                  strokeLinecap="round"
                />
              </g>
              <path d="M76 54Q86 46 96 52Q86 51 78 57Z" fill="#ffe8aa" />
              <g className="atelier-gaze">
                <ellipse cx="87" cy="66" rx="10.2" ry="11.6" fill="#733830" />
                <ellipse cx="87" cy="66" rx="9.6" ry="10.6" fill={u('glass')} />
                <circle cx="88" cy="64" r="6.7" fill="#100e19" />
                <ellipse cx="84" cy="61" rx="3.5" ry="3.3" fill="#fffef0" />
                <circle cx="91" cy="68" r="1.4" fill="#b8f7ff" />
                <path d="M81 71Q86 77 93 72" stroke="#fb9142" strokeWidth="1.4" fill="none" />
              </g>
            </g>
          ))}
          <path d="M86 83Q111 80 135 83Q127 111 110 110Q92 108 86 83Z" fill="#421c29" />
          <g className="atelier-pup-tongue">
            <path d="M100 95Q112 91 122 95L121 106C120 122 101 122 101 106Z" fill="#f58579" />
            <path d="M111 98L111 111" stroke="#ba4856" strokeWidth="1.4" />
          </g>
          <path
            d="M110 75C95 62 76 74 83 88Q90 99 110 89Q132 99 138 87C145 70 121 64 110 75"
            fill={u('chin')}
          />
          <path d="M97 77C96 69 124 69 124 77Q123 84 111 87Q98 83 97 77" fill={u('nose')} />
          <ellipse cx="107" cy="75" rx="6" ry="1.9" fill="#9ba2ae" opacity=".8" />
          <path d="M111 84L110 89" stroke="#452632" strokeWidth="2" />
          {Array.from({ length: 16 }, (_, i) => (
            <circle
              key={i}
              cx={(i % 2 ? 91 : 123) + t() * 8}
              cy={80 + t() * 7}
              r={t() * 0.55 + 0.47}
              fill="#6b3932"
              opacity=".65"
            />
          ))}
        </g>
        {[0, 1].map((i) => (
          <g key={i} transform={'translate(' + (i ? 139 : 83) + ' 146)'}>
            <path d="M-19 7Q-22-11-4-16Q16-18 20 1Q17 13-19 7" fill={u('chin')} />
            <path
              d="M-10 8Q-11 3-8 0M1 8Q-1 2 3-2M10 7Q12 4 9 1"
              stroke="#985f48"
              strokeWidth="1.4"
              fill="none"
            />
          </g>
        ))}
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-pup-bell">
          <circle cx="113" cy="126" r="7" fill={u('tag')} stroke="#925222" />
          <path d="M113 130L109 125Q110 122 113 124Q117 122 117 125Z" fill="#983329" />
        </g>
        <g fill="#ffdf9d" className="atelier-pup-note">
          <path d="M182 35Q174 23 184 23L189 28Q198 17 202 28Q199 35 189 42Z" />
        </g>
      </SceneLayer>
    </>
  );
}

// The key turns around its fixed tip at the lock, carrying the fingers with it.
export function Key(p: IllustrationProps) {
  const { sceneId: id, hintStage } = p;
  const { url: u, linear: l, radial: r } = paint(id);
  return (
    <>
      <Field {...p} room="scene-room" glow={0.6} />
      <defs>
        {l('door', '3b9289 176576 144255 0e2b43', 0.88, 0.23)}
        {l('brass', '805025 f7c372 fff1ac b56328 733c25 fcc878', 0.83, 0.44)}
        {l('skin', 'ffe2a0 eca377 c5754e 8d4139', 0.35, 0.89)}
        {l('cuff', 'a44539 9a2632 521d36', 0.65, 0.7)}
        {r('keyway', '181725 32272c 83512f', 0.55, 0.58, 0.63)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <rect x="9" y="10" width="222" height="160" rx="9" fill={u('door')} opacity=".9" />
        {[20, 38, 114, 126, 200, 212].map((x) => (
          <g key={x}>
            <path d={'M' + x + ' 13v156'} stroke="#08182f" strokeWidth="6" opacity=".45" />
            <path d={'M' + (x + 3) + ' 13v156'} stroke="#73bdac" opacity=".67" />
          </g>
        ))}
        <rect x="135" y="19" width="57" height="147" rx="22" fill="#090f20" opacity=".46" />
        <rect
          x="131"
          y="15"
          width="57"
          height="147"
          rx="23"
          fill={u('brass')}
          stroke="#6a3422"
          strokeWidth="1.8"
        />
        <rect x="136" y="20" width="47" height="137" rx="20" fill="none" stroke="#8c4b24" strokeWidth="2" />
        {[28, 149].map((y) => (
          <g key={y}>
            <circle cx="160" cy={y} r="4.1" fill={u('brass')} stroke="#753c25" />
            <path d={'M157 ' + (y - 2) + 'l6 4'} stroke="#653923" strokeWidth="1.6" />
          </g>
        ))}
        <circle cx="160" cy="91" r="24" fill={u('keyway')} stroke="#fff2bc" strokeWidth="1.8" />
        <circle cx="160" cy="91" r="21" fill={u('brass')} />
        <path d="M156 93A7 7 0 1 1 164 93L167 104H153Z" fill="#170f1a" />
        <g className="atelier-key-turn">
          <path
            d="M14 138Q40 126 51 105L80 85Q106 79 113 106Q118 121 109 125Q114 140 100 142L71 150L62 168H14"
            fill={u('skin')}
            stroke="#73322d"
            strokeWidth=".85"
          />
          <path
            d="M62 101L145 84L162 87L161 94L151 95L149 103L142 104L139 98L132 101L130 107L122 108L118 102L77 113Z"
            fill={u('brass')}
            stroke="#784428"
            strokeWidth="1.4"
          />
          <path d="M93 99L154 88" stroke="#fff5c2" strokeWidth="2.3" />
          <path
            d="M69 84Q82 68 103 78L111 94L103 116Q89 130 69 115Q55 101 69 84M76 90A8 10 0 1 0 92 90A8 10 0 1 0 76 90"
            fill={u('brass')}
            fillRule="evenodd"
            stroke="#88512b"
            strokeWidth="2"
          />
          <path
            d="M34 122Q44 93 65 88L91 91C105 92 105 110 89 111L70 110Q70 134 56 139"
            fill={u('skin')}
            stroke="#a55537"
            strokeWidth="1.2"
          />
          <path d="M82 94L92 95C100 96 101 105 92 106H82Q80 100 82 94" fill="#ffd8b7" />
          <path d="M14 122Q48 131 64 165H14Z" fill={u('cuff')} />
          <path d="M15 130Q39 135 55 165" fill="none" stroke="#fa9a5d" strokeDasharray="3 2" />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-key-glint">
          <path d="M147 36L149 48L160 51L149 53L146 64L144 53L134 50L144 48Z" fill="#fffde2" />
        </g>
      </SceneLayer>
    </>
  );
}

// A cool cast-iron skillet against warm eggshells. The yolk catches a window
// reflection. Heat bubbles live on the rim of the white, away from the yolk.
export function Egg(p: IllustrationProps) {
  const { sceneId: id, hintStage } = p;
  const { url: u, linear: l, radial: r } = paint(id);
  const t = rand(456);
  return (
    <>
      <Field {...p} room="scene-kitchen" glow={0.64} wash={0.8} />
      <defs>
        {r('iron', '627784 223042 152132 070f23', 0.34, 0.6, 0.73)}
        {r('white', 'ffffef fffcf1 fbe6b6 bf611c', 0.51, 0.46, 0.61)}
        {r('yolk', 'ffffa5 ffd130 fda205 e06909 b23a0a', 0.36, 0.3, 0.7)}
        {l('shell', 'fff3ba f3ac59 b76433 683735', 0.86, 0.33)}
        {l('steel', '879eae 304458 13192b 60727f', 0.3, 0.88)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="124" cy="153" rx="103" ry="19" fill={u('grounded')} />
        <path
          d="M159 98L175 77L210 42Q231 34 226 56L186 95Z"
          fill={u('steel')}
          stroke="#1b2739"
          strokeWidth="2"
        />
        <path d="M209 59L218 50" stroke="#101c28" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="110" cy="112" rx="88" ry="49" fill={u('steel')} />
        <ellipse cx="110" cy="103" rx="90" ry="50" stroke="#99adbd" strokeWidth="1.8" fill={u('iron')} />
        <path d="M29 107Q29 73 86 66M134 144Q164 141 184 120" stroke="#729cb0" fill="none" opacity=".65" />
        <g className="atelier-egg-white">
          <path
            d="M59 87Q70 71 102 77C135 63 144 85 157 84C182 85 188 117 163 121C155 137 135 137 109 134Q68 149 58 126C29 118 41 90 59 87"
            fill={u('white')}
            stroke="#d98636"
            strokeWidth="1.8"
          />
          {Array.from({ length: 24 }, (_, i) => (
            <circle
              key={i}
              cx={110 + (53 + t() * 7) * Math.cos(i * 1.68)}
              cy={106 + 24 * Math.sin(i * 1.68)}
              r={0.5 + t() * 1.9}
              fill="none"
              stroke="#e7ab56"
              opacity={0.28 + t() * 0.49}
            />
          ))}
          <g className="atelier-yolk">
            <ellipse cx="109" cy="107" rx="30" ry="21" fill="#d2691a" opacity=".33" />
            <ellipse cx="108" cy="101" rx="29" ry="22" fill={u('yolk')} />
            <path
              d="M89 96Q92 86 105 85"
              stroke="#fffbea"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="87" cy="101" r="2" fill="#fffac4" />
          </g>
        </g>
        <g className="atelier-eggshell">
          {[0, 1].map((i) => (
            <g key={i} transform={i ? 'translate(197 -5) scale(-1 1)' : ''}>
              <path
                d="M47 49C49 18 76 12 92 37L84 41L89 48L78 53L83 64Q59 71 47 49"
                fill={u('shell')}
                stroke="#753f29"
              />
              <path
                d="M66 40Q60 51 82 63L78 52L88 48L83 41L92 37Q72 22 66 40"
                fill="#8c4c2d"
                stroke="#fbe9b8"
                strokeWidth="1.6"
              />
            </g>
          ))}
          <path d="M101 45C92 68 106 72 100 83Q109 72 106 53Z" fill="#fff0bd" opacity=".75" />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-sizzle" fill="#ffe57e">
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={47 + 31 * i} cy={80 + 10 * Math.sin(i * 2)} r={1 + (i % 2)} />
          ))}
        </g>
      </SceneLayer>
    </>
  );
}

export function Cheese(p: IllustrationProps) {
  const { sceneId: id, hintStage } = p;
  const { url: u, linear: l, radial: r } = paint(id);
  const t = rand(545);
  return (
    <>
      <Field {...p} room="scene-table" focus={2.72} glow={0.55} />
      <defs>
        {l('plate', 'ffffef cfece9 75a0ac 21536a', 0.2, 0.9)}
        {l('curd', 'fff8a2 ffd254 f7a215 e0730c', 0.3, 0.92)}
        {l('rind', 'fdc644 f28c1e b3421a', 0.92, 0.58)}
        {l('hole', '8a3c10 d77606 f9b436', 0.2, 0.9)}
        {r('grape', 'e99aca 98426d 572a58 2c1d39', 0.32, 0.29, 0.77)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="120" cy="148" rx="107" ry="21" fill={u('grounded')} />
        <ellipse cx="120" cy="121" rx="103" ry="37" fill={u('plate')} stroke="#ddede4" strokeWidth="1.4" />
        <ellipse cx="120" cy="117" rx="99" ry="32" fill="none" stroke="#11587c" strokeWidth="2" />
        <ellipse cx="120" cy="117" rx="88" ry="27" fill="#95bdca" stroke="#fff5d8" strokeWidth="1.7" />
        <ellipse cx="121" cy="119" rx="78" ry="21" fill={u('grounded')} />
        <g className="atelier-cheese">
          <path d="M46 79L154 50Q190 60 192 91L191 113L144 135L46 114Z" fill={u('rind')} stroke="#904519" />
          <path d="M46 79L181 74V122L144 135L46 114Z" fill={u('curd')} stroke="#be681b" strokeWidth="1.4" />
          <path d="M46 79L153 34Q177 46 181 74L144 88Z" fill="#ffe37b" stroke="#fff2a6" strokeWidth="1.4" />
          <path d="M153 34Q188 38 192 81V113L181 122V74Q176 47 153 34Z" fill={u('rind')} />
          <path d="M145 89L181 74V122L144 135Z" fill="#e47c0b" opacity=".52" />
          {[
            [82, 97, 9, 7],
            [108, 108, 5, 6],
            [125, 97, 7, 6],
            [64, 106, 4, 4],
            [135, 120, 8, 7],
            [107, 69, 8, 4],
            [148, 55, 9, 4],
            [143, 74, 5, 3],
            [170, 92, 5, 9],
            [157, 114, 5, 5],
          ].map(([x, y, rx, ry], i) => (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={rx}
              ry={ry}
              fill={u('hole')}
              stroke="#ffed8b"
              strokeWidth="1.3"
            />
          ))}
          <g className="atelier-art-fine" fill="#fffbcf">
            {Array.from({ length: 60 }, (_, i) => (
              <circle key={i} cx={60 + t() * 81} cy={89 + t() * 22} r={t() * 0.8} opacity={t() * 0.7} />
            ))}
          </g>
        </g>
        <g className="atelier-grapes">
          {[
            [48, 111],
            [36, 115],
            [60, 118],
            [50, 125],
            [72, 127],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="9.2" fill={u('grape')} stroke="#452035" strokeWidth=".7" />
          ))}
          <path
            d="M43 111Q28 111 27 84Q48 92 43 111M45 110Q47 94 68 101Q62 112 45 110"
            fill="#54824b"
            stroke="#4a5c35"
          />
          <path d="M44 109L30 89M47 109L64 102" stroke="#d3d87a" fill="none" />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-crumbs" fill="#ffe583" stroke="#e69b27" strokeWidth=".7">
          <path d="M88 133L96 129L100 136Z M105 135L114 132L115 139Z M126 137L128 141L121 141Z" />
        </g>
      </SceneLayer>
    </>
  );
}
