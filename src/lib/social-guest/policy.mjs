import {createHash,timingSafeEqual} from 'node:crypto';
const has=(o,k)=>Object.hasOwn(o||{},k);
const hash=s=>createHash('sha256').update(s).digest('hex');
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,' ').trim().slice(0,n);
export function authenticate(access,id,token){
 if(!/^[a-f0-9]{32}$/.test(id||'')||!/^[a-f0-9]{64}$/.test(token||''))return null;
 const own=has(access.owners,id),member=has(access.people,id);
 const expected=own?access.owners[id]:member?access.people[id].print:null;
 if(typeof expected!=='string'||!/^[a-f0-9]{64}$/.test(expected))return null;
 if(!timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(hash(token),'hex')))return null;
 return {id,owner:own};
}
export function stateOf(raw){return {grants:raw?.grants||{},briefs:raw?.briefs||{},reports:raw?.reports||{}}}
export const roleFor=(state,actor,id)=>actor.owner?'owner':state.grants[id]?.[actor.id]||null;
export function visibleAccounts(catalog,state,actor){return catalog.filter(a=>roleFor(state,actor,a.id)).map(a=>({...a,role:roleFor(state,actor,a.id)}))}
export function getAccount(catalog,state,actor,id){
 const account=catalog.find(a=>a.id===id),role=account&&roleFor(state,actor,id);
 if(!role)return null;
 return {...account,role,brief:state.briefs[id]||null,reports:(state.reports[id]||[]).filter(r=>actor.owner||r.person===actor.id),...(actor.owner?{grants:state.grants[id]||{}}:{})};
}
export function applyChange(raw,access,catalog,actor,body,at){
 const s=stateOf(raw),id=String(body.account||''),a=catalog.find(x=>x.id===id);
 if(!a)throw Error('Unknown account.');
 if(body.action==='grant'||body.action==='revoke'){
  if(!actor.owner)throw Error('Not allowed.');
  const member=String(body.member||'');
  if(!/^[a-f0-9]{32}$/.test(member)||!has(access.people,member))throw Error('Unknown teammate link.');
  if(body.action==='grant'&&!['review','work'].includes(body.role))throw Error('Choose read-only or work access.');
  const g={...(s.grants[id]||{})};
  if(body.action==='revoke')delete g[member];else g[member]=body.role;
  return {...s,grants:{...s.grants,[id]:g}};
 }
 if(body.action==='brief'){
  if(!actor.owner)throw Error('Not allowed.');
  return {...s,briefs:{...s.briefs,[id]:{text:clean(body.text,6000),at}}};
 }
 if(body.action==='report'){
  if(roleFor(s,actor,id)!=='work')throw Error('Not allowed.');
  const text=clean(body.text,1500);if(!text)throw Error('Write your result.');
  const proof=clean(body.proof,600);
  if(proof){let u;try{u=new URL(proof)}catch{throw Error('Proof must be an HTTPS link.')}if(u.protocol!=='https:'||u.username||u.password)throw Error('Proof must be an HTTPS link.');}
  return {...s,reports:{...s.reports,[id]:[...(s.reports[id]||[]).slice(-299),{person:actor.id,text,proof,at}]}};
 }
 throw Error('Unknown request.');
}
