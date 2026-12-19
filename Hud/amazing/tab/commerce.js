/* Dray store additions: item art, confirmation and server-decided case results. */
(function(){'use strict';
 const A='/cef/dray-assets/inventory/items/',caseNames=['Кейс припасов','Кейс механика','Кейс одежды','Кейс «Гонщик»','Кейс «Кладоискатель»','Автомобильный кейс','Боевой кейс','Кейс «DRAY I»','Кейс «Сталкер»','Кейс «Comet»','Кейс «Nightmare»'],caseArt=['case-combat','case-racer','case-staff','case-racer','case-treasure-hunter','case-cars-1','case-desert-eagle','case-amazing-1','case-stalker','case-porsche-911','case-nightmare'];
 IT[17]=['📦','Кейс','Одна случайная награда. Шансы групп: 35%, 25%, 20%, 15%, 5%. Награда определяется сервером и сохраняется до анимации.'];
 SHS.push([5,'Кейсы','<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>']);SHN[5]='Кейсы';
 const oldItemName=itemName;itemName=x=>x.i===17?(caseNames[x.d]||'Кейс'):oldItemName(x);
 const oldInv=inv;inv=function(){oldInv();document.querySelectorAll('.slot[data-s]').forEach(el=>{const x=INV[+el.dataset.s];if(x&&x.i===17){const old=el.querySelector('.e');if(old){const im=document.createElement('img');im.src=A+(caseArt[x.d]||caseArt[0])+'.png';im.style='object-fit:contain;padding:8px';im.alt=caseNames[x.d]||'Кейс';old.replaceWith(im)}}});const x=INV[SEL];if(x&&x.i===17){const b=$('ib').querySelector('.btn');if(b)b.textContent='Открыть кейс';}};
 shImg=function(s){let n='amazing-coin';if(s.i>0){if(s.i===1)return [A+'skins/'+(s.m>0?s.m:60)+'.png','#3d3d3d'];n=ITI[s.i]||'skin';if(s.i===8)n='recipe-'+(RCI[s.m]||84)}else if(s.i===-1)n='rubles';else if(s.i===-2)n='skin';else if(s.i===-3)n='vest';else if(s.i===-4)n='amazing-coin';else if(s.i===-5)n=s.m===10?'recipe-84':s.m===4?'form':s.m===7?'ammo':'amazing-coin';else if(s.i===-6)n='case-cars-1';else if(s.i===-7)n=caseArt[s.m]||caseArt[0];return[A+n+'.png','rgba(255,255,255,.08)']};
 card=function(s,tag){if(s.i===-6)tag='Автомобиль';else if(s.c===3)tag='Услуга';const [im,c]=shImg(s),rub=s.u==='rub',off=(rub?CASH:CR)<s.p;return `<button class="pc dc-product${off?' off':''}" style="--c1:${c}" onclick="buy(${+s.id})"><div class="im"><img src="${im}" alt="${esc(s.n)}" loading="lazy">${tag?`<div class="tg">${esc(tag)}</div>`:''}<div class="pr">${s.i===-5&&s.m===10?'Выбор':num(s.p)} <u>${rub?'₽':'DC'}</u></div></div><div class="ft"><b>${esc(s.n)}</b><p>${esc(s.d)}${s.a>1?' • '+s.a+' шт.':''}</p><div class="bb">${off?'Не хватает '+(rub?'рублей':'Dray Coins'):'Подробнее'}</div></div></button>`};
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
 const dcShopOriginal=shop;shop=function(){dcShopOriginal();if(SHC===5){const b=$('shtop').querySelector('.bv b'),u=$('shtop').querySelector('.gem');if(b)b.textContent=num(CASH);if(u)u.textContent='₽'}};
 cef.on('commerce:caseTab',()=>{SHC=5;show(TABS.indexOf('shop'));shop()});
 // Preview data is opt-in; production state only comes from the server.
 if(new URLSearchParams(location.search).has('preview'))setTimeout(()=>{SHOP=window.DCPreviewCatalogue||[];CR=1000;CASH=10000000;SHC=Number(new URLSearchParams(location.search).get('section')||1);VIPD=0;open_();show(TABS.indexOf('shop'));shop();if(new URLSearchParams(location.search).has('modal'))confirm(42,'Премиум-набор','Автомобиль, 1 000 000 руб., аптечки x2, энергетики x2, Dray Plus на 7 дней.',750,0)},150);
})();
