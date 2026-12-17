"use client";

import Link from "next/link";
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

const ALL = [...COMPANIES, ANY_COMPANY];
const findCompany = (key: string | null) => ALL.find((c) => c.key === key) || null;

type Done = { ref: string; company: Company; roles: string[]; path: Path; superhero: boolean };

export default function HiringHub({ initialPath = "work" }: { initialPath?: Path }) {
  const [path, setPath] = useState<Path>(initialPath);
  const [company, setCompany] = useState<Company | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [copied, setCopied] = useState(false);
  const rolesRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const ready = useRef(false);

  // Read ?company=&role=&path= so the team can send direct links.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const p = q.get("path");
    const nextPath: Path = p === "volunteer" || p === "work" ? p : initialPath;
    const c = findCompany(q.get("company"));
    setPath(nextPath);
    if (c && companyHas(c, nextPath)) {
      setCompany(c);
      const wanted = (q.get("role") || "").split(",").filter(Boolean);
      const valid = rolesFor(c, nextPath).map((r) => r.id);
      setRoles(wanted.filter((id) => valid.includes(id)));
    }
    ready.current = true;
  }, [initialPath]);

  // Keep the address bar in sync so any selection is a shareable link.
  useEffect(() => {
    if (!ready.current || done) return;
    const q = new URLSearchParams();
    if (path !== "work") q.set("path", path);
    if (company) q.set("company", company.key);
    if (roles.length) q.set("role", roles.join(","));
    const s = q.toString();
    history.replaceState(null, "", `${location.pathname}${s ? `?${s}` : ""}`);
  }, [path, company, roles, done]);

  // The site shell disables position: sticky, so pin the summary by hand.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const aside = asideRef.current;
      const pin = pinRef.current;
      if (!aside || !pin) return;
      const box = aside.getBoundingClientRect();
      const room = box.height - pin.offsetHeight;
      const shift = Math.max(0, Math.min(room, 24 - box.top));
      pin.style.transform = `translateY(${shift}px)`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [done]);

  const available = useMemo(() => (company ? rolesFor(company, path) : []), [company, path]);
  const visibleCompanies = useMemo(() => ALL.filter((c) => companyHas(c, path)), [path]);

  function choosePath(next: Path) {
    setPath(next);
    setRoles([]);
    if (company && !companyHas(company, next)) setCompany(null);
  }

  function chooseCompany(c: Company) {
    setCompany(c);
    setRoles([]);
    setError("");
    requestAnimationFrame(() => rolesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function toggleRole(id: string) {
    setRoles((current) => (current.includes(id) ? current.filter((r) => r !== id) : [...current, id]));
  }

  function goToForm() {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — nothing to do */
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!company) {
      setError("Pick a company first.");
      document.getElementById("companies")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (company.key !== "any" && roles.length === 0) {
      setError("Pick at least one role.");
      rolesRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const roleNames = available.filter((r) => roles.includes(r.id)).map((r) => r.name);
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
          form_data: {
            ...data,
            path,
            company: company.key,
            company_name: company.name,
            roles: roles,
            role_names: roleNames,
            request_type: path === "volunteer" ? "volunteer" : "hiring",
          },
        }),
      });
      const output = await response.json().catch(() => null);
      if (!response.ok || output?.success !== true || !output?.submission_ref) {
        setError(output?.error || `We couldn't confirm that went through. Call or text ${CONTACT_NAME} at ${PHONE_DISPLAY}.`);
        return;
      }
      setDone({ ref: output.submission_ref, company, roles: roleNames, path, superhero: roles.includes("superhero") });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(`Connection dropped and we couldn't confirm it. Call or text ${CONTACT_NAME} at ${PHONE_DISPLAY}.`);
    } finally {
      setLoading(false);
    }
  }

  if (done) return <Success done={done} />;

  const verb = path === "work" ? "work" : "volunteer";

  return (
    <main className={styles.page}>
      <TopBar />

      <header className={styles.hero}>
        <div className={styles.heroMain}>
        <p className={styles.eyebrow}>The Kollective · Careers + volunteers</p>
        <h1>
          {path === "work" ? "Work with us." : "Volunteer with us."}
          <span>{path === "work" ? " Build what's next." : " Show up for Atlanta."}</span>
        </h1>
        <p className={styles.lede}>
          One application for every Kollective company. Pick a company, pick how you want to help, and {CONTACT_NAME} will set up your call.
        </p>

        <div className={styles.toggle} role="tablist" aria-label="Work or volunteer">
          <button role="tab" aria-selected={path === "work"} className={path === "work" ? styles.on : ""} onClick={() => choosePath("work")}>
            I want to work
          </button>
          <button role="tab" aria-selected={path === "volunteer"} className={path === "volunteer" ? styles.on : ""} onClick={() => choosePath("volunteer")}>
            I want to volunteer
          </button>
        </div>

        <ol className={styles.steps}>
          <li><b>01</b><span>Apply here</span><small>About 2 minutes</small></li>
          <li><b>02</b><span>Sign up for S.O.S.</span><small>Get the app</small></li>
          <li><b>03</b><span>Call or text {CONTACT_NAME}</span><small>{PHONE_DISPLAY}</small></li>
        </ol>
        </div>

        <div className={styles.board} aria-label="Who's hiring now">
          <p className={styles.eyebrow}>{path === "work" ? "Who’s hiring now" : "Who needs volunteers"}</p>
          <ul>
            {COMPANIES.filter((c) => companyHas(c, path)).map((c) => {
              const list = rolesFor(c, path);
              return (
                <li key={c.key} style={{ ["--accent" as string]: c.accent }}>
                  <button type="button" onClick={() => chooseCompany(c)}>
                    <i aria-hidden="true" />
                    <span>
                      <strong>{c.short}</strong>
                      <small>{list.map((r) => r.name).join(" · ")}</small>
                    </span>
                    <em>{list.length}</em>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className={styles.boardNote}>Call center roles can be done remote.</p>
        </div>
      </header>

      <div className={styles.layout}>
        <div className={styles.flow}>
          <section id="companies" className={styles.block}>
            <BlockHead n="1" title="Choose a company" note={`See what each one has going on, then pick where you want to ${verb}.`} />
            <div className={styles.companies}>
              {visibleCompanies.map((c) => {
                const count = rolesFor(c, path).length;
                const selected = company?.key === c.key;
                return (
                  <article key={c.key} className={`${styles.company} ${selected ? styles.selected : ""} ${c.key === "any" ? styles.any : ""}`} style={{ ["--accent" as string]: c.accent }}>
                    <button type="button" className={styles.companyHit} onClick={() => chooseCompany(c)} aria-pressed={selected}>
                      <span className={styles.companyTop}>
                        <span className={styles.pill}>{c.key === "any" ? "Open" : path === "volunteer" ? "Volunteers needed" : c.status}</span>
                        {count > 0 ? <span className={styles.count}>{count} {count === 1 ? "role" : "roles"}</span> : null}
                      </span>
                      <strong>{c.short}</strong>
                      <em>{c.tagline}</em>
                      <span className={styles.happeningLabel}>{c.key === "any" ? "How it works" : "What's going on"}</span>
                      <ul>
                        {c.happening.map((line) => <li key={line}>{line}</li>)}
                      </ul>
                      <span className={styles.choose}>{selected ? "Selected ✓" : `Choose ${c.short}`}</span>
                    </button>
                    {c.links.length ? (
                      <div className={styles.links} aria-label={`${c.short} links`}>
                        {c.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>

          <section ref={rolesRef} className={`${styles.block} ${company ? "" : styles.locked}`}>
            <BlockHead n="2" title={company ? `Pick your roles at ${company.short}` : "Pick your roles"} note={company ? "Pick as many as fit you." : "Choose a company first."} />
            {company && company.key === "any" ? (
              <p className={styles.anyNote}>No problem. Tell us about yourself below and {CONTACT_NAME} will place you where you fit best.</p>
            ) : null}
            {company ? (
              <div className={styles.roles}>
                {available.map((r) => {
                  const on = roles.includes(r.id);
                  return (
                    <button type="button" key={r.id} className={`${styles.role} ${on ? styles.roleOn : ""}`} onClick={() => toggleRole(r.id)} aria-pressed={on} style={{ ["--accent" as string]: company.accent }}>
                      <span className={styles.check} aria-hidden="true">{on ? "✓" : "+"}</span>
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
            {company && (roles.length > 0 || company.key === "any") ? (
              <button type="button" className={styles.next} onClick={goToForm}>Continue to your info ↓</button>
            ) : null}
          </section>

          <section ref={formRef} className={`${styles.block} ${company ? "" : styles.locked}`}>
            <BlockHead n="3" title="Your info" note="So we can reach you. Takes about a minute." />
            <form className={styles.form} onSubmit={submit}>
              <label>Full name<input name="name" autoComplete="name" required minLength={2} /></label>
              <label>Phone<input name="phone" type="tel" autoComplete="tel" required /></label>
              <label className={styles.full}>Email<input name="email" type="email" autoComplete="email" required /></label>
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
              <label>Instagram (optional)<input name="instagram" placeholder="@yourhandle" /></label>
              <label className={styles.full}>Tell us about yourself<textarea name="about" rows={4} required placeholder="What you're good at, what you've done, why you want in." /></label>
              <label className={styles.full}>Resume or LinkedIn link (optional)<input name="resume_url" type="url" placeholder="https://" /></label>

              {error ? <p className={styles.error} role="alert">{error}</p> : null}
              <button className={styles.submit} disabled={loading || !company}>
                {loading ? "Sending…" : path === "work" ? "Send my application" : "Sign me up to volunteer"}
              </button>
              <p className={styles.fine}>After you send this, sign up for S.O.S. and call or text {CONTACT_NAME} at {PHONE_DISPLAY}.</p>
            </form>
          </section>
        </div>

        <aside ref={asideRef} className={styles.summaryCol} aria-label="Your application">
          <div ref={pinRef} className={styles.summary}>
          <p className={styles.eyebrow}>Your application</p>
          <dl>
            <div><dt>Type</dt><dd>{path === "work" ? "Work" : "Volunteer"}</dd></div>
            <div><dt>Company</dt><dd>{company ? company.short : <i>Not picked yet</i>}</dd></div>
            <div><dt>Roles</dt><dd>{company?.key === "any" ? "We'll place you" : roles.length ? available.filter((r) => roles.includes(r.id)).map((r) => r.name).join(", ") : <i>Not picked yet</i>}</dd></div>
          </dl>
          <button type="button" className={styles.ghost} onClick={copyLink}>{copied ? "Link copied" : "Copy link to this application"}</button>
          <div className={styles.callCard}>
            <span>Questions?</span>
            <strong>{CONTACT_NAME} · {PHONE_DISPLAY}</strong>
            <div>
              <a href={`tel:${PHONE_TEL}`}>Call</a>
              <a href={`sms:${PHONE_TEL}`}>Text</a>
            </div>
          </div>
          </div>
        </aside>
      </div>

      <div className={styles.mobileBar}>
        <span>{company ? `${company.short}${roles.length ? ` · ${roles.length} ${roles.length === 1 ? "role" : "roles"}` : ""}` : "Pick a company"}</span>
        <button type="button" onClick={company ? goToForm : () => document.getElementById("companies")?.scrollIntoView({ behavior: "smooth" })}>
          {company ? "Your info" : "Start"}
        </button>
      </div>
    </main>
  );
}

function TopBar() {
  return (
    <div className={styles.topbar}>
      <Link href="/app">← The Kollective</Link>
      <a href={`tel:${PHONE_TEL}`}>Call {CONTACT_NAME} · {PHONE_DISPLAY}</a>
    </div>
  );
}

function BlockHead({ n, title, note }: { n: string; title: string; note: string }) {
  return (
    <div className={styles.blockHead}>
      <b>{n}</b>
      <div>
        <h2>{title}</h2>
        <p>{note}</p>
      </div>
    </div>
  );
}

function Success({ done }: { done: Done }) {
  return (
    <main className={styles.page}>
      <TopBar />
      <section className={styles.success}>
        <p className={styles.eyebrow}>You’re on file · {done.ref}</p>
        <h1>{done.path === "work" ? "Application received." : "You're signed up."}<span> Two more steps.</span></h1>
        <p className={styles.lede}>
          {done.company.short}
          {done.roles.length ? ` · ${done.roles.join(", ")}` : ""}. Finish these two steps so {CONTACT_NAME} can get you going.
        </p>

        <ol className={styles.nextSteps}>
          <li>
            <b>02</b>
            <div>
              <h2>Sign up for S.O.S. and get the app</h2>
              <p>Everyone on the team uses S.O.S. Make your account and save the app to your phone.</p>
              <div className={styles.actions}>
                <a className={styles.primary} href={SOS_APP_URL} target="_blank" rel="noreferrer">Get the S.O.S. app</a>
                {done.superhero ? <a className={styles.secondary} href={SOS_HERO_URL} target="_blank" rel="noreferrer">Sign up as a Superhero</a> : null}
              </div>
            </div>
          </li>
          <li>
            <b>03</b>
            <div>
              <h2>Call or text {CONTACT_NAME} to set up your call</h2>
              <p>Tell {CONTACT_NAME} your name and that you just applied. Your reference is {done.ref}.</p>
              <div className={styles.actions}>
                <a className={styles.primary} href={`tel:${PHONE_TEL}`}>Call {PHONE_DISPLAY}</a>
                <a className={styles.secondary} href={`sms:${PHONE_TEL}`}>Text {CONTACT_NAME}</a>
              </div>
            </div>
          </li>
        </ol>

        <div className={styles.follow}>
          <p className={styles.eyebrow}>See what we have going on</p>
          <div>
            {COMPANIES.flatMap((c) => c.links.slice(0, 1).map((l) => (
              <a key={c.key} href={l.href} target="_blank" rel="noreferrer" style={{ ["--accent" as string]: c.accent }}>
                <strong>{c.short}</strong><span>{l.label} ↗</span>
              </a>
            )))}
          </div>
        </div>
      </section>
    </main>
  );
}
