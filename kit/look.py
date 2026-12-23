"""python3 kit/look.py PAGE phone|small|tablet|land|wide|full [en] [beat.part ...]  pictures of the page at chosen moments, side by side, in /tmp/look_*.jpg"""
import sys,threading,http.server,functools,io,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
SITE,PAGE,KIND='.',sys.argv[1].strip('/'),sys.argv[2]; en='en' in sys.argv[3:]; at=[float(a) for a in sys.argv[3:] if a!='en']
SIZE={'phone':(390,844,2),'small':(320,568,2),'wide':(1440,900,1),'full':(1920,1080,1),'tablet':(820,1180,1),'land':(844,390,2)}[KIND]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE)); threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':SIZE[0],'height':SIZE[1]},device_scale_factor=SIZE[2],is_mobile=SIZE[0]<900,has_touch=SIZE[0]<900); g=c.new_page(); err=[]
    g.on('pageerror',lambda e:err.append(str(e))); g.on('console',lambda m:m.type=='error' and err.append(m.text)); g.on('response',lambda r:r.status>=400 and err.append(f'{r.status} {r.url}'))
    g.goto(f'http://127.0.0.1:{s.server_port}/{PAGE}/'+('#en' if en else '')); g.wait_for_function('window.story&&story.state().posters',timeout=20000)
    if not at: at=[i+.5 for i in range(g.evaluate('story.N'))]
    ims=[]
    for a in at:
        i=int(a); f=a-i
        g.evaluate('([i,f])=>{const e=i+1<story.N?story.start[i+1]:story.total;story.go(story.start[i]+f*(e-story.start[i]),true)}',[i,f]); g.wait_for_timeout(500)
        try: g.wait_for_function('i=>story.state().packs[i]>1',arg=i,timeout=15000)
        except Exception: err.append(f'pack {i} did not open')
        g.wait_for_timeout(1900); ims.append((a,Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=88)))))
    print('errors',err); w=460 if SIZE[0]<900 else 940; per=4 if SIZE[0]<900 else 2; h=round(w*SIZE[1]/SIZE[0])
    n=0
    for k in range(0,len(ims),per*(1 if SIZE[0]<900 else 2)):
        part=ims[k:k+per*(1 if SIZE[0]<900 else 2)]; rows=-(-len(part)//per); S=Image.new('RGB',(w*per+8*(per-1),(h+8)*rows),'#888')
        for j,(a,im) in enumerate(part): im=im.resize((w,h),Image.LANCZOS); ImageDraw.Draw(im).text((8,h-16),f'{a:.2f}',fill='white'); S.paste(im,((j%per)*(w+8),(j//per)*(h+8)))
        o=f'/tmp/look_{KIND}{"_en" if en else ""}_{n}.jpg'; S.save(o,quality=86); print(o); n+=1
    b.close()
