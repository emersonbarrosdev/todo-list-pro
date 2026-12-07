import { Injectable, computed, signal } from '@angular/core';
import { Clerk } from '@clerk/clerk-js';
import { environment } from '../../../environments/environment';

export interface ClerkUser {
  id: string;
  email: string;
  name: string;
}

export interface ClerkAuthState {
  user: ClerkUser | null;
  loaded: boolean;
  loading: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ClerkService {
  private clerkInstance: Clerk | null = null;
  private pendingEmail: string = '';
  private authFlow: 'sign_in' | 'sign_up' = 'sign_in';
  private initPromise: Promise<void> | null = null;

  private state = signal<ClerkAuthState>({
    user: null,
    loaded: false,
    loading: true,
  });

  readonly currentUser = computed(() => this.state().user);
  readonly isAuthenticated = computed(() => !!this.state().user);
  readonly isLoaded = computed(() => this.state().loaded);
  readonly isLoading = computed(() => this.state().loading);

  constructor() {
    this.initialize();
  }

  async initialize(): Promise<void> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      // In test or non-browser environment
      if (typeof window === 'undefined' || !environment.clerkPublishableKey || environment.clerkPublishableKey.includes('placeholder')) {
        this.clearSession();
        return;
      }

      try {
        const clerk = new Clerk(environment.clerkPublishableKey);
        await clerk.load({
          standardBrowser: true,
          touchSession: false,
        });

        this.clerkInstance = clerk;

        this.syncUserState();

        // Listen for user / session changes without triggering API reloads
        clerk.addListener(() => {
          this.syncUserState();
        });
      } catch {
        this.clearSession();
      }
    })();

    return this.initPromise;
  }

  private syncUserState(): void {
    if (!this.clerkInstance) return;

    const user = this.clerkInstance.user;
    if (user && this.clerkInstance.session) {
      const email = user.primaryEmailAddress?.emailAddress || '';
      const name = user.fullName || user.firstName || email.split('@')[0] || 'Usuário';

      this.state.set({
        user: { id: user.id, email, name },
        loaded: true,
        loading: false,
      });
    } else {
      this.state.set({
        user: null,
        loaded: true,
        loading: false,
      });
    }
  }

  private clearSession(): void {
    this.clerkInstance = null;
    this.state.set({ user: null, loaded: true, loading: false });
  }

  async signIn(email: string): Promise<{ success: boolean; message?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    this.pendingEmail = normalizedEmail;

    await this.initialize();

    const client = this.clerkInstance?.client;
    if (!client) throw new Error('Autenticação indisponível. Tente novamente.');

    // 1. Tentar primeiro o Sign In (para usuários que já possuem conta)
    try {
      const signInAttempt = await client.signIn.create({
        identifier: normalizedEmail,
      });

      const emailCodeFactor = signInAttempt.supportedFirstFactors?.find(
        (f) => f.strategy === 'email_code'
      );

      if (emailCodeFactor && 'emailAddressId' in emailCodeFactor) {
        await signInAttempt.prepareFirstFactor({
          strategy: 'email_code',
          emailAddressId: emailCodeFactor.emailAddressId as string,
        });
        this.authFlow = 'sign_in';
        return { success: true };
      }

      const hasPasswordFactor = signInAttempt.supportedFirstFactors?.some(
        (f) => f.strategy === 'password'
      );
      if (hasPasswordFactor) {
        throw new Error(
          'Esta conta exige senha no Clerk. Desative a exigência de senha no painel do Clerk para usar código por e-mail.'
        );
      }

      throw new Error('Não foi possível preparar o código por e-mail.');
    } catch (signInErr: any) {
      const errCode = signInErr?.errors?.[0]?.code;
      const errMsg = (signInErr?.errors?.[0]?.message || signInErr?.message || '').toLowerCase();
      const isNotFound =
        errCode === 'form_identifier_not_found' ||
        errMsg.includes("couldn't find your account") ||
        errMsg.includes('not found') ||
        errMsg.includes('não foi possível encontrar sua conta');

      // Se não for "conta não encontrada", repassa o erro original (ex: rate limit ou e-mail inválido)
      if (!isNotFound) {
        const msg =
          signInErr?.errors?.[0]?.longMessage ||
          signInErr?.errors?.[0]?.message ||
          signInErr?.message ||
          'Falha ao iniciar acesso.';
        throw new Error(msg);
      }

      // 2. Novo usuário (esposa, irmão, equipe): iniciar fluxo de cadastro (Sign Up)
      try {
        const signUpAttempt = await client.signUp.create({
          emailAddress: normalizedEmail,
        });

        await signUpAttempt.prepareEmailAddressVerification({
          strategy: 'email_code',
        });

        this.authFlow = 'sign_up';
        return { success: true };
      } catch (signUpErr: any) {
        const signUpCode = signUpErr?.errors?.[0]?.code;
        if (signUpCode === 'sign_up_disabled' || signUpCode === 'identifier_not_allowed') {
          throw new Error(
            'Novos cadastros estão restritos no painel do Clerk (Configure > User & Authentication > Restrictions).'
          );
        }

        const msg =
          signUpErr?.errors?.[0]?.longMessage ||
          signUpErr?.errors?.[0]?.message ||
          signUpErr?.message ||
          'Falha ao cadastrar e enviar código para este e-mail.';
        throw new Error(msg);
      }
    }
  }

  async verifyCode(code: string): Promise<boolean> {
    const cleanCode = code.trim();
    await this.initialize();

    if (!this.clerkInstance || !this.clerkInstance.client) return false;

    const client = this.clerkInstance.client;

    try {
      // 1. Fluxo de Sign Up (novo usuário cadastrado)
      if (this.authFlow === 'sign_up' || client.signUp?.status === 'missing_requirements') {
        const completeSignUp = await client.signUp.attemptEmailAddressVerification({
          code: cleanCode,
        });

        if (completeSignUp.status === 'complete' && completeSignUp.createdSessionId) {
          await this.clerkInstance.setActive({ session: completeSignUp.createdSessionId });
          this.syncUserState();
          return this.isAuthenticated();
        }

        return false;
      }

      // 2. Fluxo de Sign In (usuário existente)
      const completeSignIn = await client.signIn.attemptFirstFactor({
        strategy: 'email_code',
        code: cleanCode,
      });

      if (completeSignIn.status === 'complete' && completeSignIn.createdSessionId) {
        await this.clerkInstance.setActive({ session: completeSignIn.createdSessionId });
        this.syncUserState();
        return this.isAuthenticated();
      }

      // Se a verificação for transferível para cadastro
      if ((completeSignIn as any).firstFactorVerification?.status === 'transferable') {
        const completeSignUp = await client.signUp.create({
          transfer: true,
        });

        if (completeSignUp.status === 'complete' && completeSignUp.createdSessionId) {
          await this.clerkInstance.setActive({ session: completeSignUp.createdSessionId });
          this.syncUserState();
          return this.isAuthenticated();
        }


      }

      return false;
    } catch (err: any) {
      // Fallback de segurança: se falhar no sign_in e houver signUp pendente
      if (this.authFlow === 'sign_in' && client.signUp?.status === 'missing_requirements') {
        try {
          const completeSignUp = await client.signUp.attemptEmailAddressVerification({
            code: cleanCode,
          });
          if (completeSignUp.status === 'complete' && completeSignUp.createdSessionId) {
            await this.clerkInstance.setActive({ session: completeSignUp.createdSessionId });
            this.syncUserState();
            return this.isAuthenticated();
          }
        } catch {
          // prossegue com o erro principal
        }
      }

      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        err?.message ||
        'Código inválido ou expirado.';
      throw new Error(msg);
    }
  }

  async signOut(): Promise<void> {
    if (this.clerkInstance) {
      await this.clerkInstance.signOut();
    }
    this.authFlow = 'sign_in';
    this.pendingEmail = '';
    localStorage.removeItem('todo_pro_clerk_mock_user');
    localStorage.removeItem('todo_pro_pending_email');
    this.state.set({ user: null, loaded: true, loading: false });
  }

  async getToken(): Promise<string | null> {
    await this.initialize();
    if (this.clerkInstance?.session) {
      return this.clerkInstance.session.getToken();
    }
    if (this.clerkInstance && this.state().loading) {
      let waitMs = 0;
      while (this.state().loading && waitMs < 1500) {
        await new Promise((r) => setTimeout(r, 50));
        waitMs += 50;
      }
      if (this.clerkInstance.session) {
        return this.clerkInstance.session.getToken();
      }
    }
    return null;
  }

  getCurrentUser(): ClerkUser | null {
    return this.currentUser();
  }
}
