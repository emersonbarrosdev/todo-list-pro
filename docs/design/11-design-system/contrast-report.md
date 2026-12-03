# Evidência de contraste — 03/12/2026
Executado em JavaScript isolado, função verify serializada em contrast-checks.mjs, dados idênticos a tokens.json. Fórmula WCAG luminância relativa sRGB, comparação sem arredondamento. 195 pares, 0 falhas. Não é teste de renderização ou conformidade total.
| Tema | Pares | Menor contraste texto | Menor contraste não textual |
|---|---:|---:|---:|
|Claro|39|5.48:1|3.71:1|
|Dark|39|6.94:1|4.09:1|
|Nottiva Purple|39|7.11:1|4.25:1|
|Neo|39|7.03:1|4.77:1|
|StarPulse|39|7.49:1|4.67:1|
Testes: text/muted/accent/status em bg/surface/raised, onPrimary sobre primary/hover, control/focus/primary/hover em três fundos, focus/onPrimary. Borda decorativa não testada como limite de controle. Sem opacity/gradiente/composição, logo não é texto funcional; disabled e estados reais precisam revisão. Executar node contrast-checks.mjs para repetir. Nenhum screenshot ou teste de navegador executado.
