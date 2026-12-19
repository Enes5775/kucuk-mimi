import bpy, os, json, base64, math
from mathutils import Vector,Quaternion
root=os.path.dirname(os.path.abspath(__file__))
D=json.load(open(os.path.join(root,'scene.json'),encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=24
scene.frame_end=D['f']-2
scene.render.resolution_x=1600
scene.render.resolution_y=960
scene.view_settings.view_transform='Standard'
world=bpy.data.worlds.new('Soft peach')
world.color=(.65,.5,.52)
scene.world=world
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.device='CPU'
scene.cycles.use_denoising=True
def make(name,data=None):
    o=bpy.data.objects.new(name,data)
    scene.collection.objects.link(o)
    if not data:o.empty_display_size=.11
    return o
def vecs(lst,n):return list(zip(*[iter(lst)]*n))
maps={}
for k,b64 in D['maps'].items():
    p=os.path.join(root,'map'+k+'.png')
    open(p,'wb').write(base64.b64decode(b64))
    im=bpy.data.images.load(p)
    im.pack()
    maps[k]=im
mats={}
for k,m in D['mats'].items():
    mat=bpy.data.materials.new('Mimi '+k)
    mats[k]=mat
    mat.diffuse_color=(*m['rgb'],m['alpha'])
    mat.use_nodes=True
    tree=mat.node_tree
    bs=tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=mat.diffuse_color
    bs.inputs['Roughness'].default_value=.66
    bs.inputs['Alpha'].default_value=m['alpha']
    col=None
    if m.get('vc'):
        node=tree.nodes.new('ShaderNodeVertexColor');node.layer_name='color'
        col=node.outputs[0]
    if 'map' in m:
        node=tree.nodes.new('ShaderNodeTexImage');node.image=maps[str(m['map'])]
        col=node.outputs[0]
        if m['alpha']==1:tree.links.new(node.outputs[1],bs.inputs['Alpha'])
        else:
            bs.inputs['Alpha'].default_value=0
        if m['repeat']!=[1,1]:
            uv=tree.nodes.new('ShaderNodeTexCoord');mul=tree.nodes.new('ShaderNodeVectorMath')
            mul.operation='MULTIPLY';mul.inputs[1].default_value=(*m['repeat'],1)
            tree.links.new(uv.outputs['UV'],mul.inputs[0]);tree.links.new(mul.outputs[0],node.inputs[0])
    if col is not None:tree.links.new(col,bs.inputs['Base Color'])
    if m.get('lit') and col is not None:
        tree.links.new(col,bs.inputs['Emission Color'])
        bs.inputs['Emission Strength'].default_value=.72
    if col is not None:node.location=(-400,70)
meshes={}
def mesh(k):
    if k in meshes:return meshes[k]
    data=D['shapes'][str(k)]
    g=bpy.data.meshes.new('Form '+str(k))
    p=vecs(data['p'],3)
    g.from_pydata(p,[],vecs(data['i'] or range(len(p)),3))
    if data['c']:
        attr=g.color_attributes.new(name='color',type='FLOAT_COLOR',domain='POINT')
        attr.data.foreach_set('color',[v for c in vecs(data['c'],3) for v in (*c,1.)])
    if data['uv']:
        uv=g.uv_layers.new(name='UV')
        vals=vecs(data['uv'],2)
        uv.data.foreach_set('uv',[v for l in g.loops for v in vals[l.vertex_index]])
    g.polygons.foreach_set('use_smooth',[True]*len(g.polygons))
    g.materials.append(None)
    meshes[k]=g
    return g
objects=[]
for n in D['nodes']:
    if 'g' in n:
        o=make(n['name'],mesh(n['g']))
        o.material_slots[0].link='OBJECT'
        o.material_slots[0].material=mats[str(n['m'])]
    else:o=make(n['name'])
    if n['parent']>=0:o.parent=objects[n['parent']]
    objects.append(o)
nodes=D['nodes']
idx={n['name']:i for i,n in enumerate(nodes)}
bones=['body','head','tail','arms.L','arms.R','feet.L','feet.R','ears.L','ears.R']
rig=make('Mimi • Rig',bpy.data.armatures.new('Mimi'))
rig.parent=objects[idx['root']]
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
edit=rig.data.edit_bones
for key in bones:
    n=nodes[idx[key]]
    b=edit.new(key)
    if key!='body':b.parent=edit[nodes[n['parent']]['name']]
    b.head=Vector(n['t'][:3])+(b.parent.head if b.parent else Vector((0,0,0)))
    b.tail=b.head+Vector((0,.25,0))
bpy.ops.object.mode_set(mode='OBJECT')
def apply(o,t,origin,frame=None):
    o.rotation_mode='QUATERNION'
    o.location=Vector(t[:3])-origin
    o.rotation_quaternion=Quaternion((t[6],*t[3:6]))
    o.scale=t[7:10] if t[10] else (0,0,0)
    if frame:
        for key in ('location','rotation_quaternion','scale'):o.keyframe_insert(data_path=key,frame=frame)
for n,o in zip(nodes,objects):
    origin=Vector((0,0,0))
    if n['name'] in bones:
        o.parent=rig;o.parent_type='BONE';o.parent_bone=n['name']
        o.location=(0,-.25,0)
        o=rig.pose.bones[n['name']]
        origin=Vector(n['t'][:3])
    apply(o,n['t'],origin)
    for f,t in n.get('frames',[]):apply(o,t,origin,f)
objects[0].rotation_mode='XYZ'
objects[0].rotation_euler.x=math.pi/2
for label,f in D['clips']:scene.timeline_markers.new(label,frame=f)
cam=make('Mimi • Camera',bpy.data.cameras.new('Portrait'))
cam.location=(0,-10,4.25)
cam.rotation_euler=(Vector((0,0,1.54))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=8.5;scene.camera=cam
for pos,power in [((-3,-4,7),500),((4,-3,4),210),((1,2,5),320)]:
    light=make('Softbox',bpy.data.lights.new('Diffusion','AREA'))
    light.location=pos;light.data.energy=power;light.data.shape='DISK';light.data.size=4.5
    light.rotation_euler=(Vector((0,0,1.5))-light.location).to_track_quat('-Z','Y').to_euler()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        v=area.spaces.active
        v.overlay.show_overlays=False
        v.region_3d.view_perspective='CAMERA'
        v.shading.type='SOLID';v.shading.color_type='TEXTURE'
scene.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
print('scene',len(objects),'rig',list(rig.pose.bones.keys()),'clips',D['clips'])
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(root,'../outputs/Mimi.blend')),compress=True)
