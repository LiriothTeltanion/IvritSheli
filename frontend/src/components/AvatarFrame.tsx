// Module: avatar frame
// Purpose: Draw one of the ninety reward frames around a learner's picture.
// Notes: Drawn in code, so ninety frames weigh a few kilobytes and stay sharp at any size. The frame is decoration:
//        its name is written next to it wherever it can be chosen. Movement lives in learner-profile.css and stops
//        with prefers-reduced-motion.

import { memo, useId } from 'react';
import { frameDesign, type FrameFamily, type FrameMaterial } from '../profileRewards';
import { METALS } from '../frameMetals';
import { levelMedal } from '../profileStyles';
import { LevelMedalArt } from './LevelMedalArt';
import './learner-profile.css';
import './profile-styles.css';

/** Enamel band, main colour, second colour, and accent of each family. */
const PALETTES: Record<FrameFamily, readonly [string, string, string, string]> = {
  olive: ['#17382b', '#8fbf6a', '#5c8f4a', '#d9c25a'],
  mosaic: ['#12304f', '#35b3d6', '#f2c14e', '#f6efe0'],
  sea: ['#0b3a5c', '#58d0e6', '#e8fbff', '#2a8fc0'],
  sun: ['#5a2a12', '#ffb547', '#ff7a3d', '#ffe6a8'],
  letters: ['#231a4a', '#f4e7bf', '#a78bfa', '#5eead4'],
  citrus: ['#23482a', '#ff9a2e', '#ffd894', '#8ccf5f'],
  anemone: ['#16402f', '#f0384f', '#1d1320', '#ffffff'],
  arches: ['#5b4327', '#f1ddb0', '#caa264', '#7fc8d8'],
  stars: ['#101a44', '#ffe9a6', '#9db8ff', '#ffffff'],
  music: ['#3a1546', '#ff8fd0', '#8be6ff', '#ffe27a'],
  pomegranate: ['#3d1020', '#e23b52', '#8fbf6a', '#ffb3bd'],
  doves: ['#234a6e', '#ffffff', '#cfe4f7', '#9bcf7a'],
  hamsa: ['#0f3560', '#5fd3ea', '#f5cb73', '#ffffff'],
  neon: ['#190b33', '#ff4fd0', '#3df5ff', '#fff36b'],
  flames: ['#3b1a0d', '#ffb02e', '#fff0b0', '#ff6a2b'],
};

const ALEF_BET = 'אבגדהוזחטיכלמנסעפצקרשת';

/** One ornament, drawn about twenty units tall with its top pointing away from the picture. */
function Motif({ family, index }: { family: FrameFamily; index: number }): React.JSX.Element {
  const [, main, second, accent] = PALETTES[family];
  const odd = index % 2 === 1;
  switch (family) {
    case 'olive':
      return (
        <g transform="rotate(68)">
          <path d="M0-11C5-5 5 4 0 10C-5 4-5-5 0-11Z" transform="translate(-4 1) rotate(-32)" fill={main} />
          <path d="M0-11C5-5 5 4 0 10C-5 4-5-5 0-11Z" transform="translate(5 0) rotate(30)" fill={second} />
          <path d="M-4-7L-5 7M6-8L5 7" stroke="#e8f3c8" strokeWidth=".7" opacity=".6" />
          <ellipse cx="1" cy="6" rx="3.1" ry="4.1" fill={odd ? accent : '#4b3a63'} />
          <ellipse cx="0" cy="4.6" rx=".9" ry="1.3" fill="#fff" opacity=".55" />
        </g>
      );
    case 'mosaic':
      return odd ? (
        <g><path d="M0-9L9 0L0 9L-9 0Z" fill={second} /><path d="M0-5L5 0L0 5L-5 0Z" fill={PALETTES.mosaic[0]} /><circle r="2" fill={accent} /></g>
      ) : (
        <g><rect x="-7" y="-7" width="14" height="14" rx="1.5" fill={main} /><path d="M-7-7L0 0L-7 7ZM7-7L0 0L7 7Z" fill={accent} opacity=".85" /><circle r="2.6" fill={second} /></g>
      );
    case 'sea':
      return (
        <g>
          <path d="M-14 8C-10-2-5-10 3-9C10-8 11 0 5 1C7-3 3-5 0-3C-4 0-3 6 3 8Z" fill={odd ? main : accent} />
          <path d="M-9 4C-6-3-2-7 3-6" stroke={second} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <circle cx="8" cy="-8" r="1.4" fill={second} /><circle cx="11.5" cy="-4" r=".9" fill={second} />
        </g>
      );
    case 'sun':
      return odd
        ? <g><circle r="4.4" fill={accent} /><circle r="2.5" fill={second} /></g>
        : <g><path d="M-6 9C-3 2-2-4 0-12C2-4 3 2 6 9Z" fill={main} /><path d="M-2.6 9C-1.4 3-.8-1 0-7C.8-1 1.4 3 2.6 9Z" fill={second} /></g>;
    case 'letters':
      return (
        <g>
          <circle r="8.6" fill={odd ? second : accent} opacity=".2" />
          <text y="5.6" textAnchor="middle" fontSize="16" fontWeight="800" fill={odd ? main : accent} fontFamily="Assistant, Arial Hebrew, Arial, sans-serif">{ALEF_BET[index % ALEF_BET.length]}</text>
        </g>
      );
    case 'citrus':
      return odd ? (
        <g transform="rotate(20)"><path d="M0-10C6-4 6 4 0 10C-6 4-6-4 0-10Z" fill={accent} /><path d="M0-8V8" stroke="#e6ffcf" strokeWidth=".9" /></g>
      ) : (
        <g>
          <circle r="9" fill={main} /><circle r="7.4" fill="#fff3da" />
          {[0, 60, 120, 180, 240, 300].map((turn) => <path key={turn} d="M0-1.2L2.9-6.2A6.8 6.8 0 0 0-2.9-6.2Z" transform={`rotate(${turn})`} fill={turn % 120 ? main : '#ffb44f'} />)}
        </g>
      );
    case 'anemone':
      return odd ? (
        <path d="M0-9C5-4 4 4 0 9C-4 4-5-4 0-9Z" transform="rotate(38)" fill="#6fae5c" />
      ) : (
        <g>
          {[0, 60, 120, 180, 240, 300].map((turn) => <ellipse key={turn} cy="-6" rx="4.1" ry="5.6" transform={`rotate(${turn})`} fill={turn % 120 ? main : '#ff6b7a'} />)}
          <circle r="3.9" fill={accent} /><circle r="2.7" fill={second} />
        </g>
      );
    case 'arches':
      return (
        <g>
          <path d="M-9 10V-2A9 9 0 0 1 9-2V10Z" fill={odd ? second : main} />
          <path d="M-5 10V-1A5 5 0 0 1 5-1V10Z" fill={PALETTES.arches[0]} />
          <path d="M-5 10V-1A5 5 0 0 1 5-1V10Z" fill={accent} opacity={odd ? '.2' : '.6'} />
          <path d="M-9 3H-5M5 3H9M0-11V-6" stroke="#8f6d3c" strokeWidth=".9" />
        </g>
      );
    case 'stars':
      return odd
        ? <g><circle r="2.2" fill={second} /><circle cx="6" cy="-5" r="1.1" fill={accent} /><circle cx="-6" cy="4" r="1" fill={accent} /></g>
        : <g><path d="M0-12L2.5-2.5L10 0L2.5 2.5L0 12L-2.5 2.5L-10 0L-2.5-2.5Z" fill={main} /><circle r="1.8" fill={accent} /></g>;
    case 'music':
      return odd ? (
        <g fill={second}><rect x="-7" y="-3" width="2.6" height="9" rx="1.3" /><rect x="-2.8" y="-8" width="2.6" height="14" rx="1.3" /><rect x="1.4" y="-5" width="2.6" height="11" rx="1.3" /><rect x="5.6" y="-1" width="2.6" height="7" rx="1.3" /></g>
      ) : (
        <g fill={main}><ellipse cx="-3.4" cy="6.4" rx="4.2" ry="3.2" transform="rotate(-18 -3.4 6.4)" /><path d="M-.6 6V-10C4-9 8-6 6.6-.6C6-4 3-5.6 1.4-5.4V6Z" /></g>
      );
    case 'pomegranate':
      return odd ? (
        <path d="M0-9C5-4 5 4 0 9C-5 4-5-4 0-9Z" transform="rotate(48)" fill={second} />
      ) : (
        <g>
          <path d="M-4.4-5L-5.4-11.4L-2-8.8L0-12.6L2-8.8L5.4-11.4L4.4-5Z" fill="#c22a41" />
          <circle cy="2" r="8.4" fill={main} /><path d="M-3 6.8A6 6 0 0 1-2-3.6C1-5 5-2 4.6 2.6C4.2 6.4 0 8.6-3 6.8Z" fill="#6d1024" />
          <g fill={accent}><circle cx="-1" cy="0" r="1.4" /><circle cx="2" cy="1.6" r="1.4" /><circle cx="-1.2" cy="3.6" r="1.4" /><circle cx="1.6" cy="4.8" r="1.2" /></g>
        </g>
      );
    case 'doves':
      return odd ? (
        <g transform="rotate(70)"><path d="M0-9V9" stroke="#6f9a55" strokeWidth="1.2" />{[-5, 0, 5].map((y) => <g key={y} fill={accent}><ellipse cx="-3.2" cy={y} rx="3.4" ry="1.6" transform={`rotate(28 -3.2 ${y})`} /><ellipse cx="3.2" cy={y} rx="3.4" ry="1.6" transform={`rotate(-28 3.2 ${y})`} /></g>)}</g>
      ) : (
        <g transform="rotate(-90) scale(1.12)"><path d="M-12 3C-6 2-4-1-3-4C-2-9 2-11 6-11C4-8 4-6 4-4C8-5 10-4 12-2L9-1C8 5 2 8-4 7L-10 9L-7 5Z" fill={main} /><path d="M-3-3C0-3 3-2 4 1C1 3-3 3-6 3Z" fill={second} /><circle cx="8.4" cy="-2.4" r=".8" fill="#23405a" /></g>
      );
    case 'hamsa':
      return odd ? (
        <g><path d="M-8 0C-4-6 4-6 8 0C4 6-4 6-8 0Z" fill={accent} /><circle r="3.4" fill={main} /><circle r="1.6" fill="#0b2340" /></g>
      ) : (
        <g>
          <g fill={second}><rect x="-6" y="-9" width="3.6" height="12" rx="1.8" /><rect x="-1.8" y="-12" width="3.6" height="14" rx="1.8" /><rect x="2.4" y="-9" width="3.6" height="12" rx="1.8" /><path d="M-6 0H6V3C6 8 3 11 0 11C-3 11-6 8-6 3Z" /><ellipse cx="-8" cy="1" rx="1.8" ry="4" transform="rotate(-24 -8 1)" /><ellipse cx="8" cy="1" rx="1.8" ry="4" transform="rotate(24 8 1)" /></g>
          <circle cy="3.6" r="3.2" fill="#fff" /><circle cy="3.6" r="2" fill={main} /><circle cy="3.6" r=".9" fill="#0b2340" />
        </g>
      );
    case 'neon':
      return (
        <g fill="none" strokeLinecap="round">
          <path d={odd ? 'M-9 5L0-7L9 5' : 'M-10 0H10'} stroke={odd ? main : second} strokeWidth="6" opacity=".28" />
          <path d={odd ? 'M-9 5L0-7L9 5' : 'M-10 0H10'} stroke={odd ? main : second} strokeWidth="2.6" />
          <path d={odd ? 'M-4 6L0 1L4 6' : 'M-5 5.6H5'} stroke={accent} strokeWidth="1.6" />
        </g>
      );
    case 'flames':
      return (
        <g>
          <rect x="-3" y="2" width="6" height="9" rx="1.4" fill={odd ? '#cfe6f5' : '#f7ead2'} />
          <path d="M0-13C6-6 6.4-1 3.6 2.6C1.6 4.6-1.6 4.6-3.6 2.6C-6.4-1-3.4-4.6 0-13Z" fill={odd ? accent : main} />
          <path d="M0-6C2.6-2.6 2.6 0 1.4 2C.6 3-.6 3-1.4 2C-2.6 0-1.6-2 0-6Z" fill={second} />
        </g>
      );
  }
}

/** Ornaments per ring: the richer the material, the fuller the ring. */
const RING_COUNT = [12, 12, 14, 14, 16, 16] as const;

function FrameArt({ frameId }: { frameId: string }): React.JSX.Element | null {
  const prefix = useId().replaceAll(':', '');
  const design = frameDesign(frameId);
  if (!design) return null;
  const { family, material, tier } = design;
  const [band, main, second, accent] = PALETTES[family];
  const metal = METALS[material];
  const count = RING_COUNT[tier]!;
  const scale = tier < 2 ? 1.2 : tier < 4 ? 1.12 : 1.04;
  const ring = (radius: number, amount: number, draw: (index: number) => React.JSX.Element): React.JSX.Element[] =>
    Array.from({ length: amount }, (_, index) => (
      <g key={index} transform={`rotate(${index * 360 / amount}) translate(0 ${-radius})`}>{draw(index)}</g>
    ));
  return (
    <svg className={`avatar-frame__art avatar-frame__art--${material}`} viewBox="-104 -104 208 208" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${prefix}m`} x1="0" y1="0" x2="1" y2="1">
          {metal.map((color, index) => <stop key={index} offset={index / (metal.length - 1)} stopColor={color} />)}
        </linearGradient>
        <radialGradient id={`${prefix}b`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="92">
          <stop offset=".68" stopColor={band} /><stop offset=".84" stopColor={main} stopOpacity=".5" /><stop offset="1" stopColor={band} />
        </radialGradient>
        {tier >= 3 && (
          <radialGradient id={`${prefix}g`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="104">
            <stop offset=".8" stopColor={metal[1]} stopOpacity="0" /><stop offset=".82" stopColor={material === 'aurora' ? second : metal[1]} stopOpacity=".75" /><stop offset="1" stopColor={main} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {tier >= 3 && <circle className="avatar-frame__glow" r="104" fill={`url(#${prefix}g)`} />}
      <circle r="78" fill="none" stroke={band} strokeWidth="29" />
      <circle r="78" fill="none" stroke={`url(#${prefix}b)`} strokeWidth="27" opacity=".75" />
      <g className="avatar-frame__ring">{ring(78, count, (index) => <g transform={`scale(${scale})`}><Motif family={family} index={index} /></g>)}</g>
      <circle r="93" fill="none" stroke={`url(#${prefix}m)`} strokeWidth={tier >= 4 ? 5 : 3.6} />
      <circle r="63.4" fill="none" stroke={`url(#${prefix}m)`} strokeWidth={tier >= 4 ? 4.6 : 3.4} />
      {tier >= 1 && <circle r="67" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="1.4 4.2" opacity=".8" />}
      {tier >= 2 && <g className="avatar-frame__beads">{ring(93, 24, (index) => <circle r={index % 2 ? 1.5 : 2.4} fill={index % 2 ? '#ffffff' : metal[0]} />)}</g>}
      {tier >= 4 && (
        <g>
          {ring(94, 4, () => (
            <g><path d="M0-8L6 0L0 8L-6 0Z" fill={`url(#${prefix}m)`} stroke={band} strokeWidth="1" /><path d="M0-4.6L3.4 0L0 4.6L-3.4 0Z" fill={main} /><circle cx="-1" cy="-1.4" r=".9" fill="#fff" /></g>
          ))}
        </g>
      )}
      {tier === 5 && (
        <g className="avatar-frame__orbit">{ring(98, 3, () => <path d="M0-6L1.4-1.4L6 0L1.4 1.4L0 6L-1.4 1.4L-6 0L-1.4-1.4Z" fill="#fff" />)}</g>
      )}
    </svg>
  );
}

const MemoFrameArt = memo(FrameArt);

export interface AvatarFrameProps {
  frameId?: string | undefined;
  /** The learner's picture, or their initial when there is none. */
  imageUrl?: string | null | undefined;
  initial: string;
  /** Shown on a small medal at the foot of the frame. Its metal gets richer every seventeen levels. */
  level?: number | undefined;
  /** The medal shape the learner earned and chose. Without one, a plain pill is drawn. */
  medalId?: string | undefined;
  className?: string;
}

function levelMetal(level: number): React.CSSProperties {
  const names = Object.keys(METALS) as FrameMaterial[];
  const [light, middle] = METALS[names[Math.min(names.length - 1, Math.floor((level - 1) / 17))]!];
  return { '--medal-light': light, '--medal': middle } as React.CSSProperties;
}

export function AvatarFrame({ frameId, imageUrl, initial, level, medalId, className = '' }: AvatarFrameProps): React.JSX.Element {
  const medal = levelMedal(medalId);
  const framed = Boolean(frameDesign(frameId));
  return (
    <span className={`avatar-frame ${framed ? 'is-framed' : ''} ${className}`} aria-hidden="true">
      <span className="avatar-frame__face">
        {imageUrl ? <img src={imageUrl} alt="" referrerPolicy="no-referrer" /> : <b>{initial}</b>}
      </span>
      {framed && <MemoFrameArt frameId={frameId!} />}
      {level !== undefined && (medal
        ? <span key={level} className="avatar-frame__level is-shaped" data-level={level} data-shape={medal.shape}><LevelMedalArt medal={medal} /></span>
        : <span key={level} className="avatar-frame__level" data-level={level} style={levelMetal(level)} />)}
    </span>
  );
}
