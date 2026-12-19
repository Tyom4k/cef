// DRAY: ответ сервера на проверку живости окна (TAB / ESC / радиальное меню)
(function(){
  var p=location.pathname, id=p.indexOf('/cef/esc/')>=0?16:p.indexOf('/tab/')>=0?10:p.indexOf('/radial2/')>=0?4:-1;
  if(id<0)return;
  function bind(){
    if(!window.cef||!cef.on){setTimeout(bind,100);return;}
    cef.on('ui:visible',function(want){if(Number(want)!==id)return;if(id===10){var el=document.getElementById('tab');if(el)el.classList.add('active');}});
    cef.on('ui:ping',function(want,n){ if(Number(want)===id) {cef.emit('ui:pong',id+' '+n);if(id===4)cef.emit('radmenu:ready','1');if(id===16)cef.emit('esc:ready','1');} });
  }
  bind();
})();
