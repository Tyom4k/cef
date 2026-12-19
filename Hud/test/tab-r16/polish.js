/* Original catalog artwork; prices and purchase payloads unchanged. */
(function(){'use strict';const before=shImg;
shImg=function(s){if(s.i===1)return [skinImg(s.m),'transparent'];return before(s)};
const prevShop=shop;shop=function(){SHOP=SHOP.filter(s=>s.i<0||s.i===1||s.i===17||s.i===23);prevShop();document.querySelectorAll('.dr-promo img,.dr-plus-art').forEach(im=>im.remove());};
})();
