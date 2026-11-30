import React from "react";
import { Easing, interpolate } from "remotion";
import { COR, TITULO, clamp } from "../doc/tema";

// Letreiros 2D dos filmes: frases que entram quando são ditas (sempre dentro
// da área segura) e o contador de anos.

const suave = Easing.bezier(0.16, 1, 0.3, 1);

// ---------------------------------------------------------------- frases
/**
 * Frase presa à câmera: entra quando é dita, respira (aproxima devagar) e sai
 * antes da próxima. Fica sempre dentro da área segura: nenhuma letra é cortada.
 */
export const Frase: React.FC<{ t: number; de: number; ate: number; y?: number; x?: number; children: React.ReactNode; tam?: number; cor?: string; italico?: boolean; contorno?: "claro" | "escuro" }> = ({ t, de, ate, y = 620, x = 0, children, tam = 110, cor = "#FFFFFF", italico, contorno = "escuro" }) => {
  if (t < de - 0.05 || t > ate + 0.05) {
    return null;
  }
  const entra = interpolate(t, [de, de + 0.45], [0, 1], { ...clamp, easing: suave });
  const sai = interpolate(t, [ate - 0.3, ate], [1, 0], clamp);
  const vida = interpolate(t, [de, ate], [0, 1], clamp);
  const sombra = contorno === "claro" ? "0 0 34px rgba(255,255,255,0.95), 0 0 10px rgba(255,255,255,0.9)" : "0 6px 44px rgba(0,0,0,0.7), 0 0 14px rgba(0,0,0,0.55)";
  return (
    <div style={{ position: "absolute", left: 70 + x, right: 70 - x, top: y, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontStyle: italico ? "italic" : "normal", fontSize: tam, lineHeight: 1.08, color: cor, whiteSpace: "pre-line", textShadow: sombra, opacity: entra * sai, transform: `translateY(${(1 - entra) * 46}px) scale(${0.94 + vida * 0.07})`, filter: entra < 1 ? `blur(${(1 - entra) * 10}px)` : undefined, letterSpacing: `${(1 - entra) * 0.06}em` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- contador de anos
export const Ano: React.FC<{ t: number; de: number; ate: number; t0: number; t1: number; entra: number; sai: number; y: number; rotulo: (ano: number) => string; cor?: string }> = ({ t, de, ate, t0, t1, entra, sai, y, rotulo, cor = COR.douradoClaro }) => {
  const o = interpolate(t, [entra, entra + 0.3, sai - 0.35, sai], [0, 1, 1, 0], clamp);
  if (o <= 0) {
    return null;
  }
  const v = interpolate(t, [t0, t1], [de, ate], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ano = Math.round(v);
  const fr = Math.abs(v - ano); // 0 no número cheio, 0.5 na virada
  const sc = 1 + (0.5 - fr) * 0.12 * (v > de && v < ate ? 1 : 0) + interpolate(t, [entra, entra + 0.45], [0.5, 0], { ...clamp, easing: suave });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o, zIndex: 5 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 330, lineHeight: 0.9, color: cor, fontVariantNumeric: "lining-nums", transform: `scale(${sc})`, filter: `blur(${fr * 7}px)`, textShadow: "0 0 70px rgba(255,214,150,0.55), 0 8px 30px rgba(0,0,0,0.5)" }}>{ano}</div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.26em", textTransform: "uppercase", color: cor, marginTop: 26 }}>{rotulo(ano)}</div>
    </div>
  );
};

