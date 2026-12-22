import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';import{U}from'./shader.js?v=abbd4c39';import{clamp}from'./util.js?v=abbd4c39';
// радіуси двох каскадів залежно від висоти
// (сходинками по 15 %, щоб сітка тіней не повзла разом із рельєфом під нами)
const st=(v,b)=>b*Math.pow(1.15,Math.round(Math.log(v/b)/Math.log(1.15)));
export const SR=(q,alt)=>[st(clamp(46+alt*.55,46,230),46),st(clamp(300+alt*1.7,300,1300),300)*q.shr];
export class Shadows{constructor(G){this.G=G;const n=G.q.sh;this.c=[0,1].map(i=>{const d=new T.DepthTexture(n,n,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;const rt=new T.WebGLRenderTarget(n,n,{depthTexture:d,depthBuffer:true,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});U['tSh'+i].value=d;return{rt,cam:new T.OrthographicCamera(-1,1,1,-1,1,3000)}});this.sc=G.shadowScene||new T.Scene();this.f=0;this.b=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)}
 render(alt){const{G}=this,r=G.r,cam=G.cam,fw=cam.getWorldDirection(new T.Vector3());alt=clamp(alt,0,900);const n=G.q.sh;this.f++;const R=SR(G.q,alt);U.uShR.value=R[1];const s=U.uSun.value,up=Math.abs(s.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
  for(let i=0;i<2;i++){if(i==1&&this.f%3!=1&&!G.hold&&this.f>4)continue;const c=this.c[i],q=c.cam,rad=R[i];const f=new T.Vector3(fw.x,0,fw.z).normalize();const p=cam.position.clone().addScaledVector(f,rad*.72);p.y=Math.max(0,G.ter.h(p.x,p.z));if(p.y<cam.position.y-alt-150)p.y=cam.position.y-alt;
   q.left=q.bottom=-rad;q.right=q.top=rad;q.near=1;q.far=2600;q.position.copy(s).multiplyScalar(1300);q.up.copy(up);q.lookAt(0,0,0);q.updateMatrixWorld();const px=2*rad/n,inv=q.matrixWorld.clone().invert(),l=p.applyMatrix4(inv);l.x=Math.round(l.x/px)*px;l.y=Math.round(l.y/px)*px;l.applyMatrix4(q.matrixWorld);q.position.copy(l).addScaledVector(s,1300);
   // l — точка у площині: повертаємо в центр
   q.updateMatrixWorld();q.updateProjectionMatrix();q.matrixWorldInverse.copy(q.matrixWorld).invert();U['uSM'+i].value.copy(this.b).multiply(q.projectionMatrix).multiply(q.matrixWorldInverse);
   G.trees.shade(q);r.setRenderTarget(c.rt);r.clear();r.render(this.sc,q)}r.setRenderTarget(null)}}
