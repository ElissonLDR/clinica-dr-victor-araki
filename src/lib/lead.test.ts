import { describe, expect, it } from 'vitest';
import { campaignProcedure, captureTracking, whatsappLink } from './lead';
import { WHATSAPP_NUMBER } from '@/config';
const text = (url: string | null) => (url ? new URL(url).searchParams.get('text') : null);
describe('Contato direto pelo WhatsApp', () => {
  it('usa o telefone oficial fornecido pela clínica', () => {
    expect(WHATSAPP_NUMBER).toBe('5511974770589');
    expect(whatsappLink(WHATSAPP_NUMBER)?.startsWith('https://wa.me/5511974770589?')).toBe(true);
  });
  it('não abre um telefone placeholder', () => {
    expect(whatsappLink('55[DDD][número]')).toBeNull();
    expect(whatsappLink('11912345678')).toBeNull();
  });
  it('preenche a mensagem com o procedimento do card', () => {
    expect(text(whatsappLink('5511912345678', 'Abdominoplastia'))).toBe(
      'Olá! Vim pelo site e tenho interesse em *Abdominoplastia*. Gostaria de agendar uma avaliação.',
    );
  });
  it('usa a mensagem geral sem procedimento definido', () => {
    const geral = 'Olá! Vim pelo site e gostaria de agendar uma avaliação.';
    expect(text(whatsappLink('5511912345678'))).toBe(geral);
    expect(text(whatsappLink('5511912345678', 'Ainda não sei'))).toBe(geral);
  });
  it('seleciona os procedimentos dos anúncios e ignora valores desconhecidos', () => {
    expect(campaignProcedure('abdominoplastia')).toBe('Abdominoplastia');
    expect(campaignProcedure('lipo')).toBe('Lipo');
    expect(campaignProcedure('mama')).toBe('Mama');
    expect(campaignProcedure('outro')).toBeUndefined();
  });
  it('captura apenas os seis identificadores de campanha', () => {
    expect(captureTracking('?utm_source=google&gclid=abc&nome=Ana')).toEqual({ utm_source: 'google', gclid: 'abc' });
  });
});
