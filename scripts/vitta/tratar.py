import sys,json; from pathlib import Path; from PIL import Image
import numpy as np
r=Path(sys.argv[1])/'r'; o=Path(sys.argv[2])/'site/img/exemplos'; tot=0
def grava(im,n,q):
    global tot; p=o/f'vitta-{n}.webp'; im.save(p,quality=q,method=4); tot+=p.stat().st_size
def sombra(im,k): # clareia so a sombra (pixels que nao sao do movel)
    a=np.array(im).astype(float); m=(a[...,3]<250)&(a[...,:3].max(-1)<60); a[...,3]=np.where(m,np.where(a[...,3]<10,0,(a[...,3]-9)*k),a[...,3]); a[(a[...,3]<250)&m,:3]=(20,26,40); return Image.fromarray(a.clip(0,255).astype('uint8'))
def esmaece(im,fx,fy,baixo): # a sombra some antes de chegar na borda do recorte
    a=np.array(im).astype(float); H,W=a.shape[:2]; x=np.minimum(np.arange(W),np.arange(W)[::-1])/(W*fx); yy=np.arange(H)/(H*fy); y=np.minimum(yy,yy[::-1]) if baixo else yy
    r=np.minimum(x.clip(0,1)[None,:],y.clip(0,1)[:,None]); r=r*r*(3-2*r); a[...,3]=np.where(a[...,3]<250,a[...,3]*r,a[...,3]); return Image.fromarray(a.astype('uint8'))
def faz(f):
    n=f.stem; im=Image.open(f)
    if n.startswith('topo-'):
        cel=n.endswith('-cel'); grava(im.convert('RGB').resize((900,1350) if cel else (2312,1124),Image.LANCZOS),n,78 if cel else 80)
    elif n.startswith('casa-'): grava(im.convert('RGB').resize((1500,1000),Image.LANCZOS),n,80)
    elif n.startswith('frente-'):
        im=sombra(im.convert('RGBA'),.55); im.thumbnail((1000,1000),Image.LANCZOS); j=json.load(open(r/(n[7:]+'.json'))); grava(esmaece(im,.95*j['m']/j['imgL'],.95*j['m']/j['imgA'],False),n,82)
    elif n.startswith('perto-'): grava(sombra(im.convert('RGBA'),.6).resize((900,720),Image.LANCZOS),n,82)
    elif n.startswith('tres-'):
        im=sombra(im.convert('RGBA'),.6); a=np.array(im)[...,3]; s=a>235 # recorta no movel e deixa espaco para a sombra
        ys,xs=np.where(s); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); w,h=x1-x0,y1-y0
        L=max(w*1.14,h*1.14*1.25); cx=(x0+x1)/2+L*.02; b=y1+L*.045; q=Image.new('RGBA',(int(L),int(L*.8))); q.paste(im,(-int(cx-L/2),-int(b-L*.8))); 
        grava(esmaece(q.resize((900,720),Image.LANCZOS),.13,.05,True),'peca-'+n[5:],82)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor as T
    so=sys.argv[3:]; L=[f for f in sorted(r.glob('*.png')) if not so or any(f.stem.startswith(s) for s in so)]
    with T(6) as x: list(x.map(faz,L))
    print(len(L),tot//1024,'KB')
