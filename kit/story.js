/* story.js: the visitor's finger plays the clip. One pinned stage, one canvas, the clip's own pictures, no libraries. The guide is kit/GUIDE.md.
   const story=Story({section,stage,canvas,packs:'s/',beats:[{n:18,len:.9}],paint(ctx,S){},tick(S){}}) */
(function(){'use strict';
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
window.Story=function(o){
 const {section,stage,canvas}=o,B=o.beats,N=B.length,ctx=canvas.getContext('2d',{alpha:false}),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,slide=o.slide??.34,ratio=o.ratio||640/1136,light=!!(navigator.connection&&navigator.connection.saveData);
 const start=[],first=[];let total=0,count=0;B.forEach((b,i)=>{start[i]=total;first[i]=count;total+=b.len;count+=b.n});
 const probe=document.createElement('i');probe.style.cssText='position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';document.body.appendChild(probe);
 const S={W:0,H:0,safe:0,unit:1,dpr:1,cur:0,X:0,dir:1,speed:0,now:0,dt:16,rest:0,rtl:true,calm,N,total,start,clamp,mix,ease,wide:false,pw:0,ph:0,gap:0};
 let top=0,last=0,lastY=-1,dirty=true,seen=true,ready=false,posters=null,downloads=0,jobs=0;
 /* pictures: each beat is one small file; the ones around the finger are opened, the far ones are closed again */
 const tag=o.v?'?v='+o.v:'';   // new packs get a new address, so nobody plays old pictures with a new page
 const store=B.map((b,i)=>({url:(o.packs||'s/')+(b.pack||'b'+String(i).padStart(2,'0'))+'.bin'+tag,state:b.blank?3:0,again:0,part:[]})),open=new Map,opening=new Set,held=new Map,room=matchMedia('(max-width:900px)').matches?18:46;
 const parts=buf=>{const v=new DataView(buf),n=v.getUint32(0,true),out=[];let at=4+4*n;for(let k=0;k<n;k++){const z=v.getUint32(4+4*k,true);out.push(new Blob([new Uint8Array(buf,at,z)],{type:'image/webp'}));at+=z}return out};
 const picture=b=>window.createImageBitmap?createImageBitmap(b).catch(()=>byTag(b)):byTag(b);
 const byTag=b=>new Promise((ok,no)=>{const m=new Image,u=URL.createObjectURL(b);m.onload=()=>{URL.revokeObjectURL(u);ok(m)};m.onerror=no;m.src=u});
 const get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()});
 get((o.packs||'s/')+'posters.bin'+tag).then(b=>Promise.all(parts(b).map(picture))).then(p=>{posters=p;dirty=true;if(!ready){ready=true;o.ready&&o.ready(S)}}).catch(()=>{});
 function feed(){const b=beatAt(S.cur);if(S.quiet||B[b].blank||downloads>(store[b].state?1:2)||light&&downloads)return;let best=-1,cost=99;for(let i=Math.max(0,b-1);i<Math.min(N,b+(light||S.cur<.05?2:4));i++){const s=store[i];if(s.state||s.again>S.now)continue;const c=i>=b?i-b:1.5;if(c<cost){cost=c;best=i}}
  if(best<0||calm&&best!==b)return;pull(best);feed()}
 async function pull(i){const s=store[i];s.state=1;downloads++;try{const r=await fetch(s.url);if(!r.ok)throw Error(r.status);
  if(!r.body||!r.body.getReader)s.part=parts(await r.arrayBuffer());
  else{const arriving=r.body.getReader();let buf=new Uint8Array(+r.headers.get('content-length')||2e6),have=0,size=null,at=0,k=0;
   for(;;){const{done,value}=await arriving.read();if(done)break;if(have+value.length>buf.length){const b=new Uint8Array(Math.max(buf.length*2,have+value.length));b.set(buf.subarray(0,have));buf=b}buf.set(value,have);have+=value.length;
    if(!size&&have>=4){const v=new DataView(buf.buffer),n=v.getUint32(0,true);if(have>=4+4*n){size=Array.from({length:n},(_,q)=>v.getUint32(4+4*q,true));at=4+4*n}}
    if(size)while(k<size.length&&at+size[k]<=have){s.part[k]=new Blob([buf.slice(at,at+size[k])],{type:'image/webp'});at+=size[k++];dirty=true}}
   if(!size||k<size.length)throw Error('short file')}
  s.state=2}catch(e){s.state=0;s.again=S.now+4000}downloads--;dirty=true;feed()}
 function need(i,k){if(k<0||k>=B[i].n||!store[i].part[k]||jobs>3)return;const g=first[i]+k;if(open.has(g)||opening.has(g))return;opening.add(g);jobs++;
  picture(store[i].part[k]).then(m=>{open.set(g,m);dirty=true;if(open.size>room){let far=null,d=-1;const c=S.G;open.forEach((_,q)=>{const e=S.now-(held.get(q)||-9e9)<700?0:Math.abs(q-c);if(e>d){d=e;far=q}});const m2=open.get(far);open.delete(far);m2.close&&m2.close()}}).catch(()=>{}).finally(()=>{opening.delete(g);jobs--})}
 S.want=(i,f)=>{const s=store[i];if(s.state===0&&s.again<S.now&&downloads<2)pull(i);const k=clamp(Math.floor(f??S.index(i)),0,B[i].n-1);for(const z of[k,k+1]){held.set(first[i]+z,S.now);need(i,z)}};
 const beatAt=c=>{let i=0;while(i<N-1&&c>=start[i+1])i++;return i};
 /* where a beat is: 0 at its start, 1 at its end; at(i,a,b) is the same for a slice of it */
 S.beat=()=>beatAt(S.cur);S.p=i=>clamp((S.cur-start[i])/B[i].len);S.at=(i,a,b)=>clamp((S.cur-start[i]-a*B[i].len)/((b-a)*B[i].len));
 S.index=i=>{const h=slide/2,b=B[i];let p=clamp((S.cur-start[i]+h)/(b.len+2*h));if(b.map)p=b.map(p);return p*(b.n-1)};
 S.go=(c,quick)=>{const y=top+clamp(c,0,total)*S.unit;if(quick){scrollTo({top:y,behavior:'instant'});S.cur=clamp(c,0,total);dirty=true}else scrollTo({top:y,behavior:calm?'instant':'smooth'})};
 S.touch=()=>{dirty=true};S.poster=(i,end)=>posters&&posters[2*i+(end?1:0)];S.top=()=>top;
 /* draws one beat's picture so that it fills x,y,w,h */
 function put(m,x,y,w,h){const mw=m.width||m.naturalWidth,mh=m.height||m.naturalHeight,s=Math.max(w/mw,h/mh),sw=w/s,sh=h/s;ctx.drawImage(m,(mw-sw)/2,(mh-sh)*(S.focus??.5),sw,sh,x,y,w,h)}
 S.pic=(i,x,y,w,h,f)=>{const b=B[i];f=f??S.index(i);let k=Math.floor(f),t=f-k;if(k>=b.n-1){k=b.n-1;t=0}if(b.cuts&&b.cuts.includes(k+1))t=0;t=ease(.2,.8,t);const r=S.rest*S.rest*(3-2*S.rest),q=Math.round(t);t=mix(t,q,r);
  const A=open.get(first[i]+k),C=t>.02?open.get(first[i]+k+1):null;if(A&&(!C||t<.98))put(A,x,y,w,h);if(C){ctx.globalAlpha=A?t:1;put(C,x,y,w,h);ctx.globalAlpha=1}if(A||C)return true;
  for(let d=1;d<9;d++)for(const z of[k-d,k+d]){if(z<0||z>=b.n)continue;const m=open.get(first[i]+z);if(m){put(m,x,y,w,h);return true}}
  if(posters&&posters[2*i]){const e=b.n>1?f/(b.n-1):0;put(posters[2*i],x,y,w,h);if(e>.02){ctx.globalAlpha=e;put(posters[2*i+1],x,y,w,h);ctx.globalAlpha=1}return true}return false};
 /* where a point of the picture (u,v from 0 to 1) stands on the screen */
 S.spot=(i,u,v)=>{const mh=1000,mw=mh*ratio,s=Math.max(S.pw/mw,S.ph/mh);return[S.x(i)+S.pw/2+(u-.5)*mw*s,S.H/2+(v-(S.focus??.5))*mh*s+((S.focus??.5)-.5)*S.ph,s*mw]};
 /* the pictures stand in one long row, like a street; the row moves on as the story does */
 S.x=i=>S.W/2-S.pw/2+(S.rtl?-1:1)*(i-S.X)*(S.pw+S.gap);
 S.row=over=>{for(let i=Math.max(0,Math.floor(S.X)-3);i<Math.min(N,S.X+4);i++){if(B[i].blank)continue;const x=S.x(i);if(x>S.W||x+S.pw<0)continue;const y=(S.H-S.ph)/2;S.pic(i,x,y,S.pw,S.ph);over&&over(i,x,y,S.pw,S.ph,clamp(Math.abs(i-S.X)))}};
 function measure(){const c=S.cur,W=stage.clientWidth,H=stage.clientHeight;if(!W||!H)return;const moved=S.W&&(W!==S.W||Math.abs(H-S.H)>1);S.W=W;S.H=H;S.safe=probe.offsetHeight||H;S.unit=Math.min(S.safe,W/H>.7?640:780)*(o.pace||1);S.dpr=Math.min(devicePixelRatio||1,2,2600/W);
  const w=Math.round(W*S.dpr),h=Math.round(H*S.dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  S.wide=W/H>.70;S.ph=H;S.pw=S.wide?Math.round(H*ratio):W;S.gap=S.wide?Math.max(6,Math.round(W*.006)):12;S.side=Math.max(0,(W-S.pw)/2);
  section.style.height=Math.ceil(total*S.unit+H)+'px';top=section.getBoundingClientRect().top+scrollY;dirty=true;o.size&&o.size(S);if(moved&&c>0&&c<total)S.go(c,true)}
 function loop(t){requestAnimationFrame(loop);if(!S.W||!seen){last=t;return}S.now=t;S.dt=Math.min(50,t-last||16);last=t;const y=scrollY,goal=clamp((y-top)/S.unit,0,total),was=S.cur;
  if(calm)S.cur=goal;else{S.cur+=(goal-S.cur)*(1-Math.exp(-S.dt/(o.lag||95)));if(Math.abs(goal-S.cur)<.0005)S.cur=goal}
  const v=(S.cur-was)/S.dt*1000;S.speed=mix(S.speed,v,.3);if(Math.abs(v)>.002)S.dir=v>0?1:-1;const r=S.rest;S.rest=clamp(S.rest+(Math.abs(S.speed)<.05?S.dt/260:-S.dt/110));
  if(!(dirty||S.cur!==was||S.rest!==r||y!==lastY||o.live&&o.live(S)))return;lastY=y;dirty=false;
  let X=0;for(let i=0;i<N-1;i++)X+=B[i+1].hard?(S.cur>=start[i+1]?1:0):calm?(S.cur>=start[i+1]?1:0):ease(start[i+1]-slide/2,start[i+1]+slide/2,S.cur);S.X=X;
  const b=beatAt(S.cur),near=S.cur-start[b]<slide&&b>0?b-1:b+1<N&&start[b+1]-S.cur<slide*1.6?b+1:-1,f=Math.floor(S.index(b));S.G=first[b]+f;feed();
  need(b,f);need(b,f+1);if(near>=0){const g=Math.floor(S.index(near));need(near,g);need(near,g+1)}for(let d=1;d<(calm?1:7);d++){need(b,S.dir>0?f+1+d:f-d);if(d<3)need(b,S.dir>0?f-d:f+1+d)}if(S.wide){if(b+1<N)need(b+1,0);if(b)need(b-1,B[b-1].n-1)}else if(b+1<N&&f>B[b].n-6)need(b+1,0);
  ctx.setTransform(S.dpr,0,0,S.dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';o.paint(ctx,S);o.tick&&o.tick(S)}
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;dirty=true},{rootMargin:'120px'}).observe(stage);
 S.measure=measure;measure();let w=0;addEventListener('resize',()=>{clearTimeout(w);w=setTimeout(measure,80)});document.fonts&&document.fonts.ready.then(measure);
 S.state=()=>({packs:store.map(s=>s.state),open:open.size,jobs,posters:!!posters});
 S.cur=clamp((scrollY-top)/S.unit,0,total);requestAnimationFrame(loop);return S};
})();
