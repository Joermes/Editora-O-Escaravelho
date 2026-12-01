#!/usr/bin/env python3
"""Gera a narração de uma ponte (src/pontes.json › roteiro) no ElevenLabs, numa tomada só, com os tempos de cada palavra.

Uso (de dentro de videos/):  python3 scripts/gerar_voz.py <id-da-ponte> [--voz <voice_id>] [--refazer] [--abertura <id>]
Grava public/audio/voz/<id>.mp3 e src/narracao/<id>.json com:
  batidas: início/fim (s) de cada batida do roteiro (os cortes do vídeo ficam presos a esses tempos)
  palavras: cada palavra com início/fim (legenda sincronizada)
A voz e o modelo vêm de pontes.json › voz (ou --voz). A chave vem de ELEVENLABS_API_KEY; em sessões na nuvem
o proxy injeta a chave e qualquer valor serve. Nunca escrever a chave em arquivo.
Só gera de novo se o texto ou a voz mudou (ou com --refazer). O MP3 fica como o ElevenLabs entregou.
"""
import base64
import hashlib
import json
import os
import pathlib
import subprocess
import sys

raiz = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]
ident = args[0]
# procura o roteiro nas pontes (SeGostouLeia), nos Reels curtos (src/reels.json) e nos documentários (src/documentarios.json)
candidatos = (json.loads((raiz / "src" / "pontes.json").read_text())["pontes"] + json.loads((raiz / "src" / "reels.json").read_text())["reels"]
              + json.loads((raiz / "src" / "documentarios.json").read_text())["documentarios"])
ponte = next(p for p in candidatos if p["id"] == ident)
voz = args[args.index("--voz") + 1] if "--voz" in args else ponte["voz"]["id"]
modelo = ponte["voz"].get("modelo", "eleven_v3")
roteiro = ponte["roteiro"]
# --abertura <id>: grava só o gancho de abertura (documentarios.json › aberturas), numa tomada curta à parte;
# a narração principal fica intacta e o vídeo toca o gancho antes dela
proxima = None
if "--abertura" in args:
    ab = next(a for a in ponte["aberturas"] if a["id"] == args[args.index("--abertura") + 1])
    proxima = roteiro[0]["fala"]
    roteiro = [{"id": "gancho", "fala": ab["fala"], **({"tag": ab["tag"]} if ab.get("tag") else {})}]
    ident = f"{ident}-abertura-{ab['id']}"
# tags de entrega do eleven_v4/v3 (pontes.json › roteiro › tag): valem até a próxima, então só onde a entrega muda
texto = " ".join((f"[{b['tag']}] " if b.get("tag") else "") + b["fala"] for b in roteiro)
marca = hashlib.sha1((voz + modelo + texto).encode()).hexdigest()[:12]
mp3 = raiz / "public" / "audio" / "voz" / f"{ident}.mp3"
indice = raiz / "src" / "narracao" / f"{ident}.json"
mp3.parent.mkdir(parents=True, exist_ok=True)
indice.parent.mkdir(parents=True, exist_ok=True)
if indice.exists() and mp3.exists() and "--refazer" not in args and json.loads(indice.read_text()).get("marca") == marca:
    print("narração já está em dia")
    sys.exit(0)

corpo = {"text": texto, "model_id": modelo, "language_code": "pt"}
if proxima:
    corpo["next_text"] = proxima  # entonação de quem continua a frase seguinte, não de quem encerra
r = subprocess.run(
    ["curl", "-sf", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128",
     "-H", f"xi-api-key: {os.environ.get('ELEVENLABS_API_KEY', 'proxy')}", "-H", "Content-Type: application/json", "-d", json.dumps(corpo)],
    capture_output=True, check=True,
)
resp = json.loads(r.stdout)
# o áudio fica exatamente como o ElevenLabs entregou: sem acelerar, sem nivelar, sem recomprimir
# (acelerar por software e recomprimir deixavam resíduo metálico; o ritmo vem da pontuação do roteiro)
mp3.write_bytes(base64.b64decode(resp["audio_base64"]))
RITMO = 1.0

al = resp.get("normalized_alignment") or resp["alignment"]
chars = al["characters"]
ini = [t / RITMO for t in al["character_start_times_seconds"]]
fim = [t / RITMO for t in al["character_end_times_seconds"]]
falado = "".join(chars)
# palavras
palavras, atual, t0 = [], "", None
for c, a, b in zip(chars, ini, fim):
    if c.isspace():
        if atual:
            palavras.append({"t": atual, "inicio": round(t0, 3), "fim": round(tf, 3)})
        atual, t0 = "", None
    else:
        if t0 is None:
            t0 = a
        atual += c
        tf = b
if atual:
    palavras.append({"t": atual, "inicio": round(t0, 3), "fim": round(tf, 3)})
# as tags [..] não são faladas: saem da lista de palavras
palavras = [w for w in palavras if not (w["t"].startswith("[") or w["t"].endswith("]"))]
# batidas: conta as palavras de cada fala (o texto falado pode vir normalizado, mas a contagem de palavras se mantém)
batidas, k = [], 0
for b in roteiro:
    n = len(b["fala"].split())
    grupo = palavras[k:k + n]
    k += n
    batidas.append({"id": b["id"], "inicio": grupo[0]["inicio"], "fim": grupo[-1]["fim"], "palavras": [k - n, k]})
if k != len(palavras):
    print(f"AVISO: o roteiro tem {k} palavras e a fala veio com {len(palavras)}; confira os tempos das batidas", file=sys.stderr)
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)]))
indice.write_text(json.dumps({"arquivo": f"audio/voz/{ident}.mp3", "duracao": round(dur, 3), "voz": voz, "modelo": modelo, "marca": marca, "ritmo": RITMO, "batidas": batidas, "palavras": palavras}, ensure_ascii=False, indent=1) + "\n")
print(f"{dur:.1f} s, {len(palavras)} palavras")
for b in batidas:
    print(f"  {b['inicio']:6.2f}–{b['fim']:6.2f}  {b['id']}")
