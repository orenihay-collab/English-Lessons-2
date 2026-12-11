/* English Adventure 3.0 — interactive stories (reading) + real-life dialogs (speaking/usage) */
(function(){
var UI=EA.UI,h=UI.h,ic=UI.ic,E=EA.Engine,V=EA.Voice,S=EA.Store;
var LOOK={};EA.VOCAB.forEach(function(w){if(!/\s/.test(w.en))LOOK[w.en.toLowerCase()]=w;});
function lookup(tok){var t=tok.toLowerCase().replace(/[^a-z']/g,'');return LOOK[t]||LOOK[t.replace(/s$/,'')]||LOOK[t.replace(/es$/,'')]||null;}
function karaoke(text,onTap){var k=h('div',{class:'karaoke'});text.split(' ').forEach(function(x){var w=lookup(x);k.appendChild(h('span',{class:w?'tw':'',onclick:function(){V.speak(x.replace(/[^A-Za-z']/g,''),'en');if(w&&onTap)onTap(w);}},x));k.appendChild(document.createTextNode(' '));});return k;}
function play(k,text,slow){V.speak(text,'en',{slow:slow,onWord:function(i){Array.from(k.children).forEach(function(c,j){c.classList.toggle('hl',j===i);});},onEnd:function(){Array.from(k.children).forEach(function(c){c.classList.remove('hl');});}});}

UI.screens.read=function(r){
  var s=UI.kid();
  UI.page(r,'read',function(w){
    w.appendChild(h('h1',{},'סיפורים'));w.appendChild(h('p',{class:'mute mt'},E.pre(s)?'🎧 סיפורים להאזנה: נאבי מקריא כל משפט, ואתם מקשיבים ולוחצים על מילים כדי לשמוע אותן שוב. לא צריך לדעת לקרוא!':'כל משפט מוקרא באנגלית — אפשר ללחוץ על כל מילה מסומנת כדי לשמוע ולראות תרגום.'));
    var g=h('div',{class:'grid g3 mt2'});
    var KIND={adventure:'הרפתקה',reading:'קטע קריאה'};
    EA.STORIES.slice().sort(function(a,b){return (a.level||1)-(b.level||1);}).forEach(function(st){var wd=EA.WORLDS.find(function(x){return x.id===st.world;}),done=s.stories[st.id];
      g.appendChild(h('button',{class:'tile',onclick:function(){EA.sfx('open');UI.go('story',{id:st.id});}},
        h('div',{class:'row between'},h('span',{html:EA.art(wd.art,'',wd.en).replace('<svg','<svg style="width:52px;height:52px"')}),done!=null?h('span',{class:'pill',style:'color:#86efac'},ic('check'),done+'/'+(st.q.length||1)):h('span',{class:'pill'},(KIND[st.kind]?KIND[st.kind]+' · ':'')+'רמה '+st.level+(st.cefr?' · '+st.cefr:''))),
        h('b',{style:'font-size:1.15rem'},st.he),h('span',{class:'en small mute',style:'text-align:left'},st.en),h('span',{class:'small mute'},st.lines.length+(st.kind==='reading'?' פסקאות · ':' משפטים · ')+st.q.length+' שאלות')));});
    w.appendChild(g);
  });
};
UI.screens.story=function(r,p){
  var s=UI.kid(),st=EA.STORIES.find(function(x){return x.id===p.id;}),i=0,showHe=s.hebrewSupport!=='low';
  UI.page(r,'read',function(w){
    var box=h('div',{class:'stage'});w.appendChild(h('div',{class:'row between mb'},h('button',{class:'btn ghost sm',onclick:function(){UI.go('read');}},ic('back'),'לסיפורים'),h('h2',{},st.he)));w.appendChild(box);
    var info=h('div',{class:'small',style:'min-height:28px;margin-top:10px'});
    function page(){
      box.innerHTML='';var L=st.lines[i];
      box.appendChild(UI.instr((E.pre(s)?'מקשיבים':'קראו והקשיבו')+' · משפט '+(i+1)+' מתוך '+st.lines.length,st.en,h('button',{class:'spk',onclick:function(){showHe=!showHe;page();}},showHe?'הסתר עברית':'הצג עברית')));
      var k=karaoke(L.en,function(wd){info.innerHTML='';info.appendChild(h('span',{},h('b',{class:'en'},wd.en),' = ',h('b',{},UI.he(wd))));});
      box.appendChild(h('div',{style:'padding:20px;border-radius:20px;background:#f8fafc;border:1px solid #e2e8f0'},k,showHe?h('p',{class:'mute mt'},L.he):null,info));
      var chosen=!L.choices;
      if(L.choices){var cbox=h('div',{class:'choices mt'});L.choices.forEach(function(c){var b=h('button',{class:'choice'},h('span',{class:'en hw'},c.en),showHe&&c.he?h('span',{class:'small mute'},c.he):null,h('span',{class:'spk en',onclick:function(e){e.stopPropagation();V.speak(c.en,'en');}},'🔊'));b.onclick=function(){EA.sfx('ok');chosen=true;cbox.innerHTML='';var rk=karaoke(c.reEn||c.en);cbox.appendChild(h('div',{style:'padding:16px;border-radius:16px;background:#ecfdf5;border:1px solid #a7f3d0'},rk,showHe&&c.reHe?h('p',{class:'small mt'},c.reHe):null));play(rk,c.reEn||c.en);if(nextBtn)nextBtn.disabled=false;};cbox.appendChild(b);});box.appendChild(cbox);}
      var nextBtn;
      box.appendChild(h('div',{class:'row wrapf mt',style:'gap:8px'},h('button',{class:'btn pri',onclick:function(){play(k,L.en);}},ic('play'),'הקרא'),h('button',{class:'btn lite',onclick:function(){play(k,L.en,true);}},ic('snail'),'לאט'),
        E.canSpeak(s)?h('button',{class:'btn lite',onclick:function(){var b=this;b.disabled=true;info.textContent='מקשיבים — קראו את המשפט בקול...';V.listen(L.en,function(t,sc){b.disabled=false;info.innerHTML=sc>=65?'<b style="color:#15803d">קריאה נהדרת! '+sc+'%</b>':'שמעתי '+sc+'% מהמשפט — נסו שוב, לאט וברור.';if(sc>=65){EA.sfx('ok');s.counters.speaks=(s.counters.speaks||0)+1;S.save(s.id);}},function(){b.disabled=false;info.textContent='המיקרופון לא זמין כרגע.';});}},ic('mic'),'אני קורא בקול'):null,
        h('div',{class:'grow'}),
        i>0?h('button',{class:'btn lite',onclick:function(){i--;page();}},'הקודם'):null,
        (nextBtn=h('button',{class:'btn go',onclick:function(){i++;if(i<st.lines.length)page();else quiz();}},i+1<st.lines.length?'הבא':(st.q.length?'לשאלות':'סיום'),ic('back')))));
      if(!chosen)nextBtn.disabled=true;
      setTimeout(function(){play(k,L.en);},250);
    }
    function quiz(){
      var qi=0,score=0;
      if(!st.q.length){end();return;}
      function q(){
        box.innerHTML='';var Q=st.q[qi];
        box.appendChild(UI.instr(Q.he,Q.en));
        var g=h('div',{class:'choices'}),locked=false;
        var pics=E.pre(s)&&Q.a.every(function(t){var x=EA.VOCAB.find(function(v){return v.en.toLowerCase()===String(t).toLowerCase();});return x&&EA.hasArt(x.art);});
        Q.a.map(function(t,j){return {t:t,j:j};}).forEach(function(o){var vw=pics&&EA.VOCAB.find(function(v){return v.en.toLowerCase()===String(o.t).toLowerCase();});var b=h('button',{class:'choice'},vw?h('span',{html:EA.art(vw.art,'',vw.en)}):h('span',{class:'en hw'},o.t),h('span',{class:'spk en',onclick:function(e){e.stopPropagation();V.speak(o.t,'en');}},'🔊'));b.onclick=function(){if(locked)return;locked=true;var ok=o.j===Q.ok;if(ok){score++;UI.burst(b);}b.classList.add(ok?'ok':'no');if(!ok)g.children[Q.ok].classList.add('ok');EA.sfx(ok?'ok':'no');V.speak(Q.a[Q.ok],'en');
          if(!ok&&Q.why)box.appendChild(h('p',{class:'small mt',style:'padding:10px 14px;border-radius:12px;background:#fef3c7'},Q.why));
          setTimeout(function(){qi++;if(qi<st.q.length)q();else end();},!ok&&Q.why?2600:1300);};g.appendChild(b);});
        box.appendChild(g);setTimeout(function(){V.speak(Q.en,'en');},200);
      }
      function end(){
        var prev=s.stories[st.id];s.stories[st.id]=Math.max(prev||0,score);
        st.words.forEach(function(id){var wd=EA.WORD[id];if(wd&&E.ws(s,id)&&E.ws(s,id).st>0)E.record(s,wd,'story',{ok:score>=Math.ceil(st.q.length*0.6)});});
        s.xp+=score*8;E.checkBadges(s);S.save(s.id);EA.sfx('win');UI.confetti();
        box.innerHTML='';box.appendChild(h('div',{class:'col center',style:'align-items:center'},h('div',{html:EA.navi('cheer')}),h('h1',{style:'color:#1b1f4b'},'סיימת את הסיפור!'),h('p',{},st.q.length?'ענית נכון על '+score+' מתוך '+st.q.length+' שאלות':'כל הכבוד על הקריאה!'),
          h('div',{class:'row'},h('button',{class:'btn go',onclick:function(){UI.go('read');}},'לסיפור הבא'),h('button',{class:'btn lite',onclick:function(){i=0;page();}},ic('refresh'),'לקרוא שוב'))));
      }
      q();
    }
    page();
  });
};

/* ---------- dialogs ---------- */
UI.screens.talk=function(r){
  var s=UI.kid();
  UI.page(r,'talk',function(w){
    w.appendChild(h('h1',{},'שיחות אמיתיות'));w.appendChild(h('p',{class:'mute mt'},'מתרגלים מצבים מהחיים: להזמין, להכיר, לשאול דרך. אפשר גם לענות בקול!'));
    var g=h('div',{class:'grid g2 mt2'});
    EA.DIALOGS.forEach(function(d){var wd=EA.WORLDS.find(function(x){return x.id===d.world;});
      g.appendChild(h('button',{class:'tile',onclick:function(){EA.sfx('open');UI.go('dialog',{id:d.id});}},h('div',{class:'row'},h('span',{html:EA.art(wd.art,'',wd.en).replace('<svg','<svg style="width:52px;height:52px"')}),h('div',{class:'grow'},h('b',{style:'font-size:1.1rem'},d.he),h('div',{class:'en small mute'},d.en)),s.dialogs[d.id]?h('span',{class:'pill',style:'color:#86efac'},ic('check'),'הושלם'):null),h('span',{class:'small mute'},'עם '+d.npcHe+' · '+d.steps.length+' שלבים')));});
    w.appendChild(g);
  });
};
UI.screens.dialog=function(r,p){
  var s=UI.kid(),d=EA.DIALOGS.find(function(x){return x.id===p.id;}),i=0,good=0;
  UI.page(r,'talk',function(w){
    var box=h('div',{class:'stage'});w.appendChild(h('div',{class:'row between mb'},h('button',{class:'btn ghost sm',onclick:function(){UI.go('talk');}},ic('back'),'לשיחות'),h('h2',{},d.he)));w.appendChild(box);
    var chat=h('div',{class:'col',style:'gap:12px'});
    function bub(who,en,he){var me=who==='me';return h('div',{style:'align-self:'+(me?'flex-start':'flex-end')+';max-width:82%;padding:12px 16px;border-radius:18px;'+(me?'background:#1b1f4b;color:#fff':'background:#e0f2fe;color:#0c4a6e')},h('div',{class:'tiny',style:'opacity:.7'},me?s.nameHe:d.npcHe),h('div',{class:'en b',style:'text-align:left'},en),he?h('div',{class:'small',style:'opacity:.8'},he):null);}
    box.appendChild(chat);var area=h('div',{class:'mt'});box.appendChild(area);
    function step(){
      var St=d.steps[i];chat.appendChild(bub('npc',St.npc,s.hebrewSupport!=='low'?St.npcHe:''));if(!E.pre(s))V.speak(St.npc,'en');
      area.innerHTML='';area.appendChild(UI.instr('המשימה: '+St.goal,'Choose the best answer',null,'👂 ➜ 💬 ➜ 👆'));var pre=E.pre(s);
      var opts=E.shuffle(St.opts.map(function(o){return {en:o.en.replace('{name}',s.name),he:o.he,ok:o.ok};}));var locked=false,tries=0;
      var g=h('div',{class:'col'});
      opts.forEach(function(o){var b=h('button',{class:'choice',style:'flex-direction:row;justify-content:space-between'},h('span',{class:'en',style:'text-align:left'},o.en),h('span',{class:'spk en',onclick:function(e){e.stopPropagation();V.speak(o.en,'en');}},ic('vol')));
        b.onclick=function(){if(locked)return;tries++;if(o.ok){locked=true;b.classList.add('ok');if(tries===1)good++;EA.sfx('ok');chat.appendChild(bub('me',o.en));V.speak(o.en,'en');sayIt(o.en);}else{b.classList.add('no');b.disabled=true;EA.sfx('no');UI.toast('זה לא מתאים לשיחה — נסו תשובה אחרת');}};g.appendChild(b);});
      area.appendChild(g);
      if(pre){Array.from(g.children).forEach(function(b,k){b.classList.add('dopt');b.style.setProperty('--c',['#f97316','#8b5cf6','#06b6d4','#22c55e'][k%4]);b.insertBefore(h('span',{class:'dnum'},['🦊','🐙','🐬','🐢'][k%4]),b.firstChild);if(opts[k].he)b.appendChild(h('span',{class:'dhe'},opts[k].he));});
        function seq(k){if(locked||k>=opts.length||!document.body.contains(g)){Array.from(g.children).forEach(function(c){c.classList.remove('talk');});return;}Array.from(g.children).forEach(function(c){c.classList.remove('talk');});g.children[k].classList.add('talk');V.speak(opts[k].en,'en',{onEnd:function(){setTimeout(function(){seq(k+1);},500);}});}
        V.speak(St.npc,'en',{onEnd:function(){setTimeout(function(){seq(0);},600);}});}
    }
    function sayIt(line){
      area.innerHTML='';var res=h('div',{class:'small'});
      var cont=h('button',{class:'btn go',onclick:function(){i++;if(i<d.steps.length)step();else end();}},i+1<d.steps.length?'המשך בשיחה':'סיום השיחה',ic('back'));
      if(E.canSpeak(s)){var mic=h('button',{class:'mic',style:'width:72px;height:72px'},ic('mic'));mic.onclick=function(){mic.classList.add('on');V.listen(line,function(t,sc){mic.classList.remove('on');if(sc>=65){res.innerHTML='<b style="color:#15803d">אמרת את זה מצוין! '+sc+'%</b>';EA.sfx('ok');s.counters.speaks=(s.counters.speaks||0)+1;S.save(s.id);}else res.textContent='שמעתי '+sc+'% — נסו שוב, או המשיכו.';},function(){mic.classList.remove('on');res.textContent='המיקרופון לא זמין.';});};
        area.appendChild(h('div',{class:'row wrapf',style:'gap:14px'},mic,h('div',{class:'grow'},h('b',{},'בונוס: אמרו את התשובה בקול'),res),cont));}
      else area.appendChild(h('div',{class:'row'},h('div',{class:'grow'}),cont));
    }
    function end(){
      s.dialogs[d.id]=Math.max(s.dialogs[d.id]||0,good);
      d.words.forEach(function(id){var wd=EA.WORD[id];if(wd&&E.ws(s,id)&&E.ws(s,id).st>0)E.record(s,wd,'dialog',{ok:good===d.steps.length});});
      s.xp+=20+good*5;E.checkBadges(s);S.save(s.id);EA.sfx('win');UI.confetti();
      area.innerHTML='';area.appendChild(h('div',{class:'col center',style:'align-items:center'},h('div',{html:EA.navi('cheer')}),h('h2',{style:'color:#1b1f4b'},'שיחה מצוינת!'),h('p',{},good+' מתוך '+d.steps.length+' תשובות בניסיון הראשון'),h('button',{class:'btn go',onclick:function(){UI.go('talk');}},'לשיחה הבאה')));
    }
    step();
  });
};
})();
