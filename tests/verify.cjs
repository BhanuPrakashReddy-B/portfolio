const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('dist/experience.js','utf8'), app=fs.readFileSync('dist/app.js','utf8');
const context={window:{},console};vm.createContext(context);
vm.runInContext(fs.readFileSync('dist/data.js','utf8'),context);
const retrieval=app.slice(app.indexOf('const knowledge='),app.indexOf('function renderRetrieval'));
vm.runInContext('const data=window.PORTFOLIO;\n'+retrieval+'\nwindow.retrieve=retrieve;',context);
for(const [q,want] of [['What is CampusBridge?','CampusBridge'],['What are your projects?','Selected projects'],['What are you learning?','Learning journey'],['How can I contact you?','Connections']])assert.equal(context.window.retrieve(q)[0].title,want);
assert.equal(context.window.retrieve('pizza toppings').length,0);
const sceneFunctions=source.slice(source.indexOf(' const clamp='),source.indexOf(' hero.draw=function'));
const clean=sceneFunctions.replace(/const hero=window.heroRenderer;[\s\S]*?let currentScene='core';/,'let currentScene="core";').replace(' const originalDraw=hero.draw.bind(hero);','').replace(" const baseReset=$('resetOrbit');",'');
vm.runInContext(clean+'\nwindow.scenes={backdrop,sceneGalaxy,sceneWave,sceneTorus};',context);
let calls=0;
const argsCheck=(...nums)=>{nums.forEach(n=>{if(typeof n==='number')assert(Number.isFinite(n),'Nonfinite coordinate')});calls++};
const ctx={clearRect:argsCheck,fillRect:argsCheck,createRadialGradient:(...ns)=>{argsCheck(...ns);return{addColorStop:argsCheck}},arc:argsCheck,fill:argsCheck,stroke:argsCheck,beginPath:argsCheck,moveTo:argsCheck,lineTo:argsCheck,save:argsCheck,restore:argsCheck};
const renderer={ctx,w:500,h:450,t:4.3,zoom:1,isLow:false,project:(p,R,cx,cy)=>({x:cx+p.x*R,y:cy+p.y*R,z:p.z,k:3.2/(3.2-p.z)})};
for(const mode of ['sceneGalaxy','sceneWave','sceneTorus']){let env=context.window.scenes.backdrop(renderer,'rgba(80,30,100,.2)');context.window.scenes[mode](renderer,env);assert(calls>100);console.log(mode+' finite geometry passed')}
const classifierSource=source.slice(source.indexOf(' function model('),source.indexOf(' function drawBoundary('));
vm.runInContext(classifierSource+'\nwindow.classifier={model,prediction,clipPolygon};',context);
const cls=context.window.classifier,m=cls.model(0,0);
assert.equal(cls.prediction({x:-.5,y:0},m),0);assert.equal(cls.prediction({x:.5,y:0},m),1);
const rect=[{x:-1,y:-1},{x:1,y:-1},{x:1,y:1},{x:-1,y:1}];
assert(cls.clipPolygon(rect,m,true).every(p=>p.x>=0));assert(cls.clipPolygon(rect,m,false).every(p=>p.x<=0));
console.log('Classifier geometry and local knowledge retrieval checks passed.');

const cinematic=fs.readFileSync('dist/cinematic.js','utf8');
const orbitFn=cinematic.slice(cinematic.indexOf(' function orbitPose('),cinematic.indexOf(' class ProjectOrbit'));
vm.runInContext('(()=>{const TAU=Math.PI*2,mod=(n,m)=>((n%m)+m)%m;'+orbitFn+';window.pose=orbitPose;})();',context);
const pose=context.window.pose;
for(const width of [320,390,1400]) {
 const mobile=width<680,front=pose(0,0,6,width,mobile),back=pose(3,0,6,width,mobile);
 assert.equal(front.scale,1);assert.equal(front.depth,1);assert(back.scale<.32);assert(back.y< -200);assert(back.depth<.01);
 assert(Math.abs(pose(1,0,6,width,mobile).x+pose(5,0,6,width,mobile).x)<1e-6);
 assert.equal(pose(0,6,6,width,mobile).scale,1);
 for(let n=1;n<=6;n++)for(let index=0;index<n;index++)for(let t=-.5;t<=n+.5;t+=.25) {
  const result=pose(index,t,n,width,mobile);
  assert(Object.values(result).every(Number.isFinite));assert(result.scale<=1&&result.scale>=.27);
 }
}
console.log('Circular gallery: wrap, depth ordering, mobile/desktop geometry and interpolation passed.');
