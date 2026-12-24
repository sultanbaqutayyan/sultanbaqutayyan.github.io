// The opening of the homepage, drawn live in the page: the covers land, the ribbons sweep them away and gather into the logo, and the banner stays.
// It plays once per visit. A press on the logo plays it again.
const makeRibbon=cv=>{
const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)return null;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const VS=`#version 300 es
in vec2 p;in vec4 q;in float a;uniform vec2 R,D;out float v,s,phi,hw,al;void main(){v=q.x;s=q.y;phi=q.z;hw=q.w;al=a;vec2 c=(p+D)/R*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}`;
const FS=`#version 300 es
precision highp float;in float v,s,phi,hw,al;uniform vec3 C[7];uniform float mode;out vec4 o;
vec3 g(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,smoothstep(0.,1.,t*2.)):mix(b,c,smoothstep(0.,1.,t*2.-1.));}
void main(){
 if(mode>.5){float a=pow(max(0.,1.-abs(v)),1.5)*.20*min(1.,abs(hw)/16.)*al;o=vec4(vec3(.06,.09,.28)*a,a);return;}
 float bend=phi+v*.6;vec3 n=vec3(0,sin(bend),cos(bend));if(n.z<0.)n=-n;
 vec3 b=cos(phi)>0.?g(C[0],C[1],C[2],s):g(C[3],C[4],C[5],s);
 float l=clamp(dot(n,normalize(vec3(0,-.42,.9))),0.,1.);
 vec3 c=mix(C[6],b,smoothstep(.12,.78,l));c=mix(c,mix(b,vec3(1),.62),smoothstep(.93,1.,l)*.42);
 float px=(1.-abs(v))*abs(hw),e=smoothstep(2.,.5,px);c=mix(c,vec3(1),e*.55);
 o=vec4(c,1.)*al;
}`;
const sh=(t,x)=>{const k=gl.createShader(t);gl.shaderSource(k,x);gl.compileShader(k);if(!gl.getShaderParameter(k,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(k));return k};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
const U=n=>gl.getUniformLocation(P,n),uR=U('R'),uD=U('D'),uC=U('C'),uM=U('mode');gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
[['p',2,0],['q',4,8],['a',1,24]].forEach(([n,c,o])=>{const k=gl.getAttribLocation(P,n);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,c,gl.FLOAT,false,28,o)});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
// the four ribbons of the logo: front (3 stops), back (3 stops), depth of the fold
const COL={
 violet:['#6A35EE','#812CF0','#C06CF4','#5F2BDC','#812CF0','#F0789A','#5320C4'],
 cyan:['#20CBE1','#4FD3E6','#8DE6D0','#1590DC','#20CBE1','#7BE0DC','#0C7CC8'],
 blue:['#174CEB','#2F6BF5','#5BB4F8','#1238C4','#174CEB','#20CBE1','#1133BE'],
 peach:['#FFCBA4','#FF9D78','#F27C9C','#F27C9C','#FF9D78','#FFD2B0','#DE5F92']};
for(const k in COL)COL[k]=new Float32Array(COL[k].flatMap(hex));
const bump=(z,c,s)=>Math.exp(-((z-c)/s)*((z-c)/s));
// o offset, f crossing rate, p phase, w width, tw twist, q start angle, env width along the way (0..1)
const SRB=[
 {k:'violet',o:1.05,f:.95,p:2.6,w:1.0,tw:.9,q:.7,env:z=>.16+.84*bump(z,.70,.27)},
 {k:'peach',o:1.0,f:1.05,p:.2,w:.72,tw:1.2,q:.5,env:z=>.12+.88*bump(z,.11,.10)+.88*bump(z,.88,.14)},
 {k:'cyan',o:.85,f:.9,p:4.6,w:1.0,tw:.8,q:-.4,env:z=>.2+.8*bump(z,.46,.27)},
 {k:'blue',o:.9,f:.85,p:1.2,w:1.02,tw:.85,q:-.7,env:z=>.14+.86*bump(z,.27,.21)}];
// what looks in from the two edges of a wide screen
const ERB=[
 {k:'violet',o:.9,f:1.2,p:.6,w:1.0,tw:.9,q:.5,env:z=>.45+.55*bump(z,.7,.4)},
 {k:'peach',o:1.0,f:1.0,p:3.0,w:.95,tw:1.0,q:-.3,env:z=>.45+.55*bump(z,.3,.4)},
 {k:'cyan',o:.9,f:1.1,p:5.0,w:.8,tw:.8,q:-.6,env:z=>.4+.6*bump(z,.6,.3)}];
const FRB=[
 {k:'cyan',o:.8,f:1.0,p:1.4,w:.8,tw:.9,q:.4,env:z=>.6},
 {k:'peach',o:1.0,f:1.1,p:4.0,w:.95,tw:1.0,q:-.2,env:z=>.45+.55*bump(z,.5,.4)},
 {k:'violet',o:.8,f:.9,p:5.6,w:.6,tw:.9,q:.8,env:z=>.6}];
let W,H,unit,amp=1,tail=-9,B=[];
function spine(p){
 const q=[p[0],...p,p[p.length-1]],raw=[];
 for(let i=1;i<q.length-2;i++)for(let j=0;j<40;j++){const t=j/40,a=q[i-1],b=q[i],c=q[i+1],d=q[i+2];raw.push([0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t)))}
 for(let r=0;r<60;r++)for(let i=1;i<raw.length-1;i++){raw[i][0]=(raw[i-1][0]+2*raw[i][0]+raw[i+1][0])/4;raw[i][1]=(raw[i-1][1]+2*raw[i][1]+raw[i+1][1])/4}
 const cum=[0];for(let i=1;i<raw.length;i++)cum[i]=cum[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]);
 const L=cum[cum.length-1],N=Math.min(560,Math.round(L/4)),S=[];let j=0;
 for(let i=0;i<=N;i++){const d=L*i/N;while(j<cum.length-2&&cum[j+1]<d)j++;const f=(d-cum[j])/(cum[j+1]-cum[j]||1);S.push([raw[j][0]+(raw[j+1][0]-raw[j][0])*f,raw[j][1]+(raw[j+1][1]-raw[j][1])*f])}
 for(let i=0;i<=N;i++){const a=S[Math.max(0,i-2)],b=S[Math.min(N,i+2)],x=b[0]-a[0],y=b[1]-a[1],m=Math.hypot(x,y)||1;S[i][2]=-y/m;S[i][3]=x/m}
 const g=8;for(let i=0;i<=N;i++){const a=S[Math.max(0,i-g)],b=S[Math.min(N,i+g)],l=(Math.min(N,i+g)-Math.max(0,i-g))*L/N;S[i][4]=((b[2]-a[2])*S[i][3]-(b[3]-a[3])*S[i][2])/(l||1)}
 return {S,L,N};
}
const cl=x=>x<0?0:x>1?1:x, tri=x=>{x=x-Math.floor(x);return x>.5?2-2*x:2*x};
function strip(b,r,t,grow,wide){
 const {S,L,N,D}=b,un=unit*b.u,n=L/(un*11);let k=0;
 for(let i=0;i<=N;i++){const z=i/N,c=S[i],a=z*L/un,e=Math.sin(Math.PI/2*Math.min(cl(a/(b.in*3.2)),cl((L/un-a)/(b.out*2))))*cl((grow-z)*9)*cl((z-tail)*9);
  const ph=r.q+z*n*r.tw*2.0+t*.15*r.tw+Math.sin(z*n*1.3+t*.2+r.p)*.5,off=Math.sin(z*n*r.f*1.4+r.p+t*.1)*r.o*un*.62*(.35+.65*e),hw=r.w*un*r.env(z)*e*Math.cos(ph)*wide,s=tri(z*n*.3+r.p);
  for(const v of [-1,1]){let d=(off+v*hw)*amp;const q=d*c[4];if(q<-.62)d*=(.62+.3*(1-Math.exp((q+.62)/.3)))/-q;D[k++]=c[0]+c[2]*d;D[k++]=c[1]+c[3]*d;D[k++]=v;D[k++]=s;D[k++]=ph;D[k++]=hw;D[k++]=1}
 }
 gl.bufferData(gl.ARRAY_BUFFER,D,gl.DYNAMIC_DRAW);
}
return {S:SRB,E:ERB,
 build(w,h,u,paths){W=w;H=h;unit=u;const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(6e6/(W*H)),4096/H);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);gl.viewport(0,0,cv.width,cv.height);B=paths.map(b=>({...b,...spine(b.p)}));B.forEach(b=>b.D=new Float32Array((b.N+1)*14))},
 draw(t,grow,a=1,tl=-9){amp=a;tail=tl;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(uR,W,H);for(const b of B)for(const r of b.rb){const m=(b.N+1)*2;strip(b,r,t,grow,1.6);gl.uniform1f(uM,1);gl.uniform2f(uD,unit*.03,unit*.15);gl.drawArrays(gl.TRIANGLE_STRIP,0,m);strip(b,r,t,grow,1);gl.uniform1f(uM,0);gl.uniform2f(uD,0,0);gl.uniform3fv(uC,COL[r.k]);gl.drawArrays(gl.TRIANGLE_STRIP,0,m)}},
 clear(){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}};
};
{
const $=i=>document.getElementById(i),B=$('banner'),logo=$('logo'),wall=$('wall'),side=$('side'),pen=$('pen'),TOTAL=3.5;
const cl=x=>x<0?0:x>1?1:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=x=>1-Math.pow(1-cl(x),4);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,R=makeRibbon(side),Q=makeRibbon(pen);
let W=0,H=0,L=null,cols=0,t0=0,at=TOTAL,seen=true,last=0;
const tiles=[...wall.children];
function size(){const w=B.clientWidth,h=B.clientHeight;if(!w||(w===W&&h===H))return;W=w;H=h;cols=W<700?4:8;const b=logo.getBoundingClientRect(),o=B.getBoundingClientRect();L={x:b.left-o.left,y:b.top-o.top,s:b.width/480};
 tiles.forEach((e,i)=>{e.style.width=100/cols+.2+'%';e.style.left=i%cols*100/cols+'%'});
 const q=(X,Y)=>[L.x+X*L.s,L.y+Y*L.s],r=q(430,90),l=q(50,335),u=Math.max(20,H*.105);
 // at rest: one bundle comes in from the right edge, one leaves by the left edge, and the logo stands between them
 if(R)R.build(W,H,u,[{rb:R.S,u:1.15,in:.1,out:Math.min(3.2,(W-r[0])/u*.3),p:[[W*1.12,H*.62],[W*.985,H*.42],[W-(W-r[0])*.45,H*.3],[r[0]+6,r[1]]]},{rb:R.S,u:1.15,in:Math.min(2,l[0]/u*.2),out:.1,p:[[l[0]-6,l[1]],[l[0]*.55,H*.72],[W*.03,H*.55],[-W*.12,H*.7]]}]);
 // the pen: the same way as one stroke, through the letter
 if(Q)Q.build(W,H,62*L.s,[{rb:Q.S,u:.92,in:.1,out:.1,p:[[W*1.15,H*.5],[W*.98,H*.32],r,q(300,58),q(185,85),q(165,135),q(225,180),q(300,222),q(335,270),q(300,312),q(190,318),l,[W*.03,H*.6],[-W*.15,H*.72]]}])}
function draw(t){
 const n=tiles.length/cols;
 tiles.forEach((e,i)=>{const c=i%cols,w=i/cols|0,k=out((t-(w*.62+c*(cols>4?.085:.1)))/.42);e.style.transform=`translateY(${(1-k)*((c+w)%2?101:-101)}%)`;e.firstChild.style.transform=`scale(${1.28-.16*cl((t-w*.62)/1.8)})`});
 const g=cl((t-1.45)/.8),e=g<.5?2*g*g:1-2*(1-g)*(1-g),x=W*(1.3-e*1.6);
 wall.style.clipPath=`inset(0 ${Math.max(0,W-x)}px 0 0)`;wall.style.visibility=e<1?'visible':'hidden';$('wipe').style.transform=`translateX(${x}px)`;$('wipe').style.visibility=t<2.3?'visible':'hidden';
 const o=ss(2.75,3.1,t);logo.style.opacity=o;logo.style.transform=`scale(${1.07-.07*out((t-2.75)/.7)})`;
 if(Q){const p=1-ss(2.85,3.2,t);pen.style.opacity=p;if(t>1.7&&p>0)Q.draw(24+t*1.3,.02+ss(1.7,2.75,t)*1.12);else Q.clear()}
 if(R){const p=ss(2.75,3.2,t);side.style.opacity=p;if(p>0)R.draw(24+TOTAL*1.3+(performance.now()/1000%600)*.8,2)}
}
const loop=n=>{requestAnimationFrame(loop);if(!seen)return;if(at<TOTAL){at=Math.min(TOTAL,(n-t0)/1000);draw(Math.max(0,at))}else if(!still&&n-last>32){last=n;draw(TOTAL)}};
const play=()=>{t0=performance.now();at=0;B.classList.add('opening')};
window.__intro=t=>{at=TOTAL;seen=false;draw(t)};
const first=B.classList.contains('opening');size();
new ResizeObserver(()=>{size();if(at>=TOTAL)draw(TOTAL)}).observe(B);
new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe(B);
logo.onclick=()=>{if(!still)play()};
// the covers get a moment to arrive; on a slow line the opening does not wait for them
if(first){draw(0);Promise.race([Promise.all(tiles.map(e=>e.firstChild.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1300))]).then(play)}else draw(TOTAL);
try{sessionStorage.setItem('opening','1')}catch{}
if(still)draw(TOTAL);else requestAnimationFrame(loop);
}
