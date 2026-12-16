'use strict';
const treeActions = {
  recipe:{text:'Сохрани рецепт', icon:'📖'},
  menu:{text:'Добавь блюдо в меню',icon:'🗒️'},
  freeze:{text:'Заморозь подписанную партию',icon:'❄️'},
  note:{text:'Оставь заметку после готовки',icon:'✎'},
  take:{text:'Достань порцию',icon:'★'}
};
function treeCount(h=S.holiday) {
  return Math.min(3, (h?.done?.length || 0) + (h?.marks?.length || 0));
}
function treeEarn(key, data=S) {
  if (T || !seasonOpen() || !Object.hasOwn(treeActions,key)) return false;
  const h=data.holiday;
  if (!h || h.unlocked || h.marks.includes(key)) return false;
  h.marks.push(key);
  if (treeCount(h)>=3) {
    h.unlocked = true;
    if (prefs.talk === false || !petOk(prefs.pet)) toast('Ёлка готова! Зимний наряд открыт.');
    else noteAwards([], 'Ёлка готова!', 'Зимний наряд ждёт в гардеробе.');
  }
  return true;
}
function treeScene(n, showReward) {
  const x = petOk(prefs.pet) ? studioPet(prefs.pet, showReward?'cheer':'tag', 'winter') : '';
  return `<span class="tree-art ${artAsset('season')?'tree-rendered':''}" aria-hidden="true"><svg viewBox="0 0 170 178" class="tree-spruce">
    <ellipse cx="93" cy="158" rx="65" ry="13" fill="#63314b" opacity=".17"/><path d="M75 132h30l-5 29H80Z" fill="#a77250" stroke="#573e45" stroke-width="2"/>
    <path d="M90 13c6 21 24 48 39 61-9 4-16 5-24 0 15 23 32 41 43 48-7 7-20 8-33 1 11 14 24 24 35 27-16 10-29 8-41 0-13 9-27 9-38 0-12 8-24 9-42 0 13-7 23-15 35-27-12 5-23 5-31-1 14-9 27-27 40-48-8 4-16 4-24 0 19-17 36-42 41-61Z" fill="#588873" stroke="#34584c" stroke-width="3"/>
    <path d="M90 28c-7 21-18 33-27 40m30 7c17 23 29 33 37 39m-56-9c-10 15-24 29-34 34m49-17c8 11 20 24 37 27" fill="none" stroke="#8eb29b" stroke-width="4" stroke-linecap="round"/>
    ${n>0?'<circle cx="69" cy="105" r="8" fill="#f3bf63"/>':''}${n>1?'<circle cx="109" cy="118" r="8" fill="#ed8191"/>':''}${n>2?'<path d="m90 3 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#ffe698"/>':''}
  </svg>${x}</span>`;
}
function treeAtmosphere() {
  const colors=['#ffe2a5','#f8a18e','#a6eee0','#ffcb87'];
  const balls=Array.from({length:13},(_,i)=>`<i style="--bulb:${colors[i%4]};--delay:${i*.38}s;--pos:${i*8.15}%;--drop:${Math.sin(i*.72)*5+8}px"></i>`).join('');
  const flakes=Array.from({length:14},(_,i)=>`<i style="--snow-x:${(i*41+4)%97}%;--snow-y:${(i*23+4)%98}%;--snow-delay:${-i*1.35}s;--snow-speed:${10+i%6}s;--snow-size:${2+i%3}px"></i>`).join('');
  return `<span class="tree-wire" aria-hidden="true"><svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M0 5q35 16 75 4t75 0t75 0t75-5" fill="none" stroke="#603448" stroke-width="1.5"/></svg>${balls}</span><span class="tree-snow" aria-hidden="true">${flakes}</span>`;
}
function treeCover(h=S.holiday) {
  const phase=seasonPhase();
  if (phase==='ended') return '';
  const count=treeCount(h);
  const started=phase!=='upcoming';
  return B(`${treeAtmosphere()}${treeScene(started?count:0,started&&h.unlocked)}<span class="tree-copy"><strong>Ёлка на кухне</strong><small>${started?(h.unlocked?'Ёлка готова':`${count} из 3 украшений`):seasonTime()}</small></span>`,'season','tree-cover studio-rose');
}
function treeScreen() {
  const h=S.holiday, phase=seasonPhase();
  if (phase==='upcoming') return H('Ёлка на кухне','home')+
    `<div class="tree-cover tree-screen" data-tree-static>${treeAtmosphere()}${treeScene(0,false)}<span class="tree-copy"><strong>Скоро праздник</strong><small data-season-clock>${E(seasonTime())}</small></span></div>`;
  if (phase==='ended') return H('Ёлка на кухне','home')+
    `<div class="tree-cover tree-screen" data-tree-static>${treeScene(treeCount(),h.unlocked)}<span class="tree-copy"><strong>Событие завершилось</strong><small>${h.unlocked?'Наряд сохранён':'Спасибо, что заглянул'}</small></span></div>`;
  return H('Ёлка на кухне','home')+
    `<div class="tree-cover tree-screen" data-tree-static>${treeAtmosphere()}${treeScene(treeCount(),h.unlocked)}<span class="tree-copy"><strong>${h.unlocked?'Ёлка готова!':treeCount()+' из 3 украшений'}</strong><small data-season-clock>${E(seasonTime())}</small></span></div>
    <section class="tree-quests"><h2>Выбери любые три</h2><p>За каждое разное действие — одна игрушка. Собери три и открой зимний наряд питомца.</p>
    ${h.done.length && !h.unlocked ? `<p class="tree-legacy">Прежний прогресс сохранён: ${h.done.length} из 3.</p>` : ''}
    <ul>${Object.entries(treeActions).map(([k,a])=>`<li><span aria-hidden="true">${a.icon}</span><strong>${E(a.text)}</strong><small>${h.marks.includes(k)?'Готово':'·'}</small></li>`).join('')}</ul>
    ${h.unlocked ? act(petOk(prefs.pet)?'Примерить зимний наряд':'Выбрать питомца','tryWinter') : ''}</section>`;
}
let treeObserver=null;
function setupTreeMotion() {
  treeObserver?.disconnect();
  const scenes=A.querySelectorAll('.tree-cover');
  if (!scenes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  treeObserver=typeof IntersectionObserver==='function'
    ? new IntersectionObserver(items=>items.forEach(entry=>entry.target.classList.toggle('tree-motion',entry.isIntersecting))) : null;
  scenes.forEach(el=>{
    if (treeObserver) treeObserver.observe(el); else el.classList.add('tree-motion');
    let touchX=null;
    const drift=x=>el.style.setProperty('--drift',`${Math.max(-20,Math.min(20,x))}px`);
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
  return `<span class="hall-symbol" aria-hidden="true"><svg viewBox="0 0 36 36">${marks[key]}</svg><b>${n}</b></span>`;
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
function undoTreeTake(earned) {
  if (!earned || !S.holiday?.marks.includes('take')) return;
  S.holiday.marks = S.holiday.marks.filter(k=>k!=='take');
  if (treeCount()<3) {
    S.holiday.unlocked=false;
    if (prefs.skin==='winter') setPetPrefs({...prefs,skin:''});
  }
}
