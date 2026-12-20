/* =====================================================================
   BOOKING FORM SETUP  (contact-booking.html)
   ---------------------------------------------------------------------
   The portfolio-styled form sends each query to a small Google Apps Script
   inside your Google Form. The script:
     · saves the query as a response in your Google Form "Send Your Query"
       (Responses tab, and the linked Google Sheet if you made one)
     · emails you a copy of the query (backup, so nothing is lost)
   Install the script once: see setup/google-apps-script.gs (step-by-step).
   Then paste its "Web app URL" (ends with /exec) below.
   ===================================================================== */
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwH2SutY0YLE0H6M_mn0JA1ml8ZBFHx3nARW2d0a-GzxN048Nrq6I6aovwBgpYtiruZwQ/exec';   // ← your Web app URL

// Your Google Form (used as a fallback link if sending ever fails)
const GOOGLE_FORM_LINK = 'https://docs.google.com/forms/d/e/1FAIpQLSez2otPMDk2rx0zzgr1L6W-QmWyIvznx5VqjduQcu1NJEHpuw/viewform';

/* Old direct-to-Google-Form settings (Google now blocks this with reCAPTCHA), kept for reference:
   form id 1FAIpQLSez2otPMDk2rx0zzgr1L6W-QmWyIvznx5VqjduQcu1NJEHpuw
   entry.851671741 Full Name · entry.547253969 Email · entry.1368709889 Phone · entry.1574508667 City
   entry.1528022164 Type of Matter · entry.113669685 Court · entry.1062648749 Meet · entry.658856073 Date
   entry.726556755 Time · entry.1081935207 Brief
*/

/* ===================================================================== */
(function () {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  const E = form.elements;
  const card = document.getElementById('bookingCard'), done = card.querySelector('.bk-done');
  const status = form.querySelector('.bk-status'), btn = form.querySelector('.bk-send');
  const fallback = 'Please try again, or <a class="bk-link" href="' + GOOGLE_FORM_LINK + '" target="_blank" rel="noopener">use the Google Form</a>, ' +
    '<a class="bk-link" href="https://wa.me/918527631233" target="_blank" rel="noopener">WhatsApp</a> or <a class="bk-link" href="mailto:Legalnaama@gmail.com">email</a>.';
  if (!APPS_SCRIPT_URL) console.warn('[booking form] Not connected: paste your Apps Script Web app URL in contact-form.js');

  // Earliest date = today
  const t = new Date();
  E.date.min = new Date(t.getTime() - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  // Character counter
  const cnt = form.querySelector('.bk-count i');
  E.message.addEventListener('input', () => { cnt.textContent = E.message.value.length; });

  // Validation helpers
  function check(el) {
    const f = el.closest('.bk-f'); if (!f) return true;
    let ok = el.checkValidity();
    if (el.type === 'radio') ok = !!form.querySelector('input[name="' + el.name + '"]:checked');
    if (ok && el.name === 'date' && el.value && el.value < E.date.min) ok = false;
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

  function setErr(html) { status.innerHTML = html; status.classList.add('err'); }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    tried = true;
    status.textContent = ''; status.classList.remove('err');
    let ok = true;
    form.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([name=website]),select,textarea').forEach(el => { if (!check(el)) ok = false; });
    if (!check(form.querySelector('input[name=mode]'))) ok = false;
    const consentOk = E.consent.checked;
    form.querySelector('.bk-err-consent').classList.toggle('show', !consentOk);
    if (!ok || !consentOk) {
      (form.querySelector('.bk-f.bad input,.bk-f.bad select,.bk-f.bad textarea') || E.consent).focus();
      setErr('Please check the highlighted fields.');
      return;
    }
    if (E.website.value) { showDone(); return; }          // bot: pretend it worked

    if (!APPS_SCRIPT_URL) { setErr('Online booking is not connected yet. ' + fallback); return; }

    const date = new Date(E.date.value + 'T00:00:00');
    const body = new URLSearchParams({
      name: E.name.value.trim(), email: E.email.value.trim(), phone: E.phone.value.trim(),
      city: E.city.value.trim(), matter: E.matter.value, court: E.court.value || 'Not sure yet',
      mode: form.querySelector('input[name=mode]:checked').value,
      date: date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
      dateISO: E.date.value, time: E.time.value, message: E.message.value.trim(), website: E.website.value
    });

    btn.classList.add('busy'); btn.querySelector('span').firstChild.textContent = 'Sending';
    try {
      // Simple form POST (no preflight); Apps Script replies with JSON we can read
      const res = await fetch(APPS_SCRIPT_URL, { method: 'POST', body });
      const data = await res.json();
      if (data && data.ok) showDone(E.name.value.trim());
      else { setErr('Sorry, your query could not be saved. ' + fallback); console.warn('[booking form]', data); }
    } catch (err) {
      setErr('Could not send (check your internet connection). ' + fallback);
      console.warn('[booking form]', err);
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
    form.reset(); cnt.textContent = '0'; tried = false; status.textContent = '';
    form.querySelectorAll('.bad').forEach(f => f.classList.remove('bad'));
    done.hidden = true; form.hidden = false;
  });
})();
