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

/** Capa de um livro antigo, com o título gravado a ouro (capa tipográfica, não a de nenhuma edição real). */
export const capaAntiga = (o: { autor: string; titulo: string[]; local: string; ano: string; cor: string } = { autor: "Charles Dickens", titulo: ["Um Conto", "de Natal"], local: "Londres", ano: "1843", cor: "#5C1F1B" }) => {
  const W = 800;
  const H = 1200;
  const [c, x] = tela(W, H);
  x.fillStyle = o.cor;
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
  x.fillText(o.autor.toUpperCase().split("").join(" "), W / 2, 300);
  const tam = Math.max(...o.titulo.map((l) => l.length)) > 9 ? 124 : 150;
  x.font = `italic 700 ${tam}px 'Cormorant Garamond'`;
  o.titulo.forEach((l, i) => x.fillText(l, W / 2, 540 + i * (tam + 12)));
  x.fillRect(W / 2 - 90, 780, 180, 4);
  x.font = "600 50px 'Cormorant Garamond'";
  x.fillText(o.local.toUpperCase().split("").join(" "), W / 2, 920);
  x.font = "700 84px 'Cormorant Garamond'";
  x.fillText(o.ano, W / 2, 1030);
  return textura(c);
};

/** Silhueta de papel preto: um funcionário de cartola, sobretudo e bengala (recorte à moda do século XIX). */
export const funcionarioPapel = (cor = "#15181D") => {
  const W = 320;
  const H = 720;
  const [c, x] = tela(W, H);
  x.fillStyle = cor;
  x.strokeStyle = cor;
  // cartola
  x.fillRect(118, 40, 74, 96);
  x.beginPath();
  x.ellipse(155, 138, 62, 9, 0, 0, 7);
  x.fill();
  // cabeça e pescoço
  x.beginPath();
  x.ellipse(155, 180, 34, 40, 0, 0, 7);
  x.fill();
  x.fillRect(138, 208, 34, 34);
  // sobretudo
  x.beginPath();
  x.moveTo(96, 250);
  x.quadraticCurveTo(155, 222, 214, 250);
  x.quadraticCurveTo(236, 262, 238, 300);
  x.lineTo(252, 540);
  x.lineTo(60, 540);
  x.lineTo(72, 300);
  x.quadraticCurveTo(74, 262, 96, 250);
  x.fill();
  // braços
  x.lineCap = "round";
  x.lineWidth = 30;
  x.beginPath();
  x.moveTo(84, 276);
  x.lineTo(70, 430);
  x.moveTo(228, 276);
  x.lineTo(246, 420);
  x.stroke();
  // pernas e sapatos
  x.fillRect(104, 536, 40, 150);
  x.fillRect(168, 536, 40, 150);
  x.beginPath();
  x.ellipse(116, 690, 34, 13, 0, 0, 7);
  x.ellipse(196, 690, 34, 13, 0, 0, 7);
  x.fill();
  // bengala
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(250, 418);
  x.lineTo(270, 700);
  x.stroke();
  // detalhes riscados no papel: gola, botões, aba
  x.strokeStyle = "rgba(242,234,216,0.75)";
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(132, 244);
  x.lineTo(155, 330);
  x.lineTo(178, 244);
  x.moveTo(155, 330);
  x.lineTo(155, 538);
  x.moveTo(120, 100);
  x.lineTo(190, 100);
  x.stroke();
  x.fillStyle = "rgba(242,234,216,0.8)";
  [360, 410, 460].forEach((y) => {
    x.beginPath();
    x.arc(170, y, 5, 0, 7);
    x.fill();
  });
  return { tex: textura(c), aspecto: W / H };
};

/** Casario de Petersburgo em papel recortado: fachadas, janelas em arco, uma cúpula e uma agulha. */
export const cidadePapel = (semente: string, cor: string, acesas = 0.3) => {
  const W = 1400;
  const H = 640;
  const [c, x] = tela(W, H);
  let px = 0;
  let i = 0;
  x.lineJoin = "round";
  while (px < W) {
    const w = 150 + random(`${semente}w${i}`) * 150;
    const h = 250 + random(`${semente}h${i}`) * 200;
    const y = H - h;
    x.fillStyle = cor;
    x.strokeStyle = TINTA;
    x.lineWidth = 4;
    x.fillRect(px, y, w, h);
    x.strokeRect(px, y, w, h);
    const tipo = random(`${semente}t${i}`);
    if (tipo > 0.82) {
      // agulha
      x.beginPath();
      x.moveTo(px + w / 2 - 22, y);
      x.lineTo(px + w / 2, y - 210);
      x.lineTo(px + w / 2 + 22, y);
      x.closePath();
      x.fill();
      x.stroke();
    } else if (tipo > 0.64) {
      // cúpula
      x.beginPath();
      x.arc(px + w / 2, y, w * 0.3, Math.PI, 0);
      x.closePath();
      x.fill();
      x.stroke();
      x.fillRect(px + w / 2 - 4, y - w * 0.3 - 40, 8, 40);
    } else {
      // frontão
      x.beginPath();
      x.moveTo(px - 4, y);
      x.lineTo(px + w / 2, y - 36);
      x.lineTo(px + w + 4, y);
      x.closePath();
      x.fill();
      x.stroke();
    }
    x.fillStyle = "rgba(20,28,34,0.25)";
    x.fillRect(px, y + 14, w, 5);
    const colunas = Math.floor(w / 46);
    const andares = Math.floor(h / 82);
    for (let a = 0; a < andares; a++) {
      for (let b = 0; b < colunas; b++) {
        const jx = px + 18 + b * ((w - 36) / colunas);
        const jy = y + 34 + a * 82;
        const acesa = random(`${semente}j${i}-${a}-${b}`) < acesas;
        x.fillStyle = acesa ? "#F6C56A" : "rgba(20,28,34,0.55)";
        x.beginPath();
        x.moveTo(jx, jy + 44);
        x.lineTo(jx, jy + 12);
        x.arc(jx + 11, jy + 12, 11, Math.PI, 0);
        x.lineTo(jx + 22, jy + 44);
        x.closePath();
        x.fill();
      }
    }
    px += w;
    i++;
  }
  return { tex: textura(c), aspecto: W / H };
};

/** Etiqueta de papel com um nome escrito. */
export const etiquetaPapel = (nome: string) => {
  const W = 420;
  const H = 110;
  const [c, x] = tela(W, H);
  x.fillStyle = PAPEL;
  x.fillRect(0, 0, W, H);
  x.strokeStyle = TINTA;
  x.lineWidth = 4;
  x.strokeRect(3, 3, W - 6, H - 6);
  x.fillStyle = TINTA;
  x.textAlign = "center";
  x.font = "italic 600 62px 'Cormorant Garamond'";
  x.fillText(nome, W / 2, 76);
  return { tex: textura(c), aspecto: W / H };
};

export type PalavraLida = { t: string; estado: "lida" | "agora" | "depois" };

/**
 * Página em que o texto vai sendo impresso enquanto é lido: palavras ditas a
 * tinta, a palavra do momento em carmim, as próximas quase invisíveis.
 * Devolve a textura e a função que redesenha a página a cada quadro.
 */
export const paginaLeitura = (cabeca: string, semente: string) => {
  const W = 1024;
  const H = 1536;
  const [c, x] = tela(W, H);
  const [fundo, xf] = tela(W, H);
  xf.fillStyle = PAPEL;
  xf.fillRect(0, 0, W, H);
  grao(xf, W, H, semente);
  xf.strokeStyle = "rgba(60,50,38,0.4)";
  xf.lineWidth = 3;
  xf.strokeRect(54, 54, W - 108, H - 108);
  xf.lineWidth = 1;
  xf.strokeRect(68, 68, W - 136, H - 136);
  xf.textAlign = "center";
  xf.fillStyle = "#3A3226";
  xf.font = "600 28px 'Cormorant Garamond'";
  xf.fillText(cabeca.toUpperCase().split("").join("  "), W / 2, 136);
  const tex = textura(c);
  const desenhar = (palavras: PalavraLida[], alfa: number, grande = false) => {
    x.globalAlpha = 1;
    x.drawImage(fundo, 0, 0);
    if (!palavras.length || alfa <= 0) {
      tex.needsUpdate = true;
      return;
    }
    const n = palavras.length;
    // `grande`: a frase do gancho, que também é a capa do vídeo
    const tam = grande ? (n <= 10 ? 132 : n <= 17 ? 104 : n <= 22 ? 98 : 88) : n <= 9 ? 120 : n <= 14 ? 104 : n <= 21 ? 88 : n <= 25 ? 76 : 66;
    x.font = `500 ${tam}px 'EB Garamond'`;
    x.textAlign = "left";
    const larg = W - 210;
    const espaco = x.measureText(" ").width;
    let px = 105;
    let py = 300;
    for (const p of palavras) {
      const w = x.measureText(p.t).width;
      if (px + w > 105 + larg && px > 105) {
        px = 105;
        py += tam * 1.22;
      }
      x.globalAlpha = alfa * (p.estado === "depois" ? 0.13 : 1);
      x.fillStyle = p.estado === "agora" ? "#9C2B1F" : TINTA;
      x.fillText(p.t, px, py);
      px += w + espaco;
    }
    x.globalAlpha = 1;
    tex.needsUpdate = true;
  };
  return { tex, desenhar };
};

/** Página do livro com uma gravura impressa (só o traço, a tinta) e o número da página. */
export const paginaGravura = (traco: HTMLImageElement, folio: string, semente: string) => {
  const W = 1024;
  const H = 1536;
  const [c, x] = tela(W, H);
  x.fillStyle = PAPEL;
  x.fillRect(0, 0, W, H);
  grao(x, W, H, semente);
  const a = traco.naturalWidth / traco.naturalHeight;
  const lw = Math.min(W - 150, (H - 420) * a);
  const lh = lw / a;
  x.drawImage(tingir(traco, TINTA, Math.round(lw), Math.round(lh)), (W - lw) / 2, (H - lh) / 2 - 30);
  x.textAlign = "center";
  x.fillStyle = "#3A3226";
  x.font = "34px 'EB Garamond'";
  x.fillText(folio, W / 2, H - 80);
  return textura(c);
};

// ---------------------------------------------------------------- teatrinho do mar (O Peregrino Encantado)

/** Uma fileira de ondas de papel recortado, com espuma e hachura. */
export const ondaPapel = (semente: string, cor: string) => {
  const W = 1800;
  const H = 240;
  const [c, x] = tela(W, H);
  const topo = (px: number) => 70 + Math.sin(px / 62 + random(`${semente}a`) * 6) * 26 + Math.sin(px / 23 + random(`${semente}b`) * 6) * 9;
  const caminho = () => {
    x.beginPath();
    x.moveTo(0, H);
    for (let px = 0; px <= W; px += 6) {
      x.lineTo(px, topo(px));
    }
    x.lineTo(W, H);
    x.closePath();
  };
  caminho();
  x.fillStyle = cor;
  x.fill();
  x.save();
  caminho();
  x.clip();
  x.strokeStyle = "rgba(245,248,252,0.9)";
  x.lineWidth = 16;
  x.beginPath();
  for (let px = 0; px <= W; px += 6) {
    x.lineTo(px, topo(px) + 6);
  }
  x.stroke();
  x.strokeStyle = "rgba(10,20,40,0.35)";
  x.lineWidth = 2;
  for (let i = 0; i < 160; i++) {
    const hx = random(`${semente}h${i}`) * W;
    const hy = 110 + random(`${semente}v${i}`) * 110;
    x.beginPath();
    x.moveTo(hx, hy);
    x.quadraticCurveTo(hx + 22, hy - 10, hx + 44, hy);
    x.stroke();
  }
  x.restore();
  return { tex: textura(c), aspecto: W / H };
};

/** Barco a vela de papel, com lanterna na popa. */
export const barcoPapel = () => {
  const W = 700;
  const H = 640;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.strokeStyle = TINTA;
  x.lineWidth = 5;
  // mastros
  x.fillStyle = "#3A2A1C";
  x.fillRect(338, 60, 12, 440);
  x.fillRect(180, 170, 9, 330);
  // velas
  const vela = (p: [number, number][]) => {
    x.beginPath();
    p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.closePath();
    x.fillStyle = PAPEL;
    x.fill();
    x.stroke();
  };
  vela([[356, 80], [560, 430], [356, 440]]);
  vela([[332, 110], [332, 440], [210, 440]]);
  vela([[176, 190], [176, 440], [70, 440]]);
  // bandeirola
  x.fillStyle = "#9C2B1F";
  x.beginPath();
  x.moveTo(350, 60);
  x.lineTo(420, 78);
  x.lineTo(350, 96);
  x.closePath();
  x.fill();
  // casco
  x.beginPath();
  x.moveTo(30, 470);
  x.lineTo(670, 470);
  x.quadraticCurveTo(630, 610, 520, 620);
  x.lineTo(150, 620);
  x.quadraticCurveTo(60, 600, 30, 470);
  x.closePath();
  x.fillStyle = "#2A1C12";
  x.fill();
  x.stroke();
  x.strokeStyle = "rgba(242,234,216,0.6)";
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(60, 520);
  x.lineTo(646, 520);
  x.stroke();
  // lanterna
  x.fillStyle = "#FFC56E";
  x.beginPath();
  x.arc(600, 440, 16, 0, 7);
  x.fill();
  return { tex: textura(c), aspecto: W / H };
};

/** Ilha de papel: rochedo com pinheiros e, se pedido, as cúpulas de um mosteiro. */
export const ilhaPapel = (semente: string, mosteiro: boolean) => {
  const W = 900;
  const H = 520;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.fillStyle = "#3D4C63";
  x.strokeStyle = TINTA;
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(0, H);
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    x.lineTo(t * W, H - Math.sin(t * Math.PI) * (210 + random(`${semente}${i}`) * 50));
  }
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  x.stroke();
  for (let i = 0; i < 9; i++) {
    const px = 90 + i * 90 + random(`${semente}p${i}`) * 30;
    if (mosteiro && px > 330 && px < 600) {
      continue;
    }
    const base = H - Math.sin((px / W) * Math.PI) * 215;
    x.fillStyle = "#22303F";
    x.beginPath();
    x.moveTo(px, base - 110);
    x.lineTo(px + 26, base + 10);
    x.lineTo(px - 26, base + 10);
    x.closePath();
    x.fill();
  }
  if (mosteiro) {
    x.fillStyle = PAPEL;
    x.fillRect(360, 170, 200, 130);
    x.strokeRect(360, 170, 200, 130);
    [400, 460, 520].forEach((px, i) => {
      const y = i === 1 ? 90 : 130;
      x.fillStyle = PAPEL;
      x.fillRect(px - 16, y + 30, 32, 170 - y - 30 + 6);
      x.strokeRect(px - 16, y + 30, 32, 170 - y - 30 + 6);
      x.fillStyle = "#C9A24F";
      x.beginPath();
      x.moveTo(px, y - 34);
      x.bezierCurveTo(px + 44, y - 4, px + 30, y + 30, px, y + 34);
      x.bezierCurveTo(px - 30, y + 30, px - 44, y - 4, px, y - 34);
      x.fill();
      x.stroke();
      x.fillRect(px - 2, y - 60, 4, 28);
      x.fillRect(px - 10, y - 52, 20, 4);
    });
  }
  return { tex: textura(c), aspecto: W / H };
};

/** O gigante de hábito de monge e bigode de hussardo, em papel preto. */
export const mongePapel = (cor = "#14161B", risco = "rgba(233,223,200,0.9)") => {
  const W = 420;
  const H = 900;
  const [c, x] = tela(W, H);
  x.fillStyle = cor;
  // gorro alto de monge e véu
  x.fillRect(150, 30, 120, 130);
  x.beginPath();
  x.moveTo(140, 150);
  x.lineTo(280, 150);
  x.lineTo(320, 330);
  x.lineTo(100, 330);
  x.closePath();
  x.fill();
  // hábito: ombros largos, até o chão
  x.fillStyle = cor;
  x.beginPath();
  x.moveTo(60, 330);
  x.quadraticCurveTo(210, 270, 360, 330);
  x.lineTo(400, 880);
  x.lineTo(20, 880);
  x.closePath();
  x.fill();
  // bigode de hussardo, sobrancelhas, olhos
  x.strokeStyle = risco;
  x.lineCap = "round";
  x.lineWidth = 12;
  x.beginPath();
  x.moveTo(210, 238);
  x.quadraticCurveTo(170, 232, 138, 262);
  x.moveTo(210, 238);
  x.quadraticCurveTo(250, 232, 282, 262);
  x.stroke();
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(178, 196);
  x.lineTo(200, 200);
  x.moveTo(220, 200);
  x.lineTo(242, 196);
  x.stroke();
  // cinto e dobras do hábito
  x.strokeStyle = risco;
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(84, 520);
  x.lineTo(336, 520);
  x.moveTo(170, 540);
  x.lineTo(150, 870);
  x.moveTo(250, 540);
  x.lineTo(270, 870);
  x.stroke();
  return { tex: textura(c), aspecto: W / H };
};

/** Faixa de papel com um título (o primeiro nome do livro). */
export const faixaPapel = (linha1: string, linha2: string) => {
  const W = 1100;
  const H = 420;
  const [c, x] = tela(W, H);
  x.fillStyle = PAPEL;
  x.fillRect(0, 0, W, H);
  grao(x, W, H, "faixa");
  x.strokeStyle = TINTA;
  x.lineWidth = 6;
  x.strokeRect(14, 14, W - 28, H - 28);
  x.lineWidth = 2;
  x.strokeRect(30, 30, W - 60, H - 60);
  x.textAlign = "center";
  x.fillStyle = TINTA;
  x.font = "italic 700 150px 'Cormorant Garamond'";
  x.fillText(linha1, W / 2, 190);
  x.font = "600 86px 'Cormorant Garamond'";
  x.fillStyle = "#7A4E1C";
  x.fillText(linha2, W / 2, 330);
  return { tex: textura(c), aspecto: W / H };
};

// ---------------------------------------------------------------- peças dos Começos sem gravura (O Duplo, O Peregrino)

/** Cama de papel, vista de lado: cabeceira, travesseiro e a colcha com o volume de quem dorme. */
export const camaPapel = () => {
  const W = 1100;
  const H = 520;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.strokeStyle = TINTA;
  x.lineWidth = 6;
  // cabeceira e pé da cama
  x.fillStyle = "#5A3D26";
  x.fillRect(40, 60, 46, 440);
  x.strokeRect(40, 60, 46, 440);
  x.fillRect(1010, 230, 40, 270);
  x.strokeRect(1010, 230, 40, 270);
  x.beginPath();
  x.arc(63, 60, 30, 0, 7);
  x.fill();
  x.stroke();
  // estrado
  x.fillRect(86, 400, 924, 44);
  x.strokeRect(86, 400, 924, 44);
  // travesseiro
  x.fillStyle = "#FBF6E7";
  x.beginPath();
  x.ellipse(200, 300, 120, 56, -0.12, 0, 7);
  x.fill();
  x.stroke();
  // colcha: sobe sobre os joelhos e cai até o pé da cama
  x.fillStyle = "#7C8AA6";
  x.beginPath();
  x.moveTo(250, 400);
  x.quadraticCurveTo(300, 250, 470, 255);
  x.quadraticCurveTo(640, 190, 760, 280);
  x.quadraticCurveTo(900, 300, 1010, 330);
  x.lineTo(1010, 400);
  x.closePath();
  x.fill();
  x.stroke();
  x.strokeStyle = "rgba(20,28,34,0.4)";
  x.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    x.beginPath();
    x.moveTo(330 + i * 76, 300 + Math.sin(i) * 20);
    x.quadraticCurveTo(350 + i * 76, 350, 340 + i * 76, 396);
    x.stroke();
  }
  return { tex: textura(c), aspecto: W / H };
};

/** Um homem de camisola e touca de dormir, sentado na cama (busto). `cor` troca o papel: claro para ele, escuro para o outro. */
export const dorminhocoPapel = (corPapel = "#F6EFDD", corTraco = TINTA) => {
  const W = 420;
  const H = 520;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.strokeStyle = corTraco;
  x.lineWidth = 6;
  x.fillStyle = corPapel;
  // ombros e camisola
  x.beginPath();
  x.moveTo(40, 520);
  x.quadraticCurveTo(50, 330, 210, 310);
  x.quadraticCurveTo(370, 330, 380, 520);
  x.closePath();
  x.fill();
  x.stroke();
  // pescoço e cabeça
  x.fillRect(182, 262, 56, 60);
  x.beginPath();
  x.ellipse(210, 200, 78, 92, 0, 0, 7);
  x.fill();
  x.stroke();
  // touca de dormir, com a ponta caída e o pompom
  x.beginPath();
  x.moveTo(126, 180);
  x.quadraticCurveTo(150, 60, 250, 70);
  x.quadraticCurveTo(360, 80, 372, 200);
  x.quadraticCurveTo(330, 150, 296, 168);
  x.quadraticCurveTo(210, 120, 126, 180);
  x.closePath();
  x.fill();
  x.stroke();
  x.beginPath();
  x.arc(372, 214, 18, 0, 7);
  x.fill();
  x.stroke();
  // rosto: olhos bem abertos, sobrancelhas, boca miúda, gola
  x.fillStyle = corTraco;
  x.beginPath();
  x.arc(180, 205, 9, 0, 7);
  x.arc(240, 205, 9, 0, 7);
  x.fill();
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(160, 178);
  x.lineTo(198, 172);
  x.moveTo(222, 172);
  x.lineTo(260, 178);
  x.moveTo(196, 252);
  x.lineTo(224, 252);
  x.moveTo(170, 330);
  x.lineTo(210, 380);
  x.lineTo(250, 330);
  x.stroke();
  return { tex: textura(c), aspecto: W / H };
};

/** Janela alta de Petersburgo, com a manhã cinzenta lá fora e as cortinas abertas. */
export const janelaPapel = () => {
  const W = 520;
  const H = 820;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#9AA6B8");
  g.addColorStop(1, "#C9CCD0");
  x.fillStyle = g;
  x.fillRect(60, 40, 400, 720);
  // telhados e uma agulha ao longe
  x.fillStyle = "#6F7A8C";
  x.fillRect(60, 560, 400, 200);
  x.beginPath();
  x.moveTo(300, 560);
  x.lineTo(318, 380);
  x.lineTo(336, 560);
  x.closePath();
  x.fill();
  x.strokeStyle = "#3A2A1C";
  x.lineWidth = 16;
  x.strokeRect(60, 40, 400, 720);
  x.lineWidth = 9;
  x.beginPath();
  x.moveTo(260, 40);
  x.lineTo(260, 760);
  x.moveTo(60, 290);
  x.lineTo(460, 290);
  x.moveTo(60, 530);
  x.lineTo(460, 530);
  x.stroke();
  // cortinas
  x.fillStyle = "#8C3A32";
  x.strokeStyle = TINTA;
  x.lineWidth = 5;
  const cortina = (x0: number, dir: number) => {
    x.beginPath();
    x.moveTo(x0, 10);
    x.lineTo(x0 + dir * 150, 10);
    x.quadraticCurveTo(x0 + dir * 120, 420, x0 + dir * 30, 800);
    x.lineTo(x0, 800);
    x.closePath();
    x.fill();
    x.stroke();
  };
  cortina(10, 1);
  cortina(510, -1);
  x.fillStyle = "#5A3D26";
  x.fillRect(0, 0, W, 22);
  return { tex: textura(c), aspecto: W / H };
};

/** Relógio de parede marcando quase oito horas (o pêndulo é uma peça à parte, que balança). */
export const relogioPapel = () => {
  const W = 360;
  const H = 520;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.strokeStyle = TINTA;
  x.lineWidth = 6;
  x.fillStyle = "#5A3D26";
  x.beginPath();
  x.moveTo(60, 120);
  x.lineTo(180, 20);
  x.lineTo(300, 120);
  x.lineTo(300, 500);
  x.lineTo(60, 500);
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = "#FBF6E7";
  x.beginPath();
  x.arc(180, 200, 96, 0, 7);
  x.fill();
  x.stroke();
  x.fillStyle = TINTA;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    x.beginPath();
    x.arc(180 + Math.sin(a) * 78, 200 - Math.cos(a) * 78, i % 3 ? 4 : 7, 0, 7);
    x.fill();
  }
  // ponteiros: 7h56
  const ponteiro = (ang: number, comp: number, larg: number) => {
    x.lineWidth = larg;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(180, 200);
    x.lineTo(180 + Math.sin(ang) * comp, 200 - Math.cos(ang) * comp);
    x.stroke();
  };
  ponteiro(((7 + 56 / 60) / 12) * Math.PI * 2, 46, 9);
  ponteiro((56 / 60) * Math.PI * 2, 70, 6);
  x.fillStyle = "#2A1C12";
  x.fillRect(110, 330, 140, 150);
  return { tex: textura(c), aspecto: W / H };
};

/** Povoado russo de papel: isbás de toras e uma igrejinha de madeira. */
export const povoadoPapel = () => {
  const W = 1300;
  const H = 560;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.strokeStyle = TINTA;
  x.lineWidth = 5;
  const isba = (x0: number, w: number, h: number) => {
    const y = H - h;
    x.fillStyle = "#8A6A45";
    x.fillRect(x0, y, w, h);
    x.strokeRect(x0, y, w, h);
    x.strokeStyle = "rgba(20,28,34,0.45)";
    x.lineWidth = 3;
    for (let ly = y + 22; ly < H; ly += 22) {
      x.beginPath();
      x.moveTo(x0, ly);
      x.lineTo(x0 + w, ly);
      x.stroke();
    }
    x.strokeStyle = TINTA;
    x.lineWidth = 5;
    x.fillStyle = "#4A3A2A";
    x.beginPath();
    x.moveTo(x0 - 18, y);
    x.lineTo(x0 + w / 2, y - h * 0.55);
    x.lineTo(x0 + w + 18, y);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = "#2A1C12";
    x.fillRect(x0 + w * 0.36, y + h * 0.35, w * 0.26, h * 0.34);
  };
  isba(40, 230, 170);
  isba(330, 190, 150);
  isba(880, 220, 165);
  isba(1110, 170, 140);
  // igrejinha de madeira: corpo, telhado em tenda, cúpula e cruz
  x.fillStyle = "#9A7A52";
  x.fillRect(590, H - 250, 200, 250);
  x.strokeRect(590, H - 250, 200, 250);
  x.fillStyle = "#4A3A2A";
  x.beginPath();
  x.moveTo(570, H - 250);
  x.lineTo(690, H - 430);
  x.lineTo(810, H - 250);
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = "#C9A24F";
  x.beginPath();
  x.moveTo(690, H - 500);
  x.bezierCurveTo(736, H - 470, 720, H - 432, 690, H - 428);
  x.bezierCurveTo(660, H - 432, 644, H - 470, 690, H - 500);
  x.fill();
  x.stroke();
  x.fillStyle = TINTA;
  x.fillRect(687, H - 540, 6, 42);
  x.fillRect(676, H - 528, 28, 6);
  return { tex: textura(c), aspecto: W / H };
};

/** Cavalinho de papel, de perfil. */
export const cavaloPapel = (cor = "#6B4A2E") => {
  const W = 520;
  const H = 420;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.lineCap = "round";
  x.strokeStyle = TINTA;
  x.fillStyle = cor;
  x.lineWidth = 5;
  // pernas
  [[150, 250, 138, 400], [200, 255, 206, 400], [340, 255, 330, 400], [384, 250, 396, 400]].forEach(([a, b, d, e]) => {
    x.beginPath();
    x.moveTo(a - 13, b);
    x.lineTo(d - 9, e);
    x.lineTo(d + 9, e);
    x.lineTo(a + 13, b);
    x.closePath();
    x.fill();
    x.stroke();
  });
  // corpo, pescoço e cabeça
  x.beginPath();
  x.ellipse(270, 220, 150, 68, 0, 0, 7);
  x.fill();
  x.stroke();
  x.beginPath();
  x.moveTo(350, 190);
  x.quadraticCurveTo(400, 110, 420, 70);
  x.lineTo(470, 60);
  x.quadraticCurveTo(505, 100, 492, 138);
  x.lineTo(456, 142);
  x.quadraticCurveTo(440, 200, 410, 250);
  x.closePath();
  x.fill();
  x.stroke();
  // orelha, crina, rabo, olho
  x.beginPath();
  x.moveTo(424, 68);
  x.lineTo(430, 34);
  x.lineTo(446, 64);
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = "#2A1C12";
  x.beginPath();
  x.moveTo(416, 76);
  x.quadraticCurveTo(360, 110, 346, 196);
  x.quadraticCurveTo(386, 150, 432, 96);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(124, 196);
  x.quadraticCurveTo(50, 220, 60, 350);
  x.quadraticCurveTo(96, 280, 132, 236);
  x.closePath();
  x.fill();
  x.beginPath();
  x.arc(466, 92, 5, 0, 7);
  x.fill();
  return { tex: textura(c), aspecto: W / H };
};

/** Um menino dormindo num monte de palha (só a cabeça e o ombro de fora). */
export const meninoNaPalhaPapel = () => {
  const W = 900;
  const H = 420;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.strokeStyle = TINTA;
  x.lineWidth = 6;
  x.fillStyle = "#C9A24F";
  x.beginPath();
  x.moveTo(20, H);
  x.quadraticCurveTo(120, 150, 430, 120);
  x.quadraticCurveTo(760, 140, 880, H);
  x.closePath();
  x.fill();
  x.stroke();
  x.strokeStyle = "rgba(60,40,10,0.5)";
  x.lineWidth = 3;
  for (let i = 0; i < 70; i++) {
    const px = 80 + random(`pl${i}`) * 740;
    const py = 190 + random(`pm${i}`) * 200;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + (random(`pn${i}`) - 0.5) * 70, py - 34);
    x.stroke();
  }
  // o menino: cabeça de lado, cabelo, ombro sob a manta
  x.strokeStyle = TINTA;
  x.lineWidth = 6;
  x.fillStyle = "#6F6455";
  x.beginPath();
  x.moveTo(330, 250);
  x.quadraticCurveTo(470, 150, 640, 250);
  x.quadraticCurveTo(660, 300, 640, 330);
  x.lineTo(330, 330);
  x.closePath();
  x.fill();
  x.stroke();
  x.fillStyle = "#F1E2C8";
  x.beginPath();
  x.ellipse(290, 250, 58, 50, -0.2, 0, 7);
  x.fill();
  x.stroke();
  x.fillStyle = "#3A2A1C";
  x.beginPath();
  x.moveTo(236, 236);
  x.quadraticCurveTo(270, 180, 340, 214);
  x.quadraticCurveTo(290, 214, 262, 250);
  x.closePath();
  x.fill();
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(282, 256);
  x.quadraticCurveTo(294, 262, 306, 256);
  x.stroke();
  return { tex: textura(c), aspecto: W / H };
};

/** O monge morto, em visão: um vulto pálido de capuz, sem rosto, com a barra do hábito se desfazendo. */
export const vultoMongePapel = () => {
  const W = 460;
  const H = 900;
  const [c, x] = tela(W, H);
  x.lineJoin = "round";
  x.lineCap = "round";
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#EEF3FA");
  g.addColorStop(0.7, "#C9D6E8");
  g.addColorStop(1, "#9FB2CE");
  x.fillStyle = g;
  x.strokeStyle = "rgba(40,60,100,0.8)";
  x.lineWidth = 6;
  // capuz pontudo, ombros caídos, hábito que abre até o chão e termina em farrapos
  x.beginPath();
  x.moveTo(236, 24);
  x.bezierCurveTo(150, 60, 130, 190, 128, 270);
  x.bezierCurveTo(70, 300, 60, 420, 40, 800);
  for (let i = 0; i < 6; i++) {
    const x0 = 40 + i * 64;
    x.quadraticCurveTo(x0 + 16, 900, x0 + 32, 820 + (i % 2) * 30);
    x.quadraticCurveTo(x0 + 48, 780, x0 + 64, 800);
  }
  x.bezierCurveTo(400, 420, 392, 300, 334, 270);
  x.bezierCurveTo(332, 180, 310, 70, 236, 24);
  x.closePath();
  x.fill();
  x.stroke();
  // a abertura do capuz: escura, vazia
  x.fillStyle = "#1B2740";
  x.beginPath();
  x.ellipse(230, 190, 56, 78, 0, 0, 7);
  x.fill();
  x.stroke();
  // mangas cruzadas e o cordão
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(110, 360);
  x.quadraticCurveTo(170, 520, 280, 500);
  x.moveTo(350, 360);
  x.quadraticCurveTo(300, 520, 180, 500);
  x.moveTo(96, 560);
  x.quadraticCurveTo(230, 590, 372, 560);
  x.moveTo(250, 578);
  x.lineTo(262, 700);
  x.stroke();
  x.strokeStyle = "rgba(40,60,100,0.35)";
  x.lineWidth = 3;
  [150, 230, 310].forEach((px) => {
    x.beginPath();
    x.moveTo(px, 610);
    x.quadraticCurveTo(px - 14, 720, px - 6, 800);
    x.stroke();
  });
  return { tex: textura(c), aspecto: W / H };
};
