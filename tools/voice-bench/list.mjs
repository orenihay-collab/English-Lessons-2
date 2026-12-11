import { MsEdgeTTS } from "msedge-tts";
const t = new MsEdgeTTS();
const v = await t.getVoices();
for (const x of v.filter(x=>/^(he-IL|en-US)/.test(x.Locale))) console.log(x.ShortName, x.Gender, (x.VoiceTag?.VoicePersonalities||[]).join(','));
