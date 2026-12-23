"""python3 kit/pack.py PAGE SHOTS_FOLDER   (run from the top of the repository)
Turns the clip's own clean shots into light packs of still pictures that the page plays with the visitor's finger. Reads PAGE/src/shots.json, writes PAGE/s/.

shots.json: {"width":720,"quality":40,"beats":[["b00",[["shot-01.mp4",0,2.95,18]]], ["b01",[["shot-02.mp4",0,0.5,10],["shot-03.mp4",0,3,24]]]]}
            each part = file, start second, end second, how many pictures (about 6 a second; up to 12 for a fast fall or jump)
Pack file: uint32 count, uint32 size of each picture, then the WebP pictures one after another. posters.bin holds the first and last picture of every beat, small."""
import io,json,os,struct,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
def shot(job):
    path,a,b,n,W,q,first,last=job
    p=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate','-of','json',path],capture_output=True,check=True).stdout)['streams'][0]
    fps=eval(p['avg_frame_rate']); H=round(W*p['height']/p['width']/2)*2; raw=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',f'{b-a+2/fps:.4f}','-i',path,'-vf',f'scale={W}:{H}:flags=lanczos','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
    size=W*H*3; total=len(raw)//size; want=[min(total-1,round((b-a)*fps*k/max(1,n-1))) for k in range(n)]; out=[]; small={}
    for k,i in enumerate(want):
        im=Image.frombytes('RGB',(W,H),raw[i*size:(i+1)*size]); f=io.BytesIO(); im.save(f,'WEBP',quality=q,method=6); out.append(f.getvalue())
        if (first and k==0) or (last and k==n-1): s=io.BytesIO(); im.resize((320,round(320*H/W)),Image.LANCZOS).save(s,'WEBP',quality=36,method=6); small[k]=s.getvalue()
    return out,[small[k] for k in sorted(small)]
def pack(path,pics): open(path,'wb').write(struct.pack('<I',len(pics))+b''.join(struct.pack('<I',len(p)) for p in pics)+b''.join(pics))
if __name__=='__main__':
    P,D=sys.argv[1].strip('/'),sys.argv[2]; c=json.load(open(P+'/src/shots.json',encoding='utf-8')); O=P+'/s'; os.makedirs(O,exist_ok=True); jobs=[]; where=[]
    for name,parts in c['beats']:
        for i,(f,a,b,n) in enumerate(parts): jobs.append((os.path.join(D,f),a,b,n,c.get('width',720),c.get('quality',40),i==0,i==len(parts)-1)); where.append(name)
    got={}; posters=[]; tot=0
    with ProcessPoolExecutor(os.cpu_count()) as ex:
        for name,(pics,small) in zip(where,ex.map(shot,jobs)): got.setdefault(name,[]).extend(pics); posters+=small
    for name,pics in got.items(): pack(f'{O}/{name}.bin',pics); n=os.path.getsize(f'{O}/{name}.bin'); tot+=n; print(name,len(pics),'pictures',round(n/1024),'KB')
    assert len(posters)==2*len(got),'every beat needs a first and a last picture'; pack(O+'/posters.bin',posters)
    print('posters',round(os.path.getsize(O+'/posters.bin')/1024),'KB; all packs',round(tot/1e6,1),'MB; pictures per beat for the page:',[len(p) for p in got.values()])
