"""Generate individual Free City coastal landmarks with Blender in background mode.
blender -b -t 4 -P tools/coast.py -- hall exhibition research rally bay spectrum
Units in the modelling functions are metres, Y up, front +Z.
"""
import bpy, sys, os, math, random, colorsys
from math import sin,cos,tau,pi,sqrt
from mathutils import Vector
from functools import lru_cache
out='assets/openworld_la/coast/'
wanted=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
ice='f9f7ef'; metal='84959e'; warm='ffdc99'; gold='be8347'; ink='1c2636'; glass='6cb1c4'; wood='9f5831'
palette=['2882ff','f33230','ffbc0d','12ba68']
sides=(-1,1)
def begin():
    global bins
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bins={}
    random.seed(24)
@lru_cache(None)
def color(c):
    return tuple((v/255.)**2.2 for v in bytes.fromhex(c))+(1.,)
def mesh(v,f,c,m='Stone',smooth=False):
    vs,fs,cs,ss=bins.setdefault(m,([],[],[],[]))
    n=len(vs)
    vs.extend((x,-z,y) for x,y,z in v)
    fs.extend(tuple(j+n for j in p) for p in f)
    cs.extend([color(c)]*len(v))
    if smooth:ss.extend(range(len(fs)-len(f),len(fs)))
def save(name):
    for mat,(v,f,c,s) in bins.items():
        data=bpy.data.meshes.new(mat)
        data.from_pydata(v,[],f)
        data.update()
        att=data.color_attributes.new(name="Color",type='BYTE_COLOR',domain='POINT')
        att.data.foreach_set('color',[n for a in c for n in a])
        for i in s:data.polygons[i].use_smooth=True
        data.materials.append(bpy.data.materials.new(mat))
        bpy.context.collection.objects.link(bpy.data.objects.new(mat,data))
    path=os.path.abspath(out+name+'.glb')
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_vertex_color='ACTIVE',export_materials='EXPORT',export_yup=True,export_texcoords=False)
    print(name,os.stat(path).st_size)
def box(x,y,z,w,h,d,c,m='Stone',a=0):
    mesh([(x+i*w*cos(a)-j*h*sin(a),y+i*w*sin(a)+j*h*cos(a),z+k*d) for k in (-.5,.5) for j in (-.5,.5) for i in (-.5,.5)],
         [(4,5,7,6),(0,2,3,1),(0,1,5,4),(2,6,7,3),(4,6,2,0),(1,3,7,5)],c,m)
def skin(rows,c,m='Stone',smooth=True):
    n=len(rows[0])
    mesh(sum(rows,[]),[(i,i+1,i+n+1,i+n) for i in range(n*(len(rows)-1)) if (i+1)%n],c,m,smooth)
def profile(x,y,z,p,c,m='Stone',n=36,front=False):
    rows=[]
    for r,h in p:
        rows.append([(x+r*sin(t),y+r*cos(t) if front else y+h,z+h if front else z+r*cos(t)) for t in [tau*i/n for i in range(n+1)]])
    skin(rows,c,m)
def drum(x,y,z,r,h,c,m='Stone',n=32,front=False,r2=None):
    a=r if r2 is None else r2
    profile(x,y,z,[(0,-h/2),(r,-h/2),(r,h/2) if a==r else (a,h/2),(0,h/2)],c,m,n,front)
def ring(x,y,z,r,t,c,m='Light',n=48,front=False):
    profile(x,y,z,[(r+t*cos(j*pi/3),t*sin(j*pi/3)) for j in range(7)],c,m,n,front)
def ball(x,y,z,w,h,d,c,m='Stone',n=12):
    skin([[(x+w*cos(a)*sin(t),y+h*sin(a),z+d*cos(a)*cos(t)) for t in [tau*i/n for i in range(n+1)]] for a in [pi*(2*j/n-.5) for j in range(n//2+1)]],c,m)
def rod(a,b,r,c,m='Metal',n=6,r2=None):
    u=Vector(b)-Vector(a)
    h=u.orthogonal().normalized()
    k=h.cross(u).normalized()
    skin([[Vector(p)+(h*cos(j*tau/n)+k*sin(j*tau/n))*w for j in range(n+1)] for p,w in [(a,r),(b,r2 if r2!=None else r)]],c,m)
@lru_cache(None)
def letters(text,style):
    font=bpy.data.curves.new('Letterpress','FONT')
    font.body=text
    font.font=bpy.data.fonts.load('/usr/share/fonts/truetype/'+style+'.ttf')
    font.extrude=.045;font.bevel_depth=.004;font.bevel_resolution=1;font.resolution_u=5
    obj=bpy.data.objects.new('Type',font)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.update()
    md=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v=[tuple(p.co) for p in md.vertices];f=[tuple(p.vertices) for p in md.polygons]
    bpy.data.objects.remove(obj,do_unlink=True)
    return v,f
sans='open-sans/OpenSans-Semibold'
serif='liberation/LiberationSerif-Regular'
def text(s,x,y,z,w,c=warm,style=sans,m='Light',depth=.38):
    v,f=letters(s,style)
    ax,ay,az=zip(*v)
    scale=w/(max(ax)-min(ax))
    mesh([(x+(i-(max(ax)+min(ax))/2)*scale,y+(j-(max(ay)+min(ay))/2)*scale,z+k*depth/.098) for i,j,k in v],f,c,m)
def google(y,z):
    for s,x,w,i,h in [('G',-14.65,7.4,0,.9),('o',-7.59,5.8,1,0),('o',-1.34,5.8,2,0),('g',4.89,5.8,0,-1.1),('l',9.21,1.22,3,1.15),('e',13.48,5.63,1,0)]:
        text(s,x,y+h,z,w,palette[i],'liberation/LiberationSans-Regular','Enamel',1.04)
# A closed swept slab with a rounded leading edge, shadow reveal, seams and light pipe.
def ribbon(path,t,c=ice,led=warm,cap=True):
    def line(u,h):return [(x*u,y+h,z*u) for x,y,z in path]
    skin([line(.992,-t),line(1,-.85*t),line(1,-.15*t),line(.993,0)],c)
    skin([line(1.001,-.85*t),line(1.001,-.814*t)],led,'Light')
    skin([line(.993,0),line(.91,0)],metal,'Metal')
    if cap:
        for h in (0,-t):
            for a in (0,.5):
                skin([line(a,h),line(a+.5,h)],'b29f88' if h else 'd5d6c9')
    for j in range(0,len(path)-1,4):
        x,y,z=path[j]
        rod((x,y-.17*t,z),(x,y-.76*t,z),.028,'83919a','Metal',4)
def curve(a,b,y,wave=0,k=0,power=.56,n=104):
    def signed(x):return math.copysign(abs(x)**power,x)
    return [(a*signed(sin(t)),y+wave*cos(3*t+k),b*signed(cos(t))) for t in (i*tau/n for i in range(n+1))]
def transom(a,b,y,h,d,trim=metal):
    # Upper levels have recessed glazing, lit slats and a wraparound balustrade.
    p=curve(a,b,y,0,0,d,80)
    skin([p,[(x,Y+h,z) for x,Y,z in p]],'415866','Office')
    for j,(x,Y,z) in enumerate(p[:-1]):
        rod((x,y,z),(x,y+h,z),.13,trim,'Metal')
        if j%5 in (1,2,4):
            box(x*1.004,y+h*.69,z*1.004,.17,h*.46,.17,warm,'Light')
    for j in range(80):
        x,Y,z=p[j];X,_,Z=p[j+1]
        rod((x*1.115,y+1.34,z*1.115),(X*1.115,y+1.34,Z*1.115),.066,trim)
    skin([[(x*1.115,y+dy,z*1.115) for x,Y,z in p] for dy in [0,1.33]],glass,'Glass')
def hall():
    # Clear 54 m deep lobby. Rising cantilevered eaves frame the wordmark.
    for i,(a,b,y,w) in enumerate([(67,37,19,4),(62,34,27,2),(55,30,35,2),(46,25,43,2),(33,18,51,1)]):
        p=curve(a,b,y,w,i*1.29)
        ribbon(p,3 if i==0 else 2.2)
        transom(a*.83,b*.81,y-1,8 if i<4 else 3,.58)
    ribbon(curve(30,17,55),1.2)
    for s in sides:
        for j in range(3):
            x=s*(46+j*2.8)
            rod((x,.1,28),(x+s*(j-1)*5,15.6,25),1.2,ice,'Stone',20,2.4)
            drum(x,.49,28,1.4,.7,metal,'Metal')
        for j in range(3):
            rod((s*14,.2,27.7),(s*(16+4*j),17,28),.24,'c19e71','Metal',12,.48)
        # curved atrium chandelier
        for j in range(16):
            a=tau*j/16+.12*s
            x=12*sin(a)+s*10;z=12*cos(a)+4;y=10+2.3*cos(3*a)
            rod((x,y,z),(x,18,z),.028,metal)
            profile(x,y,z,[(0,-1),(.62,-.65),(.74,-.11),(.5,.5),(.14,1.8),(.02,2.1)],palette[j//4],'Enamel',14)
        for j in range(19):
            x=s*(5+j*2.63)
            box(x,15.1,26.6,.16,6.8,.42,'d6b070','Metal')
        for j in range(10):
            box(s*(20+j*3.25),18.06,4,.14,.15,43,warm,'Light')
    # Front sign fascia follows a very shallow arch
    path=[(x,21.7-.003*x*x,38.4-.0025*x*x) for x in range(-41,42)]
    ribbon([(x,y+7,z) for x,y,z in path],14,ice,warm,False)
    google(23.35,39.3)
    text('B A Y   V I E W     /     0 1',0,10.4,28.1,15,ice)
    for r in [6.45,7.3,8.3]:
        ring(0,8.2,27,r,.14,warm)
    drum(0,8.6,27,8.7,.6,'364354','Metal',64)
    for s in sides:
        for j in range(6):
            a=.59+.32*j
            rod((s*6.45*sin(a),0,27+6.45*cos(a)),(s*6.45*sin(a),8.5,27+6.45*cos(a)),.11,'c19558')
        drum(23*s,1,32,4.7,1.8,ice)
        ring(23*s,1.6,32,4.75,.11,palette[0 if s<0 else 3])
        box(s*23,3.2,32,6,3,.4,ink)
        text('VISIT   /   01',s*23,3.2,32.3,4.8)
    for s in sides:
        for j in range(9):
            x=s*(16+j*3.35)
            box(x,5,-24.7,3.17,10,.5,'815031')
            for dy in [1.7,4,6.3,8.6]:
                box(x,dy,-24.22,3.2,.11,.9,gold,'Metal')
                box(x,dy-.08,-23.76,3.18,.1,.07,warm,'Light')
                for k in range(5):
                    box(x+.4*(k-2),dy+.52,-24.1,.31,random.uniform(.62,1.13),.48,random.choice([wood,ice,'686b81','253957']))
        for j in range(7):
            x=s*(19+3.25*j)
            box(x,2,0,2.95,1.53,.39,ink)
            box(x,2,.21,2.68,1.22,.06,palette[j%4],'Enamel')
            rod((x,2.6,0),(x,9,0),.04,gold)
            drum(x,3.9,0,.85,.28,warm,'Light',12)
        for z in [15,-14]:
            for x in [21,29,37]:
                drum(s*x,.5,z,1.42,.79,'93513e','Stone',18)
                drum(s*x,.95,z,1.49,.26,'ebc183','Stone',18)
                ring(s*x,.34,z,1.43,.03,warm,n=16)
def fascia(label,y,z,w,j):
    box(0,y,z,w+10,5,1.61,'ede8df')
    box(0,y-2.42,z+.83,w+10,.12,.07,palette[j],'Light')
    text(label,2.2,y,z+1.1,w,'2554a5' if not j else '372c29',sans,'Stone',.56)
    text('G',-w/2-1.7,y,z+1.18,3.68,palette[j],sans,'Enamel',.64)
def exhibition():
    # Helical exterior gallery with a broad white parapet and illuminated nosing.
    ribbon(curve(34,25,11),1.2)
    transom(26,19,11,16,.93)
    for h in [27,31]:ribbon(curve(34 if h==27 else 27,25 if h==27 else 20,h,1),2,ice,palette[0])
    for a,b in [(35,27),(32,24)]:
        pts=[(a*sin(t),1.6+2.95*t,b*cos(t)) for t in [j*pi/80+.49 for j in range(243)]]
        ribbon(pts,1.52,ice,'90dfff',False)
        skin([pts,[(x,y+1.4,z) for x,y,z in pts]],glass,'Glass')
        for j in range(0,len(pts)-1,2):
            x,y,z=pts[j];u,v,w=pts[j+2]
            rod((x,y+1.42,z),(u,v+1.42,w),.065,metal)
            rod((x,y,z),(x,y+1.4,z),.043,metal)
    fascia('EXHIBITION',26,26.5,23,0)
    ball(0,17,18,8,8,8,'00478d','Enamel',36)
    for n in range(9):
        a=n*pi/9
        pts=[(8.06*cos(t)*cos(a),17+8.06*sin(t),18+8.06*cos(t)*sin(a)) for t in (j*tau/40 for j in range(41))]
        for a,b in zip(pts,pts[1:]):rod(a,b,.033,'95dcff','Light',4)
    for j in range(-4,5):ring(0,17+j*1.6,18,sqrt(65-(j*1.6)**2),.034,'5eeaff',n=32)
    for j in range(84):
        a=random.uniform(-1,1);t=random.random()*pi
        ball(8.1*cos(a)*cos(t),17+8.1*sin(a),18+8.1*cos(a)*sin(t),.106,.106,.106,ice,'Light',6)
    drum(-16,1.2,32,2,2.4,metal,'Metal')
    ring(-16,4.7,32,3.5,.22,gold,'Metal',48,True)
    for k in range(16):
        a=k*pi/8
        box(-16+2.8*cos(a),4.7+2.8*sin(a),32,.96 if k%4==0 else .5,.11,.23,warm,'Light',a)
def research():
    ribbon(curve(35,25,11),1.45)
    for s in sides:
        for h in [11,26]:
            p=[(s*19+x,y,z) for x,y,z in curve(18,26,h,2,s,.76)]
            ribbon(p,1.76,ice,'ffbb25',False)
        for n in range(44):
            t=n*tau/44
            x=s*19+16*sin(t);z=22*cos(t)
            rod((x,10,z),(x,26,z),.18,gold)
            if n%3==0:rod((x,11,z),(x,25,z),.062,warm,'Light')
        skin([[(s*19+16*sin(n*tau/44),h,22*cos(n*tau/44)) for n in range(45)] for h in [11,26]],glass,'Glass')
        drum(s*19,25,0,16,2,ice)
        for row in range(6):
            for col in range(6):
                x=s*(15+col*2.9+(row%2)*1.45)
                ring(x,11+row*2.52,22-.014*(abs(x)-19)**2,1.67,.123,gold,'Metal',6,True)
        for h in [13,17,21]:
            ring(s*19,h,0,14,.22,warm)
    box(0,15,13,25,6,9,glass,'Glass')
    for y in [12,18]:box(0,y,13,26,.57,10,ice)
    for j in range(-3,4):box(j*2.6,15,17.7,.16,6,.19,gold,'Metal',.36)
    fascia('RESEARCH',12,28,20,2)
    drum(15,.8,34,6,1.58,'756758','Metal')
    ball(15,7,34,2.48,2.48,2.48,'95b1c1','Metal',24)
    for j in range(3):
        a=j*pi/3
        p=[(15+7*cos(t)*cos(a)-2.3*sin(t)*sin(a),7+7*cos(t)*sin(a)+2.3*sin(t)*cos(a),34+3*sin(t)) for t in [tau*n/64 for n in range(65)]]
        for a,b in zip(p,p[1:]):rod(a,b,.23,'ff9f29','Enamel',8)
def rally():
    for y,a,b in [(12,36,26),(18,39,29),(20,37,27)]:
        ribbon(curve(a,b,y,2.5,pi,.61),2,ice if y!=18 else 'bb1525',palette[1])
    transom(29,21,10,7,.54,ink)
    for j in range(-28,29):
        box(j,13.2+.001*j*j,23,.28,4.6,.5,'dd2130')
    fascia('RALLY LAB',15,30,20,1)
    x=-18;z=33
    drum(x,1,z,6,1.82,'555767','Metal')
    box(x-1.36,4,z,2.2,7,1.31,ink,'Stone',-.36)
    drum(x+1,10,z,5,1.08,'e12b24','Stone',48,True)
    ring(x+1,10,z,5,.17,gold,'Metal',48,True)
    for j in range(-6,7):
        for k in range(-6,7):
            if j*j+k*k<43:drum(x+1+j*.69,10+k*.69,z+.55,.166,.08,'b21515','Stone',6,True)
    ball(x+5,3.6,z+1,1.85,1.85,1.85,ice,'Light',24)
def bay():
    ribbon(curve(35,25,11),1.66)
    transom(28,19,11,7,.56,gold)
    for k in range(5):
        # Curved, overlapping folded shells with a green glazed clerestory.
        def petal(u,t):
            return ((k-2)*13+u*(6.7+4.2*t)+t*t*7,17+7*t*t+2*cos(u*pi/2)+1.4*cos(k),t*27)
        rows=[[petal(u/10,t/14) for u in range(-10,11)] for t in range(-14,15)]
        skin(rows,ice)
        for j in range(20):
            a=rows[-1][j];b=rows[-1][j+1]
            rod(a,b,.19,ice,'Stone')
            x,y,z=a;rod((x,y-.25,z),(b[0],b[1]-.25,b[2]),.072,warm,'Light')
            if j%2==0:rod((x-6,11,20),(x,y,z),.24,'196f57','Metal')
        skin([[(x-6,11,20) for x,y,z in rows[-1]],rows[-1]],'168e69','Glass')
    fascia('BAY RESTAURANT',12,27,29,3)
    for s in sides:
        for j in range(3):
            x=s*(10+j*8)
            drum(x,1.36,32,2.3,.16,ice)
            drum(x,.7,32,.35,1.33,gold)
            profile(x,5,32,[(4,0),(3,.48),(.14,1.1),(0,1.3)],'f7dca1','Stone',12)
            rod((x,0,32),(x,6,32),.097,wood)
            for side in sides:
                box(x+side*2.9,.65,32,1.2,1.3,1.5,'ac6852')
                box(x+side*3.38,1.6,32,.22,.98,1.5,'633f30')
            for j in range(6):
                drum(x+1.66*sin(j),1.58,32+1.66*cos(j),.27,.37,warm,'Light',8)
def spectrum():
    import bmesh
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=4,radius=47.5)
    assert len(bm.faces)==1280
    center=Vector((0,58,0))
    for f in bm.faces:
        mid=f.calc_center_median()
        hue=(.53+mid.x*.009+mid.y*.004+mid.z*.002)%1
        col=colorsys.hsv_to_rgb(hue,.9,random.uniform(.78,1))
        c=''.join('%02x'%int(v*255) for v in col)
        v=[center+mid.lerp(p.co,.982) for p in f.verts]
        mesh(v,[(0,1,2)],c,'Spectrum')
    for e in bm.edges:
        rod(*(p.co+center for p in e.verts),.097,'c5ccd4','Metal',4)
    for p in bm.verts:
        x,y,z=p.co+center
        ball(x,y,z,.29,.29,.29,'ffedbf','Light',6)
    bm.free()
    ball(0,58,0,46.9,46.9,46.9,'15273a','Metal',48)
    for h in [58,65.6]:
        profile(0,h,0,[(46.9,0),(55.8,0),(56.1,-.27),(55.75,-1.04),(46.9,-1.54)],ice,n=144)
        ring(0,h-.39,0,56.08,.113,warm,n=144)
    for j,c in enumerate(palette):ring(0,58.03,0,49.8+j*.36,.048,c,n=144)
    for j in range(96):
        a=j*tau/96
        if 1<j<95:
            rod((55*sin(a),58,55*cos(a)),(55.6*sin(a),65,55.6*cos(a)),.13,metal)
            if j%3==0:rod((47*sin(a),64.46,47*cos(a)),(55.7*sin(a),64.46,55.7*cos(a)),.088,warm,'Light')
        if j%12==6:
            x,z=48.6*sin(a),48.6*cos(a)
            drum(x,58.34,z,1.01,.68,'bb7146')
            ring(x,58.18,z,1.03,.057,warm)
    for y in [58,59.33,64.6]:
        p=[(55*sin(a),y,55*cos(a)) for a in [j*tau/96 for j in range(1,96)]]
        if y==58:skin([p,[(x*1.013,64.6,z*1.013) for x,Y,z in p]],glass,'Glass')
        else:
            for a,b in zip(p,p[1:]):rod(a,b,.096,gold)
    for j in range(3):
        a=(j+.5)*tau/3
        x,z=39*sin(a),39*cos(a)
        drum(x,.53,z,6,1,ice)
        for s in sides:
            u=a+.36*s
            rod((x,.9,z),(45*sin(u),42,45*cos(u)),3.9,ice,'Stone',18,1.8)
            rod((x,.9,z),(55*sin(u),57,55*cos(u)),2.2,ice,'Stone',18,1.03)
    # Arrival shaft and public gallery
    box(0,57.54,70,7.8,.92,30,ice)
    box(0,65,70,8,.66,30,ice)
    for s in sides:
        for x in [3.7,4.1]:
            rod((s*x,0,86),(s*x,65,86),.35,metal)
            rod((s*x,0,79),(s*x,65,79),.25,ice)
        box(s*3.76,61.2,68,.14,6.4,25,glass,'Glass')
        box(s*3.85,59.4,68,.15,.11,25,warm,'Light')
        box(s*3.85,29,82.5,.15,58,7,glass,'Glass')
        for j in range(7):box(s*3.84,61.3,56+j*4,.24,6.6,.22,metal,'Metal')
        box(s*4.1,32,86.4,.13,64,.17,'b4f6ff','Light')
    box(0,7.7,86.5,14,3,.74,ink)
    text('SPECTRUM',0,7.7,87,12)
    for h in range(11,58,6):
        box(0,h,86,8.2,.14,.22,metal)
# Heritage residences. The axial gap at ground level is six metres wide.
limestone='ecd6ad';slate='293446';bronze='774332';jade='277569'
def shell(x,y,z,w,d,h,c,r=.26):
    rows=[[(x+w*s*k,Y,z+d*t*k) for s,t in [(-1,1),(1,1),(1,-1),(-1,-1),(-1,1)]] for k,Y in [(.5,y),(.5*r,y+h)]]
    skin(rows,c,'Stone',False)
    box(x,y+h,z,w*r,.21,d*r,c)
    box(x,y,z,w,.31,d,'58433f')
    for p,q in zip(*rows):rod(p,q,.107,gold)
def column(x,z,h,c):
    drum(x,h*.5,z,.57,h,c,'Stone',12,r2=.44)
    for y,r,t in [(.53,.88,.94),(1.15,.69,.28),(h-.62,.64,.4),(h-.24,.84,.52)]:
        drum(x,y,z,r,t,c if t>.4 else gold,'Stone',12)
def arch(x,y,z,r,c,depth=.72,m='Stone',angle=pi):
    skin([[(x+R*cos(t),y+R*sin(t),z+Z) for t in [pi/2+angle*(i/22-.5) for i in range(23)]] for R,Z in [(r,-depth),(r,0),(r+.45,0),(r+.45,-depth)]],c,m,False)
def casement(x,y,z,c,frame,width=3.66):
    box(x,y,z,width+.44,6,.43,frame)
    box(x,y,z+.3,width,5.42,.3,'1b3441')
    for side in sides:
        box(x+side*(width*.25),y,z+.46,width*.42,5,.07,c,'Office')
        box(x+side*(width*.25),y+2.31,z+.54,width*.42,.11,.1,warm,'Light')
    for dy in [-.84,.95]:box(x,y+dy,z+.61,width,.13,.09,frame)
    box(x,y-3,z+.19,width+.9,.35,1,frame)
def manor(wall,trim,frame,accent,floors=1):
    h=10+floors*7
    box(0,9.7,0,61,1.32,43,wall)
    box(0,(h+10)*.5,0,59,h-10,41,wall)
    for j in range(floors+1):
        y=10+j*7
        for dh,r,c in [(0,0,trim),(.41,.38,wall),(.65,.42,frame)]:
            box(0,y+dh,0,61+r,.24,42+r,c)
        if j==floors:break
        for k in range(-4,5):
            casement(k*6.42,y+3.78,20.66,accent,trim)
        for s in sides:
            for n in range(7):
                box(s*29.55,y+3.5,n*5.6-16.8,.21,5.15,3.4,accent,'Office')
    for s in sides:
        for j in range(5):
            box(s*(4+j*6.31),4.82,21.32,1.21,9.62,.89,wall)
            box(s*(4+j*6.31),1,21.32,1.64,2,1.25,trim)
        for j in range(4):
            box(s*(7+j*6.31),5,21.16,5.16,7,.13,accent,'Office')
            arch(s*(7+j*6.31),6.46,21.9,2.52,trim)
    return h
def plaque(label,z,stone=ink,y=7.8,w=14):
    box(0,y,z,w+1,1.94,.55,stone)
    for dh in [-.91,.91]:box(0,y+dh,z+.3,w+1,.074,.11,gold,'Metal')
    text(label,0,y,z+.38,w,warm,serif,depth=.14)
def swan():
    manor(limestone,ice,gold,'90562e',2)
    shell(0,25,0,63,44,9,slate,.61)
    for s in sides:
        for x in [s*20,s*26]:
            for z in [-12,13]:
                box(x,31,z,1.62,13,1.94,limestone)
                box(x,37,z,2.2,.64,2.36,bronze)
        x=s*26
        drum(x,13.6,18,6.5,27,limestone,'Stone',12)
        for y in [2,10,18,26.6]:drum(x,y,18,6.92,.64,ice,'Stone',12)
        for y in [6,14,22]:casement(x,y,24.46,'ad6c26',ice)
        profile(x,27,18,[(7,0),(5.6,1.1),(2.8,5.5),(1.1,10.4),(.22,14)],slate,n=16)
        rod((x,40,18),(x,44,18),.12,gold)
        ball(x,41,18,.52,.81,.52,warm,'Light')
        for j in range(3):column(s*(4.33+j*2.35),25,18,ice)
    box(0,18,24,22,.88,6,ice)
    shell(0,18.55,24,22,7,6,limestone,.04)
    for j in range(-3,4):
        x=j*6.2
        box(x,27,18,3.4,5,3.2,ice)
        box(x,27,19.8,2.3,3.6,.31,'93682c','Office')
        shell(x,29.55,18,4.2,4,2,slate,.06)
    ring(0,20.5,27.6,1.6,.16,gold,'Metal',24,True)
    text('S',0,20.51,27.73,1.5,warm,serif)
    plaque('CHÂTEAU DU CYGNE',26,ink,8,14)
def meridiana():
    manor('d6935e',limestone,bronze,'ac7048')
    shell(0,17.6,0,64,44,6,'974432',.44)
    for j in range(-4,5):
        x=j*6.4
        arch(x,14,23,2.73,limestone)
        for s in sides:column(x+s*2.88,22.64,14,ice)
    for s in sides:
        x=s*22
        # shallow mosaic cascade and double staircase
        for j in range(11):
            z=24+j*1.1
            y=(11-j)*.39
            box(x,y*.5,z,9,y,1.15,limestone)
            box(x,y,z,5,.26,1.13,'378baf','Glass')
            for k in range(9):box(x-2+k*.5,y-.19,z+.58,.48,.44,.07,'087897' if (k+j)%2 else '87d5ea','Stone')
            for t in sides:box(x+t*4,y+.12,z,2.1,.28,1.25,ice)
        for j in range(14):
            x1=s*(3.2+j*1.94)
            box(x1,10.44,24,.2,1.44,.18,ice)
    box(0,11.24,24,58,.27,.31,limestone)
    for h,r in [(21,12),(29,10)]:
        box(-17,h,-7,r,10,r,'dcaa75')
        for j in [-1,0,1]:
            box(-17+j*2.6,h,-7+r/2,1.71,5.4,.2,ink)
            arch(-17+j*2.6,h+2.3,-6.6+r/2,.86,limestone)
        shell(-17,h+5,-7,r+2,r+2,4,'a04627')
    plaque('VILLA MERIDIANA',24)
def luna():
    manor(ice,'f2ba6e',jade,'1a5059')
    for x in [-25,-13,0,13,25]:
        h=23 if x==0 else 17.5
        if x==0:box(x,20.4,0,16,6,26,ice)
        profile(x,h,9,[(7,0),(7.2,1.6),(6.1,4),(4,6),(1.2,7.3),(.05,9)],jade,n=24)
        for t in range(12):
            a=t*tau/12
            p=[(x+r*sin(a),h+y,9+r*cos(a)) for r,y in [(7.26,1.6),(6.2,4),(4.1,6),(1.26,7.3)]]
            for i,j in zip(p,p[1:]):rod(i,j,.069,'b9964b')
        ring(x,h+9.6,9,.85,.14,warm,'Light',24,True)
    for j in range(-3,4):
        x=j*8.28
        arch(x,6.5,25.55,3.92,ice,1.9,angle=3.72)
        arch(x,6.5,25.64,3.55,gold,.25,'Metal',3.7)
        column(x+4.14,25,8,ice)
        if j:
            drum(x,5.6,24,1.1,2.4,warm,'Light',8)
            for y in [4.35,6.84]:drum(x,y,24,1.4,.36,bronze,'Metal',8)
            rod((x,6.8,24),(x,10.4,24),.07,bronze)
    column(-29,25,8,ice)
    for j in range(66):
        box(j*.89-29,11,25,.55,.55,.55,jade if j%2 else gold,'Stone',pi/4)
    box(0,10.46,23,60,1.35,5,ice)
    plaque('PALACIO DE LA LUNA',22,jade,y=12.5,w=18)
def stag():
    manor('a58168','c5ab8d','492d21','7b572b')
    shell(0,17.7,-3,62,34,10,'483738',.42)
    for x in [-22,0,22]:
        y=20 if x else 24
        box(x,(y+10)/2,17,14,y-10,12,'e5cc9f')
        mesh([(x-7,y,23),(x+7,y,23),(x,y+9,23)],[(0,1,2)],'e5cc9f')
        for s in sides:
            box(x+3.78*s,y+4,17,13.81,.89,15,'442d25','Stone',-s*.91)
            for j in range(1,4):
                box(x+s*j*2,y,23.18,.33,16-j*4.69,.44,'482b19')
            box(x+s*4,y-2,23.23,6.87,.32,.34,'492716','Stone',s*.73)
        box(x,y,23.33,14,.48,.34,'442318')
        casement(x,14,23.4,'a86324','402319',6.25)
        box(x,y+3,23.32,.35,10,.45,wood)
    for s in sides:
        for k in range(3):
            box(s*(9.5+k*2),24,3,1.74,14,2.14,'76382c')
            box(s*(9.5+k*2),31,3,2,1.2,2.54,bronze)
        column(5*s,25,10,bronze)
        for n in range(18):
            ball(s*(14+random.uniform(-3,2)),random.uniform(5,18),22.3,.82,1.39,.6,random.choice(['40522a','385738','6d773e']),'Stone',8)
    shell(0,9.8,24,13,6,3,slate)
    plaque('STAG HALL',26,bronze,w=9)
def pavone():
    manor('efe1cb',gold,jade,'9f713a')
    ribbon(curve(34,24,18,1),1.62,ice,warm)
    for x,r,h in [(-21,8,18),(0,12,22),(21,8,18)]:
        drum(x,h-2,8,r,6,jade,'Metal',32)
        profile(x,h,8,[(r,0),(r*.98,3),(r*.8,7),(r*.52,9),(0,10.7)],'ba6e33','Enamel',32)
        for j in range(20):
            a=j*tau/20
            p=[(x+v*r*sin(a),h+y,8+v*r*cos(a)) for v,y in [(1.01,0),(.99,3),(.81,7),(.54,9),(0,10.78)]]
            for u,v in zip(p,p[1:]):rod(u,v,.15,jade)
        drum(x,h+11,8,1,1.6,gold)
        ball(x,h+12.6,8,.55,1.27,.55,warm,'Light')
    for j in range(-5,6):
        a=j*pi/12
        x=7*sin(a);y=13+6*cos(a)
        ball(x,y,24,.93,1.23,.41,jade,'Metal')
        ball(x,y,24.4,.4,.74,.16,'65cbb8','Enamel')
        rod((0,12,24),(x,y,24),.099,gold)
    for s in sides:
        for j in range(4):
            x=s*(6+j*6)
            column(x,23,11,gold)
            ring(x,9,23,1.66,.091,gold,'Metal',18,True)
    plaque('VILLA PAVONE',24,jade)
def tidal():
    # Open oculus between two wings and a suspended glass pool.
    ribbon(curve(34,24,9.92),1.4)
    for s in sides:
        for h in [10,18]:
            p=[(s*23+x,y,z) for x,y,z in curve(12,24,h,1)]
            ribbon(p,1.36,ice,'42cce7',False)
            drum(s*24,h+3,0,10,6,glass,'Glass',40)
            for a in range(7):
                x=s*23+9*sin(a*.46);z=20*cos(a*.46)
                rod((x,h,z),(x,h+7,z),.11,gold)
        for a in range(8):
            x=s*(15+a*2.3)
            box(x,17,17,.11,14,.11,warm,'Light')
    path=[(34*cos(a),17.4+10.1*sin(a)+3*cos(a),22+3*sin(2*a)) for a in [j*tau/96 for j in range(97)]]
    for k,z in enumerate([0,-40]):
        p=[(x,y,Z+z) for x,y,Z in path]
        skin([[(x*u,17.4+(y-17.4)*u,V+w) for x,y,V in p] for u,w in [(1,-2),(1,0),(.77,0),(.77,-1.8)]],ice)
        for a,b in zip(p,p[1:]):rod(a,b,.14,'4acfff','Light')
    skin([[(x,y,z-w) for x,y,z in path[:49]] for w in [0,40]],ice)
    box(0,9.66,23,38,2.52,5.5,'119bcb','Glass')
    box(0,9.34,25,38,2,.42,'19bce9','Office')
    for j in range(-10,11):box(j*1.9,9.66,25.8,.036,2.5,.11,ice)
    plaque('TIDAL   ARC',22,'16475d',6.24,10)
def rift():
    box(0,9.2,0,60,.65,42,ink)
    for s in sides:
        for y in [10,20]:
            x=s*(19 if y==10 else 22)
            box(x,y+3.7,0,25,7.4,38,'233344','Office')
            for j in range(3):
                box(x,y+j*3.6,20,25,.076,.09,'fe8531','Light')
            for h in [y-.5,y+8.5]:
                box(x,h,0,31,1.55,44,'242631','Stone',s*.056)
                box(x,h-.73,22.04,30,.13,.1,'fc802c','Light',s*.056)
            for j in range(7):
                box(x+s*(6+j),y+4,20,.24,8,1,gold,'Metal')
        for n in range(15):
            y=1.14+2.04*n
            x=s*(6+1.4*sin(n*.7))
            box(x,y,21,5.33,3.2,6,'282937' if n%2 else '363239','Stone',s*.16)
            rod((x-s*2.73,y-1.06,24.1),(s*(3.27+1.4*sin((n+1)*.7)),y+1.06,24.1),.19,'ff7317','Light')
        box(s*3.45,15,18,.42,30,.51,gold)
    box(0,17,18,6.6,21,.23,'ad6631','Glass')
    for y in [7,15,21,28]:box(0,y,18,7,.26,.6,'ffc386','Light')
    box(0,29,0,15,.5,5,gold)
    box(0,30.5,2,15,2,.15,glass,'Glass')
    plaque('R I F T',24,ink,6,6)
def canopy():
    for n in range(3):
        h=10+n*6.4
        a,b=34-3*n,25-2*n
        ribbon(curve(a,b,h,1.4,n),1.59,'a47142','dbbc79')
        if n<2:transom(a*.8,b*.8,h,6,.61,wood)
        for j in range(33):
            t=j*tau/33
            x=a*.87*math.copysign(abs(sin(t))**.58,sin(t))
            z=b*.87*math.copysign(abs(cos(t))**.58,cos(t))
            y=h+.4+1.4*cos(3*t+n)
            ball(x,y,z,2.6,1.1,2.2,random.choice(['426932','407456','6b792b']),'Stone',8)
            for u in range(3):rod((x+u*.4,y,z),(x+u*.4,y-1-random.random()*3,z),.11,'456832','Stone',4)
    for s in sides:
        for j in range(7):
            rod((s*21,0,21.6),(s*(15+2*j),9.5,22),.38,'80502e','Stone',6,.54)
    plaque('C A N O P Y',23,'254433',6.7,10)
def helios():
    for h in [10,18]:
        ribbon(curve(34,25,h,1,.6,.8),1.5,'bb8250')
    transom(29,20,10,8,.75,gold)
    for j in range(36):
        a=j*pi/18
        def pos(t,r,h):return (34*r*sin(t),h,25*r*cos(t))
        A=pos(a,.47,19);B=pos(a+.24,.47,19.15);C=pos(a+.56,1,18);D=pos(a+.8,1,20)
        mesh([A,B,C,D],[(0,1,2),(1,3,2)],'be8647' if j%2 else '83532a','Metal')
        rod(A,C,.13,warm,'Light')
    drum(0,20,0,4,4,slate)
    # Stepped observatory tube, collars and lens.
    def p(t):return (t*.85,25+t*.55,t*.28)
    rod(p(-9),p(16),2.62,ice,'Stone',28,3.48)
    for t in [-9,-4,0,9,16]:rod(p(t),p(t+.73),3.62,gold,'Metal',28)
    rod((0,19,0),p(0),2,ink)
    ball(*p(16),3.22,3.16,3.19,'0c2147','Metal',24)
    for j in range(24):
        a=j*pi/12
        box(6*cos(a),12+6*sin(a),24,2,.116,.15,warm,'Light',a)
    ring(0,12,24,4.53,.16,'ffbd56','Light',48,True)
    plaque('HELIOS',24,'603c25',6.4,8)
def prism():
    ribbon(curve(32,22,10),1.25,ice,'d683ff')
    box(0,16,0,56,12,37,'665075','Office')
    for j in range(-10,11):
        box(j*2.45,15.7,18.6,.088,12,.23,'b9b6d1')
    for y in [10,16,22]:
        box(0,y,0,60,.43,40,'9879aa','Metal')
        box(0,y,20.26,60,.13,.22,'ee8fff','Light')
    for s in sides:
        v=[(s*x,y,z) for x,y,z in [(4,20,22),(33,11,25),(37,32,25),(13,25,16),(27,37,-5),(29,12,-20),(34,24,-26),(24,22,31),(15,14,22),(1,30,-16)]]
        for j,f in enumerate([(0,7,3),(0,7,8),(1,7,8),(1,2,7),(7,2,3),(2,3,4),(2,4,6),(1,5,6),(1,2,6),(3,4,9),(3,0,9)]):
            p=[v[i] for i in f]
            mesh(p,[(0,1,2)],['a97bd3','6f89c8','4f5f91','ac527e'][j%4],'Metal' if j%2 else 'Enamel')
            for a,b in zip(p,p[1:]+p[:1]):rod(a,b,.096,'f4cfff','Light')
    plaque('P R I S M    C O U R T',22,'441e63',7)
def aurora():
    for r,t,c,m in [(68,.46,'97a3b7','Metal'),(69,.23,'ff9edf','Light'),(72,.53,'eed296','Metal'),(72.6,.21,warm,'Light'),(8,.53,gold,'Metal'),(9.5,.16,warm,'Light')]:
        for z in [-1.92,1.92]:ring(0,0,z,r,t,c,m,120,True)
    def v(j,r,z):return (sin(j*tau/36)*r,-cos(j*tau/36)*r,z)
    for j in range(36):
        c=''.join('%02x'%int(255*u) for u in colorsys.hsv_to_rgb(.62+.16*sin(j*tau/36),.86,1))
        for s in sides:
            rod(v(j,7,4*s),v(j,72,s*1.92),.17,c,'Light')
            rod(v(j,8,3.62*s),v(j+3,69,s*1.92),.064,'9cacc5','Metal',4)
            rod(v(j,68,s*1.92),v(j+.5,72,-s*1.92),.18,ice,'Metal')
            rod(v(j,68,s*1.92),v(j+.5,72,s*1.92),.16,warm,'Light')
            rod(v(j,68,s*1.92),v(j-.5,72,s*1.92),.16,c,'Light')
            rod(v(j,69,s*1.92),v(j,79.57,0),.31,metal)
        for k in range(6):ball(*v(j+.16*k,72.5,2.2),.29,.29,.29,warm,'Light',6)
    drum(0,0,0,7,14,ink,'Metal',48,True)
    for s in sides:
        for j in range(8):
            a=j*pi/4
            v=[(r*cos(t),r*sin(t),s*z) for r,t,z in [(0,0,11),(5,a-.4,9),(13 if j%2==0 else 9,a,9.5),(5,a+.4,9)]]
            mesh(v,[(0,1,2),(0,2,3)],'ffc54e','Enamel')
        ring(0,0,9*s,7,.39,warm,'Light',48,True)
def terminal():
    for s in sides:
        for k in sides:
            rod((s*34,.4,14*k),(0,80,6.7*k),2.36,ice,'Stone',18,1.38)
            rod((s*34,.4,16*k),(0,80,8*k),.23,warm,'Light')
            drum(34*s,1.22,k*14,5,2.43,'565c73','Metal')
        for j in range(8):
            rod((s*(5+j*3),0,13),(s*(5+j*3),8,13),.18,gold)
        box(16*s,4,13,22,8,.23,glass,'Glass')
    ribbon([(x,10.3-.006*x*x,z) for x,z in [(30*sin(j*tau/96),8*cos(j*tau/96)+16) for j in range(97)]],1.1,ice)
    box(0,8,24,25,5,1,ink)
    text('A U R O R A',0,8,24.65,21,'ffda74',sans,depth=.68)
    for j in range(31):
        for y in [5.82,10.22]:ball(j*.79-11.85,y,24.7,.13,.13,.13,warm,'Light',6)
def cabin():
    # Local floor at zero, hanger at +4.4
    for h,c in [(.02,ink),(.49,gold),(3.37,ink),(3.69,ice)]:
        drum(0,h,0,2.66,.24,c,'Metal',16)
        ring(0,h+.14,0,2.65,.059,warm,'Light',16)
    for j in range(12):
        a=tau*j/12
        rod((2.48*sin(a),.34,2.48*cos(a)),(2.48*sin(a),3.36,2.48*cos(a)),.069,'553b29','Metal',5)
    profile(0,0,0,[(2.49,.44),(2.51,3.31)],glass,'Glass',16)
    for s in sides:
        box(s*1.43,.48,0,.84,.57,2.63,'955030')
        box(s*1.86,.89,0,.22,1.09,2.63,'c89265')
    drum(0,4.05,0,.51,.71,metal,'Metal',8)
def lumina():
    # Fixed ticket gate and ornate canopy
    profile(0,0,0,[(16,14),(15.6,14.4),(10,16),(5,18.4),(1,21)],'106065',n=48)
    for j in range(24):
        a=j*pi/12
        def v(t,r,y):return (r*sin(t),y,r*cos(t))
        if j%2:
            skin([[v(t,r,y) for t in [a,a+pi/12]] for r,y in [(16.18,14),(15.8,14.4),(10.22,16),(5.14,18.4),(1.08,21)]],'9f1938')
        path=[v(a,r,y) for r,y in [(16,14),(15.77,14.4),(10.25,16),(5.26,18.4),(1.06,21)]]
        for p,q in zip(path,path[1:]):rod(p,q,.09,gold)
        for k in range(12):
            t=a+pi*k/144
            y=11.8-.48*sin(k*pi/12)
            ball(*v(t,16.05,y),.124,.124,.124,warm,'Light',6)
            ball(*v(t,16,13.87),.105,.105,.105,warm,'Light',6)
        x,y,z=v(a+pi/24,16,12.71)
        ball(x,y,z,.89,.91,.89,gold,'Metal',10)
        ball(*v(a+pi/24,16.38,12.71),.61,.65,.61,'04abcb' if j%2 else 'ff2852','Enamel',10)
        rod(v(a,15.86,11.26),v(a,15.86,14),.16,gold)
        rod(v(a,15.52,0),v(a,15.52,11.6),.106,gold)
    profile(0,0,0,[(15.5,11.29),(15.97,11.5),(15.93,14)],'073653',n=72)
    for y,r,c in [(11.28,15.81,'ff5982'),(13.92,16.02,warm),(14.4,15.7,gold),(20.6,1.68,warm)]:
        ring(0,y,0,r,.14,c,'Light',96)
    for j in range(3):ring(0,23,0,2.32,.14,warm,'Light',36,j==0) if j<2 else ball(0,23,0,1,1,1,'ffbb44','Light',16)
    for s in sides:
        rod((s*7,0,17),(s*7,10,17),.23,gold)
        drum(s*7,.62,17,.79,1.23,ink)
        ball(s*7,10.2,17,.59,.73,.59,warm,'Light')
    box(0,8.15,17,15,3.06,1,'711632')
    text('L U M I N A',0,8.15,17.62,12.7,warm,serif)
    for y in [6.6,9.7]:box(0,y,17.58,15,.133,.11,'ffb555','Light')
    for j in range(22):
        t=j*.157
        x=6.3*sin(t);z=6.3*cos(t)
        box(x,j*.25,z,2.65,.24,1.14,wood)
        rod((x,j*.25,z),(x,j*.25+1.4,z),.052,gold)
def deck():
    for y in [.52,5.98]:
        drum(0,y,0,15.62,.52,'924830','Stone',64)
        for r in [4,7,11,14.9,15.6]:
            ring(0,y+.25,0,r,.074,warm,'Light',64)
        for j in range(48):
            a=tau*j/48
            rod((15*sin(a),y,15*cos(a)),(15*sin(a),y+1.46,15*cos(a)),.078,gold)
            ball(15*sin(a),y+1.5,15*cos(a),.13,.13,.13,warm,'Light',6)
        ring(0,y+1.46,0,15,.073,gold,'Metal',64)
        ring(0,y-.18,0,15.67,.085,'1fffe9','Light',64)
    drum(0,5.9,0,4,11.3,'245c69','Metal',24)
    for j in range(24):
        a=j*tau/24
        rod((4*sin(a),.62,4*cos(a)),(4*sin(a),11.71,4*cos(a)),.118,warm,'Light')
        rod((12.45*sin(a+.049),.62,12.45*cos(a+.049)),(12.45*sin(a+.049),11.71,12.45*cos(a+.049)),.081,gold)
def horse():
    # Articulated gallop silhouette with two offset pairs of legs.
    ball(0,0,0,1.24,.49,.4,ice)
    ball(-.81,0,0,.53,.56,.43,ice)
    rod((.65,0,0),(1.01,1.1,0),.47,ice,'Stone',10,.27)
    ball(1.11,.99,0,.43,.41,.3,ice)
    rod((1.19,1,0),(1.63,.64,0),.31,ice,'Stone',8,.22)
    ball(1.61,.65,0,.23,.22,.21,'d2986e',n=8)
    for i in range(6):ball(.41+i*.08,.48+i*.15,0,.22,.23,.36,gold,'Metal',8)
    for s in sides:
        rod((.91,1.22,s*.13),(.83,1.58,s*.17),.114,ice,'Stone',6,.015)
        ball(1.24,1.1,.266*s,.071,.071,.071,ink,n=6)
        a=(.78,-.09,.24*s);b=(1.26+s*.18,-.51,.24*s);c=(1.3+s*.57,-1.08,.24*s)
        d=(-.75,-.08,.22*s);e=(-1.06+s*.28,-.69,.24*s);f=(-1.42+s*.44,-1.19,.24*s)
        for u,v,w in [(a,b,c),(d,e,f)]:
            rod(u,v,.21,ice,'Stone',7,.115);rod(v,w,.12,ice,'Stone',7,.086)
            ball(*v,.137,.148,.138,ice,n=6)
            ball(*w,.14,.16,.13,bronze,n=6)
        rod((1.54,.78,.21*s),(.24,.62,.32*s),.031,bronze)
        ball(-.17,0,s*.39,.54,.44,.083,'8e183a',n=8)
        ball(-.17,.02,s*.44,.24,.24,.057,gold,n=8)
    for i in range(5):ball(-1.18-i*.15,.17-i*.21,0,.24,.32,.18,gold,'Metal',8)
    ball(-.14,.44,0,.57,.17,.47,'771635',n=10)
def silicon():
    # Pylon crown faces east, local +Z. Lateral distance from bridge centre = 14 m.
    enamel='163950'; cyan='5af1ff'
    for h in (20,43):
        for i in (-1,1):
            pts=[(12.9*sin(a/26*pi),h-3.5*(1-cos(a/26*pi)),i*1.28) for a in range(-13,14)]
            for a,b in zip(pts,pts[1:]):
                rod(a,b,.44,ice,'Stone',10)
                rod((a[0],a[1]-.53,a[2]),(b[0],b[1]-.53,b[2]),.086,cyan,'Light',6)
            for x,y,z in pts[1:-1:2]:
                if abs(x)>3:rod((x,y,z),(x,h,z),.082,metal)
        for i in sides:
            box(i*14,h,0,3.4,1.94,5.7,enamel,'Metal')
            for m in (-1,1):
                box(i*14,h+m*.78,0,3.6,.09,5.78,cyan,'Light')
            for j in range(12):
                ball(i*14-1.41+j*.25,h,2.87,.052,.052,.037,gold,'Metal',6)
    box(0,21.13,1.48,19,3.28,.38,enamel,'Metal')
    text('S I L I C O N   G A T E',0,21.13,1.74,16.7,ice,depth=.095)
    for i in sides:
        box(0,21.13+i*1.32,1.7,18.55,.065,.07,cyan,'Light')
        drum(i*14,49.1,0,1.72,1.92,metal,'Metal',24,False,.93)
        for h in [49.7,50.17,51.4]:ring(i*14,h,0,.84,.116,cyan)
        drum(i*14,50.85,0,.53,4,ice,'Light',20,False,.08)
        for h in range(6,48,3):
            for s in sides:
                z=(49-h)*.12*s
                box(i*14,h,z,2.64,.24,2.67,metal,'Metal')
                box(i*14,h+.14,z,2.7,.05,2.7,ice,'Light')
    drum(0,42,1.45,3.1,.44,enamel,'Metal',48,True)
    for r in [2.72,3.21]:ring(0,42,1.77,r,.095,cyan,'Light',48,True)
    for i in range(24):
        a=i*tau/24
        rod((2.21*sin(a),42+2.21*cos(a),1.8),(2.55*sin(a),42+2.55*cos(a),1.8),.045,ice,'Light')
    text('101',0,42,1.85,3.65,ice,depth=.13)
def address():
    # Limestone plinth, fluted glazed bronze lantern and curved planter.
    for w,h,y,c in [(2.33,.16,.08,ink),(2.12,.18,.24,metal),(1.87,2.55,1.58,'ead2ab'),(2.16,.12,2.9,gold),(2.3,.17,3.04,ink)]:
        box(0,y,0,w,h,.4+w*.27,c)
    box(0,1.7,.49,1.65,1.72,.2,ink,'Metal')
    for j in range(13):
        box(0,.46+j*.183,-.01,1.91,.022,.927,'bfab93')
    for i in sides:
        box(.77*i,1.7,.604,.019,1.6,.024,gold,'Metal')
        box(0,1.7+.79*i,.604,1.55,.019,.024,gold,'Metal')
    for x in [-.68,0,.68]:
        drum(x,3.22,0,.22,.16,gold,'Metal',12)
        drum(x,3.63,0,.152,.73,warm,'Light',12)
        drum(x,4.07,0,.263,.17,ink,'Metal',8,False,.06)
        for a in range(4):
            box(x+.149*sin(a*pi/2),3.64,.149*cos(a*pi/2),.028,.73,.028,ink,'Metal')
    for s in sides:
        x=s*1.89
        drum(x,.46,0,.51,.91,'e6d1bb','Stone',20,False,.73)
        ring(x,.93,0,.687,.065,gold,'Metal',20)
        for j in range(14):
            a=j*2.4
            ball(x+.42*sin(a),1+.35*abs(cos(4*a)),.42*cos(a),.23,.27,.21,'286344' if j%2 else '3a815b',n=8)
            ball(x+.54*sin(a),1.22+.35*abs(cos(4*a)),.54*cos(a),.113,.081,.113,'e98e83',n=6)
catalog=[silicon,address,hall,exhibition,research,rally,bay,spectrum,swan,meridiana,luna,stag,pavone,tidal,rift,canopy,helios,prism,aurora,terminal,cabin,lumina,deck,horse]
for fn in catalog:
    if not wanted or fn.__name__ in wanted:
        begin();fn();save(fn.__name__)
