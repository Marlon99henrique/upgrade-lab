# estudio da Vitta: parede em y=0, chao em z=0, camera olha de -y para +y
import bpy,math,os,sys
from mathutils import Vector,Matrix,noise
PH=os.environ['VITTA']+'/ph'
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def zera(samples=64,w=1600,h=900,transp=False,threads=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=samples; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.adaptive_threshold=.02
    c.max_bounces=6; c.caustics_reflective=c.caustics_refractive=False
    s.render.resolution_x,s.render.resolution_y=w,h; s.render.film_transparent=transp
    if threads: s.render.threads_mode='FIXED'; s.render.threads=threads
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if transp else 'RGB'
    return s
def mundo(cor='#dfe8f2',f=.5):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=srgb(cor); b.inputs[1].default_value=f
def mat(nome,cor='#ffffff',rough=.6,tex=None,esc=1,mult=None,bump=1,metal=0,sheen=0,mistura=1):
    m=bpy.data.materials.new(nome); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    if not tex: b.inputs['Base Color'].default_value=srgb(cor); return m
    co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(esc,esc,esc); l.new(co.outputs['Object'],mp.inputs[0])
    def im(k,cs):
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'{PH}/tex/{tex}_{k}.jpg',check_existing=True); t.image.colorspace_settings.name=cs; t.projection='BOX'; t.projection_blend=.25; l.new(mp.outputs[0],t.inputs[0]); return t
    d=im('Diffuse','sRGB'); saida=d.outputs[0]
    if mult: # so a trama da textura, com a cor escolhida
        bw=n.new('ShaderNodeRGBToBW'); l.new(saida,bw.inputs[0]); r=n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.1; r.inputs['From Max'].default_value=.7; r.inputs['To Min'].default_value=.45; r.inputs['To Max'].default_value=1.25; l.new(bw.outputs[0],r.inputs[0])
        x=n.new('ShaderNodeVectorMath'); x.operation='SCALE'; x.inputs[0].default_value=srgb(mult)[:3]; l.new(r.outputs[0],x.inputs['Scale']); saida=x.outputs[0]
    l.new(saida,b.inputs['Base Color'])
    nm=n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=bump; l.new(im('nor_gl','Non-Color').outputs[0],nm.inputs[1])
    if bump: l.new(nm.outputs[0],b.inputs['Normal'])
    return m
def parede(cor):
    m=bpy.data.materials.new('parede'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Base Color'].default_value=srgb(cor); b.inputs['Roughness'].default_value=.85
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=55; t.inputs['Detail'].default_value=6; co=n.new('ShaderNodeTexCoord'); l.new(co.outputs['Object'],t.inputs[0])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; bp.inputs['Distance'].default_value=.01; l.new(t.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal']); return m
def caixa(nome,x0,x1,y0,y1,z0,z1,m,bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.name=nome; o.scale=(x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(location=False,scale=True); o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; bpy.ops.object.shade_smooth()
    return o
def almofada(cx,cy,cz,a,b,c,m,e=.22,ez=.5,rot=(0,0,0),semente=0,rug=.012):
    """almofada macia: superelipsoide com amassado leve e vivo na costura"""
    N,M=140,60; vs=[];fs=[]
    p=lambda t,k: math.copysign(abs(t)**k,t)
    for j in range(M+1):
        v=-math.pi/2+math.pi*j/M
        for i in range(N):
            u=2*math.pi*i/N
            P=Vector((a*p(math.cos(v),ez)*p(math.cos(u),e),b*p(math.cos(v),ez)*p(math.sin(u),e),c*p(math.sin(v),ez)))
            q=Vector((P.x*3.1+semente*7,P.y*3.1,P.z*2)); r=noise.noise(q)*rug+noise.noise(q*3.1)*rug*.35
            vs.append(P*(1+0)+P.normalized()*r)
    for j in range(M):
        for i in range(N): fs.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    me=bpy.data.meshes.new('alm'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('alm',me); bpy.context.collection.objects.link(o); me.materials.append(m)
    for f in me.polygons: f.use_smooth=True
    cu=bpy.data.curves.new('vivo','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0045; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); L=vs[(M//2)*N:(M//2+1)*N]; sp.points.add(N-1); sp.use_cyclic_u=True
    for i,P in enumerate(L): sp.points[i].co=(*(P*1.002),1)
    k=bpy.data.objects.new('vivo',cu); cu.materials.append(m); bpy.context.collection.objects.link(k); k.parent=o
    o.location=(cx,cy,cz); o.rotation_euler=rot; return o
def grupo(objs,x=0,y=0,rot=0):
    e=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,math.radians(rot)); return e
def sofa(cor='#D9D3C6',x=0,y=0,rot=0):
    """Sofa de 2,20 x 0,92 x 0,80, tres lugares, pes de madeira. y do centro."""
    t=mat('linho',tex='rough_linen',esc=2.2,mult=cor,rough=.9,bump=.8,sheen=.3); w=mat('carvalho',tex='oak_veneer_01',esc=1.5,rough=.45,bump=.4)
    L,P=2.20,.92; o=[]
    o.append(caixa('base',-L/2+.03,L/2-.03,-P/2+.05,P/2-.02,.16,.31,t,.035))
    for s in (-1,1): o.append(almofada(s*(L/2-.10),0,.375,.105,P/2,.225,t,.28,.3,semente=s,rug=.004))
    o.append(almofada(0,P/2-.11,.52,L/2-.19,.11,.26,t,.2,.35,semente=5,rug=.005))
    lar=(L-.40)/2
    for i,s in enumerate((-1,1)):
        o.append(almofada(s*lar/2,-.09,.395,lar/2-.002,.365,.095,t,.16,.42,semente=9+i,rug=.007))
        o.append(almofada(s*lar/2,.20,.635,lar/2-.012,.235,.105,t,.3,.6,rot=(math.radians(76),0,math.radians(s*1.0)),semente=20+i,rug=.016))
    o.append(caixa('trav',-L/2+.06,L/2-.06,-P/2+.09,P/2-.06,.125,.165,w,.006))
    for sx in (-1,1):
        for sy in (-1,1):
            bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.014,radius2=.024,depth=.135,location=(sx*(L/2-.14),sy*(P/2-.14),.067)); q=bpy.context.object; bpy.ops.object.shade_smooth(); q.data.materials.append(w); o.append(q)
    return grupo(o,x,y,rot)
def peca(nome,x=0,y=0,z=0,rot=0,esc=1,so=None):
    """importa um movel da Poly Haven com o meio em x,y e o pe em z"""
    antes=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/{nome}/{nome}.gltf'); novos=[o for o in bpy.data.objects if o not in antes]
    bpy.context.view_layer.update(); pts=[o.matrix_world@Vector(c) for o in novos if o.type=='MESH' for c in o.bound_box]
    mi=[min(p[i] for p in pts) for i in range(3)]; ma=[max(p[i] for p in pts) for i in range(3)]
    e=bpy.data.objects.new(nome,None); bpy.context.collection.objects.link(e)
    for o in novos:
        if o.parent is None: o.location-=Vector(((mi[0]+ma[0])/2,(mi[1]+ma[1])/2,mi[2])); o.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,math.radians(rot)); e.scale=(esc,)*3; e['dim']=[ma[i]-mi[i] for i in range(3)]; return e
def camera(x,z,dist,larg,shift_z=0,orto=False,alvo=None,y=None):
    """camera de frente; larg = metros de largura vistos na parede"""
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
    c.sensor_fit='HORIZONTAL'; c.sensor_width=36
    if orto: c.type='ORTHO'; c.ortho_scale=larg
    else: c.lens=36*dist/larg
    c.shift_y=shift_z; o.location=(x,-dist,z); o.rotation_euler=(math.pi/2,0,0)
    if alvo: o.location=(x,y if y is not None else -dist,z); o.rotation_euler=(Vector(alvo)-o.location).to_track_quat('-Z','Y').to_euler()
    return o
def sol(rx,rz,f=4,cor='#FFE9CC',ang=.6):
    l=bpy.data.lights.new('sol','SUN'); l.energy=f; l.color=srgb(cor)[:3]; l.angle=math.radians(ang); o=bpy.data.objects.new('sol',l); bpy.context.collection.objects.link(o); o.rotation_euler=(math.radians(rx),0,math.radians(rz)); return o
def area(x,y,z,tam,f,alvo,cor='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=f; l.size=tam; l.color=srgb(cor)[:3]; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(Vector(alvo)-o.location).to_track_quat('-Z','Y').to_euler(); return o
def janela(cx,cz,larg,alt,colunas,linhas,solobj,dist=3.2):
    """mascara no caminho do sol: desenha a luz de uma janela na parede, com o centro em cx,cz"""
    d=(solobj.rotation_euler.to_matrix()@Vector((0,0,-1))); c=Vector((cx,0,cz))-d*dist
    m=mat('preto','#000000'); obs=[]
    def b(x0,x1,z0,z1): o=caixa('gobo',c.x+x0,c.x+x1,c.y-.01,c.y+.01,c.z+z0,c.z+z1,m); o.visible_camera=False; o.visible_diffuse=o.visible_glossy=o.visible_transmission=False; obs.append(o)
    G=14; b(-G,-larg/2,-G,G); b(larg/2,G,-G,G); b(-larg/2,larg/2,alt/2,G); b(-larg/2,larg/2,-G,-alt/2)
    # aba no alto: sem ela o sol passa por tras da mascara e corta o chao da frente com uma faixa clara
    z=7.5; y=c.y+d.y/d.z*(z-.0)+.2; o=caixa('gobo',-G,G,y-12,y,z,z+.02,m); o.visible_camera=False; o.visible_diffuse=o.visible_glossy=o.visible_transmission=False; obs.append(o)
    for i in range(1,colunas): x=-larg/2+larg*i/colunas; b(x-.022,x+.022,-alt/2,alt/2)
    for i in range(1,linhas): z=-alt/2+alt*i/linhas; b(-larg/2,larg/2,z-.022,z+.022)
    return obs
def piso(x0,x1,prof=9,tex='herringbone_parquet',esc=.42,mult=None):
    m=mat('piso',tex=tex,esc=esc,rough=.42,bump=.35,mult=mult); return caixa('piso',x0,x1,-prof,0,-.05,0,m)
def tapete(x0,x1,y0,y1,cor): 
    m=mat('tapete',tex='wool_boucle',esc=1.6,mult=cor,rough=1,bump=1.2,sheen=.4); return caixa('tapete',x0,x1,y0,y1,0,.022,m,.01)
def rodape(x0,x1,m): return caixa('rodape',x0,x1,-.016,0,0,.11,m,.004)
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
