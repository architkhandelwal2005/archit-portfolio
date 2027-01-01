/* Archit's assistant: a self-contained chatbot that answers from a built-in knowledge base (no server or API key needed). */
(function(){
  var EMAIL='architkhandelwal2005@gmail.com';
  var PHONE='+91 98933 51932',WA='https://wa.me/919893351932';
  var LINKEDIN='https://www.linkedin.com/in/archit-khandelwal-b756011b2';
  var BASE=(function(){var s=document.currentScript&&document.currentScript.src;return s?s.replace(/assets\/chat\.js.*$/,''):'';})();
  var L=function(href,text,blank){if(!/^(https?:|mailto:|tel:|#)/.test(href))href=BASE+href;return '<a href="'+href+'"'+(blank?' target="_blank" rel="noopener"':'')+'>'+text+'</a>';};
  var KB=[
    {id:'hello',k:['hi','hello','hey','hii','namaste','good morning','good evening','yo','hola'],a:"Hi! I'm Archit's assistant. I can tell you about his services, show you live demos, or help you get a quote. What are you looking for?",c:['Services','See live demos','Get a quote']},
    {id:'services',k:['service','services','what do you do','what can you do','offer','help with','what do you build','capabilities','skills'],a:"Archit designs and builds:<ul><li><b>Websites & landing pages</b></li><li><b>AI content</b>: reels, posts and voiceovers in English and Hindi</li><li><b>AI search (GEO)</b>: get recommended by ChatGPT and Google</li><li><b>Online stores</b> (Shopify and custom)</li><li><b>AI chatbots</b> and voice assistants</li><li><b>Automation & CRM</b> (voice notes, Google Sheets, custom CRMs)</li><li><b>Custom web apps</b> like auction systems and dashboards</li><li><b>Pitch decks</b> and website copy</li></ul>Which one fits your project?",c:['AI content','Websites','AI chatbots','Automation & CRM']},
    {id:'website',k:['website','websites','landing page','landing','site','web design','redesign','wordpress','wix','homepage','portfolio site','business website'],a:"Archit builds fast, mobile-first websites that turn visitors into enquiries, with WhatsApp, forms or booking built in, and set up for Google and AI search. See a few: "+L('work/travel-funda/index.html','Travel Funda (3D globe travel site)',1)+", "+L('work/dental-clinic/index.html','dental clinic',1)+", "+L('work/interior-studio/index.html','interior studio',1)+", "+L('work/event-company/index.html','event company',1)+".",c:['How long does it take?','Get a quote']},
    {id:'store',k:['shopify','store','ecommerce','e-commerce','online shop','shop','d2c','sell online','products','cart','checkout'],a:"For online stores Archit handles setup, theme design, product pages, payments and shipping, and can add an AI shopping assistant that helps customers choose. Examples: "+L('work/skincare-store/index.html','skincare store',1)+" and "+L('work/jewellery-brand/index.html','jewellery brand',1)+".",c:['AI shopping assistant','Get a quote']},
    {id:'chatbot',k:['chatbot','chat bot','bot','assistant','ai assistant','whatsapp bot','voice agent','receptionist','customer support','answer customers','faq bot','shopping assistant'],a:"Archit builds AI assistants trained on your products and FAQs. They answer customers day and night, in English or Hindi, and hand over to a person when needed. Try "+L('work/saathi/index.html','Saathi, a Shopify shopping assistant',1)+" or the "+L('work/shopping-assistant/index.html','AI product finder',1)+". (You're talking to one right now.)",c:['Get a quote','Automation & CRM']},
    {id:'automation',k:['automation','automate','crm','zoho','google sheets','sheet','workflow','lead','leads','follow up','follow-up','reminder','manual work','data entry','voice note','pipeline','sales team'],a:"Automation is a speciality. Archit built an AI CRM for an industrial manufacturer: the owner records a voice note after each meeting and the system records the contacts, who referred whom, the minutes and the follow-up tasks. "+L('work/ai-crm/index.html','See the case study',1)+".",c:['Custom software','Get a quote']},
    {id:'auction',k:['auction','bidding','bid','league','players','player auction','cricket','sports','tournament','kabaddi','football','pickleball'],a:"The <b>live auction platform</b> lets an auctioneer run every bid from one console while the hall watches a big screen. It tracks team budgets and squad rules automatically and exports results. It has been used at live league auctions. "+L('work/auction-platform/index.html','Watch it run',1)+".",c:['Get a quote','Other work']},
    {id:'webapp',k:['app','web app','software','custom','dashboard','internal tool','portal','system','tool','platform','booking','management system','real time','real-time'],a:"Archit builds custom software around how your business works: dashboards, booking and event systems, internal tools and real-time screens. His live auction platform runs player auctions for sports leagues. "+L('work/auction-platform/index.html','See the case study',1)+".",c:['Auction platform','Get a quote']},
    {id:'crmdemo',k:['voice crm','crm demo','voicelead'],a:"The "+L('work/ai-crm/index.html','AI relationship CRM',1)+" turns a voice note into contacts, relationships, referrals, minutes and follow-up tasks. The case study shows the real screens and how it works.",c:['Get a quote']},
    {id:'geo',k:['geo','seo','chatgpt','google ranking','rank','visibility','ai search','gemini','perplexity','search engine','traffic','found online'],a:"GEO means getting your business recommended when people ask ChatGPT, Gemini or Google's AI. Archit audits how AI tools see your brand against competitors, then fixes your site so you show up. "+L('work/geo-audit/index.html','See a sample audit',1)+".",c:['Get a quote','Services']},
    {id:'content',k:['content','ai content','reels','reel','social media','instagram','posts','copywriting','copy','writing','deck','pitch deck','presentation','translation','hindi','video','voiceover','voice over','marketing','youtube','carousel'],a:"Archit makes AI-powered reels, carousels, posts and stories with natural AI voiceovers in English and Hindi, plus captions and a monthly content plan. He also writes website copy and pitch decks. "+L('work/content/index.html','See the content portfolio',1)+" or tap a reel on this page.",c:['Get a quote']},
    {id:'price',k:['price','pricing','cost','charge','charges','rate','rates','budget','quote','how much','fees','fee','expensive','cheap','affordable','package'],a:"Every project gets a <b>fixed quote</b> after a short call, so you know the full cost before any work starts. Tell me a little about your project and Archit will send a quote within 24 hours.",c:['Get a quote','How long does it take?']},
    {id:'time',k:['how long','timeline','time','deadline','fast','urgent','quick','days','weeks','when can','turnaround','delivery'],a:"It depends on size. A landing page usually takes a few days. A full website, store or custom tool usually takes one to three weeks. You get a firm timeline with your quote, and you see working previews along the way.",c:['Get a quote','How do you work?']},
    {id:'process',k:['process','how do you work','steps','start','begin','working style','how does it work','method'],a:"<b>1. Free call</b> to understand your goal.<br><b>2. Plan and fixed quote</b> with scope and timeline.<br><b>3. Build</b> with regular previews so you can give feedback early.<br><b>4. Launch</b> with handover, a short guide and support.",c:['Get a quote']},
    {id:'work',k:['work','portfolio','example','examples','sample','samples','projects','case study','previous','past work','demo','demos','show me','other work','see live demos'],a:"Here's a quick tour:<ul><li>"+L('work/auction-platform/index.html','Live auction platform',1)+"</li><li>"+L('work/ai-crm/index.html','AI relationship CRM',1)+"</li><li>"+L('work/saathi/index.html','Saathi AI shopping assistant',1)+"</li><li>"+L('work/event-company/index.html','Event company website',1)+"</li><li>"+L('work/skincare-store/index.html','Skincare online store',1)+"</li></ul>Or open "+L('work/index.html','all projects')+".",c:['Get a quote','Services']},
    {id:'about',k:['who are you','about','archit','experience','background','education','qualification','who is','team','freelancer','agency','yourself','bits','engineer'],a:"Archit Khandelwal is a freelance developer and designer from India, with a degree in Electronics and Communication Engineering from BITS Pilani. He works across design, code and AI, so one person handles your whole project from first sketch to launch. His work spans sports leagues, manufacturing, D2C brands, clinics, real estate, events and content.",c:['See live demos','Get a quote']},
    {id:'tech',k:['tech','stack','tools','technology','language','framework','built with','react','python','javascript','html','claude','openai','ai model'],a:"Archit uses whatever fits the job: HTML, CSS and JavaScript for fast sites, Shopify, WordPress and Wix for stores and CMS sites, Python, FastAPI and PostgreSQL for apps and automation, Google Sheets, and modern AI models like Claude and Whisper for chatbots and data extraction.",c:['Services']},
    {id:'support',k:['support','maintenance','after launch','changes','revision','revisions','edit','update','hosting','domain','bug','fix','broken'],a:"Yes. Revisions are included while the project is being built, and you get support after launch. Archit can also fix bugs or speed problems on an existing Shopify, WordPress or Wix site, and help with hosting and domains.",c:['Get a quote']},
    {id:'where',k:['where','location','india','remote','international','country','timezone','time zone','usa','uk','dubai','abroad','city','indore','hyderabad'],a:"Archit is based in India (Indore and Hyderabad) and works remotely with clients anywhere. Calls can be scheduled to suit your time zone.",c:['Get a quote']},
    {id:'pay',k:['payment','pay','advance','milestone','invoice','upi','bank transfer','paypal'],a:"Payment terms are written into your quote, usually split into milestones so you pay as work is delivered.",c:['Get a quote']},
    {id:'contact',k:['contact','email','mail','call','reach','talk','hire','book','meeting','phone','number','whatsapp','linkedin','connect','get in touch','get a quote','quote please'],a:"Call or WhatsApp Archit on <b>"+PHONE+"</b> ("+L(WA,'open WhatsApp',1)+"), email <b>"+EMAIL+"</b>, or message him on "+L(LINKEDIN,'LinkedIn',1)+". Or leave your details here and he'll get back to you within 24 hours.",c:['Leave my details']},
    {id:'thanks',k:['thanks','thank you','thx','great','awesome','cool','nice','ok','okay','bye','goodbye'],a:"Happy to help! If you'd like a quote, tap <b>Get a quote</b> any time.",c:['Get a quote','See live demos']}
  ];
  var CHIPMAP={'Services':'services','See live demos':'work','Other work':'work','Get a quote':'lead','Leave my details':'lead','Websites':'website','AI content':'content','AI chatbots':'chatbot','Automation & CRM':'automation','Custom software':'webapp','Auction platform':'auction','AI shopping assistant':'chatbot','How long does it take?':'time','How do you work?':'process'};

  function norm(s){return ' '+s.toLowerCase().replace(/[^a-z0-9\s\-]/g,' ').replace(/\s+/g,' ').trim()+' ';}
  function match(q){
    var t=norm(q),best=null,score=0;
    KB.forEach(function(e){var s=0;e.k.forEach(function(k){var kk=' '+k+' ';if(t.indexOf(kk)>-1)s+=k.indexOf(' ')>-1?3:2;else if(k.length>4&&t.indexOf(' '+k)>-1)s+=1;});if(s>score){score=s;best=e;}});
    return score>0?best:null;
  }

  var css='.akc-launch{position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:max(18px,env(safe-area-inset-bottom,0px));z-index:9998;display:flex;align-items:center;gap:10px;background:var(--accent,#F2C46D);color:#16120a;border:0;border-radius:999px;padding:12px 18px 12px 12px;font:600 15px/1 var(--sans,system-ui);cursor:pointer;box-shadow:0 12px 40px rgba(0,0,0,.45);transition:transform .2s}'+
  '.akc-launch:hover{transform:translateY(-2px)}.akc-launch .av{width:32px;height:32px;border-radius:50%;background:#16120a;color:var(--accent,#F2C46D);display:grid;place-items:center;font:700 12px/1 var(--mono,monospace)}'+
  '.akc-launch .dot{position:absolute;top:6px;left:34px;width:10px;height:10px;border-radius:50%;background:#4ADE80;border:2px solid var(--accent,#F2C46D)}'+
  '.akc-tease{position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(max(18px,env(safe-area-inset-bottom,0px)) + 66px);z-index:9998;max-width:270px;background:#fff;color:#111;border-radius:16px 16px 4px 16px;padding:12px 34px 12px 14px;font:500 14px/1.45 var(--sans,system-ui);box-shadow:0 12px 40px rgba(0,0,0,.4);cursor:pointer;animation:akcIn .35s ease}'+
  '.akc-tease button{position:absolute;top:6px;right:6px;border:0;background:none;font-size:18px;line-height:1;color:#666;cursor:pointer;padding:4px}'+
  '.akc-panel{position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:max(18px,env(safe-area-inset-bottom,0px));z-index:9999;width:min(390px,calc(100vw - 24px));height:min(600px,calc(100vh - 36px));background:#101218;border:1px solid rgba(255,255,255,.1);border-radius:22px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6);color:#F3F4F6;font:400 14.5px/1.5 var(--sans,system-ui);animation:akcIn .3s cubic-bezier(.2,.9,.3,1.2)}'+
  '@keyframes akcIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}'+
  '.akc-head{display:flex;align-items:center;gap:12px;padding:16px 16px 14px;border-bottom:1px solid rgba(255,255,255,.08);background:#14161D}'+
  '.akc-head .av{width:40px;height:40px;border-radius:50%;background:var(--accent,#F2C46D);color:#16120a;display:grid;place-items:center;font:700 14px/1 var(--mono,monospace);position:relative;flex:none}'+
  '.akc-head .av::after{content:"";position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#4ADE80;border:2px solid #14161D}'+
  '.akc-head b{display:block;font-size:15px}.akc-head small{color:#A0A6B2;font-size:12.5px}'+
  '.akc-x{margin-left:auto;background:rgba(255,255,255,.06);border:0;color:#F3F4F6;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:18px;line-height:1}'+
  '.akc-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}'+
  '.akc-m{max-width:86%;padding:10px 13px;border-radius:16px;word-wrap:break-word}.akc-m ul{margin:6px 0;padding-left:18px}.akc-m li{margin:2px 0}'+
  '.akc-m.bot{background:#1B1E27;border-top-left-radius:5px;align-self:flex-start}.akc-m.me{background:var(--accent,#F2C46D);color:#16120a;border-top-right-radius:5px;align-self:flex-end;font-weight:500}'+
  '.akc-m a{color:var(--accent,#F2C46D);font-weight:600}.akc-m.me a{color:#16120a}'+
  '.akc-typing{display:inline-flex;gap:4px;padding:14px}.akc-typing i{width:7px;height:7px;border-radius:50%;background:#A0A6B2;animation:akcDot 1s infinite}.akc-typing i:nth-child(2){animation-delay:.15s}.akc-typing i:nth-child(3){animation-delay:.3s}'+
  '@keyframes akcDot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}'+
  '.akc-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}.akc-chips button{border:1px solid rgba(255,255,255,.16);background:transparent;color:#F3F4F6;border-radius:999px;padding:7px 12px;font:500 13px/1.2 var(--sans,system-ui);cursor:pointer}.akc-chips button:hover{border-color:var(--accent,#F2C46D);color:var(--accent,#F2C46D)}'+
  '.akc-form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(255,255,255,.08);background:#14161D}'+
  '.akc-form input{flex:1;min-width:0;background:#0B0C10;border:1px solid rgba(255,255,255,.12);color:#F3F4F6;border-radius:12px;padding:12px 14px;font:inherit}.akc-form input:focus{outline:none;border-color:var(--accent,#F2C46D)}'+
  '.akc-form button{background:var(--accent,#F2C46D);border:0;border-radius:12px;width:46px;cursor:pointer;display:grid;place-items:center;color:#16120a}'+
  '.akc-sum{background:#0B0C10;border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:10px 12px;margin-top:6px;font-size:13px}'+
  '.akc-note{font-size:11.5px;color:#6B7280;text-align:center;padding:0 12px 10px;background:#14161D}'+
  '@media (prefers-reduced-motion:reduce){.akc-panel,.akc-tease,.akc-typing i{animation:none}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  var launch=document.createElement('button');launch.type='button';launch.className='akc-launch';launch.setAttribute('aria-label','Chat with Archit\'s assistant');
  launch.innerHTML='<span class="av">AK</span><span class="dot" aria-hidden="true"></span>Ask me anything';
  document.body.appendChild(launch);
  var panel=null,log,input,lead=null,opened=false,tease=null;

  function open(){
    if(tease){tease.remove();tease=null;}
    if(panel){panel.hidden=false;launch.hidden=true;input.focus();return;}
    panel=document.createElement('section');panel.className='akc-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Chat with Archit\'s assistant');
    panel.innerHTML='<div class="akc-head"><span class="av">AK</span><div><b>Archit\'s assistant</b><small>Online · replies instantly</small></div><button type="button" class="akc-x" aria-label="Close chat">×</button></div><div class="akc-log" aria-live="polite"></div><form class="akc-form"><label for="akc-in" style="position:absolute;left:-9999px">Your message</label><input id="akc-in" autocomplete="off" placeholder="Ask about services, demos, pricing…"><button type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form><div class="akc-note">Automated assistant. Archit reads every enquiry personally.</div>';
    document.body.appendChild(panel);
    log=panel.querySelector('.akc-log');input=panel.querySelector('input');
    panel.querySelector('.akc-x').onclick=close;
    panel.querySelector('form').onsubmit=function(e){e.preventDefault();var v=input.value.trim();if(!v)return;input.value='';user(v);};
    panel.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
    launch.hidden=true;opened=true;
    bot("Hi! I'm Archit's assistant.<br>I can show you live demos, explain services, or help you get a quote.",['Services','See live demos','Get a quote','How long does it take?']);
    input.focus();
  }
  function close(){panel.hidden=true;launch.hidden=false;launch.focus();}
  function add(html,who){var d=document.createElement('div');d.className='akc-m '+who;d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d;}
  function chips(list){if(!list||!list.length)return;var w=document.createElement('div');w.className='akc-chips';list.forEach(function(c){var b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=function(){w.remove();user(c,true);};w.appendChild(b);});log.appendChild(w);log.scrollTop=log.scrollHeight;}
  function bot(html,c){var t=document.createElement('div');t.className='akc-m bot akc-typing';t.innerHTML='<i></i><i></i><i></i>';log.appendChild(t);log.scrollTop=log.scrollHeight;
    setTimeout(function(){t.remove();add(html,'bot');chips(c);},Math.min(1100,450+html.length*2));}
  function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function user(text,fromChip){
    log.querySelectorAll('.akc-chips').forEach(function(x){x.remove();});
    add(esc(text),'me');
    if(lead)return leadStep(text);
    var id=fromChip&&CHIPMAP[text];
    if(id==='lead'||(!id&&/\b(quote|hire|start a project|get started|interested)\b/i.test(text)&&!/how much|price|cost/i.test(text)))return startLead();
    var e=id?KB.filter(function(x){return x.id===id;})[0]:match(text);
    if(e)bot(e.a,e.c);
    else bot("I'm not sure about that one, but Archit can answer it directly. Want to leave your details, or ask about services, demos, pricing or timelines?",['Leave my details','Services','See live demos']);
  }
  function startLead(){lead={step:0};bot("Great! Three quick questions and Archit will get back to you within 24 hours.<br><br><b>What's your name?</b>");}
  function leadStep(v){
    if(lead.step===0){lead.name=v;lead.step=1;bot('Thanks, '+esc(v.split(' ')[0])+'. <b>What\'s the best email or WhatsApp number to reach you?</b>');return;}
    if(lead.step===1){if(!/@|\d{7,}/.test(v.replace(/[\s-]/g,''))){bot('That doesn\'t look like an email or phone number. Could you check it?');return;}lead.contact=v;lead.step=2;bot('<b>What would you like to build?</b> A line or two is enough.',['A website','An online store','An AI chatbot','Automation / CRM','Custom software']);return;}
    if(lead.step===2){lead.need=v;var body='Hi Archit,\n\nName: '+lead.name+'\nContact: '+lead.contact+'\nProject: '+lead.need+'\n\n(Sent from your portfolio chat)';
      var href='mailto:'+EMAIL+'?subject='+encodeURIComponent('New project enquiry from '+lead.name)+'&body='+encodeURIComponent(body);
      try{var all=JSON.parse(localStorage.getItem('akc-leads')||'[]');all.push({name:lead.name,contact:lead.contact,need:lead.need,at:new Date().toISOString()});localStorage.setItem('akc-leads',JSON.stringify(all));}catch(e){}
      bot('Perfect, here\'s your enquiry:<div class="akc-sum"><b>'+esc(lead.name)+'</b><br>'+esc(lead.contact)+'<br>'+esc(lead.need)+'</div><br>Tap below to send it to Archit by email. He usually replies within 24 hours.<br><br><a href="'+href+'" style="display:inline-block;background:var(--accent,#F2C46D);color:#16120a;padding:9px 14px;border-radius:10px;text-decoration:none">Send my enquiry</a><br><small style="color:#A0A6B2">If your email app doesn\'t open, write to '+EMAIL+' or WhatsApp '+PHONE+'.</small>',['See live demos']);
      lead=null;}
  }
  launch.onclick=open;
  document.querySelectorAll('[data-chat]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open();var q=b.getAttribute('data-chat');if(q)setTimeout(function(){user(q,true);},500);});});
  window.AKChat={open:open};
  setTimeout(function(){
    var seen=false;try{seen=sessionStorage.getItem('akc-tease');}catch(e){}
    if(opened||seen)return;
    tease=document.createElement('div');tease.className='akc-tease';tease.setAttribute('role','button');tease.tabIndex=0;
    tease.innerHTML='Hi! Want a quick tour of live demos, or a quote for your project?<button type="button" aria-label="Dismiss">×</button>';
    document.body.appendChild(tease);
    tease.onclick=function(e){if(e.target.tagName==='BUTTON'){tease.remove();tease=null;return;}open();};
    try{sessionStorage.setItem('akc-tease','1');}catch(e){}
  },7000);
})();
