#!/usr/bin/env python3
"""Gera a narração de uma ponte (src/pontes.json › narracao) com o ElevenLabs, uma fala por cena.

Uso (de dentro de videos/):  python3 scripts/gerar_voz.py <id-da-ponte> [--refazer]
Grava public/audio/voz/<id>/<cena>.mp3 e src/narracao/<id>.json com a duração de cada fala.
A chave vem da variável ELEVENLABS_API_KEY (em sessões na nuvem, o proxy injeta a chave: qualquer valor serve).
Nunca escrever a chave em arquivo. Só gera de novo a fala cujo texto mudou (ou tudo, com --refazer).
"""
import hashlib
import json
import os
import pathlib
import subprocess
import sys

raiz = pathlib.Path(__file__).resolve().parent.parent
ident = sys.argv[1]
refazer = "--refazer" in sys.argv
ponte = next(p for p in json.loads((raiz / "src" / "pontes.json").read_text())["pontes"] if p["id"] == ident)
nar = ponte["narracao"]
falas = nar["falas"]
pasta = raiz / "public" / "audio" / "voz" / ident
pasta.mkdir(parents=True, exist_ok=True)
indice = raiz / "src" / "narracao" / f"{ident}.json"
indice.parent.mkdir(parents=True, exist_ok=True)
antigo = json.loads(indice.read_text()) if indice.exists() else {}
chave = os.environ.get("ELEVENLABS_API_KEY", "proxy")
saida = {}
for i, f in enumerate(falas):
    mp3 = pasta / f"{f['cena']}.mp3"
    marca = hashlib.sha1((nar["voz"] + f["texto"]).encode()).hexdigest()[:12]
    if refazer or not mp3.exists() or antigo.get(f["cena"], {}).get("marca") != marca:
        corpo = {
            "text": f["texto"],
            "model_id": "eleven_multilingual_v2",
            "language_code": "pt",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.15, "speed": 1.0},
            # contexto das falas vizinhas: mantém a entonação contínua entre os arquivos
            "previous_text": " ".join(x["texto"] for x in falas[:i])[-400:],
            "next_text": " ".join(x["texto"] for x in falas[i + 1:])[:400],
        }
        subprocess.run(
            ["curl", "-sf", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{nar['voz']}?output_format=mp3_44100_128",
             "-H", f"xi-api-key: {chave}", "-H", "Content-Type: application/json", "-d", json.dumps(corpo), "-o", str(mp3)],
            check=True,
        )
        # nivela todas as falas no mesmo volume (−16 LUFS), para a voz não oscilar entre cenas
        bruto = mp3.with_suffix(".bruto.mp3")
        mp3.rename(bruto)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "128k", str(mp3)], check=True)
        bruto.unlink()
        print("gerada", mp3.name)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)]))
    saida[f["cena"]] = {"arquivo": f"audio/voz/{ident}/{mp3.name}", "duracao": round(dur, 3), "texto": f["texto"], "marca": marca}
indice.write_text(json.dumps(saida, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({k: v["duracao"] for k, v in saida.items()}))
