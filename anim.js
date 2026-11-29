/* anim.js — додаткові анімації для альбому. Підключати останнім, після entry.js.
   Нічого не ламає в логіці: лише стежить за сторінкою і додає ефекти. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => reduce.matches || document.body.classList.contains('calm-album');
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'), album = $('#albumContent'), popup = $('#popup');

  /* ---------- 1. Живий фон: пелюстки + світлові «боке» на canvas ---------- */
  const cv = document.createElement('canvas');
  cv.className = 'fx-canvas'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  let W, H, dpr, items = [], pointer = { x: -999, y: -999 };
  const colors = ['#e8a0ad', '#d9788d', '#f2c4c4', '#c95d73', '#f0d3b8'];
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    const n = innerWidth < 680 ? 16 : 30;
    items = Array.from({ length: n }, (_, i) => spawn(i % 3 === 0 ? 'bokeh' : 'petal', true));
  }
  function spawn(type, anywhere) {
    return {
      type, x: Math.random() * W, y: anywhere ? Math.random() * H : -40 * dpr,
      r: (type === 'bokeh' ? 18 + Math.random() * 40 : 6 + Math.random() * 7) * dpr,
      vy: (type === 'bokeh' ? .08 : .35 + Math.random() * .5) * dpr,
      vx: (Math.random() - .5) * .3 * dpr, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .02,
      sway: Math.random() * 6.28, c: colors[(Math.random() * colors.length) | 0],
      a: type === 'bokeh' ? .08 + Math.random() * .1 : .5 + Math.random() * .35
    };
  }
  function petal(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.scale(1, .55 + .45 * Math.sin(p.sway * 1.7)); // «перевертання» пелюстки
    const g = ctx.createLinearGradient(-p.r, 0, p.r, 0);
    g.addColorStop(0, p.c); g.addColorStop(1, '#fff3f0');
    ctx.fillStyle = g; ctx.globalAlpha = p.a;
    ctx.beginPath(); ctx.moveTo(0, -p.r);
    ctx.bezierCurveTo(p.r, -p.r, p.r, p.r * .6, 0, p.r);
    ctx.bezierCurveTo(-p.r, p.r * .6, -p.r, -p.r, 0, -p.r);
    ctx.fill(); ctx.restore();
  }
  function bokeh(p) {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, p.c); g.addColorStop(1, 'transparent');
    ctx.globalAlpha = p.a * (.7 + .3 * Math.sin(p.sway)); ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1;
  }
  function frame() {
    requestAnimationFrame(frame);
    if (calm() || document.hidden) { ctx.clearRect(0, 0, W, H); return; }
    ctx.clearRect(0, 0, W, H);
    for (const p of items) {
      p.sway += .012; p.rot += p.vr;
      p.y += p.vy; p.x += p.vx + Math.sin(p.sway) * .35 * dpr;
      const dx = p.x - pointer.x * dpr, dy = p.y - pointer.y * dpr, d = Math.hypot(dx, dy);
      if (d < 90 * dpr && p.type === 'petal') { p.x += dx / d * 2.2; p.y += dy / d * 2.2; } // пелюстки тікають від пальця
      if (p.y - p.r > H) Object.assign(p, spawn(p.type, false));
      p.type === 'petal' ? petal(p) : bokeh(p);
    }
  }
  addEventListener('resize', resize); resize(); frame();

  /* ---------- 2. Слід із блискіток за пальцем/курсором ---------- */
  let last = 0;
  addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    const now = performance.now();
    if (calm() || now - last < 45) return; last = now;
    const s = document.createElement('i');
    s.className = 'fx-trail'; s.textContent = Math.random() < .5 ? '✦' : '♥';
    s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
    s.style.setProperty('--dx', (Math.random() * 30 - 15) + 'px');
    document.body.append(s); setTimeout(() => s.remove(), 900);
  }, { passive: true });

  /* ---------- 3. Вибух сердечок ---------- */
  function burst(x, y, n = 26) {
    if (calm()) return;
    for (let i = 0; i < n; i++) {
      const h = document.createElement('i');
      h.className = 'fx-burst'; h.textContent = ['♥', '♡', '✦', '❀'][i % 4];
      const ang = Math.random() * 6.28, dist = 80 + Math.random() * 140;
      h.style.left = x + 'px'; h.style.top = y + 'px';
      h.style.setProperty('--tx', Math.cos(ang) * dist + 'px');
      h.style.setProperty('--ty', Math.sin(ang) * dist - 60 + 'px');
      h.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      h.style.setProperty('--s', .6 + Math.random() * .9);
      h.style.color = colors[i % colors.length];
      document.body.append(h); setTimeout(() => h.remove(), 1400);
    }
  }
  window.albumBurst = burst;

  /* ---------- 4. Відкриття конверта при вході ---------- */
  new MutationObserver(() => {
    if (album.hidden || calm()) return;
    const o = document.createElement('div');
    o.className = 'fx-open';
    o.innerHTML = '<div class="fx-env"><div class="fx-letter">♥</div><div class="fx-flap"></div><div class="fx-front"></div><div class="fx-seal">♥</div></div>';
    document.body.append(o);
    setTimeout(() => burst(innerWidth / 2, innerHeight / 2, 36), 1150);
    setTimeout(() => o.classList.add('fx-out'), 1500);
    setTimeout(() => o.remove(), 2300);
  }).observe(album, { attributes: true, attributeFilter: ['hidden'] });

  /* ---------- 5. Кожен новий екран: поява елементів по черзі ---------- */
  function enhance() {
    const sec = app.firstElementChild; if (!sec) return;
    sec.classList.add('fx-enter');
    [...sec.querySelectorAll('.script, h1, h2, p, .heroart, figure, .challenge, .nav, button, details')]
      .forEach((el, i) => el.style.setProperty('--i', i));
    // рукописний підзаголовок «пишеться» наживо
    sec.querySelectorAll('.script').forEach(el => el.classList.add('fx-write'));
    // 3D-нахил фото за курсором / пальцем
    sec.querySelectorAll('.heroart, .slide-frame').forEach(tilt);
  }
  new MutationObserver(enhance).observe(app, { childList: true });

  function tilt(el) {
    el.classList.add('fx-tilt');
    el.addEventListener('pointermove', e => {
      if (calm()) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty('--ry', x * 14 + 'deg'); el.style.setProperty('--rx', -y * 14 + 'deg');
      el.style.setProperty('--gx', (x + .5) * 100 + '%'); el.style.setProperty('--gy', (y + .5) * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
  }

  /* ---------- 6. Слайди: «проявлення» фото + підпис як почерк ---------- */
  new MutationObserver(muts => {
    for (const m of muts) for (const n of m.addedNodes)
      if (n.nodeType === 1 && n.matches('img.slide-incoming, .slide-incoming')) {
        const f = n.closest('.slide-frame'); if (!f) continue;
        f.classList.remove('fx-drop'); void f.offsetWidth; f.classList.add('fx-drop');
      }
  }).observe(app, { childList: true, subtree: true });

  /* ---------- 7. Отримана листівка: вибух + розгортання ---------- */
  new MutationObserver(() => {
    if (!popup.open) return;
    const r = popup.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 3, 40);
  }).observe(popup, { attributes: true, attributeFilter: ['open'] });

  /* ---------- 8. Кнопки: хвиля від дотику ---------- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b || calm()) return;
    const r = b.getBoundingClientRect(), w = document.createElement('span');
    w.className = 'fx-ripple';
    w.style.left = e.clientX - r.left + 'px'; w.style.top = e.clientY - r.top + 'px';
    b.append(w); setTimeout(() => w.remove(), 650);
  });
})();

/* ---------- 9. Квести: струс при помилці, «танець» фішок при правильному кроці ---------- */
(() => {
  const app = document.querySelector('#app');
  const bad = /не підходить|Спробуй|Обери сусідню|Спершу/;
  new MutationObserver(() => {
    const fb = app.querySelector('.feedback'), ch = app.querySelector('.challenge');
    if (!fb || !ch || fb.dataset.fx) return;
    fb.dataset.fx = 1;
    new MutationObserver(() => {
      if (document.body.classList.contains('calm-album')) return;
      const cls = bad.test(fb.textContent) ? 'fx-shake' : (fb.textContent.includes('→') ? 'fx-cheer' : '');
      if (!cls) return;
      ch.querySelectorAll('.board button').forEach((b, k) => b.style.setProperty('--k', k));
      ch.classList.remove('fx-shake', 'fx-cheer'); void ch.offsetWidth; ch.classList.add(cls);
      if (navigator.vibrate && cls === 'fx-shake') navigator.vibrate(60);   // легка вібрація на телефоні
    }).observe(fb, { childList: true, characterData: true, subtree: true });
  }).observe(app, { childList: true, subtree: true });
})();
