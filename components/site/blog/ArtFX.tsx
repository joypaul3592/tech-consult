"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

/* WebGL hover effect for the Insights artwork (different from the About
   portrait's lens):

   - Mosaic field: around the cursor the picture breaks into rounded tiles
     with cream paper gaps. Tiles pixelate toward their centre, get pushed
     away from the cursor (each by its own random amount) and flicker in
     brightness, so the collage looks like it's being shuffled.
   - Moving fast splits the colour channels.
   - A peach "Read" disc follows the cursor; clicking the art opens the
     guide (mouse only; the "Read guide" button stays the accessible way).

   The canvas is transparent until hover and its loop stops on leave.
   Skipped for touch / coarse pointers, reduced motion, missing WebGL,
   remote images (no CORS) or images that fail to load. */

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
uniform float u_time;
uniform float u_cell;
uniform vec3 u_paper;
varying vec2 v_uv;

vec2 cover(vec2 uv) {
  float rs = u_res.x / u_res.y;
  float ri = u_img.x / u_img.y;
  vec2 s = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  return uv * s + (1.0 - s) * 0.5;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  // A slight zoom while hovered
  vec2 uv = 0.5 + (v_uv - 0.5) * (1.0 - 0.035 * u_hover);
  vec2 asp = vec2(u_res.x / u_res.y, 1.0);

  vec2 px = v_uv * u_res;
  vec2 id = floor(px / u_cell);
  vec2 local = fract(px / u_cell) - 0.5;
  vec2 cc = (id + 0.5) * u_cell / u_res;
  float rnd = hash(id);

  // Field around the cursor
  float dist = length((cc - u_mouse) * asp);
  float field = (1.0 - smoothstep(0.06, 0.36 + 0.04 * rnd, dist)) * u_hover;
  float m = clamp(field, 0.0, 1.0);

  // Pixelate toward the tile centre, pushed away from the cursor
  vec2 away = normalize((cc - u_mouse) * asp + 1e-5) / asp;
  vec2 suv = mix(uv, 0.5 + (cc - 0.5) * (1.0 - 0.035 * u_hover), smoothstep(0.0, 0.8, m));
  suv -= away * field * 0.04 * (0.5 + rnd);
  suv += vec2(sin(u_time * 3.0 + rnd * 6.28), cos(u_time * 2.0 + rnd * 6.28)) * 0.003 * m;

  float split = length(u_vel) * 0.9 + 0.003 * m;
  vec3 col;
  col.r = texture2D(u_tex, cover(suv + vec2(split, 0.0))).r;
  col.g = texture2D(u_tex, cover(suv)).g;
  col.b = texture2D(u_tex, cover(suv - vec2(split, 0.0))).b;
  col *= 1.0 + (rnd - 0.5) * 0.22 * m;

  // Rounded tiles with paper gaps, gaps widen with the field
  float half_ = 0.5 - 0.17 * m;
  vec2 q = abs(local) - (half_ - 0.14);
  float box = length(max(q, 0.0)) - 0.14;
  float tile = 1.0 - smoothstep(-0.03, 0.03, box);
  col = mix(u_paper, col, mix(1.0, tile, smoothstep(0.02, 0.35, m)));

  gl_FragColor = vec4(col, 1.0);
}`;

const PAPER: [number, number, number] = [0.96, 0.91, 0.85];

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

export function ArtFX({ src, onOpen }: { src: string; onOpen: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const label = labelRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !label || !host) return;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!fine.matches) return;

    /* Cursor label (works even if WebGL is unavailable). */
    gsap.set(label, { xPercent: -50, yPercent: -50, scale: 0 });
    const lx = gsap.quickTo(label, "x", { duration: 0.5, ease: "power3.out" });
    const ly = gsap.quickTo(label, "y", { duration: 0.5, ease: "power3.out" });

    /* WebGL setup; `gl` stays null when unsupported or the image is remote. */
    const local = src.startsWith("/");
    const gl = local
      ? canvas.getContext("webgl", { alpha: false, antialias: false })
      : null;
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl?.createProgram() ?? null;
    let ok = false;
    if (gl && vs && fs && prog) {
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      ok = Boolean(gl.getProgramParameter(prog, gl.LINK_STATUS));
    }

    const s = {
      tx: 0.5,
      ty: 0.5,
      mx: 0.5,
      my: 0.5,
      vx: 0,
      vy: 0,
      hover: 0,
    };
    let raf = 0;
    let running = false;
    let ready = false;
    let dpr = 1;
    const t0 = performance.now();
    let draw = () => {};
    let tex: WebGLTexture | null = null;
    let buf: WebGLBuffer | null = null;
    const img = new Image();

    if (gl && prog && ok) {
      gl.useProgram(prog);
      buf = gl.createBuffer();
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
        time: U("u_time"),
        cell: U("u_cell"),
        paper: U("u_paper"),
      };
      gl.uniform3f(u.paper, PAPER[0], PAPER[1], PAPER[2]);

      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      img.onload = () => {
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGB,
            gl.RGB,
            gl.UNSIGNED_BYTE,
            img,
          );
          gl.uniform2f(u.img, img.naturalWidth, img.naturalHeight);
          ready = true;
        } catch {
          ready = false;
        }
      };
      img.src = src;

      draw = () => {
        s.mx += (s.tx - s.mx) * 0.18;
        s.my += (s.ty - s.my) * 0.18;
        const px = s.mx;
        const py = s.my;
        s.vx += (s.tx - px - s.vx) * 0.2;
        s.vy += (s.ty - py - s.vy) * 0.2;
        const len = Math.hypot(s.vx, s.vy);
        const k = len > 0.03 ? 0.03 / len : 1;
        gl.uniform2f(u.res, canvas.width, canvas.height);
        gl.uniform2f(u.mouse, s.mx, s.my);
        gl.uniform2f(u.vel, s.vx * k, s.vy * k);
        gl.uniform1f(u.hover, s.hover);
        gl.uniform1f(u.time, (performance.now() - t0) / 1000);
        gl.uniform1f(u.cell, 18 * dpr);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl?.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = () => {
      draw();
      raf = running ? requestAnimationFrame(loop) : 0;
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
      gsap.set(canvas, { opacity: 0 });
    };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      s.tx = x / r.width;
      s.ty = y / r.height;
      lx(x);
      ly(y);
    };

    const onEnter = (e: PointerEvent) => {
      onMove(e);
      gsap.set(label, {
        x: s.tx * host.clientWidth,
        y: s.ty * host.clientHeight,
      });
      gsap.to(label, {
        scale: 1,
        duration: 0.5,
        ease: "back.out(2)",
        overwrite: "auto",
      });
      if (!ready) return;
      s.mx = s.tx;
      s.my = s.ty;
      gsap.killTweensOf(s);
      gsap.to(s, { hover: 1, duration: 0.8, ease: "expo.out" });
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
      gsap.set(canvas, { opacity: 1 });
    };

    const onLeave = () => {
      gsap.to(label, {
        scale: 0,
        duration: 0.35,
        ease: "power3.in",
        overwrite: "auto",
      });
      if (!running) return;
      gsap.killTweensOf(s);
      gsap.to(s, {
        hover: 0,
        duration: 0.7,
        ease: "power3.inOut",
        onComplete: stop,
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
      gsap.killTweensOf(label);
      cancelAnimationFrame(raf);
      running = false;
      img.onload = null;
      if (gl) {
        gl.deleteTexture(tex);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    };
  }, [src]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0"
      />
      {/* Mouse-only shortcut; the "Read guide" button is the accessible way. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onOpen}
        className="absolute inset-0 hidden cursor-none [@media(hover:hover)_and_(pointer:fine)]:block"
      />
      <span
        ref={labelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 flex size-20 scale-0 items-center justify-center rounded-full bg-[#ffc9b5] text-xs font-semibold tracking-wide text-hero uppercase shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)]"
      >
        Read ↗
      </span>
    </>
  );
}
