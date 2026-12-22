import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U,COMMON,SHADOW,LIGHT,mat}from'./shader.js?v=abbd4c39';
export function waveTex(noise){const N=256,s=noise.image.data,o=new Uint8Array(N*N*4),g=(x,y)=>s[(((y+N)%N)*N+(x+N)%N)*4+1]*.6+s[(((y+N)%N)*N+(x+N)%N)*4+2]*.4;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;o[i]=128+Math.max(-127,Math.min(127,(g(x+1,y)-g(x-1,y))*3.2));o[i+1]=128+Math.max(-127,Math.min(127,(g(x,y+1)-g(x,y-1))*3.2));o[i+2]=g(x,y);o[i+3]=255}
 const t=new T.DataTexture(o,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
const FS=(river)=>COMMON+SHADOW+LIGHT+/*glsl*/`
 uniform sampler2D tWave;in vec3 vP;in vec4 vD;in vec2 vL;out vec4 o;
 vec3 wv(vec2 p,float d){float f1=1.-smoothstep(150.,900.,d),f2=1.-smoothstep(900.,5000.,d);
  vec2 a=texture(tWave,p/9.+uTime*vec2(.021,.013)).xy+texture(tWave,p.yx/14.-uTime*vec2(.015,.018)).xy-1.004;vec2 b=texture(tWave,p/57.+uTime*vec2(.0052,-.0043)).xy+texture(tWave,p.yx/83.-uTime*vec2(.0047,.0036)).xy-1.004;vec2 c=texture(tWave,p/430.+uTime*vec2(.0009,.0013)).xy-.502;
  vec2 n=a*.5*f1+b*.42*f2+c*.5;return vec3(n.x,1.,n.y);}
 void main(){vec3 V=uCam-vP;float d=length(V);V/=d;
  ${river?`vec2 fl=normalize(vD.xy);vec2 q=vL;float ru=.45+.75*sat(vD.w*2.);vec2 a=(texture(tWave,q/vec2(7.,13.)-vec2(0.,uTime*.16)).xy+texture(tWave,q/vec2(11.,19.)-vec2(.3,uTime*.12)).xy-1.004)*ru;a*=1.-smoothstep(200.,1400.,d);a+=(texture(tWave,vP.xz/60.+uTime*.01).xy-.502)*.4;float lk=step(vD.w,.0001)*step(length(vD.xy-vec2(.3,.2)),.01);if(lk>.5)a=((texture(tWave,vP.xz/19.+uTime*vec2(.010,.007)).xy+texture(tWave,vP.zx/27.-uTime*vec2(.008,.009)).xy-1.004)*.45*(1.-smoothstep(80.,700.,d))+(texture(tWave,vP.xz/140.+uTime*.003).xy-.502)*.35);vec3 N=normalize(vec3(a.x*fl.y+a.y*fl.x,2.1,a.y*fl.y+a.x*fl.x));
   float e=1.-abs(vD.z);float dep=smoothstep(.0,.55,e);float sh=e;`
  :`vec4 B=texture(tB,wuv(vP.xz));vec2 u=wuv(vP.xz);float inb=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);float co=mix(-213.,(B.x-.502)*425.,inb);vec3 N=normalize(wv(vP.xz,d)*vec3(1.,1.15,1.));
   float dep=1.-exp(co/26.);dep=max(dep,smoothstep(-34.,-92.,co));float sh=-co;`}
  float up=max(dot(N,V),.0);vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.02+.98*pow(1.-up,5.);${river?'F=min(F,mix(.40,.72,lk));':'F=min(F,.85);'}
  vec3 refl=skyBase(R);vec2 cq=vP.xz+R.xz/max(R.y,.12)*1500.;float cl=texture(tNoise,cq/9000.+uTime*.0006).r;refl=mix(refl,uSunC*.16+uAmbS*.9,smoothstep(.5,.75,cl)*.55*uCloud);
  ${river?'refl=mix(refl,uZen*1.25+uHor*.10,.6*(1.-lk));':''}
  float sun=terrSun(vP)*cloudShadow(vP)*shadowAt(vP,vec3(0,1,0),1.);
  vec3 deep=vec3(.010,.032,.042),shal=vec3(.055,.135,.125);vec3 body=mix(shal,deep,dep);body*=(uSunC*max(uSun.y,.06)*sun*.9+uAmbS*1.5);
  vec3 c=mix(body,refl,F);
  vec3 h=normalize(uSun+V);float gl=pow(max(dot(N,h),0.),mix(420.,140.,smoothstep(100.,3000.,d)));c+=uSunC*sun*gl*2.6;
  ${river?`float st=sat(vD.w*1.6);float f1=texture(tWave,q/vec2(9.,26.)-vec2(0.,uTime*.13)).z,f2=texture(tWave,q/vec2(4.5,11.)-vec2(.4,uTime*.24)).z;float fo=smoothstep(.60,.86,f1*.62+f2*.38+st*.17)*st;fo=mix(fo,st*.26,smoothstep(500.,2200.,d))*.85;fo=max(fo,smoothstep(.16,.02,e)*.35*texture(tNoise,vP.xz/7.).g);fo*=1.-lk;float al=smoothstep(.0,.22,e)*(.55+.45*dep);`
  :`float n=texture(tNoise,vP.xz/23.+uTime*.008).g,n2=texture(tNoise,vP.xz/7.-uTime*.013).r;float w1=sin(sh*.42-uTime*.85+n*7.);float fo=smoothstep(.35,.95,w1*.5+.5)*smoothstep(26.,2.,sh)*smoothstep(.36,.62,n2+.12);fo=max(fo,smoothstep(5.5,.0,sh+(n2-.5)*5.)*.9);fo+=smoothstep(.70,.82,n*.55+n2*.45)*.30*(1.-smoothstep(300.,1800.,d))*smoothstep(20.,90.,sh);float al=mix(smoothstep(-6.,16.,sh)*.72,1.,dep);al=max(al,fo);al=mix(al,1.,F*.7);`}
  c=mix(c,(uSunC*max(uSun.y,.12)*sun*.75+uAmbS*1.1)*.8,sat(fo)*.85);
  o=vec4(applyFog(c,vP),sat(al));}`;
export class Water{
 constructor(W,noise,scene){const tw=waveTex(noise),pos=[],ix=[],S=96,R=[];let r=2;while(r<70000){R.push(r);r*=r<300?1.13:1.28}
  pos.push(0,0,0);R.forEach(q=>{for(let k=0;k<S;k++){const a=k/S*6.28318;pos.push(Math.cos(a)*q,0,Math.sin(a)*q)}});for(let k=0;k<S;k++)ix.push(0,1+(k+1)%S,1+k);for(let j=0;j<R.length-1;j++)for(let k=0;k<S;k++){const a=1+j*S+k,b=1+j*S+(k+1)%S;ix.push(a,b,a+S,b,b+S,a+S)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);
  this.sea=new T.Mesh(g,mat({transparent:true,depthWrite:true,uniforms:{tWave:{value:tw}},vertexShader:COMMON+`out vec3 vP;out vec4 vD;out vec2 vL;void main(){vL=vec2(0.);vec3 p=position+vec3(uCam.x,0.,uCam.z);float d=length(position.xz);float a=1.-smoothstep(60.,700.,d);p.y=a*(sin(p.x*.071+uTime*.9)*.16+sin(p.z*.093-uTime*1.1+p.x*.03)*.13);vP=p;vD=vec4(0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:FS(false)}));
  this.sea.frustumCulled=false;this.sea.renderOrder=5;scene.add(this.sea);
  // річки та озера
  const P=[],D=[],Q=[],I=[];const add=(x,y,z,a,b,c,d,u=x,v=z)=>{P.push(x,y,z);D.push(a,b,c,d);Q.push(u,v);return P.length/3-1};
  for(const v of W.rivers){const n=v.p.length/3;let pr=null,len=0;for(let i=0;i<n;i++){if(i)len+=Math.hypot(v.p[i*3]-v.p[i*3-3],v.p[i*3+2]-v.p[i*3-1]);const a=Math.max(0,i-1),b=Math.min(n-1,i+1);let dx=v.p[b*3]-v.p[a*3],dz=v.p[b*3+2]-v.p[a*3+2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const sl=Math.min(1,Math.max(0,(v.p[a*3+1]-v.p[b*3+1])/l*7)),t=Math.min(1,i/40),w=(v.w*(.55+.45*t*t*(3-2*t))+9)/2;const row=[];for(const k of[-1,-.5,0,.5,1])row.push(add(v.p[i*3]-dz*w*k,v.p[i*3+1]+.06,v.p[i*3+2]+dx*w*k,dx,dz,k,sl,w*k,len));if(pr)for(let k=0;k<4;k++)I.push(pr[k],pr[k+1],row[k],pr[k+1],row[k+1],row[k]);pr=row}}
  for(const l of W.lakes){const c=add(l.x,l.y,l.z,.3,.2,0,0);let f=[],m=[];for(let k=0;k<=48;k++){const a=k/48*6.28318;m.push(add(l.x+Math.cos(a)*l.r*.9,l.y,l.z+Math.sin(a)*l.rz*.9,.3,.2,.5,0));f.push(add(l.x+Math.cos(a)*l.r*1.3,l.y,l.z+Math.sin(a)*l.rz*1.3,.3,.2,.8,0))}for(let k=0;k<48;k++)I.push(c,m[k+1],m[k],m[k],m[k+1],f[k],m[k+1],f[k+1],f[k])}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('aD',new T.Float32BufferAttribute(D,4));G.setAttribute('aL',new T.Float32BufferAttribute(Q,2));G.setIndex(I);
  this.riv=new T.Mesh(G,mat({transparent:true,side:T.DoubleSide,uniforms:{tWave:{value:tw}},vertexShader:COMMON+`in vec4 aD;in vec2 aL;out vec3 vP;out vec4 vD;out vec2 vL;void main(){vP=position;vD=aD;vL=aL;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:FS(true)}));this.riv.renderOrder=4;this.riv.frustumCulled=false;scene.add(this.riv);this.tw=tw}
}
