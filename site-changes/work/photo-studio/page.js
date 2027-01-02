import{PHOTOS,HANDS,KINDS,SHOOT,PRICES,HERO}from'./photos.js';import{start}from'./paper.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],PI=Math.PI,root=document.body;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const src=f=>`photos/${f}.jpg`,bed=$('#bed');
let W,H,D,G=null,mark,prints=[],shoot=[],hero,shown,kind='',held=null,day=[0,1,2,3],scroll=0,order=1;
try{G=start($('#paper'))}catch(e){console.warn(e)}
if(!G)root.classList.add('flat');

/* ---------- words on the page ---------- */
$('.kinds').innerHTML=[['','All'],...KINDS].map(([k,n])=>`<button type="button" data-k="${k}" aria-pressed="${!k}">${n}</button>`).join('');
$('.cost ul').innerHTML=PRICES.map(([k,n,r,t])=>`<li data-k="${k}"><button type="button" aria-expanded="false"><b>${n}</b><i>₹${r}</i></button><div><p><span>${t}</span><a href="#book">Book this</a></p></div></li>`).join('');
$('#kind').innerHTML=PRICES.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
$('.steps').innerHTML=SHOOT.map(([f,t,s,a])=>`<figure><img src="${src(f)}" alt="${a}" loading="lazy"><figcaption>${t}. ${s}</figcaption></figure>`).join('');

/* ---------- handwriting ---------- */
function write(text,who,w,h,{time,title}={}){
 const s=Math.min(2,(W<700?620:900)/Math.max(w,h)*1),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);
 const x=c.getContext('2d'),[fam,ink,fs]=HANDS[who];x.fillStyle=ink;const m=c.width*.09,mw=c.width-2*m,mh=c.height*(time?.78:.74);
 let size=Math.min(c.width,c.height*1.3)*(time?.15:.135)*fs,L,lh;
 const wrap=()=>{x.font=`${size}px ${fam}`;L=[];let l='';for(const word of text.split(' ')){const t=l?l+' '+word:word;if(x.measureText(t).width>mw&&l){L.push(l);l=word}else l=t}L.push(l);lh=size*(fam=='Apple'?1.75:fam=='Beanie'?1:1.3)};
 for(wrap();(L.length+(title?(w<h*1.1?4:2.2):0)+(time?1.5:0))*lh>mh||L.some(l=>x.measureText(l).width>mw);wrap())size*=.95;
 if(title&&w<h*1.1){const j=title.split(' '),q=Math.ceil(j.length/2);title=[j.slice(0,q).join(' '),j.slice(q).join(' ')]}
 const E=[].concat(title||time||[]),extra=E[0],ts=extra?Math.min(size*(title?2:1.9),size*mw/Math.max(...E.map(e=>x.measureText(e).width))):0,tl=ts*(fam=='Apple'?1.55:1.25),th=E.length*tl;
 const all=th+L.length*lh;let y=(mh-all)/2+c.height*(time?.11:.05);const top=y;x.textBaseline='middle';
 if(extra){x.font=`${ts}px ${fam}`;for(const e of E){x.fillText(e,m,y+tl/2);y+=tl}x.font=`${size}px ${fam}`}
 for(const l of L){x.fillText(l,m,y+lh/2);y+=lh}
 let n=L.length;if(!time){x.textAlign='right';x.font=`${size*.9}px ${fam}`;x.fillText(who=='Venuka'?'Venuka studio':who,c.width-m,Math.min(y+lh*.75,c.height-size*.75));n++}
 const step=(y-top+lh)/Math.max(1,Math.round((y-top+lh)/lh));return{c,lines:[top/c.height,step/c.height,Math.round((y-top+lh)/step),0]}}
function watermark(){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.font='46px Mandali';x.textBaseline='middle';x.fillText('వెనుక',20,64);x.fillText('Venuka',270,64);x.fillText('Venuka',14,192);x.fillText('వెనుక',276,192);return G.texture(c,true)}

const pic=f=>fetch(src(f)).then(r=>r.blob()).then(createImageBitmap);let ask=0;
/* ---------- sheets ---------- */
class Sheet{
 constructor(o){Object.assign(this,{x:0,y:0,z:0,w:100,h:100,rz:0,hx:0,hy:0,hr:0,t:0,tv:0,goal:0,ink:0,k:0,fold:1e6,R:60,sc:1,tilt:0,ty:0,pivot:0,dir:[1,0],border:8,o:order++,lift:0,foc:[.5,.4],here:!1,away:0,peek:0},o)}
 load(){if(this.A||this.wait||!G)return;this.wait=1;pic(this.f).then(im=>{let s=im;const max=this.big?1800:W<700?640:900;if(Math.max(im.width,im.height)>max*1.15){s=document.createElement('canvas');const q=max/Math.max(im.width,im.height);s.width=im.width*q;s.height=im.height*q;s.getContext('2d').drawImage(im,0,0,s.width,s.height)}this.A=G.texture(s);this.asp=im.width/im.height}).catch(()=>{this.wait=0})}
 back(){if(this.B||this.mode||!G)return;const r=write(this.s,this.who,this.w,this.h,this.opt);this.B=G.texture(r.c);this.lines=r.lines}
 forget(){if(this.A&&!this.big){G.drop(this.A);this.A=null;this.wait=0}if(this.B&&!this.mode){G.drop(this.B);this.B=null}}
 up(){return Math.abs(Math.round(this.goal/PI))%2==1}
 step(dt){ // a spring, so the paper overshoots a little
  if(!this.drag){const a=(this.goal-this.t)*52-this.tv*10.5;this.tv+=a*dt;this.t+=this.tv*dt;if(Math.abs(this.goal-this.t)<.0008&&Math.abs(this.tv)<.002){this.t=this.goal;this.tv=0}}
  const face=Math.cos(this.t);this.ink=clamp(this.ink+(face<-.75?dt*(calm?9:.75):face>.2?-9:0));
  const k=clamp(-this.tv*.13,-1,1)-Math.sin(this.t)*.35*Math.sign(this.tv||1);this.k+=(k-this.k)*Math.min(1,dt*14)}
 out(h){const s=Math.abs(Math.sin(this.t)),ext=this.dir[0]?this.w:this.h;return{uPos:[this.x-W/2,H/2-(this.y-scroll),this.z+this.lift+(this.pivot?0:s*ext*.5*this.sc)],uSize:[this.w,this.h],uDir:this.dir,uTilt:[this.tilt,this.ty],uTurn:this.t,uK:this.k/ext*1.5,uPivot:this.pivot,uRz:this.rz,uScale:this.sc,uFold:this.fold,uR:this.R,tA:this.A,tB:this.B,uHasA:this.A?1:0,uAspA:this.asp||1,uAspB:this.aspB||1,uMode:this.mode?1:0,uInk:this.ink,uHeld:h||0,uBorder:this.border,uFocus:this.foc,uLines:this.lines||[0,1,1,0],uShade:1-(h||0)}}
}
const top=e=>e.getBoundingClientRect().top+scrollY;

/* ---------- where things lie ---------- */
function build(){
 hero=new Sheet({f:'12',big:1,border:0,s:HERO,who:'Ammamma',opt:{title:'Every photo has a back.'},foc:[.36,.3],o:0});hero.load();
 prints=PHOTOS.map(([f,a,g,s,who,alt],i)=>{const p=new Sheet({f,a,g,s,who,alt,i});const b=document.createElement('button');b.type='button';b.className='print';b.innerHTML=`<img src="${G?'data:,':src(f)}" alt="" loading="lazy"><span>${s} ${who=='Venuka'?'':who}</span>`;if(G)b.firstChild.remove();b.p=p;p.b=b;name(p);bed.append(b);return p});
 shoot=SHOOT.map(([f,time,s],i)=>new Sheet({f,s,who:'Venuka',opt:{time},i,foc:[.5,.35]}));
 shown=new Sheet({f:'02',mode:1,foc:[.5,.4],at:0});
 let a=[];const c={'12':0};fetch('credits.json').then(r=>r.json()).then(j=>$('#credits').textContent=j.join(', ')).catch(()=>{})}
function name(p){p.b.setAttribute('aria-label',p.up()?`Back of the photo: ${p.s} ${p.who=='Venuka'?'':'Written by '+p.who+'.'}`:`Photo: ${p.alt}. Pick up`);if(!G)p.b.setAttribute('aria-pressed',p.up())}
function layout(first){
 W=root.clientWidth;H=innerHeight;D=Math.max(W,H)*1.35;
 const list=prints.filter(p=>!kind||p.g==kind),small=W<760;let y=small?16:40,i=0,r=0;
 const put=(p,cx,cy,h,rz)=>{let w=h*p.a;p.w=Math.round(w);p.h=Math.round(h);p.hx=cx;p.hy=cy;p.hr=rz;p.border=small?6:9};
 if(small){while(i<list.length){const m=r%4,p=list[i],q=list[i+1];
   if(p.a>1.1&&m!=1||!q){const w=W*(m==2?.72:.88),h=w/p.a;put(p,m==2?W*.6:W*.49,y+h/2,h,(rnd(i)-.5)*.11);y+=h+18;i++}
   else{const sh=W*1.0/(p.a+q.a),h=Math.min(sh,W*.78);const wa=h*p.a,wb=h*q.a,g=(W-wa-wb)/2;put(p,g+wa/2-2,y+h/2,h,(rnd(i)-.5)*.1);put(q,W-g-wb/2+2,y+h/2+22,h*.96,(rnd(i+9)-.5)*.13);y+=h+44;i+=2}r++}}
 else{const base=clamp(W*.265,230,430);while(i<list.length){const S=[1.18,.86,1.02,.78,1.1][r%5],row=[];let w=0;while(i<list.length&&w<W*(.84)){const h=base*S*(.84+.34*rnd(i*3+r));row.push([list[i],h]);w+=h*list[i].a;i++}
   let gap=(W-w)/(row.length+1),mx=Math.max(...row.map(e=>e[1]));if(gap<-20){const q=(W+20*row.length)/w;row.forEach(e=>e[1]*=q);w*=q;gap=(W-w)/(row.length+1);mx*=q}
   let x=Math.min(gap,120)*(r%2?1.5:.6);if(gap>120)x=(W-w-60*(row.length-1))/2;
   const g2=row.length>1?Math.min((W-w-2*Math.max(x,-20))/(row.length-1),60):0;
   row.forEach(([p,h],n)=>{const pw=h*p.a;put(p,x+pw/2,y+mx/2+(rnd(p.i*7)-.5)*Math.max(50,mx-h),h,(rnd(p.i*5+1)-.5)*.2);x+=pw+g2});y+=mx*.97+20;r++}}
 bed.style.height=y+30+'px';const by=top(bed);
 prints.forEach(p=>{const on=list.includes(p);p.off=!on;p.b.hidden=!on;if(on){p.hy+=by;p.b.style.cssText=`width:${p.w}px;height:${p.h}px;transform:translate(${p.hx-p.w/2}px,${p.hy-by-p.h/2}px) rotate(${-p.hr}rad)`}
  if(G&&p.B){G.drop(p.B);p.B=null}if(first!==2&&p.here&&!on)p.away=1});
 // the one shoot
 const ss=small?Math.min(W-40,(H-130)*.47):0;shoot.forEach(p=>{if(small){p.w=Math.round(W-40);p.h=Math.round((H-150)/2);p.dir=[0,-1];p.pivot=p.h/2}else{p.h=Math.round(Math.min(H*.68,W*.42));p.w=Math.round(Math.min(p.h*.92,W*.42));p.dir=[1,0];p.pivot=p.w/2}p.border=small?7:11;if(p.B){G.drop(p.B);p.B=null}});
 if(hero.B){G.drop(hero.B);hero.B=null}hero.sized=0;measure();
 if(G){const c=$('#paper'),q=Math.min(devicePixelRatio||1,small?2:1.6)*quality;c.width=W*q;c.height=c.clientHeight*q;px=q}
}
let quality=1;
function measure(){const e=$('#shown'),b=e.getBoundingClientRect();shown.h=Math.min(b.height,b.width/1.15);shown.w=shown.h*1.25>b.width?b.width:shown.h*1.25;shown.x=b.left+b.width/2;shown.y=b.top+scrollY+b.height/2;shown.rz=-.05;
 day=[top($('.shoot'))-H*2.2,top($('.shoot'))+H*1.5,top($('.cost'))+H*.1,top($('.book'))-30];nightfall=day[3]-H*.3;
}
let px=1,nightfall=0;

/* ---------- every frame ---------- */
let last=0,vel=0,T=0;
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(.033,(now-last)/1000||.016);slow=mix(slow,now-last,.04);last=now;tick(dt);
 if(slow>26&&quality>.55&&++bad>50){quality*=.8;bad=0;slow=16;const c=$('#paper');px*=.8;c.width=W*px;c.height=c.clientHeight*px}}
let slow=16,bad=0;
function tick(dt){
 if(!G)return;T+=calm?0:dt;const s=scrollY,ch=$('#paper').clientHeight;vel=mix(vel,(s-scroll)/Math.max(dt,.008),.2);scroll=s;const list=[];const Hh=H;H=ch;D=Math.max(W,H)*1.35;
 const near=(y,h,m=1)=>y+h/2>s-H*m&&y-h/2<s+H*(1+m);
 // the first photo
 const f=$('.front'),fh=f.offsetHeight-Hh,g=clamp(s/fh);f.classList.toggle('off',g>.03);
 if(s<f.offsetHeight+50){const small=W<760,t=clamp((g-.05)/.62),a=ease(t);hero.back();
  const w0=small?W:Math.max(W,1),h0=small?Hh*.66:Hh,w1=small?W-28:Math.min(W*.74,Hh*.74*1.5),h1=small?Hh*.62:w1/1.5;
  hero.w=mix(w0,w1,a);hero.h=mix(h0,h1,a);if(!hero.sized||Math.abs(hero.sized-w1/h1)>.01){hero.sized=w1/h1;const q=[hero.w,hero.h];[hero.w,hero.h]=[w1,h1];if(hero.B)G.drop(hero.B);hero.B=null;hero.back();[hero.w,hero.h]=q}
  hero.t=a*PI;hero.tv=0;hero.k=-Math.sin(a*PI)*1.15;hero.rz=mix(0,.045,a);hero.tilt=Math.sin(a*PI)*-.22;hero.z=0;hero.border=mix(0,small?7:12,clamp(t*5));
  hero.ink=clamp((g-.55)/.3);hero.x=W/2;const pin=Math.min(s,fh);hero.y=pin+mix(h0/2,Hh*.53,a);hero.lift=-Math.sin(a*PI)*W*(small?.1:.22);
  const diag=(hero.w*.5+hero.h*.5*.8)/1.2806,br=calm?0:Math.sin(T*1.5)*.5+.5;hero.R=small?26:46;
  const open=(small?62:128)+br*(small?12:22)+(hero.hov||0)*60;hero.fold=t>0?mix(diag-open,diag+80,clamp(t*3)):diag-open-g*900;if(t>.34)hero.fold=1e6;
  list.push([hero,0])}
 // the bed
 for(const p of prints){if(p.off&&!p.away)continue;const seen=near(p.hy,p.h,.9);if(p.off&&!seen){p.away=0;p.here=0;continue}
  if(!seen&&p!==held){if(!near(p.hy,p.h,3))p.forget();if(!near(p.hy,p.h,.9)){p.here&&near(p.hy,p.h,1)||(0);continue}}
  p.load();
  if(!p.here){if(p.hy-p.h*.3<s+H*(calm?2:.94)){p.here=1;p.o=order++;if(calm||p.hy<s-H*.2){p.x=p.hx;p.y=p.hy;p.rz=p.hr;p.p=1}else{p.p=0;const r=rnd(p.i+40);p.sx=p.hx+(r-.5)*W*.5;p.sy=p.hy+H*.35;p.sr=p.hr+(r-.5)*2.4;p.t=p.goal+(r>.5?-1:1)*PI*(r>.72||r<.25?2:1);p.tv=0;if(p.turnIn==null)p.turnIn=1}}else continue}
  if(p.p<1){p.p=Math.min(1,p.p+dt/1.05);const e=1-(1-p.p)**3;p.x=mix(p.sx,p.hx,e);p.y=mix(p.sy,p.hy,e);p.rz=mix(p.sr,p.hr,e);p.z=(1-e)*D*.42}
  else if(p===held||p.hold>.002){const to=p===held?1:0;p.hold=(p.hold||0)+(to-(p.hold||0))*Math.min(1,dt*(calm?60:8));const e=p.hold,z=180,fit=Math.min(W*.88/p.w,(Hh-150)/p.h,4)*(D-z)/D;p.x=mix(p.hx,W/2,e);p.y=mix(p.hy,s+(Hh-62)/2+8,e);p.rz=mix(p.hr,0,e);p.z=z*e;p.sc=mix(1,fit,e);p.lift=Math.sin(e*PI)*60}
  else{const q=Math.min(1,dt*7);p.hold=0;p.sc=1;p.lift=0;const gx=p.off?p.hx+(p.hx>W/2?1:-1)*W:p.hx;p.x+=(gx-p.x)*q;p.y+=(p.hy-p.y)*q;p.rz+=(p.hr-p.rz)*q;p.z+=(0-p.z)*q;if(p.off&&(p.x<-p.w||p.x>W+p.w)){p.away=0;p.here=0}}
  p.step(dt);if(Math.cos(p.t)<.7)p.back();
  p.peek+=((p.hov&&!p.drag&&!held?1:0)-p.peek)*Math.min(1,dt*9);const dg=(p.w+p.h*.8)/2/1.2806;p.R=Math.min(p.w,p.h)*.1;p.fold=dg-p.peek*Math.min(p.w,p.h)*.34+(1-p.peek)*2;if(p.peek<.01||Math.cos(p.t)<.9)p.fold=1e6;
  // the draught you make by scrolling
  if(!calm&&!p.hold)p.k+=clamp(vel/9000,-.25,.25)*Math.sin(T*9+p.i)*.5;
  list.push([p,p.hold||0])}
 // one shoot, like a notebook
 const q=$('.shoot'),qt=top(q),qh=q.offsetHeight-Hh;if(s>qt-H*1.2&&s<qt+q.offsetHeight+50){const small=W<760,pin=clamp(s-qt,0,qh),u=clamp(pin/qh)*4.9-.35,r=u-4>=-.25;q.classList.toggle('done',u>3.9);
  shoot.forEach((p,i)=>{p.load();const a=ease(clamp((u-i)/.8));if(a>.1)p.back();p.t=a*PI;p.ink=clamp((u-i-.62)/.3);p.k=-Math.sin(a*PI)*1.25*Math.cos(a*PI*.5+.3);p.x=small?W/2:W/2;p.y=qt+pin+(small?Hh*.5+48:Hh*.56);p.rz=(rnd(i+77)-.5)*(small?.03:.05)*(1-.5*a);p.z=(a<.5?4-i:i)*1.2+Math.sin(a*PI)*6;list.push([p,0])})}
 // prices
 if(near(shown.y,shown.h)){if(!shown.A){shown.load()}shown.step(dt);list.push([shown,0])}
 // lowest first; anything lifted goes on top
 const L=list.map(([p,h])=>{const fl=Math.abs(Math.sin(p.t))>.02||p.p<1;const o=p.out(h);if(prints.includes(p)){const rank=p.o;o.key=(h>.01?1e6:fl?5e5:0)+rank}else o.key=p===hero?-1:1e5+p.z;return o}).sort((a,b)=>a.key-b.key);
 L.forEach((o,i)=>{if(o.key>=0&&o.key<1e5||o.key>=5e5)o.uPos[2]+=i*.8});
 const dim=held?.72:0;hold=hold==null?dim:hold+(dim-hold)*Math.min(1,dt*8);
 G.frame({uT:T,uNight:nightfall,uRes:[W,H],uScroll:s,uStops:day,uPx:px,uDim:hold,uD:D},L,mark);H=Hh}
let hold;

/* ---------- hands ---------- */
const say=t=>$('#live').textContent=t;
function flip(p,d=1){p.goal=(Math.round(p.goal/PI)+d)*PI;p.o=order++;name(p)}
function pick(p){if(!G){flip(p);return}held=p;p.hold=p.hold||.003;p.from=document.activeElement;root.classList.add('held');label();setTimeout(()=>$('#turn').focus({preventScroll:true}),30)}
function label(){$('#turn').textContent=held.up()?'See the front':'Read the back';say(held.up()?`${held.s} ${held.who}`:held.alt)}
function drop(){if(!held)return;const p=held;held=null;p.o=order++;root.classList.remove('held');name(p);p.b.focus({preventScroll:true})}
function go(d){const l=prints.filter(p=>!p.off),n=l[(l.indexOf(held)+d+l.length)%l.length],old=held;old.o=order++;name(old);if(!n.here){n.here=1;n.p=1;n.x=n.hx;n.y=n.hy;n.rz=n.hr;n.t=n.goal}n.p=1;scrollTo({top:n.hy-H/2,behavior:'instant'});held=n;n.hold=.003;n.x=W/2+d*W;label()}
let ptr=null;
function down(e,p,el){if(e.button||ptr)return;ptr={id:e.pointerId,p,x:e.clientX,y:e.clientY,t0:p.p<1?p.goal:p.t,lx:e.clientX,lt:e.timeStamp,v:0,el}}
addEventListener('pointermove',e=>{if(!ptr||e.pointerId!=ptr.id)return;const dx=e.clientX-ptr.x,p=ptr.p;if(!ptr.on&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(e.clientY-ptr.y)){ptr.on=1;if(p!==hero){p.drag=1;p.o=order++}try{ptr.el.setPointerCapture(e.pointerId)}catch{}}
 if(!ptr.on)return;const w=(p.w||200)*(p.sc||1),dt=Math.max(1,e.timeStamp-ptr.lt);ptr.v=mix(ptr.v,(e.clientX-ptr.lx)/dt,.5);
 if(p===hero){scrollBy({top:-(e.clientX-ptr.lx)*2.2,behavior:'instant'})}else{const t=ptr.t0-dx/Math.max(w,150)*PI*.95;p.tv=mix(p.tv,(t-p.t)/dt*1000,.4);p.t=t}ptr.lx=e.clientX;ptr.lt=e.timeStamp});
function up(e){if(!ptr||e.pointerId!=ptr.id)return;const{p,on,v}=ptr;if(on){if(p!==hero){p.drag=0;const w=Math.max((p.w||200)*(p.sc||1),150);p.goal=Math.round((p.t-v*170/w*PI)/PI)*PI;p.goal=clamp(p.goal,ptr.t0-PI,ptr.t0+PI);p.goal=Math.round(p.goal/PI)*PI;name(p);if(held)label()}noclick=e.timeStamp}ptr=null}
addEventListener('pointerup',up);addEventListener('pointercancel',up);let noclick=-1e3;
bed.addEventListener('pointerdown',e=>{const b=e.target.closest('.print');if(b)down(e,b.p,b)});
bed.addEventListener('click',e=>{const b=e.target.closest('.print');if(b&&e.timeStamp-noclick>60)pick(b.p)});
for(const[t,v]of[['pointerover',1],['pointerout',0]])bed.addEventListener(t,e=>{const b=e.target.closest('.print');if(b&&e.pointerType=='mouse')b.p.hov=v});
bed.addEventListener('dragstart',e=>e.preventDefault());
const hb=$('.hero-btn'),turnHero=()=>{const f=$('.front');scrollTo({top:scrollY>50?0:(f.offsetHeight-H)*.93,behavior:'instant'==calm?'instant':'auto'});};
function glide(to,ms=1900){if(calm)return scrollTo({top:to,behavior:'instant'});const a=scrollY,t0=performance.now();let on=1;const stop=()=>on=0;for(const k of['wheel','pointerdown','keydown'])addEventListener(k,stop,{once:true,passive:true});addEventListener('touchstart',stop,{once:true,passive:true});(function f(n){if(!on)return;const t=clamp((n-t0)/ms);scrollTo({top:mix(a,to,ease(t)),behavior:'instant'});if(t<1)requestAnimationFrame(f)})(t0)}
const heroTurn=e=>{if(e&&e.timeStamp-noclick<60)return;const f=$('.front');glide(scrollY>f.offsetHeight*.25?0:(f.offsetHeight-H)*.93)};
hb.addEventListener('pointerdown',e=>down(e,hero,hb));hb.addEventListener('click',heroTurn);$('.corner').onclick=heroTurn;
hb.addEventListener('pointerenter',()=>hero.hov=1);hb.addEventListener('pointerleave',()=>hero.hov=0);
$('.catch').addEventListener('pointerdown',e=>held&&down(e,held,$('.catch')));$('.catch').addEventListener('click',e=>{if(e.timeStamp-noclick>60){const p=held,x=Math.abs(e.clientX-W/2)<p.w*p.sc/2&&Math.abs(e.clientY-(H-62)/2)<p.h*p.sc/2;if(x){flip(p);label()}else drop()}});
$('.catch').addEventListener('wheel',drop,{passive:true});
$('#turn').onclick=()=>{flip(held);label()};$('#down').onclick=drop;$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
addEventListener('keydown',e=>{if(!held)return;if(e.key=='Escape')drop();else if(e.key=='ArrowRight')go(1);else if(e.key=='ArrowLeft')go(-1);else if(e.key=='Tab'){const b=$$('.hand button'),i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}});
$('#wave').onclick=e=>{const l=prints.filter(p=>!p.off),to=!l.filter(p=>p.up()).length>l.length/2?0:l.some(p=>!p.up());l.forEach(p=>{if(p.up()!=to)setTimeout(()=>flip(p),calm?0:Math.abs(p.hy-scrollY-H)*.55+p.hx*.25)});e.target.textContent=to?'Turn them back':'Turn them all over'};
$('.kinds').onclick=e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.k;$$('.kinds button').forEach(x=>x.setAttribute('aria-pressed',x==b));layout();$('#wave').textContent='Turn them all over';say(prints.filter(p=>!p.off).length+' photos')};
function price(li,quiet){if(li.classList.contains('on')&&!quiet)return;$$('.cost li').forEach(x=>{x.classList.toggle('on',x==li);$('button',x).setAttribute('aria-expanded',x==li)});const f=PRICES.find(p=>p[0]==li.dataset.k)[4];if(!G){$('#shown').style.backgroundImage=`url(${src(f)})`;return}if(quiet)return;
 const no=++ask;pic(f).then(im=>{if(no!=ask)return;const t=G.texture(im),a=im.width/im.height,hid=shown.up()?'A':'B';if(shown[hid])G.drop(shown[hid]);shown[hid]=t;if(hid=='A')shown.asp=a;else shown.aspB=a;shown.goal+=PI})}
$('.cost ul').addEventListener('click',e=>{const li=e.target.closest('li');if(e.target.closest('a'))$('#kind').value=li.dataset.k;else if(li)price(li)});
$('form').onsubmit=e=>{e.preventDefault();const bad=!$('#who').value.trim()?'who':$('#phone').value.replace(/\D/g,'').length<10?'phone':'';$('.err').textContent=bad=='who'?'Please write your name.':bad?'Please write a phone number with 10 digits.':'';if(bad)return $('#'+bad).focus();$('.sheet').classList.add('sent');$('.blank').focus({preventScroll:true});e.target.reset()};
$('#again').onclick=()=>{$('.sheet').classList.remove('sent');$('#who').focus({preventScroll:true})};
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=$(a.hash);scrollTo({top:a.hash=='#top'?0:top(t)+(a.hash=='#prices'?H*.03:a.hash=='#photos'?-84:0),behavior:calm?'instant':'smooth'})}));

if(G)$('#paper').addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.add('flat')}),$('#paper').addEventListener('webglcontextrestored',()=>location.reload());
build();price($('.cost li'),1);
Promise.all(['Apple','Beanie','Salva','Rainbow','Grace','Mandali'].map(f=>document.fonts.load(`40px ${f}`,f=='Mandali'?'Veవె':'Aa').catch(()=>{}))).then(()=>{if(G)mark=watermark();layout(1);requestAnimationFrame(frame);root.classList.add('ready');window.ready=1});
let rw=0;addEventListener('resize',()=>{if(Math.abs(innerWidth-rw)>1||Math.abs(innerHeight-H)>160){rw=innerWidth;layout()}});rw=innerWidth;
new ResizeObserver(()=>{if(W)clearTimeout(window.rt),window.rt=setTimeout(measure,60)}).observe($('main'));
window.venuka={tick,get prints(){return prints},get held(){return held}};
