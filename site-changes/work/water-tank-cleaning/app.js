{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
let vw=innerWidth,vh=innerHeight;
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-vh))};

/* the roof: one big picture, a hole with live water, a ring and a loose lid.
   All places are in picture units, taken from the 3D scene they were drawn in. */
const top_=$('#top'),world=$('.world'),lid=$('.lid'),hole=$('.hole'),ring=$('.ring'),hint=$('.hint');
const SC={wide:{w:14,h:12,cx:0,cy:.22,ox:-3.58,oy:1.36,R:1.03,sx:4.33,sy:-1.07,sr:.88},tall:{w:10,h:16,cx:0,cy:-2.04,ox:-2.22,oy:3.74,R:.73,sx:1.78,sy:-.72,sr:1.05}};
let S,k,base={},lp={x:0,y:0,t:0},opened=false,held=null,lidAnim=null;
const U=(x,y)=>[(x-S.cx+S.w/2)*k,(S.cy+S.h/2-y)*k];
function layout(){
 vw=document.documentElement.clientWidth;vh=$('#top .stage').clientHeight;
 const tall=vw/vh<.85;S=tall?SC.tall:SC.wide;
 k=tall?Math.min(vw/6.5,Math.max((vh-200)/7.3,vw/9.6)):Math.min(vw/10.2,vh/6.3);
 if(!tall)k=Math.max(k,vw/14,vh/12);
 world.style.width=S.w*k+'px';world.style.height=S.h*k+'px';
 base.x=vw/2-S.w*k/2;base.y=tall?-(S.cy+S.h/2-5.93)*k:vh/2-S.h*k/2;
 const[ox,oy]=U(S.ox,S.oy);base.ox=ox;base.oy=oy;
 for(const e of[hole,ring]){e.style.left=ox+'px';e.style.top=oy+'px'}
 hole.style.width=hole.style.height=.86*S.R*k+'px';ring.style.width=2.3*S.R*k+'px';
 const[sx,sy]=U(S.sx,S.sy);base.sx=sx;base.sy=sy;base.lw=1.06*S.R*k;base.sw=1.06*S.sr*k;
 if(!held&&!lidAnim){lp.x=opened?sx:ox;lp.y=opened?sy:oy;lp.t=opened?1:0}
 putLid();
 hint.style.left=base.x+ox+S.R*k*.95+(tall?20:30)+'px';hint.style.top=base.y+oy+S.R*k*(tall?1.15:.98)+'px';
 zoom();
}
function putLid(){lid.style.left=lp.x+'px';lid.style.top=lp.y+'px';lid.style.width=mix(base.lw,base.sw,lp.t)+'px';
 lid.firstElementChild.style.transform=`rotate(${(lp.x-base.ox)/Math.max(1,base.lw)*70}deg)`}
function openLid(fast){if(opened)return;opened=true;top_.classList.add('open');lid.setAttribute('aria-label','The lid is off');splash(W1);
 const a={...lp},t0=performance.now(),d=calm||fast?250:950;
 const step=n=>{const t=clamp((n-t0)/d),e=1-Math.pow(1-t,3);lp.x=mix(a.x,base.sx,e);lp.y=mix(a.y,base.sy,e)-Math.sin(t*Math.PI)*base.lw*.5;lp.t=e;putLid();lidAnim=t<1?requestAnimationFrame(step):null};lidAnim=requestAnimationFrame(step)}
function zoom(){const p=prog(top_);if(p>.02&&!opened)openLid(true);
 const q=clamp((p-.06)/.86),r=.38*S.R*k;
 const far=Math.hypot(vw,vh)/2*1.08/r,z=Math.exp(Math.log(far)*Math.pow(q,1.25));
 const fx=base.x+base.ox,fy=base.y+base.oy,e=ease(clamp(q*1.5)),cx=mix(fx,vw/2,e),cy=mix(fy,vh/2,e);
 world.style.transform=`translate(${cx-base.ox*z}px,${cy-base.oy*z}px) scale(${z})`;
 $('.intro').style.opacity=1-clamp(q*5);hint.style.visibility=q>0?'hidden':'';
 $('#top .stage').style.visibility=p>=1?'hidden':''}
lid.addEventListener('pointerdown',e=>{if(opened)return;held={x:e.clientX,y:e.clientY,a:lp.x,b:lp.y,m:0};lid.setPointerCapture(e.pointerId);lid.classList.add('held')});
lid.addEventListener('pointermove',e=>{if(!held)return;const dx=e.clientX-held.x,dy=e.clientY-held.y;held.m=Math.hypot(dx,dy);lp.x=held.a+dx;lp.y=held.b+dy;putLid();if(held.m>base.lw*.55)drop()});
const drop=()=>{if(!held)return;held=null;lid.classList.remove('held');openLid()};
lid.addEventListener('pointerup',drop);lid.addEventListener('pointercancel',drop);lid.addEventListener('click',()=>openLid());

/* live water, drawn small and stretched */
const mk=id=>{const c=$(id);c.width=c.height=420;return{c,x:c.getContext('2d'),r:[]}},W1=mk('#water'),W2=mk('#water2');
const N=92,net=document.createElement('canvas');net.width=net.height=N;const nx=net.getContext('2d'),px=nx.createImageData(N,N);let netT=-1;
function light(t){if(t-netT<.045&&netT>=0)return;netT=t;const d=px.data,T=t*.55+23;
 for(let y=0,o=0;y<N;y++)for(let x=0;x<N;x++,o+=4){const u=x/N*6.283*1.25-250,v=y/N*6.283*1.25-250;let a=u,b=v,c=1;
  for(let n=1;n<5;n++){const q=T*(1-3.5/n),A=u+Math.cos(q-a)+Math.sin(q+b);b=v+Math.sin(q-b)+Math.cos(q+a);a=A;c+=1/Math.hypot(u/(Math.sin(a+q)/.005),v/(Math.cos(b+q)/.005))}
  c=1.17-Math.pow(c/4,1.4);c=Math.pow(Math.abs(c),8);d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.min(255,c*235)}
 nx.putImageData(px,0,0)}
function splash(w,x=210,y=210){for(let i=0;i<4;i++)w.r.push({x,y,t:-i*.28})}
function drawWater(w,t,a=1){const g=w.x;light(t);g.globalAlpha=1;g.fillStyle='#2fcbd3';g.fillRect(0,0,420,420);g.globalAlpha=a;
 g.fillStyle='#0f93a0';g.beginPath();g.rect(0,0,420,420);const cx=238+Math.sin(t*.9)*6,cy=242+Math.cos(t*.7)*5;g.moveTo(cx+208,cy);g.arc(cx,cy,208,0,7);g.fill('evenodd');
 g.globalAlpha=a*.8;g.drawImage(net,0,0,420,420);g.globalAlpha=a;
 w.r=w.r.filter(r=>(r.t+=.016)<2.2);for(const r of w.r){if(r.t<0)continue;g.strokeStyle=`rgba(255,255,255,${.85*(1-r.t/2.2)})`;g.lineWidth=7;g.beginPath();g.arc(r.x,r.y,r.t*150+4,0,7);g.stroke()}}

/* colour of the water as you go down */
const sea=$('#sea'),sc=sea.appendChild(document.createElement('canvas')),sx=sc.getContext('2d');sc.width=sc.height=N;const stops=[[0,[47,203,211]],[.3,[24,146,150]],[.58,[30,92,82]],[.8,[42,54,32]],[1,[30,20,9]]];
function depth(){const a=$('#in').getBoundingClientRect(),b=$('#floor').getBoundingClientRect(),p=clamp(-a.top/(b.top-a.top));
 let i=1;while(i<stops.length-1&&p>stops[i][0])i++;const[u,c]=stops[i-1],[v,d]=stops[i],t=clamp((p-u)/(v-u));
 sea.style.background=`rgb(${c.map((n,j)=>Math.round(mix(n,d[j],t)))})`;return p}
const mo=$('#motes'),mx=mo.getContext('2d');let dots=[];
function motes(t,p){const on=$('#in').getBoundingClientRect().top<vh&&$('#scrub').getBoundingClientRect().top>0;mo.style.display=on?'':'none';if(!on)return;
 if(mo.width!==vw||mo.height!==vh){mo.width=vw;mo.height=vh;dots=Array.from({length:90},(_,i)=>({x:Math.random()*vw,y:Math.random()*vh,r:1+Math.random()*4,s:.2+Math.random()*.7,o:i}))}
 mx.clearRect(0,0,vw,vh);const n=10+p*80;dots.forEach((d,i)=>{if(i>n)return;const y=(d.y+t*16*d.s-scrollY*.35*d.s)%vh;mx.fillStyle=p<.3?'rgba(255,255,255,.5)':`rgba(214,178,104,${.25+.4*d.s})`;mx.beginPath();mx.arc(d.x+Math.sin(t*.6+d.o)*14,(y+vh)%vh,d.r,0,7);mx.fill()})}

/* words that sink and pile up */
const pile=$('#pile');let pms=0,eng,bods=[],grab=null;
function startPile(){if(eng||!window.Matter)return;const{Engine,Bodies,Composite,Body}=Matter;eng=Engine.create({gravity:{x:0,y:.42},enableSleeping:true});
 const w=pile.clientWidth,h=pile.clientHeight,o={isStatic:true,friction:.9};
 Composite.add(eng.world,[Bodies.rectangle(w/2,h+40,w*3,90,o),Bodies.rectangle(-40,0,80,h*6,o),Bodies.rectangle(w+40,0,80,h*6,o)]);
 $$('b',pile).forEach((e,i)=>{const a=e.offsetWidth,b=e.offsetHeight*.78,x=clamp([.3,.66,.34,.7,.3,.72,.4,.6][i]*w,a/2+4,w-a/2-4);
  const q=Bodies.rectangle(x,-b-i*h*.24,a,b,{friction:.7,frictionAir:.035,restitution:.12,density:.001,angle:[-.18,.14,.1,-.12,.2,-.2,.06,-.08][i]});bods.push({e,q,a,b:e.offsetHeight});Composite.add(eng.world,q);
  e.addEventListener('pointerdown',ev=>{const r=pile.getBoundingClientRect();grab={q,x:ev.clientX-r.left,y:ev.clientY-r.top,id:ev.pointerId};e.setPointerCapture(ev.pointerId);Matter.Sleeping.set(q,false)});
  e.addEventListener('pointermove',ev=>{if(!grab)return;const r=pile.getBoundingClientRect();grab.x=ev.clientX-r.left;grab.y=ev.clientY-r.top});
  for(const n of['pointerup','pointercancel'])e.addEventListener(n,()=>grab=null)});
 for(let i=0;i<(calm?900:0);i++)Engine.update(eng,16)}
function stepPile(ms){if(!eng)return;const steps=clamp(Math.round((ms-(pms||ms-17))/16.6),1,4);pms=ms;const{Engine,Body,Sleeping}=Matter;
 if(grab){bods.forEach(b=>Sleeping.set(b.q,false));const q=grab.q;Body.setVelocity(q,{x:clamp((grab.x-q.position.x)*.16,-26,26),y:clamp((grab.y-q.position.y)*.16,-26,26)})}
 for(let i=0;i<steps;i++)Engine.update(eng,16.6);for(const{e,q,a,b}of bods)e.style.transform=`translate(${q.position.x-a/2}px,${q.position.y-b/2}px) rotate(${q.angle}rad)`}

/* the floor you scrub */
const scr=$('#scrub'),mud=$('#mud'),g2=mud.getContext('2d',{willReadFrequently:true}),brush=$('#brush'),mimg=new Image();let last=null,t0=0,won=false,rubs=0,swipes=0;mimg.src='img/mud.jpg';
function laySludge(){const w=scr.clientWidth,h=scr.clientHeight,d=Math.min(1.5,devicePixelRatio||1);mud.width=w*d;mud.height=h*d;if(!mimg.naturalWidth)return;const z=Math.max(mud.width/mimg.naturalWidth,mud.height/mimg.naturalHeight)*(w<760?.8:1),q=Math.max(z,mud.height/mimg.naturalHeight,mud.width/mimg.naturalWidth);
 g2.globalCompositeOperation='source-over';g2.drawImage(mimg,(mud.width-mimg.naturalWidth*q)/2,(mud.height-mimg.naturalHeight*q)/2,mimg.naturalWidth*q,mimg.naturalHeight*q);last=null;won=false;rubs=0;t0=0;swipes=0;$('#again').disabled=true;scr.classList.remove('won');$('.ask').style.opacity='';if(w)moveBrush(w*.5,h*.62,-.5)}
mimg.onload=laySludge;
function moveBrush(x,y,a){const w=brush.offsetWidth,h=brush.offsetHeight;brush.style.transform=`translate(${x-w/2}px,${y-h/2}px) rotate(${a}rad)`}
let bang=-.5;
function rub(x,y){const d=mud.width/scr.clientWidth,w=brush.offsetWidth*.92*d,n=26;if(!last)last={x,y};const L=Math.hypot(x-last.x,y-last.y),s=Math.max(1,Math.ceil(L/10));
 if(L>2){const want=Math.atan2(y-last.y,x-last.x)+Math.PI/2;let df=(want-bang+Math.PI*1.5)%Math.PI-Math.PI/2;bang+=df*.18}
 g2.globalCompositeOperation='destination-out';
 for(let i=1;i<=s;i++){const px=mix(last.x,x,i/s)*d,py=mix(last.y,y,i/s)*d;g2.save();g2.translate(px,py);g2.rotate(bang);for(let j=0;j<n;j++){const u=(j/(n-1)-.5)*w,r=w/n*((w<300*d?.75:.5)+((j*37)%11)/11*.75);g2.globalAlpha=.35+((j*53)%7)/10;g2.beginPath();g2.arc(u,((j*29)%13-6)*d*1.6,r,0,7);g2.fill()}g2.restore()}
 last={x,y};moveBrush(x,y,bang);if(++rubs%14===0)check()}
function check(){const t=document.createElement('canvas');t.width=60;t.height=40;const c=t.getContext('2d');c.drawImage(mud,0,0,60,40);const a=c.getImageData(0,0,60,40).data;let n=0;for(let i=3;i<a.length;i+=4)if(a[i]<110)n++;if(n/2400>(vw<760?.42:.58))win()}
function win(skip){if(won)return;won=true;scr.classList.add('won');$('#again').disabled=false;const s=Math.max(1,Math.round((performance.now()-t0)/1000));
 if(!skip&&t0)$('#took').textContent=`That took you ${s} second${s>1?'s':''}. We also do the walls, the corners and the underside of the lid, and 1,000 litres takes us about an hour and a half.`}
const at=e=>{const r=scr.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
let rubbing=false;
mud.addEventListener('pointerdown',e=>{rubbing=true;last=null;t0=t0||performance.now();mud.setPointerCapture(e.pointerId);$('.ask').style.opacity=0;rub(...at(e))});
mud.addEventListener('pointermove',e=>{const p=at(e);if(rubbing)rub(...p);else if(e.pointerType==='mouse')moveBrush(...p,bang)});
for(const n of['pointerup','pointercancel'])mud.addEventListener(n,e=>{rubbing=false;check();if(e.pointerType==='touch'&&++swipes>=5)win()});
$('#skip').onclick=()=>{if(calm)return win(true);t0=0;$('.ask').style.opacity=0;const w=scr.clientWidth,h=scr.clientHeight;let i=0;last=null;const go=()=>{if(won)return;const t=i++/120;rub(w*(.5+.48*Math.sin(t*26)),h*(.06+t*.9));t<1?requestAnimationFrame(go):win(true)};go()};
$('#again').onclick=laySludge;

/* tanks that land on your roof */
const T=[{k:'1000',p:700,n:'1,000 litres',s:'On the roof, up to 1,000 litres',w:118},{k:'2000',p:1100,n:'2,000',s:'On the roof, 1,001 to 2,000 litres',w:152},{k:'5000',p:1900,n:'5,000',s:'On the roof, 2,001 to 5,000 litres',w:212},{k:'sump',p:2600,n:'Underground',s:'Underground, up to 5,000 litres',w:190}];
const H={1000:[.208,.05],2000:[.1,.03],5000:[0,0],sump:[0,0]};
let have=[],shown=0;const land=$('#land'),under=$('#under'),rs=n=>'Rs '+Math.round(n).toLocaleString('en-IN');
$('#picks').innerHTML=T.map((t,i)=>`<button type="button" data-i="${i}"><b>${rs(t.p)}</b>${t.s}</button>`).join('');
$('#picks').onclick=e=>{const b=e.target.closest('button');if(b)add(+b.dataset.i)};
function add(i,quiet){if(have.length>=(vw<760?6:8))return bill('That is a lot of tanks. Ask us for a society visit.');const t=T[i],b=document.createElement('button');b.type='button';b.className='tk';b.setAttribute('aria-label','Take away '+t.s);b.innerHTML=`<img alt="" src="img/tk-${t.k}.webp" style="width:${t.w*(vw<760?.66:vw>1100?1.22:1)}px">`;
 const o={i,b};have.push(o);(i===3?under:land).append(b);b.onclick=()=>{have=have.filter(h=>h!==o);b.disabled=true;const a=b.animate([{transform:'none',opacity:1},{transform:'translateY(-340px) rotate(18deg)',opacity:0}],{duration:calm?1:330,easing:'ease-in'});a.onfinish=()=>b.remove();bill()};
 if(!calm&&!quiet){const f=i===3?-420:-760;b.animate([{transform:`translateY(${f}px) rotate(-5deg)`,easing:'cubic-bezier(.5,0,1,.6)'},{transform:'none scale(1.06,.9)',offset:.52,easing:'ease-out'},{transform:'translateY(-34px) rotate(1.5deg)',offset:.7,easing:'ease-in'},{transform:'none scale(1.02,.97)',offset:.86},{transform:'none'}],{duration:760});
  setTimeout(()=>$('.sky').animate([{transform:'none'},{transform:'translateY(7px)'},{transform:'translateY(-3px)'},{transform:'none'}],{duration:220}),395)}
 bill()}
let roll;function bill(msg){const n=have.length,sum=have.reduce((a,h)=>a+T[h.i].p,0)-Math.max(0,n-1)*200,from=shown,t1=performance.now();cancelAnimationFrame(roll);
 const st=t=>{const e=clamp((t-t1)/(calm?1:520));shown=mix(from,sum,1-Math.pow(1-e,3));$('#total').textContent=rs(shown);if(e<1)roll=requestAnimationFrame(st)};roll=requestAnimationFrame(st);
 $('#note').textContent=msg||(n===0?'No tanks yet. Press one above.':n===1?'One tank. That is the full price of the clean.':`${n} tanks, with Rs ${((n-1)*200).toLocaleString('en-IN')} off for doing them in one visit.`);
 $('#fsum').textContent=n?`${n===1?'One tank':n+' tanks'} on your list, ${rs(sum)}.`:'Tell us what you know. "I have no idea" is a fine answer.'}

/* the morning */
const cut=$('#cut').getContext('2d'),F=24,fr=Array.from({length:F},(_,i)=>{const m=new Image();m.src=`img/f${String(i).padStart(2,'0')}.webp`;m.onload=()=>{if(i===cf)cf=-1};return m});let cf=-1;
const lis=$$('#steps li'),dayC=[[0,[14,20,44]],[.13,[196,84,48]],[.25,[240,140,52]],[.45,[47,150,190]],[1,[47,190,211]]];
/* story points: progress, minutes past eight, frame */
const PT=[[0,-90,0],[.12,0,1],[.28,15,9.9],[.42,35,13.9],[.58,60,15],[.72,90,15],[1,150,23]];
function morning(){const el=$('#day'),r=el.getBoundingClientRect();if(r.top>vh||r.bottom<0)return;const p=prog(el);
 let i=1;while(i<PT.length-1&&p>PT[i][0])i++;const a=PT[i-1],b=PT[i],t=clamp((p-a[0])/(b[0]-a[0])),f=clamp(Math.floor(mix(a[2],b[2],t)),0,F-1);
 if(f!==cf&&fr[f].complete&&fr[f].naturalWidth){cf=f;cut.clearRect(0,0,560,528);cut.drawImage(fr[f],0,0)}
 const m=Math.round(mix(a[1],b[1],t)/5)*5,tot=480+m;const ck=p<.06?'Night':Math.floor(tot/60)+':'+String(tot%60).padStart(2,'0');if(ck!==$('#clock').textContent){$('#clock').textContent=ck;$('#clock').style.scale=ck==='Night'?.66:ck.length>4?.74:1}
 const s=p<.1?0:p<.26?1:p<.4?2:p<.56?3:p<.7?4:p<.88?5:6;lis.forEach((l,n)=>l.classList.toggle('on',n===s));
 const fl=p<.1?1:p>.93?1:p<.14?(.14-p)/.04:0;$('#stream').style.transform=`scale(${fl>0?mix(.35,1,fl):0},${fl>0?1:0})`;
 $('#tapsays').textContent=fl>=1?'Taps on':fl>0?'Going':'Taps off';
 let j=1;while(j<dayC.length-1&&p>dayC[j][0])j++;const[u,c]=dayC[j-1],[v,d]=dayC[j],q=clamp((p-u)/(v-u));$('#day').style.background=`rgb(${c.map((n,z)=>Math.round(mix(n,d[z],q)))})`}

/* photos, society, name */
$$('.print').forEach(b=>b.onclick=()=>{const u=b.classList.contains('up');$$('.print').forEach(x=>x.classList.remove('up'));if(!u)b.classList.add('up')});
$('#town').innerHTML='ABCD'.split('').map((w,i)=>`<button type="button" class="wing${i?'':' off'}" data-w="${w}" aria-pressed="${!i}" aria-label="Wing ${w}"><span class="pots"></span><span class="win">${Array.from({length:18},(_,n)=>`<i style="--n:${n}"></i>`).join('')}</span><b>${w}</b></button>`).join('');
$('#town').onclick=e=>{const b=e.target.closest('.wing');if(!b)return;$$('.wing').forEach(x=>{x.classList.toggle('off',x===b);x.setAttribute('aria-pressed',x===b)});$('#wing').textContent=b.dataset.w;const n=$('.note');n.classList.remove('swing');void n.offsetWidth;n.classList.add('swing');$('#copy').textContent='Copy the notice'};
$('#copy').onclick=()=>{const t=$('.note');const s=[$('h3',t).textContent,...$$('p',t).map(p=>p.textContent)].join('\n\n');const ok=()=>$('#copy').textContent='Copied. Now pin it up.',no=()=>$('#copy').textContent='Could not copy. Select the text instead.';try{navigator.clipboard.writeText(s).then(ok,no)}catch(e){no()}};
const dh=$('.dh');dh.onclick=()=>dh.classList.toggle('up');

/* put the lid back */
const end=$('.stage2'),l2=$('.lid2'),tk2=$('.tank2');let shut=false,h2=null,q2={x:0,y:0};
const home2=()=>{const r=tk2.getBoundingClientRect(),s=end.getBoundingClientRect();return{x:r.left-s.left+r.width/2,y:r.top-s.top+r.height/2,w:r.width}};
const put2=()=>{l2.style.left=q2.x+'px';l2.style.top=q2.y+'px';$('img',l2).style.transform=`rotate(${q2.x*.5}deg)`};
function rest2(){const h=home2();if(shut){q2={x:h.x,y:h.y}}else q2=vw<760?{x:vw*.24,y:end.clientHeight-h.w*.24-10}:{x:Math.max(h.x-h.w*.82,h.w*.3),y:h.y+h.w*.32};put2()}
function close2(){if(shut)return;shut=true;const h=home2(),a={...q2},t1=performance.now();splash(W2);const st=t=>{const e=clamp((t-t1)/(calm?1:420)),z=1-Math.pow(1-e,3);q2={x:mix(a.x,h.x,z),y:mix(a.y,h.y,z)};put2();if(e<1)requestAnimationFrame(st);else{end.classList.add('shut');$('#endh').innerHTML='It is only<br>a lid.';l2.setAttribute('aria-label','The lid is on');if(!calm)end.animate([{transform:'none'},{transform:'translate(3px,6px)'},{transform:'translate(-2px,-3px)'},{transform:'none'}],{duration:200})}};requestAnimationFrame(st)}
l2.addEventListener('pointerdown',e=>{if(shut)return;h2={x:e.clientX-q2.x,y:e.clientY-q2.y};l2.setPointerCapture(e.pointerId);l2.classList.add('held')});
l2.addEventListener('pointermove',e=>{if(!h2)return;q2={x:e.clientX-h2.x,y:e.clientY-h2.y};put2();const h=home2();if(Math.hypot(q2.x-h.x,q2.y-h.y)<h.w*.2){h2=null;l2.classList.remove('held');close2()}});
for(const n of['pointerup','pointercancel'])l2.addEventListener(n,()=>{h2=null;l2.classList.remove('held')});
l2.addEventListener('click',()=>{const h=home2();if(Math.hypot(q2.x-h.x,q2.y-h.y)>1)close2()});

/* booking */
const dlg=$('#form'),fm=$('form',dlg);
const show=d=>{fm.hidden=d;$('.done').hidden=!d};
$$('[data-book]').forEach(b=>b.onclick=()=>{show(false);dlg.showModal()});
$('.x').onclick=$('#fclose').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
fm.onsubmit=e=>{e.preventDefault();if($('#f-phone').value.replace(/\D/g,'').length<10){$('#ferr').textContent='We need a phone number, or we will be standing on the wrong roof.';$('#f-phone').focus();return}$('#ferr').textContent='';fm.reset();show(true)};

/* header colour, main loop */
const pale=['#roof-price','#photos','#name'];
function head(){const on=pale.some(s=>{const r=$(s).getBoundingClientRect();return r.top<36&&r.bottom>36})||($('#scrub').classList.contains('won')&&(r=>r.top<36&&r.bottom>36)($('#scrub').getBoundingClientRect()));const i=$('#in').getBoundingClientRect(),dk=i.top<36&&i.top>-i.height*.42;$('.bar').classList.toggle('dark',on||dk);$('.bar').classList.toggle('away',scrollY>vh*.4)}
const near=e=>{const r=e.getBoundingClientRect();return r.top<vh*1.1&&r.bottom>-vh*.1};
let first=true;
function loop(ms){const t=ms/1000;zoom();const p=depth();if(!calm||first)motes(t,p);const pt=prog(top_);if(near(top_)&&pt<1)drawWater(W1,calm?0:t,1-clamp((pt-.72)/.2));const la=clamp((p-.005)/.05)*(1-clamp(p/.45));if(la>0&&pt>=1){light(calm?0:t);sx.clearRect(0,0,N,N);sx.drawImage(net,0,0);sc.style.opacity=la*.75}else sc.style.opacity=0;if(near(end))drawWater(W2,calm?0:t);
 if(near(pile)){if($('#floor').getBoundingClientRect().top<vh*.55)startPile();stepPile(ms)}
 morning();head();
 if(!dh.dataset.s&&dh.getBoundingClientRect().top<vh*.45){dh.dataset.s=1;dh.classList.add('up')}
 first=false;requestAnimationFrame(loop)}
let lw=0;const size=()=>{const w=document.documentElement.clientWidth;layout();rest2();if(w!==lw){lw=w;laySludge()}};
addEventListener('resize',size);size();add(0,true);bill();requestAnimationFrame(loop);
window.__d={openLid,win,close2};
}
