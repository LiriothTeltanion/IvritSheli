// Module: draws the animated section banners of the README from the app's own word paintings.
// Usage: node scripts/build_readme_banners.mjs [name ...]   (needs ffmpeg and the frontend's Playwright)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const require = createRequire(join(process.env.IVRIT_FRONTEND ?? join(ROOT, 'frontend'), 'package.json'));
const { chromium } = require('playwright-core');
const OUT = join(ROOT, 'assets/readme/banners');
const FPS = 8;
const WIDTH = 1000;
const HEIGHT = 240;

// Every word, its vowel points and its transliteration come from the app's reviewed dictionary.
const BANNERS = JSON.parse(readFileSync(join(import.meta.dirname, 'readme_banners.json'), 'utf8'));

const font = (file) => `data:font/${file.endsWith('ttf') ? 'ttf' : 'woff2'};base64,${readFileSync(join(ROOT, 'frontend/public/fonts', file)).toString('base64')}`;
const page = ({ hebrew, plain, transliteration, meaning, accent, focus }, frames) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Print;src:url(${font('assistant-hebrew.woff2')});font-weight:200 800;unicode-range:U+0590-05FF}
@font-face{font-family:Print;src:url(${font('assistant-latin.woff2')});font-weight:200 800;unicode-range:U+0000-02FF}
@font-face{font-family:Hand;src:url(${font('GveretLevin-Regular.ttf')})}
*{margin:0;box-sizing:border-box}body{width:${WIDTH}px;height:${HEIGHT}px;background:transparent;font-family:Print}
.b{position:relative;width:100%;height:100%;overflow:hidden;border-radius:22px;background:radial-gradient(520px 300px at 14% 0,color-mix(in srgb,${accent} 26%,transparent),transparent),linear-gradient(110deg,#04101d,#0a1d30 60%,#0d2030)}
.p{position:absolute;inset:0 0 0 auto;width:600px;-webkit-mask:linear-gradient(90deg,transparent,#000 32%);background-size:cover;background-position:${focus ?? '50% 50%'}}
canvas{position:absolute;inset:0}
.w{position:absolute;left:44px;top:18px;display:flex;align-items:center;gap:30px;direction:ltr;height:142px}
.s{position:relative;direction:rtl;white-space:nowrap}
.s i{font-style:normal;display:block;padding:14px 10px}.s .o{color:transparent;-webkit-text-stroke:1.2px color-mix(in srgb,${accent} 60%,transparent)}
.s .f{position:absolute;inset:0}
.print{font:700 82px/1.25 Print}.print .f{background:linear-gradient(180deg,#fff 30%,color-mix(in srgb,${accent} 62%,#fff));-webkit-background-clip:text;color:transparent}
.hand{font:64px/1.3 Hand;color:${accent}}
.t{position:absolute;left:54px;bottom:32px;font:600 25px/1.2 Print;color:#eaf4fb}.t b{color:${accent};font-weight:700;margin-inline-end:14px}
.e{position:absolute;inset:0;border-radius:22px;border:1.5px solid color-mix(in srgb,${accent} 42%,transparent)}
.l{position:absolute;bottom:0;height:4px;left:0;border-radius:4px;background:linear-gradient(90deg,transparent,${accent})}
</style><div class="b"><div class="p"></div><canvas width="${WIDTH}" height="${HEIGHT}"></canvas>
<div class="w"><div class="s print"><i class="o">${hebrew}</i><i class="f">${hebrew}</i></div><div class="s hand"><i class="o">${plain}</i><i class="f">${plain}</i></div></div>
<div class="t"><b>${transliteration}</b>${meaning}</div><div class="l"></div><div class="e"></div></div>
<script>
const frames=${JSON.stringify(frames)}.map(src=>Object.assign(new Image(),{src}));
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const dust=Array.from({length:26},(_,i)=>({x:(i*137.5)%${WIDTH},y:(i*89.3)%${HEIGHT},r:1+(i*7%5)/2.2,p:i*2.4,k:1+i%2}));
const g=document.querySelector('canvas').getContext('2d'),paint=document.querySelector('.p'),fills=document.querySelectorAll('.f'),line=document.querySelector('.l');
window.draw=(u)=>{ // u runs 0..1 over one seamless loop
  const n=frames.length-1, at=Math.round((1-Math.abs(1-2*u))*n);
  paint.style.backgroundImage='url('+frames[at].src+')';
  const out=1-ease((u-.93)/.07); const tips=[];
  fills.forEach((f,i)=>{const k=ease((u-.04-i*.2)/.2); f.style.clipPath=k<1?'inset(-30px -30px -30px '+(100-100*k)+'%)':'none'; f.style.opacity=k>0?out:0; const b=f.getBoundingClientRect(); if(k>0&&k<1) tips.push([b.right-b.width*k,b.top+b.height*(.5+.2*Math.sin(k*22))]);});
  line.style.width=100*ease(u/.93)+'%'; line.style.opacity=out;
  g.clearRect(0,0,${WIDTH},${HEIGHT}); g.fillStyle='${accent}';
  for(const d of dust){const a=u*2*Math.PI*d.k+d.p; g.globalAlpha=.16+.34*(.5+.5*Math.sin(a)); g.beginPath(); g.arc(d.x+14*Math.sin(a),d.y+9*Math.cos(a),d.r,0,7); g.fill();}
  g.globalAlpha=1; for(const [x,y] of tips){const r=g.createRadialGradient(x,y,0,x,y,38); r.addColorStop(0,'#fff'); r.addColorStop(.18,'${accent}'); r.addColorStop(1,'transparent'); g.fillStyle=r; g.fillRect(x-38,y-38,76,76);}
};
window.ready=Promise.all([document.fonts.ready,document.fonts.load('80px Print','א'),document.fonts.load('80px Hand','א'),...frames.map(f=>f.decode())]);
</script>`;

mkdirSync(OUT, { recursive: true });
const wanted = process.argv.slice(2);
const browser = await chromium.launch();
for (const banner of BANNERS.filter(({ name }) => !wanted.length || wanted.includes(name))) {
  const work = mkdtempSync(join(tmpdir(), 'ivrit-banner-'));
  const clip = join(ROOT, 'frontend/public/art-direction/words', `${banner.word}.mp4`);
  if (!existsSync(clip)) throw new Error(`No clip for ${banner.word}`);
  execFileSync('ffmpeg', ['-v', 'error', '-i', clip, '-vf', `fps=${FPS},hqdn3d=4:3:14:12`, '-q:v', '2', join(work, 'c%03d.jpg')]);
  const frames = readdirSync(work).sort().map((file) => `data:image/jpeg;base64,${readFileSync(join(work, file)).toString('base64')}`);
  const tab = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  await tab.setContent(page(banner, frames));
  await tab.evaluate(() => window.ready.then(() => true));
  const total = (frames.length - 1) * 2;
  for (let index = 0; index < total; index += 1) {
    await tab.evaluate((u) => window.draw(u), index / total);
    writeFileSync(join(work, `f${String(index).padStart(3, '0')}.png`), await tab.screenshot({ omitBackground: true }));
  }
  await tab.close();
  const still = join(work, `f${String(Math.round(total * 0.6)).padStart(3, '0')}.png`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', still, '-c:v', 'libwebp', '-quality', '88', join(OUT, `${banner.name}-still.webp`)]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-threads', '4', '-framerate', String(FPS), '-i', join(work, 'f%03d.png'), '-c:v', 'libwebp_anim', '-quality', '46', '-compression_level', '5', '-loop', '0', join(OUT, `${banner.name}.webp`)]);
  rmSync(work, { recursive: true });
  console.log(banner.name, total, 'frames');
}
await browser.close();
