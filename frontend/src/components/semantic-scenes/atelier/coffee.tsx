import type { SemanticHintStage } from '../../SemanticWordIllustration';

import { SceneLayer } from '../SemanticScenePrimitives';
import { paint, rand, Field } from './paint';

// Daylight and dusk share the same glaze. Only the original steam group moves.
export function Coffee({ sceneId, hintStage }: { sceneId: string; hintStage: SemanticHintStage }) {
  const { url, linear, radial, clip } = paint(sceneId);
  const s = rand(876);
  const body = 'M53 71C53.8 99 65 122 88 130Q92 137 111 137Q130 137 135 130C158 121 168 96 169 71Z';
  const handle =
    'M159 82C188 62 201 83 191 99C184 110 166 111 151 117L150 109C164 102 178 102 182 92C186 83 176 80 163 92Z';
  const leaf = 'M0 0Q-3-3 -2-6Q1-5 0 0ZM0 0Q2-4 5-4Q5-1 0 0Z';
  const bean = ([x, y, angle = 0, scale = 1]: number[], i: number) => (
    <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')'}>
      <ellipse cy="2" rx="9" ry="5.3" fill={url('grounded')} />
      <path d="M-8 1C-8-5 4-7 7-3S5 4 0 5S-8 5-8 1Z" fill={url('bean')} stroke="#321412" strokeWidth=".45" />
      <path d="M-7.5 1.7Q-4-1 .5.3Q4 1.4 7.4-2" fill="none" stroke="#301515" strokeWidth="1.2" />
      <path d="M-7 2Q-4 0-1 .5M2.2 1.1Q5 1 7-1" fill="none" stroke="#d48646" strokeWidth=".45" />
      <path d="M-5-1.6Q-1-4 3-3.5" fill="none" stroke="#ffcf97" opacity=".68" strokeWidth=".8" />
    </g>
  );
  return (
    <>
      <Field sceneId={sceneId} hintStage={hintStage} />
      <defs>
        {linear(
          'glaze',
          '104454:0 269289:.09 4abab0:.21 208c8d:.36 0b5866:.56 0b3648:.8 14566a:.94 2e988e:1',
        )}
        {linear('china', 'fff1c3:0 e5ac5d:.17 a67547:.39 704233:.74 f7bf6b:1', 0.03, 1)}
        {linear('gold', 'ffe7a6 a77535 edb659 ffecb3 a95a22 dfa450 f8dda3')}
        {linear('rim', 'e59d4f ffffd8 ffe6af fff5d3 d0915f 956349 ffe2a4')}
        {linear('soft', 'ffde9c:0:.4 0e3e42:.33:0 030d27:.8:.57 231326:1:.91', 0, 1)}
        {linear('shine', 'ebfffd:0:.93 62c8cb:.85:0', 0, 1)}
        {linear('handle', 'ffde9a 51c0a7 146d70 083a4c 041f36 287384', 0.21, 1)}
        {radial('plate', '0c2532:0 1a525b:.49 167174:.66 11435a:.77 37948e:.91 7dc7ae:1')}
        {radial('brew', '1a0b12:0 2b1010:.52 572714:.81 a75620:.9 d4873d:1', 0.53, 0.59, 0.56)}
        {radial('bean', 'de9f63 9b4824 56251e 270d15', 0.28, 0.22, 0.78)}
        {linear('mist', 'fff5cd:0:0 fff6dc:.25:.7 fbf8ef:.65:.89 d9feff:1:.24', 0.01, 1)}
        {clip('cup', body)}
        <clipPath id={sceneId + '-drink'}>
          <ellipse cx="111" cy="73" rx="51.1" ry="13.2" />
        </clipPath>
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="123" cy="144" rx="102" ry="22" fill={url('grounded')} />
        <path d="M33 132Q36 155 111 156Q186 155 190 132Z" fill={url('glaze')} />
        <path d="M37 138Q59 159 145 152Q101 160 54 148Z" fill="#070f26" opacity=".74" />
        <ellipse
          cx="111.5"
          cy="132.8"
          rx="78.5"
          ry="20.8"
          fill={url('plate')}
          stroke={url('rim')}
          strokeWidth="1.4"
        />
        <ellipse
          cx="111.5"
          cy="133.4"
          rx="74.3"
          ry="17.8"
          fill="none"
          stroke={url('gold')}
          strokeWidth=".6"
        />
        <ellipse cx="112" cy="134" rx="52.5" ry="12.8" fill="none" stroke="#76c9ae" strokeWidth=".65" />
        <path d="M41 135Q42 126 70 122Q53 125 41 135M61 145Q83 149 115 149Q77 150 61 145" fill="#c7ffdc" />
        <ellipse cx="119" cy="134" rx="57" ry="12.3" fill={url('grounded')} />
        <path d={handle} fill={url('handle')} stroke="#12303a" strokeWidth=".8" />
        <path
          d="M165 80C198 66 199 97 177 105M157 108Q184 103 183 89"
          fill="none"
          stroke={url('rim')}
          strokeWidth=".95"
        />
        <path fill="#d5fcdf" d="M165 81Q183 72 190 82Q183 76 165 84Z" />
        <path d={body} fill={url('glaze')} />
        <g clipPath={url('cup')}>
          <path d={body} fill={url('soft')} />
          <path d="M56 74Q62 114 87 126Q69 109 69 81Z" fill={url('shine')} opacity=".78" />
          <path d="M75 84Q77 103 85 117L83 85Z M87 85L90 111L91 87Z" fill={url('shine')} opacity=".49" />
          <path d="M145 86Q145 107 135 121Q157 109 161 80Z" fill="#1a7b7e" opacity=".35" />
          <g className="atelier-art-fine">
            {Array.from({ length: 320 }, (_, i) => (
              <circle
                key={i}
                cx={54 + s() * 111}
                cy={83 + s() * 51}
                r={s() ** 3 * 0.52 + 0.06}
                fill={i % 4 ? '#ffe0a3' : '#051125'}
                opacity={0.12 + s() * 0.4}
              />
            ))}
          </g>
          <path
            d="M50 82C69 100 151 104 173 81M50 96Q110 133 174 94M82 126Q111 136 140 126M87 131Q111 138 137 130"
            fill="none"
            stroke={url('gold')}
            strokeWidth=".75"
          />
          <path
            d="M52 83C69 103 151 106 172 82"
            fill="none"
            stroke="#b1e7ca"
            opacity=".62"
            strokeWidth=".55"
          />
          <g fill={url('gold')}>
            {Array.from({ length: 15 }, (_, i) => {
              const x = 56 + 7.75 * i;
              const q = (x - 111) / 55;
              return (
                <g
                  key={i}
                  transform={'translate(' + x + ' ' + (111 - 15 * q * q) + ') rotate(' + -q * 27 + ')'}
                >
                  <path d={leaf} />
                  <circle cy="1.4" r=".66" />
                </g>
              );
            })}
          </g>
          <path d="M55 94Q108 127 167 95" stroke="#ffdda0" strokeWidth=".55" opacity=".84" fill="none" />
        </g>
        <ellipse
          cx="111"
          cy="71"
          rx="58.3"
          ry="18.1"
          fill={url('china')}
          stroke={url('rim')}
          strokeWidth="1.5"
        />
        <ellipse
          cx="111"
          cy="71"
          rx="55.4"
          ry="16.1"
          fill="none"
          stroke="#754629"
          opacity=".76"
          strokeWidth=".8"
        />
        <path d="M54 71Q65 53 116 53Q64 53 52 69Z" fill="#fffadf" />
        <ellipse cx="111" cy="73" rx="51.1" ry="13.2" fill={url('brew')} />
        <g clipPath={url('drink')}>
          <path
            fill="#de913e"
            opacity=".8"
            d="M56 74C62 64 80 60 107 61S150 62 164 69C147 65 136 66 118 64C115 64 75 61 73 73Q76 81 103 82Q63 84 56 74"
          />
          <path
            d="M66 75C73 57 149 69 141 72Q134 75 125 72Q151 75 154 69M91 82Q127 85 146 77Q159 72 149 70M72 77Q83 81 94 80"
            stroke="#ffd68b"
            strokeWidth=".66"
            fill="none"
            opacity=".82"
          />
          <path
            fill="#f7bf66"
            d="M67 71Q80 66 92 66L83 68L80 70L90 70L82 71L75 74M101 66Q112 65 120 67H101Z"
          />
          <g className="atelier-art-fine">
            {Array.from({ length: 116 }, (_, i) => {
              const a = s() * 6.283,
                r = 0.8 + s() * 0.2,
                b = s() ** 4 * 1.25 + 0.13;
              return (
                <ellipse
                  key={i}
                  cx={111 + Math.cos(a) * 50 * r}
                  cy={73 + Math.sin(a) * 12.75 * r}
                  rx={b}
                  ry={b * 0.56}
                  fill={i % 3 ? '#ffda94' : '#3e1914'}
                  opacity={s() * 0.65 + 0.25}
                />
              );
            })}
          </g>
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <ellipse
          className="atelier-ring"
          cx="111"
          cy="73"
          rx="39"
          ry="9"
          stroke="#ffdf9f"
          fill="none"
          strokeWidth=".9"
        />
        <g className="semantic-art__steam semantic-art__motion-part" stroke="none">
          <g fill={url('mist')} className="atelier-aroma">
            <path d="M89 72C75 58 107 55 89 42C78 34 91 25 90 20C90 27 85 34 96 40C114 51 79 60 89 72Z" />
            <path d="M104 71C97 56 133 53 107 37C94 28 101 18 118 10C102 23 109 28 116 33C145 53 104 54 104 71Z" />
            <path d="M124 69C147 57 121 54 133 39Q141 32 134 24Q148 32 139 43C131 54 153 61 124 69Z" />
          </g>
        </g>
        {[
          [181, 147, -20, 1],
          [195, 143, 35, 0.89],
          [196, 152, -24, 0.82],
          [171, 154, 22, 0.76],
          [48, 151, -37, 0.96],
        ].map(bean)}
      </SceneLayer>
    </>
  );
}
