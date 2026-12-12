import bpy, math, sys, os
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
base=Path(__file__).resolve().parent
(base/'asset').mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
meshes=[]
def sr(t): return t/12.92 if t<=0.04045 else ((t+.055)/1.055)**2.4
def material(name,h,rough=.79):
    m=bpy.data.materials.new(name);m.use_nodes=True
    rgb=tuple(sr(int(h[i:i+2],16)/255) for i in (0,2,4))
    m.diffuse_color=(*rgb,1);q=m.node_tree.nodes.get('Principled BSDF')
    q.inputs['Base Color'].default_value=(*rgb,1);q.inputs['Roughness'].default_value=rough
    return m
M={}
for name,color in {'skin':'efb578','blush':'ce8760','lip':'a75e45','noseShade':'d48d5d','white':'fff2d1','iris':'51782f','irisLight':'9cbe51','pupil':'192b20','lash':'37261f','hairRoot':'865120','hair1':'c99242','hair2':'e5ad52','hair3':'f6c86f','fur':'d9b78a','furShade':'ac8b67','cuff':'b4946d','shirt':'50392c','stitch':'b48c55','brown':'785139','brownLight':'a97849','belt':'41281d','bronze':'bd8b42','boot':'604330','sole':'392c25','trouser':'403a32','hood':'55392c','hoodInner':'74503c'}.items():
    M[name]=material(name,color,.52 if name=='bronze' else .82)
def new_mesh(n,v,f,mat,bone,blend=None):
    a=bpy.data.meshes.new(n);a.from_pydata(v,[],f);a.update()
    ob=bpy.data.objects.new(n,a);bpy.context.collection.objects.link(ob)
    ob.data.materials.append(M[mat]);meshes.append(ob)
    for x in a.polygons:x.use_smooth=True
    if blend:
        for k in {q for row in blend for q in row}:
            g=ob.vertex_groups.new(name=k)
            for i,row in enumerate(blend):
                if row.get(k,0)>0:g.add([i],row[k],'REPLACE')
    else:
        g=ob.vertex_groups.new(name=bone);g.add(list(range(len(v))),1,'REPLACE')
    return ob
def uv(n,loc,s,mat,b,rot=(0,0,0),segs=20,rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs,ring_count=rings,location=loc)
    ob=bpy.context.object;ob.name=n;ob.scale=s;ob.rotation_euler=rot
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    ob.data.materials.append(M[mat]);g=ob.vertex_groups.new(name=b)
    g.add(list(range(len(ob.data.vertices))),1,'REPLACE')
    for x in ob.data.polygons:x.use_smooth=True
    meshes.append(ob);return ob
def loft(n,rs,mat,b,sides=20,teeth=0,weight=None):
    # Rings: height, horizontal radii, centre. Rim stagger is used only on fur.
    v=[];w=[];faces=[]
    for j,(z,rx,ry,x,y) in enumerate(rs):
        for i in range(sides):
            a=(i+.25*j/(len(rs)-1))*2*pi/sides
            jitter=teeth*(.32*sin(i*3.17)+.54*sin(i*4.89)) if j==0 else 0
            v.append((x+rx*cos(a),y+ry*sin(a),z+jitter))
            if weight:w.append(weight[j])
    for j in range(len(rs)-1):
        for i in range(sides):
            k=j*sides;i1=(i+1)%sides;faces.append((k+i,k+i1,k+i1+sides,k+i+sides))
    faces += [tuple(reversed(range(sides))),tuple((len(rs)-1)*sides+i for i in range(sides))]
    return new_mesh(n,v,faces,mat,b,w if weight else None)
def sweep(n,points,mat,b,sides=10,width_axis=(1,0,0)):
    c=[Vector(p[:3]) for p in points];v=[];f=[]
    for i,p in enumerate(c):
        t=(c[min(i+1,len(c)-1)]-c[max(i-1,0)]).normalized()
        u=Vector(width_axis);u=(u-u.dot(t)*t)
        if u.length<.1:u=Vector((0,0,1))-t.z*t
        u.normalize();z=t.cross(u).normalized()
        r,depth=points[i][3:5]
        for j in range(sides):
            a=j*2*pi/sides;v.append(p+r*cos(a)*u+depth*sin(a)*z)
    for i in range(len(points)-1):
        for j in range(sides):
            a=i*sides+j;b1=i*sides+(j+1)%sides;f.append((a,b1,b1+sides,a+sides))
    f += [tuple(reversed(range(sides))),tuple((len(points)-1)*sides+i for i in range(sides))]
    return new_mesh(n,v,f,mat,b)
def line(n,c,mat,b,r=.012,sides=8):
    return sweep(n,[(*p,r,r) for p in c],mat,b,sides)
def rbox(n,loc,dim,mat,b,bv=.028,ang=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.scale=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    m=o.modifiers.new('Soft carved edges','BEVEL');m.width=bv;m.segments=3
    bpy.ops.object.modifier_apply(modifier=m.name);o.rotation_euler[1]=ang
    o.data.materials.append(M[mat]);g=o.vertex_groups.new(name=b);g.add(list(range(len(o.data.vertices))),1,'REPLACE')
    m=o.modifiers.new('Weighted corners','WEIGHTED_NORMAL');m.keep_sharp=True
    bpy.ops.object.modifier_apply(modifier=m.name);meshes.append(o);return o
def R(z,rx,ry,x=0,y=0):return (z,rx,ry,x,y)
# layered wool and shaped leather; front is Blender -Y
loft('Trousers seat',[R(.63,.265,.165),R(.82,.255,.172),R(.91,.235,.145)],'trouser','Pelvis')
loft('Sheepskin lower hem',[R(.584,.274,.183),R(.636,.278,.186),R(.78,.244,.171),R(.90,.235,.163)],'fur','Pelvis',24,.068)
loft('Split quilted tunic',[R(.66,.274,.189),R(.735,.274,.191),R(.84,.25,.180),R(.95,.247,.177),R(1.06,.27,.196),R(1.23,.288,.198),R(1.32,.24,.178),R(1.375,.14,.124)],'shirt','Spine',24,.048,
     [{'Pelvis':1},{'Pelvis':1},{'Pelvis':.7,'Spine':.3},{'Pelvis':.3,'Spine':.7},*([{'Spine':1}]*4)])
# tapered chest frieze, crossover harness and visible stitching
line('Bandolier edge',[(-.19,-.158,1.265),(-.12,-.196,1.196),(-.047,-.210,1.144),(.035,-.208,1.082),(.108,-.186,1.006),(.21,-.125,.925)],'belt','Spine',.035)
line('Bandolier top',[(-.19,-.181,1.267),(-.12,-.221,1.196),(-.047,-.235,1.144),(.035,-.233,1.082),(.108,-.211,1.006),(.21,-.15,.925)],'brownLight','Spine',.019)
for i in range(3):
    line('Crossing stitch',[(-.13+i*.053,-.238,1.214-i*.044),(-.12+i*.053,-.239,1.196-i*.044)],'stitch','Spine',.004)
loft('Waist belt',[R(.882,.257,.179),R(.903,.264,.184),R(.962,.262,.187),R(.979,.252,.18)],'belt','Pelvis',24)
for zz in (.895,.965):
    line('Rolled belt edge',[(.258*cos(a*pi/12),.188*sin(a*pi/12),zz) for a in range(25)],'brownLight','Pelvis',.008)
rbox('Buckle casting',(0,-.211,.929),(.147,.046,.098),'bronze','Pelvis',.022)
rbox('Buckle recess',(0,-.238,.929),(.091,.012,.051),'belt','Pelvis',.013)
rbox('Buckle tongue',(.006,-.246,.929),(.095,.011,.014),'bronze','Pelvis',.004)
for sign in (-1,1):
    x=sign*.184
    rbox('Rounded side satchel',(x,-.177,.82),(.144,.112,.147),'brown','Pelvis',.040,sign*.17)
    rbox('Sewn leather flap',(x,-.240,.852),(.145,.035,.094),'brownLight','Pelvis',.022,sign*.17)
    uv('Bronze button',(x,-.262,.84),(.017,.009,.017),'bronze','Pelvis',segs=12,rings=8)
    line('Pouch runnel',[(x-sign*.047,-.244,.814),(x-sign*.038,-.241,.774),(x+sign*.038,-.234,.764)],'stitch','Pelvis',.006)
# hood is a draped elliptical cowl, not a solid round neck collar
def wrap(z,rx,ry,drop,offset=0):
    return [(rx*cos(a*pi/18),ry*sin(a*pi/18)+offset,z+drop*sin(a*pi/18)) for a in range(37)]
uv('Folded rear hood',(0,.118,1.281),(.285,.214,.178),'hood','Spine')
line('Wool cowl shadow',wrap(1.29,.258,.19,.100),'hood','Spine',.067,12)
line('Wrapped wool cowl',wrap(1.343,.235,.18,.088),'hoodInner','Spine',.055,12)
line('Fold at neckline',wrap(1.365,.222,.176,.068),'hood','Spine',.030,10)
line('Hood seam rear',[(-.18,.22,1.36),(-.10,.298,1.31),(0,.329,1.26),(.12,.295,1.23)],'brownLight','Spine',.008)
uv('Neck',(0,0,1.382),(.105,.092,.12),'skin','Head')
for sign,side in [(-1,'L'),(1,'R')]:
    up='UpperArm.'+side;down='Forearm.'+side
    x=sign*.276
    sweep('Wool sleeves',[(x,.003,1.235,.117,.119),(sign*.343,-.002,1.164,.116,.117),(sign*.37,-.003,1.04,.090,.094),(sign*.383,-.004,1.008,.082,.083)],'shirt',up,16)
    # fur shoulder with deliberately irregular edges; separate tufts have volume from all views
    loft('Fur shoulder cape',[R(1.072,.12,.115,sign*.334,-.006),R(1.164,.151,.138,sign*.301,-.004),R(1.245,.142,.127,sign*.278,.005),R(1.301,.083,.084,sign*.255,.008)],'furShade',up,17,.094)
    for i,(dx,dy) in enumerate([(-.065,-.111),(0,-.136),(.07,-.09),(.102,.009),(.066,.109),(-.003,.128)]):
        sx=sign*(.309+dx)
        sweep('Sculpted fur tip',[(sx,dy,1.22,.05,.036),(sx+sign*.022,dy*1.09,1.164,.05,.031),(sx+sign*.045,dy*1.14,1.095-(i%3)*.025,.022,.021),(sx+sign*.06,dy*.96,1.064-(i%3)*.021,.002,.003)],'fur' if i%3 else 'cuff',up,8)
    loft('Leather bracer',[R(.842,.071,.068,sign*.398),R(.879,.090,.089,sign*.397),R(.965,.088,.091,sign*.390),R(1.032,.081,.086,sign*.382)],'brown',down,16)
    for zz in (.866,.963):
        line('Bracer binding',[(sign*.396+.087*cos(j*pi/10),.086*sin(j*pi/10),zz)for j in range(21)],'belt',down,.013)
    uv('Mitten-shaped palm',(sign*.402,-.012,.797),(.066,.067,.083),'skin',down,rot=(0,sign*.07,0))
    uv('Thumb',(sign*.359,-.052,.802),(.036,.035,.052),'skin',down,rot=(.31,sign*.25,0),segs=14)
    for i in range(2):
        line('Finger crease',[(sign*(.389+i*.021),-.072,.77),(sign*(.394+i*.021),-.076,.789)],'noseShade',down,.004)
    x=sign*.131
    th='Thigh.'+side;ca='Shin.'+side;bt='Boot.'+side
    loft('Lined wool gaiters',[R(.256,.091,.095,x,.008),R(.36,.098,.096,x,.005),R(.45,.109,.107,x),R(.62,.111,.115,x),R(.755,.118,.126,x)],'trouser',th,18,0,
         [{ca:1},{ca:.8,th:.2},{ca:.12,th:.88},{th:1},{th:1}])
    loft('Fur knee wrap',[R(.301,.102,.105,x),R(.318,.109,.108,x),R(.371,.105,.107,x),R(.409,.097,.102,x)],'furShade',ca,18,.027)
    loft('Boot tongue',[R(.117,.092,.085,x,.015),R(.203,.098,.088,x,.012),R(.293,.103,.099,x,.012),R(.322,.100,.100,x,.008)],'boot',ca,18)
    for zz in (.161,.246,.301):
        line('Dark leg binding',[(x+.102*cos(j*pi/10),.013+.093*sin(j*pi/10),zz+.010*sin(j*pi/10)) for j in range(21)],'belt',ca,.012)
    for zz in (.194,.271):
        line('Light leg lacing',[(x-.073,-.069,zz-.02),(x-.038,-.090,zz-.011),(x+.042,-.088,zz+.004),(x+.074,-.060,zz+.01)],'cuff',ca,.010)
    loft('Boot sole',[R(0,.106,.160,x,-.057),R(.027,.117,.171,x,-.058),R(.055,.115,.171,x,-.058),R(.072,.109,.163,x,-.058)],'sole',bt,20)
    uv('Round toe leather',(x,-.071,.087),(.110,.159,.072),'boot',bt)
    line('Toe stitching',[(x+.092*cos(j*pi/10),-.096-.116*sin(j*pi/10),.098) for j in range(11)],'brownLight',bt,.006)
# sculpted face as horizontal rings: soft pointed jaw, cheek, forehead and scalp
loft('Face and scalp',[R(1.388,.058,.085,0,-.046),R(1.402,.116,.138,0,-.037),R(1.445,.187,.191,0,-.011),R(1.514,.234,.213),R(1.604,.252,.228,0,.005),R(1.708,.249,.230,0,.028),R(1.793,.212,.206,0,.035),R(1.848,.145,.153,0,.054),R(1.876,.041,.066,0,.054)],'skin','Head',40)
for sign in (-1,1):
    uv('Ear',(sign*.238,-.014,1.534),(.063,.049,.083),'skin','Head',rot=(.24,sign*.20,0),segs=18)
    uv('Ear bowl',(sign*.268,-.051,1.537),(.026,.018,.046),'noseShade','Head',rot=(.09,sign*.22,0),segs=16)
    uv('Soft cheek accent',(sign*.160,-.175,1.488),(.043,.013,.019),'blush','Head',rot=(0,0,-sign*.55),segs=14)
    x=sign*.107;z=1.594
    uv('Tapered deep eye contour',(x,-.206,z),(.082,.030,.067),'lash','Head',rot=(0,sign*.06,sign*.20),segs=24)
    uv('Eye pearl surface',(x,-.227,z-.008),(.073,.019,.051),'white','Head',rot=(0,sign*.035,sign*.20),segs=22)
    uv('Green iris',(x-sign*.006,-.244,z-.003),(.040,.012,.046),'iris','Head',segs=24)
    uv('Lower iris glow',(x-sign*.004,-.253,z-.017),(.027,.008,.025),'irisLight','Head',segs=18)
    uv('Eye pupil',(x-sign*.009,-.258,z+.005),(.021,.008,.033),'pupil','Head',segs=20)
    uv('Large catchlight',(x-.015-sign*.006,-.266,z+.022),(.013,.0045,.014),'white','Head',segs=16)
    uv('Small catchlight',(x+.01-sign*.006,-.265,z-.011),(.006,.004,.007),'white','Head',segs=12)
    line('Upper lashes',[(x-sign*.072,-.228,z-.007),(x-sign*.034,-.247,z+.042),(x+sign*.018,-.243,z+.050),(x+sign*.069,-.215,z+.023)],'lash','Head',.012)
    line('Warm angled brow',[(x-sign*.060,-.225,z+.074),(x-sign*.017,-.232,z+.086),(x+sign*.029,-.219,z+.086),(x+sign*.062,-.195,z+.073)],'hairRoot','Head',.011)
uv('Small rounded nose',(0,-.232,1.531),(.041,.032,.037),'skin','Head',rot=(.21,0,0),segs=18)
uv('Nostril shadow',(0,-.260,1.512),(.022,.007,.008),'noseShade','Head',segs=14)
line('Mouth quiet expression',[(-.033,-.195,1.466),(-.016,-.214,1.464),(0,-.222,1.466),(.017,-.213,1.467),(.033,-.194,1.473)],'lip','Head',.007)
# Project the eye/cheek details to the curved face so they sit in the
# socket in profile instead of looking like separate goggles.
face_profile=[(1.388,.058,.085,-.046),(1.402,.116,.138,-.037),(1.445,.187,.191,-.011),(1.514,.234,.213,0),(1.604,.252,.228,.005),(1.708,.249,.230,.028),(1.793,.212,.206,.035)]
def facial_surface(x,z):
    i=next((i for i in range(len(face_profile)-1) if face_profile[i+1][0]>=z),len(face_profile)-2)
    a,b=face_profile[i:i+2];t=max(0,min(1,(z-a[0])/(b[0]-a[0])))
    rx,ry,y=[a[j]+t*(b[j]-a[j]) for j in (1,2,3)]
    return y-ry*math.sqrt(max(0,1-(x/rx)**2))
for o in meshes:
    if not o.name.startswith(('Tapered deep eye','Eye pearl','Green iris','Lower iris','Eye pupil','Large catchlight','Small catchlight','Upper lashes','Warm angled brow','Soft cheek')):
        continue
    bpy.context.view_layer.update()
    mat=o.matrix_world.copy();inv=mat.inverted()
    for v in o.data.vertices:
        q=mat@v.co
        if o.name.startswith('Soft cheek'):
            q.y=facial_surface(q.x,q.z)-.001+(.175+q.y)*.35
        else:q.y=facial_surface(q.x,q.z)-.010+(.224+q.y)*.23
        v.co=inv@q
# hair cap and individually tapered rafts, shaped from the approved silhouette
uv('Volumetric hair cap',(0,.073,1.736),(.272,.239,.242),'hair1','Head',segs=28,rings=16)
def clump(n,pts,mat,axis=(1,0,0)):return sweep(n,pts,mat,'Head',12,axis)
for side in (-1,1):
    for i,(z,y,xx,h) in enumerate([(1.72,.125,.266,-.047),(1.66,.092,.293,-.077),(1.615,.055,.247,-.095),(1.77,.108,.286,.045)]):
        clump('Temple sweep',[(side*.123,.085,z+.052,.086,.078),(side*.222,y,z+.035,.085,.081),(side*xx,y+.035,z,.045,.049),(side*(xx+.073),y+.011,z+h,.002,.003)],['hair1','hair2','hair1','hair3'][i],(0,0,1))
    for i in range(4):
        x=side*(.038+i*.054);z=1.83-i*.042
        clump('Nape carved lock',[(x*.53,.108,z+.074,.077,.062),(x,.237,z,.078,.070),(x*1.18,.316,z-.095,.044,.049),(x*1.15,.283,z-.188,.002,.003)],['hair2','hair1','hair2','hairRoot'][i],(1,0,0))
# front locks shaped as five crossing tapered volumes, with the eyes unobscured
front=[
 ('Centre-left fringe',[(.048,-.071,1.914,.079,.059),(.002,-.184,1.845,.086,.068),(-.033,-.231,1.764,.065,.049),(-.066,-.252,1.686,.024,.022),(-.109,-.258,1.659,.002,.003)],'hair3'),
 ('Centre-right fringe',[(.078,-.056,1.909,.066,.064),(.134,-.156,1.861,.077,.074),(.179,-.208,1.780,.066,.051),(.182,-.231,1.707,.023,.024),(.161,-.247,1.671,.003,.002)],'hair2'),
 ('Hero lock',[(.019,-.008,1.934,.058,.055),(.087,-.142,1.866,.071,.069),(.054,-.217,1.784,.064,.056),(.028,-.263,1.714,.032,.030),(.015,-.259,1.655,.001,.003)],'hair3'),
 ('Left slash',[(-.028,.004,1.921,.071,.065),(-.131,-.118,1.878,.086,.071),(-.203,-.179,1.824,.068,.054),(-.246,-.174,1.746,.041,.037),(-.231,-.217,1.688,.002,.003)],'hair2'),
 ('Right temple',[(.097,.02,1.916,.070,.054),(.203,-.068,1.860,.095,.073),(.242,-.139,1.797,.065,.048),(.272,-.132,1.714,.038,.041),(.238,-.196,1.638,.002,.002)],'hair1'),
]
for n,p,m in front:clump(n,p,m)
for i,(ex,ey,ez) in enumerate([(-.355,-.010,1.935),(-.301,.136,2.016),(-.121,.139,2.052),(-.035,.117,2.127),(.126,.01,2.066),(.281,.062,2.009),(.351,.149,1.936),(.211,.247,1.956)]):
    clump('Crown windswept point',[(ex*.22,.081,1.844,.083,.077),(ex*.49,.079+ey*.46,1.956,.074,.065),(ex*.82,ey+.028,ez-.036,.035,.032),(ex,ey,ez,.002,.003)],['hair2','hair1','hair2','hair3'][i%4],(0,1,0))
# Rig: one articulated skin from new mesh volumes. Axes are Z-up and sole level is zero.
bpy.ops.object.select_all(action='DESELECT')
for o in meshes:o.select_set(True)
bpy.context.view_layer.objects.active=meshes[0];bpy.ops.object.join();skin=bpy.context.object;skin.name='Haigen - original skinned surface'
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
arma=bpy.data.armatures.new('Haigen skeleton')
rig=bpy.data.objects.new('Haigen rig',arma);bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
def bone(n,head,tail,parent=None):
    v=arma.edit_bones.new(n);v.head=head;v.tail=tail
    if parent:v.parent=arma.edit_bones[parent]
bone('Soles',(0,0,0),(0,0,.35))
bone('Pelvis',(0,0,.74),(0,0,.96),'Soles')
bone('Spine',(0,0,.96),(0,0,1.33),'Pelvis')
bone('Head',(0,0,1.34),(0,0,1.81),'Spine')
for sign,side in [(-1,'L'),(1,'R')]:
    bone('UpperArm.'+side,(sign*.255,0,1.236),(sign*.382,0,1.025),'Spine')
    bone('Forearm.'+side,(sign*.382,0,1.025),(sign*.402,-.012,.788),'UpperArm.'+side)
    bone('Thigh.'+side,(sign*.13,0,.72),(sign*.131,0,.42),'Pelvis')
    bone('Shin.'+side,(sign*.131,0,.42),(sign*.131,.01,.128),'Thigh.'+side)
    bone('Boot.'+side,(sign*.131,.01,.128),(sign*.131,-.115,.058),'Shin.'+side)
bpy.ops.object.mode_set(mode='OBJECT')
skin.parent=rig;mod=skin.modifiers.new('Haigen skeleton','ARMATURE');mod.object=rig
# Explicit animation clips, all motion stays local to the rig.
from mathutils import Quaternion
def rot(n,x=0,y=0,z=0):
    p=rig.pose.bones[n];p.rotation_mode='QUATERNION'
    rest=p.bone.matrix_local.to_quaternion()
    p.rotation_quaternion=rest.inverted() @ (Quaternion((0,0,1),z)@Quaternion((0,1,0),y)@Quaternion((1,0,0),x)) @ rest
def wloc(n,x,y,z):
    p=rig.pose.bones[n];p.location=p.bone.matrix_local.to_quaternion().inverted()@Vector((x,y,z))
def reset():
    for p in rig.pose.bones:
        p.rotation_mode='QUATERNION';p.rotation_quaternion=(1,0,0,0);p.location=(0,0,0)
def clip(name,frames,callback):
    a=bpy.data.actions.new(name);rig.animation_data_create().action=a
    for f in frames:
        reset();callback(f)
        for p in rig.pose.bones:
            p.keyframe_insert('rotation_quaternion',frame=f,group=p.name)
            if p.name=='Pelvis':p.keyframe_insert('location',frame=f,group=p.name)
    for fc in a.fcurves:
        for k in fc.keyframe_points:k.interpolation='LINEAR'
    rig.animation_data.action=None
    t=rig.animation_data.nla_tracks.new();t.name=name;t.strips.new(name,0,a);t.mute=True
def idle(f):
    q=f/60*2*pi
    wloc('Pelvis',0,0,0);rot('Spine',.023*sin(q),.018*sin(q*.999),0)
    rot('Head',.013*sin(q),.026*sin(q),-.056*sin(q))
    for side,s in [('L',-1),('R',1)]:
        rot('UpperArm.'+side,.045+.019*sin(q),s*.065,0)
        rot('Forearm.'+side,-.074+.013*sin(q),s*.02,0)
def walk(f):
    q=f/24*2*pi;wloc('Pelvis',0,0,-.006+.018*cos(2*q+pi))
    rot('Pelvis',0,.055*sin(q),.105*cos(q))
    rot('Spine',.099,-.04*sin(q),-.15*cos(q));rot('Head',-.049,.014*sin(q),.055*cos(q))
    for side,s in [('L',-1),('R',1)]:
        p=q+(0 if s==-1 else pi)
        phase=(f/24+(0 if s==-1 else .5))%1
        lift=sin(pi*(phase-.46)/.54) if phase>.46 else 0
        rot('Thigh.'+side,.465*cos(p)+.035,-s*.042,0)
        rot('Shin.'+side,-(.105+.63*lift),0,0)
        rot('Boot.'+side,.10*cos(p)+.26*lift,0,0)
        rot('UpperArm.'+side,-.33*cos(p)+.045,s*.082,0)
        rot('Forearm.'+side,-.25-.12*cos(p+.44),s*.045,0)
sc=bpy.context.scene;sc.render.fps=30;sc.frame_start=0;sc.frame_end=60
clip('Idle',range(0,61,5),idle);clip('Walk',range(0,25,2),walk)
# Ground the lowest real boot at every exported walk sample. This does
# not translate the scene root or feed motion back to the existing game.
rig.animation_data.action=bpy.data.actions['Walk']
feet={skin.vertex_groups[n].index for n in ('Boot.L','Boot.R')}
soles=[v.index for v in skin.data.vertices if v.co.z<.032 and any(g.group in feet and g.weight>.9 for g in v.groups)]
correction=[]
for f in range(25):
    sc.frame_set(f);eval=skin.evaluated_get(bpy.context.evaluated_depsgraph_get());temp=eval.to_mesh()
    lowest=min((eval.matrix_world@temp.vertices[i].co).z for i in soles);eval.to_mesh_clear()
    pelvis=rig.pose.bones['Pelvis'];world=pelvis.bone.matrix_local.to_quaternion()@pelvis.location
    correction.append(world.z-lowest)
for f,z in enumerate(correction):
    sc.frame_set(f);wloc('Pelvis',0,0,z);rig.pose.bones['Pelvis'].keyframe_insert('location',frame=f,group='Pelvis')
for fc in rig.animation_data.action.fcurves:
    for k in fc.keyframe_points:k.interpolation='LINEAR'
rig.animation_data.action=None;reset()
# Use embedded colour rather than issuing a separate draw for every fabric.
# All differently coloured components have separate vertices.
old=list(skin.data.materials)
palette=skin.data.color_attributes.new(name='Nordic cloth and skin',type='BYTE_COLOR',domain='POINT')
for poly in skin.data.polygons:
    mat=old[poly.material_index]
    for i in poly.vertices:palette.data[i].color=mat.diffuse_color
buckets=[int(old[poly.material_index].name=='bronze') for poly in skin.data.polygons]
skin.data.materials.clear()
for name,rough in [('Haigen matte pigment',.81),('Haigen bronze pigment',.52)]:
    m=material(name,'ffffff',rough)
    v=m.node_tree.nodes.new('ShaderNodeVertexColor');v.layer_name=palette.name
    m.node_tree.links.new(v.outputs['Color'],m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    skin.data.materials.append(m)
for poly,k in zip(skin.data.polygons,buckets):poly.material_index=k

bpy.ops.object.select_all(action='DESELECT');skin.select_set(True);rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(base/'asset/haigen-original.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True,export_cameras=False,export_lights=False,export_all_influences=False)
print('MODEL',len(skin.data.vertices),len(skin.data.polygons),len(arma.bones),len(skin.data.materials))
bpy.ops.wm.save_as_mainfile(filepath=str(base/'asset/Haigen-original.blend'))
