# Backlog mestre — ordem de execução

> Planejamento vigente: consultar docs/engineering/32-release/strategy-authority.md. Especificações comerciais anteriores são históricas; não implementar divisão de planos ou preços antigos. Nenhuma autorização de publicação.
13 módulos com dependências conservadoras. Status inicial planned, exceto atualizações explícitas de execução abaixo.

**M00:** homologado tecnicamente com ressalvas e integrado à evolução pelo PR #1 (`b4ac2f1`); [registro](../33-quality-baseline/owner-approval.md). CI pós-integração a conferir. M01–M12 permanecem planejados, T34/M01 não autorizada. P0 primeiro; M04–M07 após integridade; Android e billing antes lançamento; M10/M11 podem ser desenvolvidos em ramos paralelos só após dependências e coordenação de contratos. M12 exige todos. Módulo não substitui tarefas originais nem estimativa de prazo. Não abrir 13 branches vazias; abrir uma quando pré-condições satisfeitas.
| ID | Prioridade | Módulo | Depende | Prompt |
|---|---|---|---|---|
| M00 | P0 | Estabilizar toolchain e CI antes de mudar produto. | — | [Executar](prompts/M00-quality-baseline.md) |
| M01 | P0 | Contratos compartilhados e autenticação fail closed. | M00 | [Executar](prompts/M01-contracts-auth.md) |
| M02 | P0 | Banco canônico e migração reversível, sem perda de legado. | M01 | [Executar](prompts/M02-data-migration.md) |
| M03 | P0 | Salvamento real, fila offline, conflitos e lixeira. | M02 | [Executar](prompts/M03-durable-sync.md) |
| M04 | P1 | Fundação visual, navegação e idiomas no runtime. | M01, M03 | [Executar](prompts/M04-shell-design-i18n.md) |
| M05 | P1 | Tarefas e organização completas, lista e Kanban. | M03, M04 | [Executar](prompts/M05-tasks-organization.md) |
| M06 | P1 | Biblioteca, editor e vínculos independentes com legado preservado. | M03, M05 | [Executar](prompts/M06-notes-legacy.md) |
| M07 | P1 | Calendário e lembretes locais com datas civis e recorrência. | M05 | [Executar](prompts/M07-calendar-reminders.md) |
| M08 | P1 | Android nativo híbrido e adaptadores offline homologados. | M03, M04, M06, M07 | [Executar](prompts/M08-android-platform.md) |
| M09 | P1 | Assinatura Web/Android verificável e direitos seguros. | M02, M03, M08 | [Executar](prompts/M09-billing-entitlement.md) |
| M10 | P1 | Produtividade determinística e tradução local condicionada à homologação. | M06, M08, M09 | [Executar](prompts/M10-intelligence.md) |
| M11 | P1 | Landing, ativação, Notti e administração privados. | M04, M05, M06, M09 | [Executar](prompts/M11-landing-onboarding-growth-support.md) |
| M12 | P0 release | Homologar todos os fluxos e preparar release reproduzível. | M07, M08, M09, M10, M11 | [Executar](prompts/M12-release-homologation.md) |
## Critérios transversais
DoR: escopo + docs e runtime reais + dependências revisadas + dados sintéticos + baseline CI conhecida + riscos + licença/custo. DoD: testes reais relevantes, regressões, cobertura 80% domínio e matriz crítica integral, SCA e licença, sem P0 novo, sem falso sucesso, revisão independente, documentação e rollback, evidências por SHA. P0 antigos continuam abertos até testes integrados. Gates em T31 não são preenchidos automaticamente pelo agente; revisão humana independente. 
P0 rastreio: A01/A02/A05 M02; A03/A04/A11 M03; A06/A07/A08 M01. A09 M05/M06, A10 M05, A12 M05, A13 M06, A14/A15/A16 M00, A17 M11/M12, A18 M04/M12, A19 M05/M07, A20 M00/M12. Prioridade P0 release para M12. Dependências atualizadas após aprovação somente.
Branches: main estável; feat/product-evolution-v2 integração; feat/nottiva-mXX-slug por módulo. git status e fetch, registrar base SHA, evitar rebase/force em trabalho compartilhado, commits pequenos; PR direcionado à evolução, revisão, CI obrigatória, aprovação aplicável. Só iniciar dependente após integrar e validar. Release PR main somente após todos os critérios e autorização do proprietário; nunca merge/deploy por agente.
Roadmap de agentes: implementador faz diff; revisor independente revisa riscos sem editar inicialmente; QA reproduz com fixtures e reporta; proprietário aprova mudanças de regra, custo, credencial, integração e release. Agente não pode declarar testes que não executou. RAG inicial = ler fontes/SQL autorizado; MCP apenas ferramenta aprovada, não expor secrets; sem fine-tuning, sem agente autônomo para pagamentos/deploy. Sem estimativa fictícia de duração.
## Progressão controlada (T33.9.4)
Estados aceitos: planned, in_progress, review, integrated, integrated_with_reservations. M00 preserva evidência original. Para M01–M12, qualquer estado não planned requer dependências integradas e arquivo de evidência rastreável; estados integrados exigem referência adicional ownerApproval. O validador verifica estrutura e existência, não substitui revisão humana nem prova autenticidade da autorização. ReleaseReady só pode ser true com todos módulos integrados e todos gates aprovados com evidências; quality-release-gate continua independente. Nenhuma mudança de status neste complemento. A prova histórica --freeze-t33 fica vinculada ao candidato T33.9, não impede desenvolvimento posterior.

## Zero Cost First — escopo futuro
[Decisões](../../product/30-growth/zero-cost-first.md). M01 capacidade/auth; M02 contabilidade e reserva; M03 sync econômico; M05 templates; M06 legado sem novos anexos; M08 tradução local; M09 checkout condicionado à capacidade; M10 produtividade determinística e tradução local; M11 Notti e painel; M12 validar custo/Google Play. M01–M12 planned, 22 gates pending. Sem novo módulo ou implementação remota.

## Mercado — revisão aprovada 06/12/2026 11h44 BRT
[Escopo](../../product/30-growth/market-positioning.md). M01 entitlement; M02 quota2MiB e reserva; M03 sync durável; M04 captura; M05/M06 contexto DEV/QA e busca/templates; M09 R$ 5,99 nas três primeiras mensalidades, depois R$ 9,98 sem anual/Free/PRO; M10 regras locais; M11 demo local/Notti/beta15–20; M12 validar usabilidade, preço, capacidade (até50 condicionados), recuperação e Play. Sem mudança DAG/estado/gates.

## Experiência e arquitetura — 06/12/2026
Ler ../../design/29-onboarding/product-experience.md e architecture-review.md. M01/M02/M03 identidade/schema/sync; M04 Originals; M05/M06 core/contexto; M08 Android; M09 compra verificada; M10 guia local; M11 descoberta/pós-venda/Notti/email; M12 testes. Nenhuma progressão.

## Infraestrutura compartilhada
Aplicar política global docs/standards/BOTAN_STUDIO_INFRASTRUCTURE_POLICY.md em cada módulo, conforme matriz docs/standards/nottiva-infrastructure-inventory.md. 30k/dia indicativo Nottiva, limiares compartilhados e locais harmonizados; sem novo serviço ou avanço de estado.
