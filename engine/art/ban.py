import sys;sys.path.insert(0,'/tmp/w')
from lib import *
q=float(sys.argv[1]);s=reset(int(2560*q),int(1440*q),int(sys.argv[2]));s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
R=random.Random(7)
lion((5.75,0,.0),.98,(0,0,math.radians(-9)))
G=[leafmat('g0','#1C7A45','#55B268'),leafmat('g1','#1F8A42','#7CCB62'),leafmat('g2','#4DB848','#B7EA7A')]
hero=leafmat('hero','#58C443','#D6F78E',.12);stem=mat('stem','#6CC04A',.4,coat=.3)
# hills
for x,z,rx,rz,y,c in((-8,-9.3,11,6.2,9,'#3FA34D'),(7,-9.6,13,6.4,11,'#2C8C4A'),(0,-9.6,12,5.6,6,'#5DBB4F')):ball((x,y,z),(rx,3,rz),mat('h',c,.8),seg=96)
def place(o,p,ang,tip=0,roll=0):
    d=Vector((math.cos(ang),-math.sin(tip),math.sin(ang))).normalized();X=d.cross(Vector((0,-1,0))).normalized();Z=X.cross(d)
    M=Matrix((X,d,Z)).transposed().to_4x4()@Matrix.Rotation(roll,4,'Y');M.translation=p;o.matrix_local=M
# hero plant
base=Vector((-5.0,0,-1.1))
tube([(-4.7,.1,-7),(-4.6,.1,-4),(-4.75,.05,-2.3),tuple(base)],.1,stem)
o=leaf(3.05,2.2,hero,bend=.12,fold=.22,nu=30,nv=60);place(o,base+Vector((-.12,0,-.1)),math.radians(128),.2,.12)
o=leaf(1.9,1.15,G[1],bend=.25);place(o,base+Vector((.03,.12,-.12)),math.radians(52),.25,-.2)
for z,a,l in((-2.7,150,2.6),(-3.4,30,2.8)):
    o=leaf(l,l*.5,G[1],bend=.3);place(o,Vector((-4.7,.1,z)),math.radians(a),.3)
# water drops climbing to the leaf
wat=mat('water','#3DB8FF',.05,coat=1,emit=.25)
def drop(p,r):
    o=ball(p,r,wat,seg=32)
    for v in o.data.vertices:
        z=v.co.z
        if z>0:k=(1-z)**.55 if z<1 else 0;v.co.x*=k/max((1-z*z)**.5,1e-3) if z<1 else 1;v.co.y*=k/max((1-z*z)**.5,1e-3) if z<1 else 1;v.co.z*=1.65
for x,z,r in((-4.15,-1.75,.17),(-5.25,-1.85,.15),(-4.3,-2.6,.21),(-5.4,-2.75,.2),(-4.05,-3.6,.23),(-5.3,-4.1,.25)):drop((x,-.6,z),r)
# photons
ph=mat('ph','#FFD83A',.3,emit=1.5);tr=bpy.data.materials.new('tr');tr.use_nodes=True;nt=tr.node_tree;nt.nodes.clear()
e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin('#FFF1A0');e.inputs[1].default_value=1.2;t=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.5
ou=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(e.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],ou.inputs[0])
sun=Vector((-11.4,2,1.5))
ball(sun,2.1,mat('sun','#FFB81F',.6,emit=.75),seg=96)
for tx,tz,f in((-5.9,.55,1),(-6.4,.2,.72),(-6.6,1.25,.94),(-6.5,-.6,.95),(-5.6,1.85,.9),(-6.4,-.5,.7),(-6.5,.9,.78),(-6,1.6,.66)):
    a=Vector((sun.x,-1,sun.z));b=Vector((tx,-1,tz));p=a.lerp(b,f);d=(b-a).normalized();r=.13
    ball(p,r,ph,seg=24)
    cu=tube([tuple(p),tuple(p-d*.5),tuple(p-d*1.1)],r*.8,tr);cu.data.splines[0].points[1].radius=.45;cu.data.splines[0].points[2].radius=.02;cu.visible_shadow=False
# foreground foliage (TV view only)
for i in range(46):
    x=-13.5+27*i/45+R.uniform(-.3,.3)
    l=R.uniform(2.2,3.6)*(1.25 if abs(x)>8 else .8);o=leaf(l,l*R.uniform(.3,.42),R.choice(G),bend=R.uniform(.1,.35))
    place(o,Vector((x,-3-(i*7%11)*.9,-7.6)),math.radians(90+R.uniform(-32,32)),R.uniform(0,.3))
world('#DDF3FF',.5);area((-9,-10,8),(0,0,0),6,1900,'#FFEFC0');area((8,-9,2),(3,0,0),6,900,'#E5F3FF');area((6,6,8),(5,0,0),4,700,'#FFD98A')
c=cam((0,-40,0),(0,0,0),50);c.data.type='ORTHO';c.data.ortho_scale=25.6
render('/tmp/w/ban_raw.png')
