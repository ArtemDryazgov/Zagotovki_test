'use strict';
const treeActions={recipe:1,menu:1,freeze:1,note:1,take:1}; // Legacy backup keys, never award new progress.
const winterDrinks={
  sea:['Облепиховый чай','Заморозь облепиховую основу порциями. Для подачи залей горячей водой и добавь гвоздику.','Т—Ж','https://t-j.ru/oblepiha-tea/','#e9984c'],
  apple:['Пряный яблочный напиток','Охлади и процеди напиток, заморозь порциями. Разморозь в холодильнике и разогрей.','Jessica in the Kitchen','https://jessicainthekitchen.com/warm-spiced-apple-cider/','#d98970'],
  chocolate:['Горячий шоколад','Заморозь порции шоколадной основы. Для напитка размешай порцию в горячем молоке.','Anthony Michael Contrino','https://anthonymichaelcontrino.com/decadent-hot-chocolate/','#b88471'],
  chai:['Масала-чай','Заморозь концентрат без молока кубиками. Добавь горячее молоко при подаче.','Masala and Chai','https://masalaandchai.com/chai-concentrate/','#ba99d3'],
  ginger:['Лимонно-имбирный напиток','Заморозь смесь лимона, имбиря и куркумы в формочке для льда. Для напитка залей кубик горячей водой.','Abel & Cole','https://www.abelandcole.co.uk/recipes/lemon-ginger--turmeric-tea-cubes','#fbd073']
};
const eventArt=(file,classes='')=>`<img class="${classes}" src="./assets/art/${file}.webp" alt="" draggable="false">`;
const winterPetKey=()=>petOk(prefs.pet)?prefs.pet:'cap';
const treeEarn=()=>false;
const undoTreeTake=()=>{};
const treeCount=(h=S.holiday)=>h?.drinks?.length||0;
function treeAtmosphere() {
  const colors=['#ffe2a5','#f8a18e','#a6eee0','#ffcb87'];
  const balls=Array.from({length:13},(_,i)=>`<i style="--bulb:${colors[i%4]};--delay:${i*.38}s;--pos:${i*8.15}%;--drop:${Math.sin(i*.72)*5+8}px"></i>`).join('');
  const flakes=Array.from({length:14},(_,i)=>`<i style="--snow-x:${(i*41+4)%97}%;--snow-y:${(i*23+4)%98}%;--snow-delay:${-i*1.35}s;--snow-speed:${10+i%6}s;--snow-size:${2+i%3}px"></i>`).join('');
  return `<span class="tree-wire" aria-hidden="true"><svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M0 5q35 16 75 4t75 0t75 0t75-5" fill="none" stroke="#603448" stroke-width="1.5"/></svg>${balls}</span><span class="tree-snow" aria-hidden="true">${flakes}</span>`;
}
function treeCover(h=S.holiday) {
  const phase=seasonPhase();
  if (phase==='ended') return '';
  const text=phase==='upcoming'?'До старта':'Событие уже идёт';
  return B(`${treeAtmosphere()}${petOk(prefs.pet)?eventArt('event-pet-'+winterPetKey(),'winter-cover-pet'):''}<span class="winter-cover-copy"><strong>Ёлка на кухне${eventArt('event-title','winter-lettering')}</strong><span>Доставай любимую кружку. Скоро пригодится.</span><small data-season-clock>${E(seasonTime())}</small></span>`,'season','tree-cover winter-cover','',`aria-label="Ёлка на кухне. Доставай любимую кружку. Скоро пригодится. ${text}. ${E(seasonTime())}"`);
}
const eventSpots=[[72,34],[84,48],[60,51],[84,72],[62,74]];
function treeScreen() {
  const h=S.holiday;
  if (!seasonOpen()) return H('Ёлка на кухне','home')+`<p>${E(seasonTime())}</p>`;
  const count=treeCount(h), decorated=h.slots.filter(Boolean).length;
  const waiting=h.drinks.filter(id=>!h.slots.includes(id));
  const slots=eventSpots.map(([x,y],j)=>{
    const id=h.slots[j], d=winterDrinks[id];
    const label=d?`${d[0]}. Украшение висит`:`Ветка ${j+1}: ${waiting.length?'повесить кружку':'пока пусто'}`;
    const content=d?'<span class="winter-mug" aria-hidden="true">❄</span>':`<span aria-hidden="true">${waiting.length?'+':'·'}</span>`;
    return `<button data-a="winterSlot" data-id="${j}" aria-label="${E(label)}" ${!d&&!waiting.length?'disabled':''} class="winter-slot ${d?'has-mug':''}" style="--spot-x:${x}%;--spot-y:${y}%;--mug:${d?.[4]||'#e3d2a4'}">${content}</button>`;
  }).join('');
  return `<div class="winter-event">${H('Ёлка на кухне','home')}<p class="winter-event-clock" data-season-clock>${E(seasonTime())}</p>
    <div class="tree-cover winter-stage">${treeAtmosphere()}${petOk(prefs.pet)?eventArt('event-pet-'+winterPetKey(),'winter-stage-pet'):''}<span class="winter-star ${count===5?'is-lit':''}" role="img" aria-label="${count===5?'Звезда горит':'Звезда ещё не горит'}">★</span>${slots}</div>
    <div class="winter-progress"><strong>Напитки: ${count} из 5</strong><span>На ёлке: ${decorated} из 5</span></div>
    <p class="winter-instruction">${waiting.length?'Нажми на свободную ветку и выбери кружку.':count===5?'Все пять напитков готовы, звезда загорелась!':'Заготовь зимний напиток, чтобы получить кружку для ёлки.'}</p>
    <section class="winter-reward">${eventArt('event-outfit-'+winterPetKey(),'winter-reward-pet')}<div><small>НАГРАДА</small><h2>Зимний пекарь</h2><p>${h.baker?'Наряд открыт и сохранён в гардеробе.':'Заморозь три разных зимних напитка, чтобы открыть наряд.'}</p>${h.baker?B(prefs.skin==='baker'?'Наряд надет':'Надеть наряд','winterWear','winter-chip','',prefs.skin==='baker'?'disabled':''):''}</div></section>
    ${!h.baker&&(h.done.length||h.marks.length)?'<p class="winter-old">Прежний прогресс сохранён отдельно. В новом задании считаются только зимние напитки.</p>':''}
    <section class="winter-drinks"><h2>Зимние напитки</h2>${Object.entries(winterDrinks).map(([id,d])=>B(`${eventArt('event-drink-'+id,'winter-drink-photo')}<span><strong>${E(d[0])}</strong><small>${h.drinks.includes(id)?(h.slots.includes(id)?'Кружка на ёлке':'Кружка готова'):'Открыть рецепт'}</small></span><i aria-hidden="true">›</i>`,'winterDrink','winter-drink',id)).join('')}</section></div>`;
}
function winterDrink(id) {
  const d=winterDrinks[id]; if(!d)return;
  sheet(d[0],`<div class="winter-detail">${eventArt('event-drink-'+id,'winter-detail-photo')}<p>${E(d[1])}</p><p><a href="${d[3]}" target="_blank" rel="noopener noreferrer">Оригинальный рецепт: ${E(d[2])}</a></p>
  <form id="winterFreeze" data-id="${id}">${field('n','Сколько порций уже заморожено?',1,999,1)}${submit('Добавить в морозилку')}</form><small>${S.holiday.drinks.includes(id)?'Новая партия попадёт в морозилку. Вторая кружка за тот же напиток не появится.':'Отмечай после заморозки. Первая партия даст кружку для ёлки.'}</small></div>`,'winter-sheet');
}
function winterFreeze(id,n) {
  if(T||!seasonOpen()||V!=='season'||!Object.hasOwn(winterDrinks,id)||!Number.isInteger(n)||n<1||n>999)return;
  const h=S.holiday, first=!h.drinks.includes(id);
  if(first)h.drinks.push(id);
  const unlock=first&&!h.baker&&treeCount()>=3;
  if(unlock)h.baker=true;
  const awards=awardState(); newMedal('freezer',++awards.freezer);
  const display=winterDrinks[id][0];
  addStock('winter-drink-'+id,display,n,localDate());
  D.close();render();
  toast(unlock?'Партия в морозилке. Наряд «Зимний пекарь» открыт!':first?'Партия в морозилке. Теперь можно повесить кружку.':'Партия добавлена в морозилку.');
}
function winterSlot(raw) {
  if(!/^[0-4]$/.test(raw))return;
  const slot=Number(raw), h=S.holiday, d=winterDrinks[h.slots[slot]];
  if(d){toast(d[0]+' уже на ёлке.');return;}
  const choices=h.drinks.filter(id=>!h.slots.includes(id)); if(!choices.length)return;
  sheet('Какую кружку повесить?',choices.map(id=>B(E(winterDrinks[id][0]),'winterHang','soft action',slot+':'+id)).join(''),'winter-sheet');
}
function winterHang(raw) {
  const m=/^([0-4]):([a-z]+)$/.exec(raw); if(!m)return;
  const [,slot,id]=m,h=S.holiday;
  if(h.slots[slot]||!h.drinks.includes(id)||h.slots.includes(id))return;
  h.slots[slot]=id;save();D.close();render();
  A.querySelector(`.winter-slot[data-id="${slot}"]`)?.focus({preventScroll:true});
  toast('Кружка на ёлке!');
}
let treeObserver=null;
function setupTreeMotion() {
  treeObserver?.disconnect();
  const scenes=A.querySelectorAll('.tree-cover');
  for(const el of scenes) {
    const title=el.querySelector('.winter-lettering');
    if(title?.complete && title.naturalWidth)el.classList.add('has-lettering');
    else title?.addEventListener('load',()=>el.classList.add('has-lettering'),{once:true});
  }
  if (!scenes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  treeObserver=typeof IntersectionObserver==='function'
    ? new IntersectionObserver(items=>items.forEach(entry=>entry.target.classList.toggle('tree-motion',entry.isIntersecting))) : null;
  scenes.forEach(el=>{
    if (treeObserver) treeObserver.observe(el); else el.classList.add('tree-motion');
    let touchX=null;
    const drift=x=>el.style.setProperty('--drift',`${Math.max(-20,Math.min(20,x))}px`);
    el.addEventListener('pointerdown',ev=>{
      const rect=el.getBoundingClientRect();
      drift((ev.clientX-rect.left-rect.width*.5)*.25);
    },{passive:true});
    el.addEventListener('pointermove',ev=>{
      if (!el.classList.contains('tree-motion')) return;
      const rect=el.getBoundingClientRect();
      drift((ev.clientX-rect.left-rect.width*.5)*.24);
    },{passive:true});
    el.addEventListener('pointerleave',()=>drift(0),{passive:true});
    el.addEventListener('touchstart',ev=>{touchX=ev.touches[0]?.clientX??null;},{passive:true});
    el.addEventListener('touchmove',ev=>{if(touchX!==null) drift(((ev.touches[0]?.clientX??touchX)-touchX)*.65);},{passive:true});
    el.addEventListener('touchend',()=>{touchX=null;drift(0);},{passive:true});
  });
}
const hallHue = {recipes:'peach',plan:'lilac',cooking:'yellow',freezer:'blue'};
const hallActions = {recipes:'recipes',plan:'plan',cooking:'plan',freezer:'freezer'};
const hallMeaning = {recipes:'Сохранить рецепты',plan:'Завершить меню',cooking:'Приготовить партии',freezer:'Заморозить партии'};
function hallMark(key, n) {
  const marks={recipes:'<path d="M7 6h21v25H7zM11 12h13m-13 6h13m-13 6h8" />',plan:'<rect x="7" y="7" width="21" height="23" rx="3"/><path d="m11 18 4 4 9-10" />',cooking:'<ellipse cx="16" cy="19" rx="11" ry="8"/><path d="m23 13 8-8M12 19h8m-4-4v8"/>',freezer:'<path d="M17 5v27M5 11l24 15M5 26l24-15M14 8l3 3 3-3m-6 21 3-3 3 3"/>'};
  return `<span class="hall-symbol hall-symbol-${key}" aria-hidden="true"><span class="hall-symbol-spark" aria-hidden="true"></span><svg viewBox="0 0 36 36">${marks[key]}</svg><b>${n}</b></span>`;
}
function hallEntries(a) {
  return Object.entries(awardGroups).flatMap(([key,[group,, , names]])=>milestones.map((n,j)=>{
    const total=key==='recipes' ? a.recipes.length : a[key];
    return {key,group,n,j,total,name:names[j],won:total>=n};
  }));
}
function hallStudio() {
  const rows=hallEntries(T ? real.awards : awardState());
  const won=rows.filter(x=>x.won).length;
  const next=rows.filter(x=>!x.won).sort((a,b)=>(a.n-a.total)-(b.n-b.total))[0];
  const quick=next ? `<div class="studio-hall-next"><small>БЛИЖАЙШАЯ НАГРАДА</small><h2>${E(next.name)}</h2><p>${E(awardGoal(next.key,next.n))} · ${next.total} из ${next.n}</p><progress value="${next.total}" max="${next.n}" aria-label="Прогресс"></progress>${T ? '' : act({recipes:'Открыть рецепты',plan:'Открыть меню',cooking:'К готовке',freezer:'Открыть морозилку'}[next.key],hallActions[next.key],'soft')}</div>` : '';
  return H('Зал славы',T?'':'home')+
    `<div class="studio-intro studio-lilac studio-hall-intro"><div><small>ТВОИ МЕДАЛИ</small><h2>${won} из ${rows.length}</h2></div>${artAsset('award')?artImage(artAsset('award'),'dish-art recipe-cover-picture'):hallMark('cooking',won)}</div>${quick}`+
    Object.keys(awardGroups).map(key=>`<section class="studio-hall-group"><h2>${E(awardGroups[key][0])}</h2><div class="studio-medals">${rows.filter(x=>x.key===key).map(x=>B(`${hallMark(key,x.n)}<strong>${E(x.name)}</strong><small>${x.won?'Получено':Math.min(x.total,x.n)+' из '+x.n}</small>`,'hallMedal',`studio-medal studio-${hallHue[key]}${x.won?' is-won':' is-locked'}`,key+':'+x.j)).join('')}</div></section>`).join('');
}
function hallDetail(id) {
  const [key,j]=id.split(':');
  const x=hallEntries(T?real.awards:awardState()).find(m=>m.key===key&&String(m.j)===j);
  if (!x) return;
  sheet(x.name,`<div class="studio-intro studio-${hallHue[key]}">${hallMark(key,x.n)}<div><strong>${x.won?'Получено':Math.min(x.total,x.n)+' из '+x.n}</strong><p>${E(awardGoal(key,x.n))}</p></div></div><progress value="${Math.min(x.total,x.n)}" max="${x.n}" aria-label="Прогресс"></progress>`);
}
const localDailySeed = date => Date.parse(date+'T00:00:00Z')/864e5;
function dailyStarter() {
  const options = Object.keys(studioRecipes).filter(k=>k!=='sauce'&&!hiddenStudioRecipes.has(k)).map(k=>[k,'studioRecipe',studioRecipes[k].name])
    .concat(Object.entries(studioPlans).map(([k,p])=>[k,'studioPlan',p.name]));
  return options[((localDailySeed(localDate())%options.length)+options.length)%options.length];
}
