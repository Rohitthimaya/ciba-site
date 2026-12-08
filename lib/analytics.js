/** Shared analytics helpers for the public site (client-safe constants). */

export const ANALYTICS_EVENT_TYPES = [
  "pageview",
  "heartbeat",
  "game_start",
  "game_choice",
  "game_bust",
  "game_complete",
  "game_restart",
  "cta_click",
];

export function isAnalyticsEventType(value) {
  return ANALYTICS_EVENT_TYPES.includes(value);
}
