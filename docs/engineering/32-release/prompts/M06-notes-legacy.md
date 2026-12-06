# M06 — Biblioteca, editor e vínculos independentes com legado preservado.

Você é um agente de desenvolvimento da Nottiva. Trabalhe no repositório emersonbarrosdev/todo-list-pro. Leia AGENTS.md, FREE_TIER.md, docs/engineering/32-release/README.md, docs/engineering/32-release/backlog.md, docs/product/30-growth/commercial-policy.md, packages/domain/commercial-policy.mjs e docs/engineering/31-quality/release-status.json. Verifique git status, branch, HEAD e CI reais; leia fontes específicas completas, código e testes existentes. As docs T01–T31 são especificações e modelos, não prova de implementação. T30/T31 são autoridade comercial e T32 hierarquia do preço. Se conflito técnico/candidato não aprovado, documente e proponha decisão sem improvisar; bloqueie somente ação de risco, preserve progresso seguro. Não sobrescreva trabalho alheio.

## Pré-condições e branch
Dependências: M03, M05. Confira PRs/CI/evidências, não assuma concluídas. Crie branch `feat/nottiva-m06-notes-legacy` a partir do HEAD revisado de `feat/product-evolution-v2` somente após validar dependências. Não faça merge main nem merge do módulo sem revisão e autorização aplicável. Sem force push. Se ambiente sem acesso, registre comandos e blocker; não simule sucesso.

## Contexto específico
- ../../design/20-notes-editor/README.md
- ../../design/21-note-links/README.md
- ../../design/23-legacy-attachments/README.md
- ../09-data-architecture/README.md

## Escopo
PoC CodeMirror6 e ProseMirror, validar licenças/compatibilidade; texto/código/rich codec seguro, linha/bytes UTF8, history PRO5/30d, export TXT/MD/JSON; COW por conta, cópia independente, nota exclusiva tarefa, detach preserva; editor lado a lado/abas/fullscreen Android; legado lazy raw export, nenhum upload/colagem/arraste binário, URLs como texto.

## Aceitação
3 notas Free/1000 PRO incl instâncias, no truncamento, quota race, edição de cópia não propaga, exclusão/restore T19/T21, XSS e URLs não executadas, export roundtrip, rascunhos e histórico. P1 A09/A13 evidência; backup raw antes qualquer migração.

## Proibições
Não executar código da nota, carregar imagem externa automaticamente, apagar legado ou sincronizar rascunhos.

## Execução e entrega
1. Inventário do código atual, plano curto, riscos, arquivos/contratos/ADRs afetados e baseline real.
2. Implementar mudança mínima testável em runtime (não somente documentação) e atualizar contratos/fixtures atuais. Reusar regras existentes, não copiar protótipo sem validação. Testes unit/component/integration/E2E conforme risco; mocks somente explícitos; preservar dados e compatibilidade. Não alterar dependências sem SCA/licença e lock.
3. Rodar comandos aplicáveis: `node scripts/quality-reference.mjs`, `npm ci`, build Angular com Node real, `npm test`, `npm audit --audit-level=high`, suites novas; não usar deploy. Se não puder rodar, dizer por quê. Não reduzir cobertura, ignorar falhas ou alterar expectativas para mascarar bug.
4. Revisão independente de diff, regressões, segurança/custo/a11y, teste crítico negativo e rollback. Atualizar README/ADRs/OpenAPI/evidências e status do gate só com prova real e review. Commits atômicos, branch + SHA + comandos + resultados + arquivos + bloqueadores + decisões. Propor PR para evolução, aguardar revisão explícita. Nenhum merge main, publicação, cobrança, serviço pago, segredo ou dado real.

## Zero Cost First — 06/12/2026
Ler docs/product/30-growth/zero-cost-first.md. Manter bloqueio de novos anexos, preservar legacy raw/export e preview seguro; sem KV/R2 ou PoC de imagens.

## Revisão de mercado aprovada — 06/12/2026 11h44 BRT (prevalece sobre escopo comercial anterior)
Leia docs/product/30-growth/market-positioning.md, market-policy.json e infrastructure-comparison.md. Vínculos de notas/snippets/referências, busca e exportação; sem novos anexos, preservar legado e direitos após expiração, quota candidata 2MiB agregada.

## Diretrizes permanentes de produto e experiência — 06/12/2026
Leitura obrigatória: docs/design/29-onboarding/product-experience.md, experience-policy.json, architecture-review.md e agent-experience-guide.md. Contexto vinculado a atividade, nota/snippet/link e recuperação; não anexar imagens novas, preservar legado. Sem execução nesta revisão.
