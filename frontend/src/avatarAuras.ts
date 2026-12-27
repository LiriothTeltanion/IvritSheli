// Module: avatar lights
// Purpose: Draw the twenty-four lights a learner can earn to shine behind their avatar.
// Notes: Drawn with code, not painted, so they stay sharp at any size and add nothing to the download. Every position comes
//        from a fixed sequence: the same avatar always looks the same.

/** How many lights there are. Zero means none. */
export const AURAS = 24;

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

function dot(context: Context, x: number, y: number, r: number): void {
  context.beginPath();
  context.arc(x, y, r, 0, TAU);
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
  // 13 · fireflies
  (context, size) => scatter(context, size, 15, 13, ({ index, scale }) => {
    const light = context.createRadialGradient(0, 0, 0, 0, 0, size * 0.06);
    const color = index % 3 ? '214 255 120' : '255 226 120';
    light.addColorStop(0, `rgb(${color} / ${0.55 + scale * 0.25})`);
    light.addColorStop(1, `rgb(${color} / 0)`);
    context.fillStyle = light;
    context.fillRect(-size * 0.06, -size * 0.06, size * 0.12, size * 0.12);
    context.fillStyle = '#ffffee';
    dot(context, 0, 0, size * 0.009);
  }),
  // 14 · soap bubbles
  (context, size) => scatter(context, size, 13, 14, ({ index }) => {
    const r = size * (0.028 + (index % 4) * 0.012);
    const skin = context.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
    skin.addColorStop(0, 'rgb(255 255 255 / .35)');
    skin.addColorStop(0.72, 'rgb(150 230 255 / .12)');
    skin.addColorStop(1, ['rgb(255 170 230 / .8)', 'rgb(140 240 255 / .8)', 'rgb(200 180 255 / .8)'][index % 3]!);
    context.fillStyle = skin;
    dot(context, 0, 0, r);
    context.fillStyle = 'rgb(255 255 255 / .92)';
    dot(context, -r * 0.38, -r * 0.42, r * 0.17);
  }),
  // 15 · snow on the Hermon
  (context, size) => scatter(context, size, 14, 15, () => {
    glow(context, size, 'rgb(30 70 140 / .55)', 0.012);
    context.strokeStyle = '#f4fbff';
    context.lineWidth = size * 0.006;
    context.lineCap = 'round';
    const r = size * 0.04;
    for (let arm = 0; arm < 6; arm += 1) {
      context.rotate(TAU / 6);
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(0, -r);
      context.moveTo(-r * 0.3, -r * 0.86);
      context.lineTo(0, -r * 0.56);
      context.lineTo(r * 0.3, -r * 0.86);
      context.stroke();
    }
  }),
  // 16 · butterflies
  (context, size) => scatter(context, size, 10, 16, ({ index }) => {
    const r = size * 0.034;
    const [near, far] = [['#7fd4ff', '#2f6fe0'], ['#ffd27a', '#f0742f'], ['#ffb3da', '#c44fb0'], ['#b9f2c1', '#2f9f7a']][index % 4]!;
    glow(context, size, 'rgb(10 20 50 / .45)', 0.014);
    for (const side of [-1, 1]) {
      const wing = context.createRadialGradient(0, 0, 0, side * r, -r * 0.4, r * 1.7);
      wing.addColorStop(0, near!);
      wing.addColorStop(1, far!);
      context.fillStyle = wing;
      context.beginPath();
      context.ellipse(side * r * 0.78, -r * 0.45, r * 0.82, r * 0.62, side * -0.7, 0, TAU);
      context.ellipse(side * r * 0.6, r * 0.5, r * 0.55, r * 0.46, side * 0.6, 0, TAU);
      context.fill();
    }
    context.fillStyle = '#231a2b';
    context.beginPath();
    context.ellipse(0, 0, r * 0.12, r * 0.75, 0, 0, TAU);
    context.fill();
  }),
  // 17 · candle flames
  (context, size) => scatter(context, size, 11, 17, ({ turn }) => {
    context.rotate(-turn * 0.85);
    for (const [color, r] of [['#ff7a2b', 0.05], ['#ffc04a', 0.035], ['#fffbe0', 0.018]] as const) {
      glow(context, size, '#ff9a3d', 0.04);
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(0, -size * r * 1.5);
      context.bezierCurveTo(size * r * 0.95, -size * r * 0.2, size * r * 0.6, size * 0.03, 0, size * 0.03);
      context.bezierCurveTo(-size * r * 0.6, size * 0.03, -size * r * 0.95, -size * r * 0.2, 0, -size * r * 1.5);
      context.fill();
    }
  }),
  // 18 · sea waves
  (context, size) => {
    const rows = ['rgb(190 245 255 / .9)', 'rgb(90 205 235 / .85)', 'rgb(35 140 205 / .85)', 'rgb(20 85 165 / .9)'];
    rows.forEach((color, row) => {
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(0, size);
      for (let step = 0; step <= 60; step += 1) {
        const x = step / 60;
        const swell = Math.abs(x - 0.5) * 0.34;
        context.lineTo(x * size, size * (0.5 + row * 0.1 - swell + Math.sin(x * TAU * 3 + row * 1.7) * 0.022));
      }
      context.lineTo(size, size);
      context.fill();
    });
    context.fillStyle = 'rgb(255 255 255 / .9)';
    for (let drop = 0; drop < 16; drop += 1) dot(context, ((drop * 0.618) % 1) * size, size * (0.2 + ((drop * 0.37) % 1) * 0.2), size * (0.004 + (drop % 3) * 0.003));
  },
  // 19 · electric storm
  (context, size) => {
    const bolts = [[0.14, 0.04, 0.24, 0.52], [0.86, 0.03, 0.78, 0.5], [0.36, 0, 0.1, 0.3], [0.66, 0, 0.93, 0.28]] as const;
    context.lineJoin = 'round';
    bolts.forEach(([x0, y0, x1, y1], bolt) => {
      const path = (): void => {
        context.beginPath();
        context.moveTo(x0 * size, y0 * size);
        for (let step = 1; step <= 6; step += 1) {
          const jag = step === 6 ? 0 : (step % 2 ? 1 : -1) * (0.035 + ((bolt * 5 + step * 3) % 4) * 0.008);
          context.lineTo((x0 + (x1 - x0) * step / 6 + jag) * size, (y0 + (y1 - y0) * step / 6) * size);
        }
        context.stroke();
      };
      glow(context, size, '#7d6bff', 0.06);
      context.strokeStyle = '#9fb4ff';
      context.lineWidth = size * (bolt < 2 ? 0.016 : 0.009);
      path();
      context.strokeStyle = '#ffffff';
      context.lineWidth = size * (bolt < 2 ? 0.006 : 0.004);
      path();
    });
  },
  // 20 · golden orbits
  (context, size) => {
    context.translate(size / 2, size * 0.42);
    for (let orbit = 0; orbit < 4; orbit += 1) {
      context.save();
      context.rotate((orbit * Math.PI) / 4 + 0.2);
      glow(context, size, '#ffb83d', 0.03);
      context.strokeStyle = orbit % 2 ? 'rgb(255 240 190 / .9)' : 'rgb(255 205 95 / .95)';
      context.lineWidth = size * 0.008;
      context.beginPath();
      context.ellipse(0, 0, size * 0.46, size * 0.2, 0, 0, TAU);
      context.stroke();
      context.fillStyle = '#ffffff';
      dot(context, Math.cos(orbit * 2.1) * size * 0.46, Math.sin(orbit * 2.1) * size * 0.2, size * 0.02);
      context.restore();
    }
  },
  // 21 · galaxy
  (context, size) => {
    fade(context, size, 0.06, 0.6, ['rgb(255 225 255 / .75)', 'rgb(150 90 240 / .5)', 'rgb(30 60 170 / .3)', 'rgb(10 10 60 / 0)']);
    context.translate(size / 2, size * 0.43);
    for (let grain = 0; grain < 230; grain += 1) {
      const along = grain / 230;
      const angle = along * TAU * 1.35 + (grain % 3) * (TAU / 3) + Math.sin(grain * 12.9) * 0.22;
      const reach = (0.12 + along * 0.44) * size;
      context.fillStyle = ['#ffffff', '#ffd9f7', '#bcd2ff', '#ffe9b0'][grain % 4]!;
      dot(context, Math.cos(angle) * reach, Math.sin(angle) * reach * 0.9, size * (0.003 + (grain % 5) * 0.0014));
    }
  },
  // 22 · sunrise
  (context, size) => {
    context.translate(size / 2, size * 0.62);
    for (let ray = 0; ray < 26; ray += 1) {
      const beam = context.createLinearGradient(0, 0, 0, -size);
      beam.addColorStop(0, ray % 2 ? '#ffc45c' : '#ff7a5c');
      beam.addColorStop(1, ray % 2 ? 'rgb(255 243 190 / .95)' : 'rgb(255 158 176 / .95)');
      context.fillStyle = beam;
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(-size * 0.115, -size * 0.95);
      context.lineTo(size * 0.115, -size * 0.95);
      context.fill();
      context.rotate(TAU / 26);
    }
  },
  // 23 · falling gems
  (context, size) => scatter(context, size, 13, 23, ({ index }) => {
    const r = size * 0.036;
    const [light, deep] = [['#ffb0b8', '#c21f3f'], ['#b6fff0', '#0e9e8a'], ['#cfe0ff', '#2f5fe0'], ['#ffeab0', '#e09a1f'], ['#e6ccff', '#7a3fd0']][index % 5]!;
    glow(context, size, deep!, 0.03);
    const facet = (color: string, ...points: number[]): void => {
      context.fillStyle = color;
      context.beginPath();
      for (let at = 0; at < points.length; at += 2) context.lineTo(points[at]! * r, points[at + 1]! * r);
      context.closePath();
      context.fill();
      context.shadowBlur = 0;
    };
    facet(deep!, -1, -0.35, -0.55, -0.9, 0.55, -0.9, 1, -0.35, 0, 1.1);
    facet(light!, -0.42, -0.35, 0.42, -0.35, 0, 1.1);
    facet('rgb(255 255 255 / .75)', -0.55, -0.9, 0, -0.9, -0.42, -0.35, -1, -0.35);
  }),
  // 24 · wings of light
  (context, size) => {
    fade(context, size, 0.05, 0.5, ['rgb(255 240 190 / .7)', 'rgb(255 205 110 / 0)']);
    for (const side of [-1, 1]) {
      context.save();
      context.translate(size * (0.5 + side * 0.09), size * 0.68);
      context.scale(side, 1);
      for (let row = 0; row < 3; row += 1) {
        for (let feather = 0; feather < 9; feather += 1) {
          const angle = -1.42 + feather * 0.2 + row * 0.05;
          const length = size * (0.6 - row * 0.14) * (1 - Math.abs(feather - 2) * 0.055);
          context.save();
          context.rotate(angle);
          glow(context, size, 'rgb(255 180 60 / .55)', 0.02);
          const vane = context.createLinearGradient(0, 0, length, 0);
          vane.addColorStop(0, '#f7b63f');
          vane.addColorStop(0.55, row === 1 ? '#ffe39a' : '#ffd36b');
          vane.addColorStop(1, '#fffdf0');
          context.fillStyle = vane;
          context.beginPath();
          context.moveTo(0, 0);
          context.quadraticCurveTo(length * 0.6, -size * 0.05, length, -size * 0.004);
          context.quadraticCurveTo(length * 0.65, size * 0.045, 0, size * 0.012);
          context.fill();
          context.restore();
        }
      }
      context.restore();
    }
  },
];

export function drawAura(context: Context, aura: number, size: number): void {
  const draw = DRAW[aura - 1];
  if (!draw) return;
  context.save();
  draw(context, size);
  context.restore();
}
