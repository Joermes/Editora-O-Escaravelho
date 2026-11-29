"""Mede a dinâmica de um vídeo renderizado e compara com as metas do documentário literário do selo.

Origem: adaptado de scripts/medir_ritmo.py do repositório Joermes/V-deos (régua do "speedrun"),
trazido em 29/11/2026. As medições são as mesmas; as metas foram recalibradas para Reels de
20 a 45 s em estilo documentário sério (mais calmo que o speedrun, mas sem imagem parada).

Uso:  python3 scripts/medir_ritmo.py out/<arquivo>.mp4 [linha_do_tempo.json]
      (dá para medir um rascunho em baixa resolução: os números não dependem do tamanho)

Métricas:
  quebras/min  mudanças fortes de imagem por minuto (ffmpeg scene > 0,22: corte, troca de luz/tom/escala).
               Fade, máscara lenta e troca dentro do mesmo cenário escuro NÃO contam.
  plano_med    duração mediana entre duas quebras (s)
  plano_max    maior trecho sem quebra (s)
  movimento    diferença média entre quadros (a 6 qps, 90×160, cinza): quanto a imagem mexe
  parado       fração do tempo com a imagem quase parada
  pal/s, 1a_fala, buraco_max  só com linha do tempo de narração (quando houver voz)
"""
import json, re, subprocess, sys
import numpy as np

# Metas do documentário literário (Reels 20–45 s). Referência entre parênteses: speedrun do V-deos.
METAS = {
    "quebras/min": (">=", 10, 27.0),
    "plano_med": ("<=", 4.5, 1.8),
    "plano_max": ("<=", 8.0, 10.8),
    "movimento": (">=", 5.0, 15.7),
    "parado": ("<=", 0.15, 0.07),
    "1a_fala": ("<=", 1.5, 1.5),
    "buraco_max": ("<=", 3.0, 1.8),
}


def medir(mp4: str, linha: str | None = None) -> dict:
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", mp4, "-vf", "scale=180:-1,select=gt(scene\\,0.22),showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True)
    cortes = [float(x) for x in re.findall(r"pts_time:([\d.]+)", r.stderr)]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4], capture_output=True, text=True).stdout)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "fps=6,scale=90:160,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    q = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(np.float32)
    mov = np.abs(np.diff(q, axis=0)).mean(axis=(1, 2))
    planos = np.diff([0.0] + cortes + [dur])
    m = {
        "duracao": round(dur, 1),
        "quebras/min": round(len(cortes) / dur * 60, 1),
        "plano_med": round(float(np.median(planos)), 2),
        "plano_max": round(float(planos.max()), 1),
        "movimento": round(float(mov.mean()), 2),
        "parado": round(float((mov < 1.0).mean()), 2),
    }
    # trechos longos sem quebra (para saber onde mexer)
    tc = [0.0] + cortes + [dur]
    m["trechos_longos"] = [f"{tc[i]:.1f}-{tc[i+1]:.1f}s" for i in range(len(tc) - 1) if tc[i + 1] - tc[i] > 6.0]
    if linha:
        L = json.load(open(linha))
        c = L["cenas"]
        fala = sum(x["duracao"] for x in c)
        idioma = re.search(r"linha_(\w+)\.json", linha)
        if not idioma or idioma.group(1) in ("pt", "en", "es", "do_tempo"):
            pal = sum(len(re.sub(r"<[^>]+>", "", x["texto"]).split()) for x in c)
            m["pal/s"] = round(pal / fala, 2)
        buracos = [c[0]["inicio"]] + [c[i + 1]["inicio"] - (c[i]["inicio"] + c[i]["duracao"]) for i in range(len(c) - 1)]
        m["1a_fala"] = round(c[0]["inicio"], 2)
        m["buraco_max"] = round(max(buracos), 2)
    return m


if __name__ == "__main__":
    m = medir(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
    ok_total = True
    print(f"{sys.argv[1]}  ({m['duracao']} s)")
    for k, (op, alvo, ref) in METAS.items():
        if k not in m:
            continue
        v = m[k]
        ok = v >= alvo if op == ">=" else v <= alvo
        ok_total &= ok
        print(f"  {'✔' if ok else '✘'} {k:12s} {v:>7}   meta {op} {alvo}   (speedrun V-deos: {ref})")
    if m["trechos_longos"]:
        print("  trechos > 6 s sem quebra:", ", ".join(m["trechos_longos"]))
    print("  DINÂMICA OK" if ok_total else "  DINÂMICA ABAIXO DA META: mude tom/luz/escala entre trechos, aproxime e afaste mais a câmera")
