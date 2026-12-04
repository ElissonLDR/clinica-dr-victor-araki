import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, LockKeyhole, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LEAD_WEBHOOK_URL, WHATSAPP_NUMBER } from "@/config";
import {
  leadSchema,
  maskPhone,
  procedures,
  track,
  whatsappUrl,
  type LeadInput,
  type Lead,
  type Procedure,
  type Tracking,
} from "@/lib/lead";

const optionNotes: Record<Procedure, string> = {
  Abdominoplastia: "Barriga, flacidez, diástase",
  Lipo: "Gordura localizada, contorno",
  Mama: "Prótese ou mastopexia",
  "Ainda não sei": "O Dr. Victor indica na consulta",
};

export function LeadForm({
  selected,
  onSelect,
  tracking,
}: {
  selected: Procedure | undefined;
  onSelect: (value: Procedure) => void;
  tracking: Tracking;
}) {
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [deliveryError, setDeliveryError] = useState("");
  const [step, setStep] = useState<1 | 2>(selected ? 2 : 1);
  const pickedHere = useRef(false);
  const form = useForm<LeadInput, unknown, Lead>({
    resolver: zodResolver(leadSchema),
    defaultValues: { nome: "", whatsapp: "", ...(selected ? { procedimento: selected } : {}) },
  });
  const { setValue, setFocus } = form;
  // A escolha é compartilhada com os links de campanha e os botões dos procedimentos.
  useEffect(() => {
    if (!selected) return;
    setValue("procedimento", selected, { shouldValidate: true });
    setStep(2);
    if (pickedHere.current) {
      pickedHere.current = false;
      setTimeout(() => setFocus("nome"), 0);
    }
  }, [selected, setValue, setFocus]);
  const pick = (p: Procedure) => {
    pickedHere.current = true;
    if (p === selected) {
      setStep(2);
      setTimeout(() => setFocus("nome"), 0);
    }
    onSelect(p);
  };
  const submit = (lead: Lead) => {
    const url = whatsappUrl(WHATSAPP_NUMBER, lead);
    if (!url) {
      setDeliveryError(
        "O WhatsApp da clínica ainda não foi configurado. Tente de novo mais tarde.",
      );
      return;
    }
    track({ event: "envio_formulario", procedimento: lead.procedimento, ...tracking });
    if (LEAD_WEBHOOK_URL && /^https:\/\//.test(LEAD_WEBHOOK_URL)) {
      void fetch(LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          ...tracking,
          pagina: window.location.href,
          data: new Date().toISOString(),
        }),
        keepalive: true,
      }).catch(() => {});
    }
    window.open(url, "_blank", "noopener,noreferrer");
    setConfirmation(url);
  };
  const errors = form.formState.errors;
  if (confirmation)
    return (
      <div className="lead-form" aria-live="polite">
        <div className="confirmation">
          <span className="confirmation-mark">
            <Check strokeWidth={1.5} />
          </span>
          <h3>O WhatsApp foi aberto</h3>
          <p>
            Envie a mensagem que já está escrita para a equipe começar o seu atendimento. Se o
            aplicativo não abriu, use o botão abaixo.
          </p>
          <Button variant="clinic" asChild>
            <a href={confirmation} target="_blank" rel="noopener noreferrer">
              <MessageCircle strokeWidth={1.5} />
              Abrir o WhatsApp
            </a>
          </Button>
        </div>
      </div>
    );
  return (
    <form className="lead-form" onSubmit={form.handleSubmit(submit)} noValidate>
      <p className="form-step" aria-live="polite">
        Passo {step} de 2
      </p>
      {step === 1 ? (
        <fieldset className="form-field">
          <legend className="form-title">O que você quer avaliar?</legend>
          <div className="procedure-options">
            {procedures.map((p) => (
              <button
                type="button"
                key={p}
                className="procedure-option"
                aria-pressed={selected === p}
                onClick={() => pick(p)}
              >
                <span>{p}</span>
                <small>{optionNotes[p]}</small>
              </button>
            ))}
          </div>
          {errors.procedimento && <p className="form-error">{errors.procedimento.message}</p>}
        </fieldset>
      ) : (
        <>
          <p className="form-title">Como a equipe fala com você?</p>
          <p className="form-choice">
            Interesse: <strong>{selected}</strong>{" "}
            <button type="button" className="text-button" onClick={() => setStep(1)}>
              Trocar
            </button>
          </p>
          <div className="form-field">
            <label htmlFor="nome">Seu nome</label>
            <input
              id="nome"
              autoComplete="name"
              placeholder="Como podemos chamar você?"
              maxLength={100}
              aria-invalid={!!errors.nome}
              aria-describedby={errors.nome ? "nome-error" : undefined}
              {...form.register("nome")}
            />
            {errors.nome && (
              <p className="form-error" id="nome-error">
                {errors.nome.message}
              </p>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="whatsapp">Seu WhatsApp, com DDD</label>
            <input
              id="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="(11) 91234-5678"
              maxLength={15}
              aria-invalid={!!errors.whatsapp}
              aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
              {...form.register("whatsapp", {
                onChange: (e) => form.setValue("whatsapp", maskPhone(String(e.target.value))),
              })}
            />
            {errors.whatsapp && (
              <p className="form-error" id="whatsapp-error">
                {errors.whatsapp.message}
              </p>
            )}
          </div>
          <Button type="submit" variant="clinic">
            <MessageCircle strokeWidth={1.5} />
            Falar com a equipe no WhatsApp
          </Button>
          {deliveryError && (
            <p className="form-error" role="alert">
              {deliveryError}
            </p>
          )}
          <p className="lgpd-note">
            <LockKeyhole size={15} strokeWidth={1.5} />
            <span>
              Seus dados são usados apenas para a equipe entrar em contato sobre a sua avaliação,
              conforme a LGPD.
            </span>
          </p>
        </>
      )}
    </form>
  );
}
