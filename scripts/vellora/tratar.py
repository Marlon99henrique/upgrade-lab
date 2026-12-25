"""Leva as imagens do Blender para o site. Uso: python scripts/vellora/tratar.py PASTA_R   (da raiz do projeto)"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter
R=Path(sys.argv[1]); O=Path('site/img/exemplos/vellora'); O.mkdir(parents=True,exist_ok=True)
# a primeira cor de cada peca sai sem nome de cor do vestir.py
PADRAO={'regata':'champanhe','blusa':'rubi','gola':'preta','ombro':'branca','saia':'ameixa','pantalona':'ebano','camadas':'champanhe','casaco':'areia','vestido':'floresta'}
def camada(f,n): Image.open(f).convert('RGBA').save(O/f'{n}.webp',quality=84,method=6)
def mini(f,n):
    i=Image.open(f).convert('RGBA'); t=i.crop(i.getchannel('A').point(lambda a:255*(a>128)).getbbox()); t.thumbnail((290,324),Image.LANCZOS)
    o=Image.new('RGBA',(300,334)); o.paste(t,((300-t.width)//2,(334-t.height)//2)); o.save(O/f'mini-{n}.webp',quality=84,method=6)
camada(R/'manequim.png','manequim')
for p,c in PADRAO.items(): camada(R/f'{p}.png',f'{p}-{c}'); mini(R/'mini'/f'{p}.png',f'{p}-{c}')
for f in (R/'cor').glob('*.png'): camada(f,f.stem)
for f in (R/'mini').glob('*-*.png'): mini(f,f.stem)
c=Image.open(R/'cortina.png').convert('RGB'); c.save(O/'cortina.webp',quality=80,method=6)
fundo=c.crop((500,0,1300,945)).resize((1100,1300),Image.LANCZOS).filter(ImageFilter.GaussianBlur(9))
for f in (R/'perto').glob('*.png'): i=Image.open(f).convert('RGBA'); x=fundo.copy(); x.paste(i,(0,0),i); x.save(O/f'perto-{f.stem}.webp',quality=80,method=6)
# a imagem que aparece quando o link e enviado no WhatsApp
g=c.resize((1200,675)).crop((0,45,1200,675))
for k,l in enumerate((('gola','pantalona','casaco'),('blusa','saia'),('vestido',),('regata','pantalona'))):
    m=Image.open(R/'manequim.png').convert('RGBA')
    for p in l: m=Image.alpha_composite(m,Image.open(R/f'{p}.png').convert('RGBA'))
    m=m.resize((340,612),Image.LANCZOS); g.paste(m,(60+k*250,8),m)
g.save('site/img/capturas/vellora-og.jpg',quality=84)
print(len(list(O.glob('*.webp'))),'imagens,',sum(f.stat().st_size for f in O.glob('*'))//1024,'KB')
