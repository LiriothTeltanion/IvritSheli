import { SceneLayer } from '../SemanticScenePrimitives';
import { Field, paint, rand } from './paint';
import type { IllustrationProps } from './catalog';

/** A bicycle shown in elevation. Hubs stay fixed; the spokes spin about
 * the two axle coordinates and the crank spins about its own bracket. */
export function Bicycle({ sceneId, hintStage }: IllustrationProps) {
  const { url, linear } = paint(sceneId);
  const wc = [60, 177] as const;
  const triangle = 'M60 113 95 66 114 114 60 113ZM95 66L154 61L114 114M154 57L177 113M96 69L89 51';
  return (
    <>
      <Field
        sceneId={sceneId}
        hintStage={hintStage}
        room="scene-street"
        glow={0.76}
        wash={0.63}
        focus={1.1}
      />
      <defs>
        {linear('wheelTyre', '43515f 142336 0d1525 2b3945', 0.2, 1)}
        {linear('copperCycle', 'ffea86 ffb53d fc7225 b72b14 b34423', 0.5, 0.79)}
        {linear('steelCycle', 'fce7b8 a6c7cd 37617a 0e243b', 0.6, 0.49)}
        {linear('leatherCycle', 'edba77 b45e3d 622739 2a1320', 0, 1)}
        {linear('laneCycle', '76ae9d 32887e 215961 162f40', 0.38, 0.8)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <path d="M8 132L232 125V164Q232 173 223 173H17Q8 173 8 164Z" fill={url('laneCycle')} />
        <path d="M9 134L232 127M11 168L230 161" stroke="#fff0b8" strokeWidth="1.5" opacity=".8" />
        <path
          d="M18 157L223 151"
          stroke="#f0ebc2"
          strokeDasharray="26 15"
          strokeWidth="2.7"
          className="atelier-lane"
          opacity=".78"
        />
        <ellipse cx="121" cy="148" rx="107" ry="6.4" fill={url('grounded')} />
        {wc.map((x) => (
          <g transform={'translate(' + x + ' 113)'} key={x}>
            <circle r="35" fill="none" stroke="#111420" strokeWidth="6.2" />
            <circle r="35" fill="none" stroke={url('wheelTyre')} strokeWidth="5.1" />
            <circle r="33.5" fill="none" stroke="#eed49c" strokeWidth="1.6" />
            <circle r="31.6" fill="none" stroke={url('steelCycle')} strokeWidth="1.7" />
            <g className="atelier-spokes">
              {Array.from({ length: 20 }, (_, i) => (
                <path
                  d="M0 0L0-31"
                  transform={'rotate(' + i * 18 + ')'}
                  key={i}
                  stroke="#d3e4e3"
                  opacity=".8"
                  strokeWidth=".53"
                />
              ))}
              <path d="M-3-25H3M-3 25H3" stroke="#ffb849" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            <circle r="4" fill={url('steelCycle')} />
            <circle r="1.2" fill="#fce5bf" />
          </g>
        ))}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={triangle} stroke="#7b291a" strokeWidth="6.2" />
          <path d={triangle} stroke={url('copperCycle')} strokeWidth="4.86" />
          <path
            d="M61 111L94 65L113 111M99 65L152 60L116 110M157 59L176 109"
            stroke="#ffe098"
            strokeWidth=".87"
          />
          <path d="M155 57L148 41L163 35L173 39M94 65L88 50" stroke="#172739" strokeWidth="5" />
          <path d="M155 56L149 41L163 35L173 39M93 65L88 50" stroke={url('steelCycle')} strokeWidth="3.7" />
          <path d="M157 39Q183 54 166 83" stroke="#101c29" strokeWidth=".98" />
          <path d="M164 35L176 40" stroke={url('leatherCycle')} strokeWidth="5" />
          <path d="M30 84Q64 58 91 91M154 82Q184 63 205 88" stroke="#183349" strokeWidth="3" />
          <path d="M30 83Q64 57 91 90M154 81Q184 62 205 87" stroke="#98d4bc" strokeWidth="1.2" />
          <path
            d="M57 109L115 104Q127 107 123 118Q120 124 114 124L57 117Q51 112 57 109Z"
            stroke="#bcbaa1"
            strokeWidth="1.9"
          />
        </g>
        <path
          d="M73 45Q80 42 90 46L103 47Q109 52 94 53L80 54Q72 54 73 45Z"
          fill={url('leatherCycle')}
          stroke="#472029"
          strokeWidth=".9"
        />
        <path d="M77 47Q85 45 95 49" stroke="#ffdf97" strokeWidth=".9" fill="none" />
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g transform="translate(114 114)">
          <g className="atelier-crank">
            <circle r="9" fill="#19232b" stroke="#ffe9b2" strokeWidth="1.4" />
            <circle r="6" fill="none" stroke="#a5cada" strokeDasharray="3 3" strokeWidth="2" />
            <path d="M-7-12L7 12" stroke="#ecd8b3" strokeWidth="2.2" />
            <path d="M-12-12H-3M2 12H12" stroke="#142238" strokeWidth="3.4" strokeLinecap="round" />
            <circle r="2" fill="#f2ae61" />
          </g>
        </g>
        <g className="atelier-bell">
          <path
            d="M153 38Q147 30 156 29Q162 30 161 35Z"
            fill={url('copperCycle')}
            stroke="#6b3716"
            strokeWidth=".75"
          />
          <path
            d="M160 24L166 18M165 29L176 26M151 22L149 16"
            fill="none"
            strokeWidth="1.7"
            strokeLinecap="round"
            stroke="#fff9cb"
            className="atelier-song"
          />
        </g>
        <circle cx="159" cy="59" r="4.8" fill="#ffe385" stroke="#4b271e" strokeWidth="1" />
        <path d="M163 58L227 42L228 76L163 60Z" fill="#ffe9a8" className="atelier-headlamp" />
      </SceneLayer>
    </>
  );
}

export function Train({ sceneId, hintStage }: IllustrationProps) {
  const { url, linear, radial } = paint(sceneId);
  const r = rand(114);
  return (
    <>
      <Field
        sceneId={sceneId}
        hintStage={hintStage}
        room="scene-train"
        wash={0.72}
        glow={0.72}
        focus={1.25}
      />
      <defs>
        {linear('rails', '93968e 4f4651 172434', 0.05, 0.89)}
        {linear('nose', 'fffbdc dddfd2 a6bec3 417498 234d69', 0.23, 1)}
        {linear('sideTrain', 'd2dee0 8499a9 516e87 2a4761', 0.3, 1)}
        {linear('frontWindow', '192437 155475 357f8f 1a485f 0a2034', 0.58, 0.7)}
        {linear('windowTrain', '295b75 12334c 101c30', 0.1, 0.83)}
        {linear('stripe', 'fb7145 c32415 88081a', 0.21, 1)}
        {radial('lights', 'fffef7:0:1 ffe782:.3:.87 ffb342:1:0')}
        <clipPath id={sceneId + '-station'}>
          <rect x="8" y="8" width="224" height="164" rx="9" />
        </clipPath>
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <g clipPath={url('station')}>
          <path d="M0 96L240 112V180H0Z" fill={url('rails')} />
          <path
            d="M-1 111L153 162M16 112L242 155M9 123L111 172M2 116L242 166"
            stroke="#c3bab2"
            strokeWidth="2.1"
            fill="none"
          />
          <path
            d="M4 135L109 177M26 164L233 137M143 176L239 154M23 109L191 149"
            stroke="#151627"
            strokeWidth="2.9"
          />
          <path
            d="M35 6V112M35 22L91 9M4 39L223 3M4 44L236 9"
            fill="none"
            stroke="#122936"
            strokeWidth="1.9"
          />
          <g className="atelier-train">
            <ellipse cx="117" cy="130" rx="119" ry="23" fill={url('grounded')} />
            <path
              d="M19 77L148 43L158 134L18 108Z"
              fill={url('sideTrain')}
              stroke="#273745"
              strokeWidth="1.1"
            />
            <path d="M20 96L147 103V112L20 100Z" fill={url('stripe')} />
            <path d="M19 76L143 41L169 39L169 46L20 80Z" fill="#ecede1" />
            <path d="M20 104L155 125V140L20 110Z" fill="#152434" />
            {[27, 35, 45, 58, 72, 91, 116].map((x, i) => {
              const w = (x - 12) * 0.187 + 1.5,
                y = 85 - (x - 18) * 0.2;
              return (
                <g key={i}>
                  <path
                    d={
                      'M' +
                      x +
                      ' ' +
                      y +
                      'l' +
                      w +
                      ' ' +
                      -w * 0.2 +
                      'v' +
                      (95 - y + w * 0.2) +
                      'l' +
                      -w +
                      ' -1Z'
                    }
                    fill={url('windowTrain')}
                    stroke="#2a4863"
                    strokeWidth=".6"
                  />
                  <path
                    d={'M' + (x + 1) + ' ' + (y + 1) + 'l' + w * 0.4 + ' -1L' + (x + 2) + ' 91Z'}
                    fill="#76bcbe"
                    opacity=".64"
                  />
                  {i % 2 === 0 && (
                    <ellipse
                      cx={x + w / 2}
                      cy={108 + (x - 20) * 0.23}
                      rx={w * 0.34}
                      ry={w * 0.4}
                      fill="#0c1926"
                      stroke="#344455"
                      strokeWidth="1.7"
                    />
                  )}
                  {i === 3 || i === 5 ? (
                    <path
                      d={'M' + (x - 2) + ' ' + (y - 6) + 'v' + (112 - y + i * 2)}
                      stroke="#162e4a"
                      strokeWidth="1"
                    />
                  ) : null}
                </g>
              );
            })}
            <path
              d="M143 44Q157 32 184 40Q204 44 215 81L218 111Q216 132 206 137Q178 144 148 134Q139 130 137 114L136 64Q137 48 143 44Z"
              fill={url('nose')}
              stroke="#1c374e"
              strokeWidth=".8"
            />
            <path
              d="M142 51Q172 35 197 52L212 85Q184 99 143 88Z"
              fill={url('frontWindow')}
              stroke="#112637"
              strokeWidth="2.8"
            />
            <path
              d="M145 52L164 47L147 76ZM170 47L181 47L153 89L148 88ZM185 47L191 48L164 91L158 91Z"
              fill="#a4d8d3"
              opacity=".39"
            />
            <path d="M140 103Q183 119 217 102V112Q176 126 141 111Z" fill={url('stripe')} />
            <path d="M140 115Q179 131 218 115L210 137Q171 149 148 134Z" fill="#162439" />
            <path d="M151 93L169 97L166 105L149 102ZM202 96L214 91V100L202 104Z" fill="#182334" />
            <path d="M153 96L165 99M204 98L212 95" stroke="#ffe8ab" strokeWidth="2.7" strokeLinecap="round" />
            <path d="M162 122L194 123L190 137L165 135Z" fill="#131725" stroke="#647981" />
            <path d="M169 125L185 126V133L169 132Z" fill="#69747e" />
            <path d="M160 84L183 68M194 84L201 71" stroke="#121c2a" strokeWidth="1.3" />
            <path
              d="M140 45Q168 31 192 44M146 52Q167 41 190 49"
              stroke="#ffffe2"
              strokeWidth="1.2"
              fill="none"
            />
          </g>
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-train">
          <g className="atelier-lamps">
            <circle cx="159" cy="98" r="16" fill={url('lights')} />
            <circle cx="207" cy="97" r="15" fill={url('lights')} />
          </g>
          <path
            d="M159 27L166 35M170 26L183 35L145 35L159 27M154 26L180 22"
            stroke="#142333"
            fill="none"
            strokeWidth="2"
          />
          <path d="M152 24L181 21" stroke="#ffcf8c" strokeWidth="1" />
        </g>
        <g className="atelier-speed" fill="none" stroke="#fffcc0" strokeWidth="1.3" strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={'M' + (12 + r() * 43) + ' ' + (64 + r() * 56) + 'l' + (12 + r() * 12) + ' -2'} />
          ))}
        </g>
      </SceneLayer>
    </>
  );
}
