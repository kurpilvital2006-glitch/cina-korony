import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
// Спільні uniforms: один обʼєкт на всі матеріали
export const U={uCam:{value:new T.Vector3()},uSun:{value:new T.Vector3(0,1,0)},uSunC:{value:new T.Vector3()},uAmbS:{value:new T.Vector3()},uAmbG:{value:new T.Vector3()},uZen:{value:new T.Vector3()},uHor:{value:new T.Vector3()},uGlow:{value:new T.Vector3()},
 uTime:{value:0},uNight:{value:0},uFog:{value:1},uMist:{value:1},tNoise:{value:null},tLight:{value:null},tA:{value:null},tB:{value:null},tHeight:{value:null},
 tSh0:{value:null},tSh1:{value:null},uSM0:{value:new T.Matrix4()},uSM1:{value:new T.Matrix4()},uShOn:{value:1},uShR:{value:500},uCloud:{value:.5},uRes:{value:new T.Vector2()},uStorm:{value:0}};
export const COMMON=/*glsl*/`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform vec3 uCam,uSun,uSunC,uAmbS,uAmbG,uZen,uHor,uGlow;uniform float uTime,uNight,uFog,uMist,uShOn,uCloud;
uniform sampler2D tNoise,tLight,tA,tB;
float sat(float x){return clamp(x,0.,1.);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 wuv(vec2 p){return (p+vec2(6400.,4800.))/vec2(12800.,9600.);}
vec3 skyBase(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*4.2));float s=max(dot(d,uSun),0.);
 c+=uGlow*(pow(s,5.)*.22+pow(s,40.)*.45)*(1.-.6*sat(h*1.4));return c;}
vec3 applyFog(vec3 c,vec3 P){vec3 v=P-uCam;float d=length(v);v/=d;
 float H=150.,y0=max(uCam.y,0.),dy=max(P.y,0.)-y0;float a=exp(-y0/H);float hf=abs(dy)>.5?a*H*(1.-exp(-dy/H))/dy:a;
 float t=d*uFog*(1./13000.+hf*uMist/3900.);t*=t/(t+.12);
 vec3 tr=exp(-t*vec3(.86,1.,1.22));vec3 f=skyBase(normalize(vec3(v.x,max(v.y,.015)*.6+.01,v.z)));return c*tr+f*(1.-tr);}
float cloudShadow(vec3 P){vec2 q=P.xz+uSun.xz/max(uSun.y,.25)*(900.-P.y);float n=texture(tNoise,q/5200.+uTime*vec2(.0011,.0006)).r*.7+texture(tNoise,q/1700.+uTime*vec2(.002,.001)).g*.3;return mix(1.,smoothstep(.72,.42,n)*.72+.28,uCloud);}
float terrSun(vec3 P){vec3 l=texture(tLight,wuv(P.xz)).rgb;float e=atan(uSun.y,length(uSun.xz))/1.5708*1.6;float h=uSun.x>0.?l.g:l.b;return smoothstep(h-.02,h+.035,e);}
`;
export const SHADOW=/*glsl*/`
uniform sampler2DShadow tSh0,tSh1;uniform mat4 uSM0,uSM1;
float pcf(sampler2DShadow s,vec3 c,float t){return (texture(s,c+vec3(-t,-t*.4,0.))+texture(s,c+vec3(t*.4,-t,0.))+texture(s,c+vec3(t,t*.4,0.))+texture(s,c+vec3(-t*.4,t,0.)))*.25;}
float shadowAt(vec3 P,vec3 N,float ndl){if(uShOn<.5)return 1.;
 vec3 a=(uSM0*vec4(P+N*.12,1.)).xyz;vec3 q=abs(a-.5);if(max(q.x,q.y)<.49&&a.z<1.)return pcf(tSh0,a-vec3(0,0,.0006),.0007);
 a=(uSM1*vec4(P+N*.7,1.)).xyz;q=abs(a-.5);float m=max(q.x,q.y);if(m<.49&&a.z<1.)return mix(pcf(tSh1,a-vec3(0,0,.0009),.0007),1.,smoothstep(.40,.49,m));return 1.;}
`;
export const LIGHT=/*glsl*/`
vec3 lit(vec3 alb,vec3 N,vec3 V,float ao,float sun,float rough,float spec,float trans){
 float nl=dot(N,uSun);float d=max(nl,0.);d=mix(d,sat(nl*.5+.5)*.8,trans);
 float up=N.y*.5+.5;vec3 amb=mix(uAmbG,uAmbS,up);amb+=uGlow*.10*sat(dot(N,normalize(vec3(uSun.x,.1,uSun.z))));
 vec3 c=alb*(uSunC*d*sun+amb*ao);
 if(spec>.001){vec3 h=normalize(uSun+V);float e=mix(120.,6.,rough);c+=uSunC*sun*spec*pow(max(dot(N,h),0.),e)*(e+8.)*.03*sat(nl*4.);float f=pow(1.-sat(dot(N,V)),4.);c+=mix(uHor,uZen,.4)*f*spec*ao*.5;}
 if(trans>0.){float b=pow(sat(dot(-V,uSun)),3.);c+=alb*uSunC*b*sun*trans*1.1;}
 return c;}
`;
export function mat(o){return new T.ShaderMaterial({glslVersion:T.GLSL3,...o,uniforms:Object.assign({},U,o.uniforms||{})})}
