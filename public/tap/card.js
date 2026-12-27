;(()=>{"use strict";const url=new URL(location.href);const source=url.searchParams.get("utm_source");if(source&&/^(?:chatgpt(?:\.com)?|chat\.openai\.com)$/i.test(source)){url.searchParams.delete("utm_source");history.replaceState(history.state,"",url.pathname+url.search+url.hash)}if(document.body.classList.contains("portfolio-page")&&url.searchParams.get("from")==="kollective")document.documentElement.dataset.card="kollective";})();
(()=>{"use strict";const root=document.documentElement,tag=new URLSearchParams(location.search).get("tag"),valid=tag&&/^[A-Z0-9_-]{1,40}$/i.test(tag);for(const a of document.querySelectorAll("a[data-track]")){const u=new URL(a.href);if(u.protocol!=="https:"||u.hostname==="www.instagram.com")continue;u.searchParams.set("utm_source","nfc");u.searchParams.set("utm_medium","tap");u.searchParams.set("utm_campaign",root.dataset.card);if(valid)u.searchParams.set("utm_content",tag);a.href=u.href}const logo=document.querySelector(".brand-logo"),fallback=document.querySelector(".brand-fallback");function logoError(){logo.hidden=true;fallback.hidden=false}if(logo){logo.addEventListener("error",logoError);if(logo.complete&&!logo.naturalWidth)logoError()}const button=document.getElementById("share"),status=document.getElementById("status");if(button){button.addEventListener("click",async()=>{const u=new URL(location.href);u.search="";try{if(navigator.share){await navigator.share({title:document.title,url:u.href});status.textContent="";}else if(navigator.clipboard){await navigator.clipboard.writeText(u.href);status.textContent="Card link copied.";}else{status.textContent=u.href;}}catch(e){if(e&&e.name==="AbortError")return;status.textContent=u.href;}})}})();
;(()=>{
"use strict";
const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
const video=document.querySelector("[data-header-video]"),control=document.querySelector("[data-motion-control]");
if(video&&control){
 // Native muted/inline autoplay is set in HTML; this handles mobile policy and page restores.
 let userPaused=false,userOptIn=false,blocked=false,pending=false;
 const update=()=>{const paused=video.paused;control.textContent=paused?"Play":"Pause";control.setAttribute("aria-label",paused?"Play brand animation":"Pause brand animation")};
 const permitted=()=>!userPaused&&(!reduce.matches||userOptIn)&&document.visibilityState!=="hidden";
 video.defaultMuted=true;video.muted=true;video.playsInline=true;video.loop=true;
 video.autoplay=!reduce.matches;
 const start=()=>{if(!permitted()||pending||!video.paused)return;let result;try{result=video.play()}catch(e){blocked=e?.name==="NotAllowedError";update();return}if(result&&typeof result.then==="function"){pending=true;result.then(()=>{blocked=false;if(userPaused||reduce.matches&&!userOptIn)video.pause();},e=>{blocked=e?.name==="NotAllowedError";}).finally(()=>{pending=false;update()});}else{blocked=false;update()}};
 video.addEventListener("play",()=>{if(userPaused||reduce.matches&&!userOptIn){video.pause();return}blocked=false;update()});
 video.addEventListener("pause",update);
 video.addEventListener("error",()=>{control.hidden=true});
 video.addEventListener("loadedmetadata",start,{once:true});
 video.addEventListener("canplay",start,{once:true});
 window.addEventListener("pageshow",start);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")start()});
 // Only retry an autoplay rejection on an actual user gesture, never after manual pause.
 const retry=event=>{if(blocked&&event.isTrusted!==false&&!control.contains(event.target))start()};
 document.addEventListener("pointerdown",retry,{passive:true});
 document.addEventListener("touchend",retry,{passive:true});
 control.addEventListener("click",()=>{if(video.paused){userPaused=false;userOptIn=true;start()}else{userPaused=true;video.autoplay=false;video.pause()}update()});
 reduce.addEventListener?.("change",event=>{if(event.matches){userOptIn=false;video.autoplay=false;video.pause()}else if(!userPaused){video.autoplay=true;start()}update()});
 if(reduce.matches){video.autoplay=false;video.pause()}else start();
 update();
}
for(const img of document.querySelectorAll(".company-media img")){
 const fail=()=>{img.hidden=true};img.addEventListener("error",fail);if(img.complete&&!img.naturalWidth)fail()
}
function openDisclosure(id){const node=document.getElementById(id);if(node?.tagName==="DETAILS"){node.open=true;return node}return null}
for(const a of document.querySelectorAll("[data-open-details]")){a.addEventListener("click",()=>openDisclosure(a.hash.slice(1)))}
const hashOpen=()=>{const id=location.hash.slice(1);if(id==="donate"||id==="company-quick-view"){const node=openDisclosure(id);if(node)requestAnimationFrame(()=>node.scrollIntoView({block:"start",behavior:reduce.matches?"instant":"smooth"}))}};
window.addEventListener("hashchange",hashOpen);hashOpen();
const card=document.documentElement.dataset.card;
const tag=new URLSearchParams(location.search).get("tag");
const validTag=tag&&/^[A-Z0-9_-]{1,40}$/i.test(tag)?tag:undefined;
for(const form of document.querySelectorAll("[data-donation-form]")){
 const status=form.querySelector("[data-donation-status]"),btn=form.querySelector("button[type=submit]"),emailLink=form.querySelector("[data-donation-email]");
 const labels={shoes:"Shoes / sneakers",items:"Other items",money:"Money pledge",time:"Time / services"};
 const targets={dorsey:"dr_dorsey",kollective:"the_kollective","sole-exchange":"sole_exchange",sos:"the_kollective",atf:"the_kollective","good-times":"the_kollective"};
 form.addEventListener("submit",async event=>{
  event.preventDefault();if(btn.disabled||!form.reportValidity())return;
  const d=Object.fromEntries(new FormData(form));
  if(!Object.hasOwn(labels,d.donation_kind)||!Object.hasOwn(targets,card))return;
  if(d.website){status.textContent="Please leave the donation form’s hidden field empty.";return}
  const brand=d.donation_kind==="shoes"?"sole_exchange":targets[card];
  btn.disabled=true;if(emailLink)emailLink.hidden=true;status.textContent="Sending your donation inquiry…";
  try{
   const response=await fetch("/api/forms/submit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({form_type:"inquiry",source:"nfc-donation",company_key:brand,full_name:d.full_name,email:d.email,form_data:{subject:"Donation inquiry — "+labels[d.donation_kind],donation_kind:d.donation_kind,message:d.message,source_card:card,nfc_tag:validTag,donation_payment:false}})});
   const result=await response.json().catch(()=>null);
   if(!response.ok||result?.success!==true||!result?.submission_ref)throw Error(result?.error||"Could not confirm your inquiry. Please try again.");
   form.reset();status.textContent="Thank you. Your donation inquiry was received. Reference: "+result.submission_ref+". The team will confirm the next steps.";
  }catch(e){
   // Never lose a donor: keep what they typed and offer the same message by email.
   status.textContent="We could not save your inquiry. Nothing you typed was lost.";
   if(emailLink){
    const to=card==="dorsey"?"theDoctorDorsey@gmail.com":"thekollectivehospitality@gmail.com";
    emailLink.href="mailto:"+to+"?subject="+encodeURIComponent("Donation inquiry: "+labels[d.donation_kind])+"&body="+encodeURIComponent("Name: "+d.full_name+"\nEmail: "+d.email+"\nDonating: "+labels[d.donation_kind]+"\n\n"+d.message);
    emailLink.hidden=false;
   }
  }
  finally{btn.disabled=false}
 });
}
// Good Times: the clock face shows Atlanta time and the line under it follows the day.
const clock=document.querySelector("[data-clock]");
if(clock){
 const line=document.querySelector("[data-daypart]");
 const tick=()=>{
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date());
  const h=Number(parts.find(p=>p.type==="hour").value)%24,m=Number(parts.find(p=>p.type==="minute").value);
  clock.querySelector("[data-hour]").setAttribute("transform","rotate("+((h%12)*30+m/2)+" 50 50)");
  clock.querySelector("[data-minute]").setAttribute("transform","rotate("+m*6+" 50 50)");
  if(line)line.textContent="See what is happening "+(h<4||h>=17?"tonight.":h<12?"this morning.":"this afternoon.");
 };
 tick();setInterval(tick,15000);
}
})();
