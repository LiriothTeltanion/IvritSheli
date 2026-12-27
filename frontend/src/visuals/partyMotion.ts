// Module: celebration motion
// Purpose: Place and draw the pieces of a celebration at any moment, so a still tile and the full show share one source.
// Notes: Every position is worked out from the piece number and the time. Nothing is stored between frames, which keeps
//        the show finite and cheap, and lets a test or a thumbnail ask for one exact moment.

import type { Party, PartyShape } from '../profileStyles';

export const PARTY_SECONDS = 3.6;
const LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת';
const TAU = Math.PI * 2;

/** Steps that never line up, so neighbours land far apart and no corner fills up. */
const STEPS = [0.6180339887, 0.7548776662, 0.5698402910, 0.8191725134] as const;

/** A repeatable value from 0 to 1 for one trait of one piece, spread evenly over the stage. */
function chance(piece: number, trait: number): number {
  const value = (piece + 1) * STEPS[(trait - 1) % STEPS.length]! + trait * 0.317;
  return value - Math.floor(value);
}

/** The moment that shows a celebration best when it stands still. */
export function stillMoment(party: Party): number {
  return party.motion === 'burst' ? .85 : party.motion === 'fireworks' ? 1.5 : 1.75;
}

export interface PartyPiece { x: number; y: number; size: number; turn: number; flap: number; alpha: number; heading: number }

/** Where a piece is after `time` seconds, on a stage of the given size. */
export function partyPiece(party: Party, piece: number, time: number, width: number, height: number): PartyPiece {
  const [a, b, c, d] = [chance(piece, 1), chance(piece, 2), chance(piece, 3), chance(piece, 4)];
  const short = Math.min(width, height);
  const late = c * .9;
  const own = Math.max(0, time - late);
  const life = own / (PARTY_SECONDS - .9);
  let x = a * width;
  let y = 0;
  let heading = Math.PI / 2;
  if (party.motion === 'rain') {
    x += Math.sin(own * 2.2 + b * TAU) * short * .045;
    y = -height * .12 + life * height * (1.05 + d * .35);
    if (party.shape === 'comet') { x += own * short * .42 - short * .4; heading = Math.atan2(height, short); }
  } else if (party.motion === 'rise') {
    x += Math.sin(own * 1.7 + b * TAU) * short * .06;
    y = height * 1.12 - life * height * (.95 + d * .4);
  } else if (party.motion === 'swirl') {
    const angle = b * TAU + own * (1.1 + d * .9);
    const reach = short * (.12 + a * .3) + own * short * .11;
    x = width / 2 + Math.cos(angle) * reach * (width / short) * .8;
    y = height * .58 + Math.sin(angle) * reach * .72 - own * height * .06;
    heading = angle + Math.PI / 2;
  } else {
    const show = party.motion === 'fireworks' ? piece % 5 : 0;
    const start = party.motion === 'fireworks' ? show * .45 : c * .12;
    const since = Math.max(0, time - start);
    const angle = b * TAU;
    const reach = short * (party.motion === 'fireworks' ? .12 + d * .16 : .2 + d * .42) * (1 - Math.exp(-3.2 * since));
    x = (party.motion === 'fireworks' ? width * (.18 + chance(show + 50, 1) * .64) : width / 2) + Math.cos(angle) * reach;
    y = (party.motion === 'fireworks' ? height * (.2 + chance(show + 50, 2) * .34) : height * .46) + Math.sin(angle) * reach + since * since * height * .045;
    const fade = party.motion === 'fireworks' ? 1.5 : PARTY_SECONDS - .5;
    return { x, y, heading: angle, size: short * (.018 + a * .02), turn: own * (a - .5) * 5, flap: 1, alpha: since === 0 ? 0 : Math.max(0, 1 - since / fade) ** .7 };
  }
  const alpha = time < late ? 0 : Math.min(1, own * 5) * Math.min(1, Math.max(0, (PARTY_SECONDS - time) * 2));
  return { x, y, heading, size: short * (.022 + a * .024), turn: b * TAU + own * (d - .5) * 4, flap: Math.cos(own * (5 + d * 4) + a * TAU), alpha };
}

type Draw = (pen: CanvasRenderingContext2D, colour: string, flap: number, piece: number) => void;

function starPath(pen: CanvasRenderingContext2D, points: number, inner: number): void {
  pen.beginPath();
  for (let index = 0; index < points * 2; index += 1) {
    const reach = index % 2 ? inner : 1;
    const angle = (index * Math.PI) / points - Math.PI / 2;
    pen.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  pen.closePath();
}

function glow(pen: CanvasRenderingContext2D, colour: string, reach: number, strength: number): void {
  const light = pen.createRadialGradient(0, 0, 0, 0, 0, reach);
  light.addColorStop(0, colour);
  light.addColorStop(1, `${colour}00`);
  const before = pen.globalAlpha;
  pen.globalAlpha = before * strength;
  pen.fillStyle = light;
  pen.beginPath(); pen.arc(0, 0, reach, 0, TAU); pen.fill();
  pen.globalAlpha = before;
}

/** Each shape is drawn about one unit wide around the origin. */
const DRAW: Record<PartyShape, Draw> = {
  paper: (pen, colour, flap) => { pen.scale(1, .35 + Math.abs(flap) * .65); pen.fillStyle = colour; pen.fillRect(-.6, -.8, 1.2, 1.6); },
  spark: (pen, colour) => { glow(pen, colour, 2.4, .5); pen.fillStyle = '#fffdf0'; starPath(pen, 4, .22); pen.fill(); },
  petal: (pen, colour, flap) => {
    pen.scale(.55 + Math.abs(flap) * .45, 1); pen.fillStyle = colour;
    pen.beginPath(); pen.moveTo(0, 1.2); pen.bezierCurveTo(-1.5, .2, -.8, -1.3, 0, -1); pen.bezierCurveTo(.8, -1.3, 1.5, .2, 0, 1.2); pen.fill();
    pen.strokeStyle = 'rgba(40,0,12,.28)'; pen.lineWidth = .1; pen.beginPath(); pen.moveTo(0, 1); pen.lineTo(0, -.6); pen.stroke();
  },
  letter: (pen, colour, _flap, piece) => {
    pen.font = '800 2.7px "Noto Sans Hebrew", "Heebo", Arial, sans-serif'; pen.textAlign = 'center'; pen.textBaseline = 'middle';
    pen.lineWidth = .28; pen.lineJoin = 'round'; pen.strokeStyle = 'rgba(20,12,50,.55)';
    const letter = LETTERS[piece % LETTERS.length]!;
    pen.strokeText(letter, 0, 0); pen.fillStyle = colour; pen.fillText(letter, 0, 0);
  },
  bubble: (pen, colour) => {
    const skin = pen.createRadialGradient(-.4, -.45, .1, 0, 0, 1.4);
    skin.addColorStop(0, 'rgba(255,255,255,.75)'); skin.addColorStop(.35, `${colour}30`); skin.addColorStop(1, `${colour}b0`);
    pen.fillStyle = skin; pen.beginPath(); pen.arc(0, 0, 1.4, 0, TAU); pen.fill();
    pen.strokeStyle = 'rgba(255,255,255,.7)'; pen.lineWidth = .1; pen.stroke();
  },
  leaf: (pen, colour) => {
    pen.fillStyle = colour; pen.beginPath(); pen.moveTo(0, -1.6); pen.quadraticCurveTo(.95, 0, 0, 1.6); pen.quadraticCurveTo(-.95, 0, 0, -1.6); pen.fill();
    pen.strokeStyle = 'rgba(20,40,10,.35)'; pen.lineWidth = .1; pen.beginPath(); pen.moveTo(0, -1.3); pen.lineTo(0, 1.5); pen.stroke();
  },
  star: (pen, colour) => { glow(pen, colour, 2.2, .35); pen.fillStyle = colour; starPath(pen, 5, .46); pen.fill(); },
  heart: (pen, colour) => {
    pen.fillStyle = colour; pen.beginPath(); pen.moveTo(0, 1.1);
    pen.bezierCurveTo(-1.9, -.2, -1, -1.6, 0, -.6); pen.bezierCurveTo(1, -1.6, 1.9, -.2, 0, 1.1); pen.fill();
    pen.fillStyle = 'rgba(255,255,255,.5)'; pen.beginPath(); pen.ellipse(-.5, -.5, .2, .32, .6, 0, TAU); pen.fill();
  },
  drop: (pen, colour) => {
    pen.fillStyle = colour; pen.beginPath(); pen.moveTo(0, -1.5); pen.bezierCurveTo(.4, -.5, .8, 0, .8, .5); pen.arc(0, .5, .8, 0, Math.PI); pen.bezierCurveTo(-.8, 0, -.4, -.5, 0, -1.5); pen.fill();
    pen.fillStyle = 'rgba(255,255,255,.7)'; pen.beginPath(); pen.ellipse(-.3, .4, .14, .3, .3, 0, TAU); pen.fill();
  },
  note: (pen, colour) => {
    pen.fillStyle = colour; pen.strokeStyle = colour; pen.lineWidth = .26;
    pen.beginPath(); pen.ellipse(-.45, .95, .62, .45, -.35, 0, TAU); pen.fill();
    pen.beginPath(); pen.moveTo(.08, .9); pen.lineTo(.08, -1.3); pen.quadraticCurveTo(.9, -1, .85, -.1); pen.stroke();
  },
  snow: (pen, colour) => {
    pen.strokeStyle = colour; pen.lineWidth = .17; pen.lineCap = 'round';
    for (let arm = 0; arm < 6; arm += 1) {
      pen.rotate(TAU / 6); pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(0, -1.2); pen.moveTo(-.34, -1); pen.lineTo(0, -.68); pen.lineTo(.34, -1); pen.stroke();
    }
  },
  butterfly: (pen, colour, flap) => {
    pen.fillStyle = colour;
    for (const side of [-1, 1]) {
      pen.save(); pen.scale(side * (.3 + Math.abs(flap) * .7), 1);
      pen.beginPath(); pen.moveTo(0, .1); pen.bezierCurveTo(.4, -1.7, 2, -1.4, 1.5, -.1); pen.bezierCurveTo(1.5, .2, .6, .2, 0, .1); pen.fill();
      pen.beginPath(); pen.moveTo(0, .1); pen.bezierCurveTo(.8, .2, 1.4, .7, .9, 1.2); pen.bezierCurveTo(.5, 1.5, .1, .8, 0, .1); pen.fill();
      pen.fillStyle = 'rgba(255,255,255,.55)'; pen.beginPath(); pen.arc(1.1, -.6, .22, 0, TAU); pen.fill(); pen.fillStyle = colour; pen.restore();
    }
    pen.fillStyle = '#2b1c30'; pen.beginPath(); pen.ellipse(0, .1, .13, .8, 0, 0, TAU); pen.fill();
  },
  orange: (pen, colour) => {
    pen.fillStyle = colour; pen.beginPath(); pen.arc(0, 0, 1.1, 0, TAU); pen.fill();
    pen.fillStyle = '#fff3d6'; pen.beginPath(); pen.arc(0, 0, .9, 0, TAU); pen.fill(); pen.fillStyle = colour;
    for (let slice = 0; slice < 8; slice += 1) { pen.beginPath(); pen.moveTo(0, 0); pen.arc(0, 0, .8, slice * TAU / 8 + .08, (slice + 1) * TAU / 8 - .08); pen.closePath(); pen.fill(); }
  },
  lantern: (pen, colour) => {
    glow(pen, colour, 3, .55); pen.fillStyle = colour;
    pen.beginPath(); pen.moveTo(-.75, 1); pen.quadraticCurveTo(-1.35, -1.2, 0, -1.25); pen.quadraticCurveTo(1.35, -1.2, .75, 1); pen.closePath(); pen.fill();
    pen.fillStyle = 'rgba(255,250,215,.85)'; pen.beginPath(); pen.ellipse(0, .55, .42, .5, 0, 0, TAU); pen.fill();
  },
  dove: (pen, colour, flap) => {
    const wing = (side: number, shade: string): void => {
      pen.save(); pen.translate(-.1, -.15); pen.rotate(side * .25); pen.scale(1, .35 + Math.abs(flap) * .65); pen.fillStyle = shade;
      pen.beginPath(); pen.moveTo(.55, .1); pen.bezierCurveTo(.5, -1.1, -.2, -1.9, -1.1, -2.1); pen.quadraticCurveTo(-.85, -1.7, -1.05, -1.5);
      pen.quadraticCurveTo(-.75, -1.2, -.95, -.95); pen.quadraticCurveTo(-.6, -.6, -.7, -.25); pen.quadraticCurveTo(-.2, .1, .55, .1); pen.fill(); pen.stroke(); pen.restore();
    };
    pen.strokeStyle = 'rgba(60,90,135,.5)'; pen.lineWidth = .07;
    wing(1, '#cfdff2');
    pen.fillStyle = colour; pen.beginPath(); pen.moveTo(-1.1, .15); pen.lineTo(-2.1, -.15); pen.lineTo(-1.95, .25); pen.lineTo(-2.15, .6); pen.lineTo(-1, .5);
    pen.quadraticCurveTo(-.2, .85, .7, .35); pen.quadraticCurveTo(1.05, .1, 1.35, -.05); pen.arc(1.25, -.35, .33, 1.1, -2.3, true); pen.quadraticCurveTo(.5, -.35, -.1, -.2); pen.closePath(); pen.fill(); pen.stroke();
    wing(-1, colour);
    pen.fillStyle = '#e8a33a'; pen.beginPath(); pen.moveTo(1.55, -.45); pen.lineTo(1.9, -.3); pen.lineTo(1.55, -.2); pen.fill();
    pen.fillStyle = '#26324a'; pen.beginPath(); pen.arc(1.33, -.42, .06, 0, TAU); pen.fill();
  },
  firefly: (pen, colour, flap) => { glow(pen, colour, 2.3, .35 + Math.abs(flap) * .55); pen.fillStyle = '#fffff0'; pen.beginPath(); pen.arc(0, 0, .42, 0, TAU); pen.fill(); },
  kite: (pen, colour, flap) => {
    pen.fillStyle = colour; pen.beginPath(); pen.moveTo(0, -1.5); pen.lineTo(1, -.2); pen.lineTo(0, 1.5); pen.lineTo(-1, -.2); pen.closePath(); pen.fill();
    pen.fillStyle = 'rgba(255,255,255,.4)'; pen.beginPath(); pen.moveTo(0, -1.5); pen.lineTo(1, -.2); pen.lineTo(0, -.2); pen.closePath(); pen.moveTo(0, 1.5); pen.lineTo(-1, -.2); pen.lineTo(0, -.2); pen.fill();
    pen.strokeStyle = colour; pen.lineWidth = .14; pen.beginPath(); pen.moveTo(0, 1.5); pen.bezierCurveTo(flap, 2.2, -flap, 2.8, flap * .6, 3.5); pen.stroke();
  },
  gem: (pen, colour) => {
    pen.fillStyle = colour; pen.beginPath(); pen.moveTo(-.65, -.85); pen.lineTo(.65, -.85); pen.lineTo(1.2, -.2); pen.lineTo(0, 1.25); pen.lineTo(-1.2, -.2); pen.closePath(); pen.fill();
    pen.fillStyle = 'rgba(255,255,255,.55)'; pen.beginPath(); pen.moveTo(-.65, -.85); pen.lineTo(.1, -.85); pen.lineTo(-.4, -.2); pen.lineTo(-1.2, -.2); pen.fill();
    pen.fillStyle = 'rgba(0,20,60,.18)'; pen.beginPath(); pen.moveTo(.4, -.2); pen.lineTo(1.2, -.2); pen.lineTo(0, 1.25); pen.fill();
  },
  comet: (pen, colour) => {
    const tail = pen.createLinearGradient(0, 0, 0, -9); tail.addColorStop(0, colour); tail.addColorStop(1, `${colour}00`);
    pen.fillStyle = tail; pen.beginPath(); pen.moveTo(-.4, 0); pen.lineTo(0, -9); pen.lineTo(.4, 0); pen.fill();
    glow(pen, colour, 2, .6); pen.fillStyle = '#fff'; pen.beginPath(); pen.arc(0, 0, .55, 0, TAU); pen.fill();
  },
  ribbon: (pen, colour, flap) => {
    pen.strokeStyle = colour; pen.lineWidth = .5; pen.lineCap = 'round'; pen.beginPath(); pen.moveTo(0, -2);
    pen.bezierCurveTo(1.6 * flap, -1.2, -1.6 * flap, -.2, 0, .4); pen.bezierCurveTo(1.4 * flap, 1, -1 * flap, 1.6, 0, 2.2); pen.stroke();
  },
};
/** These keep the right way up; the rest tumble. */
const UPRIGHT = new Set<PartyShape>(['bubble', 'heart', 'drop', 'note', 'lantern', 'dove', 'kite', 'firefly']);
const FOLLOWS_PATH = new Set<PartyShape>(['comet']);

/** Paint one moment of a celebration. The caller owns the canvas and its size in CSS pixels. */
export function drawParty(pen: CanvasRenderingContext2D, party: Party, time: number, width: number, height: number, pieces: number, zoom = 1): void {
  pen.clearRect(0, 0, width, height);
  for (let piece = 0; piece < pieces; piece += 1) {
    const at = partyPiece(party, piece, time, width, height);
    if (at.alpha <= 0) continue;
    pen.save();
    pen.globalAlpha = at.alpha;
    pen.translate(at.x, at.y);
    if (FOLLOWS_PATH.has(party.shape)) pen.rotate(at.heading - Math.PI / 2 - .6);
    else pen.rotate(UPRIGHT.has(party.shape) ? Math.sin(at.turn) * .22 : party.shape === 'letter' ? Math.sin(at.turn) * .5 : at.turn);
    pen.scale(at.size * zoom, at.size * zoom);
    DRAW[party.shape](pen, party.colours[piece % party.colours.length]!, at.flap, piece);
    pen.restore();
  }
}
