/* English Adventure 3.0 — parent area: explainable progress, settings, privacy & data control */
(function(){
var UI=EA.UI,h=UI.h,ic=UI.ic,E=EA.Engine,S=EA.Store;
var Parent={};
Parent.gate=function(){EA.sfx("open");Parent.open(UI.child||"alon");};
Parent.open=function(id,tab){UI.go('parent',{id:id,tab:tab||'overview'});};
function fmtD(t){return t?new Date(t).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'}):'—';}
UI.screens.parent=function(r,p){
  document.body.classList.add('pmode');var s=S.child(p.id),tab=p.tab;
  var wrap=h('div',{class:'pbody'});r.appendChild(wrap);
  wrap.appendChild(h('div',{class:'ptop'},h('div',{class:'wrap row wrapf between',style:'padding-bottom:10px'},
    h('div',{class:'row'},h('button',{class:'btn sm',style:'background:#e2e8f0;color:#0f172a',onclick:function(){document.body.classList.remove('pmode');UI.child?UI.go('home'):UI.go('picker');}},ic('back'),'יציאה'),h('b',{},'לוח הורים · English Adventure 3.0')),
    h('div',{class:'row'},h('span',{class:'small mute'},'צפייה בילד אחד בכל פעם — בלי השוואות:'),S.ids.map(function(id){return h('button',{class:'btn sm',style:id===p.id?'background:#0f172a;color:#fff':'background:#e2e8f0;color:#0f172a',onclick:function(){Parent.open(id,tab);}},EA.CHILDREN[id].nameHe);})))));
  var body=h('div',{class:'wrap',style:'padding-bottom:40px'});wrap.appendChild(body);
  var tabs=[['overview','סקירה ותובנות'],['words','מילים וראיות'],['log','יומן תשובות'],['settings','התאמה אישית'],['privacy','פרטיות ונתונים'],['install','התקנה ב-Google Sheets']];
  body.appendChild(h('div',{class:'ptabs mb'},tabs.map(function(t){return h('button',{class:tab===t[0]?'on':'',onclick:function(){Parent.open(p.id,t[0]);}},t[1]);})));
  ({overview:overview,words:words,log:log,settings:settings,privacy:privacy,install:install})[tab](body,s);
};
function overview(b,s){
  var st=E.stats(s),days=[],now=new Date();
  for(var i=13;i>=0;i--){var d=new Date(now.getTime()-i*E.DAY),k=S.today(d),x=s.days[k]||{n:0,ok:0,ms:0};days.push({k:k,n:x.n,acc:x.n?Math.round(x.ok/x.n*100):0,min:Math.round(x.ms/60000)});}
  var week=days.slice(7).reduce(function(a,d){return a+d.min;},0);
  b.appendChild(h('div',{class:'grid g4'},[['מילים שנחשפו',st.introduced,'מתוך '+EA.VOCAB.length],['שולף לבד',st.recalls,'הוכחת שליפה עצמאית'],['שליטה מלאה',st.mastered,'כולל חזרה אחרי 7+ ימים'],['דקות השבוע',week,s.streak+' ימים ברצף']].map(function(k){return h('div',{class:'kpi'},h('span',{class:'small mute'},k[0]),h('b',{},k[1]),h('span',{class:'tiny dim'},k[2]));})));
  /* funnel */
  var tot=Math.max(1,st.introduced);
  b.appendChild(h('div',{class:'grid g2 st mt'},
    h('div',{class:'card'},h('h3',{},'משפך השליטה'),h('p',{class:'small mute mb'},'הצלחה במשחק אינה שליטה. מילה מתקדמת רק עם ראיות: זיהוי ×2 ← שליפה עצמאית ← שימוש בהקשר חדש ← חזרה מאוחרת.'),
      h('div',{class:'funnel'},E.STAGES.slice(1).map(function(x,i){var n=st.stages.slice(i+1).reduce(function(a,c){return a+c;},0);return h('div',{class:'fr'},h('span',{},x.he),h('div',{class:'fb2'},h('i',{style:'width:'+Math.round(n/tot*100)+'%;background:'+x.c})),h('b',{class:'num'},n));})),
      h('p',{class:'small mt'},st.review?st.review+' מילים סומנו "לרענון" אחרי טעות — הן יחזרו אוטומטית.':'אין מילים שמחכות לרענון.')),
    h('div',{class:'card'},h('h3',{},'מיומנויות (דירוג מבוסס ראיות)'),h('p',{class:'small mute mb'},'כל מיומנות מדורגת בנפרד מתוך סוגי פעילות שונים; הקושי מותאם כך שהצלחה צפויה תהיה כ-75%.'),
      [['listening','הקשבה'],['reading','קריאה'],['speaking','דיבור'],['writing','כתיבה'],['vocab','אוצר מילים']].map(function(k){var v=s.skills[k[0]],n=(s.skillN||{})[k[0]]||0;return h('div',{class:'funnel'},h('div',{class:'fr'},h('span',{},k[1]+' · '+E.band(v)),h('div',{class:'fb2'},h('i',{style:'width:'+Math.max(4,Math.min(100,(v-700)/8))+'%;background:#2563eb'})),h('b',{class:'num',title:n+' תצפיות'},v)));}),
      h('p',{class:'tiny dim mt'},'רמת התייחסות משוערת: '+E.band(E.level(s))+'. לא ציון — אומדן לכיוון הקושי.'))));
  /* chart */
  var W=640,H=150,bw=W/14;var maxN=Math.max(10,Math.max.apply(null,days.map(function(d){return d.n;})));
  var svg='<svg viewBox="0 0 '+W+' '+(H+26)+'" style="width:100%;height:auto">'+days.map(function(d,i){var bh=d.n/maxN*H;return '<rect x="'+(i*bw+6)+'" y="'+(H-bh)+'" width="'+(bw-12)+'" height="'+bh+'" rx="5" fill="#2563eb" opacity=".85"><title>'+d.k+': '+d.n+' פעילויות, '+d.acc+'% דיוק, '+d.min+' דק׳</title></rect><text x="'+(i*bw+bw/2)+'" y="'+(H+18)+'" text-anchor="middle" font-size="11" fill="#64748b">'+d.k.slice(8)+'</text>';}).join('')+
    '<polyline fill="none" stroke="#16a34a" stroke-width="2.5" points="'+days.map(function(d,i){return (i*bw+bw/2)+','+(H-d.acc/100*H);}).join(' ')+'"/></svg>';
  b.appendChild(h('div',{class:'card mt'},h('div',{class:'row between'},h('h3',{},'14 הימים האחרונים'),h('span',{class:'small mute'},'עמודות: פעילויות · קו ירוק: דיוק')),h('div',{html:svg})));
  /* insights */
  var tips=[],weak=Object.keys(s.words).filter(function(id){return EA.WORD[id]&&s.words[id].e>=2;}).sort(function(a,c){return s.words[c].e-s.words[a].e;}).slice(0,8);
  var sk=s.skills;var lo=Object.keys(sk).sort(function(a,c){return sk[a]-sk[c];})[0];var he={listening:'הקשבה',reading:'קריאה',speaking:'דיבור',writing:'כתיבה',vocab:'אוצר מילים'};
  if(st.due)tips.push(st.due+' מילים מחכות לחזרה מרווחת — משימת היום תכלול אותן אוטומטית.');
  if(st.stages[2]>st.recalls)tips.push('יש מילים שהילד מזהה אך עוד לא שולף לבד. שליפה (כתיבה/דיבור מהזיכרון) היא המפתח לזיכרון לטווח ארוך.');
  tips.push('המיומנות החלשה יחסית: '+he[lo]+'. המנוע ייתן לה יותר תרגול בקושי מותאם.');
  if(!E.canSpeak(s))tips.push('זיהוי דיבור אינו זמין בדפדפן/מכשיר הזה — התרגול נעשה דרך הקלדה ואותיות. בכרום עם מיקרופון אפשר לתרגל דיבור.');
  if(s.streak>=3)tips.push('רצף של '+s.streak+' ימים — עקביות קצרה ויומית עדיפה על תרגול ארוך ונדיר.');
  b.appendChild(h('div',{class:'grid g2 st mt'},h('div',{class:'card'},h('h3',{},'תובנות והמלצות'),h('ul',{style:'padding-inline-start:18px;margin-top:8px',class:'col small'},tips.map(function(t){return h('li',{},t);}))),
    h('div',{class:'card'},h('h3',{},'מילים שדורשות תשומת לב'),weak.length?h('div',{class:'col mt small'},weak.map(function(id){var w=EA.WORD[id],x=s.words[id];return h('div',{class:'row between'},h('span',{},h('b',{class:'en'},w.en),' · '+w.he),h('span',{class:'mute'},x.e+' טעויות · '+E.STAGES[x.st].he));})):h('p',{class:'small mute mt'},'אין מילים עם טעויות חוזרות.'))));
}
function words(b,s){
  var q=h('input',{placeholder:'חיפוש מילה באנגלית או בעברית',style:'width:100%;max-width:340px'}),list=h('div',{class:'card mt',style:'padding:0;overflow:auto'});
  b.appendChild(h('div',{class:'row between wrapf'},q,h('span',{class:'small mute'},'לחיצה על שורה מציגה את הראיות המלאות')));b.appendChild(list);
  function draw(){var f=q.value.trim().toLowerCase();var rows=EA.VOCAB.filter(function(w){return s.words[w.id]&&s.words[w.id].st>0&&(!f||w.en.toLowerCase().indexOf(f)>=0||w.he.indexOf(f)>=0);}).sort(function(a,c){return s.words[c.id].last-s.words[a.id].last;});
    list.innerHTML='';if(!rows.length){list.appendChild(h('p',{class:'mute',style:'padding:16px'},'אין עדיין מילים פעילות.'));return;}
    var t=h('table',{class:'t'},h('tr',{},['מילה','שלב','ראיות','ניסיונות','טעויות','חזרה הבאה'].map(function(x){return h('th',{},x);})));
    rows.forEach(function(w){var x=s.words[w.id];var tr=h('tr',{style:'cursor:pointer'},h('td',{},h('b',{class:'en'},w.en),' · '+w.he),h('td',{},UI.stageChip(x.st,x.review)),h('td',{},UI.evBar(x)),h('td',{class:'num'},x.a),h('td',{class:'num'},x.e),h('td',{class:'num'},fmtD(x.due)));
      var open=false,det;tr.onclick=function(){if(open){det.remove();open=false;return;}open=true;det=h('tr',{},h('td',{colspan:6,style:'background:#f8fafc'},h('div',{class:'col small',style:'gap:3px'},E.explain(s,w.id).map(function(l){return h('div',{},l);}),h('div',{class:'row mt'},h('button',{class:'btn sm',style:'background:#e2e8f0;color:#0f172a',onclick:function(e){e.stopPropagation();if(confirm('לאפס את ההתקדמות של "'+w.en+'"?')){delete s.words[w.id];S.save(s.id);draw();}}},ic('refresh'),'איפוס מילה')))));tr.after(det);};t.appendChild(tr);});
    list.appendChild(t);}
  q.oninput=draw;draw();
}
function log(b,s){
  var rows=s.log.slice(-80).reverse();
  b.appendChild(h('p',{class:'small mute mb'},'80 התשובות האחרונות. כל תשובה נשמרת עם סוג הראיה, רמזים וזמן תגובה — ומשנה את תזמון החזרה.'));
  var t=h('table',{class:'t'},h('tr',{},['זמן','מילה','פעילות','תוצאה','רמזים','שלב','תשובה'].map(function(x){return h('th',{},x);})));
  rows.forEach(function(ev){var w=EA.WORD[ev.w]||{en:ev.w,he:''},a=E.ACT[ev.act]||{he:ev.act};t.appendChild(h('tr',{},h('td',{class:'num small'},new Date(ev.t).toLocaleString('he-IL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})),h('td',{},h('b',{class:'en'},w.en)),h('td',{class:'small'},a.he),h('td',{},ev.ok?h('span',{style:'color:#15803d;font-weight:700'},'נכון'):h('span',{style:'color:#b45309;font-weight:700'},'לחיזוק')),h('td',{class:'num'},ev.h||0),h('td',{class:'small'},E.STAGES[ev.st0].he+' ← '+E.STAGES[ev.st1].he),h('td',{class:'en small'},ev.ans||'')));});
  b.appendChild(h('div',{class:'card',style:'padding:0;overflow:auto'},rows.length?t:h('p',{class:'mute',style:'padding:16px'},'אין עדיין תשובות.')));
}
function settings(b,s){
  function row(label,ctrl,help){return h('div',{class:'col',style:'gap:4px;padding:12px 0;border-bottom:1px solid #f1f5f9'},h('div',{class:'row between wrapf'},h('b',{},label),ctrl),help?h('span',{class:'small mute'},help):null);}
  function sel(val,opts,on){var e=h('select',{},opts.map(function(o){var op=h('option',{value:o[0]},o[1]);if(String(o[0])===String(val))op.selected=true;return op;}));e.onchange=function(){on(e.value);S.save(s.id);UI.toast('נשמר');};return e;}
  b.appendChild(h('div',{class:'card',style:'max-width:760px'},h('h3',{},'התאמה אישית עבור '+s.nameHe),h('p',{class:'small mute'},'ההגדרות חלות רק על '+s.nameHe+'. לכל ילד מסלול משלו.'),
    row('תמיכה בעברית',sel(s.hebrewSupport,[['high','גבוהה — הוראות ותרגומים תמיד'],['medium','מאוזנת'],['low','מינימלית — אנגלית בעיקר']],function(v){s.hebrewSupport=v;}),'משפיע על הוראות, תרגומי משפטים וכפתורי ההקראה בעברית.'),
    row('אורך משימה יומית',sel(s.dailyTasks,[[7,'7 שלבים (~6 דק׳)'],[9,'9 שלבים (~8 דק׳)'],[12,'12 שלבים (~10 דק׳)'],[15,'15 שלבים (~13 דק׳)']],function(v){s.dailyTasks=+v;})),
    row('מילים חדשות ביום',sel(s.newPerDay,[[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[8,'8']],function(v){s.newPerDay=+v;}),'המנוע מקטין אוטומטית מילים חדשות כשיש הרבה חזרות.'),
    row('קורא מילים באנגלית?',sel(s.reader?1:0,[[0,'עוד לא — הכול בשמיעה ותמונות'],[1,'כן — כולל תרגילי קריאה']],function(v){s.reader=v==='1';delete s._track;})),
    row('שליפה בכתיבה חופשית',sel(s.typing?1:0,[[1,'כן — כולל הקלדה'],[0,'לא — בניית מילה מאותיות בלבד']],function(v){s.typing=v==='1';delete s._track;})),
    row('תרגול דיבור (מיקרופון)',sel(s.mic===false?0:1,[[1,'פעיל'],[0,'כבוי']],function(v){s.mic=v==='1';}),'זיהוי הדיבור מבוצע על ידי הדפדפן. בכרום — באמצעות שירות של Google.')));
}
function privacy(b,s){
  b.appendChild(h('div',{class:'grid g2 st'},
    h('div',{class:'card'},h('h3',{},'מה נשמר ואיפה'),h('ul',{class:'col small',style:'padding-inline-start:18px;margin-top:8px'},
      h('li',{},'שם פרטי, כיתה והגדרות לימוד בלבד. אין דוא״ל, תמונה, מיקום או מזהה מכשיר.'),
      h('li',{},'לכל מילה: שלב, ראיות (תאריכים), ניסיונות וטעויות. יומן של עד 1,500 תשובות אחרונות.'),
      h('li',{},'הנתונים נשמרים במכשיר (localStorage) ובגיליון Google Sheets של המשפחה בלבד — אם הותקן.'),
      h('li',{},'אין פרסומות, אין צד שלישי, אין צ׳אט פתוח ואין תוכן AI לא מבוקר — כל התוכן סגור ומוגדר מראש.'),
      h('li',{},'הקראה: קול המערכת של המכשיר. זיהוי דיבור: שירות הדפדפן (בכרום — Google); ניתן לכבות בהגדרות.'),
      h('li',{},'אין השוואה, דירוג או תחרות בין האחים — כל פרופיל מבודד.'))),
    h('div',{class:'card col'},h('h3',{},'שליטה בנתונים של '+s.nameHe),
      h('button',{class:'btn',style:'background:#0f172a;color:#fff',onclick:function(){var a=h('a',{href:URL.createObjectURL(new Blob([S.exportChild(s.id)],{type:'application/json'})),download:'english-adventure-'+s.id+'-'+S.today()+'.json'});document.body.appendChild(a);a.click();a.remove();}},ic('download'),'ייצוא כל הנתונים (JSON)'),
      h('button',{class:'btn danger',onclick:function(){var t=prompt('מחיקה מלאה ובלתי הפיכה של כל הנתונים של '+s.nameHe+' (גם בגיליון). להקליד את השם "'+s.nameHe+'" לאישור:');if(t===s.nameHe){S.deleteChild(s.id);UI.toast('הנתונים של '+s.nameHe+' נמחקו');Parent.open(s.id,'privacy');}else if(t!=null)UI.toast('המחיקה בוטלה');}},ic('trash'),'מחיקת כל הנתונים של '+s.nameHe),
      h('hr',{style:'border:0;border-top:1px solid #e2e8f0;margin:6px 0'}),
      h('p',{class:'tiny dim'},'גרסה '+(window.EA_BUILD||'')),h('p',{class:'tiny dim'},'סנכרון: '+(S.gas?({synced:'מסונכרן ל-Google Sheets',syncing:'מסנכרן...',error:'שגיאת סנכרון — הנתונים שמורים במכשיר',local:'מקומי'}[S.syncState]||S.syncState):'מצב מקומי (ללא Google Sheets)')))));
}
function install(b){
  b.appendChild(h('div',{class:'card',style:'max-width:860px'},h('h3',{},'התקנה ב-Google Sheets (Apps Script)'),
    h('ol',{class:'col small',style:'padding-inline-start:20px;margin-top:10px'},
      h('li',{},'פתחו Google Sheet חדש ← Extensions ← Apps Script.'),
      h('li',{},'הדביקו את Code.gs, צרו קובץ Script בשם Media והדביקו את Media.gs, וצרו קובץ HTML בשם Index והדביקו את Index.html.'),
      h('li',{},'הריצו פעם אחת את setupDatabaseAndMedia() ואשרו הרשאות. נוצרים הגיליונות ותיקיית ENGLISH_ADVENTURE_MEDIA בדרייב.'),
      h('li',{},'Deploy ← New deployment ← Web app (Execute as: Me, Access: Only myself / משפחה). פתחו את הקישור במחשב או בטאבלט.'),
      h('li',{},'אופציונלי: העלו לתיקיות המדיה avatar_alon / avatar_eitan / world_map — הן יופיעו אוטומטית.')),
    h('p',{class:'small mute mt'},'בכל מכשיר הנתונים נשמרים מקומית ומסתנכרנים לגיליון; הגרסה העדכנית ביותר של כל ילד גוברת.')));
}
EA.Parent=Parent;
})();
