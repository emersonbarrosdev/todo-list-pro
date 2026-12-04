// Isolated reference. No native scheduling, network, durable storage or auth implementation.
export const DAY=86400000, MINUTE=60000;
export const LIMITS=Object.freeze({free:{perTask:1,series:20},pro:{perTask:5,series:100}});
const error=code=>({ok:false,code});
export function civil(d){if(typeof d!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d<"2000-01-01"||d>"2099-12-31")return false;const x=new Date(d+"T00:00:00Z");return Number.isFinite(+x)&&x.toISOString().slice(0,10)===d}
export function addDays(d,n){if(!civil(d)||!Number.isSafeInteger(n))return null;const x=new Date(d+"T00:00:00Z");x.setUTCDate(x.getUTCDate()+n);if(!Number.isFinite(+x))return null;const s=x.toISOString().slice(0,10);return civil(s)?s:null}
export function zoneOK(zone){if(typeof zone!=="string"||zone.length>100||(!zone.includes("/")&&zone!=="UTC"))return false;try{new Intl.DateTimeFormat("en",{timeZone:zone});return true}catch{return false}}
export function localParts(ms,zone){if(!Number.isFinite(ms)||!zoneOK(zone))return null;const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:zone,calendar:"gregory",numberingSystem:"latn",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(ms).map(x=>[x.type,x.value]));return {date:p.year+"-"+p.month+"-"+p.day,time:p.hour+":"+p.minute}}
const clock=t=>typeof t==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t);
const wall=(d,t)=>Date.parse(d+"T"+t+":00Z");
// Reference algorithm only: sampled candidate offsets around local time; production uses Temporal/polyfill verified on target runtimes.
export function resolveWall(date,time,zone,choice){
 if(!civil(date)||!clock(time)||!zoneOK(zone))return error("INVALID_LOCAL_TIME");
 const nominal=wall(date,time),offsets=new Set();
 for(let h=-36;h<=36;h+=6){const sample=nominal+h*3600000,p=localParts(sample,zone);offsets.add(wall(p.date,p.time)-sample)}
 const candidates=[...offsets].map(o=>nominal-o).filter(ms=>{const p=localParts(ms,zone);return p.date===date&&p.time===time}).sort((a,b)=>a-b);
 if(!candidates.length)return error("DST_GAP");
 if(candidates.length>1&&!["earlier","later"].includes(choice))return {ok:false,code:"DST_AMBIGUOUS",candidates};
 return {ok:true,instant:candidates[choice==="later"?candidates.length-1:0],zone,date,time};
}
export function dueState(task,today){if(!civil(task.dueDate)||!civil(today)||task.status==="done"||task.archived||task.deletedAt)return null;const n=(wall(task.dueDate,"00:00")-wall(today,"00:00"))/DAY;return n<0?"overdue":n===0?"today":n<=3?"soon":"normal"}
export function calendarRows(rows,owner,from,to){if(!owner||!civil(from)||!civil(to)||from>to||(wall(to,"00:00")-wall(from,"00:00"))/DAY>366)return [];
 return rows.filter(r=>r.owner===owner&&!r.archived&&!r.deletedAt).flatMap(r=>{const a=[];if(civil(r.dueDate)&&r.dueDate>=from&&r.dueDate<=to)a.push({id:r.id,date:r.dueDate,kind:"due",status:r.status});if(civil(r.scheduledDate)&&r.scheduledDate>=from&&r.scheduledDate<=to&&r.scheduledDate!==r.dueDate)a.push({id:r.id,date:r.scheduledDate,kind:"scheduled",status:r.status});else if(a.length&&r.scheduledDate===r.dueDate)a[0].kind="both";return a}).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id))}
export function validateRule(r,plan){
 if(!r||!civil(r.anchor)||!["daily","weekly","monthly"].includes(r.freq)||!Number.isInteger(r.interval)||r.interval<1||r.interval>30||r.until!=null&&(!civil(r.until)||r.until<r.anchor))return error("INVALID_RULE");
 if(plan!=="pro"&&(r.interval!==1||r.until!=null||r.weekdays!=null))return error("PRO_REQUIRED");
 if(r.weekdays!=null&&(r.freq!=="weekly"||!Array.isArray(r.weekdays)||!r.weekdays.length||new Set(r.weekdays).size!==r.weekdays.length||r.weekdays.some(x=>!Number.isInteger(x)||x<0||x>6)))return error("INVALID_RULE");
 return {ok:true};
}
function monthly(anchor,date,interval){const a=new Date(anchor+"T00:00:00Z"),d=new Date(date+"T00:00:00Z"),m=(d.getUTCFullYear()-a.getUTCFullYear())*12+d.getUTCMonth()-a.getUTCMonth();if(m<0||m%interval)return false;const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();return d.getUTCDate()===Math.min(a.getUTCDate(),last)}
// Completion-driven: skip elapsed occurrences, keep anchor; bounded 3660 day search, no backfill.
export function nextOccurrence(rule,after,plan){
 const v=validateRule(rule,plan);if(!v.ok)return v;if(!civil(after))return error("INVALID_DATE");
 const start=after<rule.anchor?rule.anchor:addDays(after,1);
 const anchorMs=wall(rule.anchor,"00:00"),anchorDow=new Date(anchorMs).getUTCDay();
 for(let i=0,d=start;i<=3660&&d;i++,d=addDays(d,1)){
  if(rule.until&&d>rule.until)return {ok:true,date:null};
  const delta=(wall(d,"00:00")-anchorMs)/DAY,dow=new Date(wall(d,"00:00")).getUTCDay();
  const week=Math.floor((delta+((anchorDow+6)%7))/7);
  const match=rule.freq==="daily"?delta%rule.interval===0:rule.freq==="weekly"?week%rule.interval===0&&(rule.weekdays??[anchorDow]).includes(dow):monthly(rule.anchor,d,rule.interval);
  if(match)return {ok:true,date:d};
 }
 return {ok:true,date:null};
}
export function recurrenceDecision({rule,plan,completedDate,occurrenceDate,seriesId,existingKeys,quotaAvailable,paused}){
 if(paused)return {kind:"paused"};if(!civil(completedDate)||!civil(occurrenceDate)||!seriesId)return {kind:"invalid"};
 const after=completedDate>occurrenceDate?completedDate:occurrenceDate,n=nextOccurrence(rule,after,plan);
 if(!n.ok)return {kind:"paused",reason:n.code};if(!n.date)return {kind:"ended"};
 const key=JSON.stringify([seriesId,n.date]);if(existingKeys.includes(key))return {kind:"exists",key,date:n.date};
 if(!quotaAvailable)return {kind:"pending",reason:"QUOTA_EXCEEDED",key,date:n.date};
 return {kind:"create",key,date:n.date};
}
export function validateReminders(items,plan){
 const max=(LIMITS[plan]??LIMITS.free).perTask;if(!Array.isArray(items)||items.length>max)return error("REMINDER_LIMIT");const ids=new Set(),slots=new Set();
 for(const r of items){if(!r||typeof r.id!=="string"||!r.id||ids.has(r.id)||!["fixed","relative"].includes(r.kind))return error("INVALID_REMINDER");ids.add(r.id);
  const x=resolveWall(r.date,r.time,r.zone,r.choice);if(!x.ok)return x;
  if(!Number.isInteger(r.offsetMinutes)||r.offsetMinutes<0||r.offsetMinutes>10080||r.kind==="fixed"&&r.offsetMinutes!==0||plan!=="pro"&&![0,15,30,60,1440].includes(r.offsetMinutes))return error("INVALID_OFFSET");
  const at=x.instant-r.offsetMinutes*MINUTE;if(slots.has(at))return error("DUPLICATE_REMINDER");slots.add(at);
 }
 return {ok:true};
}
export function inQuiet(time,start,end){if(!clock(time)||!clock(start)||!clock(end)||start===end)return false;return start<end?time>=start&&time<end:time>=start||time<end}
export function desiredReminders(task,reminders,settings,now,device){
 if(!task||task.owner!==device.owner||task.status==="done"||task.archived||task.deletedAt||!settings.enabled||!device.enabled||device.permission!=="granted")return [];
 const out=[];
 for(const r of reminders){if(r.owner!==task.owner||r.taskId!==task.id||r.enabled!==true||r.deletedAt||!Number.isInteger(r.revision)||!Number.isInteger(r.offsetMinutes)||r.offsetMinutes<0)continue;const x=resolveWall(r.date,r.time,r.zone,r.choice);if(!x.ok)continue;
  const at=x.instant-r.offsetMinutes*MINUTE;if(at<=now||at>now+30*DAY)continue;
  const p=localParts(at,settings.quietZone??r.zone),quiet=settings.quietEnabled&&p&&inQuiet(p.time,settings.quietStart,settings.quietEnd);
  if(quiet)continue; // quiet policy: inbox only; no deferred system toast
  out.push({key:JSON.stringify([device.owner,device.id,r.id,r.revision,at]),at,taskId:task.id,reminderId:r.id});
 }
 return out.sort((a,b)=>a.at-b.at||a.key.localeCompare(b.key)).slice(0,50);
}
export function reconcile(desired,scheduled,deliveredKeys){const target=new Map(desired.map(x=>[x.key,x]));const current=new Map(scheduled.map(x=>[x.key,x]));return {cancel:scheduled.filter(x=>!target.has(x.key)||deliveredKeys.includes(x.key)),schedule:desired.filter(x=>!current.has(x.key)&&!deliveredKeys.includes(x.key))}}
export function deliveryDecision({key,ledger,taskActive,permission,accountMatches,quiet,now,at}){if(!accountMatches||!taskActive||ledger.includes(key)||now<at)return "skip";if(permission!=="granted"||quiet||now-at>15*MINUTE)return "inbox_only";return "notify"}

// Account/device-level horizon budget, not per-task. Exclude delivered keys before applying cap.
// Repository supplies authorized complete local projection; no network or OS calls here.
export function deviceReminderPlan(tasks,reminders,settings,now,device,deliveredKeys=[]){
 const delivered=new Set(deliveredKeys), byTask=new Map(), unique=new Map();
 for(const r of reminders){if(r.owner!==device.owner)continue;const a=byTask.get(r.taskId)||[];a.push(r);byTask.set(r.taskId,a)}
 for(const task of tasks){
  if(task.owner!==device.owner)continue;
  const eligible=(byTask.get(task.id)||[]).filter(r=>{
   const x=resolveWall(r.date,r.time,r.zone,r.choice);
   return x.ok&&!delivered.has(JSON.stringify([device.owner,device.id,r.id,r.revision,x.instant-r.offsetMinutes*MINUTE]));
  });
  for(const x of desiredReminders(task,eligible,settings,now,device))unique.set(x.key,x);
 }
 return [...unique.values()].sort((a,b)=>a.at-b.at||a.key.localeCompare(b.key)).slice(0,50);
}
