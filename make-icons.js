// Gera icon-192/512/180.png (anel em degradê sobre fundo escuro) sem dependências.
const fs = require('fs'), zlib = require('zlib');
function crc32(b){let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}
  let r=0xffffffff;for(const x of b)r=t[(r^x)&255]^(r>>>8);return(r^0xffffffff)>>>0}
function chunk(type,data){const l=Buffer.alloc(4);l.writeUInt32BE(data.length);
  const td=Buffer.concat([Buffer.from(type),data]);const c=Buffer.alloc(4);c.writeUInt32BE(crc32(td));return Buffer.concat([l,td,c])}
function png(size){
  const raw=Buffer.alloc((size*4+1)*size);
  const cx=size/2, R=size*.30, W=size*.075;
  for(let y=0;y<size;y++){raw[y*(size*4+1)]=0;
    for(let x=0;x<size;x++){
      const dx=x+.5-cx, dy=y+.5-cx, d=Math.hypot(dx,dy);
      let a=Math.atan2(dy,dx); // progresso: arco de ~75% a partir do topo
      let t=((a+Math.PI/2)/(2*Math.PI)+1)%1;
      let col=[11,13,18];
      const edge=Math.abs(d-R)-W/2;
      const cov=Math.max(0,Math.min(1,.5-edge));
      if(cov>0){
        const on=t<.75; const g=(x+y)/(2*size);
        const c1=on?[124,245,195]:[35,41,56], c2=on?[90,169,255]:[35,41,56];
        const c=c1.map((v,i)=>v+(c2[i]-v)*g);
        col=col.map((v,i)=>v+(c[i]-v)*cov);
      }
      const o=y*(size*4+1)+1+x*4; raw[o]=col[0];raw[o+1]=col[1];raw[o+2]=col[2];raw[o+3]=255;
    }}
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
for(const s of [180,192,512])fs.writeFileSync(`${__dirname}/icon-${s}.png`,png(s));
console.log('ok');
