import { z } from 'zod';

export const procedures = ['Abdominoplastia', 'Lipo', 'Mama', 'Ainda não sei'] as const;
export type Procedure = (typeof procedures)[number];
export const campaignSchema = z.enum(['abdominoplastia', 'lipo', 'mama']).catch('abdominoplastia');
export function campaignProcedure(p: unknown): Procedure | undefined {
  if (p === 'abdominoplastia') return 'Abdominoplastia';
  if (p === 'lipo') return 'Lipo';
  if (p === 'mama') return 'Mama';
  return undefined;
}
// Link do WhatsApp da clínica com a mensagem pronta (com o procedimento, quando houver).
// Devolve null se o número não estiver configurado: o botão não deve levar a lugar nenhum.
export function whatsappLink(number: string, procedure?: Procedure): string | null {
  if (!/^55\d{10,11}$/.test(number)) return null;
  const text = procedure && procedure !== 'Ainda não sei'
    ? `Olá! Vim pelo site e tenho interesse em *${procedure}*. Gostaria de agendar uma avaliação.`
    : 'Olá! Vim pelo site e gostaria de agendar uma avaliação.';
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
export const trackingKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'] as const;
export type Tracking = Partial<Record<(typeof trackingKeys)[number], string>>;
export function captureTracking(search: string): Tracking {
  const params = new URLSearchParams(search);
  const result: Tracking = {};
  for (const key of trackingKeys) {
    const value = params.get(key);
    if (value) result[key] = value.slice(0, 500);
  }
  return result;
}
declare global {
  interface Window { dataLayer?: Record<string, unknown>[] }
}
export function track(data: Record<string, unknown>) {
  window.dataLayer ??= [];
  window.dataLayer.push(data);
}
