import {NextResponse} from 'next/server';
import ACCESS from '@/lib/team-sign/access.json';
import * as store from '@/lib/team-sign/store.js';
import CATALOG from '@/lib/social-guest/catalog.json';
import {authenticate,stateOf,visibleAccounts,getAccount,applyChange} from '@/lib/social-guest/policy.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const HEAD={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'};
const reply=(body,status=200)=>NextResponse.json(body,{status,headers:HEAD});
const KEY='social-guest/v1.json';
export async function POST(request){
 let body;try{const s=await request.text();if(s.length>24000)return reply({error:'Request too large.'},413);body=JSON.parse(s)}catch{return reply({error:'Invalid request.'},400)}
 const actor=authenticate(ACCESS,String(body?.id||''),String(body?.token||''));
 if(!actor)return reply({error:'This guest link is not authorized.'},403);
 try{
  if(body.action==='list'){const state=stateOf(await store.read(KEY));return reply({owner:actor.owner,accounts:visibleAccounts(CATALOG,state,actor)})}
  if(body.action==='get'){const account=getAccount(CATALOG,stateOf(await store.read(KEY)),actor,String(body.account||''));return account?reply({account}):reply({error:'Account access has not been granted.'},403)}
  if(!['grant','revoke','brief','report'].includes(body.action))return reply({error:'Unknown request.'},400);
  if(['grant','revoke','brief'].includes(body.action)&&!actor.owner)return reply({error:'Not allowed.'},403);
  let next;
  try{next=await store.update(KEY,raw=>applyChange(raw,ACCESS,CATALOG,actor,body,new Date().toISOString()))}
  catch(err){if(['Unknown account.','Not allowed.','Unknown teammate link.','Choose read-only or work access.','Write your result.','Proof must be an HTTPS link.'].includes(err?.message))return reply({error:err.message},err.message==='Not allowed.'?403:400);throw err}
  return reply({account:getAccount(CATALOG,stateOf(next),actor,String(body.account||''))});
 }catch(err){console.error('social guest workspace storage unavailable',err?.name);return reply({error:'Workspace unavailable. Try again.'},503)}
}
