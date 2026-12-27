// Module: painted motion
// Purpose: Move the painting itself: leaves sway, water ripples, the subject comes closer and the background slides.
// Notes: One WebGL context serves every card, because browsers allow only a few. Each frame is copied to the card's
//        own 2D canvas. The movement starts and ends at zero, so the still picture and the moving one always meet.

const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision mediump float;
varying vec2 v;
uniform sampler2D art;
uniform vec2 focus;
uniform float time;
uniform float amount;
uniform float water;
void main() {
  vec2 away = (v - focus) * vec2(1.333, 1.);
  float far = smoothstep(.12, .82, length(away));
  // The subject swells toward the viewer while the edges stay in place, and the background slides the other way.
  vec2 at = v - (v - focus) * .075 * (1. - far) * amount;
  float rim = smoothstep(0., .1, min(min(v.x, 1. - v.x), min(v.y, 1. - v.y)));
  at.x += .013 * sin(time * 1.36) * far * amount * rim;
  at.y += .0035 * sin(time * 2.5) * (1. - far) * amount;
  vec3 here = texture2D(art, at).rgb;
  // The painting says what can move: green sways like leaves, blue ripples only in scenes that have water.
  float leaf = smoothstep(.03, .17, here.g - max(here.r * .94, here.b));
  float wet = water * smoothstep(-.02, .16, here.b - here.r) * smoothstep(.2, .45, v.y);
  vec2 sway = vec2(sin(time * 2.3 + v.y * 11. + v.x * 6.), .6 * cos(time * 1.9 + v.x * 13.)) * .0066 * leaf;
  vec2 ripple = vec2(sin(v.y * 46. + time * 3.6) + sin(v.y * 21. - time * 2.4), 1.5 * sin(v.x * 17. + time * 3.)) * .0047 * wet;
  vec3 color = texture2D(art, at + (sway + ripple) * amount * rim).rgb;
  float light = dot(color, vec3(.299, .587, .114));
  color += smoothstep(.8, 1., light) * .11 * sin(time * 4. + v.x * 31. + v.y * 23.) * amount;
  gl_FragColor = vec4(color, 1.);
}`;

interface Studio {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  set: Record<'focus' | 'time' | 'amount' | 'water', WebGLUniformLocation | null>;
}

const WIDTH = 720;
const HEIGHT = 540;
let studio: Studio | null | undefined;

function openStudio(): Studio | null {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  // A lost context (a driver reset, a long sleep) is reopened by the next card that plays.
  canvas.addEventListener('webglcontextlost', () => { studio = undefined; }, { once: true });
  const at = (name: string): WebGLUniformLocation | null => gl.getUniformLocation(program, name);
  return { gl, canvas, set: { focus: at('focus'), time: at('time'), amount: at('amount'), water: at('water') } };
}

function getStudio(): Studio | null {
  if (studio === undefined) {
    try {
      studio = openStudio();
    } catch {
      studio = null;
    }
  }
  return studio;
}

export interface PaintedMotion {
  image: HTMLImageElement;
  target: HTMLCanvasElement;
  /** Subject position, 0 to 1 from the top left. */
  focus: readonly [x: number, y: number];
  water: boolean;
  duration: number;
}

/** Plays once and returns a function that stops it. Without WebGL it does nothing and the camera movement remains. */
export function playPainting({ image, target, focus, water, duration }: PaintedMotion): () => void {
  const shared = getStudio();
  const page = shared && target.getContext('2d');
  if (!shared || !page || !image.complete || !image.naturalWidth) return () => {};
  const { gl, canvas, set } = shared;
  // Never draw more pixels than the card shows.
  target.width = Math.min(WIDTH, Math.round((target.clientWidth || 360) * Math.min(window.devicePixelRatio || 1, 2)));
  target.height = Math.round(target.width * 0.75);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [name, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  let frame = 0;
  let last = 0;
  let start = 0;
  const draw = (now: number): void => {
    start ||= now;
    const seconds = (now - start) / 1000;
    if (seconds >= duration) return;
    frame = window.requestAnimationFrame(draw);
    if (now - last < 30) return;
    last = now;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform2f(set.focus, focus[0], focus[1]);
    gl.uniform1f(set.time, seconds);
    gl.uniform1f(set.amount, Math.sin((Math.PI * seconds) / duration));
    gl.uniform1f(set.water, water ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    page.drawImage(canvas, 0, 0, target.width, target.height);
  };
  frame = window.requestAnimationFrame(draw);
  return () => {
    window.cancelAnimationFrame(frame);
    gl.deleteTexture(texture);
  };
}
