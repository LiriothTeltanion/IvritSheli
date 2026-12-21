import type { SemanticHintStage } from '../../SemanticWordIllustration';

import { SceneLayer } from '../SemanticScenePrimitives';
import { paint, rand, Field } from './paint';

// Keep eye geometry and tail rig separate. The existing animation names are the contract.
export function Cat({ sceneId, hintStage }: { sceneId: string; hintStage: SemanticHintStage }) {
  const { url, linear, radial, clip } = paint(sceneId);
  const s = rand(87);
  const body =
    'M56 128Q51 96 69 85C94 65 143 55 165 80Q188 102 173 126Q167 140 132 138L78 137Q61 136 56 128Z';
  const head =
    'M49 66Q53 39 85 39Q113 38 123 66L125 75L128 82L124 81L126 89L121 87L123 92Q112 107 87 110Q65 108 51 94L47 94L49 87L43 90L46 83L41 83L46 75L44 72Z';
  const tail =
    'M135 134C155 146 199 141 205 117C211 98 196 92 204 82Q215 70 213 61C211 51 199 52 200 62C202 71 183 76 187 93C191 107 195 114 183 120Q170 127 134 117Z';
  const markings = '#7e3024';
  const mirror = (fn: (sign: number) => React.JSX.Element) =>
    [1, -1].map((sign) => (
      <g key={sign} transform={sign === 1 ? undefined : 'translate(170 0) scale(-1 1)'}>
        {fn(sign)}
      </g>
    ));
  const paw = ([x, y, k = 1]: number[], i: number) => (
    <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      <ellipse cx="0" cy="2.4" rx="22" ry="5.4" fill={url('grounded')} />
      <path
        d="M-16-1Q-16-12 -4-12 Q14-12 17-4Q19 2 11 3Q-7 6-14 3L-15 2Z"
        fill={url('cream')}
        stroke="#733423"
        strokeWidth=".55"
      />
      <path d="M-15-1 Q-15-7-7-10L2-9L-4-8L-2-7L-9-6Z" fill="#fff6ce" />
      <path d="M-9 3Q-11 0-8-4Q-9 0-7 3M-1 4Q-3-1 0-3Q-1 0 1 4" fill="#9b5836" />
    </g>
  );
  const eye = (sign: number) => (
    <>
      <path fill="#823729" d="M56 72Q65 59 79 74Q71 68 56 72Z" />
      <path d="M54.8 70Q62 67 69 68Q78 70 77 82Q60 87 56 74Z" fill="#401e26" />
      <path d="M57 72C66 67 77 71 75 81Q62 86 57 72Z" fill={url('iris')} />
      <ellipse cx={67 + sign * 0.7} cy="75.7" rx="4.6" ry="6.25" fill="#14151f" />
      <path d="M56 72Q68 65 76 75Q66 69 58 73Z" fill="#231b24" />
      <path d="M58 78Q64 87 76 82Q65 90 58 78Z" fill="#fff1bf" />
      <circle cx={67 - sign * 2.1} cy="73.5" r="1.95" fill="#fff6d7" />
      <circle cx={67 + sign * 2.4} cy="77" r=".8" fill="#82cddb" />
    </>
  );
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} street />
      <defs>
        {linear('tail', 'ffb75c f7963b c75427 8d3626 482033', 0.2, 1)}
        {radial('coat', 'fff0ac:0 fca349:.26 dc5b25:.59 9c3725:.83 602036:1', 0.39, 0.16, 0.81)}
        {radial('ginger', 'fff2ae:0 f9ad54:.26 e57831:.54 b33e21:.8 642036:1', 0.27, 0.21, 0.8)}
        {radial('brow', 'ffdb8e:0 ffaa4c:.35 e06b2d:.7 89242c:1', 0.48, 0.05, 0.83)}
        {radial('cream', 'fff9df ffe5b6 f0b474 b96044', 0.36, 0.18, 0.88)}
        {linear('tuft', 'ffdc9c f8bf79 be633e 7e332b', 0.23, 1)}
        {radial('iris', 'ffed86 9cd569 228774 103945', 0.52, 0.89, 0.82)}
        {linear('ear', 'fec07a ec784b c44845 692336', 0.38, 1)}
        {linear('shadowMask', '6b1c16:0:.65 8a2c23:.36:.77 9d3d25:1:0', 0.25, 1)}
        {clip('outline', head)}
        {clip('rear', body)}
        {clip('tailBounds', tail)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="128" cy="137" rx="110" ry="17" fill={url('grounded')} />
        <ellipse cx="123" cy="137" rx="82" ry="9" fill={url('grounded')} />
        <g className="semantic-art__motion-part semantic-art__prop-pivot semantic-art__prop-sway atelier-tail">
          <path d={tail} fill={url('tail')} stroke="#602432" strokeWidth="1" />
          <g clipPath={url('tailBounds')}>
            <path
              d="M194 64Q209 60 215 70L218 48L194 49ZM190 71Q197 70 211 81L207 87Q196 79 185 80ZM183 95Q197 90 205 93L210 99Q201 97 184 105ZM182 115Q197 114 208 120L205 129Q196 120 179 122ZM173 115Q183 132 177 144L165 144Q172 130 163 117Z"
              fill="#70202a"
            />
            <path
              d="M203 70Q192 85 191 91L193 96Q185 86 203 70M200 99Q210 116 194 126Q206 117 200 99"
              fill="#ffd076"
            />
          </g>
        </g>
        <path d={body} fill={url('coat')} stroke="#652030" strokeWidth=".8" />
        <g clipPath={url('rear')}>
          <path d="M70 85Q117 54 160 73Q131 64 115 77L116 74L105 80L106 75Z" fill="#ffe097" />
          <path
            d="M108 62Q124 72 120 94Q130 74 118 61ZM123 61Q143 74 131 99Q148 85 133 60ZM139 63Q160 78 151 92Q164 85 151 62ZM156 72Q169 84 166 92L180 94L175 75Z"
            fill={markings}
            opacity=".82"
          />
          <path fill="#6f2828" d="M159 106Q139 93 117 102Q109 116 117 130L153 137Z" />
          <path fill={url('ginger')} d="M120 128Q123 88 160 88Q185 89 176 113Q170 135 143 135L121 137Z" />
          <path
            fill="#772228"
            d="M178 91Q152 87 145 101Q168 92 181 105M182 111Q166 101 151 110Q166 109 179 120M175 125Q165 116 149 120Q161 121 168 130"
            opacity=".73"
          />
          <path d="M145 136C156 130 160 120 145 124L126 127L119 136Z" fill={url('cream')} />
          <path d="M104 113Q126 106 129 131Q138 130 153 131L161 139H79L57 103Z" fill={url('shadowMask')} />
          <g className="atelier-art-fine" fill="#ffe79e">
            {Array.from({ length: 160 }, (_, i) => {
              const x = 113 + s() * 65,
                y = 65 + s() * 65;
              return (
                <path
                  key={i}
                  d={'M' + x + ' ' + y + 'q2 0.2 ' + s() * 3 + ' 3l-1.6-1.8Z'}
                  opacity={s() * 0.41}
                />
              );
            })}
          </g>
        </g>
        <path
          d="M56 125Q50 94 67 86L107 82Q126 90 119 106L124 106L121 111Q125 117 122 124L125 122L121 130Q117 140 69 137Z"
          fill={url('tuft')}
        />
        <path
          d="M63 98Q71 110 82 112L76 109L91 111L105 105L101 111L114 105L108 113L112 112L100 119L105 119L94 124L97 126L84 130L73 126L79 126L66 116L70 116Z"
          fill={url('cream')}
        />
        <path d="M62 109Q64 124 72 130H55Z M112 109Q108 121 99 131H119Z" fill="#a85937" opacity=".82" />
        <path
          d="M58 121Q64 119 71 124M110 122Q118 115 124 120"
          fill="none"
          stroke="#6e2d27"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {[
          [64, 135, 1.04],
          [109, 136, 1.11],
        ].map(paw)}
        {mirror(() => (
          <>
            <path
              d="M50 65Q40 47 44 21Q45 16 51 19Q71 29 78 45Z"
              fill={url('ginger')}
              stroke="#8e3b2e"
              strokeWidth=".9"
            />
            <path d="M51 59Q44 40 47 24Q61 30 71 46Z" fill={url('ear')} />
            <path d="M51 57Q48 42 50 31Q61 37 60 46Z" fill="#773039" />
            <path d="M45.5 43Q44 28 46 20Q54 21 67 37Q57 29 49 26L50 28L47 26Z" fill="#ffe49c" />
            <path d="M51 61L47 39L53 50L51 41L57 49L57 43L61 48L65 43L70 46Z" fill="#ffd697" />
          </>
        ))}
        <path d={head} fill={url('brow')} stroke="#8d352b" strokeWidth=".75" />
        <g clipPath={url('outline')}>
          {mirror(() => (
            <>
              <path
                d="M45 91Q55 90 59 87Q53 94 49 94L56 95L52 97Q58 101 70 105L69 111H85V69L79 84Q72 94 52 82L48 82L51 85L43 82Z"
                fill={url('cream')}
              />
              <path d="M44 66Q53 49 66 48Q53 55 51 64L57 60Q49 69 44 72Z" fill="#ffcb72" />
              <path d="M52 66Q64 55 77 69L68 65L71 67L65 65L56 67Z" fill="#fff3bc" />
              <path
                d="M43 67Q51 67 58 74L46 70L49 73L41 71M43 75Q55 76 62 85Q47 79 42 81M48 88L60 86L53 91L47 92M60 39Q61 52 71 56Q65 51 67 40M69 38Q67 50 81 61L77 50L81 52L76 36Z"
                fill={markings}
              />
            </>
          ))}
          <path d="M80 34L85 54L90 34Z" fill="#873428" />
          <path d="M75 89Q84 83 85 67Q87 83 95 89L85 100Z" fill="#ffd593" />
          <path d="M63 45Q77 36 104 43L98 44L101 45Q86 39 63 45" fill="#ffdc8a" />
          <g className="atelier-art-fine">
            {Array.from({ length: 110 }, (_, i) => {
              const x = 45 + s() * 81,
                y = 39 + s() * 55,
                a = x > 85 ? 1 : -1;
              return (
                <path
                  key={i}
                  d={
                    'M' +
                    x +
                    ' ' +
                    y +
                    'l' +
                    a * s() * 2.9 +
                    ' ' +
                    (1.2 + s() * 1.9) +
                    'l' +
                    -a * 0.6 +
                    ' -.3Z'
                  }
                  fill={i % 5 ? '#ffe8a7' : '#883228'}
                  opacity={s() * 0.53}
                />
              );
            })}
          </g>
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="semantic-art__face-eyes atelier-gaze">{mirror(eye)}</g>
        {mirror(() => (
          <>
            <path d="M85 95Q84 103 73 100Q61 95 69 88Q78 83 85 91" fill={url('cream')} />
            <path
              d="M85 94Q81 100 74 96"
              fill="none"
              stroke="#572029"
              strokeLinecap="round"
              strokeWidth="1.15"
            />
            <g stroke="#fff1c9" fill="none" strokeWidth=".63" opacity=".94" strokeLinecap="round">
              <path d="M71 92Q49 86 25 92M70 94Q44 93 30 101M69 96Q46 101 39 110M67 60Q58 42 48 40M71 58Q64 43 61 42" />
            </g>
            <path d="M72 91h.1M74.5 93h.1M70 94h.1" stroke="#6f3c29" strokeWidth="1" strokeLinecap="round" />
          </>
        ))}
        <path d="M79 88Q85 86 91 88Q89 93 85 94Q81 93 79 88Z" fill="#672338" />
        <path d="M80 88Q85 86 90 88L85 91Z" fill="#e08771" />
        <path d="M81 88Q83 87 87 87.8L82 88.7Z" fill="#fee4ae" />
      </SceneLayer>
    </>
  );
}
