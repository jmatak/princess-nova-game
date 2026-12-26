import cv2,numpy as np,subprocess,sys
N=1200; S=600
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); y2,x2=np.mgrid[0:S,0:S].astype(np.float32)*2
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (4,2,0)],np.float32)
def fnoise(n,beta,seed):
    r=np.random.default_rng(seed); f=np.fft.rfft2(r.standard_normal((n,n))); ky=np.fft.fftfreq(n)[:,None]*n; kx=np.fft.rfftfreq(n)[None]*n; k=np.hypot(kx,ky); k[0,0]=1; f*=k**(-beta/2); f[0,0]=0; v=np.fft.irfft2(f,(n,n)); return ((v-v.min())/(v.max()-v.min())).astype(np.float32)
def grad(stops):
    p=[s[0]*N for s in stops]; c=[hexc(s[1]) for s in stops]; g=np.stack([np.interp(np.arange(N),p,[q[i] for q in c]) for i in range(3)],-1).astype(np.float32); return np.repeat(g[:,None],N,1)
def add(im,l,k=1.): return 255-(255-im)*(1-np.clip(l*k,0,255)/255)          # screen
def stars(im,n,seed,ymax=.75,col='#ffffff'):
    r=np.random.default_rng(seed); l=np.zeros((N,N),np.float32)
    for i in range(n):
        x,y=r.uniform(0,N),r.uniform(0,N*ymax)**1.0; q=r.uniform(.6,1.7)**1.6*.75; cv2.circle(l,(int(x*8),int(y*8)),int(q*8),float(r.uniform(90,255)),-1,cv2.LINE_AA,3)
    big=np.zeros_like(l)
    for i in range(n//22):
        x,y,q=r.uniform(0,N),r.uniform(0,N*ymax*.9),r.uniform(6,17)
        for a in (0,1.5708):
            cv2.line(big,(int(x-np.cos(a)*q),int(y-np.sin(a)*q)),(int(x+np.cos(a)*q),int(y+np.sin(a)*q)),200.,1,cv2.LINE_AA)
        cv2.circle(big,(int(x),int(y)),2,255.,-1,cv2.LINE_AA)
    l=l+cv2.GaussianBlur(l,(0,0),3)*1.2+big+cv2.GaussianBlur(big,(0,0),4)*2.4; return add(im,l[...,None]*hexc(col)/255)
def disc_glow(cx,cy,r): d=np.hypot(xx-cx,yy-cy); return np.exp(-np.clip(d-r*.2,0,None)/r)
def moon(im,cx,cy,r,tint='#f4e2ff',sh='#b99be8',seed=3):
    im=add(im,disc_glow(cx,cy,r*1.5)[...,None]*hexc(tint)*.62); d=np.hypot(xx-cx,yy-cy); m=np.clip(r-d+.5,0,1)[...,None]; t=cv2.resize(fnoise(256,2.6,seed),(N,N),interpolation=cv2.INTER_CUBIC); t=np.clip((t-.36)*2.6,0,1); limb=np.sqrt(np.clip(1-(d/r)**2,0,1)); li=np.clip(.55+.45*limb-.25*((xx-cx)-(yy-cy)*-.4)/r,0,1); c=(hexc(sh)*(1-t[...,None])+hexc(tint)*t[...,None])*li[...,None]**.5; return im*(1-m)+c*m
def puffs(P,ramp,seed,light=(-.55,-.75),alpha=1.,soft=0,rim=.35,base=None):
    """clouds or foliage made of lit balls. P: x,y,r at full size"""
    h=np.full((S,S),-1e3,np.float32)
    for x,y,r in P:
        a0,a1=max(0,int((x-r)/2)),min(S,int((x+r)/2)+2); b0,b1=max(0,int((y-r)/2)),min(S,int((y+r)/2)+2)
        if a0>=a1 or b0>=b1: continue
        d=r*r-(x2[b0:b1,a0:a1]-x)**2-(y2[b0:b1,a0:a1]-y)**2; v=np.where(d>0,np.sqrt(np.maximum(d,0))+ (y-600)*.25,-1e3); h[b0:b1,a0:a1]=np.maximum(h[b0:b1,a0:a1],v)
    m=(h>-900).astype(np.float32); hh=np.where(m>0,h,0); hh=hh+(fnoise(S,3.3,seed)-.5)*70+(fnoise(S,2.7,seed+50)-.5)*16; hh=cv2.GaussianBlur(hh,(0,0),1.6); gy,gx=np.gradient(hh); gx/=2; gy/=2; nz=1/np.sqrt(gx*gx+gy*gy+1); l=(-gx*light[0]-gy*light[1]+.42)*nz; l=np.clip(l*.82+.1,0,1)**.9; l=cv2.GaussianBlur(l,(0,0),1.6)
    if base is not None: l=np.clip(l*np.clip((base-y2)/260,.25,1),0,1)
    xs=np.linspace(0,1,len(ramp)); cs=[hexc(c) for c in ramp]; c=np.stack([np.interp(l,xs,[q[i] for q in cs]) for i in range(3)],-1).astype(np.float32)
    m=cv2.GaussianBlur(m,(0,0),.9+soft); return cv2.resize(c,(N,N),interpolation=cv2.INTER_CUBIC),cv2.resize(m,(N,N),interpolation=cv2.INTER_LINEAR)*alpha
def over(im,cm): c,m=cm; return im*(1-m[...,None])+c*m[...,None]
def bank(seed,y,amp,n,r0,r1,x0=-60,x1=1260,fill=True):
    r=np.random.default_rng(seed); P=[]
    for i in range(n):
        x=r.uniform(x0,x1); q=r.uniform(r0,r1); top=y-amp*(.5+.5*np.sin(x*.011+seed)*np.cos(x*.0047+seed*2)); P.append((x,top+r.uniform(0,amp*.6),q))
        if fill: P.append((x+r.uniform(-40,40),top+q*1.1+r.uniform(0,90),q*1.25)); P.append((x+r.uniform(-40,40),top+q*2.4+r.uniform(0,160),q*1.4))
    return P
def svg(im,body,defs='',bloom=0):
    open('b.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" width="{N}" height="{N}"><defs>{defs}</defs>{body}</svg>'); subprocess.run(['rsvg-convert','b.svg','-o','b.png'],check=True); o=cv2.imread('b.png',-1).astype(np.float32); a=o[...,3:]/255; return im*(1-a)+o[...,:3]*a
def bloom(im,th=170,k=.55,s=22):
    q=cv2.resize(im,(300,300),interpolation=cv2.INTER_AREA); b=np.clip(q-th,0,None)*255/(255-th); b=cv2.GaussianBlur(b,(0,0),s/4)+cv2.GaussianBlur(b,(0,0),s/1.4)*.7; return add(im,cv2.resize(b,(N,N),interpolation=cv2.INTER_CUBIC),k)
def fog(im,y,h,col,k,seed): n=cv2.resize(fnoise(256,3,seed),(N,N),interpolation=cv2.INTER_CUBIC); a=np.exp(-((yy-y)/h)**2)*k*(.45+n*.9); a=np.clip(a,0,1)[...,None]; return im*(1-a)+hexc(col)*a
def finish(im,name,vig=.35):
    r=np.random.default_rng(1); d=np.hypot((xx-600)/850,(yy-560)/850); im=im*(1-vig*np.clip(d-.35,0,1)[...,None]); im=im+r.normal(0,1.6,(N,N,1)); im=im.clip(0,255).astype(np.uint8); cv2.imwrite(name+'.png',im); cv2.imwrite(f'../game/{name}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,84])
# ---- castle parts
class Castle:
    def __init__(s,lit,mid,dark,roof,roof2,win,edge): s.p=(lit,mid,dark,roof,roof2,win,edge); s.d=f'<linearGradient id="w"><stop offset="0" stop-color="{lit}"/><stop offset=".35" stop-color="{mid}"/><stop offset="1" stop-color="{dark}"/></linearGradient><linearGradient id="r"><stop offset="0" stop-color="{roof}"/><stop offset=".5" stop-color="{roof2}"/><stop offset="1" stop-color="{dark}"/></linearGradient><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="{win}"/></linearGradient>'; s.o=''; s.g=np.random.default_rng(5)
    def tower(s,x,b,w,h,rh=2.1,win=3,flag=False):
        t=b-h; o=f'<rect x="{x-w/2}" y="{t}" width="{w}" height="{h+60}" fill="url(#w)"/>'
        for k in range(int(h/18)): 
            if s.g.random()<.55: q=s.g.uniform(-.42,.2)*w; o+=f'<rect x="{x+q:.0f}" y="{t+12+k*18:.0f}" width="{w*.18:.0f}" height="5" fill="{s.p[2]}" opacity=".28"/>'
        o+=f'<rect x="{x-w*.6}" y="{t-w*.12}" width="{w*1.2}" height="{w*.2}" rx="2" fill="url(#w)"/>'+''.join(f'<rect x="{x-w*.6+i*w*.27:.1f}" y="{t-w*.26:.1f}" width="{w*.15:.1f}" height="{w*.16:.1f}" fill="url(#w)"/>' for i in range(5))
        o+=f'<path d="M{x-w*.66} {t-w*.1} Q{x-w*.16} {t-rh*w*.45} {x} {t-rh*w} Q{x+w*.16} {t-rh*w*.45} {x+w*.66} {t-w*.1} Q{x} {t+w*.08} {x-w*.66} {t-w*.1}Z" fill="url(#r)"/><path d="M{x-w*.5} {t-w*.12} Q{x-w*.12} {t-rh*w*.45} {x-1} {t-rh*w+4}" stroke="{s.p[6]}" stroke-width="{max(1.5,w*.035)}" fill="none" opacity=".9"/><path d="M{x} {t-rh*w} v{-w*.32}" stroke="{s.p[6]}" stroke-width="2"/><circle cx="{x}" cy="{t-rh*w-w*.34}" r="{max(2,w*.05)}" fill="#fff"/>'
        if flag: o+=f'<path d="M{x} {t-rh*w-w*.3} q{w*.3} {-w*.12} {w*.6} {w*.05} q{-w*.2} {w*.08} {-w*.1} {w*.2} q{-w*.25} {-w*.05} {-w*.5} {w*.05}Z" fill="{s.p[5]}"/>'
        for i in range(win):
            y=t+w*.35+i*min(w*.95,(h-w*.5)/max(win,1)); q=w*.13
            if y>b-w*.3: break
            o+=f'<path d="M{x-q} {y+w*.42} V{y+q} A{q} {q} 0 0 1 {x+q} {y+q} V{y+w*.42}Z" fill="url(#v)" stroke="{s.p[2]}" stroke-width="2"/>'
        o+=f'<path d="M{x-w/2+1} {t} V{b+50}" stroke="{s.p[6]}" stroke-width="2" opacity=".7"/>'; s.o+=o
    def hall(s,x,b,w,h):
        t=b-h; s.o+=f'<rect x="{x-w/2}" y="{t}" width="{w}" height="{h+60}" fill="url(#w)"/><path d="M{x-w*.56} {t+4} L{x} {t-w*.5} L{x+w*.56} {t+4}Z" fill="url(#r)"/><path d="M{x-w*.5} {t} L{x} {t-w*.45}" stroke="{s.p[6]}" stroke-width="3"/>'
        R=w*.17; cy=t+R*1.35; s.o+=f'<circle cx="{x}" cy="{cy}" r="{R}" fill="url(#v)" stroke="{s.p[2]}" stroke-width="5"/>'+''.join(f'<path d="M{x} {cy}L{x+R*np.cos(a):.1f} {cy+R*np.sin(a):.1f}" stroke="{s.p[2]}" stroke-width="2.4"/>' for a in np.arange(8)*np.pi/4)+f'<circle cx="{x}" cy="{cy}" r="{R*.35}" fill="{s.p[5]}" stroke="{s.p[2]}" stroke-width="2.4"/>'
        for q in (-.3,0,.3): e=w*.075; Y=t+R*2.9; s.o+=f'<path d="M{x+q*w-e} {Y+w*.3} V{Y+e} A{e} {e*1.3} 0 0 1 {x+q*w+e} {Y+e} V{Y+w*.3}Z" fill="url(#v)" stroke="{s.p[2]}" stroke-width="3"/>'
def castle_scene(name,sky,C,cl,moonc,dawn=False):
    im=grad(sky); n=cv2.resize(fnoise(512,2.7,11),(N,N),interpolation=cv2.INTER_CUBIC); im=add(im,np.clip(n-.5,0,1)[...,None]*hexc(sky[2][1])*1.5*np.clip(1.1-yy/900,0,1)[...,None]); im=stars(im,130 if dawn else 420,2,.62)
    im=moon(im,785,235,105,*moonc)
    im=over(im,puffs(bank(3,640,150,34,46,110),cl[0],1,alpha=.85,soft=1.2))
    K=Castle(*C[1]);
    for x,w,h in [(60,40,180),(150,54,260),(235,36,190),(960,44,220),(1050,60,300),(1140,40,190)]: K.tower(x,800,w,h,win=3)
    im=svg(im,f'<g opacity=".82">{K.o}</g>',K.d); im=fog(im,770,120,cl[0][-1],.6,8)
    K=Castle(*C[0])
    K.tower(430,840,70,330,win=4);K.tower(760,840,70,300,win=4);K.tower(600,800,92,560,2.4,5,True);K.tower(505,830,62,430,2.2,4);K.tower(700,830,62,400,2.2,4,True);K.hall(600,860,230,250);K.tower(465,870,84,210,1.7,2);K.tower(738,870,84,210,1.7,2);K.tower(350,880,64,190,1.9,2,True);K.tower(850,880,64,180,1.9,2)
    im=svg(im,K.o,K.d); im=over(im,puffs(bank(7,890,90,40,40,92),cl[1],5,rim=.5)); im=over(im,puffs(bank(12,1040,90,36,60,130),cl[2],6,soft=2)); im=fog(im,1010,70,cl[1][2],.42,4); im=fog(im,1180,130,cl[2][1],.85,9); return bloom(im,176,.6)
def akademija():
    im=castle_scene('akademija',[(0,'#0c0432'),(.3,'#2a0d78'),(.6,'#7a2fd0'),(.8,'#e07be0'),(1,'#f2a6e4')],[('#c9a2ff','#7b4bd6','#2f1682','#a678ff','#5a2cc0','#ffb6ea','#f3dcff'),('#9a78e8','#6a45c0','#40258e','#8a62dc','#5a38ac','#f2b8f0','#cdb2ff')],[['#4a1f9a','#7a3cc8','#c879e2','#ffc4f0'],['#3a1788','#6a30c0','#c070e4','#ffd2f6'],['#1c0a58','#3a1a8c','#7a3cc4','#d08cf0']],('#fbeaff','#c0a0ee')); finish(im,'bg-akademija')
def zora():
    im=castle_scene('zora',[(0,'#2b1a78'),(.28,'#7a48c8'),(.52,'#f08abf'),(.72,'#ffc58f'),(1,'#ffe6b4')],[('#fff0e2','#e8a8c8','#8a4a9c','#ff9ab8','#b8559c','#fff0b0','#ffffff'),('#f8c0d0','#d088b8','#9a5aa8','#e892b4','#b0609c','#ffe8b8','#ffe4ec')],[['#b060b8','#e88ab8','#ffc0a8','#fff0d0'],['#a050b0','#e888b8','#ffc8b0','#fff8e4'],['#7a3a9c','#c868b0','#ff9fb4','#ffe0c0']],('#fff4e6','#f0c4d4'),True)
    l=np.zeros((N,N),np.float32)
    for x,y,q in [(395,190,34),(470,165,30)]:
        for a in np.arange(4)*np.pi/4: k=q if a%1.57<.01 else q*.45; cv2.line(l,(int(x-np.cos(a)*k),int(y-np.sin(a)*k)),(int(x+np.cos(a)*k),int(y+np.sin(a)*k)),255.,2,cv2.LINE_AA)
        cv2.circle(l,(x,y),5,255.,-1,cv2.LINE_AA)
    l=l+cv2.GaussianBlur(l,(0,0),8)*1.6+cv2.GaussianBlur(l,(0,0),26)*2.6; im=add(im,l[...,None]*np.array([.92,.97,1])); finish(im,'bg-zora',.2)
def trunk(x,b,w,h,c,lean=0): 
    return f'<path d="M{x-w} {b} C{x-w*.45} {b-h*.25} {x-w*.5+lean*.5} {b-h*.6} {x-w*.42+lean} {b-h} L{x+w*.42+lean} {b-h} C{x+w*.5+lean*.5} {b-h*.6} {x+w*.45} {b-h*.25} {x+w*1.1} {b} Q{x+w*.5} {b-14} {x} {b+4} Q{x-w*.4} {b-10} {x-w} {b}Z" fill="{c}"/>'
def suma():
    im=grad([(0,'#0d0634'),(.3,'#32106a'),(.55,'#9a349e'),(.72,'#ff8ab8'),(.8,'#8a3aa0'),(1,'#1c0a44')]); im=stars(im,260,5,.45); im=moon(im,600,360,120,'#ffe6f2','#e2a4d4')
    r=np.random.default_rng(8)
    def grove(ys,n,rad,ramp,tc,seed,h,al=1,gap=0,w=20):
        nonlocal im; q=np.random.default_rng(seed); P=[]; t=''
        for i in range(n):
            x=(i+.5+q.uniform(-.25,.25))*N/n
            if gap and abs(x-600)<gap: continue
            y=ys-h+q.uniform(-50,50); t+=trunk(x,ys+30,w*q.uniform(.8,1.3),ys+30-y,tc,q.uniform(-20,20)); P+=[(x+q.normal(0,rad*.75),y+q.normal(0,rad*.42),rad*q.uniform(.38,.72)) for _ in range(16)]
        im=svg(im,f'<g opacity="{al}">{t}</g>'); im=over(im,puffs(P,ramp,seed,alpha=al))
    grove(790,9,80,['#7a3aa8','#b058c0','#e88ad0','#ffc4e4'],'#7a3a9c',1,270,.8); im=fog(im,780,90,'#ff9ac8',.55,3)
    grove(880,6,120,['#4a1a86','#8a30ac','#d85cc4','#ffb4ec'],'#4a1a72',2,400,1,120,26); im=fog(im,900,80,'#d070d0',.4,4)
    grove(1010,5,190,['#1e0a50','#4c1a86','#9a3cb8','#f08ae0'],'#1a0840',4,660,1,260,48)
    g='<path d="M-10 960 Q300 900 600 930 T1210 950 V1210 H-10Z" fill="#241058"/><path d="M500 935 Q640 1000 470 1080 T560 1210 H760 Q640 1120 690 1050 T600 932Z" fill="#7a3cb0" opacity=".55"/><path d="M-10 1060 Q260 1000 520 1080 T1210 1040 V1210 H-10Z" fill="#150838"/>'
    for i in range(26):
        x=r.uniform(20,1180); 
        if 470<x<730: continue
        y=r.uniform(945,1120); s=r.uniform(.6,1.7)*(y/1000)**2; c=['#ff7ad0','#8ae4ff','#ffd27a'][i%3]; g+=f'<g transform="translate({x} {y}) scale({s})"><path d="M-5 0 Q-3 -14 -4 -26 h8 Q3 -14 6 0Z" fill="#f4dcff"/><path d="M-22 -22 C-20 -46 20 -46 22 -22 Q0 -14 -22 -22Z" fill="{c}"/><path d="M-14 -30 q4 -9 13 -11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>'
    im=svg(im,g); l=np.zeros((N,N),np.float32)
    for i in range(70): cv2.circle(l,(int(r.uniform(0,N)),int(r.uniform(520,1130))),int(r.uniform(2,4)),float(r.uniform(150,255)),-1,cv2.LINE_AA)
    l=l+cv2.GaussianBlur(l,(0,0),7)*4; im=add(im,l[...,None]*np.array([.62,.9,1])); ray=np.zeros((N,N),np.float32)
    for a in (-.42,-.2,.05,.27,.5): p=np.array([[600,360],[600+np.sin(a-.05)*1100,360+np.cos(a)*1100],[600+np.sin(a+.05)*1100,360+np.cos(a)*1100]],np.int32); cv2.fillPoly(ray,[p],80.)
    ray=cv2.GaussianBlur(ray,(0,0),16)*np.clip(1-(yy-360)/760,0,1); im=add(im,ray[...,None]*hexc('#ffd0ea')/255,.7); finish(bloom(im,185,.5),'bg-suma')
def grad_():
    im=grad([(0,'#050620'),(.35,'#16206a'),(.62,'#4a4cc0'),(.76,'#a07ae0'),(1,'#141650')]); im=stars(im,300,9,.5,'#dfe8ff'); im=moon(im,370,220,84,'#eaf0ff','#a4b0e8'); im=over(im,puffs(bank(5,470,120,26,40,90,fill=False),['#1c2468','#3c4aa8','#7a84dc','#c4ccff'],2,alpha=.55,soft=3))
    r=np.random.default_rng(12)
    def row(b,n,h0,h1,c0,c1,wc,lit,seed,skip=0,al=1):
        q=np.random.default_rng(seed); o=''; x=-30
        while x<1230:
            w=q.uniform(70,125)*n; h=q.uniform(h0,h1)
            if skip and abs(x+w/2-600)<skip: x+=w; continue
            t=b-h; o+=f'<rect x="{x:.0f}" y="{t:.0f}" width="{w:.0f}" height="{h+300:.0f}" fill="url(#{c0})"/><path d="M{x:.0f} {t:.0f}h{w:.0f}" stroke="{c1}" stroke-width="4"/><path d="M{x+1.5:.0f} {t:.0f}v{h:.0f}" stroke="{c1}" stroke-width="2.5" opacity=".7"/>'
            z=q.integers(0,4)
            if z==0:o+=f'<path d="M{x+w*.2:.0f} {t:.0f}L{x+w*.5:.0f} {t-w*.6:.0f}L{x+w*.8:.0f} {t:.0f}Z" fill="url(#{c0})" stroke="{c1}" stroke-width="2"/>'
            if z==1:o+=f'<path d="M{x+w*.5:.0f} {t:.0f}v{-w*.6:.0f}" stroke="{c1}" stroke-width="3"/><circle cx="{x+w*.5:.0f}" cy="{t-w*.6:.0f}" r="4" fill="#ff7ac0"/>'
            if z==2:o+=f'<rect x="{x+w*.25:.0f}" y="{t-w*.22:.0f}" width="{w*.5:.0f}" height="{w*.24:.0f}" fill="url(#{c0})" stroke="{c1}" stroke-width="2"/>'
            m=3 if n<1.3 else 4; cw=w/(m+.6); y=t+cw*.6
            while y<b+20:
                for k in range(m): on=q.random()<lit; o+=f'<rect x="{x+cw*(.45+k):.0f}" y="{y:.0f}" width="{cw*.5:.0f}" height="{cw*.7:.0f}" rx="2" fill="{"#ffe2a0" if on else wc}"/>'
                y+=cw*1.15
            x+=w+q.uniform(0,6)
        return f'<g opacity="{al}">{o}</g>'
    D=''.join(f'<linearGradient id="{i}" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>' for i,a,b in [('a','#7a80dc','#4c50b0'),('b','#4c58c4','#252a7c'),('c','#2c3690','#0e1040')])
    im=svg(im,row(800,.9,200,360,'a','#a8aeff','#6a70cc',.03,1,al=.9),D); im=fog(im,790,110,'#a890f0',.55,2)
    K=Castle('#8f9cff','#4c56c8','#20246c','#6a78ea','#363c9c','#ffe2a0','#d4dcff'); K.tower(600,850,110,430,1.7,0); K.o+='<circle cx="600" cy="480" r="42" fill="#fff4d0" stroke="#20246c" stroke-width="7"/><path d="M600 480V452M600 480L620 490" stroke="#20246c" stroke-width="6" stroke-linecap="round"/>'; im=svg(im,K.o,K.d)
    im=svg(im,row(880,1.25,260,430,'b','#8c98ff','#2c3288',.05,3,95),D); im=fog(im,900,80,'#8a7ae0',.45,6); im=svg(im,row(1010,1.9,520,760,'c','#5c6ad8','#1a1e60',.035,6,300),D)
    g='<path d="M-10 960 L470 900 L730 900 L1210 960 V1210 H-10Z" fill="#1b1f64"/><path d="M430 1210 L560 900 H640 L780 1210Z" fill="#363ea6" opacity=".8"/>'
    for i in range(9): y=920+i*i*3.6; g+=f'<path d="M{560-(y-900)*.42:.0f} {y:.0f}H{640+(y-900)*.45:.0f}" stroke="#141850" stroke-width="{1.5+i*.5}" opacity=".7"/>'
    for x,s in [(452,.7),(752,.7),(330,1.15),(872,1.15)]: g+=f'<g transform="translate({x} {900+s*62}) scale({s})"><path d="M-5 0h10l-3 -170h-4zM-14 0h28v-9h-28zM-20 -182h40l-6 -34h-28zM-24 -182h48v-7h-48z" fill="#0c0e3c"/><path d="M-13 -188h26l-5 -24h-16z" fill="{"#ffe6a8" if s>1 and x>600 else "#5a64c0"}"/></g>'
    im=svg(im,g); im=add(im,(disc_glow(872,752,70)*120)[...,None]*hexc('#ffd890')/255); finish(bloom(im,190,.55),'bg-grad')
def palaca():
    im=grad([(0,'#140a48'),(.4,'#3a32a8'),(.68,'#9a90f4'),(.70,'#cfc8ff'),(.72,'#4a3cb0'),(1,'#181058')])
    im=stars(im,160,4,.5); im=moon(im,600,430,120,'#f4f4ff','#b8bcf4')
    D='<linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecfaff"/><stop offset=".5" stop-color="#8aa8ff"/><stop offset="1" stop-color="#4a34b4"/></linearGradient><linearGradient id="p"><stop offset="0" stop-color="#6a58d0"/><stop offset=".25" stop-color="#efe8ff"/><stop offset=".55" stop-color="#a08cf0"/><stop offset="1" stop-color="#36258c"/></linearGradient><linearGradient id="q" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1c80"/><stop offset="1" stop-color="#6a58d4"/></linearGradient><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8a8ff"/><stop offset="1" stop-color="#2c1c84"/></linearGradient>'
    g='<path fill-rule="evenodd" d="M0 0H1200V860H0Z M440 850V420A160 170 0 0 1 760 420V850Z M130 850V470A110 130 0 0 1 350 470V850Z M850 850V470A110 130 0 0 1 1070 470V850Z" fill="url(#q)"/>'
    for x,w,t in [(600,160,250),(240,110,340),(960,110,340)]: g+=f'<path d="M{x-w} 850V{t+w*1.06}A{w} {w*1.1} 0 0 1 {x+w} {t+w*1.06}V850" fill="none" stroke="#cdbfff" stroke-width="12"/><path d="M{x-w-14} 850V{t+w*1.06}A{w+14} {w*1.1+14} 0 0 1 {x+w+14} {t+w*1.06}V850" fill="none" stroke="#4a38b0" stroke-width="6"/>'
    for i in range(-14,15): g+=f'<path d="M{600+i*46} 846 L{600+i*190} 1210" stroke="#d8ccff" stroke-width="2.4" opacity=".5"/>'
    f='<path d="M0 846H1200V1210H0Z" fill="url(#f)"/>'; ys=[846,866,892,928,978,1046,1136,1260]
    for j in range(7):
        for i in range(-14,14):
            if (i+j)%2: a,b=ys[j],ys[j+1]; X=lambda i,y:600+i*(46+(y-846)*(144/364)); f+=f'<path d="M{X(i,a):.0f} {a}L{X(i+1,a):.0f} {a}L{X(i+1,b):.0f} {b}L{X(i,b):.0f} {b}Z" fill="#241676" opacity=".62"/>'
    g=f+g
    for x,s in [(395,1),(805,1),(75,1.35),(1125,1.35)]: g+=f'<g transform="translate({x} 860) scale({s})"><rect x="-26" y="-640" width="52" height="640" fill="url(#p)"/><rect x="-40" y="-26" width="80" height="32" rx="4" fill="url(#p)"/><rect x="-36" y="-470" width="72" height="18" rx="4" fill="url(#p)"/><path d="M-12 -450V-30M10 -450V-30" stroke="#5a46c0" stroke-width="3" opacity=".6"/></g>'
    for x,y,s,a in [(240,560,1.15,-3),(960,560,1.15,3),(495,330,.55,-6),(705,330,.55,6)]: g+=f'<g transform="translate({x} {y}) rotate({a}) scale({s})"><path d="M0 -170V-800" stroke="#e8dcff" stroke-width="3"/><ellipse rx="88" ry="150" fill="#ffe2a8"/><ellipse rx="88" ry="150" fill="none" stroke="#b0702c" stroke-width="5"/><ellipse rx="72" ry="132" fill="url(#m)" stroke="#7a4a1c" stroke-width="3"/><path d="M-44 -30L22 -112M-48 14L46 -92" stroke="#fff" stroke-width="9" opacity=".8" stroke-linecap="round"/><path d="M0 -178l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#fff0b8" stroke="#b0702c" stroke-width="3"/></g>'
    im=svg(im,g,D); refl=cv2.flip(im[500:846],0); k=cv2.GaussianBlur(cv2.resize(refl,(N,354)),(0,0),4); im[846:]=im[846:]*.72+k*.28; ray=np.zeros((N,N),np.float32)
    for a,b in ((470,560),(600,690),(740,800)): cv2.fillPoly(ray,[np.array([[a,260],[b,260],[b+150,1100],[a+30,1100]],np.int32)],70.)
    im=add(im,(cv2.GaussianBlur(ray,(0,0),20)*np.clip((yy-200)/400,0,1))[...,None]*hexc('#dfe4ff')/255,.6); finish(bloom(im,195,.5),'bg-palaca')
def eklipsa():
    im=grad([(0,'#0a0220'),(.3,'#2a0838'),(.6,'#8a1f5c'),(.8,'#ff7a5c'),(1,'#5a1244')]); n=cv2.resize(fnoise(512,2.5,21),(N,N),interpolation=cv2.INTER_CUBIC); im=add(im,np.clip(n-.45,0,1)[...,None]*hexc('#d8407a')*1.3); im=stars(im,260,6,.6,'#ffe4d0')
    cx,cy,R=600,350,165; d=np.hypot(xx-cx,yy-cy); a=np.arctan2(yy-cy,xx-cx); rays=np.zeros_like(d); q=np.random.default_rng(2)
    for k in range(3,40): rays+=np.cos(a*k+q.uniform(0,6.28))*q.uniform(.4,1)/np.sqrt(k)
    rays=(rays-rays.min())/(rays.max()-rays.min()); cor=np.exp(-np.clip(d-R,0,None)/(38+130*rays**2))*np.clip(d-R+3,0,1); im=add(im,cor[...,None]*hexc('#ffb890')*1.05); im=add(im,(np.exp(-np.abs(d-R)/5))[...,None]*hexc('#fff4e0')); m=np.clip(R-d+.5,0,1)[...,None]; im=im*(1-m)+hexc('#0a0216')*m; dia=np.exp(-np.hypot(xx-(cx+R*.7),yy-(cy-R*.7))/16); im=add(im,dia[...,None]*np.array([235,245,255.])*1.4)
    im=over(im,puffs(bank(9,790,130,34,46,110),['#3a0a40','#8a2060','#e85a6a','#ffc090'],3,light=(.1,-.9),alpha=.92,soft=1))
    def isle(x,y,w,h,s): 
        q=np.random.default_rng(s); p=[(x-w,y)]+[(x-w+2*w*(i+.5)/9,y+h*(1-abs((i+.5)/4.5-1))**.7*q.uniform(.7,1.15)) for i in range(9)]+[(x+w,y)]; o='<path d="M'+'L'.join(f'{a:.0f} {b:.0f}' for a,b in p)+f'Q{x} {y-h*.22} {x-w} {y}Z" fill="url(#i)"/>'
        for i in range(8): o+=f'<path d="M{p[i+1][0]:.0f} {p[i+1][1]:.0f}L{x+(p[i+1][0]-x)*.6:.0f} {y+6}" stroke="#ff8a7a" stroke-width="2" opacity=".35"/>'
        o+=f'<path d="M{x-w} {y}Q{x} {y-h*.22} {x+w} {y}Q{x} {y+h*.16} {x-w} {y}Z" fill="#8a2a78"/><path d="M{x-w} {y}Q{x} {y-h*.22} {x+w} {y}" stroke="#ffc49a" stroke-width="3.5" fill="none"/>'
        for i in range(5): X=x+q.uniform(-.7,.7)*w; H=q.uniform(.35,1)*h*.75; W_=H*.2; o+=f'<path d="M{X-W_:.0f} {y+4}L{X-W_*.5:.0f} {y-H*.75:.0f}L{X:.0f} {y-H:.0f}L{X+W_*.6:.0f} {y-H*.7:.0f}L{X+W_:.0f} {y+4}Z" fill="#c83a80"/><path d="M{X-W_:.0f} {y+4}L{X-W_*.5:.0f} {y-H*.75:.0f}L{X:.0f} {y-H:.0f}L{X-W_*.1:.0f} {y+4}Z" fill="#ffb09a"/>'
        return o
    D='<linearGradient id="i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a1c64"/><stop offset="1" stop-color="#1a0428"/></linearGradient>'
    im=svg(im,isle(330,560,80,90,1)+isle(905,600,95,110,2)+isle(1090,430,50,60,3)+isle(120,420,54,64,4),D); im=over(im,puffs(bank(15,960,90,34,50,110),['#24062e','#5a1450','#b83a64','#ff9a80'],7,light=(.1,-.9))); im=svg(im,isle(600,900,330,240,6),D); im=over(im,puffs(bank(22,1110,70,34,60,120),['#14031e','#380c3c','#7a2454','#e0687a'],8,light=(.1,-.9))); finish(bloom(im,190,.5),'bg-eklipsa')
# ---- floors: 512 px, repeat without a seam
def ground():
    T=512; Y,X=np.mgrid[0:T,0:T].astype(np.float32)
    def light(h,k): gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); return np.clip(1+(gx+gy)*-k*-1*-1,.35,1.9)[...,None]
    def fin(c,l,name,j=80): cv2.imwrite(f'../game/{name}.jpg',(c*l).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,j])
    f1,f2,f3=fnoise(T,2,1),fnoise(T,1.4,2),fnoise(T,2.8,3)
    def stones(n,off,gap,seed):
        q=np.random.default_rng(seed); s=T/n; j=np.floor(Y/s); sh=(j%2)*s*off; i=np.floor((X-sh)/s)%n; u=((X-sh)%s)/s-.5; v=(Y%s)/s-.5; e=np.minimum(.5-np.abs(u),.5-np.abs(v)); tone=q.random((n,n)).astype(np.float32)[j.astype(int)%n,i.astype(int)]; return np.clip(e/gap,0,1),tone
    def spr(h,x,y,r):
        dx=np.minimum(np.abs(X-x),T-np.abs(X-x)); dy=np.minimum(np.abs(Y-y),T-np.abs(Y-y)); return dx,dy,np.hypot(dx,dy)
    # academy: paving with a brass star
    e,t=stones(6,.5,.07,3); h=e*5+f1*7+f2*3; c=hexc('#40287e')*(.8+.34*t[...,None]+.25*(f3[...,None]-.5)); c=c*(.55+.45*e[...,None]); d=np.hypot(X-256,Y-256); a=np.arctan2(Y-256,X-256); be=np.pi/8; ph=np.abs(((a+be)%(2*be))-be); r_=36.; sr=98*r_*np.sin(be)/(98*np.sin(ph)+r_*np.sin(be-ph)); ins=np.clip(sr-d+1,0,1); ring=np.clip(3.4-np.abs(d-112),0,1)+np.clip(1.8-np.abs(d-122),0,1); g=np.clip(ins*.55+ring,0,1)[...,None]; c=c*(1-g*.62)+hexc('#a274e0')*g*.62; fin(c,light(h+ins*3+ring*2,.05),'gr-akademija')
    # forest: teal moss and fallen leaves
    c=hexc('#173a5a')*(1-f3[...,None])+hexc('#3a2068')*f3[...,None]; c=c*(.75+.5*f1[...,None]); h=f1*10+f2*7; im=c.copy(); q=np.random.default_rng(6)
    for i in range(300):
        x,y,ln,an=q.uniform(0,T),q.uniform(0,T),q.uniform(5,10),q.uniform(0,6.28); col=[hexc('#7a3aa8'),hexc('#c04c9c'),hexc('#2c6a7c'),hexc('#5a34a0')][i%4]*q.uniform(.55,.95)
        for ox in (-T,0,T):
            for oy in (-T,0,T):
                if -12<x+ox<T+12 and -12<y+oy<T+12: cv2.ellipse(im,(int(x+ox),int(y+oy)),(int(ln),int(ln*.42)),np.degrees(an),0,360,col.tolist(),-1,cv2.LINE_AA)
    for i in range(130):
        x,y=q.uniform(8,T-8),q.uniform(12,T-4); 
        for k in (-1,0,1): cv2.line(im,(int(x+k*3),int(y)),(int(x+k*6),int(y-9)),(hexc('#3f8a94')*q.uniform(.6,1)).tolist(),1,cv2.LINE_AA)
    fin(im,light(h,.045),'gr-suma',82)
    # city: cobbles in the rain
    e,t=stones(10,.5,.2,8); h=e*6+f2*3; c=hexc('#2a3580')*(.72+.5*t[...,None]); c=c*(.4+.6*e[...,None]); wet=np.clip((fnoise(T,3.8,31)-.56)*7,0,1)[...,None]; c=c*(1-wet*.5)+hexc('#5668d8')*wet*.38; fin(c,light(h*(1-wet[...,0]*.6),.06),'gr-grad')
    # palace: marble squares
    k=((np.floor(X/128)+np.floor(Y/128))%2)[...,None]; f4=fnoise(T,3.6,14); vein=np.clip(1-np.abs(f4-.5)*60,0,1)[...,None]+np.clip(1-np.abs(f3-.42)*46,0,1)[...,None]*.6; c=(hexc('#4a3aa0')*k+hexc('#372a82')*(1-k))*(.9+.25*f3[...,None]); c=c+vein*hexc('#8a7ae0')*.15; e=np.minimum(np.minimum(X%128,127-X%128),np.minimum(Y%128,127-Y%128)); c=c*(1-np.clip(1.6-e,0,1)[...,None]*.5); u,v=np.abs(X%256-128),np.abs(Y%256-128); dm=np.clip(2-np.abs(u+v-26),0,1)[...,None]; c=c*(1-dm*.6)+hexc('#c0a8ff')*dm*.6; fin(c,1,'gr-palaca')
    # eclipse: cracked rock with light underneath
    q=np.random.default_rng(3); P=q.uniform(0,T,(46,2)); D=[]
    for px,py in P: dx=np.minimum(np.abs(X-px+f2*30),T-np.abs(X-px)); dy=np.minimum(np.abs(Y-py+f1*30),T-np.abs(Y-py)); D.append(np.hypot(np.minimum(np.abs(X-px),T-np.abs(X-px)),np.minimum(np.abs(Y-py),T-np.abs(Y-py))))
    D=np.sort(np.stack(D),0)[:2]; e=(D[1]-D[0])+(f2-.5)*9; cr=np.clip(1-e/4.5,0,1); h=np.clip(e/16,0,1)*7+f1*8+f2*4; c=hexc('#3a1450')*(.7+.55*f3[...,None]); c=c*(.6+.4*np.clip(e/12,0,1)[...,None]); hot=np.clip(f3*2-.75,0,1); g=cr*hot; gl=cv2.GaussianBlur(np.tile(g,(3,3)),(0,0),7)[T:2*T,T:2*T]; o=c*light(h,.05); o=o+(g[...,None]*hexc('#ff8a6a')+gl[...,None]*hexc('#e03a70')*1.1); fin(o,1,'gr-eklipsa',82)
if __name__=='__main__':
    for f in sys.argv[1:] or ['akademija','zora','suma','grad_','palaca','eklipsa','ground']: globals()[f]()
    import glob
    B=[cv2.resize(cv2.imread(f'../game/bg-{n}.jpg'),(500,500),interpolation=cv2.INTER_AREA) for n in ['akademija','suma','grad','palaca','eklipsa','zora']]; cv2.imwrite('bgs.png',np.vstack([np.hstack(B[:3]),np.hstack(B[3:])])); G=[cv2.imread(f'../game/gr-{n}.jpg') for n in ['akademija','suma','grad','palaca','eklipsa']]; cv2.imwrite('grs.png',np.hstack([np.tile(g,(2,1,1))[:700,:400] for g in G]))
