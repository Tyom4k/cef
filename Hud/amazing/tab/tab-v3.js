/* TAB v3: semantics and keyboard access, no gameplay or commerce changes. */
(function(){'use strict';
 const baseShow=show;show=function(i){baseShow(i);document.body.dataset.tab=TABS[cur];document.querySelectorAll('.nb').forEach((el,k)=>{el.setAttribute('aria-selected',String(k===cur));if(k===cur){const nav=el.closest('.nav');if(nav){const x=el.offsetLeft,y=x+el.offsetWidth;if(x<nav.scrollLeft)nav.scrollLeft=x;else if(y>nav.scrollLeft+nav.clientWidth)nav.scrollLeft=y-nav.clientWidth;}}});};
 document.querySelector('.nav').setAttribute('role','tablist');
 document.querySelectorAll('.nb').forEach(el=>{el.setAttribute('role','tab');el.tabIndex=0;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();el.click();}};});
 document.querySelectorAll('.pl-t th').forEach(el=>{el.tabIndex=0;el.setAttribute('aria-label',el.textContent+' — сортировка');el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}};});
 $('q').setAttribute('aria-label','Поиск игрока по никнейму или ID');
 $('cnt').setAttribute('aria-live','polite');
 const baseNtf=ntf;ntf=function(){baseNtf();const empty=$('ntf').firstElementChild;if(empty&&!NTF.length){empty.style.color='#ababab';empty.textContent='Пока нет новых уведомлений';}};
 document.addEventListener('error',e=>{if(e.target.matches&&e.target.matches('.dray-avatar-img'))e.target.classList.add('dr-avatar-failed');},true);
 document.addEventListener('load',e=>{if(e.target.matches&&e.target.matches('.dray-avatar-img'))e.target.classList.remove('dr-avatar-failed');},true);
 ntf();fit();
})();
