import { useEffect, useState } from "react";
import { continueRender, delayRender, random, staticFile } from "remotion";
import * as THREE from "three";

// Texturas de papel para o livro pop-up em 3D. Tudo é desenhado em canvas a
// partir das gravuras da própria edição (máscara do traço + silhueta do
// corpo), para que cada peça seja um recorte de papel de verdade na cena.

export const PAPEL = "#F2EAD8";
export const TINTA = "#1C222B";

const carregar = (url: string) =>
  new Promise<HTMLImageElement>((ok, erro) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => erro(new Error(`não carregou ${url}`));
    im.src = url;
  });

/** Carrega imagens de public/ segurando o render até todas chegarem (e as fontes também). */
export const useImagens = (arquivos: string[]): Record<string, HTMLImageElement> | null => {
  const [imgs, setImgs] = useState<Record<string, HTMLImageElement> | null>(null);
  const [h] = useState(() => delayRender("Carregando gravuras do livro"));
  useEffect(() => {
    Promise.all([...arquivos.map((a) => carregar(staticFile(a))), document.fonts.ready]).then((r) => {
      const m: Record<string, HTMLImageElement> = {};
      arquivos.forEach((a, i) => (m[a] = r[i] as HTMLImageElement));
      setImgs(m);
      continueRender(h);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return imgs;
};

const tela = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as CanvasRenderingContext2D] as const;
};

const textura = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
};

/** Pinta uma imagem-máscara (alfa) de uma cor. */
const tingir = (img: HTMLImageElement, cor: string, w: number, h: number) => {
  const [c, x] = tela(w, h);
  x.drawImage(img, 0, 0, w, h);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = cor;
  x.fillRect(0, 0, w, h);
  return c;
};

/** Recorte de papel de uma gravura: corpo creme (silhueta) com o traço a tinta por cima. */
export const recorteGravura = (traco: HTMLImageElement, corpo: HTMLImageElement, corPapel = PAPEL, corTinta = TINTA) => {
  const w = traco.naturalWidth;
  const h = traco.naturalHeight;
  const [c, x] = tela(w, h);
  x.drawImage(tingir(corpo, corPapel, w, h), 0, 0);
  x.drawImage(tingir(traco, corTinta, w, h), 0, 0);
  return { tex: textura(c), aspecto: w / h };
};

const grao = (x: CanvasRenderingContext2D, w: number, h: number, semente: string, forca = 0.05) => {
  for (let i = 0; i < 2600; i++) {
    const a = random(`${semente}-${i}`);
    x.fillStyle = a > 0.5 ? `rgba(255,255,255,${forca})` : `rgba(90,70,40,${forca})`;
    x.fillRect(random(`${semente}x${i}`) * w, random(`${semente}y${i}`) * h, 1 + a * 3, 1 + a * 2);
  }
};

const quebrar = (x: CanvasRenderingContext2D, texto: string, larg: number) => {
  const linhas: string[] = [];
  let atual = "";
  for (const p of texto.split(/\s+/)) {
    const t = atual ? `${atual} ${p}` : p;
    if (x.measureText(t).width > larg && atual) {
      linhas.push(atual);
      atual = p;
    } else {
      atual = t;
    }
  }
  if (atual) {
    linhas.push(atual);
  }
  return linhas;
};

/** Página impressa: título corrido, capitular e o texto da tradução. */
export const paginaTexto = (o: { cabeca: string; titulo?: string; texto: string; folio: string; semente: string }) => {
  const W = 1024;
  const H = 1536;
  const [c, x] = tela(W, H);
  x.fillStyle = PAPEL;
  x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "rgba(120,95,60,0.16)");
  g.addColorStop(0.12, "rgba(120,95,60,0)");
  g.addColorStop(1, "rgba(120,95,60,0.05)");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  grao(x, W, H, o.semente);
  x.fillStyle = "#3A3226";
  x.textAlign = "center";
  x.font = "600 26px 'Cormorant Garamond'";
  x.fillText(o.cabeca.toUpperCase().split("").join(" "), W / 2, 110);
  let y = 230;
  if (o.titulo) {
    x.font = "italic 600 92px 'Cormorant Garamond'";
    x.fillStyle = TINTA;
    x.fillText(o.titulo, W / 2, 300);
    x.fillRect(W / 2 - 60, 340, 120, 3);
    y = 440;
  }
  x.textAlign = "left";
  x.fillStyle = "#2B261E";
  x.font = "40px 'EB Garamond'";
  const linhas = quebrar(x, o.texto, W - 220);
  for (const l of linhas) {
    if (y > H - 170) {
      break;
    }
    x.fillText(l, 110, y);
    y += 58;
  }
  x.textAlign = "center";
  x.font = "30px 'EB Garamond'";
  x.fillText(o.folio, W / 2, H - 90);
  return textura(c);
};

/** Folha de rosto: o título no meio da página, o resto em branco (é o céu do pop-up). */
export const paginaTitulo = (semente: string) => {
  const W = 1024;
  const H = 1536;
  const [c, x] = tela(W, H);
  x.fillStyle = PAPEL;
  x.fillRect(0, 0, W, H);
  grao(x, W, H, semente);
  x.strokeStyle = "rgba(60,50,38,0.45)";
  x.lineWidth = 3;
  x.strokeRect(54, 54, W - 108, H - 108);
  x.lineWidth = 1;
  x.strokeRect(68, 68, W - 136, H - 136);
  // só o título corrente no alto: o resto da folha é o céu do pop-up
  x.textAlign = "center";
  x.fillStyle = "#3A3226";
  x.font = "600 26px 'Cormorant Garamond'";
  x.fillText("A D A L B E R T   S T I F T E R   ·   B E R G K R I S T A L L", W / 2, 128);
  return textura(c);
};

/** Página-cenário: aguada de céu (ou de gelo) impressa, que serve de fundo ao pop-up. */
export const paginaCenario = (o: { topo: string; base: string; semente: string; estrelas?: boolean; chao?: boolean }) => {
  const W = 1024;
  const H = 1536;
  const [c, x] = tela(W, H);
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, o.topo);
  g.addColorStop(1, o.base);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  if (o.estrelas) {
    for (let i = 0; i < 140; i++) {
      const s = 1 + random(`${o.semente}s${i}`) * 3;
      x.fillStyle = `rgba(255,250,230,${0.4 + random(`${o.semente}o${i}`) * 0.6})`;
      x.beginPath();
      x.arc(random(`${o.semente}a${i}`) * W, random(`${o.semente}b${i}`) * H * 0.75, s, 0, 7);
      x.fill();
    }
  }
  if (o.chao) {
    // sombras azuladas de neve, em faixas suaves
    for (let i = 0; i < 26; i++) {
      const y = random(`${o.semente}cy${i}`) * H;
      const gx = x.createRadialGradient(random(`${o.semente}cx${i}`) * W, y, 0, random(`${o.semente}cx${i}`) * W, y, 260);
      gx.addColorStop(0, "rgba(120,150,190,0.16)");
      gx.addColorStop(1, "rgba(120,150,190,0)");
      x.fillStyle = gx;
      x.fillRect(0, 0, W, H);
    }
  }
  grao(x, W, H, o.semente, 0.035);
  return textura(c);
};

/** Pinheiro de papel recortado: camadas com neve, contorno e hachura a tinta. */
export const pinheiroPapel = (semente: string) => {
  const W = 360;
  const H = 720;
  const [c, x] = tela(W, H);
  const n = 6;
  x.lineJoin = "round";
  x.fillStyle = "#5A4630";
  x.fillRect(W / 2 - 9, H - 70, 18, 70);
  for (let k = n - 1; k >= 0; k--) {
    const topo = 20 + ((H - 150) * k) / n;
    const base = topo + (H - 150) / n + 70;
    const l = (W / 2 - 14) * (0.26 + (0.74 * (k + 1)) / n);
    const pts: [number, number][] = [[W / 2, topo]];
    const dentes = 5 + k;
    for (let i = 0; i <= dentes; i++) {
      const px = W / 2 + l - (2 * l * i) / dentes;
      pts.push([px, base - (i % 2 ? 18 : 0) - random(`${semente}${k}${i}`) * 10]);
    }
    x.beginPath();
    pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
    x.closePath();
    x.fillStyle = "#2F4A44";
    x.fill();
    x.strokeStyle = TINTA;
    x.lineWidth = 4;
    x.stroke();
    // neve em cima do galho
    x.beginPath();
    x.moveTo(W / 2, topo);
    x.lineTo(W / 2 + l * 0.7, topo + (base - topo) * 0.62);
    x.quadraticCurveTo(W / 2, topo + (base - topo) * 0.42, W / 2 - l * 0.62, topo + (base - topo) * 0.66);
    x.closePath();
    x.fillStyle = "#FBF8EF";
    x.fill();
    // hachura na sombra
    x.strokeStyle = "rgba(20,28,34,0.55)";
    x.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const hx = W / 2 + l * (0.05 + i * 0.09);
      x.beginPath();
      x.moveTo(hx, base - 26);
      x.lineTo(hx - 16, base - 62);
      x.stroke();
    }
  }
  return { tex: textura(c), aspecto: W / H };
};

/** Serra de papel recortado, com neve nos cumes e hachura. */
export const serraPapel = (semente: string, cor: string, neve = "#FBF8EF") => {
  const W = 1400;
  const H = 520;
  const [c, x] = tela(W, H);
  const pts: [number, number][] = [];
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let a = 0;
    for (let k = 1; k <= 4; k++) {
      a += (Math.sin(t * Math.PI * 5 * k * 0.8 + random(`${semente}${k}`) * 20) * 0.5 + 0.5) / k;
    }
    pts.push([t * W, H - H * (0.3 + 0.66 * (a / 2.08)) + (random(`${semente}j${i}`) - 0.5) * 26]);
  }
  const caminho = () => {
    x.beginPath();
    x.moveTo(0, H);
    pts.forEach(([px, py]) => x.lineTo(px, py));
    x.lineTo(W, H);
    x.closePath();
  };
  caminho();
  x.fillStyle = cor;
  x.fill();
  x.save();
  caminho();
  x.clip();
  // neve: faixa junto ao recorte
  x.strokeStyle = neve;
  x.lineWidth = 70;
  x.beginPath();
  pts.forEach(([px, py], i) => (i ? x.lineTo(px, py + 10) : x.moveTo(px, py + 10)));
  x.stroke();
  x.strokeStyle = "rgba(20,28,34,0.4)";
  x.lineWidth = 2;
  for (let i = 0; i < 150; i++) {
    const hx = random(`${semente}h${i}`) * W;
    const hy = 120 + random(`${semente}v${i}`) * (H - 120);
    x.beginPath();
    x.moveTo(hx, hy);
    x.lineTo(hx - 18, hy + 44);
    x.stroke();
  }
  x.restore();
  caminho();
  x.strokeStyle = TINTA;
  x.lineWidth = 5;
  x.stroke();
  return { tex: textura(c), aspecto: W / H };
};

/** Tampo de madeira da mesa. */
export const madeira = () => {
  const W = 1024;
  const [c, x] = tela(W, W);
  x.fillStyle = "#3B2416";
  x.fillRect(0, 0, W, W);
  for (let i = 0; i < 6; i++) {
    const y0 = (i * W) / 6;
    x.fillStyle = `rgba(${70 + random(`m${i}`) * 30},${40 + random(`n${i}`) * 16},22,0.55)`;
    x.fillRect(0, y0, W, W / 6 - 3);
    for (let k = 0; k < 90; k++) {
      x.strokeStyle = `rgba(20,10,4,${0.05 + random(`v${i}${k}`) * 0.16})`;
      x.lineWidth = 1 + random(`w${i}${k}`) * 2;
      const yy = y0 + random(`y${i}${k}`) * (W / 6);
      x.beginPath();
      x.moveTo(0, yy);
      x.bezierCurveTo(W * 0.3, yy + (random(`a${i}${k}`) - 0.5) * 14, W * 0.7, yy + (random(`b${i}${k}`) - 0.5) * 14, W, yy);
      x.stroke();
    }
  }
  const t = textura(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
};

/** Capa de um livro antigo de 1843, com o título gravado a ouro (capa tipográfica, não a de nenhuma edição real). */
export const capaAntiga = () => {
  const W = 800;
  const H = 1200;
  const [c, x] = tela(W, H);
  x.fillStyle = "#5C1F1B";
  x.fillRect(0, 0, W, H);
  grao(x, W, H, "couro", 0.07);
  const ouro = "#D9B36A";
  x.strokeStyle = ouro;
  x.lineWidth = 6;
  x.strokeRect(50, 50, W - 100, H - 100);
  x.lineWidth = 2;
  x.strokeRect(70, 70, W - 140, H - 140);
  x.fillStyle = ouro;
  x.textAlign = "center";
  x.font = "600 44px 'Cormorant Garamond'";
  x.fillText("C H A R L E S   D I C K E N S", W / 2, 300);
  x.font = "italic 700 150px 'Cormorant Garamond'";
  x.fillText("Um Conto", W / 2, 540);
  x.fillText("de Natal", W / 2, 700);
  x.fillRect(W / 2 - 90, 780, 180, 4);
  x.font = "600 50px 'Cormorant Garamond'";
  x.fillText("L O N D R E S", W / 2, 920);
  x.font = "700 84px 'Cormorant Garamond'";
  x.fillText("1843", W / 2, 1030);
  return textura(c);
};
