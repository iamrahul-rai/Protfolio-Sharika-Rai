/* =====================================================================
   GOOGLE FORM SETUP  (only this one line needs your link)
   ---------------------------------------------------------------------
   1. Open forms.google.com and make a blank form, e.g. "Consultation requests".
      Add these 10 questions (type: Short answer, except "Brief" = Paragraph):
        Full name · Email · Phone · City · Type of matter · Court / forum ·
        Consultation mode · Preferred date · Preferred time · Brief of query
      Do NOT mark City or Court / forum as required.
      In Settings → Responses keep "Collect email addresses" OFF and
      "Restrict to users in ..." / sign-in OFF.
   2. ⋮ menu (top right) → "Get pre-filled link". Type these words as the
      answers, one per question, in the same order:
        name · email · phone · city · matter · court · mode · date · time · message
      Click "Get link" → "Copy link".
   3. Paste that link between the quotes below and save this file.
   4. In the form's "Responses" tab click "Link to Sheets" so every query
      is also saved in a Google Sheet in your Google Drive.
   ===================================================================== */
const GOOGLE_FORM_PREFILLED_LINK = '';   // ← optional: a pre-filled link (only if you rebuild the form)

/* ---------------------------------------------------------------------
   CONNECTED FORM: "Send Your Query"  (set up 20 Dec 2026)
   https://docs.google.com/forms/d/e/1FAIpQLSez2otPMDk2rx0zzgr1L6W-QmWyIvznx5VqjduQcu1NJEHpuw/viewform
   Each website field → the question number (entry.…) in your Google Form.
   If you add/rename questions in Google Form, these numbers stay the same;
   if you DELETE a question and make a new one, its number changes.
   --------------------------------------------------------------------- */
const GOOGLE_FORM = {
  id: '1FAIpQLSez2otPMDk2rx0zzgr1L6W-QmWyIvznx5VqjduQcu1NJEHpuw',
  entries: {
    name:    'entry.851671741',   // Full Name
    email:   'entry.547253969',   // Email
    phone:   'entry.1368709889',  // Phone/WhatsApp Number
    city:    'entry.1574508667',  // City
    matter:  'entry.1528022164',  // Type of Matter (multiple choice, has "Other")
    court:   'entry.113669685',   // Court / Fourm
    mode:    'entry.1062648749',  // How would you like to meet? (dropdown)
    date:    'entry.658856073',   // Preferred date (Google "Date" question)
    time:    'entry.726556755',   // Preferred time
    message: 'entry.1081935207'   // Brief of your query
  },
  dateQuestion: true,                       // "Preferred date" is a Date question → sent as day/month/year
  matterOptions: ['Civil', 'Consumer', 'Service Matter', 'Writ / Constitutional', 'Property', 'Family', 'Criminal', 'Legal Notice Drafting']
};

/* ===================================================================== */
(function () {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  const card = document.getElementById('bookingCard'), done = card.querySelector('.bk-done');
  const status = form.querySelector('.bk-status'), btn = form.querySelector('.bk-send');
  const KEYS = ['name', 'email', 'phone', 'city', 'matter', 'court', 'mode', 'date', 'time', 'message'];

  // Read the Google Form id and entry numbers from the pre-filled link
  function readConfig(link) {
    try {
      const u = new URL(link);
      const id = (u.pathname.match(/\/forms\/d\/e\/([^/]+)/) || [])[1];
      const map = {};
      u.searchParams.forEach((v, k) => { if (/^entry\.\d+$/.test(k)) map[v.trim().toLowerCase()] = k; });
      const missing = KEYS.filter(k => !map[k]);
      return id ? { action: 'https://docs.google.com/forms/d/e/' + id + '/formResponse', map, missing } : null;
    } catch (e) { return null; }
  }
  const cfg = GOOGLE_FORM_PREFILLED_LINK ? readConfig(GOOGLE_FORM_PREFILLED_LINK)
    : (GOOGLE_FORM.id ? { action: 'https://docs.google.com/forms/d/e/' + GOOGLE_FORM.id + '/formResponse', map: GOOGLE_FORM.entries, missing: KEYS.filter(k => !GOOGLE_FORM.entries[k]) } : null);
  const useDateQ = !GOOGLE_FORM_PREFILLED_LINK && GOOGLE_FORM.dateQuestion;
  if (!cfg) console.warn('[booking form] Not connected: paste your Google Form pre-filled link in contact-form.js');
  else if (cfg.missing.length) console.warn('[booking form] These answers were not found in the pre-filled link:', cfg.missing.join(', '));

  // Earliest date = today
  const d = form.date, t = new Date();
  d.min = new Date(t.getTime() - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  // Character counter
  const cnt = form.querySelector('.bk-count i');
  form.message.addEventListener('input', () => { cnt.textContent = form.message.value.length; });

  // Validation helpers
  const fieldOf = el => el.closest('.bk-f');
  function check(el) {
    const f = fieldOf(el); if (!f) return true;
    let ok = el.checkValidity();
    if (el.type === 'radio') ok = !!form.querySelector('input[name="' + el.name + '"]:checked');
    f.classList.toggle('bad', !ok);
    return ok;
  }
  let tried = false;
  form.addEventListener('input', e => { if (tried) check(e.target); });
  form.addEventListener('change', e => {
    if (!tried) return;
    check(e.target);
    if (e.target.name === 'consent') form.querySelector('.bk-err-consent').classList.toggle('show', !e.target.checked);
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    tried = true;
    status.textContent = ''; status.classList.remove('err');
    let ok = true;
    form.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([name=website]),select,textarea').forEach(el => { if (!check(el)) ok = false; });
    if (!check(form.querySelector('input[name=mode]'))) ok = false;
    const consentOk = form.consent.checked;
    form.querySelector('.bk-err-consent').classList.toggle('show', !consentOk);
    if (!ok || !consentOk) {
      const first = form.querySelector('.bk-f.bad input,.bk-f.bad select,.bk-f.bad textarea') || form.consent;
      first.focus();
      status.textContent = 'Please check the highlighted fields.'; status.classList.add('err');
      return;
    }
    if (form.website.value) { showDone(); return; }          // bot: pretend it worked

    if (!cfg) {
      status.innerHTML = 'Online booking is not connected yet. Please <a class="bk-link" href="https://wa.me/918527631233" target="_blank" rel="noopener">WhatsApp</a> or <a class="bk-link" href="mailto:Legalnaama@gmail.com">email</a> instead.';
      status.classList.add('err');
      return;
    }

    // Build the answers for Google Form
    const date = new Date(form.date.value + 'T00:00:00');
    const v = {
      name: form.name.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(),
      city: form.city.value.trim() || '-', matter: form.matter.value, court: form.court.value || 'Not sure yet',
      mode: form.querySelector('input[name=mode]:checked').value,
      date: date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
      time: form.time.value, message: form.message.value.trim()
    };
    const body = new URLSearchParams();
    KEYS.forEach(k => {
      const id = cfg.map[k]; if (!id) return;
      if (k === 'date' && useDateQ) {                       // Google Date question: 3 parts
        const [y, mo, da] = form.date.value.split('-');
        body.append(id + '_year', y); body.append(id + '_month', String(+mo)); body.append(id + '_day', String(+da));
      } else if (k === 'matter' && !GOOGLE_FORM_PREFILLED_LINK && !GOOGLE_FORM.matterOptions.includes(v.matter)) {
        body.append(id, '__other_option__'); body.append(id + '.other_option_response', v.matter); // "Other" choice
      } else body.append(id, v[k]);
    });

    btn.classList.add('busy'); btn.querySelector('span').firstChild.textContent = 'Sending';
    try {
      // Google Forms does not allow reading its reply from another site, so
      // "no-cors" is used: if the request goes out, the answers are saved.
      await fetch(cfg.action, { method: 'POST', mode: 'no-cors', body });
      showDone(v.name);
    } catch (err) {
      status.innerHTML = 'Could not send. Please check your internet connection, or <a class="bk-link" href="https://wa.me/918527631233" target="_blank" rel="noopener">WhatsApp</a> instead.';
      status.classList.add('err');
    } finally {
      btn.classList.remove('busy'); btn.querySelector('span').firstChild.textContent = 'Send query';
    }
  });

  function showDone(name) {
    document.getElementById('bkName').textContent = (name || '').split(' ')[0];
    form.hidden = true; done.hidden = false;
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.getElementById('bkAgain').addEventListener('click', () => {
    form.reset(); cnt.textContent = '0'; tried = false;
    form.querySelectorAll('.bad').forEach(f => f.classList.remove('bad'));
    done.hidden = true; form.hidden = false;
  });
})();
