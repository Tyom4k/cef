/* Supplied player DOM and CSS; authoritative CAUDIO events, no demo tracks/timers. */
(()=>{'use strict';
document.addEventListener('selectstart',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
if(window.getSelection)window.getSelection().removeAllRanges();
const $=id=>document.getElementById(id);
let nativeTransport=false;
let cef=null,bridgeBound=false,bridgeTimer=null,readyTimer=null,readyAttempts=0,received=false,listKey=null;
let state={cur:-1,name:'',loop:0,volume:100,t:[]},ended=false,lastIndex=0;
let requestSeq=0,pending=new Map(),nativeV3=false;
function transportStatus(text){let e=$('transportStatus');if(!e){e=document.createElement('div');e.id='transportStatus';e.setAttribute('role','status');e.style.cssText='position:absolute;left:20px;right:20px;bottom:70px;z-index:20;padding:8px;background:#25202f;color:#fff;border-radius:6px;font-size:12px;pointer-events:none';$('musicPlayer').querySelector('.wrapper').append(e);}e.textContent=text;e.hidden=!text;}
function send(event,value){
 const bus=window.cef;if(!bus||typeof bus.emit!=='function'){transportStatus('Нет связи с игровым интерфейсом.');return false;}
 const v=String(value==null?'':value),op=event.indexOf('caudio:')===0?event.slice(7):'';
 const controls=['play','stop','loop','volume','add','close','ready'];
 if(Number(state.protocol)>=3&&Number(state.epoch)>0&&controls.includes(op)){
  const seq=++requestSeq,epoch=Number(state.epoch),packet=epoch+' '+seq+' '+op+' '+v;
  const entry={epoch,seq,packet};pending.set(seq,entry);
  // The normal CEF -> server path is primary; native command is only a timed fallback.
  bus.emit('caudio:action',packet);
  entry.retry=setTimeout(()=>{if(pending.get(seq)===entry&&nativeV3)bus.emit('caudio:control3',packet);},700);
  entry.timeout=setTimeout(()=>{if(pending.get(seq)!==entry)return;pending.delete(seq);transportStatus('Сервер не подтвердил действие. Закройте меню и откройте снова; обновите клиент через лаунчер.');},3000);
 }else bus.emit(event,v); // Compatible with servers/clients before protocol 3.
 return true;
}

const paths={play_circle:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M9 7l8 5-8 5z',stop_circle:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 8h8v8H8z',skip_previous:'M5 5h2v14H5zM19 5v14l-10-7z',skip_next:'M17 5h2v14h-2zM5 5l10 7-10 7z',repeat:'M7 4l-4 4 4 4V9h12v4h2V7H7zM17 20l4-4-4-4v3H5v-4H3v6h14z',repeat_one:'M7 4l-4 4 4 4V9h12v4h2V7H7zM17 20l4-4-4-4v3H5v-4H3v6h14zM11 10h2v4h-2z',shuffle:'M17 3v3h-3l-4 5-4-5H2v2h3l4 5-4 5H2v2h4l5-6 4 6h2v3l5-4-5-4v3h-1l-4-5 3-4h2v3l5-4z',volume_up:'M3 9v6h4l5 4V5L7 9zM14 8v8a5 5 0 0 0 0-8M16 4v2a8 8 0 0 1 0 12v2a10 10 0 0 0 0-16',power_off:'M11 2h2v10h-2zM6 5l1 2a8 8 0 1 0 10 0l1-2a10 10 0 1 1-12 0',cloud_download:'M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5 5 0 0 1 0 11h-4v-5h3l-5-5-5 5h3v5z',open_in_new:'M14 3h7v7h-2V6l-9 9-1-1 9-9h-4zM3 5h8v2H5v12h12v-6h2v8H3z'};
function drawIcon(e,name){if(!e)return;e.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+(paths[name]||paths.play_circle)+'"/></svg>';e.dataset.icon=name;}
function icon(id,name){drawIcon($(id).querySelector('.material-icons'),name);}
document.querySelectorAll('.material-icons').forEach(e=>drawIcon(e,e.textContent.trim()));
function action(id,label,fn){const e=$(id);e.setAttribute('role','button');e.setAttribute('tabindex','0');e.setAttribute('aria-label',label);e.onclick=fn;e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();fn();}};}
function playing(){return !!state.name&&!ended;}
function render(){
 const on=playing(),list=$('songsList'),nextListKey=JSON.stringify(state.t);
 if(nextListKey!==listKey){const scroll=list.scrollTop;listKey=nextListKey;list.textContent='';
 let section='';
 state.t.forEach((t,i)=>{
 const own=Number(t[3])===1,enabled=t.length<5||Number(t[4])===1,label=own?'Мои аудиозаписи · Личный кабинет':'Общая музыка';
 if(label!==section){section=label;const heading=document.createElement('div');heading.className='dray-music-section';heading.textContent=label;list.append(heading);}
 const item=document.createElement('div');item.dataset.trackIndex=String(i);item.className='item-box'+(on&&i===state.cur?' playing':'')+(!enabled?' dray-pending':'');
 const index=document.createElement('div');index.className='index';index.textContent=i+1;
 const name=document.createElement('div');name.className='name';const title=document.createElement('span'),artist=document.createElement('span');title.textContent=t[0];artist.textContent=(t[1]||'')+(!enabled?((t[1]?' · ':'')+'Ожидает одобрения / отключено'):'');name.append(title,artist);
 const duration=document.createElement('div');duration.className='duration';duration.textContent='';const ic=document.createElement('i');ic.className='material-icons';drawIcon(ic,enabled?'play_circle':'repeat');item.append(index,name,duration,ic);item.setAttribute('role','button');item.tabIndex=enabled?0:-1;item.setAttribute('aria-disabled',String(!enabled));item.onclick=()=>{if(enabled)playIndex(i)};item.onkeydown=e=>{if(enabled&&(e.key==='Enter'||e.key===' ')){e.preventDefault();item.click();}};list.append(item);});
 list.scrollTop=scroll;}
 list.querySelectorAll('.item-box').forEach(item=>item.classList.toggle('playing',on&&Number(item.dataset.trackIndex)===state.cur));
 list.style.display=state.t.length?'flex':'none';$('noSongs').style.display=state.t.length?'none':'flex';$('playlistButtons').style.display='none';
 $('songTitle').textContent=state.name||'Выберите';$('songSubtitle').textContent=ended?'воспроизведение завершено':on?(state.portable?'играет рядом':'играет в машине'):'песню из списка';
 for(const id of ['songName','controls','statusBg'])$(id).classList.toggle('on',on);
 $('animatedIcon').querySelectorAll('span').forEach(e=>e.style.animationPlayState=on?'running':'paused');
 icon('playPause',on?'stop_circle':'play_circle');$('playPause').setAttribute('aria-label',on?'Остановить':'Воспроизвести');
 icon('repeatMode',state.loop?'repeat_one':'repeat');$('repeatMode').classList.toggle('all',!!state.loop);$('repeatMode').setAttribute('aria-pressed',String(!!state.loop));$('repeatMode').title=state.loop?'Повтор трека включён':'Повтор выключен';
 $('volumeProgress').style.width=Math.max(0,Math.min(100,Number(state.volume)||0))+'%';$('volumeSlider').setAttribute('aria-valuenow',state.volume);
 $('musicPlayer').style.display='flex';
}
function playable(){return state.t.map((t,i)=>({t,i})).filter(x=>x.t.length<5||Number(x.t[4])===1).map(x=>x.i);}
function playIndex(i){const t=state.t[i];if(!t||(t.length>=5&&Number(t[4])!==1))return;lastIndex=i;send('caudio:play',Number(t[2])>0?'id:'+Number(t[2]):i);}
function step(d){const indices=playable();if(!indices.length)return;const current=indices.indexOf(state.cur>=0?state.cur:lastIndex);const next=current<0?(d>0?0:indices.length-1):(current+d+indices.length)%indices.length;playIndex(indices[next]);}
action('repeatMode','Повтор трека',()=>send('caudio:loop',state.loop?0:1));
action('prevSong','Предыдущая песня',()=>step(-1));action('nextSong','Следующая песня',()=>step(1));
action('playPause','Воспроизвести',()=>{if(playing())send('caudio:stop');else{const indices=playable();if(indices.length)playIndex(indices.includes(lastIndex)?lastIndex:indices[0]);}});
action('shuffleButton','Случайная песня',()=>{const indices=playable();if(indices.length)playIndex(indices[Math.floor(Math.random()*indices.length)]);});
action('stopButton','Выключить музыку',()=>send('caudio:stop'));
action('loadSongs','Обновить список',()=>send('caudio:ready'));
action('uploadSongs','Добавить аудиозапись по ссылке',()=>send('caudio:add'));
action('addSong','Добавить аудиозапись по ссылке',()=>send('caudio:add'));
$('noSongs').querySelectorAll('span')[1].textContent='Мои аудиозаписи из drayonline.online/profile/?tab=music показываются первыми. После одобрения их можно включить здесь.';
$('backgroundZone').onclick=()=>send('caudio:close');document.addEventListener('keydown',e=>{if(e.key==='Escape')send('caudio:close');});
const volume=$('volumeSlider');volume.tabIndex=0;volume.setAttribute('role','slider');volume.setAttribute('aria-label','Громкость');volume.setAttribute('aria-valuemin','0');volume.setAttribute('aria-valuemax','100');
let drag=false,gain=100;const gainAt=e=>{const r=volume.getBoundingClientRect();gain=Math.round(100*Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)));$('volumeProgress').style.width=gain+'%';volume.setAttribute('aria-valuenow',gain);};
volume.onpointerdown=e=>{e.preventDefault();drag=true;volume.setPointerCapture(e.pointerId);gainAt(e);};volume.onpointermove=e=>{if(drag)gainAt(e);};volume.onpointerup=e=>{if(!drag)return;gainAt(e);drag=false;send('caudio:volume',gain);};volume.onpointercancel=()=>{drag=false;render();};
volume.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const v=e.key==='Home'?0:e.key==='End'?100:Math.max(0,Math.min(100,(Number(state.volume)||0)+(e.key==='ArrowLeft'?-5:5)));send('caudio:volume',v);}};
// Native BASS supplies real time. Seeking is not simulated in the UI.
$('trackSlider').setAttribute('aria-label','Прогресс воспроизведения');$('trackSlider').setAttribute('aria-readonly','true');
const time=n=>{n=Math.max(0,Math.floor(Number(n)||0));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
function bindBridge(){
 if(bridgeBound)return true;const bus=window.cef;if(!bus||typeof bus.on!=='function'||typeof bus.emit!=='function')return false;cef=bus;
 cef.on('caudio:transport',v=>{nativeTransport=String(v)==='1';});
 cef.on('caudio:transport3',v=>{nativeV3=String(v)==='1';});
 cef.on('caudio:ack',(epoch,seq)=>{const e=pending.get(Number(seq));if(!e||e.epoch!==Number(epoch))return;clearTimeout(e.retry);clearTimeout(e.timeout);pending.delete(Number(seq));transportStatus('');});
 cef.on('caudio:data',data=>{try{const next=typeof data==='string'?JSON.parse(data):data;if(!next||!Array.isArray(next.t))return;received=true;clearInterval(readyTimer);const changed=state.name!==next.name||state.cur!==next.cur;if(Number(next.epoch)!==Number(state.epoch)){for(const e of pending.values()){clearTimeout(e.retry);clearTimeout(e.timeout);}pending.clear();requestSeq=0;transportStatus('');}requestSeq=Math.max(requestSeq,Number(next.seqFloor)||0);state=next;if(Number.isInteger(state.cur)&&state.cur>=0)lastIndex=state.cur;if(changed){ended=false;$('currentTime').textContent=$('totalTime').textContent='00:00';$('trackProgress').style.width='0%';}render();}catch{}});
 cef.on('caudio:clock',(pos,duration,on)=>{$('currentTime').textContent=time(pos);$('totalTime').textContent=time(duration);$('trackProgress').style.width=(Number(duration)>0?Math.max(0,Math.min(100,100*Number(pos)/Number(duration))):0)+'%';const nextEnded=Number(on)===0;if(ended!==nextEnded){ended=nextEnded;render();}});
 cef.on('ui:ping',(id,nonce)=>{if(Number(id)===62)send('ui:pong',id+' '+nonce);});
 bridgeBound=true;clearInterval(bridgeTimer);send('caudio:ready');
 if(!received)readyTimer=setInterval(()=>{if(received||++readyAttempts>=20){clearInterval(readyTimer);return;}send('caudio:ready');},1500);return true;
}
render();if(!bindBridge())bridgeTimer=setInterval(bindBridge,100);
})();
