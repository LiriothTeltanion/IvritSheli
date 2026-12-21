import { SceneLayer } from '../SemanticScenePrimitives';
import { Field, paint, rand } from './paint';
import type { IllustrationProps } from './catalog';

// Rain streaks cross the frame faster than droplets clinging to cold glass.
function Shower({ sceneId }: Pick<IllustrationProps, 'sceneId'>) {
  const t = rand(605);
  return (
    <g clipPath={paint(sceneId).url('land')} stroke="#cbfcff" fill="none" strokeLinecap="round">
      {[0, 1].map((layer) => (
        <g key={layer} className={layer ? 'atelier-squall' : 'atelier-drizzle'}>
          {Array.from({ length: 65 }, (_, i) => (
            <path
              key={i}
              d={`M${t() * 265} ${t() * 236 - 62}l-4 13`}
              strokeWidth={0.25 + t() * 0.65}
              opacity={0.17 + t() * 0.53}
            />
          ))}
        </g>
      ))}
    </g>
  );
}

export function Rain({ sceneId, hintStage }: IllustrationProps) {
  const { linear, radial, url } = paint(sceneId);
  const t = rand(560);
  return (
    <>
      <Field room="scene-rain" wash={0.66} glow={0.4} focus={2.5} {...{ sceneId, hintStage }} />
      <defs>
        {linear('glass', '34739b:0:.12 203552:.6:.32 122134:1:.82', 0.2, 1)}
        {linear('brass', '140f23 7c4c35 ffd488 b45d34 462539 121526')}
        {radial('pearl', 'ffffff:0:.88 fde896:.2:.62 ffa76b:1:0')}
        {radial('bead', '426f8a:0:.11 7ad1d3:.5:.3 16364f:.8:.62 ecfffc:1:.62', 0.55, 0.43, 0.64)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <g clipPath={url('land')}>
          <rect width="240" height="180" fill={url('glass')} />
          {Array.from({ length: 23 }, (_, i) => (
            <circle
              key={i}
              cx={t() * 236}
              cy={83 + t() * 54}
              fill={url('pearl')}
              r={3 + t() * 13}
              opacity={0.3 + t() * 0.55}
            />
          ))}
          <path
            d="M8 12L99 8L42 173H8ZM108 8H122L65 173H52M180 8H200L139 173H119Z"
            fill="#a8fdff"
            opacity=".1"
          />
          <Shower sceneId={sceneId} />
          <g className="atelier-glass">
            {Array.from({ length: 76 }, (_, i) => {
              const x = 12 + t() * 217,
                y = 12 + t() * 140,
                s = (i % 8 === 0 ? 0.74 : 0.1) + t() * 0.59;
              return (
                <g key={i} transform={`translate(${x} ${y}) rotate(8) scale(${s})`}>
                  <g className={i % 8 === 0 ? 'atelier-bead' : undefined}>
                    <path
                      d="M0 -6C-2 -3 -5 0 -4 2C-3 6 3 6 4 2Q5 0 0 -6Z"
                      fill={url('bead')}
                      stroke="#20445a"
                      strokeWidth=".45"
                    />
                    <path fill="#fcffff" d="M-3 1Q-3 -2 -.3 -4L-1 0Q-1 1 -3 1M-2 3Q0 4.5 3 2Q2 5.8 -2 3" />
                    {i % 8 === 0 && (
                      <path
                        d="M-.6 -5Q.3 -9 0 -15T.2 -27"
                        stroke="#d6ffff"
                        strokeWidth=".5"
                        fill="none"
                        opacity=".55"
                      />
                    )}
                  </g>
                </g>
              );
            })}
          </g>
          <rect x="43" width="14" height="170" fill={url('brass')} />
          <rect x="207" width="12" height="170" fill={url('brass')} />
          <path d="M8 150H233V174H8Z" fill="#1d2435" />
          <path d="M8 148H233V155H8Z" fill="#845439" />
          <path d="M8 148H233M8 155H233" stroke="#e49e63" strokeWidth="1.8" />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-ripple" stroke="#dcfaf8" fill="none">
          <ellipse cx="108" cy="161" rx="30" ry="4" />
          <ellipse cx="108" cy="161" rx="16" ry="2" />
        </g>
        <path d="M14 160Q38 154 83 158M139 164Q168 158 224 160" stroke="#e4d4ac" fill="none" opacity=".62" />
      </SceneLayer>
    </>
  );
}

export function Umbrella({ sceneId, hintStage }: IllustrationProps) {
  const { linear, radial, url } = paint(sceneId);
  const seams = [
    'M120 30Q79 30 67 94',
    'M120 30Q111 32 112 99',
    'M120 30Q153 37 160 95',
    'M120 30Q183 39 197 87',
  ];
  return (
    <>
      <Field room="scene-rain-park" wash={0.81} glow={0.52} focus={1.74} {...{ sceneId, hintStage }} />
      <defs>
        {linear('copper', '462329 fcb761 fff5a8 9d501e 3b2530')}
        {linear('bent', 'ffeab5 d07d3b 532034 b86c28', 0.7, 0.73)}
        {radial('panel', 'ffd684 f94534 cb122b 540d39', 0.23, 0.15, 0.89)}
        {radial('silk', 'ffb77b f84339 d42034 821137', 0.38, 0.15, 0.83)}
        {linear('edge', 'fffbc1 e89a47 fff7b5 9d4635 f6ae4b')}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <Shower sceneId={sceneId} />
        <ellipse cx="123" cy="157" rx="69" ry="6" fill={url('grounded')} />
        <g transform="rotate(-12 120 90)">
          <g className="atelier-parasol">
            <path d="M32 86Q126 53 205 87Q123 107 32 86" fill="#550d2b" />
            <rect x="117" y="20" width="6" height="118" rx="3" fill={url('copper')} />
            <path
              d="M120 119V137C120 158 88 156 92 133"
              fill="none"
              stroke="#441739"
              strokeLinecap="round"
              strokeWidth="10"
            />
            <path
              d="M120 119V137C120 158 88 156 92 133"
              fill="none"
              stroke={url('bent')}
              strokeLinecap="round"
              strokeWidth="7"
            />
            <path d="M117 120V137Q116 149 105 148" fill="none" stroke="#fff6b7" strokeWidth="1.1" />
            <path d="M32 86Q42 29 120 30Q98 68 67 94Q56 79 32 86Z" fill={url('panel')} />
            <path d="M120 30Q79 30 67 94Q91 79 112 99Q137 61 120 30Z" fill={url('silk')} />
            <path d="M120 30Q111 32 112 99Q136 78 160 95Q169 41 120 30Z" fill={url('panel')} />
            <path d="M120 30Q153 37 160 95Q178 78 205 87Q187 24 120 30Z" fill={url('silk')} />
            <path d="M120 30Q180 36 197 85L205 87Q187 24 120 30Z" fill="#681036" opacity=".48" />
            <path
              d="M33 84Q56 77 67 92Q91 77 112 97Q136 76 160 93Q178 76 205 85M33 80Q56 73 67 88Q91 73 112 93Q136 72 160 89Q178 72 204 81"
              stroke={url('edge')}
              strokeWidth="1.35"
              fill="none"
            />
            {seams.map((d) => (
              <path key={d} d={d} stroke="#ffca91" opacity=".7" strokeWidth=".8" fill="none" />
            ))}
            <path
              d="M36 74Q52 32 118 31Q75 32 58 54Q53 61 36 74M74 68Q91 33 112 33Q96 39 74 68"
              fill="#fff8b5"
              opacity=".64"
            />
            {[
              [32, 86],
              [67, 94],
              [112, 99],
              [160, 95],
              [205, 87],
              [120, 30],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="2.5" fill={url('copper')} />
            ))}
          </g>
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-spray" stroke="#c7fcff" fill="none" strokeLinecap="round" strokeWidth="2.6">
          <path d="M47 46L35 38M39 57L28 55M179 30L184 20M195 38L207 31M205 52L219 49M79 31L76 22" />
        </g>
      </SceneLayer>
    </>
  );
}
