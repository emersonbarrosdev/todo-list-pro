import {seed,add,advance,link,saveCopy,STATES} from "./landing-policy.mjs";
import {catalogs} from "./catalogs.mjs";
const c=catalogs[document.documentElement.lang],$=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
let s=seed(c),selected=1,dirty=false;const say=t=>$("notice").textContent=t;
function noteView(){const t=s.tasks.find(x=>x.id===selected);$("empty").hidden=t.note!==null;$("edit").hidden=t.note===null;$("note").value=t.note??"";dirty=false}
function draw(){const focus=document.activeElement?.dataset?.advance;$("board").replaceChildren(...STATES.map((state,i)=>{const lane=el("section");lane.className="lane";lane.append(el("h3",c.states[i]));for(const t of s.tasks.filter(x=>x.status===state)){const card=el("article");card.className="task";card.append(el("strong",t.title));if(t.note!==null)card.append(el("small",c.linked));if(state!=="done"){const b=el("button",c.advance);b.type="button";b.dataset.advance=String(t.id);b.setAttribute("aria-label",c.advance+" — "+t.title);b.onclick=()=>{const r=advance(s,t.id);if(r.ok){s=r.state;draw();say(c.ok)}};card.append(b)}lane.append(card)}return lane}));$("task-select").replaceChildren(...s.tasks.map(t=>{const o=el("option",t.title+" #"+t.id);o.value=t.id;return o}));$("task-select").value=String(selected);$("add").disabled=s.tasks.length>=8;$("link").disabled=s.tasks.find(t=>t.id===selected).note!==null;if(focus){const next=[...$("board").querySelectorAll("button")].find(b=>b.dataset.advance===focus);(next??$("task-select")).focus()}}
$("task-select").onchange=()=>{if(dirty){$("task-select").value=String(selected);say(c.dirty);return}selected=Number($("task-select").value);draw();noteView()};
$("add").onclick=()=>{const r=add(s,c);if(r.ok){s=r.state;draw();say(c.ok)}else say(c.error)};
$("link").onclick=()=>{const r=link(s,selected);if(r.ok){s=r.state;draw();noteView();say(c.ok)}else say(c.error)};
$("note").oninput=()=>{dirty=true};
$("save").onclick=()=>{const r=saveCopy(s,selected,$("note").value);if(r.ok){s=r.state;draw();noteView();say(c.ok)}else say(c.error)};
$("reset").onclick=()=>{s=seed(c);selected=1;draw();noteView();say(c.ok)};draw();noteView();
