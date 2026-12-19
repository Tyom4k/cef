const audioInstances = new Map();
function uiVolume(v) { try { const x=localStorage.getItem("dray:interfaceVolume"); return Math.max(0,Math.min(1,(v/100)*(x===null?1:(+x||0)/100))); } catch(e){ return v/100; } }
function playSound(filename, volume=100, loop=false) { try { let a=audioInstances.get(filename); if(!a){a=new Audio("sfx/"+filename);audioInstances.set(filename,a);} a.volume=uiVolume(volume);a.loop=!!loop;a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{}); } catch(e){} }
function stopSound(filename){const a=audioInstances.get(filename);if(a){a.pause();a.currentTime=0;audioInstances.delete(filename);}}
function stopAllSounds(){audioInstances.forEach(a=>{a.pause();a.currentTime=0;});audioInstances.clear();}
function setVolume(filename,volume){const a=audioInstances.get(filename);if(a)a.volume=uiVolume(volume);}
cef.on("playSound",playSound);cef.on("stopSound",stopSound);cef.on("setVolume",setVolume);cef.on("stopAllSounds",stopAllSounds);
