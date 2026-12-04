# Regras e validações
Evidência: src/app/core/models/task.model.ts contém status legado, prioridade low/normal/high, project string, project_id opcional, images, due_at, qa_checklist/qa_result/qa_notes, tags/checklist/work_mode/metadata legados. TaskService getTasks consulta /tasks inteiro, create POST e update PUT, filtros locais, busca inclui descrição e QA, comparação projectId usa (project||project_id) — pode comparar nome com id; sort due_date retorna 1 quando ambos sem prazo, comparar explicitamente e desempatar. T16 mapeia estados. Não apagar dados legados nem substituir filtros atuais antes de testes.
Criação rápida título apenas; defaults todo, normal, general, projectId null salvo contexto explícito; criação coluna estado contextual. Form completo com descrição, projeto, prazo, prioridade, modelo e opções progressivas para etiquetas/checklist; nota nova textual via fluxo T20/21, criar dentro da tarefa exclusiva, vincular existente como cópia independente. Nenhum upload novo; não aceitar images no DTO novo, preservar existente na atualização, T23 migração. Ações rápidas estado pelo T16 e prioridade via patch mínimo; não salvar draft aberto implicitamente. 
| Campo | Limite candidato |
|---|---|
| Título | 150 pontos de código Unicode / 600 bytes UTF-8 |
| Descrição | 10.000 / 40.000 bytes |
| Nome etiqueta | 40 / 160 bytes |
| Etiquetas por tarefa | 10 |
| Etiquetas ativas por conta | 30 Free / 200 PRO |
| Checklist geral | 50 itens |
| Texto de item | 240 / 960 bytes |
| Nome filtro salvo | 80 / 320 bytes |
| Filtros salvos PRO | 20 |
| Query | 120 / 480 bytes |
Contar Unicode por pontos de código (não graphemes, esclarecer na UI) e bytes UTF8; rejeitar surrogate isolado/NUL, título e nome não vazios após trim, não truncar; descrição preserva quebras, texto e indentação; normalizar CRLF apenas se contrato exige. Legado acima limite preservado, campos não alterados não revalidados para perda, permitir edição de outros campos e redução progressiva via regra específica de servidor (modelo de referência só aceita edição de campo dentro do limite, teste de redução parcial pendente); exportar sempre, não bloquear leitura. Limites de campos iguais ambos planos, quotas agregadas T05/T09 permanecem. 
Tags: entidade reutilizável por conta, nome normalizado para unicidade sem acento/case (exibir original), cor enum T15 acessível; rename atualiza referências sem copiar, excluir lógico após confirmar remove da projeção, não apagar tarefa; restaurar valida quota e conflitos de nome. Checklist simples sem filhos, IDs estáveis por item, texto/completed/ordem, incluir alteração no snapshot e revisão da tarefa; não consumir quota de tarefa para cada item. Checklist QA separado T16. 
Salvar explícito: validar antes da transação local, draft recuperável separado, commit local + outbox atômicos, só depois confirmar salvo dispositivo; falha local mantém editor; ack servidor só então sincronizado. 409 preserve draft/intenção/remoto, não sobrescrever; 403/quota preserve e permitir reduzir/exportar. Ao fechar salvar/descartar/continuar; Ctrl+S restrito ao editor e não capturar indiscriminadamente. Modo profissional não apaga QA ao trocar para geral. Confirmar edição de prazo com due_at legado: separar data civil YYYY-MM-DD e lembrete instante+timezone T22; não recalcular silenciosamente. 
