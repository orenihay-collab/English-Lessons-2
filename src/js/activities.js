/* English Adventure 3.0 — learning session player + activity library */
(function(){
var UI=EA.UI,h=UI.h,ic=UI.ic,E=EA.Engine,V=EA.Voice,S=EA.Store;
function lev(a,b){var m=a.length,n=b.length,d=[];for(var i=0;i<=m;i++)d[i]=[i];for(var j=0;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function norm(t){return String(t).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim();}
function art(word,size,cls){return h('div',{html:EA.art(word.art,cls||'',word.en).replace('<svg','<svg style="width:'+size+'px;height:'+size+'px"')});}
function article(w){return /^[aeiou]/i.test(w)?'an':'a';}
/* new-context sentence for transfer (never the example sentence when avoidable) */
function transfer(word,seed){
  var w=word.en,c=word.cat,pl=/s$/.test(w)&&w!=='bus'&&w!=='glass';
  var T;
  if(word.pos==='p')return word.ex;
  if(c==='numbers')T=['I have {w} apples.','I can see {w} birds.'];
  else if(c==='colors')T=['The ball is {w}.','My new hat is {w}.'];
  else if(c==='feelings')T=['I feel {w} today.','The little cat is {w}.'];
  else if(word.pos==='a')T=w==='delicious'?['The cake is {w}!']:(w==='hot'||w==='cold')?['It is very {w} today.']:['I am very {w}.'];
  else if(word.pos==='v')T=['I like to {w}.','Can you {w}?','Let us {w} together!'];
  else if(pl)T=['Where are my {w}?','I like these {w}.'];
  else if(c==='family'||c==='body'||c==='clothes'||c==='school')T=['This is my {w}.','Where is my {w}?'];
  else if(c==='animals')T=['Look at the {w}!','I can see '+article(w)+' {w}.'];
  else T=['Where is the {w}?','Look at the {w}!','I can see the {w}.'];
  return T[seed%T.length].replace('{w}',w);
}
var Sess={};
Sess.start=function(o){
  var s=UI.kid();if(!o.plan||!o.plan.length){UI.toast('אין כרגע מה לתרגל כאן — כל הכבוד!');return;}
  var st={tasks:o.plan.slice(),i:0,combo:0,max:0,xp:0,ok:0,n:0,ups:[],wrong:{},retried:{},title:o.title||'',mission:!!o.mission,t0:Date.now()};
  UI.cur='session';var r=UI.clear();window.scrollTo(0,0);
  var wrap=h('div',{class:'wrap',style:'max-width:900px;padding-bottom:40px'});r.appendChild(wrap);
  var bar=h('i',{style:'width:0%'}),combo=h('span',{class:'stat',style:'visibility:hidden'},ic('flame'),h('span',{class:'num'},''));
  var xpEl=h('span',{class:'num'},'0');
  wrap.appendChild(h('div',{class:'sess-top'},h('button',{class:'btn ghost icon',title:'יציאה',onclick:function(){V.stop();if(st.n<2||confirm('לצאת מהמשימה? ההתקדמות במילים שכבר תרגלת נשמרה.'))UI.go('home');}},ic('x')),h('div',{class:'bar'},bar),combo,h('span',{class:'stat'},ic('star'),xpEl)));
  var navi=h('div',{class:'row',style:'margin-bottom:12px;gap:10px'});wrap.appendChild(navi);
  var stage=h('div',{class:'stage'});wrap.appendChild(stage);
  function setNavi(mood,txt){navi.innerHTML='';navi.appendChild(h('div',{html:EA.navi(mood).replace('navi-svg','navi-svg" style="width:56px;height:56px')}));navi.appendChild(h('div',{class:'bubble small'},h('span',{class:'mute tiny'},st.title+' · '),txt));}
  function next(){
    V.stop();
    if(st.i>=st.tasks.length){finish();return;}
    bar.style.width=Math.round(st.i/st.tasks.length*100)+'%';
    var t=st.tasks[st.i];stage.innerHTML='';
    var act=t.act;
    if((act==='speak')&&!E.canSpeak(s))act=E.pre(s)?'soundpick':s.typing&&!E.multi(t.w)?'type':(!E.multi(t.w)?'tiles':'reverse');
    /* never give a reading/spelling task to a child who cannot read yet */
    if(E.pre(s)&&/^(picture|meaning|reverse|tiles|type|cloze|sentence)$/.test(act))act=EA.hasArt(t.w.art)?(E.ws(s,t.w.id)&&E.ws(s,t.w.id).st>=3?'hearsent':'listen'):'soundpick';
    t.act=act;
    var meta=E.ACT[act];setNavi('idle',meta.he+' · '+meta.en);
    var t0=Date.now(),answered=false;
    var api={
      s:s,word:t.w,stage:stage,
      done:function(res){
        if(answered)return;answered=true;res.ms=Date.now()-t0;
        var rr=E.record(s,t.w,act,res);if(meta.kind!=='intro')st.n++;st.xp+=rr.xp;xpEl.textContent=st.xp;
        if(meta.kind!=='intro'){
          if(res.ok&&!res.hints){st.ok++;st.combo++;st.max=Math.max(st.max,st.combo);EA.sfx(st.combo>=3?'combo':'ok',st.combo);if(st.combo>=3){combo.style.visibility='visible';combo.lastChild.textContent='x'+st.combo;UI.float('x'+st.combo+' רצף!');}}
          else if(res.ok){st.ok+=.5;st.combo=0;combo.style.visibility='hidden';EA.sfx('ok');}
          else{st.combo=0;combo.style.visibility='hidden';EA.sfx('no');
            if(!st.retried[t.w.id]){st.retried[t.w.id]=1;var easy=E.pre(s)?(EA.hasArt(t.w.art)?'listen':'soundpick'):EA.hasArt(t.w.art)?'picture':'meaning';st.tasks.splice(Math.min(st.tasks.length,st.i+3),0,{w:t.w,act:easy,retry:true});}
            st.wrong[t.w.id]=1;}
          if(rr.stageUp)st.ups.push({w:t.w,st:rr.stage});
          setNavi(res.ok?'cheer':'think',res.ok?(rr.stageUp?'עלית שלב: '+E.STAGES[rr.stage].kid+'!':'מצוין!'):'לא נורא — ככה לומדים. נחזור למילה הזאת עוד מעט.');
        }
        S.save(s.id);
        return rr;
      },
      feedback:function(ok,extra,allowRetry){
        if(E.pre(s)){preFeedback(ok,extra);return;}
        var w=t.w,box=h('div',{class:'fb '+(ok?'ok':'no')},
          h('div',{class:'grow'},h('b',{},ok?'נכון!':'התשובה הנכונה:'),' ',h('span',{class:'en b',style:'font-size:1.15em'},w.en),' = ',h('b',{},UI.he(w)),
            h('div',{class:'en small',style:'text-align:left;color:#334155;margin-top:4px'},w.ex),s.hebrewSupport!=='low'?h('div',{class:'small mute'},w.exHe):null,extra||null),
          h('div',{class:'row',style:'gap:6px'},UI.spk(w.en,'en','מילה'),UI.spk(w.ex,'en','משפט'),h('button',{class:'btn '+(ok?'go':'pri'),id:'nextBtn',onclick:go},st.i+1>=st.tasks.length?'לסיכום':'הלאה',ic('back'))));
        stage.appendChild(box);
        V.speak(ok?w.en:w.en+'. '+w.ex,'en');
        function go(){document.removeEventListener('keydown',key);st.i++;next();}
        function key(e){if(e.key==='Enter'){e.preventDefault();go();}}
        setTimeout(function(){document.addEventListener('keydown',key);},250);
        box.scrollIntoView({behavior:'smooth',block:'nearest'});
      },
      skip:function(alt){if(E.pre(s)&&/^(tiles|type|reverse)$/.test(alt))alt='soundpick';st.tasks[st.i]={w:t.w,act:alt};next();},
      advance:function(){st.i++;next();}
    };
    (A[act]||A.picture)(api);
    function preFeedback(ok,extra){
      var w=t.w,hasA=EA.hasArt(w.art);
      var nb=h('button',{class:'btn '+(ok?'go':'pri')+' big nextb',onclick:go},st.i+1>=st.tasks.length?'🏁':'➜');
      var box=h('div',{class:'fb pfb '+(ok?'ok':'no')},
        h('div',{class:'fbmark'},ok?'🎉':'💡'),
        hasA?h('button',{class:'fbart',onclick:function(){V.speak(w.en,'en');}},h('span',{html:EA.art(w.art,'alive',w.en)})):null,
        h('div',{class:'col grow',style:'align-items:center;gap:4px'},h('div',{class:'word-big'},w.en),h('b',{class:'heb'},UI.he(w)),extra||null),
        h('div',{class:'col',style:'gap:10px;align-items:center'},h('button',{class:'ear sm',onclick:function(){V.speak(w.en,'en');}},'🔊'),nb));
      stage.appendChild(box);
      V.speak(w.en,'en',{onEnd:function(){if(!ok)setTimeout(function(){V.speak(w.en,'en',{slow:true});},350);}});
      function go(){document.removeEventListener('keydown',key);st.i++;next();}
      function key(e){if(e.key==='Enter'){e.preventDefault();go();}}
      setTimeout(function(){document.addEventListener('keydown',key);},250);
      box.scrollIntoView({behavior:'smooth',block:'nearest'});
    }
  }
  function finish(){
    bar.style.width='100%';var newMission=false;
    if(st.mission)newMission=E.completeMission(s);
    var badges=E.checkBadges(s);S.save(s.id);
    var acc=st.n?Math.round(st.ok/st.n*100):100,stars=acc>=90?3:acc>=65?2:1;
    EA.sfx('win');UI.confetti(40);
    stage.innerHTML='';navi.innerHTML='';
    var up=st.ups.filter(function(u){return u.st>=3;});
    var msgEn=stars===3?'Amazing work, '+s.name+'!':stars===2?'Great job, '+s.name+'!':'Good practice, '+s.name+'! Every try helps.';
    stage.appendChild(h('div',{class:'col center',style:'align-items:center;gap:14px'},
      h('div',{html:EA.navi('cheer')}),
      h('div',{class:'row',style:'gap:10px'},[1,2,3].map(function(i){return h('div',{style:'width:56px;height:56px;border-radius:16px;display:grid;place-items:center;background:'+(i<=stars?'#fef3c7':'#f1f5f9')+';color:'+(i<=stars?'#f59e0b':'#cbd5e1')},ic('star'));})),
      h('h1',{style:'color:#1b1f4b'},newMission?'משימת היום הושלמה!':'סיימת את הסבב!'),
      h('p',{class:'en b'},msgEn),
      h('div',{class:'row wrapf center',style:'gap:10px'},
        [['נקודות','+'+(st.xp+(newMission?25:0))],['רצף שיא','x'+Math.max(1,st.max)],['דיוק',acc+'%']].map(function(k){return h('div',{style:'padding:12px 18px;border-radius:16px;background:#f1f5f9;min-width:110px'},h('div',{class:'small mute'},k[0]),h('div',{class:'num xb',style:'font-size:1.5rem'},k[1]));})),
      st.ups.length?h('div',{style:'width:100%;text-align:start'},h('h3',{},'מילים שעלו שלב'),h('div',{class:'row wrapf mt',style:'gap:8px'},st.ups.map(function(u){return h('span',{class:'stchip',style:'font-size:.85em;padding:6px 12px;background:'+E.STAGES[u.st].c+'22;color:#0f172a;border:1px solid '+E.STAGES[u.st].c},u.w.en+' → '+E.STAGES[u.st].kid);}))):null,
      up.length?h('p',{class:'small mute'},'שליפה לבד ושימוש במשפט חדש הם ההוכחה האמיתית לידיעה — ממש כמו שצריך!'):null,
      Object.keys(st.wrong).length?h('p',{class:'small mute'},'נחזור בקרוב ל: '+Object.keys(st.wrong).map(function(id){return EA.WORD[id].en;}).join(', ')):null,
      badges.length?h('div',{style:'padding:12px 16px;border-radius:16px;background:#fffbeb;border:2px solid #fbbf24'},h('b',{},'תג חדש! '),badges.map(function(b){return b.he;}).join(' · ')):null,
      h('div',{class:'row wrapf center mt'},h('button',{class:'btn go big',onclick:function(){UI.go('home');}},'חזרה למפה'),h('button',{class:'btn lite',onclick:function(){UI.go('play');}},ic('game'),'לארקייד'))));
    V.speak(msgEn,'en');
    if(badges.length)setTimeout(function(){EA.sfx('badge');UI.toast('תג חדש: '+badges[0].he);},900);
  }
  next();
};

/* ================= ACTIVITIES ================= */
var A={};
function sayWord(api,slow){V.speak(api.word.en,'en',{slow:slow||api.s.skills.listening<900});}
function hearBtns(api,txt){txt=txt||api.word.en;return h('div',{class:'row center',style:'gap:8px'},h('button',{class:'btn pri',onclick:function(){V.speak(txt,'en');}},ic('vol'),'השמע'),h('button',{class:'btn lite',onclick:function(){V.speak(txt,'en',{slow:true});}},ic('snail'),'לאט'));}
function choiceGrid(api,items,render,isOk,needArt){
  var g=h('div',{class:'choices mt'}),locked=false;
  items.forEach(function(it){var b=h('button',{class:'choice'},render(it));b.onclick=function(){
    if(locked)return;locked=true;var ok=isOk(it);b.classList.add(ok?'ok':'no');if(ok)UI.burst(b);
    if(!ok)Array.from(g.children).forEach(function(c,i){if(isOk(items[i]))c.classList.add('ok');});
    Array.from(g.children).forEach(function(c){c.disabled=true;});
    api.done({ok:ok,ans:it.en});api.feedback(ok);};g.appendChild(b);});
  return g;
}
/* 1. DISCOVER — rich introduction with karaoke sentence and optional echo */
A.discover=function(api){
  var w=api.word,s=api.s,st=api.stage;
  var pre=E.pre(s);
  st.appendChild(UI.instr('מילה חדשה! הסתכלו, הקשיבו ואמרו בקול','A new word! Listen, look and say it',null,'👀 👂 🗣️'));
  var words=w.ex.split(' '),kar=h('div',{class:'karaoke'});
  words.forEach(function(x,i){var clean=norm(x);kar.appendChild(h('span',{class:w.en.toLowerCase().split(' ').indexOf(clean)>=0?'tw':'',onclick:function(){V.speak(x,'en');}},x));kar.appendChild(document.createTextNode(' '));});
  function playSentence(slow){V.speak(w.ex,'en',{slow:slow,onWord:function(i){Array.from(kar.children).forEach(function(c,j){c.classList.toggle('hl',j===i);});},onEnd:function(){Array.from(kar.children).forEach(function(c){c.classList.remove('hl');});}});}
  if(pre){
    var big=h('button',{class:'hero-art pop-in',onclick:function(){EA.sfx('tap');big.classList.remove('wig');void big.offsetWidth;big.classList.add('wig');V.speak(w.en,'en');}},EA.hasArt(w.art)?h('span',{html:EA.art(w.art,'alive',w.en)}):h('span',{class:'word-big'},w.en[0].toUpperCase()));
    st.appendChild(h('div',{class:'col center',style:'align-items:center;gap:10px'},big,
      h('div',{class:'word-big giant pop-in',style:'animation-delay:.15s'},w.en),
      h('div',{class:'row center',style:'gap:10px'},h('b',{class:'heb'},UI.he(w)),V.hasHe()?UI.spk(UI.he(w),'he'):null),
      h('div',{class:'row center',style:'gap:14px'},h('button',{class:'ear',title:'השמע',onclick:function(){V.speak(w.en,'en');}},'🔊'),h('button',{class:'ear slow',title:'לאט',onclick:function(){V.speak(w.en,'en',{slow:true});}},'🐢'),h('button',{class:'ear sent',title:'משפט',onclick:function(){V.speak(w.ex,'en',{slow:true});}},'💬'))));
  }else
  st.appendChild(h('div',{class:'grid g2 st',style:'align-items:center'},
    h('div',{class:'col center',style:'align-items:center'},EA.hasArt(w.art)?art(w,170,'alive'):h('div',{class:'word-big',style:'font-size:5rem;opacity:.25'},w.en[0].toUpperCase()),hearBtns(api)),
    h('div',{class:'col'},h('div',{class:'word-big',style:'text-align:left'},w.en),h('div',{class:'row between'},h('b',{style:'font-size:1.6rem'},UI.he(w)),V.hasHe()?UI.spk(UI.he(w),'he'):null),
      h('div',{style:'padding:14px;border-radius:16px;background:#f8fafc;border:1px solid #e2e8f0'},kar,s.hebrewSupport!=='low'?h('p',{class:'mute small mt'},w.exHe):null,
        h('div',{class:'row mt',style:'gap:6px'},h('button',{class:'btn lite sm',onclick:function(){playSentence(false);}},ic('play'),'הקרא משפט'),h('button',{class:'btn lite sm',onclick:function(){playSentence(true);}},ic('snail'),'לאט'))))));
  var echo=h('div',{class:'mt'});st.appendChild(echo);
  if(E.canSpeak(s)){
    var res=h('span',{class:'small'},'');var mic=h('button',{class:'mic',title:'חזרו בקול'},ic('mic'));var stop=null;
    mic.onclick=function(){if(stop){stop();stop=null;mic.classList.remove('on');return;}mic.classList.add('on');res.textContent='מקשיבים...';
      stop=EA.Voice.listen(w.en,function(t,sc){mic.classList.remove('on');stop=null;if(sc>=70){res.innerHTML='<b style="color:#15803d">מעולה! ('+sc+'%)</b> שמעתי: '+t;EA.sfx('ok');s.counters.speaks=(s.counters.speaks||0)+1;E.record(s,w,'echo',{ok:true,ans:t});S.save(s.id);UI.float('+5');}else{res.innerHTML='שמעתי "'+t+'" ('+sc+'%). '+V.tip(w.en);EA.sfx('no');}},
        function(err){mic.classList.remove('on');stop=null;if(err==='denied'||err==='error'||err==='unsupported'){s._noMic=true;res.textContent='המיקרופון לא זמין כאן — נתרגל בדרכים אחרות.';}else res.textContent='לא שמעתי — נסו שוב, קרוב למיקרופון.';});};
    echo.appendChild(h('div',{class:'row center',style:'gap:14px;flex-wrap:wrap'},mic,h('div',{},h('b',{},'בונוס: אמרו "'),h('b',{class:'en'},w.en),h('b',{},'" בקול'),h('div',{},res))));
  }
  st.appendChild(h('div',{class:'row center mt2'},h('button',{class:'btn go big',onclick:function(e){api.done({ok:true});EA.sfx('ok');UI.burst(e.currentTarget,10);setTimeout(api.advance,350);}},ic('check'),pre?'👍 הלאה':'למדתי — הלאה')));
  if(pre)setTimeout(function(){UI.lead('מילה חדשה! הסתכלו, הקשיבו ואמרו בקול',function(){V.speak(w.en,'en',{onEnd:function(){setTimeout(function(){V.speak(w.en,'en',{slow:true});},600);}});});},300);
  else setTimeout(function(){V.speak(w.en,'en',{onEnd:function(){setTimeout(function(){playSentence(false);},400);}});},300);
};
/* 2. PICTURE — read English, choose picture */
A.picture=function(api){
  var w=api.word,s=api.s,n=E.nChoices(s,w,'picture');
  if(!EA.hasArt(w.art)){A.meaning(api);return;}
  api.stage.appendChild(UI.instr('איזו תמונה מתאימה למילה?','Which picture matches the word?'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},h('div',{class:'word-big'},w.en),h('button',{class:'spk en',onclick:function(){sayWord(api);}},ic('vol'),'השמע')));
  var items=E.shuffle([w].concat(E.distractors(s,w,n-1,true)));
  api.stage.appendChild(choiceGrid(api,items,function(x){return [h('span',{html:EA.art(x.art,'',x.en)})];},function(x){return x.id===w.id;}));
  setTimeout(function(){sayWord(api);},250);
};
/* 3. LISTEN — audio only */
A.listen=function(api){
  var w=api.word,s=api.s,n=E.nChoices(s,w,'listen'),pics=!s.typing&&EA.hasArt(w.art);
  var HE='הקשיבו — איזו תמונה שמעתם?';
  api.stage.appendChild(UI.instr(HE,'Listen. What did you hear?',null,'👂 ➜ 👆'));
  var big=h('button',{class:'ear huge',onclick:function(){sayWord(api);}},'🔊');
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center;gap:8px'},big,h('button',{class:'ear slow sm',title:'לאט',onclick:function(){sayWord(api,true);}},'🐢')));
  var items=E.shuffle([w].concat(E.distractors(s,w,n-1,pics)));
  api.stage.appendChild(choiceGrid(api,items,function(x){return pics?[h('span',{html:EA.art(x.art,'',x.en)})]:[h('span',{class:'hw'},x.he)];},function(x){return x.id===w.id;}));
  setTimeout(function(){UI.lead(HE,function(){big.classList.add('talk');sayWord(api);setTimeout(function(){big.classList.remove('talk');},900);});},300);
};
/* 4. MEANING — English → Hebrew */
A.meaning=function(api){
  var w=api.word,s=api.s,n=E.nChoices(s,w,'meaning');
  api.stage.appendChild(UI.instr('מה הפירוש בעברית?','What does it mean?'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},h('div',{class:'word-big'},w.en),h('button',{class:'spk en',onclick:function(){sayWord(api);}},ic('vol'),'השמע')));
  var items=E.shuffle([w].concat(E.distractors(s,w,n-1)));
  api.stage.appendChild(choiceGrid(api,items,function(x){return [h('span',{class:'hw'},x.he)];},function(x){return x.id===w.id;}));
  setTimeout(function(){sayWord(api);},250);
};
/* 5. REVERSE — Hebrew → English */
A.reverse=function(api){
  var w=api.word,s=api.s,n=E.nChoices(s,w,'reverse');
  api.stage.appendChild(UI.instr('איך אומרים באנגלית?','How do you say it in English?'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},EA.hasArt(w.art)?art(w,110):null,h('b',{style:'font-size:2rem'},UI.he(w)),V.hasHe()?UI.spk(UI.he(w),'he'):null));
  var items=E.shuffle([w].concat(E.distractors(s,w,n-1)));
  api.stage.appendChild(choiceGrid(api,items,function(x){return [h('span',{class:'en hw'},x.en)];},function(x){return x.id===w.id;}));
};
/* 6. PHONICS — first sound */
A.phonics=function(api){
  var w=api.word,first=w.en[0].toLowerCase(),pool='bcdfghlmnprstw'.split('').filter(function(c){return c!==first;});
  var items=E.shuffle([first].concat(E.shuffle(pool).slice(0,2)));
  api.stage.appendChild(UI.instr('באיזה צליל מתחילה המילה?','What sound does it start with?',null,'👂 🔤'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},EA.hasArt(w.art)?art(w,130,'alive'):null,hearBtns(api)));
  var g=h('div',{class:'choices mt',style:'grid-template-columns:repeat(3,1fr)'}),locked=false;
  items.forEach(function(c){var b=h('button',{class:'choice'},h('span',{class:'en',style:'font-size:2.6rem'},c));b.onclick=function(){if(locked)return;locked=true;var ok=c===first;b.classList.add(ok?'ok':'no');V.speak(c,'en');api.done({ok:ok,ans:c});api.feedback(ok,h('div',{class:'small'},'הצליל הראשון: ',h('b',{class:'en'},first.toUpperCase()),' — '+w.en));};g.appendChild(b);});
  api.stage.appendChild(g);setTimeout(function(){sayWord(api,true);},300);
};
/* 7. TILES — spell from memory with letter tiles (recall) */
A.tiles=function(api){
  var w=api.word,s=api.s,target=w.en.toLowerCase(),letters=target.split('');
  var extra=s.skills.writing>1150?3:s.skills.writing>950?2:1;
  var pool=E.shuffle(letters.concat(E.shuffle('aeioustrnlmdcp'.split('').filter(function(c){return target.indexOf(c)<0;})).slice(0,extra)));
  var filled=[],hints=0,checked=false;
  api.stage.appendChild(UI.instr('בנו את המילה באנגלית מהזיכרון','Spell the word from memory'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},EA.hasArt(w.art)?art(w,120,'alive'):null,h('b',{style:'font-size:1.8rem'},UI.he(w))));
  var slots=h('div',{class:'slots mt'}),tiles=h('div',{class:'tiles mt'});
  function draw(){slots.innerHTML='';letters.forEach(function(c,i){var f=filled[i];slots.appendChild(c===' '?h('div',{class:'slot sp'}):h('button',{class:'slot'+(f?' f':''),onclick:function(){if(checked||!f||f.lock)return;f.btn.classList.remove('used');filled[i]=null;draw();}},f?f.ch:''));});}
  pool.forEach(function(c){if(c===' ')return;var b=h('button',{class:'ltile'},c);b.onclick=function(){if(checked)return;var i=filled.findIndex(function(f,k){return !f&&letters[k]!==' ';});if(i<0)for(i=0;i<letters.length;i++){if(!filled[i]&&letters[i]!==' ')break;}if(i>=letters.length)return;EA.sfx('tap');filled[i]={ch:c,btn:b};b.classList.add('used');draw();check();};tiles.appendChild(b);});
  letters.forEach(function(c,i){if(c===' ')filled[i]={ch:' ',lock:true};});
  function check(){if(filled.filter(Boolean).length<letters.length)return;checked=true;var ans=filled.map(function(f){return f.ch;}).join('');var ok=ans===target;
    if(!ok)Array.from(slots.children).forEach(function(el,i){if(filled[i]&&filled[i].ch!==letters[i])el.classList.add('bad');});
    api.done({ok:ok,hints:hints,ans:ans});api.feedback(ok);}
  var tools=h('div',{class:'row center mt',style:'gap:8px'},
    h('button',{class:'btn lite sm',onclick:function(){if(checked)return;hints++;sayWord(api,true);}},ic('vol'),'רמז: השמע'),
    h('button',{class:'btn lite sm',onclick:function(){if(checked)return;var i=filled.findIndex(function(f,k){return (!f||f.ch!==letters[k]);});if(i<0)return;hints++;if(filled[i]&&filled[i].btn)filled[i].btn.classList.remove('used');var t2=Array.from(tiles.children).find(function(b){return b.textContent===letters[i]&&!b.classList.contains('used');});if(!t2)return;t2.classList.add('used');filled[i]={ch:letters[i],btn:t2,lock:true};draw();check();}},ic('help'),'רמז: אות'),
    h('button',{class:'btn lite sm',onclick:function(){if(checked)return;filled.forEach(function(f,i){if(f&&f.btn&&!f.lock){f.btn.classList.remove('used');filled[i]=null;}});draw();}},ic('refresh'),'נקה'));
  api.stage.appendChild(slots);api.stage.appendChild(tiles);api.stage.appendChild(tools);draw();
};
/* 8. TYPE — write from memory (recall, older child) */
A.type=function(api){
  var w=api.word,hints=0,done=false;
  api.stage.appendChild(UI.instr('כתבו באנגלית מהזיכרון','Type the English word'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},EA.hasArt(w.art)?art(w,120,'alive'):null,h('b',{style:'font-size:1.8rem'},UI.he(w))));
  var inp=h('input',{class:'tinput',autocomplete:'off',autocapitalize:'off',spellcheck:'false',placeholder:'...'});
  var hintEl=h('div',{class:'small mute center',style:'min-height:22px;direction:ltr'});
  function submit(){if(done)return;var a=norm(inp.value),t=norm(w.en);if(!a)return;done=true;var d=lev(a,t),ok=a===t,almost=!ok&&t.length>=5&&d===1;
    api.done({ok:ok||almost,hints:hints+(almost?1:0),ans:inp.value});inp.disabled=true;inp.style.borderColor=ok?'#16a34a':almost?'#f59e0b':'#e11d48';
    api.feedback(ok||almost,almost?h('div',{class:'small'},'כמעט מושלם! שימו לב לאיות: ',h('b',{class:'en'},w.en)):null);}
  inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();submit();}};
  api.stage.appendChild(h('div',{class:'col center mt',style:'align-items:center'},inp,hintEl,h('div',{class:'row',style:'gap:8px'},
    h('button',{class:'btn lite sm',onclick:function(){if(done)return;hints++;hintEl.textContent=w.en.split(' ').map(function(x){return x[0]+x.slice(1).replace(/./g,'_');}).join('  ');}},ic('help'),'רמז'),
    h('button',{class:'btn lite sm',onclick:function(){if(done)return;hints++;sayWord(api,true);}},ic('vol'),'השמע (רמז)'),
    h('button',{class:'btn pri',onclick:submit},ic('check'),'בדיקה'))));
  setTimeout(function(){inp.focus();},200);
};
/* 9. SPEAK — say it from memory (picture + Hebrew, no English audio unless hint) */
A.speak=function(api){
  var w=api.word,s=api.s,hints=0,tries=0,done=false,stop=null;
  api.stage.appendChild(UI.instr('איך אומרים את זה באנגלית? אמרו בקול!','Say it in English!',null,'🖼️ ➜ 🗣️'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},EA.hasArt(w.art)?art(w,120,'alive'):null,h('b',{style:'font-size:1.8rem'},UI.he(w))));
  var res=h('div',{class:'small center',style:'min-height:44px'});var mic=h('button',{class:'mic'},ic('mic'));
  mic.onclick=function(){if(done)return;if(stop){stop();stop=null;mic.classList.remove('on');return;}mic.classList.add('on');res.textContent='מקשיבים... דברו עכשיו';
    stop=V.listen(w.en,function(t,sc){mic.classList.remove('on');stop=null;tries++;
      if(sc>=70){done=true;s.counters.speaks=(s.counters.speaks||0)+1;res.innerHTML='שמעתי: <b class="en">'+t+'</b> ('+sc+'%)';api.done({ok:true,hints:hints,ans:t});api.feedback(true);}
      else if(tries>=2){done=true;res.innerHTML='שמעתי: <b class="en">'+t+'</b> ('+sc+'%)<br>'+V.tip(w.en);api.done({ok:false,hints:hints,ans:t});api.feedback(false);}
      else{res.innerHTML='שמעתי "<b class="en">'+t+'</b>" ('+sc+'%) — נסו שוב! '+V.tip(w.en);}},
      function(err){mic.classList.remove('on');stop=null;if(err==='nospeech'){res.textContent='לא שמעתי — נסו שוב קרוב למיקרופון.';return;}s._noMic=true;res.textContent='המיקרופון לא זמין — עוברים לתרגיל אחר.';setTimeout(function(){api.skip(E.pre(s)?'soundpick':s.typing&&!E.multi(w)?'type':(E.multi(w)?'reverse':'tiles'));},900);});};
  api.stage.appendChild(h('div',{class:'col center mt',style:'align-items:center'},mic,res,h('div',{class:'row',style:'gap:8px'},
    h('button',{class:'btn lite sm',onclick:function(){hints++;sayWord(api);}},ic('vol'),'רמז: השמע'),
    h('button',{class:'btn lite sm',onclick:function(){api.skip(E.pre(s)?'soundpick':s.typing&&!E.multi(w)?'type':(E.multi(w)?'reverse':'tiles'));}},'אין לי מיקרופון כרגע'))));
};
/* 10. CLOZE — the word in a NEW context (transfer) */
A.cloze=function(api){
  var w=api.word,s=api.s,sent=transfer(w,w.id.length+(E.ws(s,w.id)||{a:0}).a),re=new RegExp('\\b'+w.en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');
  if(!re.test(sent)){A.sentence(api);return;}
  var parts=sent.split(re);
  api.stage.appendChild(UI.instr('איזו מילה משלימה את המשפט החדש?','Which word completes the sentence?'));
  var blank=h('span',{style:'display:inline-block;min-width:110px;border-bottom:4px solid #6366f1;text-align:center;color:#4338ca'},'?');
  api.stage.appendChild(h('div',{class:'row center',style:'gap:10px;margin-bottom:8px'},EA.hasArt(w.art)?art(w,64):null,h('span',{class:'mute small'},'המשפט מדבר על: '),h('b',{style:'font-size:1.2rem'},UI.he(w))));
  api.stage.appendChild(h('div',{class:'karaoke',style:'font-size:1.6rem;text-align:center;padding:18px;background:#f8fafc;border-radius:18px'},parts[0],blank,parts[1]||''));
  api.stage.appendChild(h('div',{class:'row center mt'},h('button',{class:'btn lite sm',onclick:function(){V.speak(sent.replace(re,'hmm'),'en');}},ic('vol'),'השמע את המשפט')));
  var pool=EA.VOCAB.filter(function(x){return x.pos===w.pos&&x.id!==w.id&&x.cat===w.cat;});if(pool.length<3)pool=pool.concat(EA.VOCAB.filter(function(x){return x.pos===w.pos&&x.id!==w.id&&x.cat!==w.cat;}));
  var items=E.shuffle([w].concat(E.shuffle(pool).slice(0,E.nChoices(s,w,'cloze')-1)));
  var g=choiceGrid(api,items,function(x){return [h('span',{class:'en hw'},x.en)];},function(x){return x.id===w.id;});
  g.addEventListener('click',function(){blank.textContent=w.en;V.speak(sent,'en');},true);
  api.stage.appendChild(g);
};
/* 11. SENTENCE — build a sentence (usage) */
A.sentence=function(api){
  var w=api.word,s=api.s,ws=E.ws(s,w.id),useT=ws&&ws.st>=4,sent=useT?transfer(w,ws.a):w.ex,he=useT?'':w.exHe;
  var target=sent.replace(/[.!?",]/g,'').split(/\s+/).filter(Boolean),placed=[],done=false,hints=0;
  api.stage.appendChild(UI.instr('בנו את המשפט באנגלית (משמאל לימין)','Build the sentence in English'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center'},he?h('b',{style:'font-size:1.3rem'},he):h('span',{class:'mute'},'משפט עם המילה: ',h('b',{class:'en'},w.en)),
    h('div',{class:'row',style:'gap:6px'},h('button',{class:'btn lite sm',onclick:function(){hints++;V.speak(sent,'en');}},ic('vol'),'השמע (רמז)'),h('button',{class:'btn lite sm',onclick:function(){hints++;V.speak(sent,'en',{slow:true});}},ic('snail'),'לאט'))));
  var line=h('div',{class:'dropline mt'}),bank=h('div',{class:'row wrapf center mt',style:'direction:ltr;gap:8px'});
  var chips=E.shuffle(target.map(function(t,i){return {t:t,i:i};}));
  function draw(){line.innerHTML='';if(!placed.length)line.appendChild(h('span',{class:'mute small',style:'direction:rtl;width:100%;text-align:center'},'לחצו על המילים לפי הסדר'));placed.forEach(function(c,k){line.appendChild(h('button',{class:'wchip in',onclick:function(){if(done)return;placed.splice(k,1);c.el.style.visibility='';draw();}},c.t));});}
  chips.forEach(function(c){c.el=h('button',{class:'wchip',onclick:function(){if(done||c.el.style.visibility==='hidden')return;EA.sfx('tap');c.el.style.visibility='hidden';placed.push(c);draw();if(placed.length===target.length){done=true;var ans=placed.map(function(p){return p.t;}).join(' '),ok=ans.toLowerCase()===target.join(' ').toLowerCase();line.style.borderColor=ok?'#16a34a':'#f59e0b';api.done({ok:ok,hints:hints,ans:ans});api.feedback(ok,ok?null:h('div',{class:'en small b',style:'text-align:left'},sent));V.speak(sent,'en');}}},c.t);bank.appendChild(c.el);});
  api.stage.appendChild(line);api.stage.appendChild(bank);draw();
};
/* 12. SOUNDPICK (pre-reader recall) — see the picture, hear three English words, tap the one that names it. No reading. */
A.soundpick=function(api){
  var w=api.word,s=api.s,HE='איך קוראים לזה באנגלית? הקשיבו ובחרו';
  api.stage.appendChild(UI.instr(HE,'Which one is it?',null,'🖼️ ➜ 👂 ➜ 👆'));
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center;gap:6px'},EA.hasArt(w.art)?h('div',{class:'hero-art sm pop-in'},h('span',{html:EA.art(w.art,'alive',w.en)})):null,h('b',{class:'heb'},UI.he(w))));
  var items=E.shuffle([w].concat(E.distractors(s,w,2))),cols=['#f97316','#8b5cf6','#06b6d4'],faces=['🦊','🐙','🐬'],locked=false,run=0;
  var g=h('div',{class:'sbubbles'});
  items.forEach(function(x,i){var b=h('button',{class:'sbub pop-in',style:'--c:'+cols[i]+';animation-delay:'+(i*.12)+'s'},h('span',{class:'face'},faces[i]),h('span',{class:'wave'},'🔊'));
    b.onclick=function(){if(locked)return;locked=true;run++;var ok=x.id===w.id;b.classList.add(ok?'ok':'no');if(ok)UI.burst(b);else Array.from(g.children)[items.indexOf(w)].classList.add('ok');
      Array.from(g.children).forEach(function(c){c.disabled=true;});api.done({ok:ok,ans:x.en});api.feedback(ok);};
    b.addEventListener('pointerenter',function(){if(!locked&&!b._heard){b._heard=1;}});
    x._b=b;g.appendChild(b);});
  function playAll(){var my=++run,i=0;(function nx(){if(my!==run||locked||i>=items.length){Array.from(g.children).forEach(function(c){c.classList.remove('talk');});return;}var b=items[i]._b;Array.from(g.children).forEach(function(c){c.classList.remove('talk');});b.classList.add('talk');V.speak(items[i].en,'en',{onEnd:function(){i++;setTimeout(nx,550);}});})();}
  api.stage.appendChild(g);
  api.stage.appendChild(h('div',{class:'row center mt'},h('button',{class:'btn lite',onclick:playAll},'🔁 שמעו שוב')));
  setTimeout(function(){UI.lead(HE,playAll);},300);
};
/* 13. HEARSENT (pre-reader usage) — hear the word inside a NEW sentence, tap the picture it talks about */
A.hearsent=function(api){
  var w=api.word,s=api.s,sent=transfer(w,w.id.length+(E.ws(s,w.id)||{a:0}).a),HE='הקשיבו למשפט — על מה הוא מדבר?';
  if(!EA.hasArt(w.art)){A.soundpick(api);return;}
  api.stage.appendChild(UI.instr(HE,'Listen to the sentence. What is it about?',null,'👂 💬 ➜ 👆'));
  var big=h('button',{class:'ear huge',onclick:function(){V.speak(sent,'en',{slow:s.skills.listening<1000});}},'💬');
  api.stage.appendChild(h('div',{class:'col center',style:'align-items:center;gap:8px'},big,h('button',{class:'ear slow sm',onclick:function(){V.speak(sent,'en',{slow:true});}},'🐢')));
  var items=E.shuffle([w].concat(E.distractors(s,w,2,true)));
  api.stage.appendChild(choiceGrid(api,items,function(x){return [h('span',{html:EA.art(x.art,'',x.en)})];},function(x){return x.id===w.id;}));
  setTimeout(function(){UI.lead(HE,function(){big.classList.add('talk');V.speak(sent,'en',{slow:s.skills.listening<1000,onEnd:function(){big.classList.remove('talk');}});});},300);
};
A.echo=A.discover;
EA.Session=Sess;EA.transfer=transfer;
})();
