# python3 eyecheck.py <video> [N] [min_ear]  -> eyecheck.jpg (head + zoomed eyes per candidate) + e_<t>.png full-res frames
# Candidates are >= 0.4 s apart, sharp, and ranked by eye openness. People with narrow eyes or glasses: use min_ear 0.2.
import json, sys, os, subprocess, numpy as np, cv2, dlib
SRC=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 12; ME=float(sys.argv[3]) if len(sys.argv)>3 else 0.22
R=json.load(open('eyescan.json')); sh=np.median([r['sharp'] for r in R])
R=[r for r in R if r['sharp']>=0.75*sh and r['ear']>=ME]; R.sort(key=lambda r:-(r['ear']-0.15*abs(r['yaw'])))
pick=[]
for r in R:
    if all(abs(r['t']-q['t'])>=0.4 for q in pick): pick.append(r)
    if len(pick)==N: break
if not pick: sys.exit('No candidates. Lower min_ear (3rd argument) or scan another part of the video.')
det=dlib.get_frontal_face_detector(); sp=dlib.shape_predictor(os.path.expanduser('~/cover/sp68.dat')); tiles=[]
for r in pick:
    raw=subprocess.run(['ffmpeg','-v','error','-ss',f"{r['t']:.3f}",'-i',SRC,'-frames:v','1','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
    im=cv2.imdecode(np.frombuffer(raw,np.uint8),1); cv2.imwrite(f"e_{r['t']:.3f}.png",im)
    s=960/im.shape[1]; g=cv2.cvtColor(cv2.resize(im,None,fx=s,fy=s),cv2.COLOR_BGR2GRAY); fs=det(g,1)
    if not fs: continue
    f=max(fs,key=lambda q:q.area()); L=sp(g,f); P=np.array([[L.part(k).x,L.part(k).y] for k in range(68)])/s
    e=P[36:48]; cx,cy=e.mean(0); w=(e[:,0].max()-e[:,0].min())*1.5
    eye=cv2.resize(im[int(cy-w/4):int(cy+w/4),int(cx-w/2):int(cx+w/2)],(400,200),interpolation=cv2.INTER_AREA)
    fw=(f.right()-f.left())/s; hx,hy=(f.left()+f.right())/2/s,(f.top()+f.bottom())/2/s
    head=cv2.resize(im[max(0,int(hy-fw*1.3)):int(hy+fw*1.5),max(0,int(hx-fw*1.1)):int(hx+fw*1.1)],(400,500),interpolation=cv2.INTER_AREA)
    t=np.vstack([head,eye]); cv2.putText(t,f"{r['t']:.2f} ear{r['ear']:.2f} mouth{r['mar']:.2f}",(6,24),cv2.FONT_HERSHEY_SIMPLEX,0.6,(0,255,255),2); tiles.append(t)
while len(tiles)%4: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('eyecheck.jpg',np.vstack([np.hstack(tiles[i:i+4]) for i in range(0,len(tiles),4)]),[cv2.IMWRITE_JPEG_QUALITY,85])
print([round(q['t'],3) for q in pick])
