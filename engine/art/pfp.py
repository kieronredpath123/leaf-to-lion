import sys;sys.path.insert(0,'/tmp/w')
from lib import *
q=int(sys.argv[1]);s=reset(q,q,int(sys.argv[2]));s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
lion(rot=(0,0,0));world('#FFF3D6',.4)
area((-4,-6,5),(0,0,0),3,520,'#FFF0D0');area((5,-5,0),(0,0,0),4,110,'#CFEFFF');area((0,4,5),(0,0,0),3,500,'#FFD36B')
cam((0,-13,.1),(0,0,-.02),108)
render('/tmp/w/pfp_raw.png')
