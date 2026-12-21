import { SceneLayer } from '../SemanticScenePrimitives';
import { Field, paint, rand } from './paint';
import type { IllustrationProps } from './catalog';

/** A narrow oval saucer holds the fruit or glass on its own painted table.
 * Its reflective band samples light from the upper-left corner. */
function Porcelain({ sceneId }: Pick<IllustrationProps, 'sceneId'>) {
  const { linear, radial, url } = paint(sceneId);
  return (
    <>
      <defs>
        {linear('dishEdge', '995638 f4e7bd ac966d 5b5963 3d2a40 997448')}
        {radial('dish', '898e89 a69c8f b2d2ce 9ebfbc f7eacd', 0.51, 0.58, 0.58)}
      </defs>
      <ellipse cx="126" cy="145" rx="94" ry="17" fill={url('grounded')} />
      <path d="M39 136 C48 164 191 164 201 136Z" fill={url('dishEdge')} />
      <ellipse cx="120" cy="136" rx="81" ry="16.6" fill={url('dish')} stroke="#fff4cf" strokeWidth="1.4" />
      <ellipse cx="120" cy="136" rx="76" ry="14" fill="none" stroke="#8a6238" strokeWidth=".75" />
      <path d="M49 138Q57 147 120 148Q83 151 49 138Z" fill="#fff9de" />
      <ellipse cx="126" cy="136" rx="58" ry="11.6" fill={url('grounded')} />
    </>
  );
}

/** Hot tea is amber and transparent, keeping it legible beside the coffee
 * card. The lemon, paper string and mint stay out of the first hint. */
export function Tea({ sceneId, hintStage }: IllustrationProps) {
  const { linear, radial, url, clip } = paint(sceneId);
  const cup =
    'M63 75C68 105 83 112 90 115L89 125Q71 131 81 135Q105 144 138 135Q149 130 130 125L129 115Q152 106 156 75Z';
  const brew = 'M68 77Q77 114 110 114Q142 114 151 77Z';
  const s = rand(237);
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} room="scene-table" glow={0.75} />
      <defs>
        {linear(
          'glassTea',
          'effffa:0:.95 b2ece9:.13:.6 0c5e65:.31:.48 e7faf0:.53:.58 528288:.77:.41 f6ffff:1:.96',
        )}
        {radial('drinkTea', 'ffda40:0 f99411:.49 b84002:.77 5c1713:1', 0.46, 0.92, 0.78)}
        {linear('surfaceTea', 'ffb23e 9f3006 71200e 9f3705 e68e12')}
        {linear('mintTea', 'e0f488 77b939 136a3e 123830', 0.35, 1)}
        {linear('vapourTea', 'ffeece:0:0 ffe9c6:.32:.66 f6faff:.73:.83 fffbee:1:.15', 0, 1)}
        {clip('glassShell', cup)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <Porcelain sceneId={sceneId} />
        <path
          d="M151 79C194 55 190 107 134 111L139 105C177 102 183 72 151 87Z"
          fill={url('glassTea')}
          stroke="#ffeeb9"
          strokeWidth=".9"
        />
        <path
          d="M151 82Q188 63 176 90M146 106Q163 101 167 98"
          fill="none"
          stroke="#d5ffff"
          strokeWidth="1.1"
        />
        <path d={cup} fill={url('glassTea')} stroke="#faf9d8" strokeWidth="1" />
        <path d={brew} fill={url('drinkTea')} />
        <ellipse
          cx="109.5"
          cy="75"
          rx="46.6"
          ry="11.5"
          fill={url('glassTea')}
          stroke="#fff0c4"
          strokeWidth="1.5"
        />
        <ellipse cx="109.5" cy="77" rx="41.5" ry="8.5" fill={url('surfaceTea')} />
        <path d="M74 78Q117 91 149 76Q147 83 114 86Q85 86 74 78" fill="#ffc676" opacity=".9" />
        <g clipPath={url('glassShell')} fill="#fffad2">
          <path d="M65 77Q77 103 91 107Q76 87 79 77ZM82 77Q84 100 96 110L85 81Z" opacity=".62" />
          <path d="M151 79Q145 110 123 116Q147 110 155 84Z" opacity=".78" />
          <path
            d="M89 117Q110 121 131 116M90 124Q109 128 129 124M81 131Q111 138 138 131"
            stroke="#ebfffa"
            strokeWidth="1"
            fill="none"
          />
        </g>
        <g className="atelier-art-fine" fill="#ffdc80">
          {Array.from({ length: 44 }, (_, i) => (
            <circle key={i} cx={91 + s() * 37} cy={89 + s() * 19} r={s() * 0.66} opacity={s() * 0.7} />
          ))}
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-aroma" fill={url('vapourTea')}>
          <path d="M101 74C83 53 116 49 97 31Q88 24 97 15C94 29 116 28 109 45S94 60 101 74Z" />
          <path d="M121 75C146 56 105 48 130 25Q122 38 132 50Q143 66 121 75Z" />
        </g>
        <g className="atelier-leaves">
          <path
            d="M80 76Q59 62 45 64Q63 81 80 76M76 74Q60 67 60 46Q77 53 76 74M79 75Q74 45 87 43Q96 60 79 75Z"
            fill={url('mintTea')}
            stroke="#254432"
            strokeWidth=".5"
          />
          <path
            d="M49 66L82 76M63 51L77 74M86 47L79 75M72 65L65 62M81 66L87 59"
            stroke="#deec8a"
            fill="none"
            strokeWidth=".7"
          />
        </g>
        <g transform="translate(153 128) rotate(14)">
          <g className="atelier-citrus">
            <path d="M-24 0A24 20 0 0 0 24 0Z" fill="#e18518" stroke="#a65414" strokeWidth=".6" />
            <path d="M-24 -3A24 19 0 0 0 24 -3Z" fill="#ffdf43" stroke="#fff4ac" strokeWidth="2" />
            <path d="M0-3L-17 8M0-3L-8 14M0-3L4 14M0-3L15 10M0-3L22 2" stroke="#fff6c2" strokeWidth="1.4" />
          </g>
        </g>
        <path d="M122 78Q135 76 135 85L134 104" stroke="#ffebbf" strokeWidth=".72" fill="none" />
        <g className="atelier-tag">
          <path d="M129 108l5-5 6 5v11h-11Z" fill="#b63c24" stroke="#ffcc87" strokeWidth=".8" />
          <circle cx="134" cy="107" r="1" fill="#ffddb4" />
          <path d="M131 112h6m-5 3h4" stroke="#f9dfa7" strokeWidth=".7" />
        </g>
      </SceneLayer>
    </>
  );
}

export function Milk({ sceneId, hintStage }: IllustrationProps) {
  const { linear, radial, url, clip } = paint(sceneId);
  const glass = 'M77 40Q120 27 163 40L154 135Q151 145 120 145Q89 145 86 135Z';
  const s = rand(398);
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} room="wall-kitchen" wash={0.74} glow={0.78} />
      <defs>
        {clip('milkOutline', glass)}
        {linear(
          'milkGlass',
          'e0fffc:0:.9 89d2dc:.18:.38 2f8999:.36:.4 7eb9bb:.54:.42 113749:.8:.7 cfffff:1:1',
        )}
        {linear('milkBody', 'cedacf:0 fffbe1:.13 fffceb:.26 f6edd7:.47 e3deca:.61 b4bdba:.85 84a6ac:1')}
        {radial('milkTop', 'fffef1 fffdf0 f9f3db ebd8ba', 0.44, 0.58, 0.61)}
        {linear('glowWhite', 'ffffdf:0:0 ffffff:.4:.85 fffae6:.7:.45 ffe7c2:1:0')}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="127" cy="141" rx="66" ry="14" fill={url('grounded')} />
        <path d={glass} fill={url('milkGlass')} stroke="#e2fff5" strokeWidth="1.4" />
        <ellipse
          cx="120"
          cy="40"
          rx="43.4"
          ry="10.7"
          fill={url('milkGlass')}
          stroke="#fffbe8"
          strokeWidth="1.2"
        />
        <path d="M82 58Q120 47 158 58L150 130C149 142 91 142 90 130Z" fill={url('milkBody')} />
        <ellipse cx="120" cy="57" rx="38.2" ry="8.2" fill={url('milkTop')} />
        <path
          d="M87 133C101 143 143 143 153 133M88 137Q121 146 151 138"
          stroke="#bcf7ff"
          strokeWidth="1"
          fill="none"
        />
        <g clipPath={url('milkOutline')}>
          <path
            fill="#fff"
            opacity=".58"
            d="M82 41L87 44L95 133L91 131ZM92 46L94 46L100 114L98 114ZM152 46Q144 131 141 134L149 130L158 43Z"
          />
          <path
            d="M117 40Q133 102 127 145L140 145L126 40Z"
            className="atelier-shine"
            fill={url('glowWhite')}
          />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-milkWave">
          <path d="M83 58Q101 53 116 57Q136 62 158 57Q144 67 113 65Q92 64 83 58" fill="#fffdf2" />
          <path d="M86 58Q104 54 121 59T153 57" fill="none" stroke="#f4e7cb" strokeWidth=".72" />
          {Array.from({ length: 22 }, (_, i) => (
            <ellipse
              key={i}
              cx={94 + s() * 51}
              cy={57 + s() * 5}
              rx={s() * 2 + 0.5}
              ry={s() * 0.8 + 0.4}
              fill="#fff"
              stroke="#eadfca"
              strokeWidth=".41"
            />
          ))}
          <path d="M87 52Q113 56 135 50" stroke="#ffffff" fill="none" strokeWidth=".9" />
        </g>
        <g className="atelier-splash">
          <path
            d="M95 59Q92 56 92 47Q104 57 112 43Q123 58 138 47Q134 56 127 60Z"
            fill="#ffffec"
            stroke="#e6dacc"
            strokeWidth=".5"
          />
          {[
            [97, 38],
            [109, 26],
            [132, 33],
            [141, 46],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2" ry="3" fill="#fffef1" stroke="#e6dacc" strokeWidth=".55" />
          ))}
        </g>
        <g className="atelier-art-fine">
          {Array.from({ length: 28 }, (_, i) => {
            const x = 95 + s() * 51,
              y = 72 + s() * 55,
              r = s() ** 2 * 1.5 + 0.45;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={r} fill="#326478" opacity=".23" />
                <circle cx={x - r * 0.2} cy={y - r * 0.4} r={r * 0.58} fill="#fff" opacity=".95" />
              </g>
            );
          })}
        </g>
      </SceneLayer>
    </>
  );
}

export function Apple({ sceneId, hintStage }: IllustrationProps) {
  const { linear, radial, url, clip } = paint(sceneId);
  const apple =
    'M118 52C95 39 67 46 62 73C54 110 78 151 106 141Q117 137 128 141C155 149 184 102 174 69Q167 39 134 47Q124 51 118 52Z';
  const s = rand(3828);
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} room="scene-kitchen" glow={0.72} />
      <defs>
        {clip('peel', apple)}
        {radial('peelRed', 'fff78d:0 fe9441:.16 ff4a27:.38 da1425:.56 940b2a:.81 4a102d:1', 0.22, 0.19, 0.81)}
        {linear('rimRed', 'ffd779:0:1 ff5d24:.26:0 7c0020:.75:0 ff732d:1:.8')}
        {radial('dimple', '400c0d:0:.91 6f001b:.42:.78 ba0019:1:0')}
        {linear('leafGreen', 'ffec87 c4d23a 5e9e36 136056 153e4a', 0.35, 1)}
        {radial('dew', 'ffffff:0:1 fffbe2:.24:.9 fdc393:.5:.28 520324:.86:.5 ffeeae:1:.68', 0.29, 0.26, 0.8)}
        {linear('woodStem', 'fdc067 b96934 4a231b 341917')}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <Porcelain sceneId={sceneId} />
        <g className="atelier-apple">
          <path d={apple} fill={url('peelRed')} stroke="#ffc365" strokeWidth=".65" />
          <g clipPath={url('peel')}>
            <path d={apple} fill={url('rimRed')} />
            <path
              d="M72 104Q81 133 110 140Q78 144 72 104M166 75Q175 103 141 135Q162 122 166 75"
              fill="#ff8749"
              opacity=".54"
            />
            <g className="atelier-art-fine">
              {Array.from({ length: 205 }, (_, i) => {
                const x = 62 + s() * 112,
                  y = 44 + s() * 100;
                return (
                  <ellipse
                    key={i}
                    cx={x}
                    cy={y}
                    rx={s() * 0.52 + 0.08}
                    ry={s() * 0.88 + 0.16}
                    opacity={s() * 0.54}
                    fill={i % 4 === 0 ? '#910822' : '#ffefa0'}
                  />
                );
              })}
            </g>
            <path
              d="M71 87Q70 60 95 55Q78 67 79 85Z M83 80Q83 68 91 64Q85 70 85 81Z"
              fill="#ffeacd"
              opacity=".72"
              className="atelier-shine"
            />
            {[
              [90, 84, 3],
              [97, 89, 1.6],
              [88, 102, 1.3],
              [142, 67, 2.3],
              [146, 73, 1.4],
              [117, 122, 2],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={url('dew')} />
            ))}
          </g>
          <ellipse cx="118" cy="56" rx="22" ry="6" fill={url('dimple')} />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-apple">
          <path
            d="M117 59Q119 41 106 26L112 23Q122 38 121 59Z"
            fill={url('woodStem')}
            stroke="#633622"
            strokeWidth=".8"
          />
          <ellipse cx="109" cy="24.5" rx="3.3" ry="1.7" fill="#f5bd69" transform="rotate(-24 109 24.5)" />
          <g className="atelier-leaf">
            <path
              d="M117 42C122 18 149 15 175 25Q148 52 117 42Z"
              fill={url('leafGreen')}
              stroke="#344726"
              strokeWidth=".75"
            />
            <path d="M117 42Q140 26 175 25Q151 44 117 42Z" fill="#136045" opacity=".56" />
            <path
              d="M118 41Q136 29 171 25M132 34L137 25M143 31L149 39M154 28L159 24M127 37L136 41"
              fill="none"
              stroke="#def48e"
              strokeLinecap="round"
              strokeWidth=".8"
            />
            <circle cx="144" cy="26" r="2.1" fill={url('dew')} />
          </g>
        </g>
      </SceneLayer>
    </>
  );
}
