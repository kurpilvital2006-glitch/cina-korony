import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U}from'./shader.js?v=abbd4c39';import{png,bitmap,tiles,noiseTex,prog,grab,clamp,lerp,ss}from'./util.js?v=abbd4c39';import{Terrain,N,M}from'./terrain.js?v=abbd4c39';import{Water}from'./water.js?v=abbd4c39';import{sky,setTime,TOD}from'./sky.js?v=abbd4c39';import{Post}from'./post.js?v=abbd4c39';
const qs=new URLSearchParams(location.search);const mob=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<1100);
export const QL={low:{n:'low',dpr:1,lod:2,detail:.85,msaa:0,bloom:4,cloud:3,sh:1024,shr:1.15,near:62,tree:700,rock:30,house:[110,700,900],grass:{far:[2000,34,7,1,.90,.033,0]},tex:256,an:1},mid:{n:'mid',dpr:1.5,lod:2.7,detail:1.3,msaa:0,bloom:5,cloud:4,sh:1536,shr:1.45,near:120,tree:1300,rock:48,house:[200,1500,1600],grass:{near:[2300,15,8,1,.48,.019,0],far:[4600,54,7,1,1.0,.034,13],cards:[2400,42]},tex:512,an:2},high:{n:'high',dpr:1.8,lod:3.6,detail:2,msaa:4,bloom:6,cloud:6,sh:2048,shr:1.8,near:190,tree:2600,rock:64,house:[330,2800,2600],grass:{near:[9000,24,10,2,.46,.015,0],far:[12000,66,8,1,.95,.028,20],cards:[9000,56]},tex:512,an:8}};
const G=globalThis.G={T,U,mob};
export async function boot(ui){
 const cv=document.getElementById('c');let r;try{r=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false,alpha:false})}catch(e){ui.fail('webgl');return}
 if(!globalThis.DecompressionStream){ui.fail('webgl');return}
 let qn=ui.q||qs.get('q');try{qn??=localStorage.getItem('ck_q')}catch{}
 const dbg=r.getContext().getExtension('WEBGL_debug_renderer_info'),gpu=dbg?r.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL):'';if(!QL[qn])qn=mob?(/Adreno \(TM\) [3-5]\d\d|Mali-[T4]|Mali-G(3|5)\d|PowerVR/i.test(gpu)?'low':'mid'):/Intel|SwiftShader|Basic/i.test(gpu)&&!/Arc/i.test(gpu)?'mid':'high';
 const q=G.q={...QL[qn]};G.r=r;r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.LinearSRGBColorSpace;r.info.autoReset=false;r.debug.checkShaderErrors=qs.has('dbg');
 r.getContext().getExtension('EXT_color_buffer_float');r.getContext().getExtension('EXT_color_buffer_half_float');
 prog.tot=8.2e6;prog.cb=p=>ui.load(Math.min(.86,p*.86));
 const J=async u=>JSON.parse(await(await grab(u)).text());
 const[W,hp,cp,lp,zp,ga,gn,aa,an,lc,la]=await Promise.all([J('data/world.json'),png('data/height.png'),png('data/ctl.png'),png('data/light.png'),png('data/zone.png'),bitmap('data/ground_a.webp'),bitmap('data/ground_n.webp'),bitmap('data/arch_a.webp'),bitmap('data/arch_n.webp'),bitmap('data/leaf_c.webp'),bitmap('data/leaf_a.png')]);
 G.W=W;const H=new Float32Array(N*M),s=(W.hmax-W.hmin)/65535;for(let i=0;i<H.length;i++)H[i]=(hp.data[i*2]<<8|hp.data[i*2+1])*s+W.hmin;hp.data=null;await ui.step(.88);
 const TX=(d,w,h,f,ty,lin=true,mip=true)=>{const t=new T.DataTexture(d,w,h,f,ty);t.minFilter=lin?(mip?T.LinearMipmapLinearFilter:T.LinearFilter):T.NearestFilter;t.magFilter=lin?T.LinearFilter:T.NearestFilter;t.generateMipmaps=lin&&mip;t.anisotropy=lin?q.an:1;t.needsUpdate=true;return t};
 U.tHeight.value=TX(H,N,M,T.RedFormat,T.FloatType,false);
 const A=new Uint8Array(N*M*4),c=cp.data;for(let y=0;y<M;y++)for(let x=0;x<N;x++){const i=y*N+x,l=H[x?i-1:i],R=H[x<N-1?i+1:i],u=H[y?i-N:i],d=H[y<M-1?i+N:i],nx=(l-R)/12.5,nz=(u-d)/12.5,k=1/Math.sqrt(nx*nx+nz*nz+1);A[i*4]=nx*k*127.5+127.5;A[i*4+1]=nz*k*127.5+127.5;A[i*4+2]=c[i*3];A[i*4+3]=c[i*3+1]}
 U.tA.value=TX(A,N,M,T.RGBAFormat,T.UnsignedByteType);
 const n1=1024*768,B=new Uint8Array(n1*4),L=new Uint8Array(n1*4),z=zp.data,l=lp.data;for(let i=0;i<n1;i++){const x=i&1023,y=i>>10,j=(y*2*N+x*2)*3;B[i*4]=z[i*3];B[i*4+1]=z[i*3+1];B[i*4+2]=z[i*3+2];B[i*4+3]=c[j+2];L[i*4]=l[i*3];L[i*4+1]=l[i*3+1];L[i*4+2]=l[i*3+2];L[i*4+3]=0}
 {const F=new Float32Array(n1),w={lant:.55,lant_n:.6,well:0,hay:0,boat:0,wall_n:0,wall_e:0,wall_p:0,palis:0,corner_p:0,nest:0,stones:0,ruin:0,riders:0,torii:0,torii_b:0,barn:0,dock:.10,cog:.5,junk:.6,palace:2.4,castle_j:2.2,hall_n:1.2,inn_e:1.2,inn_n:1.2,church:1};const put=(X,Z,k,R)=>{const cx=(X+6400)/12.5-.5,cy=(Z+4800)/12.5-.5;for(let y=Math.floor(cy-R*2);y<=cy+R*2+1;y++)for(let x=Math.floor(cx-R*2);x<=cx+R*2+1;x++){if(x<0||y<0||x>1023||y>767)continue;F[y*1024+x]+=k*Math.exp(-((x-cx)**2+(y-cy)**2)/(R*R))}};for(const o of Object.values(W.inst))for(const[t,a]of Object.entries(o)){const k=w[t]??.42;if(k)for(let i=0;i<a.length;i+=6)put(a[i],a[i+2],k*(.5+((a[i]*7.3+a[i+2]*3.1)%1+1)%1),k>1?2.6:1.25)}const c=W.sites.find(s=>s.id=='castle');for(let k=0;k<10;k++){const a=k*.628;put(c.x+Math.cos(a)*70,c.z+Math.sin(a)*70,.8,2.6)}for(let i=0;i<n1;i++)L[i*4+3]=Math.min(255,F[i]*150)}
 U.tB.value=TX(B,1024,768,T.RGBAFormat,T.UnsignedByteType);U.tLight.value=TX(L,1024,768,T.RGBAFormat,T.UnsignedByteType);U.tNoise.value=noiseTex();await ui.step(.9);
 const tGA=tiles(ga,4,3,q.tex,false,q.an),tGN=tiles(gn,4,3,q.tex,false,q.an);await ui.step(.92);const tAA=tiles(aa,4,5,q.tex,false,q.an),tAN=tiles(an,4,5,q.tex,false,q.an);
 const sc=G.sc=new T.Scene();sc.matrixWorldAutoUpdate=true;const cam=G.cam=new T.PerspectiveCamera(58,1,1,60000);
 const D={H,ctl:c,zone:z};const ter=G.ter=new Terrain(D,tGA,tGN,W,q);sc.add(ter.mesh);G.water=new Water(W,U.tNoise.value,sc);G.sky=sky(sc,q);G.post=new Post(r,q);
 await ui.step(.94);
 const{Trees}=await import('./trees.js?v=abbd4c39');G.trees=new Trees(G,lc,la);await ui.step(.96);
 const{Rocks}=await import('./rocks.js?v=abbd4c39');new Rocks(G,tGA);const{Lotus}=await import('./lotus.js?v=abbd4c39');G.lotus=new Lotus(G);const{Town}=await import('./town.js?v=abbd4c39');G.town=new Town(G,tAA,tAN);await ui.step(.97);
 const{Shadows}=await import('./shadow.js?v=abbd4c39');G.shadow=new Shadows(G);
 const{Life}=await import('./life.js?v=abbd4c39');G.life=new Life(G);
 const{Fly}=await import('./fly.js?v=abbd4c39');G.fly=new Fly(G);
 setTime(TOD.t);
 let dpr=1;const size=()=>{const w=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,q.dpr)*(q.scale||1);r.setPixelRatio(1);const W2=Math.round(w*dpr),H2=Math.round(h*dpr);r.setSize(W2,H2,false);G.post.size(W2,H2);cam.aspect=w/h;G.fov=cam.fov=w<h?70:56;cam.updateProjectionMatrix();U.uRes.value.set(W2,H2)};G.size=size;addEventListener('resize',size);size();
 // автоекспозиція: яка частка видимої землі в тіні гір
 G.ae=0;const f2=new T.Vector3(),shade=()=>{const c=cam.position,s=U.uSun.value,e=Math.atan2(s.y,Math.hypot(s.x,s.z))/1.5708*1.6,k=s.x>0?1:2;cam.getWorldDirection(f2);const l=Math.hypot(f2.x,f2.z)||1,fx=f2.x/l,fz=f2.z/l,hi=clamp((c.y-Math.max(0,ter.h(c.x,c.z)))/120,.5,3);let a=0,w=0;for(const d of[35,95,190,340,600])for(const q of[-.34,0,.34]){const x=c.x+(fx*d-fz*q*d)*hi,z=c.z+(fz*d+fx*q*d)*hi,X=(x+6400)/12.5|0,Y=(z+4800)/12.5|0,m=1/(1+d/260);w+=m;if(X<0||Y<0||X>1023||Y>767||B[(Y*1024+X)*4]<118)continue;a+=m*(1-ss(-.02,.035,e-L[(Y*1024+X)*4+k]/255))}return a/w};
 G.frame=dt=>{r.info.reset();U.uTime.value+=dt;G.fly.update(dt);const alt=cam.position.y-Math.max(0,ter.h(cam.position.x,cam.position.z));cam.near=clamp(Math.min(alt*.02,G.fly.bird.visible?G.fly.dist*.5:4),.35,4);cam.updateProjectionMatrix();cam.updateMatrixWorld();U.uCam.value.copy(cam.position);
  ter.update(cam);G.trees.update(cam);G.town.update(cam);G.life.update(dt);G.lotus.update(cam);G.shadow.render(alt);
  const S=G.sky.material.uniforms;S.uInv.value.copy(cam.projectionMatrixInverse).premultiply(cam.matrixWorld);S.uMoon.value=U.isNight?1:0;
  G.ae+=(shade()-G.ae)*(G.fly.cut||G.hold?1:1-Math.exp(-dt*1.1));G.fly.cut=false;G.post.out.uniforms.ex.value=U.expo*(1+1.05*G.ae*(1-U.uNight.value));r.setRenderTarget(G.post.rt);r.clear();r.render(sc,cam);G.post.render(cam,U.isNight?.25:1)};
 G.setTime=setTime;G.TOD=TOD;
 G.view=(x,y,z,yaw,pitch)=>{G.fly.free(x,y,z,yaw,pitch)};
 G.site=id=>{const s=W.sites.find(s=>s.id==id);return id=='nest'?{...s,x:W.nest[0],z:W.nest[1],y:W.nest[2]}:id=='torii'?{...s,x:W.torii[0],z:W.torii[1],y:0}:id=='mill'?{...s,x:W.mill[0],z:W.mill[1]}:s};
 // прогрів шейдерів і текстур під заставкою
 {const F=G.fly,p0=F.pos.clone(),y=F.yaw,pt=F.pitch,v=U.uNight.value;for(const[x,yy,z,a]of[[-1240,70,-1520,2.4],[4500,30,-1330,1],[1330,60,250,.8]]){F.pos.set(x,yy,z);F.yaw=F.ty=a;F.snap=true;G.frame(.016);await ui.step(.985)}F.pos.copy(p0);F.yaw=F.ty=F.head=y;F.pitch=F.tp=pt;F.vel.set(0,0,0);F.snap=true;G.frame(.016)}
 await ui.step(1);
 // адаптивна роздільність: перші секунди підлаштовуємось швидко, далі обережно; на екранах 120+ Гц малюємо через кадр
 // якщо й найменша роздільність не рятує, скорочуємо дальність: спершу трава й далекі дерева, потім рельєф і тіні
 let eco=0;G.eco=k=>{eco=k;G.trees.bald=k>0;G.trees.im.uniforms.uD.value=G.trees.D=q.tree*[1,.6,.45][k];ter.mat.uniforms.uDet.value=q.detail*[1,.8,.6][k];ter.mat.uniforms.uLod.value=q.lod*[1,1,.72][k];q.shr=QL[q.n].shr*[1,.8,.6][k];q.house=QL[q.n].house.map(v=>v*[1,.8,.6][k])};
 let last=performance.now(),acc=0,n=0,slow=0,fast=0,win=0,top=1;const loop=t=>{requestAnimationFrame(loop);if(G.hold||t-last<9.5)return;const dt=Math.min(.1,(t-last)/1000);last=t;if(document.hidden){acc=n=0;return}if(!G.hold2)G.frame(dt);if(G.tick)G.tick(dt);if(G.hold2){acc=n=0;return}acc+=dt;n++;
  if(acc>(win<6?.8:1.6)){const f=n/acc,z=q.scale||1;G.fps=f;acc=n=0;win++;if(qs.has('fix'))return;if(f<27){slow++;fast=0}else{slow=Math.max(0,slow-1);fast=f>52?fast+1:0}
   if(slow>=3&&z<=.56&&eco<2){G.eco(eco+1);slow=0}else if(slow>=(win<6?1:2)&&z>.56){q.scale=Math.max(.56,z*(f<19?.74:.86));top=Math.min(top,z*.97);slow=0;size()}else if(fast>9&&z<top-.03){q.scale=Math.min(top,z*1.1);fast=0;size()}}};
 if(!qs.has('hold'))requestAnimationFrame(loop);return G}
