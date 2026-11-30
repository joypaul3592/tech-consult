"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

/* WebGL hover effect for the Expertise artwork: water ripples (the other
   sections use a liquid lens, a mosaic and an X-ray scanner).

   - Entering drops a big ripple at the entry point; moving the cursor
     keeps dropping smaller ones along its path, so it leaves a wake.
   - Every ripple is a damped ring travelling outward. The rings refract
     the picture, split its colour channels slightly at the crests, catch
     a peach highlight on the crests and a soft shadow in the troughs.
   - The picture eases into a slight zoom while hovered.
   The loop runs while hovered or while ripples are still alive, then
   stops. The canvas lives inside the image's parallax wrapper so it
   moves with it. Skipped for touch / coarse pointers, reduced motion,
   missing WebGL or remote images. */

const MAX = 12;
const LIFE = 2.4;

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
uniform vec4 u_rip[${MAX}];
uniform float u_time;
uniform float u_hover;
uniform vec3 u_paper;
varying vec2 v_uv;

vec2 cover(vec2 uv) {
  float rs = u_res.x / u_res.y;
  float ri = u_img.x / u_img.y;
  vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  return uv * s + (1.0 - s) * 0.5;
}

void main() {
  vec2 uv = 0.5 + (v_uv - 0.5) * (1.0 - 0.04 * u_hover);
  vec2 asp = vec2(u_res.x / u_res.y, 1.0);
  vec2 disp = vec2(0.0);
  float h = 0.0;

  for (int i = 0; i < ${MAX}; i++) {
    vec4 r = u_rip[i];            // xy: centre, z: birth time, w: strength
    float age = u_time - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > ${LIFE.toFixed(1)}) continue;
    vec2 d = (v_uv - r.xy) * asp;
    float dist = length(d);
    float x = dist - age * 0.42;
    float env = exp(-x * x * 70.0) * exp(-age * 1.7) * r.w;
    float wave = sin(x * 70.0) * env;
    disp += normalize(d + 1e-5) / asp * wave * 0.022;
    h += wave;
  }

  vec3 col;
  col.r = texture2D(u_tex, cover(uv - disp * 1.35)).r;
  col.g = texture2D(u_tex, cover(uv - disp)).g;
  col.b = texture2D(u_tex, cover(uv - disp * 0.65)).b;

  col += u_paper * max(h, 0.0) * 0.45;
  col *= 1.0 - max(-h, 0.0) * 0.3;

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

export function RippleFX({ src }: { src: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.closest<HTMLElement>("[data-sk-frame]");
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
      rip: U("u_rip"),
      time: U("u_time"),
      hover: U("u_hover"),
      paper: U("u_paper"),
    };
    gl.uniform3f(u.paper, PAPER[0], PAPER[1], PAPER[2]);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    /* Texture from Next's optimiser (same origin, small WebP). Next only
       accepts its configured qualities, hence q=75. */
    let ready = false;
    const img = new Image();
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.uniform2f(u.img, img.naturalWidth, img.naturalHeight);
      ready = true;
    };
    img.src = `/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    /* Ripple ring buffer: [x, y, birth, strength] per slot. */
    const rips = new Float32Array(MAX * 4);
    let slot = 0;
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;
    const drop = (x: number, y: number, strength: number) => {
      rips.set([x, y, now(), strength], slot * 4);
      slot = (slot + 1) % MAX;
    };

    const s = { hover: 0 };
    let hovering = false;
    let last = { x: -1, y: -1, t: 0 };
    let raf = 0;
    let running = false;

    const alive = () => {
      const t = now();
      for (let i = 0; i < MAX; i++)
        if (rips[i * 4 + 3] > 0 && t - rips[i * 4 + 2] < LIFE) return true;
      return false;
    };

    const frame = () => {
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform4fv(u.rip, rips);
      gl.uniform1f(u.time, now());
      gl.uniform1f(u.hover, s.hover);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!hovering && s.hover < 0.001 && !alive()) {
        running = false;
        raf = 0;
        gsap.set(canvas, { opacity: 0 });
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running) return;
      running = true;
      gsap.set(canvas, { opacity: 1 });
      raf = requestAnimationFrame(frame);
    };

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) / r.width,
        y: (e.clientY - r.top) / r.height,
      };
    };

    const onEnter = (e: PointerEvent) => {
      if (!ready) return;
      hovering = true;
      const p = toLocal(e);
      drop(p.x, p.y, 1);
      last = { ...p, t: performance.now() };
      gsap.to(s, {
        hover: 1,
        duration: 0.9,
        ease: "power3.out",
        overwrite: true,
      });
      start();
    };

    const onMove = (e: PointerEvent) => {
      if (!hovering) return;
      const p = toLocal(e);
      const moved = Math.hypot(p.x - last.x, p.y - last.y);
      const t = performance.now();
      if (moved > 0.05 || (moved > 0.01 && t - last.t > 140)) {
        drop(p.x, p.y, Math.min(0.75, 0.35 + moved * 3));
        last = { ...p, t };
      }
    };

    const onLeave = () => {
      hovering = false;
      gsap.to(s, {
        hover: 0,
        duration: 0.8,
        ease: "power3.inOut",
        overwrite: true,
      });
    };

    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    return () => {
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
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
