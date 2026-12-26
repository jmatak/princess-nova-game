import cv2,numpy as np
im=cv2.imread('original.jpg')
x0,y0,x1,y1=215,0,905,780
c=im[y0:y1,x0:x1].copy()
m=np.full(c.shape[:2],cv2.GC_BGD,np.uint8)
def P(pts): return np.array([[x-x0,y-y0] for x,y in pts],np.int32)
outer=P([(600,0),(520,12),(455,30),(425,80),(405,150),(375,200),(330,240),(275,290),(262,340),(262,400),(228,470),(228,560),(270,600),(330,600),(330,700),(300,780),(860,780),(860,720),(850,640),(868,560),(860,470),(850,400),(800,300),(752,230),(730,150),(712,60),(660,18)])
inner=P([(600,25),(530,60),(470,60),(450,110),(440,200),(400,260),(330,320),(310,400),(290,480),(330,540),(420,560),(440,640),(400,720),(400,780),(700,780),(690,660),(770,640),(790,520),(780,430),(740,330),(700,250),(690,150),(660,70)])
cv2.fillPoly(m,[outer],cv2.GC_PR_FGD); cv2.fillPoly(m,[inner],cv2.GC_FGD)
# open sky seen between hair and body may stay: it is the cape
b=np.zeros((1,65));f=np.zeros((1,65)); cv2.grabCut(c,m,None,b,f,6,cv2.GC_INIT_WITH_MASK)
a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(a); k=1+np.argmax(s[1:,4]); a=np.where(l==k,255,0).astype(np.uint8)
a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); cv2.imwrite('mask0.png',a)
bg=np.full(c.shape,(120,200,120),np.uint8); A=a[...,None]/255.; o=(c*A+bg*(1-A)).astype(np.uint8); cv2.imwrite('cut0.png',np.hstack([c,o]))
