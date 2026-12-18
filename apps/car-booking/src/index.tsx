import { Hono } from 'hono';

type Bindings = {
  DB: D1Database;
  APP_NAME?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
};

type AppEnv = { Bindings: Bindings };
const app = new Hono<AppEnv>();

type BookingInput = {
  requestId: string;
  tripType: 'one_way' | 'round_trip';
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  returnTime?: string;
  passengers: number;
  vehicleType?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
  website?: string;
  turnstileToken?: string;
};

const htmlEscapes: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => htmlEscapes[char] ?? char);

const isDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};

const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

function validateBooking(body: unknown): { value?: BookingInput; error?: string } {
  if (!body || typeof body !== 'object') return { error: 'Please submit valid booking details.' };
  const data = body as Record<string, unknown>;
  const value: BookingInput = {
    requestId: String(data.requestId ?? ''),
    tripType: data.tripType as BookingInput['tripType'],
    pickupLocation: clean(data.pickupLocation, 180),
    dropoffLocation: clean(data.dropoffLocation, 180),
    pickupDate: clean(data.pickupDate, 10),
    pickupTime: clean(data.pickupTime, 5),
    returnDate: clean(data.returnDate, 10),
    returnTime: clean(data.returnTime, 5),
    passengers: Number(data.passengers),
    vehicleType: clean(data.vehicleType, 80),
    customerName: clean(data.customerName, 120),
    customerEmail: clean(data.customerEmail, 254).toLowerCase(),
    customerPhone: clean(data.customerPhone, 24),
    notes: clean(data.notes, 1000),
    website: clean(data.website, 200),
    turnstileToken: clean(data.turnstileToken, 2048),
  };

  if (!/^[0-9a-f-]{36}$/i.test(value.requestId)) return { error: 'Please refresh the page and try again.' };
  if (!['one_way', 'round_trip'].includes(value.tripType)) return { error: 'Choose a valid trip type.' };
  if (value.pickupLocation.length < 2 || value.dropoffLocation.length < 2) return { error: 'Enter both pickup and drop-off locations.' };
  if (value.pickupLocation.toLowerCase() === value.dropoffLocation.toLowerCase()) return { error: 'Pickup and drop-off locations must be different.' };
  if (!isDate(value.pickupDate) || !isTime(value.pickupTime)) return { error: 'Enter a valid pickup date and time.' };
  if (value.tripType === 'round_trip') {
    if (!value.returnDate || !value.returnTime || !isDate(value.returnDate) || !isTime(value.returnTime)) {
      return { error: 'Enter a valid return date and time.' };
    }
    if (`${value.returnDate}T${value.returnTime}` < `${value.pickupDate}T${value.pickupTime}`) {
      return { error: 'Return date and time must be after pickup.' };
    }
  } else {
    value.returnDate = undefined;
    value.returnTime = undefined;
  }
  if (!Number.isInteger(value.passengers) || value.passengers < 1 || value.passengers > 12) return { error: 'Passenger count must be between 1 and 12.' };
  if (value.customerName.length < 2) return { error: 'Enter your name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.customerEmail)) return { error: 'Enter a valid email address.' };
  if (!/^[+\d][\d\s().-]{6,22}$/.test(value.customerPhone)) return { error: 'Enter a valid phone number.' };
  return { value };
}

app.get('/health', (c) => c.json({ status: 'ok', service: 'allseasonsz-car-booking' }));

app.get('/', (c) => {
  const appName = c.env.APP_NAME || 'All Seasons Z';
  const siteKey = c.env.TURNSTILE_SITE_KEY;
  return c.html(
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Request a car rental with All Seasons Z. Share your journey details and our team will get back to you." />
        <meta name="theme-color" content="#102a24" />
        <title>Book a Car | {appName}</title>
        <style>{styles}</style>
        {siteKey ? <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script> : null}
      </head>
      <body>
        <header class="topbar">
          <a class="brand" href="/" aria-label="All Seasons Z home"><span class="brand-mark">A</span><span>ALL SEASONS Z<small>TRAVEL, YOUR WAY</small></span></a>
          <span class="secure-note"><span class="secure-dot"></span> Secure booking request</span>
        </header>
        <main>
          <section class="hero">
            <div class="hero-copy">
              <p class="eyebrow">YOUR JOURNEY STARTS HERE</p>
              <h1>Where would you<br/><em>like to go?</em></h1>
              <p class="hero-description">Tell us a little about your trip. Our team will review your request and get in touch with you to confirm the details.</p>
              <div class="trust-row"><span>✓ Personal assistance</span><span>✓ Flexible travel plans</span></div>
            </div>
            <div class="form-card">
              <div class="form-heading"><div><p class="eyebrow">CAR RENTAL ENQUIRY</p><h2>Plan your ride</h2></div><span class="step-pill">01 <i>/ 01</i></span></div>
              <div id="form-alert" class="alert" role="status" aria-live="polite" hidden></div>
              <form id="booking-form">
                <input type="hidden" name="requestId" id="requestId" />
                <div class="field-grid">
                  <label class="field full"><span>Trip type</span><select name="tripType" id="tripType"><option value="one_way">One way</option><option value="round_trip">Round trip</option></select></label>
                  <label class="field"><span>Pickup location</span><input name="pickupLocation" required maxlength="180" placeholder="City, airport or address" autocomplete="street-address"/></label>
                  <label class="field"><span>Drop-off location</span><input name="dropoffLocation" required maxlength="180" placeholder="Where are you going?"/></label>
                  <label class="field"><span>Pickup date</span><input type="date" name="pickupDate" id="pickupDate" required/></label>
                  <label class="field"><span>Pickup time</span><input type="time" name="pickupTime" required/></label>
                  <div class="field conditional" id="returnDateField" hidden><label><span>Return date</span><input type="date" name="returnDate" id="returnDate"/></label></div>
                  <div class="field conditional" id="returnTimeField" hidden><label><span>Return time</span><input type="time" name="returnTime" id="returnTime"/></label></div>
                  <label class="field"><span>Passengers</span><select name="passengers"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8</option><option>9</option><option>10</option><option>11</option><option>12</option></select></label>
                  <label class="field"><span>Preferred vehicle <small>Optional</small></span><select name="vehicleType"><option value="">No preference</option><option>Hatchback</option><option>Sedan</option><option>SUV</option><option>Luxury</option><option>Tempo Traveller</option></select></label>
                  <label class="field full"><span>Your name</span><input name="customerName" required maxlength="120" autocomplete="name" placeholder="Full name"/></label>
                  <label class="field"><span>Email address</span><input type="email" name="customerEmail" required maxlength="254" autocomplete="email" placeholder="you@example.com"/></label>
                  <label class="field"><span>Phone number</span><input type="tel" name="customerPhone" required maxlength="24" autocomplete="tel" placeholder="+91 98765 43210"/></label>
                  <label class="field full"><span>Anything else? <small>Optional</small></span><textarea name="notes" rows="3" maxlength="1000" placeholder="Luggage, stops, child seats or other requests"></textarea></label>
                </div>
                <div class="honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"/></label></div>
                {siteKey ? <div class="turnstile-wrap"><div class="cf-turnstile" data-sitekey={siteKey} data-theme="light"></div></div> : null}
                <button class="submit-button" type="submit" id="submit-button"><span>Send booking request</span><b>↗</b></button>
                <p class="form-footnote">This is a booking enquiry, not a confirmed reservation. Our team will contact you to confirm availability and pricing.</p>
              </form>
            </div>
          </section>
          <section class="bottom-strip"><div><span class="strip-icon">✳</span><span><b>Made around your journey</b><small>Share your plans and we'll help with the rest.</small></span></div><span class="strip-right">ALL SEASONS Z <i>•</i> CAR RENTALS</span></section>
        </main>
        <script>{clientScript}</script>
      </body>
    </html>
  );
});

app.post('/api/bookings', async (c) => {
  const origin = c.req.header('Origin');
  if (origin && origin !== new URL(c.req.url).origin) {
    return c.json({ error: 'Request origin could not be verified.' }, 403);
  }

  let body: unknown;
  try { body = await c.req.json(); } catch { return c.json({ error: 'Please submit valid booking details.' }, 400); }

  const { value, error } = validateBooking(body);
  if (error || !value) return c.json({ error }, 422);

  // Honeypot: silently accept automated submissions without storing them.
  if (value.website) return c.json({ ok: true, reference: 'received' });

  if (c.env.TURNSTILE_SECRET_KEY) {
    if (!value.turnstileToken) return c.json({ error: 'Please complete the security check.' }, 400);
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: c.env.TURNSTILE_SECRET_KEY,
        response: value.turnstileToken,
        remoteip: c.req.header('CF-Connecting-IP') || '',
      }),
    });
    const result = await verification.json<{ success: boolean }>();
    if (!result.success) return c.json({ error: 'Security verification failed. Please try again.' }, 400);
  }

  const existing = await c.env.DB.prepare(
    'SELECT booking_reference FROM bookings WHERE request_id = ?1'
  ).bind(value.requestId).first<{ booking_reference: string }>();
  if (existing) return c.json({ ok: true, reference: existing.booking_reference });

  const id = crypto.randomUUID();
  const reference = `ASZ-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const now = new Date().toISOString();

  try {
    await c.env.DB.prepare(`
      INSERT INTO bookings (
        id, booking_reference, request_id, trip_type, pickup_location, dropoff_location,
        pickup_date, pickup_time, return_date, return_time, passengers, vehicle_type,
        customer_name, customer_email, customer_phone, notes, created_at, updated_at
      ) VALUES (
        ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?17
      )
    `).bind(
      id, reference, value.requestId, value.tripType, value.pickupLocation, value.dropoffLocation,
      value.pickupDate, value.pickupTime, value.returnDate || null, value.returnTime || null,
      value.passengers, value.vehicleType || null, value.customerName, value.customerEmail,
      value.customerPhone, value.notes || null, now,
    ).run();
  } catch (err) {
    console.error('Booking insert failed', err);
    return c.json({ error: 'We could not save your request just now. Please try again.' }, 500);
  }

  return c.json({ ok: true, reference }, 201);
});

app.get('/booking/:reference', async (c) => {
  const reference = c.req.param('reference').toUpperCase();
  const booking = await c.env.DB.prepare(
    'SELECT booking_reference, status, created_at FROM bookings WHERE booking_reference = ?1'
  ).bind(reference).first<{ booking_reference: string; status: string; created_at: string }>();

  if (!booking) return c.html(pageMessage('We could not find that booking reference.', 'Please check the reference in your confirmation message.'), 404);
  return c.html(pageMessage('Your request is with us.', `Your reference is ${escapeHtml(booking.booking_reference)}. Our team will contact you to confirm availability and pricing.`));
});

function pageMessage(title: string, message: string) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Booking request | All Seasons Z</title><style>${styles}</style><body><main class="message-page"><a class="brand" href="/"><span class="brand-mark">A</span><span>ALL SEASONS Z<small>TRAVEL, YOUR WAY</small></span></a><div class="message-card"><span class="success-mark">✓</span><p class="eyebrow">BOOKING ENQUIRY</p><h1>${escapeHtml(title)}</h1><p>${message}</p><a class="submit-button link-button" href="/">Back to booking <b>↗</b></a></div></main></body></html>`;
}

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap');
:root{font-family:'DM Sans',sans-serif;color:#172c26;background:#f4f5f0;font-synthesis:none;text-rendering:optimizeLegibility}*{box-sizing:border-box}body{margin:0}.topbar{height:82px;padding:0 max(6vw,24px);display:flex;align-items:center;justify-content:space-between;background:#fff;border-bottom:1px solid #e9ece5}.brand{display:flex;align-items:center;gap:11px;text-decoration:none;color:#17352c;font-size:12px;font-weight:700;letter-spacing:1.7px}.brand small{display:block;font-size:8px;letter-spacing:2.3px;color:#87938a;margin-top:4px}.brand-mark{display:grid;place-items:center;width:38px;height:38px;background:#d5e3d7;color:#1c4839;border-radius:50%;font-family:Georgia,serif;font-size:25px;font-weight:400}.secure-note{font-size:12px;color:#66766d}.secure-dot{display:inline-block;width:7px;height:7px;background:#6f9a79;border-radius:50%;margin-right:8px}main{max-width:1180px;margin:0 auto;padding:68px 28px 30px}.hero{display:grid;grid-template-columns:.85fr 1.15fr;gap:70px;align-items:start}.hero-copy{padding:70px 0 0}.eyebrow{font-size:10px;letter-spacing:2.3px;font-weight:700;color:#77917e;margin:0 0 18px}.hero h1{font-size:clamp(42px,5.5vw,66px);line-height:1.07;letter-spacing:-2.7px;margin:0;color:#19372d;font-weight:600}.hero h1 em{font-family:'Playfair Display',serif;font-weight:500;color:#79927b}.hero-description{font-size:15px;line-height:1.8;color:#78837b;max-width:390px;margin:25px 0}.trust-row{display:flex;gap:18px;flex-wrap:wrap;color:#62756a;font-size:11px}.form-card{background:#fff;border:1px solid #e8ebe4;border-radius:10px;padding:34px 36px;box-shadow:0 18px 55px #263d2b0b}.form-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:26px}.form-heading .eyebrow{margin-bottom:8px}.form-heading h2{font-size:25px;letter-spacing:-.7px;margin:0;color:#203c31}.step-pill{font-size:12px;font-weight:700;background:#edf3ed;color:#365d47;padding:9px 12px;border-radius:30px}.step-pill i{font-style:normal;color:#9ba99e;font-weight:400}.field-grid{display:grid;grid-template-columns:1fr 1fr;gap:17px 14px}.field{display:flex;flex-direction:column;gap:8px;min-width:0}.field.full{grid-column:1/-1}.field span,.field label span{font-size:11px;font-weight:600;color:#52645a}.field small{font-size:10px;color:#9ba79d;font-weight:400;margin-left:4px}.field input,.field select,.field textarea{width:100%;border:1px solid #e2e8e0;border-radius:5px;background:#fcfdfb;padding:12px 12px;color:#243b30;font:12px 'DM Sans',sans-serif;outline:none;min-height:43px}.field textarea{resize:vertical}.field input:focus,.field select:focus,.field textarea:focus{border-color:#78957d;box-shadow:0 0 0 3px #78957d19}.field input::placeholder,.field textarea::placeholder{color:#aab4ac}.conditional[hidden]{display:none}.turnstile-wrap{margin-top:16px}.submit-button{width:100%;margin-top:22px;display:flex;align-items:center;justify-content:space-between;border:0;border-radius:5px;background:#244b3b;color:white;padding:16px 18px;font:600 12px 'DM Sans',sans-serif;cursor:pointer;transition:background .2s}.submit-button:hover{background:#173b2c}.submit-button:disabled{opacity:.65;cursor:wait}.submit-button b{font-size:18px;font-weight:400}.form-footnote{font-size:10px;line-height:1.6;color:#98a39a;margin:13px 0 0}.alert{padding:12px 14px;margin:-8px 0 20px;border-radius:5px;background:#fff0ed;color:#a34837;font-size:12px}.alert.success{background:#edf5ed;color:#365d47}.honeypot{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}.bottom-strip{border-top:1px solid #e1e7de;margin-top:56px;padding-top:22px;display:flex;align-items:center;justify-content:space-between}.bottom-strip>div{display:flex;align-items:center;gap:12px}.strip-icon{width:34px;height:34px;display:grid;place-items:center;background:#e5eee4;color:#52745b;border-radius:50%;font-size:18px}.bottom-strip b,.bottom-strip small{display:block}.bottom-strip b{font-size:11px;color:#53675a}.bottom-strip small{font-size:10px;color:#99a49b;margin-top:4px}.strip-right{font-size:9px;letter-spacing:1.6px;color:#a0aaa0}.strip-right i{font-style:normal;margin:0 6px;color:#77927a}.message-page{max-width:650px;padding-top:45px}.message-card{background:#fff;border:1px solid #e7ebe4;border-radius:10px;padding:48px;margin-top:70px}.message-card h1{font:500 38px 'Playfair Display',serif;color:#1b3b2f;margin:0 0 14px}.message-card p:not(.eyebrow){font-size:14px;line-height:1.8;color:#758078}.success-mark{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#e6f0e5;color:#3d7650;font-size:23px;margin-bottom:25px}.link-button{text-decoration:none;max-width:220px}
@media(max-width:800px){main{padding:38px 20px}.hero{grid-template-columns:1fr;gap:30px}.hero-copy{padding:10px 0 0}.hero h1{font-size:50px}.hero-description{margin:16px 0}.form-card{padding:26px 22px}.bottom-strip{margin-top:35px}}@media(max-width:480px){.topbar{height:70px;padding:0 18px}.secure-note{font-size:10px}.hero h1{font-size:43px}.field-grid{grid-template-columns:1fr}.field.full{grid-column:auto}.form-card{padding:23px 18px}.bottom-strip{align-items:flex-start;gap:18px;flex-direction:column}.message-card{padding:30px 24px;margin-top:45px}}
`;

const clientScript = `
const form=document.getElementById('booking-form');
const trip=document.getElementById('tripType');
const returnDateField=document.getElementById('returnDateField');
const returnTimeField=document.getElementById('returnTimeField');
const returnDate=document.getElementById('returnDate');
const returnTime=document.getElementById('returnTime');
const alertBox=document.getElementById('form-alert');
const submitButton=document.getElementById('submit-button');
const pickupDate=document.getElementById('pickupDate');
const requestId=document.getElementById('requestId');
const today=new Date();const localToday=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
pickupDate.min=localToday;returnDate.min=localToday;requestId.value=crypto.randomUUID();
trip.addEventListener('change',()=>{const round=trip.value==='round_trip';returnDateField.hidden=!round;returnTimeField.hidden=!round;returnDate.required=round;returnTime.required=round;});
pickupDate.addEventListener('change',()=>{returnDate.min=pickupDate.value;});
form.addEventListener('submit',async(event)=>{event.preventDefault();alertBox.hidden=true;submitButton.disabled=true;submitButton.querySelector('span').textContent='Sending request…';const data=Object.fromEntries(new FormData(form).entries());data.passengers=Number(data.passengers);data.turnstileToken=data['cf-turnstile-response']||'';try{const response=await fetch('/api/bookings',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw new Error(result.error||'Something went wrong. Please try again.');if(result.reference==='received'){window.location.href='/';return;}window.location.href='/booking/'+encodeURIComponent(result.reference);}catch(error){alertBox.textContent=error.message;alertBox.hidden=false;alertBox.classList.remove('success');submitButton.disabled=false;submitButton.querySelector('span').textContent='Send booking request';}});
`;

export default app;
