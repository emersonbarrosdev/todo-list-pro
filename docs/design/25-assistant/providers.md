# Pesquisa oficial — 04/12/2026
Workers AI Free 10000 Neurons/dia reset 00 UTC, excedente falha; Paid US$0.011/1000 Neurons adicionais + plano Workers Paid, proibido FREE_TIER. Alguns modelos passaram a exigir Paid em 28/07/2026. Granite @cf/ibm-granite/granite-4.0-h-micro (3B, Apache-2.0) tabela 1542 Neurons/M tokens input e 10158 output, US$0.017/M input e US$0.112/M output. Candidato principal por integração Worker e baixo custo; confirmar disponibilidade Free no projeto real e qualidade PT/EN/ES, structured output support e licença variante servida. Não há benchmark. Cloudflare declara compromissos de não treinamento com customer content, exceções segurança/legal, features stateful/logs podem reter; não habilitar AI Gateway logging/cache, fine-tuning ou stateful; revisar DPA, região/transferência, AUP, modelo e retenção efetiva.
https://developers.cloudflare.com/workers-ai/platform/pricing/
https://developers.cloudflare.com/workers-ai/platform/data-usage/
https://developers.cloudflare.com/workers-ai/models/granite-4.0-h-micro/
https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/
https://www.ibm.com/granite/docs/models/granite4-0
https://huggingface.co/ibm-granite/granite-4.0-h-micro
Groq Free openai/gpt-oss-20b e 120b: tabela Free 30 RPM, 1000 RPD, 8000 TPM, 200000 TPD por organização/modelo conforme limites efetivos; não confundir Developer. 20B Developer preço listado US$0.17/M input e 0.36/M output, não contratar. Llama 3.1 8B/3.3 70B retirados Free/Developer 16/08/2026. GPT-OSS Apache 2.0 + usage policy, suporte strict structured output nos dois modelos, schema não garante verdade. 20B candidato alternativo; 120B só se qualidade justificar, sem auto fallback. Reasoning tokens entram no orçamento; verificar cap total output inclui reasoning e overhead. Desativar built-in tools, browsing, execução, stateful e batch. Groq informa sem retenção de inferência por padrão, logs excepcionais até 30 dias (ou obrigação legal), ZDR configurável; exigir verificar ZDR efetivo e DPA/transferência antes de dados reais, sem alegar garantia absoluta.
https://console.groq.com/docs/rate-limits
https://console.groq.com/docs/deprecations
https://console.groq.com/docs/models
https://console.groq.com/docs/structured-outputs
https://console.groq.com/docs/your-data
https://console.groq.com/docs/legal/services-agreement
https://openai.com/index/introducing-gpt-oss/
https://help.openai.com/en/articles/11870455-openai-open-weight-models-gpt-oss
Gemini API Unpaid: termos atuais permitem melhoria de produtos e revisão humana; proíbem dados sensíveis, pessoais ou confidenciais. Bloquear dados reais mesmo com confirmação do usuário. Apenas fixtures sintéticas em eventual teste autorizado; não contratado. https://ai.google.dev/gemini-api/terms
Alternativa on-device: pesos Apache de Granite podem ser avaliados futuramente, mas tamanho/RAM/CPU/energia e compatibilidade Android/WebGPU não homologados; não empacotar agora. Regras locais são solução offline sem modelo. Não usar scraping/APIs de consumidor, rotacionar contas para burlar quotas ou contratar automaticamente. Apache permite uso comercial sob condições (preservar notices/licenças, revisar políticas e dependências); licença de pesos não equivale aos termos do hosting. Nenhum fornecedor ativado.