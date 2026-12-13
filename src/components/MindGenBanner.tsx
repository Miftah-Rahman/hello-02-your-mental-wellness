import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, X } from "lucide-react";
import { MindGenSettings, fetchMindGenSettings } from "@/lib/mindgen";

const DISMISS_KEY = "hello02-mindgen-banner-dismissed";

/** Homepage banner. Controlled from the admin dashboard (show/hide, text, deadline). */
const MindGenBanner = () => {
  const [settings, setSettings] = useState<MindGenSettings | null>(null);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try { setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1"); } catch { setDismissed(false); }
    const ctrl = new AbortController();
    fetchMindGenSettings(ctrl.signal).then(setSettings).catch(() => {});
    return () => ctrl.abort();
  }, []);

  if (!settings || !settings.showBanner || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
  };

  return (
    <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-md z-40 animate-fade-up">
      <div className="relative bg-card border border-primary/20 rounded-2xl shadow-[var(--card-shadow-hover)] p-4 pr-10 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground leading-snug">{settings.bannerText || `${settings.cohort} applications are open.`}</p>
          <Link to="/mindgen" className="inline-flex items-center gap-1 text-sm font-semibold text-primary mt-1.5 hover:gap-2 transition-all">
            Become a campus ambassador <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <button onClick={dismiss} aria-label="Dismiss" className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default MindGenBanner;
