/* First screen: dots on the left and the film player (from accepted draft 2-8, Dec 23) */
(function(){
  var cv=document.querySelector(".xdots"); if(!cv||matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var cx=cv.getContext("2d"), W=0, H=0, dpr=Math.min(2,window.devicePixelRatio||1), P=[], last=0, vis=true;
  function size(){ var r=cv.getBoundingClientRect(); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; cx.setTransform(dpr,0,0,dpr,0,0); }
  function mk(y){ var o=Math.random()<.16; return {x:Math.random()*W*.55, y:y==null?Math.random()*H:y, r:.5+Math.random()*1.3, a:.18+Math.random()*.5, s:.4+Math.random()*1.2, p:Math.random()*6.3, vy:2+Math.random()*6, vx:(Math.random()-.5)*2, c:o?"253,186,116":(Math.random()<.5?"191,219,254":"255,255,255")}; }
  size(); for(var i=0;i<80;i++) P.push(mk());
  addEventListener("resize",function(){ size(); });
  new IntersectionObserver(function(e){ vis=e[0].isIntersecting; }).observe(cv);
  function f(t){
    requestAnimationFrame(f); if(!vis) return;
    var dt=Math.min(.05,(t-last)/1000||0); last=t; cx.clearRect(0,0,W,H);
    for(var i=0;i<P.length;i++){ var d=P[i]; d.y-=d.vy*dt; d.x+=d.vx*dt; if(d.y<-4){ P[i]=mk(H+4); continue; }
      var al=d.a*(.55+.45*Math.sin(t/1000*d.s+d.p)); cx.beginPath(); cx.arc(d.x,d.y,d.r,0,6.283); cx.fillStyle="rgba("+d.c+","+al.toFixed(3)+")"; cx.fill(); }
  }
  requestAnimationFrame(f);
})();

(function(){
  var SEGD=[{"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261207_211310_57d19c8a-5f60-495f-9f9c-c7d835baed88.mp4", "from": 0.3, "to": 3.7, "flip": true, "step": 0}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261207_213835_4e009cb6-ff20-497e-b2ed-cb83dbfe39d8.mp4", "from": 0.2, "to": 4.2, "zoom": "72% 45%", "step": 0}, {"t": "u", "id": "ui-land", "dur": 5.6, "step": 1}, {"t": "u", "id": "ui-crm", "dur": 5.6, "step": 2}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261207_213322_d532a2a9-4bdc-44cd-b53f-587d3d5f4b40.mp4", "from": 0.2, "to": 3.8, "step": 3, "mpos": "72% 50%"}, {"t": "u", "id": "ui-ai", "dur": 6.2, "step": 3}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261207_220530_847b8f4d-b38b-441a-9792-b77a3ee36cb2.mp4", "from": 0.6, "to": 3.5, "step": 4, "flip": true}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261207_224938_13ef5e5c-ff6b-4cba-98e6-353d23223de2.mp4", "from": 0.2, "to": 6.8, "step": 4, "flip": true}, {"t": "u", "id": "ui-sys", "dur": 8.4, "step": 4}], SEGM=[{"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261209_031405_a6a3ed74-6c7a-4c28-9af7-391a5d8243c9.mp4", "from": 0.3, "to": 4.8, "step": 0}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261207_213835_4e009cb6-ff20-497e-b2ed-cb83dbfe39d8.mp4", "from": 0.6, "to": 4.2, "mpos": "90% 50%", "zoom": "58% 52%", "step": 0}, {"t": "u", "id": "ui-land", "dur": 5.6, "step": 1}, {"t": "u", "id": "ui-crm", "dur": 5.6, "step": 2}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261209_031405_a6e7f60d-fcda-4bd8-bfb7-96c70ff90ef9.mp4", "from": 0.2, "to": 4.8, "step": 3}, {"t": "u", "id": "ui-ai", "dur": 6.2, "step": 3}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261209_031405_f2b7d76c-731f-468e-92f0-1d6cdc6a18bd.mp4", "from": 0.3, "to": 5.6, "step": 4}, {"t": "v", "src": "https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261209_031404_a5d17234-c35d-4f95-aded-5ede8d219e0f.mp4", "from": 0.3, "to": 7.3, "step": 4}, {"t": "u", "id": "ui-sys", "dur": 8.4, "step": 4}], MPOSTER="https://d8j0ntlcm91z4.cloudfront.net/user_3AmGMQGTTgKVebTVlRJ3y9cKf5n/hf_20261209_025024_f0497a6f-e079-47af-a064-c5760fb3db4c.png", STEPS=[["Відеореклама", "Відео без знімальної групи, яке зупиняє погляд"], ["Лендинг", "Сторінка, де клієнт одразу залишає заявку"], ["CRM", "Кожна заявка має статус: нова, в роботі, оплачено, доставка"], ["AI-асистент", "Готує рахунки й документи, дані з цеху одразу в CRM"], ["Своя система", "Усе разом і рішення саме під ваш бізнес"]], FADE=0.7, SEG, starts, L, stepStart, gen=0;
  var film=document.querySelector(".xfilm"), hero=document.querySelector(".hero"), heroIn=document.querySelector(".hero-in"), box=document.querySelector(".xvids");
  var V0=box.querySelector("video");
  var lis=[].slice.call(document.querySelectorAll(".xsteps li")), bars=lis.map(function(l){return l.querySelector("b");});
  var line=document.querySelector(".xline"), ln=line.querySelector(".xln"), ld=line.querySelector(".xld");
  var mq=matchMedia("(min-width:1024px)"), mqm=matchMedia("(max-width:640px)");
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  function play(v){ var p=v.play(); if(p&&p.catch)p.catch(function(){}); return p; }
  function layout(){
    var r=box.getBoundingClientRect(), W=r.width, H=r.height, x0,x1,y0,y1;
    if(mq.matches){ x0=W*.31; x1=W-36; y0=84; y1=H-150; } else if(mqm.matches){ x0=6; x1=W-6; y0=6; y1=H-6; } else { x0=8; x1=W-8; y0=8; y1=H-8; }
    var s=mqm.matches ? Math.min((x1-x0)/300,(y1-y0)/375,1.2) : Math.min((x1-x0)/600,(y1-y0)/430,1.12);
    box.style.setProperty("--cx",((x0+x1)/2)+"px"); box.style.setProperty("--cy",((y0+y1)/2)+"px"); box.style.setProperty("--s",s.toFixed(3));
  }
  var cur=-1, step=-1, cv=null, t0=0, busy=false, holdT=0, queue=[];
  function place(){
    if(mq.matches){ if(film.parentNode!==hero){ hero.insertBefore(film,hero.querySelector(".wrap")); if(cv) play(cv); } }
    else if(film.parentNode!==heroIn){ heroIn.appendChild(film); if(cv) play(cv); }
    layout();
  }
  /* one <video> per video scene: each file loads once, in order, and is never swapped */
  function mk(after){ var v=document.createElement("video"); v.muted=true; v.setAttribute("muted",""); v.setAttribute("playsinline",""); v.setAttribute("preload","auto"); v.className="xdyn"; after.parentNode.insertBefore(v,after.nextSibling); return v; }
  function load(s){
    if(s.ld) return; s.ld=1; var v=s.el;
    v.addEventListener("loadedmetadata",function f(){ v.removeEventListener("loadedmetadata",f); if(v!==cv) v.currentTime=s.from; });
    v.src=s.src; v.load();
  }
  function loadNext(){
    var s=queue.shift(); if(!s) return; load(s); var v=s.el, done=false;
    function go(){ if(done) return; done=true; v.removeEventListener("canplaythrough",go); loadNext(); }
    v.addEventListener("canplaythrough",go); setTimeout(go,3000);
  }
  function warm(s){ /* phones skip preload until play(): start it muted and hidden, then park it at the first frame */
    if(!s || s.t!=="v" || s.el===cv || s.wm) return; s.wm=1; load(s); var v=s.el, p=play(v);
    function park(){ if(v!==cv){ v.pause(); v.currentTime=s.from; } }
    if(p&&p.then) p.then(function(){ setTimeout(park,120); },function(){}); else setTimeout(park,120);
  }
  function build(list){
    SEG=list; SEG.forEach(function(s){ s.dur = s.t==="v" ? s.to-s.from : s.dur; s.ld=0; s.wm=0; s.el=null; });
    starts=[]; var acc=0; SEG.forEach(function(s){ starts.push(acc); acc+=s.dur-FADE; }); L=acc;
    stepStart=[]; SEG.forEach(function(s,i){ if(stepStart[s.step]==null) stepStart[s.step]=starts[i]; });
    [].forEach.call(box.querySelectorAll("video.xdyn"),function(v){ v.pause(); v.removeAttribute("src"); v.load(); v.parentNode.removeChild(v); });
    V0.pause(); V0.classList.remove("xzoom"); V0.style.transformOrigin="";
    var prev=V0, first=true; queue=[];
    SEG.forEach(function(s){ if(s.t!=="v") return; var v = first ? V0 : mk(prev); first=false; prev=v; s.el=v;
      v.classList.toggle("xflip",!!s.flip); v.style.transition=""; v.style.objectPosition=(mqm.matches&&s.mpos)||s.pos||"50% 50%"; queue.push(s); });
  }
  build(mqm.matches && SEGM ? SEGM : SEGD);
  if(mqm.matches && MPOSTER){ V0.setAttribute("poster",MPOSTER); V0.classList.remove("xflip"); }
  function restart(){
    gen++; [].forEach.call(box.querySelectorAll(".xui"),function(e){ e.classList.remove("xon","run"); });
    V0.classList.remove("xon"); cur=-1; step=-1; busy=false; cv=null; holdT=0;
    loadNext(); start(0);
  }
  function swap(){ var want=(mqm.matches && SEGM) ? SEGM : SEGD; if(want!==SEG){ build(want); if(!reduce) restart(); } }
  place(); if(mq.addEventListener){ mq.addEventListener("change",place); mqm.addEventListener("change",function(){ place(); swap(); }); } addEventListener("resize",layout);
  function showStep(s){
    if(s===step) return; step=s;
    lis.forEach(function(l,j){ l.classList.toggle("xcur",j===s); l.classList.toggle("xdone",j<s); if(j>=s) bars[j].style.width="0"; });
    line.classList.add("xout");
    setTimeout(function(){ ln.textContent=STEPS[s][0]; ld.textContent=STEPS[s][1]; line.classList.remove("xout"); },260);
  }
  function nextVideo(after){ for(var k=1;k<=SEG.length;k++){ var j=(after+k)%SEG.length; if(SEG[j].t==="v") return SEG[j]; } return null; }
  function start(i){
    var s=SEG[i], prev=cur, ps=prev>=0?SEG[prev]:null, pel=null;
    if(ps) pel = ps.t==="v" ? ps.el : document.getElementById(ps.id);
    if(s.t==="v"){
      var v=s.el; load(s); cv=v;
      if(v.readyState>=1 && Math.abs(v.currentTime-s.from)>0.12) v.currentTime=s.from;
      v.classList.remove("xzoom"); v.style.transformOrigin="";
      play(v); v.classList.add("xon");
      if(mqm.matches && s.mpan){ setTimeout(function(){ v.style.transition="opacity .9s ease, object-position "+(s.to-s.from)+"s ease-in-out"; v.style.objectPosition=s.mpan; },60); }
    } else {
      cv=null; var el=document.getElementById(s.id); el.classList.remove("run"); void el.offsetWidth; el.classList.add("run","xon"); t0=performance.now();
    }
    if(pel){
      if(ps.t==="v" && ps.zoom){ pel.style.transformOrigin=ps.zoom; pel.classList.add("xzoom"); }
      pel.classList.remove("xon");
      var g0=gen;
      setTimeout(function(){
        if(g0!==gen) return;
        if(ps.t==="v"){ if(pel===cv) return; pel.pause(); pel.classList.remove("xzoom"); pel.style.transformOrigin=""; pel.style.transition=""; pel.style.objectPosition=(mqm.matches&&ps.mpos)||ps.pos||"50% 50%"; pel.currentTime=ps.from; }
        else pel.classList.remove("run");
      },FADE*1000+250);
    }
    warm(nextVideo(i));
    cur=i; busy=false;
  }
  if(reduce){ showStep(0); return; }
  loadNext(); start(0);
  function tick(){
    var s=SEG[cur], el;
    if(s.t==="v"){ el=(cv.currentTime||s.from)-s.from; if(cv.readyState<2) el=Math.max(0,el); }
    else el=(performance.now()-t0)/1000;
    el=Math.max(0,el);
    var g=starts[cur]+Math.min(el,s.dur-FADE);
    showStep(s.step);
    var a=stepStart[s.step], b=(s.step+1<stepStart.length)?stepStart[s.step+1]:L;
    bars[s.step].style.width=Math.min(100,Math.max(0,(g-a)/(b-a)*100))+"%";
    if(!busy && s.dur-el<FADE){
      var nx=SEG[(cur+1)%SEG.length];
      if(nx.t==="v" && nx.el.readyState<3){ load(nx); if(!holdT) holdT=performance.now(); if(performance.now()-holdT<2500){ requestAnimationFrame(tick); return; } }
      holdT=0; busy=true; start((cur+1)%SEG.length);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
