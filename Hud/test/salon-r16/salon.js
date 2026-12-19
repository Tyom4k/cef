'use strict';
const $=id=>document.getElementById(id),fmt=n=>Number(n).toLocaleString('ru-RU');
const emit=(name,...args)=>{if(window.cef&&typeof window.cef.emit==='function')window.cef.emit(name,...args);};
const on=(name,fn)=>{if(window.cef&&typeof window.cef.on==='function')window.cef.on(name,fn);};
const colors=[[1,'#ececec'],[7,'#adb3bd'],[0,'#171717'],[79,'#346fb3'],[86,'#38734c'],[6,'#d1b34e'],[3,'#ae3939']];
const colorNames={1:'Белый',7:'Серебристый',0:'Чёрный',79:'Синий',86:'Зелёный',6:'Жёлтый',3:'Красный'};
let closing=false;
function markClosing(){if(closing)return;closing=true;visible=false;ready=false;document.body.style.pointerEvents='none';clearTimeout(requestTimer);clearTimeout(selectionTimer);clearTimeout(queueTimer);locks();try{if(window.cef&&typeof cef.set_focus==='function')cef.set_focus(false)}catch(e){}}
function requestClose(){if(closing)return;markClosing();setTimeout(()=>emit('autosalon:close'),80)}
on('autosalon:closing',markClosing);
let items=[],current=-1,modelCount=0,token=0,ready=false,filter='',toastTimer,requestTimer,selectionTimer,queueTimer;
let queued=null,pendingIndex=null,lastSelectionAt=0,requesting=false,visible=true,retries=0;
const normalized=x=>String(x).toLowerCase().replace(/ё/g,'е').trim();
function notify(text){$('toast').textContent=String(text);$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,7000);}
function drawer(open){$('catalog').hidden=!open;$('catalog-open').setAttribute('aria-expanded',String(open));if(open)$('search').focus();else if(visible)$('catalog-open').focus();}
function cancel(send=true){token=0;requesting=false;clearTimeout(requestTimer);$('overlay').hidden=true;if(send)emit('autosalon:cancel');locks();}
function locks(){const busy=!ready||!visible||pendingIndex!==null||queued!==null||requesting||token>0;for(const id of ['prev','next','buy','test'])$(id).disabled=busy;$('catalog-open').disabled=!ready||!visible||requesting||token>0;for(const b of $('colors').querySelectorAll('button'))b.disabled=busy;}
function stat(id,value,unit){const e=$(id);e.textContent=value;if(unit){const u=document.createElement('small');u.textContent=unit;e.appendChild(u);}}
function meter(id,value,max){$(id+'-meter').style.width=Math.min(100,Math.max(0,Number(value)/max*100))+'%';}
function render(){const rows=items.filter(x=>normalized(x.name+' '+x.model).includes(filter));if($('sort').value!=='default')rows.sort((a,b)=>($('sort').value==='asc'?1:-1)*(a.price-b.price)||a.index-b.index);$('list').replaceChildren();for(const x of rows){const b=document.createElement('button');b.className='car';b.setAttribute('aria-current',String(x.index===current));b.textContent=x.name;const small=document.createElement('small');small.textContent=fmt(x.price)+' ₽ · #'+x.model;b.appendChild(small);b.onclick=()=>{choose(x.index);drawer(false);};$('list').appendChild(b);}if(!rows.length){const p=document.createElement('p');p.className='empty';p.textContent='Транспорт не найден';$('list').appendChild(p);}$('count').textContent=rows.length+' из '+items.length+' моделей';$('catalog-count').textContent=items.length?'· '+items.length:'';}
function choose(index){if(!ready||!visible||!Number.isInteger(index)||index<0||index>=modelCount)return;cancel();queued=index;locks();drain();}
function move(delta){if(!ready||!visible)return;const base=queued??pendingIndex??current;choose((base+delta+modelCount)%modelCount);}
function drain(){clearTimeout(queueTimer);if(queued===null||pendingIndex!==null||!ready||!visible)return;if(queued===current){queued=null;locks();return;}const wait=320-(Date.now()-lastSelectionAt);if(wait>0){queueTimer=setTimeout(drain,wait);return;}pendingIndex=queued;queued=null;lastSelectionAt=Date.now();emit('autosalon:select',pendingIndex);locks();clearTimeout(selectionTimer);selectionTimer=setTimeout(()=>{pendingIndex=null;queued=null;locks();notify('Сервер не подтвердил выбор. Обновляем данные.');emit('autosalon:ready');},5000);}
function request(kind){if(!ready||!visible||pendingIndex!==null||queued!==null||requesting||token)return;requesting=true;$('toast').hidden=true;clearTimeout(toastTimer);locks();emit('autosalon:request',kind);requestTimer=setTimeout(()=>{cancel();notify('Подтверждение не получено. Повторите действие.');},6000);}
on('autosalon:catalogBegin',()=>{items=[];});
on('autosalon:item',(index,name,model,price)=>{index=Number(index);model=Number(model);price=Number(price);if(Number.isInteger(index)&&index>=0&&model>=400&&model<=611&&price>0&&!items.some(x=>x.index===index))items.push({index,name:String(name),model,price});});
on('autosalon:catalogEnd',render);
on('autosalon:info',(name,price,model,speed,tank,cargo,drive,susp,index,count,color,testPrice)=>{
if(closing)return;
 ready=true;visible=true;document.body.hidden=false;clearTimeout(selectionTimer);pendingIndex=null;retries=0;cancel(false);current=Number(index);modelCount=Number(count);$('name').textContent=String(name);$('price').textContent=fmt(price)+' ₽';
 stat('tank',+tank>0?fmt(tank):'—',+tank>0?'л':'');stat('cargo',+cargo>0?fmt(cargo):'—',+cargo>0?'кг':'');stat('speed',+speed>0?fmt(speed):'—',+speed>0?'км/ч':'');$('tuning').textContent=+susp<0?'—':(+susp?'Доступен':'Нет');meter('speed',speed,350);meter('tank',tank,150);meter('cargo',cargo,300);meter('tune',+susp>0?1:0,1);
 $('position').textContent='АВТОСАЛОН · '+(current+1)+' / '+modelCount;$('test').textContent='Тест-драйв за '+fmt(testPrice)+' ₽';$('colors').replaceChildren();
 for(const [id,hex] of colors){const b=document.createElement('button');b.className='color';const sw=document.createElement('span');sw.className='swatch';sw.style.background=hex;b.appendChild(sw);b.setAttribute('aria-label',colorNames[id]);b.setAttribute('aria-pressed',String(+color===id));b.onclick=()=>{if(b.disabled)return;cancel();emit('autosalon:color',id);};$('colors').appendChild(b);}
 render();locks();drain();
});
on('autosalon:confirmUI',(id,name,price,kind)=>{if(!requesting||!visible){emit('autosalon:cancel');return;}clearTimeout(requestTimer);requesting=false;token=Number(id);if(!Number.isInteger(token)||token<=0){cancel();return;}$('confirmTitle').textContent=+kind===1?'Начать тест-драйв?':'Купить транспорт?';$('confirmName').textContent=String(name);$('confirmPrice').textContent=fmt(price)+' ₽';$('confirmNote').textContent=+kind===1?'2 минуты с момента посадки. Если машина не загрузится, деньги не спишутся.':'Автомобиль сохранится в личном гараже. Получить его можно через /scar.';drawer(false);$('confirm').disabled=false;$('overlay').hidden=false;locks();$('confirm').focus();});
on('autosalon:error',text=>{clearTimeout(selectionTimer);pendingIndex=null;queued=null;cancel(false);notify(text);});
on('autosalon:message',text=>{visible=true;document.body.hidden=false;locks();notify(text);});
on('autosalon:hide',()=>{visible=false;queued=null;pendingIndex=null;clearTimeout(selectionTimer);clearTimeout(queueTimer);cancel(false);drawer(false);document.body.hidden=true;});
$('search').oninput=e=>{filter=normalized(e.target.value);render();};$('sort').onchange=render;
$('buy').onclick=()=>request(0);$('test').onclick=()=>request(1);$('close').onclick=requestClose;$('cancel').onclick=()=>cancel();
$('confirm').onclick=()=>{if(!token)return;const id=token;token=0;requesting=true;$('confirm').disabled=true;$('overlay').hidden=true;locks();emit('autosalon:confirm',id);requestTimer=setTimeout(()=>{cancel();notify('Ожидание результата. Повторный платёж не отправлен.');emit('autosalon:ready');},8000);};
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('catalog-open').onclick=()=>drawer(true);$('catalog-close').onclick=()=>drawer(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(closing||e.repeat)return;e.preventDefault();if(!$('overlay').hidden)cancel();else if(!$('catalog').hidden)drawer(false);else requestClose();return;}if(e.target.matches('input,select')||!$('overlay').hidden||e.repeat||!ready||!$('catalog').hidden||requesting)return;if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}if(e.key==='ArrowRight'){e.preventDefault();move(1);}});
locks();emit('autosalon:ready');const handshake=setInterval(()=>{if(ready||!visible){clearInterval(handshake);return;}if(++retries<=15)emit('autosalon:ready');else{clearInterval(handshake);notify('Интерфейс не получил данные. Закройте каталог и откройте снова.');}},1000);

document.addEventListener('keydown',e=>{if(e.key==='Tab'&&!$('overlay').hidden){const first=$('cancel'),last=$('confirm');if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
