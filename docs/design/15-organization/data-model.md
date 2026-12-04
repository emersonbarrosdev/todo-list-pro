# Extensão relacional T09
```mermaid
erDiagram
 ACCOUNT ||--o{ FOLDER : owns
 ACCOUNT ||--o{ PROJECT : owns
 PROJECT ||--o| PROJECT_ORGANIZATION : placement
 FOLDER o|--o{ PROJECT_ORGANIZATION : groups
 PROJECT o|--o{ TASK : groups
 ACCOUNT ||--o{ MARK : owns
 PROJECT o|--o{ MARK : target
 TASK o|--o{ MARK : target
 NOTE o|--o{ MARK : target
```
MARK tem exatamente um alvo dentre as três FKs. Todas relações owner+id. Sem parent_id em folder, portanto não há árvore/ciclo. Placement separado evita reconstruir nv_projects no protótipo; ausência de placement legado equivale a raiz/posição padrão/ícone folder/cor neutral. Revisão de placement usa revisão do projeto pai; alteração exige incrementar projeto + evento na mesma transação. 
| Tabela | Chave | Campos |
|---|---|---|
| nv_folders | owner,id | name,position,revision,updated_at,deleted_at |
| nv_project_organization | owner,project_id | folder_id nullable,position,icon,color |
| nv_marks | owner,id | kind pin/favorite, exatamente um project_id/task_id/note_id,position,revision,updated_at,deleted_at |
Índices owner/deleted/position, owner/folder/position, owner/kind/deleted/position; índices únicos parciais de alvo/kind inclusive tombstone para reutilizar ID e evitar duplicação. Soft delete mark e restaurar mesma referência; evitar INSERT OR IGNORE genérico. Mark só criado/reativado para alvo ativo. T09 FK impede transfer cross-owner; serviço precisa autorizar leitura e estado de destino, não confiar em FK como RLS. 
SQL experimental: count(*) indexado em trigger por owner/kind protege cap em SQLite serializado; atualizar nv_usage.bytes para nome de pasta. Produção: estender nv_usage com folders/pins/favorites e triggers de delta (atômicos), backfill/reconciliar; contabilizar novos metadados na projeção física, testar concorrência D1 e downgrade. Schema não inclui contador completo nem validação de transferência/arquivamento em todos caminhos; operações de domínio obrigatórias. View nv_mark_active_targets considera estado próprio do alvo; projeto arquivado não arquiva tarefa. 
T09 nv_changes CHECK aceita apenas project/task/note/note_link. Antes de habilitar organização, migração expand/contract recria tabela de changes com folder/mark, preservando seq, high-water e índices; alterar DTO e operation schemas, clientes, bootstrap/sync floors, garantir ack multi-entidade. Não criar segundo log concorrente. Não executar DDL remoto. T09 rollback/backup obrigatório. Migração inicial cria metadata apenas quando necessário, todos projetos legados raiz, preservar ids/dados e não inventar pastas/favoritos; backfill ordem determinística. 
