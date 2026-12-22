import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U,COMMON,mat}from'./shader.js?v=abbd4c39';import{lerp,clamp,ss}from'./util.js?v=abbd4c39';
// ключі: [висота сонця, зеніт, горизонт, світло, ambient зверху, знизу, сяйво]
const K=[
 [-.35,[.008,.015,.036],[.020,.036,.064],[.27,.37,.57],[.050,.073,.122],[.020,.024,.031],[.010,.014,.022]],
 [-.12,[.014,.026,.060],[.066,.068,.098],[.20,.28,.44],[.088,.108,.170],[.034,.034,.041],[.06,.035,.03]],
 [-.02,[.040,.072,.145],[.42,.225,.15],[.62,.27,.12],[.20,.215,.300],[.085,.072,.064],[.62,.24,.08]],
 [.09,[.082,.150,.272],[.66,.44,.285],[2.7,1.30,.55],[.42,.44,.545],[.225,.175,.130],[1.0,.50,.18]],
 [.24,[.110,.205,.365],[.60,.515,.415],[3.5,2.32,1.32],[.475,.525,.645],[.290,.235,.165],[.72,.46,.22]],
 [.48,[.105,.215,.420],[.52,.56,.575],[3.35,2.70,1.92],[.42,.495,.62],[.310,.270,.190],[.38,.31,.20]],
 [.95,[.095,.215,.450],[.50,.58,.64],[3.2,2.78,2.24],[.37,.46,.585],[.330,.300,.220],[.25,.23,.18]]];
// експозиція: око звикає до сутінків
const EX=[[-.35,1.95],[-.14,2.35],[-.05,2.9],[.02,2.05],[.09,1.24],[.22,1.04],[.52,.93],[1,.90]];const expo=e=>{let i=0;while(i<EX.length-2&&e>EX[i+1][0])i++;return lerp(EX[i][1],EX[i+1][1],ss(EX[i][0],EX[i+1][0],e))};
export const TOD={t:16.5};
export function setTime(t){TOD.t=t=(t%24+24)%24;const a=(t-6)/12*Math.PI,tilt=.62;const s=new T.Vector3(Math.cos(a),Math.sin(a)*Math.cos(tilt),Math.sin(a)*Math.sin(tilt)).normalize();const e=s.y;let i=0;while(i<K.length-2&&e>K[i+1][0])i++;const k=clamp((e-K[i][0])/(K[i+1][0]-K[i][0])),m=(j,u)=>{const A=K[i][j],B=K[i+1][j];u.value.set(lerp(A[0],B[0],k),lerp(A[1],B[1],k),lerp(A[2],B[2],k))};
 m(1,U.uZen);m(2,U.uHor);m(3,U.uSunC);m(4,U.uAmbS);m(5,U.uAmbG);m(6,U.uGlow);U.uNight.value=1-ss(-.10,.10,e);
 const nt=e<-.045;if(nt){s.set(-s.x*.75,Math.max(.32,-s.y),s.z<0?-s.z*.6+.3:.4).normalize();U.uSunC.value.multiplyScalar(ss(-.045,-.14,e))}else if(e<.03)U.uSunC.value.multiplyScalar(ss(-.045,.02,e));
 if(!nt&&s.y<.035)s.y=.035,s.normalize();U.uSun.value.copy(s);U.isNight=nt;U.elev=e;U.expo=expo(e)}
export function sky(scene,q){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,1,3,-1,1,-1,3,1],3));
 const m=new T.Mesh(g,mat({depthWrite:false,uniforms:{uInv:{value:new T.Matrix4()},uSt:{value:q.cloud},uMoon:{value:0}},
 vertexShader:`uniform mat4 uInv;out vec3 vD;void main(){vec4 a=uInv*vec4(position.xy,1.,1.);vD=a.xyz/a.w;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:COMMON+/*glsl*/`uniform float uSt,uMoon;in vec3 vD;out vec4 o;
 float cld(vec2 p,float cov){float a=texture(tNoise,p/21000.+uTime*vec2(.00022,.00012)).r,b=texture(tNoise,p/6100.+uTime*vec2(.0005,.0003)).g,c=texture(tNoise,p/1900.+uTime*vec2(.0012,.0007)).b;return a*.60+b*.28+c*.12-cov;}
 void main(){vec3 d=normalize(vD-uCam);vec3 c=skyBase(d);
  if(uNight>.02&&d.y>0.){vec2 s=d.xz/(d.y+.35)*150.;vec2 i=floor(s);float r=h12(i);vec2 f=fract(s)-.5-vec2(h12(i+3.),h12(i+9.))*.6+.3;float st=smoothstep(.992,1.,r)*exp(-dot(f,f)*46.)*(1.6+sin(uTime*2.+r*900.)*.6);c+=vec3(.8,.9,1.1)*st*uNight*smoothstep(.02,.3,d.y);float mw=texture(tNoise,d.xz/(d.y+.4)*.35).r;c+=vec3(.025,.03,.05)*smoothstep(.45,.8,mw)*uNight*smoothstep(.1,.5,d.y);}
  float sd=dot(d,uSun);
  if(uMoon<.5){c+=uSunC*smoothstep(.99965,.99985,sd)*9.;c+=uSunC*pow(max(sd,0.),900.)*1.2;}
  else{float m=smoothstep(.99955,.99972,sd);vec3 q=normalize(cross(uSun,vec3(0,1,0)));vec2 mp=vec2(dot(d,q),dot(d,cross(q,uSun)))*42.;float cr=texture(tNoise,mp*.35+.3).r;c=mix(c,vec3(.85,.92,1.05)*(.7+.6*cr),m);c+=vec3(.10,.14,.22)*pow(max(sd,0.),260.)*.9+vec3(.03,.045,.08)*pow(max(sd,0.),22.);}
  if(d.y>.004){vec2 bp=uCam.xz+d.xz/d.y*(2300.-min(uCam.y,1800.));float cov=mix(.60,.40,uCloud);float dn=0.,li=0.;float hz=smoothstep(.004,.13,d.y);
   float x=cld(bp,cov);vec2 sv2=uSun.xz/(.35+uSun.y);float s1=cld(bp+sv2*260.,cov),s2=cld(bp+sv2*700.,cov);dn=smoothstep(0.,.17,x);li=dn*exp(-(max(s1,0.)*3.2+max(s2,0.)*3.6))*(1.05-.35*smoothstep(.1,.35,x));
   dn=sat(dn);if(dn>.002){float l=li/dn;float sv=max(sd,0.);vec3 cc=uSunC*l*(.30+.55*pow(sv,6.)+1.1*pow(sv,40.)*(1.-dn*.6))+uAmbS*(.85+.4*l)+uHor*.10;cc=mix(cc,skyBase(d),1.-hz);c=mix(c,cc,dn*smoothstep(.004,.06,d.y));}
   float ci=texture(tNoise,(uCam.xz*.3+d.xz/d.y*7000.)/vec2(52000.,17000.)).g;c+=uSunC*.05*smoothstep(.5,.9,ci)*hz*(1.-dn);}
  o=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=2;scene.add(m);return m}
