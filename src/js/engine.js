/* English Adventure 3.0 — evidence-based mastery + multi-skill adaptive engine
 * PRD 3.0: game success is not mastery. A word is MASTERED only after:
 *   recognition (x2) -> independent recall -> use in a NEW context -> delayed recall/use (7+ days after first recall, no recent error).
 * Difficulty adapts per skill (Elo ratings for listening/reading/speaking/writing/vocab), from many activity types. */
(function(){
var DAY=864e5,MIN=6e4;
var INT=[0,1,2,4,7,14,30,60];
var STAGES=[
  {k:'new',he:'חדשה',en:'New',c:'#94a3b8',kid:'עוד לא פגשנו'},
  {k:'intro',he:'נחשפה',en:'Introduced',c:'#38bdf8',kid:'פגשתי'},
  {k:'recog',he:'מזהה',en:'Recognizes',c:'#6366f1',kid:'אני מזהה'},
  {k:'recall',he:'שולף לבד',en:'Recalls',c:'#a855f7',kid:'אני זוכר לבד'},
  {k:'use',he:'משתמש בהקשר',en:'Uses',c:'#14b8a6',kid:'אני משתמש'},
  {k:'master',he:'שליטה מלאה',en:'Mastered',c:'#22c55e',kid:'אני שולט!'}
];
var ACT={
  discover:{kind:'intro',skill:'vocab',base:0,he:'גילוי מילה',en:'Discover'},
  picture:{kind:'rec',skill:'vocab',base:850,he:'מילה ותמונה',en:'Picture Match'},
  listen:{kind:'rec',skill:'listening',base:950,he:'הקשבה',en:'Listen & Choose'},
  meaning:{kind:'rec',skill:'reading',base:950,he:'מה הפירוש',en:'Meaning'},
  reverse:{kind:'rec',skill:'vocab',base:1020,he:'מעברית לאנגלית',en:'Hebrew → English'},
  phonics:{kind:'rec',skill:'listening',base:820,he:'צליל פותח',en:'First Sound'},
  tiles:{kind:'recall',skill:'writing',base:1060,he:'בניית מילה',en:'Spell It'},
  type:{kind:'recall',skill:'writing',base:1220,he:'כתיבה מהזיכרון',en:'Write It'},
  speak:{kind:'recall',skill:'speaking',base:1120,he:'אמור מהזיכרון',en:'Say It'},
  echo:{kind:'speak',skill:'speaking',base:900,he:'חזרה בקול',en:'Repeat'},
  cloze:{kind:'use',skill:'reading',base:1110,he:'מילה בהקשר חדש',en:'New Context'},
  sentence:{kind:'use',skill:'reading',base:1160,he:'בניית משפט',en:'Build a Sentence'},
  story:{kind:'use',skill:'reading',base:1100,he:'סיפור',en:'Story'},
  dialog:{kind:'use',skill:'speaking',base:1100,he:'שיחה',en:'Dialog'},
  game:{kind:'rec',skill:'listening',base:900,he:'משחק',en:'Game'},
  /* pre-reader activities: no reading required */
  soundpick:{kind:'recall',skill:'vocab',base:1000,he:'איך קוראים לזה?',en:'Which Sound?'},
  hearsent:{kind:'use',skill:'listening',base:1060,he:'מקשיבים למשפט',en:'Listen to a Sentence'}
};
var E={STAGES:STAGES,ACT:ACT,INT:INT,DAY:DAY};
function today(){return EA.Store.today();}
function ws(s,id,create){var w=s.words[id];if(!w&&create){w=s.words[id]={st:0,box:0,due:0,ev:{rec:0,recall:0,firstRecall:0,speak:0,use:0},a:0,e:0,lastErr:0,boxDay:'',review:false,seen:0,last:0};}return w;}
E.ws=ws;
E.multi=function(word){return /\s/.test(word.en);};
E.itemDiff=function(word,act){return (ACT[act].base||900)+(word.d-1)*120+(word.en.length>7?60:0);};
E.expected=function(r,d){return 1/(1+Math.pow(10,(d-r)/400));};
/* pre-reader: the child cannot read English words yet — every task must work by sound and picture */
E.pre=function(s){return !s||!s.reader;};
E.canSpeak=function(s){return EA.Voice.canListen()&&!s._noMic&&s.mic!==false;};

/* ---- recording an answer: updates evidence, stage, schedule, skill rating, log ---- */
E.record=function(s,word,act,res){
  var now=Date.now(),a=ACT[act]||ACT.game,w=ws(s,word.id,true),st0=w.st,kind=a.kind,ok=!!res.ok,h=res.hints||0;
  w.a++;w.last=now;if(!w.seen)w.seen=now;var xp=0;
  if(kind==='intro'){if(w.st<1)w.st=1;w.due=now+8*MIN;xp=5;}
  else if(ok&&!h){
    if(kind==='rec'){w.ev.rec++;if(w.st<1)w.st=1;if(w.st<2&&w.ev.rec>=2)w.st=2;}
    if(kind==='speak'){w.ev.speak=now;if(w.st<1)w.st=1;}
    if(kind==='recall'){if(!w.ev.firstRecall)w.ev.firstRecall=now;w.ev.recall=now;if(act==='speak')w.ev.speak=now;if(w.st<3)w.st=3;w.ev.rec=Math.max(w.ev.rec,2);}
    if(kind==='use'){w.ev.use=now;if(w.st>=3&&w.st<4)w.st=4;}
    if((kind==='recall'||kind==='use')&&w.st>=4&&w.ev.use&&w.ev.firstRecall&&now-w.ev.firstRecall>=7*DAY&&(!w.lastErr||now-w.lastErr>=7*DAY))w.st=5;
    if(kind==='recall'||kind==='use')w.review=false;
    if(w.boxDay!==today()&&kind!=='speak'){w.box=Math.min(7,w.box+1);w.boxDay=today();}
    w.due=w.box?now+INT[w.box]*DAY:now+10*MIN;
    xp=10;
  }else if(ok){
    if(kind==='rec')w.ev.rec+=.5;w.due=now+DAY;xp=6;
  }else{
    w.e++;w.lastErr=now;w.box=Math.max(0,w.box-2);
    if(w.st>=4){w.st=3;w.review=true;}else if(w.st===3)w.review=true;
    w.due=now+3*MIN;xp=1;
  }
  if(w.st>st0)xp+=5*(w.st-st0);
  /* Elo skill update (evidence from many activity types, not a lucky streak) */
  if(kind!=='intro'){
    var n=(s.skillN=s.skillN||{})[a.skill]=((s.skillN||{})[a.skill]||0)+1;
    var K=n<30?40:24,D=E.itemDiff(word,act),R=s.skills[a.skill],out=ok?(h?.6:1):0;
    s.skills[a.skill]=Math.round(R+K*(out-E.expected(R,D)));
    if(a.skill!=='vocab')s.skills.vocab=Math.round(s.skills.vocab+K*.35*(out-E.expected(s.skills.vocab,D)));
  }
  s.xp+=xp;if(ok&&!h)s.stars+=1;
  var d=s.days[today()]=s.days[today()]||{n:0,ok:0,ms:0};d.n++;if(ok)d.ok++;d.ms+=Math.min(res.ms||0,120000);
  var ev={id:'e'+now.toString(36)+Math.random().toString(36).slice(2,6),t:now,w:word.id,act:act,ok:ok?1:0,h:h,ms:res.ms||0,st0:st0,st1:w.st,due:w.due,ans:res.ans?String(res.ans).slice(0,60):''};
  s.log.push(ev);
  EA.Store.event({event_id:ev.id,user_id:s.id,word_id:word.id,word_english:word.en,word_hebrew:word.he,world_id:word.world,activity_type:act,evidence_kind:kind,is_correct:ok,hints:h,response_time_ms:ev.ms,prev_stage:STAGES[st0].k,new_stage:STAGES[w.st].k,next_review:new Date(w.due).toISOString(),answer:ev.ans,timestamp:new Date(now).toISOString()});
  return {xp:xp,stageUp:w.st>st0,stage:w.st,st0:st0};
};

/* ---- which activity does this word need next? (evidence ladder) ---- */
E.nextAct=function(s,word){
  var w=ws(s,word.id),art=EA.hasArt(word.art),multi=E.multi(word),r=s.skills,pick=function(arr){arr=arr.filter(Boolean);return arr[(w?w.a:0)%arr.length];};
  if(!w||w.st===0)return 'discover';
  if(E.pre(s)){
    if(w.st===1)return pick([art&&'listen',word.cat==='phonics'&&art&&'phonics',art&&'listen',!art&&'soundpick']);
    if(w.st===2||w.review)return pick([E.canSpeak(s)&&'speak','soundpick']);
    if(w.st===3)return 'hearsent';
    return pick([E.canSpeak(s)&&'speak','soundpick','hearsent']);
  }
  var young=!s.typing;
  if(w.st===1){
    if(young)return pick([art&&'picture','listen',word.cat==='phonics'&&'phonics',art&&'listen']);
    return pick([art?'picture':'meaning','listen','reverse',!art&&'meaning']);
  }
  if(w.st===2||w.review){
    var opts=[];
    if(!multi&&word.en.length<=9)opts.push('tiles');
    if(s.typing&&!multi&&r.writing>=E.itemDiff(word,'type')-160)opts.push('type');
    if(s.typing&&multi)opts.push('type');
    if(E.canSpeak(s))opts.push('speak');
    if(!opts.length)opts.push(multi?'reverse':'tiles');
    return pick(opts);
  }
  if(w.st===3)return pick(young?['cloze',word.ex.split(' ').length<=6&&'sentence']:['sentence','cloze']);
  /* st 4/5: delayed checks alternate retrieval and use */
  return pick([!multi&&word.en.length<=9&&'tiles',s.typing&&'type',E.canSpeak(s)&&'speak','cloze','sentence']);
};

/* ---- track (each child has a different path) ---- */
E.track=function(s){
  if(s._track)return s._track;var t=EA.TRACKS[s.id],out=[],pre=E.pre(s);
  /* pre-readers learn only words that can be shown as a picture, single words first */
  [1,2,3].forEach(function(d){t.cats.forEach(function(c){EA.VOCAB.forEach(function(w){if(w.cat===c&&w.d===d&&(!pre||(EA.hasArt(w.art)&&!E.multi(w))))out.push(w.id);});});});
  Object.defineProperty(s,'_track',{value:out,enumerable:false,configurable:true});return out;
};
E.distractors=function(s,word,n,needArt){
  var pool=EA.VOCAB.filter(function(x){return x.id!==word.id&&x.he!==word.he&&x.en.toLowerCase()!==word.en.toLowerCase()&&(!needArt||(EA.hasArt(x.art)&&x.art!==word.art));});
  var same=pool.filter(function(x){return x.cat===word.cat;}),other=pool.filter(function(x){return x.cat!==word.cat;});
  var out=[],seenArt={};seenArt[word.art]=1;
  shuffle(same).concat(shuffle(other)).forEach(function(x){if(out.length>=n)return;if(needArt&&seenArt[x.art])return;seenArt[x.art]=1;out.push(x);});
  return out;
};
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
E.shuffle=shuffle;
/* number of choices adapts to the child's rating for that skill */
E.nChoices=function(s,word,act){var R=s.skills[ACT[act].skill],D=E.itemDiff(word,act);var p=E.expected(R,D);return p>.82?4:p>.6?3:3;};

/* ---- daily mission planner: reviews due + words in progress + new words from the child's track ---- */
E.plan=function(s,o){
  o=o||{};var now=Date.now(),target=o.size||s.dailyTasks,track=E.track(s);
  var inWorld=function(id){return !o.world||EA.WORD[id].world===o.world;};
  if(o.only){return o.only.map(function(id){var w=EA.WORD[id];return {w:w,act:E.nextAct(s,w)};}).slice(0,target);}
  var started=Object.keys(s.words).filter(function(id){return s.words[id].st>0&&EA.WORD[id]&&inWorld(id);});
  var due=started.filter(function(id){return s.words[id].due<=now;}).sort(function(a,b){var A=s.words[a],B=s.words[b];return (B.review-A.review)||(A.due-B.due);});
  var prog=started.filter(function(id){var w=s.words[id];return w.st<4&&due.indexOf(id)<0;}).sort(function(a,b){return s.words[a].last-s.words[b].last;});
  var fresh=(o.world?EA.VOCAB.map(function(w){return w.id;}).filter(inWorld):track).filter(function(id){return !s.words[id]||!s.words[id].st;});
  var newN=o.world?Math.min(4,s.newPerDay):s.newPerDay;
  if(due.length>target*.6)newN=Math.max(1,Math.round(newN/3));else if(due.length>target*.35)newN=Math.max(2,Math.round(newN/2));
  var news=fresh.slice(0,newN);
  var reviews=due.concat(prog).slice(0,Math.max(2,target-news.length*2));
  var plan=[],pend=[],ri=0,ni=0,guard=0;
  var take=function(id){var w=EA.WORD[id];plan.push({w:w,act:E.nextAct(s,w)});};
  if(reviews.length)take(reviews[ri++]);
  while((ri<reviews.length||ni<news.length||pend.length)&&guard++<60){
    if(ni<news.length){var nw=EA.WORD[news[ni++]];plan.push({w:nw,act:'discover'});pend.push({w:nw,at:plan.length+1});}
    if(ri<reviews.length)take(reviews[ri++]);
    var ready=pend.filter(function(p){return plan.length>=p.at;});
    if(ready.length){var pr=ready[0];pend.splice(pend.indexOf(pr),1);var art=EA.hasArt(pr.w.art);plan.push({w:pr.w,act:E.pre(s)?(art?'listen':'soundpick'):art?'picture':(s.typing?'meaning':'listen'),after:'discover'});}
    else if(ri>=reviews.length&&ni>=news.length&&pend.length){var p2=pend.shift();plan.push({w:p2.w,act:EA.hasArt(p2.w.art)?'listen':(E.pre(s)?'soundpick':'meaning'),after:'discover'});}
  }
  /* finish with a transfer/usage challenge when a word is ready for it */
  var inPlan={};plan.forEach(function(p){inPlan[p.w.id]=1;});
  var ch=started.filter(function(id){return s.words[id].st===3&&!inPlan[id];})[0];
  if(ch&&plan.length<target+news.length)plan.push({w:EA.WORD[ch],act:E.pre(s)?'hearsent':s.typing?'sentence':'cloze'});
  return plan.slice(0,target+news.length);
};

/* ---- mission completion, streak, badges ---- */
E.completeMission=function(s){
  var t=today();if(s.missionDays[t])return false;
  var y=new Date(Date.now()-DAY);s.streak=s.missionDays[EA.Store.today(y)]?s.streak+1:1;
  s.missionDays[t]=true;s.missions++;s.lastDay=t;s.xp+=25;return true;
};
E.stats=function(s){
  var st=[0,0,0,0,0,0],rev=0,due=0,recalls=0,uses=0,now=Date.now();
  Object.keys(s.words).forEach(function(id){var w=s.words[id];if(!EA.WORD[id])return;st[w.st]++;if(w.review)rev++;if(w.st>0&&w.due<=now)due++;if(w.ev.firstRecall)recalls++;if(w.ev.use)uses++;});
  st[0]=EA.VOCAB.length-st.slice(1).reduce(function(a,b){return a+b;},0);
  return {stages:st,review:rev,due:due,recalls:recalls,uses:uses,mastered:st[5],introduced:EA.VOCAB.length-st[0],
    speaks:s.counters.speaks||0,stories:Object.keys(s.stories).length,dialogs:Object.keys(s.dialogs).length,missions:s.missions,daysDone:Object.keys(s.missionDays).length};
};
E.checkBadges=function(s){var st=E.stats(s),got=[];EA.BADGES.forEach(function(b){if(!s.badges[b.id]&&b.test(st)){s.badges[b.id]=Date.now();s.xp+=40;got.push(b);}});return got;};
E.worldProgress=function(s,wid){var ids=EA.VOCAB.filter(function(w){return w.world===wid;}),n=ids.length,r=0,m=0;ids.forEach(function(w){var x=s.words[w.id];if(x&&x.st>=3)r++;if(x&&x.st>=5)m++;});return {n:n,recall:r,master:m,pct:Math.round(r/n*100)};};
E.band=function(r){return r<950?'Pre-A1':r<1150?'A1':r<1350?'A2':'B1';};
E.level=function(s){var k=s.skills;return Math.round((k.listening+k.reading+k.speaking+k.writing+k.vocab)/5);};
E.dayNumber=function(s){return Math.min(90,Object.keys(s.missionDays).length+(s.missionDays[today()]?0:1));};
/* human-readable evidence for parents (transparency) */
E.explain=function(s,id){
  var w=ws(s,id),f=function(t){return t?new Date(t).toLocaleDateString('he-IL'):'';};
  if(!w)return ['עדיין לא נחשפה'];
  var out=[];
  out.push((w.ev.rec>=2?'✓':'○')+' זיהוי: '+Math.floor(w.ev.rec)+' תשובות נכונות (נדרש 2)');
  out.push((w.ev.firstRecall?'✓':'○')+' שליפה עצמאית'+(w.ev.firstRecall?' — לראשונה '+f(w.ev.firstRecall):' — עוד לא'));
  out.push((w.ev.use?'✓':'○')+' שימוש בהקשר חדש'+(w.ev.use?' — '+f(w.ev.use):' — עוד לא'));
  var dl=w.ev.firstRecall?w.ev.firstRecall+7*DAY:0;
  out.push((w.st>=5?'✓':'○')+' חזרה מאוחרת (7+ ימים)'+(w.st>=5?' — הושלמה':dl?' — אפשרית מ-'+f(dl):''));
  if(w.ev.speak)out.push('✓ דיבור/הגייה — '+f(w.ev.speak));
  out.push('ניסיונות: '+w.a+' · טעויות: '+w.e+' · חזרה הבאה: '+(w.due?new Date(w.due).toLocaleString('he-IL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}):'—'));
  return out;
};
EA.Engine=E;
})();
