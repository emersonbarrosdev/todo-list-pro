# Modelo relacional, ER e dicionário

> **Revisão T30 — 04/12/2026:** Free 25/3/2 tarefas/notas/projetos e 1MiB; constraints antigas históricas, não executar migração sem T31. [Fonte vigente](../../product/30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

## Diagrama ER (núcleo)
```mermaid
erDiagram
  ACCOUNT ||--|| USAGE : counts
  ACCOUNT ||--o{ PROJECT : owns
  ACCOUNT ||--o{ TASK : owns
  ACCOUNT ||--o{ NOTE : owns
  ACCOUNT ||--o{ CONTENT : owns
  ACCOUNT ||--o{ SUBSCRIPTION : owns
  ACCOUNT ||--o{ OPERATION : commits
  ACCOUNT ||--o{ CHANGE : receives
  ACCOUNT ||--o{ LEGACY : preserves
  ACCOUNT ||--o{ ID_MAP : maps
  ACCOUNT ||--o| SYNC_FLOOR : tracks
  PROJECT o|--o{ TASK : groups
  TASK ||--o{ LINK : contains
  NOTE ||--o{ LINK : association_history
  NOTE o|--o{ NOTE : origin
  TASK o|--o{ NOTE : exclusive
  CONTENT ||--o{ NOTE : current
  NOTE ||--o{ HISTORY : snapshots
  CONTENT ||--o{ HISTORY : immutable_body
```
Cada note_id tem no máximo um vínculo ativo (índice parcial); um mesmo original pode gerar N instâncias. Todas as relações entre entidades usam owner+id/hash. NULL em project_id é válido. IDs públicos novos UUID gerados no cliente; IDs legados passam por mapeamento estável, preservando original e compatibilidade. Clerk sub é identidade externa única, não confiar em owner recebido. Dados de conta A não podem ser associados a B por FK; leituras/autorização também precisam predicado owner no serviço (FK não é RLS). 
## Dicionário físico do protótipo
| Tabela | Chave | Dados e regras |
|---|---|---|
| nv_accounts | id; clerk_id único | nome, plano efetivo materializado, data criação; entitlement real T27 |
| nv_usage | owner | contadores projetos/tarefas/notas ativos e bytes lógicos, não negativos |
| nv_projects | owner,id | nome/descrição, arquivado, revisão, atualizado, deleted_at |
| nv_tasks | owner,id | project_id opcional, título/descrição, todo/in_progress/in_review/done, prioridade, blocked, archived, due_date civil e due_at instante/timezone, completed_at, qa_json, revisão/deleted_at |
| nv_content | owner,hash | SHA-256 canônico a calcular/verificar no servidor, mode, versão formato, body UTF8, linhas, bytes; imutável |
| nv_notes | owner,id | título, content_hash, origin_id opcional, exclusive_task_id opcional e imutável, revisão, archived/deleted_at |
| nv_links | owner,id | task_id, note_id, revisão, deleted_at; um vínculo ativo por instância; não reatribuir vínculo |
| nv_history | owner,note_id,revision | título, referência conteúdo, data; até 5 anteriores PRO |
| nv_changes | seq global crescente | owner, tipo/id entidade, revision, deleted, created_at; único por revisão; não transportar body |
| nv_operations | owner,operation_id | hash da operação, resultado id/revisão/cursor, data; deduplicação |
| nv_sync_floor | owner | menor cursor ainda aceito após retenção, inicializar no serviço |
| nv_assert | ok=1 | auxiliar experimental de guarda transacional, nunca endpoint |
| nv_subscriptions | provider,external_id | owner, state, expires_at, updated_at; não guardar cartão/token bruto |
| nv_legacy | owner,source_table,source_id | snapshot JSON dos campos originais para reconciliação, somente ambiente autorizado |
| nv_id_map | source_table,source_id | owner,target_id estável; garantir identificação global inequívoca no inventário |
## Regras do conteúdo
Hash inclui modo, versão e body canônico com separação inequívoca; verificar hash e conteúdo ao deduplicar. Nunca usar hash como autorização. Texto puro/código normaliza LF, não quebra visual; conta 1+quebras (vazio=1), bytes UTF8 incluindo acentos. Rich text: representação canônica versionada, calcular linhas por separadores/blocos e bytes da serialização no serviço, validar schema/sanitizar na T20/10; SQL só valida bytes e limites gerais de rich. Rejeitar NUL/encoding inválido de forma explícita, nunca truncar. Títulos/descrições também têm teto a definir e contam na quota textual.
Nota avulsa original pode gerar instância por tarefa apontando conteúdo imutável; editar cria conteúdo novo, atualiza apenas a instância. Uma nota criada dentro de tarefa tem exclusive_task_id fixo, nunca transferir. Vincular, desvincular, copiar, exclusão/restore são operações multi-entidade atômicas. Nota avulsa continua independente; desvincular uma instância divergente oferece preservar como nota avulsa; detalhes UX T21. Ao purgar origem, primeiro desligar referências de origem das instâncias preservadas com revisões/eventos; ao purgar tarefa, resolver vínculos e exclusivas conforme regra confirmada; sem cascade que apague conteúdo independente. Evitar ciclos de origem, exigir origem avulsa, não anexar diretamente a original, validar estado de projetos/notes/tasks ativos no serviço. Triggers do protótipo não cobrem todas essas invariantes.
## Extensões lógicas planejadas (sem SQL executável nesta etapa)
folders(owner,id,parent opcional,name,revision,deleted_at), project.folder_id opcional; evitar hierarquia profunda conforme T15. labels(owner,id,name,color) e task_labels/note_labels; pins(owner,entity_type,entity_id,position); preferências(owner,locale,theme,etc); checklists/QA com schema versionado; recorrências e lembretes(owner,id,task_id,rule,timezone,next_at), calendário consulta tarefas; templates(owner,id,kind,payload), saved_filters(owner,id,query_schema); quotas de IA por ciclo e reserva idempotente; eventos de pagamento(provider,event_id,status,received_at), entitlements derivados; acceptances(owner,document_version,accepted_at), privacy_requests; métricas agregadas sem conteúdo. Definir cardinalidades/constraints e incluir contagem de bytes de novos recursos nas respectivas tarefas antes de habilitar. Não adicionar tabelas de gamificação avançada P2 agora. Todos os dados sincronizáveis devem participar de revisão/change log ou contrato compatível.
