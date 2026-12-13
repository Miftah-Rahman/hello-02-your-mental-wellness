import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, X } from "lucide-react";
import { MindGenSettings, fetchMindGenSettings } from "@/lib/mindgen";

const DISMISS_KEY = "hello02-mindgen-banner-dismissed";

/**
 * Homepage banner, controlled from the admin dashboard (show/hide, text, deadline).
 * It appears only after the visitor scrolls a little, so it never covers the hero.
 */
const MindGenBanner = () => {
  const [settings, setSettings] = useState<MindGenSettings | null>(null);
  const [dismissed, setDismissed] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    try { setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1"); } catch { setDismissed(false); }
    const ctrl = new AbortController();
    fetchMindGenSettings(ctrl.signal).then(setSettings).catch(() => {});
    const onScroll = () => setScrolled(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { ctrl.abort(); window.removeEventListener("scroll", onScroll); };
  }, []);

  if (!settings || !settings.showBanner || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
  };

  return (
    <div
      className={`fixed z-40 inset-x-3 bottom-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm transition-all duration-500 ease-out ${
        scrolled ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-hidden={!scrolled}
    >
      <div className="relative bg-card/95 backdrop-blur-xl border border-primary/20 rounded-2xl shadow-[var(--card-shadow-hover)] p-3 sm:p-4 pr-10 sm:pr-11 flex items-center sm:items-start gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="hidden sm:block text-sm font-semibold text-foreground leading-snug">
            {settings.bannerText || `${settings.cohort} applications are open.`}
          </p>
          <p className="sm:hidden text-[13px] font-semibold text-foreground leading-snug">MindGen applications are open</p>
          <Link to="/mindgen" className="inline-flex items-center gap-1 text-[13px] sm:text-sm font-semibold text-primary mt-0.5 sm:mt-1.5 hover:gap-2 transition-all">
            Become a campus ambassador <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <button onClick={dismiss} aria-label="Dismiss" className="absolute top-1/2 -translate-y-1/2 sm:translate-y-0 sm:top-2.5 right-2 sm:right-2.5 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default MindGenBanner;
