"""python3 kit/sheet.py FOLDER_OR_VIDEO   one row of pictures for every video, with the second written on each, in /tmp/sheet_*.jpg: look at them before you choose the moments"""
import glob,os,subprocess,sys
from PIL import Image,ImageDraw
P=sys.argv[1]; F=[P] if os.path.isfile(P) else sorted(f for f in glob.glob(P+'/*') if f.lower().endswith(('.mp4','.mov','.webm'))); one=len(F)==1; rows=[]
for f in F:
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout or 0); n=8 if not one else max(8,int(d/1.5)); R=[]
    for k in range(n):
        t=d*(k+.5)/n; r=subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.2f}','-i',f,'-frames:v','1','-vf','scale=-2:300','-f','image2pipe','-c:v','mjpeg','-q:v','4','-'],capture_output=True).stdout
        if r: import io; im=Image.open(io.BytesIO(r)).convert('RGB'); ImageDraw.Draw(im).text((6,6),f'{t:.1f}s',fill='white',stroke_width=2,stroke_fill='black'); R.append(im)
    for k in range(0,len(R),8): rows.append((os.path.basename(f),R[k:k+8]))
for i in range(0,len(rows),6):
    part=rows[i:i+6]; W=max(sum(m.width+4 for m in R) for _,R in part); S=Image.new('RGB',(W,322*len(part)),'#444')
    for j,(name,R) in enumerate(part):
        x=0; ImageDraw.Draw(S).text((6,322*j+304),name,fill='white')
        for m in R: S.paste(m,(x,322*j)); x+=m.width+4
    o=f'/tmp/sheet_{i//6}.jpg'; S.save(o,quality=84); print(o,[n for n,_ in part])
