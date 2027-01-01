// Names the food in a photo on the device itself. Worker. The picture half of OpenAI CLIP ViT-B/16 (MIT) is fetched once and kept.
import{IDS,VEC,SCALE,MEAN,MSCALE}from'./foodwords.js';
const HF='https://huggingface.co/Xenova/clip-vit-base-patch16/resolve/342fdf2f67aded64d138ff074745fb4a5d2bba5f/onnx/vision_model_quantized.onnx',ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',SIZE=87461602,N=224,M=[.48145466,.4578275,.40821073],S=[.26862954,.26130258,.27577711];
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b=new Int8Array(bin(VEC).buffer),T=IDS.map((_,i)=>Float32Array.from(b.subarray(i*512,i*512+512),x=>x*SCALE)),MU=Float32Array.from(new Int16Array(bin(MEAN).buffer),x=>x*MSCALE);
const mid=v=>{let s=0;const o=Float32Array.from(v,(x,j)=>{const d=x-MU[j];s+=d*d;return d});s=Math.sqrt(s)||1;return o.map(x=>x/s)},dot=(a,c)=>{let p=0;for(let j=0;j<512;j++)p+=a[j]*c[j];return p};
// own: photos this person has confirmed before, as [food, numbers]; a similar new photo is pulled towards that food
let own=[];const score=v=>{const z=mid(v);return T.map(t=>dot(t,z))},known=v=>{const z=mid(v),best={};for(const[i,o]of own)best[i]=Math.max(best[i]||0,(dot(o,z)-.45)*3);return best};
let sess=null,ort;
async function model(fresh){const c=await caches.open('fitday-eyes'),h=await c.match(HF);if(h)return h.arrayBuffer();if(!fresh)throw Error('GONE');
  const r=await fetch(HF);if(!r.ok)throw Error('The download did not start. Please try again later.');const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;postMessage({loading:n/SIZE})}
  const all=new Blob(parts);if(all.size!==SIZE)throw Error('The download was cut off. Please try again.');await c.put(HF,new Response(all));return all.arrayBuffer()}
async function load(fresh){if(sess)return;ort=await import(ORT+'ort.wasm.min.mjs');ort.env.wasm.wasmPaths=ORT;const apple=/iPhone|iPad|Macintosh.*Version\//.test(navigator.userAgent);ort.env.wasm.numThreads=self.crossOriginIsolated&&!apple?Math.min(4,navigator.hardwareConcurrency||1):1;
  sess=await ort.InferenceSession.create(await model(fresh),{executionProviders:['wasm'],graphOptimizationLevel:'all'})}
async function vec(img,x,y,w,px){let d=px;if(!d){const c=new OffscreenCanvas(N,N),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(img,x,y,w,w,0,0,N,N);d=g.getImageData(0,0,N,N).data}const a=new Float32Array(3*N*N);for(let i=0;i<N*N;i++)for(let k=0;k<3;k++)a[k*N*N+i]=(d[i*4+k]/255-M[k])/S[k];
  const o=(await sess.run({pixel_values:new ort.Tensor('float32',a,[1,3,N,N])})).image_embeds.data;let s=0;for(const v of o)s+=v*v;s=Math.sqrt(s);return o.map(v=>v/s)}
const see=async(...a)=>score(await vec(...a));
const soft=(c,ok)=>{const m=Math.max(...c.filter((_,i)=>ok[i])),e=c.map((x,i)=>ok[i]?Math.exp(x-m):0),s=e.reduce((a,b)=>a+b);return e.map(x=>x/s)};
onmessage=async({data:m})=>{try{if(m.load){await load(true);return postMessage({ready:true})}
  await load(false);const img=m.img,W=img?.width,H=img?.height,px=m.px||[],q=Math.min(W,H);if(m.raw)return postMessage({raw:await vec(img,(W-q)/2,(H-q)/2,q)});const z=q*.58,ok=IDS.map(i=>i[0]==='-'||!m.no?.includes(i)),t0=performance.now();own=(m.mine||[]).map(([i,s])=>[IDS.indexOf(i),mid(Float32Array.from(new Int8Array(bin(s).buffer),x=>x/400))]).filter(x=>x[0]>=0);
  // the whole picture, then parts of it, so several dishes on one plate can be found
  const v0=await vec(img,(W-q)/2,(H-q)/2,q,px[0]),near=known(v0),whole=soft(score(v0),ok);postMessage({first:1});const at=m.parts===false?[]:[[0,0],[1,0],[0,1],[1,1],[.5,.5]],P=[];for(const[i,[x,y]]of at.entries())P.push(soft(await see(img,x*(W-z),y*(H-z),z,px[i+1]),ok));
  const r=IDS.map((id,i)=>({id,w:whole[i],p:Math.max(0,...P.map(p=>p[i])),s:whole[i]+(ok[i]?near[i]||0:0)+(P.length?.5*Math.max(...P.map(p=>p[i]))+.25*P.reduce((a,p)=>a+p[i],0)/P.length:0)})).sort((a,b)=>b.s-a.s);postMessage({seen:r.slice(0,8),ms:performance.now()-t0,threads:ort.env.wasm.numThreads,vec:v0})}catch(e){postMessage({fail:String(e.message||e)})}};
