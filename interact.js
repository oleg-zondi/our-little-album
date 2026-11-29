/* interact.js — інтерактивність і додаткові анімації. Підключати після anim.js.
   Логіку сайту не змінює: тільки слухає дії й додає ефекти. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => reduce.matches || document.body.classList.contains('calm-album');
  const touch = matchMedia('(hover: none)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const buzz = ms => { try { if (!calm() && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  const burst = (x, y, n) => window.albumBurst?.(x, y, n);

  /* 1. Стрічка прогресу прокрутки вгорі */
  const bar = document.createElement('div');
  bar.className = 'ix-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* 2. Шапка ховається при прокрутці вниз і з'являється при прокрутці вгору */
  let lastY = 0;
  addEventListener('scroll', () => {
    const h = $('#albumContent header'); if (!h) return;
    const y = scrollY;
    h.classList.toggle('ix-hide', y > lastY && y > 140);
    lastY = y;
  }, { passive: true });

  /* 3. Вхід: сердечка злітають з поля під час набору, конверт трусить при помилці */
  for (const id of ['entryName', 'entryPassword']) {
    const input = document.getElementById(id); if (!input) continue;
    input.addEventListener('input', () => {
      if (calm()) return;
      const r = input.getBoundingClientRect();
      const h = document.createElement('i');
      h.className = 'ix-typeheart'; h.textContent = '♥';
      h.style.left = Math.min(r.right - 16, r.left + 14 + input.value.length * 9) + 'px';
      h.style.top = r.top + 'px';
      document.body.append(h); setTimeout(() => h.remove(), 1000);
    });
  }
  const fb = document.getElementById('entryFeedback');
  if (fb) new MutationObserver(() => {
    if (!fb.textContent.trim()) return;
    const card = $('.entry-card'); if (!card) return;
    card.classList.remove('ix-nope'); void card.offsetWidth; card.classList.add('ix-nope');
    buzz([40, 40, 40]);
  }).observe(fb, { childList: true, characterData: true, subtree: true });

  /* 4. Будь-яке натискання по порожньому місцю — маленький розсип сердечок */
  document.addEventListener('pointerdown', e => {
    if (calm() || e.target.closest('button,a,input,iframe,summary,label,dialog,.slide-frame,.board')) return;
    burst(e.clientX, e.clientY, 7);
  });

  /* 5. Кнопки: «магніт» за курсором на комп'ютері і пружне натискання всюди */
  document.addEventListener('pointermove', e => {
    if (touch || calm()) return;
    const b = e.target.closest('button.primary,#games,#start');
    document.querySelectorAll('.ix-magnet').forEach(x => { if (x !== b) { x.classList.remove('ix-magnet'); x.style.removeProperty('--mx'); x.style.removeProperty('--my'); } });
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect();
    b.classList.add('ix-magnet');
    b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 10 + 'px');
    b.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 8 + 'px');
  }, { passive: true });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || calm()) return;
    b.classList.remove('ix-pop'); void b.offsetWidth; b.classList.add('ix-pop');
    buzz(12);
  });

  /* 6. Плавна поява блоків при прокрутці */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('ix-in'); io.unobserve(en.target); }
  }), { threshold: .15 });
  const watch = () => document.querySelectorAll('#music, .album-footer, .collection button, .letter p, .gallery > *, #album > *')
    .forEach((el, i) => { if (!el.classList.contains('ix-reveal')) { el.classList.add('ix-reveal'); el.style.setProperty('--d', (i % 8) * 60 + 'ms'); io.observe(el); } });

  /* 7. Слайди: свайп, стрілки, подвійний тап — «лайк», довге натискання — дощ сердечок */
  function slides() {
    const stage = $('.slide-frame', app); if (!stage || stage.dataset.ix) return;   // уся рамка фото (поверх фото лежать декоративні шари)
    stage.dataset.ix = 1;
    const next = () => $('#nextSlide', app)?.click(), prev = () => $('#prevSlide', app)?.click();
    let sx = 0, sy = 0, st = 0, lastTap = 0, hold;
    stage.addEventListener('pointerdown', e => {
      sx = e.clientX; sy = e.clientY; st = performance.now();
      hold = setTimeout(() => rain(), 650);
    });
    stage.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 12) clearTimeout(hold); });
    stage.addEventListener('pointerup', e => {
      clearTimeout(hold);
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        
        dx < 0 ? next() : prev(); buzz(10); return;
      }
      const now = performance.now();
      if (now - lastTap < 320) like(e.clientX, e.clientY);
      lastTap = now;
    });
    stage.addEventListener('pointercancel', () => clearTimeout(hold));
    stage.addEventListener('contextmenu', e => e.preventDefault());
    stage.addEventListener('dragstart', e => e.preventDefault());   // інакше мишка «тягне» картинку замість свайпу
    // підказка, що можна гортати пальцем
    if (touch && !sessionStorage.getItem('ix-swipe')) {
      const tip = document.createElement('div');
      tip.className = 'ix-hint'; tip.innerHTML = '<span>👆</span> гортай пальцем · двічі торкнись — ♥';
      ($('.slide-stage', app) || stage).append(tip); setTimeout(() => tip.remove(), 4200);
      try { sessionStorage.setItem('ix-swipe', 1); } catch (e) {}
    }
  }
  function like(x, y) {
    if (calm()) return;
    const h = document.createElement('i');
    h.className = 'ix-like'; h.textContent = '♥';
    h.style.left = x + 'px'; h.style.top = y + 'px';
    document.body.append(h); setTimeout(() => h.remove(), 1100);
    burst(x, y, 14); buzz(25);
  }
  function rain() {
    if (calm()) return;
    buzz(40);
    for (let i = 0; i < 28; i++) {
      const d = document.createElement('i');
      d.className = 'ix-rain'; d.textContent = ['♥', '♡', '❀'][i % 3];
      d.style.left = Math.random() * 100 + 'vw';
      d.style.animationDelay = Math.random() * .9 + 's';
      d.style.fontSize = 14 + Math.random() * 22 + 'px';
      document.body.append(d); setTimeout(() => d.remove(), 3200);
    }
  }
  addEventListener('keydown', e => {
    if (!$('.slide-stage', app) || e.target.closest('input,textarea')) return;
    if (e.key === 'ArrowRight') $('#nextSlide', app)?.click();
    if (e.key === 'ArrowLeft') $('#prevSlide', app)?.click();
  });

  /* 8. Квести: шкала-сердечко з наповненням і лічильник, що «стрибає» */
  function quest() {
    const p = $('.progress', app); if (!p || p.dataset.ix) return;
    p.dataset.ix = 1;
    const m = p.textContent.match(/(\d+)\s*із\s*(\d+)/);
    if (!m) return;
    const pct = (+m[1] / +m[2]) * 100;
    p.innerHTML = `<span class="ix-meter" style="--p:${pct}%"><b></b></span><span class="ix-count">${p.textContent}</span>`;
    // кожна правильна дія у квесті — маленький спалах і вібрація
    const fbq = $('.feedback', app);
    if (fbq) new MutationObserver(() => { if (fbq.textContent.includes('→')) buzz(15); }).observe(fbq, { childList: true, subtree: true, characterData: true });
  }

  /* 9. Екран «Альбом відкрито»: салют кілька разів */
  function unlocked() {
    const s = $('.unlocked', app); if (!s || s.dataset.ix) return;
    s.dataset.ix = 1;
    [300, 900, 1500].forEach((t, i) => setTimeout(() => burst(innerWidth * (.25 + .25 * i), innerHeight * .3, 26), t));
    buzz([30, 60, 30, 60, 80]);
  }

  /* 10. Лист: рядки проявляються по черзі, як чорнило */
  function letter() {
    const l = $('.letter:not([hidden])', app); if (!l || l.dataset.ix) return;
    l.dataset.ix = 1;
    [...l.children].forEach((c, i) => { c.classList.add('ix-ink'); c.style.setProperty('--d', i * 260 + 'ms'); });
  }

  /* Слідкуємо за зміною екранів */
  const run = () => { slides(); quest(); unlocked(); letter(); watch(); onScroll(); };
  new MutationObserver(run).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  run();
})();
