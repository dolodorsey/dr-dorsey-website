import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Allow Me to Reintroduce Myself — Dr. DoLo Dorsey',
  description: 'A new season. Meet the founder, explore the work, request strategy, and connect with Dr. Dorsey.',
  alternates: { canonical: 'https://doctordorsey.com/reintroduction' },
  openGraph: { title: 'Allow Me to Reintroduce Myself', description: 'Dr. DoLo Dorsey — founder, author, operator.', images: ['/dorsey/profile.webp'], url: 'https://doctordorsey.com/reintroduction' },
};
const routes = [
  { title: 'Private strategy', text: 'Bring a business bottleneck. Request a focused strategy session, founder day, or advisory conversation.', href: '/consult', action: 'Request consultation' },
  { title: 'The Dorsey shop', text: 'Explore the current book and signature products. Product availability and checkout are managed by the existing store.', href: '/shop#dorsey', action: 'Shop Dorsey' },
  { title: 'Hakuna Matata', text: 'The founder’s philosophy on ambition, leadership, and building deliberately.', href: '/book', action: 'Explore the book' },
  { title: 'Speaking & appearances', text: 'For keynotes, panels, workshops, and private appearances.', href: '/forms/speaking', action: 'Submit an invitation' },
  { title: 'Media & press', text: 'Editorial inquiries, interview requests, and the official source center.', href: '/press', action: 'Visit the media center' },
  { title: 'The work', text: 'Explore the independent companies and initiatives across The Kollective.', href: 'https://thekollectivehospitality.com', action: 'Explore the enterprise' },
];
function campaignURL(href: string, lane: string, input: Record<string, string | string[] | undefined>) {
  const [path, hash] = href.split('#');
  const choose = (key: string, fallback: string) => typeof input[key] === 'string' ? (input[key] as string).slice(0,100) : fallback;
  const track = new URLSearchParams({utm_source:choose('utm_source','reintroduction'),utm_medium:choose('utm_medium','site'),utm_campaign:choose('utm_campaign','dorsey_2027'),utm_content:choose('utm_content',lane),ref:lane});
  const url = path + (path.includes('?') ? '&' : '?') + track.toString();
  return hash ? url + '#' + hash : url;
}
export default function ReintroductionPage({ searchParams = {} }: { searchParams?: Record<string, string | string[] | undefined> }) {
  return <main className="dorsey-reintro">
    <style>{`
      .dorsey-reintro{background:#0a0a0a;color:#f4efe5;min-height:100vh;font-family:Inter,Arial,sans-serif;overflow:hidden}
      .dorsey-reintro *{box-sizing:border-box}.dorsey-reintro a{color:inherit;text-decoration:none}
      .dorsey-reintro a:focus-visible{outline:3px solid #d6b673;outline-offset:5px}
      .dorsey-reintro nav{display:flex;justify-content:space-between;align-items:center;padding:22px clamp(22px,6vw,84px);border-bottom:1px solid #38332b;gap:16px}
      .dorsey-reintro .brand{letter-spacing:.14em;font-weight:800;font-size:13px}
      .dorsey-reintro .hero{display:grid;grid-template-columns:1.15fr 1fr;min-height:620px;align-items:stretch}
      .dorsey-reintro .hero-copy{padding:clamp(40px,7vw,100px);display:flex;flex-direction:column;justify-content:center}
      .dorsey-reintro .eyebrow{font-size:12px;letter-spacing:.17em;color:#d6b673;text-transform:uppercase;font-weight:650;margin:0 0 20px}
      .dorsey-reintro h1{font-family:Georgia,serif;font-weight:400;font-size:clamp(48px,7vw,100px);letter-spacing:-.06em;line-height:.95;margin:0 0 30px}
      .dorsey-reintro h1 em{color:#d6b673;font-weight:400}
      .dorsey-reintro .hero p.description{font-size:clamp(16px,2vw,20px);line-height:1.6;max-width:550px;color:#dad2c4;margin:0 0 30px}
      .dorsey-reintro .portrait{min-height:420px;position:relative;background:#dfc9a1}
      .dorsey-reintro .portrait img{display:block;width:100%;height:100%;position:absolute;inset:0;object-fit:contain;object-position:center}
      .dorsey-reintro .actions{display:flex;gap:12px;flex-wrap:wrap}.dorsey-reintro .button{display:inline-flex;align-items:center;padding:15px 20px;background:#d6b673;color:#0a0a0a;font-size:14px;font-weight:750}.dorsey-reintro .outline{background:transparent;color:#f4efe5;border:1px solid #82745b}
      .dorsey-reintro .directory{max-width:1420px;margin:auto;padding:70px clamp(22px,6vw,84px)}
      .dorsey-reintro h2{font-family:Georgia,serif;font-weight:400;font-size:clamp(32px,5vw,62px);margin:0 0 30px;line-height:1.05}
      .dorsey-reintro .routes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid #494138;border-left:1px solid #494138}
      .dorsey-reintro .route{display:flex;flex-direction:column;align-items:flex-start;min-height:210px;border-bottom:1px solid #494138;border-right:1px solid #494138;padding:27px;transition:background .2s}
      .dorsey-reintro .route:hover{background:#1c1811}.dorsey-reintro h3{font-family:Georgia,serif;font-size:28px;font-weight:400;margin:0 0 15px}.dorsey-reintro .route p{line-height:1.6;color:#c9c1b4;margin:0 0 24px;font-size:15px}.dorsey-reintro .route strong{margin-top:auto;color:#d6b673;font-size:14px}
      .dorsey-reintro footer{border-top:1px solid #38332b;display:flex;justify-content:space-between;flex-wrap:wrap;gap:20px;padding:26px clamp(22px,6vw,84px);font-size:13px;color:#c9c1b4}
      @media(max-width:900px){.dorsey-reintro .hero{grid-template-columns:1fr}.dorsey-reintro .portrait{min-height:480px}.dorsey-reintro .routes{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:540px){.dorsey-reintro .portrait{min-height:390px}.dorsey-reintro .routes{grid-template-columns:1fr}.dorsey-reintro .route{min-height:180px}}
    `}</style>
    <nav aria-label="Dr. Dorsey"><a className="brand" href="/">DR. DOLO DORSEY</a><a href="https://instagram.com/dolodorsey" target="_blank" rel="noopener noreferrer">Instagram ↗</a></nav>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">The reintroduction · 2027</p>
        <h1>Allow me to <em>reintroduce myself.</em></h1>
        <p className="description">Entrepreneur. Author. Cultural operator. Calculated crazy. I’m entering a season of deliberate execution, bigger vision, and work that speaks for itself.</p>
        <div className="actions"><a className="button" href={campaignURL('/consult','strategy',searchParams)}>Work with me ↗</a><a className="button outline" href="#connect">Explore the work</a></div>
      </div>
      <div className="portrait"><img src="/dorsey/profile.webp" alt="Existing Dr. Dorsey founder editorial profile" /></div>
    </section>
    <section className="directory" id="connect"><p className="eyebrow">Connect with Dr. Dorsey</p><h2>Choose your next move.</h2>
      <div className="routes">{routes.map(r=><a className="route" href={campaignURL(r.href,r.title.toLowerCase().replace(/[^a-z]+/g,'_'),searchParams)} key={r.title}><h3>{r.title}</h3><p>{r.text}</p><strong>{r.action} ↗</strong></a>)}</div>
    </section>
    <footer><span>Dr. DoLo Dorsey</span><a href="/author/dr-dorsey">About the founder</a><a href="/privacy">Privacy</a><a href="/">Official website</a></footer>
  </main>;
}
