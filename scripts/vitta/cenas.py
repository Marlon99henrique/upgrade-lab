"""Cenas da Vitta Moveis (exemplo de catalogo), feitas no Blender 4.5.

Precisa de uma pasta de trabalho com os modelos da Poly Haven (baixar.py) e do Blender:
    python scripts/vitta/baixar.py D:/vitta/ph
    set VITTA=D:/vitta
    blender -b -P scripts/vitta/cenas.py -- heroi:azul:pc:.85 casa:estar:.8 rec:sofa-largo:tres:.9
Cada pedido e tipo:nome:versao:qualidade (0.16 = rascunho rapido). As imagens saem em D:/vitta/r;
tratar.py recorta, reduz e grava em site/img/exemplos/.
"""
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from estudio import *
R=os.environ['VITTA']+'/r/'
TINTA={'azul':'#6F9BB8','manteiga':'#E3B95A','oliva':'#7F8A55','rosa':'#D08F86'}
def banco(x=0,y=0,rot=0):
    w=mat('carvalho2',tex='oak_veneer_01',esc=1.3,rough=.45,bump=.4); L,P,H=1.30,.36,.45; o=[caixa('tampo',-L/2,L/2,-P/2,P/2,H-.04,H,w,.008)]
    for sx in (-1,1):
        o.append(caixa('pe',sx*(L/2-.13)-.02,sx*(L/2-.13)+.02,-P/2+.03,P/2-.03,0,H-.04,w,.006))
    o.append(caixa('trava',-L/2+.13,L/2-.13,-.018,.018,H-.13,H-.04,w,.005)); return grupo(o,x,y,rot)
MOVEIS={ # chave: (o que desenha, giro que deixa o lado maior de frente)
 'sofa-largo':lambda r=0:sofa('#C9BEA9',0,0,r),'banco-reto':lambda r=0:banco(0,0,r),
 'poltrona-giro':lambda r=0:peca('mid_century_lounge_chair',rot=r),'poltrona-ripa':lambda r=0:peca('modern_arm_chair_01',rot=r),
 'mesa-quina':lambda r=0:peca('modern_coffee_table_01',rot=r+90),'mesa-laco':lambda r=0:peca('coffee_table_round_01',rot=r),
 'mesa-vao':lambda r=0:peca('side_table_01',rot=r),'mesa-quatro':lambda r=0:peca('wooden_table_02',rot=r),
 'rack-veneziana':lambda r=0:peca('modern_wooden_cabinet',rot=r),'estante-andar':lambda r=0:peca('drawer_cabinet',rot=r),
 'estante-nicho':lambda r=0:peca('wooden_display_shelves_01',rot=r+90),'gaveteiro-arquivo':lambda r=0:peca('vintage_wooden_drawer_01',rot=r)}
def quadro(x,z,k=1.2):
    e=peca('hanging_picture_frame_02',x,-.02,z,0,k); dx,_,dz=e['dim']
    m=bpy.data.materials.new('arte'); m.use_nodes=True; i=m.node_tree.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(PH+'/tex/arte.png'); m.node_tree.links.new(i.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,-.028,z+dz*k/2),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(dx*k*.80,dz*k*.72,1); o.data.materials.append(m)
def sala_base(cor,exp=.45,piso_m=None):
    P=parede(cor); caixa('parede',-12,12,0,.1,0,8,P); piso(-12,12,mult=piso_m); rodape(-12,12,P); mundo('#dfe7f0',1.0); bpy.context.scene.view_settings.exposure=exp
    area(-5,-6,4,5,190,(0,0,1),'#e8f0ff'); area(6,-7,3.5,4,90,(1,0,.8),'#fff1de')
def heroi(tinta,ret,q,noite=False):
    w,h=((1080,1620) if ret else (2776,1350)); s=zera(int(180*q) or 24,int(w*q**.5),int(h*q**.5)); sala_base(TINTA[tinta])
    sofa('#DDD3C2',.75,-.56); tapete(-.9,2.6,-2.3,-.5,'#E6DFD0'); peca('modern_coffee_table_01',.62,-1.65,.022,90)
    peca('mid_century_lounge_chair',2.62,-1.15,0,-30); peca('potted_plant_02',-.85,-.42,0,20,1.15)
    peca('ceramic_vase_01',.95,-1.62,.412); peca('wooden_bowl_01',.3,-1.66,.412)
    lx=1.95 if ret else 2.62; lamp=peca('modern_ceiling_lamp_01',lx,-1.0,1.95)
    if noite:
        mundo('#5a74a8',.16); s.view_settings.exposure=1.05
        for o in list(bpy.data.objects):
            if o.type=='LIGHT': bpy.data.objects.remove(o)
        l=bpy.data.lights.new('b','POINT'); l.energy=60; l.color=srgb('#FFDDB0')[:3]; l.shadow_soft_size=.18; o=bpy.data.objects.new('b',l); bpy.context.collection.objects.link(o); o.location=(lx,-1.0,2.15)
        for q2 in lamp.children_recursive:
            q2.visible_shadow=False
            if q2.type!='MESH': continue
            for sl in q2.material_slots:
                if not ('glass' in sl.material.name or 'globe' in sl.material.name): continue
                nt=sl.material.node_tree; nt.nodes.clear(); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=srgb('#FFD9A6'); em.inputs[1].default_value=2.2; sa=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],sa.inputs[0])
        area(-5,-6,4,5,42,(0,0,1),'#a9c0f5')
    else:
        so=sol(48,-52,6.2); janela(2.0 if not ret else 1.5,1.45,2.7,2.7,3,3,so,4.5)
    if ret: camera(1.0,1.3,9,3.35,.085)
    else: camera(-.275,1.3,9,7.75,.0104)
    render(R+f'topo-{"noite" if noite else tinta}{"-cel" if ret else ""}.png')
def ambiente(n,q):
    s=zera(int(160*q) or 24,int(1800*q**.5),int(1200*q**.5))
    if n=='estar':
        sala_base('#7F8A55'); peca('modern_wooden_cabinet',.35,-.30); peca('modern_arm_chair_01',-1.45,-1.15,0,28); tapete(-1.9,1.5,-2.2,-.6,'#E9E2D2'); peca('coffee_table_round_01',.45,-1.45,.022)
        peca('ceramic_vase_01',1.2,-.3,.68); peca('ceramic_vase_03',.98,-.28,.68,30); quadro(-.25,1.12); peca('potted_plant_02',1.95,-.45,0,60,1.2)
        so=sol(50,40,6); janela(.6,1.5,2.4,2.2,2,3,so,4.5)
    if n=='leitura':
        sala_base('#E3B95A',.35); peca('drawer_cabinet',-1.15,-.28); peca('mid_century_lounge_chair',.45,-.95,0,-22); peca('side_table_01',1.45,-.75,0,8); peca('ceramic_vase_01',1.45,-.75,.551); tapete(-.55,2.0,-1.9,-.35,'#EFE9DC')
        peca('modern_ceiling_lamp_01',1.4,-.75,1.65); peca('ceramic_vase_02',-1.38,-.28,1.108); peca('wooden_bowl_01',-1.0,-.28,1.45)
        so=sol(50,-46,5.5); janela(.4,1.5,2.0,2.4,2,4,so,4.5)
    if n=='jantar':
        sala_base('#D08F86',.42); peca('wooden_table_02',0,-1.0); banco(.05,-1.62,0); peca('modern_ceiling_lamp_01',0,-1.0,1.55); peca('wooden_bowl_01',.12,-1.0,.80); peca('ceramic_vase_01',-.3,-.95,.80); peca('wooden_display_shelves_01',1.42,-.22,0,90); peca('potted_plant_02',-1.65,-.5,0,0,1.25)
        so=sol(48,-40,5.6); janela(-.6,1.5,2.4,2.1,3,2,so,4.5)
    if n=='trabalho':
        sala_base('#4F7E99',.55); peca('wooden_table_02',.75,-.42); peca('desk_lamp_arm_01',1.1,-.35,.80,150,.8); peca('vintage_wooden_drawer_01',-1.05,-.54); peca('ceramic_vase_01',-1.55,-.5,1.09); quadro(-.85,1.5,1.1); peca('modern_arm_chair_01',.55,-1.35,0,160); tapete(-.5,1.9,-2.2,-.75,'#D9C7A6'); peca('wooden_bowl_01',.45,-.4,.80)
        so=sol(50,48,6.2); janela(.2,1.5,2.6,2.2,3,2,so,4.5)
    camera(.1,1.25,8,4.45,-.055); render(R+f'casa-{n}.png')
def limites(objs=None):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); p=[]
    for o in bpy.data.objects:
        if o.type=='MESH' and not o.get('fora'):
            e=o.evaluated_get(dg); p+=[e.matrix_world@Vector(c) for c in e.bound_box]
    return [min(v[i] for v in p) for i in range(3)],[max(v[i] for v in p) for i in range(3)]
def recorte(k,modo,q):
    import json
    s=zera(int(150*q) or 24,100,100,True); s.view_settings.exposure=.5; mundo('#eef2f6',.85); giro={'frente':0,'tres':-32,'perto':-32}[modo]
    if k in('mesa-quina',): giro=giro if modo=='frente' else -28
    MOVEIS[k](giro); a,b=limites(); 
    if modo=='frente':
        for o in bpy.data.objects:
            if o.type=='EMPTY' and o.parent is None: o.location.y-=b[1]+.02
        W=b[0]-a[0]; H=b[2]-a[2]; m=.16; L=W+2*m; A=H+m; ppm=520*q**.5
        p=caixa('pc',-9,9,0,.02,-1,9,mat('x','#ffffff')); p['fora']=1; p.is_shadow_catcher=True
        s.render.resolution_x=round(L*ppm); s.render.resolution_y=round(A*ppm); camera((a[0]+b[0])/2,A/2,8,L,0,True)
        # ortografica: a escala vale para o lado maior
        bpy.context.scene.camera.data.sensor_fit='HORIZONTAL'
        json.dump({'larg':round(W*100),'alt':round(H*100),'prof':round((b[1]-a[1])*100),'imgL':L,'imgA':A,'m':m},open(R+f'{k}.json','w'))
        sol(42,-30,1.5); mundo('#eef2f6',1.35); area(-3,-4,4,4,60,(0,0,.5))
    else:
        f=caixa('fc',-9,9,-9,9,-.02,0,mat('x','#ffffff')); f['fora']=1; f.is_shadow_catcher=True
        sol(38,-55,2.6); area(3,-4,3.5,4,110,(0,0,.5)); area(-4,-3,2.5,3,60,(0,0,.5),'#e8f0ff')
        c=[(a[i]+b[i])/2 for i in range(3)]; d=max(b[0]-a[0],(b[2]-a[2])*1.15,.5)
        s.render.resolution_x=round(1100*q**.5); s.render.resolution_y=round(880*q**.5)
        if modo=='tres': o=camera(c[0],c[2]+d*.62,0,1,0,False,(c[0]+d*.02,c[1],c[2]-.02*d),y=c[1]-d*4.2); o.data.lens=36*4.2/1.42
        else: o=camera(c[0]+d*.55,b[2]+d*.45,0,1,0,False,(c[0]+d*.16,c[1]-.1*d,a[2]+(b[2]-a[2])*.72),y=c[1]-d*2.0); o.data.lens=36*2.2/.62
    render(R+f'{modo}-{k}.png')
for t in sys.argv[sys.argv.index('--')+1:]:
    p=t.split(':'); q=float(p[-1])
    if p[0]=='heroi': heroi(p[1],p[2]=='cel',q)
    if p[0]=='noite': heroi('azul',p[1]=='cel',q,True)
    if p[0]=='casa': ambiente(p[1],q)
    if p[0]=='rec': recorte(p[1],p[2],q)
