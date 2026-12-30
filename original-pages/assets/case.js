/* Lightbox for case-study galleries, tabbed terminal, and autoplay of the walkthrough when visible. */
(function(){
  var items=Array.prototype.slice.call(document.querySelectorAll('.g[data-full]'));
  if(items.length){
    var lb=document.createElement('div');lb.className='lb';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Screenshot viewer');
    lb.innerHTML='<div class="lb-top"><span id="lb-count"></span><button type="button" id="lb-x" aria-label="Close">×</button></div><div class="lb-stage"><button type="button" class="lb-nav lb-prev" id="lb-prev" aria-label="Previous">‹</button><img id="lb-img" alt=""><button type="button" class="lb-nav lb-next" id="lb-next" aria-label="Next">›</button></div><div class="lb-cap" id="lb-cap"></div>';
    document.body.appendChild(lb);
    var i=0,img=lb.querySelector('#lb-img'),cap=lb.querySelector('#lb-cap'),cnt=lb.querySelector('#lb-count'),last=null;
    function show(n){i=(n+items.length)%items.length;var it=items[i];img.src=it.getAttribute('data-full');img.alt=it.getAttribute('data-cap')||'';cap.textContent=it.getAttribute('data-cap')||'';cnt.textContent=(i+1)+' / '+items.length;}
    function open(n){last=document.activeElement;show(n);lb.hidden=false;document.body.style.overflow='hidden';lb.querySelector('#lb-x').focus();}
    function close(){lb.hidden=true;document.body.style.overflow='';if(last)last.focus();}
    items.forEach(function(it,n){it.addEventListener('click',function(){open(n);});});
    lb.querySelector('#lb-x').onclick=close;lb.querySelector('#lb-prev').onclick=function(){show(i-1);};lb.querySelector('#lb-next').onclick=function(){show(i+1);};
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb-stage'))close();});
    document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1);});
    var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(dx<0?i+1:i-1);sx=null;});
  }
  document.querySelectorAll('.term').forEach(function(t){
    var tabs=t.querySelectorAll('[role=tab]'),panes=t.querySelectorAll('pre');
    tabs.forEach(function(b,k){b.onclick=function(){tabs.forEach(function(x,j){x.setAttribute('aria-selected',j===k);});panes.forEach(function(p,j){p.hidden=j!==k;});};});
  });
  var v=document.querySelector('video[data-autoplay]');
  if(v&&'IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();});},{threshold:.4}).observe(v);
  }
})();
