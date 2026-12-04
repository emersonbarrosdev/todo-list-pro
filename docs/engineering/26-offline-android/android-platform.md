# Plataforma e dependências
Base: Angular22.2.3, TS6.0.3, Clerk JS6.40.0/backend3.26.1, @angular/build:application outputPath dist/todo-list (browser subdir esperado, verificar build), nenhuma dependência Capacitor/android na árvore. Scripts usam node-version-shim (T07 risco), corrigir e usar Node real suportado, lockfile/npm ci.
Capacitor8 Node22+, Studio2025.2.1+, min API24 target36; v9 docs Node24+, Studio2026.1.4+, min26 target37. v8 candidato por comunidade SQLite package master devDependency ^8, não prova release compatível; escolher major/patch após PoC e conferir suporte. Node24 candidato, JDK conforme AGP/Gradle (JDK21 candidato v8, Clerk mínimo17). MinSdk26 candidato, WebView atualizada e baseline Angular exigidos. Google Play desde 31/08/2026 API36+ novas apps/updates comuns, confirmar T32; bibliotecas .so compatíveis 16KB, validar SQLCipher, ML Kit e ABIs.
Capacitor appId candidato com.nottiva.app (marca/disponibilidade/package permanente antes Play), appName Nottiva, webDir dist/todo-list/browser após build, sem server.url/live reload/allowNavigation arbitrário em release, cleartext false, WebView debug false; todos locales/assets no bundle. API URL HTTPS allowlist, CORS exact origins, bearer e autorização servidor. Web PWA SW static shell/assets versionados, sem cache genérico de API privada, first load online; Android sem SW web default, atualização APK/Play.
Plugins App/Network (conexão sinal, não prova reachability), Local Notifications T22, Share/Filesystem via SAF/FileProvider scoped, StatusBar/SplashScreen; Preferences só configuração simples. ML Kit bridge T24, Clerk SDK bridge, SQLite community MIT usa SQLCipher, confirmar versão, licenças/notice BSD/SQLite public domain transitivas e 16KB; alternativa SQLite nativo bridge próprio se incompatível, sem plugin pago. Capacitor MIT, confirmar licença SDK Clerk e termos. Permissão notificação contextual, sem acesso amplo aos arquivos/contatos, sem exact alarms indiscriminados.
Clerk service JS recupera mock em falhas (49,69), getToken pode retornar mock_token (361); P0 T07/T10 fail closed antes de release. SDK Android oficial Native API registrada, hosted auth Clerk.auth.startHostedAuth(), SDK callback clerk://<package-name>.callback; validar SDK state/nonce/PKCE, replay/hostile intent e callback allowlist; não substituir callback por App Links se SDK não suporta. Verified App Links para deep links de tarefas. Same Clerk instance/sub Web/Android, não ligar por e-mail. Native API bypass browser CAPTCHA: rever abuso/rate controls. Google OAuth proíbe WebView; hosted browser ou Credential Manager oficial, package/fingerprints. JWT perfil nativo explícito iss/sub/exp/nbf/signature/aud/azp conforme token real, não liberar ausência azp global, não aceitar token Google. Preferir native HTTP port com token mantido nativo e rotas allowlist; se access token curto bridge, somente memória e threat review; nunca refresh secret JS. Verificar storage real SDK. 
Fontes oficiais 04/12/2026:
https://capacitorjs.com/docs/v8/getting-started/environment-setup
https://capacitorjs.com/docs/v8/android
https://capacitorjs.com/docs/v8/config
https://capacitorjs.com/docs/v8/android/setting-target-sdk
https://capacitorjs.com/docs/updating/9-0
https://capacitorjs.com/docs/getting-started/environment-setup
https://github.com/capacitor-community/sqlite
https://clerk.com/docs/android/getting-started/quickstart
https://clerk.com/docs/android/guides/account-portal/hosted-auth
https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google
https://developer.android.com/google/play/requirements/target-sdk
https://developer.android.com/guide/practices/page-sizes
https://capacitorjs.com/docs/v8/apis
Sem SDK instalado nem dashboard validado.