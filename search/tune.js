// تسجيل رباب: Emilio Villalba — Cantiga de Santa María (CC BY 3.0، Wikimedia Commons)
const tune=new Audio("rabab.mp3");tune.preload="none";tune.loop=true;tune.volume=.7;
function playTune(){tune.currentTime=0;tune.play().catch(()=>{$("mute").hidden=true});return true}
function stopTune(){tune.pause()}
