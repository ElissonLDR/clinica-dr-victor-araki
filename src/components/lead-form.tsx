import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, LockKeyhole, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LEAD_WEBHOOK_URL, WHATSAPP_NUMBER } from '@/config';
import { leadSchema, maskPhone, procedures, track, whatsappUrl, type LeadInput, type Lead, type Procedure, type Tracking } from '@/lib/lead';

export function LeadForm({ selected, onSelect, tracking }: { selected: Procedure | undefined; onSelect: (value: Procedure) => void; tracking: Tracking }) {
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [deliveryError, setDeliveryError] = useState('');
  const form = useForm<LeadInput, unknown, Lead>({ resolver: zodResolver(leadSchema), defaultValues: { nome: '', whatsapp: '', ...(selected ? { procedimento: selected } : {}) } });
  const { setValue } = form;
  useEffect(() => { if (selected) setValue('procedimento', selected); }, [selected, setValue]);
  // Controlled selection is shared with campaign links and procedure CTAs.
  const submit = (lead: Lead) => {
    const url = whatsappUrl(WHATSAPP_NUMBER, lead);
    if (!url) { setDeliveryError('O WhatsApp da clínica está pendente de configuração. Tente novamente mais tarde.'); return; }
    track({ event: 'envio_formulario', procedimento: lead.procedimento, ...tracking });
    if (LEAD_WEBHOOK_URL && /^https:\/\//.test(LEAD_WEBHOOK_URL)) {
      void fetch(LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...lead, ...tracking, pagina: window.location.href, data: new Date().toISOString() }), keepalive: true }).catch(() => {});
    }
    window.open(url, '_blank', 'noopener,noreferrer');
    setConfirmation(url);
  };
  if (confirmation) return <div className="lead-form" aria-live="polite"><div className="confirmation"><CheckCircle2 size={44} strokeWidth={1.5} /><h3>Pronto!</h3><p>Abrimos o WhatsApp para você. Se não abriu, toque aqui.</p><Button variant="clinic" asChild><a href={confirmation} target="_blank" rel="noopener noreferrer"><MessageCircle />Abrir WhatsApp</a></Button></div></div>;
  return <form className="lead-form" onSubmit={form.handleSubmit(submit)} noValidate>
    <p className="form-heading">Vamos conversar sobre você.</p>
    <div className="form-field"><label htmlFor="nome">Seu nome</label><input id="nome" autoComplete="name" placeholder="Como podemos chamar você?" maxLength={100} aria-invalid={!!form.formState.errors.nome} aria-describedby={form.formState.errors.nome ? 'nome-error' : undefined} {...form.register('nome')} />{form.formState.errors.nome && <p className="form-error" id="nome-error">{form.formState.errors.nome.message}</p>}</div>
    <div className="form-field"><label htmlFor="whatsapp">Seu WhatsApp</label><input id="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(11) 91234-5678" maxLength={15} aria-invalid={!!form.formState.errors.whatsapp} aria-describedby={form.formState.errors.whatsapp ? 'whatsapp-error' : undefined} {...form.register('whatsapp', { onChange: e => form.setValue('whatsapp', maskPhone(String(e.target.value))) })} />{form.formState.errors.whatsapp && <p className="form-error" id="whatsapp-error">{form.formState.errors.whatsapp.message}</p>}</div>
    <fieldset className="form-field"><legend>Procedimento de interesse</legend><div className="procedure-options">{procedures.map(p => <label key={p} className="procedure-radio"><input type="radio" value={p} checked={selected === p} onChange={() => { onSelect(p); form.setValue('procedimento', p, { shouldValidate: true }); }} name="procedimento" className="sr-only" /><span className={`procedure-radio-label ${selected === p ? 'is-selected' : ''}`}>{p}</span></label>)}</div>{form.formState.errors.procedimento && <p className="form-error">{form.formState.errors.procedimento.message}</p>}</fieldset>
    <Button type="submit" variant="clinic"><MessageCircle strokeWidth={1.5} />Falar com a equipe no WhatsApp</Button>
    {deliveryError && <p className="form-error" role="alert">{deliveryError}</p>}
    <p className="lgpd-note"><LockKeyhole size={15} strokeWidth={1.5} /><span>Seus dados são usados apenas para a equipe entrar em contato sobre a sua avaliação, conforme a LGPD.</span></p>
  </form>;
}
