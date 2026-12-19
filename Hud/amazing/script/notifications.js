(function(){
'use strict';var queue=[],active=false,activeKey="",seen={};
function clean(s){return String(s==null?"":s).replace(/\{[0-9a-fA-F]{6,8}\}/g,"").trim();}
var symbols={info:'i',check:'✓',check_circle:'✓',done:'✓',success:'✓',error:'!',warning:'!',cancel:'×',close:'×',attach_money:'₽'};
function next(){
 if(active||!queue.length)return;var container=document.getElementById('myNotifyContainer');if(!container){setTimeout(next,250);return;}
 var n=queue.shift();if(Date.now()-n.at>12000){next();return;}activeKey=n.key;active=true;container.querySelectorAll('.notify').forEach(function(x){x.remove();});
 var el=document.createElement('div');el.className='notify';el.setAttribute('role','status');
 el.innerHTML='<div class="header"><span class="dr-notify-symbol" aria-hidden="true"></span><span class="title"></span></div><div class="text"></div><div class="progress-bar"><div class="progress-bar-fill"></div></div>';
 var symbol=symbols[String(n.icon)]||'i';el.querySelector('.dr-notify-symbol').textContent=symbol;
 el.querySelector('.title').textContent=String(n.title||'Информация');el.querySelector('.text').textContent=String(n.text||'');
 var color=symbol==='✓'?'#72bc8f':symbol==='!'?'#f2b85d':symbol==='×'?'#e97366':'#80aaf5';el.style.borderLeftColor=color;el.querySelector('.dr-notify-symbol').style.color=color;
 container.appendChild(el);var seconds=Math.max(2,Math.min(10,Number(n.duration)||4));var fill=el.querySelector('.progress-bar-fill');fill.style.width='100%';fill.style.background=color;fill.getBoundingClientRect();
 requestAnimationFrame(function(){fill.style.transition='width '+seconds+'s linear';fill.style.width='0%';});
 setTimeout(function(){el.style.opacity='0';el.style.transform='translateY(-6px)';setTimeout(function(){el.remove();active=false;activeKey="";next();},220);},seconds*1000);
}
window.showNotify=function(title,text,icon,duration,gs,ge,accent){title=clean(title).slice(0,80);text=clean(text).slice(0,600);if(!text)return;var key=[title,text,icon].join('|'),now=Date.now();if(activeKey===key||(seen[key]&&now-seen[key]<5000))return;seen[key]=now;Object.keys(seen).forEach(function(k){if(now-seen[k]>15000)delete seen[k]});queue=queue.filter(function(n){return now-n.at<12000});queue.push({key:key,title:title,text:text,icon:icon,duration:duration,at:now});if(queue.length>3)queue.shift();next();};
if(typeof cef!=='undefined')cef.on('game:ShowNotification',window.showNotify);
})();
