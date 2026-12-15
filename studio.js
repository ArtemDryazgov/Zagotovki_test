'use strict';
// Editorial data is read-only. Recipes become personal records only after explicit selection.
const BB = 'https://www.budgetbytes.com/';
const USDA = 'https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety';
const studioDate = '16.12.2026';
const studioRecipes = {
  syr: {name:'Сырники', n:10, yield:'10 сырников', art:1, hue:'peach', author:'karimovro44, Гастрономъ', url:'https://www.gastronom.ru/recipe/48709/syrniki',
    ins:[['Творог',500,'г'],['Яйца',1,'шт.'],['Сахар',4,'ст. л.'],['Мука пшеничная',4,'ст. л.']],
    steps:['Разомните творог и вмешайте яйцо.','Постепенно добавьте сахар и муку. Сформируйте 10 сырников. Дополнительно пригодится немного муки для обсыпки.','Обжарьте с обеих сторон на среднем огне; масло для сковороды по необходимости.']},
  pancakes: {name:'Панкейки', n:12, yield:'12 панкейков', art:1, hue:'yellow', author:'King Arthur Baking', url:'https://www.kingarthurbaking.com/recipes/simply-perfect-pancakes-recipe',
    ins:[['Яйца',2,'шт.'],['Молоко',283,'г'],['Масло сливочное',43,'г'],['Мука пшеничная',180,'г'],['Соль',.75,'ч. л.'],['Разрыхлитель',2,'ч. л.'],['Сахар',25,'г']],
    steps:['Взбейте яйца с молоком до пены. Введите растопленное масло.','Соедините сухие ингредиенты и недолго перемешайте с молочной смесью. Дайте тесту постоять 15 минут.','Жарьте порциями на разогретой, слегка смазанной сковороде. Переверните, когда сверху появятся пузырьки, а края схватятся.']},
  oats: {name:'Банановая овсяная запеканка', n:6, yield:'6 порций', art:6, hue:'lilac', author:'Beth Moncel, Budget Bytes', url:BB+'banana-bread-oatmeal/',
    ins:[['Бананы',3,'шт.'],['Коричневый сахар',79,'мл'],['Яйца',2,'шт.'],['Соль',.5,'ч. л.'],['Ванильный экстракт',.5,'ч. л.'],['Разрыхлитель',1,'ч. л.'],['Корица',.25,'ч. л.'],['Молотый мускатный орех',.125,'ч. л.'],['Молоко',473,'мл'],['Овсяные хлопья',591,'мл'],['Рубленые грецкие орехи',118,'мл']],
    steps:['Разогрейте духовку до 190 °C. Разомните бананы; нужно около 355 мл пюре. Вмешайте яйца, сахар, ваниль, соль, разрыхлитель и специи.','Добавьте молоко, затем хлопья и орехи. Вылейте смесь в форму примерно 23 × 23 см.','Выпекайте около 45 минут, пока верх не подрумянится и середина не схватится. Разделите на шесть порций.']},
  turkey: {name:'Тефтели из индейки', n:4, yield:'4 порции по 4 тефтели', art:0, hue:'peach', author:'Beth Moncel, Budget Bytes', url:BB+'turkey-meatballs/',
    ins:[['Фарш индейки',450,'г'],['Яйца',1,'шт.'],['Панировочные сухари',60,'г'],['Тёртый пармезан',2,'ст. л.'],['Итальянские травы',2,'ч. л.'],['Сушёный чеснок',.25,'ч. л.'],['Луковый порошок',.5,'ч. л.'],['Перец чёрный',.25,'ч. л.'],['Соль',.5,'ч. л.']],
    steps:['Разогрейте духовку до 200 °C. Перемешайте сухари, пармезан и приправы.','Добавьте сухую смесь и яйцо к фаршу. Перемешайте без долгого вымешивания и скатайте 16 шариков.','Выпекайте на пергаменте около 20 минут. Проверьте термометром: в центре тефтелей из индейки должно быть не меньше 74 °C.'], safety:'https://ask.fsis.usda.gov/article/How-do-I-safely-handle-ground-poultry'},
  soup: {name:'Томатный суп с чечевицей', n:6, yield:'6 порций', art:4, hue:'mint', author:'Beth Moncel, Budget Bytes', url:BB+'tomato-lentil-soup/',
    ins:[['Масло оливковое',2,'ст. л.'],['Лук репчатый',1,'шт.'],['Морковь',3,'шт.'],['Чеснок',2,'шт.','зубчики'],['Картофель',450,'г'],['Томатная паста',2,'ст. л.'],['Тушёные томаты в банке',850,'г'],['Коричневая чечевица',237,'мл'],['Паприка',.5,'ч. л.'],['Сушёный базилик',.5,'ч. л.'],['Сушёный орегано',.5,'ч. л.'],['Перец чёрный',.25,'ч. л.'],['Овощной бульон',946,'мл'],['Соевый соус',2,'ст. л.']],
    steps:['Обжарьте измельчённые лук и чеснок и нарезанную морковь на оливковом масле, пока лук не смягчится.','Добавьте томатную пасту и прогрейте 2–3 минуты. Положите кубики картофеля, томаты с соком, чечевицу, специи и влейте бульон.','Доведите до кипения под крышкой. Убавьте нагрев и варите около 40 минут, до мягкости чечевицы. Добавьте соевый соус.']},
  sauce: {name:'Томатный соус маринара', n:8, yield:'8 порций по ½ чашки', art:9, hue:'rose', author:'Beth Moncel, Budget Bytes', url:BB+'homemade-marinara/',
    ins:[['Лук репчатый',1,'шт.'],['Чеснок',2,'шт.','зубчики'],['Масло оливковое',2,'ст. л.'],['Томатная паста',2,'ст. л.'],['Измельчённые томаты в банке',794,'г'],['Сушёный базилик',.5,'ч. л.'],['Сушёный орегано',.5,'ч. л.'],['Соль',1,'ч. л.']],
    steps:['Нарежьте небольшую луковицу и чеснок. Пассируйте их в масле около 5 минут, затем добавьте пасту и готовьте ещё 3–5 минут.','Добавьте измельчённые томаты, травы и соль. По желанию добавьте чайную ложку коричневого сахара.','Готовьте на слабом огне под неплотно закрытой крышкой около 30 минут. Перемешивайте и в конце попробуйте на соль.']}
};
const studioPlans = {
  morning: {name:'Завтраки на неделю', desc:'Сырники, панкейки и овсяная запеканка. Выбери то, что хочется приготовить.', list:['syr','pancakes','oats'], hue:'peach'},
  evening: {name:'Один вечер готовки', desc:'Тефтели, чечевичный суп и томатный соус. У каждого блюда свой выход порций.', list:['turkey','soup','sauce'], hue:'blue'}
};
const studioGuides = {
  chill: {name:'Охладить и разложить', desc:'Неглубокие контейнеры и небольшие порции.', hue:'blue', url:USDA, author:'FoodSafety.gov', text:'Разложите готовое блюдо по неглубоким ёмкостям и уберите в холодильник или морозилку как можно скорее. Скоропортящиеся продукты не держат при комнатной температуре дольше 2 часов, а при температуре выше 32 °C — дольше 1 часа. Холодильник: не выше 4 °C. Морозилка: −18 °C или ниже.'},
  tag: {name:'Подписать контейнер', desc:'Название, дата и количество порций.', hue:'yellow', url:'https://ask.fsis.usda.gov/article/What-materials-are-safe-to-freeze-food-in', author:'USDA FSIS', text:'Используйте упаковку, предназначенную для морозилки. Для своего учёта подпишите название блюда, дату заморозки и число порций. Этикетка помогает найти старшую партию, но по одной дате нельзя судить о её безопасности.'},
  heat: {name:'Достать и разогреть', desc:'Как размораживать не на столе.', hue:'lilac', url:'https://ask.fsis.usda.gov/article/How-do-you-thaw-food-safely', extra:'https://ask.fsis.usda.gov/article/How-do-I-reheat-leftovers-safely', author:'USDA FSIS', text:'Размораживайте в холодильнике, не на столешнице. Можно использовать холодную воду или микроволновку по рекомендациям USDA и готовить сразу после такого размораживания. При разогреве готовых остатков проверьте термометром, что в нескольких местах достигнуто не меньше 74 °C.'}
};
const studioArrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>';
const studioSource = (r) => `<div class="studio-source"><a href="${E(r.url)}" target="_blank" rel="noopener noreferrer">${E(r.author)}</a><small>Сверено ${studioDate}. ${r.ins ? 'Адаптация для приложения, без отдельной кухонной проверки.' : 'Рекомендации и пояснения к ним.'}</small>${r.safety || r.extra ? `<a href="${E(r.safety || r.extra)}" target="_blank" rel="noopener noreferrer">Источник по безопасной температуре</a>` : ''}</div>`;
const portionsLabel = n => `${n} ${{one:'порция',few:'порции',many:'порций',other:'порции'}[pluralRu.select(n)]}`;
function studioPet(k = prefs.pet, pose = 'peek', skin = '') {
  if (!petOk(k)) return '';
  const theme = {
    cap:['#d99c62','#f1c493','#a76747','#f59161','#a75236'],
    peng:['#415776','#f8f6ea','#2c405b','#81c9e6','#3e7094'],
    panda:['#de7352','#f8c49b','#822e35','#9cc779','#47764a']
  }[k];
  const [fur, light, dark, cloth, edge]=theme;
  const hand = pose === 'cheer' ? 'M104 79q25-30 30-22 8 10-19 39Z' : 'M106 78q23 7 28 20-7 11-27-4Z';
  const ears = k==='peng' ? `<path d="M66 31q9-17 19-4 4-9 12-5l-1 14" fill="${fur}"/>` :
    k==='panda' ? `<path d="M43 45 39 15q18 1 32 19m23 0 30-18-6 34" fill="${dark}"/><path d="m46 24 16 13-13 3m65-15-14 13 12 4" fill="${light}"/>` :
    `<ellipse cx="46" cy="33" rx="13" ry="12" fill="${dark}"/><ellipse cx="111" cy="31" rx="13" ry="12" fill="${dark}"/>`;
  const tail = k==='panda' ? `<path d="M108 119q24-40 44-23 13 16-14 32-13 10-35 5" fill="${fur}" stroke="${dark}" stroke-width="8"/><path d="m125 101 13 15m3-20 9 10" stroke="${light}" stroke-width="7"/>` : '';
  const faces = k==='peng' ? `<path d="M49 54q17-21 29-8 15-13 30 8 5 31-31 34-32-3-28-34" fill="${light}"/><path d="m70 69 16 1-8 9Z" fill="#e99a37"/>` : `<ellipse cx="79" cy="69" rx="27" ry="16" fill="${light}"/><path d="M72 65q8-5 15 0-5 8-8 7-3-1-7-7" fill="${dark}"/><path d="M75 77q5 5 10 0" fill="none" stroke="#382a32" stroke-width="2"/>`;
  const wardrobe = skin==='winter' ? '<path d="M49 38Q55 6 81 10q21 0 27 25Z" fill="#b8324a"/><path d="M50 38h60" stroke="#fff5ed" stroke-width="8"/><circle cx="92" cy="11" r="7" fill="#fff5ed"/>' :
    skin==='chef' ? '<path d="M57 35V23Q42 22 47 12t20-3Q72-1 83 7q12-8 20 4 17 2 11 13-3 5-15 4v7Z" fill="#fff9ee" stroke="#4f3541" stroke-width="2"/>' :
    skin==='scarf' ? '<path d="M54 86q27 10 54-3l1 10-15 3 6 27-9 3-9-28q-16 0-29-4Z" fill="#70b58e"/>' : '';
  const prop = pose==='tag' ? '<rect x="112" y="94" width="31" height="22" rx="4" fill="#fff7df" stroke="#463654" stroke-width="2"/><path d="M118 101h19m-19 6h13" stroke="#463654" stroke-width="2"/>' :
    pose==='cheer' ? '<path d="m141 42 4 9 10 2-8 7 1 10-8-5-9 5 2-10-8-7 10-2Z" fill="#ffce55"/>' :
    pose==='point' ? '<path d="m124 96 24 0m-8-8 8 8-8 8" stroke="#4a3c62" stroke-width="4" fill="none" stroke-linecap="round"/>' :
    '<rect x="15" y="102" width="29" height="20" rx="5" fill="#f3cf86"/><path d="M15 103h30" stroke="#a6634d" stroke-width="5"/>';
  return `<svg class="studio-pet pose-${pose}" viewBox="0 0 160 148" aria-hidden="true" focusable="false"><ellipse cx="82" cy="138" rx="52" ry="6" fill="#251a48" opacity=".13"/>${tail}<ellipse cx="57" cy="130" rx="18" ry="9" fill="${k==='peng'?'#f4a549':dark}"/><ellipse cx="102" cy="130" rx="18" ry="9" fill="${k==='peng'?'#f4a549':dark}"/><path d="M45 77q-24 0-27 21 6 11 28 1" fill="${fur}"/><path d="${hand}" fill="${fur}"/><ellipse cx="80" cy="98" rx="42" ry="35" fill="${fur}"/>${k==='peng'? `<ellipse cx="80" cy="100" rx="29" ry="27" fill="${light}"/><path d="m53 86 27 12 27-12v9l-27 12-27-12Z" fill="${cloth}" stroke="${edge}" stroke-width="2"/>`:`<path d="M56 83h47l12 40q-34 15-70 0Z" fill="${cloth}" stroke="${edge}" stroke-width="2"/><rect x="68" y="106" width="24" height="14" rx="4" fill="${edge}"/><path d="m89 110 7-18" stroke="#784b36" stroke-width="3"/>`}${ears}<rect x="34" y="31" width="92" height="52" rx="23" fill="${fur}"/>${faces}<circle cx="61" cy="58" r="5" fill="#242235"/><circle cx="98" cy="58" r="5" fill="#242235"/><circle cx="62" cy="56" r="1.5" fill="white"/><circle cx="99" cy="56" r="1.5" fill="white"/>${wardrobe}${prop}</svg>`;
}
const petVoice = {
  cap:{peek:'Начнём с одной партии?', tag:'Наклеил дату. Теперь не придётся гадать.', cheer:'Партия готова. Есть что записать на следующий раз?'},
  peng:{peek:'Подберём первое блюдо?', tag:'Самая давняя партия на виду.', cheer:'Готово! Что стоит запомнить для следующей партии?'},
  panda:{peek:'О, давай попробуем что-нибудь из подборки!', tag:'Нашлась заготовка, которую лучше достать первой.', cheer:'Вот это партия! Есть идея, что улучшить в следующий раз?'}
};
const currentPetSkin = () => !T && (prefs.skin !== 'winter' || S.holiday?.unlocked) ? prefs.skin : '';
const activePet = (pose, line = '') => !T && petOk(prefs.pet) ? `<div class="studio-companion">${studioPet(prefs.pet,pose,currentPetSkin())}${prefs.talk !== false && line ? `<p><b>${E(petName())}</b><span>${E(line)}</span></p>` : ''}</div>` : '';
let studioTab = 'mine';
const ownStudio = (obj, k) => Object.hasOwn(obj,k) ? obj[k] : null;
const studioSaved = key => S.recipes.find(r => r.studioId === key);
function studioImport(key) {
  const d = ownStudio(studioRecipes,key);
  if (!d) return null;
  let r = studioSaved(key);
  if (r) return r;
  const lines = d.ins.map(([name,q,u,kind]) => {
    if (kind) name = 'Зубчики чеснока';
    const existing = all().find(i => norm(i.name) === norm(name));
    const i = existing || {id:uid(), name, c:/фарш/i.test(name)?0:/пармезан/.test(name)?1:/перец|орегано|базилик|соль|травы|орех.*молот|порошок/i.test(name)?6:7, unit:u};
    if (!existing) S.custom.push(i);
    return [i.id,q,u];
  });
  r = {id:uid(),name:d.name,n:d.n,art:d.art,lines,steps:[...d.steps],studioId:key};
  S.recipes.push(r);
  const a = awardState();
  if (!a.recipes.includes(r.id)) a.recipes.push(r.id);
  return r;
}
function studioTile(title, details, hue, action, id='', art='') {
  return B(`<span class="studio-tile-copy"><strong>${E(title)}</strong><small>${E(details)}</small><span class="studio-arrow" aria-hidden="true">${studioArrow}</span></span>${art}`,action,`studio-tile studio-${hue}`,id);
}
function studioPlanTiles() {
  return `<div class="studio-grid">${Object.entries(studioPlans).map(([k,p]) => studioTile(p.name,p.list.length+' блюда',p.hue,'studioPlan',k,dishArt(k,p.name,k==='morning'?1:0))).join('')}</div>`;
}
function studioGuideTiles() {
  return `<div class="studio-guide-grid">${Object.entries(studioGuides).map(([k,x],i) =>
    studioTile(x.name,x.desc,x.hue,'studioGuide',k,`<span aria-hidden="true" class="studio-guide-graphic">${icon([2,10,6][i])}</span>`)).join('')}</div>`;
}
function studioLibrary() {
  return `<section class="studio-library"><div class="studio-intro studio-peach"><div><small>КНИГА РЕЦЕПТОВ</small><h2>Подборки</h2><p>Открой рецепт и сохрани только то, что хочется приготовить.</p></div>${dishArt('starter','Сырники',1)}</div>
  <div class="studio-grid">${Object.entries(studioRecipes).map(([k,d]) => studioTile(d.name,d.yield,d.hue,'studioRecipe',k,dishArt(k,d.name,d.art))).join('')}</div><h2>Готовые планы</h2>${studioPlanTiles()}</section>`;
}
function studioRecipeSheet(k) {
  const d = ownStudio(studioRecipes,k);
  if (!d) return;
  const existing = studioSaved(k);
  sheet(d.name,`<section class="studio-recipe-preview"><div class="studio-intro studio-${d.hue}"><strong>${E(d.yield)}</strong>${dishArt(k,d.name,d.art)}</div><h3>Ингредиенты</h3><ul>${d.ins.map(([name,q,u,kind]) => `<li>${E(kind ? 'Чеснок' : name)} · ${E(fmt(q))} ${E(kind || u)}</li>`).join('')}</ul><h3>Как приготовить</h3><ol>${d.steps.map(step=>`<li>${E(step)}</li>`).join('')}</ol>${studioSource(d)}${B(existing?'Открыть мой рецепт':'Сохранить в «Мои»','studioSave','primary action',k)}</section>`);
}
function studioPlanNumbers(form) {
  const plan = ownStudio(studioPlans,form.dataset.id);
  return (plan?.list || []).flatMap(k => {
    const row = form.querySelector(`[data-studio-choice="${k}"]`);
    const n = row?.querySelector('[type=number]').valueAsNumber;
    return row?.querySelector('[type=checkbox]').checked && int(n,1,9999) ? [[k,n]] : [];
  });
}
function studioPlanShopping(form) {
  const sums = new Map();
  for (const [k,n] of studioPlanNumbers(form)) {
    const d = studioRecipes[k], mine = studioSaved(k);
    const lines = mine ? mine.lines.map(([id,q,u])=>[G(id)?.name,q,u]) : d.ins;
    for (let [name,q,u,kind] of lines) {
      if (!name) continue;
      if (kind) name = 'Зубчики чеснока';
      if (u==='кг') { q*=1000;u='г'; }
      if (u==='л') { q*=1000;u='мл'; }
      const key = norm(name)+'|'+u, record=sums.get(key) || {name,u,n:0};
      record.n+=q*n/(mine?.n || d.n);
      sums.set(key,record);
    }
  }
  form.querySelector('.studio-preview-list').innerHTML = sums.size ? [...sums.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru')).map(x=>`<li>${E(x.name)} · ${E(fmt(x.n))} ${E(x.u)}</li>`).join('') : '<li>Выбери хотя бы одно блюдо.</li>';
}
function studioPlanSheet(k) {
  const p = ownStudio(studioPlans,k);
  if (!p) return;
  sheet(p.name,`<p>${E(p.desc)}</p><form id="studioPlanForm" data-id="${k}">${p.list.map(key => {
    const d=studioRecipes[key], mine=studioSaved(key), already=mine && S.plan[mine.id];
    return `<div class="studio-plan-choice" data-studio-choice="${key}"><label><input type="checkbox" ${already?'disabled':'checked'}> ${E(mine?.name || d.name)}${already?' · уже в меню':''}</label><input type="number" min="1" max="9999" step="1" required aria-label="Порции: ${E(d.name)}" value="${mine?.n || d.n}" ${already?'disabled':''}></div>`;
  }).join('')}<details open><summary>Предварительный список покупок</summary><ul class="studio-preview-list"></ul></details>${submit('Добавить выбранное в меню')}</form>`);
  studioPlanShopping($('studioPlanForm'));
}
function studioPlanAdd(form) {
  const rows = studioPlanNumbers(form);
  if (!rows.length) {toast('Сначала выбери блюда.');return;}
  for (const [k,n] of rows) {
    const r=studioImport(k);
    if (r && !S.plan[r.id]) S.plan[r.id]=n;
  }
  prune();save();D.close();go('plan');
}
function studioGuideSheet(k) {
  const g=ownStudio(studioGuides,k);
  if (g) sheet(g.name,`<p class="studio-guide-text">${E(g.text)}</p>${studioSource(g)}`);
}
function studioHomeTail(events) {
  const total = Object.values(S.stock).reduce((a,x)=>a+x.n,0);
  const oldest = oldDishes()[0];
  const info = oldest ? studioTile('Что съесть первым', oldest.name + ' · ' + portionsLabel(oldest.n), 'peach','homeOldStock',oldest.id,dishArt(oldest.id,oldest.name)) :
    studioTile('Готовые планы','Выбери блюда и порции','peach','studioPlan','morning',dishArt('morning','Сырники',1));
  return `<section class="studio-home-pair" aria-label="Быстрые действия">${info}${studioTile('Морозилка',total ? portionsLabel(total) : 'Добавить первую партию','blue','freezer','',`<span class="studio-tile-number" aria-hidden="true">${total || icon(2)}</span>`)}</section>
  ${events}<section class="studio-home-content"><h2>Готовые планы</h2>${studioPlanTiles()}<h2>Шпаргалки</h2>${studioGuideTiles()}</section>
  ${String(location.pathname).split('/').filter(Boolean)[0]?.toLowerCase()==='zagotovki_test' && !S.recipes.length ? '<p class="studio-isolation">У тестовой версии отдельные данные. Если нужны старые рецепты, восстанови свою JSON-копию через боковое меню.</p>' : ''}`;
}
function studioShoppingGroups(list) {
  return cats.map(([name],i)=>{const items=list.filter(x=>G(x.i)?.c===i);return items.length?`<section class="studio-market"><h3>${E(name)}</h3>${items.map(cartChoice).join('')}</section>`:''}).join('');
}
function studioCurrentStep(r,x) {
  const marks = x?.marks || [];
  const j = r.steps.findIndex((_,i)=>!marks.includes(i));
  if (j < 0) return `<div class="studio-cook-card"><small>ГОТОВО</small><h2>Все шаги отмечены</h2></div>`;
  return `<article class="studio-cook-card"><small>ШАГ ${j+1} ИЗ ${r.steps.length}</small><h2>${E(r.steps[j])}</h2></article><div class="studio-cook-action">${B('Готово, дальше','step','primary action',j)}</div>`;
}
