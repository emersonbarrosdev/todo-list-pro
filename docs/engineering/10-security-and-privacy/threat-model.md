# Modelo de ameaças STRIDE
Escopo: Web Angular/IndexedDB, Android Capacitor/SQLite/Keystore, Worker REST v1, D1, identidade Clerk, pagamentos e IA/tradução candidatos. Base T07 A06/A07/A08/A13/A17 e T09. Riscos qualitativos pré-controle, P0 bloqueia release; não vulnerabilidades exploradas.
```mermaid
flowchart LR
  U["Pessoa / dispositivo não confiável"] --> W["Web / Android + cache local"]
  W <-->|TLS / identidade| C["Clerk"]
  W -->|HTTPS JWT| API["Worker: trust boundary"]
  API -->|owner derivado| D[("D1 privado")]
  API -->|solicitação mínima autorizada| AI["IA remota homologada"]
  W -->|checkout| P["Stripe / Play"]
  P -->|webhook autenticado| API
  D --> B["Backup protegido / operador autorizado"]
```
Ativos: identidade e sessão; tarefas, código, notas, vínculos, anexos antigos; fila offline/rascunhos; entitlement e recibos; segredos/keys; backups; registros de aceite e solicitações LGPD. Dados de usuário podem incluir informações pessoais e segredo empresarial. Fronteiras: dispositivo (inclusive XSS/root), rede, Worker, DB, operador, terceiros e webhook. Browser/app não confiáveis para autorização, quotas ou preço.
| ID | STRIDE / ameaça | Risco | Controles e verificação |
|---|---|---|---|
| S01 | Spoofing: JWT falsificado, issuer/azp errado, mock prod | P0 | SDK/verificação criptográfica, allowlist, fail closed; tokens assinados fixture e negativos |
| S02 | Spoofing: OTP abuso, enumeração, takeover/link de conta | P0 | provedor, cooldown, mensagens neutras, reauth, vínculo por sub verificado; testes login e troca conta |
| S03 | Tampering: BOLA/IDOR, alteração owner/plano, vínculo cruzado | P0 | predicado owner em toda consulta, DTO allowlist, FK composta, autorização recurso; pares A/B |
| S04 | Tampering: perda de revisão, replay, falso sucesso | P0 | commit atômico com quota/log/ack, revision, operationId, hash; teste de concorrência e falha |
| S05 | Injection: SQL, XSS persistente, links e paste | P0 | prepared statements, validação, sanitização allowlist e CSP, render código como texto; fixtures maliciosas não executadas |
| S06 | Repudiation: cobrança, aceite ou exclusão não rastreáveis | P1 | trilha mínima, versão/hash do termo, request ID, evento pagamento verificado; não guardar corpo |
| S07 | Disclosure: cache local/logout, export, logs, backups | P0 | isolamento por conta, Keystore, cache no-store, export autenticado, backup criptografado; testes de troca/restauração |
| S08 | Disclosure: segredo em JS/APK/repo, dependência ou build | P0 | secrets servidor, CI restrito, scan, lockfile, proteção branch e signing key; inspeção bundle |
| S09 | DoS: requests, payload, spam OTP, IA/armazenamento | P0 | teto streaming, quotas atômicas, rate limit individual/global, backoff, proteção orçamento |
| S10 | Elevation: webhook falso, replay, downgrade burlado | P0 | assinatura webhook + consulta provedor, idempotência, entitlement servidor, negar payload plano |
| S11 | Disclosure/Tampering: prompt injection, envio de código a terceiro | P0 | provider allowlist, minimização, saída schema, tools restritas, aprovação humana, sem execução de código |
| S12 | SSRF/unsafe API: links ou ferramentas externas | P0 | sem fetch arbitrário de URL pelo servidor, destinos fixos, validação de saída, timeout, sem redirects livres |
| S13 | Mobile: deep link hijack, WebView insegura, backups do OS | P0 | App Links verificados, SDK/navegador sistema, PKCE/state/nonce conforme fluxo, bridge allowlist, sem cleartext/debug release |
| S14 | Privacidade: retenção indevida, dados de menores, transferência | P0 | inventário/bases legais, minimização, processo direitos, DPA e mecanismo ANPD, política etária revisada |
| S15 | Operação: erro expõe SQL, indisponibilidade/restore | P1 | erros sanitizados, monitoramento sem conteúdo, backups testados, runbook incidente |
| S16 | Supply chain: dependência/plugin comprometido | P0 | SCA, licença, pin, CI, revisão, sem scripts arbitrários, atualização compatível |
Risco residual: dispositivo comprometido ou extensões, credencial roubada até revogação/expiração, dados offline removidos pelo OS, indisponibilidade fornecedor, limites Free, erro humano. Não prometer proteção absoluta nem E2EE. Revisar modelo após introdução de pagamentos, IA, colaboração ou novos fornecedores; nenhum RAG/MCP/agent autônomo no MVP. 
