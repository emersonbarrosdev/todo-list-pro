// Pure reference model. No authorization, storage, DOM or network side effects.
export const THEMES = Object.freeze({"light":"free","dark":"free","purple":"pro","neo":"pro","starpulse":"pro"});
export const defaults = () => ({ theme:"system", lastFree:"system", lastPro:null, density:"comfortable", textScale:100, motion:"system" });
const free = v => v==="system" || (Object.hasOwn(THEMES,v) && THEMES[v]==="free");
const pro = v => Object.hasOwn(THEMES,v) && THEMES[v]==="pro";
export function normalize(input) {
  const p=input && typeof input==="object" ? input : {};
  const theme=free(p.theme)||pro(p.theme)?p.theme:"system";
  return {theme,lastFree:free(theme)?theme:free(p.lastFree)?p.lastFree:"system",lastPro:pro(p.lastPro)?p.lastPro:pro(theme)?theme:null,
    density:p.density==="compact"?"compact":"comfortable",textScale:[100,110,125,150].includes(p.textScale)?p.textScale:100,
    motion:p.motion==="reduce"?"reduce":"system"};
}
// Only a snapshot received by the trusted application adapter for the current session
// may reach this function. This is a UX decision, not cryptographic verification.
export function canUsePro(entitlement,owner,now) {
  return Boolean(typeof owner==="string" && owner.length && entitlement && entitlement.owner===owner &&
    entitlement.plan==="pro" && ["active","canceled_until_expiry","grace"].includes(entitlement.state) &&
    Number.isFinite(now) && Number.isFinite(entitlement.validUntil) && now<entitlement.validUntil);
}
const resolveFree=(theme,dark)=>theme==="system"?(dark?"dark":"light"):theme;
export function effective(input,entitlement,owner,now,dark=false) {
  const p=normalize(input);
  if(pro(p.theme))return canUsePro(entitlement,owner,now)?p.theme:resolveFree(p.lastFree,dark);
  return resolveFree(p.theme,dark);
}
export function preview(input,patch) {
  const previous=normalize(input);
  return normalize({...previous,...patch});
}
// Validate requested choice separately: inherited locked preference can remain dormant,
// so free settings such as text scale can still be saved after downgrade.
export function prepareSave(saved,draft,entitlement,owner,now) {
  const old=normalize(saved), next=normalize(draft);
  const permitted=canUsePro(entitlement,owner,now);
  if(pro(next.theme)&&next.theme!==old.theme&&!permitted)return {ok:false,code:"THEME_PRO_REQUIRED"};
  if(pro(next.theme)&&!permitted && (next.lastFree!==old.lastFree||next.lastPro!==old.lastPro))return {ok:false,code:"THEME_PRO_REQUIRED"};
  const value={...next,lastFree:free(next.theme)?next.theme:old.lastFree,lastPro:pro(next.theme)&&permitted?next.theme:old.lastPro};
  return {ok:true,value};
}
export function appearance(input,entitlement,owner,now,system) {
  const p=normalize(input);
  return {theme:effective(p,entitlement,owner,now,Boolean(system.dark)),
    density:p.density,textScale:p.textScale,reduceMotion:Boolean(system.reduceMotion)||p.motion==="reduce",
    targetPx:system.coarse||system.narrow?48:36};
}
// A pending save and an unsaved draft are distinct. Never overwrite either automatically.
export function reconcile({owner,local,remote,pending=false,dirty=false}) {
  if(!owner||!local||local.owner!==owner||!remote||remote.owner!==owner)return {kind:"reject"};
  if(!Number.isSafeInteger(local.revision)||!Number.isSafeInteger(remote.revision)||local.revision<0||remote.revision<0)return {kind:"reject"};
  if(remote.revision<local.revision)return {kind:"ignore-stale"};
  if(remote.revision===local.revision){
    return JSON.stringify(normalize(local.value))===JSON.stringify(normalize(remote.value))?{kind:"same"}:{kind:"conflict"};
  }
  if(pending||dirty)return {kind:"conflict"};
  return {kind:"apply",record:{owner,revision:remote.revision,value:normalize(remote.value)}};
}
// Bootstrap hints are non-sensitive, device-scoped free appearance only. Never store entitlement
// or account data in localStorage. A paid theme may be applied after the session is validated.
export function bootstrapHint(value) {
  const p=normalize(value);return {version:1,theme:free(p.theme)?p.theme:p.lastFree,density:p.density,textScale:p.textScale,motion:p.motion};
}
