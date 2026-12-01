#!/usr/bin/env python3
"""Folha de revisão de enquadramento de um documentário: 3 quadros por cena (12%, 50%, 92%) e o meio de
cada transição, com as linhas das áreas seguras do Instagram (12% em cima, 20% embaixo).

Uso (de dentro de videos/): python3 scripts/revisao_quadros.py out/<video>.mp4 out/rev.jpg <id-do-documentario>
"""
import json, os, subprocess, sys, tempfile, pathlib
from PIL import Image, ImageDraw
raiz=pathlib.Path(__file__).resolve().parent.parent
mp4, saida, ID = sys.argv[1], sys.argv[2], sys.argv[3]
doc=next(x for x in json.load(open(raiz/"src/documentarios.json"))["documentarios"] if x["id"]==ID)
nar=json.load(open(raiz/"src/narracao"/f"{ID}.json"))
DUR={"tinta":14,"fenda":12,"clarao":12,"pagina":14,"dissolve":24}
FPS=30; acc=0; ini=[]
for b,bt in zip(doc["roteiro"],nar["batidas"]):
    acc+=b.get("pausa",0); ini.append(round((bt["inicio"]+acc)*FPS))
ini[0]=0; ini.append(round((nar["duracao"]+acc)*FPS)+36)
alvos=[]
for i,b in enumerate(doc["roteiro"]):
    if b.get("transicao") and i>0: alvos.append((f"→{b['id']} ({b['transicao']})", ini[i]-DUR[b['transicao']]//2))
    for fr in (0.12,0.5,0.92): alvos.append((f"{b['id']} {fr:.0%}", ini[i]+(ini[i+1]-ini[i])*fr))
ims=[]
with tempfile.TemporaryDirectory() as tmp:
    for k,(nome,q) in enumerate(alvos):
        a=f"{tmp}/{k}.jpg"
        subprocess.run(["ffmpeg","-v","quiet","-y","-ss",f"{q/FPS:.3f}","-i",mp4,"-frames:v","1","-vf","scale=360:-1",a],check=True)
        im=Image.open(a).copy(); d=ImageDraw.Draw(im); w,h=im.size
        d.line([(0,h*0.12),(w,h*0.12)],fill=(255,0,0)); d.line([(0,h*0.80),(w,h*0.80)],fill=(255,0,0))
        d.rectangle([0,0,w,16],fill=(0,0,0)); d.text((3,3),nome,fill=(255,220,150)); ims.append(im)
w,h=ims[0].size; col=8
for parte in range(0,len(ims),col*4):
    bloco=ims[parte:parte+col*4]; lin=-(-len(bloco)//col)
    F=Image.new("RGB",(w*col,h*lin),"white")
    for k,im in enumerate(bloco): F.paste(im,((k%col)*w,(k//col)*h))
    F.save(saida.replace(".jpg",f"_{parte//(col*4)}.jpg"),quality=85)
print(len(ims),"quadros")
