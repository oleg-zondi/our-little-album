const memories = [
  'Іринко, а пам’ятаєш, із чого все почалося? Ми знайшли одне одного в Tinder.',
  'Ти тоді наважилася приїхати до мене. Як же я радий, що ти це зробила.',
  'Коли я вперше побачив тебе наживо, то подумав: «Яка ж ти красива».',
  'Ти трохи соромилася. А потім ми стільки всього обговорили!',
  'Ти сказала, що ми не будемо разом. А я вже тоді закохався в тебе.',
  'Тепер ти називаєш мене зайчиком. Особливо люблю чути це, коли ми ось так поруч.',
  'Моє янголятко, можна я ще хвилинку так полежу?',
  'А цю пику впізнаєш? Заради твоєї усмішки я ще й не таку скорчу.',
  'А якщо пика не допоможе, твій зайчик завжди може бовкнути якусь дурницю.',
  'А тут я згадав твоє «Ой, я забула!». Мені іноді достатньо лише глянути на тебе — і ти вже знаєш, про що я.',
  'Сонце, ти й сьогодні така ж красива, як тоді, коли ми вперше побачилися.',
  'Дивлюся на цей кадр і знову згадую ту твою першу поїздку до мене.',
  'Пам’ятаєш букет? Я просто хотів зробити тобі приємно. Знаю ж, як сильно ти любиш квіти.',
  'Якби сьогодні я вибирав для тебе букет, то взяв би троянди.',
  'Тут у кадрі тільки руки. А я дивлюся й одразу згадую відчуття твоєї долоні.',
  'Люблю, коли можна отак гратися пальцями й балакати про все на світі.',
  'Янголятко, сонце, Іринка. Три способи покликати тебе ближче.',
  'А іноді хочеться просто стиснути твою руку. Я тут, сонце.',
  'Оце фото я б затримав ще на хвилинку. Як і твою руку.',
  'З днем народження, моє янголятко. Це серце для тебе. І в мене є ще дещо — твій лист.'
];
const slideEffects = [
  'heart', 'pan', 'focus', 'light', 'fold',
  'push', 'iris', 'ribbon', 'pan', 'film',
  'focus', 'push', 'heart', 'light', 'fold',
  'iris', 'pan', 'ribbon', 'focus', 'heart'
];

function floatWords(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.data.trim()) textNodes.push(walker.currentNode);
  }
  const wordCount = textNodes.reduce((count, node) => count + node.data.trim().split(/\s+/).length, 0);
  let index = 0;
  for (const node of textNodes) {
    const line = document.createDocumentFragment();
    for (const part of node.data.split(/(\s+)/)) {
      if (!part || /^\s+$/.test(part)) {
        line.append(part);
        continue;
      }
      const word = document.createElement('span');
      word.className = 'float-word';
      word.textContent = part;
      const phase = index * 1.1;
      word.style.setProperty('--word-delay', Math.round(index * Math.min(85, 780 / wordCount)) + 'ms');
      word.style.setProperty('--word-x', (Math.cos(phase) * .54).toFixed(2) + 'em');
      word.style.setProperty('--word-y', (.37 + Math.sin(phase) * .24).toFixed(2) + 'em');
      word.style.setProperty('--word-tilt', Math.round(Math.cos(phase) * 27) + 'deg');
      line.append(word);
      index++;
    }
    node.replaceWith(line);
  }
  element.classList.add('floating-copy');
}

function showAlbum(){
  clearInterval(slideshowTimer);
  app.innerHTML='<section class="play slides"><div class="script">Іринці від Олега</div><figure><div class="slide-frame"><div class="slide-stage"></div><span class="frame-heart frame-heart-top" aria-hidden="true">♥</span><span class="frame-heart frame-heart-bottom" aria-hidden="true">♡</span><div class="slide-sparks" aria-hidden="true"></div></div><figcaption id="caption"></figcaption><div class="caption-hearts" aria-hidden="true">♡ ♥ ♡</div></figure><div class="nav"><button id="prevSlide">Назад</button><span id="slideNumber"></span><button id="nextSlide">Далі</button></div><details><summary>Усі 20 листівок</summary><div class="collection"></div></details><button id="toLetter" class="primary">До святкового листа</button></section>';
  let current=-1, last=0, lastTick=performance.now();
  const stage = app.querySelector('.slide-stage');
  const sparks = app.querySelector('.slide-sparks');
  const collection = app.querySelector('.collection');
  const caption = app.querySelector('#caption');
  const number = app.querySelector('#slideNumber');
  const prev = app.querySelector('#prevSlide');
  const next = app.querySelector('#nextSlide');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let request = 0;
  const end=()=>{clearInterval(slideshowTimer);finish(true);window.scrollTo(0,0)};

  async function draw(index) {
    if (index === current) return;
    const direction = index < current ? -1 : 1;
    current = index;
    const requested = ++request;
    prev.disabled = index === 0;
    next.textContent = index === all.length - 1 ? 'До листа' : 'Далі';

    const photo = new Image();
    photo.src = 'cards/' + all[index] + '.webp';
    photo.alt = 'Листівка ' + (index + 1);
    try {
      await photo.decode();
    } catch {
      // Show the browser's image fallback if the card could not be decoded.
    }
    if (requested !== request || !stage.isConnected) return;

    const reducedMotion = motion.matches || document.body.classList.contains('calm-album');
    const effect = slideEffects[index];
    stage.style.setProperty('--travel', direction * 100 + '%');
    stage.dataset.cut = effect;
    caption.dataset.cut = effect;
    caption.style.setProperty('--caption-shift', direction * 24 + 'px');
    const previous = stage.lastElementChild;
    if (previous && !reducedMotion) {
      previous.className = 'slide-layer slide-outgoing';
      previous.alt = '';
      stage.replaceChildren(previous, photo);
    } else {
      stage.replaceChildren(photo);
    }
    photo.className = 'slide-layer slide-incoming effect-' + slideEffects[index];
    function removePrevious() {
      if (stage.lastElementChild === photo) previous?.remove();
    }
    photo.addEventListener('animationend', removePrevious, {once:true});
    photo.addEventListener('animationcancel', removePrevious, {once:true});
    caption.textContent = memories[index];
    floatWords(caption);
    number.textContent = (index + 1) + ' / ' + all.length;

    sparks.replaceChildren();
    if (slideEffects[index] === 'heart' && !reducedMotion) {
      for (let i = 0; i < 8; i++) {
        const heart = document.createElement('span');
        heart.textContent = i % 3 === 0 ? '♡' : '♥';
        const angle = i * Math.PI / 4;
        heart.style.setProperty('--spark-x', Math.cos(angle) * 49 + '%');
        heart.style.setProperty('--spark-y', Math.sin(angle) * 49 + '%');
        heart.style.setProperty('--spark-delay', i * 28 + 'ms');
        sparks.append(heart);
      }
    }
    if (index + 1 < all.length) {
      const upcoming = new Image();
      upcoming.src = 'cards/' + all[index + 1] + '.webp';
    }
  }
  function jump(index){
    if(index>=all.length){end();return}
    albumMusic.jump(index,all.length);lastTick=performance.now();last=0;draw(index);
  }
  for(const [i,id] of all.entries()){
    const btn=document.createElement('button');btn.innerHTML='<img loading="lazy" src="cards/'+id+'.webp" alt="Перейти до листівки '+(i+1)+'">';
    btn.onclick=()=>{jump(i);app.querySelector('details').open=false;stage.scrollIntoView({block:'center'})};collection.append(btn);
  }
  app.querySelector('#prevSlide').onclick=()=>jump(Math.max(0,current-1));
  app.querySelector('#nextSlide').onclick=()=>jump(current+1);
  app.querySelector('#toLetter').onclick=end;
  draw(0);window.scrollTo(0,0);
  slideshowTimer=setInterval(()=>{
    const p=albumMusic.position();
    if(p){
      if(current===all.length-1 && (p.state===0 || (last>p.duration*.95 && p.time<1))){end();return}
      if(p.state===1){draw(Math.min(all.length-1,Math.floor(p.time*all.length/p.duration)));last=p.time}
      lastTick=performance.now();
    }else if(performance.now()-lastTick>=8500){jump(current+1)}
  },250);
}
