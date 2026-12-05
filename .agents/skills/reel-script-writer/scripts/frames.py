"""See the reference reel: a contact sheet (1 frame / 2 s) and, if it has burned-in captions,
a caption strip (3 frames / s, cropped to the caption band, with timestamps) that reads like a transcript.
usage: python3 frames.py <video> [caption_top_fraction] [caption_height_fraction]
   defaults 0.40 0.08 (a band starting 40% down). Look at sheet.jpg first, then adjust and re-run.
writes sheet.jpg and caps_01.jpg, caps_02.jpg, ..."""
import subprocess, sys, shutil, glob, os
src=sys.argv[1]; top=float(sys.argv[2]) if len(sys.argv)>2 else 0.40; h=float(sys.argv[3]) if len(sys.argv)>3 else 0.08
ff=shutil.which('ffmpeg')
if not ff:
    import imageio_ffmpeg; ff=imageio_ffmpeg.get_ffmpeg_exe()
run=lambda *a: subprocess.run([ff,'-v','error','-y',*a],check=True)
run('-i',src,'-vf','fps=1/2,scale=240:-1,tile=8x4','-frames:v','1','sheet.jpg')
for f in glob.glob('caps_*.jpg'): os.remove(f)
run('-i',src,'-vf',f"fps=3,crop=iw*0.9:ih*{h}:iw*0.05:ih*{top},scale=420:-1,drawtext=text='%{{pts\\:hms}}':x=2:y=2:fontsize=12:fontcolor=red,tile=3x20",'caps_%02d.jpg')
print('sheet.jpg', sorted(glob.glob('caps_*.jpg')))
