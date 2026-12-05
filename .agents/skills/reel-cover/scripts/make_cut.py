"""Cut the person out of a frame for a cover.
usage: python3 make_cut.py <frame.png> <name> [head_margin]
  head_margin (default 0.04): how far beyond the face (fraction of width) hair may extend. Lower it if a
  shelf or object next to the head gets included; raise it for big hair.
writes <name>_cut.png (graded RGBA, padded 520 px both sides so shoulders can reach the cover edges),
       <name>_meta.json (W, H, head_top, face_cx) and <name>_prev.jpg (cut-out on green: CHECK IT)."""
import sys, os, json, cv2, numpy as np, onnxruntime as ort, dlib
from rembg import new_session, remove
from PIL import Image
src,name=sys.argv[1],sys.argv[2]; M=float(sys.argv[3]) if len(sys.argv)>3 else 0.04; P=520
im=Image.open(src).convert('RGB'); a=cv2.cvtColor(np.array(im),cv2.COLOR_RGB2BGR); H,W=a.shape[:2]
so=ort.SessionOptions(); so.enable_cpu_mem_arena=False; so.intra_op_num_threads=2
mi=np.array(remove(im,session=new_session('isnet-general-use',sess_opts=so),only_mask=True)).astype(np.float32)/255   # sharp hair edges
hs=np.array(remove(im,session=new_session('u2net_human_seg',sess_opts=so),only_mask=True)).astype(np.float32)/255     # solid body
det=dlib.get_frontal_face_detector(); sp=dlib.shape_predictor(os.path.expanduser('~/cover/sp68.dat'))
s=960/W; g=cv2.cvtColor(cv2.resize(a,None,fx=s,fy=s),cv2.COLOR_BGR2GRAY); fs=det(g,1)
if not fs: sys.exit('No face found in this frame.')
f=max(fs,key=lambda r:r.area()); L=sp(g,f); Pt=np.array([[L.part(k).x,L.part(k).y] for k in range(68)])/s
chin=Pt[8][1]; fx0,fx1=Pt[0][0],Pt[16][0]; nose=Pt[30][0]
Y=np.arange(H)[:,None]; X=np.arange(W)[None,:]
# above the chin: fine model, limited to the head's width (drops shelves/objects next to the head)
hx=np.clip(1-(np.maximum(fx0-M*W-X,X-(fx1+M*W)))/40,0,1); mi=mi*np.maximum(hx,np.clip((Y-chin)/60,0,1))
# below the chin: union with the body model (the fine model often leaves dark clothes half-transparent)
w=np.clip((Y-(chin-0.005*H))/90,0,1); m=mi*(1-w)+np.maximum(mi,hs)*w
n_,lab=cv2.connectedComponents((m>0.4).astype(np.uint8))
if n_>2:
    sizes=[(lab==k).sum() for k in range(1,n_)]; keep=1+int(np.argmax(sizes)); m=m*cv2.dilate((lab==keep).astype(np.uint8),np.ones((9,9),np.uint8)).astype(np.float32)
m=np.clip((m-0.08)/0.84,0,1)
wb=np.clip((Y-(chin+0.03*H))/100,0,1); m=m*(1-wb)+np.clip((m-0.04)/0.55,0,1)*wb
m=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8),1),(0,0),1.4)
# light grade: local contrast + sharpen + a touch warmer
af=a.astype(np.float32); blur=cv2.GaussianBlur(af,(0,0),25); gr=np.clip(af+0.35*(af-blur),0,255)
shp=cv2.GaussianBlur(gr,(0,0),1.2); gr=np.clip(gr+0.6*(gr-shp),0,255); gr[...,2]*=1.03; gr[...,0]*=0.98; gr=np.clip(gr,0,255).astype(np.uint8)
# extend the shoulders past the frame edges: clothes colour, sloped shoulder line, soft seam
body=gr[int(min(H-10,chin+0.1*H)):, int(fx0):int(fx1)].reshape(-1,3).astype(np.float32)
mb=m[int(min(H-10,chin+0.1*H)):, int(fx0):int(fx1)].reshape(-1)
b,gch,r=body[:,0],body[:,1],body[:,2]; skin=(r>gch)&(gch>b)&(r-b>25)
sel=(mb>0.9)&~skin; cloth=np.median(body[sel],axis=0) if sel.sum()>100 else np.median(body,axis=0)
col=cv2.copyMakeBorder(gr,0,0,P,P,cv2.BORDER_REPLICATE).astype(np.float32); A=cv2.copyMakeBorder(m,0,0,P,P,cv2.BORDER_CONSTANT,value=0)
shade=np.clip(0.85+0.15*np.cos(np.linspace(0,3.1,H)),0.7,1)[:,None]
for side in ('L','R'):
    cols=slice(0,P) if side=='L' else slice(W+P,W+2*P); e=P+2 if side=='L' else W+P-3
    c0=A[int(chin):,e]; y0=int(chin)+int(np.argmax(c0>0.5)) if (c0>0.5).any() else H
    d=(P-np.arange(P)) if side=='L' else (np.arange(P)+1)
    A[:,cols]=np.clip((Y-(y0+d[None,:]*0.42))/10,0,1)
    fill=(cloth[None,None,:]*shade[:,:,None])+np.random.default_rng(5).normal(0,2.2,(H,P,3))
    col[:,cols]=fill*np.clip(1-0.0006*d,0.75,1)[None,:,None]
    B=120   # blend 120 px into the frame so there's no hard seam
    for k in range(B):
        u=(k/B)**1.5; x=(W+P-B+k) if side=='R' else (P+B-1-k)
        col[:,x]=col[:,x]*(1-u)+col[:,W+P+40 if side=='R' else P-41]*u
cv2.imwrite(f'{name}_cut.png',np.dstack([np.clip(col,0,255),A*255]).astype(np.uint8))
top=int(np.where((m>0.5).any(1))[0][0])
json.dump({'W':W+2*P,'H':H,'head_top':top,'face_cx':float(nose+P),'chin':float(chin)},open(f'{name}_meta.json','w'))
gg=np.zeros_like(col); gg[:]=(40,200,40); o=(col*A[...,None]+gg*(1-A[...,None])).astype(np.uint8)
cv2.imwrite(f'{name}_prev.jpg',cv2.resize(o,(int((W+2*P)/6),int(H/6))))
print(name,open(f'{name}_meta.json').read())
