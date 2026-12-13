import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, AlertCircle, User, GraduationCap,
  ShieldCheck, PenLine, Send, Lock, Mail, CalendarCheck, MessageSquareText,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ApplicationPayload, ELIGIBILITY, HEARD_FROM, STUDY_YEARS, STUDY_SEMESTERS, SubmitError,
  countWords, normalizePhone, submitMindGenApplication, formatDeadline,
} from "@/lib/mindgen";

const DRAFT_KEY = "hello02-mindgen-draft-v1";

const EMPTY: ApplicationPayload = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  university: "",
  department: "",
  yearOfStudy: "",
  eligibility: { ageAndUndergrad: false, weeklyHours: false, mandatorySessions: false, languages: false, codeOfConduct: false },
  motivation: "",
  experience: "",
  videoUrl: "",
  usesApp: null,
  heardFrom: "",
  heardFromOther: "",
  consent: false,
  website: "",
};

const STEPS = [
  { title: "About you", icon: User },
  { title: "Your studies", icon: GraduationCap },
  { title: "Eligibility", icon: ShieldCheck },
  { title: "Your answers", icon: PenLine },
  { title: "Last bit", icon: Send },
] as const;

// Which step each field lives on (used to jump to server-side errors)
const FIELD_STEP: Record<string, number> = {
  fullName: 0, email: 0, phone: 0, city: 0,
  university: 1, department: 1, yearOfStudy: 1,
  eligibility: 2,
  motivation: 3, experience: 3, videoUrl: 3,
  usesApp: 4, heardFrom: 4, heardFromOther: 4, consent: 4,
};

type Errors = Record<string, string>;

function validateStep(step: number, d: ApplicationPayload): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (d.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "Please enter a valid email.";
    if (!normalizePhone(d.phone)) e.phone = "Enter a Bangladeshi mobile number, e.g. 01712345678.";
  }
  if (step === 1) {
    if (d.university.trim().length < 2) e.university = "Please enter your university.";
    if (d.department.trim().length < 2) e.department = "Please enter your department.";
    if (!d.yearOfStudy) e.yearOfStudy = "Please choose your current year or semester.";
  }
  if (step === 2) {
    if (!Object.values(d.eligibility).every(Boolean)) e.eligibility = "All five statements need to be true for you to apply.";
  }
  if (step === 3) {
    const w = countWords(d.motivation);
    if (w < 40) e.motivation = `Please write at least 40 words (you have ${w}). About 150 is ideal.`;
    else if (w > 300 || d.motivation.length > 2000) e.motivation = "Please keep it under 300 words.";
    if (d.videoUrl.trim()) {
      try {
        const u = new URL(d.videoUrl.trim());
        const ok = u.protocol === "https:" && ["drive.google.com", "youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(u.hostname);
        if (!ok) e.videoUrl = "Use a Google Drive or YouTube link that starts with https://";
      } catch {
        e.videoUrl = "That doesn't look like a link. Paste the full https:// address.";
      }
    }
  }
  if (step === 4) {
    if (d.usesApp === null) e.usesApp = "Please choose one.";
    if (!d.heardFrom) e.heardFrom = "Please choose one.";
    if (!d.consent) e.consent = "You need to agree before submitting.";
  }
  return e;
}

const ApplicationForm = ({ cohort, deadline }: { cohort: string; deadline?: string }) => {
  const [data, setData] = useState<ApplicationPayload>(EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [done, setDone] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // Restore draft (client only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        setData({ ...EMPTY, ...saved.data, eligibility: { ...EMPTY.eligibility, ...(saved.data?.eligibility || {}) }, consent: false, website: "" });
        if (typeof saved.step === "number") setStep(Math.min(Math.max(saved.step, 0), STEPS.length - 1));
      }
    } catch { /* ignore */ }
    setDraftLoaded(true);
  }, []);

  // Save draft
  useEffect(() => {
    if (!draftLoaded || done) return;
    const t = setTimeout(() => {
      try {
        const { consent, website, ...rest } = data;
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ data: rest, step }));
      } catch { /* storage full or blocked */ }
    }, 400);
    return () => clearTimeout(t);
  }, [data, step, draftLoaded, done]);

  const set = <K extends keyof ApplicationPayload>(k: K, v: ApplicationPayload[K]) => {
    setData(prev => ({ ...prev, [k]: v }));
    if (errors[k as string]) setErrors(prev => { const n = { ...prev }; delete n[k as string]; return n; });
  };

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const next = () => {
    const e = validateStep(step, data);
    setErrors(e);
    if (Object.keys(e).length) return;
    setStep(s => s + 1);
    scrollTop();
  };

  const back = () => {
    setErrors({});
    setStep(s => s - 1);
    scrollTop();
  };

  const submit = async () => {
    const e = validateStep(4, data);
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      await submitMindGenApplication({ ...data, phone: normalizePhone(data.phone) || data.phone });
      setDone(true);
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      scrollTop();
    } catch (err) {
      const se = err as SubmitError;
      setSubmitError(se.message);
      const fe: Errors = {};
      Object.entries(se.fieldErrors || {}).forEach(([k, v]) => { fe[k.startsWith("eligibility") ? "eligibility" : k] = v; });
      if (Object.keys(fe).length) {
        setErrors(fe);
        const firstStep = Math.min(...Object.keys(fe).map(k => FIELD_STEP[k] ?? 4));
        if (firstStep < 4) { setStep(firstStep); scrollTop(); }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const words = useMemo(() => countWords(data.motivation), [data.motivation]);

  if (done) {
    return (
      <div ref={topRef} className="bg-card rounded-3xl border border-border/70 shadow-[var(--card-shadow)] p-8 md:p-12 text-center animate-fade-up scroll-mt-28">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
          <CheckCircle2 className="w-9 h-9 text-emerald-600" />
        </div>
        <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">Thanks for applying!</h3>
        <p className="text-muted-foreground max-w-lg mx-auto leading-relaxed">
          We've received your application for <span className="font-semibold text-foreground">{cohort}</span>. Applications close on {formatDeadline(deadline)}.
          Shortlisted applicants will be contacted for a short interview between 20 and 26 January.
        </p>
        <p className="text-sm text-muted-foreground mt-3">A confirmation has been sent to <span className="font-medium text-foreground">{data.email}</span>.</p>
        <div className="mt-10 max-w-lg mx-auto text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">What happens next</p>
          <ol className="space-y-4">
            {[
              { icon: Mail, title: "Check your inbox", text: "We've emailed you a confirmation." },
              { icon: MessageSquareText, title: "Shortlisting", text: "Our team reviews every application after the deadline." },
              { icon: CalendarCheck, title: "Short interview", text: "Shortlisted applicants are contacted between 20 and 26 January." },
            ].map((s, i) => (
              <li key={s.title} className="flex items-start gap-3 animate-fade-up" style={{ animationDelay: `${200 + i * 120}ms`, opacity: 0 }}>
                <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><s.icon className="w-4 h-4" /></span>
                <span>
                  <span className="block text-sm font-semibold text-foreground">{s.title}</span>
                  <span className="block text-sm text-muted-foreground">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  const StepIcon = STEPS[step].icon;

  return (
    <div ref={topRef} className="bg-card rounded-3xl border border-border/70 shadow-[var(--card-shadow)] overflow-hidden scroll-mt-28">
      {/* Progress */}
      <div className="px-6 md:px-10 pt-7 pb-6 border-b border-border/70 bg-gradient-to-b from-secondary/60 to-transparent">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <StepIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Step {step + 1} of {STEPS.length}</p>
              <h3 className="text-lg font-bold text-foreground leading-tight">{STEPS[step].title}</h3>
            </div>
          </div>
          <p className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="w-3.5 h-3.5" /> Draft saved on this device</p>
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {STEPS.map((s, i) => (
            <div key={s.title} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-primary" : "bg-border"}`} />
          ))}
        </div>
      </div>

      <form
        className="px-6 md:px-10 py-8 space-y-6"
        noValidate
        onSubmit={e => { e.preventDefault(); if (step < STEPS.length - 1) next(); else submit(); }}
      >
        {/* Honeypot: hidden from people, bots fill it */}
        <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
          <label>Website<input tabIndex={-1} autoComplete="off" value={data.website} onChange={e => set("website", e.target.value)} /></label>
        </div>

        {step === 0 && (
          <div className="grid sm:grid-cols-2 gap-5 animate-fade-up">
            <Field label="Full name" required error={errors.fullName} className="sm:col-span-2">
              <Input value={data.fullName} onChange={e => set("fullName", e.target.value)} autoComplete="name" maxLength={120} placeholder="As on your student ID" />
            </Field>
            <Field label="Email" required error={errors.email}>
              <Input type="email" value={data.email} onChange={e => set("email", e.target.value)} autoComplete="email" maxLength={160} placeholder="you@example.com" />
            </Field>
            <Field label="Phone / WhatsApp number" required error={errors.phone}>
              <Input type="tel" inputMode="tel" value={data.phone} onChange={e => set("phone", e.target.value)} autoComplete="tel" maxLength={20} placeholder="01XXXXXXXXX" />
            </Field>
            <Field label="City / district" hint="Optional. Helps us group ambassadors by area." className="sm:col-span-2">
              <Input value={data.city} onChange={e => set("city", e.target.value)} maxLength={80} placeholder="e.g. Dhaka, Chattogram, Rajshahi" />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="grid sm:grid-cols-2 gap-5 animate-fade-up">
            <Field label="University name" required error={errors.university} className="sm:col-span-2">
              <Input value={data.university} onChange={e => set("university", e.target.value)} maxLength={160} placeholder="e.g. University of Dhaka" />
            </Field>
            <Field label="Department" required error={errors.department} className="sm:col-span-2">
              <Input value={data.department} onChange={e => set("department", e.target.value)} maxLength={120} placeholder="e.g. Psychology" />
            </Field>
            <Field label="Current year or semester" required error={errors.yearOfStudy} className="sm:col-span-2"
              hint="Pick the system your university uses. Final-year students can apply if they will still be studying until July 2027.">
              <StudyLevelPicker value={data.yearOfStudy} onChange={v => set("yearOfStudy", v)} />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 animate-fade-up">
            <p className="text-sm text-muted-foreground">Please confirm all of these. <span className="text-destructive">*</span></p>
            {ELIGIBILITY.map(item => {
              const checked = data.eligibility[item.key];
              return (
                <button
                  type="button"
                  key={item.key}
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => set("eligibility", { ...data.eligibility, [item.key]: !checked })}
                  className={`w-full flex items-start gap-3 text-left p-4 rounded-2xl border transition-all ${
                    checked ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/30 bg-background"
                  }`}
                >
                  <span className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                    checked ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/40"
                  }`}>
                    {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                  </span>
                  <span className="text-sm text-foreground leading-relaxed">{item.label}</span>
                </button>
              );
            })}
            {errors.eligibility && <ErrorText>{errors.eligibility}</ErrorText>}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-fade-up">
            <Field label="Why does student mental health matter to you?" required error={errors.motivation}
              hint="About 150 words. Bangla or English, both are fine. You don't need to share your personal mental health history.">
              <Textarea value={data.motivation} onChange={e => set("motivation", e.target.value)} rows={8} maxLength={2000} className="resize-y leading-relaxed" />
              <div className="flex justify-end mt-1.5">
                <span className={`text-xs font-medium ${words >= 40 && words <= 300 ? "text-emerald-600" : "text-muted-foreground"}`}>{words} / ~150 words</span>
              </div>
            </Field>
            <Field label="Previous volunteering or club experience" hint="Optional. A few lines is enough." error={errors.experience}>
              <Textarea value={data.experience} onChange={e => set("experience", e.target.value)} rows={3} maxLength={1000} className="resize-y" />
            </Field>
            <Field label="60-second video introducing yourself" error={errors.videoUrl}
              hint={'Optional. A Google Drive or YouTube link, set to "anyone with the link can view".'}>
              <Input type="url" inputMode="url" value={data.videoUrl} onChange={e => set("videoUrl", e.target.value)} maxLength={500} placeholder="https://drive.google.com/..." />
            </Field>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-fade-up">
            <Field label="Do you use the Hello-02 app?" required error={errors.usesApp}>
              <PillGroup options={[{ value: "yes", label: "Yes" }, { value: "no", label: "Not yet" }]}
                value={data.usesApp === null ? "" : data.usesApp ? "yes" : "no"} onChange={v => set("usesApp", v === "yes")} />
            </Field>
            <Field label="How did you hear about MindGen?" required error={errors.heardFrom}>
              <PillGroup options={HEARD_FROM.map(h => ({ value: h, label: h }))} value={data.heardFrom} onChange={v => set("heardFrom", v)} />
              {data.heardFrom === "Other" && (
                <Input className="mt-3" value={data.heardFromOther} onChange={e => set("heardFromOther", e.target.value)} maxLength={120} placeholder="Tell us where" />
              )}
            </Field>

            <div className={`rounded-2xl border p-5 transition-colors ${errors.consent ? "border-destructive/50 bg-destructive/5" : "border-border bg-secondary/40"}`}>
              <button type="button" role="checkbox" aria-checked={data.consent} onClick={() => set("consent", !data.consent)} className="flex items-start gap-3 text-left w-full">
                <span className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                  data.consent ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/40 bg-background"
                }`}>
                  {data.consent && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </span>
                <span className="text-sm text-foreground leading-relaxed">
                  I agree that Hello-02 may use this information only to assess my application. <span className="text-destructive">*</span>
                </span>
              </button>
              <p className="text-xs text-muted-foreground mt-3 pl-8 leading-relaxed">
                Only the Hello-02 programme team can see your answers. We don't share them with your university or anyone else.
                You can ask us to delete your application at any time by writing to <a href="mailto:support@hello02.app" className="underline">support@hello02.app</a>.
              </p>
              {errors.consent && <div className="pl-8"><ErrorText>{errors.consent}</ErrorText></div>}
            </div>
          </div>
        )}

        {submitError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {submitError}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/70">
          {step > 0 ? (
            <button type="button" onClick={back} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : <span className="text-xs text-muted-foreground"><span className="text-destructive">*</span> Required</span>}

          {step < STEPS.length - 1 ? (
            <button type="submit" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl text-sm font-semibold hover:opacity-90 transition-all active:scale-[0.98] shadow-sm">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl text-sm font-semibold hover:opacity-90 transition-all active:scale-[0.98] shadow-sm disabled:opacity-60">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? "Submitting..." : "Submit application"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

// ---------------------------------------------------------------------------
const Field = ({ label, required, hint, error, className = "", children }: {
  label: string; required?: boolean; hint?: string; error?: string; className?: string; children: React.ReactNode;
}) => (
  <div className={className}>
    <label className="block text-sm font-semibold text-foreground mb-1.5">
      {label} {required && <span className="text-destructive">*</span>}
    </label>
    {hint && <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{hint}</p>}
    <div className={error ? "[&_input]:border-destructive/60 [&_textarea]:border-destructive/60 [&_select]:border-destructive/60" : ""}>{children}</div>
    {error && <ErrorText>{error}</ErrorText>}
  </div>
);

const ErrorText = ({ children }: { children: React.ReactNode }) => (
  <p className="flex items-center gap-1.5 text-xs font-medium text-destructive mt-1.5" role="alert">
    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {children}
  </p>
);

const StudyLevelPicker = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const [mode, setMode] = useState<"year" | "semester">(value.includes("semester") ? "semester" : "year");
  useEffect(() => { if (value) setMode(value.includes("semester") ? "semester" : "year"); }, [value]);
  const options = (mode === "year" ? STUDY_YEARS : STUDY_SEMESTERS).map(v => ({ value: v, label: v }));
  return (
    <div className="space-y-3">
      <div className="inline-flex p-1 rounded-xl bg-muted border border-border" role="tablist">
        {(["year", "semester"] as const).map(m => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => { setMode(m); if (value && !value.includes(m)) onChange(""); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            {m === "year" ? "Year system" : "Semester system"}
          </button>
        ))}
      </div>
      <div key={mode} className="animate-scale-in">
        <PillGroup options={options} value={value} onChange={onChange} />
      </div>
    </div>
  );
};

const PillGroup = ({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) => (
  <div className="flex flex-wrap gap-2" role="radiogroup">
    {options.map(o => {
      const active = value === o.value;
      return (
        <button
          type="button"
          role="radio"
          aria-checked={active}
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
            active ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-background text-foreground border-border hover:border-primary/40"
          }`}
        >
          {o.label}
        </button>
      );
    })}
  </div>
);


export default ApplicationForm;
