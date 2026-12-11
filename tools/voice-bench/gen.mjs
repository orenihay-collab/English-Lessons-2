// Audition-only sample generator (Microsoft neural voices via the Edge Read Aloud endpoint).
// Usage: node gen.mjs  -> samples/<voice>/<id>[_slow].mp3 + samples/manifest.json
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import fs from "fs"; import path from "path";
const T = JSON.parse(fs.readFileSync("texts.json","utf8"));
const HE = ["he-IL-HilaNeural","he-IL-AvriNeural","en-US-AvaMultilingualNeural","en-US-AndrewMultilingualNeural"];
const EN = ["en-US-AvaNeural","en-US-AndrewNeural","en-US-EmmaNeural","en-US-BrianNeural","en-US-JennyNeural","en-US-AriaNeural","en-US-MichelleNeural","en-US-AnaNeural"];
const jobs = [];
for (const v of HE) for (const [id,t] of T.he) for (const slow of [0,1]) jobs.push({lang:"he",v,id,t,slow});
for (const v of EN) {
  for (const [id,t] of T.en) for (const slow of [0,1]) jobs.push({lang:"en",v,id,t,slow});
  for (const w of T.words) for (const slow of [0,1]) jobs.push({lang:"en",v,id:"w_"+w,t:w,slow});
}
const man = {generated:new Date().toISOString(), engine:"Microsoft Azure Neural TTS (audition via Edge Read Aloud)", items:[]};
async function one(j){
  const dir = path.join("samples", j.v); fs.mkdirSync(dir,{recursive:true});
  const file = path.join(dir, j.id+(j.slow?"_slow":"")+".mp3");
  if (!fs.existsSync(file) || fs.statSync(file).size < 1000) {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(j.v, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(j.t, j.slow ? { rate: 0.8 } : {});
    const chunks = []; for await (const c of audioStream) chunks.push(c);
    tts.close?.();
    fs.writeFileSync(file, Buffer.concat(chunks));
  }
  man.items.push({lang:j.lang, voice:j.v, id:j.id, slow:!!j.slow, text:j.t, file:file.replace(/\\/g,"/"), bytes:fs.statSync(file).size});
}
let i=0, fails=0; const N=4;
await Promise.all(Array.from({length:N}, async()=>{ while(i<jobs.length){ const j=jobs[i++]; for(let a=0;a<3;a++){ try{ await one(j); break; }catch(e){ if(a===2){fails++; console.error("FAIL",j.v,j.id,e.message);} } } } }));
man.items.sort((a,b)=>(a.voice+a.id+a.slow).localeCompare(b.voice+b.id+b.slow));
fs.writeFileSync("samples/manifest.json", JSON.stringify(man,null,1));
console.log("jobs",jobs.length,"ok",man.items.length,"fails",fails);
