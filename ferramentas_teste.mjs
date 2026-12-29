import sharp from 'sharp';
const {data,info}=await sharp('assets/folhas/matilda.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,H=info.height;
for(const L of [100,200,250]){const m=new Uint8Array(W*H),q=new Int32Array(W*H);let r=[];for(let i=0;i<W*H;i++){if(m[i]||data[i*4+3]<L)continue;let a=0,b=0,x0=W,x1=0,y0=H,y1=0;q[b++]=i;m[i]=1;while(a<b){const p=q[a++],x=p%W,y=p/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W])if(n>=0&&n<W*H&&!m[n]&&data[n*4+3]>=L){m[n]=1;q[b++]=n}}if(b>250)r.push([b,x0,y0,x1,y1].join(' '))}console.log(L,r.length,r.join(' | '))}
await sharp('assets/folhas/matilda.png').flatten({background:'#b48ad0'}).png().toFile(process.argv[2]+'/fundo.png');
