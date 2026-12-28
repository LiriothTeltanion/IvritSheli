// Module: stroke tracing
// Purpose: Tell a learner whether the line they drew follows a pen stroke: its shape first, then its direction.
// Notes: Kept forgiving on purpose. A finger is wide, and the aim is the movement, not a perfect copy.

export type Point = readonly [number, number];
export type TraceResult = 'good' | 'reversed' | 'retry';

const NEAR = 9;
const FAR = 13;
const COVERED = 0.8;
const STRAY = 0.25;

const distance = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** The points of a stroke path written as straight segments. */
export function strokePoints(d: string): Point[] {
  return d.replace('M', '').split('L').map((pair) => {
    const [x = 0, y = 0] = pair.trim().split(/\s+/).map(Number);
    return [x, y] as const;
  });
}

export function strokeLength(points: readonly Point[]): number {
  return points.reduce((total, point, index) => (index ? total + distance(points[index - 1]!, point) : 0), 0);
}

/** The same line with a point every `step` units, so fast and slow hands are judged alike. */
export function resample(points: readonly Point[], step = 2): Point[] {
  const first = points[0];
  if (!first) return [];
  const result: Point[] = [first];
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1]!;
    const to = points[index]!;
    const pieces = Math.max(1, Math.ceil(distance(from, to) / step));
    for (let piece = 1; piece <= pieces; piece += 1) {
      const share = piece / pieces;
      result.push([from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share]);
    }
  }
  return result;
}

const nearest = (point: Point, line: readonly Point[]): number => Math.min(...line.map((other) => distance(point, other)));

export function judgeTrace(drawn: readonly Point[], stroke: string): TraceResult {
  const target = resample(strokePoints(stroke));
  const line = resample(drawn);
  if (line.length < 2) return 'retry';
  const covered = target.filter((point) => nearest(point, line) <= NEAR).length / target.length;
  const stray = line.filter((point) => nearest(point, target) > FAR).length / line.length;
  if (covered < COVERED || stray > STRAY) return 'retry';
  const start = target[0]!;
  const end = target.at(-1)!;
  // A closed letter such as samekh starts and ends in the same place, so either way round is fine.
  if (distance(start, end) < NEAR * 1.5) return 'good';
  return distance(line[0]!, start) <= distance(line[0]!, end) ? 'good' : 'reversed';
}
