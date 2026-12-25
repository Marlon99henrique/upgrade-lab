import sys,json,urllib.request,concurrent.futures as cf
from pathlib import Path
o=Path(sys.argv[1]); UA={'User-Agent':'furniture-render-script/1.0'}
def g(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
M=sys.argv[2:] or "mid_century_lounge_chair modern_arm_chair_01 modern_coffee_table_01 coffee_table_round_01 side_table_01 wooden_table_02 modern_wooden_cabinet drawer_cabinet wooden_display_shelves_01 vintage_wooden_drawer_01 modern_ceiling_lamp_01 potted_plant_02 potted_plant_01 ceramic_vase_01 ceramic_vase_03 desk_lamp_arm_01 wooden_bowl_01 decorative_book_set_01 hanging_picture_frame_02 Ottoman_01 brass_vase_02 ceramic_vase_02".split()
T="rough_linen herringbone_parquet wool_boucle oak_veneer_01 leather_white fabric_leather_01".split()
def baixa(p,u):
    p.parent.mkdir(parents=True,exist_ok=True)
    if not p.exists(): p.write_bytes(g(u))
jobs=[]
for m in M:
    try:
        f=json.loads(g(f'https://api.polyhaven.com/files/{m}'))['gltf']['2k']['gltf']
        jobs.append((o/m/f'{m}.gltf',f['url'])); jobs+=[(o/m/k,v['url']) for k,v in f['include'].items()]
    except Exception as e: print(m,e)
for t in T:
    try:
        f=json.loads(g(f'https://api.polyhaven.com/files/{t}'))
        for k in ('Diffuse','nor_gl','Rough'):
            if k in f: jobs.append((o/'tex'/f'{t}_{k}.jpg',f[k]['2k']['jpg']['url']))
    except Exception as e: print(t,e)
with cf.ThreadPoolExecutor(6) as x: list(x.map(lambda j:baixa(*j),jobs))
print(len(jobs),sum(p.stat().st_size for p in o.rglob('*') if p.is_file())//10**6,'MB'); print([p.name for p in (o/'tex').glob('*')])

# quadro original: formas simples, feitas por nos
from PIL import Image,ImageDraw
im=Image.new('RGB',(1500,1000),'#EFE7D6'); d=ImageDraw.Draw(im)
d.rectangle((0,640,1500,1000),fill='#27384A'); d.pieslice((160,250,940,1030),180,360,fill='#D9793F'); d.ellipse((930,140,1230,440),fill='#E7B84B'); d.pieslice((760,380,1400,1020),180,360,fill='#7FA0A8'); d.rectangle((430,640,560,1000),fill='#EFE7D6'); d.line((1080,440,1080,1000),fill='#EFE7D6',width=16)
im.save(o/'tex'/'arte.png')
