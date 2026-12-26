from lira import *
from PIL import Image
def sv(n,o,h=660):
    o=o.copy(); A=o[...,3:]; o[...,:3]=np.where(A>.003,o[...,:3]/np.maximum(A,1e-4),0); u=(o[:h].clip(0,1)*255).round().astype(np.uint8); fade=1; Image.fromarray(cv2.cvtColor(u,cv2.COLOR_BGRA2RGBA)).save(f'../game/{n}.webp',quality=86,method=6)
P=lambda e:np.dstack([E[e].clip(0,255)/255*(a/255.)[...,None],a/255.]).astype(np.float32)
for e in ['smile','sad','sure','shock','joy','mad']: sv('nova-'+e,P(e))
for e in ['smile','sad','joy']: sv('lira-'+e,lira(e))
for e in ['mad','sad']: sv('umbra-'+e,umbra(e))
sv('odraz-smile',odraz('smile'))
