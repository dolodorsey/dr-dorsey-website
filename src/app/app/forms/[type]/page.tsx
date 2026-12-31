"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import styles from "../../table-deposit/table-deposit.module.css";

const FORM_CONFIG = {
  rsvp: { title: "Join the VIP list.", formType: "rsvp", kind: "event" },
  ticket: { title: "Request event tickets.", formType: "ticket", kind: "event" },
  "reserve-table": { title: "Reserve your table.", formType: "table_reservation", kind: "event" },
  "vip-section": { title: "Reserve a VIP section.", formType: "table_reservation", kind: "table" },
  table: { title: "Reserve a VIP section.", formType: "table_reservation", kind: "table" },
  birthday: { title: "Reserve a birthday VIP section.", formType: "table_reservation", kind: "table" },
  vendor: { title: "Apply as a vendor.", formType: "vendor", kind: "vendor" },
  hiring: { title: "Join the Kollective team.", formType: "hiring_inquiry", kind: "hiring" },
  volunteer: { title: "Volunteer with the Kollective.", formType: "volunteer", kind: "volunteer" },
  partnership: { title: "Build a partnership.", formType: "sponsor", kind: "partnership" },
  "member-offers": { title: "Get discounts, coupons + a monthly free member item.", formType: "member_offers", kind: "membership" },
  ambassador: { title: "Become a Kollective ambassador.", formType: "ambassador_application", kind: "ambassador" },
  inquiry: { title: "Tell us what you need.", formType: "inquiry", kind: "inquiry" },
} as const;

type FormKey = keyof typeof FORM_CONFIG;
type QueryState = { event: string; venue: string; date: string; package: string; company: string; guestCount: string };

export default function AppForm({ params }: { params: { type: string } }) {
  const type = params.type as FormKey;
  const config = FORM_CONFIG[type];
  const [query, setQuery] = useState<QueryState>({ event: "", venue: "", date: "", package: "", company: "", guestCount: "" });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const search = new URLSearchParams(location.search);
    setQuery({
      event: search.get("event") || "",
      venue: search.get("venue") || "",
      date: search.get("date") || "",
      package: search.get("package") || "",
      company: search.get("company") || search.get("brand") || "",
      guestCount: search.get("guest_count") || "",
    });
  }, []);

  if (!config) return null;

  const eventRequest = ["event", "table", "vendor"].includes(config.kind);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const table = config.kind === "table";

    if (table && !data.package && !data.total) {
      setStatus("Choose a table package or enter the confirmed table total.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(table ? "/api/customer/table-deposit" : "/api/forms/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          table
            ? data
            : {
                form_type: config.formType,
                full_name: String(data.name || ""),
                email: String(data.email || ""),
                phone: String(data.phone || ""),
                form_data: data,
                source: "kollective-app",
              },
        ),
      });
      const output = await response.json().catch(() => null);

      if (!response.ok) {
        setStatus(output?.error || "We could not confirm your submission. Please contact our team.");
        return;
      }
      if (table) {
        if (typeof output?.url === "string" && output.url.length > 0) {
          location.assign(output.url);
        } else {
          setStatus("We could not start the secure deposit. Please contact our team.");
        }
        return;
      }
      if (output?.success !== true || !output?.submission_ref) {
        setStatus("Submission was not confirmed. Please contact our team before resubmitting.");
        return;
      }
      setStatus(`Received — reference ${output.submission_ref}. The Kollective team will follow up.`);
    } catch {
      setStatus("Connection interrupted. Submission was not confirmed. Please contact our team before resubmitting.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={`${styles.page} ${styles.requestPage}`}>
      <section className={styles.card}>
        <Link href="/app">← Back to Kollective</Link>
        <div className={styles.formVisual} aria-hidden="true">
          <Image src="/kollective-app-icon.svg" width={68} height={68} alt="" priority />
          <span><small>The Kollective</small><strong>Book. Buy. Belong.</strong></span>
        </div>
        <p>{query.event || query.venue || query.company || "The Kollective"}</p>
        <h1>{config.title}</h1>
        <span>Fill in every field you can. It helps the team confirm you faster.</span>
        {type === "partnership" ? (
          <p style={{ marginTop: 14, marginBottom: 14, lineHeight: 1.6 }}>
            Seeking a modeling or creative casting opportunity with STUSH?{" "}
            <a href="https://apply.stushusa.com/model" style={{ textDecoration: "underline", fontWeight: 700 }}>
              Use the STUSH Model Application ↗
            </a>
          </p>
        ) : null}

        <form key={`${query.event}-${query.venue}-${query.date}-${query.company}-${query.guestCount}`} onSubmit={submit}>
          <input type="hidden" name="request_type" value={type} />
          <input type="hidden" name="selected_venue" value={query.venue} />
          <input type="hidden" name="selected_company" value={query.company} />

          <label>Full name<input name="name" autoComplete="name" required /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" required /></label>

          {eventRequest ? <label>Instagram handle<input name="instagram" required={config.kind === "table"} placeholder="@yourhandle" /></label> : null}

          {eventRequest ? (
            <>
              <label className={styles.full}>Event or company<input name="event" defaultValue={query.event || query.venue || query.company} required /></label>
              <label>Venue<input name="venue" defaultValue={query.venue} /></label>
              <label>Requested date<input name="date" type="date" defaultValue={query.date} required /></label>
              <label>Arrival time<input name="arrival_time" type="time" /></label>
              <label>Number of guests<input name="guest_count" type="number" min="1" max="1000" defaultValue={query.guestCount} required /></label>
            </>
          ) : null}

          {type === "ticket" ? (
            <>
              <label>Ticket quantity<input name="ticket_quantity" type="number" min="1" max="100" required /></label>
              <label>Admission type<select name="admission_type" required><option value="">Choose one</option><option>General admission</option><option>VIP</option><option>Group tickets</option><option>Need guidance</option></select></label>
            </>
          ) : null}

          {config.kind === "table" ? (
            <>
              <label>VIP occasion<select name="occasion" required><option value="">Choose one</option><option>VIP section purchase</option><option>Birthday celebration</option><option>Group celebration</option><option>Other</option></select></label>
              <label>Celebration name<input name="celebration_name" placeholder="Name on the section" /></label>
              <label className={styles.full}>Table package<select name="package" value={query.package} onChange={(event) => setQuery({ ...query, package: event.target.value })}><option value="">Choose a package or use confirmed total</option>{[575, 800, 1250, 1500, 1600, 1800, 2500].map((value) => <option key={`opium-${value}`} value={`opium-${value}`}>Opium · ${value.toLocaleString()}</option>)}{[1000, 1250, 1500, 1800, 2100].map((value) => <option key={`revel-${value}`} value={`revel-${value}`}>Revel · ${value.toLocaleString()}</option>)}</select></label>
              <label>Confirmed table total<input name="total" type="number" min="100" max="10000" step="1" placeholder="Enter confirmed total" /></label>
              <label>Host or promoter<input name="reference" /></label>
            </>
          ) : null}

          {type === "birthday" ? (
            <>
              <label>Birthday person<input name="birthday_person" required /></label>
              <label>Actual birthday<input name="birthday_date" type="date" required /></label>
            </>
          ) : null}

          {config.kind === "vendor" ? (
            <>
              <label>Business name<input name="business_name" required /></label>
              <label>Vendor category<select name="vendor_category" required><option value="">Choose one</option><option>Food + beverage</option><option>Retail</option><option>Beauty + wellness</option><option>Art + culture</option><option>Event services</option><option>Other</option></select></label>
              <label className={styles.full}>Website or social link<input name="website" type="url" placeholder="https://" /></label>
            </>
          ) : null}

          {config.kind === "hiring" ? (
            <>
              <label>Role or department<input name="role_interest" required /></label>
              <label>Availability<select name="availability" required><option value="">Choose one</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Event-based</option></select></label>
              <label className={styles.full}>Résumé or portfolio link<input name="resume_url" type="url" placeholder="https://" /></label>
            </>
          ) : null}

          {config.kind === "volunteer" ? (
            <>
              <label>Area of interest<input name="volunteer_interest" required /></label>
              <label>Availability<input name="availability" required placeholder="Days, evenings, or event dates" /></label>
            </>
          ) : null}

          {config.kind === "partnership" ? (
            <>
              <label>Organization<input name="organization" required /></label>
              <label>Partnership type<select name="partnership_type" required><option value="">Choose one</option><option>Sponsorship</option><option>Brand activation</option><option>Collaboration</option><option>Community partnership</option><option>Venue partnership</option><option>Other</option></select></label>
              <label className={styles.full}>Website<input name="website" type="url" placeholder="https://" /></label>
            </>
          ) : null}

          {config.kind === "membership" ? (
            <>
              <label>Home city<input name="city" required placeholder="Atlanta" /></label>
              <label>Birthday month<select name="birthday_month" required><option value="">Choose one</option>{["January","February","March","April","May","June","July","August","September","October","November","December"].map((month) => <option key={month}>{month}</option>)}</select></label>
              <label className={styles.full}>What perks do you want?<select name="perk_interest" required><option value="">Choose one</option><option>Restaurant + nightlife discounts</option><option>Event tickets + upgrades</option><option>Products + monthly free items</option><option>All Kollective member perks</option></select></label>
              <label className={styles.full}>Favorite Kollective company or experience<input name="favorite_company" defaultValue={query.company} /></label>
            </>
          ) : null}

          {config.kind === "ambassador" ? (
            <>
              <label>Home city<input name="city" required /></label>
              <label>Instagram or TikTok<input name="social_handle" required placeholder="@yourhandle" /></label>
              <label>Audience size<input name="audience_size" type="number" min="0" /></label>
              <label>Primary platform<select name="primary_platform" required><option value="">Choose one</option><option>Instagram</option><option>TikTok</option><option>YouTube</option><option>Community / campus</option><option>Events / nightlife</option><option>Other</option></select></label>
              <label className={styles.full}>Companies or experiences you want to represent<input name="company_interest" defaultValue={query.company} required /></label>
              <label className={styles.full}>Why would you be a strong Kollective ambassador?<textarea name="ambassador_pitch" rows={4} required /></label>
            </>
          ) : null}

          {query.company && !eventRequest && config.kind !== "membership" && config.kind !== "ambassador" ? <label className={styles.full}>Company / brand<input name="company" defaultValue={query.company} required /></label> : null}
          {config.kind === "inquiry" ? <label className={styles.full}>What do you need?<input name="topic" required /></label> : null}

          <label className={styles.full}>{config.kind === "membership" || config.kind === "ambassador" ? "Anything else?" : "Details and special requests"}<textarea name="notes" rows={5} required={config.kind !== "membership" && config.kind !== "ambassador"} /></label>
          {status ? <div role="status" aria-live="polite" className={status.startsWith("Received") ? undefined : styles.error} style={status.startsWith("Received") ? { color: "#7fd8a6", padding: "12px 0", fontWeight: 600 } : undefined}>{status}</div> : null}
          <button disabled={loading}>{loading ? "Sending…" : config.kind === "table" ? "Continue to secure deposit" : type === "rsvp" ? "Join the list" : "Send request"}</button>
        </form>
      </section>
    </main>
  );
}
