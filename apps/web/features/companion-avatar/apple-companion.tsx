import type { CompanionMoodState } from "@emotion-friend/shared-types";

export type CompanionUiState =
  | "onboarding"
  | "listening"
  | "understanding"
  | "waiting"
  | "encouraging"
  | "progressing"
  | "celebration"
  | "resting";

export function AppleCompanion({
  mood = "calm",
  label,
  companionState
}: {
  mood?: CompanionMoodState;
  label?: string;
  companionState?: CompanionUiState;
}) {
  const stateClass = companionState ? ` companion-${companionState}` : "";

  return (
    <div className={`apple-stage mood-${mood}${stateClass}`}>
      <div className="apple-aura" />
      <div className="apple-spark apple-spark-left" />
      <div className="apple-spark apple-spark-right" />
      <div className="apple-body">
        <div className="apple-leaf" />
        <div className="apple-shine" />
        <div className="apple-face">
          <span className="apple-eye" />
          <span className="apple-eye" />
          <span className="apple-mouth" />
        </div>
      </div>
      {label ? <p className="apple-label">{label}</p> : null}
    </div>
  );
}
