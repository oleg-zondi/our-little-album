/* cinema.js — кінематографічні склейки в альбомі, як у топовому монтажі.
   Підключати після slides.js. Логіку слайдів не змінює: лише підміняє анімацію переходу. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => reduce.matches || document.body.classList.contains('calm-album');
  const app = document.querySelector('#app');

  // 12 склейок — кожна листівка отримує свою, а порядок повторюється по колу
  const CUTS = ['whip', 'zoomthru', 'glitch', 'flash', 'cube', 'shutter', 'leak', 'vortex', 'punch', 'slice', 'blinds', 'dolly'];
  // які склейки мають накладку поверх кадру (спалах, засвітка, смуги руху...)
  const OVERLAY = { whip: 'streak', flash: 'flash', leak: 'leak', glitch: 'scan', punch: 'flash-soft', zoomthru: 'tunnel', vortex: 'tunnel' };

  let n = 0;
  function cut(stage, incoming) {
    if (calm()) return;
    const num = parseInt(document.querySelector('#slideNumber')?.textContent) || ++n;
    const type = CUTS[(num - 1) % CUTS.length];
    stage.dataset.mx = type;
    incoming.classList.add('mx-in');
    const outgoing = stage.querySelector('.slide-outgoing');
    if (outgoing) outgoing.classList.add('mx-out');

    // накладка-ефект поверх кадру
    const fx = OVERLAY[type];
    if (fx) {
      const o = document.createElement('div');
      o.className = 'mx-fx mx-' + fx;
      stage.prepend(o); setTimeout(() => o.remove(), 1400);
    }
    // кіношні чорні смуги зверху і знизу на час склейки
    const bars = document.createElement('div');
    bars.className = 'mx-fx mx-letterbox';
    stage.prepend(bars); setTimeout(() => bars.remove(), 1200);
    const frame = stage.closest('.slide-frame');
    // легкий «удар камери» на динамічних склейках
    if (['punch', 'whip', 'glitch', 'flash'].includes(type)) {
      frame?.classList.remove('mx-shake'); void frame?.offsetWidth; frame?.classList.add('mx-shake');
    }
    // після склейки кадр повільно «живе» — ефект Кена Бернса
    incoming.addEventListener('animationend', () => {
      incoming.classList.add('mx-kb');
      incoming.style.setProperty('--kbx', (Math.random() * 6 - 3).toFixed(1) + '%');
      incoming.style.setProperty('--kby', (Math.random() * 6 - 3).toFixed(1) + '%');
    }, { once: true });
    // підпис — кінетична типографіка під тип склейки
    const cap = document.querySelector('#caption');
    if (cap) cap.dataset.mx = type;
  }

  new MutationObserver(muts => {
    for (const m of muts) for (const node of m.addedNodes) {
      if (node.nodeType === 1 && node.classList?.contains('slide-incoming')) {
        const stage = node.closest('.slide-stage');
        if (stage) cut(stage, node);
      }
    }
  }).observe(app, { childList: true, subtree: true });
})();
