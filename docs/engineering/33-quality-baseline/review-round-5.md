# T33.8 — correções finais após auditoria Neon

Autorização do proprietário 05/12/2026 BRT: implementar portabilidade LF/CRLF, preservar parecer integral, atualizar PR #1, melhorar executor Python e isolamento de mutações. Base 70756239efe2387c50d95fb29bcdf0692419a5da; código anterior 501ce1c; CI anteriores 47458567835 e 47458875620. Branch feat/nottiva-m00-quality-baseline, PR #1 draft para feat/product-evolution-v2. Sem merge, deploy, mudança externa, contratação ou T34.

## Correções

- .gitattributes fixa third-party/** text eol=lf. Nenhum blob existente de third-party alterado; hashes originais permanecem exigidos, sem normalização no validador.
- quality-checkout-eol.mjs usa checkout-index em diretório temporário com core.autocrlf=true e compara cada arquivo protegido com blob do índice e worktree. Controle separado prova que Git converte arquivo desprotegido para CRLF. Não altera índice/configuração do clone original.
- quality-reference.mjs detecta Python 3 com sqlite3 (py -3, python3, python conforme plataforma); erros de suíte continuam falhando, falta de interpretador não vira sucesso. --python-only permite rodar as 4 suítes Python no job Windows.
- quality-notice-regression.mjs preserva todos os 11 negativos e adiciona remoção de candidato upstream (12 total). Cópias temporárias de fontes, avisos do build, lock e arquivos SDK necessários; nenhuma mutação em arquivos versionados ou assets do build original. O validador de licenças usa o script original em cwd isolado, com fixture mínima de dependências; a CI também roda o inventário completo real antes das mutações. Em interrupção abrupta pode sobrar pasta temporária, nunca arquivo original alterado.
- CI inclui verificação LF/CRLF Linux e job Windows nativo com Node da .nvmrc, checkout, Python, npm ci, build, avisos e negativos; release-readiness passa a depender também desse job, mas continua restrito a PR para main. Runner padrão gratuito em repositório público (visibilidade confirmada); não contratamos serviços. Nenhum gate T31 marcado como aprovado.

## Parecer independente

[Neon — parecer integral](neon-independent-review.md), Git blob 20d2b7afa9bc727b9d5b574df5382bac147d3e6f idêntico ao Markdown fornecido. Aprovado com ressalvas para M00, não para publicação. Evidência adicional: .omit é omitOrganizationId do Clerk; browser-tabs-lock sem import lodash; isows usa WebSocket nativo em browser/workerd; zod peer opcional sem marcadores específicos; fonte path-to-regexp tem mitigação 6.3.0. A auditoria reproduziu unitários, coverage, audit, SBOM, hashes e OSV; build/E2E/negativos localmente limitados por Node 24.13.0, Python ausente e CRLF, confirmados pela CI anterior. Não declarar VEX formal nem cobertura integral upstream.

## Pendências obrigatórias de publicação (não executar agora)

1. Workers Builds: todo-pro falha pré-existente conforme Neon; auditar painel e garantir Node 24.15.0 e preparo de avisos em todo caminho de deploy, ou desabilitar builds automáticos mediante autorização. Nenhuma configuração externa alterada.
2. Branch protection: configurar políticas/checks obrigatórios antes de produção, incluindo windows-portability quando aplicável; sem mudanças nesta etapa.
3. Expor acesso visível aos avisos e fontes MPL na UI (M04/M11/M12 conforme planejamento); confirmar obrigações jurídicas Web/Worker/Android.
4. Solicitar confirmação adequada de SBOM/NOTICE do SDK efetivamente adotado para release, ou revisar alternativa; risco residual documentado, sem afirmar inexistência de outras cópias.
5. Demais 22 gates T31 seguem pending, releaseReady false. P0 funcionais pertencem aos módulos planejados.

Melhorias opcionais futuras: remover @clerk/backend se comprovadamente não utilizado, e-mails de teste .invalid, acompanhar deprecations. Não alterar dependências agora. Atualizar clone local somente após decisão do proprietário; não sobrescrever trabalho local.

## Validação

CI do novo SHA precisa ser conferida. Nenhum resultado futuro presumido. Rollback por revert dos commits desta etapa; não há alterações em produto, dependências, D1 ou Clerk. Homologação com ressalvas depende de validação e decisão explícita do proprietário.


## Ajuste após primeira CI real da T33.8

CI 47591517177, código 01a1a54: Linux reference, runtime e E2E aprovados; Windows comprovou checkout dos 68 arquivos com autocrlf=true, zero divergências de bytes, controle CRLF, Python via py -3, quatro suítes Python, npm ci, build real, aviso público com o SHA original e 12/12 negativos. O último git diff falhou no Windows para dois blobs upstream originalmente CRLF (210b19e5... e a7d00bfd... em upstream-notices). A regra text eol=lf abrangente tentava normalizar esses dois originais na comparação/staging, embora o checkout e validadores de hash tivessem passado. Não alterar seus bytes ou recalcular referências: exceções específicas -text !eol preservam os originais, mantendo eol=lf para os demais. Verificador agora deriva a expectativa de atributos dos bytes do blob e exige diff limpo com autocrlf=true, antes e depois dos negativos em ambos sistemas. Controle local em Git sintético confirmou checkout LF/CRLF e diff limpo com as exceções; CI real do novo SHA obrigatória. Nenhuma alteração aos blobs de terceiros. Workers Builds externo voltou a falhar, sem alteração da configuração externa, conforme ressalva pré-existente.
