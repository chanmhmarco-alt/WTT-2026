"""Make stylised, solid display props. Run blender -b -t 2 --python tools/props.py from the project root."""
import bpy,bmesh,math,os
bpy.ops.wm.read_factory_settings(use_empty=True)
paints=[]
def paint(name,hex,metal,rough):
 m=bpy.data.materials.new(name);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=tuple((int(hex[k:k+2],16)/255)**2.2 for k in (0,2,4))+(1,)
 bs.inputs['Metallic'].default_value=metal
 bs.inputs['Roughness'].default_value=rough
 paints.append(m)
 return len(paints)-1
ink=paint('Obsidian','202633',.36,.38)
steel=paint('Pewter','627389',.61,.28)
gold=paint('Champagne','ebb763',.6,.24)
grip=paint('Rubber','10141c',.06,.8)
wood=paint('Walnut','a75028',.07,.48)
silver=paint('Satin','c3d5db',.62,.27)
teal=paint('Seafoam','4bcdba',.21,.28)
def panel(points,d,m,y=0,r=.003):
 b=bmesh.new()
 a=[[b.verts.new((x,y+u*d/2,z)) for x,z in points] for u in (-1,1)]
 for i in range(len(points)):b.faces.new([a[0][i-1],a[0][i],a[1][i],a[1][i-1]])
 for f in a:b.faces.new(f)
 bmesh.ops.recalc_face_normals(b,faces=list(b.faces))
 if r:bmesh.ops.bevel(b,geom=list(b.edges),offset=min(r,d*.32),segments=2,clamp_overlap=True,affect='EDGES')
 for f in b.faces:f.material_index=m
 temp=bpy.data.meshes.new('panel');b.to_mesh(temp);b.free();mesh.from_mesh(temp);bpy.data.meshes.remove(temp)
def block(x,z,w,h,d,c,y=0,r=.003):
 panel([(x-w/2,z-h/2),(x+w/2,z-h/2),(x+w/2,z+h/2),(x-w/2,z+h/2)],d,c,y,r)
def disc(x,z,r,d,c,y=0,N=16):
 panel([(x+math.cos(j*math.tau/N)*r,z+math.sin(j*math.tau/N)*r) for j in range(N)],d,c,y,.001)
for i in range(1,14):
 mesh=bmesh.new()
 trim=teal if i in [8,11,12] else gold
 if i==1:
  panel([(-.085,-.018),(.08,-.025),(.255,.012),(.19,.036),(.065,.035),(-.085,.02)],.017,silver)
  panel([(.074,-.009),(.235,.013),(.18,.028),(.074,.029)],.019,steel)
  block(0,0,.154,.044,.035,grip);block(.07,0,.014,.103,.039,gold)
  for j in range(9):block(-.06+j*.014,0,.007,.042,.039,ink)
  for x in [-.064,.049]:disc(x,0,.006,.043,gold)
 elif i==13:
  for s in [-1,1]:
   block(s*.124,.178,.087,.144,.12,ink)
   for j in range(4):block(s*.124,.16+j*.012,.088,.005,.126,steel)
  block(0,-.047,.416,.387,.17,grip,r=.03)
  for j in range(6):block(0,.085-j*.054,.393,.047,.194,steel if j%2 else ink)
  block(0,.064,.125,.04,.202,gold)
 else:
  long=i in [5,6,7,8,9,10]
  walnut=i in [5,7]
  body=[0,0,.215,.242,.283,.67,.46,.68,.65,.39,.83,.222,.266][i]
  coat=gold if i==3 else silver if i==4 else steel if i in (5,8,10) else ink
  block(.02,.061,.16,.079,.053,ink)
  panel([(-.052,-.092),(.009,-.092),(.041,.053),(-.023,.052)],.043,wood if i==4 else grip)
  for j in range(9):block(-.016+j*.002,-.071+j*.011,.052,.004,.047,ink if j!=1 else trim)
  block(-.023,-.092,.068,.014,.052,steel)
  block(.067,-.009,.08,.011,.018,steel);block(.106,.016,.011,.057,.02,steel)
  L=body*(.49 if long else .76)
  block(L/2-.047,.109,L+.03,.062,.059,coat,r=.008)
  block(body*.5,.115,body,.033,.034,ink)
  block(body-.014,.115,.028,.043,.044,steel)
  block(.015,.076,.148,.006,.06,trim)
  for j in range(8):block(-.046+j*.008,.11,.004,.034,.061,grip)
  for x in [.052,.12]:
   disc(x,.1,.009,.061,steel);disc(x,.1,.004,.064,trim)
  block(.105,.145,.063,.012,.022,ink)
  if i==4:disc(.1,.075,.053,.069,steel);disc(.1,.075,.033,.071,gold)
  if long:
   panel([(-.043,.126),(-.31,.104),(-.32,-.016),(-.276,-.012),(-.174,.054),(-.043,.068)],.054,wood if walnut else ink,r=.007)
   block(-.312,.04,.025,.129,.06,grip)
   panel([(-.08,.102),(-.277,.089),(-.274,.048),(-.163,.075),(-.08,.083)],.056,coat)
   block(body*.66,.085,body*.31,.083,.066,wood if walnut else steel,r=.012)
   for j in range(10):block(body*(.54+j*.025),.08,.006,.048,.068,grip if not walnut else wood)
   for j in range(12):block(.035+j*.018,.151,.011,.015,.042,steel)
   if i in [7,8,9,10]:
    panel([(.123,.054),(.21,.054),(.213,-.034),(.246,-.123),(.182,-.15),(.137,-.051)],.046,ink)
    for j in range(3):block(.151+j*.018,-.012,.006,.072,.048,steel)
   if i==10:
    block(.134,.193,.28,.053,.055,ink);block(.25,.193,.084,.079,.082,steel);block(.274,.193,.009,.081,.083,gold)
   if walnut:
    for j in range(5):block(-.21,.068+j*.006,.105,.002,.058,wood)
  else:
   for j in range(3):block(.132+j*.012,.117,.006,.023,.062,trim)
 g=bpy.data.meshes.new('Vanguard')
 for m in paints:g.materials.append(m)
 mesh.to_mesh(g);mesh.free()
 obj=bpy.data.objects.new('VG%02d'%i,g);bpy.context.collection.objects.link(obj)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/openworld_la/vanguard.glb'),export_format='GLB')
