import { describe, expect, it } from 'vitest';
import { campaignProcedure, captureTracking, leadSchema, maskPhone, whatsappUrl } from './lead';
import { WHATSAPP_NUMBER } from '@/config';
const valid = { nome: 'Ana Silva', whatsapp: '(11) 91234-5678', procedimento: 'Abdominoplastia' as const };
describe('Qualificação da clínica', () => {
  it('usa o telefone oficial fornecido pela clínica', () => {
    expect(WHATSAPP_NUMBER).toBe('5511974770589');
    expect(whatsappUrl(WHATSAPP_NUMBER, valid)?.startsWith('https://wa.me/5511974770589?')).toBe(true);
  });
  it('exige pelo menos duas letras no nome', () => {
    expect(leadSchema.safeParse({ ...valid, nome: 'A' }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, nome: '12' }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, nome: 'Ana' }).success).toBe(true);
  });
  it('aceita somente telefones de 10 ou 11 dígitos', () => {
    expect(leadSchema.safeParse({ ...valid, whatsapp: '11912345678' }).success).toBe(true);
    expect(leadSchema.safeParse({ ...valid, whatsapp: '1134567890' }).success).toBe(true);
    expect(leadSchema.safeParse({ ...valid, whatsapp: '123456789' }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, whatsapp: '5511912345678' }).success).toBe(false);
  });
  it('exige uma das quatro opções de procedimento', () => {
    expect(leadSchema.safeParse({ ...valid, procedimento: '' }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, procedimento: 'Ainda não sei' }).success).toBe(true);
  });
  it('seleciona os procedimentos dos anúncios e ignora valores desconhecidos', () => {
    expect(campaignProcedure('abdominoplastia')).toBe('Abdominoplastia');
    expect(campaignProcedure('lipo')).toBe('Lipo');
    expect(campaignProcedure('mama')).toBe('Mama');
    expect(campaignProcedure('outro')).toBeUndefined();
  });
  it('não abre um telefone placeholder e codifica a mensagem', () => {
    expect(whatsappUrl('55[DDD][número]', valid)).toBeNull();
    const url = whatsappUrl('5511912345678', valid);
    expect(url && new URL(url).searchParams.get('text')).toBe('Olá! Vim pelo site e tenho interesse em *Abdominoplastia*. Meu nome é *Ana Silva*.');
  });
  it('captura apenas os seis identificadores de campanha', () => {
    expect(captureTracking('?utm_source=google&gclid=abc&nome=Ana')).toEqual({ utm_source: 'google', gclid: 'abc' });
  });
  it('aplica a máscara brasileira sem aceitar mais de onze dígitos', () => {
    expect(maskPhone('11912345678')).toBe('(11) 91234-5678');
    expect(maskPhone('1134567890')).toBe('(11) 3456-7890');
  });
});
