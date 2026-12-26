import cv2,numpy as np,subprocess
exec(open('cut.py').read().split("cv2.grabCut")[0])
def Q(p): return np.array(p,np.int32)
crown=Q([(262,60),(285,49),(300,45),(301,41),(315,52),(313,40),(320,33),(318,28),(322,17),(332,27),(328,32),(345,24),(350,10),(361,21),(368,18),(380,30),(374,24),(393,2),(408,26),(402,38),(422,35),(423,27),(433,23),(435,36),(430,40),(434,50),(437,50),(452,43),(453,56),(445,58),(455,66),(468,67),(468,80),(470,90),(455,110),(300,110),(262,90)])
arm=Q([(203,575),(240,590),(240,610),(222,628),(225,640),(100,775),(85,780),(140,660),(145,660),(158,637),(168,632),(190,608)])
cv2.fillPoly(m,[crown],cv2.GC_FGD);cv2.fillPoly(m,[arm],cv2.GC_FGD)
cv2.fillPoly(m,[Q([(470,60),(690,60),(690,130),(500,130)])],cv2.GC_BGD)
b=np.zeros((1,65));f=np.zeros((1,65)); cv2.grabCut(c,m,None,b,f,6,cv2.GC_INIT_WITH_MASK)
a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(a); k=1+np.argmax(s[1:,4]); a=np.where(l==k,255,0).astype(np.uint8)
a[:,:14]=0
cr=np.zeros_like(a); cv2.fillPoly(cr,[crown],255); a=cv2.max(a,cr)
a=cv2.GaussianBlur(cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)),(0,0),1.1); a=np.clip((a.astype(np.float32)-90)*1.75,0,255).astype(np.uint8)
np.save('alpha.npy',a)
base=c.copy()
F=base.astype(np.float32); hsv=cv2.cvtColor(base,cv2.COLOR_BGR2HSV); H,W=base.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def skinfill(img,region,grow=3,src=None):
    """replace a region with a smooth skin surface fitted to the clean skin around it"""
    r=cv2.dilate(region,np.ones((grow*2+1,)*2,np.uint8)); ring=cv2.dilate(r,np.ones((25,25),np.uint8))>0
    ok=ring&(r==0)&(hsv[...,2]>225)&(hsv[...,1]>95)&(hsv[...,1]<175)&(hsv[...,0]<14)
    if src is not None: ok&=src>0
    X=lambda M:np.stack([np.ones(M.sum()),xx[M]/100,yy[M]/100,xx[M]*yy[M]/1e4,(xx[M]/100)**2,(yy[M]/100)**2],1)
    co,*_=np.linalg.lstsq(X(ok),img[ok].astype(np.float32),rcond=None); full=np.ones_like(ok); v=(X(full)@co).reshape(H,W,3).clip(0,255)
    al=cv2.GaussianBlur((r>0).astype(np.float32),(0,0),1.4)[...,None]; return (img*(1-al)+v*al)
def reg(p): z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[Q(p)],255); return z
mouthR=reg([(344,262),(352,260),(366,260),(385,262),(396,272),(394,278),(386,286),(374,293),(360,289),(350,276),(343,270)])
browL=reg([(330,154),(350,154),(372,165),(378,178),(374,184),(362,178),(345,170),(330,167)]); browR=reg([(406,192),(412,180),(424,178),(437,181),(438,192),(424,194)])
def over(img,svg):
    open('o.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}">{svg}</svg>'); subprocess.run(['rsvg-convert','o.svg','-o','o.png'],check=True)
    o=cv2.imread('o.png',-1).astype(np.float32); o[...,:3]*=o[...,3:]/255; o=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA); return img*(1-o[...,3:]/255)+o[...,:3]
INK='#2a0a10'
def mouth(d,fill='#b3263c',lip='',extra=''): return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>{lip}{extra}'
BL='M{0} {1} C{2} {3} {4} {5} {6} {7} C{8} {9} {10} {11} {0} {1}Z'
def brows(l,r): return f'<path d="{l}" fill="#2b0d10"/><path d="{r}" fill="#2b0d10"/>'
clean=skinfill(F,mouthR); nb=skinfill(skinfill(clean,browL,2),browR,2); nbm=skinfill(skinfill(F,browL,2),browR,2)
E={}
E['smile']=F
E['sad']=over(nb,brows('M325 171 C339 158 354 151 371 151 C376 152 377 157 372 159 C356 161 343 166 331 175Z','M409 169 C413 165 420 168 432 176 C440 181 446 187 449 192 C440 191 424 180 411 177 C407 175 407 171 409 169Z')
  +f'<path d="M352 281 C361 271 376 270 389 280" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/><path d="M356 280 C364 274 376 273 386 280 C380 291 363 292 356 280Z" fill="#e0475a"/><path d="M364 285 q7 3 13 0" stroke="#ff9aa2" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M350 282 C360 270 377 269 391 281" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>')
E['sure']=over(nb,brows('M321 163 C338 160 356 168 374 184 C377 189 373 193 368 190 C352 180 338 173 324 172Z','M405 193 C409 187 424 180 446 184 C449 186 448 190 444 191 C430 189 419 193 410 199 C405 200 403 196 405 193Z')
  +f'<path d="M350 276 C362 281 380 281 395 271" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/><path d="M356 279 C366 283 380 282 390 276 C384 290 364 291 356 279Z" fill="#d63a50"/><path d="M366 285 q7 2 12 -1" stroke="#ff9aa2" stroke-width="2" fill="none" stroke-linecap="round"/>')
E['shock']=over(nb,brows('M321 160 C334 146 352 143 370 153 C375 156 374 161 369 161 C353 154 338 155 326 166Z','M407 171 C413 163 428 163 443 176 C446 180 443 182 439 180 C430 173 420 172 411 177 C407 177 405 174 407 171Z')
  +mouth('M360 279 C360 267 382 266 383 279 C383 293 361 294 360 279Z','#5e0f22')+'<path d="M363 285 C368 279 377 279 380 285 C376 292 367 292 363 285Z" fill="#f06a78"/>')
E['mad']=over(nb,brows('M321 163 C338 160 356 168 374 184 C377 189 373 193 368 190 C352 180 338 173 324 172Z','M405 193 C409 187 424 180 446 184 C449 186 448 190 444 191 C430 189 419 193 410 199 C405 200 403 196 405 193Z')+f'<path d="M355 282 C364 274 377 273 387 279 C380 290 364 291 355 282Z" fill="#d63a50"/><path d="M350 283 C360 272 378 270 392 279" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
# open laughing mouth, eyes closed
eyL=reg([(288,190),(300,178),(330,174),(352,186),(364,206),(362,230),(330,232),(306,226),(300,214)]); eyR=reg([(393,240),(394,222),(406,204),(424,198),(438,204),(436,246),(420,248)])
j=skinfill(skinfill(clean,eyL,2),eyR,2)
E['joy']=over(j,'<path d="M300 214 C312 192 344 190 360 216 C344 204 314 206 300 214Z" fill="#c0468a" opacity=".75"/><path d="M396 232 C404 210 428 208 438 226 C426 216 408 220 396 232Z" fill="#c0468a" opacity=".75"/>'
  +'<path d="M294 208 C300 216 304 214 308 211 C322 201 342 202 358 220 C361 224 358 226 355 223 C340 211 322 211 308 220 C301 224 296 218 288 216 C292 215 293 212 294 208Z" fill="#12040c"/><path d="M302 219 l-10 7 14 -3z M311 217 l-7 10 12 -8z" fill="#12040c"/>'
  +'<path d="M395 238 C402 218 424 212 442 224 L452 220 L446 230 L450 236 L438 233 C424 222 408 226 398 240 C396 242 394 241 395 238Z" fill="#12040c"/>'
  +mouth('M346 266 C360 272 380 276 398 272 C396 292 378 300 366 294 C354 288 348 276 346 266Z','#6a1226')+'<path d="M350 269 C362 274 380 278 396 275 L394 281 C380 283 364 281 353 275Z" fill="#fff"/><path d="M360 288 C368 282 382 283 388 288 C380 298 368 296 360 288Z" fill="#f06a78"/>')
lash=lambda d:f'<path d="{d}" fill="#12040c"/>'
E['blink']=over(skinfill(skinfill(F,eyL,2),eyR,2),'<path d="M298 200 C312 184 344 184 360 206 C348 226 316 228 298 200Z" fill="#b8447e" opacity=".55"/><path d="M396 224 C404 206 428 204 440 218 C430 236 408 240 396 224Z" fill="#b8447e" opacity=".55"/>'
 +lash('M288 196 C296 200 300 204 304 209 C318 224 342 226 358 211 C361 209 364 212 361 215 C344 233 314 231 300 214 C296 209 292 202 288 196Z')+lash('M302 214 l-12 5 16 1z M309 221 l-9 9 14 -4z M320 226 l-4 10 10 -8z')
 +lash('M394 226 C400 240 424 243 436 230 C440 226 446 222 454 220 C448 226 444 230 440 235 C426 250 400 248 392 229 C391 226 393 224 394 226Z')+lash('M438 235 l10 6 -13 0z M430 241 l7 8 -12 -5z'))
E['talk']=over(clean,mouth('M350 268 C360 266 380 268 394 273 C390 289 376 296 365 292 C355 288 350 278 350 268Z','#6a1226')+'<path d="M354 270 C364 269 380 271 390 275 L388 279 C376 276 364 275 355 275Z" fill="#fff"/><path d="M361 286 C368 280 380 281 384 285 C378 294 367 293 361 286Z" fill="#f06a78"/>')
if __name__=='__main__':
    row=[]
    for k,v in E.items():
        v=v.clip(0,255).astype(np.uint8); cv2.imwrite(f'nova_{k}.png',np.dstack([v,a])[:660]); A=a[...,None]/255.; g=(v*A+np.array([150,60,70])*(1-A)).astype(np.uint8); row.append(cv2.resize(g[120:330,250:480],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
    cv2.imwrite('ex.png',np.hstack(row)); A=a[...,None]/255.; cv2.imwrite('full.png',(E['sad']*A+np.array([190,90,80])*(1-A)).astype(np.uint8))
