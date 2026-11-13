'use client';

import { useEffect, useRef } from 'react';

// Silk and fire: a domain-warped noise field is lit like deep-folded cream silk that forms in from
// the bottom-right corner, and along the right edge and the bottom its creases burn orange into Saffron.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uGrow;
out vec4 o;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = m * p; a *= .5; }
  return v;
}

// The silk: long ribbons flowing up to the right, bent by slow, large noise. Returns the
// ribbon coordinate; its bands are the folds.
float flow(vec2 p, float t) {
  float across = dot(p, vec2(-.48, .88));
  float along = dot(p, vec2(.88, .48));
  return across + .16 * sin(along * 2.1 + t * 1.3) + .3 * (fbm(p * .9 + vec2(t, -t * .6)) - .5);
}
// Where the fire lives (0 to 1): the right edge, and the bottom swept toward the corner.
float edgeAt(vec2 p) {
  vec2 uv = vec2(p.x * uRes.y / uRes.x, p.y);
  float e = max(smoothstep(.52, 1., uv.x), smoothstep(.5, 0., uv.y) * smoothstep(.15, .75, uv.x));
  return clamp(e + (fbm(p * 1.3) - .5) * .5, 0., 1.);
}
float maskAt(vec2 p) { float e = edgeAt(p); return smoothstep(.3, .85, e) * smoothstep(1. - uGrow, 1.3 - uGrow, e); }
// Near the fire the cloth twists harder and folds finer.
float fireFlow(vec2 p, float t) {
  return flow(p, t) + .5 * (fbm(p * 2.4 + vec2(-t * 1.6, t)) - .5) + .12 * sin(dot(p, vec2(1.3, 2.)) * 3. - t * 2.);
}
// The relief forms out of flat cream: a front spreads from the bottom-right corner across the
// hero (uGrow 0 to 1), and the cloth rises behind it.
float formAt(vec2 p) {
  float aspect = uRes.x / uRes.y;
  float d = length(p - vec2(aspect, 0.)) / length(vec2(aspect, 1.)) + (fbm(p * 2.) - .5) * .18;
  return smoothstep(uGrow * 1.45, uGrow * 1.45 - .4, d);
}
// Fold height: deep sculpted folds, shallower behind the text, finer and deeper where the fire is.
float height(vec2 p, float t) {
  float m = maskAt(p);
  // sqrt(|sin|): rounded crests that meet in sharp creases, like pressed cloth.
  float broad = sqrt(abs(sin(flow(p, t) * 7.)));
  float fine = sqrt(abs(sin(fireFlow(p, t) * 11.)));
  return (2. * mix(broad, fine, m * .85) - 1.) * formAt(p) * mix(.55, 1., smoothstep(.15, .85, edgeAt(p)));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
  float t = uTime * .06;

  // Light the relief from the top left (slope by central differences).
  float px = 1.5 / uRes.y;
  float h = height(p, t);
  vec2 slope = vec2(height(p + vec2(px, 0.), t) - height(p - vec2(px, 0.), t),
                    height(p + vec2(0., px), t) - height(p - vec2(0., px), t)) / (2. * px);
  vec3 n = normalize(vec3(-slope * .016, 1.));
  vec3 L = normalize(vec3(-.5, .5, .6));
  float diffuse = dot(n, L);
  float spec = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 28.);

  float edge = edgeAt(p);
  float m = maskAt(p);
  float formed = formAt(p);
  vec3 cream = vec3(.973, .941, .898);
  // Warm shading, never grey: lit faces lift toward white, shaded faces fall into tan, and the
  // bottoms of the folds sink a little deeper (cheap occlusion). A soft sheen rides the crests.
  float shade = clamp(diffuse - .647, -.4, .25);
  vec3 col = cream + shade * (shade > 0. ? vec3(.1) : vec3(.38, .46, .58));
  col -= (.5 - .5 * h) * vec3(.05, .07, .1);
  col += spec * .22 * formed;

  // Fire glows down in the deepest creases of the fine folds, flickering.
  float wf = fireFlow(p, t);
  float lit = smoothstep(.28, .55, noise(vec2(wf * 7., 3.7)));
  float crease = 1. - abs(sin(wf * 11.));
  float flick = .65 + .7 * fbm(p * 5. + vec2(0., -uTime * .4));
  float core = m * formed * lit * pow(crease, 30.) * flick;
  float glow = m * formed * lit * pow(crease, 8.) * flick;
  vec3 fireCol = mix(vec3(.93, .38, .05), vec3(1., .69, .07), smoothstep(.1, .5, core));
  fireCol = mix(fireCol, vec3(1., .96, .8), smoothstep(.55, 1., core));
  col = mix(col, vec3(1., .6, .18), clamp(glow * .7, 0., 1.));
  col = mix(col, fireCol, clamp(core * 1.6, 0., 1.));

  // Embers drifting up out of the fire.
  vec2 e = p * 18. - vec2(0., uTime * .25);
  vec2 id = floor(e);
  float eh = hash(id);
  vec2 off = (vec2(hash(id + 1.3), hash(id + 7.1)) - .5) * .7;
  float spark = smoothstep(.05, 0., length(fract(e) - .5 - off)) * step(.82, eh);
  spark *= smoothstep(.2, .75, edge) * formed * (.5 + .5 * sin(uTime * 3. + eh * 40.));
  col = mix(col, vec3(1., .74, .22), spark);

  o = vec4(col, 1.);
}`;
const VERT = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`;

// The field is soft, so it renders at four-fifths of the CSS resolution and is scaled up.
const SCALE = 0.8;
const GROW_MS = 2600;

/** The hero's backdrop: cream silk with fire in its folds along the bottom-right. After the opener
 *  the fire grows in, then it drifts slowly; with reduced motion it is drawn once, still. It only
 *  animates while the hero is on screen. Without WebGL 2 the page keeps its plain cream. */
export default function HeroFire() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('HeroFire shader:', gl.getShaderInfoLog(s));
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    // One triangle that covers the screen.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const [uRes, uTime, uGrow] = ['uRes', 'uTime', 'uGrow'].map((name) => gl.getUniformLocation(program, name));

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const born = performance.now();
    let lit = still ? born - GROW_MS : 0; // when the fire started growing (0: not yet)
    let raf = 0;
    let onScreen = true;

    const draw = (now: number) => {
      const grow = lit ? Math.min(1, (now - lit) / GROW_MS) : 0;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, still ? 0 : (now - born) / 1000);
      gl.uniform1f(uGrow, 1 - (1 - grow) ** 3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      raf = onScreen && !still ? requestAnimationFrame(loop) : 0;
    };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !raf && !still) raf = requestAnimationFrame(loop);
    });
    sight.observe(canvas);

    const light = () => (lit = performance.now());
    if (!still) {
      if (document.documentElement.classList.contains('splash')) addEventListener('splashdone', light, { once: true });
      else light();
    }
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      sight.disconnect();
      removeEventListener('splashdone', light);
      // Not loseContext(): a canvas hands back the same context, so a remount would get a dead one.
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full" />;
}
