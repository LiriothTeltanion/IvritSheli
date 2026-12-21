import { SceneLayer } from '../SemanticScenePrimitives';
import { Field, paint, rand } from './paint';
import type { IllustrationProps } from './catalog';

function Gulls() {
  return (
    <g className="atelier-gulls" stroke="#213749" strokeWidth="1.5" strokeLinecap="round" fill="none">
      <path d="M30 49Q36 45 42 52Q45 44 52 44M54 36Q58 34 63 38Q66 32 71 33M48 62Q51 61 55 63Q57 60 60 59" />
    </g>
  );
}

export function Sun({ sceneId, hintStage }: IllustrationProps) {
  const { radial, linear, url } = paint(sceneId);
  const t = rand(16);
  return (
    <>
      <Field room="scene-sun" wash={0.22} glow={0.24} focus={0.45} {...{ sceneId, hintStage }} />
      <defs>
        {linear('day', '07577f:0:.85 27a8c1:.37:.67 fff0a1:.71:.96 ff8662:1:1', 0, 1)}
        {radial('outer', 'fffbd1:0:1 ffd94b:.37:.7 ffa821:.55:.38 ff9a13:1:0')}
        {radial('orb', 'ffffff fffbc1 ffea57 ff9a1a', 0.39, 0.3, 0.78)}
        {linear('sand', 'ffe7a7 ffbe55 c77740', 0.25, 1)}
        {linear('rear', 'c67157 7c4447 323d56', 0.7, 0.8)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <g clipPath={url('land')}>
          <rect width="240" height="180" fill={url('day')} />
          <circle cx="123" cy="73" r="109" fill={url('outer')} />
          <g className="atelier-rays">
            {Array.from({ length: 32 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${i * 11.25} 123 73)`}
                d={`M120 31L123 ${i % 2 ? 17 : 5}L126 31Z`}
                fill="#fff4aa"
                opacity={i % 2 ? 0.42 : 0.78}
              />
            ))}
          </g>
          <g className="atelier-orb">
            <circle cx="123" cy="73" r="39" fill="#ffdc42" stroke="#fffab1" strokeWidth="1.3" />
            <circle cx="123" cy="73" r="36.5" fill={url('orb')} />
          </g>
          <path d="M7 123L36 112L53 114L83 109L111 121L142 123L196 103L234 114V173H7Z" fill="#c37955" />
          <path d="M6 131Q51 115 118 134Q166 118 192 113Q212 116 237 124V173H6Z" fill={url('sand')} />
          <path
            d="M45 122Q88 130 121 144Q160 138 186 129Q204 122 233 121Q191 136 173 161H7V153Q83 150 104 142Q61 128 45 122"
            fill={url('rear')}
          />
          <path d="M4 151Q47 143 102 152Q180 136 241 137V180H4Z" fill={url('sand')} />
          <path d="M6 146Q38 142 117 153Q203 146 239 145Q207 150 182 159L226 173H0Z" fill={url('rear')} />
          {Array.from({ length: 47 }, (_, i) => (
            <path
              key={i}
              d={`M${10 + t() * 197} ${153 + t() * 19}l${t() * 16 + 1} -.6`}
              stroke="#ffcf88"
              strokeWidth=".65"
              opacity={t() * 0.6}
            />
          ))}
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <Gulls />
        <g className="atelier-flare" fill="white">
          <path d="M149 31L151 44L165 46L151 48L149 62L147 48L133 46L147 44Z" />
          <circle cx="173" cy="26" r="5" opacity=".67" />
          <circle cx="82" cy="116" r="7" opacity=".43" />
        </g>
      </SceneLayer>
    </>
  );
}

export function Sea({ sceneId, hintStage }: IllustrationProps) {
  const { linear, url } = paint(sceneId);
  const t = rand(242);
  return (
    <>
      <Field room="scene-sea" glow={0.42} wash={0.3} focus={0.48} {...{ sceneId, hintStage }} />
      <defs>
        {linear('tidal', '236390 309ac0 00b29f 085580 0d2d59', 0, 1)}
        {linear('deep', '25d6cd 0d82a9 053460', 0.33, 0.81)}
        {linear('surf', 'a5fffb 12c5bb 027aa4 062e59', 0.34, 0.77)}
        {linear('sail', 'fffbcf ffffff f29551', 0.78, 0.46)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <g clipPath={url('land')}>
          <path d="M0 68H240V180H0Z" fill={url('tidal')} />
          {Array.from({ length: 68 }, (_, i) => (
            <path
              key={i}
              d={`M${t() * 235} ${70 + t() * 37}l${t() * 16 + 1} -.5`}
              stroke="#dcffff"
              strokeWidth={t() * 1.2 + 0.32}
              opacity={t() * 0.7}
            />
          ))}
          <g className="atelier-sail">
            <path d="M168 80L167 29" stroke="#253a4a" strokeWidth="1.2" />
            <path
              d="M166 33L144 74L166 71ZM170 41Q191 57 190 74L170 71Z"
              fill={url('sail')}
              stroke="#fff9da"
              strokeWidth=".68"
            />
            <path d="M167 29L157 33L167 35M142 77H193Q188 86 174 85L151 84Z" fill="#a43829" />
            <path d="M148 78L190 79" stroke="white" strokeWidth="2" />
          </g>
          <g className="atelier-tide">
            <path d="M-30 82Q17 101 55 92Q108 83 143 94Q198 101 271 76V181H-30Z" fill={url('deep')} />
            <path
              d="M-30 82Q17 101 55 92Q108 83 143 94Q198 101 271 76"
              stroke="#9befee"
              strokeWidth="1.3"
              fill="none"
            />
            <path
              d="M-28 135C54 133 64 52 149 104Q117 97 128 118Q181 136 270 105V197H-28Z"
              fill={url('surf')}
            />
            <path
              d="M-19 133C39 135 60 86 92 88Q107 80 124 90L115 91Q131 88 152 106Q137 102 136 107Q129 103 127 111L122 104L109 110L114 103L84 102L92 99Q75 96 61 108Q27 129 -19 133"
              fill="#ecfff3"
            />
            <path
              d="M-20 143Q41 138 98 106M15 152Q76 138 89 116M104 135Q84 117 119 112M135 148Q112 143 116 129M147 128Q165 138 237 117"
              stroke="#91fff0"
              strokeWidth="1.2"
              fill="none"
            />
            <path d="M-16 140Q37 164 81 137Q108 122 158 137Q211 150 262 124V193H-16Z" fill={url('surf')} />
            <path
              d="M-16 140Q37 164 81 137Q108 122 158 137Q211 150 262 124"
              fill="none"
              stroke="#d5fff9"
              strokeWidth="2.7"
            />
            {Array.from({ length: 67 }, (_, i) => (
              <circle
                key={i}
                cx={107 + t() * 62}
                cy={90 + t() * 34}
                r={t() ** 3 * 2 + 0.2}
                fill="#f1fff2"
                opacity={0.35 + t() * 0.64}
              />
            ))}
            {Array.from({ length: 26 }, (_, i) => (
              <path
                key={i}
                d={`M${t() * 245} ${145 + t() * 31}q8 4 24 -.4`}
                stroke="#bcfff3"
                strokeWidth={t() * 1.3 + 0.23}
                opacity={t() * 0.74}
                fill="none"
              />
            ))}
          </g>
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <Gulls />
        <g className="atelier-foam" fill="#faffdf">
          {Array.from({ length: 32 }, (_, i) => (
            <circle key={i} cx={124 + t() * 54} cy={85 + t() * 28} r={t() ** 3 * 2.6 + 0.46} />
          ))}
        </g>
      </SceneLayer>
    </>
  );
}

export function Summer({ sceneId, hintStage }: IllustrationProps) {
  const { linear, url, radial, clip } = paint(sceneId);
  const t = rand(7);
  const melon = 'M95 35L166 114Q108 164 30 116Z';
  return (
    <>
      <Field room="scene-summer" glow={0.62} wash={0.42} focus={1.2} {...{ sceneId, hintStage }} />
      <defs>
        {linear('rind', '134638 45973c 9bce4c 429035 0b3d35', 1, 0.06)}
        {radial('fruit', 'ff9654 ff4340 e8223e ac1435', 0.21, 0.18, 0.92)}
        {linear('skin', 'fff2a4 fff6c3 bdda67 56863c', 0.05, 1)}
        {linear('seeds', 'fff0b3 612735 300d28', 0.7, 0.51)}
        {clip('melon', melon)}
      </defs>
      <SceneLayer name="meaning" minimumStage={1} hintStage={hintStage}>
        <ellipse cx="128" cy="143" rx="108" ry="23" fill={url('grounded')} />
        <g className="atelier-backSlice">
          <g transform="rotate(15 160 102)">
            <path d="M154 44L220 117L216 129Q162 166 100 131L99 118Z" fill={url('rind')} />
            <path d="M154 44L220 117Q173 155 99 118Z" fill={url('skin')} />
            <path d="M154 44L212 107Q159 143 106 109Z" fill={url('fruit')} />
            {Array.from({ length: 11 }, (_, i) => (
              <ellipse
                key={i}
                cx={134 + t() * 53}
                cy={87 + t() * 25}
                rx="1.55"
                ry="3.2"
                fill={url('seeds')}
              />
            ))}
          </g>
        </g>
        <g className="atelier-slice">
          <path d="M24 121L93 36L108 36L178 116L174 130Q109 178 31 136Z" fill={url('rind')} />
          <path d="M94 36L108 36L178 116L168 122Z" fill="#a41c32" />
          <path d="M95 35L171 120Q116 171 24 121Z" fill={url('skin')} />
          <path d={melon} fill={url('fruit')} />
          <g clipPath={url('melon')}>
            <path d="M76 51L97 35L49 120L26 116M109 45L130 122L115 124" fill="#ffe991" opacity=".19" />
            {Array.from({ length: 173 }, (_, i) => (
              <circle
                key={i}
                cx={34 + t() * 128}
                cy={43 + t() * 91}
                r={t() ** 2 * 1.6 + 0.25}
                fill={i % 3 ? '#ffca63' : '#8e1434'}
                opacity={t() * 0.56}
              />
            ))}
          </g>
          <path d="M32 118Q109 160 165 115" stroke="#ffca9b" strokeWidth="2" fill="none" />
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              d="M-1 -3Q5 1 1 4Q-5 3 -1 -3"
              transform={`translate(${53 + (i % 7) * 13 + Math.floor(i / 7) * 8} ${(i < 7 ? 119 : 100) - Math.abs((i % 7) - 3) * 5}) rotate(${(3 - (i % 7)) * 11})`}
              fill={url('seeds')}
            />
          ))}
          <path
            d="M48 136L51 141M65 141L68 148M88 148L89 153M111 148V154M128 144L127 150M146 137L148 142"
            stroke="#2e5935"
            strokeWidth="4.5"
            opacity=".67"
          />
        </g>
      </SceneLayer>
      <SceneLayer name="anchor" minimumStage={2} hintStage={hintStage}>
        <g className="atelier-juice" fill="#ffb45b" stroke="#fff9a8" strokeWidth=".75">
          <circle cx="43" cy="68" r="3" />
          <circle cx="33" cy="74" r="2" />
          <circle cx="118" cy="34" r="2.4" />
          <circle cx="136" cy="27" r="3.5" />
          <circle cx="199" cy="76" r="3" />
        </g>
      </SceneLayer>
    </>
  );
}
