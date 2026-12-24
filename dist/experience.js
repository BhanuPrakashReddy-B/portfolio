'use strict';
// Experience 2.0: all scenes are original procedural graphics, not video loops.
(() => {
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const TAU=Math.PI*2;
 const rand=(i)=>{const f=Math.sin(i*97.673+23.413)*43758.5453;return f-Math.floor(f)};
 const isReduced=()=>Boolean(prefs.reduced||mediaReduce.matches);
 const hero=window.heroRenderer;
 const isLow=()=>hero.low();
 const stage=$('heroVisual');
 const sceneDescriptions={
   core:{title:'NEURAL CORE',description:'CONNECTED INTELLIGENCE',pitch:-.16,yaw:.4},
   galaxy:{title:'SPIRAL GALAXY',description:'ORBITAL PARTICLE SYSTEM',pitch:-.25,yaw:.15},
   wave:{title:'SIGNAL WAVE',description:'DYNAMIC DATA LANDSCAPE',pitch:-.72,yaw:.18},
   torus:{title:'QUANTUM LOOP',description:'PARAMETRIC 3D MESH',pitch:.32,yaw:.52}
 };
 let currentScene='core';
 const originalDraw=hero.draw.bind(hero);
 const baseReset=$('resetOrbit');
 const particles=Array.from({length:1250},(_,i)=>({
   u:rand(i*8+3),v:rand(i*8+4),w:rand(i*8+5),s:rand(i*8+6),p:rand(i*8+7),a:rand(i*8+8)
 }));
 function glow(c,x,y,r,stops){
   const g=c.createRadialGradient(x,y,0,x,y,Math.max(1,r));for(const [p,color]of stops)g.addColorStop(p,color);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fill()}
 function backdrop(renderer,color){
   const c=renderer.ctx,w=renderer.w,h=renderer.h,cx=w/2,cy=h/2;
   c.clearRect(0,0,w,h);
   glow(c,cx,cy,Math.min(w,h)*.65,[[0,color],[.42,'rgba(90,50,145,.07)'],[1,'rgba(0,0,0,0)']]);
   for(let i=0;i<(renderer.isLow?75:155);i++){
     const p=particles[i],x=p.u*w,y=p.v*h;
     dot(c,x,y,p.a>.96?1.7:.35+p.s*.65,'rgba(194,175,239,'+(.09+p.w*.35).toFixed(3)+')');
   }
   return {c,w,h,cx,cy,R:Math.min(w,h)*.315*(renderer.zoom||1)};
 }
 function sceneGalaxy(renderer,env){
   const {c,cx,cy,R}=env,t=renderer.t;
   const n=renderer.isLow?430:1200;const projected=[];
   for(let i=0;i<n;i++){
     const p=particles[i];
     const r=Math.pow(p.u,.78)*1.36+.025,arm=i%5;
     const angle=arm*TAU/5+r*4.65+(p.v-.5)*(.32+.42*r)+t*.09;
     const jitter=(p.w-.5)*.12;
     const point={x:r*Math.cos(angle)+jitter,y:r*Math.sin(angle)*.68+jitter,z:(p.s-.5)*(.13+.12*r)+.34*r*Math.sin(angle)};
     const q=renderer.project(point,R,cx,cy);
     projected.push({q,p,r});
   }
   c.save();c.globalCompositeOperation='lighter';
   glow(c,cx,cy,R*.95,[[0,'rgba(222,155,255,.13)'],[.26,'rgba(146,84,255,.08)'],[1,'rgba(0,0,0,0)']]);
   for(const {q,p,r}of projected){
     const alpha=clamp(.18+p.a*.66-r*.09+q.z*.12,.07,.92),col=p.w<.18?'114,236,255':p.w>.89?'255,216,245':'185,139,255';
     dot(c,q.x,q.y,(.37+p.s*1.43)*q.k,'rgba('+col+','+alpha.toFixed(3)+')');
     if(p.a>.984&&!renderer.isLow)dot(c,q.x,q.y,3.6*q.k,'rgba('+col+',.09)');
   }
   c.restore();
   const core=renderer.project({x:0,y:0,z:0},R,cx,cy);
   glow(c,core.x,core.y,R*.28,[[0,'rgba(255,242,255,.85)'],[.035,'rgba(224,180,255,.65)'],[.16,'rgba(190,118,255,.36)'],[.42,'rgba(139,75,255,.12)'],[1,'rgba(0,0,0,0)']]);
   for(let j=0;j<3;j++){const r=1.43+j*.13;const ring=[];for(let i=0;i<=88;i++){const a=i/88*TAU;ring.push(renderer.project({x:r*Math.cos(a),y:r*Math.sin(a)*.68,z:.34*r*Math.sin(a)},R,cx,cy))}
     c.beginPath();ring.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.strokeStyle='rgba(161,126,230,'+(.16-j*.035)+')';c.lineWidth=.8;c.stroke();
   }
 }
 function sceneWave(renderer,env){
   const {c,cx,cy,R}=env,t=renderer.t;const count=renderer.isLow?22:35;const lines=[],coords=[];
   const amplitude=.25+.15*Math.sin(t*.7);
   for(let iy=0;iy<count;iy++){
     const row=[];for(let ix=0;ix<count;ix++){
       const x=(ix/(count-1)-.5)*2.7,z=(iy/(count-1)-.5)*2.65;
       const dist=Math.hypot(x+.3*Math.sin(t*.4),z);
       const y=amplitude*Math.sin(dist*4.8-t*1.9)+.16*Math.cos(x*3.2+z*4+t*.8)+.09*Math.sin(x*8-t*1.5);
       const q=renderer.project({x,y,z},R*.92,cx,cy);
       row.push({q,y,ix,iy});
     }coords.push(row);
   }
   for(let y=0;y<count;y++)for(let x=0;x<count;x++){
     const a=coords[y][x];if(x<count-1)lines.push([a,coords[y][x+1]]);if(y<count-1)lines.push([a,coords[y+1][x]]);
   }
   c.lineWidth=renderer.isLow?.8:.7;
   for(const [a,b]of lines){
     const z=(a.q.z+b.q.z)/2,bright=clamp(.09+(z+1.6)*.095+(a.y+.4)*.22,.05,.63);
     c.strokeStyle='rgba('+(a.y>.10?'135,230,249':'177,122,255')+','+bright.toFixed(3)+')';c.beginPath();c.moveTo(a.q.x,a.q.y);c.lineTo(b.q.x,b.q.y);c.stroke();
   }
   for(const row of coords)for(const v of row){
     if((v.ix+v.iy)%3===0||v.y>.22)dot(c,v.q.x,v.q.y,(v.y>.19?1.45:.7)*v.q.k,v.y>.16?'rgba(162,244,255,.82)':'rgba(196,149,255,.62)')
   }
   glow(c,cx,cy+R*.19,R*.85,[[0,'rgba(161,104,255,.045)'],[1,'rgba(0,0,0,0)']]);
 }
 function sceneTorus(renderer,env){
   const {c,cx,cy,R}=env,t=renderer.t;const around=renderer.isLow?48:76,cross=renderer.isLow?12:24;const points=[];
   for(let u=0;u<around;u++){
     const a=u/around*TAU;const row=[];
     for(let v=0;v<cross;v++){
       const b=v/cross*TAU+t*.12;const minor=.36*(1+.14*Math.cos(5*a-t*1.35));
       const radial=.94+minor*Math.cos(b);
       const x=radial*Math.cos(a),y=radial*Math.sin(a),z=minor*Math.sin(b)+.18*Math.sin(3*a+t*.48);
       row.push(renderer.project({x,y,z},R,cx,cy))
     }points.push(row)
   }
   const mesh=[];
   for(let u=0;u<around;u++)for(let v=0;v<cross;v++){
     const a=points[u][v],b=points[(u+1)%around][v],d=points[u][(v+1)%cross];mesh.push([a,b,u,v],[a,d,u,v]);
   }
   mesh.sort((m,n)=>(m[0].z+m[1].z)-(n[0].z+n[1].z));
   for(const [a,b,u,v]of mesh){
     const z=(a.z+b.z)/2,phase=Math.sin(u/around*TAU*3-t*2.2),alpha=clamp(.13+(z+1.4)*.19+phase*.08,.07,.78);
     c.strokeStyle='rgba('+(v%5===0?'119,244,234':phase>.55?'240,186,255':'172,115,255')+','+alpha.toFixed(3)+')';c.lineWidth=z>.4?1.25:.58;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
   }
   for(let i=0;i<around;i+=3){let q=points[i][Math.floor(((t*3+i*.13)%cross+cross)%cross)];dot(c,q.x,q.y,1.75*q.k,'rgba(235,215,255,.9)')}
   for(let k=0;k<3;k++){const i=Math.floor((t*(5+k)+k*around/3)%around),q=points[i][(k*5)%cross];glow(c,q.x,q.y,12,[[0,'rgba(230,213,255,.91)'],[.2,'rgba(201,155,255,.38)'],[1,'rgba(0,0,0,0)']])}
 }
 hero.draw=function(dt){
   if(currentScene==='core'){originalDraw(dt);return}
   if(!this.ctx||!this.w||!this.h)return;this.t+=dt;
   const colors={galaxy:'rgba(126,65,204,.13)',wave:'rgba(75,116,191,.13)',torus:'rgba(153,71,216,.13)'};
   const env=backdrop(this,colors[currentScene]);
   if(currentScene==='galaxy')sceneGalaxy(this,env);else if(currentScene==='wave')sceneWave(this,env);else sceneTorus(this,env)
 };
 function selectScene(mode){
   if(!sceneDescriptions[mode])return;currentScene=mode;stage.dataset.mode=mode;
   const m=sceneDescriptions[mode];hero.angleX=m.pitch;hero.angleY=m.yaw;hero.zoom=1;hero.pointerX=hero.pointerY=0;
   $('sceneTitle').textContent=m.title;$('sceneSubtitle').textContent=m.description;
   $$('[data-scene]').forEach(btn=>{const on=btn.dataset.scene===mode;btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on))});
   hero.draw(0);
 }
 $$('[data-scene]').forEach(b=>b.addEventListener('click',()=>selectScene(b.dataset.scene)));
 baseReset.addEventListener('click',()=>{hero.angleX=sceneDescriptions[currentScene].pitch;hero.angleY=sceneDescriptions[currentScene].yaw;hero.zoom=1;hero.draw(0)});
 const previousParent=stage.parentNode,previousNext=stage.nextSibling;
 function toggleImmersive(){
   if($('immersiveDialog').open){$('immersiveDialog').close();return}
   openDialog('immersive');$('immersiveStage').appendChild(stage);$('sceneInstruction').textContent='DRAG TO ROTATE · SCROLL TO ZOOM';
   setTimeout(()=>{hero.resize();hero.draw(0)},60);
 }
 $('expandScene').addEventListener('click',toggleImmersive);
 $('immersiveDialog').addEventListener('close',()=>{previousParent.insertBefore(stage,previousNext);$('sceneInstruction').textContent='DRAG TO ROTATE · SHIFT + SCROLL TO ZOOM';setTimeout(()=>{hero.resize();hero.draw(0);$('expandScene').focus({preventScroll:true})},40)});
 $('universe').addEventListener('wheel',e=>{
   if(!e.shiftKey&&!$('immersiveDialog').open)return;e.preventDefault();hero.zoom=clamp((hero.zoom||1)*Math.exp(-e.deltaY*.0012),.68,1.34);hero.draw(0)
 },{passive:false});
 $('sceneInstruction').textContent='DRAG TO ROTATE · SHIFT + SCROLL TO ZOOM';selectScene('core');

 // Context-aware dock and section navigation, plus a keyboard command palette.
 let ticking=false;
 function updateChapter(){
   ticking=false;let current='home';
   for(const id of ['home','about','projects','skills','lab','beyond','contact']){const el=$(id);if(el.getBoundingClientRect().top<=innerHeight*.38)current=id}
   $$('[data-chapter]').forEach(a=>{const on=a.dataset.chapter===current;a.classList.toggle('current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   const shown=scrollY>innerHeight*.45;$('quickDock').classList.toggle('shown',shown);$('chapterRail').classList.toggle('shown',shown);
   // Offscreen controls must not be keyboard focusable.
   $$('button',$('quickDock')).forEach(b=>b.tabIndex=shown?0:-1);
   $$('a',$('chapterRail')).forEach(a=>a.tabIndex=shown?0:-1);
 }
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(updateChapter)}},{passive:true});updateChapter();
 $('backTop').addEventListener('click',()=>window.scrollTo({top:0,behavior:isReduced()?'auto':'smooth'}));
 const paletteItems=[
   {title:'Home',desc:'The neural universe',kind:'Section',icon:'◎',run:()=>go('home')},
   {title:'About Bhanu',desc:'My story and learning journey',kind:'Section',icon:'B',run:()=>go('about')},
   {title:'Projects',desc:'See all builds and experiments',kind:'Section',icon:'⌘',run:()=>go('projects')},
   {title:'Skills',desc:'Technology constellation',kind:'Section',icon:'✧',run:()=>go('skills')},
   {title:'AI lab',desc:'Interactive neural, retrieval and classification demos',kind:'Section',icon:'∑',run:()=>go('lab')},
   {title:'Beyond coding',desc:'Interests and curiosity',kind:'Section',icon:'◇',run:()=>go('beyond')},
   {title:'Contact',desc:'Say hello',kind:'Section',icon:'@',run:()=>go('contact')},
   {title:'Ask Bhanu',desc:'Search local portfolio knowledge',kind:'Tool',icon:'✦',run:()=>openDialog('chat')},
   {title:'Developer terminal',desc:'Explore commands and Easter eggs',kind:'Tool',icon:'>_',run:()=>openDialog('terminal')},
   {title:'Live visual engine',desc:'Explore immersive 3D scenes',kind:'Tool',icon:'◉',run:()=>toggleImmersive()},
   {title:'Playground',desc:'Gravity sandbox and reaction game',kind:'Tool',icon:'◈',run:()=>openDialog('play')},
   {title:'Graphics settings',desc:'Performance, sound and motion controls',kind:'Tool',icon:'⚙',run:()=>openDialog('settings')},
   ...data.projects.map(p=>({title:p.title,desc:p.type+' · '+p.stack.slice(0,3).join(', '),kind:'Project',icon:'⌘',run:()=>showProject(p.id)}))
 ];
 let paletteMatches=[],paletteIndex=0;
 function go(id){$('paletteDialog').close();setTimeout(()=>$(id).scrollIntoView({behavior:isReduced()?'auto':'smooth'}),40)}
 function renderPalette(){
   const q=$('paletteInput').value.toLowerCase().trim();paletteMatches=paletteItems.filter(i=>(i.title+' '+i.desc+' '+i.kind).toLowerCase().includes(q));paletteIndex=0;
   $('paletteResults').innerHTML=paletteMatches.length?paletteMatches.map((p,i)=>'<button type="button" role="option" id="palette-option-'+i+'" class="palette-option" aria-selected="'+(i===0)+'" data-palette-index="'+i+'" tabindex="-1"><i>'+escapeHtml(p.icon)+'</i><span><span class="palette-label">'+escapeHtml(p.title)+'</span><small>'+escapeHtml(p.desc)+'</small></span><span class="palette-kind">'+escapeHtml(p.kind)+'</span></button>').join(''):'<div class="no-projects">No matching destination.</div>';
   updatePaletteFocus(false)
 }
 function updatePaletteFocus(scroll=true){$$('.palette-option',$('paletteResults')).forEach((b,i)=>{b.setAttribute('aria-selected',String(i===paletteIndex));if(i===paletteIndex&&scroll)b.scrollIntoView({block:'nearest'})});if(paletteMatches.length)$('paletteInput').setAttribute('aria-activedescendant','palette-option-'+paletteIndex);else $('paletteInput').removeAttribute('aria-activedescendant')}
 function activatePalette(index){if(!paletteMatches[index])return;paletteMatches[index].run()}
 $('paletteInput').setAttribute('role','combobox');$('paletteInput').setAttribute('aria-autocomplete','list');$('paletteInput').setAttribute('aria-controls','paletteResults');$('paletteInput').setAttribute('aria-expanded','true');
 $('paletteInput').addEventListener('input',renderPalette);
 $('paletteInput').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!paletteMatches.length)return;paletteIndex=(paletteIndex+(e.key==='ArrowDown'?1:-1)+paletteMatches.length)%paletteMatches.length;updatePaletteFocus()}else if(e.key==='Enter'){e.preventDefault();activatePalette(paletteIndex)}});
 $('paletteResults').addEventListener('click',e=>{const b=e.target.closest('[data-palette-index]');if(b)activatePalette(Number(b.dataset.paletteIndex))});
 new MutationObserver(()=>{if($('paletteDialog').open){$('paletteInput').value='';renderPalette()}}).observe($('paletteDialog'),{attributes:true,attributeFilter:['open']});
 renderPalette();

 // Small, bounded motion enhancements.
 const phrases=['code.','data.','AI.','curiosity.'];let phraseIndex=0;
 setInterval(()=>{if(isReduced()||document.hidden||scrollY>innerHeight*.8)return;const el=$('heroWord');el.classList.add('changing');setTimeout(()=>{if(isReduced()){el.classList.remove('changing');return}phraseIndex=(phraseIndex+1)%phrases.length;el.textContent=phrases[phraseIndex];el.classList.remove('changing')},270)},3400);
 if(matchMedia('(pointer:fine)').matches){
   document.addEventListener('pointermove',e=>{
     if(isReduced()||isLow())return;const card=e.target.closest('.project-card,.gateway-card');if(!card)return;const r=card.getBoundingClientRect();
     card.style.setProperty('--card-x',(e.clientX-r.left)+'px');card.style.setProperty('--card-y',(e.clientY-r.top)+'px');
     card.style.setProperty('--art-x',clamp((e.clientX-r.left)/r.width*100,0,100)+'%');
   },{passive:true})
 }
 $('ragForm').addEventListener('submit',()=>{const d=document.querySelector('.rag-diagram');d.classList.remove('retrieving');requestAnimationFrame(()=>d.classList.add('retrieving'));setTimeout(()=>d.classList.remove('retrieving'),1800)});

 // Ambient field: one small loop and a static fallback. Off-screen and reduced-motion aware.
 class AmbientField{
   constructor(canvas,contact=false){this.canvas=canvas;this.c=canvas.getContext('2d');this.w=0;this.h=0;this.contact=contact;this.visible=true;this.last=0;this.t=0;if(!this.c)return;
     this.ro=new ResizeObserver(()=>{this.resize();this.draw(0)});this.ro.observe(canvas);
     if(contact)new IntersectionObserver(es=>{this.visible=es[0].isIntersecting},{threshold:0}).observe(canvas);
     this.resize();this.draw(0);requestAnimationFrame(t=>this.loop(t))
   }
   resize(){const r=this.canvas.getBoundingClientRect();this.w=r.width;this.h=r.height;const ratio=Math.min(devicePixelRatio||1,1.4);this.canvas.width=Math.round(this.w*ratio);this.canvas.height=Math.round(this.h*ratio);this.c.setTransform(ratio,0,0,ratio,0,0)}
   draw(dt){if(!this.w||!this.h)return;this.t+=dt;const c=this.c,w=this.w,h=this.h;c.clearRect(0,0,w,h);
     const count=this.contact?110:65;
     for(let i=0;i<count;i++){const s=particles[i+30],x=((s.u*w+this.t*(2+s.w*6))%w+w)%w,y=s.v*h+Math.sin(this.t*.27+s.p*TAU)*8;
       const alpha=.13+s.a*.35;dot(c,x,y,.3+s.s*1.3,'rgba(199,168,255,'+alpha.toFixed(3)+')');
       if(this.contact&&i%13===0){c.strokeStyle='rgba(164,122,255,.14)';c.beginPath();c.moveTo(x,y);c.lineTo(x-23-s.p*15,y+9);c.stroke()}
     }
     if(this.contact){for(let i=0;i<3;i++){const x=w*(.7+i*.09),y=h*(.24+i*.22);glow(c,x,y,130,[[0,'rgba(153,92,255,.055)'],[1,'rgba(0,0,0,0)']])}}
   }
   loop(t){if(t-this.last>55){const dt=Math.min(.07,(t-this.last)/1000);this.last=t;if(this.visible&&!document.hidden&&!isReduced()&&!isLow())this.draw(dt)}requestAnimationFrame(tt=>this.loop(tt))}
 }
 const motionSections=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('animated-visible',e.isIntersecting)),{rootMargin:'80px'});
 document.querySelectorAll('.world-gateway,.section').forEach(el=>motionSections.observe(el));document.body.classList.add('pause-offscreen');
 const ambient=new AmbientField($('ambientCanvas'));const contactField=new AmbientField($('contactCanvas'),true);

 // Skill map animation is a subtle pulse layer over the persistent, accessible nodes.
 const staticMap=drawMap;let mapVisible=false,mapLast=0,mapT=0;
 new IntersectionObserver(e=>{mapVisible=e[0].isIntersecting},{threshold:.1}).observe($('skillCanvas'));
 function mapLoop(t){
   if(mapVisible&&!isReduced()&&!isLow()&&!document.hidden&&t-mapLast>55){
      mapLast=t;mapT+=.055;staticMap();const canvas=$('skillCanvas'),c=canvas.getContext('2d'),r=canvas.getBoundingClientRect();
      for(let i=0;i<data.skills.length;i++){
        const s=data.skills[i],p=(mapT*.31+i*.177)%1;const x=r.width*(.5+(s.x/100-.5)*p),y=r.height*(.5+(s.y/100-.5)*p),active=s.id===activeSkill;
        dot(c,x,y,active?2.9:1.75,active?'rgba(226,205,255,.95)':'rgba(165,143,241,.65)');
      }
   }requestAnimationFrame(mapLoop)
 }requestAnimationFrame(mapLoop);

 // Linear classification demo. Points use normalized coordinates and the model is a
 // genuine linear separator; "Fit line" searches sampled candidate orientations.
 const bc=$('boundaryCanvas'),ctx=bc.getContext('2d');let points=[],selected=0,w=0,h=0,ratio=1,cursor={x:0,y:0},keyboardCursor=false;
 function seedPoints(){
   points=[];for(let i=0;i<18;i++){const a=rand(i*6+355),b=rand(i*6+357),r=rand(i*6+358);points.push({x:-.67+a*.72,y:-.55+b*.94,c:0});points.push({x:.02+a*.75,y:-.13+r*.83,c:1})}
 }
 function model(angle=+$('boundaryAngle').value,offset=+$('boundaryOffset').value/100){const a=angle*Math.PI/180;return {nX:Math.cos(a),nY:Math.sin(a),offset}}
 function prediction(point,m){return point.x*m.nX+point.y*m.nY>=m.offset?1:0}
 function toScreen(p){return{x:(p.x+1)*w/2,y:(1-p.y)*h/2}}
 function clipPolygon(poly,m,positive){
   const out=[];let prev=poly[poly.length-1];let dp=prev.x*m.nX+prev.y*m.nY-m.offset;
   for(const next of poly){const dq=next.x*m.nX+next.y*m.nY-m.offset,pInside=positive?dp>=0:dp<=0,qInside=positive?dq>=0:dq<=0;
     if(pInside!==qInside){const t=dp/(dp-dq);out.push({x:prev.x+(next.x-prev.x)*t,y:prev.y+(next.y-prev.y)*t})}if(qInside)out.push(next);prev=next;dp=dq;
   }return out
 }
 function drawBoundary(){
   if(!ctx||!w||!h)return;const m=model(),c=ctx;
   c.clearRect(0,0,w,h);c.fillStyle='#0c0c17';c.fillRect(0,0,w,h);
   const rect=[{x:-1,y:-1},{x:1,y:-1},{x:1,y:1},{x:-1,y:1}];
   for(const pos of [false,true]){const poly=clipPolygon(rect,m,pos);if(!poly.length)continue;c.beginPath();poly.forEach((p,i)=>{const q=toScreen(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)});c.closePath();c.fillStyle=pos?'rgba(69,185,179,.10)':'rgba(149,94,220,.13)';c.fill()}
   c.strokeStyle='#82729920';c.lineWidth=.7;
   for(let i=1;i<10;i++){const x=w*i/10,y=h*i/10;c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
   const linePoints=[];
   for(const edge of [[rect[0],rect[1]],[rect[1],rect[2]],[rect[2],rect[3]],[rect[3],rect[0]]]){
     const [a,b]=edge,da=a.x*m.nX+a.y*m.nY-m.offset,db=b.x*m.nX+b.y*m.nY-m.offset;if(da*db<=0&&Math.abs(da-db)>1e-8){const t=da/(da-db);linePoints.push(toScreen({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}))}
   }
   if(linePoints.length>=2){c.strokeStyle='#ead6ff';c.shadowColor='#d1a1ff';c.shadowBlur=12;c.lineWidth=2;c.beginPath();c.moveTo(linePoints[0].x,linePoints[0].y);c.lineTo(linePoints[1].x,linePoints[1].y);c.stroke();c.shadowBlur=0}
   let correct=0;for(const p of points){const ok=prediction(p,m)===p.c;if(ok)correct++;const q=toScreen(p),color=p.c?'#73f3de':'#c7a3ff';dot(c,q.x,q.y,8,p.c?'rgba(83,220,198,.075)':'rgba(192,148,255,.09)');dot(c,q.x,q.y,4.5,color);if(!ok){c.strokeStyle='#ffb8ba';c.lineWidth=1.4;c.beginPath();c.arc(q.x,q.y,7.2,0,TAU);c.stroke()}}
   if(keyboardCursor){const q=toScreen(cursor);c.strokeStyle='#f6eaff';c.lineWidth=1;c.beginPath();c.moveTo(q.x-8,q.y);c.lineTo(q.x+8,q.y);c.moveTo(q.x,q.y-8);c.lineTo(q.x,q.y+8);c.stroke()}
   $('boundaryAccuracy').textContent=(points.length?Math.round(correct/points.length*100):0)+'% correct · '+correct+'/'+points.length;
   $('boundaryAngleVal').textContent=$('boundaryAngle').value+'°';$('boundaryOffsetVal').textContent=(+$('boundaryOffset').value/100).toFixed(2);
 }
 function resizeBoundary(){
   if(!ctx)return;const r=bc.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(devicePixelRatio||1,1.75);bc.width=Math.round(w*ratio);bc.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);drawBoundary()
 }
 function addPoint(x,y){if(points.length>=180){toast('Point limit reached. Reset to begin again.');return}points.push({x:clamp(x,-.98,.98),y:clamp(y,-.98,.98),c:selected});drawBoundary();playTone()}
 bc.addEventListener('pointerdown',e=>{const r=bc.getBoundingClientRect();keyboardCursor=false;addPoint((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)});
 bc.addEventListener('keydown',e=>{const step=.07;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)){e.preventDefault();keyboardCursor=true;if(e.key==='ArrowLeft')cursor.x-=step;if(e.key==='ArrowRight')cursor.x+=step;if(e.key==='ArrowUp')cursor.y+=step;if(e.key==='ArrowDown')cursor.y-=step;cursor.x=clamp(cursor.x,-.95,.95);cursor.y=clamp(cursor.y,-.95,.95);if(e.key==='Enter'||e.key===' ')addPoint(cursor.x,cursor.y);drawBoundary()}});
 bc.addEventListener('blur',()=>{keyboardCursor=false;drawBoundary()});
 $$('[data-boundary-class]').forEach(btn=>btn.addEventListener('click',()=>{selected=Number(btn.dataset.boundaryClass);$$('[data-boundary-class]').forEach(b=>{const active=b===btn;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))})}));
 ['boundaryAngle','boundaryOffset'].forEach(id=>$(id).addEventListener('input',drawBoundary));
 $('resetBoundary').addEventListener('click',()=>{seedPoints();$('boundaryAngle').value='35';$('boundaryOffset').value='0';drawBoundary();toast('Dataset reset')});
 $('fitBoundary').addEventListener('click',()=>{
   if(!points.length)return;let best={angle:0,offset:0,score:-1};
   for(let angle=-180;angle<180;angle+=5){
     const a=angle*Math.PI/180,nX=Math.cos(a),nY=Math.sin(a);
     const sorted=points.map(p=>({z:p.x*nX+p.y*nY,c:p.c})).sort((a,b)=>a.z-b.z);
     let correct=sorted.filter(p=>p.c===1).length,index=0;
     // Evaluate exactly the discrete slider positions so the displayed fit is faithful.
     for(let step=-100;step<=100;step++){const offset=step/100;
       while(index<sorted.length&&sorted[index].z<offset){correct+=sorted[index].c===0?1:-1;index++}
       if(correct>best.score)best={angle,offset,score:correct}
     }
   }
   $('boundaryAngle').value=String(best.angle);$('boundaryOffset').value=String(Math.round(best.offset*100));drawBoundary();toast('Line fitted to the current dataset');
 });
 seedPoints();new ResizeObserver(resizeBoundary).observe(bc);resizeBoundary();

 window.experienceRefresh=()=>{ambient.resize();ambient.draw(0);contactField.resize();contactField.draw(0);drawBoundary();staticMap();if(isReduced())$('heroWord').classList.remove('changing')};
 mediaReduce.addEventListener?.('change',()=>applyPrefs());
 addEventListener('resize',()=>{document.body.classList.toggle('performance-mode',isLow());hero.refresh()},{passive:true});
})();
