/* Shared behaviour: sticky nav, mobile menu, reveal on scroll, hero word rotation and glow, work filters, reels, copy buttons. */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var nav=$('.nav');
  if(nav&&!nav.classList.contains('solid')){var f=function(){nav.classList.toggle('scrolled',window.scrollY>10);};f();window.addEventListener('scroll',f,{passive:true});}
  var burger=$('.burger'),mm=$('.mmenu');
  if(burger&&mm){burger.onclick=function(){var o=!mm.classList.contains('on');mm.classList.toggle('on',o);burger.setAttribute('aria-expanded',o);};$$('a',mm).forEach(function(a){a.addEventListener('click',function(){mm.classList.remove('on');burger.setAttribute('aria-expanded','false');});});}

  var rv=$$('.rv');
  if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});rv.forEach(function(el){io.observe(el);});setTimeout(function(){rv.forEach(function(el){el.classList.add('on');});},3500);}
  else rv.forEach(function(el){el.classList.add('on');});

  var rot=$('#rot');
  if(rot&&!reduce){var words=JSON.parse(rot.getAttribute('data-words')),wi=0;setInterval(function(){rot.style.transform='translateY(-110%)';setTimeout(function(){wi=(wi+1)%words.length;rot.textContent=words[wi];rot.style.transition='none';rot.style.transform='translateY(110%)';void rot.offsetWidth;rot.style.transition='';rot.style.transform='translateY(0)';},600);},2600);}
  var hero=$('.hero'),glow=$('.glow');
  if(hero&&glow&&!reduce&&window.matchMedia('(pointer:fine)').matches){hero.addEventListener('mousemove',function(e){var r=hero.getBoundingClientRect();glow.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');glow.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');});}

  var fb=$$('.filters button'),cards=$$('[data-c]');
  if(fb.length){
    function apply(f){fb.forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-f')===f);});cards.forEach(function(c){c.classList.toggle('hide',!(f==='all'||c.getAttribute('data-c').split(' ').indexOf(f)>-1));});}
    fb.forEach(function(b){b.onclick=function(){var f=b.getAttribute('data-f');apply(f);try{history.replaceState(null,'',f==='all'?location.pathname:'#'+f);}catch(e){}};});
    var h=location.hash.slice(1);if(h&&fb.some(function(b){return b.getAttribute('data-f')===h;}))apply(h);
  }

  var reels=$$('.reel');
  reels.forEach(function(r){var v=$('video',r),b=$('.reel-play',r);
    function stopOthers(){reels.forEach(function(o){if(o!==r){$('video',o).pause();o.classList.remove('playing');}});}
    b.onclick=function(){if(v.paused||v.muted){stopOthers();if(v.muted)v.currentTime=0;v.muted=false;var p=v.play();if(p&&p.catch)p.catch(function(){});r.classList.add('playing');b.setAttribute('aria-label','Pause reel');}else{v.pause();r.classList.remove('playing');b.setAttribute('aria-label','Play reel');}};
    v.addEventListener('click',function(){b.click();});
    if(!reduce&&window.matchMedia('(pointer:fine)').matches){r.addEventListener('mouseenter',function(){if(v.paused){v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){});}});r.addEventListener('mouseleave',function(){if(v.muted)v.pause();});}
  });

  $$('[data-copy]').forEach(function(b){b.onclick=function(){var t=b.getAttribute('data-copy'),label=b.textContent;function done(x){b.textContent=x;setTimeout(function(){b.textContent=label;},2000);}
    try{navigator.clipboard.writeText(t).then(function(){done('Copied');},function(){done(t);});}catch(e){done(t);}};});
})();
