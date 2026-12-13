import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ApplicationForm from "@/components/mindgen/ApplicationForm";
import Reveal from "@/components/Reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MindGenSettings, fetchMindGenSettings, formatDeadline } from "@/lib/mindgen";
import {
  ArrowRight, CalendarDays, Clock, HeartHandshake, Award, Users, MessageCircleHeart, Megaphone,
  LifeBuoy, GraduationCap, Sparkles, CalendarX2,
} from "lucide-react";

const DEFAULT_SETTINGS: MindGenSettings = {
  cohort: "MindGen Cohort-01",
  isOpen: true,
  deadline: "2027-01-15T17:59:59.000Z",
  showBanner: true,
  bannerText: "",
};

const BENEFITS = [
  { icon: HeartHandshake, title: "Free Psychological First Aid training", text: "Learn how to listen, support and guide a friend who is struggling." },
  { icon: Award, title: "Real experience", text: "Six months of hands-on experience running wellbeing work on your own campus." },
  { icon: Users, title: "A community that cares", text: "Meet ambassadors from universities across Bangladesh, with weekly check-ins and monthly debriefs." },
];

const DUTIES = [
  { icon: Megaphone, title: "Run wellbeing activities", text: "Organise small sessions, awareness drives and stress-relief activities on your campus." },
  { icon: MessageCircleHeart, title: "Be a trusted friend", text: "Be someone students can talk to. Ambassadors are trusted friends, not counsellors." },
  { icon: LifeBuoy, title: "Help students find support", text: "Know when and how to point someone to professional help through Hello-02." },
];

const TIMELINE = [
  { date: "Now – 15 Jan 2027", title: "Applications open", text: "Fill in the 5-minute form below." },
  { date: "20 – 26 Jan 2027", title: "Short interviews", text: "Shortlisted applicants are contacted for a short interview." },
  { date: "February 2027", title: "Training starts", text: "Free Psychological First Aid training and onboarding." },
  { date: "Feb – Jul 2027", title: "On campus", text: "4 to 6 hours a week of activities, check-ins and debriefs." },
];

const FAQS = [
  { q: "Do I need to study psychology?", a: "No. Students from every department are welcome. What matters is that you care about your fellow students and can commit the time." },
  { q: "Will I be expected to counsel students?", a: "No. Ambassadors are trusted friends, not counsellors. You'll learn to listen, offer basic support and refer students to professionals when needed." },
  { q: "How much time does it take?", a: "About 4 to 6 hours a week from February to July 2027, including mandatory online sessions: PFA training, weekly check-ins and a monthly debrief." },
  { q: "Can I apply if I'm in my final year?", a: "Yes, as long as you'll still be a student until July 2027." },
  { q: "Who can see my application?", a: "Only the Hello-02 programme team. We use your answers only to assess your application, and you can ask us to delete it at any time." },
];

const MindGen = () => {
  const [settings, setSettings] = useState<MindGenSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchMindGenSettings(ctrl.signal).then(setSettings).catch(() => { /* keep defaults; server still enforces */ });
    return () => ctrl.abort();
  }, []);

  const deadlineText = formatDeadline(settings.deadline);
  const open = settings.isOpen;

  const scrollToForm = () => document.getElementById("apply")?.scrollIntoView({ behavior: "smooth" });

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalProgram",
    name: "Hello-02 MindGen Campus Ambassador Programme",
    description:
      "A 6-month campus ambassador programme for university students in Bangladesh with free Psychological First Aid training.",
    url: "https://hello02.app/mindgen",
    provider: { "@type": "Organization", name: "Hello-02", url: "https://hello02.app" },
    applicationDeadline: "2027-01-15",
    startDate: "2027-02-01",
    endDate: "2027-07-31",
    timeToComplete: "P6M",
    educationalProgramMode: "blended",
    offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
  };

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>MindGen Campus Ambassador Programme | Hello-02</title>
        <meta name="description" content="Join Hello-02 MindGen, a 6-month campus ambassador programme in Bangladesh. Get free Psychological First Aid training, run wellbeing activities and help students find support. Apply by 15 January 2027." />
        <link rel="canonical" href="https://hello02.app/mindgen" />
        <meta property="og:title" content="MindGen Campus Ambassador Programme | Hello-02" />
        <meta property="og:description" content="Free Psychological First Aid training and a chance to make your campus a kinder place. Apply by 15 January 2027." />
        <meta property="og:url" content="https://hello02.app/mindgen" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://hello02.app/favicon.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <Navbar />
      <main>
        {/* Hero */}
        <section className="pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-36 md:pb-20 relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10 animate-blob" />
          <div className="absolute top-1/3 -right-24 w-[420px] h-[420px] bg-emerald-400/10 rounded-full blur-3xl pointer-events-none -z-10 animate-blob-delayed" />
          <div className="absolute inset-0 bg-grid opacity-70 pointer-events-none -z-10" aria-hidden />

          <div className="container mx-auto px-6 max-w-5xl text-center">
            <Reveal immediate variant="down" className="mb-6"><div className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border ${
              open ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" : "bg-muted text-muted-foreground border-border"
            }`}>
              <span className={`w-2 h-2 rounded-full ${open ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"}`} />
              {open ? `Applications open · Apply by ${deadlineText}` : "Applications are closed"}
            </div></Reveal>

            <Reveal immediate delay={80}><p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] text-primary mb-3">Hello-02 Campus Ambassador Programme</p></Reveal>
            <Reveal immediate variant="blur" delay={160}><h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-5">
              MindGen <span className="text-gradient animate-gradient-x whitespace-nowrap">{settings.cohort.replace(/^MindGen\s*/i, "") || "Cohort-01"}</span>
            </h1></Reveal>
            <Reveal immediate delay={240}><p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8">
              Get free Psychological First Aid training, run wellbeing activities on your campus, and help students find support when they need it.
            </p></Reveal>

            <Reveal immediate delay={320} className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
              <button onClick={scrollToForm} className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-7 py-3.5 rounded-full font-semibold hover:opacity-90 hover:shadow-lg transition-all active:scale-95 shimmer-effect">
                {open ? "Apply now" : "See details"} <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-sm text-muted-foreground flex items-center gap-1.5"><Clock className="w-4 h-4" /> Takes about 5 minutes</span>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto">
              {[
                { icon: CalendarDays, label: "Duration", value: "6 months · Feb – Jul 2027" },
                { icon: Clock, label: "Commitment", value: "4 – 6 hours a week" },
                { icon: GraduationCap, label: "Who can apply", value: "Undergraduates, 18+" },
              ].map((f, i) => (
                <Reveal immediate key={f.label} variant="zoom" delay={400 + i * 90} className="bg-card/80 backdrop-blur border border-border/70 rounded-2xl p-4 text-left shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] flex sm:block items-center gap-3.5">
                  <span className="w-10 h-10 sm:w-auto sm:h-auto rounded-xl sm:rounded-none bg-primary/10 sm:bg-transparent flex items-center justify-center sm:justify-start shrink-0 sm:mb-2"><f.icon className="w-5 h-5 text-primary" /></span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{f.label}</p>
                    <p className="text-sm font-semibold text-foreground">{f.value}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* What you get / what you do */}
        <section className="py-12 sm:py-16 md:py-20">
          <div className="container mx-auto px-6 max-w-6xl grid lg:grid-cols-2 gap-12">
            <CardList eyebrow="What you get" title="Grow while you give back" items={BENEFITS} />
            <CardList eyebrow="What you'll do" title="Make your campus kinder" items={DUTIES} dir="right" />
          </div>
        </section>

        {/* Timeline */}
        <section className="py-16 md:py-20 bg-secondary/50 border-y border-border/60">
          <div className="container mx-auto px-6 max-w-5xl">
            <SectionHeading eyebrow="Timeline" title="How it works" />
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
              {TIMELINE.map((t, i) => (
                <Reveal as="li" key={t.title} delay={i * 120} className="relative bg-card rounded-2xl border border-border/70 p-6 shadow-[var(--card-shadow)] hover:border-primary/40 hover:shadow-[var(--card-shadow-hover)]">
                  <span className="absolute -top-3 left-6 w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow">{i + 1}</span>
                  <p className="text-xs font-semibold text-primary mt-2">{t.date}</p>
                  <h3 className="font-bold text-foreground mt-1">{t.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{t.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* Form */}
        <section id="apply" className="py-14 sm:py-16 md:py-24 scroll-mt-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
            <SectionHeading eyebrow={settings.cohort} title={open ? "Apply now" : "Applications are closed"} />
            <p className="text-center text-muted-foreground mt-3 mb-10">
              {open
                ? <>Applications close on <span className="font-semibold text-foreground">{deadlineText}</span>. Your progress is saved on this device as you go.</>
                : "Thank you for your interest. Follow Hello-02 to hear when the next cohort opens."}
            </p>
            {open ? (
              <Reveal variant="zoom" duration={900}><ApplicationForm cohort={settings.cohort} deadline={settings.deadline} /></Reveal>
            ) : (
              <div className="bg-card rounded-3xl border border-border/70 shadow-[var(--card-shadow)] p-10 text-center">
                <CalendarX2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-foreground font-semibold">{settings.cohort} is no longer accepting applications.</p>
                <p className="text-sm text-muted-foreground mt-2">Questions? Write to <a className="underline" href="mailto:support@hello02.app">support@hello02.app</a>.</p>
              </div>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section className="pb-20 md:pb-28">
          <div className="container mx-auto px-6 max-w-3xl">
            <SectionHeading eyebrow="FAQ" title="Questions you might have" />
            <Accordion type="single" collapsible className="mt-8 space-y-3">
              {FAQS.map((f, i) => (
                <Reveal key={f.q} delay={i * 70}>
                  <AccordionItem value={`f${i}`} className="bg-card border border-border/70 rounded-2xl px-5 data-[state=open]:shadow-[var(--card-shadow)] data-[state=open]:border-primary/30 transition-colors">
                    <AccordionTrigger className="text-left font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
                  </AccordionItem>
                </Reveal>
              ))}
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

const SectionHeading = ({ eyebrow, title }: { eyebrow: string; title: string }) => (
  <Reveal className="text-center">
    <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
      <Sparkles className="w-3.5 h-3.5" /> {eyebrow}
    </p>
    <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 tracking-tight">{title}</h2>
  </Reveal>
);

const CardList = ({ eyebrow, title, items, dir = "left" }: { eyebrow: string; title: string; items: typeof BENEFITS; dir?: "left" | "right" }) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
    <h2 className="text-2xl md:text-3xl font-bold text-foreground mt-2 mb-6 tracking-tight">{title}</h2>
    <div className="space-y-4">
      {items.map((b, i) => (
        <Reveal key={b.title} variant={dir} delay={i * 110} className="group flex gap-4 bg-card rounded-2xl border border-border/70 p-5 hover:border-primary/40 hover:shadow-[var(--card-shadow-hover)]">
          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <b.icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{b.title}</h3>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{b.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </div>
);

export default MindGen;
