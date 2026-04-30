"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { CompanionMoodState, ContextTag } from "@emotion-friend/shared-types";
import { createCheckIn } from "@/lib/api/client";
import { ensureVisitorId } from "@/features/visitor/visitor-store";
import type { CompanionUiState } from "@/features/companion-avatar/apple-companion";
import { contextLabels, homeHeroStageStates } from "@/lib/content/site-content";

const contexts: ContextTag[] = ["study", "work", "life", "other"];
const heroStageValueMap: Record<CompanionMoodState, number> = {
  proud: 1,
  warming: 2,
  calm: 3,
  low: 4,
  stuck: 5
};

const heroStageHintMap: Record<CompanionMoodState, string> = {
  stuck: "The doorway feels too heavy to touch directly yet.",
  low: "Energy is low, so the restart needs softness first.",
  calm: "You can start, as long as the first move stays light.",
  warming: "Motion has started. The job now is to keep it warm.",
  proud: "You returned. Notice what kind of entrance worked."
};

function inferHeroStageMoodFromLevel(frictionLevel: number): CompanionMoodState {
  if (frictionLevel >= 5) {
    return "stuck";
  }

  if (frictionLevel === 4) {
    return "low";
  }

  if (frictionLevel === 3) {
    return "calm";
  }

  if (frictionLevel === 2) {
    return "warming";
  }

  return "proud";
}

function inferHeroStageMood(
  stageMood: CompanionMoodState | undefined,
  frictionLevel: number
): CompanionMoodState {
  if (stageMood) {
    return stageMood;
  }

  return inferHeroStageMoodFromLevel(frictionLevel);
}

export function CheckInForm({
  variant = "default",
  onDraftChange,
  onCompanionStateChange,
  presetDraft,
  showContext = true,
  submitMode = "active"
}: {
  variant?: "default" | "hero";
  onDraftChange?: (draft: {
    message: string;
    frictionLevel: number;
    contextTag: ContextTag;
  }) => void;
  onCompanionStateChange?: (state: CompanionUiState) => void;
  presetDraft?: {
    message: string;
    frictionLevel: number;
    contextTag: ContextTag;
    stageMood?: CompanionMoodState;
  };
  showContext?: boolean;
  submitMode?: "active" | "disabled";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("");
  const [frictionLevel, setFrictionLevel] = useState(4);
  const [contextTag, setContextTag] = useState<ContextTag>("study");
  const [heroStageMood, setHeroStageMood] = useState<CompanionMoodState>("stuck");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function wait(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  useEffect(() => {
    const messageFromQuery = searchParams.get("message");
    const contextFromQuery = searchParams.get("context");
    const frictionFromQuery = searchParams.get("friction");

    if (messageFromQuery) {
      setMessage(messageFromQuery);
    }

    if (contextFromQuery && contexts.includes(contextFromQuery as ContextTag)) {
      setContextTag(contextFromQuery as ContextTag);
    }

    if (frictionFromQuery) {
      const parsed = Number(frictionFromQuery);
      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 5) {
        setFrictionLevel(parsed);
        setHeroStageMood(inferHeroStageMoodFromLevel(parsed));
      }
    }
  }, [searchParams]);

  useEffect(() => {
    if (!presetDraft) {
      return;
    }

    const nextStageMood = inferHeroStageMood(presetDraft.stageMood, presetDraft.frictionLevel);

    setMessage(presetDraft.message);
    setFrictionLevel(presetDraft.stageMood ? heroStageValueMap[nextStageMood] : presetDraft.frictionLevel);
    setContextTag(presetDraft.contextTag);
    setHeroStageMood(nextStageMood);
    setError(null);
  }, [presetDraft?.contextTag, presetDraft?.frictionLevel, presetDraft?.message, presetDraft?.stageMood]);

  const heroStageState =
    homeHeroStageStates.find((state) => state.mood === heroStageMood) ?? homeHeroStageStates[0];

  useEffect(() => {
    onDraftChange?.({ message, frictionLevel, contextTag });
  }, [contextTag, frictionLevel, message, onDraftChange]);

  useEffect(() => {
    if (submitting) {
      onCompanionStateChange?.("waiting");
      return;
    }

    if (!message.trim()) {
      onCompanionStateChange?.("onboarding");
      return;
    }

    if (message.trim().length < 28) {
      onCompanionStateChange?.("listening");
      return;
    }

    onCompanionStateChange?.("understanding");
  }, [message, onCompanionStateChange, submitting]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitMode === "disabled") {
      return;
    }

    if (!message.trim()) {
      setError("Write one honest line about where you feel stuck right now.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const anonymousId = ensureVisitorId();
      const [response] = await Promise.all([
        createCheckIn({
          anonymousId,
          message: message.trim(),
          frictionLevel,
          contextTag,
          stageMood: heroStageMood
        }),
        wait(3000)
      ]);

      router.push(`/experience/${response.sessionId}`);
    } catch {
      setError("The connection missed this time. Try once more.");
      setSubmitting(false);
      onCompanionStateChange?.("encouraging");
    }
  }

  return (
    <form
      className={variant === "hero" ? "checkin-form checkin-form-hero" : "checkin-form"}
      onSubmit={handleSubmit}
    >
      <label className="field">
        <span>Your honest line</span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="I know what I need to do, but the thought of starting still makes me want to back away."
          rows={variant === "hero" ? 5 : 4}
        />
      </label>

      {variant === "hero" ? (
        <div className="field stage-field">
          <span>Your stage</span>
          <p className="stage-field-note">
            <strong>{heroStageState.resistanceTitle}</strong>
            <span>{` ${heroStageMood.toUpperCase()} · ${heroStageHintMap[heroStageMood]}`}</span>
          </p>
          <div className="hero-stage-picker">
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={frictionLevel}
              onChange={(event) => {
                const nextLevel = Number(event.target.value);
                setFrictionLevel(nextLevel);
                setHeroStageMood(inferHeroStageMoodFromLevel(nextLevel));
              }}
              aria-label="Choose your stage"
            />
            <div className="hero-stage-scale" aria-hidden="true">
              {[
                { value: 1, label: "Proud" },
                { value: 2, label: "Warming" },
                { value: 3, label: "Calm" },
                { value: 4, label: "Low" },
                { value: 5, label: "Stuck" }
              ].map((item) => {
                const isActive = frictionLevel === item.value;
                return (
                  <span
                    key={item.value}
                    className={isActive ? "hero-stage-scale-item hero-stage-scale-item-active" : "hero-stage-scale-item"}
                  >
                    <strong>{item.value}</strong>
                    <small>{item.label}</small>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <label className="field">
          <span>Friction level: {frictionLevel}</span>
          <input
            type="range"
            min="1"
            max="5"
            value={frictionLevel}
            onChange={(event) => setFrictionLevel(Number(event.target.value))}
          />
        </label>
      )}

      {showContext ? (
        <div className="field">
          <span>Context</span>
          <div className="context-row">
            {contexts.map((context) => (
              <button
                type="button"
                key={context}
                className={contextTag === context ? "pill active-pill" : "pill"}
                onClick={() => setContextTag(context)}
              >
                {contextLabels[context]}
              </button>
            ))}
          </div>
        </div>
      ) : variant === "hero" ? null : (
        <p className="muted hero-context-note">Context: {contextLabels[contextTag]}</p>
      )}

      {error ? <p className="error-text">{error}</p> : null}
      {searchParams.get("message") ? (
        <p className="muted preset-note">A guide scene is loaded. Rewrite it until it sounds like you.</p>
      ) : null}

      {submitMode === "disabled" ? (
        <p className="muted form-status-note">
          This homepage entry is temporarily in preview mode while the full Experience page is being refined.
        </p>
      ) : null}

      <button type="submit" className="primary-button" disabled={submitting || submitMode === "disabled"}>
          {submitMode === "disabled"
            ? "Experience is being refined"
            : submitting
              ? "An apple is understanding you..."
              : variant === "hero"
                ? "Start with this line"
            : "Start this check-in"}
      </button>
    </form>
  );
}
