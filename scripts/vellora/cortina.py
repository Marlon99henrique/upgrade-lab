import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from corpo import *
from mathutils import noise
limpa(); COR='#B9A9C6'
def cortina(x0,x1,y,n,amp,sem):
    N,M=n*22,40; vs=[]; fs=[]
    for j in range(M+1):
        z=.015+2.75*j/M; ab=1-.35*j/M
        for i in range(N+1):
            u=i/N; f=noise.noise(Vector((u*n*.55+sem,z*.25,0)))*1.7; a=2*math.pi*(u*n+f*.5)
            vs.append((x0+(x1-x0)*u+.35*amp*math.sin(2*a)*ab,y+amp*math.sin(a)*ab*(1+.5*noise.noise(Vector((u*n+sem,z*.5,3)))),z))
    for j in range(M):
        for i in range(N): fs.append((j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i))
    me=bpy.data.meshes.new('c'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=True
    pinta(o,tecido(COR,.8,.6)); return o
cortina(-3.6,3.6,.9,30,.055,2)
bpy.ops.mesh.primitive_plane_add(size=30); pinta(bpy.context.object,tecido('#A897B6',.42,0))
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=64; s.cycles.use_denoising=True; s.render.resolution_x,s.render.resolution_y=2000,1125
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=srgb('#EFE8F2'); w.node_tree.nodes['Background'].inputs[1].default_value=.75
def area(loc,e,t,alvo,cor='#FFF6EC'):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=t; l.color=srgb(cor)[:3]; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-3.4,-2.4,2.9),210,1.2,(0,.9,1)); area((3.4,-3,2.4),60,2,(1,.9,1),'#E6DDFF')
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); s.camera=o; D=7; o.location=(0,-D,1.0); o.rotation_euler=(math.pi/2,0,0); c.sensor_fit='VERTICAL'; c.sensor_height=36; c.lens=36*D/1.98; c.shift_y=-.06
s.view_settings.view_transform='AgX'; s.view_settings.exposure=.5; s.render.filepath=S+'/r/cortina.png'; bpy.ops.render.render(write_still=True)
