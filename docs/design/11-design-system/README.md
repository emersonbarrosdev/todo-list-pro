# Nottiva — Tarefa 11: Design System v1.0 (fundação)

> **Revisão T30 — 04/12/2026:** Tokens inalterados, Claro único Free, Dark e demais três PRO. Catálogo visual não comprova direitos. [Fonte vigente](../../product/30-growth/commercial-policy.md). A especificação original abaixo é histórica em caso de conflito comercial; evidências originais preservadas.

Data 03/12/2026. 14 decisões aprovadas: minimalismo profissional, DS próprio + CDK, SCSS/CSS tokens, Inter + mono local, Lucide, densidade responsiva, 5 temas, motion reduzido, skeletons/empty/error, Android adaptado, WCAG 2.2 AA objetivo, feedback proporcional, catálogo/protótipos/testes, reaproveitamento progressivo. Kit de marca [v1](../../brand/nottiva/v1/README.md) preservado; SVG do ícone aprovado reutilizado no protótipo. 
Entrega de referência e código técnico **isolado**, não mudança funcional em src/ ou instalação de bibliotecas. 
- tokens.json: fonte canônica de paletas e escalas
- tokens.css: variáveis CSS geradas nesta etapa
- _components.scss: estilos básicos de referência (CSS válido/SCSS)
- catalog.html: protótipo autocontido, abrir localmente, sem backend, CDNs, login, pagamento, persistência ou dados reais; mudança de tema, sidebar, quadro/lista, avanço de cards, criação de exemplo, nota simulada, catálogo e feedback. Não é app final. 
- guidelines.md: regras visuais e integração
- components.md: contratos e estados de componentes
- contrast-checks.mjs e contrast-report.md: verificações numéricas de contraste
- visual-test-plan.md: cenários visuais e acessibilidade ainda pendentes
Fontes e ícones: Inter e JetBrains Mono (OFL 1.1), Lucide (ISC e atribuições upstream), Angular CDK (validar versão/licença antes de instalar). Fontes locais planejadas; arquivos de fontes não incluídos, fallback no protótipo. Sem dependência adicionada ao package.json. Não copiar marca de concorrente. Não realizar deploy/merge. T12 i18n; T13 integração dos temas; T14–23 refatoração por feature. 

## Nottiva Originals — diretriz permanente
Ler ../29-onboarding/product-experience.md e concepts/. Biblioteca visual autoral UI/stickers/motion, duas direções candidatas; não substituir Lucide de uma vez nem alterar marca v1. Apple HIG, Material/Android, WCAG; review de design, proveniência e legibilidade antes de integração.
