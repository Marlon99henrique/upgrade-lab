"""Recorta, reduz e grava os quadros da cadeira em site/img/exemplos/lord/.
Uso: python scripts/lord/tratar.py PASTA_DOS_RENDERS   (da raiz do projeto)
A borda de cada quadro e misturada com a foto da sala, para o recorte nao aparecer."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
R=Path(sys.argv[1]); O=Path('site/img/exemplos/lord'); O.mkdir(parents=True,exist_ok=True)
def grava(im,n,q): im.save(O/f'{n}.webp',quality=q,method=6)
def mascara(w,h,lados,m=26):
    a=np.ones((h,w)); x=np.arange(w); y=np.arange(h)
    if 'e' in lados: a*=np.clip(x/m,0,1)[None]
    if 'd' in lados: a*=np.clip((w-1-x)/m,0,1)[None]
    if 'c' in lados: a*=np.clip(y/m,0,1)[:,None]
    if 'b' in lados: a*=np.clip((h-1-y)/m,0,1)[:,None]
    return a[...,None]
PEDIDOS=(('base','sala','gp','giro-pc',1.875,(.44,.26,.908,1),'edc',749,60,42),('basec','sala-cel','gc','giro-cel',2.5,(0,.21,1,.70),'cb',640,56,40))
def quadro(k):
    """giro: todas em AVIF leve; as de numero par tambem em WebP, para navegador antigo. fina: a que entra quando a cadeira para"""
    base,nome,pre,saida,passo,(x0,y0,x1,y1),lados,larg,qw,qa=PEDIDOS[k[0]]; i=k[1]
    f=R/f'{pre}-{i*passo:06.1f}.png'
    try: a=Image.open(f).convert('RGB')
    except Exception: return 0
    B=Image.open(R/f'{base}-0330.0.png').convert('RGB'); W,H=B.size
    fundo=B.crop((round(x0*W),round(y0*H),round(x0*W)+a.width,round(y0*H)+a.height)); m=mascara(a.width,a.height,lados)
    im=Image.fromarray((np.array(a)*m+np.array(fundo)*(1-m)).astype('uint8')); im.filter(ImageFilter.UnsharpMask(1.1,55,2)).save(O/f'fina-{saida[5:]}-{i:03d}.avif',quality=68,speed=4); im=im.resize((larg,round(larg*a.height/a.width)),Image.LANCZOS)
    im.save(O/f'{saida}-{i:03d}.avif',quality=qa,speed=4)
    if i%2==0: grava(im,f'{saida}-{i//2:02d}',qw)
    if pre=='gp' and i in (176,16,96): l=min(im.size); im.crop(((im.width-l)//2,0,(im.width-l)//2+l,l)).resize((600,600)).save(O/f'cadeira-{ {176:1,16:2,96:3}[i] }.webp',quality=72)
    return 1
def caminho(n,colunas):
    """o mapa do caminho da cadeira (sala.py ... caminho) vira uma imagem cinza: em cima o quanto anda de lado, embaixo o quanto sobe"""
    F=np.load(R/f'caminho-{n}.npy'); N,h,w,_=F.shape; M=[float(np.abs(F[...,k]).max()) for k in (0,1)]; L=N//colunas; G=np.zeros((2*L*h,colunas*w),'uint8')
    for k in (0,1):
        for i in range(N): y=(k*L+i//colunas)*h; x=i%colunas*w; G[y:y+h,x:x+w]=np.round(128+127*F[i,...,k]/M[k])
    Image.fromarray(G).save(O/f'caminho-{n}.webp',quality=82,method=6); print('caminho',n,'colunas',colunas,'linhas',L,'maximo',M,'celula',w,h,(O/f'caminho-{n}.webp').stat().st_size//1024,'KB')
if __name__=='__main__':
    if (R/'caminho-pc.npy').exists(): caminho('pc',16); caminho('cel',12)
    if 'caminho' in sys.argv: sys.exit()
    from multiprocessing import Pool
    for p in PEDIDOS: grava(Image.open(R/f'{p[0]}-0330.0.png').convert('RGB'),p[1],80)
    with Pool(4) as x: print(sum(x.map(quadro,[(n,i) for n,p in enumerate(PEDIDOS) for i in range(int(360/p[4]))])),'quadros')
    for e in ('avif','webp'): print(e,sum(f.stat().st_size for f in O.glob(f'giro-*.{e}'))//1024,'KB')
    print('finas',sum(f.stat().st_size for f in O.glob('fina-*'))//1024,'KB')
