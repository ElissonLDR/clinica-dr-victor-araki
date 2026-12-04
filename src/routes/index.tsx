import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { z } from "zod";
import { Check, ExternalLink, MapPin, MessageCircle, Minus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Logo, NaturalVideo, Photo, PlanLine } from "@/components/clinic-visuals";
import { LeadForm } from "@/components/lead-form";
import {
  CLINIC_ADDRESS,
  CLINIC_PHOTO_URL,
  CONGRESS_PHOTO_URLS,
  DOCTOR_PHOTO_URL,
  ABOUT_PHOTO_URL,
  SAFETY_PHOTO_URL,
  MAP_URL,
  VIDEO_URL,
  WHATSAPP_NUMBER,
} from "@/config";
import {
  campaignProcedure,
  captureTracking,
  track,
  type Procedure,
  type Tracking,
} from "@/lib/lead";

const title = "Abdominoplastia, Lipo e Mama em São Paulo | Dr. Victor Araki";
const description =
  "Cirurgia plástica com resultado natural e planejamento individual. Dr. Victor Araki, CRM-SP 177.195, RQE 131.459. Agende sua avaliação pelo WhatsApp.";
const searchSchema = z.object({
  p: z.enum(["abdominoplastia", "lipo", "mama"]).optional().catch(undefined),
});
export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(/^https:\/\//.test(DOCTOR_PHOTO_URL)
        ? [
            { property: "og:image", content: DOCTOR_PHOTO_URL },
            { name: "twitter:image", content: DOCTOR_PHOTO_URL },
          ]
        : []),
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Physician",
              name: "Dr. Victor Araki",
              medicalSpecialty: "https://schema.org/PlasticSurgery",
              description: "Cirurgião plástico. CRM-SP 177.195 · RQE 131.459",
              address: {
                "@type": "PostalAddress",
                streetAddress: CLINIC_ADDRESS,
                addressLocality: "São Paulo",
                addressRegion: "SP",
                addressCountry: "BR",
              },
              aggregateRating: { "@type": "AggregateRating", ratingValue: 5, reviewCount: 41 },
            },
            {
              "@type": "MedicalClinic",
              name: "Clínica Dr. Victor Araki",
              medicalSpecialty: "https://schema.org/PlasticSurgery",
              address: {
                "@type": "PostalAddress",
                streetAddress: CLINIC_ADDRESS,
                addressLocality: "São Paulo",
                addressRegion: "SP",
                addressCountry: "BR",
              },
            },
          ],
        }),
      },
    ],
  }),
  component: Index,
});
const headings = {
  abdominoplastia: "Abdominoplastia em São Paulo com resultado natural",
  lipo: "Lipoaspiração e Lipo HD em São Paulo com resultado natural",
  mama: "Prótese de silicone e mastopexia em São Paulo com resultado natural",
};
const concerns = [
  "A barriga continua estufada, mesmo com dieta e academia.",
  "Depois das gestações, a cintura e a firmeza não voltaram.",
  "Você evita biquíni e roupa justa.",
  "Tem medo de operar e ficar com aparência de operada.",
  "Não sabe em qual cirurgião confiar.",
];
const treatments: {
  id: string;
  title: string;
  procedure: Procedure;
  text: string;
  facts: [string, string][];
}[] = [
  {
    id: "abdominoplastia",
    title: "Abdominoplastia",
    procedure: "Abdominoplastia",
    text: "Remove o excesso de pele e gordura da barriga e corrige a diástase, com cicatriz baixa, planejada para ficar na linha do biquíni.",
    facts: [
      [
        "Para quem",
        "Flacidez, excesso de pele e diástase depois das gestações ou de grande perda de peso",
      ],
      ["Cicatriz", "Baixa, planejada para ficar na linha do biquíni"],
      ["Umbigo", "Refeito com formato e posição proporcionais ao abdome"],
    ],
  },
  {
    id: "lipo",
    title: "Lipoaspiração e Lipo HD",
    procedure: "Lipo",
    text: "Retira a gordura localizada e redesenha cintura e contorno, de forma proporcional ao seu corpo.",
    facts: [
      ["Para quem", "Gordura localizada que não sai com dieta nem treino"],
      ["Lipo HD", "Trabalha o contorno e a definição, quando indicada"],
      ["Pode combinar", "Com a abdominoplastia, para tratar flancos e cintura juntos"],
    ],
  },
  {
    id: "mama",
    title: "Mama",
    procedure: "Mama",
    text: "Prótese ou mastopexia para devolver volume, firmeza e sustentação às mamas.",
    facts: [
      ["Prótese", "Devolve volume, com tamanho escolhido pelo seu corpo"],
      ["Mastopexia", "Levanta e dá firmeza às mamas caídas"],
      ["Indicação", "Definida na consulta, depois do exame"],
    ],
  },
];
const naturalRows: [string, string, string][] = [
  ["Umbigo", "Formato e posição proporcionais ao abdome", "Umbigo redondo, com aspecto artificial"],
  ["Cicatriz", "Baixa, planejada para a linha do biquíni", "Alta, aparecendo fora da roupa"],
  ["Cintura", "Curva preservada, sem exagero", 'Abdome reto demais, "de tábua"'],
  ["Conjunto", "Proporcional ao seu corpo", "Aparência de operada"],
];
const steps = [
  "Você fala com a equipe pelo WhatsApp e agenda a avaliação.",
  "Na consulta, o Dr. Victor ouve sua queixa, examina e indica o que é seguro para você.",
  "Você recebe o plano cirúrgico e o orçamento, e decide com calma.",
  "Cirurgia em hospital [nome do hospital], com equipe dedicada.",
  "Acompanhamento próximo no pós-operatório até a alta.",
];
const safety = [
  {
    title: "Especialista com RQE",
    text: "Registro de especialista que você pode conferir no portal do CFM.",
    link: true,
  },
  {
    title: "Hospital com estrutura completa",
    text: "Cirurgias realizadas em [hospital], com UTI e equipe de apoio. [confirmar]",
  },
  {
    title: "Exames antes de tudo",
    text: "Exames pré-operatórios completos antes de qualquer procedimento.",
  },
  {
    title: "Expectativa alinhada",
    text: "Você sai da consulta sabendo o que a cirurgia pode e o que não pode fazer.",
  },
];
const faqs = [
  [
    "Como é a primeira consulta e quanto tempo dura?",
    "O Dr. Victor ouve o que incomoda você, faz o exame físico, explica as opções indicadas para o seu caso e tira todas as dúvidas. A consulta dura em média [X minutos — confirmar].",
  ],
  [
    "E se eu pagar a consulta e decidir não operar?",
    "A decisão é sempre sua. A avaliação serve para você entender o seu caso com clareza, e não existe compromisso de operar. [confirmar se o valor é abatido da cirurgia]",
  ],
  [
    "Quais são as formas de pagamento?",
    "[Pix, cartão, parcelamento em até X vezes — confirmar]. O orçamento completo é entregue na avaliação.",
  ],
  [
    "A abdominoplastia corrige a diástase?",
    "Sim, a correção da diástase (o afastamento dos músculos do abdome, comum depois da gravidez) faz parte da abdominoplastia quando ela é indicada. Isso é avaliado na consulta.",
  ],
  [
    "A cicatriz fica escondida pelo biquíni?",
    "A cicatriz é planejada para ficar baixa, na linha do biquíni. O tamanho e a posição variam de acordo com o corpo de cada paciente e são explicados na consulta.",
  ],
  [
    "Como é a recuperação e quando volto ao trabalho?",
    "Depende do procedimento e do seu tipo de trabalho. Na consulta você recebe um plano de recuperação com prazos e cuidados, e a equipe acompanha você de perto no pós-operatório.",
  ],
  [
    "Posso pesquisar outras clínicas antes de decidir?",
    "Deve. Confira o CRM e o RQE de qualquer cirurgião no portal do CFM e escolha com calma. A nossa equipe responde todas as suas perguntas pelo WhatsApp.",
  ],
];
function Stars({ size = 16 }: { size?: number }) {
  return (
    <span className="stars" role="img" aria-label="5 de 5 estrelas">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={size} strokeWidth={1.25} />
      ))}
    </span>
  );
}
function Index() {
  const { p } = Route.useSearch();
  const [selected, setSelected] = useState<Procedure | undefined>(campaignProcedure(p));
  const [tab, setTab] = useState(() =>
    treatments.findIndex((t) => t.procedure === campaignProcedure(p)) >= 0
      ? treatments.findIndex((t) => t.procedure === campaignProcedure(p))
      : 0,
  );
  const [tracking, setTracking] = useState<Tracking>({});
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    setSelected(campaignProcedure(p));
  }, [p]);
  useEffect(() => {
    try {
      const captured = captureTracking(window.location.search);
      const previous: unknown = JSON.parse(sessionStorage.getItem("clinic_campaign") ?? "{}");
      const stored = z.record(z.string(), z.string().max(500)).safeParse(previous);
      const safe = stored.success
        ? captureTracking(new URLSearchParams(stored.data).toString())
        : {};
      const values = { ...safe, ...captured };
      setTracking(values);
      sessionStorage.setItem("clinic_campaign", JSON.stringify(values));
    } catch {
      setTracking(captureTracking(window.location.search));
    }
    let formVisible = false;
    const hero = document.getElementById("inicio");
    const update = () =>
      setFloating(window.scrollY > (hero?.offsetHeight ?? 640) - 120 && !formVisible);
    const formSection = document.getElementById("agendar");
    const observer = new IntersectionObserver(
      (entries) => {
        formVisible = entries.some((entry) => entry.isIntersecting);
        update();
      },
      { threshold: 0 },
    );
    if (formSection) observer.observe(formSection);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  const go = (section: string, procedure?: Procedure) => {
    track({ event: "clique_cta", secao: section });
    if (procedure) setSelected(procedure);
    document
      .getElementById("agendar")
      ?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };
  const openWhatsapp = () => {
    track({ event: "clique_whatsapp", secao: "flutuante" });
    if (/^55\d{10,11}$/.test(WHATSAPP_NUMBER))
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Olá! Vim pelo site e gostaria de agendar uma avaliação.")}`,
        "_blank",
        "noopener,noreferrer",
      );
    else go("flutuante");
  };
  const Cta = ({
    section,
    children = "Agendar minha avaliação",
    outline = false,
    procedure,
  }: {
    section: string;
    children?: ReactNode;
    outline?: boolean;
    procedure?: Procedure;
  }) => (
    <Button variant={outline ? "clinicOutline" : "clinic"} onClick={() => go(section, procedure)}>
      {children}
    </Button>
  );
  const current = treatments[tab];
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (tab + (e.key === "ArrowRight" ? 1 : treatments.length - 1)) % treatments.length;
    setTab(next);
    document.getElementById(`tab-${treatments[next].id}`)?.focus();
  };
  return (
    <>
      <main>
        <section className="hero" id="inicio">
          <header className="masthead">
            <div className="wrap masthead-inner">
              <Logo dark />
              <Button variant="clinicSmall" onClick={() => go("cabecalho")}>
                Agendar avaliação
              </Button>
            </div>
          </header>
          <div className="hero-media">
            <Photo
              url={DOCTOR_PHOTO_URL}
              label="Dr. Victor Araki, cirurgião plástico, no consultório em São Paulo"
              className="hero-photo"
              priority
            />
          </div>
          <div className="wrap hero-copy">
            <h1 className="display">
              {p ? headings[p] : "Abdominoplastia, lipo e mama em São Paulo com resultado natural"}
            </h1>
            <PlanLine />
            <p className="lede">
              Planejamento feito para o seu corpo, com o Dr. Victor Araki, cirurgião plástico. Tire
              suas dúvidas e agende sua avaliação pelo WhatsApp.
            </p>
            <Cta section="hero" />
            <dl className="creds">
              <div>
                <dt>CRM-SP</dt>
                <dd>177.195</dd>
              </div>
              <div>
                <dt>RQE</dt>
                <dd>131.459</dd>
              </div>
              <div>
                <dt>Nota no Google</dt>
                <dd>
                  5,0 <small>em 41 avaliações</small>
                </dd>
              </div>
            </dl>
            <p className="reach">
              <MapPin size={15} strokeWidth={1.5} />
              Clínica em Moema. Atendemos pacientes de toda a Grande São Paulo e do interior.
            </p>
          </div>
        </section>

        <section className="band">
          <div className="wrap split">
            <div className="split-aside">
              <h2 className="title">Você se reconhece aqui?</h2>
              <p className="lede">Muitas pacientes chegam à consulta com as mesmas queixas:</p>
            </div>
            <div>
              <ul className="quotes">
                {concerns.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
              <p className="quotes-close">
                Se alguma dessas frases é sua, a avaliação é o lugar certo para entender o que pode
                ser feito no seu caso.
              </p>
            </div>
          </div>
        </section>

        <section className="band band-paper">
          <div className="wrap">
            <div className="section-head">
              <h2 className="title">Procedimentos para o seu objetivo</h2>
              <p className="lede">
                A técnica é escolhida pela sua anatomia e pelo que incomoda você, nunca pela moda.
              </p>
            </div>
            <div className="tabs" role="tablist" aria-label="Procedimentos" onKeyDown={onTabKey}>
              {treatments.map((t, i) => (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  role="tab"
                  type="button"
                  aria-selected={i === tab}
                  aria-controls="painel-procedimento"
                  tabIndex={i === tab ? 0 : -1}
                  className="tab"
                  onClick={() => setTab(i)}
                >
                  {t.title}
                </button>
              ))}
            </div>
            <div
              className="proc"
              id="painel-procedimento"
              role="tabpanel"
              aria-labelledby={`tab-${current.id}`}
            >
              <div className="proc-copy" key={current.id}>
                <h3 className="proc-title">{current.title}</h3>
                <p className="proc-text">{current.text}</p>
                <dl className="facts">
                  {current.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <Cta
                  section={`procedimento_${current.procedure.toLowerCase()}`}
                  procedure={current.procedure}
                >
                  Quero saber se é para mim
                </Cta>
              </div>
              <NaturalVideo url={VIDEO_URL} />
            </div>
            <div className="natural">
              <h3 className="natural-title">Natural é o que não chama atenção</h3>
              <div
                className="natural-table"
                role="table"
                aria-label="O que o planejamento busca e o que as pacientes temem"
              >
                <div className="natural-row natural-head" role="row">
                  <span role="columnheader">
                    <span className="sr-only">Detalhe</span>
                  </span>
                  <span role="columnheader">O que o planejamento busca</span>
                  <span role="columnheader">O que muitas pacientes temem</span>
                </div>
                {naturalRows.map(([k, good, bad]) => (
                  <div className="natural-row" role="row" key={k}>
                    <span role="rowheader" className="natural-key">
                      {k}
                    </span>
                    <span role="cell" className="natural-good">
                      <Check size={16} strokeWidth={1.5} />
                      {good}
                    </span>
                    <span role="cell" className="natural-bad">
                      <Minus size={16} strokeWidth={1.5} />
                      {bad}
                    </span>
                  </div>
                ))}
              </div>
              <p className="fine">
                Os resultados variam de pessoa para pessoa. O que é possível no seu caso é explicado
                na consulta.
              </p>
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap doctor">
            <figure className="doctor-figure">
              <Photo
                url={ABOUT_PHOTO_URL}
                label="Dr. Victor Araki de jaleco, conversando com uma paciente no consultório"
                className="doctor-photo"
              />
              <figcaption>No consultório, em Moema.</figcaption>
            </figure>
            <div className="doctor-copy">
              <h2 className="title">Quem é o Dr. Victor Araki</h2>
              <blockquote className="motto">Resultados naturais com planejamento.</blockquote>
              <p>
                Cirurgião plástico em São Paulo e colunista do programa <em>Você Melhor</em>, da
                Band. Cada cirurgia começa por uma conversa honesta: entender o que incomoda você,
                examinar com cuidado e indicar apenas o que é seguro para o seu corpo. Se o
                procedimento não for indicado para você, ele diz na consulta.
              </p>
              <dl className="facts">
                <div>
                  <dt>Graduação</dt>
                  <dd>[instituição]</dd>
                </div>
                <div>
                  <dt>Residência em Cirurgia Plástica</dt>
                  <dd>[instituição]</dd>
                </div>
                <div>
                  <dt>Título de especialista</dt>
                  <dd>[SBCP / MEC]</dd>
                </div>
                <div>
                  <dt>Opera em</dt>
                  <dd>[hospitais]</dd>
                </div>
                <div>
                  <dt>Registro</dt>
                  <dd>CRM-SP 177.195 e RQE 131.459</dd>
                </div>
              </dl>
              <div className="congress">
                {[
                  "Congresso Brasileiro de Cirurgia Plástica",
                  "Jornada Paulista de Cirurgia Plástica",
                ].map((caption, i) => (
                  <figure key={caption}>
                    <Photo
                      url={CONGRESS_PHOTO_URLS[i] ?? ""}
                      label={`Foto: ${caption}`}
                      className="congress-photo"
                    />
                    <figcaption>{caption}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="fine">[Selo Você Melhor | Band: confirmar uso da marca]</p>
              <Cta section="medico" />
            </div>
          </div>
        </section>

        <section className="band band-paper">
          <div className="wrap split">
            <div className="split-aside">
              <h2 className="title">Como funciona, do primeiro contato à alta</h2>
              <p className="aside-note">
                <MapPin size={18} strokeWidth={1.5} />
                <span>
                  Mora longe? A equipe organiza as datas para você vir a São Paulo o menor número de
                  vezes possível. [confirmar com a clínica]
                </span>
              </p>
            </div>
            <ol className="steps">
              {steps.map((step, i) => (
                <li key={step}>
                  <span className="step-number" aria-hidden="true">
                    {i + 1}
                  </span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="band band-ink safety">
          <Photo
            url={SAFETY_PHOTO_URL}
            label="Dr. Victor Araki no centro cirúrgico"
            className="safety-photo"
          />
          <div className="wrap safety-inner">
            <div className="section-head">
              <h2 className="title">Segurança em primeiro lugar</h2>
              <p className="lede">
                Um resultado bonito só vale a pena quando o caminho até ele é seguro.
              </p>
            </div>
            <div className="pillars">
              {safety.map(({ title: heading, text, link }) => (
                <article className="pillar" key={heading}>
                  <h3>{heading}</h3>
                  <p>{text}</p>
                  {link && (
                    <a
                      href="https://portal.cfm.org.br/busca-medicos/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Consultar no portal do CFM
                      <ExternalLink size={14} strokeWidth={1.5} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap split">
            <div className="split-aside">
              <h2 className="title">Cabe no seu planejamento?</h2>
              <p className="lede">
                Na avaliação você recebe o orçamento completo e as formas de pagamento, com calma e
                sem pressão para decidir.
              </p>
            </div>
            <div>
              <dl className="facts facts-large">
                <div>
                  <dt>Formas de pagamento</dt>
                  <dd>[Pix, cartão de crédito, parcelamento em até X vezes — confirmar]</dd>
                </div>
                <div>
                  <dt>Valor da consulta</dt>
                  <dd>[confirmar se é abatido do valor da cirurgia]</dd>
                </div>
              </dl>
              <Cta section="pagamento" outline>
                Quero entender os valores
              </Cta>
            </div>
          </div>
        </section>

        <section className="band band-paper">
          <div className="wrap reviews-layout">
            <div className="rating">
              <h2 className="title">Quem já passou por aqui</h2>
              <p className="rating-score">5,0</p>
              <Stars size={20} />
              <p className="rating-count">41 avaliações no Google</p>
            </div>
            <div className="reviews">
              {[1, 2, 3].map((n) => (
                <figure className="review" key={n}>
                  <Stars />
                  <blockquote>[Depoimento autorizado {n}]</blockquote>
                  <figcaption>[Nome S., cidade]</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap split">
            <div className="split-aside">
              <h2 className="title">Dúvidas frequentes</h2>
              <p className="lede">Não achou a sua? A equipe responde pelo WhatsApp.</p>
            </div>
            <Accordion
              type="single"
              collapsible
              className="faq"
              onValueChange={(value) => {
                const item = faqs[Number(value)];
                if (value && item) track({ event: "faq_aberta", pergunta: item[0] });
              }}
            >
              {faqs.map(([question, answer], i) => (
                <AccordionItem value={String(i)} key={question}>
                  <AccordionTrigger>{question}</AccordionTrigger>
                  <AccordionContent className="faq-answer">{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="band band-ink booking" id="agendar">
          <div className="wrap booking-grid">
            <div className="booking-copy">
              <h2 className="title">O primeiro passo é uma conversa</h2>
              <p className="lede">
                Conte o que incomoda você. A equipe do Dr. Victor responde pelo WhatsApp e explica
                cada etapa até a consulta.
              </p>
              <Photo
                url={CLINIC_PHOTO_URL}
                label="Foto da recepção ou fachada da clínica"
                className="booking-photo"
              />
              <p className="reach">
                <MapPin size={15} strokeWidth={1.5} />
                Moema, São Paulo
              </p>
            </div>
            <LeadForm selected={selected} onSelect={setSelected} tracking={tracking} />
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Logo dark />
              <p>{CLINIC_ADDRESS}, Moema, São Paulo/SP</p>
              <p>Responsável técnico: Dr. Victor Araki, CRM-SP 177.195, RQE 131.459</p>
              <p>
                Os resultados variam de pessoa para pessoa e toda cirurgia tem riscos. Esta página
                tem caráter informativo e não substitui a consulta médica.
              </p>
            </div>
            <div>
              {MAP_URL ? (
                <iframe
                  src={MAP_URL}
                  title="Localização da clínica em Moema"
                  loading="lazy"
                  className="clinic-map"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="map-placeholder">
                  <MapPin size={20} strokeWidth={1.5} />
                  [Mapa da clínica, endereço a confirmar]
                </div>
              )}
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Dr. Victor Araki. Todos os direitos reservados.</span>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="link" className="privacy-link">
                  Política de privacidade
                </Button>
              </DialogTrigger>
              <DialogContent className="privacy-content">
                <DialogTitle>Política de privacidade</DialogTitle>
                <DialogDescription>Tratamento de dados pessoais conforme a LGPD.</DialogDescription>
                <p>
                  Ao preencher este formulário, você fornece seu nome, WhatsApp e procedimento de
                  interesse para iniciar uma conversa com a equipe da clínica sobre sua avaliação. A
                  mensagem será enviada pelo WhatsApp somente quando você confirmar o envio no
                  aplicativo.
                </p>
                <p>
                  Se configurada, a integração de atendimento receberá também os identificadores da
                  campanha, a página de origem e a data do contato. Seus dados não são vendidos. O
                  acesso é limitado à equipe e aos prestadores necessários ao atendimento.
                </p>
                <p>
                  Esta página pode utilizar ferramentas de medição, quando ativadas, para entender o
                  uso do site. Os identificadores de campanha são mantidos durante a sessão de
                  navegação. Você pode solicitar informações, correção ou exclusão de seus dados
                  pelo WhatsApp da clínica.
                </p>
                <p>
                  Responsável: Dr. Victor Araki. Endereço: [Endereço completo], Moema, São Paulo/SP.
                  Prazo de retenção e canal do encarregado: [confirmar com a clínica].
                </p>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </footer>
      <div className={`dock ${floating ? "is-visible" : ""}`} aria-hidden={!floating}>
        <Button
          variant="clinic"
          className="dock-cta"
          tabIndex={floating ? 0 : -1}
          onClick={() => go("barra_fixa")}
        >
          Agendar minha avaliação
        </Button>
        <Button
          variant="whatsapp"
          size="icon"
          tabIndex={floating ? 0 : -1}
          aria-label="Falar com a equipe no WhatsApp"
          onClick={openWhatsapp}
        >
          <MessageCircle strokeWidth={1.5} />
        </Button>
      </div>
    </>
  );
}
