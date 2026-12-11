/* English Adventure 3.0 — arcade: Balloon Pop (listening), Memory Match (vocab), Meteor Defense (reading) */
(function(){
var UI=EA.UI,h=UI.h,ic=UI.ic,E=EA.Engine,V=EA.Voice,S=EA.Store;
/* game words: prefer words already met (games strengthen, they do not prove mastery) */
function gameWords(s,n,needArt){
  var met=EA.VOCAB.filter(function(w){var x=s.words[w.id];return x&&x.st>0&&(!needArt||EA.hasArt(w.art));});
  var more=E.track(s).map(function(id){return EA.WORD[id];}).filter(function(w){return (!s.words[w.id]||!s.words[w.id].st)&&(!needArt||EA.hasArt(w.art));});
  var pool=E.shuffle(met).concat(more),out=[],arts={};
  pool.forEach(function(w){if(out.length>=n)return;if(needArt&&arts[w.art])return;arts[w.art]=1;out.push(w);});
  return out;
}
function rec(s,w,ok,label){var x=E.ws(s,w.id);if(x&&x.st>0)E.record(s,w,'game',{ok:ok,ans:label});}
function hud(score,lives,label){return h('div',{class:'row between',style:'position:absolute;top:12px;inset-inline:12px;z-index:5'},h('span',{class:'pill'},label),h('div',{class:'row'},lives!=null?h('span',{class:'stat'},'❤ '+lives):null,h('span',{class:'stat'},ic('star'),h('span',{class:'num'},score))));}
UI.screens.play=function(r){
  UI.page(r,'play',function(w){
    w.appendChild(h('h1',{},'ארקייד משחקים'));w.appendChild(h('p',{class:'mute mt'},'משחקים מחזקים את המילים שכבר פגשתם. שליטה אמיתית מוכחת במשימות — אבל כאן כיף להתאמן!'));
    var G=[['balloon','פיצוץ בלונים','Balloon Pop','מקשיבים למילה ומפוצצים את הבלון הנכון','#38bdf8','vol'],['memory','קלפי זיכרון','Memory Match','מוצאים זוגות של צליל ותמונה','#22c55e','spark'],['meteor','מגן המטאורים','Meteor Defense','שומעים את המילה ועוצרים את המטאור בזמן','#f43f5e','flame']];
    w.appendChild(h('div',{class:'grid g3 mt2'},G.map(function(g){return h('div',{class:'card col',style:'background:linear-gradient(160deg,'+g[4]+'30,#101836)'},h('div',{class:'row between'},h('div',{class:'tile',style:'padding:10px;color:'+g[4]},ic(g[5])),h('span',{class:'en small mute'},g[2])),h('h2',{},g[1]),h('p',{class:'small mute'},g[3]),h('button',{class:'btn pri',onclick:function(){EA.sfx('open');UI.go('game',{g:g[0]});}},ic('play'),'שחק'));})));
  });
};
UI.screens.game=function(r,p){
  var s=UI.kid();
  UI.page(r,'play',function(w){
    w.appendChild(h('div',{class:'row between mb'},h('button',{class:'btn ghost sm',onclick:function(){clean();UI.go('play');}},ic('back'),'לארקייד'),h('span',{class:'small mute'},'משחקים מחזקים מילים שכבר פגשתם')));
    var box=h('div',{class:'gamebox'});w.appendChild(box);var timers=[];function clean(){timers.forEach(clearInterval);timers=[];V.stop();}UI.leave=clean;
    function done(score,total,title){clean();s.xp+=score;E.checkBadges(s);S.save(s.id);EA.sfx('win');UI.confetti();box.innerHTML='';box.className='gamebox card';
      box.appendChild(h('div',{class:'col center',style:'align-items:center;padding:30px'},h('div',{html:EA.navi('cheer')}),h('h1',{},title),h('p',{class:'num xb',style:'font-size:2rem;color:#fbbf24'},'+'+score),h('p',{class:'mute'},total),h('div',{class:'row'},h('button',{class:'btn go',onclick:function(){UI.go('game',{g:p.g});}},ic('refresh'),'שוב'),h('button',{class:'btn ghost',onclick:function(){UI.go('play');}},'משחק אחר'))));}
    ({balloon:balloon,memory:memory,meteor:meteor})[p.g]();
    /* ---- BALLOON POP ---- */
    function balloon(){
      box.className='gamebox sky';var words=gameWords(s,14,true),round=0,score=0,lives=3,R=8,cols=['#3b82f6','#22c55e','#f59e0b','#a855f7'];
      if(words.length<4){box.appendChild(h('p',{style:'padding:40px'},'צריך עוד כמה מילים — שחקו קודם במשימת היום.'));return;}
      function wave(){
        box.innerHTML='';if(round>=R||lives<=0){done(score,round+' גלים · '+(3-lives)+' פספוסים','בלונים מעולים!');return;}
        var target=words[round%words.length],opts=E.shuffle([target].concat(E.shuffle(words.filter(function(x){return x.id!==target.id;})).slice(0,3)));
        box.appendChild(hud(score,lives,'גל '+(round+1)+'/'+R));
        box.appendChild(h('div',{style:'position:absolute;top:56px;inset-inline:0;display:flex;justify-content:center;z-index:5'},h('button',{class:'btn warm',onclick:function(){V.speak(target.en,'en');}},ic('vol'),'השמע שוב')));
        var locked=false;
        opts.forEach(function(o,i){
          var b=h('div',{class:'balloon',style:'left:'+(8+i*23)+'%'},h('div',{class:'bb',style:'background:'+cols[i]},h('div',{class:'cir',html:EA.art(o.art,'',o.en)})),h('div',{class:'str'}));
          var y=-160,sp=.55+Math.random()*.35+(s.skills.listening>1100?.3:0);
          var tm=setInterval(function(){y+=sp;b.style.bottom=y+'px';if(y>box.clientHeight+20){clearInterval(tm);if(!locked&&o.id===target.id){locked=true;lives--;rec(s,target,false,'balloon');EA.sfx('no');setTimeout(function(){round++;wave();},500);}}},16);timers.push(tm);
          b.onclick=function(){if(locked)return;var ok=o.id===target.id;if(ok){locked=true;EA.sfx('pop');var bm=h('div',{class:'boom',style:'left:'+b.style.left+';bottom:'+(y+30)+'px'});box.appendChild(bm);b.style.visibility='hidden';score+=10;rec(s,target,true,'balloon');V.speak(target.en,'en');UI.float('+10');setTimeout(function(){clean();round++;wave();},900);}else{EA.sfx('no');b.style.opacity='.35';lives--;rec(s,target,false,'balloon');if(lives<=0){locked=true;setTimeout(wave,600);}else box.firstChild.replaceWith(hud(score,lives,'גל '+(round+1)+'/'+R));}};
          box.appendChild(b);});
        setTimeout(function(){V.speak(target.en,'en');},200);
      }
      wave();
    }
    /* ---- MEMORY MATCH ---- */
    function memory(){
      box.className='gamebox card';box.style.padding='18px';var words=gameWords(s,6,true),cards=[],open=[],matched=0,moves=0,lock=false;
      words.forEach(function(wd){cards.push({w:wd,k:'en'});cards.push({w:wd,k:'art'});});cards=E.shuffle(cards);
      var info=h('div',{class:'row between mb'},h('b',{},'מצאו 6 זוגות: מילה + תמונה'),h('span',{class:'stat'},'מהלכים: ',h('span',{class:'num'},'0')));box.appendChild(info);
      var g=h('div',{class:'grid g4',style:'gap:10px'});box.appendChild(g);
      cards.forEach(function(c){var el=h('button',{class:'mcard'},h('div',{class:'in'},h('div',{class:'fa'},h('span',{html:EA.navi('idle').replace('navi-svg alive','navi-svg')})),h('div',{class:'ba'},c.k==='en'?(E.pre(s)?h('span',{style:'font-size:2.6rem'},'🔊'):h('b',{class:'en',style:'font-size:1.4rem'},c.w.en)):h('span',{html:EA.art(c.w.art,'',c.w.en)}))));c.el=el;
        el.onclick=function(){if(lock||el.classList.contains('f'))return;EA.sfx('flip');el.classList.add('f');if(c.k==='en')V.speak(c.w.en,'en');open.push(c);
          if(open.length===2){moves++;info.lastChild.lastChild.textContent=moves;var a=open[0],b=open[1];open=[];
            if(a.w.id===b.w.id){matched++;EA.sfx('combo',matched);a.el.classList.add('m');b.el.classList.add('m');rec(s,a.w,true,'memory');V.speak(a.w.en,'en');if(matched===6)setTimeout(function(){done(Math.max(20,90-moves*3),moves+' מהלכים','זיכרון של אלופים!');},800);}
            else{lock=true;setTimeout(function(){a.el.classList.remove('f');b.el.classList.remove('f');lock=false;},900);}}};g.appendChild(el);});
    }
    /* ---- METEOR DEFENSE ---- */
    function meteor(){
      box.className='gamebox';box.style.background='linear-gradient(180deg,#070b1e,#10183d)';var words=gameWords(s,12,E.pre(s)),round=0,score=0,lives=3,R=8;
      function wave(){
        box.innerHTML='';if(round>=R||lives<=0){done(score,round+' מטאורים','המגן החזיק מעמד!');return;}
        var pre=E.pre(s),t=words[round%words.length],opts=E.shuffle([t].concat(E.distractors(s,t,2,pre)));if(pre)setTimeout(function(){V.speak(t.en,'en');},300);
        box.appendChild(hud(score,lives,'מטאור '+(round+1)+'/'+R));
        var y=8,x=20+Math.random()*60,met=h('div',{style:'position:absolute;left:'+x+'%;top:8%;transform:translateX(-50%);padding:12px 20px;border-radius:18px;background:linear-gradient(135deg,#f43f5e,#f97316);box-shadow:0 0 30px rgba(244,63,94,.6);z-index:3'},pre?h('button',{style:'font-size:2.4rem;background:none;color:#fff',onclick:function(){V.speak(t.en,'en');}},'🔊'):h('b',{class:'en',style:'font-size:1.6rem'},t.en));
        box.appendChild(met);box.appendChild(h('div',{style:'position:absolute;bottom:96px;inset-inline:0;height:6px;background:linear-gradient(90deg,transparent,#38bdf8,transparent);opacity:.7'}));
        var row=h('div',{class:'row center',style:'position:absolute;bottom:18px;inset-inline:0;gap:10px;padding:0 12px;z-index:4'}),locked=false;
        var speed=(.28+round*.02)*(s.skills.reading>1100?1.25:1);
        var tm=setInterval(function(){y+=speed;met.style.top=y+'%';if(y>=68&&!locked){locked=true;clearInterval(tm);lives--;EA.sfx('no');rec(s,t,false,'meteor');met.style.filter='grayscale(1)';UI.toast(t.en+' = '+t.he);setTimeout(function(){round++;wave();},1100);}},60);timers.push(tm);
        opts.forEach(function(o){row.appendChild(h('button',{class:'btn ghost',style:'font-size:1.1rem;flex:1;max-width:220px;background:#15204b',onclick:function(){if(locked)return;if(o.id===t.id){locked=true;clearInterval(tm);EA.sfx('pop');score+=10+Math.max(0,Math.round(60-y)/4|0);rec(s,t,true,'meteor');met.style.transition='transform .4s,opacity .4s';met.style.transform='translateX(-50%) scale(1.8)';met.style.opacity='0';V.speak(t.en,'en');setTimeout(function(){round++;wave();},700);}else{EA.sfx('no');this.disabled=true;this.style.opacity='.4';}}},pre?h('span',{html:EA.art(o.art,'',o.en).replace('<svg','<svg style="width:64px;height:64px"')}):o.he));});
        box.appendChild(row);
      }
      wave();
    }
  });
};
})();
