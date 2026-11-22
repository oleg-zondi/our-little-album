const chapters = [
  ['Усміхнись мені','Можна зробити серйозне обличчя для фото. Але ми обоє знаємо, чим це зазвичай закінчується.', ['7a33','03b8','9891','865f','a329']],
  ['Ще хвилинку','Коли ти поруч, я завжди знаходжу причину затриматися. Хоча б заради ще одного поцілунку.', ['c201','2a11','b552','8d35','3b1d']],
  ['Дорогою до тебе','Спершу задивляюся на тебе в дзеркалі. Потім бачу букет і вже уявляю твою усмішку.', ['67ae','62eb','8707','2569','5819']],
  ['Рука в руці','А тут можна обійтися без слів. Здається, наші руки вже знають усю історію напам’ять.', ['6eb1','f865','e5cc','ddff','ac4e']]
];
const all=chapters.flatMap(c=>c[2]);
let owned=[];
const app=document.querySelector('#app'), popup=document.querySelector('#popup');
let slideshowTimer;
function cover(){
  clearInterval(slideshowTimer);
  app.innerHTML='<section class="hero"><div><div class="script">З днем народження, кохана!</div><h1>Наш маленький<br><em>альбом</em></h1><p>Іринко, ця пісня і двадцять наших маленьких історій — для тебе. А наприкінці я залишив тобі лист.</p><button class="primary" id="start">Відкрити альбом</button> <button id="games">Грати у квести</button></div><div class="heroart"><img src="cards/2a11.webp" alt="Ми удвох на листівці «Любов — це…»"><span class="tape"></span></div></section>';
  app.querySelectorAll('.hero :is(.script,h1,p)').forEach(floatWords);
  start.onclick=()=>{albumMusic.openAlbum();showAlbum()};
  document.getElementById('games').onclick=()=>{albumMusic.begin();play()};
}
function reveal(id){prize.src='cards/'+id+'.webp';popup.showModal()}
document.querySelector('#close').onclick=()=>popup.close();
function gallery(cards=owned){
  const group=document.createElement('div');group.className='collection';
  for(const [i,id] of cards.entries()){const btn=document.createElement('button');btn.innerHTML='<img alt="Переглянути листівку '+(i+1)+'" src="cards/'+id+'.webp">';btn.onclick=()=>reveal(id);group.append(btn)}
  return group
}
const quests = [
  ['Злови мою усмішку','Знайди три усміхнені личка серед серйозних.','collect',['🙂','😌','😄','😐','😆','😴'],[0,2,4]],
  ['Кумедний портрет','Склади мій портрет: вибери очі, а потім усмішку.','sequence',['👀','👃','👄'],[0,2]],
  ['Промінчик','Посунь сонечко до позначки, щоб засвітити наш кадр.','slider',72,'☀'],
  ['Вечір в одному кадрі','Збери фразу, яку я сказав би фотографу. Почни з «Ще».','words',['Ще','одне','селфі']],
  ['Повітряна пошта','Достав цьом через дві подушки. Торкайся слідів від одного сердечка до трьох.','sequence',['♥','♥♥','♥♥♥'],[0,1,2]],
  ['Затишний куточок','Склади мозаїку: торкнися двох фрагментів, щоб поміняти їх місцями.','puzzle'],
  ['Ще трішечки','Переведи хвилинну стрілку з 00 на 01.','clock'],
  ['Маленьке послання','Склади записку. Почни зі слова «Чекаю».','words',['Чекаю','на','поцілунок']],
  ['Тихий поцілунок','Збери три місяці, поки навколо сплять зірки.','collect',['☾','✦','☽','✧','🌙','★'],[0,2,4]],
  ['Ку-ку!','Яка деталь із нашого кадру ховається за шторкою? Відсунь її до краю.','curtain'],
  ['У дзеркалі','Збери відображення: вибери два шматочки, щоб поміняти їх місцями.','puzzle'],
  ['Дорога вдвох','Проклади маршрут: спершу ключ, потім машина, а тоді дім.','sequence',['🔑','🚗','🏡','🚲'],[0,1,2]],
  ['Букет для тебе','Збери в букет троянду, ромашку й тюльпан.','collect',['🌹','🍃','🌼','🌷','🍂','🌿'],[0,2,3]],
  ['Ведмедик на варті','Розстав подарунки: посередині букет, ліворуч ведмедик, праворуч пакунок. Обирай зліва направо.','sequence',['🧸','💐','🎁'],[0,1,2]],
  ['Тепло долоні','Пересунь долоньку до позначки зустрічі.','slider',65,'✋'],
  ['Танець пальців','Повтори маленький танець: мізинець, великий, вказівний.','sequence',['Мізинець','Великий','Вказівний','Середній'],[0,1,2]],
  ['Знайомий дотик','Упізнаєш цей момент за фрагментами? Збери квадрат, міняючи шматочки попарно.','puzzle'],
  ['Наш тихий пароль','Склади повідомлення, яке можна передати одним стиском руки. Почни з «Я».','words',['Я','тут','поруч']],
  ['Ще один дотик','Знайди усі три сердечка, заховані між зірками.','collect',['♡','☆','♥','✶','💗','★'],[0,2,4]],
  ['Одне серце на двох','Зсунь половинки нашого серця разом.','heart']
];
function shuffled(values){
  const copy=values.slice();
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
  return copy;
}
function play(){
  const index=all.findIndex(id=>!owned.includes(id));
  if(index<0){finish();return}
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
    owned.push(id);
    reveal(id);popup.addEventListener('close',()=>{play();window.scrollTo(0,0)},{once:true});
  }
  function button(label,click,parent=area){
    const b=document.createElement('button');b.textContent=label;b.onclick=()=>click(b);parent.append(b);return b
  }
  if(['sequence','collect','words'].includes(kind)){
    const goal=kind==='words'?items.map((_,i)=>i):answer;
    const picked=[];
    for(const i of shuffled(items.map((_,i)=>i))){
      button(items[i],b=>{
        if(!(kind==='collect'?goal.includes(i):goal[picked.length]===i)){
          feedback.textContent=kind==='collect'?'Пошукай ще. Уже зібране лишається в тебе.':'Спробуй інший наступний крок.';return
        }
        b.disabled=true;picked.push(i);
        feedback.textContent=kind==='words'?picked.map(k=>items[k]).join(' '):'Готово '+picked.length+' із '+goal.length;
        if(picked.length===goal.length)win()
      })
    }
  }else if(kind==='puzzle'){
    const order=[1,0,3,2];let chosen=null;
    area.classList.add('mosaic');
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
        b.style.backgroundPosition=(piece%2*100)+'% '+(Math.floor(piece/2)*100)+'%';
        b.setAttribute('aria-label','Місце '+(slot+1)+', фрагмент '+(piece+1));
        b.setAttribute('aria-pressed',String(chosen===slot))
      })
    }draw()
  }else if(kind==='clock'){
    const dial=document.createElement('output');dial.textContent='00 хв';area.append(dial);
    let minutes=0;
    for(const [label,change] of [['−1 хв',-1],['+1 хв',1]])button(label,()=>{minutes=(minutes+change+60)%60;dial.textContent=String(minutes).padStart(2,'0')+' хв';if(minutes===1)win()});
  }else{
    area.classList.add('sliderGame');
    const scene=document.createElement('div');scene.className='scene '+kind;area.append(scene);
    const input=document.createElement('input');input.type='range';input.min=0;input.max=100;input.value=0;input.setAttribute('aria-label',instruction);area.append(input);
    if(kind==='heart'||kind==='curtain'){
      scene.style.setProperty('--art','url(cards/'+id+'.webp)');
      scene.innerHTML='<i></i><i></i>'
    }else{
      scene.innerHTML='<span></span><b>♡</b>';scene.firstChild.textContent=answer;
      scene.lastChild.style.left=items+'%';
    }
    function adjust(){
      const n=Number(input.value);
      scene.style.setProperty('--gap',((100-n)*.5)+'%');scene.style.setProperty('--slide',n+'%');
      if(kind==='slider'){scene.firstChild.style.left=n+'%';feedback.textContent=Math.abs(n-items)<=5?'На місці!':n<items?'Трохи правіше.':'Трохи лівіше.'}
      else feedback.textContent=n+'%';
    }
    input.oninput=adjust;adjust();
    button(kind==='heart'?'З’єднати серце':kind==='curtain'?'Зазирнути':'Зафіксувати',()=>{
      if(kind==='slider'?Math.abs(Number(input.value)-items)<=5:Number(input.value)>=97)win();
      else feedback.textContent=kind==='slider'?'Сумісти символ із сердечком.':'Посунь повзунок до правого краю.'
    })
  }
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
  again.onclick=()=>{albumMusic.restart();owned=[];play()}
}
document.querySelector('#home').onclick=cover;
