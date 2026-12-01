#!/usr/bin/env python3
"""Tira das capas de O Duplo e de O Peregrino o símbolo de cada livro, como máscara (alfa) para pintar de dourado.

Esses dois livros não têm gravuras no miolo; o símbolo vem da arte da própria capa:
a assinatura dupla de Golyádkin (01) e o cavaleiro (02). Saída em public/ilustracoes/mascaras/.
"""
import pathlib
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

raiz = pathlib.Path(__file__).resolve().parent.parent
capas = raiz.parent / "capas"
saida = raiz / "public" / "ilustracoes" / "mascaras"

def mascara(arquivo, caixa, claro, escuro, nome, esfuma=0.0, margem=0.02):
    cinza = ImageOps.grayscale(Image.open(capas / arquivo).crop(caixa))
    # alfa pela tinta: `escuro` ou menos = opaco; `claro` ou mais = transparente
    alfa = cinza.point(lambda v: int(max(0, min(1, (claro - v) / (claro - escuro))) * 255))
    if esfuma:
        w, h = alfa.size
        borda = Image.new("L", (w, h), 0)
        ImageDraw.Draw(borda).ellipse([w * margem, h * margem, w * (1 - margem), h * (1 - margem)], fill=255)
        alfa = ImageChops.multiply(alfa, borda.filter(ImageFilter.GaussianBlur(min(w, h) * esfuma)))
    caixa2 = alfa.point(lambda v: 255 if v > 24 else 0).getbbox()
    out = Image.new("RGBA", alfa.size, (255, 255, 255, 0))
    out.putalpha(alfa)
    out.crop(caixa2).save(saida / f"{nome}.webp", quality=92, method=6)
    print(nome, out.crop(caixa2).size)

# 01: as duas assinaturas iguais, uma sobre a outra
mascara("01-o-duplo.jpg", (410, 1396, 1405, 1800), claro=150, escuro=70, nome="Capa_01_assinaturas")
# 02: o cavaleiro e o cavalo, com parte das chamas (a borda esfuma para não cortar o desenho)
mascara("02-o-peregrino-encantado.jpg", (380, 1150, 1540, 2310), claro=205, escuro=95, nome="Capa_02_cavaleiro", esfuma=0.1, margem=0.13)
