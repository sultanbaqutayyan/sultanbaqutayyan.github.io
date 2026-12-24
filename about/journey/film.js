// The journey. One number, s, is the playhead: it goes from 0 to 11 as the page scrolls through .film.
// 0 title · 0.7 phone · 2 stars and notes · 3.6 forum · 5.3 tweets and press · 7.1 nine years · 9.2 the camera returns · 10.5 closing
{
const END=11,$=i=>document.getElementById(i),film=$('film'),stage=$('stage'),fx=$('fx'),g=fx.getContext('2d'),reel=$('reel'),caps=[...document.querySelectorAll('.cap')];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=x=>x<0?0:x>1?1:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=x=>1-Math.pow(1-x,3),win=(s,a,b,c,d)=>ss(a,b,s)*(1-ss(c,d,s));
const en=()=>document.documentElement.dir==='ltr';
const TWEET='اليوم العالمي للمرأة بسهولة تتساقط دموع النساء وبصعوبه يعتذر الرجال، هكذا هي رقه حواء وكبرياء آدم';
const BG=[[0,'#05060D'],[2,'#05060D'],[2.4,'#0A1240'],[3.5,'#0A1240'],[3.8,'#123F82'],[5.05,'#123F82'],[5.4,'#0B6DB8'],[6.8,'#0B6DB8'],[7.4,'#3A3D44'],[8.7,'#101114'],[8.95,'#000000'],[9.4,'#05060D'],[END,'#05060D']].map(([s,h])=>[s,[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))]);
const bg=s=>{let i=0;while(i<BG.length-2&&s>BG[i+1][0])i++;const [a,c]=BG[i],[b,d]=BG[i+1],t=cl((s-a)/(b-a));return `rgb(${c.map((v,k)=>Math.round(mix(v,d[k],t)))})`};

let W=0,H=0,wide=false,V={},P=[],notes=[],pic=null;
const GX=32,GY=40,PW=960,PH=568;                       // the phone picture is 4:5, from the first clip
const poster=new Image();poster.src='journey/reel.jpg';
const shot=new Image();shot.src='journey/phone.jpg';
const dots=new Image();dots.onload=()=>{const c=document.createElement('canvas');c.width=GX;c.height=GY;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(dots,0,0);pic=x.getImageData(0,0,GX,GY).data;seed();draw()};dots.src='data:image/png;base64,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'; // the same picture at 32 by 40
const small=document.createElement('canvas'),sx=small.getContext('2d');
let rs=1;const rnd=()=>(rs=rs*16807%2147483647)/2147483647;

// where the phone and its screen sit
const phone=()=>{const h=Math.min(V.h*.96,V.w*1.5,760),w=h*.47,x=V.x+V.w/2-w/2,y=V.y+V.h/2-h/2,sw=w*.78,sh=sw*1.25;return {x,y,w,h,sx:x+(w-sw)/2,sy:y+h*.1,sw,sh}};
const cinema=()=>{const a=PW/PH,w=wide?Math.min(W*.68,H*.58*a):W-24,h=w/a;return {w,h,x:(W-w)/2,y:wide?H*.09:V.y+(V.h-h)/2}};

function seed(){ // every pixel of the phone screen is a particle: pixel, then star, then a point of the staff
 if(!pic||!W)return;rs=7;P=[];const f=phone(),c=f.sw/GX,staff=[];notes=[];
 const gap=Math.min(V.w/22,V.h/13),x0=V.x+V.w*.07,x1=V.x+V.w*.93,y0=V.y+V.h*.6,wave=x=>Math.sin((x-x0)/(x1-x0)*6.283)*gap*.45;
 for(let l=0;l<5;l++)for(let i=0;i<62;i++){const x=mix(x0,x1,i/61);staff.push([x,y0-l*gap+wave(x),0])}
 [[-2,'1'],[-1,'9/8'],[0,'5/4'],[2,'3/2'],[3,'5/3'],[5,'2']].forEach(([st,r],n)=>{const x=mix(x0,x1,.1+n*.16),y=y0-st*gap/2+wave(x);notes.push([x,y,r,gap]);
  for(let i=0;i<30;i++){const a=i*2.4,q=Math.sqrt(i/30),u=Math.cos(a)*q*gap*.66,v=Math.sin(a)*q*gap*.45;staff.push([x+u*.94+v*.34,y-u*.34+v*.94,1])}
  for(let i=1;i<15;i++)staff.push([x+gap*.6,y-i*gap*.235,1])});
 const N=GX*GY,order=[...Array(N).keys()].sort(()=>rnd()-.5);
 for(let i=0;i<N;i++){const o=i*4,x=i%GX,y=i/GX|0;P.push({c:[pic[o],pic[o+1],pic[o+2]],ax:f.sx+x*c,ay:f.sy+y*c,bx:rnd()*W,by:Math.pow(rnd(),1.2)*H,z:rnd(),k:rnd()*6.28,n:null})}
 staff.forEach((q,i)=>{if(i<N)P[order[i]].n=q});
}

function size(){const w=stage.clientWidth,h=stage.clientHeight;if(w===W&&h===H)return;const d=Math.min(devicePixelRatio||1,2);W=w;H=h;wide=W>=900;fx.width=W*d;fx.height=H*d;g.setTransform(d,0,0,d,0,0);place();burst.size(W,H,wide)}
function place(){V=wide?{x:en()?W*.45:W*.05,y:H*.1,w:W*.5,h:H*.8}:{x:0,y:86,w:W,h:Math.min(H*.66,H-236)-86-14};seed()}

const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function drawPhone(a,on,t){
 const f=phone(),{x,y,w,h}=f,u=w/100;g.save();g.globalAlpha=a;
 g.save();g.globalAlpha=a*on*.5;const gl=g.createRadialGradient(x+w/2,f.sy+f.sh/2,0,x+w/2,f.sy+f.sh/2,w*1.6);gl.addColorStop(0,'#3E6BD8');gl.addColorStop(1,'#3E6BD800');g.fillStyle=gl;g.fillRect(x-w*1.2,y-h*.3,w*3.4,h*1.3);g.restore();
 let b=g.createLinearGradient(x,0,x+w,0);[[0,'#12192C'],[.09,'#5A6B8F'],[.2,'#2F3C5C'],[.8,'#273250'],[.92,'#4A5A7E'],[1,'#0E1424']].forEach(([o,c])=>b.addColorStop(o,c));
 g.fillStyle=b;rr(x,y,w,h,[w*.24,w*.24,w*.36,w*.36]);g.fill();g.strokeStyle='#8EA2CC55';g.lineWidth=1;g.stroke();
 g.fillStyle='#0A0E1A';rr(x+w*.36,y+h*.045,w*.28,h*.014,9);g.fill();
 g.fillStyle='#070A12';rr(f.sx-u*4,f.sy-u*4,f.sw+u*8,f.sh+u*8,u*6);g.fill();
 const ky=f.sy+f.sh+u*9,kh=y+h-ky-u*13;
 // soft keys, the joystick and twelve number keys
 const key=(kx,kyy,kw,khh,tx)=>{const q=g.createLinearGradient(0,kyy,0,kyy+khh);q.addColorStop(0,'#D5DDEE');q.addColorStop(1,'#8E9BB8');g.fillStyle=q;rr(kx,kyy,kw,khh,khh*.45);g.fill();if(tx){g.fillStyle='#17203A';g.font=`700 ${khh*.68}px "Readex Pro",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.fillText(tx,kx+kw/2,kyy+khh*.54)}};
 const jh=kh*.27;key(x+u*11,ky+jh*.12,u*22,jh*.42);key(x+u*67,ky+jh*.12,u*22,jh*.42);g.fillStyle='#0A0E1A';rr(x+u*38,ky-u,u*24,jh,u*8);g.fill();key(x+u*42,ky+u*2.4,u*16,jh-u*7);
 const kh2=(kh-jh)/4;'123456789*0#'.split('').forEach((k,i)=>key(x+u*(12+i%3*26.5),ky+jh+u*2+(i/3|0)*kh2,u*23,kh2*.74,k));
 g.restore();
 // the picture itself, one square per pixel
 if(pic&&on>0){g.save();g.globalAlpha=a*on;const c=f.sw/GX,roll=still?-1:(t*7)%GY;for(const p of P){const yy=(p.ay-f.sy)/c,k=1.2+(Math.abs(yy-roll)<1.5?.25:0);g.fillStyle=`rgb(${p.c.map(v=>Math.min(255,v*k+8|0))})`;g.fillRect(p.ax,p.ay,c-.6,c-.6)}
  if(still||t%1.2<.7){g.fillStyle='#FF3B3B';g.fillRect(f.sx+c*2,f.sy+c*2,c*2.6,c*2.6)}g.fillStyle='#fff';for(let i=0;i<3;i++)g.fillRect(f.sx+f.sw-c*(3+i*2),f.sy+c*2,c*1.4,c*2.6);g.restore()}
}
function drawParticles(s,t){
 const a=ss(1.85,1.93,s)*(1-ss(3.5,3.85,s));if(a<=0)return;const f=phone(),c=f.sw/GX,go=s,cx=V.x+V.w/2,cy=V.y+V.h*.4;
 for(const p of P){
  const d=ss(1.9+p.z*.12,2.25+p.z*.15,go),m=p.n?ss(2.6+p.k*.02,2.95+p.k*.02,go):0,e=ss(3.5,3.85,go);
  let x=mix(p.ax,p.bx,d),y=mix(p.ay,p.by,d),z=mix(c,p.z>.94?3.4:1.1+p.z*1.5,d);
  x+=Math.sin(d*3.14)*Math.sin(p.k)*60;y+=Math.sin(d*3.14)*Math.cos(p.k)*60;
  if(m){x=mix(x,p.n[0],m);y=mix(y,p.n[1],m);z=mix(z,p.n[2]?2.7:1.6,m)}
  x=mix(x,cx,e);y=mix(y,cy,e);
  const tw=still?1:mix(1,.55+.45*Math.sin(t*1.7+p.k*5),d*(1-m*.8)),w=mix(0,p.n&&p.n[2]&&m>.5?1:.72,d);
  g.globalAlpha=a*tw*(!wide&&y>V.y+V.h+8?.35:1);g.fillStyle=`rgb(${p.c.map((v,i)=>mix(v,[255,236,190][i],w)|0)})`;g.fillRect(x-(d?z/2*d:0),y-(d?z/2*d:0),z,z)}
 const q=win(s,3,3.12,3.45,3.55);if(q>0){g.globalAlpha=q;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='top';g.direction='ltr';for(const [x,y,r,gap] of notes){g.font=`500 ${Math.max(14,gap*.8)}px "Readex Pro",sans-serif`;g.fillText(r,x,V.y+V.h*.6+gap*2.3)}}
 g.globalAlpha=1}
function drawBirds(s){ // the words fly out of the tweet as small cards
 for(let i=0;i<9;i++){const q=cl((s-5.95-i*.025)/.55);if(q<=0||q>=1)continue;const an=-2.9+i*.33,d=out(q)*Math.max(W,H)*.7,x=V.x+V.w/2+Math.cos(an)*d,y=V.y+V.h/2+Math.sin(an)*d*.8;g.save();g.globalAlpha=Math.min(1,q*8)*(1-q*q);g.translate(x,y);g.rotate(Math.cos(an)*q*1.1);g.fillStyle='#fff';rr(-34,-20,68,40,9);g.fill();g.fillStyle='#0B6DB8';g.fillRect(-10,-9,34,4);g.fillRect(-22,0,46,4);g.fillRect(-2,9,26,4);g.restore()}}
function drawYears(s,t){
 const a=win(s,7.15,7.35,8.75,8.95);if(a<=0)return;const x0=V.x+V.w*.08,x1=V.x+V.w*.92,y=V.y+V.h*.84,q=cl((s-7.35)/1.25),dir=en()?1:-1,X=k=>dir>0?mix(x0,x1,k):mix(x1,x0,k);
 g.globalAlpha=a;g.lineWidth=2;g.strokeStyle='#8D9096';g.beginPath();
 for(let i=0;i<=240;i++){const k=i/240,beat=(k*9)%1,near=Math.exp(-Math.pow((k-q)*9,2)*3),v=Math.sin(beat*50)*Math.exp(-Math.pow((beat-.5)*7,2))*(2+near*(still?6:7+3*Math.sin(t*4)));g[i?'lineTo':'moveTo'](X(k),y-v)}g.stroke();
 for(let i=0;i<=9;i++){g.fillStyle=i/9<=q+.001?'#fff':'#6A6D73';g.fillRect(X(i/9)-1,y+16,2,9)}
 g.fillStyle='#fff';g.beginPath();g.arc(X(q),y,6,0,7);g.fill();g.globalAlpha=1}
let box={};
function drawCinema(s){
 const a=ss(9.18,9.35,s);if(a<=0)return;const q=still?1:ss(9.35,10,s),f=phone(),c=cinema(),sw0=f.sw,cx=mix(V.x+V.w/2,W/2,q),w=mix(sw0,c.w,q),h=mix(f.sh,c.h,q),cy=mix(f.sy+f.sh/2,c.y+c.h/2,q),x=cx-w/2,y=cy-h/2;
 const src=reel.readyState>=2&&!still?reel:poster;if(src===poster&&!poster.complete)return;
 const cw=mix(320,PW,q),ch=Math.min(PH,cw/(w/h)),cxs=(PW-cw)/2,cys=mix(40,(PH-ch)/2,q),res=ss(9.45,10.02,s);
 box={x,y,w,h};g.save();g.globalAlpha=a;g.shadowColor='#000';g.shadowBlur=60;g.fillStyle='#000';rr(x,y,w,h,14);g.fill();g.shadowBlur=0;rr(x,y,w,h,14);g.clip();
 if(res<1){const n=Math.round(mix(GX,GX*9,res*res)*(w/sw0>1?Math.sqrt(w/sw0):1));small.width=n;small.height=Math.max(1,Math.round(n*h/w));sx.drawImage(src,cxs,cys,cw,ch,0,0,small.width,small.height);const old=1-ss(9.5,9.75,s);if(old>0&&shot.complete&&shot.naturalWidth){sx.globalAlpha=old;const kh=Math.min(600,480*h/w);sx.drawImage(shot,0,(600-kh)/2,480,kh,0,0,small.width,small.height);sx.globalAlpha=1}g.imageSmoothingEnabled=false;g.drawImage(small,x,y,w,h);g.imageSmoothingEnabled=true}
 else g.drawImage(src,cxs,cys,cw,ch,x,y,w,h);
 g.restore()}
function drawFinder(s){ // the viewfinder corners stay on from the first shot to the last
 const c=cinema(),q=ss(9.35,10,s),m=wide?0:14,A={x:V.x+m,y:V.y+m*.4,w:V.w-m*2,h:V.h-m*.4},p=wide?22:7,r={x:mix(A.x,c.x-p,q),y:mix(A.y,c.y-p,q),w:mix(A.w,c.w+p*2,q),h:mix(A.h,c.h+p*2,q)},l=wide?34:20;
 g.globalAlpha=mix(.75,.25,win(s,7.1,7.4,9,9.2))*(1-win(s,8.8,8.95,9.02,9.15));g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();
 for(const [x,y,dx,dy] of [[r.x,r.y,1,1],[r.x+r.w,r.y,-1,1],[r.x,r.y+r.h,1,-1],[r.x+r.w,r.y+r.h,-1,-1]]){g.moveTo(x+dx*l,y);g.lineTo(x,y);g.lineTo(x,y+dy*l)}g.stroke();g.globalAlpha=1}

const prop=(id,o,cx,cy,rot=0,sc=1)=>{const e=$(id);e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';if(o>.01)e.style.transform=`translate(${cx-e.offsetWidth/2}px,${cy-e.offsetHeight/2}px) rotate(${rot}deg) scale(${sc})`};
document.querySelectorAll('.prop').forEach(e=>{e.style.left=0;e.style.top=0});
const num=n=>n.toLocaleString('en-US'),YL=n=>en()?(n===1?'year':'years'):n===1?'سنة':n===2?'سنتين':'سنين',txt=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
function props(s){
 const cx=V.x+V.w/2,big=wide?1:Math.min(1,V.h/372);
 const fo=win(s,3.62,3.85,5.05,5.25),q=cl((s-3.95)/.85),v=q<=0?300:q>=1?10000:Math.round(300*Math.pow(10000/300,q)/10)*10,sold=ss(4.8,4.88,s);
 prop('forum',fo,cx,V.y+V.h*.38,0,mix(.7,mix(.86,1,q),ss(3.62,3.85,s))*big);$('forum').querySelectorAll('li').forEach((l,i)=>{l.querySelector('path').setAttribute('fill',q>i*.25?'#F0A21B':'#A9B6CC');l.style.opacity=q>=i*.22-.01?1:.35});
 const st=$('forum').lastElementChild;st.style.opacity=sold;st.style.transform=`translate(-50%,-50%) rotate(-11deg) scale(${mix(2.2,1,sold)})`;
 prop('sum',fo,cx,V.y+V.h*(wide?.84:.86),0,big);txt('sumn',num(v));
 const n=Math.round(cl((s-5.4)/.5)*TWEET.length);txt('tw',TWEET.slice(0,n));txt('left',String(140-n));
 const tq=ss(5.95,6.2,s);prop('tweet',ss(5.22,5.4,s)*(1-tq),cx,V.y+V.h/2-tq*60,tq*-7,(1-tq*.35)*big);
 const w=wide?Math.min(V.w*.64,V.h*.72):Math.min(V.w*.66,V.h*.72),gone=1-ss(6.95,7.2,s),grey=`grayscale(${ss(6.7,6.95,s)})`;
 [['c1',6.12,-5,-.12,-.2,w],['c2',6.36,4,.17,.2,w*.8]].forEach(([id,a,r,dx,dy,ww])=>{const e=$(id),k=ss(a,a+.2,s);e.style.width=ww+'px';e.style.filter=grey;prop(id,k*gone,cx+dx*V.w,V.y+V.h/2+dy*V.h,mix(r*4,r,k),mix(1.7,1,k))});
 const y=Math.min(9,1+Math.floor(cl((s-7.35)/1.25)*9));prop('year',win(s,7.15,7.35,8.75,8.95),cx,V.y+V.h*.42);txt('yn',String(y));txt('yl',YL(y))}

let s=0,on=still?1:0,t0=performance.now(),HT={ar:['تسجيل','متوقف'],en:['REC','PAUSED']};
const read=()=>{const r=film.getBoundingClientRect();return cl(-r.top/(r.height-H))*END};
function draw(){
 const t=(performance.now()-t0)/1000;s=read();on=still?1:cl(t*1.4-.3)*(t<.9&&t>.6?.4:1);
 stage.style.background=bg(s);g.clearRect(0,0,W,H);
 const pa=1-ss(1.86,2.1,s);if(pa>0)drawPhone(pa,s>1.93?0:on,t);
 drawParticles(s,t);drawBirds(s);props(s);drawYears(s,t);
 burst.draw(t,s);drawCinema(s);drawFinder(s);
 for(const c of caps){const o=win(s,+c.dataset.in,+c.dataset.in+.14,+c.dataset.out-.1,+c.dataset.out);c.style.opacity=o;c.style.visibility=o>.01?'visible':'hidden'}
 const off=s>7.1&&s<9.15,h=$('hud');h.classList.toggle('off',off);h.style.opacity=win(s,8.85,8.95,9.02,9.1)>.5?0:'';txt('hudt',HT[en()?'en':'ar'][+off]);
 const k=Math.round((s<7.1?s:s<9.15?7.1:s-2.05)*24*9),z=n=>String(n).padStart(2,'0');txt('tc',`${z(k/1440|0)}:${z((k/24|0)%60)}:${z(k%24)}`);
 if(!still){if(s>8.6&&reel.paused)reel.play().catch(()=>{});if(s<8.4&&!reel.paused)reel.pause()}
}
let seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(!seen)reel.pause()}).observe(stage);
const loop=()=>{requestAnimationFrame(loop);if(seen)draw()};
new ResizeObserver(()=>{size();draw()}).observe(stage);
addEventListener('langchange-page',()=>{place();burst.size(W,H,wide);draw()});
size();if(still){addEventListener('scroll',()=>requestAnimationFrame(draw),{passive:true});draw();if(document.fonts)document.fonts.ready.then(draw)}else loop();
// near the film the clip is fetched, not before
new IntersectionObserver((e,o)=>{if(read()>4||e[0].isIntersecting)addEventListener('scroll',function f(){if(read()>4){reel.preload='auto';removeEventListener('scroll',f)}},{passive:true})}).observe(film);
$('skip').onclick=()=>$('now').scrollIntoView({behavior:still?'auto':'instant'});
}
