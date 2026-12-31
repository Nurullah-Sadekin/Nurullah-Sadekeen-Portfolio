/* The form on publish-app.html. A message is only called "received" when the inbox confirms it. */
const form = document.querySelector('#lead'), done = document.querySelector('#lead-done'), later = document.querySelector('#later');
const { ref, track, toInbox, converted } = window.site;
const need = () => form.elements.need.value;
let started = false, last = '', sent = false;

form.addEventListener('input', (e) => {
  if (!started) { started = true; track('form_start', { need: need() }); }
  last = e.target.name;
  if (e.target.name === 'need') {
    later.hidden = need() !== 'Not ready yet';
    track('form_choice', { need: need() });
  }
});
/* Which field people were on when they left. The text they typed is never sent. */
addEventListener('pagehide', () => { if (started && !sent) track('form_left', { field: last, need: need() }); });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button'), f = Object.fromEntries(new FormData(form));
  button.disabled = true; button.textContent = 'Sending…';
  const ok = await toInbox({ kind: 'lead', ...f }, 3);
  sent = true;
  track(ok ? 'lead_sent' : 'lead_not_delivered', { need: f.need });
  if (ok) converted();
  const text = [`Hi Nurullah,`, '', `I need: ${f.need}`, f.when && `When: ${f.when}`, `Reach me at: ${f.contact}`, f.about && `About the app: ${f.about}`, '', `(Ref ${ref})`].filter((x) => x !== undefined && x !== '' || x === '').join('\n').replace(/\n{3,}/g, '\n\n');
  done.querySelector('.wa').href = 'https://wa.me/8801680119747?text=' + encodeURIComponent(text);
  done.querySelector('.mail').href = `mailto:nurullahsadekeen@gmail.com?subject=${encodeURIComponent(`${f.need} (${ref})`)}&body=${encodeURIComponent(text)}`;
  done.querySelector('h2').textContent = ok ? 'Got it. Your message is with me.' : 'One more tap to send it.';
  done.querySelector('p').textContent = ok
    ? (f.need === 'Not ready yet' ? `I'll write to you around the time you gave. Your code is ${ref}.` : `I usually reply within a day. Your code is ${ref}. In a hurry? Send the same message on WhatsApp.`)
    : `The form could not reach me just now, so nothing has been sent yet. Your message is ready below: send it by WhatsApp or email.`;
  form.hidden = true; done.hidden = false; done.focus();
});
