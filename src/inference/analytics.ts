import { track } from "@vercel/analytics";

/**
 * The handful of actions that say whether a recruiter engaged. Names are kept
 * in one union so a typo cannot quietly create a new event in the dashboard.
 * Chat opens are already tracked as `portfolio_chat_opened` in ChatContext.
 */
export type PortfolioEvent =
  | "resume_download"
  | "lets_talk"
  | "raw_mode"
  | "case_study_view"
  | "tracking_toggle"
  | "email_copy";

export function trackEvent(
  name: PortfolioEvent,
  props?: Record<string, string | number | boolean>,
) {
  // Analytics only exists in production builds (App.tsx mounts it there);
  // track() is a safe no-op elsewhere, but skip the call in dev to keep the
  // console clean.
  if (!import.meta.env.PROD) return;
  try {
    track(name, props);
  } catch {
    /* never let analytics break a click */
  }
}
