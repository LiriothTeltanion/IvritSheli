// Module: painted word effects
// Purpose: Draw the small moving layer over a painting: steam over tea, rain on glass, leaves in the wind.
// Notes: Positions share the 240 x 180 canvas of every scene. Everything is decorative and finite.

import { useId } from 'react';
import type { PaintedWordScene } from '../visuals/paintedWords';

/** Fixed offsets keep every replay identical, so a screenshot of a frame can be reproduced. */
const SPREAD = [0.08, 0.61, 0.33, 0.87, 0.21, 0.74, 0.47, 0.95, 0.14, 0.55, 0.39, 0.81, 0.27, 0.68, 0.03, 0.9] as const;

const delay = (index: number, step: number): React.CSSProperties => ({ animationDelay: `${(index * step).toFixed(2)}s` });

function Glints({ x, y, halo }: { x: number; y: number; halo: string }) {
  const places = [[0, 0, 1], [30, -20, 0.62], [-28, -13, 0.72], [19, 22, 0.5], [-18, 25, 0.44]] as const;
  return (
    <>
      {places.map(([dx, dy, scale], index) => (
        <g key={dx} transform={`translate(${x + dx} ${y + dy}) scale(${scale})`}>
          <g className="painted-fx__glint" style={delay(index, 0.34)}>
            <circle r="9" fill={halo} />
            <path d="M0-10Q.4-.4 10 0Q.4 .4 0 10Q-.4 .4-10 0Q-.4-.4 0-10Z" fill="#fffef4" />
          </g>
        </g>
      ))}
    </>
  );
}

function Leaves({ petals }: { petals: boolean }) {
  const colors = petals ? ['#ffd0dc', '#fff1f4', '#ff9fb4'] : ['#8aa850', '#d8a63c', '#6d8f45'];
  return (
    <>
      {SPREAD.slice(0, 9).map((place, index) => (
        <g key={place} transform={`translate(${-24 - (index % 3) * 22} ${place * 128})`}>
          <path
            className="painted-fx__leaf" style={delay(index, 0.21)} fill={colors[index % 3]}
            d={petals ? 'M0 0Q4-5 8-1Q8 4 1 4Z' : 'M0 0Q5-6 13-3Q8 5 0 0Z'}
          />
        </g>
      ))}
    </>
  );
}

function Rain() {
  return (
    <>
      {SPREAD.map((place, index) => (
        <path
          key={place} className="painted-fx__drop" style={delay(index % 8, 0.13)}
          d={`M${place * 262} -34l-5 26`} stroke="#eef8ff" strokeWidth={index % 3 ? 1 : 1.6} strokeLinecap="round"
        />
      ))}
    </>
  );
}

function Steam({ x, y, blur }: { x: number; y: number; blur: string }) {
  return (
    <g filter={blur} fill="none" stroke="#ffffff" strokeLinecap="round">
      {[-9, 1, 11].map((dx, index) => (
        <path
          key={dx} className="painted-fx__steam" style={delay(index, 0.42)} strokeWidth={index === 1 ? 6 : 4.5}
          d={`M${x + dx} ${y}c-9-13 9-21 0-34s7-19 2-30`}
        />
      ))}
    </g>
  );
}

function Rings({ x, y, flat }: { x: number; y: number; flat: boolean }) {
  return (
    <>
      {[0, 1, 2].map((index) => (
        <ellipse
          key={index} className="painted-fx__ring" style={delay(index, 0.55)} cx={x} cy={y} rx="30" ry={flat ? 9 : 30}
          fill="none" stroke="#fffdf2" strokeWidth="2.2"
        />
      ))}
    </>
  );
}

function Motes({ x, y }: { x: number; y: number }) {
  return (
    <>
      {SPREAD.slice(0, 12).map((place, index) => (
        <circle
          key={place} className="painted-fx__mote" style={delay(index, 0.17)} fill="#fff3bf" r={index % 4 ? 1.1 : 1.8}
          cx={x + (place - 0.5) * 190} cy={y + (SPREAD[(index + 5) % 16]! - 0.35) * 120}
        />
      ))}
    </>
  );
}

function Lights() {
  return (
    <>
      {SPREAD.slice(0, 11).map((place, index) => (
        <circle
          key={place} className="painted-fx__light" style={delay(index, 0.2)} fill="#ffd98a"
          cx={12 + place * 216} cy={46 + SPREAD[(index + 3) % 16]! * 92} r={index % 3 ? 2 : 3}
        />
      ))}
    </>
  );
}

function Gusts() {
  return (
    <g fill="none" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round">
      {[34, 68, 97, 129].map((y, index) => (
        <path
          key={y} className="painted-fx__gust" style={delay(index, 0.36)} pathLength={100}
          d={`M-6 ${y}C52 ${y - 15} 104 ${y + 13} 158 ${y - 2}S214 ${y - 22} 200 ${y - 23}`}
        />
      ))}
    </g>
  );
}

export function PaintedWordEffect({ scene }: { scene: PaintedWordScene }): React.JSX.Element {
  const id = useId();
  const x = scene.x * 2.4;
  const y = scene.y * 1.8;
  const { effect } = scene;
  return (
    <svg className="painted-word__effect" viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#fff4cf" stopOpacity=".42" />
          <stop offset=".55" stopColor="#ffd68a" stopOpacity=".12" />
          <stop offset="1" stopColor="#ffd68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-beam`} x2="1">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff8dc" stopOpacity=".26" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <circle className="painted-fx__glow" cx={x} cy={y} r="66" fill={`url(#${id}-glow)`} />
      <g transform="skewX(-14)"><rect className="painted-fx__beam" x="-110" y="-10" width="110" height="200" fill={`url(#${id}-beam)`} /></g>
      {effect === 'steam' && <Steam x={x} y={y} blur={`url(#${id}-soft)`} />}
      {effect === 'rain' && <Rain />}
      {effect === 'leaves' && <Leaves petals={false} />}
      {effect === 'petals' && <Leaves petals />}
      {effect === 'wind' && <><Gusts /><Leaves petals={false} /></>}
      {effect === 'glint' && <Glints x={x} y={y} halo={`url(#${id}-glow)`} />}
      {effect === 'ripple' && <Rings x={x} y={y} flat />}
      {effect === 'signal' && <Rings x={x} y={y} flat={false} />}
      {effect === 'motes' && <Motes x={x} y={y} />}
      {effect === 'lights' && <Lights />}
    </svg>
  );
}
