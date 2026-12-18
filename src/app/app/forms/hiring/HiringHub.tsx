"use client";

import Image from "next/image";
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import styles from "./hiring.module.css";
import {
  ANY_COMPANY,
  COMPANIES,
  CONTACT_NAME,
  Company,
  PHONE_DISPLAY,
  PHONE_TEL,
  Path,
  SOS_APP_URL,
  SOS_HERO_URL,
  companyHas,
  rolesFor,
} from "./companies";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], display: "swap" });
const ALL = [...COMPANIES, ANY_COMPANY];
const findCompany = (key: string | null) => ALL.find((c) => c.key === key) || null;
const accent = (c: Company) => ({ ["--accent" as string]: c.accent });

type Done = { ref: string; company: Company; roles: string[]; path: Path; superhero: boolean };

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.arrow}>
      <path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12.5 4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tile({ company, size = 56 }: { company: Company; size?: number }) {
  if (company.tile) return <Image className={styles.tile} src={company.tile} alt="" width={size} height={size} />;
  return <span className={`${styles.tileText} ${serif.className}`} style={{ width: size, height: size }}>{company.wordmark || company.short.slice(0, 2)}</span>;
}

// Company animation: muted, looping, and only playing while it is on screen.
function LoopVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={styles.mediaVideo} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" />;
}

function CardMedia({ company, sizes, still = false }: { company: Company; sizes: string; still?: boolean }) {
  if (company.video && !still) {
    return <span className={styles.media}><LoopVideo src={company.video} poster={company.poster} /></span>;
  }
  if (company.poster && still) {
    return <span className={styles.media}><Image src={company.poster} alt="" fill sizes={sizes} className={styles.mediaImg} /></span>;
  }
  return (
    <span className={styles.media}>
      {company.image ? <Image src={company.image} alt="" fill sizes={sizes} className={styles.mediaImg} /> : null}
      {company.overlay ? <Image src={company.overlay} alt="" width={160} height={210} className={styles.mediaOverlay} /> : null}
      {company.wordmark ? <span className={`${styles.mediaWordmark} ${serif.className}`}>{company.wordmark}</span> : null}
    </span>
  );
}

function Header() {
  return (
    <header className={styles.header}>
      <Link href="/app/forms/hiring" className={styles.brand}>
        <Image src="/careers/kollective-emblem-sm.png" alt="" width={46} height={60} priority />
        <span><strong>THE KOLLECTIVE</strong><small>CAREERS</small></span>
      </Link>
      <div className={styles.headerLinks}>
        <a href="#companies">Opportunities</a>
        <a href="#how">How it works</a>
      </div>
      <a className={styles.callBtn} href={`tel:${PHONE_TEL}`}>
        Call {CONTACT_NAME}<span className={styles.hideSm}> · {PHONE_DISPLAY}</span>
      </a>
    </header>
  );
}

function Footer() {
  return (
    <footer className={styles.footer}>
      <Image src="/careers/kollective-emblem-sm.png" alt="" width={38} height={50} />
      <span>The Kollective Hospitality Group</span>
    </footer>
  );
}

export default function HiringHub({ initialPath = "work" }: { initialPath?: Path }) {
  const [path, setPath] = useState<Path>(initialPath);
  const [company, setCompany] = useState<Company | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [infoInView, setInfoInView] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [view, setView] = useState<"companies" | "all">("companies");
  const formRef = useRef<HTMLFormElement>(null);
  const infoRef = useRef<HTMLElement>(null);
  const startedAt = useRef<number>(Date.now());
  const ready = useRef(false);

  // ?company=&role=&path= so the team can send direct links.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const p = q.get("path");
    const nextPath: Path = p === "volunteer" || p === "work" ? p : initialPath;
    const c = findCompany(q.get("company"));
    setPath(nextPath);
    if (q.get("view") === "all") setView("all");
    if (c && companyHas(c, nextPath)) {
      setCompany(c);
      const wanted = (q.get("role") || "").split(",").filter(Boolean);
      const valid = rolesFor(c, nextPath).map((r) => r.id);
      setRoles(wanted.filter((id) => valid.includes(id)));
    }
    ready.current = true;
  }, [initialPath]);

  useEffect(() => {
    if (!ready.current || done) return;
    const q = new URLSearchParams();
    if (path !== "work") q.set("path", path);
    if (view === "all") q.set("view", "all");
    if (company) q.set("company", company.key);
    if (roles.length) q.set("role", roles.join(","));
    const s = q.toString();
    history.replaceState(null, "", `${location.pathname}${s ? `?${s}` : ""}`);
  }, [path, company, roles, done, view]);

  // Bottom bar appears once someone starts moving down the page.
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 240);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Bottom bar switches to "Send" once the form is on screen.
  useEffect(() => {
    const el = infoRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInfoInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [company, done]);

  const available = useMemo(() => (company ? rolesFor(company, path) : []), [company, path]);
  const visible = useMemo(() => COMPANIES.filter((c) => companyHas(c, path)), [path]);
  const jobCount = useMemo(() => visible.reduce((n, c) => n + rolesFor(c, path).length, 0), [visible, path]);
  const roleNames = available.filter((r) => roles.includes(r.id)).map((r) => r.name);
  const needsRoles = !!company && company.key !== "any" && roles.length === 0;

  const go = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));

  function choosePath(next: Path) {
    setPath(next);
    setRoles([]);
    if (company && !companyHas(company, next)) setCompany(null);
  }
  function chooseCompany(c: Company) {
    setCompany(c);
    setRoles([]);
    setError("");
    go("roles");
  }
  // From "View all jobs": picking a job picks its company too.
  function pickJob(c: Company, id: string) {
    setError("");
    if (company?.key !== c.key) { setCompany(c); setRoles([id]); return; }
    toggleRole(id);
  }
  function toggleRole(id: string) {
    setRoles((cur) => (cur.includes(id) ? cur.filter((r) => r !== id) : [...cur, id]));
  }

  let nextLabel = "Choose a company";
  let cta = "Choose a company";
  let ctaAction: () => void = () => { go("companies"); };
  if (company && needsRoles) { nextLabel = "Select a role"; cta = "Continue to roles"; ctaAction = () => go("roles"); }
  else if (company && !infoInView) { nextLabel = "Add your info"; cta = "Continue to your info"; ctaAction = () => go("info"); }
  else if (company) { nextLabel = "Send your application"; cta = loading ? "Sending…" : path === "work" ? "Send application" : "Sign me up"; ctaAction = () => formRef.current?.requestSubmit(); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!company) { setError("Choose a company first."); go("companies"); return; }
    if (needsRoles) { setError("Pick at least one role."); go("roles"); return; }
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setLoading(true);
    try {
      const response = await fetch("/api/forms/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          form_type: path === "volunteer" ? "volunteer" : "hiring_inquiry",
          full_name: data.name,
          email: data.email,
          phone: data.phone,
          source: "kollective-hiring",
          company_key: company.key,
          elapsed_ms: Date.now() - startedAt.current,
          form_data: { ...data, path, company: company.key, company_name: company.name, roles, role_names: roleNames, request_type: path === "volunteer" ? "volunteer" : "hiring" },
        }),
      });
      const output = await response.json().catch(() => null);
      if (!response.ok || output?.success !== true || !output?.submission_ref) {
        setError(output?.error || `We couldn’t confirm that went through. Call or text ${CONTACT_NAME} at ${PHONE_DISPLAY}.`);
        return;
      }
      setDone({ ref: output.submission_ref, company, roles: roleNames, path, superhero: roles.includes("superhero") });
      window.scrollTo({ top: 0 });
    } catch {
      setError(`Connection dropped and we couldn’t confirm it. Call or text ${CONTACT_NAME} at ${PHONE_DISPLAY}.`);
    } finally {
      setLoading(false);
    }
  }

  if (done) return <Success done={done} />;

  const work = path === "work";

  return (
    <main className={styles.page}>
      <Header />

      <section className={styles.hero}>
        <div className={styles.heroArt} aria-hidden="true" />
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Careers &amp; volunteering</p>
          <h1 className={serif.className}>
            {work ? "Make your next" : "Show up for"}
            <span>{work ? "move count." : "your city."}</span>
          </h1>
          <p className={styles.lede}>
            {work
              ? "One application connects you to opportunities across The Kollective. Find the company that fits you."
              : "Give your time to the companies and causes building Atlanta. Pick where you want to help."}
          </p>
          <div className={styles.toggle} role="tablist" aria-label="Work or volunteer">
            <button type="button" role="tab" aria-selected={work} className={work ? styles.on : ""} onClick={() => choosePath("work")}>I want to work</button>
            <button type="button" role="tab" aria-selected={!work} className={!work ? styles.on : ""} onClick={() => choosePath("volunteer")}>I want to volunteer</button>
          </div>
        </div>
      </section>

      <ol className={styles.steps} id="how">
        <li><b>01</b><div><strong>Apply here</strong><span>Choose a company and role · About 2 min</span></div></li>
        <li><b>02</b><div><strong>Sign up for S.O.S.</strong><span>Create your account and get the app</span></div></li>
        <li><b>03</b><div><strong>Contact {CONTACT_NAME}</strong><span>Call or text {PHONE_DISPLAY}</span></div></li>
      </ol>

      <section className={styles.section} id="companies">
        <div className={styles.sectionHead}>
          <div>
            <h2>{view === "all" ? "All jobs" : "Choose your company"}</h2>
            <p>{view === "all" ? "Every open role across The Kollective, by company. Tap the ones you want." : "Explore each brand and select where you want to start."}</p>
          </div>
          <div className={styles.viewSwitch} role="tablist" aria-label="How to browse">
            <button type="button" role="tab" aria-selected={view === "companies"} className={view === "companies" ? styles.on : ""} onClick={() => setView("companies")}>By company <span>{visible.length}</span></button>
            <button type="button" role="tab" aria-selected={view === "all"} className={view === "all" ? styles.on : ""} onClick={() => setView("all")}>View all jobs <span>{jobCount}</span></button>
          </div>
        </div>
        {view === "companies" ? (
          <div className={styles.cards}>
            {visible.map((c) => {
              const list = rolesFor(c, path);
              const on = company?.key === c.key;
              const shown = list.slice(0, 5).map((r) => r.name).join(" · ");
              return (
                <button type="button" key={c.key} className={`${styles.card} ${on ? styles.cardOn : ""}`} style={accent(c)} onClick={() => chooseCompany(c)} aria-pressed={on}>
                  <CardMedia company={c} sizes="(max-width: 700px) 80vw, (max-width: 1200px) 33vw, 20vw" />
                  <span className={styles.radio} aria-hidden="true">{on ? <Check /> : null}</span>
                  <span className={styles.cardBody}>
                    <i className={styles.bar} />
                    <small>{list.length} {list.length === 1 ? "role" : "roles"}</small>
                    <strong>{c.short}</strong>
                    <em>{c.descriptor}</em>
                    <span className={styles.cardRoles}>{shown}{list.length > 5 ? ` · +${list.length - 5} more` : ""}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className={styles.allJobs}>
            {visible.map((c) => {
              const list = rolesFor(c, path);
              const mine = company?.key === c.key;
              return (
                <div key={c.key} className={`${styles.jobGroup} ${list.length > 6 ? styles.jobGroupWide : ""} ${mine ? styles.jobGroupOn : ""}`} style={accent(c)}>
                  <div className={styles.jobGroupHead}>
                    <Tile company={c} size={44} />
                    <div>
                      <strong>{c.short}</strong>
                      <span>{c.descriptor} · {list.length} {list.length === 1 ? "role" : "roles"}</span>
                    </div>
                  </div>
                  <div className={styles.jobList}>
                    {list.map((r) => {
                      const on = mine && roles.includes(r.id);
                      return (
                        <button type="button" key={r.id} className={`${styles.job} ${on ? styles.jobOn : ""}`} onClick={() => pickJob(c, r.id)} aria-pressed={on}>
                          <span className={styles.roleCheck} aria-hidden="true">{on ? <Check /> : null}</span>
                          <span className={styles.jobText}>
                            <strong>{r.name}</strong>
                            <span>{r.detail}</span>
                          </span>
                          <span className={styles.jobWhere}>{r.where}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <button type="button" className={`${styles.anyLink} ${company?.key === "any" ? styles.anyOn : ""}`} onClick={() => chooseCompany(ANY_COMPANY)}>
          Not sure where you fit? Let {CONTACT_NAME} place you <Arrow />
        </button>
      </section>

      {company ? (
        <section className={styles.section} id="roles" style={accent(company)}>
          <div className={styles.rolesWrap}>
            <aside className={styles.feature}>
              <div className={styles.featureTop}>
                <Tile company={company} size={64} />
                <div>
                  <small className={styles.eyebrow}>What’s going on</small>
                  <h3>{company.key === "any" ? "Wherever you fit" : company.short}</h3>
                </div>
              </div>
              <ul>{company.happening.map((line) => <li key={line}>{line}</li>)}</ul>
              {company.links.length ? (
                <div className={styles.featureLinks}>
                  {company.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} <Arrow /></a>)}
                </div>
              ) : null}
            </aside>

            <div className={styles.rolesMain}>
              <div className={styles.sectionHead}>
                <div>
                  <h2>{company.key === "any" ? "We’ll place you" : "Pick your roles"}</h2>
                  <p>{company.key === "any" ? `Tell us about yourself below and ${CONTACT_NAME} will match you.` : "Choose as many as fit you."}</p>
                </div>
              </div>
              {company.key !== "any" ? (
                <div className={styles.roles}>
                  {available.map((r) => {
                    const on = roles.includes(r.id);
                    return (
                      <button type="button" key={r.id} className={`${styles.role} ${on ? styles.roleOn : ""}`} onClick={() => toggleRole(r.id)} aria-pressed={on}>
                        <span className={styles.roleCheck} aria-hidden="true">{on ? <Check /> : null}</span>
                        <span className={styles.roleText}>
                          <strong>{r.name}</strong>
                          <span>{r.detail}</span>
                        </span>
                        <span className={styles.where}>{r.where}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {company ? (
        <section className={styles.section} id="info" ref={infoRef}>
          <div className={styles.sectionHead}>
            <div>
              <h2>Your info</h2>
              <p>So {CONTACT_NAME} can reach you. Takes about a minute.</p>
            </div>
          </div>
          <form ref={formRef} className={styles.form} onSubmit={submit}>
            <label>Full name<input name="name" autoComplete="name" required minLength={2} /></label>
            <label>Phone<input name="phone" type="tel" autoComplete="tel" required /></label>
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>City and state<input name="city" autoComplete="address-level2" placeholder="Atlanta, GA" required /></label>
            <label>Where would you work from?
              <select name="work_from" required defaultValue="">
                <option value="" disabled>Choose one</option>
                <option>Atlanta area</option>
                <option>Remote (outside Atlanta)</option>
                <option>Either</option>
              </select>
            </label>
            <label>Days and times you’re free<input name="availability" placeholder="Weekdays after 3, weekends" required /></label>
            <label>Experience
              <select name="experience" defaultValue="">
                <option value="">Choose one</option>
                <option>New to this</option>
                <option>Under 1 year</option>
                <option>1 to 3 years</option>
                <option>3+ years</option>
              </select>
            </label>
            <label>How did you find us?
              <select name="heard_from" defaultValue="">
                <option value="">Choose one</option>
                <option>Pinky Cole’s post</option>
                <option>Instagram</option>
                <option>Text or call</option>
                <option>Email</option>
                <option>A friend</option>
                <option>Other</option>
              </select>
            </label>
            <label className={styles.full}>Tell us about yourself<textarea name="about" rows={4} required placeholder="What you’re good at, what you’ve done, why you want in." /></label>
            <label>Instagram (optional)<input name="instagram" placeholder="@yourhandle" /></label>
            <label>Resume or LinkedIn (optional)<input name="resume_url" type="url" placeholder="https://" /></label>
            {/* Left empty by people; bots fill it in. */}
            <label className={styles.trap} aria-hidden="true">Company website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
            {error ? <p className={styles.error} role="alert">{error}</p> : null}
            <button className={styles.submit} disabled={loading}>
              {loading ? "Sending…" : work ? "Send my application" : "Sign me up to volunteer"} <Arrow />
            </button>
          </form>
        </section>
      ) : null}

      <Footer />

      <div className={`${styles.dock} ${scrolled || company ? "" : styles.dockHidden}`} role="region" aria-label="Your application">
        <div className={styles.dockApp}>
          {company ? <Tile company={company} size={52} /> : <Image className={styles.tile} src="/careers/tile-kollective.jpg" alt="" width={52} height={52} />}
          <div>
            <small>Your application</small>
            <strong>{work ? "Work" : "Volunteer"} · {company ? company.short : "No company yet"}</strong>
          </div>
        </div>
        <div className={styles.dockNext}>
          <small>Next step</small>
          <strong>{nextLabel}</strong>
        </div>
        <span className={styles.dockNote}>Call center roles can be done remotely.</span>
        <button type="button" className={styles.dockCta} onClick={ctaAction} disabled={loading}>{cta} <Arrow /></button>
      </div>
    </main>
  );
}

function Success({ done }: { done: Done }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(done.ref); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* blocked */ }
  }
  const sos = COMPANIES.find((c) => c.key === "sos")!;
  return (
    <main className={`${styles.page} ${styles.donePage}`}>
      <Header />
      <section className={styles.doneHero}>
        <div className={styles.heroArt} aria-hidden="true" />
        <div className={styles.doneInner}>
          <p className={styles.doneBadge}><span><Check /></span>{done.path === "work" ? "Application received" : "You’re signed up"}</p>
          <h1 className={serif.className}>You’re on file.<span>Two more steps.</span></h1>

          <div className={styles.summary} style={accent(done.company)}>
            <div className={styles.summaryTop}>
              <Tile company={done.company} size={72} />
              <div>
                <strong>{done.company.key === "any" ? "Wherever I fit" : done.company.short}</strong>
                <span>{done.roles.length ? done.roles.join(", ") : done.path === "work" ? "Pops will place you" : "Volunteer"}</span>
              </div>
            </div>
            <div className={styles.summaryRef}>
              <div>
                <small>Application reference</small>
                <strong>{done.ref}</strong>
              </div>
              <button type="button" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
            </div>
            <p>Finish these steps so {CONTACT_NAME} can get you going.</p>
          </div>
        </div>
      </section>

      <div className={styles.doneBody}>
        <ol className={styles.stepper}>
          <li className={styles.stepDone}><span><Check /></span>Application</li>
          <li className={styles.stepNow}><span>2</span>S.O.S. signup</li>
          <li><span>3</span>Contact {CONTACT_NAME}</li>
        </ol>

        <h2 className={styles.doneTitle}>Complete your next steps</h2>

        <article className={styles.stepCard}>
          <div className={styles.stepMedia}>
            <CardMedia company={sos} sizes="(max-width: 800px) 100vw, 760px" />
            <span className={styles.stepPill}>STEP 02</span>
          </div>
          <div className={styles.stepBody}>
            <h3>Sign up for S.O.S. and get the app.</h3>
            <p>Everyone on the team uses S.O.S. Create your account and save the app to your phone.</p>
            <a className={styles.gold} href={SOS_APP_URL} target="_blank" rel="noreferrer">Get the S.O.S. app <Arrow /></a>
            {done.superhero ? <a className={styles.outline} href={SOS_HERO_URL} target="_blank" rel="noreferrer">Sign up as a Superhero <Arrow /></a> : null}
          </div>
        </article>

        <article className={styles.stepCard}>
          <div className={styles.stepBody}>
            <div className={styles.stepHead}>
              <small className={styles.eyebrow}>Step 03</small>
              <Image src="/careers/kollective-emblem-sm.png" alt="" width={56} height={73} />
            </div>
            <h3>Set up your call.</h3>
            <p>Tell {CONTACT_NAME} your name and that you just applied. Have your reference number ready.</p>
            <a className={styles.gold} href={`tel:${PHONE_TEL}`}>Call {PHONE_DISPLAY} <Arrow /></a>
            <a className={styles.outline} href={`sms:${PHONE_TEL}`}>Text {CONTACT_NAME} <Arrow /></a>
          </div>
        </article>

        <h2 className={styles.doneTitle}>Explore our companies<small>Get to know the brands behind The Kollective.</small></h2>
        <div className={styles.explore}>
          {COMPANIES.map((c) => {
            const href = c.links[0]?.href;
            const inner = (
              <>
                <span className={styles.exploreMedia}><CardMedia company={c} sizes="180px" still /></span>
                <span className={styles.exploreText}><strong>{c.short}</strong><span>{c.explore}</span></span>
                {href ? <Arrow /> : null}
              </>
            );
            return href
              ? <a key={c.key} href={href} target="_blank" rel="noreferrer" className={styles.exploreRow}>{inner}</a>
              : <div key={c.key} className={styles.exploreRow}>{inner}</div>;
          })}
        </div>
      </div>
      <Footer />
    </main>
  );
}
