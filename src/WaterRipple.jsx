import { useEffect, useRef } from "react";

/* ───────── Tweak these to taste ───────── */
const CONFIG = {
  simWidth: 420,        // simulation grid width (higher = finer ripples, more GPU)
  radius: 0.02,         // size of the "finger" touching the water (1 = hero height)
  damping: 0.976,       // closer to 1 = ripples live longer
  refraction: 0.25,     // how strongly the image bends
  normalStrength: 5.0,  // strength of light/specular response
  specular: 0.05,       // brightness of the glints on ripple crests
  ambient: 0.0001,      // idle liquid drift (0 = perfectly still when idle)
  maxShift: 0.006,      // hard cap on how far any pixel can be displaced
  maxDpr: 1.5,          // cap pixel ratio for performance
  idleMs: 5000,         // simulation sleeps this long after the last movement
};

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

/* Wave simulation: R = current height, G = previous height */
const SIM_FRAG = PRECISION + `
varying vec2 vUv;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform float uAspect;
uniform vec2 uM0;
uniform vec2 uM1;
uniform float uAmp;
uniform float uRadius;
uniform float uDamping;

void main() {
  vec2 s = texture2D(uState, vUv).rg;
  float l = texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r;
  float r = texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float d = texture2D(uState, vUv - vec2(0.0, uTexel.y)).r;
  float u = texture2D(uState, vUv + vec2(0.0, uTexel.y)).r;

  float next = ((l + r + u + d) * 0.5 - s.g) * uDamping;

  if (uAmp > 0.0) {
    vec2 sc = vec2(uAspect, 1.0);
    vec2 p = vUv * sc;
    vec2 a = uM0 * sc;
    vec2 b = uM1 * sc;
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);
    float dist = length(p - (a + ab * t));
    next -= uAmp * exp(-(dist * dist) / (uRadius * uRadius));
    next = max(next, -0.5);
  }
  gl_FragColor = vec4(next, s.r, 0.0, 1.0);
}`;

/* Final pass: draw hero image refracted through the water surface */
const RENDER_FRAG = PRECISION + `
varying vec2 vUv;
uniform sampler2D uImage;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec2 uCover;
uniform float uTime;
uniform float uRefract;
uniform float uNormal;
uniform float uSpec;
uniform float uAmbient;
uniform float uMaxShift;

void main() {
  float h  = texture2D(uState, vUv).r;
  float hL = texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture2D(uState, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture2D(uState, vUv + vec2(0.0, uTexel.y)).r;
  vec2 grad = vec2(hR - hL, hU - hD);

  // organic idle drift
  vec2 amb = vec2(
    sin(vUv.y * 6.0 + uTime * 0.6) + sin(vUv.y * 13.0 - uTime * 0.4),
    cos(vUv.x * 7.0 + uTime * 0.5) + cos(vUv.x * 11.0 - uTime * 0.3)
  ) * uAmbient;

  // emulate background-size: cover; background-position: center
  vec2 uv = (vUv - 0.5) * uCover + 0.5;

  // displacement is capped so the image can never be scrambled
  vec2 off = clamp(grad * uRefract, vec2(-uMaxShift), vec2(uMaxShift)) * uCover + amb;

  // tiny chromatic split for a glassy refraction feel
  float cr = texture2D(uImage, clamp(uv + off * 1.05, 0.001, 0.999)).r;
  float cg = texture2D(uImage, clamp(uv + off,        0.001, 0.999)).g;
  float cb = texture2D(uImage, clamp(uv + off * 0.95, 0.001, 0.999)).b;
  vec3 col = vec3(cr, cg, cb);

  // light on the surface
  vec3 n = normalize(vec3(-grad * uNormal, 1.0));
  vec3 L = normalize(vec3(-0.4, 0.6, 0.7));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, H), 0.0), 90.0) * uSpec;

  col *= 1.0 + h * 0.05;
  col += spec;

  gl_FragColor = vec4(col, 1.0);
}`;

/* ───────── WebGL helpers ───────── */
function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(gl, fragSrc) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.bindAttribLocation(p, 0, "aPos");
  gl.linkProgram(p);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(p));
    return null;
  }
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    u[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}

function makeTarget(gl, w, h, fmt) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  const filter = fmt.linear ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, fmt.type, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fbo, ok };
}

function pickFormat(gl) {
  const candidates = [];
  const hf = gl.getExtension("OES_texture_half_float");
  gl.getExtension("EXT_color_buffer_half_float");
  if (hf) {
    candidates.push({
      type: hf.HALF_FLOAT_OES,
      linear: !!gl.getExtension("OES_texture_half_float_linear"),
    });
  }
  if (gl.getExtension("OES_texture_float")) {
    gl.getExtension("WEBGL_color_buffer_float");
    candidates.push({
      type: gl.FLOAT,
      linear: !!gl.getExtension("OES_texture_float_linear"),
    });
  }
  for (const c of candidates) {
    const t = makeTarget(gl, 4, 4, c);
    gl.deleteTexture(t.tex);
    gl.deleteFramebuffer(t.fbo);
    if (t.ok) return c;
  }
  return null;
}

/* ───────── Component ───────── */
export default function WaterRipple({ image }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;

    const fallback = () => {
      canvas.style.display = "none"; // CSS background stays visible
    };

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      fallback();
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) return fallback();

    const fmt = pickFormat(gl);
    const simProg = createProgram(gl, SIM_FRAG);
    const renderProg = createProgram(gl, RENDER_FRAG);
    if (!fmt || !simProg || !renderProg) return fallback();

    // full-screen triangle pair
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let disposed = false;
    let raf = 0;
    let visible = true;
    let ready = false;
    let imgAspect = 1;
    let aspect = 1;
    let simW = 2, simH = 2;
    let read = null, write = null;
    let imageTex = null;
    let seg = null;
    let prevPt = null;
    let activeUntil = 0;
    let lastT = 0;
    let acc = 0;
    const t0 = performance.now();
    const STEP = 1000 / 60;

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    const freeSim = () => {
      [read, write].forEach((t) => {
        if (!t) return;
        gl.deleteTexture(t.tex);
        gl.deleteFramebuffer(t.fbo);
      });
      read = write = null;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      aspect = w / h;
      simW = CONFIG.simWidth;
      simH = Math.max(2, Math.round(simW / aspect));
      freeSim();
      read = makeTarget(gl, simW, simH, fmt);
      write = makeTarget(gl, simW, simH, fmt);
    };

    const simStep = () => {
      gl.useProgram(simProg.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, write.fbo);
      gl.viewport(0, 0, simW, simH);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      const u = simProg.u;
      gl.uniform1i(u.uState, 0);
      gl.uniform2f(u.uTexel, 1 / simW, 1 / simH);
      gl.uniform1f(u.uAspect, aspect);
      gl.uniform1f(u.uRadius, CONFIG.radius);
      gl.uniform1f(u.uDamping, CONFIG.damping);
      if (seg) {
        gl.uniform2f(u.uM0, seg.x0, seg.y0);
        gl.uniform2f(u.uM1, seg.x1, seg.y1);
        gl.uniform1f(u.uAmp, seg.amp);
        seg = null;
      } else {
        gl.uniform1f(u.uAmp, 0);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      [read, write] = [write, read];
    };

    const draw = (time) => {
      gl.useProgram(renderProg.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const u = renderProg.u;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, imageTex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, read.tex);
      gl.uniform1i(u.uImage, 0);
      gl.uniform1i(u.uState, 1);
      gl.uniform2f(u.uTexel, 1 / simW, 1 / simH);
      // same math as CSS "cover" + "center"
      const cover = aspect > imgAspect
        ? [1, imgAspect / aspect]
        : [aspect / imgAspect, 1];
      gl.uniform2f(u.uCover, cover[0], cover[1]);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uRefract, CONFIG.refraction);
      gl.uniform1f(u.uNormal, CONFIG.normalStrength);
      gl.uniform1f(u.uSpec, CONFIG.specular);
      gl.uniform1f(u.uAmbient, CONFIG.ambient);
      gl.uniform1f(u.uMaxShift, CONFIG.maxShift);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - lastT, 100);
      lastT = now;
      if (now < activeUntil) {
        acc += dt;
        let steps = 0;
        while (acc >= STEP && steps < 3) {
          simStep();
          acc -= STEP;
          steps++;
        }
        if (acc > STEP) acc = 0;
      } else {
        acc = 0; // sleeping: only the cheap render pass runs
      }
      draw((now - t0) / 1000);
      if (canvas.style.opacity !== "1") canvas.style.opacity = "1";
    };

    const start = () => {
      if (raf || !ready || !visible || disposed) return;
      lastT = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    /* ── input ── */
    const toUv = (e) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
    };
    const wake = () => {
      activeUntil = performance.now() + CONFIG.idleMs;
    };
    const onMove = (e) => {
      const [x, y] = toUv(e);
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        prevPt = null;
        return;
      }
      if (prevPt) {
        const speed = Math.hypot((x - prevPt[0]) * aspect, y - prevPt[1]);
        const amp = clamp(0.005 + speed * 0.6, 0.005, 0.035);
        if (!seg) seg = { x0: prevPt[0], y0: prevPt[1], x1: x, y1: y, amp };
        else {
          seg.x1 = x;
          seg.y1 = y;
          seg.amp = Math.max(seg.amp, amp);
        }
      }
      prevPt = [x, y];
      wake();
    };
    const onDown = (e) => {
      const [x, y] = toUv(e);
      seg = { x0: x, y0: y, x1: x, y1: y, amp: 0.06 }; // gentle "drop" on tap/click
      prevPt = [x, y];
      wake();
    };
    const onLeave = () => {
      prevPt = null;
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown, { passive: true });
    host.addEventListener("pointerleave", onLeave, { passive: true });

    /* ── observers ── */
    const ro = new ResizeObserver(() => {
      if (disposed) return;
      resize();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    });
    io.observe(canvas);

    const onLost = (e) => {
      e.preventDefault();
      stop();
      fallback();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    /* ── load image ── */
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (disposed) return;
      imgAspect = img.naturalWidth / img.naturalHeight;
      imageTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, imageTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      if (!read) resize();
      start();
    };
    img.onerror = fallback;
    img.src = image;

    /* ── cleanup ── */
    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      freeSim();
      if (imageTex) gl.deleteTexture(imageTex);
      gl.deleteBuffer(quad);
      gl.deleteProgram(simProg.p);
      gl.deleteProgram(renderProg.p);
    };
  }, [image]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        zIndex: 0, // behind overlay (1), name row (2) and nav (10)
        pointerEvents: "none",
        opacity: 0, // fades in only once the first WebGL frame is ready
        transition: "opacity 0.4s ease",
      }}
    />
  );
}