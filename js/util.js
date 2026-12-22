import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// Свій декодер PNG: точні байти висот, без спотворень canvas
export async function png(url,onp){
  const b=new Uint8Array(await (await grab(url,onp)).arrayBuffer()),dv=new DataView(b.buffer);let p=8,w=0,h=0,bits=8,ct=0;const parts=[];
  while(p<b.length){const l=dv.getUint32(p),t=String.fromCharCode(b[p+4],b[p+5],b[p+6],b[p+7]);if(t=='IHDR'){w=dv.getUint32(p+8);h=dv.getUint32(p+12);bits=b[p+16];ct=b[p+17]}else if(t=='IDAT')parts.push(b.subarray(p+8,p+8+l));p+=12+l}
  const raw=new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const ch=ct==2?3:ct==6?4:1,bpp=ch*bits/8,st=w*bpp,o=new Uint8Array(st*h);
  for(let y=0,s=0;y<h;y++){const f=raw[s++],d=y*st,u=d-st;
    if(f==0)o.set(raw.subarray(s,s+st),d);
    else for(let i=0;i<st;i++){const a=i>=bpp?o[d+i-bpp]:0,q=y?o[u+i]:0;let v;if(f==1)v=a;else if(f==2)v=q;else if(f==3)v=a+q>>1;else{const c=y&&i>=bpp?o[u+i-bpp]:0,k=a+q-c,pa=Math.abs(k-a),pb=Math.abs(k-q),pc=Math.abs(k-c);v=pa<=pb&&pa<=pc?a:pb<=pc?q:c}o[d+i]=raw[s+i]+v}
    s+=st}
  return{w,h,ch,bits,data:o}}
export const prog={tot:1,got:0,cb:null};
export async function grab(url){const r=await fetch(url+'?v=abbd4c39');if(!r.ok)throw new Error(url+' '+r.status);const add=n=>{prog.got+=n;prog.cb?.(prog.got/prog.tot)};if(!r.body?.getReader){const b=await r.blob();add(b.size);return b}const rd=r.body.getReader(),c=[];for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);add(value.length)}return new Blob(c,{type:r.headers.get('content-type')||''})}
export async function bitmap(url){const b=await grab(url);const u=URL.createObjectURL(b),i=new Image();i.src=u;await i.decode();return i}
export function tiles(img,cols,rows,size,srgb,aniso){ // аркуш -> масив текстур
  const n=cols*rows,out=new Uint8Array(size*size*4*n),c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:true}),s=img.width/cols;
  for(let i=0;i<n;i++){g.drawImage(img,(i%cols)*s,(i/cols|0)*s,s,s,0,0,size,size);const d=g.getImageData(0,0,size,size).data;for(let y=0;y<size;y++)out.set(d.subarray(y*size*4,(y+1)*size*4),(i*size+size-1-y)*size*4)}
  const t=new T.DataArrayTexture(out,size,size,n);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null};
  const mean=[];for(let i=0;i<n;i++){let r=0,G=0,b=0,k=0;for(let j=i*size*size*4;j<(i+1)*size*size*4;j+=68){r+=(out[j]/255)**2;G+=(out[j+1]/255)**2;b+=(out[j+2]/255)**2;k++}mean.push(new T.Vector3(r/k,G/k,b/k))}
  t.mean=mean;return t}
export function noiseTex(){ // тайловий fbm RGBA
  const N=256,o=new Uint8Array(N*N*4),r=rng(9);const lat=[];
  const val=(L,n,x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),i=(X%n+n)%n,j=(Y%n+n)%n,k=(i+1)%n,l=(j+1)%n;return lerp(lerp(L[j*n+i],L[j*n+k],a),lerp(L[l*n+i],L[l*n+k],a),b)};
  for(let c=0;c<4;c++){const base=[4,8,16,5][c],oct=5,Ls=[];for(let q=0;q<oct;q++){const n=base<<q;Ls.push([n,Float32Array.from({length:n*n},()=>r())])}
    const f=new Float32Array(N*N);let mn=9,mx=-9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,a=1,t=0;for(const[n,L]of Ls){s+=a*val(L,n,x/N*n,y/N*n);t+=a;a*=.55}s/=t;f[y*N+x]=s;mn=Math.min(mn,s);mx=Math.max(mx,s)}for(let i=0;i<N*N;i++)o[i*4+c]=(f[i]-mn)/(mx-mn)*255}
  const t=new T.DataTexture(o,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
