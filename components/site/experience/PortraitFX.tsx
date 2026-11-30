"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

/* WebGL hover effect for the About portrait.

   The canvas sits exactly over the <img> (same box, same object-cover
   framing) and stays invisible until the pointer enters. Then:
   - a liquid lens follows the cursor: its edge wobbles, it magnifies the
     photo under it and shows it in full colour;
   - outside the lens the photo turns into a rotated halftone in the
     section's --hero colour on peach, spreading outward from the cursor
     like an ink wave;
   - moving the pointer drags the pixels along (velocity flow) and splits
     the RGB channels in proportion to speed, with a soft peach rim.
   On leave everything flows back to the plain photo and the render loop
   stops. Skipped for touch / coarse pointers, reduced motion, missing
   WebGL or an image that fails to load: the <img> underneath remains. */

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
uniform float u_hover;
uniform float u_spread;
uniform float u_time;
uniform float u_cell;
uniform vec3 u_ink;
uniform vec3 u_paper;
varying vec2 v_uv;

// object-fit: cover; object-position: 50% 25%
vec2 cover(vec2 uv) {
  float rs = u_res.x / u_res.y;
  float ri = u_img.x / u_img.y;
  vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  return uv * s + (1.0 - s) * vec2(0.5, 0.25);
}

void main() {
  vec2 uv = v_uv;
  vec2 asp = vec2(u_res.x / u_res.y, 1.0);
  vec2 d = (uv - u_mouse) * asp;
  float dist = length(d);
  float ang = atan(d.y, d.x);

  // Liquid lens with a wobbling edge
  float wob = 0.022 * sin(ang * 5.0 + u_time * 2.2)
            + 0.016 * sin(ang * 3.0 - u_time * 1.4);
  float edge = (0.27 + wob) * u_hover;
  float inside = 1.0 - smoothstep(edge - 0.012, edge + 0.012, dist);

  // Magnify toward the cursor, drag with the pointer, gentle ripple
  float f = clamp(1.0 - dist / max(edge, 1e-3), 0.0, 1.0);
  float fall = exp(-dist * dist * 14.0);
  vec2 luv = uv - (uv - u_mouse) * 0.22 * f * f * u_hover;
  luv -= u_vel * fall * 0.9;
  luv += 0.0035 * u_hover * vec2(
    sin(uv.y * 28.0 + u_time * 3.0),
    cos(uv.x * 28.0 + u_time * 2.4)
  );

  // Chromatic split grows with speed
  vec2 dir = normalize(d + 1e-5) / asp;
  float split = (length(u_vel) * 1.4 + 0.0025 * u_hover) * (0.35 + fall);
  vec3 lens;
  lens.r = texture2D(u_tex, cover(luv + dir * split)).r;
  lens.g = texture2D(u_tex, cover(luv)).g;
  lens.b = texture2D(u_tex, cover(luv - dir * split)).b;

  // Halftone outside the lens, spreading out from the cursor
  vec2 ouv = uv - u_vel * fall * 0.4;
  vec3 base = texture2D(u_tex, cover(ouv)).rgb;
  float lum = dot(base, vec3(0.299, 0.587, 0.114));
  vec2 g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / u_cell;
  float rad = sqrt(1.0 - lum) * 0.68;
  float dotM = 1.0 - smoothstep(rad - 0.09, rad + 0.09, length(fract(g) - 0.5));
  vec3 tone = mix(u_paper, u_ink, dotM);
  float front = u_spread * 1.7;
  float wave = 1.0 - smoothstep(front - 0.28, front, dist);
  vec3 outside = mix(base, tone, u_hover * wave);

  vec3 col = mix(outside, lens, inside);

  // Soft rim on the lens edge
  float rim = (1.0 - smoothstep(0.0, 0.018, abs(dist - edge))) * u_hover;
  col = mix(col, u_paper, rim * 0.55);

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

/** Reads the section's --hero background as 0..1 RGB (follows the theme). */
function inkFrom(el: Element | null): [number, number, number] {
  const bg = el ? getComputedStyle(el).backgroundColor : "";
  const m = bg.match(/[\d.]+/g);
  if (!m || m.length < 3) return [0.61, 0.11, 0.02];
  // Slightly deeper than the section so the dots read on peach.
  return [0, 1, 2].map((i) => (Number(m[i]) / 255) * 0.82) as [
    number,
    number,
    number,
  ];
}

export function PortraitFX({ src }: { src: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.closest<HTMLElement>("[data-ab-photo]");
    if (!canvas || !host) return;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!fine.matches) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      premultipliedAlpha: false,
    });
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
      hover: U("u_hover"),
      spread: U("u_spread"),
      time: U("u_time"),
      cell: U("u_cell"),
      ink: U("u_ink"),
      paper: U("u_paper"),
    };

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let ready = false;
    let dpr = 1;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.uniform2f(u.img, img.naturalWidth, img.naturalHeight);
      ready = true;
    };
    img.src = src;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    /* Animated state: pointer target, smoothed pointer, velocity, hover. */
    const s = {
      tx: 0.5,
      ty: 0.35,
      mx: 0.5,
      my: 0.35,
      vx: 0,
      vy: 0,
      hover: 0,
      spread: 0,
    };
    let raf = 0;
    let running = false;
    const t0 = performance.now();

    const frame = () => {
      const px = s.mx;
      const py = s.my;
      s.mx += (s.tx - s.mx) * 0.16;
      s.my += (s.ty - s.my) * 0.16;
      // Velocity eases toward the latest motion and decays at rest.
      s.vx += (s.mx - px - s.vx) * 0.3;
      s.vy += (s.my - py - s.vy) * 0.3;
      const len = Math.hypot(s.vx, s.vy);
      const k = len > 0.04 ? 0.04 / len : 1;

      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.mouse, s.mx, s.my);
      gl.uniform2f(u.vel, s.vx * k, s.vy * k);
      gl.uniform1f(u.hover, s.hover);
      gl.uniform1f(u.spread, s.spread);
      gl.uniform1f(u.time, (performance.now() - t0) / 1000);
      gl.uniform1f(u.cell, 5.5 * dpr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      raf = running ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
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
      s.mx = s.tx;
      s.my = s.ty;
      const ink = inkFrom(host.closest("section"));
      gl.uniform3f(u.ink, ink[0], ink[1], ink[2]);
      gl.uniform3f(u.paper, PAPER[0], PAPER[1], PAPER[2]);
      gsap.killTweensOf(s);
      gsap.to(s, { hover: 1, duration: 0.9, ease: "expo.out" });
      gsap.to(s, { spread: 1, duration: 1.4, ease: "power2.out" });
      start();
      gsap.set(canvas, { opacity: 1 });
    };

    const onLeave = () => {
      if (!running) return;
      gsap.killTweensOf(s);
      gsap.to(s, { spread: 0, duration: 0.6, ease: "power2.in" });
      gsap.to(s, {
        hover: 0,
        duration: 0.8,
        ease: "power3.inOut",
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
