// Synthetic test adapters. Imported only by specs and the dedicated E2E bootstrap.
import { Provider, signal, computed, inject, Injectable } from '@angular/core';
import { ClerkService, ClerkUser } from '../app/core/auth/clerk.service';
import { ApiClientService } from '../app/core/services/api-client.service';

@Injectable()
class FixtureClerk {
  private user = signal<ClerkUser | null>(null);
  private email = '';
  currentUser = this.user.asReadonly();
  isAuthenticated = computed(() => !!this.user());
  isLoading = signal(false).asReadonly();
  isLoaded = signal(true).asReadonly();
  async initialize() {}
  async signIn(email: string) { this.email = email; return { success: true }; }
  async verifyCode(code: string) {
    if (!this.email || !/^\d{6}$/.test(code)) return false;
    this.user.set({ id: 'fixture_' + this.email, email: this.email, name: this.email.split('@')[0] });
    return true;
  }
  async signOut() { this.user.set(null); this.email = ''; }
  async getToken() { return this.user() ? 'fixture-session' : null; }
  getCurrentUser() { return this.user(); }
}

@Injectable()
class FixtureApi {
  private clerk = inject(ClerkService);
  private handleMockRequest<T>(method: string, endpoint: string, body?: any, token?: string): T {

    const userId = token?.replace('mock_token_', '') || 'guest';
    const storeKey = `nottiva_fixture_d1_tasks_${userId}`;
    const profileKey = `nottiva_fixture_d1_profile_${userId}`;
    const projectsKey = `nottiva_fixture_d1_projects_${userId}`;

    // Ensure default project exists in mock
    let projects: any[] = [];
    try {
      projects = JSON.parse(localStorage.getItem(projectsKey) || '[]');
    } catch {
      projects = [];
    }
    if (projects.length === 0) {
      const now = new Date().toISOString();
      projects = [
        {
          id: `proj_default_${userId}`,
          user_id: userId,
          name: 'Meu Projeto',
          description: 'Projeto inicial',
          archived: false,
          created_at: now,
          updated_at: now,
        },
      ];
      localStorage.setItem(projectsKey, JSON.stringify(projects));
    }

    // 1. Profile route
    if (endpoint === '/profile') {
      if (method === 'GET') {
        const stored = localStorage.getItem(profileKey);
        const now = new Date().toISOString();
        const profile = stored
          ? JSON.parse(stored)
          : { id: `prof_${userId}`, display_name: 'Usuário', created_at: now, updated_at: now };
        return profile as T;
      }
      if (method === 'PUT') {
        const existing = this.handleMockRequest<any>('GET', '/profile', undefined, token);
        const updated = { ...existing, ...(body || {}), updated_at: new Date().toISOString() };
        localStorage.setItem(profileKey, JSON.stringify(updated));
        return updated as T;
      }
    }

    // 2. Projects routes: /projects and /projects?archived=true
    if (endpoint === '/projects' || endpoint === '/projects?archived=true') {
      const includeArchived = endpoint.includes('archived=true');
      if (method === 'GET') {
        const list = includeArchived ? projects : projects.filter((p) => !p.archived);
        return list as T;
      }

      if (method === 'POST') {
        const now = new Date().toISOString();
        const newProj = {
          id: 'proj_' + Math.random().toString(36).substring(2, 9),
          user_id: userId,
          name: (body?.name || '').trim(),
          description: (body?.description || '').trim(),
          archived: false,
          created_at: now,
          updated_at: now,
        };
        projects.unshift(newProj);
        localStorage.setItem(projectsKey, JSON.stringify(projects));
        return newProj as T;
      }
    }

    const projectMatch = endpoint.match(/^\/projects\/([^/?]+)$/);
    if (projectMatch) {
      const projId = projectMatch[1];
      const index = projects.findIndex((p) => p.id === projId);

      if (method === 'GET') {
        if (index === -1) throw new Error('Projeto não encontrado.');
        return projects[index] as T;
      }

      if (method === 'PUT' || method === 'PATCH') {
        if (index === -1) throw new Error('Projeto não encontrado.');
        const updated = {
          ...projects[index],
          ...(body || {}),
          updated_at: new Date().toISOString(),
        };
        projects[index] = updated;
        localStorage.setItem(projectsKey, JSON.stringify(projects));
        return updated as T;
      }
    }

    // 3. Collection route: /tasks
    if (endpoint === '/tasks' || endpoint.startsWith('/tasks?')) {
      const stored = localStorage.getItem(storeKey);
      let tasks: any[] = stored ? JSON.parse(stored) : [];

      if (method === 'GET') {
        const urlParams = new URLSearchParams(endpoint.includes('?') ? endpoint.split('?')[1] : '');
        const projectId = urlParams.get('projectId');
        if (projectId) {
          tasks = tasks.filter((t) => t.project_id === projectId);
        }
        return tasks as T;
      }

      if (method === 'POST') {
        const now = new Date().toISOString();
        const newTask = {
          id: 'task_' + Math.random().toString(36).substring(2, 9),
          user_id: userId,
          project: (body?.project || body?.project_id || '').trim() || 'Geral',
          project_id: body?.project_id || '',
          title: (body?.title || '').trim(),
          description: body?.description || '',
          status: body?.status || 'backlog',
          priority: body?.priority || 'normal',
          due_at: body?.due_at || null,
          qa_checklist: body?.qa_checklist || [],
          qa_result: body?.qa_result || 'not_started',
          qa_notes: body?.qa_notes || '',
          images: body?.images || [],
          completed_at: body?.status === 'done' ? now : null,
          created_at: now,
          updated_at: now,
        };
        tasks.unshift(newTask);
        localStorage.setItem(storeKey, JSON.stringify(tasks));
        return newTask as T;
      }
    }

    // 4. Item route: /tasks/:id
    const taskMatch = endpoint.match(/^\/tasks\/([^/]+)$/);
    if (taskMatch) {
      const taskId = taskMatch[1];
      const stored = localStorage.getItem(storeKey);
      const tasks: any[] = stored ? JSON.parse(stored) : [];
      const index = tasks.findIndex((t) => t.id === taskId);

      if (method === 'GET') {
        if (index === -1) throw new Error('Recurso não encontrado.');
        return tasks[index] as T;
      }

      if (method === 'PUT' || method === 'PATCH') {
        if (index === -1) throw new Error('Tarefa não encontrada ou permissão negada.');
        const now = new Date().toISOString();
        const existing = tasks[index];
        const status = body?.status !== undefined ? body.status : existing.status;
        const completed_at = status === 'done' ? existing.completed_at || now : status !== 'done' ? null : existing.completed_at;

        const updated = {
          ...existing,
          ...(body || {}),
          status,
          completed_at,
          updated_at: now,
        };
        tasks[index] = updated;
        localStorage.setItem(storeKey, JSON.stringify(tasks));
        return updated as T;
      }

      if (method === 'DELETE') {
        if (index === -1) throw new Error('Recurso não encontrado.');
        tasks.splice(index, 1);
        localStorage.setItem(storeKey, JSON.stringify(tasks));
        return { success: true } as T;
      }
    }

    throw new Error('Endpoint não encontrado.');
  }


  private async request<T>(method: string, endpoint: string, body?: unknown): Promise<T> {
    const owner = this.clerk.currentUser()?.id || 'guest';
    return this.handleMockRequest<T>(method, endpoint, body, 'mock_token_' + owner);
  }
  get<T>(endpoint: string) { return this.request<T>('GET', endpoint); }
  post<T>(endpoint: string, body?: unknown) { return this.request<T>('POST', endpoint, body); }
  put<T>(endpoint: string, body?: unknown) { return this.request<T>('PUT', endpoint, body); }
  patch<T>(endpoint: string, body?: unknown) { return this.request<T>('PATCH', endpoint, body); }
  delete<T>(endpoint: string) { return this.request<T>('DELETE', endpoint); }
}
export const fixtureProviders: Provider[] = [
  { provide: ClerkService, useClass: FixtureClerk },
  { provide: ApiClientService, useClass: FixtureApi },
];
