import React from "react";
import { Img, interpolate, random, staticFile } from "remotion";
import { clamp } from "../doc/tema";

// Motor dos "filmes": um mundo em profundidade atravessado por uma câmera
// contínua, sem cortes. Cada objeto tem posição (x, y, z) no mundo; a câmera
// anda em z e tudo é projetado em perspectiva (escala = F / distância).
// Camadas próximas passam rápido, as distantes devagar: paralaxe de verdade.

export const F = 1000; // distância focal: a dz = 1000 o objeto aparece no tamanho do mundo
export const LARG = 1080;
export const ALT = 1920;
export const CHAO = 600; // y do chão no mundo

export type Cam = { x: number; y: number; z: number; tilt: number };
export const CamCtx = React.createContext<Cam>({ x: 0, y: 0, z: 0, tilt: 0 });

/** Integra uma curva de velocidade (unidades/s) e devolve z por quadro: movimento sem paradas. */
export const trilho = (tempos: number[], velocidades: number[], quadros: number, fps: number): number[] => {
  const z: number[] = [0];
  for (let i = 1; i <= quadros; i++) {
    z.push(z[i - 1] + interpolate(i / fps, tempos, velocidades, clamp) / fps);
  }
  return z;
};

type NoProps = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  /** "base": (x, y) é o meio da base; "centro": o centro do objeto */
  ancora?: "base" | "centro";
  /** some ao chegar perto da câmera: [distância em que some, distância em que está inteiro] */
  perto?: [number, number];
  /** aparece ao longe: [inteiro, invisível] */
  longe?: [number, number];
  opacidade?: number;
  children?: React.ReactNode;
  estilo?: React.CSSProperties;
};

/** Um objeto do mundo, projetado pela câmera do contexto. */
export const No: React.FC<NoProps> = ({ x, y, z, w, h, ancora = "base", perto = [90, 320], longe, opacidade = 1, children, estilo }) => {
  const cam = React.useContext(CamCtx);
  const dz = z - cam.z;
  if (dz <= perto[0]) {
    return null;
  }
  const s = F / dz;
  const sx = LARG / 2 + (x - cam.x) * s;
  const sy = ALT / 2 + cam.tilt + (y - cam.y) * s;
  const esq = sx - (w / 2) * s;
  const topo = ancora === "base" ? sy - h * s : sy - (h / 2) * s;
  if (esq > LARG || esq + w * s < 0 || topo > ALT || topo + h * s < 0) {
    return null;
  }
  let o = opacidade * interpolate(dz, perto, [0, 1], clamp);
  if (longe) {
    o *= interpolate(dz, longe, [1, 0], clamp);
  }
  if (o <= 0.003) {
    return null;
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: `translate(${esq}px, ${topo}px) scale(${s})`, opacity: o, zIndex: Math.round(200000 - dz), ...estilo }}>
      {children}
    </div>
  );
};

const r = (semente: string, i: number) => random(`${semente}-${i}`);

/** Serra recortada (ruído determinístico), com neve no alto. */
export const Serra: React.FC<{ semente: string; w: number; h: number; cor: string; neve?: string; pontas?: number; aspereza?: number }> = ({ semente, w, h, cor, neve, pontas = 9, aspereza = 0.5 }) => {
  const n = 90;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let a = 0;
    for (let k = 1; k <= 4; k++) {
      a += (Math.sin(t * Math.PI * pontas * k * 0.7 + r(semente, k) * 20) * 0.5 + 0.5) / k;
    }
    a = a / 2.08 + (r(semente, 100 + i) - 0.5) * 0.09 * aspereza;
    pts.push([t * w, h - h * (0.25 + 0.75 * Math.max(0, Math.min(1, a)))]);
  }
  const d = `M0,${h} ` + pts.map(([px, py]) => `L${px.toFixed(1)},${py.toFixed(1)}`).join(" ") + ` L${w},${h} Z`;
  const id = `g-${semente}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={neve ?? cor} />
          <stop offset="0.42" stopColor={cor} />
          <stop offset="1" stopColor={cor} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </svg>
  );
};

/** Fileira de pinheiros com neve nos galhos. */
export const Pinheiros: React.FC<{ semente: string; w: number; h: number; n?: number; cor?: string; neve?: string }> = ({ semente, w, h, n = 7, cor = "#16302E", neve = "#EAF2F8" }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
    {Array.from({ length: n }).map((_, i) => {
      const cx = ((i + 0.5) / n) * w + (r(semente, i) - 0.5) * (w / n) * 0.7;
      const hh = h * (0.55 + r(semente, 50 + i) * 0.45);
      const lw = hh * 0.36;
      const camadas = 5;
      return (
        <g key={i}>
          <rect x={cx - hh * 0.02} y={h - hh * 0.12} width={hh * 0.04} height={hh * 0.12} fill="#22180F" />
          {Array.from({ length: camadas }).map((__, k) => {
            const topo = h - hh + (hh * 0.78 * k) / camadas;
            const yb = topo + (hh * 0.9) / camadas + hh * 0.1;
            const l = lw * (0.3 + (0.7 * (k + 1)) / camadas);
            return (
              <g key={k}>
                <path d={`M${cx},${topo} L${cx + l},${yb} L${cx - l},${yb} Z`} fill={cor} />
                <path d={`M${cx},${topo} L${cx + l},${yb} L${cx + l * 0.15},${yb} Z`} fill="#000" opacity={0.22} />
                <path d={`M${cx},${topo} L${cx + l * 0.62},${topo + (yb - topo) * 0.62} L${cx + l * 0.1},${topo + (yb - topo) * 0.5} L${cx - l * 0.5},${topo + (yb - topo) * 0.6} Z`} fill={neve} opacity={0.85} />
              </g>
            );
          })}
        </g>
      );
    })}
  </svg>
);

/** Casario de Londres: telhados, chaminés e janelas acesas. */
export const Casario: React.FC<{ semente: string; w: number; h: number; cor: string; luz?: string; acesas?: number }> = ({ semente, w, h, cor, luz = "#FFC773", acesas = 0.3 }) => {
  const casas: React.ReactNode[] = [];
  let x = -40;
  let i = 0;
  while (x < w) {
    const lw = 130 + r(semente, i) * 170;
    const hh = h * (0.45 + r(semente, 200 + i) * 0.5);
    const y = h - hh;
    const duasAguas = r(semente, 300 + i) > 0.4;
    casas.push(
      <g key={i}>
        <rect x={x} y={y} width={lw} height={hh} fill={cor} />
        {duasAguas ? <path d={`M${x - 8},${y} L${x + lw / 2},${y - lw * 0.32} L${x + lw + 8},${y} Z`} fill={cor} /> : null}
        <rect x={x + lw * 0.18} y={y - lw * 0.34 - 30} width={22} height={70 + lw * 0.2} fill={cor} />
        {r(semente, 400 + i) > 0.5 ? <rect x={x + lw * 0.7} y={y - 70} width={18} height={80} fill={cor} /> : null}
        {Array.from({ length: Math.floor(hh / 95) }).map((_, a) =>
          Array.from({ length: Math.floor(lw / 60) }).map((__, b) => {
            const on = r(semente, i * 97 + a * 13 + b) < acesas;
            return <rect key={`${a}-${b}`} x={x + 22 + b * 60} y={y + 30 + a * 95} width={24} height={40} fill={on ? luz : "rgba(0,0,0,0.28)"} style={on ? { filter: `drop-shadow(0 0 10px ${luz})` } : undefined} />;
          }),
        )}
      </g>,
    );
    x += lw + 6;
    i++;
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
      {casas}
    </svg>
  );
};

/** Aldeia alpina: casas de telhado branco, janelas acesas e a igreja. */
export const Aldeia: React.FC<{ semente: string; w: number; h: number }> = ({ semente, w, h }) => {
  const n = 6;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
      {/* igreja */}
      <g>
        <rect x={w * 0.46} y={h * 0.42} width={w * 0.07} height={h * 0.58} fill="#6A5A4C" />
        <path d={`M${w * 0.45},${h * 0.42} L${w * 0.495},${h * 0.02} L${w * 0.54},${h * 0.42} Z`} fill="#F4F8FB" />
        <rect x={w * 0.53} y={h * 0.62} width={w * 0.16} height={h * 0.38} fill="#77665A" />
        <path d={`M${w * 0.52},${h * 0.62} L${w * 0.61},${h * 0.45} L${w * 0.7},${h * 0.62} Z`} fill="#F4F8FB" />
        <rect x={w * 0.485} y={h * 0.5} width={w * 0.02} height={h * 0.07} fill="#FFC773" style={{ filter: "drop-shadow(0 0 14px #FFC773)" }} />
      </g>
      {Array.from({ length: n }).map((_, i) => {
        const lw = w * (0.1 + r(semente, i) * 0.05);
        const x = (i / n) * w * 0.95 + (i >= 3 ? w * 0.12 : 0) * 0.3;
        const hh = h * (0.2 + r(semente, 20 + i) * 0.1);
        const y = h - hh;
        return (
          <g key={i}>
            <rect x={x} y={y} width={lw} height={hh} fill={i % 2 ? "#5B4A3D" : "#6B584A"} />
            <path d={`M${x - lw * 0.08},${y + 4} L${x + lw / 2},${y - lw * 0.38} L${x + lw * 1.08},${y + 4} Z`} fill="#F7FAFC" />
            <rect x={x + lw * 0.2} y={y + hh * 0.35} width={lw * 0.16} height={hh * 0.3} fill="#FFC773" style={{ filter: "drop-shadow(0 0 12px #FFB14A)" }} />
            {r(semente, 40 + i) > 0.4 ? <rect x={x + lw * 0.6} y={y + hh * 0.35} width={lw * 0.16} height={hh * 0.3} fill="#FFC773" style={{ filter: "drop-shadow(0 0 12px #FFB14A)" }} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

/** Lasca de cristal: polígono facetado com brilho. */
export const Lasca: React.FC<{ semente: string; w: number; h: number; tom?: string }> = ({ semente, w, h, tom = "#8FD0FF" }) => {
  const id = `l-${semente}`;
  const a = 0.25 + r(semente, 1) * 0.2;
  const b = 0.6 + r(semente, 2) * 0.25;
  const p = `${w * 0.5},0 ${w * (0.78 + r(semente, 3) * 0.2)},${h * a} ${w * (0.7 + r(semente, 4) * 0.2)},${h * b} ${w * 0.5},${h} ${w * (0.1 + r(semente, 5) * 0.2)},${h * b} ${w * r(semente, 6) * 0.2},${h * a}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.35" stopColor={tom} stopOpacity="0.55" />
          <stop offset="1" stopColor="#1B4F9A" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <polygon points={p} fill={`url(#${id})`} stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={Math.max(2, w * 0.008)} />
      <polygon points={`${w * 0.5},0 ${w * 0.5},${h} ${w * (0.1 + r(semente, 5) * 0.2)},${h * b} ${w * r(semente, 6) * 0.2},${h * a}`} fill="#FFFFFF" opacity={0.16} />
      <line x1={w * 0.5} y1={0} x2={w * 0.5} y2={h} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={Math.max(1.5, w * 0.004)} />
    </svg>
  );
};

/** Nuvem ou bruma: manchas radiais (sem filtro de blur, que custa caro). */
export const Nuvem: React.FC<{ semente: string; w: number; h: number; cor?: string }> = ({ semente, w, h, cor = "255,255,255" }) => (
  <div style={{ width: w, height: h, position: "relative" }}>
    {Array.from({ length: 7 }).map((_, i) => {
      const lw = w * (0.35 + r(semente, i) * 0.4);
      const lh = h * (0.5 + r(semente, 10 + i) * 0.5);
      return <div key={i} style={{ position: "absolute", left: r(semente, 20 + i) * (w - lw), top: r(semente, 30 + i) * (h - lh), width: lw, height: lh, background: `radial-gradient(ellipse at center, rgba(${cor},0.85), rgba(${cor},0.35) 45%, rgba(${cor},0) 70%)` }} />;
    })}
  </div>
);

/** Neve em 3D: flocos numa caixa que acompanha a câmera; os de perto viram riscos. */
export const Neve: React.FC<{ t: number; n?: number; vento?: number; queda?: number; forca?: number; velocidade?: number }> = ({ t, n = 170, vento = 60, queda = 260, forca = 1, velocidade = 0 }) => {
  const cam = React.useContext(CamCtx);
  const LX = 2600;
  const LY = 3000;
  const LZ = 2400;
  const mod = (a: number, m: number) => ((a % m) + m) % m;
  if (forca <= 0) {
    return null;
  }
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const x = mod(r("nx", i) * LX + vento * t * (0.6 + r("nv", i) * 0.8) - cam.x, LX) - LX / 2;
        const y = mod(r("ny", i) * LY + queda * t * (0.7 + r("nq", i) * 0.6) - cam.y, LY) - LY / 2;
        const dz = mod(r("nz", i) * LZ - cam.z, LZ) + 60;
        const s = F / dz;
        const sx = LARG / 2 + x * s;
        const sy = ALT / 2 + cam.tilt + y * s;
        if (sx < -40 || sx > LARG + 40 || sy < -40 || sy > ALT + 40) {
          return null;
        }
        const tam = (3 + r("nt", i) * 5) * s;
        const o = interpolate(dz, [60, 260, 1700, LZ + 60], [0, 0.95, 0.75, 0], clamp) * forca;
        // risco: direção do movimento na tela (vento, queda e o avanço da câmera, que empurra para fora do centro)
        const vx = vento * s * 0.035 + ((sx - LARG / 2) * velocidade) / dz / 26;
        const vy = queda * s * 0.035 + ((sy - ALT / 2) * velocidade) / dz / 26;
        const comp = Math.min(160, Math.hypot(vx, vy));
        const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
        return <div key={i} style={{ position: "absolute", left: sx, top: sy, width: tam + comp, height: tam, marginLeft: -(tam + comp) / 2, marginTop: -tam / 2, borderRadius: tam, background: "#FFFFFF", opacity: o, transform: `rotate(${ang}deg)`, zIndex: Math.round(200000 - dz) }} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- recortes de gravura
// Ilustrações de cenário geradas por scripts/gerar_arte.py (public/cenario):
// recorte com corpo de papel e traço, mais a máscara das janelas acesas.

const mascara = (src: string): React.CSSProperties => ({ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" });

/**
 * Um recorte de gravura. `tom` multiplica a cor (noite, sombra); `bruma` cobre
 * com a cor do ar (perspectiva atmosférica); `luz` acende as janelas.
 */
export const Recorte: React.FC<{ nome: string; tom?: string; bruma?: string; brumaForca?: number; luz?: number; corLuz?: string; espelho?: boolean }> = ({ nome, tom, bruma, brumaForca = 0, luz = 0, corLuz = "#FFC56E", espelho }) => {
  const src = staticFile(`cenario/${nome}.webp`);
  const srcLuz = staticFile(`cenario/${nome}_luz.webp`);
  return (
    <div style={{ position: "absolute", inset: 0, transform: espelho ? "scaleX(-1)" : undefined }}>
      <Img src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {tom ? <div style={{ position: "absolute", inset: 0, background: tom, mixBlendMode: "multiply", ...mascara(src) }} /> : null}
      {bruma && brumaForca > 0 ? <div style={{ position: "absolute", inset: 0, background: bruma, opacity: brumaForca, ...mascara(src) }} /> : null}
      {luz > 0 ? (
        <>
          <Img src={srcLuz} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
          <div style={{ position: "absolute", inset: 0, opacity: luz, filter: `drop-shadow(0 0 6px ${corLuz}) drop-shadow(0 0 22px ${corLuz})` }}>
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, #FFE2A6, ${corLuz})`, ...mascara(srcLuz) }} />
          </div>
        </>
      ) : null}
    </div>
  );
};
