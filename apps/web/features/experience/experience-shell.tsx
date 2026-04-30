"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import type { CompanionMoodState } from "@emotion-friend/shared-types";
import type { AssessmentResult, SessionDetail } from "@emotion-friend/shared-types";
import { CheckInForm } from "@/features/check-in/check-in-form";
import type { CompanionUiState } from "@/features/companion-avatar/apple-companion";
import { ensureVisitorId } from "@/features/visitor/visitor-store";
import { getSession, respondToSession } from "@/lib/api/client";
import {
  MissingSessionPanel,
  SessionContentPanels,
  SessionHero,
  useSessionDetail
} from "@/features/companion-session/session-view";
import {
  homeHeroEntryPresets,
} from "@/lib/content/site-content";

export function ExperienceShell({ sessionId }: { sessionId?: string }) {
  if (sessionId) {
    return <ExperienceResultMode sessionId={sessionId} />;
  }

  return <ExperienceEntryMode />;
}

function getTrailingStuckCount(detail: SessionDetail): number {
  let count = 0;

  for (let index = detail.steps.length - 1; index >= 0; index -= 1) {
    if (detail.steps[index]?.assistantState !== "stuck") {
      break;
    }
    count += 1;
  }

  return count;
}

function ExperienceEntryMode() {
  const [selectedPresetId, setSelectedPresetId] = useState(homeHeroEntryPresets[0]?.id ?? "");
  const [companionState, setCompanionState] = useState<CompanionUiState>("onboarding");
  const [selectedStageMood, setSelectedStageMood] = useState<CompanionMoodState>(
    homeHeroEntryPresets[0]?.stageMood ?? "calm"
  );

  const selectedPreset =
    homeHeroEntryPresets.find((preset) => preset.id === selectedPresetId) ??
    homeHeroEntryPresets[0];

  const presetDraft = useMemo(
    () => ({
      message: selectedPreset.message,
      frictionLevel: selectedPreset.frictionLevel,
      contextTag: selectedPreset.contextTag,
      stageMood: selectedStageMood
    }),
    [selectedPreset.contextTag, selectedPreset.frictionLevel, selectedPreset.message, selectedStageMood]
  );

  return (
    <section className="session-layout">
      <div className="panel soft-panel experience-entry-hero">
        <div className="experience-entry-header">
          <span className="eyebrow">Start here</span>
          <h1>Choose a scene, fill in one line, choose your stage.</h1>
        </div>

        <div className="experience-entry-card">
          <div className="hero-form-head">
            <p className="hero-form-meta">Your scene</p>
          </div>

          <div className="hero-form-presets" role="tablist" aria-label="Starting scenes">
            {homeHeroEntryPresets.map((preset) => {
              const isActive = preset.id === selectedPreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={isActive ? "hero-preset-button hero-preset-button-active" : "hero-preset-button"}
                  onClick={() => {
                    setSelectedPresetId(preset.id);
                    setSelectedStageMood(preset.stageMood);
                  }}
                >
                  <strong>{preset.label}</strong>
                  <span>{preset.description}</span>
                </button>
              );
            })}
          </div>

          <Suspense fallback={<p className="muted">Preparing the experience check-in...</p>}>
            <CheckInForm
              variant="hero"
              onCompanionStateChange={setCompanionState}
              presetDraft={presetDraft}
              showContext={false}
            />
          </Suspense>
        </div>
      </div>

      <SessionContentPanels detail={null} />
    </section>
  );
}

function ExperienceResultMode({ sessionId }: { sessionId: string }) {
  const { detail, latestAssessment, loading, missingSession } = useSessionDetail(sessionId);
  const [submitting, setSubmitting] = useState(false);
  const [localDetail, setLocalDetail] = useState<SessionDetail | null>(null);
  const [localAssessment, setLocalAssessment] = useState<AssessmentResult | null>(null);

  useEffect(() => {
    setLocalDetail(detail);
    setLocalAssessment(latestAssessment);
  }, [detail, latestAssessment]);

  if (loading) {
    return <div className="panel">Apple is arranging this session for you...</div>;
  }

  if (missingSession || !localDetail || !localAssessment) {
    return <MissingSessionPanel />;
  }

  return (
    <section className="session-layout">
      <SessionHero detail={localDetail} submitting={submitting} />
      <SessionContentPanels
        detail={localDetail}
        submitting={submitting}
        onRespond={async (responseType) => {
          setSubmitting(true);
          const anonymousId = ensureVisitorId();
          const latestStep = localDetail.steps[localDetail.steps.length - 1];
          await respondToSession(sessionId, {
            anonymousId,
            responseType,
            contextTag: localDetail.session.contextTag,
            currentMoodState: localDetail.session.currentMoodState,
            lastMicroAction: latestStep.microAction,
            trailingStuckCount: getTrailingStuckCount(localDetail)
          });
          const refreshed = await getSession(anonymousId, sessionId);
          const nextLatestStep = refreshed.steps[refreshed.steps.length - 1];
          setLocalDetail(refreshed);
          setLocalAssessment({
            moodState: nextLatestStep.assistantState,
            resistanceReason: nextLatestStep.resistanceReason,
            validationMessage: nextLatestStep.validationMessage,
            microAction: nextLatestStep.microAction,
            visualState: nextLatestStep.assistantState
          });
          setSubmitting(false);
        }}
      />
    </section>
  );
}
