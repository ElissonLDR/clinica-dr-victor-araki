import { z } from 'zod';

export const procedures = ['Abdominoplastia', 'Lipo', 'Mama', 'Ainda não sei'] as const;
export type Procedure = (typeof procedures)[number];
export const leadSchema = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome com pelo menos 2 letras.').max(100, 'Use até 100 caracteres.').refine(v => (v.match(/\p{L}/gu) ?? []).length >= 2, 'Informe seu nome com pelo menos 2 letras.'),
  whatsapp: z.string().max(20).transform(v => v.replace(/\D/g, '')).refine(v => /^\d{10,11}$/.test(v), 'Informe um WhatsApp com DDD e 10 ou 11 dígitos.'),
  procedimento: z.enum(procedures, { error: 'Selecione um procedimento.' }),
});
export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;
export const campaignSchema = z.enum(['abdominoplastia', 'lipo', 'mama']).catch('abdominoplastia');
export function campaignProcedure(p: unknown): Procedure | undefined {
  if (p === 'abdominoplastia') return 'Abdominoplastia';
  if (p === 'lipo') return 'Lipo';
  if (p === 'mama') return 'Mama';
  return undefined;
}
export function maskPhone(value: string) {
  const v = value.replace(/\D/g, '').slice(0, 11);
  if (v.length <= 2) return v ? `(${v}` : '';
  const first = v.length > 10 ? 5 : 4;
  return `(${v.slice(0, 2)}) ${v.slice(2, 2 + first)}${v.length > 2 + first ? '-' + v.slice(2 + first) : ''}`;
}
export function whatsappUrl(number: string, input: LeadInput): string | null {
  const lead = leadSchema.safeParse(input);
  if (!/^55\d{10,11}$/.test(number) || !lead.success) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(`Olá! Vim pelo site e tenho interesse em *${lead.data.procedimento}*. Meu nome é *${lead.data.nome}*.`)}`;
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
