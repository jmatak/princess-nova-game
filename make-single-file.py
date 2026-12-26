"""Packs the game folder into one file, Princess Nova.html. Run: python3 make-single-file.py"""
import base64,re,glob,os
HERE=os.path.dirname(os.path.abspath(__file__))
R=lambda f:open(HERE+'/game/'+f).read()
def sub(s,a,b,n=None):
    c=s.count(a); assert c>=1 and (n is None or c==n),(c,a); return s.replace(a,b)
css=R('style.css'); used=set(re.findall(r'url\(([\w-]+\.(?:jpg|webp))\)',css)); var=lambda f:'--f-'+f.replace('.','-')
for f in used: css=css.replace(f'url({f})',f'var({var(f)})')
art=R('art.js'); art=sub(art,"IMG[n].src = n;","IMG[n].src = FILE(n);",1); art=sub(art,"background:url(nova.jpg) ","background:url(${FILE('nova.jpg')}) ",1)
ui=R('ui.js'); ui=sub(ui,"const girl = q => `${q}.webp`;","const girl = q => FILE(q + '.webp');",1); ui=re.sub(r"`url\(bg-\$\{(\w+(?:\.\w+)?)\}\.jpg\)`",r"`url(${FILE('bg-' + \1 + '.jpg')})`",ui); ui=sub(ui,"background-image:url(bg-${c.theme}.jpg)","background-image:url(${FILE('bg-' + c.theme + '.jpg')})",1); ui=sub(ui,"'url(bg-zora.jpg)'","`url(${FILE('bg-zora.jpg')})`",1)
assert not re.search(r'url\((bg-|nova)',ui+art+css)
files={os.path.basename(f):('image/jpeg' if f.endswith('jpg') else 'image/webp',base64.b64encode(open(f,'rb').read()).decode()) for f in glob.glob(HERE+'/game/*.jpg')+glob.glob(HERE+'/game/*.webp')}
boot="// All pictures travel inside this file\nconst PACK = {\n"+",\n".join(f'"{k}":["{m}","{d}"]' for k,(m,d) in sorted(files.items()))+"\n};\nconst FILES = {}; const FILE = n => FILES[n] ||= (([m, d]) => { const s = atob(d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return URL.createObjectURL(new Blob([b], { type: m })); })(PACK[n]);\n"+"".join(f"document.documentElement.style.setProperty('{var(f)}', `url(${{FILE('{f}')}})`);\n" for f in sorted(used))+"document.querySelector('#title .pic img').src = FILE('nova.jpg');\n"
h=R('index.html'); h=sub(h,'<link rel="stylesheet" href="style.css">','<style>\n'+css+'\n</style>',1); h=sub(h,'<img src="nova.jpg" alt=','<img alt=',1)
fav=base64.b64encode(open(HERE+'/game/favicon.svg','rb').read()).decode()
h=sub(h,'<link rel="icon" href="favicon.svg" type="image/svg+xml">',f'<link rel="icon" href="data:image/svg+xml;base64,{fav}" type="image/svg+xml">',1)
for tag in ['<link rel="manifest" href="manifest.webmanifest">\n','<link rel="icon" href="favicon.ico" sizes="any">\n','<link rel="apple-touch-icon" href="apple-touch-icon.png">\n']:
    h=h.replace(tag,'')
h=sub(h,'<script src="story.js"></script>','<script>\n'+boot+'</script>\n<script src="story.js"></script>',1)
for f,s in [('story.js',R('story.js')),('art.js',art),('game.js',R('game.js')),('audio.js',R('audio.js')),('ui.js',ui)]:
    assert '</script' not in s; h=sub(h,f'<script src="{f}"></script>','<script>\n'+s+'\n</script>',1)
open(HERE+'/Princess Nova.html','w').write(h); print(round(len(h)/1e6,1),'MB')
