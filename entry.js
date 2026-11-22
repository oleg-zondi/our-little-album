const entry = document.querySelector('#entry');
const entryForm = document.querySelector('#entryForm');
const albumContent = document.querySelector('#albumContent');
const entryFeedback = document.querySelector('#entryFeedback');
const entryDigest = '9054c992497fc2d3f8f190aee86866917bf65f7167c699a1e3cadbafe78891c9';

entryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = entryForm.elements.entryName.value.trim().normalize('NFC').toLocaleLowerCase('uk');
  const password = entryForm.elements.entryPassword.value;
  try {
    const bytes = new TextEncoder().encode(name + ':' + password);
    const buffer = await crypto.subtle.digest('SHA-256', bytes);
    const digest = Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
    if (digest !== entryDigest) {
      entryFeedback.textContent = 'Ім’я або пароль не збігаються. Спробуй ще раз.';
      entryForm.elements.entryPassword.select();
      return;
    }
  } catch {
    entryFeedback.textContent = 'Не вдалося перевірити пароль. Відкрий альбом за посиланням HTTPS.';
    return;
  }
  entryForm.reset();
  entry.hidden = true;
  albumContent.hidden = false;
  cover();
  document.querySelector('#start').focus();
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted) window.location.reload();
});


entry.querySelectorAll('.entry-card > h1, .entry-card > p').forEach(floatWords);

const motionToggles = document.querySelectorAll('[data-motion-toggle]');
for (const button of motionToggles) {
  button.addEventListener('click', () => {
    const paused = document.body.classList.toggle('calm-album');
    for (const toggle of motionToggles) {
      toggle.setAttribute('aria-pressed', String(paused));
    }
  });
}
