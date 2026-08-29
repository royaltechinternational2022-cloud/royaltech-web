/* ============================================================
   RoyalTech — Ambient WebGL field
   A domain-warped fBm aurora with a parallax star lattice.
   Raw WebGL 1, no libraries. Degrades silently to CSS.
   ============================================================ */
window.RTGL = (function () {
  'use strict';

  const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

  const FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform vec2  uMouse;
uniform float uScroll;
uniform float uLight;

// hash / value noise -----------------------------------------
float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), u.x),
             mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++){
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

// star lattice ------------------------------------------------
float stars(vec2 uv, float density, float t){
  vec2 g = floor(uv * density);
  vec2 f = fract(uv * density) - 0.5;
  float h = hash(g);
  if (h < 0.86) return 0.0;
  float tw = 0.55 + 0.45 * sin(t * 1.6 + h * 62.8);
  return smoothstep(0.16, 0.0, length(f)) * tw;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.035;

  // parallax toward pointer + scroll drift
  vec2 par = uv + uMouse * 0.09;
  par.y += uScroll * 0.55;

  // domain warp
  vec2 q = vec2(fbm(par * 1.6 + t), fbm(par * 1.6 + vec2(4.3, 1.7) - t));
  vec2 r = vec2(fbm(par * 2.1 + 3.4 * q + vec2(1.7, 9.2) + t * 1.4),
                fbm(par * 2.1 + 3.4 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(par * 1.9 + 3.6 * r);

  // brand ramp: deep bronze -> gold -> specular highlight,
  // with a cool rim so the gold reads as metal, not amber light
  vec3 bronze = vec3(0.180, 0.128, 0.030);   // deep shadowed bronze
  vec3 gold   = vec3(0.788, 0.635, 0.153);   // #C9A227
  vec3 lit    = vec3(0.949, 0.863, 0.588);   // #F2DC96
  vec3 ice    = vec3(0.624, 0.749, 0.780);   // #9FBFC7

  vec3 col = mix(bronze * 0.42, gold, clamp(f * 1.55, 0.0, 1.0));
  col = mix(col, lit, clamp(length(r) * 0.46, 0.0, 1.0));
  col += ice * pow(clamp(q.x, 0.0, 1.0), 3.6) * 0.16;

  // vignette the field into the page background
  float vig = smoothstep(1.35, 0.12, length(uv * vec2(0.82, 1.0)));
  col *= vig;

  // pointer bloom
  float d = length(uv - uMouse * 0.55);
  col += lit * smoothstep(0.62, 0.0, d) * 0.13;

  // Tone-map so bright noise regions can never wash out the page.
  // Text sits directly on top of this field, so its luminance is capped
  // well below the body surface rather than left to the noise function.
  col = col / (1.0 + col * 2.6);
  col *= 0.46;

  // stars only where the field is dim
  float sky = 1.0 - clamp(f * 1.4, 0.0, 1.0);
  col += vec3(1.0, 0.95, 0.80) * stars(par, 26.0, uTime) * sky * 0.50;
  col += vec3(0.90, 0.93, 1.0) * stars(par * 1.7 + 12.0, 44.0, uTime) * sky * 0.24;

  // light theme: invert into a soft paper wash
  vec3 lightCol = 1.0 - col * 1.25;
  lightCol = mix(vec3(0.980, 0.968, 0.937), lightCol, 0.26);
  col = mix(col, lightCol, uLight);

  gl_FragColor = vec4(col, 1.0);
}`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('[RTGL]', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function init(canvas) {
    if (!canvas) return null;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
            || canvas.getContext('experimental-webgl');
    if (!gl) return null;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res:    gl.getUniformLocation(prog, 'uRes'),
      time:   gl.getUniformLocation(prog, 'uTime'),
      mouse:  gl.getUniformLocation(prog, 'uMouse'),
      scroll: gl.getUniformLocation(prog, 'uScroll'),
      light:  gl.getUniformLocation(prog, 'uLight')
    };

    const state = { mx: 0, my: 0, tx: 0, ty: 0, scroll: 0, light: 0, targetLight: 0, run: true, t0: performance.now() };

    function resize() {
      // The field is a soft, out-of-focus backdrop, so it is rendered at
      // roughly half resolution and upscaled by the compositor. Visually
      // identical, ~4x cheaper on low-end GPUs.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * 0.55;
      const w = Math.floor(innerWidth * dpr), h = Math.floor(innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(U.res, canvas.width, canvas.height);
    }

    function frame(now) {
      if (!state.run) return;
      state.mx += (state.tx - state.mx) * 0.045;
      state.my += (state.ty - state.my) * 0.045;
      state.light += (state.targetLight - state.light) * 0.06;
      gl.uniform1f(U.time, (now - state.t0) / 1000);
      gl.uniform2f(U.mouse, state.mx, state.my);
      gl.uniform1f(U.scroll, state.scroll);
      gl.uniform1f(U.light, state.light);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      requestAnimationFrame(frame);
    }

    resize();
    addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(frame);

    document.addEventListener('visibilitychange', () => {
      state.run = !document.hidden;
      if (state.run) { state.t0 = performance.now() - 1; requestAnimationFrame(frame); }
    });

    return {
      pointer(nx, ny) { state.tx = nx; state.ty = ny; },
      scroll(v) { state.scroll = v; },
      theme(isLight) { state.targetLight = isLight ? 1 : 0; },
      stop() { state.run = false; }
    };
  }

  return { init };
})();
