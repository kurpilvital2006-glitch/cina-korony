import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U,COMMON,SHADOW,LIGHT,mat}from'./shader.js?v=abbd4c39';import{clamp,lerp}from'./util.js?v=abbd4c39';
export const N=2048,M=1536,C=6.25,GG='1.75'; // GG: яскравість землі відносно дерев і будинків
export class Terrain{
 constructor(D,ga,gn,W,q){this.H=D.H;this.ctl=D.ctl;this.zone=D.zone;this.W=W;
  const g=32,pos=[],ix=[];for(let y=0;y<=g;y++)for(let x=0;x<=g;x++)pos.push(x/g,0,y/g);
  for(let y=0;y<g;y++)for(let x=0;x<g;x++){const i=y*(g+1)+x;(x+y)&1?ix.push(i,i+g+1,i+1,i+1,i+g+1,i+g+2):ix.push(i,i+g+1,i+g+2,i,i+g+2,i+1)}
  // спідниця проти щілин
  const edge=(f)=>{for(let k=0;k<g;k++){const[a,b]=[f(k),f(k+1)],n=pos.length/3;pos.push(pos[a*3],-1,pos[a*3+2],pos[b*3],-1,pos[b*3+2]);ix.push(a,b,n,b,n+1,n,a,n,b,b,n,n+1)}};
  edge(k=>k);edge(k=>g*(g+1)+k);edge(k=>k*(g+1));edge(k=>k*(g+1)+g);
  const G=new T.InstancedBufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setIndex(ix);
  this.max=1500;this.inst=new T.InstancedBufferAttribute(new Float32Array(this.max*4),4).setUsage(T.DynamicDrawUsage);G.setAttribute('iP',this.inst);this.G=G;
  // квадродерево мін/макс висот
  this.lv=[];const leaf=100,cells=leaf/C;let w=Math.ceil(12800/leaf),h=Math.ceil(9600/leaf),a=new Float32Array(w*h*2);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let mn=1e9,mx=-1e9;for(let v=0;v<=cells;v+=1)for(let u=0;u<=cells;u+=1){const e=this.H[Math.min(M-1,y*cells+v|0)*N+Math.min(N-1,x*cells+u|0)];if(e<mn)mn=e;if(e>mx)mx=e}a[(y*w+x)*2]=mn;a[(y*w+x)*2+1]=mx}
  this.lv.push({w,h,a,s:leaf});for(let k=0;k<5;k++){const p=this.lv[k],W2=Math.ceil(p.w/2),H2=Math.ceil(p.h/2),b=new Float32Array(W2*H2*2);for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){let mn=1e9,mx=-1e9;for(let v=0;v<2;v++)for(let u=0;u<2;u++){const X=x*2+u,Y=y*2+v;if(X<p.w&&Y<p.h){mn=Math.min(mn,p.a[(Y*p.w+X)*2]);mx=Math.max(mx,p.a[(Y*p.w+X)*2+1])}}b[(y*W2+x)*2]=mn;b[(y*W2+x)*2+1]=mx}this.lv.push({w:W2,h:H2,a:b,s:p.s*2})}
  const or=W.sites.find(s=>s.id=='orchid');
  this.mat=mat({uniforms:{tGA:{value:ga},tGN:{value:gn},uMean:{value:ga.mean},tHeight:U.tHeight,uLod:{value:q.lod},uOrch:{value:new T.Vector3(or.x,or.z,330)},uDet:{value:q.detail}},
   vertexShader:COMMON+/*glsl*/`
   uniform sampler2D tHeight;uniform float uLod;in vec4 iP;out vec3 vP;
   float hAt(vec2 p){vec2 q=(p+vec2(6400.,4800.))/6.25-.5;q=clamp(q,vec2(0.),vec2(2046.99,1534.99));ivec2 i=ivec2(q);vec2 f=q-vec2(i);
    float a=texelFetch(tHeight,i,0).r,b=texelFetch(tHeight,i+ivec2(1,0),0).r,c=texelFetch(tHeight,i+ivec2(0,1),0).r,d=texelFetch(tHeight,i+ivec2(1,1),0).r;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
   void main(){float s=iP.z;vec2 g=position.xz;vec2 p=iP.xy+g*s;float R=s*uLod;float d=distance(vec3(p.x,iP.w,p.y),uCam);
    float k=smoothstep(R*1.45,R*1.92,d);vec2 od=fract(g*16.)*2.*(1./32.);p-=od*s*k;
    float h=hAt(p);if(position.y<0.)h-=s*.13+2.;vP=vec3(p.x,h,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
   fragmentShader:COMMON+SHADOW+LIGHT+/*glsl*/`
   uniform sampler2DArray tGA,tGN;uniform vec3 uMean[12];uniform vec3 uOrch;uniform float uDet,uShR;in vec3 vP;out vec4 o;
   const float GG=${GG};vec3 aA,aN;float aW;vec2 gx,gy;float nearK;
   void L(int l,float w,vec2 uv,float sc,vec3 tint){if(w<.012)return;vec3 a=uMean[l];vec3 n=vec3(.5,.5,0.);if(nearK>.01){vec2 q=uv*sc;vec3 t=textureGrad(tGA,vec3(q,float(l)),gx*sc,gy*sc).rgb;a=mix(a,t*t,nearK);n=mix(n,textureGrad(tGN,vec3(q,float(l)),gx*sc,gy*sc).rgb,nearK);}aA+=a*tint*w;aN+=(n-.5)*w;aW+=w;}
   void LM(int l,float w,vec2 uv,float sc,vec3 c){if(w<.012)return;vec3 a=uMean[l],n=vec3(.5,.5,0.);float m=dot(a,vec3(.3,.6,.1));if(nearK>.01){vec3 q=vec3(uv*sc,float(l)),t=textureGrad(tGA,q,gx*sc,gy*sc).rgb;a=mix(a,t*t,nearK);n=mix(n,textureGrad(tGN,q,gx*sc,gy*sc).rgb,nearK);}float k=dot(a,vec3(.3,.6,.1))/m;aA+=mix(vec3(.045,.070,.020),c*.72,smoothstep(.45,1.25,k))*(.50+.50*k)*w;aN+=(n-.5)*w;aW+=w;}
   // скеля: колір у спільну суму, а рельєф повертаємо окремо, бо він лежить у площині стіни
   vec2 LR(float w,vec2 uv,float sc,vec3 tint,float k){if(w<.012)return vec2(0.);vec3 a=uMean[4],q=vec3(uv*sc,4.);vec2 n=vec2(0.);if(k>.01){vec3 t=textureGrad(tGA,q,gx*sc,gy*sc).rgb;a=mix(a,t*t,k);n=(textureGrad(tGN,q,gx*sc,gy*sc).rg-.5)*k;}aA+=a*tint*w;aW+=w;return n*w;}
   // малюнок скелі вздовж стіни: колони, дрібні тріщини, пласти. hz — горизонталь стіни
   vec3 strata(float hz,vec2 dh,vec2 dy,float wp){float h=vP.y;vec2 q=vec2(dh.x,dy.x),r=vec2(dh.y,dy.y);
    return vec3(textureGrad(tNoise,vec2(hz/64.,h/520.),q/vec2(64.,520.),r/vec2(64.,520.)).g,textureGrad(tNoise,vec2(hz/17.,h/170.),q/vec2(17.,170.),r/vec2(17.,170.)).r,textureGrad(tNoise,vec2((h+wp)/70.,hz/900.),q.yx/vec2(45.,900.),r.yx/vec2(45.,900.)).b);}
   void main(){vec2 uv=wuv(vP.xz);vec3 dx=dFdx(vP),dy=dFdy(vP);vec4 A=texture(tA,uv),B=texture(tB,uv);vec4 lt4=texture(tLight,uv);vec3 lt=lt4.rgb;float lt2=lt4.a;vec3 V=uCam-vP;float dist=length(V);V/=dist;
    vec3 N;N.xz=A.xy*2.-1.;N.y=sqrt(max(1.-dot(N.xz,N.xz),.02));
    vec4 n1=texture(tNoise,vP.xz/610.),n2=texture(tNoise,vP.xz/93.),n3=texture(tNoise,vP.xz/21.);
    float slope=1.-N.y,h=vP.y;float forest=A.z,road=A.w,field=B.w,coast=(B.x-.502)*425.,reg=B.y,wet=B.z;float nan=smoothstep(.25,.4,reg)*smoothstep(.75,.6,reg),hin=smoothstep(.75,.9,reg),est=1.-smoothstep(.1,.3,reg);
    nearK=1.-smoothstep(500.*uDet,1500.*uDet,dist);gx=dx.xz;gy=dy.xz;
    float nn=n2.r*.5+n3.g*.5;
    float rock=smoothstep(.17,.30,slope+(nn-.5)*.12);float snowL=mix(mix(430.,300.,smoothstep(-1500.,-3600.,vP.z)*est),470.,max(nan,hin*.6));
    float snow=smoothstep(snowL-50.,snowL+70.,h+(n2.g-.5)*150.)*smoothstep(.52,.26,slope+(n3.r-.5)*.14);
    float alp=smoothstep(snowL-260.,snowL-60.,h+(n2.b-.5)*90.);
    float sand=smoothstep(5.2,1.6,h+(nn-.5)*2.2)*smoothstep(130.,20.,coast)*(1.-rock);sand=max(sand,step(h,.3));
    float grav=max(alp*.75*(1.-rock),smoothstep(.09,.17,slope+(n3.b-.5)*.1)*(1.-rock)*.65);grav=max(grav,wet*wet*smoothstep(.62,.9,wet+(nn-.5)*.3)*.75);
    float cob=smoothstep(.52,.78,road+(n3.g-.5)*.12),dirt=smoothstep(.12,.36,road+(nn-.5)*.16)*(1.-cob);
    float w=1.;aA=vec3(0.);aN=vec3(0.);aW=0.;
    float wCob=cob;w-=wCob;float wSnow=snow*w;w-=wSnow;float wDirt=dirt*w;w-=wDirt;float wRock=rock*w;w-=wRock;float wSand=sand*w;w-=wSand;float wGrav=grav*w;w-=wGrav;
    float wField=smoothstep(.35,.55,field+(n3.r-.5)*.12)*w;float wF=smoothstep(.18,.6,forest+(nn-.5)*.35)*(w-wField);
    vec2 P=vP.xz;vec3 rN=vec3(0.);
    L(8,wCob,P,.22,mix(vec3(.50,.50,.52),vec3(.60,.555,.49),nan)*(.8+.4*n2.b));L(6,wSnow,P,.06,vec3(1.));L(3,wDirt,P,.17,mix(vec3(.62,.66,.74),vec3(.70,.68,.66),nan)*(.82+.36*n2.r));
    // скеля: проекція по домінантній осі
    if(wRock>.012){vec2 sgx=gx,sgy=gy;float ax=smoothstep(.4,.6,abs(N.x)/(abs(N.x)+abs(N.z)+.001));vec3 rt=mix(vec3(.82,.84,.88),vec3(1.05,.96,.86),nan);rt=mix(rt,vec3(.62,.60,.62),hin);rt*=.78+.5*n2.r;
     float wp=n1.g*70.+n2.g*14.;vec3 st=vec3(0.);if(ax<.995)st+=strata(vP.x,vec2(dx.x,dy.x),vec2(dx.y,dy.y),wp)*(1.-ax);if(ax>.005)st+=strata(vP.z,vec2(dx.z,dy.z),vec2(dx.y,dy.y),wp)*ax;float stk=st.x,stk2=st.y,bed=st.z;
     float cr=smoothstep(.30,.62,stk)*.55+smoothstep(.28,.6,stk2)*.45;rt*=vec3(.58,.575,.59)*(.50+.62*cr)*(.70+.62*bed);rt=mix(rt,rt*vec3(1.14,1.0,.84),smoothstep(.4,.7,bed)*.7);rt=mix(rt,vec3(.50,.56,.40)*(.6+.6*n3.g),smoothstep(.52,.70,n2.a*.6+N.y*.45)*.55*(1.-snow)*step(h,420.));
     float ff=smoothstep(140.,460.,dist),kR=1.-smoothstep(1700.*uDet,4600.*uDet,dist),w1=wRock*(1.-ax),w2=wRock*ax;vec2 g0=vec2(0.),g1=vec2(0.);
     gx=dx.xy;gy=dy.xy;g0+=LR(w1*.45,vP.xy,.024,rt,kR);g0+=LR(w1*.55*(1.-ff),vP.xy,.13,rt,kR);g0+=LR(w1*.55*ff,vP.xy,.0061,rt,kR);
     gx=dx.zy;gy=dy.zy;g1+=LR(w2*.45,vP.zy,.024,rt,kR);g1+=LR(w2*.55*(1.-ff),vP.zy,.13,rt,kR);g1+=LR(w2*.55*ff,vP.zy,.0061,rt,kR);rN=vec3(g0.x,g0.y+g1.y,g1.x);
     gx=sgx;gy=sgy;}
    L(7,wSand,P,.12,mix(vec3(.66,.65,.64),vec3(.84,.80,.74),max(nan,hin)));L(5,wGrav,P,.15,vec3(.72,.70,.68));
    if(wField>.012){ // клапті полів
     float a=floor(n1.g*3.)*.55+.3;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*P;vec2 cs=mix(vec2(86.,48.),vec2(54.,34.),nan);vec2 c=floor(q/cs),f=q/cs-c;float r=h12(c+7.);vec2 e=min(f,1.-f)*cs;float bd=smoothstep(1.2,2.6,min(e.x,e.y)+(n3.r-.5)*1.6);
     float orch=(1.-smoothstep(uOrch.z*.6,uOrch.z,distance(P,uOrch.xy)))*nan;vec2 sg=gx,sh=gy;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));gx=R*gx;gy=R*gy;float wf=wField*bd;
     if(orch>.4){vec3 cc=r<.28?vec3(.36,.085,.24):r<.5?vec3(.42,.21,.35):r<.74?vec3(.19,.085,.33):r<.86?vec3(.42,.34,.36):vec3(.36,.055,.12);cc=mix(cc,cc.brg*vec3(.9,.8,1.),smoothstep(.55,.70,n3.r)*.35);LM(11,wf,q,.14,cc);}
     else if(nan>.5||hin>.5){if(r<.72)L(11,wf,q,.16,mix(vec3(.75,1.05,.6),vec3(1.3,1.35,.6),fract(r*7.)));else if(r<.86)L(9,wf,q,.16,vec3(.62,.66,.55));else L(10,wf,q,.12,vec3(.75,.72,.7));}
     else{if(r<.38)L(9,wf,q,.16,vec3(.66,.64,.70)*(.8+.4*fract(r*9.)));else if(r<.55)L(10,wf,q,.12,vec3(1.,1.08,1.2));else if(r<.78)L(11,wf,q,.13,vec3(1.05));else if(r<.87)LM(11,wf,q,.13,vec3(.17,.105,.30));else L(1,wf,q,.16,vec3(1.));}
     gx=sg;gy=sh;w-=wf;wF=min(wF,w);}
    L(2,wF,P,.13,mix(mix(vec3(1.),vec3(.66,1.35,.85),smoothstep(.42,.62,n2.b*.6+n3.r*.4)*.85),vec3(1.05,1.08,.85),nan*.6));w=max(w-wF,0.);
    float dry=smoothstep(.38,.66,n1.r*.55+n2.b*.45+alp*.35+(nan-.3)*.12-forest*.3);vec3 gt=mix(vec3(.58,.65,.72),vec3(.64,.73,.66),nan);gt=mix(gt,vec3(.54,.69,.70),hin);gt*=.80+.42*n2.g;gt=mix(gt,gt*vec3(1.25,1.05,.72),n1.b*.5);
    if(w>.02&&nearK>.01){vec2 g0=gx,g1=gy;mat2 R=mat2(.80,.60,-.60,.80);vec2 q=R*P;gx=R*gx;gy=R*gy;vec3 b=textureGrad(tGA,vec3(q*.043,0.),gx*.043,gy*.043).rgb;gt*=mix(1.,clamp(dot(b*b,vec3(.3,.6,.1))/dot(uMean[0],vec3(.3,.6,.1)),.45,1.8),.55*nearK);gx=g0;gy=g1;}
    L(0,w*(1.-dry),P,.19,gt);L(1,w*dry,P,.17,gt*vec3(1.0,.92,.80));
    vec3 alb=aA/max(aW,.001);vec3 dn=aN/max(aW,.001);
    // макро-варіація і деталь здалеку
    alb*=(.74+.46*n1.a)*GG;if(nearK<1.)alb*=mix(1.,.62+.76*n3.r*.6+.3*n2.a,(1.-nearK)*(.35+.25*wRock));
    float cover=smoothstep(.12,.6,forest)*(1.-field);vec3 can=mix(vec3(.030,.044,.024),vec3(.052,.068,.024),nan);can=mix(can,vec3(.045,.055,.030),hin);can*=.7+.8*n3.g;
    alb=mix(alb,can,cover*smoothstep(900.,3200.,dist)*.85);
    alb*=mix(1.,.55,smoothstep(1.3,.2,h)*step(-1.,-h+1.3)*step(-20.,coast));
    N=normalize(vec3(N.x+dn.x*1.5*N.y,N.y,N.z+dn.y*1.5*N.y)+rN*2.3);
    float ao=mix(1.,lt.r,.60)*(1.-.55*cover*smoothstep(60.,240.,dist)-.35*cover);
    float nl=dot(N,uSun);float s=terrSun(vP)*cloudShadow(vP)*shadowAt(vP,N,nl)*(1.-.62*cover*smoothstep(uShR*.75,uShR*1.5,dist));
    float paddy=(nan+hin)*wField*.5;vec3 c=lit(alb,N,V,ao,s,mix(.75,.35,wSnow),.05+wSnow*.18+wet*.12+paddy*.35,0.);
    c+=alb*uSunC*max(uSun.y,.05)*.17*smoothstep(.08,.6,slope)*(1.-s*step(0.,nl))*(1.-uNight); // світло, відбите від землі на стрімкі схили
    if(uNight>.02)c+=alb*vec3(1.65,.84,.31)*lt2*uNight*(.45+.9*n3.r);
    if(vP.y<-.2)c*=exp(vP.y*vec3(.35,.16,.12));
    o=vec4(applyFog(c,vP),1.);}`});
  this.mesh=new T.Mesh(G,this.mat);this.mesh.frustumCulled=false;this.fr=new T.Frustum();this.pm=new T.Matrix4();this.box=new T.Box3()}
 h(x,z){let u=(x+6400)/C-.5,v=(z+4800)/C-.5;if(u<0||v<0||u>=N-1||v>=M-1)return -40;const X=u|0,Y=v|0,a=u-X,b=v-Y,i=Y*N+X,H=this.H;return(H[i]*(1-a)+H[i+1]*a)*(1-b)+(H[i+N]*(1-a)+H[i+N+1]*a)*b}
 c(x,z,k){const X=clamp((x+6400)/C|0,0,N-1),Y=clamp((z+4800)/C|0,0,M-1);return this.ctl[(Y*N+X)*3+k]/255}
 region(x,z){const X=clamp((x+6400)/12.5|0,0,1023),Y=clamp((z+4800)/12.5|0,0,767),v=this.zone[(Y*1024+X)*3+1];return v>200?2:v>64?1:0}
 coast(x,z){const X=clamp((x+6400)/12.5|0,0,1023),Y=clamp((z+4800)/12.5|0,0,767);return(this.zone[(Y*1024+X)*3]-128)/.6}
 update(cam){const cp=cam.position,F=this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),a=this.inst.array,lod=this.mat.uniforms.uLod.value;let n=0;
  const rec=(l,x,y)=>{const L=this.lv[l];if(x>=L.w||y>=L.h||n>=this.max)return;const i=(y*L.w+x)*2,mn=L.a[i],mx=L.a[i+1],s=L.s,X=x*s-6400,Z=y*s-4800;if(mx<-34)return;this.box.min.set(X,mn-s*.06,Z);this.box.max.set(X+s,mx+2,Z+s);if(!F.intersectsBox(this.box))return;
   const dx=Math.max(X-cp.x,0,cp.x-X-s),dz=Math.max(Z-cp.z,0,cp.z-Z-s),dy=Math.max(mn-cp.y,0,cp.y-mx),d=Math.hypot(dx,dy,dz);
   if(l>0&&d<s*lod*.95){rec(l-1,x*2,y*2);rec(l-1,x*2+1,y*2);rec(l-1,x*2,y*2+1);rec(l-1,x*2+1,y*2+1)}else{a[n*4]=X;a[n*4+1]=Z;a[n*4+2]=s;a[n*4+3]=(mn+mx)/2;n++}};
  const top=this.lv[5];for(let y=0;y<top.h;y++)for(let x=0;x<top.w;x++)rec(5,x,y);this.G.instanceCount=n;this.inst.clearUpdateRanges();this.inst.addUpdateRange(0,n*4);this.inst.needsUpdate=true}
}
