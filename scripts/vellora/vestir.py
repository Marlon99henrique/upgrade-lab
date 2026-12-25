"""Vellora: gera o manequim e cada peca em camada separada, nas tres cores, mais as fotos de perto.

1. Baixe os pacotes dress03, pants01, pants02, shirts01, shirts02, shirts03, skirts01 e shoes01 em
   https://static.makehumancommunity.org/assets/assetpacks.html e abra todos em D:/vellora/dados
2. No Blender 4.5, instale a extensao MPFB (extensions.blender.org)
3. Crie as pastas D:/vellora/r, r/cor, r/mini e r/perto e rode:
     set VELLORA=D:/vellora
     blender -b -P scripts/vellora/cortina.py
     blender -b -P scripts/vellora/vestir.py -- 1        (0.2 = rascunho; so refaz o que ainda nao existe)
     python scripts/vellora/tratar.py D:/vellora/r
Para mudar uma cor: PECAS (a primeira de cada peca) e CORES (as outras duas).
"""
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from corpo import *
from mathutils.bvhtree import BVHTree
q=float(sys.argv[sys.argv.index('--')+1]); so=sys.argv[sys.argv.index('--')+2:]
# nome: (modelo, cor, aspereza, brilho de tecido, forca do relevo, por dentro da cintura)
PECAS={'regata':('punkduck_v_neck_top','#E4CDA4',.46,.5,.8,1),'blusa':('elvs_disco_top2','#8E1230',.55,.5,1,1),'gola':('toigo_turtleneck_halter_top','#191718',.75,.4,1,1),'ombro':('punkduck_off-shoulder_long-sleeve_top','#F3EFEA',.6,.3,1.2,1),
'pantalona':('elvs_gored_elephant_pants','#1C1A1D',.7,.4,.6,0),'alfaiataria':('toigo_wool_pants','#EDE4D6',.75,.4,.8,0),'saia':('toigo_long_full_skirt','#4E2140',.6,.45,1,0),'camadas':('toigo_tiered_skirt','#C09A6B',.52,.6,1,0),
'casaco':('mindfront_cardigan_long_open_front','#B79A78',.85,.6,1,0),'vestido':('punkduck_evening_gown','#0E3A35',.56,.5,.6,0),'bota':('toigo_stiletto_booties','#1B1719',.25,0,.6,0)}
limpa(); h,r=corpo()
P={k:veste(h,v[0]) for k,v in PECAS.items()}
for m in h.modifiers: # o corpo inteiro, menos o pe, que a bota cobre
    if m.type=='MASK' and 'delete' in (m.name+m.vertex_group).lower() and 'boot' not in (m.name+m.vertex_group).lower(): m.show_viewport=m.show_render=False
print('MASCARAS',[(m.name,m.vertex_group,m.show_render) for m in h.modifiers if m.type=='MASK'])
pose(r,27); bpy.context.view_layer.update(); C=assa(h,1); A={n:assa(o,1 if len(o.data.polygons)<9000 else 0) for n,o in P.items()}
b=r.data.bones; corte=b['neck02'].head_local.z+.012; cintura=b['spine04'].head_local.z; print('CINTURA',cintura,{x.name:round(x.head_local.z,2) for x in b if 'spine' in x.name or 'pelvis' in x.name})
for o in [h,r,*P.values()]: o.hide_render=True; o.hide_viewport=True
ativa(C); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(0,0,corte),plane_no=(0,-.1,1),clear_outer=True,use_fill=True); bpy.ops.object.mode_set(mode='OBJECT')
import bmesh
bm=bmesh.new(); bm.from_mesh(C.data); peito=[v for v in bm.verts if 1.2<v.co.z<1.46 and v.co.y<-.05 and abs(v.co.x)<.17]
for _ in range(30): bmesh.ops.smooth_vert(bm,verts=peito,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
bm.to_mesh(C.data); bm.free()
arv=BVHTree.FromPolygons([v.co for v in C.data.vertices],[p.vertices[:] for p in C.data.polygons])
topo={n:max((A[n].matrix_world@v.co).z for v in A[n].data.vertices) for n in('pantalona','alfaiataria','saia','camadas')}; print('TOPO',topo)
alt=min(topo.values())
def rente(o,ate,folga,faixa=.07):
    for v in o.data.vertices:
        k=max(0,min(1,(ate+faixa-v.co.z)/faixa))
        if k>0 and abs(v.co.x)<.2:
            p,n,_,d=arv.find_nearest(v.co)
            if p: v.co=v.co.lerp(p+n*folga,k*k*(3-2*k))
for v in A['gola'].data.vertices:
    if v.co.z<1.27: v.co.z-=.09*(1.27-v.co.z)/.07
for n in('regata','blusa','gola','ombro'): rente(A[n],1.235,.0025,.075)
for v in A['alfaiataria'].data.vertices: # corte reto: a perna abre e cobre o cano da bota
    k=max(0,min(1,(.88-v.co.z)/.5)); c=.105 if v.co.x>0 else -.105; e=b['lowerleg01.L'].head_local; c=math.copysign(abs(e.x)+(.88-v.co.z)*.02,v.co.x)
    v.co.x=c+(v.co.x-c)*(1+.42*k); v.co.y=e.y+(v.co.y-e.y)*(1+.3*k)
    if v.co.z<.5: v.co.z-=.055*(.5-v.co.z)/.35

def longe(o,folga): # nada do corpo atravessa a roupa
    for v in o.data.vertices:
        p,n,_,d=arv.find_nearest(v.co)
        if p and d<.03 and (v.co-p).dot(n)<folga: v.co=p+n*folga
for n,o in A.items():
    if n!='bota': longe(o,.002 if PECAS[n][5] else .014 if n=='casaco' else .006)
pele=tecido('#D8CABE',.45,0); pinta(C,pele)
for n,o in A.items(): v=PECAS[n]; pinta(o,tecido(v[1],v[2],v[3],normal_de(v[0]),v[4]))
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=int(96*q) or 16; s.cycles.use_denoising=True; s.render.resolution_x,s.render.resolution_y=int(1000*q**.5),int(1800*q**.5); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=srgb('#E9E2EA'); w.node_tree.nodes['Background'].inputs[1].default_value=.45
def area(loc,e,t,cor='#FFF6EC'):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=t; l.color=srgb(cor)[:3]; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,1))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-2.6,-2.6,2.6),120,1.3); area((3,-1.2,1.6),28,1.4,'#E6DDFF'); area((1.6,2.6,2.6),110,1)
az=math.radians(16); c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); s.camera=o; D=7; o.location=(math.sin(az)*D,-math.cos(az)*D,1.0); o.rotation_euler=(math.pi/2,0,az); c.sensor_fit='VERTICAL'; c.sensor_height=36; c.lens=36*D/1.82; c.shift_y=-.112
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.45
def foto(nome,vis,apoio=()):
    if os.path.exists(f'{S}/r/{nome}.png') and 'refaz' not in so: return
    for x in [C,*A.values()]: x.hide_render=x not in vis and x not in apoio; x.is_shadow_catcher=x in apoio
    s.render.filepath=f'{S}/r/{nome}.png'; bpy.ops.render.render(write_still=True)

CORES={'regata':{'rosa':'#B97A80','preta':'#1B191B'},'blusa':{'marfim':'#EFE6D6','esmeralda':'#0F4A41'},'gola':{'cafe':'#4A2C22','marfim':'#EFE6D6'},'ombro':{'azul':'#9DB6D0','telha':'#A8492F'},'pantalona':{'marfim':'#EDE4D6','caramelo':'#8E5730'},'saia':{'esmeralda':'#0F4A41','champanhe':'#D9BF93'},'camadas':{'preta':'#1D1A1D','rosa':'#B97A80'},'casaco':{'preto':'#1B191B','marinho':'#1F2A44'},'vestido':{'carmim':'#8E1230','preto':'#1B191B'}}
PADRAO={k:o.data.materials[0] for k,o in A.items()}
def cor(n,c): v=PECAS[n]; pinta(A[n],tecido(c,v[2],v[3],normal_de(v[0]),v[4]) if c else PADRAO[n])
rx,ry=s.render.resolution_x,s.render.resolution_y
def perto(nome,vis,alvo,dist,az=16,alt=0):
    a=math.radians(az); p=Vector(alvo); o=s.camera; oc=(o.location.copy(),o.rotation_euler.copy(),o.data.lens,o.data.shift_y)
    o.data.shift_y=0; o.data.lens=70; o.location=p+Vector((math.sin(a)*dist,-math.cos(a)*dist,alt)); o.rotation_euler=(p-o.location).to_track_quat('-Z','Y').to_euler(); s.render.resolution_x,s.render.resolution_y=1100,1300; o.data.dof.use_dof=True; o.data.dof.focus_distance=dist-.1; o.data.dof.aperture_fstop=5.6
    foto('perto/'+nome,vis); o.location,o.rotation_euler,o.data.lens,o.data.shift_y=oc; o.data.dof.use_dof=False; s.render.resolution_x,s.render.resolution_y=rx,ry
b0=[C,A['bota']]
perto('gola',[*b0,A['blusa'],A['saia']],(.0,-.1,1.40),1.25,30,.12); perto('laco',[*b0,A['gola'],A['pantalona'],A['casaco']],(.0,-.1,1.36),1.2,-14,.05); perto('barra',[*b0,A['ombro'],A['saia']],(0,0,.42),1.9,28,.35)
for n,L in CORES.items():
    for k,c in L.items():
        cor(n,c); foto(f'cor/{n}-{k}',[A[n]],b0)
s.render.resolution_x,s.render.resolution_y=560,1008; s.cycles.samples=40
for n,L in CORES.items():
    for k,c in L.items(): cor(n,c); foto(f'mini/{n}-{k}',[A[n]])
