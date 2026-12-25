# Vellora: o corpo de manequim e as roupas (Blender 4.5 com a extensao MPFB)
import bpy,sys,os,math,glob
from mathutils import Vector,Matrix
S=os.environ['VELLORA'].replace('\\','/')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def limpa():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def ativa(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def corpo():
    m=TargetService.get_default_macro_info_dict(); m.update(gender=0.0,age=.5,muscle=.45,weight=.32,proportions=1.0,height=.72,cupsize=.42,firmness=.75,race=dict(asian=0.,caucasian=1.,african=0.))
    h=HumanService.create_human(macro_detail_dict=m); r=HumanService.add_builtin_rig(h,'default'); return h,r
def pose(r,abre=33):
    bpy.context.view_layer.objects.active=r; bpy.ops.object.mode_set(mode='POSE'); 
    def gira(n,eixo,g):
        b=r.pose.bones[n]; M=b.matrix.copy(); p=M.translation.copy(); b.matrix=Matrix.Translation(p)@Matrix.Rotation(math.radians(g),4,eixo)@Matrix.Translation(-p)@M; bpy.context.view_layer.update()
    for s,l in ((1,'L'),(-1,'R')): gira('upperarm01.'+l,'Y',s*abre); gira('lowerarm01.'+l,'Y',s*4); gira('lowerarm01.'+l,'X',-10)
    bpy.ops.object.mode_set(mode='OBJECT')
def veste(h,nome):
    f=glob.glob(f'{S}/dados/clothes/{nome}/*.mhclo')[0]; return HumanService.add_mhclo_asset(f,h,asset_type='Clothes',subdiv_levels=0,material_type='NONE')
def assa(o,sub=0):
    """aplica pose e modificadores: vira malha parada"""
    dg=bpy.context.evaluated_depsgraph_get()
    if sub: x=o.modifiers.new('s','SUBSURF'); x.levels=x.render_levels=sub; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n=bpy.data.objects.new(o.name+'_p',me); n.matrix_world=o.matrix_world; bpy.context.collection.objects.link(n)
    for p in me.polygons: p.use_smooth=True
    return n
def tecido(cor,rough=.6,sheen=.3,normal=None,forca=.8,metal=0,trama=None,aniso=0):
    m=bpy.data.materials.new('t'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Base Color'].default_value=srgb(cor); b.inputs['Roughness'].default_value=rough; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Metallic'].default_value=metal
    b.inputs['Specular IOR Level'].default_value=.32 if sheen else .5; b.inputs['Sheen Roughness'].default_value=.35
    if sheen: # trama fina do tecido
        co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(420,420,900); l.new(co.outputs['Object'],mp.inputs[0]); ru=n.new('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value=1; l.new(mp.outputs[0],ru.inputs[0])
        mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=rough-.1; mr.inputs['To Max'].default_value=rough+.12; l.new(ru.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],b.inputs['Roughness'])
    if normal:
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(normal,check_existing=True); t.image.colorspace_settings.name='Non-Color'; k=n.new('ShaderNodeNormalMap'); k.inputs[0].default_value=forca; l.new(t.outputs[0],k.inputs[1]); l.new(k.outputs[0],b.inputs['Normal'])
    m.use_backface_culling=False; return m
def pinta(o,m): o.data.materials.clear(); o.data.materials.append(m)
def normal_de(nome):
    L=[x for x in glob.glob(f'{S}/dados/clothes/{nome}/*.png') if any(k in os.path.basename(x).lower() for k in('norm','nrm'))]; return L[0] if L else None
