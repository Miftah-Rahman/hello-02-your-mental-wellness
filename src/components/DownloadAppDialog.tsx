import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ShieldCheck, Star, Smartphone, ArrowUpRight } from "lucide-react";
import logo from "@/assets/logo.png";
import { APP_STORE_URL, PLAY_STORE_URL, detectPlatform } from "@/lib/stores";

export const PlayStoreIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199l2.302 2.302a1 1 0 0 1 0 1.38l-2.302 2.302L15.396 13l2.302-2.492zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
  </svg>
);

export const AppleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
  </svg>
);

// ---------------------------------------------------------------------------
// One "Download app" action for the whole site:
//  - Android phone  -> Google Play
//  - iPhone / iPad  -> App Store
//  - Computer       -> a dialog with both stores
// ---------------------------------------------------------------------------
const DownloadAppContext = createContext<{ openDownload: () => void }>({ openDownload: () => {} });

export const useDownloadApp = () => useContext(DownloadAppContext);

export const DownloadAppProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);

  const openDownload = useCallback(() => {
    const platform = detectPlatform();
    if (platform === "android") window.location.href = PLAY_STORE_URL;
    else if (platform === "ios") window.location.href = APP_STORE_URL;
    else setOpen(true);
  }, []);

  const value = useMemo(() => ({ openDownload }), [openDownload]);

  return (
    <DownloadAppContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-3xl border-border/70 gap-0">
          <div className="relative px-7 pt-9 pb-7 text-center text-primary-foreground overflow-hidden" style={{ background: "var(--hero-gradient)" }}>
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-2xl animate-blob pointer-events-none" />
            <div className="absolute -bottom-20 -left-10 w-48 h-48 bg-white/10 rounded-full blur-2xl animate-blob-delayed pointer-events-none" />
            <img src={logo} alt="" className="relative w-16 h-16 rounded-2xl mx-auto shadow-2xl border-2 border-white/25 animate-float" />
            <DialogTitle className="relative text-2xl font-bold mt-4 tracking-tight">Get Hello-02</DialogTitle>
            <DialogDescription className="relative text-primary-foreground/80 text-sm mt-1.5">
              Your mental wellness companion. Free on Android and iPhone.
            </DialogDescription>
          </div>

          <div className="p-6 space-y-3">
            <StoreLink href={PLAY_STORE_URL} icon={<PlayStoreIcon className="w-6 h-6" />} small="GET IT ON" big="Google Play" delay={0} />
            <StoreLink href={APP_STORE_URL} icon={<AppleIcon className="w-6 h-6" />} small="DOWNLOAD ON THE" big="App Store" delay={70} />

            <div className="flex items-center justify-center gap-5 pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% confidential</span>
              <span className="inline-flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-500 fill-amber-500" /> Free to download</span>
            </div>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground pt-1">
              <Smartphone className="w-3.5 h-3.5" /> On your phone? Open hello02.app and tap Download.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </DownloadAppContext.Provider>
  );
};

const StoreLink = ({ href, icon, small, big, delay }: { href: string; icon: ReactNode; small: string; big: string; delay: number }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    style={{ animationDelay: `${delay}ms` }}
    className="animate-scale-in group flex items-center gap-4 w-full rounded-2xl border border-border bg-card px-5 py-4 hover:border-primary/50 hover:shadow-[var(--card-shadow-hover)] hover:-translate-y-0.5 transition-all"
  >
    <span className="w-11 h-11 rounded-xl bg-foreground text-background flex items-center justify-center shrink-0">{icon}</span>
    <span className="flex-1 text-left">
      <span className="block text-[10px] font-semibold tracking-widest text-muted-foreground">{small}</span>
      <span className="block text-lg font-bold text-foreground leading-tight">{big}</span>
    </span>
    <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
  </a>
);
