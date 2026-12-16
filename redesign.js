'use strict';
// Art is bundled locally and listed in the offline cache at packaging time.
let pendingImage = 0;
const artAsset = key => Z_ART.includes(key) ? './assets/art/'+key+'.webp' : '';
const photoOK = x => typeof x === 'string' && x.length <= 96000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(x);
function coverFor(id,name,category,editing=false) {
  const r = editing ? draft : R(id);
  if (photoOK(r?.coverPhoto)) return r.coverPhoto;
  if (r?.coverKey && /^cover-(?:[0-9]|neutral|extra-[a-z0-9-]+)$/.test(r.coverKey) && artAsset(r.coverKey)) return artAsset(r.coverKey);
  const k = r?.studioId || id;
  if (artAsset('dish-'+k)) return artAsset('dish-'+k);
  const slot = artIndex(name,category,false);
  return (/чай|компот|сидр|напиток|шоколад/i.test(name) && artAsset('cover-extra-drink')) ||
    (slot >= 0 && artAsset('cover-'+slot)) || artAsset('cover-neutral');
}
function artImage(src, cls) {
  return `<img class="${cls}" src="${E(src)}" alt="" aria-hidden="true" decoding="async" draggable="false">`;
}
// One wardrobe for all surfaces. An outfit is selectable only when every pet
// has every required pose in the art catalogue (also checked in the release test).
const petWardrobe = Object.freeze({
  '': { label: 'Обычный' },
  chef: { label: 'Шеф-повар' },
  scarf: { label: 'Уютный шарф' },
  baker: { label: 'Зимний пекарь', unlock: 'baker' },
  winter: { label: 'Новогодний наряд', unlock: 'unlocked' }
});
const petPoses = Object.freeze({base:'base', peek:'base', tag:'base', cheer:'base', point:'base', talk:'talk'});
function petArtKey(k, pose, skin) {
  return pose==='base'
    ? (skin==='baker' ? 'event-pet-'+k : 'pet-'+k+'-'+(skin||'base'))
    : 'pet-'+k+'-'+pose+(skin?'-'+skin:'');
}
function petOutfitKnown(skin) {
  return typeof skin==='string' && Object.hasOwn(petWardrobe,skin) &&
    ['cap','panda','peng'].every(k => [...new Set(Object.values(petPoses))]
      .every(p => artAsset(petArtKey(k,p,skin))));
}
function petOutfitAvailable(skin, holiday) {
  if (!petOutfitKnown(skin)) return false;
  const gate=petWardrobe[skin].unlock;
  return !gate || Boolean(holiday?.[gate]);
}
function petArt(k,pose,skin='') {
  if (!petOk(k)) return '';
  const position=Object.hasOwn(petPoses,pose)?petPoses[pose]:'base';
  return artAsset(petArtKey(k,position,petOutfitKnown(skin)?skin:''));
}
function coverPreview() {
  const url=coverFor(draft.id,draft.name,draft.art,true);
  return url ? artImage(url,'dish-art recipe-cover-picture') : '<span class="cover-fallback">'+icon(0)+'</span>';
}
function coverButton() {
  const automatic = !draft.coverKey && !draft.coverPhoto;
  return `<div class="cover-editor"><div class="cover-edit-art" id="recipe-cover-preview">${coverPreview()}</div><div><small>${automatic?'Автоматическая обложка':draft.coverPhoto?'Своё фото':'Из галереи'}</small>${B('Выбрать обложку','recipeCover','soft action')}</div></div>`;
}
function coverPicker() {
  const slot=artIndex(draft.name,draft.art,false);
  const keys=Z_ART.filter(k=>k.startsWith('cover-')).sort((a,b)=>Number(b==='cover-'+slot)-Number(a==='cover-'+slot) || a.localeCompare(b));
  const names={neutral:'Универсальная',drink:'Напитки'};
  const label=k=>k.startsWith('cover-extra-') && /[0-9]$/.test(k) ? 'Стиль '+(Number(k.slice(12))+1) : artNames[+k.slice(6)] || names[k.split('-').at(-1)] || 'Вариант обложки';
  sheet('Обложка рецепта',`<div class="cover-actions">
    ${B('Автоматически','recipeCoverChoose','soft')}${B('Своё фото','recipeCoverPhoto','soft')}
    <input id="recipe-photo" type="file" accept="image/*" hidden><label class="cover-crop" for="recipe-photo-fit" hidden>Как показать фото<select id="recipe-photo-fit"><option value="crop">Заполнить карточку</option><option value="contain">Показать целиком</option></select></label>
    <div id="cover-photo-preview" hidden></div></div>
    ${keys.length?`<h3>Галерея</h3><div class="cover-grid">${keys.map(k=>B(artImage(artAsset(k),'cover-choice-image')+'<span>'+E(label(k))+'</span>','recipeCoverChoose','cover-choice',k,'aria-pressed="'+(k===draft.coverKey)+'"')).join('')}</div>`:'<p>Галерея недоступна, можно добавить своё фото.</p>'}`,'cover-sheet');
}
async function loadRecipePhoto(file) {
  if (!file || !draft) return;
  const job=++pendingImage, current=draft;
  if (file.size > 24e6) {toast('Выбери фото до 24 МБ.'); return;}
  const url=URL.createObjectURL(file);
  try {
    const im=new Image();
    im.src=url;
    await im.decode();
    if (pendingImage!==job || current!==draft || !$('recipe-photo')) return;
    if (!im.naturalWidth || !im.naturalHeight) throw Error();
    let result='';
    const renderPhoto=contain=>{
      for (const w of [640,480,320,240]) {
        const c=document.createElement('canvas');
        c.width=w;c.height=Math.round(w*.66);
        const ctx=c.getContext('2d');
        ctx.fillStyle='#f8eee5';ctx.fillRect(0,0,c.width,c.height);
        const scale=(contain?Math.min:Math.max)(c.width/im.naturalWidth,c.height/im.naturalHeight);
        const dw=im.naturalWidth*scale, dh=im.naturalHeight*scale;
        ctx.drawImage(im,(c.width-dw)/2,(c.height-dh)/2,dw,dh);
        result=c.toDataURL('image/jpeg',.76);
        if (photoOK(result)) return true;
      }
    };
    const fit=$('recipe-photo-fit'), preview=$('cover-photo-preview');
    const repaint=()=>{
      if (!renderPhoto(fit.value==='contain')) {toast('Не удалось подготовить фото');return;}
      preview.hidden=false;
      preview.innerHTML=artImage(result,'cover-photo-sample')+`<button type="button" class="primary action">Использовать фото</button>`;
      preview.lastElementChild.onclick=()=>applyRecipeCover('',result);
    };
    fit.parentElement.hidden=false;
    fit.onchange=repaint;
    repaint();
  } catch {toast('Не удалось открыть фото. Попробуй JPEG или PNG.');}
  finally {URL.revokeObjectURL(url);}
}
function applyRecipeCover(k,photo='') {
  if (!draft) return;
  if (photo) {
    // Keep room for changes and a copy of the user's data in local storage.
    const existing=S.recipes.find(r=>r.id===draft.id);
    const total=S.recipes.reduce((sum,r)=>sum+(photoOK(r.coverPhoto)?r.coverPhoto.length:0),0)-(photoOK(existing?.coverPhoto)?existing.coverPhoto.length:0)+photo.length;
    if (total>780000) {toast('Для новых фото не хватает места. Выбери обложку из галереи.'); return;}
  }
  draft.coverKey=k||undefined;draft.coverPhoto=photo||undefined;
  D.close();
  render();
}
