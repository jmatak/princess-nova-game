from lira import *
from PIL import Image
ey=cv2.GaussianBlur(cv2.dilate(np.maximum(eyL,eyR),np.ones((5,5),np.uint8)),(0,0),1.5).astype(np.float32)/255; ey*=np.clip((yy-178)/6,0,1); mo=cv2.GaussianBlur(cv2.dilate(mouthR,np.ones((9,9),np.uint8)),(0,0),2).astype(np.float32)/255
P=lambda e:np.dstack([E[e].clip(0,255)/255,np.ones((H,W))]); info={}
def sv(n,o,m,box):
    x0,y0,x1,y1=box; c=(o[...,:3]).clip(0,1)*255; u=np.dstack([c,m*255]).round().astype(np.uint8)[y0:y1,x0:x1]; Image.fromarray(cv2.cvtColor(u,cv2.COLOR_BGRA2RGBA)).save(f'../game/{n}.webp',quality=88,method=6); info[n]=box
eb=(276,172,464,260); mb=(330,248,412,304); fb=lambda b:(W-b[2],b[1],W-b[0],b[3])
for who,fn,fl in [('nova',P,0),('lira',lira,1),('umbra',umbra,1),('odraz',odraz,1)]:
    for k,m,b in [('blink',ey,eb),('talk',mo,mb)]: sv(f'{who}-{k}',fn(k),flip(m) if fl else m,fb(b) if fl else b)
c=Image.new('RGB',(1380,440),(110,60,170))
for i,(n,k) in enumerate([('nova-smile','nova'),('lira-sad','lira'),('umbra-mad','umbra')]):
    im=Image.open(f'../game/{n}.webp').copy()
    for q in ('blink','talk'): p=Image.open(f'../game/{k}-{q}.webp'); im.alpha_composite(p,info[f'{k}-{q}'][:2])
    im=im.resize((920,880)).crop((260,0,720,440)) if i==0 else im.resize((920,880)).crop((200,0,660,440)); c.paste(im,(i*460,0),im)
c.save('chk.png'); print(info)
