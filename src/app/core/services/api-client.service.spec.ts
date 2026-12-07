import { TestBed } from '@angular/core/testing';
import { describe,it,expect,afterEach,vi } from 'vitest';
import { ApiClientService } from './api-client.service';
import { AuthService } from './auth.service';
describe('real API client boundary',()=>{
 afterEach(()=>{vi.restoreAllMocks();TestBed.resetTestingModule();});
 function setup(token:string|null){
  TestBed.configureTestingModule({providers:[ApiClientService,{provide:AuthService,useValue:{getToken:async()=>token}}]});
  return TestBed.inject(ApiClientService);
 }
 it('does not fetch without a verified-session token or with skipAuth on private routes',async()=>{
  const fetcher=vi.spyOn(globalThis,'fetch');
  const api=setup(null);
  await expect(api.get('/tasks')).rejects.toThrow('Não autorizado');
  await expect(api.get('/tasks',{skipAuth:true,headers:{Authorization:'Bearer forged'}})).rejects.toThrow('Não autorizado');
  expect(fetcher).not.toHaveBeenCalled();
 });
 it('does not display arbitrary server exception details',async()=>{
  vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response(JSON.stringify({error:'private SQL detail'}),{status:500}));
  await expect(setup('fixture-token').get('/tasks')).rejects.toThrow('Erro ao processar a requisição no servidor.');
 });
 it('uses trusted local message for known error code',async()=>{
  vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response(JSON.stringify({error:'private',code:'REAUTH_REQUIRED'}),{status:403}));
  await expect(setup('fixture-token').get('/tasks')).rejects.toThrow('Confirme sua autenticação novamente.');
 });
});
