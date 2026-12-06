# Botan Studio — Política compartilhada de infraestrutura

**Versão:** 1.0 — 06/12/2026  
**Escopo:** Nottiva, LiGuardei, STAR PULSE e futuros produtos.  
**Princípio:** Zero Cost First — nenhuma nova despesa sem autorização explícita do proprietário.

## 1. Diretriz central

Os projetos são independentes, mas recursos sujeitos a quotas de conta devem ser administrados como um orçamento único da Botan Studio. Não planejar cada aplicação como se tivesse acesso exclusivo à totalidade do plano gratuito. Não criar contas adicionais para contornar limites ou termos dos provedores.

A política é normativa para agentes de desenvolvimento. As alocações numéricas internas abaixo são propostas iniciais delegadas, ajustáveis mediante evidências e registro, não quotas impostas pelos provedores.

## 2. Arquitetura por produto

| Produto | Infraestrutura de referência | Persistência |
|---|---|---|
| Nottiva | Cloudflare Workers e Static Assets | D1 exclusivo do produto |
| LiGuardei | Hono em Cloudflare Workers; páginas legais estáticas; app React Native/Expo | Neon PostgreSQL remoto e SQLite no dispositivo, com sincronização autenticada |
| STAR PULSE | Hospedagem Cloudflare quando confirmada; processamento do jogo preferencialmente no cliente | Auditar implementação real; não presumir D1 ou outro banco |

As configurações reais dos três repositórios devem ser conferidas antes de qualquer alteração. LiGuardei ainda não tem infraestrutura remota de produção provisionada, conforme último estado conhecido. Não migrar bancos nem trocar stack apenas para uniformizar produtos.

## 3. Inventário e quotas

Manter inventário por conta, produto, ambiente e serviço: Workers, Pages/Functions, Static Assets, D1, Neon, KV, R2, filas, cron, logs, e-mail, autenticação, GitHub Actions e outras dependências efetivamente utilizadas. Registrar plano, limite, unidade, janela de renovação, escopo (conta/projeto/recurso), consumo observado, fonte oficial, data de verificação e ação quando esgotado. Identificar recursos de desenvolvimento e homologação que também consomem quotas.

Referências verificadas em 06/12/2026:

- Workers Free: 100.000 requisições dinâmicas por dia por conta, reinício à meia-noite UTC; até 100 Workers por conta. Pages Functions compartilham a quota dinâmica. Arquivos estáticos servidos diretamente não consomem essa quota; invocações do Worker para servi-los podem consumir. Limite de 20.000 arquivos estáticos por versão de Worker Free.
- D1 Free: armazenamento total de até 5 GB por conta; limites diários de linhas lidas/escritas também são compartilhados por conta e podem causar falhas quando esgotados. Índices também podem aumentar o número de linhas escritas. Conferir valores e limites por banco antes de provisionar.
- Neon Free: a comunicação oficial recente informa 1 GB de armazenamento por projeto e até 100 projetos, sujeitos também aos limites agregados e de computação do plano. Conferir a tabela vigente de CU-horas, transferência, armazenamento agregado, conexões e restauração antes de provisionar. Neon PostgreSQL é um provedor distinto do Cloudflare e do agente Neon/Antigravity.

Não assumir gratuidade ilimitada. Não confundir quotas de conta com limites por requisição, por banco ou por projeto. Revalidar preços, condições e quotas antes de mudanças de infraestrutura e, quando houver acesso autorizado, confrontar com o painel real da conta.

## 4. Orçamento interno inicial de Workers

Proposta operacional para a quota compartilhada de 100.000 requisições/dia:

| Produto | Orçamento indicativo | Percentual |
|---|---:|---:|
| Nottiva | 30.000/dia | 30% |
| LiGuardei | 40.000/dia | 40% |
| STAR PULSE | 15.000/dia | 15% |
| Reserva compartilhada (picos, testes e novos produtos) | 15.000/dia | 15% |
| Total | 100.000/dia | 100% |

Não são quotas dedicadas ou garantidas pelo Cloudflare. Não implantar bloqueios rígidos com base exclusivamente nesta estimativa. Ajustar conforme uso observado e preservar margem para operações críticas. Incluir outros Workers da conta no cálculo. Fórmula inicial: requisições dinâmicas/dia = soma de usuários ativos diários × chamadas médias por usuário + tarefas automáticas, bots, testes e demais chamadas. Usar cenários e picos, não apenas médias ou MAU. Identificar dados faltantes sem inventá-los.

## 5. Monitoramento e contenção

Adotar limiares internos sobre consumo total da conta e orçamento individual: 50% (acompanhar), 70% (investigar e otimizar), 85% (reduzir operações não essenciais), 95% (modo de contenção, preservar operações críticas dentro do limite remanescente). Harmonizar com circuit breakers existentes. Não prometer disponibilidade após esgotamento da quota do provedor.

Medir requisições por Worker, erros 429/5xx, CPU, latência, linhas D1 lidas/escritas, armazenamento, computação Neon, tráfego, uso de CI e despesas reais. Consolidar visão diária e tendência mensal quando houver dados. Usar métricas oficiais e ferramentas gratuitas existentes; não inventar um monitoramento ativo nem provisionar novos serviços sem autorização. Se não houver acesso à conta, registrar a lacuna e fornecer instruções para o proprietário obter os dados. Evitar polling de monitoramento que consuma a própria quota excessivamente.

## 6. Otimizações e degradação segura

- Servir assets diretamente pelo CDN; evitar Worker para arquivos estáticos quando desnecessário.
- Cachear somente conteúdo permitido; nunca compartilhar cache de dados privados entre usuários. Usar paginação, consultas indexadas, limites de payload, deduplicação e processamento em lote quando adequado.
- Nottiva: sincronizar mudanças incrementais e evitar consultas repetidas a tarefas e estatísticas.
- LiGuardei: priorizar SQLite local, outbox transacional, sincronização incremental idempotente, catálogo cacheado conforme licenças e fallback manual. Nunca perder alterações pendentes em razão de quota.
- STAR PULSE: manter renderização, física, áudio e gameplay no dispositivo; não chamar backend a cada frame. Agrupar eventos autorizados e limitar rankings/telemetria.
- Em falhas temporárias, respeitar Retry-After quando disponível, aplicar backoff com jitter e limite de tentativas. Não gerar tempestades de retentativas.
- Desativar primeiro enriquecimento, recomendações secundárias, rankings, atualização de radar, tarefas opcionais e polling. Preservar segurança, privacidade, consistência e dados pessoais; informar indisponibilidade com clareza. Nunca relaxar autenticação ou autorização para economizar recursos.
- Evitar dependência operacional de outro produto: uma falha no Nottiva não deve impedir o LiGuardei de funcionar localmente, e vice-versa.

## 7. Isolamento, segurança e recuperação

Cada produto e ambiente deve ter Worker, bindings, banco, credenciais, namespaces, migrações e permissões próprios, conforme aplicável. Não compartilhar sessões de autenticação, tokens, dados de usuários ou chaves privadas entre produtos. Não conceder acesso cruzado por conveniência. Aplicar menor privilégio, segredos fora do Git, HTTPS, redação de logs, retenção mínima e LGPD. Não incluir identificadores sensíveis em relatórios globais.

Definir backups, restauração testada e procedimento de rollback dentro dos limites reais dos planos. SQLite local não substitui backup remoto; registros não sincronizados podem ser perdidos na troca de aparelho. Registrar dependências críticas e risco de indisponibilidade compartilhada. Não fazer testes de carga em produção sem autorização e orçamento de quota definido.

## 8. Controle financeiro e evolução

Não contratar, cadastrar cartão, ativar cobrança por uso, upgrade, criar contas externas ou provisionar novos serviços sem autorização correspondente. Não presumir que alertas de orçamento constituem teto de cobrança. Ao aproximar-se de limites, apresentar alternativas: otimização, redistribuição interna, redução de carga opcional e, apenas como proposta, mudança de plano/provedor. Informar custos fixos e variáveis, impostos/câmbio quando aplicáveis, impacto nos três produtos e estratégia de reversão. A decisão financeira cabe ao proprietário.

## 9. Governança e instruções aos agentes

Em cada repositório, incorporar este documento em `docs/standards/BOTAN_STUDIO_INFRASTRUCTURE_POLICY.md` (ou caminho equivalente existente), referenciá-lo no `AGENTS.md` e nas regras `.agent/` quando suportadas, e atualizar documentos de arquitetura, Zero Cost First, roadmap, status e ADRs pertinentes. Preservar decisões históricas e evitar cópias conflitantes. Manter versão e data da política; futuras alterações globais devem ser propagadas aos três projetos e registradas, sem presumir sincronização automática.

Antes de implementar: ler a governança local, auditar configurações e consumo acessível, identificar impacto global, propor ajustes e documentar evidências. Implementar melhorias reversíveis apenas no escopo já autorizado. Não alterar outros repositórios sem autorização própria; não realizar PR, merge, deploy ou publicação fora das permissões vigentes de cada projeto. Não bloquear o desenvolvimento independente por ausência de métricas privadas: registrar a pendência.

Entregar inventário, matriz de quotas, riscos por produto, orçamento interno, plano de otimização, estratégia de contenção e relatório de alterações/testes reais. Manter status de planejado, implementado, testado e produção separados. Nenhuma métrica, gasto, integração ou teste deve ser declarado como realizado sem evidência.

## 10. Fontes oficiais

- Cloudflare Workers Limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers Pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Static Assets: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- Pages Functions Pricing: https://developers.cloudflare.com/pages/functions/pricing/
- D1 Pricing: https://developers.cloudflare.com/d1/platform/pricing/
- D1 Limits: https://developers.cloudflare.com/d1/platform/limits/
- D1 daily enforcement: https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/
- Neon Pricing: https://neon.com/pricing
- Neon Free Plan update: https://neon.com/blog/neon-free-plan-1-gb-per-project
- GitHub Actions billing: https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions

As referências são pontos de verificação, não garantias de preços ou quotas futuros. Não foi consultado o painel privado da Botan Studio nesta elaboração.