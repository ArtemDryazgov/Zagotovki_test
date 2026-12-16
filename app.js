'use strict';
const $ = (x) => document.getElementById(x),
  A = $('app'),
  D = $('modal'),
  N = $('nav'),
  K = 'zagotovki:test:v1:prep-test-1';
const testKey = key => 'zagotovki:test:v1:' + key;
const APP_VERSION = self.ZAGOTOVKI_VERSION || '0.0.0';
const E = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const uid = () =>
  globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now();
const fmt = (x) =>
  x > 0 && x < 0.001
    ? '<0,001'
    : new Intl.NumberFormat('ru', { maximumFractionDigits: 3 }).format(x);
const icons = [
  'M4 5h5l3 2 3-2h5v14h-5l-3 2-3-2H4zM12 7v14',
  'M8 5H5v16h14V5h-3M8 3h8v4H8zM8 11h8m-8 5h8',
  'M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3m-6 16 3-3 3 3',
  'M5 7c5-5 13-4 15 1 3 6-4 12-10 11C4 18 1 12 5 7Zm2 5c2-3 7-5 10-3',
  'M8 3h8v5l3 4v9H5v-9l3-4zM8 8h8M5 12h14',
  'M19 14c0 5-3 7-7 7s-7-2-7-7 4-11 7-11 7 6 7 11Z',
  'M12 8c4-5 10-2 9 4-1 5-5 9-9 6-4 3-8-1-9-6-1-6 5-9 9-4Zm0 0c0-3 2-5 5-5',
  'M8 3h8l-2 4 5 6 1 7H4l1-7 5-6Zm2 4h4m-5 9h6',
  'M12 3c3 5 7 8 7 12a7 7 0 0 1-14 0c0-4 4-7 7-12Z',
  'M8 4h8v4H8zM8 8l-2 4v8h12v-8l-2-4M10 15h4',
  'M4 5h16v15H4zM4 10h16m-10 4h4'
];
const icon = (i) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i] || icons[10]}"/></svg>`;
const cats = [
  [
    'Мясо и рыба',
    'г',
    'Фарш куриный|Фарш говяжий|Фарш свиной|Фарш индейки|Фарш смешанный|Куриное филе|Куриное бедро|Говядина|Свинина|Индейка|Бекон|Рыбное филе|Лосось|Треска'
  ],
  [
    'Молочные продукты',
    'г',
    'Творог|Сметана|Сыр|Сливочный сыр|Йогурт|Молоко:мл|Кефир:мл|Сливки:мл|Масло сливочное|Ряженка:мл|Сыр моцарелла'
  ],
  ['Яйца', 'шт.', 'Яйца|Яйца перепелиные'],
  [
    'Овощи и зелень',
    'г',
    'Лук репчатый|Лук зелёный|Чеснок|Морковь|Картофель|Кабачок|Капуста|Брокколи|Цветная капуста|Перец сладкий|Помидоры|Огурцы|Тыква|Шпинат|Укроп|Петрушка|Кинза|Яблоки|Бананы|Лимон|Ягоды|Грибы|Горошек|Кукуруза|Баклажаны|Сельдерей'
  ],
  [
    'Мука и крупы',
    'г',
    'Мука пшеничная|Мука рисовая|Мука овсяная|Панировочные сухари|Манка|Рис|Гречка|Овсяные хлопья|Крахмал|Хлеб|Сахар|Разрыхлитель|Сода|Макароны|Чечевица|Булгур|Перловка|Нут|Фасоль'
  ],
  [
    'Масла и соусы',
    'мл',
    'Масло растительное|Масло оливковое|Масло подсолнечное|Вода|Соевый соус|Уксус|Томатная паста:г|Горчица:г|Мёд:г|Бульон|Кетчуп|Майонез:г'
  ],
  [
    'Специи',
    'г',
    'Соль|Перец чёрный|Паприка|Куркума|Кориандр|Корица|Ванильный сахар|Сушёный чеснок|Итальянские травы|Лавровый лист:шт.'
  ],
  ['Другое', 'г', 'Орехи|Изюм|Курага|Кунжут|Шоколад|Какао']
];
const base = cats.flatMap(([_, u, s], c) =>
  s.split('|').map((x, j) => {
    let [name, unit] = x.split(':');
    return { id: `i${c}_${j}`, name, c, unit: unit || u };
  })
);
const units = ['г', 'кг', 'мл', 'л', 'шт.', 'ч. л.', 'ст. л.', 'щеп.'];
const empty = () => ({ recipes: [], custom: [], plan: {}, stock: {}, checks: {}, cooks: {} });
let S = readLocal(K) || empty();
delete S.goal;
let V = 'home',
  I = '',
  C = 'solo',
  draft,
  fresh = '',
  undo,
  timeout,
  backup;
const R = (id) => S.recipes.find((r) => r.id === id),
  all = () => base.concat(S.custom),
  G = (id) => all().find((g) => g.id === id),
  P = () => Object.entries(S.plan).filter(([id]) => R(id));
let cookReview = null;
const ck = () => C + ':' + I;
const B = (text, a, cls = 'quiet', data = '', extra = '') =>
  `<button type="button" class="${cls}" data-a="${a}" data-id="${E(data)}" ${extra}>${text}</button>`;
const H = (title, back = '', right = '') =>
  `<header>${back ? B('‹', back, 'quiet', '', 'aria-label="Назад"') : ''}<h1>${E(title)}</h1>${right}</header>`;
const act = (t, a, style = 'primary') => B(t, a, style + ' action');
const row = (t, a, id = '', cls = '') => B(t, a, 'row ' + cls, id);
const check = (name, amount, a, id, yes) =>
  B(
    `<span class="check">${yes ? '✓' : ''}</span><span class="grow label">${E(name)}</span>${amount ? `<span class="measure">${E(amount)}</span>` : ''}`,
    a,
    'row ' + (yes ? 'done' : ''),
    id,
    `aria-pressed="${!!yes}"`
  );
function toast(s, fn) {
  clearTimeout(timeout);
  undo = fn;
  let t = $('toast');
  t.innerHTML = E(s) + (fn ? B('Отменить', 'undo') : '');
  t.hidden = false;
  timeout = setTimeout(() => {
    t.hidden = true;
    undo = null;
  }, 5500);
}
function save() {
  try {
    localStorage.setItem(T ? TK : K, JSON.stringify(T ? { ...T, data: S } : S));
  } catch (e) {
    toast(storageError(e));
    return;
  }
  if (!T) autoBackup();
}
const storageError = (e) =>
  e && (e.name === 'QuotaExceededError' || e.code === 22)
    ? 'Не хватает места для сохранения. Сделайте резервную копию.'
    : 'Не удалось сохранить данные';
const AUTO_BACKUP = testKey('prep-autobackup');
function autoBackup() {
  if (T) return;
  try {
    const previous = readLocal(AUTO_BACKUP);
    if (previous?.savedAt && Date.now() - Date.parse(previous.savedAt) < 864e5) return;
    if (!valid(S)) return;
    if (
      !S.recipes.length &&
      !S.custom.length &&
      !Object.keys(S.plan).length &&
      !Object.keys(S.stock).length
    )
      return;
    writeLocal(AUTO_BACKUP, {
      version: 2,
      data: S,
      prefs: petPrefs(prefs),
      savedAt: new Date().toISOString()
    });
  } catch {}
}
function autoBackupRow() {
  const saved = readLocal(AUTO_BACKUP),
    at = saved?.savedAt ? new Date(saved.savedAt) : null;
  if (!at || Number.isNaN(at.getTime())) return '';
  return `<div class="setting-group">${settingRow('Точка восстановления · ' + at.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }), 'autoRestore')}</div>`;
}
function go(v, id = '', c = 'solo', replace = false) {
  stopDemo();
  cookReview = null;
  V = v;
  I = id;
  C = c;
  advanceTour();
  if (T?.stage === 0 && T.intro <= intro.length) {
    T.view = V;
    save();
  }
  history[replace ? 'replaceState' : 'pushState']({ v, id, c, training: !!T }, '');
  render();
  A.getAnimations?.().forEach((x) => x.cancel());
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  A.animate?.(
    [
      { opacity: 0.7, transform: still ? 'none' : 'translateY(5px)' },
      { opacity: 1, transform: 'none' }
    ],
    { duration: still ? 80 : 170, easing: 'ease-out' }
  );
  scrollTo(0, 0);
}
history.replaceState({ v: V, id: I, c: C, training: false }, '');
onpopstate = (e) => {
  cookReview = null;
  if (D.open) D.close();
  const dest = e.state;
  if (!dest || dest.training !== !!T || (dest.id && !R(dest.id)) || dest.v === 'edit') {
    V = 'recipes';
    I = '';
    C = 'solo';
  } else ({ v: V, id: I, c: C } = dest);
  if (T) scrollTo(0, 0);
  advanceTour();
  render();
  if (!prefs.started) choose(false);
  else if (T?.stage === 5 && T.result) tutorialEnd();
};
let sheetTimer;
function dismissSheet() {
  if (!D.open || D.classList.contains('closing')) return;
  D.classList.add('closing');
  sheetTimer = setTimeout(
    () => {
      D.close();
      D.classList.remove('closing');
    },
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 85 : 145
  );
}
D.addEventListener('cancel', (e) => {
  if (D.matches('.welcome,.tutorial-result')) {
    e.preventDefault();
    return;
  }
  e.preventDefault();
  dismissSheet();
});
function sheet(title, html, cls = '') {
  clearTimeout(sheetTimer);
  D.className = cls;
  D.innerHTML = `<div class="sheet"><header><h2 id="sheet-title">${E(title)}</h2>${['welcome', 'tutorial-result'].includes(cls) ? '' : B('✕', 'close', 'quiet', '', 'aria-label="Закрыть"')}</header>${html}</div>`;
  D.setAttribute('aria-labelledby', 'sheet-title');
  fitSheet();
  if (!D.open) D.showModal();
  D.scrollTop = 0;
  if (T) renderGuide();
}
function fitSheet() {
  const v = window.visualViewport,
    h = window.innerHeight,
    available = v?.height || h,
    offset = Math.max(0, h - (available + (v?.offsetTop || 0)));
  D.style.setProperty('--visible', Math.round(available) + 'px');
  D.style.setProperty('--keyboard', Math.round(offset) + 'px');
  D.classList.toggle('keyboard', offset > 70 || available < h - 100);
}
window.visualViewport?.addEventListener('resize', fitSheet);
window.visualViewport?.addEventListener('scroll', fitSheet);
addEventListener('resize', fitSheet);
D.addEventListener('click', (e) => {
  if (e.target === D && !D.matches('.welcome,.tutorial-result')) {
    const r = D.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dismissSheet();
  }
});
function confirmSheet(title, a, label, note = '') {
  sheet(
    title,
    `${note ? `<p>${E(note)}</p>` : ''}${act(label, a)}${act('Отмена', 'close', 'quiet')}`
  );
}
function cartStatus(x) {
  if (S.checks[x.k]) return 'bought';
  const mark = S.cartHome?.[x.k];
  if (mark === 0) return 'needed';
  if (typeof mark === 'number') return x.q <= mark + 1e-8 ? 'home' : 'needed';
  return S.usualHome?.[x.i] ? 'home' : 'needed';
}
function cartChoice(x) {
  const state = cartStatus(x);
  const label = { needed: 'Нужно купить', home: 'Есть дома', bought: 'Куплено' }[state];
  return B(`<span class="grow"><strong>${E(G(x.i).name)}</strong><small>${E(fmt(x.q))} ${E(x.u)}</small></span><span class="cart-badge ${state}">${label}</span>`, 'cartItem', 'row cart-choice', x.k);
}
function openCartItem(key) {
  const x = buys().find(i => i.k === key);
  if (!x) return;
  const state = cartStatus(x);
  sheet(G(x.i).name, `<p>${E(fmt(x.q))} ${E(x.u)} · ${{ needed: 'Нужно купить', home: 'Есть дома', bought: 'Куплено' }[state]}</p>
    ${B('Купил', 'cartBought', state === 'bought' ? 'soft action' : 'primary action', key)}
    ${B('Есть дома', 'cartAtHome', 'soft action', key)}
    ${B('Вернуть в покупки', 'cartNeeded', 'quiet action', key)}
    ${B(S.usualHome?.[x.i] ? 'Убрать из «Обычно есть»' : 'Отметить «Обычно есть»', 'cartUsual', 'quiet action', key)}`);
}
function buys() {
  let m = {};
  for (let [id, n] of P()) {
    let r = R(id);
    for (let [i, q, u] of r.lines) {
      if (u === 'кг') {
        q *= 1000;
        u = 'г';
      }
      if (u === 'л') {
        q *= 1000;
        u = 'мл';
      }
      let k = i + '|' + u;
      m[k] ??= { i, u, k, q: 0 };
      if (G(i)) m[k].q += (q * n) / r.n;
    }
  }
  return Object.values(m)
    .filter((x) => x.q > 0 && G(x.i))
    .sort(
      (a, b) =>
        Number(cartStatus(a) !== 'needed') - Number(cartStatus(b) !== 'needed') ||
        G(a.i).name.localeCompare(G(b.i).name, 'ru')
    );
}
function prune() {
  const live = new Map(buys().map((x) => [x.k, x.q]));
  const keys = new Set(live.keys());
  for (const [k, q] of Object.entries(S.cartHome || {}))
    if (q > 0 && live.get(k) > q + 1e-8) S.cartHome[k] = 0;
  for (const map of [S.checks, S.cartHome || {}])
    for (const k of Object.keys(map)) if (!keys.has(k)) delete map[k];
}
function ingredients(r, n) {
  return r.lines
    .map(
      ([id, q, u]) =>
        `<div class="row">${icon((G(id)?.c ?? 7) + 3)}<span class="grow">${E(G(id)?.name)}</span><span class="measure">${E(fmt((q * n) / r.n))} ${E(u)}</span></div>`
    )
    .join('');
}
const tones = ['#f3d1ae', '#e9bcc6', '#d5e5c9', '#f2d994', '#ccdff0'];
function dishArt(id, name, choice) {
  const image = coverFor(id,name,choice);
  if (image) return artImage(image,'dish-art recipe-cover-picture');
  const k = artIndex(name, choice);
  const item = [
    `<ellipse cx="23" cy="32" rx="10" ry="7" fill="#b96145"/><ellipse cx="38" cy="32" rx="10" ry="7" fill="#a34b37"/><ellipse cx="32" cy="23" rx="10" ry="7" fill="#cc7957"/><path d="M27 23l7-2m-16 11 6-2m12 3 6-2" stroke="#76362e" fill="none"/>`,
    `<ellipse cx="23" cy="32" rx="11" ry="8" fill="#e7aa55"/><ellipse cx="39" cy="32" rx="11" ry="8" fill="#cc873d"/><ellipse cx="31" cy="24" rx="11" ry="8" fill="#f4c479"/><circle cx="30" cy="23" r="3" fill="#942e44"/><circle cx="36" cy="25" r="2" fill="#942e44"/>`,
    `<path d="M17 28q17-14 29 0-13 7-27 4 11 12 23 2M20 23q17-9 24 2M22 36q14 7 21-4" fill="none" stroke="#b36737" stroke-width="3"/><circle cx="35" cy="26" r="3" fill="#a44c4d"/>`,
    `<path d="M19 29q10-17 16 0-9 11-16 0" fill="#bc7255"/><path d="M29 34q7-14 18-11-3 17-18 11" fill="#75906d"/><path d="M32 32l10-6" stroke="#436851" fill="none"/>`,
    ...extraArt
  ][k];
  const color = tones[Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length];
  return `<span class="dish-art" style="--tile:${color}" aria-hidden="true"><svg viewBox="0 0 64 56"><ellipse cx="32" cy="29" rx="25" ry="20" fill="#fff8ed"/><ellipse cx="32" cy="29" rx="20" ry="15" fill="none" stroke="#a95e5833"/>${item}</svg></span>`;
}
function oldestKnown(x) {
  return stockBatches(x).filter(b => b.n > 0 && b.date && dateOK(b.date)).sort((a,b) => a.date.localeCompare(b.date))[0];
}
function oldDishes() {
  const today = Date.parse(localDate() + 'T00:00:00Z');
  return Object.entries(S.stock).filter(([, x]) => x.n > 0).flatMap(([id, x]) => {
    const b = oldestKnown(x);
    return b ? [{ id, name: x.name, ...b, days: Math.round((today - Date.parse(b.date + 'T00:00:00Z')) / 86400000) }] : [];
  }).filter(x => x.days > 0).sort((a,b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name, 'ru')).slice(0,3);
}
const pluralRu = new Intl.PluralRules('ru');
const daysLabel = n => !n ? 'Заморожено сегодня' : `${n} ${{one:'день', few:'дня', many:'дней', other:'дня'}[pluralRu.select(n)]} в морозилке`;
function freezer() {
  const list=Object.entries(S.stock).sort(([,a],[,b]) =>
    (oldestKnown(a)?.date || '9999').localeCompare(oldestKnown(b)?.date || '9999'));
  const k = T?.pet || prefs.pet;
  return H('Морозилка','',kitchenMenuButton())+
    `<div class="studio-intro studio-blue"><div><small>В ЗАПАСЕ</small><h2>${list.length?portionsLabel(list.reduce((sum,[,x])=>sum+x.n,0)):'Пока пусто'}</h2></div>${artAsset('freezer')?artImage(artAsset('freezer'),'dish-art recipe-cover-picture'):dishArt('freezer','Контейнер',9)}</div>`+
    (list.length?`<section class="freezer-cards" aria-label="Полки морозилки">${list.map(([id,x])=>{
      const first=oldestKnown(x);
      return `<article class="freezer-card">${B(`<span class="freezer-food-icon">${dishArt(id,x.name,x.art)}</span><span class="grow"><strong>${E(x.name)}</strong><small>${portionsLabel(x.n)} · ${first ? dateLabel(first.date) : 'без даты'}</small></span>`,'stock','row freezer-stock-row',id)}${T?'':B('Достать 1 порцию','stockQuickTake','soft action',id)}</article>`;
    }).join('')}</section>`:'<p class="empty-note">Добавь блюдо, дату и число порций. Можно и без рецепта.</p>')+
    act('+ Добавить заготовку','stockAdd')+(!T&&!list.length?`<div class="freezer-guide-tile">${studioTile('Как охладить и разложить','Шпаргалка','blue','studioGuide','chill')}</div>`:'');
}
function cookProgress(done, total) {
  return `<div class="cook-progress"><progress value="${done}" max="${Math.max(1,total)}" aria-label="Шаги готовки"></progress><span aria-live="polite">${done} из ${total}</span></div>`;
}
function cookQueue() {
  const dishes = P();
  const open = dishes.filter(([id])=>!S.cooks['plan:'+id]?.done).length;
  return H('Готовим', 'plan') + `<section class="prep-queue"><div class="prep-queue-label">Очередь · ${open}</div>${dishes.length ? dishes.map(([id,n])=>{
    const r=R(id), x=S.cooks['plan:'+id], total=r.steps.length, done=x?.done?total:(x?.marks.length||0);
    return row(`${!T ? dishArt(id,r.name,r.art) : ''}<span class="prep-queue-copy"><strong>${E(r.name)}</strong><small>${portionsLabel(n)}</small>${cookProgress(done,total)}</span><span class="prep-queue-go">${x?.done?'Повторить':done?'Продолжить':'Начать'}</span>`, 'cookPlan', id, 'prep-queue-card');
  }).join(''):'<p class="empty-note">Добавь блюда в меню, чтобы начать готовить.</p>'+act('Открыть меню','plan','soft')}</section>`;
}
function prepStepPanel(r,x) {
  const marks=x?.marks||[], next=r.steps.findIndex((_,i)=>!marks.includes(i));
  const review=cookReview!==null && marks.includes(cookReview);
  const j=review?cookReview:next;
  if(j<0) return `<div class="prep-step-card"><small>ГОТОВО</small><h2>${r.steps.length?'Все шаги отмечены':'У этого рецепта нет шагов'}</h2>${r.steps.length?B('Посмотреть последний шаг','prepReview','soft',r.steps.length-1):''}</div>`;
  const prev=[...marks].filter(i=>i<j).sort((a,b)=>b-a)[0];
  return `<article class="prep-step-card"><small>ШАГ ${j+1} ИЗ ${r.steps.length}</small><h2>${E(r.steps[j])}</h2></article><div class="prep-step-actions">${prev!==undefined?B('Назад','prepReview','soft',prev):''}${review?B('К текущему шагу','prepReview','primary','current'):B(j===r.steps.length-1?'Отметить готовым':'Следующий шаг','step','primary',j)}</div>`;
}
const homeIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8M6 10v10h12V10m-8 10v-6h4v6"/></svg>';
function recipeEditorView() {
  const ingredients = draft.lines.map(([i,q,u],j)=>`<div class="editor-ingredient"><span class="editor-ingredient-name">${icon((G(i)?.c ?? 7)+3)}<strong>${E(G(i)?.name)}</strong></span><input type="number" min="0.001" max="999999" step="any" required aria-label="Количество: ${E(G(i)?.name)}" data-q="${j}" value="${E(q)}"><select data-u="${j}" aria-label="Единица">${units.map(x=>`<option ${x===u?'selected':''}>${E(x)}</option>`).join('')}</select>${B('×','delIng','quiet',j,'aria-label="Удалить ингредиент"')}</div>`).join('');
  const steps = draft.steps.map((step,j)=>`<div class="editor-step"><span aria-hidden="true">${j+1}</span><textarea rows="2" data-step="${j}" aria-label="Шаг ${j+1}" placeholder="Опиши действие" maxlength="240" required>${E(step)}</textarea>${draft.steps.length>1 ? B('×','delStep','quiet',j,'aria-label="Удалить шаг"') : ''}</div>`).join('');
  return H(draft.id?'Редактирование':'Новый рецепт','leaveEdit')+
    `<form id="editor" class="studio-editor">
    <section class="editor-block editor-about" aria-label="О блюде">
      <label class="recipe-editor-row recipe-editor-name"><span>Название</span><input id="ename" maxlength="80" required placeholder="Например, овощное рагу" value="${E(draft.name)}"></label>
      <div class="recipe-editor-row"><label for="en">Порции</label><div class="recipe-portions">
        ${B('−','draftPortions','quiet',-1,'aria-label="Уменьшить число порций"')}
        <input id="en" type="number" min="1" max="9999" inputmode="numeric" required value="${E(draft.n)}">
        ${B('+','draftPortions','quiet',1,'aria-label="Увеличить число порций"')}
      </div></div>
      ${artControl()}
    </section>
    <section class="editor-block recipe-editor-ingredients"><h2>Ингредиенты</h2>${ingredients || '<p>Из них соберётся список покупок.</p>'}${B('+ Добавить ингредиент','catalog','soft action')}</section>
    <section class="editor-block recipe-editor-steps"><h2>Шаги</h2>${steps}${B('+ Добавить шаг','addStep','soft action')}</section>
    <div class="editor-footer"><p class="warn" id="err" role="alert" hidden></p><button class="primary action">Сохранить рецепт</button></div></form>`;
}
function render() {
  let r = R(I),
    out = '';
  N.hidden = !['home', 'recipes', 'plan', 'freezer'].includes(V);
  N.style.display = N.hidden ? 'none' : '';
  N.innerHTML = [
    ['home', 'Главная'],
    ['recipes', 'Рецепты'],
    ['plan', 'Меню'],
    ['freezer', 'Морозилка']
  ]
    .map(([v, t], j) =>
      B(
        `<span class="nav-glyph">${j ? icon(j - 1) : homeIcon}${v==='plan' && P().length ? `<span class="menu-count" aria-hidden="true">${P().length>99?'99+':P().length}</span>` : ''}</span>`+t,
        v,
        V === v ? 'active' : '',
        '',
        (V === v ? 'aria-current="page" ' : '') + (v==='plan' && P().length ? `aria-label="Меню: блюд ${P().length}"` : '')
      )
    )
    .join('');
  if (V === 'recipes') {
    out =
      H('Рецепты', '', kitchenMenuButton()) +
      (`<div class="studio-tabs" role="group" aria-label="Разделы рецептов">${B('Мои','studioTab',(T || studioTab==='mine')?'selected':'','mine',`aria-pressed="${(T || studioTab==='mine')}"`)}${B('Подборки','studioTab',(!T && studioTab==='library')?'selected':'','library',`aria-pressed="${(!T && studioTab==='library')}" ${T?'disabled':''}`)}</div>`) +
      (!T && studioTab === 'library' ? studioLibrary() : (
      `<div class="recipe-filters"><label class="recipe-search"><span class="visually-hidden">Поиск по названию рецепта</span><input id="recipeSearch" type="search" value="${E(T ? guideQuery : recipeQuery)}" placeholder="Найти рецепт" autocomplete="off"></label><label class="recipe-category-filter"><span class="visually-hidden">Фильтр по категории рецепта</span><select id="recipeCategory"><option value="">Все категории</option>${artNames.map((n, i) => `<option value="${i}" ${(T ? guideCategory : recipeCategory) === String(i) ? 'selected' : ''}>${E(n)}</option>`).join('')}</select></label></div>` +
      `<div id="recipeResults">${recipeResults()}</div>` +
      act(S.recipes.length ? '+ Новый рецепт' : 'Добавить первый рецепт', 'new')));
  }
  if (V === 'recipe' && r)
    out =
      H(r.name, 'recipes', B('Изменить', 'edit')) +
      (!T ? `<div class="recipe-detail-cover"><div class="recipe-detail-photo">${dishArt(r.id,r.name,r.art)}</div><p class="recipe-detail-yield"><span>Порции</span><strong>${E(r.n)}</strong></p></div>` : '') +
      batchNote(r) +
      `<section class="recipe-detail-ingredients" aria-label="Ингредиенты"><h2>Ингредиенты</h2>${ingredients(r, r.n)}</section>` +
      (!T && ownStudio(studioRecipes,r.studioId) ? studioSource(studioRecipes[r.studioId]) : '') +
      (T ? act('Начать готовку', 'solo') + act('Добавить в меню', 'toPlan', 'soft') :
        act('Добавить в меню', 'toPlan') + act('Начать готовку', 'solo','soft'));
  if (V === 'edit' && draft) out = recipeEditorView();
  if (V === 'plan')
    out =
      H('Меню', '', kitchenMenuButton()) +
      (`<div class="studio-intro studio-lilac"><div><small>ПЛАН ГОТОВКИ</small><h2>${P().length ? P().length+' '+({one:'блюдо',few:'блюда',many:'блюд'}[pluralRu.select(P().length)] || 'блюда')+' · '+portionsLabel(P().reduce((sum,[,n])=>sum+n,0)) : 'Собери меню'}</h2></div>${dishArt('menu','План',3)}</div>${!T && !P().length ? '<h2>Готовые планы</h2>'+studioPlanTiles() : ''}`) +
      P()
        .map(
          ([id, n]) =>
            `<div class="row tight"><strong class="grow">${E(R(id).name)}</strong>${B('−', 'minus', 'soft', id, 'aria-label="Уменьшить"')}<input class="amount" inputmode="numeric" type="number" min="1" max="9999" data-p="${E(id)}" aria-label="Количество: ${E(R(id).name)}" value="${n}">${B('+', 'plus', 'soft', id, 'aria-label="Увеличить"')}${B('✕', 'remove', 'warn', id, 'aria-label="Убрать из меню"')}</div>`
        )
        .join('') +
      act('+ Добавить в меню', 'pick') +
      (P().length
        ? act(`Список покупок · ${buys().length}`, 'cart') +
          act('К готовке', 'cookList', 'soft') +
          act('Очистить меню', 'clearAsk', 'warn')
        : '');
  if (V === 'cart') {
    const rows = buys(), needed=rows.filter(x=>cartStatus(x)==='needed'), done=rows.filter(x=>cartStatus(x)!=='needed');
    out = H('Список покупок','plan',B('⋯','cartMenu','quiet','','aria-label="Настройки списка покупок"'))+
      `<div class="studio-intro studio-mint"><div><h2>${needed.length?'Осталось позиций: '+needed.length:'Всё отмечено'}</h2></div></div><h2>Нужно купить</h2>${studioShoppingGroups(needed) || '<p class="empty-note">Покупок не осталось.</p>'}
      ${done.length?`<h2>Уже есть · ${done.length}</h2>${done.map(cartChoice).join('')}`:''}`;
  }
  if (V === 'cookList') out = cookQueue();
  if (V === 'cook' && r) {
    let x = S.cooks[ck()],
      n = C === 'plan' ? x?.n || S.plan[I] || r.n : r.n;
    const total=r.steps.length, marked=x?.marks.length||0;
    const cardArt=photoOK(r.coverPhoto) || r.coverKey || artAsset('dish-'+(r.studioId||r.id));
    const art=!T
      ? `<figure class="prep-recipe-art">${dishArt(r.id,r.name,r.art)}<figcaption>${cardArt ? 'Обложка рецепта' : 'Иллюстрация'}</figcaption></figure>` : '';
    out =
      H(T?r.name:'Готовим', C === 'plan' ? 'cookList' : 'recipeBack') +
      `<section class="prep-cooking">${!T ? `<div class="prep-cooking-title"><strong>${E(r.name)}</strong><small>${portionsLabel(n)}</small></div>` : ''}${batchNote(r, true)}${cookProgress(marked,total)}${art}` +
      (T?studioCurrentStep(r,x):prepStepPanel(r,x)) +
      `<details class="cook-ingredients"><summary>Ингредиенты на всё блюдо · ${r.lines.length}</summary>${ingredients(r, n)}</details>` +
      `<details class="studio-all-steps"><summary>Все шаги</summary>${r.steps.map((s,j)=>check(s,'','step',j,x?.marks.includes(j))).join('')}</details>` +
      act('Завершить готовку', 'finish', !T && marked < total ? 'soft' : 'primary')+'</section>';
  }
  if (V === 'home') out = home();
  if (V === 'stats' && !T) out = stats();
  if (V === 'season' && !T) out = seasonView();
  if (V === 'freezer') out = freezer();
  if (V === 'achievements') out = achievements();
  N.dataset.active = V;
  A.dataset.view = V;
  document.body.classList.toggle('season-page', V === 'season' && !T);
  A.innerHTML = out || H('Рецепты', 'recipes');
  document.body.classList.add('studio-mode');
  setupTreeMotion();
  renderGuide();
}
const field = (name, label, min, max, val = '') =>
  `<label class="field">${label}<input name="${name}" type="number" inputmode="numeric" required min="${min}" max="${max}" value="${E(val)}"></label>`;
const submit = (t) => `<button class="primary action">${t}</button>`;
function search() {
  sheet(
    'Ингредиенты',
    `<div class="catalog-controls"><input id="q" class="wide" type="search" placeholder="Поиск" aria-label="Поиск ингредиента" autocomplete="off" enterkeyhint="search">${B('+ Добавить новый', 'custom', 'quiet wide')}</div><div id="results"></div>`,
    'catalog-sheet'
  );
  results();
}
let recipeQuery = '',
  recipeCategory = '',
  guideQuery = '', guideCategory = '';
function recipeResults() {
  const term = norm(T ? guideQuery : recipeQuery),
    category = T ? guideCategory : recipeCategory,
    matches = S.recipes.filter(
      (r) =>
        (!term || norm(r.name).includes(term)) &&
        (category === '' || artIndex(r.name, r.art) === +category)
    );
  if (!matches.length)
    return `<p class="empty-note">${term || category !== '' ? 'По этим условиям ничего не нашлось.' : 'Здесь будут твои рецепты. Добавь первое блюдо, чтобы начать.'}</p>`;
  return matches
    .map((r) =>
      recipeSwipe(
        r,
        row(
          `${dishArt(r.id, r.name, r.art)}<span class="grow"><strong>${E(r.name)}</strong><small>${portionsLabel(r.n)}</small></span><span class="chevron" aria-hidden="true">›</span>`,
          'recipe',
          r.id,
          'recipe-card'
        )
      )
    )
    .join('');
}
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').trim();
const aliases = {
  i4_13: 'паста спагетти пенне рожки макаронные изделия вермишель',
  i2_0: 'яйцо куриное',
  i3_0: 'репчатый лук',
  i4_0: 'пшеничная мука',
  i3_12: 'болгарский перец',
  i3_9: 'болгарский перец',
  i4_3: 'панировка'
};
delete aliases.i3_12;
function results() {
  let q = norm($('q').value);
  const pane = $('results');
  pane.scrollTop = 0;
  pane.innerHTML = q
    ? all()
        .filter((x) =>
          q.split(/\s+/).every((t) => norm(x.name + ' ' + (aliases[x.id] || '')).includes(t))
        )
        .slice(0, 80)
        .map((i) =>
          row(icon(i.c + 3) + `<span class="grow">${E(i.name)}</span>`, 'ingredient', i.id)
        )
        .join('')
    : '';
}
function addIng(id) {
  let i = G(id),
    j = draft.lines.findIndex((x) => x[0] === id);
  if (j < 0) {
    j = draft.lines.length;
    draft.lines.push([id, T?.stage === 0 && i.unit === 'г' ? 100 : 1, i.unit]);
  }
  guideDraft();
  D.close();
  render();
  let el = A.querySelector(`[data-q="${j}"]`);
  el?.focus();
}
const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dateOK = (d) =>
  typeof d === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  !Number.isNaN(Date.parse(d)) &&
  new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d &&
  d <= localDate();
const dateLabel = (d) =>
  d ? new Date(d + 'T12:00:00').toLocaleDateString('ru-RU') : 'Дата не указана';
function stockBatches(x) {
  return Array.isArray(x.batches) ? x.batches.map((b) => ({ ...b })) : [{ n: x.n, date: null }];
}
function putStock(id, name, art, batches) {
  batches = batches.filter((b) => b.n > 0);
  if (batches.length) {
    S.stock[id] = {
      name,
      n: batches.reduce((sum, b) => sum + b.n, 0),
      art: art ?? R(id)?.art ?? S.stock[id]?.art ?? artIndex(name),
      batches
    };
  } else delete S.stock[id];
  save();
}
function addStock(id, name, n, date) {
  const x = S.stock[id],
    b = x ? stockBatches(x) : [];
  b.push({ n, date });
  putStock(id, name, x?.art, b);
}
function takeStock(id, n) {
  const x = S.stock[id],
    b = stockBatches(x).sort((a, c) => (a.date || '0000').localeCompare(c.date || '0000'));
  let remaining = n;
  for (const batch of b) {
    const used = Math.min(batch.n, remaining);
    batch.n -= used;
    remaining -= used;
    if (!remaining) break;
  }
  putStock(id, x.name, x.art, b);
}
function setStock(id, name, n, art) {
  const x = S.stock[id],
    b = x ? stockBatches(x) : [];
  const diff = n - (x?.n || 0);
  if (diff > 0) {
    if (b.length) b[b.length - 1].n += diff;
    else b.push({ n: diff, date: null });
  } else if (diff < 0) {
    let rest = -diff;
    for (const batch of b.sort((a, c) => (a.date || '0000').localeCompare(c.date || '0000'))) {
      let used = Math.min(batch.n, rest);
      batch.n -= used;
      rest -= used;
      if (!rest) break;
    }
  }
  putStock(id, name, art ?? x?.art, b);
}
function dateField(value = localDate()) {
  return `<label class="field">Дата заморозки<input name="frozenAt" type="date" value="${E(value)}" max="${localDate()}" required></label>`;
}
function stock(id) {
  let x = S.stock[id];
  if (!x) return;
  sheet(
    x.name,
    `<p>Партии: ${stockBatches(x)
      .map((b) => `${dateLabel(b.date)} — ${b.n} шт.`)
      .join(
        '; '
      )}</p><form id="take" data-id="${E(id)}">${field('n', 'Сколько достать?', 1, x.n, 1)}${submit('Достать')}${actId('Исправить остаток', 'stockEdit', id)}</form>`
  );
}
const actId = (t, a, id) => B(t, a, 'quiet action', id);
function noteField(value = '') {
  return `<label class="field batch-note-field">Заметка на следующий раз <span>(необязательно)</span><textarea name="lastNote" maxlength="240" rows="2" placeholder="Например: соли чуть меньше">${E(value)}</textarea></label>`;
}
function saveBatchNote(r, raw, allowDelete = false) {
  if (!r || T) return;
  const note = String(raw ?? '').trim().slice(0, 240);
  if (note) r.lastNote = note;
  else if (allowDelete) delete r.lastNote;
}
function batchNote(r, withPet = false) {
  if (T) return '';
  const prepared = r.lastNote ? `<p>${E(r.lastNote)}</p>` : '';
  if (withPet && !prepared) return '';
  return `<aside class="batch-note"><strong>С прошлой готовки</strong>${prepared}${!withPet ? B(r.lastNote ? 'Изменить заметку' : '+ Добавить заметку', 'editBatchNote', 'quiet', r.id) : (prefs.talk !== false && petOk(prefs.pet) ? `<span class="batch-note-pet">${E(petName())} напоминает</span>` : '')}</aside>`;
}
function finish() {
  let r = R(I),
    id = I,
    n = C === 'plan' ? S.cooks[ck()]?.n || S.plan[id] || r.n : r.n;
  if (T) {
    sheet('Завершить готовку', `${speech('Блюдо готово. Давай уберём его в морозилку.', T.pet)}<form id="stockFinish" data-id="${E(id)}">${field('n', 'В морозилку, шт.', 1, 999999, 1)}${dateField()}${submit('В морозилку')}</form>`);
    return;
  }
  const cover=dishArt(r.id,r.name,r.art);
  sheet('Готово!', `<div class="prep-finish-banner">${cover}<strong>${E(r.name)}</strong></div><form id="stockFinish" data-id="${E(id)}"><h3>Сохранить порции</h3><div class="prep-portions">${field('n','Порций',1,999999,n)}<div>${B('−','prepPortions','soft',-1,'aria-label="Уменьшить число порций"')}${B('+','prepPortions','soft',1,'aria-label="Увеличить число порций"')}</div></div>${dateField()}${noteField()}${submit('❄ В морозилку')}${act('Завершить без заморозки','finishWithout','soft')}</form>`,'prep-finish');
}
function finishMark(frozen = false) {
  const id = I,
    planned = C === 'plan';
  const count = !planned || !S.cooks[ck()]?.done;
  if (planned) {
    S.cooks[ck()] = { done: true, marks: [] };
    delete S.cooks['solo:' + id];
  } else delete S.cooks[ck()];
  if (!T && count) {
    const a = awardState(),
      earned = [newMedal('cooking', ++a.cooking)];
    if (frozen) earned.push(newMedal('freezer', ++a.freezer));
    const completed = planned && P().length > 0 && P().every(([k]) => S.cooks['plan:' + k]?.done);
    if (completed && !a.planCounted) {
      a.planCounted = true;
      earned.push(newMedal('plan', ++a.plan));
    }
    const holidayWon = false;
    noteAwards(
      earned,
      holidayWon
        ? 'Праздничный стол готов!'
        : completed
          ? 'Все блюда из меню готовы!'
          : frozen
            ? 'Блюдо готово и порции в морозилке!'
            : 'Блюдо готово!',
      holidayWon
        ? 'Новогодний наряд ждёт на главной.'
        : completed
          ? 'Можно отдохнуть или составить новое меню.'
          : frozen
            ? 'Теперь под рукой есть запас.'
            : 'Если есть другие блюда, можно вернуться в меню.'
    );
    if (holidayWon && (!petOk(prefs.pet) || prefs.talk === false))
      toast('Праздничный стол готов! Наряд открыт.');
  }
  return { id, planned };
}

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x),
  text = (s, max) => typeof s === 'string' && s.trim().length > 0 && s.length <= max,
  idok = (s) =>
    typeof s === 'string' && /^[\w-]{1,100}$/.test(s) && !Object.hasOwn(Object.prototype, s),
  int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
function valid(x) {
  if (
    !isObj(x) ||
    !Array.isArray(x.recipes) ||
    !Array.isArray(x.custom) ||
    !['plan', 'checks', 'cooks', 'stock'].every((k) => isObj(x[k]))
  )
    return false;
  if (
    !x.custom.every(
      (i) => isObj(i) && idok(i.id) && text(i.name, 80) && int(i.c, 0, 7) && units.includes(i.unit)
    )
  )
    return false;
  let iset = new Set(base.concat(x.custom).map((i) => i.id));
  if (iset.size !== base.length + x.custom.length) return false;
  if (
    !x.recipes.every(
      (r) =>
        isObj(r) &&
        idok(r.id) &&
        text(r.name, 80) &&
        int(r.n, 1, 9999) &&
        Array.isArray(r.steps) &&
        r.steps.length &&
        r.steps.every((s) => text(s, 240)) &&
        (r.lastNote === undefined || text(r.lastNote, 240)) &&
        Array.isArray(r.lines) &&
        r.lines.length &&
        r.lines.every(
          (l) =>
            Array.isArray(l) &&
            l.length === 3 &&
            iset.has(l[0]) &&
            typeof l[1] === 'number' &&
            l[1] > 0 &&
            l[1] <= 999999 &&
            units.includes(l[2])
        )
    )
  )
    return false;
  let rs = new Map(x.recipes.map((r) => [r.id, r]));
  return (
    rs.size === x.recipes.length &&
    (x.usualHome === undefined || (isObj(x.usualHome) && Object.entries(x.usualHome).every(([k, v]) => iset.has(k) && v === true))) &&
    (x.cartHome === undefined || (isObj(x.cartHome) && Object.entries(x.cartHome).every(([k, v]) => {
      const [ingredient, unit, ...rest] = k.split('|');
      return !rest.length && iset.has(ingredient) && units.includes(unit) && Number.isFinite(v) && v >= 0;
    }))) &&
    Object.entries(x.plan).every(([k, n]) => rs.has(k) && int(n, 1, 9999)) &&
    Object.entries(x.checks).every(
      ([k, v]) =>
        k.split('|').length === 2 &&
        iset.has(k.split('|')[0]) &&
        units.includes(k.split('|')[1]) &&
        v === true
    ) &&
    Object.entries(x.stock).every(
      ([k, s]) =>
        idok(k) &&
        isObj(s) &&
        text(s.name, 80) &&
        int(s.n, 1, Number.MAX_SAFE_INTEGER) &&
        (s.batches === undefined ||
          (Array.isArray(s.batches) &&
            s.batches.length > 0 &&
            s.batches.every(
              (b) =>
                isObj(b) &&
                int(b.n, 1, Number.MAX_SAFE_INTEGER) &&
                (b.date === null || dateOK(b.date))
            ) &&
            s.batches.reduce((n, b) => n + b.n, 0) === s.n))
    ) &&
    Object.entries(x.cooks).every(([k, s]) => {
      let [c, id, ...extra] = k.split(':');
      return (
        !extra.length &&
        ['plan', 'solo'].includes(c) &&
        rs.has(id) &&
        (c !== 'plan' || Object.hasOwn(x.plan, id)) &&
        isObj(s) &&
        Array.isArray(s.marks) &&
        s.marks.every((j) => int(j, 0, rs.get(id).steps.length - 1)) &&
        (s.n === undefined || int(s.n, 1, 9999)) &&
        (s.done === undefined || s.done === true)
      );
    })
  );
}
function download() {
  const serialized = JSON.stringify({ version: 2, data: S, prefs: petPrefs(prefs) }, null, 2),
    url = URL.createObjectURL(new Blob([serialized], { type: 'application/json' })),
    a = document.createElement('a');
  a.href = url;
  a.download = 'zagotovki-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
  D.close();
}
$('file').onchange = async (e) => {
  let f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    if (f.size > 5e6) throw 0;
    let x = JSON.parse(await f.text());
    if (
      ![1, 2].includes(x.version) ||
      !valid(x.data) ||
      (x.version === 2 &&
        (!isObj(x.prefs) ||
          typeof x.prefs.started !== 'boolean' ||
          typeof x.prefs.talk !== 'boolean' ||
          !(x.prefs.pet === '' || petOk(x.prefs.pet))))
    )
      throw 0;
    pending(x);
  } catch {
    sheet('Не удалось открыть копию', act('Закрыть', 'close', 'soft'));
  }
};
function pending(
  x,
  note = 'Данные приложения будут заменены данными из файла. Если в файле есть настройки помощника, они тоже восстановятся.'
) {
  backup = x;
  confirmSheet('Заменить данные?', 'restore', 'Восстановить', note);
}
function adjust(id, n) {
  if (!Number.isFinite(n)) return;
  const old = S.plan[id];
  S.plan[id] = Math.max(1, Math.min(9999, Math.round(n)));
  if (!old) treeEarn('menu');
  prune();
  if (T?.stage === 1 && id === T.id && old && old !== S.plan[id]) T.stage = 2;
  save();
  if (V === 'plan') renderGuide();
}
function remove(id) {
  reaction = '';
  delete S.plan[id];
  if (!T && !P().length) awardState().planCounted = false;
  delete S.cooks['plan:' + id];
  prune();
  save();
  render();
}
const routes = new Set(['home', 'recipes', 'plan', 'freezer', 'cart', 'cookList', 'stats']);
document.addEventListener('click', (e) => {
  let b = e.target.closest('[data-a]');
  if (!b) return;
  let a = b.dataset.a,
    id = b.dataset.id,
    r = R(I);
  if (onExtra(a, id, b, e)) return;
  if (routes.has(a)) {
    if (D.open) D.close();
    if (V !== a) go(a);
    return;
  }
  switch (a) {
    case 'close':
      dismissSheet();
      break;
    case 'recipe':
      go('recipe', id);
      break;
    case 'recipeBack':
      go('recipe', I);
      break;
    case 'new':
      if (T?.stage === 0 && T.intro <= intro.length) break;
      draft =
        T?.stage === 0 && T.draft ? T.draft : { id: '', name: '', n: 1, lines: [], steps: [''] };
      go('edit');
      guideDraft();
      break;
    case 'edit':
      draft = JSON.parse(JSON.stringify(r));
      go('edit', I);
      break;
    case 'leaveEdit':
      go(I ? 'recipe' : 'recipes', I);
      break;
    case 'draftPortions': {
      if (!draft || V !== 'edit') break;
      const field = $('en');
      const current = field?.valueAsNumber;
      const delta = Number(id);
      if (!field || ![-1,1].includes(delta)) break;
      field.value = Math.max(1, Math.min(9999, (Number.isFinite(current) ? Math.trunc(current) : 1) + delta));
      field.dispatchEvent(new Event('input',{bubbles:true}));
      break;
    }
    case 'addStep':
      draft.steps.push('');
      guideDraft();
      render();
      A.querySelector(`[data-step="${draft.steps.length - 1}"]`)?.focus();
      break;
    case 'delStep':
      draft.steps.splice(+id, 1);
      guideDraft();
      render();
      break;
    case 'delIng':
      draft.lines.splice(+id, 1);
      guideDraft();
      render();
      break;
    case 'catalog':
      search();
      break;
    case 'ingredient':
      addIng(id);
      break;
    case 'custom': {
      let name = $('q')?.value || '',
        c = '7';
      sheet(
        'Свой ингредиент',
        `<form id="newIng"><label class="field">Название<input required maxlength="80" name="name" value="${E(name)}"></label><label class="field">Категория<select name="c">${cats.map(([n], j) => `<option value="${j}" ${+c === j ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${submit('Добавить')}</form>`
      );
      break;
    }
    case 'toPlan':
      if (!S.plan[I]) adjust(I, r.n);
      go('plan');
      break;
    case 'pick':
      sheet(
        'Добавить в меню',
        S.recipes
          .filter((x) => !S.plan[x.id])
          .map((x) => row(E(x.name), 'pickOne', x.id))
          .join('') ||
          `<p class="sub">${S.recipes.length ? 'Все блюда уже в меню.' : 'У тебя пока нет рецептов'}</p>`
      );
      break;
    case 'pickOne':
      adjust(id, R(id).n);
      D.close();
      render();
      break;
    case 'minus':
    case 'plus':
      adjust(id, S.plan[id] + (a === 'plus' ? 1 : -1));
      render();
      break;
    case 'remove':
      if (S.cooks['plan:' + id]?.marks.length) {
        sheet(
          'Убрать блюдо из меню?',
          `<p>Отметки шагов этого блюда будут сброшены.</p>${B('Убрать', 'removeYes', 'primary action', id)}${act('Отмена', 'close', 'quiet')}`
        );
      } else remove(id);
      break;
    case 'removeYes':
      D.close();
      remove(id);
      break;
    case 'cartMenu':
      sheet('Список покупок', act('Снять все отметки', 'resetChecks', 'soft'));
      break;
    case 'resetChecks':
      S.checks = {};
      S.cartHome = {};
      save();
      D.close();
      render();
      break;

    case 'clearAsk':
      confirmSheet(
        'Очистить меню и список покупок?',
        'clearYes',
        'Очистить',
        Object.entries(S.cooks).some(([k, c]) => k.startsWith('plan:') && c.marks.length)
          ? 'Отметки незавершённых шагов тоже будут сброшены.'
          : ''
      );
      break;
    case 'clearYes':
      reaction = '';
      S.plan = {};
      if (!T) awardState().planCounted = false;
      S.checks = {};
      S.cartHome = {};
      for (let k of Object.keys(S.cooks)) if (k.startsWith('plan:')) delete S.cooks[k];
      save();
      D.close();
      render();
      break;
    case 'cartItem':
      openCartItem(id);
      break;
    case 'cartBought':
    case 'cartAtHome':
    case 'cartNeeded':
    case 'cartUsual': {
      const x = buys().find(item => item.k === id);
      if (!x) break;
      const local = S.cartHome ??= {};
      const usual = S.usualHome ??= {};
      if (a === 'cartUsual') {
        if (usual[x.i]) delete usual[x.i];
        else usual[x.i] = true;
        delete local[id];
      } else if (a === 'cartBought') {
        S.checks[id] = true;
        if (T?.stage === 2) T.stage = 3;
        delete local[id];
      } else {
        delete S.checks[id];
        local[id] = a === 'cartAtHome' ? x.q : 0;
      }
      save();
      D.close();
      render();
      Array.from(A.querySelectorAll('[data-a="cartItem"]')).find(el => el.dataset.id === id)?.focus({ preventScroll: true });
      break;
    }
    case 'buy': {
      const before = new Map(
        Array.from(A.querySelectorAll('[data-a=buy]'), (x) => [
          x.dataset.id,
          x.getBoundingClientRect().top
        ])
      );
      if (S.checks[id]) delete S.checks[id];
      else S.checks[id] = true;
      if (T?.stage === 2 && S.checks[id]) T.stage = 3;
      save();
      render();
      const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (const x of A.querySelectorAll('[data-a=buy]')) {
        const dy = before.get(x.dataset.id) - x.getBoundingClientRect().top;
        if (motion && dy)
          x.animate?.([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], {
            duration: 220,
            easing: 'cubic-bezier(.2,.8,.2,1)'
          });
        if (x.dataset.id === id) {
          x.focus({ preventScroll: true });
          if (motion && S.checks[id])
            x.querySelector('.check').animate?.(
              [{ transform: 'scale(.78)' }, { transform: 'scale(1)' }],
              180
            );
        }
      }
      break;
    }
    case 'solo':
      startRecipe(I);
      break;
    case 'cookPlan':
      if (S.cooks['plan:' + id]?.done) {
        reaction = '';
        delete S.cooks['plan:' + id];
        save();
      }
      go('cook', id, 'plan');
      break;
    case 'prepReview':
      cookReview=id==='current'?null:+id;
      render();
      A.querySelector('.prep-step-card')?.scrollIntoView({block:'nearest'});
      break;
    case 'prepPortions': {
      const field=$('stockFinish')?.elements.n;
      if(field) field.value=Math.min(+field.max,Math.max(+field.min,(+field.value||1)+(+id)));
      break;
    }
    case 'step': {
      cookReview = null;
      let x = (S.cooks[ck()] ??= { marks: [], n: C === 'plan' ? S.plan[I] : r.n }),
        j = +id;
      if (x.marks.includes(j)) x.marks = x.marks.filter((i) => i !== j);
      else x.marks.push(j);
      if (!x.marks.length) delete S.cooks[ck()];
      save();
      const expanded = [...A.querySelectorAll('.prep-cooking details')].map(d=>d.open);
      render();
      A.querySelectorAll('.prep-cooking details').forEach((d,i)=>d.open=!!expanded[i]);
      const step = A.querySelector(`[data-a=step][data-id="${j}"]`);
      step?.focus({ preventScroll: true });
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        step
          ?.querySelector('.check')
          .animate?.([{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], 170);
      break;
    }
    case 'finish':
      if (T && (C !== 'plan' || T.stage !== 3 || !S.cooks[ck()]?.marks.length)) {
        toast('Сначала отметь один шаг пробной готовки.');
        break;
      }
      if (T) {
        finish();
        break;
      }
      if ((S.cooks[ck()]?.marks.length || 0) < r.steps.length)
        confirmSheet('Завершить готовку?', 'finishYes', 'Завершить', 'Не все шаги отмечены.');
      else finish();
      break;
    case 'finishYes':
      finish();
      break;
    case 'editBatchNote':
      if (!T && R(id)) sheet('Заметка к рецепту', `<form id="batchNoteEdit" data-id="${E(id)}">${noteField(R(id).lastNote)}${submit('Сохранить заметку')}</form>`);
      break;
    case 'finishWithout': {
      const note = $('stockFinish')?.elements.lastNote?.value;
      saveBatchNote(R(I), note);
      if (note?.trim()) treeEarn('note');
      let { id, planned } = finishMark();
      save();
      D.close();
      go(planned ? 'plan' : 'recipe', planned ? '' : id, 'solo', true);
      break;
    }
    case 'stockQuickTake': {
      const old = S.stock[id];
      if (!old || T) break;
      const earned = treeEarn('take');
      takeStock(id, 1);
      render();
      toast('Достали 1 порцию', () => { S.stock[id] = old; undoTreeTake(earned); save(); render(); });
      break;
    }
    case 'homeOldStock':
      if (!T && S.stock[id]) {
        if (D.open) D.close();
        go('freezer');
        stock(id);
      }
      break;
    case 'studioTab':
      if (!T) {
        studioTab = id === 'library' ? 'library' : 'mine';
        render();
        A.querySelector('.studio-tabs .selected')?.focus({preventScroll:true});
      }
      break;
    case 'studioRecipe':
      if (!T) studioRecipeSheet(id);
      break;
    case 'studioSave':
      if (!T) {
        const r = studioImport(id);
        if (!r) break;
        studioTab = 'mine';save();D.close();go('recipe',r.id);
      }
      break;
    case 'studioPlan':
      if (!T) studioPlanSheet(id);
      break;
    case 'studioGuide':
      if (!T) studioGuideSheet(id);
      break;
    case 'hallMedal':
      hallDetail(id);
      break;
    case 'medalsResetStart':
      if (!T) sheet('Сбросить прогресс медалей?',`<p>Исчезнут медали и счётчики достижений. Рецепты, меню, морозилка, профиль, питомец, наряды и сезонное событие останутся.</p>${act('Продолжить','medalsResetConfirm','soft')}${act('Отмена','close','quiet')}`);
      break;
    case 'medalsResetConfirm':
      if (!T && D.open) sheet('Подтвердить сброс',`<p>Медали сбросятся до нуля. Это нельзя отменить из этого меню.</p>${act('Сбросить медали','medalsResetApply','warn')}${act('Отмена','close','quiet')}`,'medals-reset-confirm');
      break;
    case 'medalsResetApply':
      if (!T && D.open && D.classList.contains('medals-reset-confirm')) {
        const previous = S.awards;
        S.awards={recipes:[],plan:0,cooking:0,freezer:0,planCounted:P().length>0&&P().every(([id])=>S.cooks['plan:'+id]?.done)};
        if (!writeLocal(K,S)) S.awards=previous;
        else { D.close();render();toast('Прогресс медалей сброшен'); }
      }
      break;
    case 'kitchenDrawer':
      openKitchenDrawer();
      break;
    case 'drawerHall':
      D.close();
      if (!T || T.stage === 5) go('achievements');
      break;
    case 'drawerSeason':
      D.close();
      if (!T && seasonPhase()==='upcoming') toast('«Ёлка на кухне». ' + seasonTime());
      else if (!T && seasonOpen()) go('season');
      break;
    case 'drawerBackup':
      D.close();
      if (!T) sheet('Резервная копия',
        act('Сохранить копию','export') + act('Восстановить из файла','import','soft') + autoBackupRow());
      break;
    case 'drawerSettings':
      D.close();
      settings();
      break;
    case 'resumeHome': {
      const split = id.indexOf(':');
      const mode = id.slice(0, split);
      const rid = id.slice(split + 1);
      if (R(rid)) go('cook', rid, mode);
      break;
    }
    case 'stock':
      stock(id);
      break;
    case 'stockEdit':
      sheet(
        S.stock[id].name,
        `<form id="stockEdit" data-id="${E(id)}">${field('n', 'Остаток, шт.', 0, Number.MAX_SAFE_INTEGER, S.stock[id].n)}${submit('Сохранить')}</form>`
      );
      break;
    case 'stockAdd':
      sheet(
        'Добавить в морозилку',
        `<form id="stockAdd">${S.recipes.length ? `<label class="field">Рецепт<select name="recipe">${S.recipes.map((x) => `<option value="${E(x.id)}">${E(x.name)}</option>`).join('')}<option value="">Добавить без рецепта</option></select></label>` : ''}<label class="field" id="stockName" ${S.recipes.length ? 'hidden style="display:none"' : ''}>Название<input name="name" maxlength="80" ${S.recipes.length ? '' : 'required'}></label>${field('n', 'Количество', 1, 999999)}${dateField()}${submit('Добавить')}</form>`
      );
      break;
    case 'undo':
      if (undo) {
        let f = undo;
        undo = null;
        clearTimeout(timeout);
        $('toast').hidden = true;
        f();
      }
      break;
    case 'backup':
      sheet(
        'Резервная копия',
        act('Сохранить копию', 'export') +
          act('Восстановить из файла', 'import', 'soft') +
          autoBackupRow() +
          `<p class="sub">Автоматическая копия сохраняется раз в сутки, пока приложение открыто.</p>`
      );
      break;
    case 'autoRestore': {
      const saved = readLocal(AUTO_BACKUP);
      if (saved && [1, 2].includes(saved.version) && valid(saved.data))
        pending(
          saved,
          'Текущие данные будут заменены автоматической копией от ' +
            new Date(saved.savedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) +
            '.'
        );
      else toast('Точка восстановления недоступна');
      break;
    }
    case 'export':
      download();
      break;
    case 'import':
      $('file').click();
      break;
    case 'restore':
      if (backup) {
        const data = backup.data;
        delete data.goal;
        initAwards(data);
        initSeason(data);
        if (!writeLocal(K, data)) break;
        S = data;
        if (backup.version === 2) {
          const restored = petPrefs({
            ...backup.prefs,
            userName: cleanUserName(backup.prefs.userName) || prefs.userName
          });
          if (writeLocal(PK, restored)) prefs = restored;
          else break;
        }
        reaction = '';
        $('pet-status').hidden = true;
        backup = null;
        D.close();
        go('recipes');
        if (!cleanUserName(prefs.userName)) profileEditor('home');
        toast('Копия восстановлена');
      }
      break;
  }
});
document.addEventListener('input', (e) => {
  let el = e.target;
  if (el.form?.id === 'studioPlanForm') studioPlanShopping(el.form);
  if (el.id === 'q') results();
  if (el.name === 'userName' && el.form?.id === 'profileNameForm') {
    const value=cleanUserName(el.value);
    el.form.querySelector('button.primary').disabled = !value || (el.form.dataset.mode==='inline' && value===cleanUserName(prefs.userName));
    return;
  }
  if (el.id === 'recipeSearch') {
    if (T) guideQuery = el.value;
    else recipeQuery = el.value;
    $('recipeResults').innerHTML = recipeResults();
    return;
  }
  if (!draft || V !== 'edit') return;
  if (el.id === 'ename') {
    draft.name = el.value;
    updateArtPreview();
  }
  if (el.id === 'en') draft.n = el.value;
  if ('q' in el.dataset) draft.lines[+el.dataset.q][1] = el.value;
  if ('step' in el.dataset) draft.steps[+el.dataset.step] = el.value;
  guideDraft();
  if (T?.stage === 0) renderGuide({ reveal: false });
});
document.addEventListener('change', (e) => {
  let el = e.target;
  if (el.id === 'recipe-photo') { loadRecipePhoto(el.files?.[0]); return; }
  if (el.id === 'recipe-category' && draft) {
    draft.art = el.value === '' ? null : +el.value;
    updateArtPreview();
    guideDraft();
  }
  if (el.id === 'recipeCategory') {
    if (T) guideCategory = el.value;
    else recipeCategory = el.value;
    $('recipeResults').innerHTML = recipeResults();
  }
  if (el.dataset.p) {
    adjust(el.dataset.p, el.valueAsNumber);
    el.value = S.plan[el.dataset.p];
  }
  if ('u' in el.dataset && draft) draft.lines[+el.dataset.u][2] = el.value;
  if (V === 'edit') guideDraft();
  if (el.name === 'skin' && el.form?.id === 'petLook' && $('studio-wardrobe-preview'))
    $('studio-wardrobe-preview').innerHTML = studioPet(prefs.pet, 'peek', el.value);
  if (el.name === 'recipe' && el.form?.id === 'stockAdd') {
    let lbl = $('stockName');
    lbl.hidden = !!el.value;
    lbl.style.display = el.value ? 'none' : '';
    lbl.querySelector('input').required = !el.value;
  }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  let f = e.target,
    d = new FormData(f),
    id = f.dataset.id,
    n = Number(d.get('n'));
  if (f.id === 'winterFreeze') { winterFreeze(id,n); return; }
  if (f.id === 'studioPlanForm' && !T) {studioPlanAdd(f);return;}
  if (f.id === 'batchNoteEdit') {
    saveBatchNote(R(id), d.get('lastNote'), true);
    save();
    D.close();
    render();
    return;
  }
  if (f.id === 'profileNameForm') {
    const name = cleanUserName(d.get('userName')),
      mode = f.dataset.mode;
    if (!name) return;
    const updated = { ...prefs, userName: name };
    if (!writeLocal(PK, updated)) return;
    prefs = updated;
    if (mode === 'learn') trainingStart();
    else if (mode === 'inline') {
      f.elements.userName.value = name;
      f.querySelector('button.primary').disabled = true;
      toast('Имя сохранено');
    } else {
      D.close();
      render();
      if (T?.stage === 5 && T.result) tutorialEnd();
    }
    return;
  }
  if (f.id === 'seasonPickForm' && !T && seasonOpen() && !S.holiday.unlocked) {
    const h = S.holiday,
      ids = [...new Set(d.getAll('recipes'))].filter((id) => R(id) && !h.done.includes(id));
    if (ids.length !== 3 - h.done.length) {
      toast('Выбери нужное число блюд.');
      return;
    }
    h.picks = [...h.done, ...ids];
    save();
    D.close();
    render();
    return;
  }
  if (f.id === 'petLook' && !T && petOk(prefs.pet)) {
    const name = String(d.get('petName') || '')
        .trim()
        .slice(0, 24),
      chosen = d.get('skin'),
      skin = ['chef', 'scarf'].includes(chosen)
        ? chosen
        : chosen === 'winter' && S.holiday.unlocked
          ? 'winter'
          : chosen === 'baker' && S.holiday.baker ? 'baker' : '';
    if (setPetPrefs({ ...prefs, names: { ...prefs.names, [prefs.pet]: name }, skin })) D.close();
    return;
  }
  if (f.id === 'editor') {
    let name = draft.name.trim(),
      steps = draft.steps.map((x) => x.trim());
    if (!name || !steps.length || steps.some((x) => !x) || !draft.lines.length) {
      let el = $('err');
      el.hidden = false;
      el.textContent = !name
        ? 'Укажите название.'
        : !draft.lines.length
          ? 'Добавьте ингредиент.'
          : 'Добавьте шаги.';
      return;
    }
    let old = R(draft.id),
      r = {
        ...draft,
        id: draft.id || uid(),
        name,
        n: +draft.n,
        lines: draft.lines.map(([i, q, u]) => [i, +q, u]),
        steps
      };
    if (old) {
      S.recipes = S.recipes.map((x) => (x.id === r.id ? r : x));
      if (JSON.stringify(old.steps) !== JSON.stringify(steps)) {
        for (let k of ['solo:', 'plan:']) if (!S.cooks[k + r.id]?.done) delete S.cooks[k + r.id];
      }
      if (S.stock[r.id]) {
        S.stock[r.id].name = name;
        S.stock[r.id].art = artIndex(name, r.art);
      }
    } else {
      S.recipes.push(r);
      if (!T) {
        treeEarn('recipe');
        const a = awardState();
        if (!a.recipes.includes(r.id)) {
          a.recipes.push(r.id);
          noteAwards(
            [newMedal('recipes', a.recipes.length)],
            'Рецепт сохранён!',
            'Когда захочешь приготовить, добавь его в меню.'
          );
        }
      }
    }
    if (T?.stage === 0) {
      T.id = r.id;
      T.stage = 1;
      T.gesture = 0;
      delete T.draft;
      prune();
      save();
      go('recipes', '', 'solo', true);
      return;
    }
    prune();
    save();
    go('recipe', r.id, 'solo', true);
    return;
  }
  if (f.id === 'newIng') {
    let name = String(d.get('name')).trim(),
      c = +d.get('c');
    if (!name) {
      f.elements.name.value = '';
      f.reportValidity();
      return;
    }
    let x = all().find((i) => norm(i.name) === norm(name));
    if (!x) {
      x = { id: uid(), name, c, unit: cats[c][1] };
      S.custom.push(x);
      save();
    }
    addIng(x.id);
    return;
  }
  if (f.id === 'stockFinish' || f.id === 'stockAdd') {
    let rid = f.id === 'stockFinish' ? id : d.get('recipe'),
      r = R(rid),
      name = r?.name || String(d.get('name') || '').trim();
    if (!name) {
      let field = f.elements.name;
      field.value = '';
      f.reportValidity();
      return;
    }
    let k =
      r?.id ||
      Object.keys(S.stock).find((k) => !R(k) && norm(S.stock[k].name) === norm(name)) ||
      uid();
    const finishing = f.id === 'stockFinish',
      frozenAt = String(d.get('frozenAt') || '');
    if (!dateOK(frozenAt)) {
      toast('Укажите корректную дату заморозки.');
      return;
    }
    if (!finishing || C !== 'plan') reaction = '';
    if (
      T &&
      finishing &&
      k === T.id &&
      S.cooks[ck()]?.marks.length > 0 &&
      C === 'plan' &&
      T.stage === 3
    ) {
      if (n !== 1) {
        f.elements.n.value = 1;
        f.elements.n.focus();
        return;
      }
      T.stage = 4;
    }
    if (finishing) {
      const note = d.get('lastNote');
      saveBatchNote(r, note);
      if (typeof note==='string' && note.trim()) treeEarn('note');
      finishMark(true);
    }
    else if (!T) {
      const a = awardState();
      noteAwards(
        [newMedal('freezer', ++a.freezer)],
        'Заготовка на полке!',
        'Достань порцию, когда понадобится.'
      );
    }
    treeEarn('freeze');
    addStock(k, name, n, frozenAt);
    fresh = k;
    D.close();
    go('freezer', '', 'solo', finishing);
    return;
  }
  if (f.id === 'take' || f.id === 'stockEdit') {
    let old = S.stock[id];
    if (!old) return;
    if (T?.stage === 4 && id === T.id && f.id === 'take' && n !== 1) {
      toast('Для пробного шага достань одну штуку.');
      return;
    }
    if (f.id === 'take' && (n < 1 || n > old.n)) return;
    const end = T?.stage === 4 && f.id === 'take' && id === T.id && n === 1;
    if (end) T.stage = 5;
    const earned = f.id === 'take' && treeEarn('take');
    if (f.id === 'take') takeStock(id, n);
    else setStock(id, old.name, n);
    if (end) T.result = false;
    D.close();
    render();
    if (f.id === 'take') {
      const tile = Array.from(A.querySelectorAll('.pile')).find((x) => x.dataset.id === id);
      tile?.focus({ preventScroll: true });
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        tile
          ?.querySelector('.tag')
          .animate?.([{ transform: 'scale(.88)' }, { transform: 'scale(1)' }], 180);
    }
    if (end) {
      save();
      renderGuide();
      return;
    }
    if (f.id === 'take')
      toast(`Достали ${n} шт.`, () => {
        S.stock[id] = old;
        undoTreeTake(earned);
        save();
        render();
      });
  }
});
const PK = testKey('prep-companion-v2'),
  TK = testKey('prep-tutorial-v2');
function readLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function writeLocal(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    toast(storageError(e));
    return false;
  }
}
const pets = {
  cap: ['Плюша', 'Капибара', '#f5ddbf'],
  peng: ['Пломбир', 'Пингвин', '#d9edf5'],
  panda: ['Паприка', 'Красная панда', '#f6d8ce']
};
const parts = {
  cap: '<circle cx="23" cy="22" r="8" fill="#936449"/><circle cx="55" cy="22" r="8" fill="#936449"/><path d="M13 48Q13 24 38 23q26 0 29 24 1 19-28 19T13 48" fill="#be8a5e"/><ellipse cx="40" cy="50" rx="15" ry="12" fill="#dba982"/><circle cx="27" cy="41" r="2.6"/><circle cx="52" cy="41" r="2.6"/><path d="M35 49q5-4 10 0l-5 3Z"/><path d="M37 56q3 2 6 0" fill="none" stroke="#47323a" stroke-width="2"/>',
  peng: '<ellipse cx="40" cy="43" rx="24" ry="28" fill="#354358"/><path d="M20 45q-9 4-10 13 7 2 14-6m35-7q10 4 11 13-7 2-14-6" fill="#354358"/><path d="M22 42q0-14 12-15 5 0 6 4 2-4 7-4 11 1 11 15 0 20-18 21T22 42" fill="#fff8eb"/><circle cx="33" cy="40" r="2.5"/><circle cx="47" cy="40" r="2.5"/><path d="M34 46q6-4 12 0l-6 7Z" fill="#e79a4b"/><path d="M25 67h10m10 0h10" stroke="#e79a4b" stroke-width="5" stroke-linecap="round"/>',
  panda:
    '<path d="M19 37Q7 23 19 15q10-3 15 14m27 8q12-14 0-22-10-3-15 14" fill="#a84e36"/><path d="M20 30q-5-8 0-10 5-1 9 8m31 2q5-8 0-10-5-1-9 8" fill="#fff0dc"/><path d="M13 46q0-22 27-22t27 22q0 19-27 20T13 46" fill="#d37952"/><path d="M14 49q9 0 13-8 6 1 7 10l6 3 6-3q1-9 7-10 4 8 13 8-5 15-26 15T14 49" fill="#fff0dc"/><circle cx="28" cy="42" r="2.7"/><circle cx="52" cy="42" r="2.7"/><path d="M35 51q5-3 10 0l-5 4Z"/><path d="M37 58q3 2 6 0" fill="none" stroke="#47323a" stroke-width="2"/>'
};
let prefs = readLocal(PK) || {},
  selected = '',
  T = null,
  real = null,
  reaction = '';
const UPDATE_TOUR_KEY = testKey('prep-whats-new-6');
const hadPreviousUse = prefs.started === true || valid(readLocal(K));
const isInstalled = () =>
  navigator.standalone === true ||
  matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)')
    .matches;
let updateTourPending = false,
  updateTourStep = 0,
  updateTourOrigin = null;
// New users already learn the new interface in onboarding, including after reinstalling the shortcut.
if (!hadPreviousUse && !readLocal(UPDATE_TOUR_KEY)) writeLocal(UPDATE_TOUR_KEY, true);
const petOk = (k) => Object.hasOwn(pets, k);
const avatar = (
  k = prefs.pet,
  skin = !T && k === prefs.pet && (!prefs.skin || prefs.skin !== 'winter' || S.holiday?.unlocked)
    ? prefs.skin
    : ''
) => {
  const key = petOk(k) ? k : 'cap',
    art =
      skin === 'winter' ? winterArt : skin === 'chef' ? chefArt : skin === 'scarf' ? scarfArt : '';
  const picture=petArt(key,'base',skin);
  if (picture) return `<span class="avatar avatar-photo" style="--pet-bg:${pets[key][2]}" aria-hidden="true">${artImage(picture,'avatar-image')}</span>`;
  return `<span class="avatar" style="--pet-bg:${pets[key][2]}" aria-hidden="true"><svg viewBox="0 0 80 80" fill="#47323a">${parts[key]}${art}</svg></span>`;
};
const speech = (s, k = prefs.pet) =>
  `<div class="speech">${avatar(k)}<div><strong>${E(petName(k))}</strong><p>${E(s)}</p></div></div>`;
const characterSpeech = (s, k = prefs.pet) =>
  `<div class="character-intro"><div class="character-stage">${studioPet(petOk(k) ? k : 'cap', 'peek', (!T && k === prefs.pet) ? currentPetSkin() : '')}</div><div class="speech-bubble"><strong>${E(petName(k))}</strong><p>${E(s)}</p></div></div>`;
const settingsButton = () =>
  B(
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2" fill="#fff6eb"/><circle cx="16" cy="12" r="2" fill="#fff6eb"/><circle cx="10" cy="18" r="2" fill="#fff6eb"/></svg>',
    'settings',
    'quiet icon-button',
    '',
    'aria-label="Настройки"'
  );
const artNames = [
  'Котлеты и тефтели',
  'Сырники и блины',
  'Паста',
  'Основное блюдо',
  'Суп',
  'Гарнир',
  'Выпечка',
  'Десерт',
  'Овощи и салат',
  'Заготовка'
];
const extraArt = [
  '<path d="M13 25h38q-4 18-19 18T13 25" fill="#bf6953"/><ellipse cx="32" cy="26" rx="19" ry="6" fill="#f0b668"/><path d="m24 28 4-3m8 4 4-3m-10-7q-3-3 0-6m6 6q3-3 0-6" stroke="#784a3e" fill="none"/>',
  '<path d="M15 28q17-15 34 0-3 13-17 13T15 28" fill="#e4bb79"/><path d="m24 29 2-2m9 1 2-2m5 6 2-2m-13 4 2-2" stroke="#8c5c3d" stroke-width="2"/><circle cx="32" cy="24" r="4" fill="#6c8261"/>',
  '<path d="M15 36q2-16 17-17t17 17q-17 8-34 0" fill="#c78346"/><path d="M22 34q0-6 6-9m1 13q-1-6 5-13m2 14q1-6 5-9" stroke="#f7cd8f" stroke-width="2" fill="none"/>',
  '<path d="m20 35 25-13v16H20Z" fill="#b66c83"/><path d="m20 33 25-13 3 5-28 13z" fill="#eab8c2"/><path d="M20 36h25" stroke="#fff3d8"/><circle cx="40" cy="20" r="3" fill="#9e334a"/>',
  '<path d="M18 33q-1-12 13-12 4-7 12-2 10 5 3 14-10 11-28 0" fill="#829d67"/><path d="m22 33 15-11m-5 16 10-10" stroke="#45644e"/><circle cx="26" cy="25" r="4" fill="#ce6552"/><circle cx="40" cy="34" r="4" fill="#d59354"/>',
  '<rect x="21" y="17" width="22" height="24" rx="5" fill="#8daea8"/><path d="M22 18h20m-20 8h20v10H22" stroke="#456862" fill="#e2eee0"/><path d="M30 33q3-6 6-1-3 4-6 1" fill="#689478"/>'
];
function artIndex(name, choice, fallback=true) {
  if (Number.isInteger(choice) && choice >= 0 && choice < artNames.length) return choice;
  const tests = [
    /котлет|тефтел|фрикадел|биточ/i,
    /сырник|блин|олад/i,
    /паст[ауеы]?\b|макарон|спагетти|лапш|паста/i,
    /куриц|курин|мяс|рыб|стейк|лосос/i,
    /суп|борщ|бульон|окрош|харчо/i,
    /гарнир|рис|греч|пюре|булгур|каша/i,
    /выпеч|булоч|хлеб|пирог|пицц|кекс/i,
    /десерт|торт|морожен|печень|мусс/i,
    /салат|овощ|винегрет/i,
    /заготов|замороз|варень|соус/i
  ];
  let i = tests.findIndex((r) => r.test(name));
  return i < 0 && fallback ? [3, 5, 8, 9][Array.from(name).reduce((a, c) => a + c.charCodeAt(0), 0) % 4] : i;
}
function artControl() {
  const options = `<option value="">Автоматически</option>${artNames.map((n, i) => `<option value="${i}" ${draft.art === i ? 'selected' : ''}>${E(n)}</option>`).join('')}`;
  return `<div class="recipe-editor-row recipe-editor-category"><label for="recipe-category">Категория</label><select id="recipe-category">${options}</select></div>`+(T?'':coverButton());
}
function updateArtPreview() {
  const el = $('recipe-cover-preview');
  if (el) el.innerHTML = coverPreview();
}

function startRecipe(id) {
  if (!R(id)) return;
  if (S.plan[id] && !S.cooks['plan:' + id]?.done) go('cook', id, 'plan');
  else go('cook', id);
}
function recipeSwipe(r, card) {
  return `<div class="recipe-swipe"> <div class="swipe-back swipe-start" inert>${B('Начать готовку', 'swipeCook', '', r.id)}</div><div class="swipe-back swipe-end" inert>${B(S.plan[r.id] ? 'В меню' : 'Добавить в меню', 'swipePlan', '', r.id)}${B('Удалить', 'recipeDelete', '', r.id)}</div><div class="swipe-front">${card}${B('⋯', 'recipeActions', 'swipe-more', r.id, `aria-label="Действия: ${E(r.name)}"`)}</div></div>`;
}
function swipeSet(w, d) {
  stopDemo();
  if (!w?.isConnected) return;
  w.querySelector('.swipe-arrow')?.remove();
  w.dataset.side = d;
  for (const [sel, side] of [
    ['.swipe-start', 'right'],
    ['.swipe-end', 'left']
  ])
    w.querySelector(sel).inert = d !== side;
}
let drag = null,
  noTap = 0;
A.addEventListener('pointerdown', (e) => {
  const w = e.target.closest('.swipe-front')?.parentElement;
  if (!w || e.button !== 0 || e.target.closest('.swipe-more') || !e.isPrimary) return;
  drag = {
    w,
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
    side: w.dataset.side || '',
    moving: false
  };
  for (const other of A.querySelectorAll('.recipe-swipe[data-side]'))
    if (other !== w) swipeSet(other, '');
});
window.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  let dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.moving && Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) {
    drag = null;
    return;
  }
  if (!drag.moving && Math.abs(dx) < 10) return;
  drag.moving = true;
  stopDemo();
  const offset = drag.side === 'left' ? -156 : drag.side === 'right' ? 135 : 0;
  drag.w.classList.add('dragging');
  drag.w.style.setProperty('--drag', `${Math.max(-156, Math.min(135, dx + offset))}px`);
});
function endSwipe(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { w, x, side, moving } = drag;
  drag = null;
  if (!moving) return;
  w.classList.remove('dragging');
  w.style.removeProperty('--drag');
  let dx = e.clientX - x;
  swipeSet(
    w,
    e.type === 'pointercancel' || Math.abs(dx) < 36
      ? side
      : side
        ? (dx > 0 && side === 'left') || (dx < 0 && side === 'right')
          ? ''
          : side
        : dx < 0
          ? 'left'
          : 'right'
  );
  noTap = performance.now() + 260;
  if (e.type !== 'pointercancel') gestureSeen(w, w.dataset.side);
}
window.addEventListener('pointerup', endSwipe);
window.addEventListener('pointercancel', endSwipe);
A.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('.swipe-front') && performance.now() < noTap) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    const w = e.target.closest('.swipe-front')?.parentElement;
    if (w?.dataset.side && e.target.closest('.recipe-card')) {
      swipeSet(w, '');
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);
A.addEventListener(
  'toggle',
  (e) => {
    if (
      e.target.matches('.cook-ingredients') &&
      e.target.open &&
      T?.stage === 3 &&
      V === 'cook' &&
      C === 'plan' &&
      (T.lessons?.cook ?? 0) === 0
    ) {
      T.lessons = { ...T.lessons, cook: 1 };
      save();
      renderGuide();
    }
  },
  true
);

function choose(change) {
  selected = petOk(prefs.pet) ? prefs.pet : '';
  sheet(
    change ? 'Сменить помощника' : 'Хочешь, я помогу освоиться?',
    `${change ? '' : '<p>Питомец покажет, как всё устроено, и поддержит во время готовки.</p><p class="pet-invite"><strong>Выбери своего помощника.</strong></p>'}<div class="pet-options">${Object.entries(
      pets
    )
      .map(([k, [n, a]]) =>
        B(
          `${studioPet(k,'peek')}<strong>${n}</strong><small>${a}</small>`,
          'selectPet',
          'pet-option',
          k,
          `aria-pressed="${k === selected}"`
        )
      )
      .join(
        ''
      )}</div>${change ? act('Сохранить', 'savePet') : act('Пройти обучение', 'firstGuide') + act('Пропустить обучение', 'skipGuide', 'soft')}${act('Без помощника', 'noPet', 'quiet')}`,
    change ? '' : 'welcome'
  );
  petButtons();
}
function petButtons() {
  for (const b of D.querySelectorAll('.pet-option'))
    b.setAttribute('aria-pressed', String(b.dataset.id === selected));
  for (const b of D.querySelectorAll('[data-a=firstGuide],[data-a=skipGuide],[data-a=savePet]'))
    b.disabled = !selected;
}
function storePrefs(pet) {
  prefs = { ...prefs, started: true, pet };
  writeLocal(PK, prefs);
}
const settingRow = (label, a) =>
  B(
    `<span class="setting-label">${label}</span><span aria-hidden="true">›</span>`,
    a,
    'setting-row'
  );
function settings() {
  if (T) {
    sheet(
      'Пробное обучение',
      `<div class="setting-group">${settingRow('Продолжить', 'close')}${settingRow('Выйти без сохранения', 'leaveGuide')}</div>`
    );
    return;
  }

  sheet(
    'Настройки',
    `<h3>Помощь</h3><div class="setting-group">${settingRow('Пройти обучение','startGuide')}</div><h3>Данные</h3><div class="setting-group">${settingRow('Сбросить прогресс медалей','medalsResetStart')}</div><p class="app-version">Версия ${E(APP_VERSION)}</p>`
  );
}
function tutorialEnd() {
  T.result = true;
  save();
  let had = real.recipes.length || real.custom.length || Object.keys(real.stock).length;
  sheet(
    'Пробная готовка закончена!',
    speech(
      'Ты прошёл весь путь от рецепта до морозилки! Теперь можно начать со своих заготовок.',
      T.pet
    ) +
      act('Оставить пробный рецепт', 'keepGuide') +
      act(had ? 'Вернуться к моим данным' : 'Начать с пустого', 'discardGuide', 'soft'),
    'tutorial-result'
  );
}
function leaveTraining(keep) {
  if (keep) {
    const merged = {
      ...real,
      recipes: [...real.recipes, ...S.recipes],
      custom: [...real.custom, ...S.custom]
    };
    if (!writeLocal(K, merged)) return;
    real = merged;
  }
  S = real;
  real = null;
  T = null;
  draft = null;
  undo = null;
  clearTimeout(timeout);
  $('toast').hidden = true;
  try {
    localStorage.removeItem(TK);
  } catch {}
  D.close();
  go('home', '', 'solo', true);
  maybeShowUpdateTour();
}
const guideLayer = document.createElement('aside');
guideLayer.id = 'game-guide';
guideLayer.setAttribute('aria-label', 'Помощник');
guideLayer.hidden = true;
document.body.append(guideLayer);
const intro = [
  [
    'home',
    () => {
      const name = cleanUserName(prefs.userName);
      return `${name ? 'Рада знакомству, ' + name + '! ' : ''}Это главная. Профиль и питомец открываются по иконкам вверху.`;
    },
    '.kitchen-profile'
  ],
  ['home', 'Внизу — разделы приложения. Заглянем в рецепты?', 'nav'],
  [
    'recipes',
    'Здесь будут твои рецепты — к ним можно вернуться в любой момент.',
    'nav [data-a=recipes]'
  ],
  ['plan', 'В меню удобно собрать блюда, которые хочется приготовить.', ''],
  [
    'freezer',
    'А здесь будут ждать готовые заготовки — достанешь их, когда понадобится.',
    'main .studio-intro'
  ]
];
const introNav = {
  recipes: ['Открой «Рецепты».', 'В рецепты'],
  plan: ['Открой «Меню».', 'В меню'],
  freezer: ['Открой «Морозилку».', 'К морозилке']
};
function trainingStart() {
  guideQuery = guideCategory = '';
  $('pet-status').hidden = true;
  real = S;
  T = {
    schema: 3,
    id: '',
    stage: 0,
    intro: 0,
    gesture: 0,
    pet: petOk(prefs.pet) ? prefs.pet : 'cap'
  };
  S = empty();
  draft = null;
  reaction = '';
  undo = null;
  clearTimeout(timeout);
  $('toast').hidden = true;
  D.close();
  save();
  go('home', '', 'solo', true);
}
function resume() {
  let t = readLocal(TK);
  if (t && t.schema !== 3) {
    if (valid(t.data) && t.stage === 5) {
      real = S;
      let { data, ...rest } = t;
      T = rest;
      S = data;
      V = 'freezer';
      return;
    }
    trainingStart();
    return;
  }
  if (
    !t ||
    !valid(t.data) ||
    !int(t.stage, 0, 5) ||
    (t.stage > 0 && !t.data.recipes.some((r) => r.id === t.id))
  )
    return;
  real = S;
  let { data, ...rest } = t;
  T = rest;
  S = data;
  if (T.stage === 1 && S.plan[T.id]) V = 'plan';
  if ([2, 3].includes(T.stage)) V = 'plan';
  if (T.stage >= 4) V = T.stage === 5 && T.result ? 'achievements' : 'freezer';
  if (T.stage === 0 && T.draft) {
    T.intro = intro.length + 1;
    draft = T.draft;
    V = 'edit';
  } else if (T.stage === 0 && T.intro === intro.length) V = 'freezer';
  else if (T.stage === 0 && intro[T.intro]) {
    V = T.view === intro[T.intro][0] ? T.view : intro[T.intro][0];
  }
}
function guideDraft() {
  if (T?.stage === 0 && V === 'edit') {
    T.draft = draft;
    save();
  }
}
function guideCard() {
  return Array.from(A.querySelectorAll('.recipe-swipe')).find(
    (w) => w.querySelector('.recipe-card')?.dataset.id === T?.id
  );
}
let demo;
function stopDemo() {
  demo?.cancel();
  demo = null;
}
function demoSwipe(w, side) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (!w.querySelector('.swipe-arrow'))
      w.insertAdjacentHTML(
        'beforeend',
        `<span class="swipe-arrow" aria-hidden="true">${side === 'right' ? '→' : '←'}</span>`
      );
    return;
  }
  if (T.shownSwipe === side) return;
  T.shownSwipe = side;
  save();
  const move = `translateX(${side === 'right' ? 34 : -34}px)`;
  demo = w
    .querySelector('.swipe-front')
    .animate?.(
      [
        { transform: 'translateX(0)' },
        { transform: move, offset: 0.42 },
        { transform: move, offset: 0.65 },
        { transform: 'translateX(0)' }
      ],
      { duration: 1150, iterations: 3, delay: 420, easing: 'ease-in-out' }
    );
}
function gestureSeen(w, side) {
  if (T?.stage !== 1 || w !== guideCard() || S.plan[T.id]) return;
  if (side === 'right' && T.gesture === 0) T.gesture = 1;
  else if (side === 'left' && T.gesture === 2) T.gesture = 3;
  else return;
  save();
  renderGuide();
}
function advanceTour() {
  if (T?.stage === 0 && T.intro === intro.length && V === 'recipes') {
    T.intro++;
    save();
  }
}
function guideNext() {
  if (!T) return;
  if (T.stage === 5 && V === 'home' && (T.homeTip ?? 0) < homeTips().length) {
    T.homeTip = (T.homeTip ?? 0) + 1;
    save();
    renderGuide();
    return;
  }
  if (T.stage === 1 && V === 'recipes' && !T.searchTip && !S.plan[T.id] && T.gesture === 0) {
    T.searchTip = true;
    guideQuery = guideCategory = '';
    save();
    render();
    return;
  }
  if (T.stage === 0 && T.intro <= intro.length) {
    if (intro[T.intro]?.[0] === V) {
      T.intro++;
      save();
      renderGuide();
    }
    return;
  }
  if (T.stage === 0 && V === 'edit' && draft?.name.trim() && (T.editHint ?? 0) < 2) {
    T.editHint = (T.editHint ?? 0) + 1;
    save();
    renderGuide();
    return;
  }
  const key = lessonKey();
  if (key) {
    const n = T.lessons?.[key] ?? 0;
    T.lessons = { ...T.lessons, [key]: n + 1 };
    save();
    renderGuide();
    return;
  }
  if (T.stage === 1 && T.gesture === 1) {
    T.gesture = 2;
    swipeSet(guideCard(), '');
    save();
    renderGuide();
  } else if (T.stage === 1 && T.gesture === 3) {
    T.gesture = 4;
    save();
    renderGuide();
  }
}
function homeTips() {
  return [
    ['stats', 'В профиле собраны твои рецепты, готовка и награды.'],
    ['petSettings', 'Под иконкой лапки можно поменять имя питомца и выбрать наряд.']
  ];
}
function lessonKey() {
  if (T.stage === 1 && V === 'plan' && S.plan[T.id]) return 'plan';
  if (T.stage === 2 && V === 'cart') return 'cart';
  if (T.stage === 3 && V === 'cook' && C === 'plan') return 'cook';
  if (T.stage === 5 && V === 'achievements') return 'hall';
}
function purchaseExample() {
  const planned = R(T.id),
    [id, qty, unit] = planned?.lines[0] || [],
    g = G(id);
  if (!g) return 'Список показывает, сколько продуктов нужно на все порции.';
  const n = S.plan[T.id],
    u = unit === 'кг' ? 'г' : unit === 'л' ? 'мл' : unit,
    total = buys().find((x) => x.i === id && x.u === u);
  if (!total) return 'Список показывает, сколько продуктов нужно на все порции.';
  return `${g.name}. В рецепте «${planned.name}» указано ${fmt(qty)} ${unit} на весь рецепт (${portionsLabel(planned.n)}). В меню сейчас ${portionsLabel(n)}. В список покупок добавлено: ${fmt(total.q)} ${u}.`;
}
function renderGuide({ reveal = true } = {}) {
  document.querySelectorAll('.guide-target').forEach((x) => x.classList.remove('guide-target'));
  guideLayer.hidden = !T || D.open;
  document.body.classList.toggle('training-active', !!T && !D.open);
  guideLayer.classList.toggle('start-guide', !guideLayer.hidden);
  guideLayer.classList.remove('start-guide-above');
  if (guideLayer.hidden) {
    syncUpdateSpotlight();
    return;
  }
  let msg = '',
    target = null,
    next = false,
    jump = '';
  const a = (name, root = A) => root.querySelector(`[data-a="${name}"]`),
    q = (s) => document.querySelector(s),
    card = guideCard();
  if (T.stage === 0 && T.intro <= intro.length) {
    const [view, line, sel] = intro[T.intro] || ['recipes'];
    if (view !== V) {
      const [prompt, label] = introNav[view];
      target = N.hidden ? null : a(view, N);
      msg = target ? prompt : `Нажми «${label}».`;
      if (!target) jump = view;
    } else if (line) {
      msg = typeof line === 'function' ? line() : line;
      target = sel ? q(sel) : null;
      next = true;
    }
  } else if (T.stage === 0) {
    if (V === 'edit') {
      if (!draft.name.trim()) {
        msg = 'Начнём с названия — например, «Овощная смесь».';
        target = q('#ename');
      } else if ((T.editHint ?? 0) === 0) {
        msg = 'На сколько порций рассчитан рецепт? Для знакомства оставим одну.';
        target = q('#en');
        next = true;
      } else if (T.editHint === 1) {
        msg = 'Категорию можно выбрать или доверить подбор приложению.';
        target = q('#recipe-category');
        next = true;
      } else if (!draft.lines.length) {
        msg = 'Добавим ингредиент — нажми сюда и выбери его из списка.';
        target = a('catalog');
      } else if (!draft.steps.some((s) => s.trim())) {
        msg = 'Остался шаг приготовления. Например: «Нарезать овощи».';
        target = q('[data-step]');
      } else {
        msg = 'Рецепт готов. Сохрани его, и продолжим знакомство.';
        target = q('#editor button.primary');
      }
    } else if (V === 'recipes') {
      msg = 'Добавим первое блюдо? Нажми «+ Новый рецепт».';
      target = a('new');
    }
  } else if (T.stage === 1 && V === 'recipes' && !T.searchTip && !S.plan[T.id] && T.gesture === 0) {
    msg = 'Покажу, как искать рецепт позже: введи в поиск часть его названия.';
    target = q('#recipeSearch');
    next = true;
  } else if (T.stage === 1) {
    if (S.plan[T.id]) {
      if (V === 'plan') {
        const hints = [
          'Блюдо добавлено в меню. Здесь можно собрать всё, что хочется приготовить.',
          'Ингредиенты из меню автоматически попадают в список покупок.',
          'Порции можно менять прямо здесь — список покупок пересчитается сам.'
        ];
        msg = hints[T.lessons?.plan ?? 0];
        if (msg) {
          next = true;
          target = a('plus')?.parentElement;
        } else {
          msg = 'Попробуй нажать «+»: порций станет больше, а рецепт останется прежним.';
          target = a('plus');
        }
      }
    } else if (V === 'recipes' && card) {
      switch (T.gesture) {
        case 0:
          msg = 'Смахни вправо — откроется быстрый переход к готовке.';
          target = card;
          demoSwipe(card, 'right');
          break;
        case 1:
          if (card.dataset.side !== 'right') swipeSet(card, 'right');
          msg =
            'Эта кнопка сразу запускает готовку. А теперь посмотрим, как добавить блюдо в меню.';
          target = a('swipeCook', card);
          next = true;
          break;
        case 2:
          msg = 'Чтобы добавить блюдо в меню, смахни карточку влево.';
          target = card;
          demoSwipe(card, 'left');
          break;
        case 3:
          if (card.dataset.side !== 'left') swipeSet(card, 'left');
          msg = 'Нажми «Добавить в меню» — блюдо появится во вкладке «Меню».';
          target = a('swipePlan', card);
          next = true;
          break;
        default:
          if (card.dataset.side !== 'left') swipeSet(card, 'left');
          msg = 'Нажми «Добавить в меню».';
          target = a('swipePlan', card);
          break;
      }
    } else if (V === 'recipe') {
      msg = 'Вернись к списку рецептов.';
      target = a('recipes');
    }
  } else if (T.stage === 2) {
    if (V === 'plan') {
      msg = 'Меню готово. Откроем список покупок и посмотрим, что понадобится.';
      target = a('cart');
    } else if (V === 'cart') {
      const lesson = T.lessons?.cart ?? 0,
        hints = [
          purchaseExample(),
          'Если один и тот же продукт нужен для нескольких блюд, здесь он будет одной строкой, а количества сложатся.',
          buys().length > 1
            ? 'Открой продукт и нажми «Купил» — он переместится вниз.'
            : 'Открой продукт и нажми «Купил».'
        ];
      msg = hints[lesson];
      target = a('cartItem');
      if (msg) next = lesson < 2;
      else msg = 'Список покупок готов. Продолжим готовить.';
    }
  } else if (T.stage === 3) {
    if (V === 'cart') {
      msg = 'Список готов. Вернёмся в меню — там начнём готовить.';
      target = a('plan');
    } else if (V === 'plan') {
      msg = 'Всё готово. Переходим к готовке.';
      target = a('cookList');
    } else if (V === 'cookList') {
      msg = 'Выбери блюдо — проведу тебя по шагам.';
      target = a('cookPlan');
    } else if (V === 'cook' && C === 'plan') {
      const hints = [
        'Ингредиенты рассчитаны на нужное число порций. Открой список, чтобы посмотреть их.',
        'Шаги приготовления здесь. Отмечай их по мере готовки — прогресс сохранится, если отвлечёшься.'
      ];
      msg = hints[T.lessons?.cook ?? 0];
      if (msg) {
        next = true;
        target = (T.lessons?.cook ?? 0) === 0 ? q('.cook-ingredients') : a('step');
      } else if (!S.cooks[ck()]?.marks.length) {
        msg = 'Отметь шаг, когда выполнишь его.';
        target = a('step');
      } else {
        msg = 'Блюдо готово? Завершим готовку.';
        target = a('finish');
      }
    }
  } else if (T.stage === 4 && V === 'freezer') {
    msg = 'Первая порция заморожена! Открой заготовку и достань её.';
    target = a('stock');
  } else if (T.stage === 5 && V === 'home' && (T.homeTip ?? 0) < homeTips().length) {
    const [action, line] = homeTips()[T.homeTip ?? 0];
    msg = line;
    target = a(action);
    next = true;
  } else if (T.stage === 5) {
    if (V === 'achievements') {
      const hints = [
        'В зале славы собраны медали и ближайшие цели.',
        'Учебные действия не дают медалей — первую получишь уже в приложении.'
      ];
      msg = hints[T.lessons?.hall ?? 0];
      if (msg) next = true;
      else msg = 'Вот и всё! Теперь ты знаешь основные разделы.';
    } else if (V === 'home') {
      msg = 'Открой боковое меню и выбери «Зал славы»: там собраны медали и цели.';
      target = a('kitchenDrawer');
    } else {
      msg = 'Мы прошли весь путь. На главной покажу профиль и настройки помощника.';
      target = a('home', N);
      if (N.hidden) {
        target = null;
        jump = 'home';
      }
    }
  }
  if (!msg) {
    const dest = T.stage >= 4 ? 'freezer' : T.stage >= 2 || S.plan[T.id] ? 'plan' : 'recipes';
    const title = { recipes: 'В рецепты', plan: 'В меню', freezer: 'К морозилке' }[dest];
    const names = { recipes: '«Рецепты»', plan: '«Меню»', freezer: '«Морозилку»' };
    msg = `Вернись в ${names[dest]}.`;
    target = a(dest, N);
    if (N.hidden) target = null;
    if (!target) msg = `Нажми «${title}».`;
    jump = target ? '' : dest;
  }
  guideLayer.dataset.jump = jump;
  guideLayer.classList.toggle('with-nav', !N.hidden);
  guideLayer.innerHTML = `<div class="game-bubble"${next ? ' data-a="guideNext"' : ''}><div class="game-meta"><strong>${pets[T.pet]?.[0] || 'Плюша'}</strong>${B('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>', 'leaveGuide', 'quiet guide-icon-button', '', 'aria-label="Выйти из обучения"')}</div><div class="guide-reply-row">${avatar(T.pet)}<div class="update-tour-reply"><p class="game-line" role="status">${E(msg)}</p></div></div><div class="update-tour-controls">${next ? B('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>', 'guideNext', 'quiet guide-icon-button guide-next-icon', '', 'aria-label="Далее"') : ''}${jump ? B({ recipes: 'В рецепты', plan: 'В меню', freezer: 'К морозилке', achievements: 'Зал славы', home: 'На главную' }[jump], jump, 'quiet game-jump') : ''}${T.stage === 5 && V === 'achievements' && !next ? B('Закончить обучение', 'guideResult', 'quiet game-jump') : ''}</div></div>`;
  target?.classList.add('guide-target');
  positionStartGuide();
  syncUpdateSpotlight();
  if (reveal && target && !N.contains(target))
    requestAnimationFrame(() => positionStartGuide(true));
}
const milestones = [1, 5, 10, 25, 50, 100];
const awardGroups = {
  recipes: [
    'Рецепты',
    '📖',
    'Сохрани',
    [
      'Первая страница',
      'Пятёрка любимчиков',
      'Уже есть из чего выбрать',
      'Своя кулинарная книга',
      'Рецептов на любой случай',
      'Кухонная энциклопедия'
    ]
  ],
  plan: [
    'Меню',
    '🗓️',
    'Заверши',
    [
      'Есть план!',
      'Меню сложилось',
      'Неделя без «что готовить?»',
      'Всё по меню',
      'Мастер меню',
      'Сто меню без суеты'
    ]
  ],
  cooking: [
    'Готовка',
    '🍳',
    'Приготовь',
    [
      'Горячий старт',
      'Фартук в деле',
      'Уверенно у плиты',
      'Рука набита',
      'Шеф домашней кухни',
      'Сотня горячих партий'
    ]
  ],
  freezer: [
    'Морозилка',
    '❄️',
    'Заморозь',
    [
      'Первый запас',
      'Полка оживает',
      'Снежный клад',
      'Ужин про запас',
      'Стратегический запас',
      'Из морозилки с любовью'
    ]
  ]
};
function initAwards(data) {
  const old = isObj(data.awards) ? data.awards : null,
    fallback = data.recipes.map((r) => r.id);
  data.awards = {
    recipes: [...new Set(Array.isArray(old?.recipes) ? old.recipes.filter(idok) : fallback)],
    plan: 0,
    cooking: 0,
    freezer: 0,
    planCounted: old?.planCounted === true
  };
  for (const key of ['plan', 'cooking', 'freezer'])
    if (int(old?.[key], 0, Number.MAX_SAFE_INTEGER - 1)) data.awards[key] = old[key];
}
function awardState() {
  if (!S.awards) initAwards(S);
  return S.awards;
}
function newMedal(key, n) {
  return awardGroups[key][3][milestones.indexOf(n)];
}
function awardGoal(key, n) {
  const words =
    key === 'recipes'
      ? ['рецепт', 'рецептов']
      : key === 'plan'
        ? ['блюдо в меню', 'блюд в меню']
        : ['партию', 'партий'];
  return `${awardGroups[key][2]} ${n === 1 ? (key === 'recipes' ? 'первый рецепт' : key === 'plan' ? 'первое блюдо в меню' : 'первую партию') : n + ' ' + words[1]}`;
}
function achievements() { return hallStudio(); }
let praiseTimer;
function noteAwards(titles, congrats, tip) {
  if (T || prefs.talk === false || !petOk(prefs.pet)) return;
  const el = $('pet-status'),
    won = titles.filter(Boolean);
  clearTimeout(praiseTimer);
  const message = (won.length
      ? `${won.length > 1 ? 'Медали' : 'Медаль'}: ${won.map((x) => '«' + x + '»').join(', ')}. `
      : '') +
      congrats +
      ' ' +
      tip;
  el.innerHTML = `<div class="award-notice"><strong>${E(petName())}</strong><p>${E(message)}</p></div>`;
  el.hidden = false;
  praiseTimer = setTimeout(() => {
    el.hidden = true;
  }, 7400);
}
const holidayStart = new Date(2026, 11, 20),
  holidayEnd = new Date(2027, 0, 11);
// This test build allows early access; the published date range stays visible.
const seasonEarlyAccess = false;
const seasonPhase = (now = new Date()) =>
  now >= holidayEnd
    ? 'ended'
    : now >= holidayStart
      ? 'live'
      : seasonEarlyAccess
        ? 'test'
        : 'upcoming';
const seasonOpen = () => ['live', 'test'].includes(seasonPhase());
const seasonDates = '20 декабря 2026 — 10 января 2027';
const daysWord = (n) =>
  ({ one: 'день', few: 'дня', many: 'дней', other: 'дня' })[new Intl.PluralRules('ru').select(n)];
function seasonTime(now = new Date()) {
  const day = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  if (seasonPhase(now) === 'upcoming') {
    const days = (day(holidayStart) - day(now)) / 86400000;
    return `До начала: ${days} ${daysWord(days)}`;
  }
  const days = (day(holidayEnd) - day(now)) / 86400000;
  if (days <= 0) return 'Событие завершилось';
  if (days === 1) return 'Последний день';
  return `До конца: ${days} ${daysWord(days)}`;
}
const seasonClock = () => `<span class="season-clock" data-season-clock>${seasonTime()}</span>`;
function initSeason(data) {
  const old = isObj(data.holiday) ? data.holiday : {};
  const ids = (x) => (Array.isArray(x) ? [...new Set(x.filter(idok))].slice(0, 3) : []);
  const done = ids(old.done),
    picks = ids([...done, ...ids(old.picks).filter((id) => data.recipes.some((r) => r.id === id))]);
  const marks = [...new Set(Array.isArray(old.marks) ? old.marks.filter(k=>Object.hasOwn(treeActions,k)) : [])].slice(0,3);
  const drinks=[...new Set(Array.isArray(old.drinks)?old.drinks.filter(id=>Object.hasOwn(winterDrinks,id)):[])];
  const placed=new Set();
  const slots=Array.from({length:5},(_,i)=>{
    const id=old.slots?.[i];
    if(!drinks.includes(id)||placed.has(id))return null;
    placed.add(id);return id;
  });
  data.holiday = { picks, done, marks, unlocked: done.length + marks.length >= 3 || old.unlocked === true, drinks, slots, baker: old.baker === true || drinks.length >= 3 };
}
function seasonFinish(id) {
  if (T || !seasonOpen()) return false;
  const h = S.holiday;
  if (h.unlocked || !h.picks.includes(id) || h.done.includes(id)) return false;
  h.done.push(id);
  return (h.unlocked = h.done.length === 3);
}
const cleanUserName = (name) => (typeof name === 'string' ? name.trim().slice(0, 32) : '');
function profileEditor(mode = 'edit') {
  const name = cleanUserName(prefs.userName),
    required = mode !== 'edit',
    greeting = petName();
  const prompt = petOk(prefs.pet)
    ? characterSpeech(`Привет! Я ${greeting}. А как тебя зовут?`)
    : '<p>Привет! Как тебя зовут?</p>';
  sheet(
    required ? 'Давай познакомимся!' : 'Мой профиль',
    `${required ? prompt : ''}<form id="profileNameForm" data-mode="${mode}"><label class="field">Твоё имя<input name="userName" required maxlength="32" value="${E(name)}" autocomplete="given-name" placeholder="Например, Саша"></label>${submit(required ? 'Продолжить' : 'Сохранить')}</form>`,
    required ? 'welcome' : ''
  );
  D.querySelector('#profileNameForm button.primary').disabled = !name;
}
function openAfterName(mode) {
  if (!cleanUserName(prefs.userName)) profileEditor(mode);
  else if (mode === 'learn') trainingStart();
  else {
    D.close();
    render();
  }
}
const petName = (k = prefs.pet) =>
  !T && k === prefs.pet && prefs.names?.[k] ? prefs.names[k] : pets[petOk(k) ? k : 'cap'][0];
function petPrefs(raw) {
  return {
    started: !!raw.started,
    ...(cleanUserName(raw.userName) ? { userName: cleanUserName(raw.userName) } : {}),
    pet: petOk(raw.pet) ? raw.pet : '',
    talk: raw.talk !== false,
    skin: ['chef', 'scarf', 'winter', 'baker'].includes(raw.skin) ? raw.skin : '',
    names: Object.fromEntries(
      Object.keys(pets)
        .filter((k) => typeof raw.names?.[k] === 'string' && raw.names[k].trim())
        .map((k) => [k, raw.names[k].trim().slice(0, 24)])
    )
  };
}
function setPetPrefs(next) {
  if (!writeLocal(PK, next)) return false;
  prefs = next;
  render();
  return true;
}
const winterArt =
  '<path d="M22 30Q28 9 44 12Q58 13 61 24L55 29Z" fill="#bd293e"/><path d="m21 30 33-4" stroke="#fff8ed" stroke-width="6" stroke-linecap="round"/><circle cx="61" cy="24" r="4.7" fill="#fff8ed"/><path d="M22 60q17 8 36 0m-9 5 1 11m6-12 3 10" fill="none" stroke="#b8273c" stroke-width="6" stroke-linecap="round"/>';
const chefArt =
    '<path d="M23 27c-7-8 1-15 8-12 0-10 18-11 20 0 9-2 15 7 8 14l-2 5H25Z" fill="#fffaf0" stroke="#8d6871" stroke-width="2"/><path d="M25 29h32v7H25z" fill="#a7334c"/>',
  scarfArt =
    '<path d="M22 58q18 9 36 0v9q-17 10-36 0Z" fill="#5c997b" stroke="#f2eadc" stroke-width="1.5"/><path d="M48 64h8l2 13h-8z" fill="#5c997b" stroke="#f2eadc" stroke-width="1.5"/>';
const festivalArt = () =>
  `<span class="festival-art" aria-hidden="true">${studioPet(petOk(prefs.pet) ? prefs.pet : 'cap', 'cheer', 'winter')}</span>`;
const seasonSnow = (count) =>
  `<span class="season-snow" aria-hidden="true">${Array.from({ length: count }, (_, i) => {
    const duration = 12 + ((i * 7) % 13);
    return `<i style="--x:${(i * 37 + 6) % 99}%;--y:${(i * 31 + 9) % 97}%;--size:${2 + (i % 3)}px;--duration:${duration}s;--delay:${-((i * 1.618) % 1) * duration}s"></i>`;
  }).join('')}</span>`;
const lights = () =>
  `<span class="festival-lights" aria-hidden="true">${'<i></i>'.repeat(9)}</span>`;
const firs = () =>
  `<svg class="season-firs" aria-hidden="true" viewBox="0 0 400 110" preserveAspectRatio="xMidYMax slice"><path fill="#28574c" d="M0 73 31 20 59 69 82 39 119 97 156 61 199 105 246 71 283 101 329 35 369 85 400 40V110H0Z"/><path fill="#123a33" d="M0 81 22 50 45 86 72 60 104 106 149 80 196 110 236 90 273 105 311 60 331 90 362 54 389 95 400 79V110H0Z"/></svg>`;
const seasonStars = () => '<span class="season-stars" aria-hidden="true">✦ <i>·</i> ✧</span>';
function festivalCard(data=S) { return treeCover(data.holiday); }
const kitchenProfileIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/></svg>';
const kitchenPawIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><ellipse cx="5" cy="10" rx="1.7" ry="2.3" transform="rotate(-25 5 10)"/><ellipse cx="9.5" cy="5.6" rx="1.7" ry="2.4"/><ellipse cx="14.5" cy="5.6" rx="1.7" ry="2.4"/><ellipse cx="19" cy="10" rx="1.7" ry="2.3" transform="rotate(25 19 10)"/><path d="M7.3 14.5c2-1.6 2.4-3 4.7-3s2.7 1.4 4.7 3c3.4 2.8 1.7 6.3-1.4 5.3-2.6-.8-4-.8-6.6 0-3.1 1-4.8-2.5-1.4-5.3Z"/></svg>';
const kitchenArt = '<svg class="kitchen-still-life" aria-hidden="true" viewBox="0 0 156 112"><ellipse cx="84" cy="94" rx="61" ry="11" fill="#b46d49" opacity=".17"/><path d="M78 80c4-26 13-38 30-58M107 24c-9 4-9 13-9 13 13-2 17-11 17-15-3 0-5 0-8 2Zm-18 25c-8-10-19-9-24-9 2 12 13 16 24 9Zm9-3c11-10 23-7 28-5-6 10-17 13-28 5Z" fill="#747851" stroke="#747851" stroke-width="2" stroke-linecap="round"/><rect x="22" y="52" width="79" height="43" rx="13" fill="#d88a64"/><rect x="16" y="47" width="91" height="13" rx="6.5" fill="#a54e36"/><rect x="39" y="68" width="45" height="17" rx="6" fill="#fff1d7"/><path d="M50 76h22" stroke="#a76b4e" stroke-width="2" stroke-linecap="round"/><circle cx="117" cy="76" r="16" fill="#bd6249"/><path d="m115 63 3-7 4 6 6 1-7 4z" fill="#5f6e45"/></svg>';
function kitchenShortcut(label, action, graphic, className = '') {
  return B(graphic, action, 'quiet kitchen-icon ' + className, '', `aria-label="${E(label)}" title="${E(label)}"`);
}
function statTile(label, value, detail = '') {
  return `<article class="stat-tile"><strong>${value}</strong><span>${label}</span>${detail ? `<small>${detail}</small>` : ''}</article>`;
}
function stats() {
  const a = awardState(),
    frozen = Object.values(S.stock),
    portions = frozen.reduce((n, x) => n + (x.n || 0), 0),
    medals = Object.keys(awardGroups).reduce(
      (sum, k) =>
        sum + milestones.filter((n) => n <= (k === 'recipes' ? a.recipes.length : a[k])).length,
      0
    ),
    events = S.holiday.unlocked || S.holiday.baker ? 1 : 0,
    outfits = 3 + Number(S.holiday.unlocked) + Number(S.holiday.baker);
  return (
    H('Профиль', 'home') +
    `<section class="profile-inline" aria-label="Личные данные"><form id="profileNameForm" data-mode="inline"><label for="profile-name">Твоё имя</label><div class="profile-inline-controls"><input id="profile-name" name="userName" required maxlength="32" value="${E(cleanUserName(prefs.userName))}" autocomplete="given-name" placeholder="Например, Саша"><button class="primary" type="submit" disabled>Сохранить</button></div></form></section>` +
    `<section class="stats-section"><h2>Кухня</h2><div class="stats-grid">${statTile('Рецептов', S.recipes.length)}${statTile('Блюд приготовлено', a.cooking)}${statTile('Добавлено в морозилку', a.freezer, 'операций')}${statTile('Порций сейчас в запасе', portions)}${statTile('Блюд в меню', P().length)}</div></section><section class="stats-section"><h2>Достижения</h2><div class="stats-grid">${statTile('Медалей', medals, 'из 24')}${statTile('Событий пройдено', events)}${statTile('Нарядов доступно', outfits, 'включая стартовые')}</div></section>`
  );
}
function kitchenToday() {
  const active = Object.keys(S.cooks).reverse().find(k => {
    const [mode,id] = k.split(':');
    return R(id) && (mode !== 'plan' || S.plan[id]) && !S.cooks[k].done && S.cooks[k].marks.length;
  });
  const upcoming = P().filter(([id]) => !S.cooks['plan:' + id]?.done);
  const shopping = buys().filter(x => cartStatus(x) === 'needed').length;
  const starter = dailyStarter();
  let title = starter[2],
    label = starter[1]==='studioRecipe'?'Открыть рецепт':'Открыть план',
    action=starter[1], id=starter[0];
  if (active) {
    title = R(active.split(':')[1]).name;
    label = 'Продолжить готовку'; action = 'resumeHome'; id = active;
  } else if (upcoming.length && shopping) {
    title = 'Что купить'; label = 'Открыть список покупок'; action = 'cart';
  } else if (upcoming.length) {
    title = 'Пора готовить'; label = 'Начать готовку'; action = 'cookList';
  } else if (T) {
    title = 'Начнём с рецепта'; label = 'Открыть рецепты'; action = 'recipes'; id = '';
  }
  const featured = active ? R(active.split(':')[1]) : upcoming[0] && R(upcoming[0][0]);
  const list = oldDishes();
  return `<section class="kitchen-hero"><div class="kitchen-hero-layout"><div><span class="kitchen-kicker">НА СЕГОДНЯ</span><h2>${E(title)}</h2>${action === 'studioRecipe' && petOk(prefs.pet) && prefs.talk !== false ? `<p class="studio-hero-line">${E(petVoice[prefs.pet].peek)}</p>` : ''}</div><div class="kitchen-hero-art">${featured ? dishArt(featured.id, featured.name, featured.art) :
      T ? studioPet(T.pet,'peek') : petOk(prefs.pet) ? studioPet(prefs.pet,'peek',currentPetSkin()) : kitchenArt}</div></div>${B(label,action,'primary action',id)}</section>
    ${list.length ? `<section class="old-dishes"><div class="home-section-title"><h2>Давние партии</h2></div><div class="old-dishes-list">${list.map(x => B(`<span class="grow"><strong>${E(x.name)}</strong><small>${x.n} порц. · ${daysLabel(x.days)}</small></span><span aria-hidden="true">›</span>`, 'homeOldStock', 'row', x.id)).join('')}</div></section>` : ''}`;
}
const kitchenMenuIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 8h16M4 16h13"/></svg>';
function kitchenMenuButton() {
  return kitchenShortcut('Открыть боковое меню', 'kitchenDrawer', kitchenMenuIcon, 'kitchen-menu-button');
}
function openKitchenDrawer() {
  const links = [
    ['Зал славы','drawerHall','<path d="M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 2h8"/>','medal'],
    ['События','drawerSeason','<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M8 4v4m8-4v4M4 11h16"/>','event'],
    ['Резервная копия','drawerBackup','<path d="M5 8h14v11H5zM4 4h16v4H4zM10 12h4"/>','backup'],
    ['Настройки','drawerSettings','<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>','settings']
  ];
  sheet('Разделы', `<p class="drawer-caption">Кухня и приложение</p><div class="drawer-list">${links.map(([label, action, graphic, tone]) =>
    B(`<span class="drawer-icon ${tone}"><svg aria-hidden="true" viewBox="0 0 24 24">${graphic}</svg></span><span class="grow">${label}</span><span class="drawer-chevron" aria-hidden="true">›</span>`,action,'row drawer-row','',T && action!=='drawerSettings' && (action!=='drawerHall' || T.stage!==5)?'disabled':'' )).join('')}</div>`,'kitchen-drawer');
}
function homeEvents() {
  const featured = festivalCard();
  return `<section class="home-events" aria-labelledby="home-events-title">
    <h2 id="home-events-title">События</h2>
    ${featured || '<p class="home-events-empty">Пока нет активных событий.</p>'}
  </section>`;
}
function home() {
  const profile = kitchenShortcut('Профиль', 'stats', kitchenProfileIcon, 'kitchen-profile');
  const pet = kitchenShortcut('Настройки питомца', 'petSettings', kitchenPawIcon, 'kitchen-paw');

  return `<header class="kitchen-topline kitchen-wordmark-bar">${kitchenMenuButton()}<h1 class="kitchen-wordmark"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14v11H5zM4 4h16v4H4zM10 12h4"/></svg>Заготовки</h1><div class="kitchen-header-actions">${profile}${pet}</div></header>` + kitchenToday() + studioHomeTail(homeEvents());
}
function seasonView() { return treeScreen(); }
function petSettings() {
  if (!petOk(prefs.pet)) {
    choose(true);
    return;
  }
  const winter = S.holiday.unlocked,
    on = prefs.talk !== false;
  sheet(
    'Мой питомец',
    `<div class="studio-pet-room"><div id="studio-wardrobe-preview">${studioPet(prefs.pet,"peek",currentPetSkin())}</div><strong>${E(petName())}</strong><small>${E(pets[prefs.pet][1])}</small></div><form id="petLook"><label class="field">Имя<input name="petName" maxlength="24" value="${E(prefs.names?.[prefs.pet] ?? '')}" placeholder="${E(pets[prefs.pet][0])}"></label><label class="field">Наряд<select name="skin"><option value="" ${!prefs.skin ? 'selected' : ''}>Обычный</option><option value="chef" ${prefs.skin === 'chef' ? 'selected' : ''}>Шеф-повар</option><option value="scarf" ${prefs.skin === 'scarf' ? 'selected' : ''}>Уютный шарф</option>${S.holiday.baker ? `<option value="baker" ${prefs.skin === 'baker' ? 'selected' : ''}>Зимний пекарь</option>` : ''}${winter ? `<option value="winter" ${prefs.skin === 'winter' ? 'selected' : ''}>Новогодний наряд</option>` : ''}</select></label>${submit('Сохранить')}</form><p class="sub">Оставь поле пустым, чтобы вернуть имя по умолчанию.</p><div class="setting-group">${settingRow('Выбрать другого питомца', 'changePet')}${B('<span>Реплики</span><span class="switch" aria-hidden="true"></span>', 'toggleTalk', 'setting-row', '', 'role="switch" aria-checked="' + on + '"')}</div>`,
    'pet-wardrobe-sheet'
  );
}

function onExtra(a, id, b, e) {
  switch (a) {
    case 'recipeCover':
      if (draft && !T) coverPicker();
      return true;
    case 'recipeCoverChoose':
      applyRecipeCover(id);
      return true;
    case 'recipeCoverPhoto':
      $('recipe-photo')?.click();
      return true;
    case 'season':
      if (!T) {
        if (seasonPhase() === 'upcoming') toast('«Ёлка на кухне». ' + seasonTime());
        else go('season');
      }
      return true;
    case 'winterDrink':
    case 'winterSlot':
    case 'winterHang':
    case 'winterWear':
      if (!T && V==='season' && seasonOpen()) {
        if (a==='winterDrink' && Object.hasOwn(winterDrinks,id)) winterDrink(id);
        if (a==='winterSlot') winterSlot(id);
        if (a==='winterHang') winterHang(id);
        if (a==='winterWear' && S.holiday.baker) {
          if (!petOk(prefs.pet)) choose(true);
          else if (setPetPrefs({...prefs,skin:'baker'})) toast('Наряд надет!');
        }
      }
      return true;
    case 'seasonPick':
      if (!T && seasonOpen() && !S.holiday.unlocked) pickSeason();
      return true;
    case 'seasonRecipes':
      D.close();
      go('recipes');
      return true;
    case 'petSettings':
      if (!T) petSettings();
      return true;
    case 'profile':
      if (!T) profileEditor();
      return true;
    case 'tryWinter':
      if (!T && S.holiday.unlocked) {
        if (!petOk(prefs.pet)) choose(true);
        else if (setPetPrefs({ ...prefs, skin: 'winter' })) toast('Наряд надет!');
      }
      return true;

    case 'settings':
      settings();
      return true;
    case 'changePet':
      choose(true);
      return true;
    case 'selectPet':
      if (petOk(id)) {
        selected = id;
        petButtons();
      }
      return true;
    case 'savePet':
    case 'skipGuide':
    case 'firstGuide':
      if (selected) {
        storePrefs(selected);
        openAfterName(a === 'firstGuide' ? 'learn' : 'home');
      }
      return true;
    case 'noPet':
      $('pet-status').hidden = true;
      storePrefs('');
      openAfterName('home');
      return true;
    case 'toggleTalk':
      prefs.talk = prefs.talk === false;
      if (!prefs.talk) $('pet-status').hidden = true;
      writeLocal(PK, prefs);
      b.setAttribute('aria-checked', String(prefs.talk));
      return true;
    case 'achievements':
      if (!T || (T.stage === 5 && V === 'home' && (T.homeTip ?? 0) >= homeTips().length))
        go('achievements');
      return true;
    case 'guideResult':
      if (T?.stage === 5) tutorialEnd();
      return true;
    case 'startGuide':
      if (!T) openAfterName('learn');
      return true;
    case 'showUpdateTour':
      if (!T) showUpdateTour(0);
      return true;
    case 'updateTourNext':
      if (updateTourOrigin) showUpdateTour(updateTourStep + 1);
      return true;
    case 'updateTourBack':
      if (updateTourOrigin) showUpdateTour(updateTourStep - 1);
      return true;
    case 'updateTourDone':
      if (updateTourOrigin) closeUpdateTour();
      return true;
    case 'guideNext':
      guideNext();
      return true;
    case 'leaveGuide':
      confirmSheet(
        'Выйти из обучения?',
        'discardGuide',
        'Выйти без сохранения',
        'Пробные изменения не попадут в твои данные.'
      );
      return true;
    case 'keepGuide':
      if (T?.stage === 5) leaveTraining(true);
      return true;
    case 'discardGuide':
      if (T) leaveTraining(false);
      return true;
    case 'recipeActions':
      if (T?.stage === 1 && T.id === id && !S.plan[id] && V === 'recipes' && T.gesture < 4) {
        const side = T.gesture < 2 ? 'right' : 'left',
          w = guideCard();
        swipeSet(w, side);
        gestureSeen(w, side);
        return true;
      }
      if (R(id))
        sheet(
          R(id).name,
          B('Начать готовку', 'swipeCook', 'primary action', id) +
            B(S.plan[id] ? 'В меню' : 'Добавить в меню', 'swipePlan', 'soft action', id) +
            B('Удалить', 'recipeDelete', 'warn action', id)
        );
      return true;
    case 'swipeCook':
      if (T?.stage === 1 && T.id === id && !S.plan[id]) {
        if (T.gesture === 1) guideNext();
        return true;
      }
      if (D.open) D.close();
      startRecipe(id);
      return true;
    case 'swipePlan':
      if (!R(id)) return true;
      if (!S.plan[id]) adjust(id, R(id).n);
      if (D.open) D.close();
      go('plan');
      return true;
    case 'recipeDelete': {
      const r = R(id);
      if (!r) return true;
      if (T?.id === id) {
        sheet(
          'Учебный рецепт',
          `<p>Этот рецепт нужен для пробной готовки.</p>${act('Продолжить', 'close')}`
        );
        return true;
      }
      sheet(
        `Удалить рецепт «${r.name}»?`,
        `<p>${S.plan[id] ? 'Блюдо исчезнет из меню, а список покупок пересчитается. ' : ''}Запасы в морозилке останутся.</p>${B('Удалить', 'recipeDeleteYes', 'danger action', id)}${act('Отмена', 'close', 'soft')}`
      );
      return true;
    }
    case 'recipeDeleteYes': {
      const r = R(id);
      if (!r || T?.id === id) return true;
      if (S.stock[id]) S.stock[id].art = artIndex(r.name, r.art);
      S.recipes = S.recipes.filter((x) => x.id !== id);
      delete S.plan[id];
      if (!T && S.holiday)
        S.holiday.picks = S.holiday.picks.filter((x) => x !== id || S.holiday.done.includes(id));
      if (!P().length) awardState().planCounted = false;
      delete S.cooks['plan:' + id];
      delete S.cooks['solo:' + id];
      reaction = '';
      prune();
      save();
      D.close();
      render();
      return true;
    }
    case 'backup':
      if (T) {
        sheet(
          'Учебная копия',
          `<p>Резервные копии доступны после выхода из пробной готовки.</p>${act('Продолжить', 'close')}`
        );
        return true;
      }
      return false;
    case 'close':
      if (D.classList.contains('welcome') || D.classList.contains('tutorial-result')) return true;
      return false;
    default:
      return false;
  }
}
D.addEventListener('cancel', (e) => {
  if (D.matches('.welcome,.tutorial-result')) e.preventDefault();
});
function updateTourSlides() {
  return [
    [
      'Главная и профиль',
      'Профиль открывается по иконке вверху. В нём можно поменять имя и посмотреть статистику.',
      'home',
      '.kitchen-profile'
    ],
    [
      'Поиск рецептов',
      'Открой «Рецепты» и введи часть названия в строку «Найти рецепт». Список сразу покажет подходящие блюда.',
      'recipes',
      '.recipe-search'
    ],
    [
      'Зал славы',
      'Нажми на меню слева сверху, чтобы открыть Зал славы.',
      'home',
      '.kitchen-menu-button'
    ],
    [
      'Мой питомец',
      'Здесь можно выбрать помощника, поменять его имя и наряд.',
      'home',
      '.kitchen-paw'
    ],
    ...(seasonPhase() === 'ended'
      ? []
      : [
          [
            'Ёлка на кухне',
            seasonOpen()
              ? '«Ёлка на кухне» уже началась. Открой карточку, чтобы увидеть задания и награду.'
              : 'До «Ёлки на кухне» осталось несколько дней. Точный отсчёт есть на карточке. Задания и награда откроются после старта.',
            'home',
            '.home-events .winter-cover'
          ]
        ])
  ];
}
const updateSpotlight = document.createElement('div');
updateSpotlight.id = 'update-spotlight';
updateSpotlight.hidden = true;
updateSpotlight.setAttribute('aria-hidden', 'true');
document.body.append(updateSpotlight);
function syncUpdateSpotlight() {
  const target =
    updateTourOrigin && !guideLayer.hidden && !D.open && A.querySelector('.update-target');
  updateSpotlight.hidden = !target;
  if (!target) return;
  const r = target.getBoundingClientRect();
  Object.assign(updateSpotlight.style, {
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    borderRadius: getComputedStyle(target.querySelector('.recipe-search input') || target)
      .borderRadius
  });
}
function positionStartGuide(reveal = false) {
  if (!T || guideLayer.hidden || D.open) return;
  const vv = window.visualViewport;
  const viewportTop = vv?.offsetTop || 0;
  const viewportHeight = vv?.height || innerHeight;
  const keyboard = viewportHeight < innerHeight - 130;
  guideLayer.classList.toggle('guide-keyboard', keyboard);
  const target = document.querySelector('.guide-target');
  const bubble = guideLayer.querySelector('.game-bubble');
  if (!target || !bubble || N.contains(target) || keyboard) return;
  const r = target.getBoundingClientRect();
  const g = bubble.getBoundingClientRect();
  const safe = parseFloat(getComputedStyle(guideLayer).paddingTop) || 0;
  const top = viewportTop + safe + 8;
  const bottom = Math.min(viewportTop + viewportHeight, g.top) - 12;
  if (!reveal || target.contains(document.activeElement) || bottom <= top) return;
  if (r.top < top || r.height > bottom - top) {
    // Tall cards can't fit in full; show their start and leave scrolling to the user.
    if (Math.abs(r.top - top) > 2) scrollBy({ top: r.top - top, behavior: 'instant' });
  } else if (r.bottom > bottom) {
    scrollBy({ top: r.bottom - bottom, behavior: 'instant' });
  }
}
function positionUpdateTour() {
  if (!updateTourOrigin || D.open || guideLayer.hidden) return;
  const target = A.querySelector('.update-target');
  if (!target) return;
  guideLayer.classList.remove('update-tour-above');
  guideLayer.classList.add('with-nav');
  A.classList.remove('update-target-first');
  const r = target.getBoundingClientRect(),
    h = guideLayer.offsetHeight;
  if (r.bottom + 8 <= guideLayer.getBoundingClientRect().top) return;
  const inset = parseFloat(getComputedStyle(A).paddingTop) - 25;
  if (r.top >= h + 20 + inset) {
    guideLayer.classList.add('update-tour-above');
    return;
  }
  guideLayer.classList.remove('with-nav');
  if (r.bottom + 8 > guideLayer.getBoundingClientRect().top) {
    if (V === 'home') A.classList.add('update-target-first');
    else target.scrollIntoView({ block: 'start' });
  }
}
function showUpdateTour(step) {
  const slides = updateTourSlides(),
    slide = slides[step];
  if (!slide) return;
  if (!updateTourOrigin) updateTourOrigin = { v: V, id: I, c: C, y: scrollY };
  if (D.open) D.close();
  const [title, line, view, selector] = slide;
  updateTourStep = step;
  V = view;
  I = '';
  C = 'solo';
  render();
  scrollTo(0, 0);
  A.inert = N.inert = true;
  guideLayer.hidden = false;
  guideLayer.classList.add('with-nav', 'update-tour');
  guideLayer.classList.remove('update-tour-above');
  const pet = petOk(prefs.pet) ? prefs.pet : 'cap',
    last = step === slides.length - 1;
  guideLayer.setAttribute('aria-label', 'Обзор обновления');
  guideLayer.innerHTML = `${avatar(pet)}<div class="game-bubble" data-a="${last ? 'updateTourDone' : 'updateTourNext'}"><div class="game-meta"><strong>${E(petOk(prefs.pet) ? petName() : pets[pet][0])} · ${step + 1}/${slides.length}</strong>${B('Пропустить', 'updateTourDone', 'quiet game-exit')}</div><div class="update-tour-reply"><strong class="update-tour-heading" id="update-tour-heading" tabindex="-1">${E(title)}</strong><p class="game-line">${E(line)}</p></div><div class="update-tour-controls">${step ? B('Назад', 'updateTourBack', 'quiet update-tour-back') : ''}${B(last ? 'Готово' : 'Дальше ›', last ? 'updateTourDone' : 'updateTourNext', 'quiet update-tour-next')}</div></div>`;
  A.querySelector(selector)?.classList.add('update-target');
  positionUpdateTour();
  syncUpdateSpotlight();
  $('update-tour-heading').focus({ preventScroll: true });
}
function closeUpdateTour(restore = true) {
  const origin = updateTourOrigin;
  if (!origin) return;
  updateTourOrigin = null;
  updateSpotlight.hidden = true;
  A.inert = N.inert = false;
  A.classList.remove('update-target-first');
  guideLayer.hidden = true;
  guideLayer.classList.remove('with-nav', 'update-tour', 'update-tour-above');
  guideLayer.setAttribute('aria-label', 'Помощник');
  if (restore) {
    V = origin.v;
    I = origin.id;
    C = origin.c;
    render();
    scrollTo(0, origin.y);
    A.querySelector('[data-a=settings]')?.focus({ preventScroll: true });
  }
}
addEventListener('resize', () => {
  positionUpdateTour();
  positionStartGuide(true);
  syncUpdateSpotlight();
});
window.visualViewport?.addEventListener('resize', () => positionStartGuide());
addEventListener('scroll', syncUpdateSpotlight, { passive: true });
addEventListener('popstate', () => {
  if (updateTourOrigin) closeUpdateTour(false);
});
addEventListener('keydown', (e) => {
  if (updateTourOrigin && e.key === 'Escape') {
    e.preventDefault();
    closeUpdateTour();
  }
});
function maybeShowUpdateTour() {
  if (!updateTourPending || T || D.open || !prefs.started || !cleanUserName(prefs.userName)) return;
  updateTourPending = false;
  writeLocal(UPDATE_TOUR_KEY, true);
  showUpdateTour(0);
}
D.addEventListener('close', () => {
  if (!D.open && !updateTourOrigin) {
    renderGuide();
    if (!prefs.started) choose(false);
    else if (T?.stage === 5 && T.result) tutorialEnd();
    else maybeShowUpdateTour();
  }
});
initAwards(S);
initSeason(S);
if (readLocal(K)) writeLocal(K, S);
resume();
autoBackup();
history.replaceState({ v: V, id: I, c: C, training: !!T }, '');
render();
if (!prefs.started) choose(false);
else if (!cleanUserName(prefs.userName)) profileEditor('home');
else if (T?.stage === 5 && T.result) tutorialEnd();
else maybeShowUpdateTour();

// Обновления: новая версия скачивается в фоне, но не подменяет открытое
// приложение. Пользователь видит баннер и обновляется по своему выбору.
let swRegistration = null,
  waitingWorker = null,
  reloading = false,
  updateRequested = false;
const updateBar = $('update-bar');
function showUpdateBar(worker) {
  if (!worker || !updateBar) return;
  waitingWorker = worker;
  updateBar.hidden = false;
}
async function checkUpdate() {
  try {
    await swRegistration?.update();
  } catch {}
}
if ('serviceWorker' in navigator && /^(https?:)$/.test(location.protocol)) {
  navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      swRegistration = reg;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller)
            showUpdateBar(worker);
        });
      });
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updateRequested && !reloading) {
      reloading = true;
      location.reload();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkUpdate();
  });
  setInterval(checkUpdate, 18e5);
}
if (updateBar && $('update-now') && $('update-later')) {
  $('update-now').addEventListener('click', () => {
    updateRequested = true;
    updateBar.hidden = true;
    const worker = waitingWorker || swRegistration?.waiting;
    if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
    setTimeout(() => {
      if (!reloading) {
        reloading = true;
        location.reload();
      }
    }, 2500);
  });
  $('update-later').addEventListener('click', () => {
    updateBar.hidden = true;
  });
}

// Update the calendar label without interrupting a selection or restarting animations.
let lastSeasonPhase = seasonPhase(), lastStudioDate = localDate();
function refreshSeason() {
  if (updateTourOrigin) return;
  const phase = seasonPhase();
  const date = localDate();
  if (phase !== lastSeasonPhase || date !== lastStudioDate) {
    if (!T && ['home', 'season'].includes(V)) {
      if (D.open) return;
      render();
    }
    lastSeasonPhase = phase;
    lastStudioDate = date;
  }
  for (const label of A.querySelectorAll('[data-season-clock]')) label.textContent = seasonTime();
}
setInterval(refreshSeason, 30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshSeason();
});
