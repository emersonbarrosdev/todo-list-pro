// M01 legacy transport contract. Historical schemas remain unchanged.
export type PayloadKind = 'profile' | 'taskCreate' | 'taskUpdate' | 'projectCreate' | 'projectUpdate';
type Rule = (value: unknown) => boolean;
const text: Rule = v => typeof v === 'string';
const nonempty: Rule = v => typeof v === 'string' && v.trim().length > 0;
const nullableText: Rule = v => v === null || text(v);
const oneOf = (...values: string[]): Rule => v => typeof v === 'string' && values.includes(v);
const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const checklist: Rule = v => Array.isArray(v) && v.every(item => object(item) && Object.keys(item).every(k => ['id','text','completed'].includes(k)) && nonempty(item['id']) && text(item['text']) && typeof item['completed'] === 'boolean');
const task: Record<string, Rule> = {title:nonempty,project:text,project_id:text,description:text,status:oneOf('backlog','in_progress','doing','qa','ready_for_test','done'),priority:oneOf('low','normal','high'),due_at:nullableText,qa_checklist:checklist,qa_result:oneOf('not_started','pending','approved','rejected'),qa_notes:text,images:v=>Array.isArray(v)&&v.every(text)};
const project: Record<string, Rule> = {name:nonempty,description:text};
const schemas: Record<PayloadKind,Record<string,Rule>> = {profile:{display_name:nonempty},taskCreate:task,taskUpdate:{...task,completed_at:nullableText},projectCreate:project,projectUpdate:{...project,archived:v=>typeof v==='boolean'}};
export function validPayload(kind: PayloadKind, value: unknown): boolean {
  if (!object(value)) return false;
  if (kind === 'taskCreate' && !nonempty(value['title'])) return false;
  if (kind === 'projectCreate' && !nonempty(value['name'])) return false;
  if (kind === 'profile' && !nonempty(value['display_name'])) return false;
  return Object.entries(value).every(([key,val]) => Object.hasOwn(schemas[kind],key) && schemas[kind][key](val));
}
export function payloadKind(method: string,path: string): PayloadKind | null {
  if (method==='PUT' && path==='/profile') return 'profile';
  if (method==='POST' && path==='/tasks') return 'taskCreate';
  if (method==='POST' && path==='/projects') return 'projectCreate';
  if (method==='PUT'||method==='PATCH') {
    if (/^\/tasks\/[^/]+$/.test(path)) return 'taskUpdate';
    if (/^\/projects\/[^/]+$/.test(path)) return 'projectUpdate';
  }
  return null;
}
