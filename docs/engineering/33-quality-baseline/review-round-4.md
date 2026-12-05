# T33.7 — triagem de SCA e licenças (04/12/2026 BRT)

Base preservada: 46643a6643ffbfa90430159142b99593d6f9f74b, PR #1 draft. Código de referência 494596ec9f05109282afb84b8f488b0f56986c28. CI 47455179666 e 47455380570 verdes. Auditoria ChatGPT autorizada em substituição ao Codex; sem homologação automática. Escopo Web local; sem alteração de produto/lock/infra, merge, deploy, contratação ou M01.

## Evidências independentes recuperadas por leitura GitHub

- Fonte CCA Base Account commit 9c780f11064e828622c4b8d52b5091012609aa52: ca.js blob c1d0b10bf814231cd4226d0408e48c254af52dad (83300 caracteres ASCII); telemetry-content.ts blob e4b9620655c1a853f5fca34d8e197c8577a298ca. Comparação integral do literal escapado com raw original: 84047 caracteres, igualdade verdadeira. CI 47454945161 e 47455179666 confirma hash SHA-256 373bcdaea9398c1f586404f0a39045e09a11949d361ec9c58a46ca5e010f75a4 no literal decodificado do SDK e main. Não identifica automaticamente versões npm internas.
- Os cinco arquivos de nested-inventory.sources foram comparados byte a byte (conteúdo textual e Git blob) com fontes imutáveis: path-to-regexp.LICENSE 983fbe8aec3f4e2d4add592bb1083b00d7366f66, eth-eip712-util.LICENSE e4de2a9fd8595022e176939a3ca2aa27e18614bf, util.cjs 47755cb8d1441225055142a40b412b89958f17c6, abi.cjs 9d85693826329aabfd30bb901290719b1d6246b5, index.cjs c40c52e5ee0453ac758308641dcff11fb9ffa31f. Todos idênticos.
- A árvore Git de Coinbase 19cf710adf79793a9e33a3456a01d8ffddde6b60, sem truncamento, lista no diretório packages/wallet-sdk/src/vendor-js/eth-eip712-util: LICENSE, abi.cjs, index.cjs, index.d.ts, util.cjs. util.cjs declara MPL-2.0; abi.cjs declara MIT; licença ISC do diretório preservada. O arquivo MPL conhecido está preparado como fonte pública com texto da licença e URL imutável. Não prova que não existam outras fontes MPL em prebundles ou artefatos diferentes. Revisar conforme https://www.mozilla.org/en-US/MPL/2.0/ e FAQ.
- path-to-regexp: Clerk commit ec91b9b1826328a327154d0f56ea928f57c277a7, packages/shared/src/compiled/path-to-regexp/index.js blob 7dbeaca3864c56bfa0f861f9152f3e1dacab07f1. Comparação direta com upstream pillarjs/path-to-regexp src/index.ts tags v6.2.1 (blob d754feed491ab08c0bab4cc3abec9ef122b58bcb) e v6.3.0 (83d00ead4e68e08a4f3ee4eaf6a9ed5d0030f6c8). O parser vendorizado contém a proteção safePattern de 6.3.0 (renomeada A, valida separador e emite negative lookahead), ausente em 6.2.1. Evidência favorável para o código vendorizado, não afirma presença nem ausência de outra cópia vulnerável no bundle.
- ws@8.18.3: package.json blob 2004b1c21751ae1c912791aa026b6082ad7543b6 declara condição browser e browser.js blob ca4f628ac17c80e5b1d40910d1b18c605490deda, que exige WebSocket nativo e não implementa a pilha Node. Marcadores das implementações receiver/sender/websocket obtidos das fontes de 8.18.3. A condição browser é evidência de seleção esperada, não prova de tree shaking do Clerk.
- lodash 4.17.21: lodash.js blob 4131e936cd1e0521ac7be3a9d4bfb9f1fdb35462; marcadores das rotinas template e exportações unset/omit/pullAt. Zod 4.6.5: schemas.ts blob 63a4391f88205ef0c4f58f67bc84795e2983eebb; marcadores dos construtores array/set/map e _zod. O lock Nottiva tem lodash 4.18.1, path-to-regexp 6.3.0 (dev), ws 8.23.1, zod 4.6.6; não substituir versões incorporadas por inferência.

## Matriz de triagem

| Candidato | Advisory | Estado inicial T33.7 |
|---|---|---|
| lodash 4.17.21 | GHSA-r5fr-rjxr-66jc, GHSA-xxjr-mmjv-4gpg | Verificar código template e operações de mutação; sem vulnerabilidade aplicável confirmada. |
| path-to-regexp 6.2.1 | GHSA-9wv6-86v2-598j | Proteção de 6.3.0 demonstrada na fonte vendorizada; confirmar artefato. |
| ws 8.18.3 | GHSA-37g9-w4hg-h9qr, GHSA-58qx-3vcg-4xpx, GHSA-96hv-2xvq-fx4p | Entrada browser não contém pilha Node; verificar artefato. |
| zod 4.6.5 | GHSA-mrhx-c7xc-m3w5 | Verificar presença de código de validação de coleções; sem vulnerabilidade aplicável confirmada. |

Fontes: https://github.com/advisories/GHSA-r5fr-rjxr-66jc ; https://github.com/advisories/GHSA-xxjr-mmjv-4gpg ; https://github.com/advisories/GHSA-9wv6-86v2-598j ; https://github.com/advisories/GHSA-37g9-w4hg-h9qr ; https://github.com/advisories/GHSA-58qx-3vcg-4xpx ; https://github.com/advisories/GHSA-96hv-2xvq-fx4p ; https://github.com/advisories/GHSA-mrhx-c7xc-m3w5 .

## Coleta reproduzível no candidato

scripts/quality-embedded-triage.mjs integrado ao passo SBOM existente, sem mudar workflow, dependências ou runtime. Analisa texto dos arquivos JS locais, ESM do SDK e CCA decodificado por AST, sem executar os bundles, com seis asserções sintéticas e controles positivos CCA. Relatório clerk-embedded-triage.json no artefato de CI existente; resumo EMBEDDED_TRIAGE nos logs. Inclui hashes e inputs/contribuições visíveis no stats. Marcadores ausentes não provam ausência de código transformado; marcadores positivos não provam versão/vulnerabilidade. Não bloquear CI por candidatos sem prova de aplicabilidade nem marcar gate de release. CI deste commit precisa ser conferida antes de qualquer conclusão.

## Encerramento objetivo

Não foi localizado nas consultas públicas um BOM/NOTICE oficial completo para clerk-js 6.40.0 e seus prebundles. A árvore fonte não substitui composição do artefato. Solicitar, pelo canal de suporte do mantenedor, inventário versionado, avisos oficiais, confirmação da pilha ws/rotinas lodash/zod incorporadas e lista de arquivos MPL com links de fonte. Para questão de segurança comprovada, usar https://clerk.com/docs/guides/how-clerk-works/security/vulnerability-disclosure-policy ; para suporte geral, https://clerk.com/legal/support-program . Não abrir ticket, issue pública, enviar dados ou contratar serviço sem autorização específica.

Ambiente local Node v22.16.0, npm 10.9.2; git ls-remote falhou por DNS. A execução real de build/triagem depende da CI; não declarar execução local inexistente. Sem homologação M00; preservar branch, gates T31 e produção. Rollback: reverter apenas commit de triagem, sem alteração de lock ou dados.


## Resultado real da CI — 05/12/2026 UTC (04/12 BRT)

CI [47458567835](https://github.com/emersonbarrosdev/todo-list-pro/actions/runs/47458567835), código 501ce1c14cfb4fbbede13479b2f22efab84b92b8, runtime job 145478107476, E2E job 145478107407, reference job 145478107011: todos aplicáveis aprovados, release-readiness ignorado por base evolução. npm ci/build reais; 68/68 unit, 3/3 Chromium, 11/11 negativos de avisos, 6/6 asserções do scanner; audit npm completo e omit=dev 0. Build 1,89 MB/585,13 kB; aviso público 153418 bytes, SHA-256 4b27d628e402b5f19579f9d0565c6032f2fd197745ce2a8c18c947c41a86889a; main SHA-256 8ea1bd8c9ac6c265cc43f319e6a1c396c89d101847b4ec282b346c0c33940354, idênticos ao candidato anterior. CCA hash e tamanho preservados. OSV 78 consultas, 4 candidatos com correspondências, 0 correspondências exatas. Artefato 15906700994, 146037 bytes, SHA-256 6b7d9db03a8a46e3d5e0cf762984c0ce5429ee57e66b94d1fb1040416d07bc31, retenção 7 dias. Resumo integral do log EMBEDDED_TRIAGE versionado em [embedded-triage-evidence.json](embedded-triage-evidence.json), para preservação além da retenção do artefato.

Examinados 7 arquivos JS Web, 1 ESM Clerk e 2 literais CCA decodificados. Nenhuma entrada direta/contribuição no Angular stats para lodash/path-to-regexp/ws/zod. Nenhum marcador de identidade/template lodash, ws receiver/sender/socket Node, browser stub, pathPatched ou construtores/core Zod. Apenas .omit (SDK e main), marcador genérico não atribuído a lodash. Marcadores MPL completos no SDK e main; isBuffer isolado no CCA; controles CCA positivos. Nenhuma evidência positiva de cópia vulnerável dos quatro candidatos no artefato local; não declarar VEX not_affected nem ausência absoluta pela triagem. Avaliação:

- lodash: funções afetadas não identificadas de forma específica; .omit é ambíguo. Presença/alcance não comprovados.
- path-to-regexp: fonte vendorizada tem correção 6.3.0, marcador de proteção ausente no build e nenhum input direto; não afirmar que fonte protegida foi emitida. Candidato 6.2.1 não confirmado no artefato.
- ws: condição browser + ausência dos marcadores das implementações Node constituem evidência favorável; não foi encontrada implementação afetada, sem afirmar exclusão absoluta.
- zod: nenhum marcador específico de coleções/core e nenhum input direto; versão candidata não demonstrada no Web.
- MPL: cópia de util.cjs do diretório upstream exato, texto MPL e instrução de obtenção já presentes; outros arquivos conhecidos nesse diretório são MIT/ISC/declaração de tipos. wrangler.json aponta para dist/todo-list/browser e script deploy prepara os avisos antes de wrangler; nenhum deploy executado. A abrangência em outras variantes e prebundles não está certificada.

## Parecer de disposição

A matriz técnica M00 e a coleta de SCA/NOTICE do Web local foram executadas com sucesso. A investigação não identificou vulnerabilidade incorporada comprovadamente aplicável, nem omissão concreta adicional de licença nos arquivos conhecidos. Não confundir ausência de evidência com prova de ausência: composição completa e aplicabilidade definitiva de prebundles permanecem limitadas pelo upstream. Recomenda-se decisão explícita do proprietário: aceitar o baseline técnico para futura integração na evolução com risco residual documentado e manter SCA/licenças de release bloqueado até confirmação adequada do mantenedor, ou manter M00 pendente se exigir essa confirmação antes da integração. Não aprovar gates T31, liberar produção, realizar merge ou iniciar T34. Nenhum contato externo enviado. Não repetir ciclos de marcadores sem nova evidência material.
