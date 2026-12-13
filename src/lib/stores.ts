export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.teambbs.hello02";
export const APP_STORE_URL = "https://apps.apple.com/us/app/hello-02-mental-health-app/id6805609446";

export type Platform = "android" | "ios" | "desktop";

export function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/android/i.test(ua)) return "android";
  // iPadOS 13+ reports itself as Mac; touch points give it away
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "desktop";
}
