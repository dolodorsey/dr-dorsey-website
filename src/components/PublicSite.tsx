import s from './PublicSite.module.css';
import { BOOK_URL } from '@/lib/enterprise';
import { withoutRetired } from '@/lib/roster';
import { getCollectionProducts, productPageUrl, formatPrice, CART_ORIGIN } from '@/lib/shopify';

const founder = 'https://doctordorsey.com';
const group = 'https://thekollectivehospitality.com';
const partner = '/app/forms/partnership?company=The%20Kollective';
const hiring = '/app/forms/hiring';
const media = '/forms/media';
const speaking = '/forms/speaking';
const essay = '/insights/shared-infrastructure-independent-brands';

const focus = [
  ['S.O.S.', 'Atlanta roadside assistance', 'superherosonstandby.com', '#ff856e'],
  ['American Track & Field', 'Explore the league', 'americantnf.com', '#8dedc1'],
  ['Good Times', 'Find a night out', 'www.thegoodtimesworldwide.com', '#cea9ff'],
  ['Sole Exchange', 'Give sneakers a second life', 'sole-exchange-website.vercel.app', '#8cceff'],
];
const more = [
  ['Member’s Elite', 'Sports leagues and training', 'thememberselite.com'],
  ['The Memory Machine', 'Photo experiences for venues', 'memory-machine-sigma.vercel.app'],
  ['ICONIC', 'Live entertainment', 'iconic-website-ten.vercel.app'],
  ['BODEGA', 'Shop the collections', 'bodegabodegabodega.com'],
  ['STUSH', 'Fashion', 'stushusa.com'],
  ['FĚNYX', 'Performance apparel', 'fenyx-gules.vercel.app'],
  ['BEVCO INTL.', 'Beverages', 'bevco-intl.vercel.app'],
  ['Pronto Energy', 'Energy drinks', 'pronto-energy-website.vercel.app'],
  ['Infinity Water', 'Premium water', 'watertoinfinity.com'],
];
const originals = [
  ['Opium ATL', 'Nightlife', 'opium', 'opiumatl.com'],
  ['Goodfellas Pizza & Wings', 'Pizza and wings', 'goodfellas', 'tharealgoodfellas.com'],
  ['Hungry AF', 'Fast casual', 'hungry-af', 'thehungryaf.com'],
  ['Sea Salt ATL', 'Seafood', 'sea-salt', 'seasalthowellmill.com'],
  ['Tulum ATL', 'Dining and nightlife', 'tulum', 'tulumatl.com'],
] as const;
const bio = 'Dr. DoLo Dorsey founded The Kollective Hospitality Group. His work in Atlanta spans restaurants, nightlife and live events, from Goodfellas Pizza & Wings to the Parking Lot Concerts.';
function Actions({links}:{links:string[][]}) {
  return <div className={s.actions}>{links.map(([name,url])=><a key={name} href={url}>{name} ↗</a>)}</div>;
}
export function Frame({k,children}:{k:boolean;children:React.ReactNode}) {
  const links = k ? [['Events','/events'],['Brands','/companies'],['The OGs','/companies#originals'],['Merch','/shop'],['Join','/team']] : [['About','/author/dr-dorsey'],['Events','/events'],['Portfolio','/companies'],['Book & merch','/shop'],['Press','/press']];
  return <div className={s.site} data-house={k?'group':'founder'}>
    <header className={s.head}>
      <a href="/" className={s.brand}><img src={k?'/tap/logos/kollective-emblem.webp':'/dorsey/logo.png'} alt={k?'The Kollective':'Dr. Dorsey'}/>{k&&<b>The Kollective</b>}</a>
      <nav aria-label="Main">{links.map(([label,url])=><a key={label} href={url}>{label}</a>)}</nav>
      <a className={s.cta} href={k?partner:'/consult'}>{k?'Partner with us':'Consulting'} ↗</a>
    </header>
    <main>{children}</main>
    <footer className={s.foot}><a href="/">{k?'The Kollective Hospitality Group':'Dr. DoLo Dorsey'}</a>
      <a href={k?founder:group}>{k?'Our founder':'The Kollective'} ↗</a>
      <a href="/access">Contact</a><a href="/privacy">Privacy</a>
      {k?<><a href="/terms">Terms</a><a href="/sms-consent">SMS consent</a></>:<a href="/insights">Writing</a>}
    </footer>
  </div>;
}
const marks:Record<string,string>={'S.O.S.':'sos','Good Times':'good-times','Sole Exchange':'sole-exchange','American Track & Field':'atf'};
function Brands({rows}:{rows:string[][]}) {
  return <div className={s.grid}>{withoutRetired(rows,r=>r[0]).map(([name,desc,host,color])=>
    <a className={s.tile} key={name} href={'https://'+host+'/'} style={{borderTopColor:color||'var(--accent)'}}>
      <span style={{color:color||'var(--accent)'}}>{desc} ↗</span>{marks[name]&&<img className={s.mark} loading="lazy" src={'/tap/logos/'+marks[name]+'.webp'} alt=""/>}<strong>{name}</strong>
    </a>)}</div>;
}
function History(){
  return <section id="originals" className={s.block}><small>Atlanta · Hospitality history</small><h2>The OGs</h2>
    <p>Five of the original names behind The Kollective’s restaurants and nightlife.</p>
    <div className={s.archive}>{originals.map(([name,category,asset,host])=><figure key={name}>
      <a href={'https://'+host+'/'}><img loading="lazy" src={'/tap/logos/'+asset+'.webp'} alt=""/>{name}<span>{category} ↗</span></a>
    </figure>)}</div>
  </section>;
}
function Book(){
  return <section className={s.split} id="book"><img loading="lazy" src="/dorsey/book-cover.png" alt="Hakuna Matata by Dr. Dorsey"/>
    <div><small>By Dr. DoLo Dorsey</small><h2>Hakuna Matata</h2><p>Live for today. Plan for tomorrow. Party tonight.</p>
    <Actions links={[[ 'Buy the book',BOOK_URL],['Bulk orders','/forms/bulk_orders'],['Book clubs','/forms/book_club']]}/></div></section>;
}
export function PublicPage({k=false,view='home'}:{k?:boolean;view?:string}){
  const home=view==='home', portfolio=view==='brands';
  const film=k?{src:'/brand/kollective-hero.mp4',poster:'/brand/kollective-hero-poster.png'}:{src:'/tap/motion/dorsey.mp4',poster:'/tap/motion/dorsey.jpg'};
  return <Frame k={k}>
    {home&&<section className={s.hero}>
      <video style={{objectPosition:k?'center':'59% center'}} aria-hidden="true" muted autoPlay playsInline loop preload="metadata" poster={film.poster} src={film.src}/>
      <div><small>{k?'Atlanta · Hospitality, sports & culture':'Founder · Author · Speaker'}</small>
      <h1>{k?<>The Kollective<br/><em>Hospitality Group</em></>:<>Dr. DoLo<br/><em>Dorsey</em></>}</h1>
      <Actions links={k?[['Explore brands','#focus'],['Shop merch','/shop']]:[['Book an appearance',speaking],['Get the book','#book']]}/></div>
    </section>}
    {home&&!k&&<section className={s.split}><img loading="lazy" src="/dorsey/architect.webp" alt="Dr. Dorsey"/><div><small>Atlanta · Washington, D.C.</small><h2>Meet the founder</h2><p>{bio}</p><Actions links={[[ 'Explore the portfolio','/companies'],['Private strategy','/consult']]}/></div></section>}
    {(portfolio||(home&&k))&&<section className={s.block} id="focus"><small>{k?'The Kollective':'Dr. Dorsey · Portfolio'}</small>
      {home?<h2>In focus</h2>:<h1>In focus</h1>}<Brands rows={focus}/>
      {home?<Actions links={[[ 'More brands','/companies#brands'],['The OGs','/companies#originals']]}/>:<Actions links={[[ 'More brands','#brands'],['The OGs','#originals'],['Shop merch','/shop']]}/>}
    </section>}
    {portfolio&&<><section id="brands" className={s.block}><h2>More brands</h2><Brands rows={k?more:[...more,['Casper Group','Restaurant concepts','caspergroupworldwide.com']]}/></section><History/></>}
    {home&&!k&&<Book/>}
    {home&&k&&<section className={s.block}><small>Partnerships & careers</small><h2>Work with us</h2><Actions links={[[ 'Propose a partnership',partner],['Join the team','/team']]}/></section>}
    {view==='events'&&<section className={s.block}><small>Atlanta</small><h1>Events</h1><p>Find a night out, explore live shows or follow a team. Check each organizer’s page for dates and availability.</p><Brands rows={[focus[2],more[2],more[0],focus[1]]}/><Actions links={k?[['RSVP','/app/forms/rsvp'],['Reserve a table','/app/forms/reserve-table'],['Event partnerships',partner]]:[['Book Dr. Dorsey',speaking]]}/></section>}
    {view==='team'&&<section className={s.block}><small>The Kollective</small><h1>Join the team</h1><p>Tell us what you do, where you’re based and when you’re available. Choose paid work or volunteering on the application.</p><Actions links={[[ 'Apply or volunteer',k?hiring:group+hiring],['Partnerships',k?partner:group+partner]]}/></section>}
    {view==='access'&&<section className={s.block}><small>{k?'The Kollective':'Dr. Dorsey'}</small><h1>Get in touch</h1>
      <Actions links={k?[['Partnerships',partner],['Apply or volunteer',hiring],['General inquiry','/app/forms/inquiry']]:[['Consulting','/consult'],['Speaking',speaking],['Press',media],['General inquiry','/forms/inquiry']]}/></section>}
    {view==='about'&&<><section className={s.block}><small>Founder & CEO · The Kollective Hospitality Group</small><h1>Dr. DoLo Dorsey</h1><p>{bio}</p><p>He is the author of <em>Hakuna Matata</em> and advises founders on hospitality operations, brand strategy and growth.</p><Actions links={[[ 'Request a consultation','/consult'],['Speaking',speaking],['Read his work','/insights']]}/></section><History/><Book/></>}
    {view==='press'&&<section className={s.block}><small>Media inquiries</small><h1>Press</h1><p>{bio}</p><p>For interviews, podcast appearances or editorial features, include your outlet, topic and deadline.</p><Actions links={[[ 'Request an interview',media],['Founder bio','/author/dr-dorsey']]}/></section>}
    {view==='writing'&&<section className={s.block}><small>By Dr. Dorsey</small><h1>Writing</h1><h2>Independent brands should share infrastructure, not identity.</h2><Actions links={[[ 'Read the essay',essay]]}/></section>}
  </Frame>;
}

export async function Shop({k=false}:{k?:boolean}){
  const items=(await getCollectionProducts('kollective-1',80)).filter(p=>/^kollective\b/i.test(p.title)&&!/fraternity/i.test(p.title)&&p.images?.[0]?.src&&p.variants?.some(v=>v.available!==false));
  return <Frame k={k}>
    {!k&&<Book/>}
    <section className={s.block} id="merch"><small>Official store</small><h1>Kollective merch</h1>
      <Actions links={[[ 'Shopping bag',CART_ORIGIN+'/cart']]}/>
      <div className={s.products}>{items.map(p=><a key={p.id} href={productPageUrl(p.handle)}>
        <img loading="lazy" src={p.images[0].src} alt=""/>
        <span>{p.title.replace(/^kollective\s*[—-]?\s*/i,'')}</span>
        <b>{formatPrice(Math.min(...p.variants.filter(v=>v.available!==false).map(v=>Number(v.price))))} · View item ↗</b>
      </a>)}</div>
      {!items.length&&<a href="https://bodegabodegabodega.com/">Visit BODEGA ↗</a>}
    </section>
  </Frame>;
}
