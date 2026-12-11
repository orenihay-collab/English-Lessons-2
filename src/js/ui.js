/* English Adventure 3.0 — UI core + child screens */
(function(){
var S=EA.Store,E=EA.Engine,V=EA.Voice;
function h(tag,a){
  var el=document.createElement(tag);a=a||{};
  Object.keys(a).forEach(function(k){var v=a[k];if(v==null||v===false)return;
    if(k==='class')el.className=v;else if(k==='html')el.innerHTML=v;else if(k==='text')el.textContent=v;else if(k==='style')el.setAttribute('style',v);
    else if(k.slice(0,2)==='on')el.addEventListener(k.slice(2),v);else el.setAttribute(k,v===true?'':v);});
  for(var i=2;i<arguments.length;i++)add(el,arguments[i]);return el;
}
function add(el,c){if(c==null||c===false)return;if(Array.isArray(c)){c.forEach(function(x){add(el,x);});return;}el.appendChild(c.nodeType?c:document.createTextNode(String(c)));}
var P={home:'M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z',map:'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',game:'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4A2 2 0 0 1 9.8 16h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.4A4 4 0 0 0 17.3 5z',book:'M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z',chat:'M7.9 20A9 9 0 1 0 4 16.1L2 22z',star:'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',flame:'M12 3q1 4 4 6.5t3 5.5a7 7 0 0 1-14 0 5 5 0 0 1 1-3 3 3 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4',vol:'M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14',snail:'M2 13a6 6 0 1 0 12 0 4 4 0 1 0-8 0 2 2 0 0 0 4 0M10 13a8 8 0 0 1 0 0M2 21h12c4.4 0 8-3.6 8-8V7a2 2 0 1 0-4 0v6',mic:'M12 19v3M19 10v2a7 7 0 0 1-14 0v-2M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z',check:'M20 6 9 17l-5-5',x:'M18 6 6 18M6 6l12 12',back:'M5 12h14M12 5l7 7-7 7',lock:'M5 11h14v10H5zM7 11V7a5 5 0 0 1 10 0v4',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V4a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 19.4 9H20a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-.5 2z',user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',shield:'M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z',download:'M12 15V3M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5',trash:'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',spark:'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 3v4M21 5h-4',trophy:'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3',cal:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',refresh:'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5',play:'M6 4l14 8-14 8z',help:'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',key:'M15.5 7.5 19 4M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3M7.5 21a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z',words:'M4 7V4h16v3M9 20h6M12 4v16'};
function ic(n,cls){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','ico '+(cls||''));s.innerHTML='<path d="'+(P[n]||'')+'"/>';return s;}
var UI={h:h,ic:ic,cur:null,child:null,params:null};
UI.root=function(){return document.getElementById('app');};
UI.clear=function(){var r=UI.root();r.innerHTML='';return r;};
UI.screens={};
UI.go=function(name,params){V.stop();if(UI.leave){var l=UI.leave;UI.leave=null;try{l();}catch(e){}}UI.cur=name;UI.params=params||{};var r=UI.clear();window.scrollTo(0,0);UI.screens[name](r,UI.params);};
UI.refresh=function(){if(UI.cur&&UI.cur!=='session')UI.go(UI.cur,UI.params);};
UI.kid=function(){return S.child(UI.child);};
/* Hebrew for display: Eitan (young reader) gets nikud when available, Alon plain Hebrew (PRD §28.3) */
UI.he=function(w){if(!w)return '';return (UI.child==='eitan'&&w.heN)?w.heN:w.he;};
UI.toast=function(msg,ms){var t=h('div',{class:'toast'},msg);document.body.appendChild(t);setTimeout(function(){t.remove();},ms||2600);};
UI.confetti=function(n){if(document.body.classList.contains('rm'))return;var fx=h('div',{class:'fx'});var cols=['#38bdf8','#fbbf24','#34d399','#f472b6','#a78bfa','#fb923c'];for(var i=0;i<(n||26);i++){var a=Math.random()*Math.PI*2,d=120+Math.random()*260;fx.appendChild(h('i',{style:'background:'+cols[i%6]+';--x:'+Math.cos(a)*d+'px;--y:'+(Math.sin(a)*d-80)+'px;--r:'+(Math.random()*720)+'deg;animation-delay:'+Math.random()*.1+'s'}));}document.body.appendChild(fx);setTimeout(function(){fx.remove();},1300);};
UI.float=function(t){var f=h('div',{class:'float'},t);document.body.appendChild(f);setTimeout(function(){f.remove();},1100);};
UI.modal=function(build){var ov=h('div',{class:'ov',onclick:function(e){if(e.target===ov)close();}});var m=h('div',{class:'modal'});ov.appendChild(m);function close(){ov.remove();}build(m,close);document.body.appendChild(ov);return close;};
/* bilingual voice buttons */
UI.spk=function(text,lang,label,o){return h('button',{class:'spk '+(lang==='en'?'en':''),title:lang==='en'?'השמע באנגלית':'השמע בעברית',onclick:function(e){e.stopPropagation();EA.sfx('tap');V.speak(text,lang,o);}},ic('vol'),label||(lang==='en'?'English':'עברית'));};
/* instructions: pre-readers get a big picture cue (👂 = listen, 👆 = tap, 🗣️ = say) and the Hebrew is spoken for them */
UI.instr=function(he,en,extra,cue){
  var s=UI.kid(),showHe=!s||s.hebrewSupport!=='low',pre=E.pre(s);
  var t=h('div',{class:'t'},cue&&pre?h('span',{class:'cue',onclick:function(){if(V.hasHe())V.speak(he,'he');}},cue):null,showHe?h('span',{class:'ht'},he):'',en&&!pre?h('span',{class:'en'},en):null);
  return h('div',{class:'instr'},t,showHe&&V.hasHe()?UI.spk(he,'he'):null,en&&!pre?UI.spk(en,'en'):null,extra||null);
};
/* pre-readers hear the Hebrew instruction the first few times an activity appears, then the English item */
UI._led={};UI.lead=function(he,then){var k=UI.kid();if(k&&E.pre(k)&&V.hasHe()&&(UI._led[he]||0)<3){UI._led[he]=(UI._led[he]||0)+1;V.speak(he,'he',{onEnd:function(){setTimeout(then,250);}});}else then();};
/* celebration: stars burst out of an element */
UI.burst=function(el,n){if(!el||!el.getBoundingClientRect)return;var r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,em=['⭐','✨','🌟','💫','🎉'];n=n||14;
  for(var i=0;i<n;i++){var a=Math.PI*2*i/n+Math.random()*.4,d=70+Math.random()*90,p=h('span',{class:'spark',style:'left:'+cx+'px;top:'+cy+'px;--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d)+'px;--r:'+Math.round(Math.random()*360)+'deg'},em[i%em.length]);document.body.appendChild(p);(function(p){setTimeout(function(){p.remove();},900);})(p);}};
UI.avatar=function(id,cls){var c=EA.CHILDREN[id],m=S.media['avatar_'+id];return h('div',{class:'avatar '+(cls||''),style:'background:linear-gradient(135deg,'+c.color+',#1b1f4b)'},m?h('img',{src:m,alt:c.name,referrerpolicy:'no-referrer'}):c.nameHe[0]);};
UI.stageChip=function(st,review){var x=E.STAGES[st];if(review)return h('span',{class:'stchip',style:'background:#fef3c7;color:#92400e'},'לרענון');return h('span',{class:'stchip',style:'background:'+x.c+'22;color:'+x.c+';border:1px solid '+x.c+'55'},x.he);};
UI.evBar=function(w){var on=[w&&w.ev.rec>=2,w&&w.ev.firstRecall,w&&w.ev.use,w&&w.st>=5];var cs=['#6366f1','#a855f7','#14b8a6','#22c55e'];return h('span',{class:'ev',title:'זיהוי · שליפה · שימוש · חזרה מאוחרת'},on.map(function(o,i){return h('i',{class:o?'on':'',style:'--c:'+cs[i]});}));};

/* ---------- top bar & nav ---------- */
UI.top=function(){
  var s=UI.kid();
  return h('div',{class:'top'},h('div',{class:'in'},
    h('button',{class:'row',onclick:function(){UI.go('home');}},UI.avatar(s.id),h('div',{class:'col',style:'gap:0;text-align:start'},h('b',{},s.nameHe),h('span',{class:'tiny mute'},'יום '+E.dayNumber(s)+' מתוך 90'))),
    h('div',{class:'grow'}),
    h('span',{class:'stat',title:'ימים ברצף'},ic('flame'),h('span',{class:'num'},s.streak)),
    h('span',{class:'stat',title:'נקודות'},ic('star'),h('span',{class:'num'},s.xp)),
    h('button',{class:'btn ghost icon',title:'קול ונגישות',onclick:UI.soundPanel},ic('vol')),
    h('button',{class:'btn ghost icon',title:'החלפת שחקן',onclick:function(){UI.child=null;UI.go('picker');}},ic('user'))));
};
UI.nav=function(on){
  var items=[['home','בית','home'],['play','משחקים','game'],['read','סיפורים','book'],['talk','שיחות','chat'],['words','המילים שלי','words'],['journey','המסע','trophy']];
  return h('nav',{class:'bnav'},items.map(function(it){return h('button',{class:on===it[0]?'on':'',onclick:function(){EA.sfx('click');UI.go(it[0]);}},ic(it[2]),it[1]);}));
};
UI.page=function(r,on,build){var k=UI.kid();document.body.classList.toggle('pre',!!k&&E.pre(k));r.appendChild(UI.top());var w=h('div',{class:'wrap'});r.appendChild(w);build(w);r.appendChild(UI.nav(on));};

/* ---------- sound & accessibility ---------- */
UI.soundPanel=function(){
  var st=V.settings,sh=S.shared;
  UI.modal(function(m,close){
    var row=function(label,key,min,max){var val=h('span',{class:'num small'},Math.round(st[key]*100)+'%');return h('div',{class:'col',style:'gap:4px'},h('div',{class:'row between'},h('span',{},label),val),h('input',{type:'range',min:0,max:100,value:Math.round(st[key]*100),oninput:function(e){st[key]=e.target.value/100;val.textContent=e.target.value+'%';S.saveShared();}}));};
    var tog=function(label,get,set){var c=h('input',{type:'checkbox'});c.checked=get();c.onchange=function(){set(c.checked);S.saveShared();};return h('label',{class:'row between',style:'cursor:pointer'},h('span',{},label),c);};
    m.appendChild(h('div',{class:'col'},h('div',{class:'row between'},h('h2',{},'קול ונגישות'),h('button',{class:'btn ghost icon',onclick:close},ic('x'))),
      row('עוצמה ראשית','master'),row('קול הקריינות','voice'),row('אפקטים','sfx'),
      tog('הקראה איטית כברירת מחדל',function(){return st.slow;},function(v){st.slow=v;}),
      tog('הקראת הוראות בעברית'+(V.hasHe()?'':' (אין קול עברי במכשיר)'),function(){return st.heVoice;},function(v){st.heVoice=v;}),
      tog('השתקה מלאה',function(){return st.silent;},function(v){st.silent=v;}),
      tog('הפחתת תנועה',function(){return sh.rm;},function(v){sh.rm=v;document.body.classList.toggle('rm',v);}),
      tog('טקסט גדול',function(){return sh.big;},function(v){sh.big=v;document.body.classList.toggle('big',v);}),
      h('button',{class:'btn pri',onclick:function(){V.speak('Hello! I am Navi. Let us learn English together.','en');}},ic('play'),'בדיקת קול')));
  });
};

/* ---------- PICKER: names only, no comparison between siblings (PRD 3.0) ---------- */
UI.screens.picker=function(r){
  var box=h('div',{class:'pick'});r.appendChild(box);
  box.appendChild(h('div',{class:'col center',style:'align-items:center'},(S.media.navi?h('img',{src:S.media.navi,alt:'Navi',style:'width:132px;height:132px;border-radius:50%;object-fit:cover;box-shadow:0 8px 30px #0006'}):h('div',{html:EA.navi('cheer')})),h('span',{class:'brand en',style:'font-size:1.4rem'},'English Adventure'),h('h1',{},'מי יוצא היום להרפתקה?'),h('p',{class:'mute'},'לכל אחד יש עולם ומסלול משלו.')));
  box.appendChild(h('div',{class:'row wrapf center',style:'gap:22px'},S.ids.map(function(id){var c=EA.CHILDREN[id];return h('button',{class:'who',onclick:function(){EA.sfx('open');UI.child=id;var s=S.child(id);V.speak('Hi '+s.name+'! Welcome back.','en');UI.go('home');}},UI.avatar(id,'xl'),h('b',{style:'font-size:1.5rem'},c.nameHe),h('span',{class:'en mute'},c.name));})));
  box.appendChild(h('button',{class:'btn ghost',onclick:function(){EA.Parent.gate();}},ic('shield'),'אזור הורים'));
};

/* ---------- HOME ---------- */
/* Home for pre-readers: almost no text. Navi talks, one giant mission button, big picture tiles,
 * and a sticker strip of the words already met (tap = hear). Every Hebrew label is spoken when a Hebrew voice exists. */
function preHome(w,s){
  var st=E.stats(s),done=!!s.missionDays[S.today()],day=E.dayNumber(s),plan=E.plan(s);
  var en=done?'Great job, '+s.name+'!':'Hi '+s.name+'! Let\'s play!';
  var he=done?'כל הכבוד '+s.nameHe+'! אפשר להמשיך לשחק.':'שלום '+s.nameHe+'! בוא נשחק!';
  function talk(){navi.classList.remove('hop');void navi.offsetWidth;navi.classList.add('hop');V.speak(en,'en',{onEnd:function(){if(V.hasHe())setTimeout(function(){V.speak(he,'he');},250);}});}
  function hear(label,go){return function(){EA.sfx('click');if(V.hasHe()){V.speak(label,'he',{onEnd:go});setTimeout(go,1400);}else go();};}
  var navi=h('button',{class:'hnavi',title:'נאבי',onclick:talk},h('div',{html:EA.navi(done?'cheer':'idle')}));
  w.appendChild(h('div',{class:'hhead pop-in'},navi,h('div',{class:'hbubble',onclick:talk},h('b',{class:'en'},en),h('span',{},he),h('span',{class:'tap'},'🔊'))));
  if(EA.Placement&&EA.Placement.needed(s))
    w.appendChild(h('button',{class:'hbig place pop-in',onclick:hear('הרפתקת פתיחה',function(){UI.go('placement');})},h('span',{class:'hico'},'🧭'),h('span',{class:'hlbl'},'הרפתקת פתיחה'),h('span',{class:'hgo'},'▶')));
  var once=false,start=function(){if(once)return;once=true;EA.Session.start({plan:plan,title:done?'סבב בונוס':'משימת היום · יום '+day,mission:!done});};
  var dots=h('div',{class:'hdots'});for(var i=0;i<Math.min(plan.length,12);i++)dots.appendChild(h('i',{class:done?'on':''}));
  w.appendChild(h('button',{class:'hbig mission pop-in',style:'animation-delay:.08s',onclick:hear(done?'עוד סבב':'משימת היום',start)},
    h('span',{class:'hico play'},done?'🔁':'▶'),
    h('span',{class:'col',style:'gap:6px;align-items:flex-start'},h('span',{class:'hlbl'},done?'עוד סבב!':'משימת היום'),dots),
    h('span',{class:'hday'},h('b',{},day),h('small',{},'/90'))));
  var T=[['play','🎈','משחקים','#38bdf8'],['read','📖','סיפורים','#f59e0b'],['talk','💬','שיחות','#14b8a6'],['words','⭐','המילים שלי','#a855f7']];
  w.appendChild(h('div',{class:'htiles'},T.map(function(t,i){return h('button',{class:'htile pop-in',style:'--c:'+t[3]+';animation-delay:'+(.15+i*.07)+'s',onclick:hear(t[2],function(){UI.go(t[0]);})},h('span',{class:'hico'},t[1]),h('span',{class:'hlbl'},t[2]));})));
  /* sticker strip: words I have met */
  var met=Object.keys(s.words).filter(function(id){var x=s.words[id];return x.st>0&&EA.WORD[id]&&EA.hasArt(EA.WORD[id].art);}).sort(function(a,b){return s.words[b].last-s.words[a].last;});
  var strip=h('div',{class:'stickers'});
  met.slice(0,14).forEach(function(id,i){var wd=EA.WORD[id],x=s.words[id];strip.appendChild(h('button',{class:'sticker pop-in',title:wd.en,style:'animation-delay:'+(.3+i*.04)+'s',onclick:function(e){var b=e.currentTarget;b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig');V.speak(wd.en,'en');}},h('span',{html:EA.art(wd.art,'',wd.en)}),h('i',{class:'lvl',style:'background:'+E.STAGES[x.st].c})));});
  if(!met.length)strip.appendChild(h('div',{class:'stick-empty'},'⭐ ⭐ ⭐'));
  w.appendChild(h('div',{class:'hsec'},h('span',{class:'hico sm'},'🏅'),h('b',{},st.introduced),h('span',{class:'tiny mute'},' מילים')));
  w.appendChild(strip);
  /* world map stays — it is visual */
  setTimeout(talk,500);
}
UI.screens.home=function(r){
  var s=UI.kid();if(!s){UI.go('picker');return;}
  UI.page(r,'home',function(w){
    if(E.pre(s)){preHome(w,s);homeMap(w,s);return;}
    var st=E.stats(s),done=!!s.missionDays[S.today()],day=E.dayNumber(s);
    var greetEn=done?'Great job today, '+s.name+'! You can keep playing.':st.due?'Hi '+s.name+'! '+st.due+' words are ready to practice.':'Hi '+s.name+'! New words are waiting for you.';
    var greetHe=done?'כל הכבוד, '+s.nameHe+'! המשימה של היום הושלמה. אפשר להמשיך לשחק.':st.due?'שלום '+s.nameHe+'! '+st.due+' מילים מחכות לחזרה, ויש גם מילים חדשות.':'שלום '+s.nameHe+'! מילים חדשות מחכות לך במסע.';
    var plan=E.plan(s),m90=EA.MISSIONS90&&EA.MISSIONS90[(day-1)%EA.MISSIONS90.length];
    var mission=h('div',{class:'mission'},
      h('div',{class:'navi'},h('div',{html:EA.navi(done?'cheer':'idle')}),h('div',{class:'bubble'},h('p',{class:'en b',style:'text-align:left'},greetEn),s.hebrewSupport!=='low'?h('p',{class:'small'},greetHe):null,h('div',{class:'row mt',style:'gap:6px'},UI.spk(greetEn,'en'),s.hebrewSupport!=='low'&&V.hasHe()?UI.spk(greetHe,'he'):null))),
      h('div',{class:'row between wrapf mt2',style:'position:relative;z-index:1'},
        h('div',{},h('span',{class:'pill'},ic('cal'),'יום '+day+' מתוך 90'),h('h2',{class:'mt'},done?'המשימה הושלמה — עוד סבב בונוס?':(m90?'משימת היום: '+m90.he:'משימת היום')),m90&&!done?h('p',{class:'small',style:'opacity:.9'},'💡 '+m90.tip):null,h('p',{class:'small',style:'opacity:.85'},plan.length+' שלבים · '+plan.filter(function(p){return p.act==='discover';}).length+' מילים חדשות · כ-'+Math.max(5,Math.round(plan.length*.8))+' דקות')),
        h('button',{class:'btn warm big',onclick:function(){EA.Session.start({plan:plan,title:done?'סבב בונוס':'משימת היום · יום '+day,mission:!done});}},ic('play'),done?'עוד סבב':'יוצאים לדרך')));
    var side=h('div',{class:'card col'},h('h3',{},'המילים שלי — איפה אני עומד'),
      E.STAGES.slice(1).map(function(x,i){var n=st.stages[i+1];return h('div',{class:'row between small'},h('span',{class:'row',style:'gap:8px'},h('i',{style:'width:10px;height:10px;border-radius:3px;background:'+x.c}),x.kid),h('b',{class:'num'},n));}),
      st.review?h('div',{class:'pill',style:'background:rgba(245,158,11,.15);border-color:rgba(245,158,11,.4);color:#fde68a'},st.review+' מילים לרענון'):null,
      h('p',{class:'tiny dim'},'מילה בשליטה מלאה רק אחרי שזיהית, זכרת לבד, השתמשת במשפט חדש — וזכרת שוב אחרי שבוע.'));
    if(EA.Placement&&EA.Placement.needed(s))w.appendChild(h('button',{class:'tile mb',style:'flex-direction:row;align-items:center;gap:14px;width:100%;border:2px solid #fbbf24',onclick:function(){EA.sfx('open');UI.go('placement');}},h('div',{html:EA.navi('think')}),h('div',{class:'col grow',style:'text-align:right'},h('b',{style:'font-size:1.2rem'},'הרפתקת פתיחה — 3 דקות'),h('span',{class:'small mute'},'כמה אתגרים קצרים כדי שהמסע יתאים בדיוק לך. בלי ציונים.')),h('span',{class:'btn warm'},ic('play'),'מתחילים')));
    w.appendChild(h('div',{class:'hero'},mission,side));
    homeMap(w,s,true);
    QUICKTILES(w);
  });
};
function homeMap(w,s,full){
    w.appendChild(h('div',{class:'row between mt2 mb'},h('h2',{},full?'מפת העולמות':'🗺️'),full?h('span',{class:'small mute'},'בחרו אי לתרגול ממוקד'):null));
    var map=h('div',{class:'map'});
    map.innerHTML='<svg class="sea" viewBox="0 0 160 90" preserveAspectRatio="none"><defs><radialGradient id="sg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#1d6fa5"/><stop offset="1" stop-color="#0a2a4f"/></radialGradient></defs><rect width="160" height="90" fill="url(#sg)"/>'+
      [[32,27,22,14],[80,22,20,13],[128,29,21,14],[35,63,21,13],[83,65,22,14],[130,63,21,14]].map(function(v,i){return '<ellipse cx="'+v[0]+'" cy="'+(v[1]+3)+'" rx="'+(v[2]+3)+'" ry="'+(v[3]+3)+'" fill="#7dd3fc" opacity=".25"/><ellipse cx="'+v[0]+'" cy="'+v[1]+'" rx="'+v[2]+'" ry="'+v[3]+'" fill="#fde68a"/><ellipse cx="'+v[0]+'" cy="'+(v[1]-2)+'" rx="'+(v[2]-5)+'" ry="'+(v[3]-4)+'" fill="'+['#86efac','#4ade80','#fdba74','#93c5fd','#c4b5fd','#5eead4'][i]+'"/>';}).join('')+
      '<path d="M32 27 Q56 10 80 22 Q104 14 128 29 M35 63 Q58 80 83 65 Q106 78 130 63 M32 27 Q30 45 35 63 M128 29 Q134 46 130 63" stroke="#fff" stroke-width=".5" stroke-dasharray="1.5 1.5" fill="none" opacity=".55"/></svg>';
    if(S.media.world_map)map.style.background='url('+S.media.world_map+') center/cover';
    EA.WORLDS.forEach(function(wd){var pr=E.worldProgress(s,wd.id);
      map.appendChild(h('button',{class:'isle',style:'left:'+wd.x+'%;top:'+wd.y+'%',onclick:function(){EA.sfx('whoosh');UI.go('world',{id:wd.id});}},
        h('div',{class:'ring',style:'--p:'+pr.pct+';--c:'+wd.c},h('i',{style:'background:#fff'},h('span',{html:EA.art(wd.art,'',wd.en).replace('<svg','<svg style="width:32px;height:32px"')}))),
        h('div',{class:'lbl'},h('b',{class:'en'},wd.en),h('span',{},wd.he+' · '+pr.recall+'/'+pr.n))));});
    w.appendChild(map);
}
var QUICKTILES=function(w){
    var tiles=[['play','ארקייד משחקים','בלונים, קלפי זיכרון ורכבת מילים','game','#f59e0b'],['read','סיפורים','קריאה עם הקראה מלאה','book','#3b82f6'],['talk','שיחות אמיתיות','מזמינים, מכירים חברים, טסים','chat','#14b8a6'],['words','המילים שלי','כל מילה והשלב שלה','words','#a855f7']];
    w.appendChild(h('div',{class:'grid g4 mt2'},tiles.map(function(t){return h('button',{class:'tile',onclick:function(){EA.sfx('click');UI.go(t[0]);}},h('div',{class:'ti',style:'background:'+t[4]+'26;color:'+t[4]},ic(t[3])),h('b',{},t[1]),h('span',{class:'small mute'},t[2]));})));
};

/* ---------- WORLD ---------- */
UI.screens.world=function(r,p){
  var s=UI.kid(),wd=EA.WORLDS.find(function(x){return x.id===p.id;});
  UI.page(r,'home',function(w){
    var pr=E.worldProgress(s,wd.id),words=EA.VOCAB.filter(function(x){return x.world===wd.id;});
    var scene=S.media['world_'+wd.id];
    w.appendChild(h('div',{class:'card',style:'background:'+(scene?'linear-gradient(90deg,#101836ee 35%,#10183655),url('+scene+') center/cover':'linear-gradient(135deg,'+wd.c+'40,#101836)')},
      h('div',{class:'row wrapf',style:'gap:18px'},h('div',{html:EA.art(wd.art,'alive',wd.en).replace('<svg','<svg style="width:96px;height:96px"')}),
        h('div',{class:'grow'},h('span',{class:'en b',style:'color:'+wd.c},wd.en),h('h1',{},wd.he),h('p',{class:'mute'},wd.sub),h('p',{class:'small mt'},pr.recall+' מתוך '+pr.n+' מילים אני זוכר לבד · '+pr.master+' בשליטה מלאה')),
        h('div',{class:'col'},h('button',{class:'btn warm big',onclick:function(){EA.Session.start({plan:E.plan(s,{world:wd.id,size:8}),title:wd.he});}},ic('play'),'תרגול באי הזה'),UI.spk(wd.en+'. '+wd.sub,'he',wd.en)))));
    var grid=h('div',{class:'grid g4 mt2'});
    words.forEach(function(x){var ww=E.ws(s,x.id);
      grid.appendChild(h('button',{class:'tile',style:'align-items:center;text-align:center',onclick:function(){V.speak(x.en+'. '+x.ex,'en');}},
        EA.hasArt(x.art)?h('div',{html:EA.art(x.art,'',x.en).replace('<svg','<svg style="width:64px;height:64px"')}):h('div',{class:'ti',style:'background:'+wd.c+'26;color:'+wd.c+';font-weight:800'},x.en[0].toUpperCase()),
        h('b',{class:'en'},x.en),h('span',{class:'small mute'},ww&&ww.st?x.he:'· · ·'),UI.stageChip(ww?ww.st:0,ww&&ww.review)));});
    w.appendChild(grid);
  });
};

/* ---------- MY WORDS ---------- */
UI.screens.words=function(r,p){
  var s=UI.kid(),f=p.f==null?'all':p.f;
  UI.page(r,'words',function(w){
    var st=E.stats(s);
    if(E.pre(s)){wordAlbum(w,s,st);return;}
    w.appendChild(h('h1',{},'המילים שלי'));
    w.appendChild(h('p',{class:'mute mt'},'כל מילה עוברת 5 שלבים. הפסים הצבעוניים מראים מה כבר הוכחת: זיהוי · שליפה לבד · שימוש במשפט חדש · זכירה אחרי שבוע.'));
    var tabs=[['all','הכל'],['1','פגשתי'],['2','מזהה'],['3','זוכר לבד'],['4','משתמש'],['5','שליטה מלאה'],['r','לרענון']];
    w.appendChild(h('div',{class:'row wrapf mt'},tabs.map(function(t){var n=t[0]==='all'?st.introduced:t[0]==='r'?st.review:st.stages[+t[0]];return h('button',{class:'btn sm '+(f===t[0]?'pri':'ghost'),onclick:function(){UI.go('words',{f:t[0]});}},t[1]+' ('+n+')');})));
    var list=EA.VOCAB.filter(function(x){var ww=s.words[x.id];if(!ww||!ww.st)return false;if(f==='all')return true;if(f==='r')return ww.review;return ww.st===+f;});
    if(!list.length){w.appendChild(h('div',{class:'card mt2 center col',style:'align-items:center'},h('div',{html:EA.navi('think')}),h('p',{},'עוד אין כאן מילים. משימת היום תמלא את הרשימה!')));return;}
    var g=h('div',{class:'grid g3 mt2'});
    list.forEach(function(x){var ww=s.words[x.id];
      g.appendChild(h('div',{class:'tile',style:'flex-direction:row;align-items:center;gap:12px'},
        EA.hasArt(x.art)?h('div',{html:EA.art(x.art,'',x.en).replace('<svg','<svg style="width:54px;height:54px;flex:none"')}):null,
        h('div',{class:'grow'},h('b',{class:'en',style:'display:block;text-align:left'},x.en),h('span',{class:'small mute'},x.he),h('div',{class:'row mt',style:'gap:8px'},UI.stageChip(ww.st,ww.review),UI.evBar(ww))),
        h('div',{class:'col',style:'gap:6px'},UI.spk(x.en,'en','מילה'),UI.spk(x.ex,'en','משפט'))));});
    w.appendChild(g);
    if(st.review||st.due)w.appendChild(h('div',{class:'row center mt2'},h('button',{class:'btn warm',onclick:function(){var ids=Object.keys(s.words).filter(function(id){var x=s.words[id];return x.review||(x.st&&x.due<=Date.now());});EA.Session.start({plan:E.plan(s,{only:E.shuffle(ids).slice(0,10)}),title:'חזרה ממוקדת'});}},ic('refresh'),'תרגול המילים שמחכות לי')));
  });
};

/* sticker album: every word met is a big picture card; tap = hear it; stars = how well I know it */
function wordAlbum(w,s,st){
  var ids=Object.keys(s.words).filter(function(id){return s.words[id].st>0&&EA.WORD[id];}).sort(function(a,b){return s.words[b].st-s.words[a].st||s.words[b].last-s.words[a].last;});
  w.appendChild(h('div',{class:'hsec'},h('span',{class:'hico sm'},'⭐'),h('b',{},ids.length),h('span',{class:'tiny mute'},' מילים באלבום')));
  if(!ids.length){w.appendChild(h('div',{class:'card center col',style:'align-items:center'},h('div',{html:EA.navi('think')}),h('div',{style:'font-size:3rem'},'▶ ⭐')));return;}
  var g=h('div',{class:'album'});
  ids.forEach(function(id,i){var x=EA.WORD[id],ww=s.words[id];
    var c=h('button',{class:'acard pop-in',style:'animation-delay:'+Math.min(i*.03,.6)+'s',onclick:function(){c.classList.remove('wig');void c.offsetWidth;c.classList.add('wig');V.speak(x.en,'en');}},
      EA.hasArt(x.art)?h('span',{html:EA.art(x.art,'',x.en)}):h('b',{class:'en',style:'font-size:2rem'},x.en),
      h('b',{class:'en aw'},x.en),
      h('span',{class:'astars'},[1,2,3,4,5].map(function(k){return h('i',{class:k<=ww.st?'on':''},'★');})));
    g.appendChild(c);});
  w.appendChild(g);
  if(st.review||st.due)w.appendChild(h('div',{class:'row center mt2'},h('button',{class:'hbig mission',style:'max-width:480px',onclick:function(){var rid=Object.keys(s.words).filter(function(id){var x=s.words[id];return x.review||(x.st&&x.due<=Date.now());});EA.Session.start({plan:E.plan(s,{only:rid,size:12}),title:'חזרה'});}},h('span',{class:'hico play'},'🔁'),h('span',{class:'hlbl'},'חוזרים על מילים'))));
}
/* ---------- JOURNEY: own progress only ---------- */
UI.screens.journey=function(r){
  var s=UI.kid();
  UI.page(r,'journey',function(w){
    var st=E.stats(s),day=E.dayNumber(s);
    w.appendChild(h('h1',{},'המסע שלי — 90 ימים'));
    var g=h('div',{class:'grid g4 mt'});
    [['ימי משימה',st.daysDone,'#22c55e'],['רצף ימים',s.streak,'#f97316'],['זוכר לבד',st.recalls,'#a855f7'],['שליטה מלאה',st.mastered,'#fbbf24']].forEach(function(k){g.appendChild(h('div',{class:'card flat center'},h('span',{class:'small mute'},k[0]),h('div',{class:'num xb',style:'font-size:2rem;color:'+k[2]},k[1])));});
    w.appendChild(g);
    var days=h('div',{class:'days mt'});var keys=Object.keys(s.missionDays).sort();
    for(var i=1;i<=90;i++)days.appendChild(h('div',{class:'day'+(i<=keys.length?' done':'')+(i===day&&!s.missionDays[S.today()]?' today':'')},i));
    w.appendChild(h('div',{class:'card mt2'},h('div',{class:'row between'},h('h2',{},'לוח המסע'),h('span',{class:'pill'},'יום '+day)),days));
    /* skills — own growth, explained simply */
    var sk=[['listening','הקשבה'],['reading','קריאה'],['speaking','דיבור'],['writing','כתיבה'],['vocab','אוצר מילים']];
    w.appendChild(h('div',{class:'card mt2 col'},h('h2',{},'הכוחות שלי באנגלית'),sk.map(function(k){var v=s.skills[k[0]],pct=Math.max(4,Math.min(100,Math.round((v-700)/8)));return h('div',{class:'col',style:'gap:4px'},h('div',{class:'row between small'},h('span',{},k[1]),h('span',{class:'en mute'},E.band(v))),h('div',{class:'bar'},h('i',{style:'width:'+pct+'%'})));})));
    w.appendChild(h('h2',{class:'mt2 mb'},'תגים'));
    w.appendChild(h('div',{class:'grid g3'},EA.BADGES.map(function(b){var got=s.badges[b.id];return h('div',{class:'card flat row',style:'opacity:'+(got?1:.5)},h('div',{class:'ti',style:'width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:'+(got?'rgba(251,191,36,.2)':'rgba(255,255,255,.05)')+';color:'+(got?'#fbbf24':'#64748b')},ic(got?'trophy':'lock')),h('div',{},h('b',{},b.he),h('div',{class:'tiny en mute'},b.en),h('div',{class:'small mute'},b.desc)));})));
  });
};
EA.UI=UI;
})();
