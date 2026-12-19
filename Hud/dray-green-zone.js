/* Server-owned safe-zone state, no client-side guessing of geometry. */
(function(){
 'use strict';if(window.__drayGreenZone)return;window.__drayGreenZone=true;
 var style=document.createElement('style');
 style.textContent='body.dray-green-zone #drMini,body.dray-green-zone .radar-container{box-shadow:0 0 0 2px rgba(67,225,123,.85),0 0 22px 7px rgba(35,208,99,.38),0 10px 32px rgba(0,0,0,.38)!important}#drMini,.radar-container{transition:box-shadow .25s ease}';
 (document.head||document.documentElement).appendChild(style);
 var inside=false,last=0;
 function apply(){if(document.body)document.body.classList.toggle('dray-green-zone',inside&&Date.now()-last<5500);}
 function receive(value){var v=String(value);if(v!=='0'&&v!=='1')return;last=Date.now();inside=v==='1';apply();}
 if(window.cef&&typeof window.cef.on==='function')window.cef.on('dray:greenzone',receive);
 setInterval(apply,500);apply();
})();
