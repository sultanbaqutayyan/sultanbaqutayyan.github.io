"""python3 kit/build.py PAGE   (run from the top of the repository)
Reads PAGE/src/index.src.html, puts the engine and the small drawings (<!--BIKE--> = src/bike.svg) inside it, and writes PAGE/index.html. The page then stands alone, so later changes to the kit never break it."""
import glob,hashlib,os,re,sys
K=os.path.dirname(os.path.abspath(__file__)); P=sys.argv[1].strip('/')
fix=lambda s:re.sub(r'(\d\.\d*?[1-9])0+(?=[^\d.])|(\d)\.0+(?=[^\d.])',lambda m:m.group(1) or m.group(2),s)
h=open(P+'/src/index.src.html',encoding='utf-8').read(); j=open(K+'/story.js',encoding='utf-8').read(); assert '</script' not in j and h.count('/*STORY*/')==1
for m in re.findall(r'<!--([A-Z]+)-->',h): h=h.replace(f'<!--{m}-->',re.sub(r'\n\s*','',open(f'{P}/src/{m.lower()}.svg',encoding='utf-8').read()))
v=hashlib.md5(b''.join(hashlib.md5(open(f,'rb').read()).digest() for f in sorted(glob.glob(P+'/s/*.bin')))).hexdigest()[:6]
open(P+'/index.html','w',encoding='utf-8').write(fix(h).replace('/*V*/',v).replace('/*STORY*/',j)); print(P+'/index.html',os.path.getsize(P+'/index.html'),'bytes, packs',v)
