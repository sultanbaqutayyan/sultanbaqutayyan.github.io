"""python3 kit/check.py PAGE [phone computer ...]  the tests a page must pass before it is published: no errors, no missing files, no sideways scroll, every written line readable on its picture,
still works when the picture packs do not arrive, and with reduced motion. Captions are the elements with data-at="beat from to"."""
import sys,threading,http.server,functools,io
from playwright.sync_api import sync_playwright
from PIL import Image
SITE,PAGE='.',sys.argv[1].strip('/'); only=sys.argv[2:]   # e.g. "phone" "computer" to test some sizes only
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def handle_one_request(self):
        try: super().handle_one_request()
        except (ConnectionResetError,BrokenPipeError): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE)); s.handle_error=lambda *a:None; threading.Thread(target=s.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{s.server_port}/{PAGE}/'
lum=lambda c:sum(k*((v/255/12.92) if v/255<=.03928 else ((v/255+.055)/1.055)**2.4) for k,v in zip((.2126,.7152,.0722),c))
bad=0
def say(ok,*t):
    global bad; bad+=not ok; print('  ok ' if ok else '  !! ',*t)
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,w,h,d in (('small phone',320,568,2),('phone',390,844,2),('big phone',430,932,2),('sideways phone',844,390,2),('tablet',820,1180,1),('computer',1440,900,1),('big screen',1920,1080,1)):
        if only and name not in only: continue
        for en in ('','#en'):
            c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,is_mobile=w<900,has_touch=w<900); g=c.new_page(); err=[]
            g.on('pageerror',lambda e:err.append(str(e))); g.on('console',lambda m:m.type=='error' and err.append(m.text)); g.on('response',lambda r:r.status>=400 and err.append(f'{r.status} {r.url}'))
            g.goto(U+en); g.wait_for_function('window.story&&story.state().posters',timeout=20000); g.wait_for_timeout(600); print(name,'English' if en else 'Arabic')
            caps=g.evaluate('''()=>[...document.querySelectorAll('[data-at]')].map((e,i)=>{e.dataset.n=i;const a=e.dataset.at.split(' ').map(Number);return [i,a[0],Math.max(0,a[1]),a[2]]})'''); low=[]; out=[]; seen=0
            for i,beat,a,z in caps:
                g.evaluate('([i,f])=>story.go(story.start[i]+f*((i+1<story.N?story.start[i+1]:story.total)-story.start[i]),true)',[beat,a+(z-a)*.6]); g.wait_for_timeout(1000)
                r=g.evaluate('''i=>{const e=document.querySelector(`[data-n="${i}"]`),q=[];if(getComputedStyle(e).opacity<.5||getComputedStyle(e).display=='none')return[];const t=document.createTreeWalker(e,4);while(t.nextNode()){if(!t.currentNode.data.trim())continue;const R=document.createRange();R.selectNodeContents(t.currentNode);for(const c of R.getClientRects())q.push([c.left,c.top,c.right,c.bottom,parseFloat(getComputedStyle(t.currentNode.parentElement).fontSize),e.textContent.trim().slice(0,24)])}return q}''',i)
                if not r: continue
                g.add_style_tag(content='.probe [data-at],.probe [data-at] *{color:transparent!important;text-shadow:none!important;stroke:none!important}'); g.evaluate('document.documentElement.classList.add("probe")'); g.wait_for_timeout(60); im=Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB'); g.evaluate('document.documentElement.classList.remove("probe")')
                for x0,y0,x1,y1,fs,t in r:
                    seen+=1
                    if x0<-1 or x1>w+1 or y0<0 or y1>h+1: out.append((t,round(x0),round(x1),round(y0),round(y1)))
                    m=(y1-y0)*.24; px=im.crop((int(max(0,x0)*d),int(max(0,y0+m)*d),int(min(w,x1)*d),int(min(h,y1-m)*d))).resize((60,16),Image.BOX).get_flattened_data(); L=sorted(lum(q) for q in px)[int(.93*960)]; k=1.05/(L+.05)
                    if k<(3 if fs>=24 else 4.5): low.append((t,round(k,2)))
            say(not err,'errors and missing files:',err[:4]); say(g.evaluate('document.documentElement.scrollWidth')<=w,'no sideways scroll'); say(not out,f'{seen} written lines inside the screen',out[:4]); say(not low,'white words are readable on their picture',low[:6]); c.close()
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); g=c.new_page(); g.route('**/s/b*.bin*',lambda r:r.abort()); err=[]; g.on('pageerror',lambda e:err.append(str(e))); g.goto(U); g.wait_for_function('window.story&&story.state().posters'); g.evaluate('story.go(story.total*.5,true)'); g.wait_for_timeout(900); im=Image.open(io.BytesIO(g.screenshot(type='png'))).convert('L'); say(not err and im.resize((40,80)).getextrema()[1]>90,'packs blocked: the small pictures still tell the story'); c.close()
    c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce'); g=c.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e))); g.goto(U); g.wait_for_function('window.story&&story.state().posters'); g.evaluate('story.go(story.total*.5,true)'); g.wait_for_timeout(900); say(not err,'reduced motion',err[:2]); c.close(); b.close()
print('PASSED' if not bad else f'{bad} THINGS TO FIX')
