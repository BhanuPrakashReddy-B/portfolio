'use strict';
// Cinematic rendering and interaction are self-contained; no CDN or runtime dependencies.
(() => {
 const $ = id=>document.getElementById(id);
 const all=(q,r=document)=>Array.from(r.querySelectorAll(q));
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const mod=(n,m)=>((n%m)+m)%m;
 const reduced=()=>prefs.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const low=()=>prefs.quality==='low'||(prefs.quality==='auto'&&((navigator.hardwareConcurrency||8)<=4||innerWidth<=650));
 const TAU=Math.PI*2;
 const rand=i=>{const n=Math.sin(i*95.37+17.31)*43758.5453;return n-Math.floor(n)};
 
 // Continuous circular gallery. The pose is calculated from an actual orbit:
 // cos(angle) gives front/back depth; sin(angle) gives horizontal displacement.
 function orbitPose(index,position,count,width,mobile){
   if(count<=1)return{x:0,y:0,scale:1,ry:0,depth:1};
   let rel=mod(index-position+count/2,count)-count/2;
   const angle=rel*(count===2?Math.PI*.63:TAU/count);
   const depth=(Math.cos(angle)+1)*.5;
   return {
     x:Math.sin(angle)*width*(mobile?.435:.385),
     y:-(1-depth)*(mobile?245:290),
     scale:.27+.73*depth,
     ry:-Math.sin(angle)*(mobile?24:36),
     depth
   };
 }
 class ProjectOrbit{
   constructor(){
     this.root=$('projectOrbit');this.stage=$('projectGrid');this.pos=0;this.target=0;this.cards=[];this.frame=0;this.last=0;this.drag=null;this.suppressUntil=0;this.width=0;
     this.refresh();
     new ResizeObserver(()=>{this.width=this.stage.getBoundingClientRect().width;this.adjustHeight();this.render()}).observe(this.stage);
     $('projectPrev').addEventListener('click',()=>this.go(this.target-1));
     $('projectNext').addEventListener('click',()=>this.go(this.target+1));
     $('orbitDots').addEventListener('click',e=>{const b=e.target.closest('[data-orbit-index]');if(b)this.goTo(+b.dataset.orbitIndex)});
     this.stage.addEventListener('keydown',e=>{
       if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.go(this.target+(e.key==='ArrowRight'?1:-1));this.stage.focus({preventScroll:true})}
       else if(e.key==='Home'){e.preventDefault();this.goTo(0)}else if(e.key==='End'){e.preventDefault();this.goTo(this.cards.length-1)}
     });
     this.stage.addEventListener('pointerdown',e=>{
       if(this.cards.length<2||e.button!==0)return;
       cancelAnimationFrame(this.frame);this.frame=0;
       this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:this.pos,startTarget:Math.round(this.target),moved:false,vertical:false};
     });
     this.stage.addEventListener('pointermove',e=>{
       const d=this.drag;if(!d||d.id!==e.pointerId)return;
       const dx=e.clientX-d.x,dy=e.clientY-d.y;
       if(!d.moved&&!d.vertical&&Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)*1.25){d.vertical=true;return}
       if(d.vertical)return;
       if(!d.moved&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.1){
         d.moved=true;this.stage.classList.add('dragging');try{this.stage.setPointerCapture(e.pointerId)}catch{}
       }
       if(d.moved){if(e.cancelable)e.preventDefault();this.pos=d.start-dx/Math.max(95,Math.min(220,this.width*.31));this.render()}
     },{passive:false});
     const end=e=>{
       const d=this.drag;if(!d||d.id!==e.pointerId)return;
       this.drag=null;this.stage.classList.remove('dragging');
       if(d.moved){this.suppressUntil=performance.now()+320;
         const dx=e.clientX-d.x;
         let target=Math.round(this.pos);
         if(Math.abs(dx)>28&&target===d.startTarget)target=d.startTarget+(dx<0?1:-1);
         target=clamp(target,d.startTarget-3,d.startTarget+3);
         this.go(target);
       }else this.go(this.target);
     };
     this.stage.addEventListener('pointerup',end);this.stage.addEventListener('pointercancel',end);
     this.stage.addEventListener('lostpointercapture',e=>{if(this.drag?.id===e.pointerId)end(e)});
     this.stage.addEventListener('dragstart',e=>e.preventDefault());
   }
   refresh(){
     cancelAnimationFrame(this.frame);this.frame=0;this.cards=all('[data-project]',this.stage);this.pos=this.target=0;this.drag=null;this.width=this.stage.getBoundingClientRect().width;
     const n=this.cards.length;this.root.classList.toggle('empty',!n);this.root.classList.toggle('single',n===1);
     $('projectPrev').disabled=n<2;$('projectNext').disabled=n<2;
     $('orbitDots').innerHTML=this.cards.map((c,i)=>'<button type="button" class="orbit-dot" data-orbit-index="'+i+'" aria-label="Show '+escapeHtml(data.projects.find(p=>p.id===c.dataset.project)?.title||'project')+'"></button>').join('');
     this.updateState();this.adjustHeight();this.render();
   }
   adjustHeight(){
     const shell=$('orbitStage');if(!this.cards.length){shell.style.height='';return}
     const base=innerWidth<=375?560:innerWidth<=650?580:innerWidth<=750?610:innerWidth<=1000?640:690;
     const maxHeight=Math.max(base,...this.cards.map(c=>c.offsetHeight+c.offsetTop+20));
     const height=maxHeight+'px';if(shell.style.height!==height)shell.style.height=height;
   }
   active(){return this.cards.length?mod(Math.round(this.target),this.cards.length):0}
   go(position){if(!this.cards.length)return;this.target=Math.round(position);this.updateState();if(reduced()){this.pos=this.target;this.render();return}
     this.last=performance.now();if(!this.frame)this.frame=requestAnimationFrame(t=>this.step(t));
   }
   goTo(index){const n=this.cards.length;if(n<2)return;const base=this.target+mod(index-mod(this.target,n)+n/2,n)-n/2;this.go(base)}
   step(t){
     this.frame=0;if(this.drag)return;const dt=clamp(t-this.last,0,50);this.last=t;
     this.pos+=(this.target-this.pos)*(1-Math.exp(-dt/95));
     if(Math.abs(this.pos-this.target)<.004){this.pos=this.target;this.render();return}
     this.render();this.frame=requestAnimationFrame(tt=>this.step(tt))
   }
   handleClick(button,event){
     if(performance.now()<this.suppressUntil){event.preventDefault();return false}
     const i=this.cards.indexOf(button);if(i<0)return false;
     if(i!==this.active()){this.goTo(i);return false}
     // A card moving into the front must finish before opening a details dialog.
     if(Math.abs(this.pos-this.target)>.09){this.pos=this.target;this.render()}
     return true
   }
   updateState(){
     const active=this.active(),n=this.cards.length;
     for(let i=0;i<n;i++){const on=i===active;this.cards[i].tabIndex=on?0:-1;this.cards[i].setAttribute('aria-hidden',String(!on))}
     all('.orbit-dot',$('orbitDots')).forEach((b,i)=>{b.classList.toggle('current',i===active);b.setAttribute('aria-current',i===active?'true':'false')});
     const p=data.projects.find(p=>p.id===this.cards[active]?.dataset.project);
     $('orbitStatus').textContent=p?p.title+' · '+(active+1)+' / '+n:'No projects found';
     $('orbitHudIndex').textContent=n?String(active+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'):'00 / 00';
   }
   render(){
     const n=this.cards.length;if(!n)return;const visualFront=mod(Math.round(this.pos),n),mobile=this.width<680;
     this.cards.forEach((c,i)=>{
       const pose=orbitPose(i,this.pos,n,this.width,mobile);
       c.style.transform='translate3d(calc(-50% + '+pose.x.toFixed(2)+'px),'+pose.y.toFixed(2)+'px,0) rotateY('+pose.ry.toFixed(2)+'deg) scale('+pose.scale.toFixed(4)+')';
       c.style.zIndex=String(5+Math.round(pose.depth*100));
       c.style.opacity=String(.8+.2*pose.depth);
       c.classList.toggle('is-front',i===visualFront);
       c.style.setProperty('--card-depth',pose.depth.toFixed(3));
     });
   }
 }
 window.projectOrbitController=new ProjectOrbit();

 // Retain the original live mathematical renderer while using the new full-bleed hero.
 $('engineExpand').addEventListener('click',()=>$('expandScene').click());
 const heroSection=$('home'),worldSection=document.querySelector('.cinematic-world');
 let scrollState=0,queued=false,passageProgress=[.5,.5];
 function scrollUpdate(){
   queued=false;scrollState=window.scrollY;const vh=innerHeight,hr=heroSection.getBoundingClientRect();
   if(hr.bottom>0){const p=clamp(-hr.top/Math.max(1,hr.height),0,1);heroSection.style.setProperty('--hero-shift',reduced()?'0px':(p*(innerWidth<650?38:100)).toFixed(2)+'px');heroSection.style.setProperty('--hero-scale',String(1.015+p*.07))}
   const wr=worldSection.getBoundingClientRect();if(wr.top<vh&&wr.bottom>0){const v=clamp((vh-wr.top)/(vh+wr.height),0,1);worldSection.style.setProperty('--world-shift',reduced()?'0px':((v-.5)*(innerWidth<650?45:120)).toFixed(2)+'px')}
   for(const [i,id]of ['portalCanvas','flowCanvas'].entries()){const c=$(id),r=c.getBoundingClientRect();passageProgress[i]=clamp((vh-r.top)/(vh+r.height),0,1)}
   const orbitRect=$('projectOrbit').getBoundingClientRect();if(orbitRect.top<vh&&orbitRect.bottom>0){const p=clamp((vh-orbitRect.top)/(vh+orbitRect.height),0,1);$('projectOrbit').style.setProperty('--orbit-tilt',reduced()?'64deg':(58+p*14).toFixed(1)+'deg')}
   let selected='home';for(const id of ['projects','skills','lab'])if($(id).getBoundingClientRect().top<vh*.43)selected=id;
   all('[data-mobile-nav]').forEach(a=>{const on=a.dataset.mobileNav===selected;a.classList.toggle('current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 }
 function scheduleScroll(){if(!queued){queued=true;requestAnimationFrame(scrollUpdate)}}
 addEventListener('scroll',scheduleScroll,{passive:true});addEventListener('resize',scheduleScroll,{passive:true});scrollUpdate();

 // Cinematic embers over generated artwork and the orbit's holographic floor.
 class SparkField{
   constructor(canvas,orbit=false){
     this.canvas=canvas;this.ctx=canvas.getContext('2d');this.orbit=orbit;this.visible=true;this.w=0;this.h=0;this.t=0;this.last=0;
     if(!this.ctx)return;
     this.points=Array.from({length:145},(_,i)=>({x:rand(i*6+10),y:rand(i*6+11),r:.35+rand(i*6+12)*1.6,s:rand(i*6+13),phase:rand(i*6+14)*TAU,tint:i%7,opacity:.15+rand(i*6+15)*.7}));
     new ResizeObserver(()=>{this.resize();this.paint(0)}).observe(canvas);
     new IntersectionObserver(e=>{this.visible=e[0].isIntersecting},{threshold:0}).observe(canvas);
     this.resize();this.paint(0);requestAnimationFrame(t=>this.loop(t));
   }
   resize(){const r=this.canvas.getBoundingClientRect();this.w=r.width;this.h=r.height;const scale=Math.min(devicePixelRatio||1,low()?1.15:1.5);const w=Math.round(this.w*scale),h=Math.round(this.h*scale);if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}this.ctx.setTransform(scale,0,0,scale,0,0)}
   paint(dt){
     if(!this.w||!this.h)return;const c=this.ctx,w=this.w,h=this.h;this.t+=dt;c.clearRect(0,0,w,h);
     const count=low()?58:145;
     for(let i=0;i<count;i++){
       const p=this.points[i],x=mod(p.x*w+this.t*(4+p.s*17),w),y=mod(p.y*h-this.t*(5+p.s*11)+Math.sin(this.t*.5+p.phase)*9,h);
       const a=p.opacity*(.65+.35*Math.sin(this.t*1.1+p.phase));const col=p.tint===0?'108,238,255':p.tint===1?'255,181,247':'218,180,255';
       if(i%9===0){c.strokeStyle='rgba('+col+','+(a*.4).toFixed(3)+')';c.lineWidth=.65;c.beginPath();c.moveTo(x,y);c.lineTo(x-8-p.s*10,y+13+p.s*10);c.stroke()}
       c.fillStyle='rgba('+col+','+a.toFixed(3)+')';c.beginPath();c.arc(x,y,p.r,0,TAU);c.fill();
       if(i%17===0){c.fillStyle='rgba('+col+','+(a*.09).toFixed(3)+')';c.beginPath();c.arc(x,y,p.r*4.5,0,TAU);c.fill()}
     }
     if(this.orbit){const g=c.createRadialGradient(w*.5,h*.68,0,w*.5,h*.68,w*.45);g.addColorStop(0,'#8f58fa13');g.addColorStop(1,'#8f58fa00');c.fillStyle=g;c.fillRect(0,0,w,h)}
   }
   loop(t){if(t-this.last> (low()?42:30)){const dt=Math.min(.1,(t-this.last)/1000);this.last=t;if(this.visible&&!document.hidden&&!reduced())this.paint(dt)}requestAnimationFrame(n=>this.loop(n))}
 }
 const heroSpark=new SparkField($('heroSpark')),orbitStars=new SparkField($('orbitStarfield'),true);
 
 // GPU shader backgrounds. The portal and energy currents are rendered in real time
 // with scroll-controlled depth/phase. The low-resolution mobile path keeps work bounded.
 const vertexSource='attribute vec2 a_position; void main(){gl_Position=vec4(a_position,0.,1.);}';
 const fragmentSource=`
 precision mediump float;
 uniform vec2 u_resolution;
 uniform float u_time;
 uniform float u_scroll;
 uniform float u_mode;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 float fbm(vec2 p){float f=0.;float a=.5;for(int i=0;i<4;i++){f+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return f;}
 vec3 palette(float a){return mix(vec3(.51,.17,1.),vec3(.14,.85,1.),a);}
 void main(){
  vec2 uv=(gl_FragCoord.xy-.5*u_resolution)/u_resolution.y;
  vec2 screen=gl_FragCoord.xy/u_resolution;
  float t=u_time*.3+u_scroll*2.8;
  float aspect=u_resolution.x/u_resolution.y;
  float edge=pow(clamp(1.-abs(screen.y-.5)*1.7,0.,1.),1.7);
  vec3 col=vec3(.022,.014,.052);
  if(u_mode<.5){
    vec2 p=vec2(uv.x*.83,uv.y*1.18);
    float r=length(p),a=atan(p.y,p.x);
    float warp=fbm(p*4.+vec2(t,-t*.5));
    float radius=.44+.025*sin(a*5.+t);
    float band=abs(r-radius-.026*sin(a*9.-t*2.8)-.013*warp);
    float light=exp(-band*26.)*.42 + exp(-band*135.)*.7;
    float thread=0.;
    for(int i=0;i<5;i++){
      float f=float(i);
      float rr=radius+.065*f+.024*sin(a*(5.+f)+t*(1.4+f*.25)+f);
      float d=abs(r-rr);
      thread+=exp(-d*55.)*(.24+.24*sin(a*8.+t*2.+f));
    }
    float swirl=.5+.5*sin(a*3.+r*20.-t*3.+warp*4.);
    col+=palette(swirl)*(light+thread*.9);
    float fog=exp(-abs(r-.42)*6.)*(.1+.25*warp);col+=vec3(.27,.078,.64)*fog;
    float core=exp(-r*10.);col+=vec3(.65,.37,1.)*core*.8;
    float rays=pow(max(0.,sin(a*32.+r*9.-t*4.+warp*2.)),14.)*exp(-r*2.9);
    col+=vec3(.32,.17,.74)*rays*.42;
    float spark=step(.994,hash(floor(gl_FragCoord.xy/2.)))*exp(-r*.9);
    col+=vec3(.6,.46,1.)*spark*.6;
  }else{
    vec2 p=uv;float n=fbm(p*2.3+vec2(t*.24,t*.1));
    float fog=exp(-abs(p.y+.18*sin(p.x+t))*2.8);col+=vec3(.09,.065,.25)*fog;
    for(int i=0;i<9;i++){
      float f=float(i),offset=(f-4.)*.075;
      float wave=.20*sin(p.x*2.8+t*.7+f*.36)+.085*sin(p.x*6.3-t*1.2+f*.82)+offset;
      float wave2=wave+.035*sin(p.x*14.+t*2.+f);
      float d=abs(p.y-wave2);
      float pulse=.6+.4*sin(p.x*6.-t*3.3+f*1.2);
      vec3 c=palette(.5+.5*sin(f*.98+p.x*.4));
      col+=c*(exp(-d*34.)*.08+exp(-d*240.)*.35)*(.6+.6*pulse);
    }
    float x=screen.x*aspect;float streak=.5+.5*sin(x*11.+p.y*5.-t*3.);
    col+=vec3(.065,.22,.28)*pow(streak,9.)*fog*.5;
    col+=vec3(.15,.06,.31)*n*.4;
  }
  col*=edge;
  col=1.-exp(-col*1.75);
  gl_FragColor=vec4(col,1.);
 }`;
 class Passage{
   constructor(canvas,mode){
     this.canvas=canvas;this.mode=mode;this.visible=false;this.w=0;this.h=0;this.time=0;this.last=0;this.gl=null;this.ctx=null;
     try{this.gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});if(this.gl&&!this.initGL())throw new Error('Shader unavailable')}
     catch{this.gl=null;const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);this.canvas=replacement}
     if(!this.gl)this.ctx=this.canvas.getContext('2d');
     new IntersectionObserver(es=>{this.visible=es[0].isIntersecting;if(this.visible)this.draw(0)},{threshold:0}).observe(this.canvas);
     new ResizeObserver(()=>{this.resize();this.draw(0)}).observe(this.canvas);
     this.resize();this.draw(0);requestAnimationFrame(t=>this.loop(t))
   }
   initGL(){
     const g=this.gl;
     const shader=(type,src)=>{const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))return null;return s};
     const v=shader(g.VERTEX_SHADER,vertexSource),f=shader(g.FRAGMENT_SHADER,fragmentSource);if(!v||!f)return false;
     const p=g.createProgram();g.attachShader(p,v);g.attachShader(p,f);g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return false;
     g.useProgram(p);const buffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),g.STATIC_DRAW);
     const a=g.getAttribLocation(p,'a_position');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
     this.uniforms={resolution:g.getUniformLocation(p,'u_resolution'),time:g.getUniformLocation(p,'u_time'),scroll:g.getUniformLocation(p,'u_scroll'),mode:g.getUniformLocation(p,'u_mode')};
     this.program=p;return true
   }
   resize(){
     const r=this.canvas.getBoundingClientRect();this.w=r.width;this.h=r.height;
     const scale=low()?.75:Math.min(1.15,devicePixelRatio||1),w=Math.max(1,Math.round(this.w*scale)),h=Math.max(1,Math.round(this.h*scale));
     if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
     if(this.gl)this.gl.viewport(0,0,w,h);else if(this.ctx)this.ctx.setTransform(scale,0,0,scale,0,0)
   }
   draw(dt){
     if(!this.w||!this.h)return;this.time+=dt;const scroll=passageProgress[this.mode]??.5;
     if(this.gl){
       const g=this.gl;g.useProgram(this.program);g.uniform2f(this.uniforms.resolution,this.canvas.width,this.canvas.height);g.uniform1f(this.uniforms.time,this.time);g.uniform1f(this.uniforms.scroll,scroll);g.uniform1f(this.uniforms.mode,this.mode);g.drawArrays(g.TRIANGLES,0,6);return
     }
     const c=this.ctx;if(!c)return;const w=this.w,h=this.h,cx=w/2,cy=h/2,t=this.time*.48+scroll*3;
     c.fillStyle='#0a0716';c.fillRect(0,0,w,h);
     const glow=c.createRadialGradient(cx,cy,6,cx,cy,Math.max(w*.42,h*.85));glow.addColorStop(0,this.mode?'#27518788':'#8239dc9c');glow.addColorStop(.4,'#4d1f8355');glow.addColorStop(1,'#08061000');c.fillStyle=glow;c.fillRect(0,0,w,h);
     const mobile=low(),palette=['108,230,255','121,145,255','201,136,255','249,150,236'];
     c.globalCompositeOperation='lighter';
     if(this.mode===0){
       const core=c.createRadialGradient(cx,cy,0,cx,cy,h*.25);core.addColorStop(0,'#ecbaffcc');core.addColorStop(.11,'#9e73ff88');core.addColorStop(.42,'#6c4ff244');core.addColorStop(1,'#542ccc00');c.fillStyle=core;c.fillRect(0,0,w,h);
       const stretch=Math.min(2.4,Math.max(1.15,w/h*.52));
       for(let j=0;j<(mobile?13:19);j++){
         const radius=h*(.116+j*.023),color=palette[j%palette.length],n=mobile?82:128;
         c.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,r=radius*(1+.075*Math.sin(a*9+t*2+j*.36)+.033*Math.sin(a*17-t));const x=cx+Math.cos(a)*r*stretch,y=cy+Math.sin(a)*r*.94;i?c.lineTo(x,y):c.moveTo(x,y)}
         c.strokeStyle='rgba('+color+',.043)';c.lineWidth=18;c.stroke();c.strokeStyle='rgba('+color+',.10)';c.lineWidth=6;c.stroke();c.strokeStyle='rgba('+color+','+(j%3===0?.72:.38)+')';c.lineWidth=j%3===0?1.7:.85;c.stroke()
       }
       for(let i=0;i<(mobile?43:86);i++){
         const a=rand(i+440)*TAU+t*.075,r=h*(.12+rand(i+618)*.45),x=cx+Math.cos(a)*r*stretch,y=cy+Math.sin(a)*r*.94;
         c.fillStyle='rgba('+palette[i%4]+','+(.18+.55*rand(i+851))+')';c.beginPath();c.arc(x,y,.5+rand(i+122)*1.4,0,TAU);c.fill();
       }
     }else{
       const wave=(x,j)=>cy+(j-7)*h*.024+Math.sin(x/w*TAU*1.6+t+j*.24)*h*.23+Math.sin(x/w*TAU*3.7-t+j*.13)*h*.055;
       for(let j=0;j<(mobile?13:17);j++){
         const color=palette[j%4];c.beginPath();for(let x=-12;x<=w+12;x+=mobile?8:5){const y=wave(x,j);x===-12?c.moveTo(x,y):c.lineTo(x,y)}
         const ribbon=c.createLinearGradient(0,0,w,0);ribbon.addColorStop(0,'rgba('+color+',.03)');ribbon.addColorStop(.2,'rgba('+color+',.42)');ribbon.addColorStop(.52,'rgba('+palette[(j+1)%4]+',.8)');ribbon.addColorStop(.82,'rgba('+color+',.45)');ribbon.addColorStop(1,'rgba('+color+',.02)');
         c.strokeStyle='rgba('+color+',.035)';c.lineWidth=22;c.stroke();c.strokeStyle='rgba('+color+',.08)';c.lineWidth=8;c.stroke();c.strokeStyle=ribbon;c.lineWidth=j%3===0?2.3:1;c.stroke()
       }
       for(let i=0;i<(mobile?28:58);i++){
         const x=mod(rand(i+820)*w+t*(16+rand(i+33)*40),w),j=i%13,y=wave(x,j);
         c.fillStyle='rgba('+palette[j%4]+',.8)';c.beginPath();c.arc(x,y,.65+rand(i+75)*1.2,0,TAU);c.fill()
       }
     }
     c.globalCompositeOperation='source-over';
   }
   loop(t){if(t-this.last>(low()?42:30)){const dt=Math.min(.1,(t-this.last)/1000);this.last=t;if(this.visible&&!document.hidden&&!reduced())this.draw(dt)}requestAnimationFrame(n=>this.loop(n))}
 }
 const portal=new Passage($('portalCanvas'),0),flow=new Passage($('flowCanvas'),1);
 const oldRefresh=window.experienceRefresh;
 window.experienceRefresh=()=>{oldRefresh?.();heroSpark.resize();heroSpark.paint(0);orbitStars.resize();orbitStars.paint(0);portal.resize();portal.draw(0);flow.resize();flow.draw(0);window.projectOrbitController.render();scheduleScroll()};
})();
