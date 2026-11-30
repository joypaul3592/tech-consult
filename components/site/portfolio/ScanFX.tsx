"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

/* WebGL hover effect for the case-study artwork: an X-ray / blueprint
   scanner (the About portrait has a liquid lens, Insights a mosaic).

   - Entering sends a shockwave ring out from the entry point that
     refracts the picture as it passes.
   - A round scanner follows the cursor. Inside it the art turns into an
     X-ray: edges (Sobel) glow peach-to-white on a deep --hero ground, over
     a faint blueprint grid, with scanlines and a bright bar sweeping
     down. Its rim is a rotating dashed reticle with a crosshair centre.
   - Outside the scanner the art dims slightly so the scan reads as focus;
     moving fast drags the pixels behind the cursor.
   On leave the scanner closes and the loop stops. Skipped for touch /
   coarse pointers, reduced motion, missing WebGL or remote images. */

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_img;
uniform vec2 u_mouse;
uniform vec2 u_vel;
uniform vec2 u_origin;
uniform float u_hover;
uniform float u_shock;
uniform float u_time;
uniform float u_dpr;
uniform vec3 u_ink;
uniform vec3 u_paper;
varying vec2 v_uv;

vec2 cover(vec2 uv) {
  float rs = u_res.x / u_res.y;
  float ri = u_img.x / u_img.y;
  vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  return uv * s + (1.0 - s) * 0.5;
}

float lum(vec2 uv) {
  return dot(texture2D(u_tex, cover(uv)).rgb, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec2 uv = v_uv;
  vec2 asp = vec2(u_res.x / u_res.y, 1.0);

  // Shockwave from the entry point
  vec2 sd = (uv - u_origin) * asp;
  float sdist = length(sd);
  float ring = exp(-pow((sdist - u_shock * 1.5) / 0.08, 2.0)) * (1.0 - u_shock);
  uv -= normalize(sd + 1e-5) / asp * ring * 0.04;

  vec2 d = (uv - u_mouse) * asp;
  float dist = length(d);
  float fall = exp(-dist * dist * 10.0);
  uv -= u_vel * fall * 0.8;

  vec3 base = texture2D(u_tex, cover(uv)).rgb;

  // Scanner
  float R = 0.36 * u_hover;
  float inside = 1.0 - smoothstep(R - 0.03, R, dist);

  // Sobel edges
  vec2 o = 1.4 / u_res;
  float tl = lum(uv + vec2(-o.x, -o.y)), t = lum(uv + vec2(0.0, -o.y)), tr = lum(uv + vec2(o.x, -o.y));
  float l = lum(uv + vec2(-o.x, 0.0)), r = lum(uv + vec2(o.x, 0.0));
  float bl = lum(uv + vec2(-o.x, o.y)), b = lum(uv + vec2(0.0, o.y)), br = lum(uv + vec2(o.x, o.y));
  float gx = (tr + 2.0 * r + br) - (tl + 2.0 * l + bl);
  float gy = (bl + 2.0 * b + br) - (tl + 2.0 * t + tr);
  float edge = length(vec2(gx, gy));

  vec3 xray = u_ink * 0.28;
  vec2 cell = fract(gl_FragCoord.xy / (14.0 * u_dpr));
  float grid = max(step(0.93, cell.x), step(0.93, cell.y));
  xray += u_paper * grid * 0.07;
  xray = mix(xray, u_paper, smoothstep(0.06, 0.45, edge));
  xray += vec3(1.0) * smoothstep(0.45, 1.0, edge) * 0.55;
  xray *= 0.88 + 0.12 * sin(gl_FragCoord.y / u_dpr * 1.6 - u_time * 10.0);
  float bar = exp(-pow((v_uv.y - fract(u_time * 0.4) * 1.3 + 0.15) * 14.0, 2.0));
  xray += u_paper * bar * 0.35;

  vec3 outside = base * (1.0 - 0.3 * u_hover);
  vec3 col = mix(outside, xray, inside);

  // Reticle: rotating dashed rim + crosshair
  float ang = atan(d.y, d.x) / 6.28318 + 0.5;
  float dash = step(0.45, fract(ang * 24.0 + u_time * 0.25));
  float rim = (1.0 - smoothstep(0.0, 0.006, abs(dist - R))) * dash * u_hover;
  float cross_ = (1.0 - smoothstep(0.0, 0.0025, min(abs(d.x), abs(d.y))))
               * (1.0 - smoothstep(0.02, 0.045, dist)) * u_hover;
  col = mix(col, u_paper, max(rim, cross_) * 0.9);

  // Shock ring glint
  col += u_paper * ring * 0.25;

  gl_FragColor = vec4(col, 1.0);
}`;

const PAPER: [number, number, number] = [1, 201 / 255, 181 / 255];

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/** The section's --hero background as 0..1 RGB (follows the theme). */
function inkFrom(el: Element | null): [number, number, number] {
  const m = el ? getComputedStyle(el).backgroundColor.match(/[\d.]+/g) : null;
  if (!m || m.length < 3) return [0.61, 0.11, 0.02];
  return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
}

export function ScanFX({ src }: { src: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || !src.startsWith("/")) return;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!fine.matches) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      res: U("u_res"),
      img: U("u_img"),
      mouse: U("u_mouse"),
      vel: U("u_vel"),
      origin: U("u_origin"),
      hover: U("u_hover"),
      shock: U("u_shock"),
      time: U("u_time"),
      dpr: U("u_dpr"),
      ink: U("u_ink"),
      paper: U("u_paper"),
    };
    gl.uniform3f(u.paper, PAPER[0], PAPER[1], PAPER[2]);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    /* Texture from Next's optimiser (same origin, a small WebP) rather than
       the multi-MB source PNG. */
    let ready = false;
    const img = new Image();
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.uniform2f(u.img, img.naturalWidth, img.naturalHeight);
      ready = true;
    };
    img.src = `/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`;

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const s = {
      tx: 0.5,
      ty: 0.5,
      mx: 0.5,
      my: 0.5,
      vx: 0,
      vy: 0,
      ox: 0.5,
      oy: 0.5,
      hover: 0,
      shock: 1,
    };
    let raf = 0;
    let running = false;
    const t0 = performance.now();

    const frame = () => {
      const px = s.mx;
      const py = s.my;
      s.mx += (s.tx - s.mx) * 0.16;
      s.my += (s.ty - s.my) * 0.16;
      s.vx += (s.mx - px - s.vx) * 0.3;
      s.vy += (s.my - py - s.vy) * 0.3;
      const len = Math.hypot(s.vx, s.vy);
      const k = len > 0.035 ? 0.035 / len : 1;

      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.mouse, s.mx, s.my);
      gl.uniform2f(u.vel, s.vx * k, s.vy * k);
      gl.uniform2f(u.origin, s.ox, s.oy);
      gl.uniform1f(u.hover, s.hover);
      gl.uniform1f(u.shock, s.shock);
      gl.uniform1f(u.time, (performance.now() - t0) / 1000);
      gl.uniform1f(u.dpr, dpr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = running ? requestAnimationFrame(frame) : 0;
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
      gsap.set(canvas, { opacity: 0 });
    };

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      s.tx = (e.clientX - r.left) / r.width;
      s.ty = (e.clientY - r.top) / r.height;
    };

    const onEnter = (e: PointerEvent) => {
      if (!ready) return;
      toLocal(e);
      s.mx = s.ox = s.tx;
      s.my = s.oy = s.ty;
      const ink = inkFrom(host.closest("section"));
      gl.uniform3f(u.ink, ink[0], ink[1], ink[2]);
      gsap.killTweensOf(s);
      gsap.to(s, { hover: 1, duration: 0.7, ease: "expo.out" });
      gsap.fromTo(
        s,
        { shock: 0 },
        { shock: 1, duration: 1.1, ease: "power2.out" },
      );
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
      gsap.set(canvas, { opacity: 1 });
    };

    const onLeave = () => {
      if (!running) return;
      gsap.killTweensOf(s);
      s.shock = 1;
      gsap.to(s, {
        hover: 0,
        duration: 0.55,
        ease: "power3.in",
        onComplete: stop,
      });
    };

    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", toLocal);
    host.addEventListener("pointerleave", onLeave);

    return () => {
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", toLocal);
      host.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      gsap.killTweensOf(s);
      cancelAnimationFrame(raf);
      running = false;
      img.onload = null;
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full opacity-0"
    />
  );
}
