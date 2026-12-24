'use strict';
const $ = (id) => document.getElementById(id);
const $$ = (q, r=document) => [...r.querySelectorAll(q)];
const data = window.PORTFOLIO;
const escapeHtml = (v) => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mediaReduce = matchMedia('(prefers-reduced-motion: reduce)');
function readPrefs(){try{return JSON.parse(localStorage.getItem('bhanu-universe-prefs')||'{}')}catch{return {}}}
const prefs = {quality:'auto', reduced:mediaReduce.matches, sound:false, ...readPrefs()};
if(!['auto','high','low'].includes(prefs.quality))prefs.quality='auto';
let activeDialog=null, lastFocus=null, toastTimer=0, audioContext=null;
function savePrefs(){try{localStorage.setItem('bhanu-universe-prefs',JSON.stringify(prefs))}catch{}}
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2500)}
function playTone(type='click'){
  if(!prefs.sound)return;
  try{
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
    const osc=audioContext.createOscillator(), gain=audioContext.createGain(), t=audioContext.currentTime;
    osc.type='sine';osc.frequency.setValueAtTime(type==='open'?460:650,t);osc.frequency.exponentialRampToValueAtTime(type==='open'?760:450,t+.13);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.06,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+.17);
    osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+.18);
  }catch{}
}
function applyPrefs(){
  document.body.classList.toggle('reduced-motion',prefs.reduced||mediaReduce.matches);
  document.body.classList.toggle('performance-mode',prefs.quality==='low'||(prefs.quality==='auto'&&(innerWidth<680||(navigator.hardwareConcurrency||8)<=4)));
  $('soundToggle').setAttribute('aria-pressed',String(prefs.sound));
  $('soundCheck').checked=prefs.sound;$('reduceMotion').checked=prefs.reduced;$('qualitySelect').value=prefs.quality;
  if(window.heroRenderer) window.heroRenderer.refresh();
  if(window.experienceRefresh)window.experienceRefresh();
}
applyPrefs();
$('qualitySelect').addEventListener('change',e=>{prefs.quality=e.target.value;savePrefs();applyPrefs();toast('Graphics quality updated')});
$('reduceMotion').addEventListener('change',e=>{prefs.reduced=e.target.checked;savePrefs();applyPrefs();toast(prefs.reduced?'Reduced motion enabled':'Motion enabled')});
function toggleSound(next){prefs.sound=next;savePrefs();applyPrefs();if(next)playTone('open');toast(next?'Sound effects on':'Sound effects off')}
$('soundToggle').addEventListener('click',()=>toggleSound(!prefs.sound));
$('soundCheck').addEventListener('change',e=>toggleSound(e.target.checked));
function openDialog(name){
  const dialog=$(name+'Dialog');if(!dialog)return;
  if(activeDialog===dialog&&dialog.open)return;
  const old=activeDialog;if(!old?.open)lastFocus=document.activeElement;if(old?.open)old.close();
  activeDialog=dialog;dialog.showModal();document.body.style.overflow='hidden';playTone('open');
  if(name==='terminal')setTimeout(()=>$('terminalInput').focus(),80);
  if(name==='chat')setTimeout(()=>$('chatInput').focus(),80);
  if(name==='palette')setTimeout(()=>$('paletteInput').focus(),60);
  if(name==='play')setTimeout(()=>gravity.resize(),40);
}
$$('dialog').forEach(dialog=>{
  dialog.addEventListener('close',()=>{if(activeDialog===dialog){activeDialog=null;document.body.style.overflow='';lastFocus?.focus?.({preventScroll:true})}if(dialog.id==='playDialog')resetReaction()});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
});
document.addEventListener('click',e=>{
  const opener=e.target.closest('[data-open]'), close=e.target.closest('[data-close]');
  if(opener)openDialog(opener.dataset.open);
  if(close)close.closest('dialog')?.close();
  if(e.target.closest('button,a[href]')&&!opener)playTone();
});
$('settingsBtn').addEventListener('click',()=>openDialog('settings'));
$('menuBtn').addEventListener('click',()=>{const n=$('navLinks');const open=n.classList.toggle('open');$('menuBtn').setAttribute('aria-expanded',String(open));$('menuBtn').textContent=open?'×':'☰'});
$$('#navLinks a').forEach(a=>a.addEventListener('click',()=>{$('navLinks').classList.remove('open');$('menuBtn').setAttribute('aria-expanded','false');$('menuBtn').textContent='☰'}));
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openDialog(e.shiftKey?'chat':'palette')}
  if(e.key==='~'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!activeDialog){e.preventDefault();openDialog('terminal')}
});
$('copyEmail').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(data.email);toast('Email copied to clipboard')}catch{toast('Email: '+data.email)}});
document.documentElement.classList.add('js');
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}}),{threshold:.06});
function observeReveals(ctx=document){$$('.reveal:not(.revealed)',ctx).forEach(el=>observer.observe(el))}
observeReveals();
function onScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;$('progress').style.width=(max?scrollY/max*100:0)+'%';
  const links=$$('#navLinks a');let current='';
  for(const link of links){const el=document.querySelector(link.getAttribute('href'));if(el&&el.getBoundingClientRect().top<=150)current=link.getAttribute('href')}
  links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===current));
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
function hideLoader(){const loader=$('loader');if(!loader.classList.contains('done'))loader.classList.add('done')}
setTimeout(hideLoader,prefs.reduced?30:950);
addEventListener('pageshow',()=>setTimeout(hideLoader,1100));

// A depth-sorted, perspective-projected 3D neural sphere. It uses a single canvas,
// precomputes edges, adapts particle density, and pauses when off-screen.
class HeroRenderer{
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.w=0;this.h=0;this.t=0;this.angleX=-.16;this.angleY=.4;this.drag=false;this.dx=0;this.dy=0;this.pointerX=0;this.pointerY=0;this.visible=true;this.last=0;this.points=[];this.edges=[];
    if(!this.ctx)return;
    this.build();
    this.ro=new ResizeObserver(()=>{this.resize();this.draw(0)});this.ro.observe(canvas);
    new IntersectionObserver(es=>this.visible=es[0].isIntersecting,{threshold:0}).observe(canvas);
    canvas.addEventListener('pointerdown',e=>{this.drag=true;this.dx=e.clientX;this.dy=e.clientY;if(e.pointerType==='mouse')canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener('pointermove',e=>{
      const r=canvas.getBoundingClientRect();this.pointerX=(e.clientX-r.left)/r.width-.5;this.pointerY=(e.clientY-r.top)/r.height-.5;
      if(this.drag){this.angleY+=(e.clientX-this.dx)*.008;this.angleX=Math.max(-1.4,Math.min(1.4,this.angleX+(e.clientY-this.dy)*.007));this.dx=e.clientX;this.dy=e.clientY;if(prefs.reduced||mediaReduce.matches)this.draw(0)}
    });
    const stop=()=>this.drag=false;canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('pointerleave',()=>{this.pointerX=0;this.pointerY=0;stop()});
    $('resetOrbit').addEventListener('click',()=>{this.angleX=-.16;this.angleY=.4;this.zoom=1;this.pointerX=this.pointerY=0;this.draw(0);toast('Scene reset')});
    this.resize();this.draw(0);requestAnimationFrame(t=>this.loop(t));
  }
  low(){return prefs.quality==='low'||(prefs.quality==='auto'&&(innerWidth<680||(navigator.hardwareConcurrency||8)<=4))}
  build(){
    this.isLow=this.low();const n=this.isLow?210:430;const phi=Math.PI*(3-Math.sqrt(5));this.points=[];this.edges=[];
    for(let i=0;i<n;i++){const y=1-i/(n-1)*2;const r=Math.sqrt(Math.max(0,1-y*y));const a=i*phi;const noise=1+Math.sin(i*13.3)*.052;this.points.push({x:Math.cos(a)*r*noise,y:y*noise,z:Math.sin(a)*r*noise,phase:i*2.4,tint:i%11===0?'cyan':i%7===0?'white':'violet'})}
    const threshold=this.isLow?.23:.15;
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=this.points[i],b=this.points[j];const d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;if(d<threshold**2)this.edges.push([i,j])}
    // Inner and exterior stars have independent parallax.
    this.stars=Array.from({length:this.isLow?110:215},(_,i)=>({x:((Math.sin(i*712.31)*10000)%1+1)%1,y:((Math.sin(i*58.71+2)*8000)%1+1)%1,a:.15+((i*11)%13)/18,r:i%19===0?1.8:.4+(i%5)*.15,phase:i*1.7}));
  }
  resize(){
    const r=this.canvas.getBoundingClientRect();this.w=r.width;this.h=r.height;const ratio=Math.min(devicePixelRatio||1,this.isLow?1.2:1.75);this.canvas.width=Math.round(this.w*ratio);this.canvas.height=Math.round(this.h*ratio);this.ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  refresh(){if(this.low()!==this.isLow){this.build();this.resize()}this.draw(0)}
  rotate(p){
    const a=this.angleY+(prefs.reduced?0:this.pointerX*.12),b=this.angleX+(prefs.reduced?0:this.pointerY*.12);
    const cx=Math.cos(a),sx=Math.sin(a),cy=Math.cos(b),sy=Math.sin(b);const x=p.x*cx+p.z*sx,z=-p.x*sx+p.z*cx;return{ x,y:p.y*cy-z*sy,z:p.y*sy+z*cy };
  }
  project(p,R,cx,cy){const q=this.rotate(p),perspective=3.2/(3.2-q.z);return{x:cx+q.x*R*perspective,y:cy+q.y*R*perspective,z:q.z,k:perspective}}
  line(a,b,color,width=1){const c=this.ctx;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
  draw(dt){
    if(!this.ctx||!this.w||!this.h)return;
    const c=this.ctx,w=this.w,h=this.h,cx=w*.5,cy=h*.505,R=Math.min(w,h)*.303*(this.zoom||1);this.t+=dt;
    c.clearRect(0,0,w,h);
    const glow=c.createRadialGradient(cx,cy,0,cx,cy,R*1.7);glow.addColorStop(0,'#8d49e82e');glow.addColorStop(.32,'#8b48e522');glow.addColorStop(.75,'#6131a010');glow.addColorStop(1,'transparent');c.fillStyle=glow;c.fillRect(0,0,w,h);
    for(const s of this.stars){const a=s.a*(prefs.reduced?1:.72+.28*Math.sin(this.t*.85+s.phase));c.fillStyle='rgba(190,168,240,'+a.toFixed(3)+')';const x=s.x*w,y=s.y*h;c.beginPath();c.arc(x,y,s.r,0,Math.PI*2);c.fill()}
    // Backdrop rings and orbit ticks.
    c.save();c.translate(cx,cy);c.strokeStyle='#8972bc2d';c.lineWidth=.8;
    for(let j=0;j<3;j++){c.beginPath();c.arc(0,0,R*(1.24+j*.12),0,Math.PI*2);c.stroke()}
    for(let i=0;i<72;i++){const a=i*Math.PI/36,r=R*1.48,l=i%6===0?8:3;c.strokeStyle=i%6===0?'#b998fa67':'#8c76ba30';c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));c.stroke()}
    c.restore();
    // Draw mathematical orbital rings behind and in front of the sphere.
    const rings=[{r:1.30,tilt:.32,az:.32,col:'rgba(180,143,255,0.41)'},{r:1.43,tilt:.48,az:2.15,col:'rgba(105,194,255,0.27)'},{r:1.19,tilt:.20,az:1.10,col:'rgba(206,165,255,0.21)'}];
    const ringPoints=rings.map((ring,k)=>{
      const points=[];for(let i=0;i<=100;i++){let a=i/100*Math.PI*2;const x=Math.cos(a)*ring.r,y=Math.sin(a)*ring.r*ring.tilt,z=Math.sin(a)*ring.r*Math.sqrt(1-ring.tilt**2);const ca=Math.cos(ring.az),sa=Math.sin(ring.az);points.push(this.project({x:x*ca-y*sa,y:x*sa+y*ca,z},R,cx,cy))}return{ring,points,k};
    });
    function ringHalf(renderer,front){for(const {ring,points,k} of ringPoints){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if((a.z+b.z>0)===front)renderer.line(a,b,ring.col,k===0?1.35:.85)}}}
    ringHalf(this,false);
    const proj=this.points.map(p=>this.project(p,R,cx,cy));
    const sphereGlow=c.createRadialGradient(cx-R*.12,cy-R*.18,R*.1,cx,cy,R*1.13);sphereGlow.addColorStop(0,'rgba(183,118,255,.16)');sphereGlow.addColorStop(.66,'rgba(89,37,158,.09)');sphereGlow.addColorStop(1,'rgba(31,8,61,0)');c.fillStyle=sphereGlow;c.beginPath();c.arc(cx,cy,R*1.12,0,Math.PI*2);c.fill();
    // Network edges on the globe; brighter on the near hemisphere.
    for(const [i,j] of this.edges){const a=proj[i],b=proj[j],z=(a.z+b.z)/2,alpha=.08+(z+1)*.14;c.strokeStyle='rgba(174,131,255,'+alpha.toFixed(3)+')';c.lineWidth=z>.2?.9:.55;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
    const indexes=proj.map((p,i)=>i).sort((a,b)=>proj[a].z-proj[b].z);
    for(const i of indexes){const p=proj[i],orig=this.points[i];let brightness=.22+(p.z+1)*.31;let pulse=prefs.reduced?1:(.8+.2*Math.sin(this.t*2+orig.phase));const radius=(orig.tint==='cyan'?2.25:orig.tint==='white'?1.95:1.3)*p.k;const fill=orig.tint==='cyan'?'111,230,234':orig.tint==='white'?'238,225,255':'190,149,255';if(p.z>.28&&orig.tint!=='violet'){c.fillStyle='rgba('+fill+','+(.13*pulse).toFixed(3)+')';c.beginPath();c.arc(p.x,p.y,radius*4.2,0,Math.PI*2);c.fill()}c.fillStyle='rgba('+fill+','+(brightness*pulse).toFixed(3)+')';c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2);c.fill()}
    ringHalf(this,true);
    for(const {points,k} of ringPoints){const p=points[Math.floor(((this.t*(6+k*3)+k*24)%100+100)%100)];c.fillStyle=k===1?'#8be6ff':'#e1caff';c.shadowColor=c.fillStyle;c.shadowBlur=14;c.beginPath();c.arc(p.x,p.y,3.5,0,Math.PI*2);c.fill();c.shadowBlur=0}
    // Deliberately restrained HUD crosshair.
    c.strokeStyle='#aa8eeb65';c.lineWidth=1;c.beginPath();c.moveTo(cx-7,cy);c.lineTo(cx+7,cy);c.moveTo(cx,cy-7);c.lineTo(cx,cy+7);c.stroke();
  }
  loop(t){
    const interval=this.isLow?1000/30:1000/60;
    if(!prefs.reduced&&!mediaReduce.matches&&this.visible&&!document.hidden&&t-this.last>=interval-1){const dt=Math.min((t-this.last)/1000,.05);this.last=t;if(!this.drag)this.angleY+=dt*.12;this.draw(dt)}
    else if(!this.visible||document.hidden)this.last=t;
    requestAnimationFrame(next=>this.loop(next));
  }
}
window.heroRenderer=new HeroRenderer($('universe'));

// Project collection: each concept illustration is assembled with actual HTML/CSS.
function artContent(project){
  const heading=escapeHtml(project.title);
  const bars=(heights)=>'<div class="art-chart">'+heights.map(h=>'<i style="--h:'+h+'%"></i>').join('')+'</div>';
  const line='<span class="art-line"></span>';
  const block='<div class="art-block"><i></i>'+line+line+'</div>';
  let body='<div class="art-heading">'+heading+'</div>';
  if(project.art==='campus')body+=block+block+'<div class="art-bubble">AI campus assistant · Ask a question</div>';
  if(project.art==='photos')body+='<div class="art-photos">'+['⌚','⌑','♧'].map(s=>'<div class="art-photo"><i>'+s+'</i>'+line+'</div>').join('')+'</div>'+block;
  if(project.art==='risk')body='<div class="art-metric"><small>Risk model</small><strong>XGB</strong></div><div class="art-metric"><small>Explanation</small><strong>SHAP</strong></div>'+bars([34,60,46,74,84,65,92,52]);
  if(project.art==='social')body+='<div class="art-photos">'+['◉','◇','✦'].map(s=>'<div class="art-photo"><i>'+s+'</i>'+line+'</div>').join('')+'</div>'+block;
  if(project.art==='spam')body='<div class="art-metric"><small>Text</small><strong>TF-IDF</strong></div><div class="art-metric"><small>Classifier</small><strong>NLP</strong></div>'+bars([25,15,43,57,80,68,90]);
  if(project.art==='rag')body+='<div class="art-pipeline"><b>▤</b><span>›</span><b>◎</b><span>›</span><b>✦</b></div><div class="art-bubble right">Grounded answer + source</div>';
  const symbols={campus:['✦','⌘'],photos:['⌑','⌖'],risk:['∑','▥'],social:['♡','◎'],spam:['@','✓'],rag:['▤','◈']}[project.art]||['✦','◎'];
  const decor='<div class="art-decoration"><div class="art-halo"></div><div class="art-halo second"></div><span class="art-satellite sat-one">'+symbols[0]+'</span><span class="art-satellite sat-two">'+symbols[1]+'</span></div>';
  return '<div class="project-art" data-art="'+project.art+'" style="--art:'+project.color+';--artbg:'+project.bg+'" aria-hidden="true"><div class="cinematic-project-art"></div>'+decor+'<div class="art-window '+project.art+'"><div class="art-toolbar"><i></i><i></i><i></i><span>'+heading+'</span></div><div class="art-body"><div class="art-sidebar"><i></i><i></i><i></i><i></i><i></i></div><div class="art-content">'+body+'</div></div></div><span class="art-label">Concept illustration</span></div>';
}
const tags=(list)=>'<div class="tag-list">'+list.map(t=>'<span class="tag">'+escapeHtml(t)+'</span>').join('')+'</div>';
let projectFilter='all';
function renderProjects(filter=projectFilter){
  projectFilter=filter;const query=$('projectSearch').value.toLowerCase().trim();
  const matches=data.projects.filter(p=>(filter==='all'||p.category.includes(filter))&&(!query||[p.title,p.type,p.description,...p.stack].join(' ').toLowerCase().includes(query)));
  $('projectCount').textContent=matches.length+' of '+data.projects.length;
  $('projectGrid').innerHTML=matches.length?matches.map((p,i)=>
    '<button type="button" class="project-card orbit-card" data-project="'+p.id+'" aria-label="Explore '+escapeHtml(p.title)+'">'+artContent(p)+'<div class="project-content"><div class="project-type">'+escapeHtml(p.type)+'</div><h3>'+escapeHtml(p.title)+'</h3><p>'+escapeHtml(p.description)+'</p>'+tags(p.stack.slice(0,5))+'<div class="project-link">Explore project <span>✦</span></div></div></button>').join(''):'<div class="no-projects">No projects match your search. Try a different technology or project name.</div>';
  if(window.projectOrbitController)window.projectOrbitController.refresh();
}
renderProjects();
$('projectFilters').addEventListener('click',e=>{const btn=e.target.closest('[data-filter]');if(!btn)return;$$('#projectFilters .filter').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});renderProjects(btn.dataset.filter)});
$('projectSearch').addEventListener('input',()=>renderProjects());
function showProject(id){
  const p=data.projects.find(x=>x.id===id);if(!p)return;
  $('projectDetail').innerHTML='<div class="project-detail-art">'+artContent(p)+'</div><span class="project-type">'+escapeHtml(p.type)+'</span><h3 class="detail-title">'+escapeHtml(p.title)+'</h3><p class="detail-description">'+escapeHtml(p.description)+'</p>'+tags(p.stack)+'<div class="detail-body"><div class="detail-box"><h4>What it solves</h4><p>'+escapeHtml(p.purpose)+'</p></div><div class="detail-box"><h4>Architecture</h4><p>'+escapeHtml(p.architecture)+'</p></div><div class="detail-box"><h4>Key features</h4><ul>'+p.features.map(x=>'<li>'+escapeHtml(x)+'</li>').join('')+'</ul></div><div class="detail-box"><h4>What I learned</h4><p>'+escapeHtml(p.learning)+'</p></div></div><div class="detail-actions"><a class="button secondary" href="'+data.github+'" target="_blank" rel="noopener">GitHub profile</a>'+(p.demo?'<a class="button primary" href="'+p.demo+'" target="_blank" rel="noopener">Open demo</a>':'')+'</div><p class="detail-caption">Concept illustration, not a live application screenshot.'+(p.notes?' '+escapeHtml(p.notes):'')+'</p>';
  openDialog('project');
}
$('projectGrid').addEventListener('click',e=>{const button=e.target.closest('[data-project]');if(button){if(window.projectOrbitController&&!window.projectOrbitController.handleClick(button,e))return;showProject(button.dataset.project)}});

// Skills constellation: native buttons provide keyboard and touch interaction.
let activeSkill='web';
function renderSkills(){
  $('skillNodes').innerHTML=data.skills.map(s=>'<button type="button" class="map-node" data-skill="'+s.id+'" style="left:'+s.x+'%;top:'+s.y+'%" aria-pressed="false"><span class="node-symbol">'+escapeHtml(s.symbol)+'</span><span class="node-text">'+escapeHtml(s.name)+'</span></button>').join('');
  selectSkill(activeSkill);
}
function selectSkill(id){
  const s=data.skills.find(x=>x.id===id);if(!s)return;activeSkill=id;
  $$('#skillNodes .map-node').forEach(n=>{const active=n.dataset.skill===id;n.classList.toggle('active',active);n.setAttribute('aria-pressed',String(active))});
  $('skillDetail').innerHTML='<span class="skill-symbol">'+escapeHtml(s.symbol)+'</span><span class="mini-label">EXPLORE THE TOOLKIT</span><h3>'+escapeHtml(s.name)+'</h3><p>'+escapeHtml(s.description)+'</p>'+tags(s.tags)+'<h4>Connected projects & practice</h4><ul>'+s.uses.map(x=>'<li>'+escapeHtml(x)+'</li>').join('')+'</ul>';
  drawMap();
}
function drawMap(){
  const canvas=$('skillCanvas'),ctx=canvas.getContext('2d');if(!ctx)return;const r=canvas.getBoundingClientRect(),w=r.width,h=r.height,ratio=Math.min(devicePixelRatio||1,1.6);const cw=Math.round(w*ratio),ch=Math.round(h*ratio);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const center={x:w*.5,y:h*.5};
  ctx.strokeStyle='#7053a64c';ctx.lineWidth=1;ctx.beginPath();
  data.skills.forEach((s,i)=>{let x=w*s.x/100,y=h*s.y/100;i===0?ctx.moveTo(x,y):ctx.lineTo(x,y)});ctx.closePath();ctx.stroke();
  data.skills.forEach(s=>{const x=w*s.x/100,y=h*s.y/100,a=s.id===activeSkill;ctx.strokeStyle=a?'#ad90ff':'#7554a86c';ctx.lineWidth=a?1.8:1;ctx.setLineDash(a?[]:[4,5]);ctx.beginPath();ctx.moveTo(center.x,center.y);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);if(a){ctx.fillStyle='#dfc9ff';ctx.shadowColor='#b18bff';ctx.shadowBlur=10;ctx.beginPath();ctx.arc((center.x+x)/2,(center.y+y)/2,3.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}});
}
renderSkills();new ResizeObserver(drawMap).observe($('skillCanvas'));
$('skillNodes').addEventListener('click',e=>{const b=e.target.closest('[data-skill]');if(b)selectSkill(b.dataset.skill)});

// Local knowledge retrieval. Text is curated; this does not call or impersonate an LLM.
const knowledge=[...data.knowledge,...data.projects.map(p=>({title:p.title,text:p.description+' '+p.architecture+' Key features: '+p.features.join('; ')+'.',keys:[...p.tags,p.id,...p.title.toLowerCase().split(/\s+/)]}))];
const stopwords=new Set('what is are the a an about tell me how does do you your i it of and to for in can please with on was were why which be this that who'.split(' '));
function tokenize(text){return (text.toLowerCase().match(/[a-z0-9-]+/g)||[]).filter(t=>!stopwords.has(t))}
function retrieve(query,limit=3){
  const q=tokenize(query);if(!q.length)return [];
  return knowledge.map(k=>{const title=k.title.toLowerCase(),body=k.text.toLowerCase(),keyset=new Set(k.keys);let score=0;q.forEach(t=>{if(keyset.has(t))score+=5;if(title.split(/\W+/).includes(t))score+=4;if(body.split(/\W+/).includes(t))score+=1;});if(query.toLowerCase().includes(title))score+=10;return {...k,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
}
function renderRetrieval(query){
  const results=retrieve(query,2);
  $('ragResults').innerHTML=results.length?results.map(r=>'<div class="rag-result"><strong>'+escapeHtml(r.title)+'</strong><span>'+escapeHtml(r.text.length>155?r.text.slice(0,152)+'…':r.text)+'</span></div>').join(''):'<div class="rag-result"><strong>No matching note</strong><span>Try CampusBridge, skills, RAG, or LangGraph.</span></div>';
}
$('ragForm').addEventListener('submit',e=>{e.preventDefault();renderRetrieval($('ragInput').value.trim())});renderRetrieval($('ragInput').value);
function updateNeuron(){
  const a=+$('rangeA').value,b=+$('rangeB').value,c=+$('rangeC').value,z=a*1.2+b*(-.7)+c,y=1/(1+Math.exp(-z));
  for(const [id,val] of [['valA',a],['valB',b],['valC',c],['input1',a],['input2',b],['input3',c]])$(id).textContent=val.toFixed(1);
  $('neuronOutput').textContent=y.toFixed(2);$('activationFormula').textContent='σ(1.2A − 0.7B + bias) = σ('+z.toFixed(2)+')';
  $('activationState').textContent=y>=.5?'Activated':'Not activated';$('activationState').style.color=y>=.5?'#9eebce':'#e2a6ce';
  $('neuronOutput').style.background=y>=.5?'#203c35':'#3c2034';$('neuronOutput').style.color=y>=.5?'#97f6d4':'#f2b3da';
}
['rangeA','rangeB','rangeC'].forEach(id=>$(id).addEventListener('input',updateNeuron));updateNeuron();
function addMessage(role,message,source=''){
  const el=document.createElement('div');el.className='message '+role;el.textContent=message;
  if(source){const small=document.createElement('small');small.textContent='Portfolio notes: '+source;el.appendChild(small)}
  $('chatMessages').appendChild(el);$('chatMessages').scrollTop=$('chatMessages').scrollHeight;
}
addMessage('assistant','Hey! I’m Bhanu’s portfolio assistant. Ask me about his skills, projects, university, learning journey, or interests. I search a curated local knowledge base.');
let chatPending=false;
function sendChat(query){
  query=query.trim();if(!query||chatPending)return;addMessage('user',query);$('chatInput').value='';chatPending=true;
  const q=query.toLowerCase().trim(),matches=retrieve(query,2);const reply=()=>{
    if(/^(hi|hello|hey|hello there)[!?. ]*$/.test(q))addMessage('assistant','Hello! Try asking about CampusBridge, Bhanu’s skills, or what he is currently learning.');
    else if(!matches.length)addMessage('assistant','I couldn’t find that in the portfolio notes. I don’t have live web access or a generative model; try a question about Bhanu, his projects, or learning journey.');
    else{const top=matches[0];addMessage('assistant',top.text,top.title)}
    chatPending=false;playTone();
  };setTimeout(reply,prefs.reduced?0:350);
}
$('chatForm').addEventListener('submit',e=>{e.preventDefault();sendChat($('chatInput').value)});
$$('.chat-suggestions button').forEach(b=>b.addEventListener('click',()=>sendChat(b.textContent)));

// Terminal: a sandboxed command interpreter, no arbitrary code execution.
const term=$('terminalOutput');let history=[],historyIndex=0;
function printTerminal(text,kind=''){const div=document.createElement('div');if(kind)div.className=kind;div.textContent=text;term.appendChild(div);term.scrollTop=term.scrollHeight}
function startup(){printTerminal('BHANU / DIGITAL UNIVERSE  [LOCAL TERMINAL]','system');printTerminal('Welcome, explorer. Type help to see commands.\nTip: Press Ctrl+K for quick navigation, Ctrl+Shift+K for Ask Bhanu, or ~ for this terminal.')}
startup();
function executeCommand(raw){
  const input=raw.trim();if(!input)return;history.push(input);historyIndex=history.length;printTerminal('guest@universe:~$ '+input,'cmd');
  const [command,...args]=input.toLowerCase().split(/\s+/);
  const sections={home:'home',about:'about',projects:'projects',skills:'skills',lab:'lab',contact:'contact',beyond:'beyond'};
  switch(command){
    case 'help':printTerminal('about       Learn about Bhanu\nskills      Show technical toolkit\nprojects    List projects\nopen <name> Open a project (try campusbridge)\ngo <section> Navigate: home, about, projects, skills, lab, beyond, contact\nask <question> Search portfolio notes\ncontact     Show contact information\nplay        Open the playground\nclear       Clear terminal output\nwhoami      Identify this session\nexit        Close the terminal\n\nThere might be more hiding in the universe.');break;
    case 'about':printTerminal(data.knowledge[0].text);break;
    case 'skills':printTerminal(data.skills.map(s=>s.name+': '+s.tags.join(', ')).join('\n'));break;
    case 'projects':printTerminal(data.projects.map(p=>p.id.padEnd(15)+' '+p.title).join('\n'));break;
    case 'open':{const p=data.projects.find(x=>x.id===args[0]||x.title.toLowerCase()===args.join(' '));if(p){showProject(p.id)}else printTerminal('Project not found. Type projects for available IDs.','error');break;}
    case 'go':{const id=sections[args[0]];if(id){$('terminalDialog').close();setTimeout(()=>document.getElementById(id).scrollIntoView({behavior:prefs.reduced?'auto':'smooth'}),40)}else printTerminal('Choose a section: '+Object.keys(sections).join(', '),'error');break}
    case 'ask':{const query=raw.trim().slice(4),r=retrieve(query,1)[0];printTerminal(r?r.text+'\n[Source: '+r.title+']':'No matching portfolio note.');break}
    case 'contact':printTerminal('Email: '+data.email+'\nGitHub: '+data.github+'\nLinkedIn: '+data.linkedin);break;
    case 'play':openDialog('play');break;
    case 'clear':term.replaceChildren();break;
    case 'whoami':printTerminal('You are a curious explorer. Welcome to Bhanu’s universe.','system');break;
    case 'exit':$('terminalDialog').close();break;
    case 'secret':case 'easteregg':printTerminal('✦ SECRET FOUND ✦\nThe best systems begin with a curious question. Keep exploring.','system');toast('Secret discovery unlocked');break;
    case 'sudo':printTerminal('Permission denied: this is an imagination-powered terminal. Try secret.','error');break;
    default:printTerminal('Unknown command: '+command+'. Type help.','error');
  }
}
$('terminalForm').addEventListener('submit',e=>{e.preventDefault();const raw=$('terminalInput').value;$('terminalInput').value='';executeCommand(raw)});
$('terminalInput').addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();historyIndex=Math.max(0,Math.min(history.length,historyIndex+(e.key==='ArrowUp'?-1:1)));$('terminalInput').value=history[historyIndex]||''}});

// A gravity toy with bounded particles and a reaction-time challenge.
class GravityGame{
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.particles=[];this.w=0;this.h=0;this.last=0;this.attractor=null;this.resize();new ResizeObserver(()=>this.resize()).observe(canvas);
    canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;this.launch(x,y);this.attractor={x,y};canvas.setPointerCapture?.(e.pointerId)});
    canvas.addEventListener('pointermove',e=>{if(this.attractor){const r=canvas.getBoundingClientRect();this.attractor={x:e.clientX-r.left,y:e.clientY-r.top}}});
    for(const ev of ['pointerup','pointercancel','pointerleave'])canvas.addEventListener(ev,()=>this.attractor=null);
    requestAnimationFrame(t=>this.loop(t));
  }
  resize(){const r=this.canvas.getBoundingClientRect();if(!r.width||!r.height)return;this.w=r.width;this.h=r.height;const ratio=Math.min(devicePixelRatio||1,1.5);this.canvas.width=this.w*ratio;this.canvas.height=this.h*ratio;this.ctx.setTransform(ratio,0,0,ratio,0,0);if(!this.particles.length)this.launch(this.w*.5,this.h*.5,36)}
  launch(x,y,n=32){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,speed=1.1+Math.random()*3.8;this.particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:1+Math.random()*2,life:1,color:i%4===0?'#75e1de':i%6===0?'#f6a7e4':'#b49afc'})}this.particles=this.particles.slice(-250);if(prefs.reduced)this.draw(false)}
  draw(update=true){if(!this.w||!this.h)return;const c=this.ctx;c.fillStyle='#080710';c.fillRect(0,0,this.w,this.h);const g=c.createRadialGradient(this.w/2,this.h/2,0,this.w/2,this.h/2,Math.max(this.w,this.h)*.55);g.addColorStop(0,'#321c4b');g.addColorStop(1,'#080710');c.fillStyle=g;c.fillRect(0,0,this.w,this.h);const target=this.attractor||{x:this.w/2,y:this.h/2};c.strokeStyle='#9e7fe144';c.beginPath();c.arc(target.x,target.y,18,0,Math.PI*2);c.stroke();c.fillStyle='#c4b1fc';c.beginPath();c.arc(target.x,target.y,3,0,Math.PI*2);c.fill();
    for(const p of this.particles){const dx=target.x-p.x,dy=target.y-p.y,dist=Math.max(35,Math.hypot(dx,dy));if(update){p.vx+=(dx/dist)*.035;p.vy+=(dy/dist)*.035;p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>this.w){p.vx*=-1;p.x=Math.max(0,Math.min(this.w,p.x))}if(p.y<0||p.y>this.h){p.vy*=-1;p.y=Math.max(0,Math.min(this.h,p.y))}p.vx*=.999;p.vy*=.999}c.globalAlpha=.9;c.fillStyle=p.color;c.beginPath();c.arc(p.x,p.y,p.r,0,Math.PI*2);c.fill();c.globalAlpha=.2;c.strokeStyle=p.color;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*4,p.y-p.vy*4);c.stroke();c.globalAlpha=1}
  }
  loop(t){if($('playDialog').open&&!$('gravityGame').hidden&&t-this.last>30){this.last=t;this.draw(!prefs.reduced&&!mediaReduce.matches)}requestAnimationFrame(tt=>this.loop(tt))}
  clear(){this.particles=[];this.launch(this.w*.5,this.h*.5,24);this.draw(false)}
}
const gravity=new GravityGame($('gravityCanvas'));$('gravityClear').addEventListener('click',()=>gravity.clear());
let reactionState='idle',reactionTimer=0,reactionStart=0,reactionBest=0;
try{reactionBest=Number(localStorage.getItem('bhanu-reaction-best')||0)}catch{}
function reactionText(title,sub,cls=''){const b=$('reactionTarget');b.className='reaction-target '+cls;b.replaceChildren();const s=document.createElement('span'),small=document.createElement('small');s.textContent=title;small.textContent=sub;b.append(s,small);$('reactionScore').textContent='Best: '+(reactionBest?reactionBest+' ms':'—')}
function resetReaction(){clearTimeout(reactionTimer);reactionState='idle';reactionText('Reaction challenge','Click here to begin')}
$('reactionTarget').addEventListener('click',()=>{
  if(reactionState==='idle'||reactionState==='done'){reactionState='waiting';reactionText('Wait for green…','Do not click yet','waiting');reactionTimer=setTimeout(()=>{reactionState='go';reactionStart=performance.now();reactionText('CLICK!','As fast as you can','go')},900+Math.random()*2100)}
  else if(reactionState==='waiting'){clearTimeout(reactionTimer);reactionState='done';reactionText('Too early!','Click to try again','early')}
  else if(reactionState==='go'){const time=Math.round(performance.now()-reactionStart);if(!reactionBest||time<reactionBest){reactionBest=time;try{localStorage.setItem('bhanu-reaction-best',String(time))}catch{}}reactionState='done';reactionText(time+' ms','Click to play again')}
});
resetReaction();
$$('[data-game]').forEach(b=>b.addEventListener('click',()=>{$$('[data-game]').forEach(btn=>btn.classList.toggle('active',btn===b));$('gravityGame').hidden=b.dataset.game!=='gravity';$('reactionGame').hidden=b.dataset.game!=='reaction';if(b.dataset.game==='gravity'){resetReaction();setTimeout(()=>gravity.resize(),20)}}));
