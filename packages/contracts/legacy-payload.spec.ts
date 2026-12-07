import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {validPayload,payloadKind} from './legacy-payload';
const spec=JSON.parse(readFileSync('docs/engineering/34-contracts-auth/openapi-runtime.json','utf8'));
describe('M01 runtime OpenAPI write DTO mapping',()=>{
 it('maps all seven write methods to the shared validator',()=>{
  const routes=[['PUT','/profile','profile',{display_name:'Name'}],['POST','/tasks','taskCreate',{title:'Task'}],['PUT','/tasks/{id}','taskUpdate',{status:'done'}],['PATCH','/tasks/{id}','taskUpdate',{}],['POST','/projects','projectCreate',{name:'Project'}],['PUT','/projects/{id}','projectUpdate',{archived:true}],['PATCH','/projects/{id}','projectUpdate',{}]] as const;
  for(const [method,path,kind,body] of routes){
   expect(payloadKind(method,path.replace('{id}','fixture'))).toBe(kind);
   expect(spec.paths[path][method.toLowerCase()].requestBody.content['application/json'].schema.$ref).toBe('#/components/schemas/'+kind);
   expect(validPayload(kind,body)).toBe(true);
   expect(validPayload(kind,{...body,user_id:'foreign'})).toBe(false);
   expect(spec.components.schemas[kind].additionalProperties).toBe(false);
   for(const code of [400,401,403,429,500,503])expect(spec.paths[path][method.toLowerCase()].responses[code]).toBeDefined();
  }
 });
});
