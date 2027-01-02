"""Run blender -b --python tools/claude_signs.py from the repo root."""
import bpy, os, math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
root=bpy.context.collection
def finish(obj,width,depth,x,y,z):
    root.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    mesh=obj.data
    lo,hi=[Vector(tuple(f(v.co[k] for v in mesh.vertices) for k in range(3))) for f in (min,max)]
    scale=width/(hi.x-lo.x)
    for vert in mesh.vertices:
        v=vert.co-(lo+hi)*.5
        vert.co=(v.x*scale,-depth*v.z/(hi.z-lo.z),v.y*scale)
    mesh.update()
    for kind in ['Return','Face','Rim']:
        mesh.materials.append(bpy.data.materials.new(obj.name+kind))
    for poly in mesh.polygons:
        poly.material_index=1 if poly.normal.y<-.997 else 2 if poly.normal.y<-.12 else 0
    obj.location=(x,-z,y)
    obj.select_set(False)
for name,text,w,h,x,y,z,bold in [('Entrance','ANTHROPIC',48,1.12,0,26.38,107,True),('Library','Claude',20,.52,-87,45,79.3,False)]:
    curve=bpy.data.curves.new(name,'FONT')
    curve.body=text
    curve.space_character=1.36 if bold else 1.02
    curve.font=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSerif-'+('Bold' if bold else 'Regular')+'.ttf')
    curve.extrude=.05
    curve.bevel_depth=.006
    curve.bevel_resolution=2
    curve.resolution_u=8
    finish(bpy.data.objects.new(name,curve),w,h,x,y,z)
# Continuous silhouette and bevel, so rays never overlap one another.
c=bpy.data.curves.new('Emblem','CURVE')
c.dimensions='2D'
c.fill_mode='BOTH'
c.extrude=.68
c.bevel_depth=.15
c.bevel_resolution=3
p=c.splines.new('POLY')
pts=[]
for j in range(12):
    a=math.tau*j/12+.19
    r=15+.57*math.sin(j*12.17)
    for offset,rad in [(-math.pi/12,5.7),(-.096,r-.21),(.092,r+.15)]:
        pts.append((rad*math.cos(a+offset),rad*math.sin(a+offset),0,1))
p.points.add(len(pts)-1)
for v,pos in zip(p.points,pts):v.co=pos
p.use_cyclic_u=True
finish(bpy.data.objects.new('Emblem',c),26,3.3,9,68,41.3)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/openworld_la/claude-signs.glb'),export_format='GLB')
