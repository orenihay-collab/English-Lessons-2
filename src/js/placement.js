/* English Adventure — placement adventure (PRD §16)
 * A short "opening adventure", not a test: each skill is measured separately,
 * two misses at one level stop that skill, items never answered are NOT marked unknown.
 * Results seed the per-skill ratings the adaptive engine starts from. */
(function(){
var UI=EA.UI,h=UI.h,ic=UI.ic,E=EA.Engine,V=EA.Voice,S=EA.Store;
var SKILL_HE={vocab:'אוצר מילים',listening:'הבנת הנשמע',reading:'קריאה',speaking:'דיבור',writing:'דקדוק וכתיבה'};

/* Adaptive order: easiest first; a skill with 2 misses stops (its harder items are skipped). */
function nextItem(st,items){
  var pool=items.filter(function(q){return !st.done[q.id]&&!st.stopped[q.skill];});
  pool.sort(function(a,b){return a.d-b.d||items.indexOf(a)-items.indexOf(b);});
  return pool[0]||null;
}
/* Rating from evidence: each correct item adds weight by its difficulty; misses subtract less. */
function rate(res,start){
  var r=start;
  res.forEach(function(x){r+=x.ok?60+40*x.d:-(45-10*x.d);});
  return Math.max(700,Math.min(1500,Math.round(r)));
}
/* Pre-reader placement: everything by sound and picture. Reading is checked with 3 picture items
 * (word shown, no audio); only a child who gets all 3 right is switched to reading tasks. */
function preItems(s){
  var pool=EA.VOCAB.filter(function(w){return EA.hasArt(w.art)&&!E.multi(w);}),used={},out=[],n=0;
  function pick(d){var c=E.shuffle(pool.filter(function(w){return w.d===d&&!used[w.id];}));var w=c[0]||E.shuffle(pool.filter(function(x){return !used[x.id];}))[0];used[w.id]=1;return w;}
  function opts(w){var a=E.shuffle([w].concat(E.distractors(s,w,2,true)));return {a:a,ok:a.indexOf(w)};}
  [1,1,2,2,3,3].forEach(function(d){var w=pick(d),o=opts(w);out.push({id:'ph'+(n++),pic:'hear',skill:'listening',d:d,w:w,a:o.a,ok:o.ok,he:'הקשיבו — איזו תמונה שמעתם?',cue:'👂 ➜ 👆'});});
  [1,1,2].forEach(function(d){var w=pick(d),o=opts(w);out.push({id:'pr'+(n++),pic:'read',skill:'reading',d:d,w:w,a:o.a,ok:o.ok,he:'מישהו יודע לקרוא את המילה? בחרו תמונה (אפשר גם לנחש!)',cue:'👀 🔤 ➜ 👆'});});
  if(E.canSpeak(s))[1,2].forEach(function(d){var w=pick(d);out.push({id:'ps'+(n++),pic:'say',skill:'speaking',d:d,w:w,he:'שמעו ואמרו אחריי בקול!',cue:'👂 ➜ 🗣️'});});
  return out;
}
EA.Placement={
  needed:function(s){return !s.placement;},
  summary:function(s){
    var p=s.placement;if(!p)return null;
    return Object.keys(p.skills).map(function(k){var x=p.skills[k];return {skill:k,he:SKILL_HE[k]||k,ok:x.ok,n:x.n,rating:x.rating};});
  }
};

UI.screens.placement=function(r){
  var s=UI.kid();if(!s){UI.go('picker');return;}
  var pre=E.pre(s),items=pre?preItems(s):EA.PLACEMENT,st={done:{},stopped:{},miss:{},res:[],i:0},total=items.length;
  UI.page(r,'home',function(w){
    var box=h('div',{class:'stage'});
    var bar=h('div',{class:'bar',style:'margin-bottom:12px'},h('i',{style:'width:0%'}));
    w.appendChild(h('div',{class:'row between mb'},h('button',{class:'btn ghost sm',onclick:function(){V.stop();UI.go('home');}},ic('back'),'הביתה'),h('h2',{},'הרפתקת הפתיחה')));
    w.appendChild(bar);w.appendChild(box);
    function intro(){
      box.innerHTML='';
      box.appendChild(h('div',{class:'col center',style:'align-items:center;text-align:center;gap:10px'},
        h('div',{html:EA.navi('cheer')}),
        h('h1',{style:'color:#1b1f4b'},'יוצאים להרפתקת פתיחה!'),
        h('p',{class:'en',style:'text-align:center'},'Hi '+s.name+'! Let\'s see what you already know.'),
        h('p',{},'כמה אתגרים קצרים — בלי ציונים ובלי לחץ. ככה המסע יתאים בדיוק לך.'),
        h('div',{class:'row',style:'gap:8px'},UI.spk('Hi '+s.name+'! Let\'s see what you already know.','en'),UI.spk('כמה אתגרים קצרים, בלי ציונים ובלי לחץ. ככה המסע יתאים בדיוק לך.','he')),
        h('button',{class:'btn warm big mt',onclick:step},ic('play'),'מתחילים')));
    }
    function progress(){bar.firstChild.style.width=Math.round(Object.keys(st.done).length/total*100)+'%';}
    function answer(q,ok,picked){
      st.done[q.id]=1;st.res.push({id:q.id,skill:q.skill,d:q.d,ok:ok,picked:picked});
      if(!ok){st.miss[q.skill]=(st.miss[q.skill]||0)+1;if(st.miss[q.skill]>=2)st.stopped[q.skill]=1;}
      progress();
    }
    function step(){
      var q=nextItem(st,items);if(!q){finish();return;}
      box.innerHTML='';
      if(q.pic){picItem(q);return;}
      box.appendChild(UI.instr(q.he,q.en));
      if(q.audio)box.appendChild(h('div',{class:'row',style:'gap:8px;margin:8px 0'},h('button',{class:'btn pri',onclick:function(){V.speak(q.audio,'en');}},ic('play'),'השמע'),h('button',{class:'btn lite',onclick:function(){V.speak(q.audio,'en',{slow:true});}},ic('snail'),'לאט')));
      if(q.say){speakItem(q);return;}
      var g=h('div',{class:'choices'}),locked=false;
      q.a.forEach(function(o,j){
        var b=h('button',{class:'choice'},h('span',{class:'en hw'},o.en),s.hebrewSupport==='high'&&o.he?h('span',{class:'small mute'},o.he):null);
        b.onclick=function(){if(locked)return;locked=true;var ok=j===q.ok;b.classList.add(ok?'ok':'no');if(!ok)g.children[q.ok].classList.add('ok');EA.sfx(ok?'ok':'tap');
          answer(q,ok,o.en);
          if(q.why)box.appendChild(h('p',{class:'small mt',style:'padding:10px 14px;border-radius:12px;background:'+(ok?'#ecfdf5':'#fef3c7')},q.why));
          setTimeout(step,q.why?2200:1100);};
        g.appendChild(b);
      });
      box.appendChild(g);
      setTimeout(function(){V.speak(q.audio||q.en,'en');},250);
    }
    function speakItem(q){
      var info=h('p',{class:'small',style:'min-height:24px'});
      box.appendChild(h('div',{style:'padding:20px;border-radius:20px;background:#f8fafc;border:1px solid #e2e8f0;margin:10px 0'},h('p',{class:'en b',style:'font-size:1.4rem;text-align:left'},q.say)));
      var row=h('div',{class:'row wrapf',style:'gap:8px'});
      function done(sc,heard){var ok=sc>=65;answer(q,ok,heard||'');info.innerHTML=ok?'<b style="color:#15803d">נשמע מצוין!</b>':'כמעט — נמשיך הלאה.';EA.sfx(ok?'ok':'tap');if(q.why)box.appendChild(h('p',{class:'small mt',style:'padding:10px 14px;border-radius:12px;background:#eff6ff'},q.why));setTimeout(step,2200);}
      if(E.canSpeak(s)){
        row.appendChild(h('button',{class:'btn warm',onclick:function(){var b=this;b.disabled=true;info.textContent='מקשיבים...';V.listen(q.say,function(t,sc){done(sc,t);},function(){b.disabled=false;info.textContent='המיקרופון לא זמין — אפשר להקליד.';showType();});}},ic('mic'),'אני אומר'));
      }
      var typed=null;
      function showType(){if(typed)return;typed=h('input',{class:'tinput',autocomplete:'off',placeholder:'Type it here',style:'font-size:1.1rem'});row.appendChild(typed);row.appendChild(h('button',{class:'btn pri',onclick:function(){done(V.score(typed.value,q.say),typed.value);}},'בדיקה'));}
      if(!E.canSpeak(s))showType();
      row.appendChild(h('button',{class:'btn lite',onclick:function(){answer(q,false,'skip');step();}},'דלג'));
      box.appendChild(row);box.appendChild(info);
      setTimeout(function(){V.speak(q.say,'en');},250);
    }
    function picItem(q){
      var w=q.w;
      box.appendChild(UI.instr(q.he,'',null,q.cue));
      if(q.pic==='hear'){var ear=h('button',{class:'ear huge',onclick:function(){V.speak(w.en,'en');}},'🔊');box.appendChild(h('div',{class:'col center',style:'align-items:center'},ear));}
      if(q.pic==='read')box.appendChild(h('div',{class:'word-big giant pop-in',style:'text-align:center'},w.en));
      if(q.pic==='say'){
        box.appendChild(h('div',{class:'col center',style:'align-items:center;gap:10px'},h('div',{class:'hero-art sm pop-in'},h('span',{html:EA.art(w.art,'alive',w.en)})),h('div',{class:'word-big'},w.en),h('button',{class:'ear',onclick:function(){V.speak(w.en,'en');}},'🔊')));
        var info=h('p',{class:'small center',style:'min-height:24px'});
        var mic=h('button',{class:'mic',onclick:function(){mic.disabled=true;info.textContent='מקשיבים...';V.listen(w.en,function(t,sc){var ok=sc>=60;answer(q,ok,t);info.innerHTML=ok?'<b style="color:#15803d">נשמע מצוין!</b>':'יפה שניסית!';EA.sfx(ok?'ok':'tap');if(ok)UI.burst(mic);setTimeout(step,1500);},function(){answer(q,false,'nomic');step();});}},ic('mic'));
        box.appendChild(h('div',{class:'col center mt',style:'align-items:center;gap:8px'},mic,info,h('button',{class:'btn lite sm',onclick:function(){st.done[q.id]=1;progress();step();}},'דלג')));
        setTimeout(function(){UI.lead(q.he,function(){V.speak(w.en,'en');});},250);return;
      }
      var g=h('div',{class:'choices'}),locked=false;
      q.a.forEach(function(o,j){var b=h('button',{class:'choice'},h('span',{html:EA.art(o.art,'',o.en)}));
        b.onclick=function(){if(locked)return;locked=true;var ok=j===q.ok;b.classList.add(ok?'ok':'no');if(ok)UI.burst(b);else g.children[q.ok].classList.add('ok');EA.sfx(ok?'ok':'tap');answer(q,ok,o.en);V.speak(w.en,'en');setTimeout(step,1300);};
        g.appendChild(b);});
      box.appendChild(g);
      if(q.pic==='hear')setTimeout(function(){UI.lead(q.he,function(){V.speak(w.en,'en');});},250);
    }
    function finish(){
      var start=EA.CHILDREN[s.id]&&EA.CHILDREN[s.id].startR||1000,skills={};
      Object.keys(SKILL_HE).forEach(function(k){
        var res=st.res.filter(function(x){return x.skill===k;});
        if(!res.length)return;
        var rating=rate(res,start);
        skills[k]={ok:res.filter(function(x){return x.ok;}).length,n:res.length,rating:rating};
        if(s.skills[k]!=null)s.skills[k]=rating;
      });
      if(pre){var rd=st.res.filter(function(x){return x.skill==='reading';});s.reader=rd.length>=3&&rd.every(function(x){return x.ok;});delete s._track;}
      s.placement={date:S.today(),skills:skills,answers:st.res,mode:pre?'pre':'text',reader:!!s.reader};
      s.xp+=20;S.save(s.id);EA.sfx('win');UI.confetti();
      box.innerHTML='';
      var list=EA.Placement.summary(s);
      box.appendChild(h('div',{class:'col center',style:'align-items:center;text-align:center;gap:8px'},
        h('div',{html:EA.navi('cheer')}),
        h('h1',{style:'color:#1b1f4b'},'ההרפתקה הראשונה הושלמה!'),
        h('p',{},'עכשיו אני יודע מאיפה להתחיל איתך. המסע שלך מותאם אישית.'),
        h('div',{class:'col',style:'gap:6px;min-width:280px;text-align:right'},list.map(function(x){return h('div',{class:'row between small',style:'padding:8px 12px;border-radius:10px;background:#f1f5f9'},h('span',{},x.he),h('b',{},x.ok>=x.n/2?'כבר חזק':'נתרגל יחד'));})),
        h('button',{class:'btn warm big mt',onclick:function(){UI.go('home');}},ic('play'),'למסע שלי')));
    }
    intro();
  });
};
})();
