import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Mail, Send, CheckCircle2, Copy, Check, Clock, HelpCircle, ShieldCheck, Sparkles,
  MessageSquare, User, Loader2, AlertCircle, CalendarDays, Smartphone, Download,
} from "lucide-react";
import Reveal from "@/components/Reveal";
import { useDownloadApp } from "@/components/DownloadAppDialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const SUPPORT_TOPICS = [
  "General Inquiry",
  "App Issue / Bug Report",
  "Account & Login Problem",
  "Psychologist Appointment Help",
  "Mood Tracker / Assessments Question",
  "Feature Request / Suggestion",
];

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-all focus:ring-4 focus:ring-primary/10 ${
    hasError ? "border-destructive/60 focus:border-destructive" : "border-border focus:border-primary/60"
  }`;

const SupportField = ({
  label, icon: Icon, required, error, counter, children,
}: {
  label: string; icon: React.ElementType; required?: boolean; error?: string; counter?: string; children: React.ReactNode;
}) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" /> {label} {required && <span className="text-destructive">*</span>}
      </label>
      {counter && <span className="text-xs text-muted-foreground">{counter}</span>}
    </div>
    {children}
    {error && (
      <p className="flex items-center gap-1.5 text-xs font-medium text-destructive mt-1.5" role="alert">
        <AlertCircle className="w-3.5 h-3.5" /> {error}
      </p>
    )}
  </div>
);
import { toast } from "sonner";

const Support = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General Inquiry");
  const [message, setMessage] = useState("");

  // Validation errors
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});

  // Loading & Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const { openDownload } = useDownloadApp();

  const supportEmail = "support@hello02.app";

  const validateForm = () => {
    const newErrors: { name?: string; email?: string; message?: string } = {};

    if (!name.trim()) {
      newErrors.name = "Please enter your name.";
    } else if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!emailRegex.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!message.trim()) {
      newErrors.message = "Please describe your issue or message.";
    } else if (message.trim().length < 5) {
      newErrors.message = "Message must be at least 5 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please correct the errors in the form before sending.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    const randomTicket = `H02-${Math.floor(100000 + Math.random() * 900000)}`;
    setTicketId(randomTicket);

    try {
      const nowBangladesh = new Date().toLocaleString("en-US", {
        timeZone: "Asia/Dhaka",
        dateStyle: "full",
        timeStyle: "medium",
      });

      // Send directly in background via AJAX to support@hello02.app with structured format
      const response = await fetch(`https://formsubmit.co/ajax/${supportEmail}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `[Hello-02 Support #${randomTicket}] ${subject} - ${name}`,
          _replyto: email.trim(),
          _template: "table",
          _captcha: "false",
          _autoresponse: `Hi ${name},\n\nThank you for reaching out to Hello-02 Support. We have received your inquiry regarding "${subject}" under ticket reference #${randomTicket}.\n\nOur team is reviewing your message and will respond to this email address within 12–24 hours.\n\nWarm regards,\nHello-02 Support Team\nsupport@hello02.app | https://hello02.app`,
          "Ticket ID": `#${randomTicket}`,
          "User Name": name.trim(),
          "User Email": email.trim(),
          "Issue Category": subject,
          "Submission Time (BST)": `${nowBangladesh} (Bangladesh Standard Time)`,
          "Problem / Message Details": message.trim(),
          "Portal Source": "Hello-02 Mental Wellness Web App (https://hello02.app/support)",
        }),
      });

      const result = await response.json().catch(() => ({}));
      const ok = response.ok && result.success !== false && result.success !== "false";
      if (!ok) throw new Error(result.message || "send failed");
      setIsSubmitted(true);
      toast.success("Message sent. We'll reply within 12–24 hours.");
    } catch (err) {
      console.warn("Support form send failed:", err);
      const msg = `We couldn't send your message right now. Please try again, or email us at ${supportEmail}.`;
      setSubmitError(msg);
      toast.error("Message not sent. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(supportEmail);
    setIsCopied(true);
    toast.success("Email copied to clipboard: support@hello02.app");
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleResetForm = () => {
    setName("");
    setEmail("");
    setSubject("General Inquiry");
    setMessage("");
    setErrors({});
    setSubmitError("");
    setIsSubmitted(false);
  };

  const supportFaqs = [
    {
      q: "How do I download the Hello-02 app?",
      a: "You can download Hello-02 directly from Google Play Store or Apple App Store by searching 'Hello-02' or using the official links on our website.",
    },
    {
      q: "Is my mood tracking data private?",
      a: "Yes, 100%. All clinical assessment results, mood entries, and notes are encrypted and never shared with third parties.",
    },
    {
      q: "How do I book a session with a psychologist?",
      a: "Open the Hello-02 mobile app, navigate to the 'Specialists' tab, select a verified clinical psychologist, and choose an available appointment slot.",
    },
    {
      q: "I found a bug in the app, how to report it?",
      a: "Please fill out the contact form on this page or email us directly at support@hello02.app with your device details and issue description.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": "https://hello02.app/support#webpage",
        "url": "https://hello02.app/support",
        "name": "Customer Support & Help Desk | Hello-02 Mental Health App",
        "description":
          "Submit your questions, technical issues, or feedback directly to the Hello-02 support team at support@hello02.app.",
        "breadcrumb": {
          "@id": "https://hello02.app/support#breadcrumbs",
        },
        "inLanguage": ["en-US", "bn-BD"],
      },
      {
        "@type": "Organization",
        "@id": "https://hello02.app/#organization",
        "name": "Hello-02",
        "url": "https://hello02.app",
        "logo": "https://hello02.app/favicon.png",
        "email": "support@hello02.app",
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://hello02.app/support#breadcrumbs",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://hello02.app",
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Support",
            "item": "https://hello02.app/support",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": "https://hello02.app/support#faq",
        "mainEntity": supportFaqs.map((f) => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>Help & Support | Hello-02 Mental Health App</title>
        <meta
          name="description"
          content="Need assistance with the Hello-02 app? Contact our support team directly at support@hello02.app. We are here to help."
        />
        <meta
          name="keywords"
          content="Hello-02 support, customer service, mental health app help, support@hello02.app, contact hello-02, মানসিক স্বাস্থ্য সহায়তা"
        />
        <link rel="canonical" href="https://hello02.app/support" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        {/* OpenGraph */}
        <meta property="og:title" content="Help & Support | Hello-02 Mental Health" />
        <meta property="og:site_name" content="Hello-02" />
        <meta property="og:description" content="Reach out to Hello-02 support team at support@hello02.app for any help or inquiries." />
        <meta property="og:url" content="https://hello02.app/support" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:image" content="https://hello02.app/favicon.png" />
        <meta property="og:image:width" content="512" />
        <meta property="og:image:height" content="512" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Help & Support | Hello-02 Mental Health" />
        <meta name="twitter:description" content="Reach out to Hello-02 support team at support@hello02.app for any help or inquiries." />
        <meta name="twitter:image" content="https://hello02.app/favicon.png" />

        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <Navbar />

      <main className="relative overflow-hidden">
        {/* Hero */}
        <section className="relative pt-32 pb-14 md:pt-40 md:pb-16">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10 animate-blob" />
          <div className="absolute top-10 -right-24 w-[420px] h-[420px] bg-indigo-400/10 rounded-full blur-3xl pointer-events-none -z-10 animate-blob-delayed" />
          <div className="absolute inset-0 bg-grid opacity-70 pointer-events-none -z-10" aria-hidden />

          <div className="container mx-auto px-4 sm:px-6 max-w-5xl text-center">
            <Reveal immediate variant="down">
              <span className="inline-flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Help & Support
              </span>
            </Reveal>
            <Reveal immediate variant="blur" delay={100}>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-foreground tracking-tight mt-5">
                How can we <span className="text-gradient animate-gradient-x">help you?</span>
              </h1>
            </Reveal>
            <Reveal immediate delay={200}>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto mt-4">
                Questions about the app, your account or an appointment? Send us a message and a real person from our team will reply by email.
              </p>
            </Reveal>

            {/* Quick contact cards */}
            <div className="grid sm:grid-cols-3 gap-3 sm:gap-4 mt-10 sm:mt-12 text-left">
              <Reveal immediate variant="zoom" delay={280}>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="group w-full h-full bg-card/90 backdrop-blur border border-border/70 rounded-2xl p-4 sm:p-5 shadow-[var(--card-shadow)] hover:border-primary/40 hover:shadow-[var(--card-shadow-hover)] transition-all text-left"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform"><Mail className="w-5 h-5" /></span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground group-hover:text-primary transition-colors">
                      {isCopied ? <><Check className="w-3.5 h-3.5 text-emerald-600" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                    </span>
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-3 sm:mt-4">Email us</p>
                  <p className="font-semibold text-foreground">{supportEmail}</p>
                </button>
              </Reveal>
              <Reveal immediate variant="zoom" delay={360}>
                <div className="h-full bg-card/90 backdrop-blur border border-border/70 rounded-2xl p-4 sm:p-5 shadow-[var(--card-shadow)]">
                  <span className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center"><Clock className="w-5 h-5" /></span>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-3 sm:mt-4">Response time</p>
                  <p className="font-semibold text-foreground">Within 12–24 hours</p>
                </div>
              </Reveal>
              <Reveal immediate variant="zoom" delay={440}>
                <div className="h-full bg-card/90 backdrop-blur border border-border/70 rounded-2xl p-4 sm:p-5 shadow-[var(--card-shadow)]">
                  <span className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center"><CalendarDays className="w-5 h-5" /></span>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-3 sm:mt-4">Support hours</p>
                  <p className="font-semibold text-foreground">Sat – Thu · 9 AM – 10 PM</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Form + side info */}
        <section className="pb-20">
          <div className="container mx-auto px-4 sm:px-6 max-w-5xl grid lg:grid-cols-5 gap-6">
            <Reveal variant="left" className="lg:col-span-3">
              <div className="bg-card rounded-3xl border border-border/70 shadow-[var(--card-shadow)] overflow-hidden">
                {isSubmitted ? (
                  <div className="p-8 md:p-12 text-center animate-scale-in">
                    <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-5">
                      <CheckCircle2 className="w-9 h-9 text-emerald-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground">Message sent</h2>
                    <p className="text-muted-foreground mt-2 leading-relaxed max-w-sm mx-auto">
                      Thanks, {name.trim().split(" ")[0] || "there"}. We'll reply to <span className="font-semibold text-foreground">{email.trim()}</span> within 12–24 hours.
                    </p>
                    <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-xl bg-secondary border border-border text-sm">
                      <span className="text-muted-foreground">Ticket</span>
                      <span className="font-mono font-semibold text-foreground">#{ticketId}</span>
                    </div>
                    <div>
                      <button onClick={handleResetForm} className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/15 transition-colors">
                        <Send className="w-4 h-4" /> Send another message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-5">
                    <div className="flex items-center gap-3 pb-5 border-b border-border/70">
                      <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><MessageSquare className="w-5 h-5" /></span>
                      <div>
                        <h2 className="text-lg font-bold text-foreground leading-tight">Send us a message</h2>
                        <p className="text-xs text-muted-foreground">Fields marked <span className="text-destructive">*</span> are required</p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <SupportField label="Your name" icon={User} required error={errors.name}>
                        <input
                          value={name}
                          onChange={(e) => { setName(e.target.value); if (errors.name) setErrors({ ...errors, name: undefined }); }}
                          autoComplete="name"
                          maxLength={100}
                          placeholder="Your name"
                          className={inputClass(!!errors.name)}
                        />
                      </SupportField>
                      <SupportField label="Email address" icon={Mail} required error={errors.email}>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: undefined }); }}
                          autoComplete="email"
                          maxLength={160}
                          placeholder="you@example.com"
                          className={inputClass(!!errors.email)}
                        />
                      </SupportField>
                    </div>

                    <SupportField label="What is it about?" icon={HelpCircle}>
                      <div className="flex flex-wrap gap-2">
                        {SUPPORT_TOPICS.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setSubject(t)}
                            className={`px-3.5 py-1.5 rounded-xl text-sm font-medium border transition-all ${
                              subject === t ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-background text-foreground border-border hover:border-primary/40"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </SupportField>

                    <SupportField label="Your message" icon={MessageSquare} required error={errors.message} counter={`${message.length} / 1000`}>
                      <textarea
                        value={message}
                        onChange={(e) => { setMessage(e.target.value.slice(0, 1000)); if (errors.message) setErrors({ ...errors, message: undefined }); }}
                        rows={6}
                        placeholder="Tell us what happened. For app issues, include your phone model and app version."
                        className={`${inputClass(!!errors.message)} resize-y leading-relaxed`}
                      />
                    </SupportField>

                    {submitError && (
                      <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive animate-scale-in">
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 rounded-xl font-semibold hover:opacity-90 transition-all active:scale-[0.99] shadow-sm disabled:opacity-60 shimmer-effect"
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      {isSubmitting ? "Sending..." : "Send message"}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>

            <div className="lg:col-span-2 space-y-6">
              <Reveal variant="right" delay={100}>
                <div className="bg-card rounded-3xl border border-border/70 shadow-[var(--card-shadow)] p-6">
                  <h3 className="font-bold text-foreground flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-600" /> Private & secure</h3>
                  <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                    {[
                      "Only the Hello-02 support team reads your message.",
                      "We never share your details with third parties.",
                      "Never send passwords or payment card details.",
                    ].map((t) => (
                      <li key={t} className="flex items-start gap-2.5"><Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />{t}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal variant="right" delay={200}>
                <div className="relative rounded-3xl p-6 text-primary-foreground overflow-hidden shadow-[var(--card-shadow-hover)]" style={{ background: "var(--hero-gradient)" }}>
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl animate-blob pointer-events-none" />
                  <Smartphone className="w-7 h-7 relative" />
                  <h3 className="relative font-bold text-lg mt-3">Faster help in the app</h3>
                  <p className="relative text-sm text-primary-foreground/80 mt-1 leading-relaxed">Logged-in users can chat with our support team directly from the Hello-02 app.</p>
                  <button onClick={openDownload} className="relative mt-5 inline-flex items-center gap-2 bg-primary-foreground text-primary px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-95 active:scale-95 transition-all">
                    <Download className="w-4 h-4" /> Get the app
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="pb-24">
          <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
            <Reveal className="text-center mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">FAQ</p>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 tracking-tight">Quick answers</h2>
            </Reveal>
            <Accordion type="single" collapsible className="space-y-3">
              {supportFaqs.map((f, i) => (
                <Reveal key={f.q} delay={i * 70}>
                  <AccordionItem value={`q${i}`} className="bg-card border border-border/70 rounded-2xl px-5 data-[state=open]:shadow-[var(--card-shadow)] data-[state=open]:border-primary/30 transition-colors">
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

export default Support;
