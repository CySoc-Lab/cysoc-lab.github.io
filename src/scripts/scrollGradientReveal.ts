type SgrConfig = {
  beforeColor: string;
  gradient: string[];
  afterColor: string;
  scrollLength: number;
  waveHeight: number;
  waveWidth: number;
  wavePosition: number;
  softness: number;
  grain: number;
  smoothness: number;
  beforeBase: string;
  afterBase: string;
};

const MAX_COLORS = 8;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
function smooth(a: number, b: number, v: number) {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const revealOf = (raw: number) => clamp01(raw / 0.85);

let colorCtx: CanvasRenderingContext2D | null = null;
function toRGB(input: string): [number, number, number] {
  let str = String(input || '#000').trim();
  if (!colorCtx) colorCtx = document.createElement('canvas').getContext('2d');
  if (colorCtx) { colorCtx.fillStyle = '#000'; colorCtx.fillStyle = str; str = String(colorCtx.fillStyle); }
  if (str[0] === '#') { const n = parseInt(str.slice(1, 7), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
  const nums = str.match(/[\d.]+/g);
  if (nums && nums.length >= 3) return [+nums[0] / 255, +nums[1] / 255, +nums[2] / 255];
  return [0, 0, 0];
}

const VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uP;
uniform vec3 uCol[${MAX_COLORS}];
uniform float uCount;
uniform float uAmp;
uniform float uWidth;
uniform float uCenter;
uniform float uBand;
uniform float uGrain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 ramp(float t){
  float seg = t * (uCount - 1.0);
  vec3 c = uCol[0];
  for (int i = 1; i < ${MAX_COLORS}; i++) {
    if (float(i) < uCount) {
      float k = clamp(seg - float(i - 1), 0.0, 1.0);
      c = mix(c, uCol[i], k);
    }
  }
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float p = clamp(uP, 0.0, 1.0);
  float g = clamp(p / 0.5, 0.0, 1.0);
  float grow = 1.0 - (1.0 - g) * (1.0 - g);
  float rise = p * p * (3.0 - 2.0 * p);
  rise = pow(rise, 1.35);
  float aspect = uRes.x / uRes.y;
  float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);
  float a = (uv.x - uCenter) / max(w, 0.01);
  float bell = exp(-a * a);
  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;
  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 col = ramp(t);
  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

type GLState = {
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  vs: WebGLShader;
  fs: WebGLShader;
  buf: WebGLBuffer;
  u: Record<string, WebGLUniformLocation | null>;
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
  return sh;
}
function freeGL(gl: WebGLRenderingContext, p: { prog?: WebGLProgram | null; vs?: WebGLShader | null; fs?: WebGLShader | null; buf?: WebGLBuffer | null }) {
  if (gl.isContextLost()) return;
  gl.useProgram(null);
  if (p.prog) { if (p.vs) gl.detachShader(p.prog, p.vs); if (p.fs) gl.detachShader(p.prog, p.fs); gl.deleteProgram(p.prog); }
  if (p.vs) gl.deleteShader(p.vs);
  if (p.fs) gl.deleteShader(p.fs);
  if (p.buf) gl.deleteBuffer(p.buf);
}
function initGL(canvas: HTMLCanvasElement): GLState | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !prog) { freeGL(gl, { vs, fs, prog }); return null; }
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { freeGL(gl, { vs, fs, prog }); return null; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  if (!buf) { freeGL(gl, { vs, fs, prog }); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u: Record<string, WebGLUniformLocation | null> = {};
  ['uRes','uP','uCol','uCount','uAmp','uWidth','uCenter','uBand','uGrain'].forEach(n => (u[n] = gl.getUniformLocation(prog, n)));
  return { gl, prog, vs, fs, buf, u };
}

function initOne(root: HTMLElement) {
  const cfg: SgrConfig = JSON.parse(root.dataset.sgr || '{}');
  const track = root.querySelector<HTMLElement>('.sgr-track');
  const stage = root.querySelector<HTMLElement>('.sgr-stage');
  const canvas = root.querySelector<HTMLCanvasElement>('.sgr-canvas');
  const fade = root.querySelector<HTMLElement>('.sgr-fade');
  const beforeEl = root.querySelector<HTMLElement>('.sgr-before');
  const afterEl = root.querySelector<HTMLElement>('.sgr-after');
  if (!track || !stage || !canvas) return;

  const colorList = [cfg.beforeColor, ...(cfg.gradient || []), cfg.afterColor].slice(0, MAX_COLORS);
  let gl = initGL(canvas);
  if (!gl) { if (fade) fade.style.display = 'block'; canvas.style.display = 'none'; }
  let shown = 0, target = 0, raf = 0, visible = true;
  let colors = new Float32Array(MAX_COLORS * 3);
  colorList.forEach((c, i) => colors.set(toRGB(c), i * 3));
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const applyFontSize = () => {
    const w = stage.getBoundingClientRect().width || 1200;
    [beforeEl, afterEl].forEach((el) => {
      if (!el) return;
      const fs = Number(el.dataset.fs || 56);
      const tfs = Number(el.dataset.tfs || 48);
      const pfs = Number(el.dataset.pfs || 34);
      el.style.fontSize = `${w >= 1200 ? fs : w >= 810 ? tfs : pfs}px`;
    });
  };

  const draw = () => {
    const reveal = revealOf(shown);
    if (!gl && fade) fade.style.opacity = String(reveal);
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const { gl: c, u } = gl;
    c.viewport(0, 0, w, h);
    c.uniform2f(u.uRes, w, h);
    c.uniform1f(u.uP, reveal);
    c.uniform3fv(u.uCol, colors);
    c.uniform1f(u.uCount, colorList.length);
    c.uniform1f(u.uAmp, cfg.waveHeight);
    c.uniform1f(u.uWidth, cfg.waveWidth);
    c.uniform1f(u.uCenter, cfg.wavePosition);
    c.uniform1f(u.uBand, Math.max(0.02, cfg.softness));
    c.uniform1f(u.uGrain, cfg.grain);
    c.drawArrays(c.TRIANGLES, 0, 3);
  };

  const place = (el: HTMLElement | null, base: string, opacity: number, shift: number, blur: number) => {
    if (!el) return;
    el.style.opacity = String(opacity);
    el.style.transform = `${base} translateY(${shift}px)`;
    el.style.filter = blur > 0.05 ? `blur(${blur}px)` : 'none';
  };
  const moveText = () => {
    const reveal = revealOf(shown);
    const out = smooth(0.12, 0.45, reveal);
    const inn = smooth(0.78, 1.0, reveal);
    place(beforeEl, cfg.beforeBase, 1 - out, -out * 24, out * 6);
    place(afterEl, cfg.afterBase, inn, (1 - inn) * 24, (1 - inn) * 6);
  };

  const read = () => {
    const rect = track.getBoundingClientRect();
    const total = rect.height - stage.offsetHeight;
    target = total > 0 ? clamp01(-rect.top / total) : 0;
  };
  const tick = () => {
    raf = 0;
    const k = mq.matches ? 1 : 1 - clamp01(cfg.smoothness) * 0.9;
    const diff = target - shown;
    shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
    draw(); moveText();
    if (shown !== target) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!visible) return; read(); if (!raf) raf = requestAnimationFrame(tick); };

  let io: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
    io.observe(track);
  }
  let ro: ResizeObserver | null = null;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(() => { applyFontSize(); draw(); kick(); });
    ro.observe(stage);
  }
  const onLost = (e: Event) => { e.preventDefault(); gl = null; if (fade) fade.style.display = 'block'; canvas.style.display = 'none'; };
  canvas.addEventListener('webglcontextlost', onLost);
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  applyFontSize(); read(); shown = target; tick();
}

export function bootScrollGradientReveals() {
  document.querySelectorAll<HTMLElement>('[data-sgr]').forEach((el) => {
    if (el.dataset.sgrReady) return;
    el.dataset.sgrReady = '1';
    initOne(el);
  });
}

bootScrollGradientReveals();
