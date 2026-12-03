# ADRs — decisões arquiteturais
Status: aceitas como desenho pelo proprietário, condições explícitas; não implementadas. ADR-04 e 05 condicionais. Atualizar ou superseder por novo ADR com evidência, não reescrever histórico.

| ADR | Decisão e contexto | Alternativas descartadas inicialmente | Consequência / critério de revisão |
|---|---|---|---|
| 001 | Um repo, um domínio compartilhado, reorganização incremental | dois repos, rewrite, monorepo pesado | Menos duplicação; fronteiras e build por plataforma; revisar se equipes independentes justificarem |
| 002 | Angular standalone/Signals, RxJS onde necessário | NgRx global, componentes gigantes | Estado local previsível; testar race, teardown e perf |
| 003 | Worker monólito modular, D1 inicialmente | microserviços, Firebase/Supabase imediato | Menor custo operacional; capacidade real e limites D1 podem exigir evolução aprovada |
| 004 | Capacitor bundle local + plugins Kotlin, PoC obrigatória | Flutter/RN/Kotlin integral, URL remota | Reuso alto; validar Clerk, SQLite, lifecycle, performance e Play Billing antes de compromisso |
| 005 | IndexedDB Web / SQLite Android via port | LocalStorage, um DB remoto apenas | Offline durável dentro das garantias da plataforma; avaliar evicção, criptografia, plugin e migração local |
| 006 | REST v1, DTO/schema runtime, OpenAPI | GraphQL imediato, any | Contrato verificável, evolução compatível; medir CPU 10ms Free e evitar validação excessiva |
| 007 | Outbox de ações salvas, revision, idempotência e cursor incremental | autosave remoto, polling curto, last-write-wins | Protege intenção e orçamento; mais testes de concorrência; comprovar atomicidade D1 |
| 008 | Entitlements/quotas no servidor | UI como autoridade, assinatura separada | Uma conta/assinatura; offline pode ter direito provisório, reconciliar sem perder dados |
| 009 | QA como fluxo/modelo opcional | modos obrigatórios ou apagar legado | UX simples e valor técnico; preservar campos e mapping |
| 010 | Auth Clerk condicionado à validação e fail-closed | mock fallback prod, trocar provedor sem evidência | Revisar issuer/azp/aud conforme configuração, chave/rotação e mobile T10 |
| 011 | Free-first, adapters de provedores, processamento local | IA paga/ilimitada, automação consumer | Cotas e privacidade; sem custo automático; receita/validação antes de pagar |
| 012 | Testes reais D1, unit, E2E, CI sem deploy automático | mocks como prova única, deploy direto | Gates antes de merge; baseline ainda bloqueada |
| 013 | Migração expand/contract com dados legados, sem DDL no request | reset/drop, auto-heal silencioso | Backup/restore, rollback e compatibilidade; T09 |
| 014 | Dependências mínimas, versão real Node suportada, pin lockfile e ferramentas | version shim, upgrade em massa | Build reproduzível; revisão CVE/licença antes de release |

Referências verificadas: https://capacitorjs.com/docs/android ; https://capacitorjs.com/docs/v8/config ; https://clerk.com/docs/android/guides/account-portal/hosted-auth ; https://clerk.com/docs/guides/sessions/session-tokens ; https://developers.cloudflare.com/d1/worker-api/d1-database/ ; https://developers.cloudflare.com/d1/sql-api/sql-statements/ ; https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria ; https://spec.openapis.org/oas/ . T06 contém limites e preços; reconfirmar no momento de implantação.
