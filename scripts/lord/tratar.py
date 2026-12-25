"""Recorta, reduz e grava os quadros da cadeira em site/img/exemplos/lord/.
Uso: python scripts/lord/tratar.py PASTA_DOS_RENDERS   (da raiz do projeto)
A borda de cada quadro e misturada com a foto da sala, para o recorte nao aparecer."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
R=Path(sys.argv[1]); O=Path('site/img/exemplos/lord'); O.mkdir(parents=True,exist_ok=True)
def grava(im,n,q): im.save(O/f'{n}.webp',quality=q,method=6)
def mascara(w,h,lados,m=26):
    a=np.ones((h,w)); x=np.arange(w); y=np.arange(h)
    if 'e' in lados: a*=np.clip(x/m,0,1)[None]
    if 'd' in lados: a*=np.clip((w-1-x)/m,0,1)[None]
    if 'c' in lados: a*=np.clip(y/m,0,1)[:,None]
    if 'b' in lados: a*=np.clip((h-1-y)/m,0,1)[:,None]
    return a[...,None]
tot=0
for base,nome,pre,saida,passo,(x0,y0,x1,y1),lados,larg,q in (('base','sala','gp','giro-pc',3.75,(.44,.26,.908,1),'edc',749,60),('basec','sala-cel','gc','giro-cel',5,(0,.21,1,.70),'cb',640,56)):
    p=R/f'{base}-0330.0.png'
    if not p.exists(): continue
    B=Image.open(p).convert('RGB'); grava(B,nome,80); W,H=B.size
    for i in range(int(360/passo)):
        f=R/f'{pre}-{i*passo:06.1f}.png'
        if not f.exists(): continue
        try: a=Image.open(f).convert('RGB')
        except Exception: continue
        fundo=B.crop((round(x0*W),round(y0*H),round(x0*W)+a.width,round(y0*H)+a.height)); m=mascara(a.width,a.height,lados)
        im=Image.fromarray((np.array(a)*m+np.array(fundo)*(1-m)).astype('uint8')); im=im.resize((larg,round(larg*a.height/a.width)),Image.LANCZOS); grava(im,f'{saida}-{i:02d}',q); tot+=1
        if pre=='gp' and i in (88,8,48): l=min(im.size); im.crop(((im.width-l)//2,0,(im.width-l)//2+l,l)).resize((600,600)).save(O/f'cadeira-{ {88:1,8:2,48:3}[i] }.webp',quality=72)
print(tot,'quadros',sum(f.stat().st_size for f in O.glob('giro-*.webp'))//1024,'KB')
