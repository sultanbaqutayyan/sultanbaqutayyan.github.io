"""python3 kit/share.py PAGE [beat.part]  draws share.jpg, the picture that WhatsApp and LinkedIn show under the link, from the page itself"""
import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
SITE,PAGE='.',sys.argv[1].strip('/'); at=float(sys.argv[2]) if len(sys.argv)>2 else .1
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=SITE)); threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1200,'height':630}); g.goto(f'http://127.0.0.1:{s.server_port}/{PAGE}/'); g.wait_for_function('window.story&&story.state().posters'); g.add_style_tag(content='header,.road,.hint{display:none!important}')
    i=int(at); g.evaluate('([i,f])=>story.go(story.start[i]+f*((i+1<story.N?story.start[i+1]:story.total)-story.start[i]),true)',[i,at-i]); g.wait_for_function('i=>story.state().packs[i]>1',arg=i); g.wait_for_timeout(2500); g.screenshot(path=f'{SITE}/{PAGE}/share.jpg',type='jpeg',quality=88); b.close()
