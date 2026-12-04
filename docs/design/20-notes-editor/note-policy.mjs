// Reference codec/policies; not the CodeMirror/ProseMirror integration.
export const LIMITS=Object.freeze({free:{lines:500,bytes:65536,notes:100,total:10485760},pro:{lines:5000,bytes:524288,notes:1000,total:104857600}});
export const MODES=Object.freeze(["rich","plain","code"]);
export const LANGUAGES=Object.freeze(["text","javascript","typescript","html","css","scss","json","java","sql","python","xml","bash"]);
export const DAY=86400000;
const err=code=>({ok:false,code}), own=(o,k)=>Object.hasOwn(o,k);
const exact=(o,keys)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
export function utf8(s){if(typeof s!=="string")return Infinity;let n=0;for(const c of s){const x=c.codePointAt(0);if(x===0||(x>=0xd800&&x<=0xdfff))return Infinity;n+=x<=127?1:x<=2047?2:x<=65535?3:4}return n}
export const normalize=s=>s.replace(/\r\n?/g,"\n");
export const lineCount=s=>1+(s.match(/\n/g)||[]).length;
const marks=["bold","italic","underline"];
const blockTypes=["paragraph","h1","h2","h3","bullet","ordered"];
// Flat blocks: contiguous list items of same type form one list. No HTML, links or nested blocks in v1.
export function canonicalRich(doc){
 if(!exact(doc,["blocks"])||!Array.isArray(doc.blocks)||!doc.blocks.length||doc.blocks.length>5000)return err("INVALID_RICH");
 const blocks=[];let runsTotal=0;
 for(const b of doc.blocks){
  if(!exact(b,["type","runs"])||!blockTypes.includes(b.type)||!Array.isArray(b.runs))return err("INVALID_RICH");
  const runs=[];
  for(const r of b.runs){
   if(++runsTotal>20000||!exact(r,["text","marks"])||typeof r.text!=="string"||!Number.isFinite(utf8(r.text))||/[\r\n]/.test(r.text)||!Array.isArray(r.marks)||r.marks.some(m=>!marks.includes(m))||new Set(r.marks).size!==r.marks.length)return err("INVALID_RICH");
   if(!r.text)continue;
   const ms=marks.filter(m=>r.marks.includes(m)),last=runs.at(-1);
   if(last&&last.marks.join(",")===ms.join(","))last.text+=r.text;else runs.push({text:r.text,marks:ms});
  }
  blocks.push({type:b.type,runs});
 }
 return {ok:true,doc:{blocks}};
}
export function measure(mode,body){
 if(!MODES.includes(mode))return err("INVALID_MODE");
 if(mode==="rich"){const r=canonicalRich(body);if(!r.ok)return r;const canonical=JSON.stringify(r.doc);return {ok:true,mode,body:r.doc,canonical,lines:r.doc.blocks.length,bytes:utf8(canonical)}}
 if(typeof body!=="string"||!Number.isFinite(utf8(body)))return err("INVALID_TEXT");
 const canonical=normalize(body);return {ok:true,mode,body:canonical,canonical,lines:lineCount(canonical),bytes:utf8(canonical)};
}
export function validateNote(input,plan,previous=null){
 if(!input||typeof input.title!=="string"||!input.title.trim()||[...input.title].length>150||utf8(input.title)>600)return err("INVALID_TITLE");
 if(!MODES.includes(input.mode)||!LANGUAGES.includes(input.language??"text")||(input.mode!=="code"&&(input.language??"text")!=="text"))return err("INVALID_MODE_OR_LANGUAGE");
 const m=measure(input.mode,input.body);if(!m.ok)return m;
 const l=LIMITS[plan]??LIMITS.free;
 if(m.lines>LIMITS.pro.lines||m.bytes>LIMITS.pro.bytes)return err("HARD_LIMIT");
 if((m.lines>l.lines&&(!previous||m.lines>previous.lines))||(m.bytes>l.bytes&&(!previous||m.bytes>previous.bytes)))return err("NOTE_LIMIT");
 return {...m,title:input.title.trim(),language:input.language??"text",formatVersion:1,overPlan:m.lines>l.lines||m.bytes>l.bytes};
}
export function textOf(mode,body){const m=measure(mode,body);if(!m.ok)return m;return {ok:true,text:mode==="rich"?m.body.blocks.map(b=>b.runs.map(r=>r.text).join("")).join("\n"):m.body}}
export function conversion(source,target,confirmed=false){
 if(!MODES.includes(target))return err("INVALID_MODE");
 const m=measure(source.mode,source.body);if(!m.ok)return m;
 if(source.mode===target)return {ok:true,body:m.body,mode:target,language:source.language??"text",loss:false};
 const text=textOf(source.mode,source.body).text;
 const loss=source.mode==="rich"&&m.body.blocks.some(b=>b.type!=="paragraph"||b.runs.some(r=>r.marks.length));
 const body=target==="rich"?{blocks:text.split("\n").map(t=>({type:"paragraph",runs:t?[{text:t,marks:[]}]:[]}))}:text;
 return {ok:confirmed,code:confirmed?undefined:"CONFIRM_CONVERSION",preview:body,body:confirmed?body:undefined,mode:target,language:"text",loss};
}
// Markdown export is a human-readable projection, JSON is the lossless versioned envelope.
const escapeMD=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/[\\`*_{}\[\]()#+.!|~\-]/g,"\\$&");
export function exportNote(note,format){
 const m=measure(note.mode,note.body);if(!m.ok)return m;
 if(format==="json")return {ok:true,text:JSON.stringify({formatVersion:1,title:note.title,mode:note.mode,language:note.language??"text",body:m.body},null,2),mime:"application/json"};
 if(format==="txt")return {ok:true,text:textOf(note.mode,m.body).text,mime:"text/plain"};
 if(format!=="md")return err("INVALID_EXPORT");
 if(note.mode==="code"){const max=Math.max(2,...(m.body.match(/`+/g)||[]).map(s=>s.length)),f="`".repeat(max+1);return {ok:true,text:f+(LANGUAGES.includes(note.language)&&note.language!=="text"?note.language:"")+"\n"+m.body+"\n"+f+"\n",mime:"text/markdown"}}
 if(note.mode==="plain")return {ok:true,text:m.body,mime:"text/markdown"};
 let number=0;const lines=m.body.blocks.map(b=>{number=b.type==="ordered"?number+1:0;const prefix=b.type==="bullet"?"- ":b.type==="ordered"?number+". ":/^h[123]$/.test(b.type)?"#".repeat(Number(b.type[1]))+" ":"";return prefix+b.runs.map(r=>{let s=escapeMD(r.text);if(r.marks.includes("bold"))s="**"+s+"**";if(r.marks.includes("italic"))s="*"+s+"*";if(r.marks.includes("underline"))s="<u>"+s+"</u>";return s}).join("")});
 return {ok:true,text:lines.join("\n"),mime:"text/markdown"};
}
export function historyPlan({plan,now,history,current,next,accountBytes,limit}){
 if(!Number.isSafeInteger(now)||!Number.isSafeInteger(accountBytes)||!Number.isSafeInteger(limit)||!Number.isSafeInteger(current.bytes)||!Number.isSafeInteger(next.bytes))return err("INVALID_HISTORY");
 const retained=history.filter(h=>h.savedAt+30*DAY>now).sort((a,b)=>b.revision-a.revision);
 const expiredBytes=history.filter(h=>h.savedAt+30*DAY<=now).reduce((a,h)=>a+h.bytes,0);
 const projected=accountBytes-expiredBytes-current.bytes+next.bytes;
 if(projected>limit&&projected>accountBytes)return err("QUOTA_EXCEEDED");
 if(current.sameContent===true)return {ok:true,history:retained,warning:null,bytes:projected};
 if(plan!=="pro")return {ok:true,history:retained,warning:null,bytes:projected};
 const candidate=[{...current,savedAt:now},...retained].slice(0,5);
 const dropped=retained.slice(4).reduce((a,h)=>a+h.bytes,0);
 if(projected+current.bytes-dropped>limit)return {ok:true,history:retained,warning:"HISTORY_NOT_SAVED",bytes:projected};
 return {ok:true,history:candidate,warning:null,bytes:projected+current.bytes-dropped};
}
export function restoreVersion({owner,note,version,baseRevision,now,plan}){
 if(!note||!version||note.owner!==owner||version.owner!==owner||version.noteId!==note.id||note.deletedAt||note.archived)return err("NOT_FOUND");
 if(note.revision!==baseRevision)return err("REVISION_CONFLICT");
 if(!Number.isSafeInteger(version.savedAt)||version.savedAt+30*DAY<=now)return err("HISTORY_EXPIRED");
 const r=validateNote(version,plan,note);if(!r.ok)return r;
 return {ok:true,revision:note.revision+1,value:r}; // repository must apply history+usage+ack atomically
}
export function draftTransition(state,event){const map={clean:{edit:"dirty"},dirty:{save:"saving",discard:"clean"},saving:{localFail:"dirty",localCommit:"pending"},pending:{send:"syncing",edit:"dirty"},syncing:{ack:"clean",networkFail:"pending",conflict:"conflict",reject:"rejected"},conflict:{resolve:"dirty"},rejected:{revise:"dirty"}};return map[state]?.[event]??state}
