// Module: avatar lights
// Purpose: Draw the twelve lights a learner can earn to shine behind their avatar.
// Notes: Drawn with code, not painted, so they stay sharp at any size and add nothing to the download. Every position comes
//        from a fixed sequence: the same avatar always looks the same.

/** How many lights there are. Zero means none. */
export const AURAS = 12;

const TAU = Math.PI * 2;
const GOLD = '#ffd873';
const PARTY = ['#ffd873', '#ff8a5c', '#5fe0cf', '#7ba7ff', '#ff8fc0', '#c5f08a'];
const RAINBOW = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'];
const LETTERS = 'אבגדהוזחטילמנספצקרשת';

type Context = CanvasRenderingContext2D;
type Spot = { x: number; y: number; turn: number; scale: number; index: number };

/** Spots around the head and shoulders, where the figure does not hide them. */
function spots(count: number, seed: number): Spot[] {
  return Array.from({ length: count }, (_, index) => {
    const chance = (salt: number): number => {
      const wave = Math.sin((index + 1) * 12.9898 + (seed + salt) * 78.233) * 43758.5453;
      return wave - Math.floor(wave);
    };
    // An arch from one shoulder to the other over the head.
    const angle = Math.PI * (0.94 + (1.12 * (index + 0.5 + (chance(1) - 0.5) * 0.7)) / count);
    const reach = 0.36 + chance(2) * 0.13;
    return { x: 0.5 + Math.cos(angle) * reach, y: 0.47 + Math.sin(angle) * reach * 0.98, turn: (chance(3) - 0.5) * 1.1, scale: 0.7 + chance(4) * 0.7, index };
  });
}

function glow(context: Context, size: number, color: string, blur: number): void {
  context.shadowColor = color;
  context.shadowBlur = size * blur;
}

function star(context: Context, radius: number, points = 4, waist = 0.3): void {
  context.beginPath();
  for (let step = 0; step < points * 2; step += 1) {
    const reach = step % 2 ? radius * waist : radius;
    const angle = (step / (points * 2)) * TAU - Math.PI / 2;
    context.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  context.closePath();
  context.fill();
}

function heart(context: Context, r: number): void {
  context.beginPath();
  context.moveTo(0, r);
  context.bezierCurveTo(-r * 1.7, -r * 0.2, -r * 0.8, -r * 1.25, 0, -r * 0.45);
  context.bezierCurveTo(r * 0.8, -r * 1.25, r * 1.7, -r * 0.2, 0, r);
  context.fill();
}

function petal(context: Context, r: number): void {
  context.beginPath();
  context.moveTo(0, r);
  context.quadraticCurveTo(-r, 0, 0, -r);
  context.quadraticCurveTo(r, 0, 0, r);
  context.fill();
}

function write(context: Context, text: string, height: number): void {
  context.font = `800 ${height}px "Noto Sans Hebrew", "Segoe UI Symbol", Arial, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, 0, 0);
}

/** Draw one shape at every spot, each in its own place, turn and size. */
function scatter(context: Context, size: number, count: number, seed: number, draw: (spot: Spot) => void): void {
  for (const spot of spots(count, seed)) {
    context.save();
    context.translate(spot.x * size, spot.y * size);
    context.rotate(spot.turn);
    context.scale(spot.scale, spot.scale);
    draw(spot);
    context.restore();
  }
}

function ring(context: Context, size: number, radius: number, width: number, stroke: string | CanvasGradient): void {
  context.beginPath();
  context.arc(size / 2, size * 0.45, size * radius, 0, TAU);
  context.lineWidth = size * width;
  context.strokeStyle = stroke;
  context.stroke();
}

function fade(context: Context, size: number, inner: number, outer: number, stops: readonly string[]): void {
  const light = context.createRadialGradient(size / 2, size * 0.44, size * inner, size / 2, size * 0.44, size * outer);
  stops.forEach((color, index) => light.addColorStop(index / (stops.length - 1), color));
  context.fillStyle = light;
  context.fillRect(0, 0, size, size);
}

const DRAW: ReadonlyArray<(context: Context, size: number) => void> = [
  // 1 · warm halo
  (context, size) => {
    fade(context, size, 0.1, 0.56, ['rgb(255 226 140 / .95)', 'rgb(255 190 90 / .5)', 'rgb(255 170 70 / 0)']);
  },
  // 2 · twinkling stars
  (context, size) => scatter(context, size, 11, 2, () => {
    glow(context, size, GOLD, 0.035);
    context.fillStyle = '#fff6d8';
    star(context, size * 0.042);
  }),
  // 3 · hearts
  (context, size) => scatter(context, size, 10, 3, ({ index }) => {
    glow(context, size, 'rgb(120 0 40 / .5)', 0.015);
    context.fillStyle = ['#ff5d7e', '#ff8fa8', '#ffd0d9'][index % 3]!;
    heart(context, size * 0.036);
  }),
  // 4 · melody
  (context, size) => scatter(context, size, 9, 4, ({ index }) => {
    glow(context, size, 'rgb(10 20 60 / .7)', 0.015);
    context.fillStyle = PARTY[index % PARTY.length]!;
    write(context, index % 2 ? '♪' : '♫', size * 0.125);
  }),
  // 5 · Tel Aviv neon
  (context, size) => {
    const tube = context.createLinearGradient(0, 0, size, size);
    tube.addColorStop(0, '#39f3ff');
    tube.addColorStop(1, '#ff4fd8');
    glow(context, size, '#ff4fd8', 0.07);
    ring(context, size, 0.4, 0.02, tube);
    glow(context, size, '#39f3ff', 0.05);
    ring(context, size, 0.4, 0.006, '#ffffff');
  },
  // 6 · confetti
  (context, size) => scatter(context, size, 26, 6, ({ index, turn }) => {
    context.fillStyle = PARTY[index % PARTY.length]!;
    context.rotate(turn * 3);
    context.fillRect(-size * 0.02, -size * 0.009, size * 0.04, size * 0.018);
  }),
  // 7 · almond petals
  (context, size) => scatter(context, size, 17, 7, ({ index, turn }) => {
    glow(context, size, 'rgb(90 20 60 / .4)', 0.012);
    context.fillStyle = ['#ffe3ec', '#ffc2d6', '#ff9dbd'][index % 3]!;
    context.rotate(turn * 2.4);
    petal(context, size * 0.032);
  }),
  // 8 · alef-bet
  (context, size) => scatter(context, size, 11, 8, ({ index }) => {
    glow(context, size, '#1fd6c4', 0.03);
    context.fillStyle = index % 2 ? '#fff3cf' : '#a5fff2';
    write(context, LETTERS[(index * 7) % LETTERS.length]!, size * 0.105);
  }),
  // 9 · rainbow after the rain
  (context, size) => {
    context.globalAlpha = 0.86;
    glow(context, size, 'rgb(255 255 255 / .6)', 0.02);
    RAINBOW.forEach((color, index) => ring(context, size, 0.475 - index * 0.024, 0.025, color));
  },
  // 10 · fireworks
  (context, size) => {
    const bursts: ReadonlyArray<readonly [number, number, number, string]> = [[0.2, 0.24, 0.17, '#ff8a5c'], [0.8, 0.2, 0.18, '#5fe0cf'], [0.5, 0.09, 0.13, '#ffd873'], [0.11, 0.56, 0.1, '#ff8fc0'], [0.9, 0.52, 0.11, '#7ba7ff']];
    context.lineCap = 'round';
    for (const [x, y, reach, color] of bursts) {
      glow(context, size, color, 0.03);
      context.strokeStyle = color;
      context.fillStyle = '#ffffff';
      context.lineWidth = size * 0.007;
      for (let ray = 0; ray < 14; ray += 1) {
        const angle = (ray / 14) * TAU;
        const far = reach * (ray % 2 ? 0.72 : 1);
        const at = (part: number): [number, number] => [(x + Math.cos(angle) * far * part) * size, (y + Math.sin(angle) * far * part) * size];
        context.beginPath();
        context.moveTo(...at(0.3));
        context.lineTo(...at(0.88));
        context.stroke();
        context.beginPath();
        context.arc(...at(1), size * 0.008, 0, TAU);
        context.fill();
      }
    }
  },
  // 11 · northern lights
  (context, size) => {
    context.globalCompositeOperation = 'screen';
    const bands: ReadonlyArray<readonly [string, number, number]> = [['rgb(60 255 190 / .75)', 0.3, 0.06], ['rgb(80 170 255 / .65)', 0.19, 0.08], ['rgb(200 90 255 / .6)', 0.1, 0.05]];
    for (const [color, y, swing] of bands) {
      glow(context, size, color, 0.09);
      context.strokeStyle = color;
      context.lineWidth = size * 0.055;
      context.beginPath();
      for (let step = 0; step <= 40; step += 1) {
        context.lineTo((step / 40) * size, (y + Math.sin((step / 40) * TAU * 1.3 + y * 9) * swing) * size);
      }
      context.stroke();
    }
  },
  // 12 · crown of Jerusalem gold: rays, ring and stars together
  (context, size) => {
    context.save();
    context.translate(size / 2, size * 0.45);
    const beam = context.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 0.62);
    beam.addColorStop(0, 'rgb(255 236 170 / .95)');
    beam.addColorStop(1, 'rgb(255 190 80 / 0)');
    context.fillStyle = beam;
    for (let ray = 0; ray < 24; ray += 1) {
      context.rotate(TAU / 24);
      context.beginPath();
      context.moveTo(-size * 0.02, 0);
      context.lineTo(0, -size * (ray % 2 ? 0.5 : 0.64));
      context.lineTo(size * 0.02, 0);
      context.fill();
    }
    context.restore();
    glow(context, size, '#ffb83d', 0.05);
    ring(context, size, 0.41, 0.014, '#fff0bd');
    scatter(context, size, 9, 12, () => {
      context.fillStyle = '#ffffff';
      star(context, size * 0.036);
    });
  },
];

export function drawAura(context: Context, aura: number, size: number): void {
  const draw = DRAW[aura - 1];
  if (!draw) return;
  context.save();
  draw(context, size);
  context.restore();
}
