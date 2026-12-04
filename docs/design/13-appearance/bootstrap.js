/* Load as an early external script from the same origin before CSS/app paint.
   Prototype: localStorage hint only, never authoritative data or entitlement. */
(() => {
  const root=document.documentElement;
  const dark=matchMedia("(prefers-color-scheme: dark)").matches;
  let hint={};
  try { const raw=JSON.parse(localStorage.getItem("nv.appearance.bootstrap.v1")||"null"); if(raw && raw.version===1)hint=raw; } catch {}
  const theme=hint.theme==="light"||hint.theme==="dark"?hint.theme:dark?"dark":"light";
  root.dataset.theme=theme;
  root.dataset.density=hint.density==="compact"?"compact":"comfortable";
  root.dataset.scale=String([100,110,125,150].includes(hint.textScale)?hint.textScale:100);
  root.dataset.motion=hint.motion==="reduce"||matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"system";
})();
