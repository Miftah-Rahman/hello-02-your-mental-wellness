// MindGen campus ambassador programme: talks to the Hello-02 backend.
export const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || "https://api.hello02.app/api/v1";

// Universities use either years (1st–5th) or semesters (1st–8th)
export const STUDY_YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year"] as const;
export const STUDY_SEMESTERS = [
  "1st semester", "2nd semester", "3rd semester", "4th semester",
  "5th semester", "6th semester", "7th semester", "8th semester",
] as const;
export const HEARD_FROM = [
  "University Facebook group",
  "Student club",
  "LinkedIn",
  "Hello-02 app",
  "Hello-02 website",
  "Hello-02 Facebook page",
  "Friend",
  "Other",
] as const;

export const ELIGIBILITY = [
  { key: "ageAndUndergrad", label: "I am 18 or older and an undergraduate at a UGC-approved university" },
  { key: "weeklyHours", label: "I can give 4 to 6 hours a week from February to July 2027" },
  { key: "mandatorySessions", label: "I can attend the mandatory online sessions (PFA training, weekly check-ins, monthly debrief)" },
  { key: "languages", label: "I am comfortable speaking Bangla and English" },
  { key: "codeOfConduct", label: "If selected, I will sign the code of conduct and referral protocol" },
] as const;

export type EligibilityKey = (typeof ELIGIBILITY)[number]["key"];

export interface MindGenSettings {
  cohort: string;
  isOpen: boolean;
  deadline: string;
  showBanner: boolean;
  bannerText: string;
}

export interface ApplicationPayload {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  university: string;
  department: string;
  yearOfStudy: string;
  eligibility: Record<EligibilityKey, boolean>;
  motivation: string;
  experience: string;
  videoUrl: string;
  usesApp: boolean | null;
  heardFrom: string;
  heardFromOther: string;
  consent: boolean;
  website: string; // honeypot, must stay empty
}

export async function fetchMindGenSettings(signal?: AbortSignal): Promise<MindGenSettings> {
  const res = await fetch(`${API_BASE}/mindgen/settings`, { signal });
  if (!res.ok) throw new Error("settings");
  const json = await res.json();
  return json.data as MindGenSettings;
}

export class SubmitError extends Error {
  fieldErrors: Record<string, string>;
  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
  }
}

export async function submitMindGenApplication(payload: ApplicationPayload) {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/mindgen/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, usesApp: payload.usesApp === true }),
    });
  } catch {
    throw new SubmitError("We couldn't reach the server. Check your internet connection and try again.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fieldErrors: Record<string, string> = {};
    (json.errors || []).forEach((e: { field: string; message: string }) => {
      if (!fieldErrors[e.field]) fieldErrors[e.field] = e.message;
    });
    throw new SubmitError(json.message || "Something went wrong. Please try again.", fieldErrors);
  }
  return json;
}

export const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export const normalizePhone = (raw: string) => {
  const d = raw.replace(/[^\d]/g, "");
  if (/^8801[3-9]\d{8}$/.test(d)) return d.slice(2);
  if (/^01[3-9]\d{8}$/.test(d)) return d;
  return null;
};

export const formatDeadline = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })
    : "15 January 2027";
