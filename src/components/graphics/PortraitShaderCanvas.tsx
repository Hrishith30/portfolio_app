"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import * as THREE from "three";

const PORTRAIT_SRC = "/portrait.jpg";
const PERMANENT_ZOOM = 1.08;
const PERMANENT_OFFSET_X = 0.03;
const PERMANENT_OFFSET_Y = 0.04;

/**
 * Permanent WebGL GLSL Liquid Shader Portrait Canvas.
 * Renders /portrait.jpg with Zoom 1.08x, Pan X 3, Pan Y 4, cursor-reactive damped liquid ripple
 * & prism edge refraction, plus subtle 3D Framer Motion spring tilt.
 */
export function PortraitShaderCanvas() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 180, damping: 24 });
  const sy = useSpring(my, { stiffness: 180, damping: 24 });
  const rotateY = useTransform(sx, [0, 1], [-6, 6]);
  const rotateX = useTransform(sy, [0, 1], [6, -6]);

  const pointerStateRef = useRef({
    x: 0.5,
    y: 0.5,
    velocity: 0,
    hovered: false,
    hoverMix: 0,
  });

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    try {
      const scene = new THREE.Scene();
      const width = host.clientWidth || 440;
      const height = host.clientHeight || 540;

      const rendererInstance = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      rendererInstance.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      rendererInstance.setSize(width, height);
      rendererInstance.setClearColor(0x000000, 0);

      host.innerHTML = "";
      host.appendChild(rendererInstance.domElement);

      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const planeGeo = new THREE.PlaneGeometry(2, 2);
      const loader = new THREE.TextureLoader();

      const uniforms = {
        uTexture: { value: null as THREE.Texture | null },
        uHasTex: { value: 0 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uTexSize: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uVelocity: { value: 0 },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uZoom: { value: PERMANENT_ZOOM },
        uOffset: { value: new THREE.Vector2(PERMANENT_OFFSET_X, PERMANENT_OFFSET_Y) },
        uAssemble: { value: prefersReduced ? 1 : 0 },
      };

      const shaderMat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uTexture;
          uniform float uHasTex;
          uniform vec2 uResolution;
          uniform vec2 uTexSize;
          uniform vec2 uMouse;
          uniform float uVelocity;
          uniform float uHover;
          uniform float uTime;
          uniform float uZoom;
          uniform vec2 uOffset;
          uniform float uAssemble;
          varying vec2 vUv;

          vec2 coverUv(vec2 uv) {
            float screenRatio = uResolution.x / max(1.0, uResolution.y);
            float texRatio = uTexSize.x / max(1.0, uTexSize.y);
            vec2 ratio = screenRatio < texRatio
              ? vec2(screenRatio / texRatio, 1.0)
              : vec2(1.0, texRatio / screenRatio);
            return (uv - 0.5) * ratio / max(0.5, uZoom) + 0.5 - uOffset;
          }

          void main() {
            if (uHasTex < 0.5) {
              gl_FragColor = vec4(0.11, 0.12, 0.14, 1.0);
              return;
            }

            vec2 uv = vUv;

            // Staggered horizontal strips slide from alternating sides and lock cleanly together
            if (uAssemble < 0.999) {
              float strips = 10.0;
              float row = floor(clamp(1.0 - uv.y, 0.0, 0.9999) * strips);
              float stagger = row / (strips - 1.0);
              float stripT = clamp((uAssemble - stagger * 0.28) / 0.72, 0.0, 1.0);
              float inv = 1.0 - stripT;
              float eased = 1.0 - inv * inv * inv * inv;
              float slideDir = mod(row, 2.0) < 0.5 ? -1.0 : 1.0;
              float slideX = slideDir * (1.0 - eased) * 0.92;
              uv.x -= slideX;
              if (uv.x < 0.0 || uv.x > 1.0) {
                gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
                return;
              }
            }

            vec2 m = vec2(uMouse.x, 1.0 - uMouse.y);
            float dist = distance(uv, m);

            float ripple = sin(dist * 26.0 - uTime * 5.0) * exp(-dist * 4.5) * (0.012 + uVelocity * 0.032) * uHover;
            vec2 dir = normalize(uv - m + 0.0001);
            vec2 uvR = coverUv(uv + dir * ripple * 1.35);
            vec2 uvG = coverUv(uv + dir * ripple);
            vec2 uvB = coverUv(uv + dir * ripple * 0.65);

            float r = texture2D(uTexture, uvR).r;
            float g = texture2D(uTexture, uvG).g;
            float b = texture2D(uTexture, uvB).b;
            gl_FragColor = vec4(r, g, b, 1.0);
          }
        `,
      });

      const quad = new THREE.Mesh(planeGeo, shaderMat);
      scene.add(quad);

      let assembleStartMs: number | null = prefersReduced ? 0 : null;
      let isVisible = true;
      const ASSEMBLE_DURATION_MS = 1050;

      const beginAssembleIfReady = () => {
        if (prefersReduced || assembleStartMs !== null || !isVisible) return;
        const win = window as Window & { __hmPreloaderOpen?: boolean };
        if (!win.__hmPreloaderOpen && uniforms.uHasTex.value > 0.5) {
          assembleStartMs = performance.now();
        }
      };

      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting) {
            isVisible = true;
            beginAssembleIfReady();
          } else {
            isVisible = false;
            if (!prefersReduced) {
              assembleStartMs = null;
              uniforms.uAssemble.value = 0;
            }
          }
        },
        { threshold: 0.05 }
      );
      io.observe(host);

      const onPreloaderExit = () => {
        beginAssembleIfReady();
      };
      window.addEventListener("hm-preloader-exit", onPreloaderExit);

      const fallbackTimer = setTimeout(() => {
        if (assembleStartMs === null && isVisible && uniforms.uHasTex.value > 0.5) {
          assembleStartMs = performance.now();
        }
      }, 4600);

      let loadedTex: THREE.Texture | null = null;
      loader.load(PORTRAIT_SRC, (texture) => {
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        loadedTex = texture;
        uniforms.uTexture.value = texture;
        uniforms.uHasTex.value = 1;
        const img = texture.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height) {
          uniforms.uTexSize.value.set(img.width, img.height);
        }
        beginAssembleIfReady();
      });

      const ro = new ResizeObserver(() => {
        if (!host || !rendererInstance) return;
        const w = host.clientWidth || 440;
        const h = host.clientHeight || 540;
        rendererInstance.setSize(w, h);
        uniforms.uResolution.value.set(w, h);
      });
      ro.observe(host);

      const timer = new THREE.Timer();
      timer.connect(document);
      const renderLoop = (timestamp?: number) => {
        timer.update(timestamp);
        const t = timer.getElapsed();
        const p = pointerStateRef.current;
        p.velocity *= 0.92;
        const targetHover = !prefersReduced && p.hovered ? 1 : 0;
        p.hoverMix += (targetHover - p.hoverMix) * 0.14;
        if (!p.hovered && p.hoverMix < 0.002) p.hoverMix = 0;
        uniforms.uTime.value = prefersReduced ? 0 : t;
        uniforms.uMouse.value.set(p.x, p.y);
        uniforms.uVelocity.value = p.velocity;
        uniforms.uHover.value = p.hoverMix;
        if (!prefersReduced) {
          beginAssembleIfReady();
          if (assembleStartMs !== null && uniforms.uAssemble.value < 1) {
            const elapsed = performance.now() - assembleStartMs;
            uniforms.uAssemble.value = Math.min(1, elapsed / ASSEMBLE_DURATION_MS);
          }
        }
        rendererInstance.render(scene, camera);
        if (!prefersReduced) rafId = requestAnimationFrame(renderLoop);
      };
      renderLoop();

      return () => {
        clearTimeout(fallbackTimer);
        io.disconnect();
        window.removeEventListener("hm-preloader-exit", onPreloaderExit);
        cancelAnimationFrame(rafId);
        timer.dispose();
        ro.disconnect();
        loadedTex?.dispose();
        planeGeo.dispose();
        shaderMat.dispose();
        rendererInstance.dispose();
      };
    } catch {
      return undefined;
    }
  }, []);

  const updatePointerPos = (e: React.PointerEvent<HTMLDivElement>, resetDelta = false) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    if (resetDelta || !pointerStateRef.current.hovered) {
      pointerStateRef.current.velocity = 0.25;
    } else {
      const dx = nx - pointerStateRef.current.x;
      const dy = ny - pointerStateRef.current.y;
      pointerStateRef.current.velocity = Math.min(1, Math.hypot(dx, dy) * 16);
    }
    pointerStateRef.current.hovered = true;
    pointerStateRef.current.x = nx;
    pointerStateRef.current.y = ny;
    mx.set(nx);
    my.set(ny);
  };

  return (
    <motion.div
      ref={frameRef}
      onPointerEnter={(e) => updatePointerPos(e, true)}
      onPointerMove={(e) => updatePointerPos(e, false)}
      onPointerLeave={() => {
        pointerStateRef.current.hovered = false;
        mx.set(0.5);
        my.set(0.5);
      }}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1000 }}
      role="img"
      aria-label="Hrishith Raj Reddy Malgireddy mountain portrait rendered with interactive WebGL liquid shader"
      className="relative mx-auto aspect-[4/4.35] w-full max-w-[540px] max-h-[34dvh] sm:max-h-[min(560px,60dvh)] overflow-hidden rounded-sm border border-hairline-strong bg-charcoal shadow-xl"
    >
      <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />
    </motion.div>
  );
}
