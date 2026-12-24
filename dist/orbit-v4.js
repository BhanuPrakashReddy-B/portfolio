'use strict';
/* Real-time graphics. One animation scheduler drives only visible scenes. */
(() => {
 const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
 const rand=i=>{const n=Math.sin(i*78.233+12.9898)*43758.5453;return n-Math.floor(n)};
 const low=()=>prefs.quality==='low'||(prefs.quality==='auto'&&(innerWidth<680||(navigator.hardwareConcurrency||8)<=4));
 const reduced=()=>prefs.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finite=(x)=>Number.isFinite(x);
 const surfaces=[];let frame=0,last=0,elapsed=0,dirty=true,pointer={x:0,y:0};
 const visibility=new IntersectionObserver(entries=>{for(const e of entries){const s=surfaces.find(v=>v.el===e.target);if(s)s.visible=e.isIntersecting}dirty=true;wake()},{rootMargin:'40px'});
 const resize=new ResizeObserver(entries=>{for(const e of entries){const s=surfaces.find(v=>v.el===e.target);if(s)size(s)}dirty=true;wake()});
 function size(s){
   const r=s.el.getBoundingClientRect();s.w=Math.max(1,r.width);s.h=Math.max(1,r.height);
   const d=Math.min(devicePixelRatio||1,low()?1.15:1.6,Math.sqrt(1500000/(s.w*s.h)));
   s.el.width=Math.max(1,Math.round(s.w*d));s.el.height=Math.max(1,Math.round(s.h*d));s.ctx.setTransform(d,0,0,d,0,0);
 }
 function surface(el,draw){const ctx=el?.getContext('2d');if(!ctx)return;const s={el,ctx,draw,w:1,h:1,visible:true};surfaces.push(s);size(s);visibility.observe(el);resize.observe(el);return s}
 function wake(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
 function tick(now){
   frame=0;const dt=last?Math.min(.07,(now-last)/1e3):0;
   if(now-last>= (low()?35:24)||dirty){last=now;const still=reduced();if(!still)elapsed+=dt;
     for(const s of surfaces){if(s.visible&&(dirty||!still)){const r=s.el.getBoundingClientRect();s.progress=clamp((innerHeight-r.top)/(innerHeight+r.height),0,1);s.draw(s,still?0:elapsed,still)}}
     dirty=false;
   }
   if(!reduced()&&surfaces.some(s=>s.visible))wake();
 }
 function onScroll(){dirty=true;wake();for(const el of document.querySelectorAll('.gfx-zone')){const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)el.style.setProperty('--section-line',reduced()?1:clamp((innerHeight-r.top)/(innerHeight*.85),.1,1))}}
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{for(const s of surfaces)size(s);dirty=true;wake()},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;last=0}else{dirty=true;wake()}});
 document.addEventListener('change',e=>{if(e.target.id==='qualitySelect'){for(const s of surfaces)size(s)}if(e.target.id==='qualitySelect'||e.target.id==='reduceMotion'){dirty=true;wake()}});
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){pointer.x=e.clientX/innerWidth-.5;pointer.y=e.clientY/innerHeight-.5}},{passive:true});
 const spherePoints=Array.from({length:420},(_,i)=>{const y=1-2*(i+.5)/420,r=Math.sqrt(1-y*y),a=i*Math.PI*(3-Math.sqrt(5));return [r*Math.cos(a),y,r*Math.sin(a)]});
 function rotate(p,ax,ay,az){let [x,y,z]=p;let c=Math.cos(ax),s=Math.sin(ax);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ay);s=Math.sin(ay);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(az);s=Math.sin(az);return[x*c-y*s,x*s+y*c,z]}
 function rgba(rgb,a){return 'rgba('+rgb+','+clamp(a,0,1).toFixed(3)+')'}
 function line(ctx,pts,color,width){if(!pts.length)return;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 function glow(ctx,x,y,r,col,alpha=.6){if(r<=0)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,alpha));g.addColorStop(.3,rgba(col,alpha*.26));g.addColorStop(1,rgba(col,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 function reactor(s,t,still){
   const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);
   const p=still?.5:s.progress,rx=Math.min(w*.40,h*.39),x=w*.52,y=h*.48;
   const R=rx*(.86+.18*p),time=t*.35,ay=still?.4:time+pointer.x*.42,ax=still?.4:.42+pointer.y*.2;
   const project=(v)=>{const q=rotate(v,ax,ay,0);const k=3.6/(3.6-q[2]);return{x:x+q[0]*R*k,y:y+q[1]*R*k,z:q[2],k}};
   c.globalCompositeOperation='screen';glow(c,x,y,R*1.63,'119,55,255',.54);glow(c,x,y,R*.72,'41,197,247',.32);
   const core=c.createRadialGradient(x-R*.14,y-R*.12,R*.035,x,y,R*.51);
   core.addColorStop(0,'#fffaff');core.addColorStop(.06,'#c5efff');core.addColorStop(.19,'#6a80e5');core.addColorStop(.48,'#7733b6a0');core.addColorStop(.72,'#1a084e5a');core.addColorStop(1,'#06031700');
   c.fillStyle=core;c.beginPath();c.arc(x,y,R*.51,0,TAU);c.fill();
   const pts=spherePoints.filter((_,i)=>!low()||i%2===0).map((v,i)=>project(v.map(q=>q*.55)));
   pts.sort((a,b)=>a.z-b.z);for(const q of pts){const b=(q.z+.55)/1.1;c.fillStyle=rgba(b>.7?'168,245,255':'189,127,255',.17+b*.65);c.beginPath();c.arc(q.x,q.y,(.65+b)*q.k,0,TAU);c.fill()}
   // Three thick independently tilted gyroscopic rings: shaded edges, bright filaments and moving energy packets.
   const segments=low()?66:112;const rings=[{a:.75,b:.22,r:1.14,col:'144,107,255'},{a:1.31,b:1.96,r:1.02,col:'83,218,255'},{a:2.30,b:.7,r:.86,col:'236,121,255'}];
   const pieces=[];
   rings.forEach((ring,j)=>{const make=(a,r)=>project(rotate([Math.cos(a)*r,Math.sin(a)*r,0],ring.a+Math.sin(time*.44+j)*.14,ring.b+time*.52,ring.b*.3));
     for(let i=0;i<segments;i++){const a=i/segments*TAU,b=(i+1)/segments*TAU,r=ring.r,outer=make(a,r+.047),outer2=make(b,r+.047),inner=make(a,r-.047),inner2=make(b,r-.047),q=make(a,r),v=make(b,r);
      pieces.push({poly:[outer,outer2,inner2,inner],q,v,z:(q.z+v.z)*.5,ring,j,a});
     }
   });
   pieces.sort((a,b)=>a.z-b.z);
   for(const e of pieces){
     const depth=clamp((e.z+1.2)/2.4,0,1),pulse=Math.pow(Math.max(0,Math.cos(e.a*4-time*5+e.j)),6),hot=depth*.48+.3+pulse*.25;
     c.globalCompositeOperation='source-over';
     c.beginPath();e.poly.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.closePath();
     c.fillStyle=rgba(e.ring.col,.23+depth*.35+pulse*.24);c.fill();
     c.globalCompositeOperation='screen';
     line(c,[e.q,e.v],rgba(e.ring.col,.09+depth*.10),10*e.q.k);
     line(c,[e.poly[0],e.poly[1]],rgba(e.ring.col,hot),2.25*e.q.k);
     line(c,[e.poly[2],e.poly[3]],rgba('238,220,255',.17+depth*.38+pulse*.45),.75*e.q.k);
   }
   c.globalCompositeOperation='screen';
   for(let i=0;i<(low()?46:100);i++){const a=rand(i*3)*TAU+time*.13,rr=R*(.9+rand(i*3+1)*.47),b=rand(i*3+2),q={x:x+Math.cos(a)*rr,y:y+Math.sin(a)*rr*.83};const v=.28+.58*b;c.fillStyle=rgba(i%3?'174,141,255':'92,231,255',v);c.beginPath();c.arc(q.x,q.y,.65+b*1.6,0,TAU);c.fill()}
   c.globalCompositeOperation='source-over';
 }
 surface(document.getElementById('reactorCanvas'),reactor);
 function track(s,t,still){
   const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);const controller=window.projectOrbitController;if(!controller?.cards.length)return;
   const n=controller.cards.length,m=w<680,rx=w*(m?.435:.385),top=controller.cards[0].offsetTop,cardH=controller.cards[0].offsetHeight;
   const cy=top+cardH*.49-(m?86:104),ry=m?155:218,x=w/2,p=still?0:t;
   const active=controller.cards[controller.active()],pr=data.projects.find(v=>v.id===active?.dataset.project);if(pr)controller.root.style.setProperty('--orb-color',pr.color);
   glow(c,x,cy+ry,Math.min(w*.5,h*.35),'123,60,232',.30);
   c.globalCompositeOperation='screen';
   const ring=(r,col,alpha,width)=>{c.beginPath();c.ellipse(x,cy,rx*r,ry*r,0,0,TAU);c.strokeStyle=rgba(col,alpha);c.lineWidth=width;c.stroke()};
   for(let i=1;i<=5;i++)ring(.62+i*.09,i%2?'130,105,255':'66,195,252',i===4?.5:.19,i===4?1.8:1);
   for(let i=0;i<64;i++){const a=i/64*TAU,rr=1.05;c.beginPath();c.moveTo(x+Math.cos(a)*rx*rr,cy+Math.sin(a)*ry*rr);c.lineTo(x+Math.cos(a)*rx*(rr+.025+(i%4===0?.03:0)),cy+Math.sin(a)*ry*(rr+.025+(i%4===0?.03:0)));c.strokeStyle=rgba('149,199,255',i%4===0?.6:.24);c.lineWidth=1;c.stroke()}
   for(let i=0;i<n;i++){const a=(i-controller.pos)*TAU/n;const qx=x+Math.sin(a)*rx,qy=cy+Math.cos(a)*ry;glow(c,qx,qy,16,'133,208,255',.65);c.fillStyle='#e4faff';c.beginPath();c.arc(qx,qy,2.2,0,TAU);c.fill()}
   for(let j=0;j<3;j++){c.beginPath();c.ellipse(x,cy,rx*(1.04+j*.025),ry*(1.04+j*.025),0,p*.44+j*2.1,p*.44+j*2.1+.65);c.strokeStyle=rgba(j%2?'91,238,255':'221,135,255',.7);c.lineWidth=2;c.stroke()}
   c.globalCompositeOperation='source-over';
 }
 surface(document.getElementById('orbitTrack'),track);
 // Scroll-driven holographic topography: each chapter has a distinct color and geometry.
 const zones=[['about','179,124,255',0],['skills','71,212,255',1],['lab','154,114,255',2],['contact','238,118,255',3]];
 function chapter(s,t,still,mode,col){
   const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);const p=still?.5:s.progress,ph=t*.21+p*4.5,x=w*(w<700?.75:.83),y=h*(.29+p*.12),R=Math.min(w*.35,h*.52),q=low()?36:65;
   glow(c,x,y,R*1.5,col,.24);c.globalCompositeOperation='screen';
   const pr=(v)=>{const a=rotate(v,.6+Math.sin(ph*.3)*.18,ph*.32,mode*.5);const k=3/(3-a[2]);return{x:x+a[0]*R*k,y:y+a[1]*R*k,z:a[2]}};
   for(let j=0;j<(low()?9:15);j++){
     const pts=[];for(let i=0;i<=q;i++){const a=i/q*TAU,r=.4+j*.044,b=mode===0?Math.sin(a*3+ph+j*.31)*.22:mode===1?Math.cos(a*5+ph+j*.25)*.13:mode===2?Math.sin(a*2+ph+j*.34)*.39:Math.sin(a*7-ph)*.16;pts.push(pr([Math.cos(a)*r,Math.sin(a)*r,b+(j-7)*.023]))}
     line(c,pts,rgba(col,.15),5);line(c,pts,rgba(col,j%3===0?.75:.34),j%3===0?1.4:.65);
   }
   for(let j=0;j<(low()?22:52);j++){const a=rand(j+1)*TAU+ph*.1,r=rand(j+55)*1.6,q=pr([Math.cos(a)*r,Math.sin(a)*r,rand(j+911)-.5]);c.fillStyle=rgba(col,.3+rand(j+23)*.6);c.beginPath();c.arc(q.x,q.y,1+rand(j+22),0,TAU);c.fill()}
   c.globalCompositeOperation='source-over';
 }
 for(const [id,col,mode] of zones){const zone=document.getElementById(id);if(!zone)continue;zone.classList.add('gfx-zone');const canvas=document.createElement('canvas');canvas.className='section-gfx';canvas.setAttribute('aria-hidden','true');zone.prepend(canvas);surface(canvas,(s,t,still)=>chapter(s,t,still,mode,col))}
 document.getElementById('projectOrbit').addEventListener('click',()=>{dirty=true;wake()});
 document.getElementById('projectFilters').addEventListener('click',()=>{dirty=true;wake()});
 document.getElementById('projectSearch').addEventListener('input',()=>{dirty=true;wake()});
 onScroll();wake();
})();
