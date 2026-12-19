/* Dray store additions: item art, confirmation and server-decided case results. */
(function(){'use strict';
 const A='/cef/dray-assets/inventory/items/',caseNames=['Кейс припасов','Кейс механика','Кейс одежды','Кейс «Гонщик»','Кейс «Кладоискатель»','Автомобильный кейс','Боевой кейс','Кейс «DRAY I»','Кейс «Сталкер»','Кейс «Comet»','Кейс «Nightmare»','Коллекция STREET','Коллекция ELITE'],caseArt=['case-combat','case-racer','case-staff','case-racer','case-treasure-hunter','case-cars-1','case-desert-eagle','case-amazing-1','case-stalker','case-porsche-911','case-nightmare','case-amazing-1','case-staff'];
 IT[17]=['📦','Кейс','Шансы указаны в описании выбранного кейса. Награда определяется сервером и сохраняется до анимации.'];
 SHS.push([7,'Тюнинг и СТО','<path d="M4 8h16v8H4zM8 4v4m8-4v4M8 16v4m8-4v4"/>']);SHN[7]='Тюнинг и СТО';
 SHS.push([6,'Аксессуары','<path d="M8 8V6a4 4 0 0 1 8 0v2M5 8h14l2 13H3L5 8z"/>']);SHN[6]='Аксессуары';
 SHS.push([5,'Кейсы','<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>']);SHN[5]='Кейсы';
 const oldItemName=itemName;itemName=x=>x.i===17?(caseNames[x.d]||'Кейс'):oldItemName(x);
 const oldInv=inv;inv=function(){oldInv();document.querySelectorAll('.slot[data-s]').forEach(el=>{const x=INV[+el.dataset.s];if(x&&x.i===17){const old=el.querySelector('.e');if(old){const im=document.createElement('img');im.src=A+(caseArt[x.d]||caseArt[0])+'.png';im.style='object-fit:contain;padding:8px';im.alt=caseNames[x.d]||'Кейс';old.replaceWith(im)}}});const x=INV[SEL];if(x&&x.i===17){const b=$('ib').querySelector('.btn');if(b)b.textContent='Открыть кейс';}};
 shImg=function(s){if(s.i===23)return ['/cef/dray-assets/accessories/'+s.m+'.png','rgba(255,255,255,.08)'];let n='amazing-coin';if(s.i>0){if(s.i===1)return [A+'skins/'+(s.m>0?s.m:60)+'.png','#3d3d3d'];n=ITI[s.i]||'skin';if(s.i===8)n='recipe-'+(RCI[s.m]||84)}else if(s.i===-1)n='rubles';else if(s.i===-2)n='skin';else if(s.i===-3)n='vest';else if(s.i===-4)n='amazing-coin';else if(s.i===-5)n=s.m===10?'recipe-84':s.m===4?'form':s.m===7?'ammo':'amazing-coin';else if(s.i===-6)n='case-cars-1';else if((s.i===-7||s.i===-10))n=caseArt[s.m]||caseArt[0];return[A+n+'.png','rgba(255,255,255,.08)']};
 card=function(s,tag){if(s.i===-9)return kitCard(s);if(s.i===-6)tag='Автомобиль';else if(s.c===3)tag='Услуга';const [im,c]=shImg(s),rub=s.u==='rub',off=(rub?CASH:CR)<s.p;return `<button class="pc dc-product${off?' off':''}" style="--c1:${c}" onclick="buy(${+s.id})"><div class="im"><img src="${im}" alt="${esc(s.n)}" loading="lazy">${tag?`<div class="tg">${esc(tag)}</div>`:''}<div class="pr">${s.i===-5&&s.m===10?'Выбор':num(s.p)} <u>${rub?'₽':'DC'}</u></div></div><div class="ft"><b>${esc(s.n)}</b><p>${esc(s.d)}${s.a>1?' • '+s.a+' шт.':''}</p><div class="bb">${off?'Не хватает '+(rub?'рублей':'Dray Coins'):'Подробнее'}</div></div></button>`};
 function kitCard(s){const svg=p=>`<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`,icons={1:svg('<path d="M12 43c-8-8 8-12 0-20m20 20c-8-8 8-12 0-20m20 20c-8-8 8-12 0-20"/>'),2:svg('<path d="M8 20h48v22H8zM14 49h36M20 14h24"/>'),4:svg('<path d="M12 24h40v24H12zM22 24v24m20-24v24M18 14l-4-5m18 5V6m14 8 4-5"/>'),5:svg('<rect x="14" y="7" width="36" height="50" rx="5"/><circle cx="32" cy="38" r="10"/><circle cx="32" cy="18" r="4"/>')},off=CR<s.p;return `<button class="pc dc-kit" onclick="buy(${+s.id})"><div class="dc-kit-art" aria-hidden="true">${icons[s.m]||'◇'}</div><div class="ft"><span class="dc-kit-owned">У вас: ${Number(s.k)||0} шт.</span><b>${esc(s.n)}</b><p>${esc(s.d)}</p><strong>${num(s.p)} DC</strong><div class="bb">${off?'Недостаточно Dray Coins':'Купить комплект'}</div></div></button>`}
 const overlay=document.createElement('section');overlay.id='dc-modal';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');document.body.appendChild(overlay);
 let nonce=0,pending=false,timer=0;
 function dismiss(){if(pending)return;overlay.hidden=true;nonce=0;clearTimeout(timer)}
 function confirm(t,n,d,p,u){
  clearTimeout(timer);nonce=+t;pending=false;overlay.hidden=false;
  overlay.innerHTML=`<div class="dc-dialog"><span class="dc-kicker">DRAY ONLINE · МАГАЗИН</span><h2>${esc(n)}</h2><p>${esc(d)}</p><strong>${+u===2?'Стоимость после выбора':num(p)+' '+(+u===1?'₽':'Dray Coins')}</strong><div class="dc-controls"><button data-cancel>Отмена</button><button data-confirm>${+u===2?'Открыть меню':'Подтвердить покупку'}</button></div><small role="status" aria-live="polite">Цена и выдача проверяются игровым сервером.</small></div>`;
  const cancel=overlay.querySelector('[data-cancel]'),button=overlay.querySelector('[data-confirm]');
  cancel.onclick=dismiss;
  button.onclick=()=>{
   if(pending||!nonce)return;
   pending=true;button.disabled=true;cancel.disabled=true;button.textContent='Отправляем…';
   const sent=nonce;
   timer=setTimeout(()=>{
    if(!pending||nonce!==sent)return;
    button.textContent='Ответ задерживается';cancel.disabled=false;cancel.textContent='Закрыть';
    overlay.querySelector('small').textContent='Не повторяйте покупку, пока не проверите баланс и инвентарь. Повторная оплата автоматически не отправляется.';
    cancel.onclick=release;
   },8000);
   cef.emit('commerce:confirm',String(sent));
  };
  button.focus();
 }
 buy=function(id){const s=SHOP.find(x=>x.id===id);if(!s||pending)return;cef.emit('commerce:request',String(id))};
 function release(){pending=false;nonce=0;clearTimeout(timer);overlay.hidden=true}
 document.addEventListener('keydown',e=>{if(!overlay.hidden&&(e.key==='Escape'||e.key==='Tab')){e.preventDefault();e.stopImmediatePropagation();dismiss()}},true);
 window.DrayCommerceRelease=release;
 cef.on('commerce:confirmUI',confirm);
 cef.on('commerce:result',(token,text)=>{if(+token!==nonce)return;release();if(text)toast(String(text))});
 // Older server builds answer purchases with inv:toast; release immediately, not after a UI timeout.
 cef.on('inv:toast',()=>{if(pending)release()});
 cef.on('tab:open',release);

 const dcShowOriginal=show;show=function(k){dcShowOriginal(k);document.body.classList.toggle("dc-shop",TABS[k]==="shop")};
 const dcShopOriginal=shop;shop=function(){dcShopOriginal();if(false){const b=$('shtop').querySelector('.bv b'),u=$('shtop').querySelector('.gem');if(b)b.textContent=num(CASH);if(u)u.textContent='₽'}};
 let accGroup='Все',accPage=0,accSearch='';
 const accPageSize=12;
 function accCategory(s){return String(s.d||'').split('.')[0]||'Другие'}
 function accessories(){
  const products=SHOP.filter(s=>s.c===6),groups=['Все',...new Set(products.map(accCategory))];
  const query=accSearch.trim().toLocaleLowerCase('ru');
  const list=products.filter(s=>(accGroup==='Все'||accCategory(s)===accGroup)&&(!query||(s.n+' '+s.m).toLocaleLowerCase('ru').includes(query)));
  const pages=Math.max(1,Math.ceil(list.length/accPageSize));accPage=Math.max(0,Math.min(accPage,pages-1));
  $('shr').innerHTML=`<div class="dc-acc-intro"><div><h3>Аксессуары</h3><p>После покупки — в инвентарь. Использовать: надеть / снять. Подгонка: /accedit.</p></div><label>Найти по названию или ID<input id="dc-acc-search" type="search" value="${esc(accSearch)}" placeholder="Например, рюкзак"></label></div><div class="dc-acc-groups">${groups.map((g,k)=>`<button data-acc-group="${k}" class="${g===accGroup?'active':''}">${esc(g)}</button>`).join('')}</div><div class="sgrid">${list.slice(accPage*accPageSize,(accPage+1)*accPageSize).map(s=>card(s,accCategory(s))).join('')||'<div class="empty">Ничего не найдено</div>'}</div><div class="dc-acc-pagination"><button data-acc-prev ${accPage===0?'disabled':''}>Назад</button><span>${list.length} товаров · ${accPage+1} / ${pages}</span><button data-acc-next ${accPage+1>=pages?'disabled':''}>Далее</button></div>`;
  const input=$('dc-acc-search');input.oninput=()=>{const cursor=input.selectionStart;accSearch=input.value;accPage=0;accessories();const next=$('dc-acc-search');next.focus();next.setSelectionRange(cursor,cursor)};
  document.querySelectorAll('[data-acc-group]').forEach(b=>b.onclick=()=>{accGroup=groups[+b.dataset.accGroup];accPage=0;accessories()});
  document.querySelector('[data-acc-prev]').onclick=()=>{accPage--;accessories();$('shr').scrollTop=0};
  document.querySelector('[data-acc-next]').onclick=()=>{accPage++;accessories();$('shr').scrollTop=0};
 }
 const accShopOriginal=shop;shop=function(){accShopOriginal();if(SHC===6)accessories()};
 cef.on('shop:accessories',j=>{try{const rows=JSON.parse(j);if(!Array.isArray(rows))return;const map=new Map(SHOP.map(s=>[s.id,s]));for(const row of rows)if(row.c===6&&row.i===23)map.set(row.id,row);SHOP=[...map.values()];if(SHC===6)accessories()}catch(e){}});
 cef.on('commerce:caseTab',()=>{SHC=5;show(TABS.indexOf('shop'));shop()});
 // Preview data is opt-in; production state only comes from the server.
 if(new URLSearchParams(location.search).has('preview'))setTimeout(()=>{SHOP=window.DCPreviewCatalogue||[];CR=1000;CASH=10000000;SHC=Number(new URLSearchParams(location.search).get('section')||1);VIPD=0;open_();show(TABS.indexOf('shop'));shop();if(new URLSearchParams(location.search).has('modal'))confirm(42,'Премиум-набор','Автомобиль, 1 000 000 руб., аптечки x2, энергетики x2, Dray Plus на 7 дней.',750,0)},150);
})();
