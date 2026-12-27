const vm=require('vm'),fs=require('fs'),assert=require('assert');
const code=fs.readFileSync(__dirname+'/../public/tap/card.js','utf8');
function emitter(t={}){const map={};return Object.assign(t,{addEventListener(k,cb,opt){(map[k]??=[]).push({cb,once:opt?.once})},fire(k,e={}){const list=[...(map[k]||[])];map[k]=(map[k]||[]).filter(v=>!v.once);for(const h of list)h.cb(e)}})}
function setup({reduced=false,rejectInitial=false,hidden=false}={}){
 let count=0,reject=rejectInitial;
 const video=emitter({paused:true,autoplay:true,muted:true,play(){count++;if(reject){reject=false;return Promise.reject(Object.assign(Error('policy blocked'),{name:'NotAllowedError'}))}this.paused=false;this.fire('play');return Promise.resolve()},pause(){this.paused=true;this.fire('pause')}});
 const control=emitter({hidden:false,textContent:'',setAttribute(k,v){this[k]=v},contains(t){return t===this}});
 const reduce=emitter({matches:reduced});
 const doc=emitter({body:{classList:{contains(){return false}}},documentElement:{dataset:{card:'dorsey'}},visibilityState:hidden?'hidden':'visible',querySelectorAll(){return []},getElementById(){return null},querySelector(sel){return sel==='[data-header-video]'?video:sel==='[data-motion-control]'?control:null}});
 const window=emitter({matchMedia(){return reduce}});
 vm.runInNewContext(code,{window,document:doc,location:{href:'https://example.invalid/tap/dorsey.html?tag=T',search:'?tag=T',hash:''},URL,URLSearchParams,navigator:{},requestAnimationFrame(f){f()}});
 return {video,control,reduce,doc,window,get count(){return count}};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 let a=setup();await flush();assert.equal(a.count,1);assert.equal(a.video.paused,false);assert.equal(a.control.textContent,'Pause');console.log('PASS native autoplay assistance, mute, inline and loop',a.video.muted,a.video.playsInline,a.video.loop);
 a.control.fire('click');await flush();assert(a.video.paused);assert.equal(a.control.textContent,'Play');a.video.fire('canplay');a.video.fire('loadedmetadata');a.window.fire('pageshow');a.doc.fire('visibilitychange');a.doc.fire('pointerdown',{isTrusted:true,target:{}});await flush();assert(a.video.paused);assert.equal(a.count,1);console.log('PASS manual pause not overridden');
 a.control.fire('click');await flush();assert.equal(a.video.paused,false);assert.equal(a.count,2);console.log('PASS manual resume');
 let b=setup({rejectInitial:true});await flush();assert(b.video.paused);b.doc.fire('pointerdown',{isTrusted:true,target:{}});await flush();assert.equal(b.video.paused,false);assert.equal(b.count,2);console.log('PASS trusted gesture retry after policy rejection');
 let d=setup({reduced:true});await flush();assert(d.video.paused);assert.equal(d.count,0);assert.equal(d.video.autoplay,false);d.control.fire('click');await flush();assert.equal(d.video.paused,false);console.log('PASS reduced-motion respected and manual opt-in');
 let e=setup({hidden:true});await flush();assert.equal(e.count,0);e.doc.visibilityState='visible';e.doc.fire('visibilitychange');await flush();assert.equal(e.video.paused,false);console.log('PASS restore from hidden page');
 a.reduce.matches=true;a.reduce.fire('change',{matches:true});await flush();assert(a.video.paused);a.reduce.matches=false;a.reduce.fire('change',{matches:false});await flush();assert(!a.video.paused);console.log('PASS live reduced-motion changes');
})().catch(e=>{console.error(e);process.exitCode=1});
