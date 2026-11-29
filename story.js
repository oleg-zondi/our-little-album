const chapters = [
  ['Усміхнись мені','Можна зробити серйозне обличчя для фото. Але ми обоє знаємо, чим це зазвичай закінчується.', ['7a33','03b8','9891','865f','a329']],
  ['Ще хвилинку','Коли ти поруч, я завжди знаходжу причину затриматися. Хоча б заради ще одного поцілунку.', ['c201','2a11','b552','8d35','3b1d']],
  ['Дорогою до тебе','Спершу задивляюся на тебе в дзеркалі. Потім бачу букет і вже уявляю твою усмішку.', ['67ae','62eb','8707','2569','5819']],
  ['Рука в руці','А тут можна обійтися без слів. Здається, наші руки вже знають усю історію напам’ять.', ['6eb1','f865','e5cc','ddff','ac4e']]
];
const all=chapters.flatMap(c=>c[2]);
let owned=[];
// прогрес квестів зберігається, щоб можна було продовжити пізніше
try{owned=JSON.parse(localStorage.getItem('album-owned')||'[]').filter(id=>all.includes(id))}catch(e){owned=[]}
const saveOwned=()=>{try{localStorage.setItem('album-owned',JSON.stringify(owned))}catch(e){}};
// альбом відкривається назавжди, щойно всі квести пройдено хоч раз
const albumOpen=()=>{try{if(localStorage.getItem('album-unlocked'))return true}catch(e){}return all.every(id=>owned.includes(id))};
const app=document.querySelector('#app'), popup=document.querySelector('#popup');
let slideshowTimer;
function cover(){
  clearInterval(slideshowTimer);
  app.innerHTML='<section class="hero"><div><div class="script">З днем народження, кохана!</div><h1>Наш маленький<br><em>альбом</em></h1><p>Іринко, ця пісня і двадцять наших маленьких історій — для тебе. А наприкінці я залишив тобі лист.</p>'+(albumOpen()
  ?'<button class="primary" id="start">Відкрити альбом</button> <button id="games">Пройти квести ще раз</button>'
  :'<button class="primary" id="games">'+(owned.length?'Продовжити квести':'Почати квести')+'</button> <button id="start" class="locked" disabled>🔒 Альбом відкриється після квестів · '+owned.length+' / 20</button>')+'</div><div class="heroart"><img src="cards/2a11.webp" alt="Ми удвох на листівці «Любов — це…»"><span class="tape"></span></div></section>';
  app.querySelectorAll('.hero :is(.script,h1,p)').forEach(floatWords);
  start.onclick=()=>{if(!albumOpen())return;albumMusic.openAlbum();showAlbum()};
  document.getElementById('games').onclick=()=>{albumMusic.begin();if(all.every(id=>owned.includes(id))){owned=[];saveOwned()}play()};
}
function reveal(id){prize.src='cards/'+id+'.webp';popup.showModal()}
document.querySelector('#close').onclick=()=>popup.close();
function gallery(cards=owned){
  const group=document.createElement('div');group.className='collection';
  for(const [i,id] of cards.entries()){const btn=document.createElement('button');btn.innerHTML='<img alt="Переглянути листівку '+(i+1)+'" src="cards/'+id+'.webp">';btn.onclick=()=>reveal(id);group.append(btn)}
  return group
}
const quests = [
  ['Прояви перший кадр','У фотолабораторії переплутали знімки нашої зустрічі. Розташуй їх у часі: від першого повідомлення до вечора разом.','order',['Знайомство в Tinder','Твоя поїздка до мене','Перша зустріч наживо','Довга розмова']],
  ['Секрет кумедної пики','Запам’ятай мою гримасу по частинках. Сховай записку й повтори рухи в тому самому порядку.','memory',['Підморгнути','Надути щоки','Усміхнутися'],3],
  ['Стежка до сонця','Проведи промінчик до сонця. Торкайся сусідніх клітинок по вертикалі або горизонталі. Через огорожу пройти не можна.','route',['S.#G','..#.','#...'],'☀️'],
  ['Знімок розсипався','У кадрі переплуталися куточки. Торкнися двох фрагментів, щоб поміняти їх місцями й зібрати фото.','puzzle',2],
  ['Пошта для Іринки','Розклади речі зліва направо. Марка остання. Конверт одразу перед маркою. Ручка лежить перед запискою.','order',['Ручка','Записка','Конверт','Марка']],
  ['Секрет під подушкою','На краю записки намальовані маленькі знаки. Запам’ятай їх зліва направо, а потім відтвори.','memory',['Місяць','Серце','Зірка','Хмарка'],4],
  ['Дві подушки','Достав поцілунок до другої подушки. Можна рухатися лише на сусідню клітинку зі спільним боком.','route',['S.#G','#.#.','....','.##.'],'💋'],
  ['Записка навпаки','Я написав фразу задом наперед: «учох ебет итянйібо». Прочитай слова справа наліво, а потім склади мою записку.','order',['Хочу','тебе','обійняти']],
  ['Кадр перед сном','Краї подушки й лінії малюнка підкажуть, де який фрагмент. Міняй фрагменти попарно.','puzzle',3],
  ['Сузір’я для двох','Зорі на записці утворили візерунок. Запам’ятай його й повтори після того, як сховаєш записку.','memory',['✦ Зірка','☾ Місяць','☀ Сонце','♡ Серце'],4],
  ['Дзеркальне селфі','У дзеркалі все ніби знайоме, але частини знімка помінялися місцями. Віднови кадр.','puzzle',3],
  ['Дорога до тебе','Дорогою до будиночка забери ключ. Натискай на сусідні клітинки, оминаючи огорожу.','route',['S..#G','.##..','..K.#','.#...'],'🏡'],
  ['У квітковій крамниці','Склади букет зліва направо. Твоя улюблена квітка в кінці. Ромашка одразу перед нею. Лілія стоїть між тюльпаном і ромашкою.','order',['Тюльпан','Лілія','Ромашка','Троянда']],
  ['Записка флориста','Я залишив замовлення на квіти. Запам’ятай послідовність, навіть якщо якась квітка повториться.','memory',['Троянда','Ірис','Півонія','Лілія'],5],
  ['Загублена стрічка','Забери ключ від скриньки й донеси його до подарунка. Крок назад дозволений.','route',['S#..G','...#.','.###.','..K..'],'🎁'],
  ['Танець пальців','Запам’ятай, в якій послідовності я торкаюся твоїх пальців. Потім повтори весь танець.','memory',['Мізинець','Вказівний','Великий','Середній'],5],
  ['Знайомий дотик','Склади дев’ять фрагментів. Почни з деталі, яка має продовження на сусідньому шматочку.','puzzle',3],
  ['Чотири конверти','Відкрий конверти по черзі. Сонце одразу після місяця. Зірка остання. Серце стоїть перед місяцем.','order',['Серце','Місяць','Сонце','Зірка']],
  ['Ключ від останнього листа','Ключ залишився в дальньому куточку. Забери його, а тоді знайди стежку до листа.','route',['S...#G','.##.#.','.#....','...##.','K#....'],'💌'],
  ['Одне серце на двох','Остання листівка має два замочки. Запам’ятай знаки для першого, а тоді склади наш останній кадр.','final',['Сонце','Серце','Троянда','Місяць'],5]
];
function shuffled(values){
  const copy=values.slice();
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
  return copy;
}
function play(){
  const index=all.findIndex(id=>!owned.includes(id));
  if(index<0){unlocked();return}
  const [title,instruction,kind,items,answer]=quests[index], id=all[index];
  const chapter=chapters[Math.floor(index/5)];
  app.innerHTML='<section class="play quest"><div class="script"></div><h2></h2><p class="lead"></p><div class="challenge"><p class="instruction"></p><div class="board"></div><p class="feedback" aria-live="polite"></p></div><p class="progress"></p><div id="album"></div></section>';
  const area=app.querySelector('.board'), feedback=app.querySelector('.feedback');
  app.querySelector('.script').textContent=chapter[0]+' · '+(index+1)+' / 20';
  app.querySelector('h2').textContent=title;
  app.querySelector('.lead').textContent=chapter[1];
  app.querySelectorAll('.quest > :is(h2,.lead)').forEach(floatWords);
  app.querySelector('.instruction').textContent=instruction;
  app.querySelector('.progress').textContent='У твоєму альбомі '+owned.length+' із 20 листівок';
  app.querySelector('#album').append(gallery());
  function win(){
    if(owned.includes(id))return;
    owned.push(id);saveOwned();
    reveal(id);popup.addEventListener('close',()=>{play();window.scrollTo(0,0)},{once:true});
  }
  function button(label,click,parent=area){
    const b=document.createElement('button');b.textContent=label;b.onclick=()=>click(b);parent.append(b);return b
  }
  function sequence(labels, target, done, memory=false){
    let picked=[];
    const options=shuffled(labels.map((_,i)=>i));
    function begin(){
      picked=[];area.replaceChildren();
      feedback.textContent='Обрано 0 із '+target.length;
      for(const i of options)button(labels[i],b=>{
        if(i!==target[picked.length]){
          feedback.textContent=memory?'Спробуй ще раз із першого знака або підглянь записку.':'Цей крок поки не підходить. Перечитай підказку.';
          if(memory)picked=[];
          return
        }
        picked.push(i);
        if(!memory)b.disabled=true;
        feedback.textContent=picked.map(k=>labels[k]).join(' → ');
        if(picked.length===target.length)done()
      });
      if(memory)button('Підглянути записку',peek)
    }
    function peek(){
      area.replaceChildren();feedback.textContent='';
      const note=document.createElement('p');note.className='quest-note';
      note.textContent=target.map(i=>labels[i]).join(' → ');area.append(note);
      button('Запам’ятала',begin)
    }
    if(memory)peek();else begin()
  }
  function mosaic(size){
    area.replaceChildren();area.className='board mosaic';
    const pieces=Array.from({length:size*size},(_,i)=>i);
    const cycle=shuffled(pieces), order=pieces.slice();
    cycle.forEach((slot,i)=>{order[slot]=cycle[(i+1)%cycle.length]});
    let chosen=null;
    area.style.gridTemplateColumns='repeat('+size+',1fr)';
    function draw(){
      area.replaceChildren();
      order.forEach((piece,slot)=>{
        const b=button('',()=>{
          if(chosen===null)chosen=slot;
          else{[order[slot],order[chosen]]=[order[chosen],order[slot]];chosen=null}
          draw();area.children[slot].focus();
          if(order.every((p,i)=>p===i))win()
        });
        b.style.backgroundImage='url(cards/'+id+'.webp)';
        b.style.backgroundSize=size*100+'% '+size*100+'%';
        b.style.backgroundPosition=(piece%size*100/(size-1))+'% '+(Math.floor(piece/size)*100/(size-1))+'%';
        b.setAttribute('aria-label','Місце '+(slot+1)+', фрагмент '+(piece+1));
        b.setAttribute('aria-pressed',String(chosen===slot))
      })
    }draw()
  }
  if(kind==='memory'||kind==='final'){
    const code=Array.from({length:answer},()=>Math.floor(Math.random()*items.length));
    if(code.every(i=>i===code[0]))code[1]=(code[0]+1)%items.length;
    sequence(items,code,()=>{
      if(kind==='memory'){win();return}
      feedback.textContent='Перший замочок відкрито. Міняй фрагменти попарно, щоб зібрати листівку.';
      mosaic(3)
    },true)
  }else if(kind==='order'){
    sequence(items,items.map((_,i)=>i),win)
  }else if(kind==='puzzle'){
    mosaic(items)
  }else if(kind==='route'){
    const map=items.join(''), width=items[0].length;
    let position=map.indexOf('S'), hasKey=false;
    area.classList.add('quest-map');area.style.gridTemplateColumns='repeat('+width+',1fr)';
    const names={'#':'Огорожа','.':'Стежка',S:'Старт',K:'Ключ',G:'Мета'};
    function paint(){
      Array.from(area.children).forEach((b,i)=>{
        const tile=map[i];
        b.textContent=i===position?'💗':tile==='G'?answer:tile==='K'&&!hasKey?'🔑':tile==='#'?'▧':'·';
        b.setAttribute('aria-label',(Math.floor(i/width)+1)+' ряд, '+(i%width+1)+' стовпчик: '+(i===position?'Ти тут':tile==='K'&&hasKey?'Стежка':names[tile]))
      })
    }
    Array.from(map).forEach((tile,i)=>{
      const b=button('',()=>{
        const distance=Math.abs(i%width-position%width)+Math.abs(Math.floor(i/width)-Math.floor(position/width));
        if(distance!==1){feedback.textContent='Обери сусідню клітинку зі спільним боком.';return}
        if(tile==='G'&&map.includes('K')&&!hasKey){feedback.textContent='Спершу забери золотий ключ.';return}
        position=i;if(tile==='K')hasKey=true;paint();
        feedback.textContent=hasKey?'Ключ у тебе. Тепер до мети!':'';
        if(tile==='G')win()
      });b.disabled=tile==='#'
    });paint()
  }
}
function unlocked(){
  try{localStorage.setItem('album-unlocked','1')}catch(e){}
  app.innerHTML='<section class="play unlocked"><div class="script">Усі 20 квестів пройдено!</div><h2>Альбом <em>відкрито</em></h2><p>Ти зібрала всі листівки. Тепер можна переглянути наш альбом від початку до кінця, а в самому кінці на тебе чекає лист.</p><button class="primary" id="openAlbumBtn">Відкрити альбом</button></section>';
  floatWords(app.querySelector('h2'));
  window.albumBurst?.(innerWidth/2,innerHeight/3,40);
  openAlbumBtn.onclick=()=>{albumMusic.openAlbum();showAlbum();window.scrollTo(0,0)};
}
function finish(fromAlbum=false){
  app.innerHTML='<section class="play"><div class="script">Для тебе особисто</div><h2>Останній <em>конверт</em></h2><p>Усі двадцять спогадів уже в альбомі.</p><button id="letterBtn" class="primary">Розпечатати лист</button><article class="letter" hidden><strong>Іринко, з днем народження, моє янголятко!</strong><p>Іноді думаю: як добре, що ти тоді наважилася приїхати. Пам’ятаю, як побачив тебе вперше. Ти трохи соромилася, а я дивився на тебе й думав: «Яка ж вона красива». Потім ми говорили про все на світі. Якби ти зараз спитала, коли я в тебе закохався, я б відповів: ще до тієї розмови.</p><p>Знаєш, чому я корчу ті дурні пики? Мені просто дуже подобається, як ти смієшся. А ще люблю, коли ти називаєш мене зайчиком. Особливо коли лежиш поруч і можна взяти тебе за руку.</p><p>Сонце, бажаю тобі сміливо братися за те, про що ти мрієш, і частіше казати: «У мене вийшло!» Я хочу бути тим, кому ти першому про це розкажеш. А троянди даруватиму й у звичайний день, просто тому, що знаю, як ти любиш квіти.</p><p>Люблю тебе, Іринко. І якби можна було повернутися до тієї першої зустрічі, я б сказав уголос те, що тоді тільки подумав: «Яка ж ти красива».</p><i>Твій зайчик, Олег ♥</i></article><div id="album"></div><button id="again">Зіграти ще раз</button></section>';
  floatWords(app.querySelector('h2'));
  album.append(gallery(fromAlbum?all:owned));letterBtn.onclick=()=>{letterBtn.hidden=true;
    albumMusic.finale();
    const letter = app.querySelector('.letter');
    letter.querySelectorAll('strong,p,i').forEach(floatWords);
    letter.hidden=false;
    for(let i=0;i<16;i++){const heart=document.createElement('span');heart.className='spark';heart.textContent='♥';heart.style.left=(4+Math.random()*91)+'%';heart.style.animationDelay=Math.random()*.35+'s';document.body.append(heart);setTimeout(()=>heart.remove(),2300)}};
  if(fromAlbum){again.textContent='Переглянути альбом знову';again.onclick=()=>{albumMusic.openAlbum();showAlbum()};return}
  again.onclick=()=>{albumMusic.restart();owned=[];saveOwned();play()}
}
document.querySelector('#home').onclick=cover;
