import * as C from "C:/Users/user/Documents/Notepad/English-Lessons-2/src/data/curriculum";
import * as X from "C:/Users/user/Documents/Notepad/English-Lessons-2/src/data/expandedCurriculum";
import * as N from "C:/Users/user/Documents/Notepad/English-Lessons-2/src/data/ninetyDayBank";
const out:any={};
for (const [k,v] of Object.entries({...C,...X,...N})) if (Array.isArray(v)) out[k]=v;
require("fs").writeFileSync("v2data.json", JSON.stringify(out,null,0));
console.log(Object.entries(out).map(([k,v]:any)=>k+":"+v.length).join("\n"));
