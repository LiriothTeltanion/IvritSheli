import type { SemanticHintStage } from '../../SemanticWordIllustration';

import { SceneLayer, PaintedRoom } from '../SemanticScenePrimitives';

// Scope paint servers to the owning scene so repeated cards never share gradients.
export function paint(id: string) {
  const url = (n: string) => 'url(#' + id + '-' + n + ')';
  const stops = (c: string) =>
    c.split(' ').map((a, i, s) => {
      const [color, offset, alpha] = a.split(':');
      return (
        <stop
          key={i}
          offset={offset || i / (s.length - 1)}
          stopColor={'#' + color}
          stopOpacity={alpha || 1}
        />
      );
    });
  const linear = (n: string, c: string, x2 = 1, y2 = 0) => (
    <linearGradient id={id + '-' + n} x1="0" y1="0" x2={x2} y2={y2}>
      {stops(c)}
    </linearGradient>
  );
  const radial = (n: string, c: string, cx = 0.5, cy = 0.5, r = 0.52) => (
    <radialGradient id={id + '-' + n} cx={cx} cy={cy} r={r}>
      {stops(c)}
    </radialGradient>
  );
  const clip = (n: string, d: string) => (
    <clipPath id={id + '-' + n}>
      <path d={d} />
    </clipPath>
  );
  return { url, linear, radial, clip };
}
// Seeded dots keep detail stable between replay frames and across devices.
export function rand(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}
export function Field({
  sceneId,
  hintStage,
  street = false,
  room = street ? 'scene-street' : 'scene-cafe',
  wash = street ? 0.68 : 0.91,
  glow = 1,
  focus = street ? 1.4 : 1.15,
}: {
  sceneId: string;
  hintStage: SemanticHintStage;
  street?: boolean;
  room?: string;
  wash?: number;
  glow?: number;
  focus?: number;
}) {
  const { url, linear, radial } = paint(sceneId);
  const t = rand(street ? 31 : 41);
  return (
    <>
      <defs>
        <clipPath id={sceneId + '-land'}>
          <rect x="7" y="7" width="226" height="166" rx="10" />
        </clipPath>
        <filter
          id={sceneId + '-lens'}
          x="-6%"
          y="-6%"
          width="112%"
          height="112%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={focus} />
        </filter>
        {radial('sun', 'fff6c5:0:.85 ffbb53:.34:.38 f99456:1:0', 0.21, 0.22, 0.56)}
        {linear('dusk', '0f243d:0:.35 102239:.5:.22 080e24:1:.75', 0.88, 0.23)}
        {linear('wall', 'f5bb70 ca7441 784346 442839', 0.04, 1)}
        {linear('shade', '322836:0:.16 162b3c:.53:.8 152238:1:.89', 0.78, 0.12)}
        {radial('grounded', '160c19:0:.97 251229:.57:.67 180927:1:0')}
      </defs>
      <SceneLayer name="context" minimumStage={0} hintStage={hintStage} grain={false}>
        <g clipPath={url('land')}>
          <rect width="240" height="180" fill="#876451" />
          <g filter={url('lens')} className="atelier-field">
            <PaintedRoom name={room} x={0} y={-1} width={240} height={184} />
          </g>
          <rect width="240" height="180" fill={url('dusk')} opacity={wash} />
          <rect width="240" height="170" fill={url('sun')} opacity={glow} />
          <g fill="#ffe2a0" opacity={0.6 * glow} className="atelier-motes">
            {Array.from({ length: 22 }, (_, i) => (
              <circle
                key={i}
                cx={14 + t() * 178}
                cy={15 + t() * 60}
                r={t() ** 2 * 2 + 0.16}
                opacity={t() * 0.46}
              />
            ))}
          </g>
          {street && (
            <>
              <path d="M0 118L240 113V180H0Z" fill={url('wall')} />
              <path d="M0 153L240 147V180H0Z" fill="#54353a" />
              <path d="M0 152L240 146L240 148L0 155Z" fill="#eda869" />
              <path
                d="M0 158L240 151M30 118L20 152V180M184 115L205 148V175"
                fill="none"
                stroke="#522e38"
                strokeWidth=".8"
              />
              <path
                d="M0 157L240 150M31 118L22 152V180M183 115L203 148V175"
                fill="none"
                stroke="#f5c087"
                strokeWidth=".65"
              />
              <path d="M0 118L240 113V180H0Z" fill={url('shade')} />
              <path
                fill="#122239"
                opacity=".54"
                d="M0 129 Q21 112 35 123 Q76 109 104 117 L240 113V127L79 133Q58 142 0 129"
              />
            </>
          )}
          <g fill="#ffefbc" className="atelier-art-fine">
            {Array.from({ length: 110 }, (_, i) => (
              <ellipse
                key={i}
                cx={8 + t() * 224}
                cy={121 + t() * 51}
                rx={t() ** 3 * 2 + 0.15}
                ry={t() * 0.32}
                opacity={t() * 0.36}
              />
            ))}
          </g>
        </g>
      </SceneLayer>
    </>
  );
}
