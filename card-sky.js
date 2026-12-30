// Local wall-clock schedule; no polling or background work while hidden.
(()=>{
  let timer=null;
  function stop(){
    if(timer!==null) clearTimeout(timer);
    timer=null;
  }
  function refresh(){
    stop();
    if(document.hidden) return;
    const now=new Date();
    const hour=now.getHours();
    document.documentElement.dataset.cardSky=hour>=6&&hour<18?"day":"evening";
    const next=new Date(now);
    if(hour<6) next.setHours(6,0,0,0);
    else if(hour<18) next.setHours(18,0,0,0);
    else {next.setDate(next.getDate()+1);next.setHours(6,0,0,0);}
    timer=setTimeout(refresh,Math.max(1,next-now));
  }
  document.addEventListener("visibilitychange",refresh);
  window.addEventListener("focus",refresh);
  window.addEventListener("pageshow",refresh);
  window.addEventListener("pagehide",stop);
  refresh();
})();
