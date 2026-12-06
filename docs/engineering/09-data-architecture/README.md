# Nottiva — Tarefa 09: banco de dados, migração e escalabilidade

> **Revisão T30 — 04/12/2026:** Schema/fixtures históricos; migrar quotas T30 sem perda na T31, validar bytes/linhas. [Fonte vigente](../../product/30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

Data: 03/12/2026. Status: desenho e protótipo SQLite isolado entregues; não é migração de produção. Complementa T06, T07 e [T08](../08-system-design/README.md). Nenhuma alteração em migrations/ ou runtime, nenhum dado real, credencial, cobrança, deploy ou merge.

## 15 decisões aprovadas
D1 relacional; tarefas/notas separadas; instâncias independentes com origem preservada; migração incremental com backup/rollback; projeto opcional; estados canônicos e impedimento separado; preservar anexos antigos e bloquear novos; lixeira 30 dias e exclusão definitiva confirmada; histórico PRO até 5 versões/30 dias dentro da quota; contadores atômicos; textos no D1 inicialmente e R2 apenas quando necessário e autorizado; revisões/log/operação idempotente/tombstones; backups independentes; teste SQL isolado com variantes legadas; expansão apenas com aprovação.
## Entregáveis
- [Modelo, ER e dicionário](data-model.md)
- [SQL experimental](schema.sql) (prefixo nv_, não colocar na pasta de migrations antes de homologar)
- [Teste SQLite reproduzível](test_schema.py)
- [Evidências e limites do teste](test-evidence.md)
- [Migração, validação e rollback](migration-and-recovery.md)
- [Quotas, consistência, sincronização e capacidade](consistency-and-capacity.md)

## Decisões complementares e limites
Copy-on-write de conteúdo imutável deduplicado somente por conta, contagem lógica por instância e histórico; chaves compostas owner/id; sem cascata destrutiva implícita; IDs novos UUID no serviço, aliases para IDs antigos; SQL é esqueleto executável do núcleo, não esquema final de todas as features. Extensões, autenticação e validação runtime ainda pendentes. Não executar em D1 remoto; somente após prova de conceito D1 real, revisão de regras, schema real, backup independente e aprovação. T10 tratará segurança, autenticação e LGPD.

## Revisão arquitetural — 06/12/2026
Ver ../../design/29-onboarding/architecture-review.md. Legado e protótipo não equivalem a runtime homologado. Revisar regras Free/PRO antigas para assinatura mensal única, 2MiB candidato, entitlement e reservas, preservar Clerk como autoridade de sessões e D1 como dados; tiles são projeção UI, sem tabela por default. Nenhuma migração executada.

## Botan Studio
Consultar docs/standards/BOTAN_STUDIO_INFRASTRUCTURE_POLICY.md e docs/standards/nottiva-infrastructure-inventory.md: D1 exclusivo Nottiva, quotas agregadas da conta, isolamento de produto/ambiente, restore testado, nenhuma migração automática.
