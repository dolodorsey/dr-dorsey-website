import { NextResponse } from 'next/server';
import { COMPANIES } from '../../../app/forms/hiring/companies';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dzlmtvodpyhetvektfuo.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_ekvoOK6QQ05dUZuWgzQfUw_2RgbWPFR';

const ALLOWED_FORMS = new Set([
  'vendor','artist_painter','artist_music','influencer','sponsor','consultation',
  'onboarding','what_you_do','rsvp','ticket','intern','volunteer','hiring_inquiry',
  'inquiry','group_pricing','table_reservation','nda','book_club','bulk_orders',
  'speaking','media',
  'member_offers','ambassador_application','newsletter',
]);

const SMS_CONSENT_TEXT = 'I agree to receive recurring informational and marketing text messages from Kollective Hospitality Texas at the number provided. Message frequency varies. Message and data rates may apply. Reply STOP to opt out and HELP for help. Consent is not a condition of purchase.';

function cleanText(value, max = 500) {
  return String(value ?? '').trim().slice(0, max);
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const formType = cleanText(body.form_type, 80);
  const fullName = cleanText(body.full_name, 120);
  const email = cleanText(body.email, 254).toLowerCase();
  const phone = cleanText(body.phone, 40) || null;
  const formData = body.form_data && typeof body.form_data === 'object' && !Array.isArray(body.form_data) ? body.form_data : {};
  const source = cleanText(body.source, 80) || 'website';
  // The hiring + volunteer page files each application under the company it is for.
  const HIRING_COMPANIES = new Set(COMPANIES.map((company) => company.key));
  const companyKey = cleanText(body.company_key, 40);
  const brandKey =
    source === 'nfc-donation'
      ? (formData.donation_kind === 'shoes' ? 'sole_exchange' : ({dorsey:'dr_dorsey',kollective:'the_kollective','sole-exchange':'sole_exchange',sos:'the_kollective',atf:'the_kollective','good-times':'the_kollective'})[formData.source_card])
      : source === 'kollective-hiring'
      ? HIRING_COMPANIES.has(companyKey) ? companyKey : 'the_kollective'
      : source === 'kollective-app'
        ? 'the_kollective'
        : source === 'inner-circle'
          ? 'inner_circle'
          : 'dr_dorsey';

  // NFC donation inquiries reuse the existing receipt flow; no payment is collected.
  if (source === 'nfc-donation') {
    const kinds = new Set(['shoes','items','money','time']);
    const cards = new Set(['dorsey','kollective','sole-exchange','sos','atf','good-times']);
    if (formType !== 'inquiry' || !kinds.has(formData.donation_kind) || !cards.has(formData.source_card) || !brandKey || cleanText(formData.message,3000).length < 2) {
      return NextResponse.json({ error: 'Choose a donation type and provide donation details.' }, { status: 400 });
    }
    formData.message = cleanText(formData.message,3000);
    formData.subject = 'Donation inquiry — ' + ({shoes:'Shoes / sneakers',items:'Other items',money:'Money pledge',time:'Time / services'})[formData.donation_kind];
    formData.donation_payment = false;
    delete formData.sms_consent;
    delete formData.request_type;
    delete formData.email_marketing_consent;
  }

  // Hiring page bot trap: a hidden field people never see, plus a minimum fill time.
  // Bots get a normal-looking answer and nothing is saved or emailed.
  if (source === 'kollective-hiring') {
    const elapsed = Number(body.elapsed_ms);
    if (cleanText(formData.company_website, 200) || (Number.isFinite(elapsed) && elapsed < 3000)) {
      const fakeRef = `KHG-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      return NextResponse.json({ success: true, submission_ref: fakeRef }, { status: 201 });
    }
    delete formData.company_website;
  }

  if (!ALLOWED_FORMS.has(formType)) {
    return NextResponse.json({ error: 'Unsupported form type.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 });
  }
  if (fullName.length < 2) {
    return NextResponse.json({ error: 'A valid name is required.' }, { status: 400 });
  }

  const isSmsOptIn = formData.request_type === 'sms_opt_in';
  const isNewsletterOptIn = formType === 'newsletter';
  const phoneDigits = phone?.replace(/\D/g, '') || '';
  if (isNewsletterOptIn && formData.email_marketing_consent !== true) {
    return NextResponse.json({ error: 'Email marketing consent is required to join the newsletter.' }, { status: 400 });
  }

  if (isSmsOptIn && (source !== 'kollective-app' || formData.sms_consent !== true || phoneDigits.length < 7 || phoneDigits.length > 15)) {
    return NextResponse.json({ error: 'Valid SMS consent and a mobile number are required.' }, { status: 400 });
  }

  const NEWSLETTER_CONSENT_TEXT = 'I want to receive Dr. Dorsey founder notes and occasional marketing emails. I can unsubscribe at any time.';

  const storedFormData = isSmsOptIn
    ? {
        ...formData,
        sms_consent: true,
        sms_consent_text: SMS_CONSENT_TEXT,
        consent_timestamp: new Date().toISOString(),
        consent_capture: 'server_validated',
      }
    : isNewsletterOptIn
      ? {
          ...formData,
          email_marketing_consent: true,
          email_marketing_consent_text: NEWSLETTER_CONSENT_TEXT,
          consent_timestamp: new Date().toISOString(),
          consent_capture: 'server_validated',
        }
      : formData;

  // Keep an auditable receipt in the same database row. No SELECT grant is
  // required for public submissions, and we must not pretend a return=minimal
  // response contains an inserted row ID.
  const submissionRef = `KHG-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  let response;
  try {
    response = await fetch(`${SUPABASE_URL}/rest/v1/form_submissions`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      form_type: formType,
      email,
      brand_key: brandKey,
      full_name: fullName,
      phone,
      form_data: { ...storedFormData, submission_ref: submissionRef },
      source,
      user_agent: cleanText(request.headers.get('user-agent'), 500) || null,
      referer: cleanText(request.headers.get('referer'), 500) || null,
      workflow_status: 'pending',
      submitted_at: new Date().toISOString(),
    }),
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    console.error('Kollective form persistence request failed', error);
    return NextResponse.json(
      { error: 'Unable to confirm the submission. Please contact our team and mention that this form did not return a receipt.' },
      { status: 503 },
    );
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    console.error('Dr. Dorsey form insert failed', response.status, payload);
    return NextResponse.json({ error: 'Your submission could not be saved.' }, { status: 502 });
  }

  return NextResponse.json({ success: true, submission_ref: submissionRef }, { status: 201 });
}
