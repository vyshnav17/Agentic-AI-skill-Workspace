"""Word timings from a video or audio file with free open models (sherpa-onnx).
usage: python3 transcribe.py <video|audio> [en|other]  -> words.json + prints the transcript with times
English -> Parakeet. Any other language -> Omnilingual (it writes what it hears; fix English words by hand)."""
import sherpa_onnx, soundfile as sf, numpy as np, json, sys, os, subprocess, shutil
src=sys.argv[1]; lang=sys.argv[2] if len(sys.argv)>2 else 'en'; M=os.path.expanduser('~/script/models')
ff=shutil.which('ffmpeg')
if not ff:
    import imageio_ffmpeg; ff=imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ff,'-v','error','-y','-i',src,'-vn','-ac','1','-ar','16000','/tmp/a16.wav'],check=True)
a,sr=sf.read('/tmp/a16.wav',dtype='float32')
if lang=='en' and os.path.isdir(M+'/parakeet'):
    d=M+'/parakeet/'; rec=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',joiner=d+'joiner.int8.onnx',tokens=d+'tokens.txt',model_type='nemo_transducer',num_threads=2); bpe=True
else:
    d=M+'/omni/'; rec=sherpa_onnx.OfflineRecognizer.from_omnilingual_asr_ctc(model=d+'model.int8.onnx',tokens=d+'tokens.txt',num_threads=2); bpe=False
hop=sr//100; db=20*np.log10(np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0,len(a)-hop,hop)])+1e-9)
cuts=[0]; last=0
while last<len(db)-1200:
    lo,hi=last+600,min(last+1200,len(db)-1); k=lo+int(np.argmin(db[lo:hi])); cuts.append(k); last=k
cuts.append(len(db)); W=[]
for c0,c1 in zip(cuts[:-1],cuts[1:]):
    t0=c0/100; s=rec.create_stream(); s.accept_waveform(sr,a[int(c0*hop):int(c1*hop)]); rec.decode_stream(s); r=s.result; cur=None
    for tok,t in zip(r.tokens,r.timestamps):
        tt=round(t0+t,2)
        if bpe:
            if tok.startswith(' ') or cur is None:
                if cur: W.append(cur)
                cur={'w':tok.strip(),'s':tt}
            else: cur['w']+=tok
        else:
            if tok.strip()=='':
                if cur: W.append(cur); cur=None
                continue
            if cur is None: cur={'w':tok,'s':tt}
            else: cur['w']+=tok
    if cur: W.append(cur)
json.dump(W,open('words.json','w'),ensure_ascii=False)
print(' '.join(w['w'] for w in W)); print(); print(' '.join(f"{w['s']:.1f}:{w['w']}" for w in W))
