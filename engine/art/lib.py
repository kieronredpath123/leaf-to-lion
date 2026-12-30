import bpy,math,random,numpy as np
from mathutils import Vector,Matrix,Euler
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
def reset(w,h,samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True
    s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard'
    s.view_settings.look='None';s.cycles.max_bounces=6
    return s
def mat(name,col,rough=.5,sss=0,emit=0,coat=0,trans=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    c=lin(col);b.inputs['Base Color'].default_value=c;b.inputs['Roughness'].default_value=rough
    b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.2,.1,.05)
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Transmission Weight'].default_value=trans
    if emit:b.inputs['Emission Color'].default_value=c;b.inputs['Emission Strength'].default_value=emit
    return m
def put(o,m,parent=None):
    if o.name not in bpy.context.scene.collection.objects and not o.users_collection: bpy.context.scene.collection.objects.link(o)
    if m:o.data.materials.append(m)
    if parent:o.parent=parent
    return o
def ball(loc,scale,m=None,rot=(0,0,0),parent=None,seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc,rotation=rot);o=bpy.context.object
    o.scale=scale if hasattr(scale,'__len__') else (scale,)*3
    for p in o.data.polygons:p.use_smooth=True
    return put(o,m,parent)
def tube(pts,r,m,parent=None):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=6;cu.use_fill_caps=True
    sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1);sp.use_endpoint_u=True;sp.order_u=min(4,len(pts))
    for p,q in zip(sp.points,pts):p.co=(*q,1)
    return put(bpy.data.objects.new('c',cu),m,parent)
_v=None
def veins():
    global _v
    if _v:return _v
    n=512;v,u=np.mgrid[0:n,0:n]/(n-1);a=np.abs(u*2-1)
    mid=np.clip(1-a/(.07*(1.15-v)),0,1)
    f=(v*8-a*1.5)%1;d=np.minimum(f,1-f);side=np.clip(1-d/.07,0,1)*(1-a*.7)
    m=np.clip(np.maximum(mid*1.5,side*.75),0,1)
    im=bpy.data.images.new('v',n,n,float_buffer=True);px=np.ones((n,n,4),'f');px[...,:3]=m[...,None];im.pixels.foreach_set(px.ravel());im.pack();_v=im;return im
def leafmat(name,base,vein,glow=0):
    m=mat(name,base,.38,coat=.25);nt=m.node_tree;b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage');t.image=veins();t.image.colorspace_settings.name='Non-Color'
    x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=lin(base);x.inputs[7].default_value=lin(vein)
    nt.links.new(t.outputs[0],x.inputs[0]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
    bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.02;bp.invert=True
    nt.links.new(t.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal'])
    if glow:
        nt.links.new(x.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=glow
    return m
# leaf lies along +Y from origin, face +Z
def leaf(L,W,m,bend=.25,fold=.18,twist=0,parent=None,nu=16,nv=30):
    vs=[];uv=[]
    for j in range(nv+1):
        t=j/nv;w=W*.5*(math.sin(math.pi*t**.72)**.85 if 0<t<1 else 0)+.004
        for i in range(nu+1):
            u=i/nu*2-1;x=u*w;z=fold*abs(u)*w+bend*L*(-(t-.25)**2)+.02*L*math.sin(t*14)*abs(u)**2
            vs.append((x,t*L,z+twist*x*t));uv.append((i/nu,t))
    fs=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]
    me=bpy.data.meshes.new('leaf');me.from_pydata(vs,[],fs);l=me.uv_layers.new()
    for p in me.polygons:
        p.use_smooth=True
        for li in p.loop_indices:l.data[li].uv=uv[me.loops[li].vertex_index]
    o=put(bpy.data.objects.new('leaf',me),m,parent)
    s=o.modifiers.new('s','SOLIDIFY');s.thickness=.011*L**.5;s.offset=0;return o
def lion(loc=(0,0,0),scale=1,rot=(0,0,0),seed=4):
    root=bpy.data.objects.new('lion',None);bpy.context.scene.collection.objects.link(root)
    R=random.Random(seed)
    # sculpted head: merge blobs
    parts=[((0,0,0),(1,.82,.98)),((0,-.12,.38),(.78,.66,.52)),((.5,-.25,-.28),(.42,.42,.4)),((-.5,-.25,-.28),(.42,.42,.4)),
      ((0,-.62,.06),(.27,.44,.42)),((.2,-.78,-.32),(.29,.29,.24)),((-.2,-.78,-.32),(.29,.29,.24)),((0,-.6,-.56),(.25,.27,.2)),
      ((.4,-.6,.4),(.26,.18,.12)),((-.4,-.6,.4),(.26,.18,.12)),((.27,-.7,-.3),(.34,.33,.27)),((-.27,-.7,-.3),(.34,.33,.27))]
    obs=[ball(l,s) for l,s in parts]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();h=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=h.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.022;r.use_smooth_shade=True
    s=h.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=16
    bpy.ops.object.modifier_apply(modifier='r');bpy.ops.object.modifier_apply(modifier='s')
    me=h.data;ca=me.color_attributes.new('col','FLOAT_COLOR','POINT')
    A,C,D=[np.array(lin(c)) for c in('#FFAE3B','#FFF0D2','#E8862A')]
    def sm(d,a,b):return float(np.clip((b-d)/(b-a),0,1))**1.0
    for i,v in enumerate(me.vertices):
        x,y,z=v.co;k=0
        if y<-.3:
            k=max(sm(math.hypot(x/.5,(z+.42)/.33),.8,1.08),sm(math.hypot((abs(x)-.42)/.25,(z-.14)/.3),.7,1.1)*.85)
        c=A*(1-k)+C*k
        d=sm(math.hypot(x/.13,(z-.72)/.34),.5,1.1)*.55*(y<0);c=c*(1-d)+D*d
        ca.data[i].color=c
    fm=mat('fur','#F2A032',.6,sss=.12);nt=fm.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='col'
    nt.links.new(at.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    put(h,fm,root)
    brown=mat('brown','#4A2412',.3,coat=.6);dark=mat('eye','#1A0B05',.06,coat=1);white=mat('w','#FFFFFF',.3,emit=2.2)
    amber=mat('amber','#8A3F0C',.15,coat=1);pink=mat('pink','#F6B98A',.6,sss=.1);tawny=mat('tawny','#FCA634',.6,sss=.1)
    for sx in(-1,1):
        ball((sx*.42,-.70,.15),(.15,.11,.185),dark,(0,0,sx*.22),root)
        ball((sx*.42-.045,-.812,.215),(.05,.022,.06),white,parent=root,seg=24)
        ball((sx*.42+.05,-.808,.08),(.024,.012,.028),white,parent=root,seg=24)
        ball((sx*.82,-.2,.72),(.25,.15,.25),tawny,(0,sx*.5,0),root);ball((sx*.81,-.32,.71),(.155,.08,.155),pink,(0,sx*.5,0),root)
        tube([(0,-1.07,-.2),(0,-1.085,-.36),(sx*.12,-1.085,-.52),(sx*.34,-1.02,-.45),(sx*.44,-.90,-.29)],.024,brown,root)
        for a,b in((.26,-.2),(.37,-.24),(.29,-.31)):ball((sx*a,-1.02+(a-.26)*.35,b),.017,brown,parent=root,seg=16)
    # nose
    n=ball((0,-1.06,-.1),(.235,.12,.145),brown,parent=root)
    for v in n.data.vertices:
        if v.co.z<0:v.co.x*=1-.6*(-v.co.z)
    # leaf mane
    mats=[leafmat('l0','#0F5B33','#3F9A55'),leafmat('l1','#1F8A42','#7CCB62'),leafmat('l2','#4DB848','#B7EA7A'),leafmat('l3','#8ED14B','#E2F7A0'),leafmat('l4','#FFC531','#FFEFA3')]
    rings=[(16,.72,1.18,.72,.42,[0,0,1],.42),(17,.78,.98,.62,.16,[1,1,2],.3),(16,.82,.76,.52,-.08,[2,4,3,2],.16),]
    for n,r0,L,W,y,ms,tilt in rings:
        off=R.random()
        for i in range(n):
            a=2*math.pi*(i+off)/n+R.uniform(-.06,.06);l=L*R.uniform(.9,1.1)
            if math.sin(a)<-.5:l*=1.06
            o=leaf(l,W*R.uniform(.92,1.08),mats[ms[i%len(ms)] if len(ms)==4 else R.choice(ms)],bend=.22,twist=R.uniform(-.2,.2),parent=root)
            d=Vector((math.cos(a),0,math.sin(a)));t=tilt+R.uniform(-.08,.08)
            Y=(d*math.cos(t)+Vector((0,-1,0))*math.sin(t)*.7).normalized();X=Y.cross(Vector((0,-1,0))).normalized();Z=X.cross(Y)
            M=Matrix((X,Y,Z)).transposed().to_4x4();M.translation=d*r0+Vector((0,y,0));o.matrix_local=M
    for sx,l in():
        o=leaf(l,.3,mats[3 if sx else 4],bend=.3,parent=root);o.location=(sx*.2,-.78+abs(sx)*.05,-.66);o.rotation_euler=(math.radians(-100),0,math.radians(180)+sx*.5)
    root.location=loc;root.scale=(scale,)*3;root.rotation_euler=rot;return root
def area(loc,target,size,power,col):
    d=bpy.data.lights.new('a','AREA');d.size=size;d.energy=power;d.color=lin(col)[:3];o=bpy.data.objects.new('a',d);o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);return o
def cam(loc,target,lens):
    d=bpy.data.cameras.new('c');d.lens=lens;o=bpy.data.objects.new('c',d);o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o;return o
def world(col,st):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=lin(col);b.inputs[1].default_value=st
def render(p):
    bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
