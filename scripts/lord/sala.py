"""Lord's Barber: a sala e a cadeira que gira (Blender 4.5). Usa a mesma pasta de trabalho da Vitta.

    python scripts/vitta/baixar.py D:/vitta/ph BarberShopChair_01 ornate_mirror_01 ClassicConsole_01 mantel_clock_01 brass_goblets
    set VITTA=D:/vitta
    blender -b -P scripts/lord/sala.py -- pc 1 330 base
    blender -b -P scripts/lord/sala.py -- pc 1 0,1.875,3.75,...,358.125 gp .44,.26,.908,1
    blender -b -P scripts/lord/sala.py -- cel 1 330 basec
    blender -b -P scripts/lord/sala.py -- cel 1 0,2.5,5,...,357.5 gc 0,.21,1,.70
    blender -b -P scripts/lord/sala.py -- pc 1 1.875 caminho .44,.26,.908,1
    blender -b -P scripts/lord/sala.py -- cel 1 2.5 caminho 0,.21,1,.70
    python scripts/lord/tratar.py D:/vitta/r
Pedido: pc ou cel, qualidade (0.16 = rascunho), angulos, nome e o pedaco da tela que vai ser feito.
"""
import os,sys; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','vitta')); from estudio import *
R=os.environ['VITTA']+'/r/'
VERDE='#1D4A3C'
def xadrez():
    m=bpy.data.materials.new('xadrez'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=.16
    c=n.new('ShaderNodeTexChecker'); c.inputs['Color1'].default_value=srgb('#E9E2D2'); c.inputs['Color2'].default_value=srgb('#14211D'); c.inputs['Scale'].default_value=2.4
    co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.radians(45)); mp.inputs['Location'].default_value=(.1,.1,.01); l.new(co.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],c.inputs[0]); l.new(c.outputs[0],b.inputs['Base Color'])
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=9; r=n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=.1; r.inputs['To Max'].default_value=.34; l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Roughness']); return m
def moldura(x0,x1,z0,z1,m,e=.035):
    for a in ((x0,x1,z0,z0+e),(x0,x1,z1-e,z1),(x0,x0+e,z0,z1),(x1-e,x1,z0,z1)): caixa('mold',a[0],a[1],-.022,0,a[2],a[3],m,.008)
def globo(x,z,f=26):
    l=mat('latao','#B98A45',.28,metal=1)
    bpy.ops.mesh.primitive_cylinder_add(radius=.055,depth=.03,location=(x,-.015,z-.16),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(l); bpy.ops.object.shade_smooth()
    caixa('haste',x-.011,x+.011,-.17,0,z-.171,z-.149,l,.004); caixa('haste',x-.011,x+.011,-.18,-.158,z-.17,z-.09,l,.004)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.105,location=(x,-.17,z)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.visible_shadow=False
    e=bpy.data.materials.new('luz'); e.use_nodes=True; nt=e.node_tree; nt.nodes.clear(); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=srgb('#FFE0B4'); em.inputs[1].default_value=2.6; s=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],s.inputs[0]); o.data.materials.append(e)
    p=bpy.data.lights.new('g','POINT'); p.energy=f; p.color=srgb('#FFD3A0')[:3]; p.shadow_soft_size=.1; q=bpy.data.objects.new('g',p); bpy.context.collection.objects.link(q); q.location=(x,-.2,z)
def couro(e):
    """o couro preto da cadeira vira vinho; madeira e metal ficam como sao"""
    feitos=set()
    for o in e.children_recursive:
        if o.type!='MESH': continue
        for sl in o.material_slots:
            m=sl.material
            if m.name in feitos: continue
            feitos.add(m.name); n=m.node_tree.nodes; l=m.node_tree.links; b=[x for x in n if x.type=='BSDF_PRINCIPLED'][0]; li=b.inputs['Base Color'].links
            if not li: continue
            sa=li[0].from_socket; h=n.new('ShaderNodeSeparateColor'); h.mode='HSV'; l.new(sa,h.inputs[0])
            a=n.new('ShaderNodeMapRange'); a.inputs['From Min'].default_value=.45; a.inputs['From Max'].default_value=.25; l.new(h.outputs[1],a.inputs[0])
            v=n.new('ShaderNodeMapRange'); v.inputs['From Min'].default_value=.5; v.inputs['From Max'].default_value=.34; l.new(h.outputs[2],v.inputs[0])
            mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; l.new(a.outputs[0],mu.inputs[0]); l.new(v.outputs[0],mu.inputs[1])
            g=n.new('ShaderNodeMapRange'); g.inputs['From Max'].default_value=.12; g.inputs['To Min'].default_value=.3; g.inputs['To Max'].default_value=2.4; l.new(h.outputs[2],g.inputs[0])
            t=n.new('ShaderNodeVectorMath'); t.operation='SCALE'; t.inputs[0].default_value=srgb('#7A1F26')[:3]; l.new(g.outputs[0],t.inputs['Scale'])
            x=n.new('ShaderNodeMix'); x.data_type='RGBA'; l.new(mu.outputs[0],x.inputs[0]); l.new(sa,x.inputs[6]); l.new(t.outputs[0],x.inputs[7]); l.new(x.outputs[2],b.inputs['Base Color'])
def poste(x,z):
    """poste de barbeiro: vidro listrado entre duas tampas de latao; devolve o cilindro, que gira"""
    l=mat('latao2','#B98A45',.25,metal=1)
    def cil(r,h,zz,mt):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=h,location=(x,-.17,zz)); o=bpy.context.object; bpy.ops.object.shade_smooth_by_angle(); o.data.materials.append(mt); return o
    m=bpy.data.materials.new('listra'); m.use_nodes=True; n=m.node_tree.nodes; k=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=.08
    c=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); k.new(c.outputs['Object'],s.inputs[0])
    a=n.new('ShaderNodeMath'); a.operation='ARCTAN2'; k.new(s.outputs[1],a.inputs[0]); k.new(s.outputs[0],a.inputs[1])
    d=n.new('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[1].default_value=2*math.pi; k.new(a.outputs[0],d.inputs[0])
    e=n.new('ShaderNodeMath'); e.operation='MULTIPLY_ADD'; e.inputs[1].default_value=2.6; k.new(s.outputs[2],e.inputs[0]); k.new(d.outputs[0],e.inputs[2])
    f=n.new('ShaderNodeMath'); f.operation='FLOORED_MODULO'; f.inputs[1].default_value=1; k.new(e.outputs[0],f.inputs[0])
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; q=r.color_ramp.elements; q[0].color=srgb('#F2EADB'); q[1].position=.25; q[1].color=srgb('#9E2430')
    for po,co in ((.5,'#F2EADB'),(.75,'#1C3E63')): z2=q.new(po); z2.color=srgb(co)
    k.new(f.outputs[0],r.inputs[0]); k.new(r.outputs[0],b.inputs['Base Color']); k.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.35
    v=cil(.062,.62,z,m)
    for s2 in (-1,1): cil(.08,.05,z+s2*.33,l); cil(.055,.05,z+s2*.375,l)
    for s2 in (-1,1): caixa('braco',x-.02,x+.02,-.17,0,z+s2*.33-.015,z+s2*.33+.015,l,.004)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,location=(x,-.17,z+.42)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(l); return v
def monta(ret,q):
    w,h=((800,1422) if ret else (1600,900)); s=zera(int(64*q) or 20,int(w*q**.5),int(h*q**.5)); s.view_settings.exposure=.55
    P=parede(VERDE); lam=parede('#17392F'); caixa('parede',-9,9,0,.1,0,6,P); f=xadrez(); caixa('piso',-9,9,-9,0,-.05,0,f)
    caixa('rod',-9,9,-.03,0,0,.2,lam,.008); caixa('bar',-9,9,-.045,0,.98,1.03,lam,.01)
    k=-5.65
    while k<6: moldura(k+.09,k+1.04,.3,.88,lam); moldura(k+.09,k+1.04,1.16,3.05,lam); k+=1.13
    caixa('sanca',-9,9,-.08,0,3.3,3.42,lam,.02)
    cx=.9
    peca('ornate_mirror_01',cx,-.06,1.08,0,1.75)
    c=peca('ClassicConsole_01',cx,-.32,0,0); alt=c['dim'][2]
    print('DIM',{n:[round(v,2) for v in o['dim']] for n,o in ((o.name,o) for o in bpy.data.objects if 'dim' in o)})
    peca('mantel_clock_01',cx-.42,-.28,alt,0); peca('brass_goblets',cx+.45,-.3,alt,20); 
    globo(cx-.86,1.9); globo(cx+.86,1.9); po=poste(cx+(1.42 if not ret else 1.6),1.72)
    cad=peca('BarberShopChair_01',cx,-1.6,0,0); couro(cad)
    for o in cad.children: o.location-=Vector((.015,.222,0)) # o eixo e a coluna, nao o meio da peca; print('CADEIRA',[round(v,2) for v in cad['dim']])
    # a parede de tras, que so aparece no espelho
    e=bpy.data.materials.new('fundo'); e.use_nodes=True; nt=e.node_tree; nt.nodes.clear(); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=srgb('#2C6B58'); em.inputs[1].default_value=.42; s2=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],s2.inputs[0])
    caixa('tras',-9,9,-9.6,-9.5,0,6,e)
    mundo('#8FB0A6',.22); area(-3.2,-5,3.4,2.6,170,(cx,-1.6,.8),'#FFE9CF'); area(4.5,-4,2.6,2,70,(cx,-1.6,.9),'#BFE0D6'); area(-5,-2,2.4,2,40,(-2,0,1.4),'#FFE2BE')
    if ret: camera(cx,1.05,7.5,2.45,-.26)
    else: camera(.18,1.1,7.5,5.15,-.028)
    return cad,po
def recorte(x0,y0,x1,y1): # em fracao da imagem, de cima para baixo
    r=bpy.context.scene.render; r.use_border=True; r.use_crop_to_border=True; r.border_min_x=x0; r.border_max_x=x1; r.border_min_y=1-y1; r.border_max_y=1-y0
a=sys.argv[sys.argv.index('--')+1:]; ret=a[0]=='cel'; cad,po=monta(ret,float(a[1]))
if len(a)>4: recorte(*map(float,a[4].split(',')))
def caminho(passo,saida):
    """para onde cada pontinho da cadeira vai entre uma foto e a seguinte (em fracao do recorte). O giro.js usa isso para desenhar as posicoes do meio"""
    import numpy as np; from mathutils.bvhtree import BVHTree
    x0,y0,x1,y1=map(float,a[4].split(',')); W=160; ce=bpy.context.scene; H=round(W*(y1-y0)*ce.render.resolution_y/((x1-x0)*ce.render.resolution_x))
    cad.rotation_euler=(0,0,0); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); vs=[]; fs=[]
    for o in cad.children_recursive:
        if o.type!='MESH': continue
        e=o.evaluated_get(dg); m=e.to_mesh(); b=len(vs); vs+=[o.matrix_world@v.co for v in m.vertices]; fs+=[[b+i for i in p.vertices] for p in m.polygons]
    arv=BVHTree.FromPolygons(vs,fs); c=ce.camera; q=[c.matrix_world@v for v in c.data.view_frame(scene=ce)]; O=c.matrix_world.translation.copy()
    esq=min(v.x for v in q)-O.x; dir=max(v.x for v in q)-O.x; bai=min(v.z for v in q)-O.z; alt=max(v.z for v in q)-O.z; fun=q[0].y-O.y
    eixo=cad.matrix_world.translation.copy(); N=round(360/passo); F=np.zeros((N,H,W,2),'float32'); meia=math.radians(passo/2)
    def tela(P): k=fun/(P.y-O.y); return ((P.x-O.x)*k-esq)/(dir-esq),(alt-(P.z-O.z)*k)/(alt-bai)
    raios=[(j,i,Vector((esq+(x0+(i+.5)/W*(x1-x0))*(dir-esq),fun,alt-(y0+(j+.5)/H*(y1-y0))*(alt-bai)))) for j in range(H) for i in range(W)]
    for n in range(N):
        g=math.radians((n+.5)*passo); volta=Matrix.Rotation(-g,3,'Z'); o2=volta@(O-eixo)+eixo; ant=Matrix.Rotation(g-meia,3,'Z'); dep=Matrix.Rotation(g+meia,3,'Z')
        for j,i,d in raios:
            P=arv.ray_cast(o2,volta@d)[0]
            if P is None: continue
            P=P-eixo; u,v=tela(ant@P+eixo); s,t=tela(dep@P+eixo); F[n,j,i]=((s-u)/(x1-x0),(t-v)/(y1-y0))
    np.save(saida,F); print('CAMINHO',F.shape,np.abs(F).max((0,1,2)))
if a[3]=='caminho': caminho(float(a[2]),R+f'caminho-{a[0]}.npy'); sys.exit()
for g in a[2].split(','):
    cad.rotation_euler=(0,0,math.radians(float(g))); po.rotation_euler=(0,0,math.radians(float(g)*1.5)); render(R+f'{a[3]}-{float(g):06.1f}.png')
