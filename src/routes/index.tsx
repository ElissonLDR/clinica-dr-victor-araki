import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState, type ReactNode } from 'react';
import { z } from 'zod';
import { ArrowDown, ArrowUpRight, BadgeCheck, Check, CircleHelp, CreditCard, Heart, HeartHandshake, Hospital, MapPin, MessageCircle, ScanLine, ShieldCheck, Sparkles, Star, Stethoscope, UserRound, Wallet, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Anatomy, Logo, NaturalVideo, Photo } from '@/components/clinic-visuals';
import { LeadForm } from '@/components/lead-form';
import { CLINIC_ADDRESS, CLINIC_PHOTO_URL, CONGRESS_PHOTO_URLS, DOCTOR_PHOTO_URL, ABOUT_PHOTO_URL, SAFETY_PHOTO_URL, MAP_URL, VIDEO_URL, WHATSAPP_NUMBER } from '@/config';
import { campaignProcedure, captureTracking, track, type Procedure, type Tracking } from '@/lib/lead';

const title = 'Abdominoplastia, Lipo e Mama em São Paulo | Dr. Victor Araki';
const description = 'Cirurgia plástica com resultado natural e planejamento individual. Dr. Victor Araki, CRM-SP 177.195, RQE 131.459. Agende sua avaliação pelo WhatsApp.';
const searchSchema = z.object({ p: z.enum(['abdominoplastia', 'lipo', 'mama']).optional().catch(undefined) });
export const Route = createFileRoute('/')({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, ...(/^https:\/\//.test(DOCTOR_PHOTO_URL) ? [{ property: 'og:image', content: DOCTOR_PHOTO_URL }, { name: 'twitter:image', content: DOCTOR_PHOTO_URL }] : [])], scripts: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Physician', name: 'Dr. Victor Araki', medicalSpecialty: 'https://schema.org/PlasticSurgery', description: 'Cirurgião plástico. CRM-SP 177.195 · RQE 131.459', address: { '@type': 'PostalAddress', streetAddress: CLINIC_ADDRESS, addressLocality: 'São Paulo', addressRegion: 'SP', addressCountry: 'BR' }, aggregateRating: { '@type': 'AggregateRating', ratingValue: 5, reviewCount: 41 } }, { '@type': 'MedicalClinic', name: 'Clínica Dr. Victor Araki', medicalSpecialty: 'https://schema.org/PlasticSurgery', address: { '@type': 'PostalAddress', streetAddress: CLINIC_ADDRESS, addressLocality: 'São Paulo', addressRegion: 'SP', addressCountry: 'BR' } }] }) }] }),
  component: Index,
});
const headings = {
  abdominoplastia: 'Abdominoplastia em São Paulo com resultado natural',
  lipo: 'Lipoaspiração e Lipo HD em São Paulo com resultado natural',
  mama: 'Prótese de silicone e mastopexia em São Paulo com resultado natural',
};
const concerns = [
  { icon: ScanLine, text: 'A barriga continua estufada, mesmo com dieta e academia.' },
  { icon: Sparkles, text: 'Depois das gestações, a cintura e a firmeza não voltaram.' },
  { icon: Heart, text: 'Você evita biquíni e roupa justa.' },
  { icon: UserRound, text: 'Tem medo de operar e ficar com aparência de operada.' },
  { icon: CircleHelp, text: 'Não sabe em qual cirurgião confiar.' },
];
const treatments: { title: string; kind: 'abdomen' | 'waist' | 'bust'; procedure: Procedure; text: string }[] = [
  { title: 'Abdominoplastia', kind: 'abdomen', procedure: 'Abdominoplastia', text: 'Remove o excesso de pele e gordura da barriga e corrige a diástase, com cicatriz baixa, planejada para ficar na linha do biquíni.' },
  { title: 'Lipoaspiração e Lipo HD', kind: 'waist', procedure: 'Lipo', text: 'Retira a gordura localizada e redesenha cintura e contorno, de forma proporcional ao seu corpo.' },
  { title: 'Mama', kind: 'bust', procedure: 'Mama', text: 'Prótese ou mastopexia para devolver volume, firmeza e sustentação às mamas.' },
];
const steps = ['Você fala com a equipe pelo WhatsApp e agenda a avaliação.', 'Na consulta, o Dr. Victor ouve sua queixa, examina e indica o que é seguro para você.', 'Você recebe o plano cirúrgico e o orçamento, e decide com calma.', 'Cirurgia em hospital [nome do hospital], com equipe dedicada.', 'Acompanhamento próximo no pós-operatório até a alta.'];
const safety = [
  { icon: BadgeCheck, title: 'Especialista com RQE', text: 'Registro de especialista que você pode conferir no portal do CFM.', link: true },
  { icon: Hospital, title: 'Hospital com estrutura completa', text: 'Cirurgias realizadas em [hospital], com UTI e equipe de apoio. [confirmar]' },
  { icon: Stethoscope, title: 'Exames antes de tudo', text: 'Exames pré-operatórios completos antes de qualquer procedimento.' },
  { icon: HeartHandshake, title: 'Expectativa alinhada', text: 'Você sai da consulta sabendo o que a cirurgia pode e o que não pode fazer.' },
];
const faqs = [
  ['Como é a primeira consulta e quanto tempo dura?', 'O Dr. Victor ouve o que incomoda você, faz o exame físico, explica as opções indicadas para o seu caso e tira todas as dúvidas. A consulta dura em média [X minutos — confirmar].'],
  ['E se eu pagar a consulta e decidir não operar?', 'A decisão é sempre sua. A avaliação serve para você entender o seu caso com clareza, e não existe compromisso de operar. [confirmar se o valor é abatido da cirurgia]'],
  ['Quais são as formas de pagamento?', '[Pix, cartão, parcelamento em até X vezes — confirmar]. O orçamento completo é entregue na avaliação.'],
  ['A abdominoplastia corrige a diástase?', 'Sim, a correção da diástase (o afastamento dos músculos do abdome, comum depois da gravidez) faz parte da abdominoplastia quando ela é indicada. Isso é avaliado na consulta.'],
  ['A cicatriz fica escondida pelo biquíni?', 'A cicatriz é planejada para ficar baixa, na linha do biquíni. O tamanho e a posição variam de acordo com o corpo de cada paciente e são explicados na consulta.'],
  ['Como é a recuperação e quando volto ao trabalho?', 'Depende do procedimento e do seu tipo de trabalho. Na consulta você recebe um plano de recuperação com prazos e cuidados, e a equipe acompanha você de perto no pós-operatório.'],
  ['Posso pesquisar outras clínicas antes de decidir?', 'Deve. Confira o CRM e o RQE de qualquer cirurgião no portal do CFM e escolha com calma. A nossa equipe responde todas as suas perguntas pelo WhatsApp.'],
];
function Heading({ children, subtitle, eyebrow }: { children: ReactNode; subtitle?: string; eyebrow?: string }) {
  return <div className="section-heading center"><span className="heading-rule" />{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{children}</h2>{subtitle && <p>{subtitle}</p>}</div>;
}
function Stars() { return <span className="stars" aria-label="5 estrelas">{[1,2,3,4,5].map(s => <Star key={s} size={16} strokeWidth={1.5} />)}</span>; }
function Index() {
  const { p } = Route.useSearch();
  const [selected, setSelected] = useState<Procedure | undefined>(campaignProcedure(p));
  const [tracking, setTracking] = useState<Tracking>({});
  const [floating, setFloating] = useState(false);
  useEffect(() => { setSelected(campaignProcedure(p)); }, [p]);
  useEffect(() => {
    try {
      const captured = captureTracking(window.location.search);
      const previous: unknown = JSON.parse(sessionStorage.getItem('clinic_campaign') ?? '{}');
      const stored = z.record(z.string(), z.string().max(500)).safeParse(previous);
      const safe = stored.success ? captureTracking(new URLSearchParams(stored.data).toString()) : {};
      const values = { ...safe, ...captured };
      setTracking(values); sessionStorage.setItem('clinic_campaign', JSON.stringify(values));
    } catch { setTracking(captureTracking(window.location.search)); }
    let formVisible = false;
    const update = () => setFloating(window.scrollY > 160 && !formVisible);
    const formSection = document.getElementById('agendar');
    const observer = new IntersectionObserver(entries => { formVisible = entries.some(entry => entry.isIntersecting); update(); }, { threshold: 0 });
    if (formSection) observer.observe(formSection);
    window.addEventListener('scroll', update, { passive: true }); update();
    return () => { observer.disconnect(); window.removeEventListener('scroll', update); };
  }, []);
  const go = (section: string, procedure?: Procedure) => {
    track({ event: 'clique_cta', secao: section });
    if (procedure) setSelected(procedure);
    document.getElementById('agendar')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const Cta = ({ section, children = 'Agendar minha avaliação', outline = false, procedure }: { section: string; children?: ReactNode; outline?: boolean; procedure?: Procedure }) => <Button variant={outline ? 'clinicOutline' : 'clinic'} onClick={() => go(section, procedure)}>{children}<ArrowUpRight strokeWidth={1.5} /></Button>;
  return <>
    <header className="site-header"><div className="header-inner"><Logo /><Button variant="clinicSmall" onClick={() => go('cabecalho')}>Agendar avaliação<ArrowUpRight strokeWidth={1.5} /></Button></div></header>
    <main>
      <section className="hero"><div className="container"><div className="hero-grid"><div className="hero-copy reveal"><span className="eyebrow">CIRURGIA PLÁSTICA · SÃO PAULO</span><h1>{p ? headings[p] : 'Abdominoplastia, lipo e mama em São Paulo com resultado natural'}</h1><p className="subtitle">Planejamento feito para o seu corpo, com o <strong>Dr. Victor Araki</strong>, cirurgião plástico. Tire suas dúvidas e agende sua avaliação pelo WhatsApp.</p><Cta section="hero" /><div className="credentials"><span><ShieldCheck size={17} strokeWidth={1.5} />CRM-SP 177.195</span><span><BadgeCheck size={17} strokeWidth={1.5} />RQE 131.459</span><span className="rating"><Star size={16} strokeWidth={1.5} />5,0 no Google (41 avaliações)</span></div><p className="reach">Atendemos pacientes de toda a Grande São Paulo e do interior.</p></div><div className="hero-photo-wrap reveal"><Photo url={DOCTOR_PHOTO_URL} label="Dr. Victor Araki, cirurgião plástico, no consultório em São Paulo" className="hero-photo" priority /><div className="hero-photo-caption"><span>Dr. Victor Araki</span><small>Planejamento. Cuidado. Naturalidade.</small></div></div></div><div className="hero-bottom"><ArrowDown size={16} strokeWidth={1.5} />Cada corpo tem uma história.</div></div></section>
      <section className="section section-white"><div className="container"><Heading subtitle="Muitas pacientes chegam à consulta com as mesmas queixas:">Você se reconhece aqui?</Heading><div className="concerns">{concerns.map(({ icon: Icon, text }) => <div className="concern" key={text}><Icon size={30} strokeWidth={1.5} /><p>{text}</p></div>)}</div><p className="pull-quote">Se alguma dessas frases é sua, a avaliação é o lugar certo para entender o que pode ser feito <em>no seu caso</em>.</p></div></section>
      <section className="section"><div className="container"><Heading subtitle="A técnica é escolhida pela sua anatomia e pelo que incomoda você, nunca pela moda.">Procedimentos para o seu objetivo</Heading><div className="procedures">{treatments.map(t => <article className="procedure-card" key={t.procedure}><Anatomy kind={t.kind} /><h3>{t.title}</h3><p>{t.text}</p><Cta section={`procedimento_${t.procedure.toLowerCase()}`} procedure={t.procedure} outline>Quero saber se é para mim</Cta></article>)}</div><NaturalVideo url={VIDEO_URL} /></div></section>
      <section className="section section-white"><div className="container doctor-grid"><div><Photo url={ABOUT_PHOTO_URL} label="Dr. Victor Araki de jaleco no consultório" className="doctor-photo" /><div className="band-placeholder">[Você Melhor | Band — confirmar uso da marca]</div><div className="congress-row">{['Congresso Brasileiro de Cirurgia Plástica', 'Jornada Paulista de Cirurgia Plástica'].map((caption,i) => <figure key={caption}><Photo url={CONGRESS_PHOTO_URLS[i] ?? ''} label={`Foto: ${caption}`} className="congress-photo" /><figcaption>{caption}</figcaption></figure>)}</div></div><div className="doctor-copy"><span className="eyebrow">CONHEÇA SEU CIRURGIÃO</span><h2>Quem é o <span className="doctor-name">Dr. Victor Araki</span></h2><p>Cirurgião plástico em São Paulo, colunista do programa <em>Você Melhor</em>, da Band, e conhecido pelo lema: <strong><em>resultados naturais com planejamento</em></strong>.</p><p>Cada cirurgia começa por uma conversa honesta: entender o que incomoda você, examinar com cuidado e indicar apenas o que é seguro para o seu corpo. Se o procedimento não for indicado para você, ele diz na consulta.</p><ul className="education"><li>Graduação em Medicina: [instituição]</li><li>Residência em Cirurgia Plástica: [instituição]</li><li>Título de especialista: [SBCP / MEC]</li><li>Opera em: [hospitais]</li></ul><div className="doctor-credentials">CRM-SP 177.195 · RQE 131.459</div><Cta section="medico" /></div></div></section>
      <section className="section"><div className="container"><Heading>Como funciona, do primeiro contato à alta</Heading><div className="timeline">{steps.map((step,i) => <div className="timeline-step" key={step}><span className="step-number">0{i+1}</span><p>{step}</p></div>)}</div><p className="distance-note"><MapPin size={23} strokeWidth={1.5} /><span>Mora longe? A equipe organiza as datas para você vir a São Paulo o menor número de vezes possível. [confirmar com a clínica]</span></p></div></section>
      <section className="section section-dark safety-section"><img src={SAFETY_PHOTO_URL} alt="Dr. Victor Araki no centro cirúrgico" className="safety-background" width={640} height={440} loading="lazy" /><div className="container safety-content"><Heading subtitle="Um resultado bonito só vale a pena quando o caminho até ele é seguro.">Segurança em primeiro lugar</Heading><div className="safety-grid">{safety.map(({ icon: Icon, title: heading, text, link }) => <article className="safety-card" key={heading}><Icon size={32} strokeWidth={1.5} /><h3>{heading}</h3><p>{text}</p>{link && <a href="https://portal.cfm.org.br/busca-medicos/" target="_blank" rel="noopener noreferrer">Consultar no CFM<ExternalLink size={14} /></a>}</article>)}</div></div></section>
      <section className="section"><div className="container payment-inner"><Heading subtitle="Na avaliação você recebe o orçamento completo e as formas de pagamento, com calma e sem pressão para decidir.">Cabe no seu planejamento?</Heading><div className="payment-icons"><CreditCard size={28} strokeWidth={1.5} /><Wallet size={28} strokeWidth={1.5} /><Check size={28} strokeWidth={1.5} /></div><div className="payment-details"><p>Formas de pagamento: [Pix, cartão de crédito, parcelamento em até X vezes — confirmar].</p><p>Valor da consulta: [confirmar se é abatido do valor da cirurgia].</p></div><Cta section="pagamento" outline>Quero entender os valores</Cta></div></section>
      <section className="section section-white"><div className="container"><Heading>Quem já passou por aqui</Heading><div className="google-rating"><span className="google-mark" aria-label="Google">G</span><strong>5,0</strong><Stars /><span>41 avaliações no Google</span></div><div className="reviews">{[1,2,3].map(n => <article className="review" key={n}><Stars /><blockquote>[Depoimento autorizado {n}]</blockquote><p>[Nome S., cidade]</p></article>)}</div></div></section>
      <section className="section"><div className="container"><Heading>Dúvidas frequentes</Heading><Accordion type="single" collapsible className="faq-container" onValueChange={value => { const item = faqs[Number(value)]; if (value && item) track({ event: 'faq_aberta', pergunta: item[0] }); }}>{faqs.map(([question,answer],i) => <AccordionItem value={String(i)} key={question}><AccordionTrigger>{question}</AccordionTrigger><AccordionContent className="faq-answer">{answer}</AccordionContent></AccordionItem>)}</Accordion></div></section>
      <section className="section section-dark" id="agendar"><div className="container booking-grid"><div className="booking-copy"><span className="eyebrow">SUA AVALIAÇÃO COMEÇA AQUI</span><h2>O primeiro passo é uma conversa</h2><p>Conte o que incomoda você. A equipe do Dr. Victor responde pelo WhatsApp e explica cada etapa até a consulta.</p><Photo url={CLINIC_PHOTO_URL} label="Foto da recepção ou fachada da clínica" className="booking-photo" /><div className="booking-caption"><MapPin size={18} strokeWidth={1.5} />Moema · São Paulo</div></div><LeadForm selected={selected} onSelect={setSelected} tracking={tracking} /></div></section>
    </main>
    <footer className="site-footer"><div className="container"><div className="footer-grid"><div><Logo dark /><p>{CLINIC_ADDRESS} — Moema, São Paulo/SP</p><p>Responsável técnico: Dr. Victor Araki · CRM-SP 177.195 · RQE 131.459</p><p>Os resultados variam de pessoa para pessoa e toda cirurgia tem riscos. Esta página tem caráter informativo e não substitui a consulta médica.</p></div><div>{MAP_URL ? <iframe src={MAP_URL} title="Localização da clínica em Moema" loading="lazy" className="clinic-map" referrerPolicy="no-referrer-when-downgrade" /> : <div className="map-placeholder"><MapPin size={20} strokeWidth={1.5} />[Mapa da clínica — endereço a confirmar]</div>}</div></div><div className="footer-bottom"><span>© 2026 Dr. Victor Araki. Todos os direitos reservados.</span><Dialog><DialogTrigger asChild><Button variant="link" className="privacy-link">Política de privacidade</Button></DialogTrigger><DialogContent className="privacy-content"><DialogTitle>Política de privacidade</DialogTitle><DialogDescription>Tratamento de dados pessoais conforme a LGPD.</DialogDescription><p>Ao preencher este formulário, você fornece seu nome, WhatsApp e procedimento de interesse para iniciar uma conversa com a equipe da clínica sobre sua avaliação. A mensagem será enviada pelo WhatsApp somente quando você confirmar o envio no aplicativo.</p><p>Se configurada, a integração de atendimento receberá também os identificadores da campanha, a página de origem e a data do contato. Seus dados não são vendidos. O acesso é limitado à equipe e aos prestadores necessários ao atendimento.</p><p>Esta página pode utilizar ferramentas de medição, quando ativadas, para entender o uso do site. Os identificadores de campanha são mantidos durante a sessão de navegação. Você pode solicitar informações, correção ou exclusão de seus dados pelo WhatsApp da clínica.</p><p>Responsável: Dr. Victor Araki. Endereço: [Endereço completo] — Moema, São Paulo/SP. Prazo de retenção e canal do encarregado: [confirmar com a clínica].</p></DialogContent></Dialog></div></div></footer>
    {floating && <Button variant="whatsapp" size="icon" aria-label="Falar com a equipe no WhatsApp" onClick={() => { track({ event: 'clique_whatsapp', secao: 'flutuante' }); if (/^55\d{10,11}$/.test(WHATSAPP_NUMBER)) window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Olá! Vim pelo site e gostaria de agendar uma avaliação.')}`, '_blank', 'noopener,noreferrer'); else go('flutuante'); }}><MessageCircle strokeWidth={1.5} /></Button>}
  </>;
}
