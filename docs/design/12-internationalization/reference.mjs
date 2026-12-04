export function normalizeLocale(x){if(typeof x!=="string")return null;try{const l=new Intl.Locale(x.trim().replace(/_/g,"-")).language;return l==="pt"?"pt-BR":l==="en"?"en":l==="es"?"es":null}catch{return null}}

export function selectLocale(local,remote,device=[]){return normalizeLocale(local)||normalizeLocale(remote)||device.map(normalizeLocale).find(Boolean)||"pt-BR"}

export function textLocale(l){return {"pt-BR":"pt-BR",en:"en-US",es:"es-ES"}[l]||"pt-BR"}

export function pluralKey(base,n,locale){if(!Number.isSafeInteger(n)||n<0)throw Error("invalid count");return base+"."+(n===0?"zero":new Intl.PluralRules(textLocale(locale)).select(n)==="one"?"one":"other")}

export function civilDate(s,locale){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error("invalid date");const d=new Date(s+"T00:00:00.000Z");if(!Number.isFinite(d.valueOf())||d.toISOString().slice(0,10)!==s)throw Error("invalid date");return new Intl.DateTimeFormat(textLocale(locale),{dateStyle:"long",timeZone:"UTC",calendar:"gregory"}).format(d)}

export function instantDate(s,locale,zone){if(typeof s!=="string"||!/(Z|[+-]\d{2}:\d{2})$/.test(s))throw Error("offset required");const d=new Date(s);if(!Number.isFinite(d.valueOf()))throw Error("invalid instant");return new Intl.DateTimeFormat(textLocale(locale),{dateStyle:"short",timeStyle:"short",timeZone:zone,calendar:"gregory"}).format(d)}

export function money(cents,locale,currency="BRL"){if(!Number.isSafeInteger(cents))throw Error("invalid cents");return new Intl.NumberFormat(textLocale(locale),{style:"currency",currency,currencyDisplay:"code"}).format(cents/100)}

export function errorKey(code,catalog){const k="errors."+code;return typeof code==="string"&&Object.hasOwn(catalog,k)?k:"errors.UNKNOWN"}
