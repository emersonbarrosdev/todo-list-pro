import { describe, it, expect, beforeEach } from 'vitest';
import { ClerkService } from './clerk.service';
import { environment } from '../../../environments/environment';

describe('ClerkService real fail-closed boundary', () => {
  beforeEach(() => localStorage.clear());
  it('does not restore an unverified identity or mint a token with unavailable Clerk', async () => {
    const previous = environment.clerkPublishableKey;
    environment.clerkPublishableKey = 'placeholder-unavailable';
    try {
      localStorage.setItem('todo_pro_clerk_mock_user', JSON.stringify({id:'synthetic',email:'test@example.invalid',name:'Synthetic'}));
      const service = new ClerkService();
      await service.initialize();
      expect(service.isLoaded()).toBe(true);
      expect(service.isAuthenticated()).toBe(false);
      expect(service.currentUser()).toBeNull();
      await expect(service.signIn('test@example.invalid')).rejects.toThrow('Autenticação indisponível');
      await expect(service.verifyCode('123456')).resolves.toBe(false);
      await expect(service.getToken()).resolves.toBeNull();
    } finally { environment.clerkPublishableKey = previous; }
  });
});
