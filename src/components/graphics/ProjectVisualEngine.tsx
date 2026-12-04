"use client";

import { useEffect, useRef } from "react";

export type StudyVariant =
  | "rag"
  | "sgchain"
  | "attendance"
  | "cure"
  | "mizzou"
  | "mern"
  | "owasp"
  | "terraform";

/**
 * Domain-specific real-time HTML5 Canvas 2D visualizations built directly from Hrishith's
 * resume projects and engineering experience — every single variant renders a distinct architecture:
 * - rag: 3D-projected vector embedding cloud + live cosine retrieval beam
 * - sgchain: Multi-layer neural network + smart-grid PMU knowledge graph (92% DDoS accuracy)
 * - attendance: OpenCV 68-point facial landmark mesh, bounding reticle, and MySQL commit
 * - mizzou: PyTorch ferrite-core loss convergence curves (+15% accuracy, -20% time)
 * - cure: Multi-harmonic wellness waveforms + privacy-scoped GenAI gate
 * - mern: Live API response-time histogram (-25% latency) + request throughput sparkline
 * - owasp: Rotating polar security radar sweep + OWASP endpoint vulnerability matrix
 * - terraform: Axonometric 3D isometric container & Kubernetes infrastructure cluster
 */
const OWASP_CHECKS = ["SQLi", "XSS", "Auth", "SSRF", "CORS"] as const;
const OWASP_INTERVAL_MS = 3000;

interface OwaspBlip {
  a: number;
  r: number;
  fixed: boolean;
}

function createRandomOwaspBlips(): OwaspBlip[] {
  const count = 3 + Math.floor(Math.random() * 3);
  return Array.from({ length: count }, (_, idx) => ({
    a: Math.random() * Math.PI * 2,
    r: 0.24 + Math.random() * 0.68,
    fixed: idx === 0 ? false : idx === 1 ? true : Math.random() > 0.4,
  }));
}

export function ProjectVisualCanvas({
  variant,
  interactivePulse = 0,
  compact = false,
  className = "",
}: {
  variant: StudyVariant;
  interactivePulse?: number;
  compact?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let time = interactivePulse * 1.4;

    const initNow = performance.now();
    let owaspYellowIdx = 1;
    let lastOwaspSwitch = initNow;
    let owaspBlips: OwaspBlip[] = [
      { a: 0.8, r: 0.65, fixed: true },
      { a: 2.5, r: 0.48, fixed: false },
      { a: 4.4, r: 0.78, fixed: true },
      { a: 5.5, r: 0.34, fixed: false },
    ];

    const draw = () => {
      const now = performance.now();
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(170, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      if (variant === "rag") {
        // 1. Klein Navy + 3D Vector Embedding Clusters + Multi-Hop LangChain Retrieval Chain
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#0F1733");
        grad.addColorStop(1, "#182859");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(130, 160, 255, 0.1)";
        ctx.lineWidth = 1;
        const step = compact ? 28 : 36;
        for (let gx = 0; gx < w; gx += step) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += step) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }

        const cx = w * 0.56;
        const cy = compact ? h * 0.45 : h * 0.51;
        const rx = w * 0.31;
        const ry = compact ? h * 0.26 : h * 0.31;

        interface VectorNode {
          x: number;
          y: number;
          z: number;
          cluster: number;
        }

        const pts: VectorNode[] = [];
        for (let c = 0; c < 3; c++) {
          const clusterAngle = (c * Math.PI * 2) / 3 + time * 0.22;
          const clusterTilt = (c - 1) * 0.32;
          for (let m = 0; m < 8; m++) {
            const localAng = (m / 8) * Math.PI * 2 + c * 0.7;
            const spread = 0.24 + (m % 3) * 0.11;
            const phi = clusterAngle + Math.cos(localAng) * spread;
            const theta = clusterTilt + Math.sin(localAng) * spread * 1.15;
            const r = 0.52 + ((m * 3 + c) % 5) * 0.085;
            pts.push({
              x: cx + Math.cos(phi) * Math.cos(theta) * r * rx,
              y: cy + Math.sin(theta) * r * ry,
              z: Math.sin(phi) * Math.cos(theta) * r,
              cluster: c,
            });
          }
        }

        // Build clean graph edges: every node links to nearest 2 same-cluster neighbors + cross-cluster bridges
        const edgeKeys = new Set<string>();
        const intraEdges: [number, number][] = [];
        const bridgeEdges: [number, number][] = [];

        for (let i = 0; i < pts.length; i++) {
          const sameCluster = pts
            .map((p, j) => ({ j, d: Math.hypot(p.x - pts[i].x, p.y - pts[i].y) }))
            .filter((n) => n.j !== i && pts[n.j].cluster === pts[i].cluster)
            .sort((a, b) => a.d - b.d)
            .slice(0, 2);

          for (const nb of sameCluster) {
            const a = Math.min(i, nb.j);
            const b = Math.max(i, nb.j);
            const key = `${a}-${b}`;
            if (!edgeKeys.has(key)) {
              edgeKeys.add(key);
              intraEdges.push([a, b]);
            }
          }
        }

        // Cross-cluster bridges linking clusters into one cohesive semantic graph
        for (let c = 0; c < 3; c++) {
          const nextC = (c + 1) % 3;
          const pairs: { a: number; b: number; d: number }[] = [];
          for (let i = 0; i < pts.length; i++) {
            if (pts[i].cluster !== c) continue;
            for (let j = 0; j < pts.length; j++) {
              if (pts[j].cluster !== nextC) continue;
              pairs.push({ a: i, b: j, d: Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) });
            }
          }
          pairs.sort((p1, p2) => p1.d - p2.d);
          pairs.slice(0, 2).forEach((pair) => {
            const a = Math.min(pair.a, pair.b);
            const b = Math.max(pair.a, pair.b);
            const key = `${a}-${b}`;
            if (!edgeKeys.has(key)) {
              edgeKeys.add(key);
              bridgeEdges.push([a, b]);
            }
          });
        }

        // Draw intra-cluster links
        ctx.strokeStyle = "rgba(147, 178, 255, 0.34)";
        ctx.lineWidth = 1.05;
        intraEdges.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        });

        // Draw cross-cluster bridge chains
        ctx.strokeStyle = "rgba(167, 139, 250, 0.36)";
        ctx.lineWidth = 1.1;
        ctx.setLineDash([3, 3]);
        bridgeEdges.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        });
        ctx.setLineDash([]);

        // Query Vector -> multi-hop LangChain retrieval chain across clusters
        const qx = w * 0.14;
        const qy = (compact ? h * 0.45 : h * 0.46) + Math.sin(time * 1.15) * 10;

        const hop0 = pts
          .map((p, idx) => ({ idx, d: Math.hypot(p.x - qx, p.y - qy) }))
          .sort((a, b) => a.d - b.d)[0].idx;

        const c0 = pts[hop0].cluster;
        const hop1 = pts
          .map((p, idx) => ({ idx, d: Math.hypot(p.x - pts[hop0].x, p.y - pts[hop0].y) }))
          .filter((n) => pts[n.idx].cluster === (c0 + 1) % 3)
          .sort((a, b) => a.d - b.d)[0].idx;

        const hop2 = pts
          .map((p, idx) => ({ idx, d: Math.hypot(p.x - pts[hop1].x, p.y - pts[hop1].y) }))
          .filter((n) => pts[n.idx].cluster === (c0 + 2) % 3)
          .sort((a, b) => a.d - b.d)[0].idx;

        const chainNodes = [hop0, hop1, hop2];
        const chainSet = new Set(chainNodes);

        const chainPath: { x: number; y: number }[] = [
          { x: qx, y: qy },
          pts[hop0],
          pts[hop1],
          pts[hop2],
        ];

        // Flowing animated retrieval chain beams
        for (let s = 0; s < chainPath.length - 1; s++) {
          const from = chainPath[s];
          const to = chainPath[s + 1];
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.strokeStyle = s === 0 ? "#4EE3B5" : "#60A5FA";
          ctx.lineWidth = s === 0 ? 2.2 : 1.75;
          ctx.setLineDash([5, 4]);
          ctx.lineDashOffset = -time * 26;
          ctx.stroke();
          ctx.setLineDash([]);

          // Flowing retrieval token packet along each chain hop
          const segProg = (time * 0.75 + s * 0.33) % 1;
          const pkx = from.x + (to.x - from.x) * segProg;
          const pky = from.y + (to.y - from.y) * segProg;
          ctx.beginPath();
          ctx.arc(pkx, pky, 2.7, 0, Math.PI * 2);
          ctx.fillStyle = s === 0 ? "#FFFFFF" : "#4EE3B5";
          ctx.fill();
        }

        const clusterColors = ["#6CA2FF", "#4EE3B5", "#F5B841"];
        pts.forEach((p, idx) => {
          const isMatched = chainSet.has(idx);
          const radius = isMatched ? 5.2 : 2.8 + (p.z + 1) * 1.1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = isMatched ? "#4EE3B5" : clusterColors[p.cluster];
          ctx.fill();
          if (isMatched) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
        });

        ctx.beginPath();
        ctx.arc(qx, qy, 7.2, 0, Math.PI * 2);
        ctx.fillStyle = "#FF6B4A";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.stroke();

        if (compact) {
          ctx.fillStyle = "#93C5FD";
          ctx.font = "600 10px monospace";
          ctx.fillText("pgvector Cosine · LangChain Chains", 16, 20);
        } else {
          ctx.fillStyle = "rgba(235, 242, 255, 0.92)";
          ctx.font = "600 11px monospace";
          ctx.fillText("QUERY VECTOR", qx - 10, qy - 16);
          ctx.fillStyle = "#4EE3B5";
          ctx.fillText("pgvector top-k (cos 0.94)", w * 0.56, 26);
          ctx.fillStyle = "rgba(214, 226, 255, 0.85)";
          ctx.font = "500 10.5px monospace";
          ctx.fillText("Chunks -> Embeddings -> LangChain -> Eval", 16, h - 16);
        }
      } else if (variant === "sgchain") {
        // 2. Crimson-Obsidian + Neural Network + Smart-Grid PMU Knowledge Graph
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#241112");
        grad.addColorStop(1, "#3A1916");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const layers = [
          [0.24, 0.41, 0.58, 0.75],
          [0.18, 0.34, 0.5, 0.66, 0.82],
          [0.36, 0.64],
        ];
        const layerX = [w * 0.14, w * 0.33, w * 0.51];
        const nodePos = layers.map((ys, li) => ys.map((yr) => ({ x: layerX[li], y: h * yr })));

        for (let l = 0; l < nodePos.length - 1; l++) {
          nodePos[l].forEach((n1, i) => {
            nodePos[l + 1].forEach((n2, j) => {
              const active = (i + j + Math.floor(time * 2)) % 3 === 0;
              ctx.beginPath();
              ctx.moveTo(n1.x, n1.y);
              ctx.lineTo(n2.x, n2.y);
              ctx.strokeStyle = active ? "rgba(255, 122, 82, 0.85)" : "rgba(255, 196, 178, 0.16)";
              ctx.lineWidth = active ? 1.5 : 0.8;
              ctx.stroke();

              if (!prefersReduced && active) {
                const t = (time * 0.9 + i * 0.25 + j * 0.15) % 1;
                ctx.beginPath();
                ctx.arc(n1.x + (n2.x - n1.x) * t, n1.y + (n2.y - n1.y) * t, 2.2, 0, Math.PI * 2);
                ctx.fillStyle = "#FFD166";
                ctx.fill();
              }
            });
          });
        }

        nodePos.forEach((col, lIdx) => {
          col.forEach((n, i) => {
            ctx.beginPath();
            ctx.arc(n.x, n.y, lIdx === 2 ? 6.5 : 4.5, 0, Math.PI * 2);
            ctx.fillStyle = lIdx === 2 && i === 0 ? "#4EE3B5" : "#FF734F";
            ctx.fill();
            ctx.strokeStyle = "#FFF3EE";
            ctx.lineWidth = 1.2;
            ctx.stroke();
          });
        });

        const kgNodes = [
          { label: "PMU-A", x: w * 0.72, y: h * 0.24, threat: true },
          { label: "PMU-B", x: w * 0.88, y: h * 0.34, threat: false },
          { label: "KG", x: w * 0.76, y: h * 0.54, threat: false },
          { label: "SDN", x: w * 0.90, y: h * 0.72, threat: false },
          { label: "PMU-C", x: w * 0.66, y: h * 0.78, threat: false },
        ];
        const kgEdges = [
          [0, 2],
          [1, 2],
          [2, 3],
          [2, 4],
          [0, 1],
          [3, 4],
        ];

        kgEdges.forEach(([a, b]) => {
          const isDdos = kgNodes[a].threat || kgNodes[b].threat;
          ctx.beginPath();
          ctx.moveTo(kgNodes[a].x, kgNodes[a].y);
          ctx.lineTo(kgNodes[b].x, kgNodes[b].y);
          ctx.strokeStyle = isDdos ? "#FF4D4D" : "#4EE3B5";
          ctx.lineWidth = isDdos ? 2 : 1.3;
          if (isDdos) {
            ctx.setLineDash([4, 4]);
            ctx.lineDashOffset = -time * 32;
          }
          ctx.stroke();
          ctx.setLineDash([]);
        });

        kgNodes.forEach((node) => {
          const r = node.label === "KG" ? 13 : 9;
          ctx.beginPath();
          ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
          ctx.fillStyle = node.threat ? "#D92D20" : "#1C242B";
          ctx.fill();
          ctx.strokeStyle = node.threat ? "#FFD166" : "#4EE3B5";
          ctx.lineWidth = 1.7;
          ctx.stroke();

          if (!compact) {
            ctx.fillStyle = "#FFF7F5";
            ctx.font = "600 9px monospace";
            ctx.textAlign = "center";
            ctx.fillText(node.label, node.x, node.y + 3);
            ctx.textAlign = "left";
          }
        });

        if (!compact) {
          ctx.fillStyle = "#FFD166";
          ctx.font = "600 11px monospace";
          ctx.fillText("SGChain Neural + KG · 92% DDoS Accuracy", 16, 24);
          ctx.fillStyle = "rgba(255, 224, 214, 0.85)";
          ctx.font = "500 10.5px monospace";
          ctx.fillText("PMU Feed -> Graph Neural Classifier -> SDN Rule", 16, h - 16);
        }
      } else if (variant === "attendance") {
        // 3. Emerald Forest + OpenCV 68-Point Facial Landmark Recognition Mesh
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#0D241C");
        grad.addColorStop(1, "#143A2E");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(110, 231, 183, 0.1)";
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 32) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }

        const fx = w * (compact ? 0.5 : 0.42);
        const fy = h * (compact ? 0.45 : 0.50);
        const scale = Math.min(w, h) * 0.33;
        const tilt = Math.sin(time * 0.9) * 0.08;

        const bw = scale * 1.48;
        const bh = scale * 1.85;
        const bx = fx - bw / 2;
        const by = fy - bh / 2;
        const cLen = 14;

        ctx.strokeStyle = "#4EE3B5";
        ctx.lineWidth = 2.2;
        [
          [bx, by + cLen, bx, by, bx + cLen, by],
          [bx + bw - cLen, by, bx + bw, by, bx + bw, by + cLen],
          [bx, by + bh - cLen, bx, by + bh, bx + cLen, by + bh],
          [bx + bw - cLen, by + bh, bx + bw, by + bh, bx + bw, by + bh - cLen],
        ].forEach(([x1, y1, x2, y2, x3, y3]) => {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.stroke();
        });

        const scanProgress = (time * 0.45) % 1;
        const sy = by + scanProgress * bh;
        const scanGrad = ctx.createLinearGradient(0, sy - 12, 0, sy + 12);
        scanGrad.addColorStop(0, "rgba(78, 227, 181, 0)");
        scanGrad.addColorStop(0.5, "rgba(78, 227, 181, 0.35)");
        scanGrad.addColorStop(1, "rgba(78, 227, 181, 0)");
        ctx.fillStyle = scanGrad;
        ctx.fillRect(bx, sy - 12, bw, 24);

        const mapPt = (px: number, py: number) => ({
          x: fx + (px + tilt * py) * scale,
          y: fy + py * scale,
        });

        const jaw = [
          [-0.48, -0.25], [-0.46, 0.05], [-0.38, 0.35], [-0.22, 0.62],
          [0, 0.74], [0.22, 0.62], [0.38, 0.35], [0.46, 0.05], [0.48, -0.25],
        ].map(([x, y]) => mapPt(x, y));

        const leftBrow = [[-0.36, -0.32], [-0.24, -0.39], [-0.1, -0.34]].map(([x, y]) => mapPt(x, y));
        const rightBrow = [[0.1, -0.34], [0.24, -0.39], [0.36, -0.32]].map(([x, y]) => mapPt(x, y));
        const leftEye = [[-0.33, -0.18], [-0.22, -0.24], [-0.12, -0.18], [-0.22, -0.13]].map(([x, y]) => mapPt(x, y));
        const rightEye = [[0.12, -0.18], [0.22, -0.24], [0.33, -0.18], [0.22, -0.13]].map(([x, y]) => mapPt(x, y));
        const nose = [[0, -0.2], [0, 0.04], [-0.1, 0.14], [0, 0.17], [0.1, 0.14]].map(([x, y]) => mapPt(x, y));
        const lips = [[-0.2, 0.36], [-0.07, 0.32], [0, 0.34], [0.07, 0.32], [0.2, 0.36], [0, 0.44]].map(([x, y]) => mapPt(x, y));

        const drawContour = (pts: { x: number; y: number }[], closed = false, color = "rgba(167, 243, 208, 0.75)") => {
          ctx.beginPath();
          pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          if (closed) ctx.closePath();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          pts.forEach((p) => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = "#F59E0B";
            ctx.fill();
          });
        };

        ctx.strokeStyle = "rgba(78, 227, 181, 0.22)";
        ctx.lineWidth = 0.8;
        [
          [jaw[0], leftEye[0]], [jaw[2], nose[2]], [jaw[6], nose[4]], [jaw[8], rightEye[2]],
          [leftEye[2], nose[0]], [rightEye[0], nose[0]], [nose[3], lips[2]], [jaw[4], lips[5]],
        ].forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        });

        drawContour(jaw, false);
        drawContour(leftBrow, false);
        drawContour(rightBrow, false);
        drawContour(leftEye, true, "#4EE3B5");
        drawContour(rightEye, true, "#4EE3B5");
        drawContour(nose, false);
        drawContour(lips, true, "#F59E0B");

        if (!compact) {
          const rx = w * 0.72;
          ctx.fillStyle = "rgba(13, 36, 28, 0.85)";
          ctx.fillRect(rx - 10, h * 0.24, w * 0.25, h * 0.52);
          ctx.strokeStyle = "rgba(78, 227, 181, 0.4)";
          ctx.strokeRect(rx - 10, h * 0.24, w * 0.25, h * 0.52);

          ctx.fillStyle = "#4EE3B5";
          ctx.font = "600 10.5px monospace";
          ctx.fillText("OPENCV DETECT", rx, h * 0.34);
          ctx.fillStyle = "#ECFDF5";
          ctx.font = "600 12px monospace";
          ctx.fillText("CONF: 0.984", rx, h * 0.44);
          ctx.fillStyle = "#FBBF24";
          ctx.font = "500 10.5px monospace";
          ctx.fillText("MYSQL COMMIT", rx, h * 0.55);
          ctx.fillStyle = "#A7F3D0";
          ctx.fillText("-5 hrs / week", rx, h * 0.65);
        }
      } else if (variant === "mizzou") {
        // 4. Mizzou PyTorch: 3D Ferrite Toroid Flux Core + Neural Tensor Inference Panel
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#1A140B");
        grad.addColorStop(1, "#302210");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const usableTop = 30;
        const usableBottom = h - 42;
        const usableH = Math.max(82, usableBottom - usableTop);

        // Left side: Ferrite Toroid Core + Copper Coils + Magnetic Flux + B-H Loop
        const coreCx = w * 0.25;
        const coreCy = usableTop + usableH * 0.5;
        const outerR = Math.min(w * 0.165, usableH * 0.46);
        const rx = outerR * 1.1;
        const ry = outerR * 0.88;
        const innerRx = rx * 0.47;
        const innerRy = ry * 0.47;

        // Subtle outer electromagnetic glow halo
        const coreGlow = ctx.createRadialGradient(coreCx, coreCy, innerRx * 0.6, coreCx, coreCy, rx * 1.45);
        coreGlow.addColorStop(0, "rgba(245, 158, 11, 0.04)");
        coreGlow.addColorStop(0.55, "rgba(245, 158, 11, 0.16)");
        coreGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(coreCx, coreCy, rx * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Copper excitation windings behind/around toroid
        const coilCount = 10;
        for (let i = 0; i < coilCount; i++) {
          const a = (i / coilCount) * Math.PI * 2 + time * 0.18;
          const midR = 0.73;
          const mx = coreCx + Math.cos(a) * rx * midR;
          const my = coreCy + Math.sin(a) * ry * midR;
          const nx = Math.cos(a) * outerR * 0.34;
          const ny = Math.sin(a) * outerR * 0.29;
          ctx.beginPath();
          ctx.moveTo(mx - nx, my - ny);
          ctx.quadraticCurveTo(
            mx + Math.sin(a) * 5,
            my - Math.cos(a) * 5,
            mx + nx,
            my + ny
          );
          ctx.strokeStyle = i % 2 === 0 ? "rgba(251, 191, 36, 0.55)" : "rgba(217, 119, 6, 0.48)";
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }

        // Ferrite toroidal ring via even-odd cutout path
        const coreGrad = ctx.createLinearGradient(coreCx - rx, coreCy - ry, coreCx + rx, coreCy + ry);
        coreGrad.addColorStop(0, "#7C5418");
        coreGrad.addColorStop(0.5, "#B47B22");
        coreGrad.addColorStop(1, "#4B310B");
        ctx.beginPath();
        ctx.ellipse(coreCx, coreCy, rx, ry, 0, 0, Math.PI * 2);
        ctx.ellipse(coreCx, coreCy, innerRx, innerRy, 0, 0, Math.PI * 2);
        ctx.fillStyle = coreGrad;
        ctx.fill("evenodd");

        // Crisp bevel rims on inner & outer core edges
        ctx.beginPath();
        ctx.ellipse(coreCx, coreCy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(253, 230, 138, 0.48)";
        ctx.lineWidth = 1.15;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(coreCx, coreCy, innerRx, innerRy, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Circulating magnetic flux particles along toroid path
        for (let i = 0; i < 8; i++) {
          const theta = (i / 8) * Math.PI * 2 + time * 1.15;
          const fx = coreCx + Math.cos(theta) * rx * 0.73;
          const fy = coreCy + Math.sin(theta) * ry * 0.73;
          ctx.beginPath();
          ctx.arc(fx, fy, i % 3 === 0 ? 3.1 : 2.2, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? "#4EE3B5" : "#FDE68A";
          ctx.fill();
        }

        // Animated B-H hysteresis loop inside toroid center bore
        const bhScale = innerRx * 0.56;
        ctx.beginPath();
        for (let s = 0; s <= 32; s++) {
          const p = (s / 32) * Math.PI * 2;
          const hVal = Math.cos(p);
          const bVal = Math.tanh(2.1 * Math.cos(p + 0.35 * (s <= 16 ? 1 : -1)) + Math.sin(time * 2) * 0.12);
          const px = coreCx + hVal * bhScale;
          const py = coreCy - bVal * bhScale * 0.65;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = "#4EE3B5";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Right side: PyTorch Neural Network + Loss Telemetry Instrument Panel
        const panelX = w * 0.48;
        const panelW = w * 0.46;
        const panelY = usableTop + usableH * 0.04;
        const panelH = usableH * 0.92;

        // Data bridges connecting Ferrite Core -> Neural Input Layer
        const bridgeStartX = coreCx + rx * 0.96;
        for (let b = 0; b < 3; b++) {
          const yStart = coreCy + (b - 1) * (ry * 0.36);
          const yEnd = panelY + panelH * (0.16 + b * 0.16);
          const midX = (bridgeStartX + panelX) * 0.5;

          ctx.beginPath();
          ctx.moveTo(bridgeStartX, yStart);
          ctx.bezierCurveTo(midX, yStart, midX, yEnd, panelX, yEnd);
          ctx.strokeStyle = "rgba(251, 191, 36, 0.28)";
          ctx.lineWidth = 1.1;
          ctx.stroke();

          const pt = (time * 0.65 + b * 0.31) % 1;
          const u = 1 - pt;
          const px =
            u * u * u * bridgeStartX +
            3 * u * u * pt * midX +
            3 * u * pt * pt * midX +
            pt * pt * pt * panelX;
          const py =
            u * u * u * yStart +
            3 * u * u * pt * yStart +
            3 * u * pt * pt * yEnd +
            pt * pt * pt * yEnd;
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = b === 1 ? "#4EE3B5" : "#FBBF24";
          ctx.fill();
        }

        ctx.fillStyle = "rgba(18, 12, 7, 0.76)";
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = "rgba(245, 158, 11, 0.36)";
        ctx.lineWidth = 1;
        ctx.strokeRect(panelX, panelY, panelW, panelH);

        // 3-layer PyTorch tensor lattice inside upper portion of panel
        const layerCounts = [3, 4, 2];
        const netLeft = panelX + 14;
        const netRight = panelX + panelW - 14;
        const netTop = panelY + 8;
        const netHeight = panelH * 0.42;
        const activeLayer = Math.floor(time * 1.4) % 3;

        const layerCoords = layerCounts.map((count, li) => {
          const lx = netLeft + (li / (layerCounts.length - 1)) * (netRight - netLeft);
          return Array.from({ length: count }, (_, ni) => ({
            x: lx,
            y: netTop + ((ni + 0.5) / count) * netHeight,
          }));
        });

        for (let li = 0; li < layerCoords.length - 1; li++) {
          const fromNodes = layerCoords[li];
          const toNodes = layerCoords[li + 1];
          const litEdge = li === activeLayer;
          fromNodes.forEach((fn, fi) => {
            toNodes.forEach((tn, ti) => {
              const pulse = Math.sin(time * 3 + fi + ti) > 0.25;
              ctx.beginPath();
              ctx.moveTo(fn.x, fn.y);
              ctx.lineTo(tn.x, tn.y);
              ctx.strokeStyle =
                litEdge && pulse ? "rgba(78, 227, 181, 0.65)" : "rgba(251, 191, 36, 0.18)";
              ctx.lineWidth = litEdge && pulse ? 1.25 : 0.75;
              ctx.stroke();
            });
          });
        }

        layerCoords.forEach((nodes, li) => {
          const isCurrent = li === activeLayer;
          nodes.forEach((n) => {
            ctx.beginPath();
            ctx.arc(n.x, n.y, isCurrent ? 3.2 : 2.4, 0, Math.PI * 2);
            ctx.fillStyle = isCurrent ? "#4EE3B5" : "#F59E0B";
            ctx.fill();
          });
        });

        // Bottom half of panel: Resonant ferrite flux wave + centered emerald tracker
        const dividerY = panelY + panelH * 0.55;
        const labelY = dividerY + 12;
        const sparkTop = labelY + 4;
        const sparkBottom = panelY + panelH - 6;
        const sparkH = Math.max(14, sparkBottom - sparkTop);
        const sparkLeft = panelX + 10;
        const sparkW = panelW - 20;

        ctx.strokeStyle = "rgba(251, 191, 36, 0.16)";
        ctx.beginPath();
        ctx.moveTo(sparkLeft, dividerY);
        ctx.lineTo(sparkLeft + sparkW, dividerY);
        ctx.stroke();

        // Mid-axis hairline inside waveform box
        const midLineY = sparkBottom - sparkH * 0.5;
        ctx.strokeStyle = "rgba(251, 191, 36, 0.12)";
        ctx.beginPath();
        ctx.moveTo(sparkLeft, midLineY);
        ctx.lineTo(sparkLeft + sparkW, midLineY);
        ctx.stroke();

        const waveSteps = 64;
        const evalWaveNorm = (t: number) => {
          const env = 0.35 + 0.65 * Math.sin(t * Math.PI);
          const harmonic =
            Math.sin(t * Math.PI * 3.5 - time * 2.2) * 0.72 +
            Math.cos(t * Math.PI * 7 - time * 1.4) * 0.28;
          return 0.5 + 0.38 * env * harmonic;
        };

        const wavePts = Array.from({ length: waveSteps + 1 }, (_, i) => {
          const t = i / waveSteps;
          return {
            x: sparkLeft + t * sparkW,
            y: sparkBottom - evalWaveNorm(t) * sparkH,
          };
        });

        // Soft warm area gradient under the waveform
        const waveFill = ctx.createLinearGradient(0, sparkTop, 0, sparkBottom);
        waveFill.addColorStop(0, "rgba(245, 158, 11, 0.24)");
        waveFill.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.beginPath();
        ctx.moveTo(wavePts[0].x, sparkBottom);
        wavePts.forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.lineTo(wavePts[wavePts.length - 1].x, sparkBottom);
        ctx.closePath();
        ctx.fillStyle = waveFill;
        ctx.fill();

        // Crisp yellow harmonic waveform
        ctx.save();
        ctx.beginPath();
        wavePts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
        ctx.restore();

        // Interpolate along exact rendered polyline vertices so green dot sits dead-center on the line
        const dotProg = (time * 0.32) % 1;
        const scaledIdx = dotProg * waveSteps;
        const i0 = Math.min(waveSteps, Math.floor(scaledIdx));
        const i1 = Math.min(waveSteps, i0 + 1);
        const frac = scaledIdx - i0;
        const sDotX = wavePts[i0].x + (wavePts[i1].x - wavePts[i0].x) * frac;
        const sDotY = wavePts[i0].y + (wavePts[i1].y - wavePts[i0].y) * frac;

        ctx.beginPath();
        ctx.arc(sDotX, sDotY, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(78, 227, 181, 0.24)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(sDotX, sDotY, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#4EE3B5";
        ctx.fill();

        const epoch = 12 + Math.floor((time * 6) % 88);
        const lossMetric = 0.04 + 0.08 * Math.exp(-2.2 * dotProg);
        ctx.fillStyle = "#FDE68A";
        ctx.font = "600 9px monospace";
        ctx.fillText(`EP ${String(epoch).padStart(3, "0")} · LOSS ${lossMetric.toFixed(2)}`, sparkLeft, labelY);

        ctx.fillStyle = "#FDE68A";
        ctx.font = "600 10px monospace";
        ctx.fillText("PyTorch Ferrite Core · +15% Acc / -20% Time", 16, 20);
      } else if (variant === "cure") {
        // 5. Cure Culture: Privacy-Scoped Wellness Session -> PHI Guard Shield -> Django/GCP GenAI
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#101830");
        grad.addColorStop(1, "#1D2A54");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const usableTop = 32;
        const usableBottom = h - 44;
        const usableH = Math.max(82, usableBottom - usableTop);
        const midY = usableTop + usableH * 0.5;

        const sideW = Math.min(86, w * 0.245);
        const sideH = Math.min(64, usableH * 0.74);
        const leftX = w * 0.06;
        const rightX = w - leftX - sideW;
        const leftY = midY - sideH * 0.5;
        const rightY = midY - sideH * 0.5;

        const shieldX = w * 0.5;
        const shieldR = Math.min(26, usableH * 0.34);

        // Conduits connecting Session -> PHI Guard Shield -> Django / GCP
        const leftEdgeEnd = shieldX - shieldR - 8;
        const rightEdgeStart = shieldX + shieldR + 8;

        ctx.strokeStyle = "rgba(108, 162, 255, 0.28)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(leftX + sideW, midY);
        ctx.lineTo(leftEdgeEnd, midY);
        ctx.moveTo(rightEdgeStart, midY);
        ctx.lineTo(rightX, midY);
        ctx.stroke();

        // Raw context packets (left) scrubbed into verified privacy-safe GenAI tokens (right)
        for (let p = 0; p < 2; p++) {
          const prog = (time * 0.55 + p * 0.5) % 1;
          const pxIn = leftX + sideW + prog * (leftEdgeEnd - (leftX + sideW));
          ctx.beginPath();
          ctx.arc(pxIn, midY, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = p === 0 ? "#FBBF24" : "#6CA2FF";
          ctx.fill();

          const pxOut = rightEdgeStart + prog * (rightX - rightEdgeStart);
          ctx.beginPath();
          ctx.arc(pxOut, midY, 2.9, 0, Math.PI * 2);
          ctx.fillStyle = "#4EE3B5";
          ctx.fill();
        }

        // Left Stage: Encrypted Wellness Session / Intake Card with masked PII bars
        ctx.fillStyle = "rgba(15, 24, 52, 0.84)";
        ctx.fillRect(leftX, leftY, sideW, sideH);
        ctx.strokeStyle = "rgba(108, 162, 255, 0.42)";
        ctx.lineWidth = 1;
        ctx.strokeRect(leftX, leftY, sideW, sideH);

        ctx.fillStyle = "#93C5FD";
        ctx.font = "600 8.5px monospace";
        ctx.fillText("SESSION", leftX + 8, leftY + 14);

        const pulseDot = 0.5 + 0.5 * Math.sin(time * 3.2);
        ctx.beginPath();
        ctx.arc(leftX + sideW - 10, leftY + 11, 2.5 + pulseDot * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = "#4EE3B5";
        ctx.fill();

        const barStart = leftX + 8;
        const barW = sideW - 16;
        ctx.fillStyle = "rgba(147, 197, 253, 0.35)";
        ctx.fillRect(barStart, leftY + 23, barW * 0.9, 4);
        ctx.fillStyle = "rgba(251, 191, 36, 0.58)";
        ctx.fillRect(barStart, leftY + 32, barW * 0.65, 4);
        ctx.fillStyle = "rgba(78, 227, 181, 0.45)";
        ctx.fillRect(barStart, leftY + 41, barW * 0.8, 4);

        // Center Stage: Rotating Guard Ring + Privacy Shield with Calm Wellness Pulse
        ctx.save();
        ctx.translate(shieldX, midY);
        ctx.rotate(time * 0.45);
        ctx.strokeStyle = "rgba(78, 227, 181, 0.45)";
        ctx.lineWidth = 1.3;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, shieldR + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Shield geometry
        ctx.beginPath();
        ctx.moveTo(shieldX, midY - shieldR * 0.92);
        ctx.lineTo(shieldX + shieldR * 0.86, midY - shieldR * 0.46);
        ctx.lineTo(shieldX + shieldR * 0.72, midY + shieldR * 0.32);
        ctx.lineTo(shieldX, midY + shieldR * 0.95);
        ctx.lineTo(shieldX - shieldR * 0.72, midY + shieldR * 0.32);
        ctx.lineTo(shieldX - shieldR * 0.86, midY - shieldR * 0.46);
        ctx.closePath();
        ctx.fillStyle = "rgba(18, 30, 66, 0.94)";
        ctx.fill();
        ctx.strokeStyle = "#4EE3B5";
        ctx.lineWidth = 1.7;
        ctx.stroke();

        // Calm animated wellness pulse line inside the privacy shield
        const sw = shieldR * 1.1;
        ctx.beginPath();
        for (let i = 0; i <= 20; i++) {
          const t = i / 20;
          const sx = shieldX - sw * 0.5 + t * sw;
          const beat =
            Math.exp(-Math.pow((t - 0.5) * 5.2, 2)) *
            Math.sin((t - 0.5) * Math.PI * 3.5 + time * 4);
          const sy = midY - beat * (shieldR * 0.34);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = "#4EE3B5";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = "rgba(191, 219, 254, 0.85)";
        ctx.font = "600 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText("PHI GUARD", shieldX, midY + shieldR + 16);
        ctx.textAlign = "left";

        // Right Stage: Stacked Django API + GCP Cloud Store
        const tierGap = 6;
        const tierH = (sideH - tierGap) * 0.5;
        const tiers = [
          { label: "DJANGO", color: "#4EE3B5", active: Math.sin(time * 2.5) > 0 },
          { label: "GCP DB", color: "#6CA2FF", active: Math.sin(time * 2.5 + 1.5) > 0 },
        ];
        tiers.forEach((tier, idx) => {
          const ty = rightY + idx * (tierH + tierGap);
          ctx.fillStyle = "rgba(15, 24, 52, 0.86)";
          ctx.fillRect(rightX, ty, sideW, tierH);
          ctx.strokeStyle = tier.active ? tier.color : "rgba(108, 162, 255, 0.35)";
          ctx.lineWidth = 1.1;
          ctx.strokeRect(rightX, ty, sideW, tierH);

          ctx.fillStyle = "#E0E7FF";
          ctx.font = "600 8.5px monospace";
          ctx.fillText(tier.label, rightX + 8, ty + tierH * 0.62);

          ctx.beginPath();
          ctx.arc(rightX + sideW - 10, ty + tierH * 0.5, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = tier.active ? tier.color : "rgba(147, 197, 253, 0.35)";
          ctx.fill();
        });

        ctx.fillStyle = "rgba(219, 234, 254, 0.9)";
        ctx.font = "600 10px monospace";
        ctx.fillText("Privacy-Scoped GenAI · Django + GCP", 16, 22);
      } else if (variant === "mern") {
        // 6. Remote Raise MERN: Latency Comparison Histogram (-25%) + Live Throughput Sparkline
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#0E222A");
        grad.addColorStop(1, "#153A44");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const bars = 12;
        const padL = 20;
        const padR = 20;
        const barAreaW = w - padL - padR;
        const gap = barAreaW / bars;
        const baseBottom = h - 48;

        for (let i = 0; i < bars; i++) {
          const bx = padL + i * gap + 3;
          const bw = Math.max(6, gap - 6);
          const beforeRatio = 0.45 + 0.28 * Math.sin(i * 0.7 + 0.5);
          const afterRatio = beforeRatio * 0.68 + Math.sin(time * 2 + i * 0.5) * 0.04;
          const maxH = h * 0.48;

          // Ghost baseline bar
          ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
          ctx.fillRect(bx, baseBottom - beforeRatio * maxH, bw, beforeRatio * maxH);

          // Optimized bar (-25% latency)
          ctx.fillStyle = i % 3 === 0 ? "#38BDF8" : "#4EE3B5";
          ctx.fillRect(bx, baseBottom - afterRatio * maxH, bw, afterRatio * maxH);
        }

        // Animated Prometheus throughput sparkline across top
        ctx.beginPath();
        for (let x = padL; x <= w - padR; x += 6) {
          const norm = (x - padL) / barAreaW;
          const y = 38 + Math.sin(norm * 14 - time * 2.5) * 6 + Math.cos(norm * 7 + time) * 3;
          if (x === padL) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.fillStyle = "#BAE6FD";
        ctx.font = "600 10px monospace";
        ctx.fillText("API Latency -25% · Docker <30m CI", 18, 20);
      } else if (variant === "owasp") {
        // 7. Supraja OWASP: Polar Security Radar Sweep + Endpoint Threat Matrix
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#240F14");
        grad.addColorStop(1, "#3B151D");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const rcx = w * 0.34;
        const rcy = h * 0.47;
        const maxR = Math.min(w, h) * 0.31;

        // Concentric radar rings
        [0.38, 0.7, 1.0].forEach((r) => {
          ctx.beginPath();
          ctx.arc(rcx, rcy, maxR * r, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(251, 113, 133, 0.28)";
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Rotating radar beam sector (soft gradient fill without hard thick leading line)
        const sweepAngle = time * 1.45;
        ctx.beginPath();
        ctx.moveTo(rcx, rcy);
        ctx.arc(rcx, rcy, maxR, sweepAngle - 0.65, sweepAngle);
        ctx.closePath();
        ctx.fillStyle = "rgba(251, 113, 133, 0.22)";
        ctx.fill();

        if (!prefersReduced && now - lastOwaspSwitch >= OWASP_INTERVAL_MS) {
          owaspYellowIdx =
            (owaspYellowIdx + 1 + Math.floor(Math.random() * (OWASP_CHECKS.length - 1))) %
            OWASP_CHECKS.length;
          owaspBlips = createRandomOwaspBlips();
          lastOwaspSwitch = now;
        }

        const tickAge = prefersReduced ? OWASP_INTERVAL_MS : Math.max(0, now - lastOwaspSwitch);
        const pingProgress = Math.min(1, tickAge / 650);

        // Blips on radar (repositioned randomly alongside yellow box every 3 seconds)
        owaspBlips.forEach((b) => {
          const bx = rcx + Math.cos(b.a) * maxR * b.r;
          const by = rcy + Math.sin(b.a) * maxR * b.r;
          const color = b.fixed ? "#4EE3B5" : "#FBBF24";

          if (!prefersReduced && pingProgress < 1) {
            ctx.save();
            ctx.globalAlpha = (1 - pingProgress) * 0.75;
            ctx.beginPath();
            ctx.arc(bx, by, 3.6 + pingProgress * 11, 0, Math.PI * 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.25;
            ctx.stroke();
            ctx.restore();
          }

          ctx.beginPath();
          ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });

        // Right side: OWASP Top 10 Remediation Checklist Matrix
        OWASP_CHECKS.forEach((chk, idx) => {
          const y = 38 + idx * 24;
          const x = w * 0.64;
          const isYellow = idx === owaspYellowIdx;
          const flashAlpha =
            !prefersReduced && isYellow && pingProgress < 1 ? (1 - pingProgress) * 0.18 : 0;
          ctx.fillStyle = "rgba(20, 12, 16, 0.72)";
          ctx.fillRect(x, y, w * 0.28, 17);
          if (flashAlpha > 0) {
            ctx.fillStyle = `rgba(251, 191, 36, ${flashAlpha.toFixed(3)})`;
            ctx.fillRect(x, y, w * 0.28, 17);
          }
          ctx.strokeStyle = isYellow ? "#FBBF24" : "#4EE3B5";
          ctx.lineWidth = isYellow ? 1.5 : 1;
          ctx.strokeRect(x, y, w * 0.28, 17);
          ctx.fillStyle = "#FFE4E6";
          ctx.font = "600 9.5px monospace";
          ctx.fillText(`${chk} · OK`, x + 8, y + 12);
        });

        ctx.fillStyle = "#FDA4AF";
        ctx.font = "600 10px monospace";
        ctx.fillText("OWASP Top 10 · -50% Audit Time", 16, 20);
      } else {
        // 8. Terraform + Docker: Axonometric 3D Isometric Container & Cloud Cluster
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#111D29");
        grad.addColorStop(1, "#1B3347");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const drawIsoCube = (cx: number, cy: number, size: number, topCol: string, leftCol: string, rightCol: string) => {
          const dx = size * 0.866;
          const dy = size * 0.5;
          // Top face
          ctx.beginPath();
          ctx.moveTo(cx, cy - size);
          ctx.lineTo(cx + dx, cy - dy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx - dx, cy - dy);
          ctx.closePath();
          ctx.fillStyle = topCol;
          ctx.fill();
          // Left face
          ctx.beginPath();
          ctx.moveTo(cx - dx, cy - dy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + size);
          ctx.lineTo(cx - dx, cy + dy);
          ctx.closePath();
          ctx.fillStyle = leftCol;
          ctx.fill();
          // Right face
          ctx.beginPath();
          ctx.moveTo(cx + dx, cy - dy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + size);
          ctx.lineTo(cx + dx, cy + dy);
          ctx.closePath();
          ctx.fillStyle = rightCol;
          ctx.fill();
        };

        const baseCx = w * 0.5;
        const baseCy = h * 0.54;
        const cubes = [
          { ox: -54, oy: 12, active: false },
          { ox: 54, oy: 12, active: false },
          { ox: 0, oy: 34, active: true },
          { ox: 0, oy: -20, active: true },
        ];

        cubes.forEach((c, idx) => {
          const bob = Math.sin(time * 1.5 + idx * 0.9) * 3.5;
          const top = c.active ? "#60A5FA" : "#34D399";
          const left = c.active ? "#2563EB" : "#059669";
          const right = c.active ? "#1D4ED8" : "#047857";
          drawIsoCube(baseCx + c.ox, baseCy + c.oy + bob, 22, top, left, right);
        });

        ctx.fillStyle = "#BFDBFE";
        ctx.font = "600 10px monospace";
        ctx.fillText("Terraform IaC · Docker + Kubernetes", 16, 20);
      }

      ctx.restore();

      if (!prefersReduced) {
        time += 0.016;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [variant, interactivePulse, compact]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`h-full w-full block ${className}`}
    />
  );
}
