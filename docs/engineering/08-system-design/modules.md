# Organização do repositório e módulos
Proposta incremental, sem mover arquivos agora. Usar npm workspaces somente se ajudar build e compartilhamento; não introduzir Nx/Turborepo sem necessidade. Começar preservando src/, worker/, migrations/ e scripts atuais; estabilizar build antes de reorganizar. Estrutura-alvo:

```text
apps/
  web/                  # Angular SPA; shell, routes, features
  android/              # capacitor.config, projeto Gradle/Kotlin, plugins
packages/
  ui/                   # componentes, tokens, temas, i18n
  contracts/            # DTOs, enums, schemas runtime, erros
  domain/               # regras puras e casos de uso compartilháveis
  platform/             # ports e adapters Web/Android
  sync/                 # fila, merge assistido, projeção, estado de save
worker/
  src/
    index.ts            # composição e fetch
    http/               # middleware, routing, errors
    modules/            # identity, projects, tasks, notes, calendar,
                        # sync, entitlements, billing, intelligence, privacy
    db/                 # repositories, bindings, transações
    providers/          # auth, payment, AI gateways
migrations/             # SQL versionado
tests/                  # fixtures, integração D1, contratos e E2E
docs/                   # produto, ADRs, OpenAPI, engenharia
.github/workflows/      # CI sem deploy (a implementar)
```
Android reutiliza build Angular via webDir (bundle local) com configuração de plataforma; apps/web é workspace de UI comum, não duplicar telas. Scripts e output path ajustados juntos, preservando Static Assets. Não mover caminho físico só para parecer arquitetura moderna.
Dependências: UI -> facade/use case -> domain/ports; adapters implementam ports; domain e contracts não importam Angular, Capacitor, Worker, DOM, SDK ou SQL; Worker pode importar contracts e regras puras. Evitar dependências circulares e módulos compartilhados genéricos gigantes. Interfaces somente onde existe fronteira real. Composição por DI Angular e factories Worker. Server valida regras mesmo se compartilhadas.

## Frontend
Features: workspace (menu, projetos e favoritos), tasks (quadro/lista/card/editor, QA opcional), notes (lista/editor rico/código/vínculo), calendar, settings/account, billing, intelligence, landing/demo/legal. Separar componentes de apresentação, containers/facades e estado persistente. Templates e SCSS externos quando extensos. Signals computed para estado derivado; RxJS para fluxos assíncronos/cancelamento quando vantajoso. Estado de draft por entidade e sessão, immutable. Route lazy; páginas públicas e privadas distintas; guard de alterações não salvas para navegação SPA, tratamento de back/close Android, recuperação local para encerramento abrupto. beforeunload não é garantia.
Ports mínimos: AuthPort (session, getAccessToken, logout), RepositoryPort (get/list, atomicLocalCommit), TransportPort (send/pull), LifecyclePort (online/resume), SecureStoragePort (credenciais), TranslationPort, BillingPort, NotificationsPort, ClipboardPort. Tokens SDK/Keystore quando aplicável, nunca guardar token de longa duração em IndexedDB nem embutir secret no APK. Web HTTPS, CSP e caches privados; storage pode ser removido pelo navegador/usuário, solicitar persistência quando possível e informar estado. Android SQLite com proteção de dados do app e política de backups, chave/secret em Keystore se necessário; avaliar criptografia local e threat model T10, não prometer E2EE.
## Backend
Módulos com handler, schema/DTO, use case, repository; erros centralizados, D1 batch transacional e escritas condicionais; validar resultado efetivo antes de responder sucesso. Contrato v1 não usa campos do usuário como autoridade de ownership. Perfil, projeto, tarefa, nota, vínculo, quotas e eventos persistidos por conta. Calendar consulta tarefas/recorrências, não duplica tarefas. Billing processa eventos verificados e mantém entitlement canônico. Intelligence usa regras locais e gateway remoto com limites, não envia nota automaticamente. Analytics apenas metadados mínimos. Logs request ID e status/latência, sem conteúdo. Migrations fora do runtime.
## Plataforma e publicação
Dev/test/staging/prod separados, sem mock em produção; sem base de produção em CI. URL Web atual preservada com compatibilidade de rotas; API absoluta HTTPS por configuração no APK, CORS origens explícitas quando aplicável, não tratar CORS como autenticação. Login Android validar SDK oficial Kotlin/hosted flow com navegador do sistema, callback verificado e tokens curtos; não depender de cookie WebView nem OAuth em WebView sem suporte do provedor. PoC com Clerk mesma instância/identidade, sem misturar contas. APK para teste interno, AAB assinado para Play; appId definitivo após verificar marca/registro, keystore fora repo, versionCode monotônico, target SDK conforme política vigente. Web e app releases podem ser independentes, compatibilidade v1 e política de versão mínima comunicada; não apagar fila offline de clientes antigos. Recursos nativos adaptados: voltar, teclado, foco, safe area, seleção/cópia, notificações, ML Kit e Play Billing. Sem remote server.url no release.
