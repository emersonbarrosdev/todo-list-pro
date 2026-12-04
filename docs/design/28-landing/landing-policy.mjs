export const LOCALES=["pt-BR","en","es"],STATES=["todo","in_progress","in_review","done"];
import {COMMERCIAL,price as sharedPrice} from "../../../packages/domain/commercial-policy.mjs";
export const price=()=>({monthly:COMMERCIAL.monthly,annual:COMMERCIAL.annual,savings:sharedPrice().savings,percent:sharedPrice().discount*100,equivalent:Math.round(sharedPrice().equivalent)});
export const seed=c=>({tasks:c.seed.map((title,i)=>({id:i+1,title,status:STATES[i],note:null})),next:5,original:c.note});
export function add(s,c){return s.tasks.length>=8?{ok:false,state:s}:{ok:true,state:{...s,next:s.next+1,tasks:[...s.tasks,{id:s.next,title:c.addTitle,status:"todo",note:null}]}}}
export function advance(s,id){const t=s.tasks.find(t=>t.id===id);return !t||t.status==="done"?{ok:false,state:s}:{ok:true,state:{...s,tasks:s.tasks.map(x=>x.id===id?{...x,status:STATES[STATES.indexOf(x.status)+1]}:x)}}}
export function link(s,id){const t=s.tasks.find(t=>t.id===id);return !t||t.note!==null?{ok:false,state:s}:{ok:true,state:{...s,tasks:s.tasks.map(x=>x.id===id?{...x,note:s.original}:x)}}}
export function saveCopy(s,id,text){const t=s.tasks.find(t=>t.id===id);return !t||t.note===null||typeof text!=="string"||[...text].length>500||!text.trim()?{ok:false,state:s}:{ok:true,state:{...s,tasks:s.tasks.map(x=>x.id===id?{...x,note:text}:x)}}}
export const publishable=f=>!!f&&f.homologated===true&&f.capacity===true&&f.legal===true;
export const salesGate=c=>c.approved===true&&c.billing===true&&c.capacity===true&&c.legal===true&&Array.isArray(c.features)&&c.features.length>0&&c.features.every(publishable);
export function analyticsEvent(name,props,consent){return consent===true&&["landing_view","demo_started","demo_task_advanced","demo_note_linked","signup_clicked","pricing_view"].includes(name)&&props&&Object.keys(props).sort().join(",")==="locale,surface"&&LOCALES.includes(props.locale)&&["landing","demo"].includes(props.surface)?{name,locale:props.locale,surface:props.surface}:null}
