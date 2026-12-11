/* English Adventure 3.0 — boot */
(function(){
var S=EA.Store,UI=EA.UI;
function boot(){
  S.load();
  document.body.classList.toggle('rm',!!S.shared.rm||window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.body.classList.toggle('big',!!S.shared.big);
  var start=function(){var last=sessionStorage.getItem('ea3.cur');if(last&&S.child(last)){UI.child=last;UI.go('home');}else UI.go('picker');};
  if(S.gas){UI.clear().appendChild(UI.h('div',{class:'pick'},UI.h('div',{html:EA.navi('think')}),UI.h('p',{class:'mute'},'טוען את ההרפתקה...')));S.pull(start);}else start();
  S.on(function(){if(UI.cur&&UI.cur!=='session'&&UI.cur!=='game'&&UI.cur!=='parent')UI.refresh();});
  var _go=UI.go;UI.go=function(n,p){if(UI.child)sessionStorage.setItem('ea3.cur',UI.child);else sessionStorage.removeItem('ea3.cur');_go(n,p);};
  document.addEventListener('visibilitychange',function(){if(document.hidden){S.ids.forEach(function(id){if(S.gas)S.push(id);});S.flushEvents();}});
  document.addEventListener('pointerdown',function once(){EA.sfx('tap');document.removeEventListener('pointerdown',once);},{once:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
