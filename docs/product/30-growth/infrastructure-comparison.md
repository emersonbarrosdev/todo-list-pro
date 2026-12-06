# Nottiva — avaliação Cloudflare x Supabase (06/12/2026)
Parecer consultivo, nenhuma integração, conta, PoC remota, contratação ou migração autorizada. Base revisada: wrangler.json no candidato 9208b9b: Worker existente, Angular Static Assets, /api/* run_worker_first, binding DB existente; worker/index.ts usa D1 diretamente e identifica dados por conta Clerk. O runtime legado ainda contém ensureDbSchema e SELECT * de tasks; otimizar via M01/M02/M03 autorizados, não presumir sync incremental implementado. Sem métricas reais dos painéis.
## Limites oficiais Free
Cloudflare Workers 100k req dinâmicas/dia, 10ms CPU; assets estáticos diretos sem quota de requisições; D1 5M linhas lidas e 100k escritas/dia, 500MB/banco, 5GB/conta, 10 bancos, 50 queries/invocação, 7d Time Travel. D1 serializa queries por banco, filas podem retornar overloaded; desde 01/09/2026 exceder quota diária falha. Sem cobrança por egress D1/Workers. Clerk Hobby 50k MRU, diferente de MAU. Supabase Free 500MB/projeto, 2 ativos, CPU compartilhada/500MB RAM, 50k MAU, 5GB egress não cacheado +5GB cacheado por organização/mês (não intercambiáveis), 1GB arquivos, API requests sem quota numérica mas compute/conexões/egress finitos, pausa por baixa atividade após semana. Backup lógico externo periódico recomendado; sem garantia de disponibilidade contínua. Supabase Auth SMTP padrão restrito a membros do projeto e baixa taxa; produção exige SMTP próprio/alternativa homologada. Supabase suporta JWT Clerk/RLS; não duplicar auth. Hyperdrive suporta Postgres Supabase, 100k statements/dia Free, sem remover limite Worker/egress/compute; integração nova e não autorizada.
## Alternativas
A: manter Cloudflare+D1+Clerk (recomendação de lançamento; menor mudança, sem novo fornecedor, sem egress, alinhada ao baseline). B: Cloudflare static+Worker+Clerk+Supabase Postgres como única fonte, via API/RLS ou Hyperdrive após homologação; mais concorrência potencial e SQL Postgres, mas mesmo teto individual, egress, pausa e migração; não usar service role no cliente, preservar isolamento/transactions, owner sub text. C: Cloudflare static + Supabase backend/Auth; reescrever contratos, migração de identidade/OTP/SMTP, pagamento/sync/segurança; não recomendado agora. D: D1+Supabase ativos para mesmo dado; risco divergência, dupla escrita, custo e recuperação; rejeitar. Não usar outro banco para contornar quotas nem replicar dados reais sem autorização e revisão LGPD.
## Cenários e expansão
10k usuários simultâneos não equivale a 10k cadastros. 10k x 10 chamadas =100k req/dia, antes de consumo anterior. 10k x 1 chamada/30s =>333,3 req/s; a 2 queries/req =>666,7 queries/s. 5ms por query dá teto teórico 200/s por D1, sem overhead, não benchmark. Supabase Postgres concorrente também tem limites RAM/CPU/pool/I/O; sem benchmark não garantir 10k. Egress exemplo 1000 usuários x 20 sessões/mês x 250kB não cacheados =5GB antes de overhead. Com 50 clientes *2MiB*1,5=157,2864MB, antes de legado; 100=314,5728MB. Margens 60/80/90 e reserva por cliente; unknown blocks growth. Medir p95/p99, erro/overload/429, rows read/write, CPU, tamanho físico, picos, restore, account-wide usage; teste local/isolado, não atacar produção. A 60% investigar; 80% suspender novas vendas; 90% proteger existentes/rascunho. Avaliar índices e batches, sync delta, paginação, cache. Sharding D1 por owner/coorte somente se prova de capacidade e decisão específica; shared daily quotas continuam. Paid Cloudflare base US$5/mês, D1 10GB/banco, 5GB incluídos, 25B reads/50M writes mensais; excedentes e número de bancos podem cobrar. Supabase Pro desde US$25/mês, 8GB disk por projeto e 250GB egress incluídos, extras possíveis. Não converter moeda nem assumir custo final. Upgrade com receita recebida, margem, aprovação separada, limite/alerta de gasto, não calendário fixo. Se concorrência/SQL justificar, prova comparativa sintética Postgres local antes de PoC hospedado autorizado. Migração: port/repository pequeno no domínio, SQL adapters e testes de contrato; mapear SQLite->Postgres, constraints, transactions, UTC, owner text, quota/reservas/receipts/revisions, snapshot/hash, restore, janela de freeze e delta, uma fonte autoritativa, rollback testado; manter Clerk e API, sem dupla escrita. Nenhuma migração executada.
## Fontes oficiais consultadas
https://developers.cloudflare.com/workers/platform/pricing/
https://developers.cloudflare.com/workers/platform/limits/
https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
https://developers.cloudflare.com/d1/platform/pricing/
https://developers.cloudflare.com/d1/platform/limits/
https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/
https://clerk.com/pricing
https://supabase.com/pricing
https://supabase.com/docs/guides/platform/billing-on-supabase
https://supabase.com/kb/faqs/platform/egress-cost
https://supabase.com/kb/faqs/platform/free-project-pausing
https://supabase.com/docs/guides/platform/backups
https://supabase.com/docs/guides/auth/auth-smtp
https://supabase.com/docs/guides/auth/third-party/clerk
https://supabase.com/docs/guides/database/connecting-to-postgres/pooling-and-limits
https://developers.cloudflare.com/hyperdrive/platform/pricing/
https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/

## Orçamento compartilhado Botan Studio
As projeções anteriores de 100k/dia são limites do provedor por conta, não capacidade dedicada da Nottiva. Adotar referência indicativa 30k/dia e incluir demais produtos, testes e bots. Ver docs/standards/BOTAN_STUDIO_INFRASTRUCTURE_POLICY.md e nottiva-infrastructure-inventory.md (caminho correto docs/standards/nottiva-infrastructure-inventory.md). Sem métricas privadas confirmadas.
