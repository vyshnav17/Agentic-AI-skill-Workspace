"""Render covers from variants.json. usage: python3 render.py [variants.json]
Each variant: {"name":"A","cut":"t1","box":"KILLED","l1":"Claude just","l3":"Social Media Agencies","pill":"...","tiles":[...],
               optional: "accent":"#D2F04A","scale":0.46,"headTop":728,"l1s":136,"l3s":136,"l1t":292,"boxt":440,"l3t":650}
Writes cover_<name>.png (1080x1920) and covers_check.jpg (all variants with the 3:4 grid crop drawn)."""
import json, os, sys, shutil, numpy as np, cv2
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); W0=os.path.expanduser('~/cover'); os.chdir(W0)
V=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'variants.json'))
shutil.copy(os.path.join(HERE,'..','templates','cover.html'),'cover.html')
def bg(accent):
    H,W=1920,1080; y,x=np.mgrid[0:H,0:W].astype(np.float32); a=accent.lstrip('#'); acc=np.array([int(a[4:6],16),int(a[2:4],16),int(a[0:2],16)],np.float32)
    img=np.zeros((H,W,3),np.float32); img[:]=(20,13,10)
    g=np.exp(-(((x-470)/520)**2+((y-930)/480)**2))[:,:,None]; img+=g*acc*0.36
    img[((x%60)<1.5)|((y%60)<1.5)]+=np.array([9,9,8],np.float32)
    r=np.sqrt(((x-540)/700)**2+((y-960)/1000)**2); img*=np.clip(1.15-0.45*r,0.5,1.1)[:,:,None]
    img+=np.random.default_rng(1).normal(0,1.5,img.shape); cv2.imwrite('bg.png',np.clip(img,0,255).astype(np.uint8))
br=open('browser.txt').read().strip() if os.path.exists('browser.txt') else 'playwright'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']) if br=='playwright' else p.chromium.launch(executable_path=br,args=['--allow-file-access-from-files','--no-sandbox'])
    pg=b.new_page(viewport={'width':1080,'height':1920}); outs=[]
    for v in V:
        m=json.load(open(f"{v['cut']}_meta.json")); s=v.get('scale',0.46)
        cfg=dict(v,img=f"{v['cut']}_cut.png",s=s,W=m['W'],H=m['H'],ox=round(540-m['face_cx']*s),oy=round(v.get('headTop',728)-m['head_top']*s))
        bg(v.get('accent','#D2F04A')); pg.goto('file://'+os.path.abspath('cover.html')); r=pg.evaluate('c=>build(c)',cfg); pg.wait_for_timeout(300)
        out=f"cover_{v['name']}.png"; pg.screenshot(path=out,clip={'x':0,'y':0,'width':1080,'height':1920}); outs.append(out); print(out,r)
    b.close()
tiles=[]
for o in outs:
    t=cv2.resize(cv2.imread(o),(540,960)); cv2.rectangle(t,(0,120),(539,840),(0,0,255),2); tiles.append(t)
cv2.imwrite('covers_check.jpg',np.hstack(tiles),[cv2.IMWRITE_JPEG_QUALITY,85]); print('covers_check.jpg')
