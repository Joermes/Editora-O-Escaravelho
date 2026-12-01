#!/usr/bin/env python3
"""Saltos de imagem de um documentário: compara cada quadro com o anterior e mostra (antes | depois)
todo quadro que muda muito mais que os vizinhos, dizendo se cai num corte do roteiro ou no MEIO DA CENA.
Salto no meio de cena que não seja um corte de propósito é defeito (tranco, clarão, objeto que pula).

Uso (de dentro de videos/): python3 scripts/saltos.py out/<video>.mp4 out/saltos.jpg <id-do-documentario> [limiar=5]
"""
import json, subprocess, sys, pathlib, numpy as np
from PIL import Image, ImageDraw
raiz=pathlib.Path(__file__).resolve().parent.parent
mp4, saida, ID = sys.argv[1], sys.argv[2], sys.argv[3]
LIM=float(sys.argv[4]) if len(sys.argv)>4 else 6
doc=next(x for x in json.load(open(raiz/"src/documentarios.json"))["documentarios"] if x["id"]==ID)
nar=json.load(open(raiz/"src/narracao"/f"{ID}.json"))
FPS=30; acc=0; ini=[]
for b,bt in zip(doc["roteiro"],nar["batidas"]):
    acc+=b.get("pausa",0); ini.append(round((bt["inicio"]+acc)*FPS))
ini[0]=0
raw=subprocess.run(["ffmpeg","-v","error","-i",mp4,"-vf","scale=90:160,format=gray","-f","rawvideo","-"],capture_output=True).stdout
x=np.frombuffer(raw,dtype=np.uint8).reshape(-1,160,90).astype(float)
d=np.abs(np.diff(x,axis=0)).mean(axis=(1,2))
viz=lambda i: np.median(np.concatenate([d[max(0,i-6):i], d[i+1:i+7]])) if len(d)>1 else 0
idx=[i+1 for i in range(len(d)) if d[i]>LIM and d[i]>3*max(1.0,viz(i))]
def cena(f):
    k=max(i for i,v in enumerate(ini) if v<=f); return doc["roteiro"][k]["id"], f-ini[k]
linhas=[]; pares=[]
for f in idx:
    c,rel=cena(f); tipo="CORTE" if rel<=1 or any(abs(f-v)<=15 for v in ini) else "MEIO DA CENA"
    linhas.append(f"quadro {f} ({f/FPS:.2f}s) dif {d[f-1]:.1f}  {c}+{rel}  {tipo}")
    pares.append((f,c,rel,tipo))
print("\n".join(linhas))
# imagens antes|depois
ims=[]
for f,c,rel,tipo in pares:
    par=[]
    for g in (f-1,f):
        o=subprocess.run(["ffmpeg","-v","error","-i",mp4,"-vf",f"select=eq(n\\,{g}),scale=200:-1","-frames:v","1","-f","image2pipe","-vcodec","png","-"],capture_output=True).stdout
        import io; par.append(Image.open(io.BytesIO(o)).convert("RGB"))
    im=Image.new("RGB",(404,par[0].height+18),"white"); im.paste(par[0],(0,18)); im.paste(par[1],(204,18))
    ImageDraw.Draw(im).text((2,2),f"{f} {c}+{rel} {tipo[:5]}",fill=(200,0,0) if tipo!="CORTE" else (0,0,0)); ims.append(im)
if ims:
    col=6; w,h=ims[0].size
    for p in range(0,len(ims),col*3):
        bl=ims[p:p+col*3]; F=Image.new("RGB",(w*col,h*(-(-len(bl)//col))),"white")
        for k,im in enumerate(bl): F.paste(im,((k%col)*w,(k//col)*h))
        F.save(saida.replace(".jpg",f"_{p//(col*3)}.jpg"))
