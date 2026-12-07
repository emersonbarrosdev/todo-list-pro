import { validPayload, payloadKind } from '../../../../packages/contracts/legacy-payload';
import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface ApiClientOptions {
  headers?: Record<string, string>;
  skipAuth?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ApiClientService {
  private auth = inject(AuthService);

  private get baseUrl(): string {
    return environment.apiUrl;
  }

  private logDev(method: string, endpoint: string): void {
    if (!environment.production && typeof console !== 'undefined') {
      console.log(`[API] ${method} ${endpoint}`);
    }
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: unknown,
    options?: ApiClientOptions
  ): Promise<T> {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    this.logDev(method, cleanEndpoint);
    const kind = payloadKind(method, cleanEndpoint.split('?')[0]);
    if (kind && !validPayload(kind, body)) throw new Error('Payload inválido.');

    const token = options?.skipAuth ? null : await this.auth.getToken();

    if ((!token && !options?.skipAuth) || token?.startsWith('mock_token_')) {
      throw new Error('Não autorizado ou sessão expirada. Faça login novamente.');
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${this.baseUrl}${cleanEndpoint}`;

    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new Error('Falha de conexão com o servidor. Verifique sua internet.');
    }

    if (res.status === 401) {
      throw new Error('Não autorizado ou sessão expirada. Faça login novamente.');
    }

    if (res.status === 429) {
      throw new Error('Limite gratuito de requisições atingido. Tente novamente mais tarde.');
    }

    if (res.status === 404) {
      throw new Error('Recurso não encontrado.');
    }

    if (!res.ok) {
      let errMsg = 'Erro ao processar a requisição no servidor.';
      try {
        const errorData = await res.json();
        if (errorData?.error && typeof errorData.error === 'string') {
          errMsg = errorData.error;
        }
      } catch {
        // ignore JSON parse failure
      }
      throw new Error(errMsg);
    }

    return (await res.json()) as T;
  }

  get<T>(endpoint: string, options?: ApiClientOptions): Promise<T> {
    return this.request<T>('GET', endpoint, undefined, options);
  }

  post<T>(endpoint: string, body?: unknown, options?: ApiClientOptions): Promise<T> {
    return this.request<T>('POST', endpoint, body, options);
  }

  put<T>(endpoint: string, body?: unknown, options?: ApiClientOptions): Promise<T> {
    return this.request<T>('PUT', endpoint, body, options);
  }

  patch<T>(endpoint: string, body?: unknown, options?: ApiClientOptions): Promise<T> {
    return this.request<T>('PATCH', endpoint, body, options);
  }

  delete<T>(endpoint: string, options?: ApiClientOptions): Promise<T> {
    return this.request<T>('DELETE', endpoint, undefined, options);
  }
}
