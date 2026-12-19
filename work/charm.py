import bpy, json, math, os
from math import sin,cos,pi
# Rounded, slightly pinched heart with subdivision-smoothed lobes.
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[]; faces=[]; N=40
for k in range(-6,7):
    theta=k*pi/12.5
    for i in range(N):
        t=i*2*pi/N
        x=sin(t)**3
        y=(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2)/16
        verts.append((x*cos(theta), y*cos(theta), sin(theta)*(.39+.11*abs(x))))
for k in range(12):
    for i in range(N):
        a=k*N+i;b=k*N+(i+1)%N
        faces.append((a,a+N,b+N,b))
faces.extend([tuple(range(N)),tuple(reversed(range(12*N,13*N)))])
m=bpy.data.meshes.new("Bonbon");m.from_pydata(verts,[],faces)
o=bpy.data.objects.new("Bonbon",m);bpy.context.collection.objects.link(o)
o.modifiers.new('Sugar','SUBSURF').levels=1
ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
ev.calc_loop_triangles()
with open(os.path.join(os.path.dirname(__file__),'heart.json'),'w') as f:
    json.dump(dict(p=[round(v,4) for vert in ev.vertices for v in vert.co],i=[i for t in ev.loop_triangles for i in t.vertices]),f)
