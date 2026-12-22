import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{COMMON,LIGHT,SHADOW,mat}from'./shader.js?v=abbd4c39';import{lerp,ss}from'./util.js?v=abbd4c39';
// Ворон Невермор. Кожне перо крила й хвоста — окрема пластинка; крило гнеться у плечі та кисті й складається на швидкості.
// aA: поперек пера, уздовж, вид (0 тіло, 1 махове, 2 покривне, 3 плече крила, 4 дзьоб, 5 хвіст, 6 око), випадкове число
// aK: бік, вага кисті, вага складання
const TS=[0,.22,.48,.72,.90,1],PR=[.50,.84,1,.93,.64,.10];
export function raven(){const P=[],A=[],K=[],I=[],sm=[];
 const v=(x,y,z,a,b,t,s,e,h,w)=>{P.push(x,y,z);A.push(a,b,t,s);K.push(e,h,w);return P.length/3-1};
 const strip=(q,r)=>{for(let j=0;j<q.length-1;j++)I.push(q[j],r[j],q[j+1],q[j+1],r[j],r[j+1])};
 // перо: корінь (x,y,z), кут від хвоста назовні, довжина, пів ширини, прогин кінчика
 const fe=(x,y,z,an,l,w,t,e,h,s,dr)=>{const sn=Math.sin(an)*(e||1),cs=Math.cos(an),sd=P.length*.137%1;let q=null;TS.forEach((u,i)=>{const hw=w*PR[i],r=[-1,0,1].map(k=>{const o=k*hw*(k*(e||1)>0?.84:1.12);return v(x+sn*l*u+cs*o,y-dr*u*u*l-(k?.17*hw:0),z+cs*l*u-sn*o,k,u,t,sd,e,h,s)});if(q)strip(q,r);q=r})};
 // тулуб: [z, центр y, пів ширини, пів висоти, вид]
 const R=[[-.480,-.012,.002,.003,4],[-.468,-.002,.008,.010,4],[-.435,.010,.015,.021,4],[-.396,.018,.022,.030,4],[-.394,.019,.026,.032,0],[-.374,.025,.039,.042,0],[-.345,.031,.050,.052,0],[-.308,.034,.055,.056,0],[-.265,.030,.056,.056,0],[-.222,.022,.060,.059,0],[-.175,.013,.068,.065,0],[-.115,.005,.078,.072,0],[-.045,.001,.083,.075,0],[.030,-.001,.078,.069,0],[.100,.001,.065,.056,0],[.165,.005,.049,.040,0],[.225,.009,.035,.025,0],[.290,.011,.020,.012,0]],S=16;
 {let q=null,L=0;R.forEach(([z,y,rx,ry,t],i)=>{if(i)L+=Math.hypot(z-R[i-1][0],rx-R[i-1][2]);const r=[];for(let s=0;s<=S;s++){const a=s/S*6.28319+1.5708;r.push(v(Math.cos(a)*rx,y+Math.sin(a)*ry,z,s/S,L,t,0,0,0,0))}sm.push([r[0],r[S]]);if(q)strip(r,q);q=r})}
 for(const e of[-1,1]){const X=x=>e*x,hw=x=>ss(.33,.43,x);
  // плече й передпліччя: м'яке профільоване крило
  const W=[[.035,-.105,.050,.030],[.09,-.098,.034,.040],[.16,-.088,.022,.043],[.24,-.098,.000,.041],[.32,-.130,-.040,.039],[.40,-.168,-.078,.037],[.46,-.176,-.100,.033],[.52,-.160,-.126,.028]];
  {let q=null;W.forEach(([x,a,b,y])=>{const r=[[0,-.012],[.12,.003],[.45,.006],[1,-.003]].map(([c,d])=>v(X(x),y+d,lerp(a,b,c),x*14,c,3,.5,e,hw(x),ss(.42,.52,x)*.35));if(q)e>0?strip(q,r):strip(r,q);q=r})}
  const PL=[.265,.28,.30,.325,.35,.375,.395,.40,.38,.325];
  for(let i=0;i<10;i++){const k=i/9,x=lerp(.405,.510,k);fe(X(x),.027+i*.0011,lerp(-.095,-.140,k),lerp(.10,1.40,Math.pow(k,.92)),PL[i],lerp(.034,.025,k),1,e,1,.25+.75*k,-.10*k-.02)}
  for(let i=0;i<11;i++){const k=i/10,x=lerp(.392,.055,k),z=x>.2?lerp(-.010,-.085,(x-.2)/.19):-.010;fe(X(x),.026-i*.0009,z,lerp(.09,-.10,k),lerp(.245,.205,k),.036,1,e,hw(x),0,.05)}
  for(let i=0;i<8;i++){const k=i/7,x=lerp(.402,.505,k);fe(X(x),.036+i*.0008,lerp(-.115,-.150,k),lerp(.12,1.36,Math.pow(k,.92)),lerp(.125,.150,k),.026,2,e,1,.25+.75*k,-.02)}
  for(let i=0;i<12;i++){const k=i/11,x=lerp(.396,.050,k),z=(x>.2?lerp(-.030,-.105,(x-.2)/.19):-.030);fe(X(x),.035-i*.0004,z,lerp(.10,-.08,k),.128,.034,2,e,hw(x),0,.05)}
  for(let i=0;i<12;i++){const k=i/11,x=lerp(.420,.060,k),z=(x>.2?lerp(-.062,-.138,(x-.2)/.22):-.062);fe(X(x),.044-i*.0002,z,lerp(.16,-.06,k),.082,.031,2,e,hw(x),0,.06)}
  for(let i=0;i<6;i++)fe(X(.030+i*.007),.066-i*.0055,-.085+i*.024,-.03+i*.02,.135,.034,2,0,0,0,.16);
  // око
  {const q=[[0,.0085],[.0085,.003],[.006,-.007],[-.006,-.007],[-.0085,.003]].map(([a,b])=>v(X(.0498),.0425+b,-.350+a,0,0,6,0,0,0,0));I.push(q[0],q[1],q[2],q[0],q[2],q[3],q[0],q[3],q[4])}}
 for(let i=0;i<12;i++){const k=i-5.5,a=Math.abs(k);fe(k*.0048,.012-a*.0022,.215,k*.066,.292-a*.0105,.027,5,0,0,0,.03)}
 for(let i=0;i<7;i++){const k=i-3;fe(k*.008,.026-Math.abs(k)*.003,.165,k*.07,.125,.027,2,0,0,0,.06)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aA',new T.Float32BufferAttribute(A,4));g.setAttribute('aK',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
 {const n=g.attributes.normal;for(const[a,b]of sm){const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;for(const i of[a,b])n.setXYZ(i,x/l,y/l,z/l)}}
 const un={uF:{value:new T.Vector3()},uG:{value:new T.Vector3()}};
 const VS=/*glsl*/`in vec4 aA;in vec3 aK;uniform vec3 uF,uG;
  mat2 rm(float a){float k=cos(a),s=sin(a);return mat2(k,s,-s,k);}
  void pose(inout vec3 p,inout vec3 n){float e=aK.x;
   if(e!=0.){mat2 m=rm(e*uF.z*aK.z*.85);p.xz=m*(p.xz-vec2(e*.405,-.12))+vec2(e*.405,-.12);n.xz=m*n.xz;m=rm(e*uF.y*aK.y);p.xy=m*(p.xy-vec2(e*.405,.034))+vec2(e*.405,.034);n.xy=m*n.xy;m=rm(e*uF.z*.16);p.xz=m*(p.xz-vec2(e*.045,-.06))+vec2(e*.045,-.06);n.xz=m*n.xz;m=rm(e*uF.x);p.xy=m*(p.xy-vec2(e*.045,.030))+vec2(e*.045,.030);n.xy=m*n.xy;}
   else if(p.z>.15){mat2 m=rm(uG.x*smoothstep(.15,.30,p.z));p.xy=m*(p.xy-vec2(0.,.01))+vec2(0.,.01);n.xy=m*n.xy;}
   else if(p.z<-.18){mat2 m=rm(uG.y*smoothstep(-.18,-.30,p.z));p.xz=m*(p.xz-vec2(0.,-.18))+vec2(0.,-.18);n.xz=m*n.xz;}}
 `;
 const mesh=new T.Mesh(g,mat({side:T.DoubleSide,uniforms:un,vertexShader:COMMON+VS+`out vec3 vP,vN;out vec4 vA;void main(){vec3 p=position,n=normal;pose(p,n);vA=aA;vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:COMMON+SHADOW+LIGHT+/*glsl*/`in vec3 vP,vN;in vec4 vA;out vec4 o;
  void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;float t=vA.z,u=vA.x,w=vA.y,sd=vA.w,k=1.,ed=0.,gl=1.;
   if(t>5.5){o=vec4(applyFog(vec3(.02,.50,.26)*(.9+uNight*1.6),vP),1.);return;}
   if(t<.5||t>2.5&&t<3.5){ // дрібне пір'я лускою
    vec2 c=t<.5?vec2(u*22.,w*30.):vec2(u*2.1,w*4.2);float r=floor(c.y);c.x+=mod(r,2.)*.5;vec2 f=vec2(fract(c.x)*2.-1.,fract(c.y));float d=f.y+f.x*f.x*.42;float fw=smoothstep(.55,.12,fwidth(c.y));k=mix(.95,mix(.55,1.30,smoothstep(.15,1.05,d))*(d>1.05?.55:1.),fw);sd=h12(vec2(floor(c.x),r)+.5);ed=smoothstep(.75,1.,d)*fw;}
   else if(t<3.5||t>4.5){ // опахало, стрижень, борідки
    float au=abs(u),fw=fwidth(w*46.);k=mix(.50,1.12,smoothstep(.02,.62,w))*mix(1.10,.62,smoothstep(.62,1.,au));k*=1.-.20*smoothstep(.55,.0,fw)*(sin((w*46.+au*9.)*6.28)*.5+.5);k=mix(k,1.7,smoothstep(.13,.03,au)*.55*(1.-w*.6));ed=smoothstep(.80,1.,au);}
   else gl=1.6;
   vec3 a=(t>3.5&&t<4.5?vec3(.018,.018,.020):vec3(.0115,.0118,.0150))*k*(.80+.45*sd);
   float s=terrSun(vP)*cloudShadow(vP);float nd=sat(dot(N,V)),nl=dot(N,uSun),fr=pow(1.-nd,3.2);vec3 H=normalize(uSun+V);float nh=sat(dot(N,H));
   // синьо-фіолетовий полиск пера
   vec3 ir=mix(vec3(.20,.27,.50),vec3(.36,.23,.48),sat(.5+.5*sin(nd*5.+sd*2.6+w*1.4)));ir=mix(ir,vec3(.10,.36,.40),.22*sd);if(t>3.5&&t<4.5)ir=vec3(.34,.36,.40);
   vec3 c=a*(uSunC*(sat(nl*.75+.25))*s+mix(uAmbG,uAmbS,N.y*.5+.5)*1.25);
   c+=ir*uSunC*s*sat(nl*3.+.2)*(pow(nh,7.)*.042+pow(nh,36.)*.12*gl)*k;c+=ir*uAmbS*(.018+.20*fr)*k*(.60+.40*N.y);c+=mix(uHor,uZen,.45)*fr*.070*(1.+ed*.8);
   o=vec4(applyFog(c,vP),1.);}`}));
 mesh.frustumCulled=false;mesh.rotation.order='YXZ';
 // тінь ворона на землі й дахах
 const shade=new T.Mesh(g,mat({side:T.DoubleSide,uniforms:un,vertexShader:`precision highp float;`+VS+`void main(){vec3 p=position,n=normal;pose(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,fragmentShader:`precision highp float;out vec4 o;void main(){o=vec4(1.);}`}));
 shade.frustumCulled=false;shade.matrixAutoUpdate=false;return{mesh,shade,F:un.uF.value,G:un.uG.value}}
