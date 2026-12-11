/* English Adventure 3.0 — voice (bilingual TTS + speech recognition) and procedural SFX */
(function(){
var Voice={en:null,he:null,ready:false,session:0,settings:{master:.85,voice:1,sfx:.7,slow:false,heVoice:true,silent:false}};
function pick(){
  if(!('speechSynthesis' in window))return;
  var vs=speechSynthesis.getVoices();if(!vs.length)return;
  var en=vs.filter(function(v){return /^en(-|_)?US/i.test(v.lang);});
  Voice.en=en.find(function(v){return /Google US English|Aria|Jenny|Samantha|Natural/i.test(v.name);})||en[0]||vs.find(function(v){return /^en/i.test(v.lang);})||null;
  Voice.he=vs.find(function(v){return /^(he|iw)/i.test(v.lang);})||null;
  Voice.ready=true;
}
if('speechSynthesis' in window){pick();speechSynthesis.onvoiceschanged=pick;}
Voice.hasHe=function(){pick();return !!Voice.he;};
Voice.stop=function(){Voice.session++;try{speechSynthesis.cancel();}catch(e){}};
/* speak(text, lang, {slow, onWord(i), onEnd}) — splits sentences to avoid Chrome cut-offs */
Voice.speak=function(text,lang,o){
  o=o||{};text=String(text||'').trim();
  var s=Voice.settings;
  if(!text||s.silent||!('speechSynthesis' in window)){o.onEnd&&setTimeout(o.onEnd,10);return;}
  if(lang==='he'&&!s.heVoice){o.onEnd&&o.onEnd();return;}
  pick();var id=++Voice.session;try{speechSynthesis.cancel();}catch(e){}
  var parts=text.match(/[^.!?]+[.!?"]*/g)||[text];var wordBase=0,i=0;
  var keep=setInterval(function(){if(id!==Voice.session){clearInterval(keep);return;}try{if(speechSynthesis.paused)speechSynthesis.resume();}catch(e){}},2500);
  function next(){
    if(id!==Voice.session)return;
    if(i>=parts.length){clearInterval(keep);o.onEnd&&o.onEnd();return;}
    var chunk=parts[i].trim(),u=new SpeechSynthesisUtterance(chunk);
    u.lang=lang==='he'?'he-IL':'en-US';var v=lang==='he'?Voice.he:Voice.en;if(v)u.voice=v;
    u.rate=(o.slow||s.slow)?(lang==='he'?.85:.62):(lang==='he'?1:.88);u.pitch=1.05;u.volume=Math.max(.1,s.master*s.voice);
    var base=wordBase;
    u.onboundary=function(ev){if(id!==Voice.session||!o.onWord)return;var pre=chunk.slice(0,ev.charIndex).trim();o.onWord(base+(pre?pre.split(/\s+/).length:0));};
    u.onend=function(){wordBase+=chunk.split(/\s+/).length;i++;next();};
    u.onerror=function(){clearInterval(keep);o.onEnd&&o.onEnd();};
    try{speechSynthesis.speak(u);}catch(e){o.onEnd&&o.onEnd();}
  }
  setTimeout(next,60);
};
/* Speech recognition with Hebrew-accent-aware scoring */
Voice.canListen=function(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition);};
function norm(t){return String(t).toLowerCase().replace(/[^a-z0-9\s']/g,' ').replace(/\s+/g,' ').trim();}
function accentKey(w){return w.replace(/^h(?=[aeiou])/,'').replace(/th/g,'t').replace(/w/g,'v').replace(/ph/g,'f').replace(/ck/g,'k').replace(/c(?=[aou])/g,'k').replace(/z/g,'s').replace(/(ee|ea|ie)/g,'i').replace(/oo/g,'u').replace(/([a-z])\1+/g,'$1');}
function lev(a,b){var m=a.length,n=b.length,d=[];for(var i=0;i<=m;i++){d[i]=[i];}for(var j=0;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function sim(a,b){if(a===b)return 100;var L=Math.max(a.length,b.length,1);var s1=(L-lev(a,b))/L*100,ka=accentKey(a),kb=accentKey(b),s2=ka===kb?94:(Math.max(ka.length,kb.length,1)-lev(ka,kb))/Math.max(ka.length,kb.length,1)*92;return Math.round(Math.max(s1,s2));}
Voice.score=function(heard,target){
  var h=norm(heard),t=norm(target);if(!h||!t)return 0;if(h===t||(' '+h+' ').indexOf(' '+t+' ')>=0)return 100;
  var tw=t.split(' '),hw=h.split(' ');
  return Math.round(tw.reduce(function(sum,w){return sum+hw.reduce(function(m,x){return Math.max(m,sim(x,w));},0);},0)/tw.length);
};
Voice.tip=function(word){
  var w=word.toLowerCase();
  if(/th/.test(w))return 'בצליל TH שמים את קצה הלשון בעדינות בין השיניים ונושפים — לא ס׳ ולא ד׳.';
  if(/w/.test(w))return 'ב-W מעגלים את השפתיים כמו בנשיקה (וּ־אוֹ), בלי שהשיניים נוגעות בשפה.';
  if(/r/.test(w))return 'ב-R האנגלית הלשון מתעגלת אחורה ולא נוגעת בחך — שונה מר׳ בעברית.';
  if(/sh|ch/.test(w))return 'SH נשמע כמו ש׳ רכה, ו-CH כמו צ׳.';
  if(/^h/.test(w))return 'ב-H מתחילים בנשיפה קלה של אוויר.';
  return 'הקשיבו פעם אחת לאט, חלקו להברות ואמרו בקול ברור ורגוע.';
};
Voice.listen=function(target,onResult,onError){
  var R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){onError('unsupported');return function(){};}
  Voice.stop();var rec=new R(),done=false;rec.lang='en-US';rec.interimResults=false;rec.maxAlternatives=5;
  rec.onresult=function(ev){done=true;var best={t:'',s:0};for(var i=0;i<ev.results[0].length;i++){var t=ev.results[0][i].transcript,s=Voice.score(t,target);if(s>best.s)best={t:t,s:s};}if(!best.t)best.t=ev.results[0][0].transcript;onResult(best.t,best.s);};
  rec.onerror=function(ev){if(done)return;done=true;onError(ev.error==='not-allowed'||ev.error==='service-not-allowed'?'denied':ev.error==='no-speech'?'nospeech':'error');};
  rec.onend=function(){if(!done){done=true;onError('nospeech');}};
  try{rec.start();}catch(e){onError('error');}
  return function(){try{rec.stop();}catch(e){}};
};
EA.Voice=Voice;

/* SFX — Web Audio synthesis, no external files */
var ctx=null,last={};
function ac(){if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();}if(ctx.state==='suspended')ctx.resume();return ctx;}
function tone(f,d,type,g,delay,f2){var a=ac();if(!a||g<=0)return;var t=a.currentTime+(delay||0),o=a.createOscillator(),v=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(a.destination);o.start(t);o.stop(t+d+.05);}
function noise(d,g,freq,delay){var a=ac();if(!a)return;var n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(var i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.exp(-i/(n*.3));var s=a.createBufferSource();s.buffer=b;var f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||900;var v=a.createGain();v.gain.value=g;s.connect(f);f.connect(v);v.connect(a.destination);s.start(a.currentTime+(delay||0));}
EA.sfx=function(name,arg){
  var s=Voice.settings;if(s.silent)return;var g=s.master*s.sfx*.32;var now=Date.now();if(last[name]&&now-last[name]<50)return;last[name]=now;
  switch(name){
    case'click':tone(480,.06,'triangle',g*.6,0,320);break;
    case'open':tone(523,.12,'sine',g*.5);tone(659,.16,'sine',g*.45,.05);break;
    case'ok':tone(523,.13,'sine',g*.7);tone(659,.16,'triangle',g*.65,.07);tone(784,.24,'sine',g*.7,.14);break;
    case'no':tone(300,.14,'sine',g*.45,0,240);tone(250,.16,'sine',g*.35,.1,220);break;
    case'combo':var sc=[523,587,659,784,880,1047,1175],k=Math.min(5,Math.max(0,(arg||2)-1));tone(sc[k],.12,'triangle',g*.7);tone(sc[k+1],.2,'sine',g*.8,.07);break;
    case'pop':tone(600,.06,'sine',g*.8,0,140);noise(.08,g*.6,1400,.01);tone(900,.14,'triangle',g*.4,.05,1200);break;
    case'flip':tone(340,.05,'triangle',g*.5,0,560);break;
    case'tap':tone(700,.05,'sine',g*.4,0,820);break;
    case'win':[523,659,784,1047,1319].forEach(function(f,i){tone(f,i===4?.5:.15,'triangle',g*.8,i*.09);});break;
    case'badge':[523,659,784,988,1047].forEach(function(f,i){tone(f,i===4?.55:.14,'sine',g*.8,i*.085);});break;
    case'whoosh':noise(.4,g*.5,500);tone(200,.4,'sine',g*.3,0,600);break;
  }
};
})();
