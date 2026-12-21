import { createFileRoute } from "@tanstack/react-router";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Barcode,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  MapPin,
  Minus,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  FlowDivider,
  FlowLines,
  Logo,
  NaturalVideo,
  Photo,
  useReveal,
  type ArtKind,
} from "@/components/clinic-visuals";
import { PixIcon, WhatsappIcon } from "@/components/brand-icons";
import { ResultsCompare, type ResultCase } from "@/components/results-compare";
import {
  ABOUT_PHOTO_URL,
  BOOKING_PHOTO_URL,
  CLINIC_ADDRESS,
  DOCTOR_PHOTO_URL,
  MAP_URL,
  SAFETY_PHOTO_URL,
  NAVEL_PHOTO_URL,
  PRIVACY_URL,
  INSTAGRAM_URL,
  SITE_URL,
  VIDEO_URL,
  WHATSAPP_NUMBER,
} from "@/config";
import {
  campaignProcedure,
  captureTracking,
  track,
  whatsappLink,
  type Procedure,
  type Tracking,
} from "@/lib/lead";

// Endereço ainda entre colchetes = pendente: não aparece na página nem no schema.
const hasAddress = !CLINIC_ADDRESS.startsWith("[");
const address = {
  "@type": "PostalAddress",
  ...(hasAddress ? { streetAddress: CLINIC_ADDRESS } : {}),
  addressLocality: "São Paulo",
  addressRegion: "SP",
  addressCountry: "BR",
};
const title = "Abdominoplastia, Lipo e Mama em São Paulo | Dr. Victor Araki";
const description =
  "Cirurgia plástica com resultado natural e planejamento individual. Dr. Victor Araki, CRM-SP 177.195, RQE 131.459. Agende sua avaliação pelo WhatsApp.";
const searchSchema = z.object({
  p: z.enum(["abdominoplastia", "lipo", "mama"]).optional().catch(undefined),
});
export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: ({ match }) => {
    const p = (match.search as { p?: ArtKind }).p;
    const pageTitle = p ? `${headings[p][0]}${headings[p][1]} | Dr. Victor Araki` : title;
    const ogImage = SITE_URL ? `${SITE_URL}/images/og-image.jpg` : "";
    return {
      meta: [
        { title: pageTitle },
        { name: "description", content: description },
        { name: "robots", content: "index, follow, max-image-preview:large" },
        { property: "og:title", content: pageTitle },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        ...(SITE_URL ? [{ property: "og:url", content: `${SITE_URL}/` }] : []),
        ...(ogImage
          ? [
              { property: "og:image", content: ogImage },
              { property: "og:image:width", content: "1200" },
              { property: "og:image:height", content: "630" },
              { property: "og:image:alt", content: "Dr. Victor Araki, cirurgião plástico" },
              { name: "twitter:image", content: ogImage },
            ]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "preload", as: "image", href: DOCTOR_PHOTO_URL, fetchPriority: "high" },
        // Uma só URL indexável: as variações ?p= apontam para a página principal.
        ...(SITE_URL ? [{ rel: "canonical", href: `${SITE_URL}/` }] : []),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Physician",
                "@id": `${SITE_URL}/#medico`,
                name: "Dr. Victor Araki",
                description:
                  "Cirurgião plástico em São Paulo: abdominoplastia, lipoaspiração, Lipo HD, prótese de silicone e mastopexia. CRM-SP 177.195 · RQE 131.459.",
                medicalSpecialty: "https://schema.org/PlasticSurgery",
                ...(SITE_URL
                  ? { url: `${SITE_URL}/`, image: `${SITE_URL}/images/og-image.jpg` }
                  : {}),
                telephone: `+${WHATSAPP_NUMBER}`,
                sameAs: [INSTAGRAM_URL],
                areaServed: { "@type": "City", name: "São Paulo" },
                address,
                aggregateRating: { "@type": "AggregateRating", ratingValue: 5, reviewCount: 41 },
              },
              {
                "@type": "MedicalClinic",
                name: "Clínica Dr. Victor Araki",
                medicalSpecialty: "https://schema.org/PlasticSurgery",
                telephone: `+${WHATSAPP_NUMBER}`,
                address,
                employee: { "@id": `${SITE_URL}/#medico` },
                availableService: [
                  "Abdominoplastia",
                  "Lipoaspiração",
                  "Lipo HD",
                  "Prótese de silicone",
                  "Mastopexia",
                ].map((name) => ({ "@type": "MedicalProcedure", name })),
              },
              {
                "@type": "FAQPage",
                mainEntity: faqs
                  .filter(([, answer]) => !answer?.includes("["))
                  .map(([question, answer]) => ({
                    "@type": "Question",
                    name: question,
                    acceptedAnswer: { "@type": "Answer", text: answer },
                  })),
              },
            ],
          }),
        },
      ],
    };
  },
  component: Index,
});

// H1 por grupo de anúncio (?p=...). A palavra-chave em destaque fica em itálico dourado.
const headings: Record<"geral" | ArtKind, [string, string]> = {
  geral: ["Abdominoplastia, lipo e mama em São Paulo com ", "resultado natural"],
  abdominoplastia: ["Abdominoplastia em São Paulo com ", "resultado natural"],
  lipo: ["Lipoaspiração e Lipo HD em São Paulo com ", "resultado natural"],
  mama: ["Prótese de silicone e mastopexia em São Paulo com ", "resultado natural"],
};
const concerns = [
  "A barriga continua estufada, mesmo com dieta e academia.",
  "Depois das gestações, a cintura e a firmeza não voltaram.",
  "Você evita biquíni e roupa justa.",
  "Tem medo de operar e ficar com aparência de operada.",
  "Não sabe em qual cirurgião confiar.",
];
// Formas de pagamento confirmadas pelo cliente (08/12/2026). Sem valores de procedimentos.
const payMethods: { name: string; note: string; icon: ReactNode }[] = [
  { name: "Pix", note: "À vista", icon: <PixIcon size={26} /> },
  { name: "Dinheiro", note: "À vista", icon: <Banknote size={28} strokeWidth={1.25} /> },
  {
    name: "Cartão de crédito",
    note: "Em até 12x",
    icon: <CreditCard size={28} strokeWidth={1.25} />,
  },
  {
    name: "Boleto programado",
    note: "Parcelas planejadas",
    icon: <Barcode size={28} strokeWidth={1.25} />,
  },
];
// Avaliações públicas do Google, transcritas sem edição de conteúdo.
const reviews: [string, string][] = [
  [
    "Daiane Assis",
    "Quero agradecer ao Dr Victor Araki por me dar a oportunidade em realizar o meu grande sonho, hoje com 21 dias de pós operatório, estou ótima, muito bem assistida com o coração cheio de gratidão por tudo que vivi. O Dr Victor sempre muito atencioso e cuidando de tudo com muito carinho, indico mil vezes e quantas mais precisar.",
  ],
  [
    "Ana Rossignolli",
    "Realizei dois procedimentos com o Dr. Victor. O atendimento na clínica desde a primeira consulta é surreal. O pós-operatório é sensacional. A cirurgia realizada pelo médico é perfeita. Parabéns a toda equipe por tanto profissionalismo e perfeição.",
  ],
  [
    "Fabio Gomes",
    "Excelente atendimento desde a primeira consulta, tive uma ótima experiência com Dr. Victor e sua equipe. Realizei uma cirurgia com ele e todo o processo foi conduzido com muito cuidado e segurança. Minha recuperação foi ótima, bem orientada e mais tranquila do que eu imaginava. Obrigado pelo cuidado! Recomendo a clínica com total confiança.",
  ],
  [
    "Melissa",
    "Sou paciente do Dr. Victor Araki, me surpreendi com o profissionalismo e o resultado. Atendimento pré e pós-operatório maravilhosos. Toda a equipe, extremamente atenciosos. Fiz abdominoplastia em janeiro de 2026, estou muito bem e feliz.",
  ],
  [
    "Marcia Brito",
    "Melhor cirurgião que já conheci, indico de olhos fechados, atencioso em todas as etapas da cirurgia, tive um dos melhores pós-cirúrgicos, super satisfeita com o resultado que logo fará um ano! Parabéns Dr. Victor, muito sucesso para você!",
  ],
  [
    "Edla Gomes",
    "Já realizei 3 cirurgias com o Dr. Victor Araki entre 2025 e 2026 e indico com toda confiança! É um profissional extremamente competente, detalhista e com uma técnica impecável. Sempre muito atencioso e transparente em todas as etapas. A equipe dele também é sensacional, desde o comercial e a recepção até as assistentes cirúrgicas, que estão o tempo todo prontas para ajudar, atender com carinho e tirar dúvidas rapidamente.",
  ],
  [
    "Daniele Perez",
    "Realizei minha cirurgia com Dr. Victor, um cirurgião incrível, como pessoa e como profissional! A melhor decisão da minha vida foi tomada em conjunto com ele! Eu indico de olhos fechados.",
  ],
];
const treatments: {
  id: ArtKind;
  title: string;
  procedure: Procedure;
  text: string;
  facts: [string, string][];
  image: string;
  imageHeight: number;
  alt: string;
}[] = [
  {
    id: "abdominoplastia",
    image: "/images/procedimentos/abdominoplastia.webp",
    imageHeight: 1500,
    alt: "Mulher com as mãos sobre o abdome, com o umbigo à mostra",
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
    image: "/images/procedimentos/lipo.webp",
    imageHeight: 1250,
    alt: "Contorno de cintura e quadril de uma mulher em roupa de ginástica clara",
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
    image: "/images/procedimentos/mama.webp",
    imageHeight: 1085,
    alt: "Colo de uma mulher vestindo a parte de cima de um biquíni",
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
  "Cirurgia no Hospital Unity, em Moema, com equipe dedicada.",
  "Acompanhamento próximo no pós-operatório até a alta.",
];
const safety = [
  {
    title: "Especialista com RQE",
    text: "Registro de especialista que você pode conferir no portal do CFM.",
    link: true,
  },
  {
    title: "Hospital Unity",
    text: "Cirurgias realizadas no Hospital Unity, em Moema.",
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
    "É uma avaliação completa, de cerca de 50 minutos. O Dr. Victor ouve sua queixa, examina e indica o que é seguro para o seu caso. Você sai com o plano cirúrgico e o orçamento.",
  ],
  [
    "E se eu pagar a consulta e decidir não operar?",
    "A consulta é uma avaliação completa e tem valor próprio, cobrado à parte da cirurgia. Você sai dela com todas as informações para decidir com calma.",
  ],
  [
    "Quais são as formas de pagamento?",
    "Pix, dinheiro, cartão de crédito em até 12x e boleto programado. O orçamento completo é entregue na consulta.",
  ],
  [
    "Moro fora de São Paulo. Como funciona?",
    "A equipe organiza suas consultas e exames para você vir a São Paulo o menor número de vezes possível.",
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
const pad = (n: number) => String(n).padStart(2, "0");

const resultCases: ResultCase[] = [
  {
    id: "mamas",
    label: "Mamas",
    before: "/images/resultados/mamas-antes.webp",
    after: "/images/resultados/mamas-depois.webp",
    alt: "Resultado de cirurgia nas mamas",
    text: "Indicada para quem busca devolver volume, firmeza ou simetria às mamas, ou corrigir a queda após gestações e amamentação. O resultado depende da anatomia, da qualidade da pele e dos cuidados no pós-operatório. Como toda cirurgia, tem riscos, como alterações de cicatrização, assimetrias e necessidade de retoque.",
  },
  {
    id: "abdominoplastia",
    label: "Abdominoplastia",
    before: "/images/resultados/abdominoplastia-antes.webp",
    after: "/images/resultados/abdominoplastia-depois.webp",
    alt: "Resultado de abdominoplastia",
    text: "Indicada para quem tem flacidez ou excesso de pele no abdome, geralmente após gestações ou grande perda de peso. O resultado depende da anatomia, da idade e dos cuidados no pós-operatório. Como toda cirurgia, tem riscos, como infecção, alterações de cicatrização e necessidade de retoque.",
  },
  {
    id: "lipo",
    label: "Lipoaspiração",
    before: "/images/resultados/lipoaspiracao-antes.webp",
    after: "/images/resultados/lipoaspiracao-depois.webp",
    alt: "Resultado de lipoaspiração",
    text: "Indicada para remover gordura localizada que não responde à dieta e ao exercício, em pacientes próximos do peso ideal e com boa elasticidade da pele. O resultado depende da anatomia e dos cuidados no pós-operatório. Como toda cirurgia, tem riscos, como irregularidades de contorno, edema prolongado e necessidade de retoque.",
  },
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
  const [tab, setTab] = useState(() =>
    Math.max(
      0,
      treatments.findIndex((t) => t.procedure === campaignProcedure(p)),
    ),
  );
  const [tracking, setTracking] = useState<Tracking>({});
  const reviewsRef = useRef<HTMLDivElement>(null);
  useReveal();

  // Avança um cartão por vez no carrossel de avaliações.
  const scrollReviews = (dir: 1 | -1) => {
    const el = reviewsRef.current;
    const card = el?.querySelector<HTMLElement>(".review");
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 20;
    el.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
  };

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

    // Progresso da leitura e leve paralaxe do hero.
    let frame = 0;
    const root = document.documentElement;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--progress", String(max > 0 ? y / max : 0));
      root.style.setProperty("--hero-shift", `${Math.min(y, 900) * 0.18}px`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Todo contato vai direto para o WhatsApp da clínica (pedido do cliente, 08/12/2026).
  // Cada botão tem id próprio (wa-<seção>) e a classe "js-whatsapp" para o GTM medir a conversão.
  const campaign = campaignProcedure(p);
  const onWhatsapp = (section: string, procedure?: Procedure) => () =>
    track({
      event: "clique_whatsapp",
      secao: section,
      ...(procedure ? { procedimento: procedure } : {}),
      ...tracking,
    });
  const Cta = ({
    section,
    children = "Agendar minha avaliação",
    procedure = campaign,
  }: {
    section: string;
    children?: ReactNode;
    procedure?: Procedure;
  }) => {
    const href = whatsappLink(WHATSAPP_NUMBER, procedure);
    if (!href) return null;
    return (
      <Button variant="clinic" asChild>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          id={`wa-${section}`}
          className="js-whatsapp"
          data-secao={section}
          onClick={onWhatsapp(section, procedure)}
        >
          <WhatsappIcon size={18} />
          <span>{children}</span>
        </a>
      </Button>
    );
  };
  const floatHref = whatsappLink(WHATSAPP_NUMBER, campaign);
  const faqHref = whatsappLink(WHATSAPP_NUMBER);
  const current = treatments[tab] ?? treatments[0]!;
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (
      e.key !== "ArrowRight" &&
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowDown" &&
      e.key !== "ArrowUp"
    )
      return;
    e.preventDefault();
    const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
    const next = (tab + (forward ? 1 : treatments.length - 1)) % treatments.length;
    setTab(next);
    document.getElementById(`tab-${treatments[next]?.id}`)?.focus();
  };
  const [lead, keyword] = headings[p ?? "geral"];

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <div className="progress" aria-hidden="true" />
      {/* Sem menu: só o logo no topo do hero. O único elemento fixo é o WhatsApp flutuante. */}
      <header className="site-header">
        <div className="wrap header-inner">
          <Logo dark />
        </div>
      </header>

      <main id="conteudo">
        {/* 1. Hero */}
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="hero-media">
            <Photo
              url={DOCTOR_PHOTO_URL}
              label="Dr. Victor Araki, cirurgião plástico, no consultório em São Paulo"
              className="hero-photo"
              width={1080}
              height={860}
              priority
            />
          </div>
          <FlowLines />
          <div className="wrap hero-body">
            <div className="hero-copy">
              <p className="kicker hero-in" style={{ "--d": "100ms" } as CSSProperties}>
                <span className="kicker-line" aria-hidden="true" />
                Dr. Victor Araki · Cirurgião plástico
              </p>
              <h1
                className="display hero-in"
                id="hero-title"
                style={{ "--d": "220ms" } as CSSProperties}
              >
                {lead}
                <em className="kw">{keyword}</em>
              </h1>
              <p className="lede hero-in" style={{ "--d": "380ms" } as CSSProperties}>
                Planejamento feito para o seu corpo, com o Dr. Victor Araki, cirurgião plástico.
                Tire suas dúvidas e agende sua avaliação pelo WhatsApp.
              </p>
              <div className="hero-actions hero-in" style={{ "--d": "520ms" } as CSSProperties}>
                <Cta section="hero" />
                <a href="#procedimentos" className="link-line">
                  Conhecer os procedimentos
                </a>
              </div>
            </div>
          </div>
          <div className="hero-foot">
            <div
              className="wrap hero-foot-inner hero-in"
              style={{ "--d": "700ms" } as CSSProperties}
            >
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
                    5,0 <Stars size={12} />
                    <small>em 41 avaliações</small>
                  </dd>
                </div>
              </dl>
              <p className="reach">
                <MapPin size={15} strokeWidth={1.5} />
                Clínica em Moema. Atendemos pacientes de toda a Grande São Paulo e do interior.
              </p>
            </div>
          </div>
        </section>

        {/* 2. Você se reconhece */}
        <section className="band band-ivory" id="reconhece" aria-labelledby="t-reconhece">
          <div className="wrap split">
            <div className="split-aside" data-reveal>
              <h2 className="title" id="t-reconhece">
                Você se <em className="kw">reconhece</em> aqui?
              </h2>
              <p className="lede">Muitas pacientes chegam à consulta com as mesmas queixas:</p>
            </div>
            <div>
              <ol className="concerns">
                {concerns.map((text, i) => (
                  <li key={text} data-reveal style={{ "--d": `${i * 70}ms` } as CSSProperties}>
                    <span className="concern-num" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    <span className="concern-text">{text}</span>
                  </li>
                ))}
              </ol>
              <p className="concerns-close" data-reveal>
                Se alguma dessas frases é sua, a avaliação é o lugar certo para entender o que pode
                ser feito no seu caso.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Procedimentos */}
        <section className="band band-ink procedures" id="procedimentos" aria-labelledby="t-proc">
          <div className="geo-arc" aria-hidden="true" />
          <div className="wrap">
            <div className="section-head section-head-row" data-reveal>
              <h2 className="title" id="t-proc">
                Procedimentos para o seu <em className="kw">objetivo</em>
              </h2>
              <p className="lede">
                A técnica é escolhida pela sua anatomia e pelo que incomoda você, nunca pela moda.
              </p>
            </div>
            <div className="showcase" data-reveal>
              <div
                className="proc-tabs"
                role="tablist"
                aria-label="Procedimentos"
                aria-orientation="vertical"
                onKeyDown={onTabKey}
              >
                {treatments.map((t, i) => (
                  <button
                    key={t.id}
                    id={`tab-${t.id}`}
                    role="tab"
                    type="button"
                    aria-selected={i === tab}
                    aria-controls="painel-procedimento"
                    tabIndex={i === tab ? 0 : -1}
                    className="proc-tab"
                    onClick={() => setTab(i)}
                  >
                    <span className="proc-tab-num">{pad(i + 1)}</span>
                    <span className="proc-tab-title">{t.title}</span>
                    <ArrowRight className="proc-tab-arrow" aria-hidden="true" strokeWidth={1.25} />
                  </button>
                ))}
              </div>
              <div
                className="stage"
                id="painel-procedimento"
                role="tabpanel"
                aria-labelledby={`tab-${current.id}`}
              >
                <div className="stage-art">
                  {treatments.map((t, i) => (
                    <img
                      key={t.id}
                      src={t.image}
                      alt={i === tab ? t.alt : ""}
                      aria-hidden={i === tab ? undefined : true}
                      className={`stage-photo ${i === tab ? "is-active" : ""}`}
                      width={1000}
                      height={t.imageHeight}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
                  <span className="stage-ring" aria-hidden="true" />
                  <span className="stage-index" aria-hidden="true">
                    {pad(tab + 1)}
                  </span>
                </div>
                <div className="stage-copy" key={current.id}>
                  <h3 className="stage-title">{current.title}</h3>
                  <p className="stage-text">{current.text}</p>
                  <dl className="facts facts-dark">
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
              </div>
            </div>
          </div>
        </section>

        {/* 3b. Natural × artificial */}
        <section className="band band-paper" id="natural" aria-labelledby="t-natural">
          <div className="wrap natural">
            <div className="natural-media" data-reveal>
              <NaturalVideo url={VIDEO_URL} poster={NAVEL_PHOTO_URL} />
            </div>
            <div className="natural-copy" data-reveal>
              <h2 className="title" id="t-natural">
                Natural é o que <em className="kw">não chama atenção</em>
              </h2>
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

        {/* 4. Quem é */}
        <section className="band band-ink doctor-band" id="dr-victor" aria-labelledby="t-dr">
          <div className="wrap doctor">
            <figure className="doctor-figure" data-reveal>
              <div className="arch">
                <Photo
                  url={ABOUT_PHOTO_URL}
                  label="Dr. Victor Araki de jaleco, conversando com uma paciente no consultório"
                  className="doctor-photo"
                  width={1080}
                  height={770}
                />
              </div>
              <figcaption>No consultório, em Moema.</figcaption>
            </figure>
            <div className="doctor-copy" data-reveal>
              <h2 className="title" id="t-dr">
                Quem é o <em className="kw">Dr. Victor Araki</em>
              </h2>
              <blockquote className="motto">Resultados naturais com planejamento.</blockquote>
              <p className="doctor-text">
                Cirurgião plástico em São Paulo e colunista do programa <em>Você Melhor</em>, da
                Band. Cada cirurgia começa por uma conversa honesta: entender o que incomoda você,
                examinar com cuidado e indicar apenas o que é seguro para o seu corpo. Se o
                procedimento não for indicado para você, ele diz na consulta.
              </p>
              <dl className="facts facts-dark">
                <div>
                  <dt>Na TV</dt>
                  <dd>
                    Colunista do <em>Você Melhor</em>, da Band SP.
                  </dd>
                </div>
                <div>
                  <dt>Registro</dt>
                  <dd>CRM-SP 177.195 e RQE 131.459</dd>
                </div>
                <div>
                  <dt>Hospital</dt>
                  <dd>Hospital Unity (Moema)</dd>
                </div>
              </dl>
              <Cta section="medico" />
            </div>
          </div>
        </section>

        {/* 5. Como funciona */}
        <section className="band band-ivory" id="como-funciona" aria-labelledby="t-como">
          <div className="wrap">
            <div className="section-head section-head-row" data-reveal>
              <h2 className="title" id="t-como">
                Como funciona, do primeiro contato <em className="kw">à alta</em>
              </h2>
              <p className="aside-note">
                <MapPin size={18} strokeWidth={1.5} />
                <span>
                  Mora longe? A equipe organiza as datas para você vir a São Paulo o menor número de
                  vezes possível.
                </span>
              </p>
            </div>
            <div className="journey" data-reveal>
              <svg
                className="journey-line"
                viewBox="0 0 1000 80"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M0 40 C 100 0, 150 80, 250 40 S 400 0, 500 40 S 650 80, 750 40 S 900 0, 1000 40"
                  pathLength={1}
                  className="draw-on-view"
                />
              </svg>
              <ol className="steps">
                {steps.map((step, i) => (
                  <li key={step} style={{ "--d": `${300 + i * 160}ms` } as CSSProperties}>
                    <span className="step-number" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 6. Segurança */}
        <section className="band band-ink safety" id="seguranca" aria-labelledby="t-seg">
          <div className="safety-media">
            <Photo
              url={SAFETY_PHOTO_URL}
              label="Dr. Victor Araki no centro cirúrgico"
              className="safety-photo"
              width={1200}
              height={1200}
            />
          </div>
          <div className="wrap safety-inner">
            <div className="section-head" data-reveal>
              <h2 className="title" id="t-seg">
                <em className="kw">Segurança</em> em primeiro lugar
              </h2>
              <p className="lede">
                Um resultado bonito só vale a pena quando o caminho até ele é seguro.
              </p>
            </div>
            <div className="pillars">
              {safety.map(({ title: heading, text, link }, i) => (
                <article
                  className="pillar"
                  key={heading}
                  data-reveal
                  style={{ "--d": `${i * 90}ms` } as CSSProperties}
                >
                  <span className="pillar-num" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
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

        {/* 7. Pagamento */}
        <section className="band band-gold" id="pagamento" aria-labelledby="t-pag">
          <div className="gold-geo" aria-hidden="true" />
          <div className="wrap split">
            <div className="split-aside" data-reveal>
              <h2 className="title" id="t-pag">
                Cabe no seu <em className="kw kw-ink">planejamento</em>?
              </h2>
              <p className="lede">
                Na consulta você recebe o orçamento completo do seu caso e decide com calma, sem
                pressão.
              </p>
            </div>
            <div className="pay-plan" data-reveal>
              <p className="pay-plan-kicker">Formas de pagamento</p>
              <ul className="pay-methods">
                {payMethods.map(({ name, note, icon }, i) => (
                  <li key={name} style={{ "--d": `${400 + i * 140}ms` } as CSSProperties}>
                    <span className="pay-method-icon">{icon}</span>
                    <span className="pay-method-name">{name}</span>
                    <span className="pay-method-note">{note}</span>
                  </li>
                ))}
              </ul>
              <div className="pay-consult">
                <span className="pay-consult-icon" aria-hidden="true">
                  <Clock size={22} strokeWidth={1.25} />
                </span>
                <p>
                  A consulta é uma avaliação completa, de cerca de 50 minutos, em que você sai com o
                  plano cirúrgico e o orçamento. O valor da consulta é cobrado à parte da cirurgia.
                </p>
              </div>
              <Cta section="pagamento">Quero entender os valores</Cta>
            </div>
          </div>
        </section>

        {/* 7b. Resultados (antes e depois) */}
        <section className="band band-ink results-band" id="resultados" aria-labelledby="t-res">
          <div className="geo-arc" aria-hidden="true" />
          <div className="wrap">
            <div className="section-head section-head-row" data-reveal>
              <h2 className="title" id="t-res">
                Resultados de <em className="kw">pacientes</em>
              </h2>
              <p className="lede">
                Deslize para comparar o antes e o depois. Cada caso é planejado para a anatomia de
                cada paciente.
              </p>
            </div>
            <div data-reveal>
              <ResultsCompare cases={resultCases} />
            </div>
            <div className="results-foot" data-reveal>
              <p className="fine">
                Imagens de pacientes, sem edição, com finalidade educativa. Cada caso é único e o
                resultado varia. Toda cirurgia tem riscos.
              </p>
              <Cta section="resultados">Quero saber se é para mim</Cta>
            </div>
          </div>
        </section>

        {/* 8. Depoimentos */}
        <section className="band band-ivory" id="depoimentos" aria-labelledby="t-dep">
          <div className="wrap reviews-layout">
            <div className="rating" data-reveal>
              <h2 className="title" id="t-dep">
                Quem já <em className="kw">passou por aqui</em>
              </h2>
              <p className="rating-score">5,0</p>
              <Stars size={22} />
              <p className="rating-count">41 avaliações no Google</p>
            </div>
            <div className="reviews-col">
              <div
                className="reviews"
                id="lista-avaliacoes"
                ref={reviewsRef}
                role="region"
                aria-label="Avaliações de pacientes no Google"
                tabIndex={0}
              >
                {reviews.map(([name, text], i) => (
                  <figure
                    className="review"
                    key={name}
                    data-reveal
                    style={{ "--d": `${Math.min(i, 3) * 90}ms` } as CSSProperties}
                  >
                    <span className="review-mark" aria-hidden="true">
                      “
                    </span>
                    <blockquote>{text}</blockquote>
                    <figcaption>
                      <Stars size={13} />
                      <strong>{name}</strong>
                      <span>Avaliação no Google</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
              <div className="reviews-nav">
                <button
                  type="button"
                  className="reviews-arrow"
                  aria-label="Avaliação anterior"
                  aria-controls="lista-avaliacoes"
                  onClick={() => scrollReviews(-1)}
                >
                  <ArrowLeft strokeWidth={1.25} />
                </button>
                <button
                  type="button"
                  className="reviews-arrow"
                  aria-label="Próxima avaliação"
                  aria-controls="lista-avaliacoes"
                  onClick={() => scrollReviews(1)}
                >
                  <ArrowRight strokeWidth={1.25} />
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="band-ivory divider-wrap">
          <div className="wrap">
            <FlowDivider />
          </div>
        </div>

        {/* 9. Dúvidas */}
        <section className="band band-ivory faq-band" id="duvidas" aria-labelledby="t-faq">
          <div className="wrap split">
            <div className="split-aside" data-reveal>
              <h2 className="title" id="t-faq">
                Dúvidas <em className="kw">frequentes</em>
              </h2>
              <p className="lede">Não achou a sua? A equipe responde pelo WhatsApp.</p>
              {faqHref && (
                <a
                  href={faqHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="wa-duvidas"
                  className="link-line link-line-dark link-whatsapp js-whatsapp"
                  data-secao="duvidas"
                  onClick={onWhatsapp("duvidas")}
                >
                  <WhatsappIcon size={18} />
                  Falar com a equipe no WhatsApp
                </a>
              )}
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
                  <AccordionTrigger>
                    <span className="faq-num" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    <span className="faq-q">{question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="faq-answer">{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* 10. Agendar: CTA direto para o WhatsApp, com a foto ao lado (sem formulário). */}
        <section className="band band-ink booking" id="agendar" aria-labelledby="t-agendar">
          <FlowLines />
          <div className="wrap booking-grid">
            <div className="booking-copy" data-reveal>
              <h2 className="title title-xl" id="t-agendar">
                O primeiro passo é uma <em className="kw">conversa</em>
              </h2>
              <p className="lede">
                Conte o que incomoda você. A equipe do Dr. Victor responde pelo WhatsApp e explica
                cada etapa até a consulta.
              </p>
              <div className="booking-actions">
                <Cta section="agendar">Falar com a equipe no WhatsApp</Cta>
              </div>
              <p className="reach">
                <MapPin size={15} strokeWidth={1.5} />
                Moema, São Paulo
              </p>
            </div>
            <figure className="booking-figure" data-reveal>
              <div className="arch">
                <Photo
                  url={BOOKING_PHOTO_URL}
                  label="Dr. Victor Araki, cirurgião plástico"
                  className="booking-photo"
                  width={600}
                  height={595}
                />
              </div>
            </figure>
          </div>
        </section>
      </main>

      {floatHref && (
        <a
          href={floatHref}
          target="_blank"
          rel="noopener noreferrer"
          id="wa-flutuante"
          className="whatsapp-float js-whatsapp"
          data-secao="flutuante"
          aria-label="Falar com a equipe no WhatsApp"
          onClick={onWhatsapp("flutuante", campaign)}
        >
          <WhatsappIcon size={30} />
        </a>
      )}

      <footer className="site-footer">
        <div className="wrap">
          <div className={`footer-grid ${MAP_URL ? "" : "footer-grid-single"}`}>
            <div>
              <Logo dark />
              <p>{hasAddress ? `${CLINIC_ADDRESS}, Moema, São Paulo/SP` : "Moema, São Paulo/SP"}</p>
              <p>Responsável técnico: Dr. Victor Araki, CRM-SP 177.195, RQE 131.459</p>
              <p>
                Os resultados variam de pessoa para pessoa e toda cirurgia tem riscos. Esta página
                tem caráter informativo e não substitui a consulta médica.
              </p>
            </div>
            {MAP_URL && (
              <div>
                <iframe
                  src={MAP_URL}
                  title="Localização da clínica em Moema"
                  loading="lazy"
                  className="clinic-map"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
          <div className="footer-bottom">
            <span>© 2026 Dr. Victor Araki. Todos os direitos reservados.</span>
            <a
              href={PRIVACY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="privacy-link"
            >
              Política de privacidade
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
