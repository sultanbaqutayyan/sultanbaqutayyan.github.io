"""python3 kit/film.py FINAL.mp4 PAGE   writes PAGE/PAGE.mp4: the clip itself, light enough for a phone (under 30 MB), and starting at once"""
import os,subprocess,sys
F,P=sys.argv[1],sys.argv[2].strip('/'); q=lambda *a:subprocess.run(['ffprobe','-v','error',*a,'-of','csv=p=0',F],capture_output=True,text=True).stdout.strip()
T=float(q('-show_entries','format=duration')); w,h=map(int,q('-select_streams','v:0','-show_entries','stream=width,height').split(',')[:2]); v=min(2200,int(228000/T-160)); short=1080 if v>=1100 else 720; k=min(1,short/min(w,h)); W,H=(round(x*k/2)*2 for x in(w,h)); O=f'{P}/{os.path.basename(P)}.mp4'
c=['ffmpeg','-v','error','-y','-i',F,'-map','0:v:0','-map','0:a:0?','-vf',f'scale={W}:{H}:flags=lanczos,setsar=1','-c:v','libx264','-preset','medium','-profile:v','high','-pix_fmt','yuv420p','-b:v',f'{v}k','-maxrate',f'{int(v*1.5)}k','-bufsize',f'{v*3}k']
subprocess.run(c+['-fps_mode','cfr','-c:a','aac','-b:a','160k','-movflags','+faststart',O],check=True); print(O,f'{W}x{H}',f'{T:.1f}s',v,'kb/s',round(os.path.getsize(O)/1e6,1),'MB')
