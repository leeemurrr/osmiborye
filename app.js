(() => {
  'use strict';
  const data=window.OCTO_DATA, mascot=window.OCTO_MASCOT;
  const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=v=>v===null?'—':new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(v);
  const points=v=>({one:'балл',few:'балла',many:'баллов',other:'балла'}[new Intl.PluralRules('ru').select(v)]);
  const key='octothlone-corporate-v2', state={brick:1,chosen:false,month:null,metric:'total',looks:{}};
  const dialog=$('#main-dialog');let opener,currentDialog='',timer,refreshing=false,fingerprint='',galleryId='';
  try{
    const saved=JSON.parse(localStorage.getItem(key)||'null');
    if(saved&&typeof saved==='object'){
      if(Number.isInteger(saved.brick))state.brick=saved.brick;
      state.chosen=saved.chosen===true;
      if(saved.looks&&typeof saved.looks==='object')state.looks=saved.looks;
    }
  }catch{/* Storage is optional; the page still works in private mode. */}
  function persist(){try{localStorage.setItem(key,JSON.stringify({brick:state.brick,chosen:state.chosen,looks:state.looks}));}catch{notify('Образ выбран. Браузер не разрешил сохранить его после закрытия.');}}
  function notify(message){clearTimeout(timer);$('#toast').textContent=message;$('#toast').classList.add('visible');timer=setTimeout(()=>$('#toast').classList.remove('visible'),3500);}
  function look(){
    const saved=state.looks[state.brick]||{};
    return {character:mascot.character(saved.character||mascot.characters[(data.rows.findIndex(r=>r.id===state.brick))%mascot.characters.length]?.id).id,color:mascot.color(saved.color).id,items:Array.isArray(saved.items)?saved.items.filter(v=>mascot.items.some(i=>i.id===v)):[],phrase:mascot.phrases.includes(saved.phrase)?saved.phrase:mascot.phrases[0]};
  }
  function saveLook(change){state.looks[state.brick]={...look(),...change};persist();renderMascot();}
  function name(){return data.rows.find(r=>r.id===state.brick)?.name||'Брик';}
  function period(){return `Февраль — ${data.monthNames[state.month].toLowerCase()}`;}
  function image(character,extra=''){return `<img src="./assets/characters/${character}.jpg" alt="" loading="lazy" ${extra}>`;}
  function renderMascot(){
    const choice=look(),c=mascot.character(choice.character);
    $('#team-octopus').innerHTML=mascot.render(choice);
    mascot.paint($('#team-octopus canvas'),choice).catch(error=>notify(error.message));
    $('#mascot-phrase').textContent=choice.phrase===mascot.phrases[0]?'':choice.phrase;
    $('#mascot-phrase').hidden=choice.phrase===mascot.phrases[0];
    $('#artifact-buttons').innerHTML=mascot.items.map(item=>{
      const active=choice.items.includes(item.id),title=item.id==='prop'?c.prop:item.name;
      return `<button class="artifact-button ${active?'active':''}" data-item="${item.id}" aria-pressed="${active}" aria-label="${esc(title)}: ${active?'снять':'надеть'}" title="${esc(title+' — '+item.description)}">${mascot.icons[item.id==='prop'?c.symbol:item.id]}</button>`;
    }).join('');
  }
  function renderTeam(){
    const team=data.getCumulative(state.month).find(r=>r.id===state.brick),monthly=data.getMonth(state.month).find(r=>r.id===state.brick);
    const rank=data.rankOf(team.id,state.month),change=data.rankChange(team.id,state.month);
    $('#team-name').textContent=team.name;$('#team-score').textContent=fmt(team.total);$('#team-rank').textContent=fmt(rank);
    $('#team-score-unit').textContent=team.total===null?'баллы уточняются':points(team.total);
    $('#team-count').textContent=`из ${data.rows.length} бриков`;
    $('#team-asof').textContent=state.month===2?'По итогам февраля':period();
    $('#monthly-gain').textContent=monthly.total===null?'Данные ожидаются':`+${fmt(monthly.total)} ${points(monthly.total)}`;
    $('#breakdown-period').textContent=`За ${data.monthNames[state.month].toLowerCase()}`;
    $('#rank-change').className=`rank-change ${change>0?'positive':change<0?'negative':'neutral'}`;
    $('#rank-change').innerHTML=state.month===2?'<strong>Старт</strong><small>программы</small>':change===null?'<strong>—</strong><small>данные уточняются</small>':change===0?'<strong>На том же месте</strong><small>к прошлому месяцу</small>':`<strong>${change>0?'↑':'↓'} ${Math.abs(change)} поз.</strong><small>к прошлому месяцу</small>`;
    $$('[data-district-name]').forEach(el=>{el.textContent=state.chosen?team.name:'Выбрать брик';});
    $('#score-breakdown').innerHTML=[['Продажи',monthly.mdlp],['Доля рынка',monthly.ms],['Тестирование',monthly.testing],['Активности',monthly.activity]].map(([label,value])=>`<div class="breakdown-item"><span>${label}</span><strong>${value===null?'—':'+'+fmt(value)}</strong></div>`).join('');
    renderMascot();
  }
  function rankRow(row){
    const rank=data.rankOf(row.id,state.month,state.metric);
    return `<div class="rank-row ${row.id===state.brick?'mine':''} ${rank!==null&&rank<=3?'top-'+rank:''}"><span class="rank-number">${fmt(rank)}</span><span class="rank-name">${esc(row.name)}</span><strong>${fmt(row[state.metric])}</strong></div>`;
  }
  function renderRanking(){
    $('#ranking-list').innerHTML=data.standings(state.month,state.metric).slice(0,5).map(rankRow).join('');
    $$('[data-metric]').forEach(b=>{const active=b.dataset.metric===state.metric;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;});
    $('#ranking-list').setAttribute('aria-labelledby',`tab-${state.metric}`);
    $('#show-ranking').innerHTML=`Все ${data.rows.length} бриков <span aria-hidden="true">+</span>`;
    $('#ranking-footnote').textContent=`Накопительный итог · ${state.month===2?'февраль':period().toLowerCase()}. При равных баллах место общее. «—» — данные ещё не внесены.`;
  }
  function currentActivity(){return data.activities.find(a=>a.month===state.month);}
  function renderActivity(){
    const a=currentActivity();$('#activity-name').textContent=a.title;$('#activity-description').textContent=a.description;
    $('#activity-category').textContent=a.category;$('#activity-month').textContent=data.monthNames[a.month];
    $('#activity-art').innerHTML=image(a.character);
    $('#activity-albums').innerHTML=data.activities.filter(a=>data.availableMonths().includes(a.month)&&a.month<=state.month).map(a=>{
      const media=data.media.filter(m=>m.month===a.month),cover=media.find(m=>m.type==='photo'||m.type==='quote-photo');
      return `<button class="album-card" data-gallery="${a.id}"><div class="album-cover">${cover?`<img src="./${esc(cover.file)}" alt="${esc(cover.caption)}" loading="lazy">`:image(a.character)}</div><div class="album-copy"><small>${data.monthNames[a.month]} · ${a.month===3?'Цитаты':a.month===5?'Видео':a.month===6?'Цитаты и фото':'Фотографии'}</small><strong>${esc(a.title)}</strong><div class="album-bottom"><span>${media.length?'Публикаций: '+media.length:'Открыть активность'}</span><span aria-hidden="true">+</span></div></div></button>`;
    }).join('');
  }
  function render(){renderTeam();renderRanking();renderActivity();}
  function open(type,title,content,wide=false){
    if(!dialog.open)opener=document.activeElement;
    currentDialog=type;dialog.classList.toggle('wide',wide);$('#dialog-title').textContent=title;$('#dialog-body').innerHTML=content;
    if(!dialog.open)dialog.showModal();document.body.classList.add('dialog-open');dialog.scrollTop=0;
  }
  function close(){dialog.close();}
  dialog.addEventListener('close',()=>{currentDialog='';document.body.classList.remove('dialog-open');if(opener?.isConnected)opener.focus({preventScroll:true});});
  $('.dialog-close').addEventListener('click',close);
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();});
  function chooseBrick(){
    open('brick','Найдите свой брик','<label class="dialog-filter-label" for="brick-search">Название или номер брика</label><input id="brick-search" class="search-field" type="search" placeholder="Например, 12" autocomplete="off"><div id="district-options" class="district-grid"></div>');
    const draw=()=>{const q=$('#brick-search').value.toLocaleLowerCase('ru').trim();$('#district-options').innerHTML=data.rows.filter(r=>r.name.toLocaleLowerCase('ru').includes(q)).map(r=>`<button class="district-option" data-brick="${r.id}" aria-pressed="${r.id===state.brick}">${esc(r.name)}</button>`).join('')||'<p class="empty-search">Такой брик не найден.</p>';};
    $('#brick-search').addEventListener('input',draw);draw();$('#brick-search').focus();
  }
  function chooseMascot(){
    open('mascot','Выберите осьминожку',`<p class="dialog-copy">${esc(name())}</p><div class="character-grid">${mascot.characters.map(c=>`<button class="character-option" data-character-choice="${c.id}" aria-pressed="${look().character===c.id}">${image(c.id)}<span>${c.name}</span></button>`).join('')}</div><p class="dialog-hint">Цвет, предметы и фразу можно выбрать отдельно.</p>`,true);
  }
  function chooseColor(){
    open('color','Выберите цвет',`<div class="color-options">${mascot.colors.map(c=>`<button class="color-option" data-color="${c.id}" aria-pressed="${look().color===c.id}"><span style="background:${c.value}"></span>${c.name}</button>`).join('')}</div>`);
  }
  function wardrobe(){
    const choice=look(),c=mascot.character(choice.character);
    open('wardrobe','Гардероб осьминожки',`<div class="artifact-options">${mascot.items.map(item=>`<button class="artifact-option" data-item="${item.id}" aria-pressed="${choice.items.includes(item.id)}"><span class="wardrobe-icon">${mascot.icons[item.id==='prop'?c.symbol:item.id]}</span><div><strong>${item.id==='prop'?c.prop:item.name}</strong><small>${item.description}</small><small>${choice.items.includes(item.id)?'Надето · нажмите, чтобы снять':'Нажмите, чтобы надеть'}</small></div></button>`).join('')}</div><label class="dialog-filter-label phrase-label" for="phrase">Фраза осьминожки</label><select class="phrase-select" id="phrase">${mascot.phrases.map(p=>`<option ${choice.phrase===p?'selected':''}>${p}</option>`).join('')}</select><p class="dialog-hint">Образ сохраняется для каждого брика в этом браузере.</p>`);
    $('#phrase').addEventListener('change',event=>saveLook({phrase:event.target.value}));
  }
  function activity(id=currentActivity()?.id){
    const a=data.activities.find(a=>a.id===id);if(!a||!data.availableMonths().includes(a.month))return;
    open('activity',a.title,`<div class="dialog-copy"><p>${a.description}</p><ol class="activity-steps">${a.steps.map(s=>`<li>${s}</li>`).join('')}</ol><p><strong>+10 баллов за каждого участника</strong> после подтверждения организаторами.</p></div><div class="activity-modal-actions"><button class="button button-blue" data-gallery="${a.id}">Материалы активности</button></div>`);
  }
  function gallery(id=currentActivity()?.id){
    const a=data.activities.find(a=>a.id===id);if(!a||!data.availableMonths().includes(a.month))return;galleryId=id;
    open('gallery',a.title,`<p class="dialog-copy gallery-description">${a.description}</p><div class="gallery-toolbar"><label for="gallery-brick">Брик</label><select id="gallery-brick"><option value="all">Все брики</option>${data.rows.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select><button class="text-link" data-activity="${a.id}">Условия участия</button></div><div id="gallery-grid"></div>`,true);
    $('#gallery-brick').addEventListener('change',drawGallery);drawGallery();
  }
  function drawGallery(){
    const a=data.activities.find(a=>a.id===galleryId),filter=$('#gallery-brick').value;
    const rows=data.media.filter(m=>m.month===a.month&&(filter==='all'||String(m.brick)===filter));
    $('#gallery-grid').innerHTML=rows.length?`<div class="publication-grid">${rows.map(m=>{
      const brick=data.rows.find(r=>r.id===m.brick)?.name||'';
      const picture=m.type==='photo'||m.type==='quote-photo'?`<a href="./${esc(m.file)}" target="_blank" rel="noopener" aria-label="Открыть фото: ${esc(m.caption||brick)}"><img src="./${esc(m.file)}" alt="${esc(m.caption||brick)}" loading="lazy"></a>`:'';
      const video=m.type==='video'?`<video controls playsinline preload="metadata" aria-label="${esc(m.caption||brick)}"><source src="./${esc(m.file)}" type="${m.file.toLowerCase().endsWith('.webm')?'video/webm':'video/mp4'}">Браузер не поддерживает видео.</video>`:'';
      return `<article class="publication-card">${picture}${video}${m.type.startsWith('quote')?`<blockquote><p>«${esc(m.text)}»</p><cite>${esc(m.author)}</cite></blockquote>`:''}<p class="publication-caption">${esc(brick)}${m.caption?' · '+esc(m.caption):''}</p></article>`;
    }).join('')}</div>`:'<div class="gallery-empty"><h3>Материалы появятся здесь</h3><p>Организаторы собирают истории команды и готовят публикации.</p></div>';
  }
  function ranking(){
    open('ranking','Турнирная таблица',`<p class="dialog-copy">Накопительный результат: ${period().toLowerCase()}.</p><div class="ranking-modal-controls"><input id="rank-search" class="search-field" type="search" placeholder="Найти брик" aria-label="Найти брик"><select id="rank-metric" aria-label="Показатель рейтинга"><option value="total">Общий зачёт</option><option value="mdlp">Продажи</option><option value="ms">Доля рынка</option></select></div><div id="full-rank-list" class="full-rank-list"></div>`,true);
    $('#rank-metric').value=state.metric;
    const draw=()=>{const q=$('#rank-search').value.toLocaleLowerCase('ru').trim();$('#full-rank-list').innerHTML=data.standings(state.month,state.metric).filter(r=>r.name.toLocaleLowerCase('ru').includes(q)).map(rankRow).join('')||'<p class="empty-search">Такой брик не найден.</p>';};
    $('#rank-search').addEventListener('input',draw);$('#rank-metric').addEventListener('change',event=>{state.metric=event.target.value;renderRanking();draw();});draw();
  }
  function about(){
    open('about','О программе',`<div class="dialog-copy"><p>Осьмиборье объединяет результаты бриков, знания и командные активности.</p><p>${data.settings?.demo?'Сейчас показаны примерные баллы и названия бриков. Они нужны для знакомства с программой.':'Результаты публикуют организаторы программы.'}</p><p>Места и баллы считаются с февраля по выбранный месяц. При одинаковых результатах брики делят место.</p><p>Предметы гардероба доступны всем. Выбранный образ сохраняется в этом браузере и не синхронизируется с другими устройствами.</p></div>`);
  }
  document.addEventListener('click',event=>{
    const t=event.target;if(!(t instanceof Element))return;
    const action=t.closest('[data-action]')?.dataset.action;
    if(action==='about'){about();return;}
    if(action==='retry'){refresh(true);return;}
    if(!data.rows.length||!state.month)return;
    if(action==='district')chooseBrick();if(action==='mascot')chooseMascot();if(action==='color')chooseColor();if(action==='artifacts')wardrobe();if(action==='activity')activity();if(action==='gallery')gallery();
    const album=t.closest('[data-gallery]');if(album)gallery(album.dataset.gallery);
    const activityLink=t.closest('[data-activity]');if(activityLink)activity(activityLink.dataset.activity);
    const brick=t.closest('[data-brick]');if(brick){state.brick=Number(brick.dataset.brick);state.chosen=true;persist();renderTeam();renderRanking();close();$('#district').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});notify(name()+' выбран');}
    const character=t.closest('[data-character-choice]');if(character){saveLook({character:character.dataset.characterChoice});$$('[data-character-choice]').forEach(b=>b.setAttribute('aria-pressed',b===character));notify('Осьминожка выбран');}
    const color=t.closest('[data-color]');if(color){saveLook({color:color.dataset.color});$$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b===color));notify('Цвет выбран');}
    const item=t.closest('[data-item]');if(item){const id=item.dataset.item,items=look().items;saveLook({items:items.includes(id)?items.filter(v=>v!==id):[...items,id]});if(currentDialog==='wardrobe')wardrobe();else $(`#artifact-buttons [data-item="${id}"]`).focus({preventScroll:true});notify(look().items.includes(id)?'Предмет надет':'Предмет снят');}
    const metric=t.closest('[data-metric]');if(metric){state.metric=metric.dataset.metric;renderRanking();}
  });
  $('.ranking-tabs').addEventListener('keydown',event=>{
    const tabs=$$('[data-metric]');let i=tabs.indexOf(document.activeElement);if(i<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)||!state.month)return;
    event.preventDefault();i=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    state.metric=tabs[i].dataset.metric;renderRanking();tabs[i].focus();
  });
  $('#month').addEventListener('change',event=>{state.month=Number(event.target.value);render();});
  $('#show-ranking').addEventListener('click',()=>{if(state.month)ranking();});
  function status(message,error=false){$('#data-status').textContent=message;$('#data-status').classList.toggle('error',error);$('#retry-data').hidden=!error;}
  async function refresh(force=false){
    if(refreshing)return;refreshing=true;
    try{
      const response=await fetch('./data/program.xlsx',{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Файл баллов недоступен.');
      const bytes=await response.arrayBuffer();if(bytes.byteLength>10*1024*1024)throw Error('Файл баллов слишком большой.');
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
      if(hash===fingerprint&&!force&&JSON.stringify(data.availableMonths())===$('#month').dataset.available){status('');return;}
      const parsed=data.parseWorkbook(window.XLSX.read(bytes,{type:'array',cellDates:false}),window.XLSX);
      data.apply(parsed);fingerprint=hash;
      const available=data.availableMonths();
      $('#program-results').hidden=!available.length;$('#season-wait').hidden=!!available.length;
      if(!available.length){state.month=null;status('');return;}
      if(!available.includes(state.month))state.month=available.at(-1);
      if(!data.rows.some(r=>r.id===state.brick)){state.brick=data.rows[0].id;state.chosen=false;}
      $('#month').innerHTML=[...available].reverse().map(m=>`<option value="${m}" ${m===state.month?'selected':''}>${data.monthNames[m]}</option>`).join('');
      $('#month').dataset.available=JSON.stringify(available);
      status('');render();
      if(dialog.open)close();
    }catch(error){status(`${data.rows.length?'Не удалось обновить результаты; показана последняя загруженная версия. ':'Не удалось загрузить результаты. '}${error.message} Проверьте файл data/program.xlsx.`,true);}
    finally{refreshing=false;}
  }
  refresh();
  async function poll(){await refresh();setTimeout(poll,(data.settings?.refreshSeconds||60)*1000);}
  setTimeout(poll,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
