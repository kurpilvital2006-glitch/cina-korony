import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U}from'./shader.js?v=abbd4c39';import{raven}from'./raven.js?v=abbd4c39';import{clamp,lerp,ss}from'./util.js?v=abbd4c39';import{PLACES}from'./places.js?v=abbd4c39';
const SP=[16,52,165],TAU=Math.PI*2;
const fwdOf=(y,p,o)=>o.set(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));
const dA=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export class Fly{
 constructor(G){this.G=G;this.pos=new T.Vector3(-1990,158,-1020);this.vel=new T.Vector3();this.yaw=-.97;this.pitch=-.09;this.ty=this.yaw;this.tp=this.pitch;this.mode='raven';this.sp=1;this.mx=this.my=this.up=0;this.boost=0;this.keys=new Set();this.head=this.yaw;this.bank=0;this.climb=0;this.ph=0;this.fl=1;this.f=new T.Vector3();this.t1=new T.Vector3();this.t2=new T.Vector3();this.q=new T.Vector3();this.dist=4;this.fade=1;this.fadeT=1;this.speed=0;
  this.rv=raven();const b=this.bird=this.rv.mesh;b.scale.setScalar(1.25);G.sc.add(b);G.shadow.sc.add(this.rv.shade)}
 free(x,y,z,yaw,p){this.mode='free';this.stop();this.pos.set(x,y,z);this.yaw=this.ty=yaw;this.pitch=this.tp=p;this.vel.set(0,0,0);this.cut=true;this.apply(0)}
 look(dx,dy){this.ty-=dx;this.tp=clamp(this.tp-dy,-1.45,1.35)}
 gnd(x,z){let h=Math.max(0,this.G.ter.h(x,z));for(const l of this.G.W.lakes)if(h<l.y&&((x-l.x)/l.r/1.15)**2+((z-l.z)/l.rz/1.15)**2<1)h=l.y;return h}
 // показати місце: точка огляду з чистою лінією зору
 view(p,o={}){const G=this.G;let{x,z}=p,y=p.y??this.gnd(x,z);const d=o.d??320,a=(o.a??35)/57.3,h=o.h??d*.36,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;const tg=new T.Vector3(x,y+(o.t??12),z),P=new T.Vector3(X,Math.max(y+h,this.gnd(X,Z)+14),Z);for(let k=0;k<30;k++){let ok=true;for(let i=1;i<20;i++){const u=i/20,q=this.t1.lerpVectors(P,tg,u);if(u<.9&&q.y<this.gnd(q.x,q.z)+5){ok=false;break}}if(ok)break;P.y+=12}
  const dx=tg.x-P.x,dy=tg.y-P.y,dz=tg.z-P.z;return{P,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))}}
 go(p,o){const v=this.view(p,o);this.stop();this.jump=()=>{this.pos.copy(v.P);this.yaw=this.ty=this.head=v.yaw;this.pitch=this.tp=v.pitch;this.vel.set(0,0,0);this.snap=this.cut=true;o.at?.()};this.fadeT=0}
 stop(){if(this.tour){this.tour=null;this.ty=this.yaw;this.tp=this.pitch;this.ontour?.(false)}}
 startTour(){const G=this.G,C=PLACES.filter(p=>p.tour).sort((a,b)=>a.tour-b.tour).map(p=>{const s=G.site(p.id);return{id:p.id,x:s.x,y:s.y,z:s.z,R:p.v.r??p.v.d*.85,H:p.v.r?p.v.h*.8:p.v.h??p.v.d*.34,t:p.v.t??14}});
  const pts=[],mk=[],R=G.W.tour||{},nr=(q,c)=>{for(let i=0;i<q.length;i+=2)if(Math.hypot(q[i]-c.x,q[i+1]-c.z)>c.R*1.15)return[q[i],q[i+1]];return null},rev=q=>{const r=[];for(let i=q.length-2;i>=0;i-=2)r.push(q[i],q[i+1]);return r},add=(x,y,z,m)=>{pts.push(new T.Vector3(x,y,z));mk.push(m)};
  // починаємо з найближчого місця, далі за маршрутом world.json (tools/tour.py)
  let k0=0,bd=1e9;C.forEach((c,i)=>{const d=Math.hypot(c.x-this.pos.x,c.z-this.pos.z);if(d<bd){bd=d;k0=i}});const S=C.slice(k0).concat(C.slice(0,k0));add(this.pos.x,this.pos.y,this.pos.z,-1);let from=[this.pos.x,this.pos.z];
  S.forEach((c,i)=>{const n=S[(i+1)%S.length],go=R[c.id+'>'+n.id]||[c.x,c.z,n.x,n.z],to=nr(go,c)||[n.x,n.z];const a0=Math.atan2(from[0]-c.x,from[1]-c.z),ao=Math.atan2(to[0]-c.x,to[1]-c.z);let sw=dA(a0,ao);if(Math.abs(sw)<1.2)sw=(sw<0?-1:1)*(TAU-Math.abs(sw))*.62;
   if(!i){const L=bd-c.R,m=Math.floor(L/330);for(let j=1;j<=m;j++){const u=j/(m+1);add(lerp(from[0],c.x+Math.sin(a0)*c.R,u),60,lerp(from[1],c.z+Math.cos(a0)*c.R,u),-1)}}
   const q=Math.max(3,Math.round(Math.abs(sw)/.5));for(let j=0;j<=q;j++){const a=a0+sw*j/q;add(c.x+Math.sin(a)*c.R,c.y+c.H,c.z+Math.cos(a)*c.R,i)}
   if(i<S.length-1){for(let j=0;j<go.length;j+=2){const x=go[j],z=go[j+1];if(Math.hypot(x-c.x,z-c.z)>c.R*1.35&&Math.hypot(x-n.x,z-n.z)>n.R*1.35)add(x,60,z,-1)}from=nr(rev(go),n)||[c.x,c.z]}});
  const cu=new T.CatmullRomCurve3(pts,false,'centripetal');cu.arcLengthDivisions=pts.length*12;const L=cu.getLength(),n=Math.ceil(L/25);
  // профіль висоти: запас над землею, пологі підйоми і спуски
  let Y=new Float32Array(n+1);const F=new Float32Array(n+1),q=this.t1;for(let i=0;i<=n;i++){const k=cu.getUtoTmapping(i/n);cu.getPoint(k,q);const o=mk[Math.min(mk.length-1,Math.round(k*(mk.length-1)))]>=0;let g=this.gnd(q.x,q.z);for(let a=0;a<8;a++)g=Math.max(g,this.gnd(q.x+Math.cos(a*.785)*42,q.z+Math.sin(a*.785)*42));F[i]=g+(o?18:26);Y[i]=Math.max(q.y,g+(o?22:58))}
  const cap=k=>{for(let i=1;i<=n;i++)Y[i]=Math.max(Y[i],Y[i-1]-k);for(let i=n-1;i>=0;i--)Y[i]=Math.max(Y[i],Y[i+1]-k)},blur=w=>{const Z=new Float32Array(n+1);for(let i=0;i<=n;i++){let s=0,c=0;for(let j=Math.max(0,i-w);j<=Math.min(n,i+w);j++){s+=Y[j];c++}Z[i]=s/c}Y=Z};
  cap(7.5);blur(5);blur(5);for(let i=0;i<=n;i++)Y[i]=Math.max(Y[i],F[i]);cap(9);blur(2);
  this.tour={cu,L,Y,n:pts.length,u:0,S,mk,v:0,in:0};this.ontour?.(true)}
 tourStep(dt){const t=this.tour,cu=t.cu;const k=cu.getUtoTmapping(clamp(t.u/t.L,0,1));const i=t.mk[Math.min(t.n-1,Math.round(k*(t.n-1)))],c=i>=0?t.S[i]:null;t.v=lerp(t.v,c?34:92,1-Math.exp(-dt*.5));t.u+=t.v*dt;if(t.u>=t.L-2){this.stop();this.startTour();return}
  const p=cu.getPoint(cu.getUtoTmapping(t.u/t.L),this.t1),w=t.u/t.L*(t.Y.length-1),j=Math.min(w|0,t.Y.length-2);p.y=lerp(t.Y[j],t.Y[j+1],w-j);t.in=Math.min(1,t.in+dt/2);this.pos.lerp(p,t.in>=1?1-Math.exp(-dt*3):1-Math.exp(-dt*1.6));
  let T2;if(c)T2=this.t2.set(c.x,c.y+c.t,c.z);else{T2=cu.getPoint(cu.getUtoTmapping(Math.min(1,(t.u+260)/t.L)),this.t2);T2.y-=34;for(const s of t.S){const d=Math.hypot(s.x-this.pos.x,s.z-this.pos.z);if(d<s.R*2.6){T2.lerp(this.q.set(s.x,s.y+s.t,s.z),ss(s.R*2.6,s.R*1.2,d));break}}}
  const d=this.q.copy(T2).sub(this.pos),y=Math.atan2(-d.x,-d.z),pi=clamp(Math.atan2(d.y,Math.hypot(d.x,d.z)),-1.1,.5),e=1-Math.exp(-dt*1.1);this.yaw+=dA(this.yaw,y)*e;this.pitch+=(pi-this.pitch)*e;this.speed=t.v;this.bank=0}
 update(dt){const G=this.G,K=this.keys;
  if(this.fade!=this.fadeT){this.fade=clamp(this.fade+Math.sign(this.fadeT-this.fade)*dt*3.2,0,1);if(this.fade<=0&&this.jump){this.jump();this.jump=null;this.fadeT=1}}G.post.out.uniforms.fade.value=this.fade;
  let mx=this.mx,my=this.my,up=this.up;if(K.has('KeyW')||K.has('ArrowUp'))my=1;if(K.has('KeyS')||K.has('ArrowDown'))my=-1;if(K.has('KeyA')||K.has('ArrowLeft'))mx=-1;if(K.has('KeyD')||K.has('ArrowRight'))mx=1;if(K.has('Space')||K.has('KeyE'))up=1;if(K.has('KeyC')||K.has('KeyQ'))up=-1;
  if(this.tour&&(mx||my||up))this.stop();
  if(this.tour){this.tourStep(dt);this.apply(dt);return}
  const e=1-Math.exp(-dt*14);this.yaw+=(this.ty-this.yaw)*e;this.pitch+=(this.tp-this.pitch)*e;
  const g=this.gnd(this.pos.x,this.pos.z),agl=this.pos.y-g;const S=SP[this.sp]*(1+clamp(agl,0,900)/420)*(this.boost||K.has('ShiftLeft')||K.has('ShiftRight')?2.6:1);const f=fwdOf(this.yaw,this.pitch,this.f);
  const w=this.t1.set(f.x*my+Math.cos(this.yaw)*mx*.8,f.y*my+up*.62,f.z*my-Math.sin(this.yaw)*mx*.8).multiplyScalar(S);this.vel.lerp(w,1-Math.exp(-dt*(w.lengthSq()>1?2.4:3.2)));const v=this.speed=this.vel.length();
  // підкроки, щоб не проскочити стіну
  const st=Math.min(12,Math.max(1,Math.ceil(v*dt/2.2)));const r=this.mode=='raven'?1.1:1.6;for(let i=0;i<st;i++){this.pos.addScaledVector(this.vel,dt/st);G.town.push(this.pos,r)}
  const m=this.gnd(this.pos.x,this.pos.z)+(this.mode=='raven'?1.25:1.7);if(this.pos.y<m){this.pos.y=m;if(this.vel.y<0)this.vel.y*=.5}
  this.pos.x=clamp(this.pos.x,-8200,8200);this.pos.z=clamp(this.pos.z,-6600,6600);this.pos.y=Math.min(this.pos.y,2600);this.apply(dt)}
 apply(dt){const G=this.G,cam=G.cam,b=this.bird,rv=this.mode=='raven'&&!this.tour;b.visible=this.rv.shade.visible=rv;const f=fwdOf(this.yaw,this.pitch,this.f);const sf=clamp(this.speed/170);
  cam.fov=G.fov+sf*9;cam.rotation.set(this.pitch,this.yaw,this.bank*(rv?.10:0),'YXZ');
  if(!rv){cam.position.copy(this.pos);cam.updateProjectionMatrix();return}
  const v=this.vel,hs=Math.hypot(v.x,v.z);let hd=this.head;if(hs>1.5)hd=Math.atan2(-v.x,-v.z);else hd=this.yaw;const dh=dA(this.head,hd);const k=1-Math.exp(-dt*4);this.head+=dh*k;const tb=clamp(dh*1.1+dA(this.yaw,this.ty)*2.4,-1,1);this.bank+=(tb-this.bank)*(1-Math.exp(-dt*3.2));const cl=hs>1?clamp(Math.atan2(v.y,hs),-.9,.8):0;this.climb+=(cl-this.climb)*k;
  // махи: на місці та вгору — часті, у швидкому польоті — ширяння
  const want=clamp(1.1-this.speed/40+Math.max(0,v.y)/14,.0,1);const gust=Math.max(0,Math.sin(U.uTime.value*.42)-.55)*1.6;this.fl+=((this.speed<3?.85:Math.max(want,gust))-this.fl)*(1-Math.exp(-dt*2));this.ph+=dt*lerp(5,15,this.fl);const F=this.rv.F,s=Math.sin(this.ph);F.set(lerp(.16,s*.78+.12,ss(.05,.45,this.fl)),lerp(-.10,Math.sin(this.ph-1.0)*.55-.10,ss(.05,.45,this.fl)),clamp(this.speed/90,0,1));this.rv.G.set(-this.bank*.55,-clamp(dA(this.head,this.yaw),-.8,.8)*.7,0);
  b.position.copy(this.pos);b.position.y+=ss(.05,.45,this.fl)*-s*.05;b.rotation.set(this.climb+ (this.speed<3?.22:0),this.head,this.bank*.75);
  const hk=1+clamp((this.pos.y-this.gnd(this.pos.x,this.pos.z)-50)/150)*1.4;b.scale.setScalar(1.25*hk);b.updateMatrix();this.rv.shade.matrix.copy(b.matrix);this.rv.shade.matrixWorldNeedsUpdate=true;const D=(3.5+sf*3.2)*hk;const tg=this.t1.copy(this.pos);tg.y+=.72*hk;let d=D;const c=this.q;for(let i=0;i<7;i++){c.copy(tg).addScaledVector(f,-d);const y0=c.y;let bad=c.y<this.gnd(c.x,c.z)+.45;if(!bad){this.t2.copy(c);bad=G.town.push(this.t2,.35)}if(!bad)break;d*=.72}
  this.dist=this.snap?d:lerp(this.dist,d,1-Math.exp(-dt*(d<this.dist?16:3)));this.snap=false;c.copy(tg).addScaledVector(f,-this.dist);c.y=Math.max(c.y,this.gnd(c.x,c.z)+.4);cam.position.copy(c);cam.updateProjectionMatrix()}
}
