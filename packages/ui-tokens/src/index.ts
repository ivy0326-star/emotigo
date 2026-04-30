import type { CompanionMoodState } from "@emotion-friend/shared-types";

export const moodColorMap: Record<CompanionMoodState, { background: string; accent: string; text: string }> = {
  calm: { background: "#fff7f2", accent: "#d86b54", text: "#4a2b27" },
  low: { background: "#f9f2f0", accent: "#c98e87", text: "#5f4a46" },
  stuck: { background: "#edf3f5", accent: "#7b97a2", text: "#30434a" },
  warming: { background: "#fff4e7", accent: "#e58d49", text: "#5c3925" },
  proud: { background: "#fff6ef", accent: "#b94433", text: "#4b231c" }
};

export const moodLabels: Record<CompanionMoodState, string> = {
  calm: "Calm",
  low: "Low",
  stuck: "Stuck",
  warming: "Warming",
  proud: "Proud"
};

