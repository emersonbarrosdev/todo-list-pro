# Fluxos, consistência e offline
Proposta de protocolo: detalhar schema/SQL na T09 e implementação T26. Fonte remota autoritativa, projeção local por conta, draft de emergência separado, outbox durável de ações explicitamente salvas. Não existe colaboração em tempo real nem garantia de push imediato nesta fase.

## 1. Salvamento
```mermaid
sequenceDiagram
  participant U as Usuário
  participant E as Editor
  participant L as Banco local
  participant S as Sync
  participant A as API
  participant D as D1
  U->>E: Digitar (rascunho local)
  U->>E: Salvar
  E->>L: Transação: versão local + outbox
  L-->>E: Commit local
  E-->>U: Salvo no dispositivo / pendente
  S->>A: Operação (operationId, baseRevision, payload)
  A->>D: Validação + commit atômico
  D-->>A: Resultado persistido
  A-->>S: Ack (revision, change sequence)
  S->>L: Reconciliar e remover outbox atomicamente
  L-->>E: Sincronizado
```
Se gravação local falhar, manter editor aberto e rascunho em memória, informar erro e oferecer exportação; jamais sinalizar salvo. Guardar snapshot da operação; edição posterior não modifica operação enviada. Ao fechar: Salvar / Descartar / Continuar. Descartar remove draft não salvo, não desfaz operação já salva. Ações discretas explícitas (mover cartão, concluir, excluir confirmado) são commits próprios; não publicar automaticamente alterações de campos ainda em edição. Recuperação local best effort, não sync e não backup garantido. Avisar pendências no logout, oferecer sincronizar/exportar ou descartar com confirmação; limpar/isolar dados da sessão, jamais disponibilizar dados de A para B.

## 2. Protocolo
Cada entidade tem ID UUID gerado no cliente, revision inteiro >=1, updatedAt do servidor, deletedAt opcional. Novo item baseRevision=0, atualizações/exclusões exigem revisão exata. OperationId UUID estável, vinculado ao usuário e hash do payload canônico, não reutilizar com payload diferente; ack idempotente mesmo após perda da resposta. Operações de um recurso em ordem; dependência projeto/nota antes de vínculo; se usuário editar novamente antes de ack, manter próximo intent dependente e materializar baseRevision a partir do ack sem alterar operação já enviada. Fila por conta, retry exponencial com jitter e respeito a Retry-After; 401 pausa e reautentica, 403/quota/422 requer ação, 409 conflito nunca retry cego, 429/5xx retry limitado. Sem polling contínuo; pull na abertura, foco/resume, reconexão, refresh explícito e após push, com throttle/backoff. Meta p95 <=5s somente em dispositivos ativos e condições de teste definidas; sem garantia para app fechado. Avaliar push se necessário e sustentável.
Servidor: validar identidade, ownership, schema e tamanho antes de persistir; verificar duplicata; checar revisão, FK/ownership, invariantes e entitlement no momento do commit; alterar entidade, quota, registro de operação e evento change log atomicamente. D1 batch é transacional, mas UPDATE condicional com 0 linhas não gera erro sozinho: projetar SQL guardado e constraints/triggers ou encadeamento equivalente que garanta nenhuma alteração de quota/evento/ack sem mutação válida. Não usar BEGIN/COMMIT via Worker binding; provar concorrência e rollback no D1 local e ambiente isolado. T09 define esquema e estratégia; não afirmar algoritmo SQL validado. Operação multi-entidade (vínculo, contagem, soft-delete) indivisível; lote de operações independentes pode ter resultados parciais explícitos, cada operação atômica. Inicialmente uma operação por request para simplificar; batching posterior com teto e medição.
## 3. Pull e bootstrap
```mermaid
sequenceDiagram
  participant B as Android
  participant A as API
  participant D as D1
  B->>A: GET changes?cursor=anterior
  A->>D: Eventos ordenados após cursor da conta
  D-->>A: Página e próximo cursor
  A-->>B: Resumos / tombstones / revision
  B->>B: Aplicar página + cursor numa transação local
```
Cursor opaco de servidor, escopo de conta, monotônico por ordem de commit, não timestamp do cliente; paginação estável, limite inicial 50/100 (medir). Feed contém metadados, não texto longo; conteúdo sob demanda com revisão associada. Se revisão muda durante fetch, reconciliar com mais recente, nunca substituir draft. Bootstrap/resync exige fronteira consistente: capturar high-water mark, listar entidades por cursor de chave imutável e aplicar eventos posteriores; lidar com atualizações/deleções durante paginação, idempotência por revisão; se não houver snapshot real, usar protocolo de reconciliação provado sem lacuna. Cursor expirado -> 410 RESYNC_REQUIRED; manter drafts/outbox, recuperar projeção sem apagá-los. Retenção de eventos e idempotência coordenadas com janela offline; após expiração, operação antiga não reaplicada cegamente (reconciliação/GET ID, revision, ação do usuário). Soft delete e tombstones até janela aprovada T09. Acesso offline somente após conta conhecida e política local de sessão; rede indisponível não cria mock. Reautenticar antes de enviar operações, respeitar expiração de direitos PRO.
## 4. Conflitos
```mermaid
flowchart TD
  A["Web e Android editam revisão 7"] --> B["Web salva: revisão 8"]
  A --> C["Android envia baseRevision 7"]
  C --> D["409 REVISION_CONFLICT"]
  D --> E["Preservar edição local + versão remota"]
  E --> F["Usuário compara e escolhe"]
  F --> G["Manter remoto"]
  F --> H["Salvar cópia ou mesclar"]
  H --> I["Nova operação com revisão atual"]
```
Não last-write-wins silencioso, nem merge automático de código/rich text. Excluir x editar: mostrar tombstone, permitir cópia nova se permitido; não ressuscitar sem confirmação. Conflito com downgrade preserva ambos conteúdos locais, exportação livre; quota do servidor prevalece. Se escolha fica obsoleta novamente, novo conflito. Não contar retries como novas operações ou consumir quotas duplicadas.
## 5. Outros fluxos
- Nota avulsa vinculada: uma origem e instâncias independentes; vínculo e criação/remoção consistentes, IDs próprios e quota por conteúdo/instância lógica; remover vínculo não perde edições, regras T21. Nota criada dentro da tarefa é exclusiva; não transferir silenciosamente.
- Projetos sem obrigatoriedade; status canônico sugerido todo/in_progress/in_review/done, flag de impedimento separado; QA opcional, mapear backlog/doing/qa/ready_for_test sem descartar legado. Datas civis YYYY-MM-DD separadas de instantes UTC e fuso IANA.
- Demo visitante isolada sem auth/telemetria de texto; importação explícita após login, IDs remapeados e quota validada, sem descartar excesso.
- Assinatura: checkout/Play -> evento verificado pelo servidor -> consulta provedor -> entitlement idempotente -> UI lê /me; evento atrasado não reativa plano revogado. Não confundir pagamento iniciado com compra confirmada. Downgrade preserva leitura, exportação e sync; permite reduzir excesso; rejeita aumento que agrava quota.
- IA/tradução: checar recurso PRO, consentimento contextual e fornecedor homologado, reservar quota, enviar mínimo necessário, retornar proposta sem alterar original; aplicar só com confirmação. Local sem API remota; sem fallback pago. Logs sem texto.
