/* English Adventure 3.0 — storage: fully separated child profiles, local-first with Google Sheets sync */
(function(){
var KEY='ea3.child.',SHARED='ea3.shared',VER=3;
var CHILDREN={
  alon:{id:'alon',name:'Alon',nameHe:'אלון',grade:'כיתה ד׳',color:'#2563eb',hebrewSupport:'high',typing:false,reader:false,startR:950},
  eitan:{id:'eitan',name:'Eitan',nameHe:'איתן',grade:'כיתה ב׳',color:'#0d9488',hebrewSupport:'high',typing:false,reader:false,startR:900}
};
function today(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function fresh(id){
  var b=CHILDREN[id],r=b.startR;
  return {v:VER,id:id,name:b.name,nameHe:b.nameHe,grade:b.grade,color:b.color,hebrewSupport:b.hebrewSupport,typing:b.typing,reader:b.reader,
    dailyTasks:EA.TRACKS[id].tasks,newPerDay:EA.TRACKS[id].newPerDay,
    xp:0,stars:0,streak:0,lastDay:'',missionDays:{},missions:0,
    skills:{listening:r,reading:r,speaking:r,writing:r,vocab:r},
    words:{},log:[],days:{},badges:{},stories:{},dialogs:{},counters:{speaks:0},
    createdAt:Date.now(),updatedAt:Date.now()};
}
var Store={children:{},shared:null,gas:!!(window.google&&google.script&&google.script.run),media:{},listeners:[],syncState:'local'};
Store.ids=['alon','eitan'];
Store.today=today;
Store.load=function(){
  Store.ids.forEach(function(id){
    var s=null;try{s=JSON.parse(localStorage.getItem(KEY+id)||'null');}catch(e){}
    if(!s||s.v!==VER)s=fresh(id);
    /* both children are absolute beginners: existing profiles start as pre-readers until reading is shown */
    if(s.reader===undefined){s.reader=false;s.typing=false;s.hebrewSupport='high';}
    Store.children[id]=s;
  });
  try{Store.shared=JSON.parse(localStorage.getItem(SHARED)||'null');}catch(e){}
  if(!Store.shared)Store.shared={sound:EA.Voice.settings,rm:false,big:false};
  Object.assign(EA.Voice.settings,Store.shared.sound||{});Store.shared.sound=EA.Voice.settings;
};
var timers={};
Store.save=function(id){
  var s=Store.children[id];if(!s)return;s.updatedAt=Date.now();
  if(s.log.length>1500)s.log=s.log.slice(-1500);
  try{localStorage.setItem(KEY+id,JSON.stringify(s));}catch(e){}
  if(Store.gas){clearTimeout(timers[id]);timers[id]=setTimeout(function(){Store.push(id);},3500);}
};
Store.saveShared=function(){try{localStorage.setItem(SHARED,JSON.stringify(Store.shared));}catch(e){}};
Store.queue=[];
Store.event=function(ev){Store.queue.push(ev);if(Store.gas){clearTimeout(timers._ev);timers._ev=setTimeout(Store.flushEvents,4000);}};
Store.flushEvents=function(){
  if(!Store.gas||!Store.queue.length)return;var batch=Store.queue.splice(0,200);
  google.script.run.withFailureHandler(function(){Store.queue=batch.concat(Store.queue);}).apiLogEvents(JSON.stringify(batch));
};
Store.push=function(id){
  if(!Store.gas)return;var s=Store.children[id];Store.syncState='syncing';
  google.script.run.withSuccessHandler(function(r){Store.syncState=r&&r.ok?'synced':'error';})
    .withFailureHandler(function(){Store.syncState='error';}).apiSaveChildState(id,JSON.stringify(s),s.updatedAt);
};
/* Pull remote snapshots; newest wins per child */
Store.pull=function(done){
  if(!Store.gas){done&&done();return;}
  var finished=false;var t=setTimeout(function(){if(!finished){finished=true;done&&done();}},6000);
  google.script.run.withSuccessHandler(function(res){
    if(res&&res.ok){
      Store.ids.forEach(function(id){var r=res.children&&res.children[id];if(!r||!r.json)return;try{var remote=JSON.parse(r.json);if(remote.v===VER&&remote.updatedAt>(Store.children[id].updatedAt||0)){Store.children[id]=remote;localStorage.setItem(KEY+id,r.json);}else if((Store.children[id].updatedAt||0)>(remote.updatedAt||0))Store.push(id);}catch(e){}});
      Store.syncState='synced';
    }
    if(!finished){finished=true;clearTimeout(t);done&&done();}
  }).withFailureHandler(function(){Store.syncState='error';if(!finished){finished=true;clearTimeout(t);done&&done();}}).apiLoadAll();
  google.script.run.withSuccessHandler(function(r){if(r&&r.ok&&r.mediaUrls){Object.keys(r.mediaUrls).forEach(function(k){var u=r.mediaUrls[k];Store.media[k]=u.thumbnailUrl||u;});Store.emit();}}).withFailureHandler(function(){}).apiGetMediaDriveUrls();
};
Store.on=function(f){Store.listeners.push(f);};
Store.emit=function(){Store.listeners.forEach(function(f){try{f();}catch(e){}});};
Store.child=function(id){return Store.children[id];};
Store.reset=function(id){Store.children[id]=fresh(id);Store.save(id);};
Store.deleteChild=function(id){
  Store.children[id]=fresh(id);try{localStorage.removeItem(KEY+id);}catch(e){}
  Store.queue=Store.queue.filter(function(e){return e.user_id!==id;});
  if(Store.gas)google.script.run.apiDeleteChildData(id);
  Store.save(id);
};
Store.exportChild=function(id){return JSON.stringify(Store.children[id],null,2);};
EA.Store=Store;EA.CHILDREN=CHILDREN;
})();
