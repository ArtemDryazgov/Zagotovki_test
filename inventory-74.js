'use strict';
const takePortions74 = n => pluralRu.select(n)==='one' ? n+' порцию' : portionsLabel(n);
const invToken74=(id,i)=>`${id}|${i}`;
const invDate74=new Intl.DateTimeFormat('ru',{day:'numeric',month:'short',timeZone:'UTC'});
function invGet74(key){
 const j=key.lastIndexOf('|'),id=key.slice(0,j),i=Number(key.slice(j+1)),x=S.stock[id],b=x?stockBatches(x):[];
 return j>0&&Number.isInteger(i)&&i>=0&&b[i]?{id,i,x,b,batch:b[i]}:null;
}
function freezer74(){
 const slots=Object.entries(S.stock).flatMap(([id,x])=>stockBatches(x).map((b,i)=>({id,i,name:x.name,...b}))).filter(x=>x.n>0);
 const count=slots.reduce((n,x)=>n+x.n,0), shelves=Array.from({length:Math.max(1,Math.ceil(slots.length/4))},(_,j)=>{
 const row=slots.slice(j*4,j*4+4);
 return `<div class="inv-shelf74">${row.map(x=>B(`<span class="inv-pouch-copy74"><strong>${E(x.name)}</strong><small>${x.date&&dateOK(x.date)?E(invDate74.format(new Date(x.date+'T00:00:00Z'))):'Без даты'}</small></span>`,T?'stock':'pouch74','inv-pouch74',T?x.id:invToken74(x.id,x.i),`aria-label="${E(x.name+', '+(x.date?dateLabel(x.date):'без даты')+', '+portionsLabel(x.n))}"`)).join('')}</div>`;
 }).join('');
 const guide=!T&&!count&&typeof showGuides==='function'&&showGuides()?studioTile('Как охладить и разложить','Шпаргалка','blue','studioGuide','chill'):'';
 return H('Морозилка','',kitchenMenuButton())+`<div class="inv-fixed74"><div class="inv-summary74"><strong>${count?portionsLabel(count):'Пока пусто'}</strong><span>В морозилке</span></div>${act('+ Добавить заготовку','stockAdd')}</div><div class="inv-scroll74" tabindex="0" aria-label="Полки морозилки">${!count?'<p class="inv-empty74">Добавь первую заготовку</p>':''}${shelves}${guide}</div>`;
}
function invSend74(q,mode,n){
 const sc=A.querySelector('.inv-scroll74'),top=sc?.scrollTop||0,undoStock=q.x,earned=mode==='take'&&treeEarn('take');
 if(mode==='take')q.batch.n-=n;else q.batch.n=mode==='delete'?0:n;
 putStock(q.id,q.x.name,q.x.art,q.b);
 const restoreTop=()=>{const area=A.querySelector('.inv-scroll74');if(area)area.scrollTop=top;};
 D.close();render();restoreTop();
 toast(mode==='take'?`Достали ${takePortions74(n)}`:mode==='delete'?'Партия удалена':'Остаток сохранён',()=>{
  S.stock[q.id]=undoStock;if(earned)undoTreeTake(earned);save();render();restoreTop();
 });
}
function inventory74Sheet(key,mode='take'){
 const q=invGet74(key);if(!q)return;const initial=mode==='take'?1:q.batch.n,max=mode==='take'?q.batch.n:Math.max(999999,q.batch.n);
 if(mode==='delete'){
  sheet('Удалить партию?',`<p>${E(q.x.name)} · ${q.batch.date?E(dateLabel(q.batch.date)):'Без даты'}</p><p>Удалится только этот пакет.</p>${B('Удалить','pouchDeleteConfirmed74','danger action',key)}${B('Отмена','pouch74','soft action',key)}`,'inv-batch74');return;
 }
 sheet(q.x.name,`<p>${q.batch.date?E(dateLabel(q.batch.date)):'Без даты'} · ${E(portionsLabel(q.batch.n))}</p><form class="inv-batch-form74" data-mode="${mode}" data-id="${E(key)}"><label for="inv-n74">${mode==='take'?'Сколько достать?':'Сколько осталось?'}</label><div class="inv-stepper74">${B('−','pouchStep74','quiet','-1','aria-label="Уменьшить количество"')}<input type="number" id="inv-n74" inputmode="numeric" min="1" max="${max}" required value="${initial}">${B('+','pouchStep74','quiet','1','aria-label="Увеличить количество"')}</div>${submit(mode==='take'?'Достать '+takePortions74(initial):'Сохранить')}</form>${mode==='take'?B('Изменить остаток','pouchEdit74','soft action',key)+B('Удалить партию','pouchDelete74','quiet action',key):B('Назад','pouch74','soft action',key)}`,'inv-batch74');
}
function inventory74Action(a,id){
 if(a==='profilePencil74'){const inp=$('profile-name');if(inp){$('profile-display').hidden=true;inp.hidden=false;inp.readOnly=false;inp.focus();inp.select();}return true;}
 if(a==='pouch74'||a==='pouchEdit74'||a==='pouchDelete74'){inventory74Sheet(id,a==='pouch74'?'take':a==='pouchEdit74'?'edit':'delete');return true;}
 if(a==='pouchDeleteConfirmed74'){const q=invGet74(id);if(q)invSend74(q,'delete',0);return true;}
 if(a==='pouchStep74'){const i=$('inv-n74');if(i){i.value=Math.max(1,Math.min(+i.max,(i.valueAsNumber||1)+Number(id)));const btn=i.form.querySelector('button.primary');if(btn&&i.form.dataset.mode==='take')btn.textContent='Достать '+takePortions74(+i.value);}return true;}
 return false;
}
document.addEventListener('submit',e=>{const f=e.target;if(!f.matches('.inv-batch-form74'))return;e.preventDefault();e.stopImmediatePropagation();const q=invGet74(f.dataset.id),i=f.querySelector('input'),n=i.valueAsNumber;if(q&&Number.isInteger(n)&&n>=1&&n<=Number(i.max))invSend74(q,f.dataset.mode,n);},true);
document.addEventListener('change',e=>{const i=e.target;if(i.id!=='profile-name'||i.readOnly)return;if(cleanUserName(i.value)!==cleanUserName(prefs.userName)&&i.checkValidity())i.form.requestSubmit();else {profile74Finish(i,cleanUserName(prefs.userName));}});
function profile74Finish(i,name){
 i.value=name;i.readOnly=true;i.hidden=true;
 const label=$('profile-display');if(label){label.textContent=name;label.hidden=false;}
}
function profile74(){
 const a=awardState(),portions=Object.values(S.stock).reduce((n,x)=>n+(x.n||0),0),medals=Object.keys(awardGroups).reduce((sum,k)=>sum+milestones.filter(n=>n<=(k==='recipes'?a.recipes.length:a[k])).length,0),events=Number(!!(S.holiday.unlocked||S.holiday.baker)),outfits=3+Number(S.holiday.unlocked)+Number(S.holiday.baker);
 const pict=k=>artAsset(k)?artImage(artAsset(k),'prof-card-image74'):'';
 const rows=r=>`<ul class="prof-rows74">${r.map(([mark,label,n])=>`<li><span class="prof-icon74" aria-hidden="true">${mark}</span><span>${label}</span><strong>${n}</strong></li>`).join('')}</ul>`;
 return H('Профиль','home')+`<form id="profileNameForm" class="prof-name74" data-mode="inline74"><span id="profile-display">${E(cleanUserName(prefs.userName)||'Твоё имя')}</span><input id="profile-name" name="userName" hidden readonly required maxlength="32" value="${E(cleanUserName(prefs.userName))}" autocomplete="given-name" enterkeyhint="done" aria-label="Твоё имя">${B('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4-.8L20 7l-3-3L5 16zm11-14 3 3" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/></svg>','profilePencil74','quiet','', 'aria-label="Изменить имя"')}</form><section class="prof-section74"><h2>Кухня</h2><div class="prof-card74 prof-freezer74">${pict('freezer')}<div><strong>${E(portionsLabel(portions))}</strong><span>В морозилке</span></div></div>${rows([['📖','Мои рецепты',S.recipes.length],['🍲','Приготовлено блюд',a.cooking],['❄','Партий заморожено',a.freezer],['🍽','Блюд в меню',P().length]])}</section><section class="prof-section74"><h2>Достижения</h2><div class="prof-card74 prof-award74">${pict('award')}<div><strong>Медали</strong><span>${medals} из 24</span><progress value="${medals}" max="24" aria-label="Получено медалей"></progress>${B('В Зал славы ›','achievements','quiet')}</div></div>${rows([['▣','События пройдены',events],['♧','Наряды доступны',outfits]])}</section>`;
}

document.addEventListener('input',e=>{const i=e.target;if(i.id==='inv-n74'&&i.form.dataset.mode==='take'){const b=i.form.querySelector('button.primary');if(b)b.textContent=i.checkValidity()?'Достать '+takePortions74(i.valueAsNumber):'Достать';}});
