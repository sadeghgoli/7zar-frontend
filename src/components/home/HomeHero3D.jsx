"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import * as THREE from "three";
import { useAuth, tradeHref, panelHref } from "@/hooks/useAuth";
import { mulberry32 as rng } from "@/lib/format";

/* ---------- the Seven Zar mark, traced in logo pixel space (1236 x 1398) ---------- */
const LOGO = [
  ["M", 100, 42], ["L", 1098, 42], ["L", 1040, 121], ["L", 1070, 143], ["L", 1145, 42], ["L", 1236, 42],
  ["L", 1236, 97], ["L", 328, 1298], ["L", 820, 1298],
  ["C", 930, 1296, 1000, 1288, 1035, 1270], ["C", 1075, 1250, 1105, 1215, 1125, 1180],
  ["C", 1145, 1140, 1158, 1050, 1161, 982],
  ["L", 1211, 982], ["L", 1196, 1398], ["L", 132, 1398], ["L", 190, 1320], ["L", 160, 1297], ["L", 85, 1398],
  ["L", 0, 1398], ["L", 0, 1345],
  ["L", 900, 147], ["L", 460, 147], ["C", 330, 147, 285, 152, 262, 165], ["C", 190, 205, 155, 320, 150, 418],
  ["L", 91, 418], ["Z"],
];
const LOGO_HOLES = [
  [998, 177, 1028, 200, 903, 367, 873, 345],
  [831, 401, 861, 424, 735, 591, 705, 569],
  [663, 625, 693, 648, 568, 815, 538, 793],
  [496, 849, 526, 872, 400, 1040, 370, 1017],
  [328, 1073, 358, 1096, 232, 1264, 202, 1241],
];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const wrapAngle = (a) => {
  const t = Math.PI * 2;
  return ((((a + Math.PI) % t) + t) % t) - Math.PI;
};

function cmdsTo(target, cmds, f) {
  for (let i = 0; i < cmds.length; i++) {
    const c = cmds[i];
    let a, b, d;
    if (c[0] === "M") {
      a = f(c[1], c[2]);
      target.moveTo(a[0], a[1]);
    } else if (c[0] === "L") {
      a = f(c[1], c[2]);
      target.lineTo(a[0], a[1]);
    } else if (c[0] === "C") {
      a = f(c[1], c[2]);
      b = f(c[3], c[4]);
      d = f(c[5], c[6]);
      target.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]);
    } else {
      target.closePath();
    }
  }
}
function holeTo(target, q, f) {
  const a = f(q[0], q[1]);
  target.moveTo(a[0], a[1]);
  for (let k = 2; k < 8; k += 2) {
    const pt = f(q[k], q[k + 1]);
    target.lineTo(pt[0], pt[1]);
  }
  target.closePath();
}
const ident = (x, y) => [x, y];

export default function HomeHero3D() {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const panelRefs = useRef([]);
  const fillRefs = useRef([]);
  const loggedIn = useAuth();

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!hero || !stage || !canvas) return;

    const panels = panelRefs.current.filter(Boolean);
    const fills = fillRefs.current.filter(Boolean);
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let target = 0;
    let shown = 0;
    let onscreen = true;
    let raf = 0;
    let gl = null;

    const readScroll = () => {
      const r = hero.getBoundingClientRect();
      const span = hero.offsetHeight - window.innerHeight;
      target = span > 0 ? clamp(((-r.top / span) * 1.06), 0, 1) : 0;
      onscreen = r.bottom > 0 && r.top < window.innerHeight;
    };

    let lastIdx = 0;
    const ui = (p) => {
      const idx = p < 0.28 ? 0 : p < 0.6 ? 1 : 2;
      if (idx !== lastIdx) {
        panels.forEach((el, i) => el.classList.toggle("on", i === idx));
        lastIdx = idx;
      }
      for (let k = 0; k < fills.length; k++) {
        fills[k].style.setProperty("--f", clamp((p - k * 0.31) / 0.31, 0, 1).toFixed(3));
      }
    };

    const setNoGl = (v) => hero.classList.toggle("nogl", v);

    /* ---------- 3D scene ---------- */
    const initGL = () => {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        setNoGl(true);
      });
      canvas.addEventListener("webglcontextrestored", () => setNoGl(false));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);

      /* procedural studio environment so the metal has something to reflect */
      const ec = document.createElement("canvas");
      ec.width = 1024;
      ec.height = 512;
      const g = ec.getContext("2d");
      const gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "#6e5428");
      gr.addColorStop(0.22, "#8f6f38");
      gr.addColorStop(0.46, "#c2a366");
      gr.addColorStop(0.5, "#6f5528");
      gr.addColorStop(0.78, "#47330f");
      gr.addColorStop(1, "#241806");
      g.fillStyle = gr;
      g.fillRect(0, 0, 1024, 512);
      if ("filter" in g) g.filter = "blur(5px)";
      const box = (x, y, w, h, c) => {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
      };
      box(300, 40, 220, 60, "#f7dfa6");
      box(610, 56, 180, 40, "#ffe2a8");
      box(60, 100, 44, 270, "#ffffff");
      box(905, 90, 40, 280, "#fff6e0");
      box(498, 130, 26, 240, "#ffffff");
      box(650, 170, 110, 130, "#ffdc9a");
      box(180, 190, 100, 90, "#fff0cc");
      box(150, 110, 16, 260, "#3a2a10");
      box(380, 120, 18, 250, "#2c1f0c");
      box(770, 110, 16, 260, "#3a2a10");
      box(0, 226, 1024, 18, "#fff6de");
      box(0, 244, 1024, 22, "#a98a50");
      const envTex = new THREE.CanvasTexture(ec);
      envTex.mapping = THREE.EquirectangularReflectionMapping;
      envTex.encoding = THREE.sRGBEncoding;
      const pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromEquirectangular(envTex).texture;
      envTex.dispose();
      pm.dispose();

      scene.add(new THREE.HemisphereLight(0xfff2d8, 0x403020, 0.45));
      const dl = new THREE.DirectionalLight(0xffffff, 1.0);
      dl.position.set(4, 8, 6);
      scene.add(dl);

      /* fine cast grain: tileable procedural height map (also drives roughness) */
      const makeGrain = (seed) => {
        const S = 256;
        const cv = document.createElement("canvas");
        cv.width = cv.height = S;
        const cx = cv.getContext("2d");
        const im = cx.createImageData(S, S);
        const d = im.data;
        const rnd = rng(seed * 977 + 13);
        const Wv = [];
        let i, x, y;
        for (i = 0; i < 30; i++) {
          const m = i < 12 ? 9 : 24;
          let fx = Math.round((rnd() * 2 - 1) * m);
          let fy = Math.round((rnd() * 2 - 1) * m);
          if (i >= 22) {
            fx = 0;
            fy = Math.round(10 + rnd() * 20);
          }
          if (!fx && !fy) fx = 3;
          Wv.push([fx, fy, rnd() * 6.2832, (1 / (1 + Math.sqrt(fx * fx + fy * fy) * 0.15)) * (i >= 22 ? 0.45 : 1)]);
        }
        for (y = 0; y < S; y++) {
          for (x = 0; x < S; x++) {
            const u = x / S;
            const v = y / S;
            let h = 0;
            for (i = 0; i < Wv.length; i++) {
              const w = Wv[i];
              h += w[3] * Math.sin(6.2832 * (w[0] * u + w[1] * v) + w[2]);
            }
            const gv = Math.max(0, Math.min(255, Math.round(128 + h * 26)));
            const o = (y * S + x) * 4;
            d[o] = d[o + 1] = d[o + 2] = gv;
            d[o + 3] = 255;
          }
        }
        cx.putImageData(im, 0, 0);
        cx.fillStyle = "rgba(0,0,0,.10)";
        for (i = 0; i < 46; i++) {
          cx.beginPath();
          cx.arc(rnd() * S, rnd() * S, 0.5 + rnd() * 0.9, 0, 6.2832);
          cx.fill();
        }
        const t = new THREE.CanvasTexture(cv);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 4;
        return t;
      };

      /* cast ingot: rounded edges, sloped sides, dished top, welded vertices so shading is smooth */
      const L = 2.4;
      const W = 1.15;
      const H = 0.55;
      const hx = L / 2;
      const hy = H / 2;
      const hz = W / 2;
      const BEV = 0.055;
      const topY = (u, v) =>
        hy -
        0.036 * (1 - u * u) * (1 - v * v) +
        0.006 * Math.sin(2.1 * u + 0.7) * Math.cos(1.6 * v) +
        0.003 * Math.sin(5.3 * u + 1.0) * Math.cos(4.1 * v + 0.5);
      const wob = (x, y, z, s) =>
        Math.sin(x * 3.1 + y * 5.3 + z * 2.0 + s * 1.7) * Math.sin(z * 4.3 - x * 2.1 + s * 2.9) +
        0.6 * Math.sin(x * 8.3 + z * 6.7 + s) * Math.sin(y * 11 + x * 3 + s * 0.4);

      const buildIngot = (seed) => {
        const h = [hx, hy, hz];
        const r = BEV;
        const coords = (hh) => {
          const a = [];
          const n = 6;
          let i;
          const m = Math.max(2, Math.round((2 * (hh - r)) / 0.09));
          for (i = 0; i <= n; i++) a.push(-hh + (r * i) / n);
          for (i = 1; i < m; i++) a.push(-(hh - r) + (2 * (hh - r) * i) / m);
          for (i = 0; i <= n; i++) a.push(hh - r + (r * i) / n);
          return a;
        };
        const C = [coords(hx), coords(hy), coords(hz)];
        const map = {};
        const pos = [];
        const uvs = [];
        const cols = [];
        const idx = [];
        const deform = (p) => {
          const ix = [];
          const n = [];
          const q = [];
          let l = 0;
          let k;
          for (k = 0; k < 3; k++) {
            ix[k] = Math.max(-(h[k] - r), Math.min(h[k] - r, p[k]));
            n[k] = p[k] - ix[k];
            l += n[k] * n[k];
          }
          l = Math.sqrt(l) || 1;
          for (k = 0; k < 3; k++) {
            n[k] /= l;
            q[k] = ix[k] + n[k] * r;
          }
          const wTop = ss(hy - r, hy - 0.004, q[1]);
          const nz = wob(q[0], q[1], q[2], seed) * 0.0045 * (1 - wTop);
          for (k = 0; k < 3; k++) q[k] += n[k] * nz;
          const t = (q[1] + hy) / H;
          q[1] += (topY(q[0] / hx, q[2] / hz) - hy) * wTop;
          q[0] *= 1 - 0.2 * t;
          q[2] *= 1 - 0.22 * t;
          q.n = n;
          return q;
        };
        const vert = (p) => {
          const key = `${Math.round(p[0] * 2000)}_${Math.round(p[1] * 2000)}_${Math.round(p[2] * 2000)}`;
          let id = map[key];
          if (id === undefined) {
            id = pos.length / 3;
            map[key] = id;
            const q = deform(p);
            const n = q.n;
            const ax = Math.abs(n[0]);
            const ay = Math.abs(n[1]);
            const az = Math.abs(n[2]);
            const o = seed * 0.37;
            const k = 0.9;
            pos.push(q[0], q[1], q[2]);
            if (ay >= ax && ay >= az) uvs.push(q[0] * k + o, q[2] * k);
            else if (ax >= az) uvs.push(q[2] * k + o, q[1] * k);
            else uvs.push(q[0] * k + o, q[1] * k);
            const ao = mix(0.5, 1, ss(-hy, -hy + 0.16, q[1]));
            cols.push(ao, ao, ao);
          }
          return id;
        };
        [[0, 1, 2, 1], [0, -1, 2, 1], [1, 1, 0, 2], [1, -1, 0, 2], [2, 1, 0, 1], [2, -1, 0, 1]].forEach((f) => {
          const nA = f[0];
          const s = f[1];
          const uA = f[2];
          const vA = f[3];
          const cu = C[uA];
          const cv = C[vA];
          const grid = [];
          let i, j;
          for (j = 0; j < cv.length; j++) {
            grid[j] = [];
            for (i = 0; i < cu.length; i++) {
              const p = [0, 0, 0];
              p[nA] = s * h[nA];
              p[uA] = cu[i];
              p[vA] = cv[j];
              grid[j][i] = p;
            }
          }
          const a = grid[0][0];
          const b = grid[0][1];
          const c = grid[1][0];
          const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const cr = [
            e1[1] * e2[2] - e1[2] * e2[1],
            e1[2] * e2[0] - e1[0] * e2[2],
            e1[0] * e2[1] - e1[1] * e2[0],
          ];
          const flip = cr[nA] * s < 0;
          const ids = [];
          for (j = 0; j < cv.length; j++) {
            ids[j] = [];
            for (i = 0; i < cu.length; i++) ids[j][i] = vert(grid[j][i]);
          }
          for (j = 0; j < cv.length - 1; j++) {
            for (i = 0; i < cu.length - 1; i++) {
              const A = ids[j][i];
              const B = ids[j][i + 1];
              const Cc = ids[j + 1][i];
              const D = ids[j + 1][i + 1];
              if (!flip) idx.push(A, B, Cc, B, D, Cc);
              else idx.push(A, Cc, B, B, Cc, D);
            }
          }
        });
        const gm = new THREE.BufferGeometry();
        gm.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        gm.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        gm.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
        gm.setIndex(idx);
        gm.computeVertexNormals();
        return gm;
      };
      const geos = [buildIngot(0), buildIngot(1.7), buildIngot(3.4)];
      const grains = [makeGrain(1), makeGrain(2), makeGrain(3)];
      const gcol = [0xffb81c, 0xffb118, 0xffbd2a];
      const grough = [0.27, 0.31, 0.35];
      const mats = [0, 1, 2].map(
        (i) =>
          new THREE.MeshStandardMaterial({
            color: gcol[i],
            metalness: 1,
            roughness: grough[i],
            envMapIntensity: 1.45,
            emissive: 0x3a2406,
            vertexColors: true,
            bumpMap: grains[i],
            bumpScale: 0.0026,
          })
      );

      /* engraved stamp, as struck on a real cast bar */
      const mc = document.createElement("canvas");
      mc.width = 1024;
      mc.height = 512;
      const bc = document.createElement("canvas");
      bc.width = 1024;
      bc.height = 512;
      const tc = document.createElement("canvas");
      tc.width = 1024;
      tc.height = 512;
      const labelTex = new THREE.CanvasTexture(mc);
      labelTex.encoding = THREE.sRGBEncoding;
      labelTex.anisotropy = 8;
      const bumpTex = new THREE.CanvasTexture(bc);
      bumpTex.anisotropy = 8;

      const paint = (c, col, grow, dx, dy) => {
        c.save();
        c.translate(dx || 0, 39 + (dy || 0));
        c.fillStyle = col;
        c.strokeStyle = col;
        c.lineJoin = "round";
        c.lineCap = "round";
        c.lineWidth = 5 + grow;
        c.beginPath();
        if (c.roundRect) c.roundRect(36, 30, 952, 374, 26);
        else c.rect(36, 30, 952, 374);
        c.stroke();
        c.lineWidth = 3 + grow;
        c.beginPath();
        c.moveTo(120, 282);
        c.lineTo(904, 282);
        c.stroke();
        c.beginPath();
        c.moveTo(582, 300);
        c.lineTo(582, 384);
        c.stroke();
        const sc = 190 / 1398;
        c.save();
        c.translate(100, 58);
        c.scale(sc, sc);
        c.beginPath();
        cmdsTo(c, LOGO, ident);
        LOGO_HOLES.forEach((q) => holeTo(c, q, ident));
        c.fill("evenodd");
        if (grow) {
          c.lineWidth = grow / sc;
          c.stroke();
        }
        c.restore();
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.direction = "rtl";
        c.font = "800 150px Vazirmatn, Tahoma, sans-serif";
        c.fillText("سون زر", 650, 150);
        if (grow) {
          c.lineWidth = grow;
          c.strokeText("سون زر", 650, 150);
        }
        c.direction = "ltr";
        c.font = "700 50px Vazirmatn, Tahoma, sans-serif";
        if ("letterSpacing" in c) c.letterSpacing = "3px";
        c.fillText("FINE GOLD 999.9", 330, 342);
        if (grow) {
          c.lineWidth = grow;
          c.strokeText("FINE GOLD 999.9", 330, 342);
        }
        c.font = "600 44px Vazirmatn, Tahoma, sans-serif";
        c.fillText("No. 073482", 790, 342);
        if (grow) {
          c.lineWidth = grow;
          c.strokeText("No. 073482", 790, 342);
        }
        if ("letterSpacing" in c) c.letterSpacing = "0px";
        c.restore();
      };
      const crescent = (m, col, dx, dy) => {
        const t = tc.getContext("2d");
        t.globalCompositeOperation = "source-over";
        t.clearRect(0, 0, 1024, 512);
        paint(t, "#000", 0, 0, 0);
        t.globalCompositeOperation = "destination-out";
        paint(t, "#000", 0, dx, dy);
        t.globalCompositeOperation = "source-in";
        t.fillStyle = col;
        t.fillRect(0, 0, 1024, 512);
        t.globalCompositeOperation = "source-over";
        m.drawImage(tc, 0, 0);
      };
      const drawStamp = () => {
        const m = mc.getContext("2d");
        const b = bc.getContext("2d");
        let k;
        m.clearRect(0, 0, 1024, 512);
        m.globalAlpha = 0.78;
        paint(m, "#9a6a0e", 0, 0, 0);
        m.globalAlpha = 0.9;
        crescent(m, "#2b1a02", 3.2, 3.2);
        m.globalAlpha = 0.95;
        crescent(m, "#fff0bd", -2.6, -2.6);
        m.globalAlpha = 1;
        b.globalAlpha = 1;
        b.fillStyle = "#ffffff";
        b.fillRect(0, 0, 1024, 512);
        for (k = 3; k >= 0; k--) {
          b.globalAlpha = 0.25;
          paint(b, "#000000", k * 1.1, 0, 0);
        }
        b.globalAlpha = 1;
        paint(b, "#000000", 0, 0, 0);
        labelTex.needsUpdate = true;
        bumpTex.needsUpdate = true;
      };
      drawStamp();
      if (document.fonts && document.fonts.load) {
        document.fonts
          .load("800 80px Vazirmatn", "سون زر")
          .then(drawStamp)
          .catch(() => {});
      }
      const labelMat = new THREE.MeshStandardMaterial({
        color: 0xffb81c,
        metalness: 1,
        roughness: 0.5,
        envMapIntensity: 1.3,
        emissive: 0x2a1a04,
        map: labelTex,
        bumpMap: bumpTex,
        bumpScale: 0.03,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });

      /* the stamp plane follows the dished top surface exactly */
      const planeGeo = new THREE.PlaneGeometry(1.56, 0.66, 32, 14);
      {
        const pp = planeGeo.attributes.position;
        const uv = planeGeo.attributes.uv;
        for (let i = 0; i < pp.count; i++) {
          const px = pp.getX(i);
          const py = pp.getY(i);
          pp.setXYZ(i, px, topY(px / (hx * 0.8), -py / (hz * 0.78)) + 0.0035, -py);
          uv.setY(i, 0.5 + (uv.getY(i) - 0.5) * (434 / 512));
        }
        planeGeo.computeVertexNormals();
      }

      /* ground shadow */
      const sc2 = document.createElement("canvas");
      sc2.width = sc2.height = 256;
      const sg = sc2.getContext("2d");
      const rg = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
      rg.addColorStop(0, "rgba(0,0,0,.55)");
      rg.addColorStop(0.55, "rgba(0,0,0,.18)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      sg.fillStyle = rg;
      sg.fillRect(0, 0, 256, 256);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 14),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc2), transparent: true, depthWrite: false })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.renderOrder = -1;
      scene.add(shadow);

      const group = new THREE.Group();
      scene.add(group);

      /* targets: state 0 = single hero bar, 1 = stack, 2 = ring */
      const stack = [[0, 3, 0], [0, 2, -0.61], [0, 2, 0.61], [-1.25, 1, -0.61], [-1.25, 1, 0.61], [1.25, 1, -0.61], [1.25, 1, 0.61]];
      [-2.5, 0, 2.5].forEach((x) => stack.push([x, 0, -0.61], [x, 0, 0.61]));
      const N = stack.length;
      const items = [];
      /* ring slots follow each bar's angle around the pile */
      const slot = [];
      stack
        .map((s, i) => i)
        .sort(
          (a, b) =>
            Math.atan2(stack[a][2], stack[a][0] || 1e-6) - Math.atan2(stack[b][2], stack[b][0] || 1e-6)
        )
        .forEach((bi, r) => {
          slot[bi] = r;
        });
      for (let i = 0; i < N; i++) {
        const o = new THREE.Group();
        o.rotation.order = "YXZ";
        o.add(new THREE.Mesh(geos[i % 3], mats[i % 3]));
        o.add(new THREE.Mesh(planeGeo, labelMat));
        group.add(o);
        const jx = Math.sin(i * 12.9) * 0.02;
        const jz = Math.sin(i * 7.3 + 1) * 0.02;
        const jy = Math.sin(i * 5.1 + 2) * 0.025;
        const P1 = [stack[i][0] + jx, 0.275 + stack[i][1] * 0.55 - 1.1, stack[i][2] + jz];
        const a = (slot[i] / N) * Math.PI * 2 + 0.3;
        const P2 = [Math.cos(a) * 3.9, 0, Math.sin(a) * 3.9];
        const R2 = [0, wrapAngle(-a - Math.PI / 2), 0];
        let P0, R0, S0;
        if (i === 0) {
          P0 = [0, 0, 0];
          R0 = [0.5, 0, 0];
          S0 = 1.55;
        } else {
          const phi = i * 2.399;
          const r = 13 + (i % 4) * 1.5;
          P0 = [Math.cos(phi) * r, (((i * 37) % 11) - 5) * 1.2, Math.sin(phi) * r];
          R0 = [wrapAngle(i * 1.3), wrapAngle(i * 2.1), wrapAngle(i * 0.7)];
          S0 = 0.001;
        }
        items.push({ o, i, P: [P0, P1, P2], R: [R0, [0, jy, 0], R2], S: [S0, 1, 0.72] });
      }

      /* the Seven Zar mark as a solid gold piece that lands in the middle of the ring */
      const buildLogo = () => {
        const s = 1 / 720;
        const cx = 618;
        const cy = 720;
        const f = (x, y) => [(x - cx) * s, -(y - cy) * s];
        const shape = new THREE.Shape();
        cmdsTo(shape, LOGO, f);
        LOGO_HOLES.forEach((q) => {
          const hp = new THREE.Path();
          holeTo(hp, q, f);
          shape.holes.push(hp);
        });
        const eg = new THREE.ExtrudeGeometry(shape, {
          depth: 0.22,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.012,
          bevelOffset: -0.012,
          bevelSegments: 5,
          curveSegments: 20,
        });
        eg.center();
        return eg;
      };
      const logoMat = new THREE.MeshStandardMaterial({
        color: 0xffc230,
        metalness: 1,
        roughness: 0.16,
        envMapIntensity: 1.5,
        emissive: 0x3a2406,
      });
      const logoMesh = new THREE.Mesh(buildLogo(), logoMat);
      logoMesh.scale.setScalar(1.7);
      const logoWrap = new THREE.Group();
      logoWrap.add(logoMesh);
      logoWrap.visible = false;
      scene.add(logoWrap);

      const gc = document.createElement("canvas");
      gc.width = gc.height = 256;
      const gg = gc.getContext("2d");
      const gl2 = gg.createRadialGradient(128, 128, 0, 128, 128, 128);
      gl2.addColorStop(0, "rgba(255,205,90,.6)");
      gl2.addColorStop(0.5, "rgba(255,190,70,.18)");
      gl2.addColorStop(1, "rgba(255,190,70,0)");
      gg.fillStyle = gl2;
      gg.fillRect(0, 0, 256, 256);
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: new THREE.CanvasTexture(gc),
          transparent: true,
          depthWrite: false,
          opacity: 0,
        })
      );
      glow.scale.set(10, 10, 1);
      glow.position.set(0, 0, -1.5);
      glow.visible = false;
      scene.add(glow);

      let vw = 0;
      let vh = 0;
      let k = 1;
      let spin = 0;
      let idle = 0;
      let fr = 0;
      const resize = () => {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        if (!w || !h || (w === vw && h === vh)) return;
        vw = w;
        vh = h;
        const aspect = w / h;
        renderer.setSize(w, h, false);
        camera.aspect = aspect;
        const wide = w >= 900;
        camera.setViewOffset(w, h, wide ? w * 0.17 : 0, wide ? 0 : h * 0.2, w, h);
        camera.updateProjectionMatrix();
        k = aspect < 1.4 ? Math.min(2, Math.pow(1.4 / aspect, 0.8)) : 1;
      };
      resize();

      const render = (p, t, dt) => {
        resize();
        const e1 = ss(0.08, 0.45, p);
        const e2 = ss(0.55, 0.88, p);
        if (!reduce) {
          idle += dt * 0.1;
          spin += dt * 0.14 * ss(0.78, 0.95, p);
        }
        for (let n = 0; n < N; n++) {
          const it = items[n];
          const s1 = ss(0.07 + n * 0.01, 0.34 + n * 0.01, p);
          const s2 = ss(0.55 + n * 0.008, 0.8 + n * 0.008, p);
          const o = it.o;
          o.position.set(
            mix(mix(it.P[0][0], it.P[1][0], s1), it.P[2][0], s2),
            mix(mix(it.P[0][1], it.P[1][1], s1), it.P[2][1], s2),
            mix(mix(it.P[0][2], it.P[1][2], s1), it.P[2][2], s2)
          );
          o.rotation.set(
            mix(mix(it.R[0][0], it.R[1][0], s1), it.R[2][0], s2),
            mix(mix(it.R[0][1], it.R[1][1], s1), it.R[2][1], s2),
            mix(mix(it.R[0][2], it.R[1][2], s1), it.R[2][2], s2)
          );
          const s = mix(mix(it.S[0], it.S[1], s1), it.S[2], s2);
          o.scale.setScalar(s);
          o.visible = s > 0.03;
        }
        group.rotation.y = Math.PI * 2.4 * mix(p, 0.5, ss(0.4, 0.62, p)) + idle + spin;

        const sL = ss(0.82, 0.95, p);
        logoWrap.visible = sL > 0.01;
        glow.visible = sL > 0.01;
        if (logoWrap.visible) {
          logoWrap.scale.setScalar(sL * (1 + 0.08 * Math.sin(Math.PI * sL)));
          logoWrap.rotation.set(-0.28, (1 - sL) * -6.283 + (reduce ? 0 : Math.sin(t * 0.55) * 0.4), 0);
          logoWrap.position.set(0, (1 - sL) * -1.6 + (reduce ? 0 : Math.sin(t * 0.9) * 0.06) + 0.1, 0);
          glow.material.opacity = sL * 0.45;
        }

        const d = mix(mix(7.2, 11.5, e1), 15.5, e2) * k;
        const cy = mix(mix(1.3, 3.4, e1), 6.0, e2) * k;
        camera.position.set(0, cy, d);
        camera.lookAt(0, 0, 0);

        shadow.position.y = mix(mix(-0.95, -1.15, e1), -1.9, e2);
        const ss2 = mix(mix(0.55, 1, e1), 1.9, e2);
        shadow.scale.set(ss2, ss2, 1);
        shadow.material.opacity = mix(mix(0.9, 1, e1), 0.35, e2);

        renderer.render(scene, camera);
        /* detect a blank webgl context and fall back to the still image */
        if (p < 0.04 && (++fr === 12 || fr === 60)) {
          const cx = renderer.getContext();
          const bw = cx.drawingBufferWidth;
          const bh = cx.drawingBufferHeight;
          const px = new Uint8Array(4);
          let hit = false;
          for (let gx = 1; gx < 8; gx++) {
            for (let gy = 1; gy < 6; gy++) {
              cx.readPixels(Math.floor((bw * gx) / 8), Math.floor((bh * gy) / 6), 1, 1, cx.RGBA, cx.UNSIGNED_BYTE, px);
              if (px[3] > 0) hit = true;
            }
          }
          if (!hit) throw new Error("blank webgl canvas");
        }
      };

      return {
        render,
        dispose: () => {
          try {
            renderer.dispose();
            renderer.forceContextLoss?.();
          } catch {}
        },
      };
    };

    try {
      gl = initGL();
    } catch (e) {
      setNoGl(true);
      if (typeof console !== "undefined") console.error(e);
    }

    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    readScroll();
    shown = target;
    ui(target);

    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      shown = reduce ? target : shown + (target - shown) * (1 - Math.exp(-dt * 7));
      ui(target);
      if (gl && onscreen) {
        try {
          gl.render(shown, now / 1000, dt);
        } catch (e) {
          gl = null;
          setNoGl(true);
          if (typeof console !== "undefined") console.error(e);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
      try {
        gl?.dispose();
      } catch {}
    };
  }, []);

  const primaryHref = tradeHref(loggedIn);
  const loginLabel = loggedIn ? "پنل کاربری" : "ورود";

  return (
    <section id="hero" ref={heroRef} aria-label="معرفی سون زر">
      <div className="stage" ref={stageRef}>
        <canvas id="gl" ref={canvasRef} aria-hidden="true" />
        <div className="fallback" aria-hidden="true" />
        <div className="copy wrap">
          <div className="copy-in">
            <div className="panels">
              <div className="panel on" data-i="0" ref={(el) => (panelRefs.current[0] = el)}>
                <div className="kicker">
                  <i />
                  اکنون در دسترس است
                </div>
                <h1>
                  <span className="gold">طلای آب‌شده</span> را ساده بخرید و بفروشید
                </h1>
                <p>
                  قیمت لحظه‌ای و شفاف، نقدشوندگی سریع و امکان تحویل فیزیکی. هر زمان خواستید بخرید، نگه
                  دارید یا بفروشید، بدون پیچیدگی.
                </p>
                <div className="actions">
                  <Link className="sz-btn sz-btn-dark" href={primaryHref}>
                    شروع خرید
                  </Link>
                  <Link className="sz-btn sz-btn-line" href={panelHref(loggedIn)}>
                    {loginLabel}
                  </Link>
                </div>
                <p className="hint">
                  <i />
                  برای چرخاندن طلا اسکرول کنید
                </p>
              </div>

              <div className="panel" data-i="1" ref={(el) => (panelRefs.current[1] = el)}>
                <div className="kicker">
                  <i />
                  نگهداری امن
                </div>
                <h2>
                  هر گرم، <span className="gold">پشتوانه‌ی واقعی</span>
                </h2>
                <p>
                  طلای شما به‌صورت شمش در خزانه‌ی امن نگهداری می‌شود و موجودی و قیمت را هر لحظه می‌بینید.
                </p>
              </div>

              <div className="panel" data-i="2" ref={(el) => (panelRefs.current[2] = el)}>
                <div className="kicker">
                  <i />
                  هر انتخابی با شماست
                </div>
                <h2>
                  بفروشید، نگه دارید یا <span className="gold">تحویل بگیرید</span>
                </h2>
                <p>با چند ضربه طلا را نقد کنید، یا شمش فیزیکی را از مراکز تحویل دریافت کنید.</p>
                <div className="actions">
                  <Link className="sz-btn sz-btn-dark" href={primaryHref}>
                    شروع خرید
                  </Link>
                </div>
              </div>
            </div>

            <ol className="steps" aria-hidden="true">
              <li>
                <span className="bar">
                  <i ref={(el) => (fillRefs.current[0] = el)} />
                </span>
                یک شمش
              </li>
              <li>
                <span className="bar">
                  <i ref={(el) => (fillRefs.current[1] = el)} />
                </span>
                یک دسته
              </li>
              <li>
                <span className="bar">
                  <i ref={(el) => (fillRefs.current[2] = el)} />
                </span>
                سون زر
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
