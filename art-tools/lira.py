from faces import *
def hue(img):
    """silver hair, ice-blue eyes and trims, paler skin; mirrored"""
    u=img.clip(0,255).astype(np.uint8); h=cv2.cvtColor(u,cv2.COLOR_BGR2HSV).astype(np.int32); L=(u@np.array([.114,.587,.299]))
    face=reg([(262,225),(255,215),(248,240),(262,262),(284,250),(300,278),(306,330),(372,330),(405,300),(432,272),(447,250),(452,200),(443,150),(425,138),(400,134),(372,122),(345,140),(318,165),(296,186),(288,205),(275,215)])
    face=cv2.GaussianBlur(face,(0,0),1.2)/255.
    sk=((h[...,2]>150)&((h[...,0]<16)|(h[...,0]>168))&(h[...,1]>60)).astype(np.float32); sk=cv2.GaussianBlur(sk,(0,0),.8)*face; sk=sk[...,None]
    t=np.clip((L-6)/165,0,1)**.62; xs=[0,.3,.62,1]; ramp=np.stack([np.interp(t,xs,[v[i] for v in [(62,24,30),(168,112,96),(238,206,190),(255,250,246)]]) for i in range(3)],-1)
    pur=((h[...,0]>118)&(h[...,0]<166)&(h[...,1]>90)).astype(np.float32); pur=cv2.GaussianBlur(pur,(0,0),.7)[...,None]
    g=h.copy(); g[...,0]=np.where((h[...,0]>112)&(h[...,0]<168),104+(h[...,0]-130)//5,h[...,0]); blue=cv2.cvtColor(g.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32); blue=blue+(255-blue)*np.array([.25,.18,.05])
    out=ramp*(1-pur)+blue*pur; fu=u.astype(np.float32)
    white=((h[...,1]<60)&(h[...,2]>150)).astype(np.float32)[...,None]*face[...,None]; out=out*(1-white)+fu*white
    pale=fu+(255-fu)*np.array([.50,.42,.2]); out=out*(1-sk)+pale*sk; return out
def flip(p): return cv2.flip(p,1)
mirror=lambda s:f'<g transform="translate({W} 0) scale(-1 1)">{s}</g>'
keep=reg([(300,40),(255,60),(222,95),(205,150),(196,215),(196,300),(215,350),(300,352),(400,352),(470,350),(505,320),(520,250),(512,170),(490,100),(460,60),(400,40)])
keep=np.minimum(cv2.GaussianBlur(keep,(0,0),1),a)
# do not carry the dress collar, crown or earrings' background over
def layer(img,mask,under):
    A=mask[...,None]/255.; return under*(1-A)+img*A
def rgba(svg):
    open('o.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}">{svg}</svg>'); subprocess.run(['rsvg-convert','o.svg','-o','o.png'],check=True); o=cv2.imread('o.png',-1).astype(np.float32)/255; o[...,:3]*=o[...,3:]; return cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA)
def comp(bot,top): return top+bot*(1-top[...,3:])
DEF='''<defs><linearGradient id="c" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#4a57b4"/><stop offset=".45" stop-color="#272d78"/><stop offset="1" stop-color="#12123e"/></linearGradient><linearGradient id="d" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c205c"/><stop offset="1" stop-color="#0a0a2a"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e9ddc"/><stop offset=".45" stop-color="#e6ecff"/><stop offset="1" stop-color="#a5b2e6"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#9db4ff"/></linearGradient><radialGradient id="k" cx=".5" cy=".62" r=".6"><stop offset=".45" stop-color="#050318" stop-opacity="0"/><stop offset="1" stop-color="#050318" stop-opacity=".95"/></radialGradient></defs>'''
OUT='stroke="#0b0a2c" stroke-width="5" stroke-linejoin="round"'; RIM='fill="none" stroke="#b9c8ff" stroke-width="2.6" stroke-linecap="round" opacity=".9"'
rs=np.random.default_rng(4); dots=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#dfe8ff" opacity="{o:.2f}"/>' for x,y,r,o in zip(rs.uniform(110,590,90),rs.uniform(420,780,90),rs.uniform(.6,2.2,90),rs.uniform(.3,.95,90)))
cloak=f'''<path d="M314 372 C240 372 168 400 122 470 C84 540 66 660 60 790 L620 790 C612 660 590 540 545 468 C496 400 400 372 314 372Z" fill="url(#c)" {OUT}/>
<path d="M314 400 C300 520 296 660 300 790 L392 790 C380 640 356 500 330 400Z" fill="url(#d)"/><path d="M190 470 C164 560 150 680 150 790 M236 450 C214 560 206 690 208 790 M470 455 C500 560 512 680 512 790 M420 440 C446 560 456 680 456 790" stroke="#0e0e38" stroke-width="5" fill="none" opacity=".6"/>
<path d="M128 474 C92 545 74 660 68 780 M203 470 C178 560 166 680 166 780" {RIM}/>{dots}'''
clasp='<g transform="translate(318 452)"><circle r="27" fill="#161a52" stroke="#dfe8ff" stroke-width="4"/><path d="M8 -15a17 17 0 1 0 0 30a14 14 0 1 1 0 -30z" fill="url(#g)"/></g>'
folded=f'''<path d="M170 330 C120 372 128 436 190 462 C240 482 290 470 318 446 C350 474 410 484 462 458 C520 430 520 364 470 326 C476 368 440 398 392 404 C350 410 290 410 250 402 C204 394 166 372 170 330Z" fill="url(#c)" {OUT}/><path d="M178 352 C186 384 226 402 262 408 C310 416 360 414 402 406 C440 398 470 378 474 346" fill="none" stroke="#0b0a2c" stroke-width="9" opacity=".55"/><path d="M150 392 C156 424 184 446 222 456 M490 380 C492 420 466 442 424 454" {RIM}/>'''
cap=f'''<path d="M182 168 C176 96 226 34 312 26 C402 20 470 72 484 158 C470 128 448 108 420 100 C380 84 330 84 294 96 C246 104 204 128 182 168Z" fill="url(#s)" {OUT}/>
<g fill="none" stroke="#7f8fd0" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M290 96 C280 70 262 52 240 50 M284 98 C262 78 236 76 214 90 M280 100 C250 94 218 108 196 138 M300 94 C312 66 340 46 372 44 M306 92 C338 70 382 66 418 84 M316 90 C360 82 420 92 462 126"/></g>
<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M222 74 C238 58 262 50 280 52 M350 56 C380 56 408 66 428 80"/></g>'''
pin='<g transform="translate(436 118) rotate(24)"><path d="M9 -22a25 25 0 1 0 0 44a20 20 0 1 1 0 -44z" fill="url(#g)" stroke="#2a2f86" stroke-width="3"/><path d="M17 -5l2.6 5.4 6 .8-4.4 4 1.2 5.8-5.4-3-5.2 3 1-5.8-4.4-4 6-.8z" fill="#fff" stroke="#2a2f86" stroke-width="1.6"/></g>'

def hairtop(img):
    """hair where the crown was: strands mirrored up from just below the band"""
    band=np.interp(np.arange(W),[230,262,282,300,340,370,400,430,455,480],[150,112,99,90,82,79,83,93,110,140]).astype(np.float32)
    d=band[None,:]-yy; my=band[None,:]+np.abs(d)*.62+4; mx=xx+(xx-385)*np.clip(d,0,80)*-.0016
    r=cv2.remap(img.astype(np.float32),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    sh=np.clip(1.08-np.clip(d,0,75)/75*.5,0,2)[...,None]; r=r*sh+np.array([70,30,34])*(1-sh).clip(0,1)
    top=reg([(236,150),(240,112),(256,78),(284,50),(318,31),(356,22),(392,22),(424,31),(450,50),(470,78),(482,112),(486,150)]); top=cv2.GaussianBlur(cv2.GaussianBlur(top,(0,0),5).__gt__(127).astype(np.uint8)*255,(0,0),1)
    use=np.clip((d+3)/6,0,1)*(top/255.); return img*(1-use[...,None])+r*use[...,None],top
body=reg([(290,300),(304,314),(338,322),(372,316),(404,300),(424,286),(440,322),(470,345),(508,392),(530,436),(552,480),(592,500),(596,606),(552,640),(560,780),(60,780),(110,655),(168,590),(200,560),(204,500),(198,452),(214,400),(250,360)])
st=lambda x,y,r,q:f'<g transform="translate({x} {y}) rotate({r}) scale({q})"><path d="M0 -15l4.4 9.6 10.4 1.2-7.7 7.2 2 10.4L0 8.2l-9.1 5.2 2-10.4-7.7-7.2 10.4-1.2z" fill="#fff" stroke="#232878" stroke-width="3" stroke-linejoin="round"/></g>'
arc='M206 150 C222 108 262 82 312 80 C366 78 408 100 428 146'
dome='<g fill="none" stroke="#1d2050" stroke-width="3" stroke-linecap="round" opacity=".75"><path d="M302 78 C300 58 290 38 276 32 M296 80 C286 62 262 54 244 60 M288 82 C270 74 244 80 226 100 M312 78 C318 54 336 34 356 28 M320 78 C340 54 374 44 398 48 M330 80 C362 62 404 70 432 92"/></g><g fill="none" stroke="#eef2ff" stroke-width="4" stroke-linecap="round" opacity=".85"><path d="M252 48 C268 36 286 32 300 34 M330 40 C346 34 364 36 378 42 M392 58 C412 66 426 78 434 90 M222 92 C230 78 238 70 246 66"/></g>'
wreath=dome+f'<path d="{arc}" fill="none" stroke="#232878" stroke-width="13" stroke-linecap="round"/><path d="{arc}" fill="none" stroke="#c9d6ff" stroke-width="7" stroke-linecap="round"/><path d="{arc}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'+''.join(st(*q) for q in [(212,136,-50,.8),(232,108,-34,1.05),(262,88,-18,.95),(360,82,14,.95),(390,97,28,1.05),(415,122,46,.8)])+'<g transform="translate(312 62) rotate(-62)"><path d="M8 -30a32 32 0 1 0 0 60a25 25 0 1 1 0 -60z" fill="#fff" stroke="#232878" stroke-width="4.5" stroke-linejoin="round"/></g>'
collar='<path d="M250 322 C262 352 300 368 330 368 C362 366 386 352 396 324" fill="none" stroke="#0b0a2c" stroke-width="7" stroke-linecap="round"/>'
def lira(ex):
    img,top=hairtop(hue(E[ex])); M=np.maximum(np.where(yy<112,np.where((a>0)&(yy>78),a,0),a),top).astype(np.float32)/255*(1-cv2.GaussianBlur(body,(0,0),.9)/255.)
    # keep the loose hair beside the crown
    side=reg([(150,60),(286,46),(286,120),(150,130)]); M=np.maximum(M,np.minimum(side,a)/255.); side=reg([(462,60),(530,60),(530,130),(470,130)]); M=np.maximum(M,np.minimum(side,a)/255.)
    img=flip(img); M=flip(M.astype(np.float32)); o=rgba(DEF+'<g transform="translate(0 -62)"><path d="M120 480 L560 480 L640 800 L40 800Z" fill="#1a1d56"/>'+cloak+folded+clasp+'</g><path d="M236 300 C250 356 400 366 424 292 L410 250 L250 250Z" fill="#14163f"/>')
    sh=cv2.GaussianBlur(M,(0,0),7); sh=np.roll(sh,8,0)*.55*(o[...,3]>.5); o=comp(o,np.dstack([np.zeros((H,W,3)),sh]).astype(np.float32))
    o=comp(o,np.dstack([img.clip(0,255)/255*M[...,None],M]).astype(np.float32)); return comp(o,rgba(DEF+wreath))
hood=f'''<path fill-rule="evenodd" d="M352 6 C300 6 236 22 192 76 C146 138 146 226 152 296 C156 352 132 392 112 432 C170 474 250 492 318 484 C396 494 480 474 536 428 C512 394 498 350 502 292 C508 210 498 128 456 74 C426 40 392 16 352 6Z M326 66 C400 74 440 140 440 218 C440 296 404 356 322 392 C244 358 206 296 206 220 C206 146 250 66 326 66Z" fill="url(#c)" {OUT}/>
<path d="M326 66 C400 74 440 140 440 218 C440 296 404 356 322 392 C244 358 206 296 206 220 C206 146 250 66 326 66Z" fill="none" stroke="#07061e" stroke-width="20" opacity=".5"/>
<path d="M326 50 C240 50 190 140 190 222 C192 306 236 370 318 408" fill="none" stroke="#a9b9ff" stroke-width="4.5"/><path d="M326 50 C412 58 456 138 456 220 C454 306 412 370 326 408" fill="none" stroke="#5f6fd0" stroke-width="4.5"/>
<path d="M352 6 C332 18 324 32 326 50 M352 6 C382 28 440 64 470 150 C484 200 478 250 480 300 C480 350 500 390 520 424 M352 6 C280 28 214 64 176 150" stroke="#10113c" stroke-width="5" fill="none" opacity=".65"/>
<path d="M470 150 C484 200 478 250 480 300 C480 350 500 390 534 428 C512 394 498 350 502 292 C508 210 498 128 456 74Z" fill="#0c0c34" opacity=".5"/><path d="M176 150 C160 210 172 300 170 344 C166 384 150 412 134 430 M200 330 C206 372 236 412 292 440 M440 340 C428 376 396 412 350 440" stroke="#10113c" stroke-width="5" fill="none" opacity=".6"/>
<path d="M166 178 C172 118 212 52 280 18 M160 300 C162 352 144 392 126 424" {RIM}/>'''
rs2=np.random.default_rng(9)
def umbra(ex):
    img=flip(hue(E[ex])); mk_=flip(reg([(210,20),(480,20),(500,330),(400,360),(330,360),(210,330)])).astype(np.float32)/255*flip(a)/255
    o=rgba(DEF+cloak+'<path d="M322 60 C410 62 456 140 454 220 C452 300 412 366 322 400 C236 362 194 300 192 222 C194 140 240 58 322 60Z" fill="#07051c"/>')
    shade_=np.clip((yy-60)/330,0,1); sh=(.42+.5*shade_)[...,None]; tint=img*sh*np.array([1.08,.92,.86]); eye=flip(np.maximum(eyL,eyR)); gl=cv2.GaussianBlur(eye,(0,0),5)[...,None]/255.
    h2=cv2.cvtColor(img.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV); iris=((h2[...,0]>95)&(h2[...,0]<125)&(h2[...,2]>110)).astype(np.float32)[...,None]*gl; tint=tint*(1-gl*.8)+img*(gl*.8); tint=tint+iris*np.array([70,60,20]); glow_=cv2.GaussianBlur((iris*np.array([255,190,110])).astype(np.float32),(0,0),9); tint=(tint+glow_*1.1).clip(0,255)
    fade=np.clip((372-yy)/70,0,1); tint=tint*fade[...,None]+np.array([30,6,8])*(1-fade[...,None]); lit=flip(body)/255.; tint=tint*(1-lit[...,None])+np.array([30,6,8])*lit[...,None]; o=comp(o,np.dstack([tint/255*mk_[...,None],mk_]).astype(np.float32)); return comp(o,rgba(DEF+hood+'<g>'+''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{q:.1f}" fill="#dfe8ff" opacity="{w:.2f}"/>' for x,y,q,w in zip(np.concatenate([rs2.uniform(160,196,22),rs2.uniform(462,492,18)]),rs2.uniform(150,440,40),rs2.uniform(.7,2.2,40),rs2.uniform(.4,1,40)))+'</g>'+clasp))
def odraz(ex):
    img=E[ex]; u=img.clip(0,255).astype(np.uint8); h=cv2.cvtColor(u,cv2.COLOR_BGR2HSV).astype(np.int32); L=(u@np.array([.114,.587,.299])); t=(L/255)**.8
    g=np.stack([np.interp(t,[0,.35,.7,1],[v[i] for v in [(44,8,14),(190,96,84),(248,206,176),(255,255,255)]]) for i in range(3)],-1); return np.dstack([flip(g)/255*(flip(a)/255.)[...,None],flip(a)/255.]).astype(np.float32)
def out(n,o,h=660): o=o.copy(); A=o[...,3:]; o[...,:3]=np.where(A>0,o[...,:3]/np.maximum(A,1e-4),0); cv2.imwrite(n,(o[:h].clip(0,1)*255).round().astype(np.uint8))
if __name__=='__main__':
    row=[]
    for n,o in [('lira_sad',lira('sad')),('lira_smile',lira('smile')),('lira_joy',lira('joy')),('umbra_sure',umbra('sure')),('umbra_sad',umbra('sad')),('odraz_smile',odraz('smile'))]:
        out(n+'.png',o); row.append(cv2.resize(((o[...,:3]+np.array([.62,.25,.3])*(1-o[...,3:]))*255).clip(0,255).astype(np.uint8)[:660],None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA))
    cv2.imwrite('ex2.png',np.vstack([np.hstack(row[:3]),np.hstack(row[3:])]))
