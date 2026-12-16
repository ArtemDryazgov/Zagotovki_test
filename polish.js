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
  return B(`${treeAtmosphere()}${petOk(prefs.pet)?winterScenePet('winter-cover-pet'):''}<span class="winter-cover-copy"><strong>Ёлка на кухне${eventArt('event-title','winter-lettering')}</strong><span>Доставай любимую кружку. Скоро пригодится.</span><small data-season-clock>${E(seasonTime())}</small></span>`,'season','tree-cover winter-cover','',`aria-label="Ёлка на кухне. Доставай любимую кружку. Скоро пригодится. ${text}. ${E(seasonTime())}"`);
}
const eventSpots=[[72,34],[84,48],[60,51],[84,72],[62,74]];
function treeScreen() {
  const h=S.holiday, now=new Date(), phase=seasonPhase(now);
  if (phase==='upcoming') return `<div class="winter-event winter-preview">
    ${H('Ёлка на кухне','home')}
    <div class="tree-cover winter-stage winter-preview-stage" aria-hidden="true">${treeAtmosphere()}</div>
    <section class="winter-preview-info" aria-label="Начало события">
      <p class="winter-teaser">Доставай любимую кружку. Скоро пригодится.</p>
      <p class="winter-countdown-label">До начала</p>
      <p class="winter-countdown" role="timer" aria-label="Время до начала" data-season-kickoff>${E(seasonKickoffCountdown(now))}</p>
      <time datetime="${holidayStart.toISOString()}">${E(seasonKickoffDate())} по местному времени</time>
    </section>
  </div>`;
  if (phase==='ended') return `<div class="winter-event">${H('Ёлка на кухне','home')}<p class="winter-event-clock">${E(seasonTime(now))}</p></div>`;
  const count=treeCount(h), decorated=h.slots.filter(Boolean).length;
  const waiting=h.drinks.filter(id=>!h.slots.includes(id));
  const slots=eventSpots.map(([x,y],j)=>{
    const id=h.slots[j], d=winterDrinks[id];
    const label=d?`${d[0]}. Украшение висит`:`Ветка ${j+1}: ${waiting.length?'повесить кружку':'пока пусто'}`;
    const content=d?'<span class="winter-mug" aria-hidden="true">❄</span>':`<span aria-hidden="true">${waiting.length?'+':'·'}</span>`;
    return `<button data-a="winterSlot" data-id="${j}" aria-label="${E(label)}" ${!d&&!waiting.length?'disabled':''} class="winter-slot ${d?'has-mug':''}" style="--spot-x:${x}%;--spot-y:${y}%;--mug:${d?.[4]||'#e3d2a4'}">${content}</button>`;
  }).join('');
  return `<div class="winter-event">${H('Ёлка на кухне','home')}<p class="winter-event-clock" data-season-clock>${E(seasonTime())}</p>
    <div class="tree-cover winter-stage">${treeAtmosphere()}${petOk(prefs.pet)?winterScenePet('winter-stage-pet'):''}<span class="winter-star ${count===5?'is-lit':''}" role="img" aria-label="${count===5?'Звезда горит':'Звезда ещё не горит'}">★</span>${slots}</div>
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
const hallMotifs74={
 recipes:[
  '<path d="M8 5h14l5 5v21H8zM21 5v7h6M12 16h10m-10 5h10m-10 5h6"/>',
  '<path d="m9 10 5-6 14 5M5 13l4-7m1 6h20v18H10zM20 24c-9-5-4-10 0-5 4-5 9 0 0 5Z"/>',
  '<path d="M5 9h12v18H5zM19 11h12v18H19zM8 14l2 2 4-4m-6 9h5m8-3h7m-7 4h7m-7 4h5"/>',
  '<path d="M18 10C14 6 9 5 4 7v21c5-2 10-1 14 3 4-4 9-5 14-3V7c-5-2-10-1-14 3Zm0 0v21M8 13l6 1m-6 5 6 1m8-6 6-1m-6 7 6-1"/>',
  '<path d="M5 12h26v17H5zM7 12V6h9l3 6m1-1V5h8v6m-15 6h10v6H13z"/>',
  '<path d="M4 23h27v6H4zM7 16h23v7H7zm-2-7h25v7H5zm2 17h16m-12-7h15M10 12h15M27 5l2 2 2-2"/>'
 ],
 plan:[
  '<path d="M7 8h22v22H7zM12 5v6m12-6v6M7 14h22m-17 8 4 4 8-8"/>',
  '<path d="M5 15h25v15H5zM8 15V8h8l3 7m1-1V6h8v8m-17 6h13m-13 5h9"/>',
  '<rect x="4" y="8" width="28" height="22" rx="3"/><path d="M4 14h28M11 5v6m14-6v6M9 19h2m5 0h2m6 0h2M9 24h2m5 0h2m6 0h2"/>',
  '<path d="M7 7h20v23H7zM13 5h8v5h-8zM11 16l2 2 3-4m3 3h4m-12 6 2 2 3-4m3 3h4"/>',
  '<path d="M4 12l9 5 5-10 5 10 9-5-4 15H8zM8 31h20"/><circle cx="18" cy="5" r="1"/>',
  '<path d="M10 6h16v6a8 8 0 0 1-16 0zM10 9H5v4a5 5 0 0 0 7 4m14-8h5v4a5 5 0 0 1-7 4M18 21v7m-6 2h12"/>'
 ],
 cooking:[
  '<path d="M7 18h22v8a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4zM4 19h3m22 0h3m-25-5h22m-14-2a3 3 0 0 1 6 0M14 8l2-4m6 4 2-4"/>',
  '<path d="m13 5-1 8-4 3v15h20V16l-4-3-1-8H13Zm0 0q5 9 10 0M14 21h8v6h-8zM8 20l-4 3m24-3 4 3"/>',
  '<path d="M19 30c-10-4-11-10-5-17 0 5 3 6 3 6-1-5 3-8 5-14 0 7 7 11 7 17 0 5-4 8-10 8zm0 0c-3-3-3-7 2-10 1 5 4 6 1 10"/>',
  '<path d="m7 29 15-15m-4-4 5-5c6-4 11 1 7 7l-5 5c-3 3-10-4-7-7Zm3 1 6-4m-4 7 6-5M4 27l5 5"/>',
  '<path d="M8 22a7 7 0 0 1-3-11c3-4 6-3 8-2a6 6 0 0 1 10 0c3-1 6-1 8 2a7 7 0 0 1-3 11l-1 7H9zM9 25h18m-14-9 2 6m8-6-2 6"/>',
  '<path d="M3 27h30m-25-4c0-6 5-10 10-10s10 4 10 10zm10-11V9m-3 0h6M6 8l2-2m22 2-2-2M6 31h24"/>'
 ],
 freezer:[
  '<path d="M5 13h26v5H5zm3 5h20l-2 12H10zm11 4v5m-2-3 4 2m-4 0 4-2"/>',
  '<path d="M4 8v22h28V8M4 21h28M9 11h6v9H9zm12 1h7v8h-7zM10 25h15"/>',
  '<path d="m18 4 12 13-12 15L6 17 18 4Zm0 0v28M6 17h24M5 7v4M3 9h4m23 17v4m-2-2h4"/>',
  '<path d="M6 11h24v17H6zM6 11l5-4h14l5 4M11 16h14M11 23h6m4 0h4M10 31v-3m16 3v-3"/>',
  '<path d="M6 13h24v18H6zM3 8h30v5H3zm9 10h12m-12 5h12m-12 4h7M12 8V5h12v3"/>',
  '<path d="M5 13h26v17H5zM3 8h30v5H3zm15 17c-10-5-5-13 0-7 5-6 10 2 0 7ZM14 8c-5-5 2-7 4 0 2-7 9-5 4 0"/>'
 ]};
function hallMark(key, n) {
  const j=milestones.indexOf(n), motif=hallMotifs74[key]?.[j] || hallMotifs74.cooking[4];
  return `<span class="hall-symbol hall-symbol-${key}" aria-hidden="true"><span class="hall-symbol-spark"></span><svg viewBox="0 0 36 36">${motif}</svg>${j>=0?`<b>${n}</b>`:''}</span>`;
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

function winterScenePet(cls) {
  const key=winterPetKey();
  return artImage(petArt(key,'base',currentPetSkin() || 'baker'),cls);
}
