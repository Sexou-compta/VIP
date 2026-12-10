/* SeXou board — shared renderer (teacher + students) */
const FONT='Cairo, Tahoma, "Segoe UI", sans-serif';
const AR=/[\u0600-\u06FF]/;
const mctx=document.createElement('canvas').getContext('2d');
const SX_IMGS=new Map(),SX_ASSETS={};
let SX_onImg=()=>{};
function dSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
function measure(o){mctx.font=`${o.b?700:400} ${o.fs}px ${FONT}`;const lines=(o.s||' ').split('\n');const ws=lines.map(l=>mctx.measureText(l||' ').width);return{lines,ws,w:Math.max(20,...ws),h:lines.length*o.fs*1.35}}
const tSize=o=>({w:o.cw.reduce((a,b)=>a+b,0),h:o.rh*(o.cells.length+(o.title?1:0))});
function bbox(o){
 if(o.t==='pen'){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of o.pts){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}const p=o.w/2;return{x:a-p,y:b-p,w:c-a+2*p,h:d-b+2*p}}
 if(o.x1!==undefined){const p=o.w/2;return{x:Math.min(o.x1,o.x2)-p,y:Math.min(o.y1,o.y2)-p,w:Math.abs(o.x2-o.x1)+2*p,h:Math.abs(o.y2-o.y1)+2*p}}
 if(o.t==='text'){const m=measure(o);return{x:o.x,y:o.y,w:m.w,h:m.h}}
 if(o.t==='table'){const s=tSize(o);return{x:o.x,y:o.y,w:s.w,h:s.h}}
 return{x:o.x,y:o.y,w:o.w,h:o.h}
}
// الورقة: حدود ثابتة، والتلاميذ يشوفوها كاملة ديما
const SX_SHEET={x:0,y:0,w:1000,h:1550};
function drawBg(c,bg,x,y,w,h,lw){
 const dk=bg==='dark',S=SX_SHEET;
 c.fillStyle=dk?'#0b0c0e':'#c9ced8';c.fillRect(x,y,w,h);
 c.save();c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=18;c.fillStyle=dk?'#16181b':'#ffffff';c.fillRect(S.x,S.y,S.w,S.h);c.restore();
 if(bg!=='grid'&&bg!=='lines'&&bg!=='dark')return;
 c.save();c.beginPath();c.rect(S.x,S.y,S.w,S.h);c.clip();const x2=Math.min(x+w,S.x+S.w),y2=Math.min(y+h,S.y+S.h);x=Math.max(x,S.x);y=Math.max(y,S.y);w=x2-x;h=y2-y;if(w<=0||h<=0){c.restore();return}
 const s=40;c.strokeStyle=dk?'#262a2f':(bg==='grid'?'#e4e7ec':'#d9dee8');c.lineWidth=lw;c.beginPath();
 for(let yy=Math.floor(y/s)*s;yy<y+h;yy+=s){c.moveTo(x,yy);c.lineTo(x+w,yy)}
 if(bg!=='lines')for(let xx=Math.floor(x/s)*s;xx<x+w;xx+=s){c.moveTo(xx,y);c.lineTo(xx,y+h)}
 c.stroke();c.restore();
}
function getImg(src){if(src&&src[0]==='@'){const d=SX_ASSETS[src.slice(1)];if(!d)return null;src=d}let i=SX_IMGS.get(src);if(!i){i=new Image();i.onload=()=>SX_onImg();i.src=src;SX_IMGS.set(src,i)}return i}
function drawObj(c,o){
 c.save();c.strokeStyle=c.fillStyle=o.c;c.lineCap=c.lineJoin='round';
 switch(o.t){
 case'pen':{c.globalAlpha=o.hl?.35:1;c.lineWidth=o.w;const p=o.pts;
  if(p.length<3){c.beginPath();c.arc(p[0][0],p[0][1],o.w/2,0,7);c.fill();if(p.length===2){c.beginPath();c.moveTo(...p[0]);c.lineTo(...p[1]);c.stroke()}break}
  c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2)}c.lineTo(...p[p.length-1]);c.stroke();break}
 case'line':case'arrow':{c.lineWidth=o.w;c.beginPath();c.moveTo(o.x1,o.y1);c.lineTo(o.x2,o.y2);c.stroke();
  if(o.t==='arrow'){const a=Math.atan2(o.y2-o.y1,o.x2-o.x1),L=Math.max(12,o.w*4.5);c.beginPath();c.moveTo(o.x2,o.y2);c.lineTo(o.x2-L*Math.cos(a-.42),o.y2-L*Math.sin(a-.42));c.lineTo(o.x2-L*Math.cos(a+.42),o.y2-L*Math.sin(a+.42));c.closePath();c.fill()}break}
 case'rect':c.lineWidth=o.w;c.strokeRect(Math.min(o.x1,o.x2),Math.min(o.y1,o.y2),Math.abs(o.x2-o.x1),Math.abs(o.y2-o.y1));break;
 case'ellipse':c.lineWidth=o.w;c.beginPath();c.ellipse((o.x1+o.x2)/2,(o.y1+o.y2)/2,Math.abs(o.x2-o.x1)/2||.1,Math.abs(o.y2-o.y1)/2||.1,0,0,7);c.stroke();break;
 case'text':{const m=measure(o);c.font=`${o.b?700:400} ${o.fs}px ${FONT}`;c.textBaseline='top';
  m.lines.forEach((l,i)=>{const ar=AR.test(l);c.direction=ar?'rtl':'ltr';c.textAlign=ar?'right':'left';c.fillText(l,ar?o.x+m.w:o.x,o.y+i*o.fs*1.35+o.fs*.08)});break}
 case'img':{const i=getImg(o.src);if(i&&i.complete&&i.naturalWidth)c.drawImage(i,o.x,o.y,o.w,o.h);else{c.globalAlpha=.15;c.fillRect(o.x,o.y,o.w,o.h)}break}
 case'table':drawTable(c,o);break;
 }
 c.restore();
}
const NUM=/^[\d\s.,\-+%()/×*=]+$/;
const TOT=/^\s*(\d+\s*-|المجموع|مجموع الأصول|مجموع الخصوم|مجموع رؤوس|مجموع التوزيع|قدرة التمويل الذاتي|التمويل الذاتي|هامش الربح|النتيجة العملياتية|النتيجة المالية|النتيجة العادية|النتيجة الصافية للأنشطة|النتيجة غير العادية|صافي نتيجة|النتيجة التحليلية|سعر التكلفة|تكلفة شراء|تكلفة إنتاج|تكلفة وحدة العمل|الرصيد بعد التسوية)/;
const SEC=/^\s*(الأصول غير الجارية|الأصول الجارية|رؤوس الأموال الخاصة|الخصوم غير الجارية|الخصوم الجارية|التوزيع الثانوي|الاستخدامات الثابتة|الأصول المتداولة|الموارد الثابتة|الخصوم المتداولة)\s*:?\s*$/;
function fmtNum(s,raw){if(raw)return s;const t=s.trim();if(!/^-?[\d\s,]+(\.\d+)?$/.test(t))return s;const n=t.replace(/[\s,]/g,''),[a,b]=n.split('.');if(a.replace('-','').length<4)return s;return a.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(b?'.'+b:'')}
function cellText(c,s,x,y,w,h,fs,bold,center,raw){
 if(!s)return;const num=NUM.test(s);if(num){s=fmtNum(s,raw);bold=true}let f=fs;c.font=`${bold?700:400} ${f}px ${FONT}`;
 while(f>8&&c.measureText(s).width>w-12){f-=1;c.font=`${bold?700:400} ${f}px ${FONT}`}
 const ar=AR.test(s);c.direction=ar?'rtl':'ltr';c.textBaseline='middle';
 if(center||num){c.textAlign='center';c.fillText(s,x+w/2,y+h/2+1)}else{c.textAlign='right';c.direction='rtl';c.fillText(s,x+w-7,y+h/2+1)}
}
function drawTable(c,o){
 const{w}=tSize(o);let y=o.y;c.lineWidth=1.5;const lightInk=/^#(f|e|d)/i.test(o.c);
 if(o.title){c.fillStyle=lightInk?'#16181b':'#ffffff';c.fillRect(o.x,y,w,o.rh);c.fillStyle='#e6007e';cellText(c,o.title,o.x,y,w,o.rh,o.fs*1.1,true,true);y+=o.rh}
 const raw=o.cells[0].map(h=>/^\s*(ح\/.*|السنة|السنوات|المدة|رقم الحساب)\s*$/.test(h||''));
 o.cells.forEach((row,r)=>{let right=o.x+w;const tot=r>0&&TOT.test(row[0]||'');
  row.forEach((s,i)=>{const cw=o.cw[i]||100,l=right-cw;
   if(r===0){c.fillStyle=o.c;c.fillRect(l,y,cw,o.rh)}else{c.fillStyle=lightInk?'#16181b':'#ffffff';c.fillRect(l,y,cw,o.rh);if(tot){c.fillStyle='rgba(230,0,126,.13)';c.fillRect(l,y,cw,o.rh)}}
   c.strokeStyle=o.c;c.strokeRect(l,y,cw,o.rh);c.fillStyle=r===0?(lightInk?'#111':'#fff'):o.c;cellText(c,s,l,y,cw,o.rh,o.fs,r===0||tot||(r>0&&SEC.test(s||'')),r===0,raw[i]);right=l});
  y+=o.rh});
}

function drawSpot(c,sp,x0,y0,ww,hh,z){
 if(!(sp&&sp.w>2&&sp.h>2))return;const rr=Math.min(18,sp.w/4,sp.h/4),rp=()=>{c.beginPath();c.roundRect?c.roundRect(sp.x,sp.y,sp.w,sp.h,rr):c.rect(sp.x,sp.y,sp.w,sp.h)};
 c.save();c.fillStyle='rgba(8,8,12,.74)';c.beginPath();c.rect(x0,y0,ww,hh);c.roundRect?c.roundRect(sp.x,sp.y,sp.w,sp.h,rr):c.rect(sp.x,sp.y,sp.w,sp.h);c.fill('evenodd');
 c.shadowColor='#ff4fa7';c.shadowBlur=22;c.strokeStyle='#ff4fa7';c.lineWidth=3/z;rp();c.stroke();c.restore();
}
function drawLaser(c,laser,z,now){
 if(!laser.length)return;c.save();c.lineCap=c.lineJoin='round';c.shadowColor='#ff2d55';c.shadowBlur=14;
 for(let i=1;i<laser.length;i++){const a=laser[i-1],b=laser[i];if(b.t-a.t>120)continue;c.globalAlpha=Math.max(0,1-(now-b.t)/750);c.strokeStyle='#ff2d55';c.lineWidth=5/z;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
 const l=laser[laser.length-1];c.globalAlpha=1;c.fillStyle='#ff2d55';c.beginPath();c.arc(l.x,l.y,6/z,0,7);c.fill();c.restore();
}
