import { SceneLayer } from '../SemanticScenePrimitives';
import { Field, paint, rand } from './paint';
import type { IllustrationProps } from './catalog';

/** Rounded olive leaves with a distinct central vein. The leaf base is (0,0)
 * so scaled sprigs can pivot naturally around their stem. */
function Foliage({ sceneId }: { sceneId: string }) {
  const { url, linear } = paint(sceneId);
  return (
    <defs>
      {linear('olive', 'eed771 b09d55 387158 143f45', 0.3, 1)}
      <g id={sceneId + '-sprig'}>
        <path d="M0 0Q-4-23 13-32Q20-12 0 0Z" fill={url('olive')} stroke="#163d38" strokeWidth=".55" />
        <path d="M0 0Q12-8 13-32L1-3Z" fill="#135447" opacity=".47" />
        <path d="M0 0L12-29M5-12L10-15M7-17L6-22" stroke="#d0da86" strokeWidth=".71" fill="none" />
      </g>
    </defs>
  );
}
export function Bird({ sceneId, hintStage }: IllustrationProps) {
  const { url, linear, radial } = paint(sceneId);
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} room="scene-bird" wash={0.54} glow={0.66} focus={1.58} />
      <Foliage sceneId={sceneId} />
      <defs>
        {linear('woodBird', 'e5b36b 9f542f 672f22 2f2230', 0.13, 1)}
        {radial('birdCoat', 'ffeb9f f69c4a ec6530 ad3529 562133', 0.28, 0.23, 0.8)}
        {linear('crestBird', 'fff2bd f9a24e f77a32 dd432c', 0.3, 1)}
        {linear('wingBird', '606a7b 203242 112636 0b1221', 0.68, 0.66)}
        {linear('barsBird', 'fff0bb fbf4df c3d5cb 8198a6', 0.34, 1)}
        {radial('eyeBird', '6f4028 261824 0c1021', 0.6, 0.7, 0.79)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <path
          d="M14 146C68 127 153 128 224 124L227 134Q136 138 97 141L13 157Z"
          fill={url('woodBird')}
          stroke="#321825"
          strokeWidth=".88"
        />
        <path
          d="M16 147Q52 133 118 131L67 137M81 139Q128 132 207 131M176 129L212 126"
          stroke="#ffc77c"
          fill="none"
          strokeWidth=".85"
          opacity=".77"
        />
        <g transform="translate(46 137) rotate(-32) scale(.82)">
          <use href={'#' + sceneId + '-sprig'} className="atelier-foliage" />
        </g>
        <g transform="translate(48 138) rotate(-79) scale(.93)">
          <use href={'#' + sceneId + '-sprig'} className="atelier-foliage" />
        </g>
        <g transform="translate(198 129) rotate(103) scale(.84)">
          <use href={'#' + sceneId + '-sprig'} className="atelier-foliage" />
        </g>
        <g className="atelier-bird">
          <path
            d="M100 106L100 121L94 131L102 132L99 136M95 131L88 130L86 132M118 109L125 124L118 130L124 131L123 135M119 130L112 130L111 132"
            fill="none"
            stroke="#673e2d"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M100 107L101 121L94 130M118 109L126 124L119 130"
            stroke="#ffbb66"
            strokeWidth=".85"
            fill="none"
          />
          <g className="atelier-flightTail">
            <path
              d="M139 88Q173 104 210 111L206 126Q170 117 125 108Z"
              fill={url('wingBird')}
              stroke="#151c29"
              strokeWidth=".7"
            />
            <path
              d="M160 97L176 103L170 118L155 114ZM191 106L197 108L195 124L187 121Z"
              fill={url('barsBird')}
            />
            <path d="M152 101L206 119M177 106L204 114" stroke="#93b1bd" strokeWidth=".7" />
          </g>
          <path
            d="M94 48Q116 45 142 76L175 104C150 116 111 127 86 108Q65 92 78 63Z"
            fill={url('birdCoat')}
            stroke="#762634"
            strokeWidth=".85"
          />
          <path d="M76 79Q90 119 136 114Q80 131 76 79Z" fill="#ffe5a9" />
          <g className="atelier-wing">
            <path
              d="M108 71C133 53 162 81 195 114Q184 118 168 113Q155 117 142 109C119 108 104 93 108 71Z"
              fill={url('wingBird')}
              stroke="#182532"
              strokeWidth=".75"
            />
            <path
              d="M111 71Q126 62 139 71Q128 75 126 95L116 89Q118 77 111 71ZM145 75L156 81Q146 82 141 105L134 101Q136 83 145 75ZM164 87L173 94Q161 94 158 111L151 110Q153 91 164 87ZM182 102L191 109Q181 111 182 114L174 113Q175 104 182 102"
              fill={url('barsBird')}
            />
            <path d="M111 75Q104 91 130 101Q131 83 145 76Q121 60 111 75Z" fill="#a5482f" />
            <path d="M111 74Q127 63 139 75L128 80Q120 80 111 74" fill="#e88f4b" />
            <path
              d="M123 86Q135 101 168 113M139 88Q155 102 183 113M156 90Q168 97 185 108"
              fill="none"
              stroke="#f6dfa9"
              strokeWidth=".45"
            />
          </g>
          <g className="atelier-crest">
            {Array.from({ length: 9 }, (_, i) => (
              <g
                key={i}
                transform={
                  'translate(88 52) rotate(' +
                  (-29 + i * 12) +
                  ') scale(' +
                  (1 - i * 0.016) +
                  ' ' +
                  (0.74 + Math.sin(i * 0.36) * 0.34) +
                  ')'
                }
              >
                <path
                  d="M-2 2C-3-10 -10-29 -4-36Q0-39 4-36Q8-29 2-5L2 2Z"
                  fill={url('crestBird')}
                  stroke="#923726"
                  strokeWidth=".45"
                />
                <path d="M-5-34Q-1-42 4-36L5-30L-6-28Z" fill="#152434" />
                <path d="M-6-29L5-30L5-27L-5-25Z" fill="#fff2c7" />
              </g>
            ))}
          </g>
          <path
            d="M67 61Q69 42 86 40Q108 38 111 61L120 72L111 69L117 77Q90 72 80 84L82 74Z"
            fill={url('birdCoat')}
          />
          <path d="M67 61Q43 65 25 87Q38 64 68 57Z" fill="#1b2635" />
          <path d="M29 81Q52 62 69 62" stroke="#b1bfbd" strokeWidth=".75" fill="none" />
          <path d="M71 56Q83 44 101 56Q86 50 73 60Z" fill="#ffe4a0" />
          <path d="M70 65Q74 76 92 69L80 80Z" fill="#ffcd82" />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-bird">
          <g className="semantic-art__face-eyes atelier-birdEye">
            <circle cx="83" cy="59" r="6.1" fill="#ffdc92" />
            <circle cx="83" cy="59" r="5" fill={url('eyeBird')} />
            <circle cx="81.4" cy="57.2" r="1.7" fill="#fffceb" />
            <circle cx="85" cy="61" r=".85" fill="#e7bb80" />
          </g>
          <path
            d="M75 79L83 92L76 88ZM84 84L91 94L85 92ZM92 80L97 90L92 87ZM99 81L102 88L98 86Z"
            fill="#8a382b"
          />
        </g>
        <path
          className="atelier-song"
          d="M28 90L16 91M31 96L20 102M38 99L31 111"
          stroke="#fff6bb"
          fill="none"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      </SceneLayer>
    </>
  );
}

export function Flowers({ sceneId, hintStage }: IllustrationProps) {
  const { url, radial, linear } = paint(sceneId);
  const flowers = [
    [62, 74, 1, -17],
    [98, 43, 1.08, 5],
    [142, 40, 0.83, -14],
    [175, 65, 1, 29],
    [124, 74, 1.26, 15],
    [89, 91, 0.81, 7],
    [155, 95, 0.79, -12],
  ] as const;
  const leaves = [
    [43, 65, -52],
    [50, 82, -86],
    [72, 42, -43],
    [74, 62, -59],
    [122, 43, -14],
    [153, 46, 30],
    [164, 59, 34],
    [172, 75, 62],
    [184, 94, 82],
    [141, 98, 48],
    [88, 83, -47],
    [95, 94, 231],
    [102, 101, 186],
    [135, 102, 123],
  ] as const;
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} room="scene-room" wash={0.93} focus={2} />
      <Foliage sceneId={sceneId} />
      <defs>
        {linear('bouquetWrap', 'b1885f f8d68c f5ce90 b1774f 764339', 0.85, 0.17)}
        {radial('scarletBloom', 'ff8056:0 e4403b:.39 c11435:.67 610c31:1', 0.36, 0.07, 0.97)}
        {radial('pearlBloom', 'fffcde ffdea0 f69b51 bb5851', 0.36, 0.07, 0.94)}
        {radial('pinkBloom', 'ffcbbf ff8890 ef3862 851245', 0.27, 0.15, 0.91)}
        {linear('ribbon', '123848 3d9c90 176966 103946', 0.64, 0.35)}
        {radial('pollen', '724327 30243d 151a32', 0.31, 0.25, 0.8)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="124" cy="156" rx="68" ry="11" fill={url('grounded')} />
        <path d="M45 68L90 44L198 68L135 151L104 154Z" fill="#824c3c" stroke="#ffcd81" strokeWidth="1.5" />
        <g className="atelier-bouquet">
          {leaves.map(([x, y, r], i) => (
            <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + r + ') scale(.82)'}>
              <use href={'#' + sceneId + '-sprig'} />
            </g>
          ))}
          {flowers.map(([x, y, k, r], i) => (
            <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + k + ') rotate(' + r + ')'}>
              <g className={'atelier-bloom bloom-' + i}>
                {Array.from({ length: 7 }, (_, j) => (
                  <g key={j} transform={'rotate(' + j * 51.428 + ')'}>
                    <path
                      d="M0 0C-10-8 -14-19 -7-22Q-3-26 1-23C5-26 14-20 10-14C9-8 4-5 0 0Z"
                      fill={url(i % 3 === 1 ? 'pearlBloom' : i % 3 === 0 ? 'scarletBloom' : 'pinkBloom')}
                      stroke="#ffbe88"
                      strokeOpacity=".52"
                      strokeWidth=".52"
                    />
                    <path d="M0-5Q-5-12-4-21Q-1-12 1-9L5-17L1-4Z" fill="#ffe6a3" opacity=".33" />
                  </g>
                ))}
                <circle r="7.6" fill={url('pollen')} />
                {Array.from({ length: 16 }, (_, j) => (
                  <circle
                    key={j}
                    cx={Math.cos(j * 0.393) * 7}
                    cy={Math.sin(j * 0.393) * 7}
                    r={j % 2 ? 0.5 : 0.86}
                    fill="#ffd75c"
                  />
                ))}
                <path d="M-4-2Q-2-5 3-4M-3 0H-2M2 2L4 1" stroke="#978090" strokeWidth=".9" fill="none" />
              </g>
            </g>
          ))}
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <path
          d="M45 85L101 154L137 157L147 117Z"
          fill={url('bouquetWrap')}
          stroke="#ffdc9a"
          strokeWidth=".75"
        />
        <path
          d="M196 85L140 154L104 155L90 123Z"
          fill={url('bouquetWrap')}
          stroke="#ffdc9a"
          strokeWidth=".75"
        />
        <path
          d="M109 148L91 126L102 124L124 151L115 123L130 149L162 103L180 97L134 154Z"
          fill="#825339"
          opacity=".51"
        />
        <path d="M82 128Q118 136 158 125L150 136Q121 145 89 137Z" fill={url('ribbon')} />
        <g className="atelier-bow" fill={url('ribbon')} stroke="#8acbb1" strokeWidth=".75">
          <path d="M122 134Q86 107 98 129Q84 139 122 134Q155 138 142 126Q149 110 122 134Z" />
          <path d="M121 134Q106 149 87 147L99 153L98 160Q117 152 121 134Q138 155 151 157L148 149L155 143Q136 148 121 134Z" />
          <circle cx="121" cy="134" r="5.1" />
        </g>
      </SceneLayer>
    </>
  );
}
