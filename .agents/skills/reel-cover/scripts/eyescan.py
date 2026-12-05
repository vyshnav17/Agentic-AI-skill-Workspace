# python3 eyescan.py <video> <t0> <t1> [step]  -> eyescan.json (ear = eye openness, min of both eyes; mar = mouth open; sharp; yaw)
import dlib, numpy as np, cv2, subprocess, json, sys
SRC=sys.argv[1]; t0=float(sys.argv[2]); t1=float(sys.argv[3]); step=int(sys.argv[4]) if len(sys.argv)>4 else 2
det=dlib.get_frontal_face_detector(); sp=dlib.shape_predictor(__import__('os').path.expanduser('~/cover/sp68.dat'))
W,H=map(int,subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',SRC],capture_output=True,text=True).stdout.strip().split(','))
sc=960/W; w,h=int(W*sc)//2*2,int(H*sc)//2*2
p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(t0),'-to',str(t1),'-i',SRC,'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
def ear(q): return (np.linalg.norm(q[1]-q[5])+np.linalg.norm(q[2]-q[4]))/(2*np.linalg.norm(q[0]-q[3]))
res=[]; i=0; fps=30
while True:
    buf=p.stdout.read(w*h*3)
    if len(buf)<w*h*3: break
    if i%step==0:
        g=cv2.cvtColor(np.frombuffer(buf,np.uint8).reshape(h,w,3),cv2.COLOR_BGR2GRAY); faces=det(g,1)
        if faces:
            f=max(faces,key=lambda r:r.area()); s=sp(g,f); P=np.array([[s.part(k).x,s.part(k).y] for k in range(68)],float)
            er,el=ear(P[36:42]),ear(P[42:48]); mar=np.linalg.norm(P[62]-P[66])/np.linalg.norm(P[60]-P[64])
            sharp=cv2.Laplacian(g[max(f.top(),0):f.bottom(),max(f.left(),0):f.right()],cv2.CV_64F).var()
            ec=(P[36:42].mean(0)+P[42:48].mean(0))/2; iod=np.linalg.norm(P[36:42].mean(0)-P[42:48].mean(0))
            res.append(dict(t=round(t0+i/fps,3),ear=round(min(er,el),3),mar=round(mar,3),sharp=round(sharp,1),yaw=round((P[30][0]-ec[0])/iod,3)))
    i+=1
json.dump(res,open('eyescan.json','w')); print('frames analysed',len(res))
