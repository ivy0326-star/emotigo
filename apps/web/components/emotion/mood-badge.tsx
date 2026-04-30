import type { CompanionMoodState } from "@emotion-friend/shared-types";
import { moodLabels } from "@emotion-friend/ui-tokens";

export function MoodBadge({ mood }: { mood: CompanionMoodState }) {
  return <span className={`mood-badge mood-badge-${mood}`}>{moodLabels[mood]}</span>;
}

