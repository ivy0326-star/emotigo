"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { AssessmentResult, CompanionMoodState, SessionDetail, SessionStep } from "@emotion-friend/shared-types";
import { MoodBadge } from "@/components/emotion/mood-badge";
import { AppleCompanion } from "@/features/companion-avatar/apple-companion";
import { ensureVisitorId } from "@/features/visitor/visitor-store";
import { getSession, respondToSession } from "@/lib/api/client";
import {
  getAppleGuidance,
  getExperienceGuidance,
  getTrailingMoodCount,
  isReleaseGuidanceStep
} from "@/lib/content/apple-guidance-matrix";

interface SessionState {
  detail: SessionDetail | null;
  latestAssessment: AssessmentResult | null;
  loading: boolean;
  missingSession: boolean;
}

export function useSessionDetail(sessionId: string): SessionState {
  const [detail, setDetail] = useState<SessionDetail | null>(null);
  const [latestAssessment, setLatestAssessment] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [missingSession, setMissingSession] = useState(false);

  useEffect(() => {
    const anonymousId = ensureVisitorId();

    setLoading(true);
    setMissingSession(false);

    getSession(anonymousId, sessionId)
      .then((result) => {
        setDetail(result);
        setLatestAssessment(buildAssessmentFromDetail(result));
      })
      .catch(() => {
        setDetail(null);
        setLatestAssessment(null);
        setMissingSession(true);
      })
      .finally(() => setLoading(false));
  }, [sessionId]);

  return { detail, latestAssessment, loading, missingSession };
}

function formatStepLabel(stepType: SessionStep["stepType"]): string {
  if (stepType === "checkin") {
    return "Checkin";
  }

  return stepType === "did_it" ? "I did it" : "Still hard";
}

function formatMoodLabel(mood: CompanionMoodState): string {
  return mood.charAt(0).toUpperCase() + mood.slice(1);
}

function getTraceCopy(steps: SessionStep[], index: number): string {
  const step = steps[index];
  if (!step) {
    return "";
  }

  if (step.stepType === "checkin") {
    return "Apple mapped the first doorway before any more pressure was added.";
  }

  if (step.stepType === "did_it") {
    return `You took the move and the state warmed toward ${formatMoodLabel(step.assistantState)}.`;
  }

  if (
    step.assistantState === "stuck" &&
    getTrailingMoodCount(steps.slice(0, index + 1), "stuck") >= 4
  ) {
    return "Apple agreed it was time to stop forcing and choose distance, air, and a reset instead.";
  }

  return "You told Apple the step was still too heavy, so the next move softened again.";
}

function getActionCompanionState(step: SessionStep | null) {
  if (!step) {
    return "resting" as const;
  }

  if (step.stepType === "did_it") {
    return "celebration" as const;
  }

  if (step.stepType === "still_hard") {
    return step.assistantState === "stuck" ? ("resting" as const) : ("encouraging" as const);
  }

  return "understanding" as const;
}

function buildAssessmentFromStep(step: SessionStep): AssessmentResult {
  return {
    moodState: step.assistantState,
    resistanceReason: step.resistanceReason,
    validationMessage: step.validationMessage,
    microAction: step.microAction,
    visualState: step.assistantState
  };
}

function getInitialStep(detail: SessionDetail): SessionStep {
  return detail.steps.find((step) => step.stepType === "checkin") ?? detail.steps[0];
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getLatestStep(detail: SessionDetail): SessionStep {
  return detail.steps[detail.steps.length - 1];
}

export function SessionHero({
  detail,
  submitting = false
}: {
  detail: SessionDetail;
  submitting?: boolean;
}) {
  const initialStep = getInitialStep(detail);
  const frozenGuidance = getAppleGuidance(detail.session.contextTag, initialStep.assistantState);

  return (
    <div className="session-hero panel soft-panel">
      <AppleCompanion
        mood={initialStep.assistantState}
        companionState={submitting ? "waiting" : "progressing"}
        label="Apple companion"
      />
      <div className="session-headline">
        <MoodBadge mood={initialStep.assistantState} />
        <h1>
          <span>{frozenGuidance.appleRead}</span>
          <span>{frozenGuidance.appleOffer}</span>
        </h1>
      </div>
    </div>
  );
}

export function SessionContentPanels({
  detail,
  submitting = false,
  onRespond
}: {
  detail: SessionDetail | null;
  submitting?: boolean;
  onRespond?: (responseType: "did_it" | "still_hard") => void;
}) {
  const latestStep = detail ? getLatestStep(detail) : null;
  const currentGuidance =
    detail && latestStep
      ? getExperienceGuidance(detail.session.contextTag, latestStep.assistantState, detail.steps)
      : null;
  const currentMood = latestStep?.assistantState ?? null;
  const releaseMode = detail ? isReleaseGuidanceStep(detail.steps) : false;

  return (
    <>
      <div className="experience-interactive-grid">
        <div className="stack">
          <article className="panel">
            <span className="eyebrow">Apple reads your state</span>
            <h2>What Apple sees now</h2>
            {currentGuidance ? (
              <p>{currentGuidance.appleRead}</p>
            ) : (
              <p className="muted experience-empty-copy">
                After the first response, Apple&apos;s live read will stay here and change with each state shift.
              </p>
            )}
          </article>

          <article className="panel">
            <span className="eyebrow">Apple offers</span>
            <h2>What Apple suggests next</h2>
            {currentGuidance ? (
              <p>{currentGuidance.appleOffer}</p>
            ) : (
              <p className="muted experience-empty-copy">
                This card will hold the next suggestion Apple offers as the state warms, softens, or needs a pause.
              </p>
            )}
          </article>
        </div>

        <article className="panel action-panel action-panel-compact">
          <div className="action-panel-top">
            <div className="action-panel-copy">
              <span className="eyebrow">Micro action</span>
              <h2>Only do this one move now</h2>
              <p className="muted action-support">
                Tell Apple whether this move landed. The response is recorded so the next step can warm, soften, or step away.
              </p>
            </div>

            <div className="action-apple-stage">
              <AppleCompanion
                mood={currentMood ?? "calm"}
                companionState={getActionCompanionState(latestStep)}
                label="Live state"
              />
              {currentMood ? <MoodBadge mood={currentMood} /> : null}
            </div>
          </div>

          {latestStep ? (
            <>
              {releaseMode ? (
                <p className="muted action-support">
                  Apple is no longer trying to squeeze out one more push. It is protecting you by allowing a real pause.
                </p>
                ) : null}
                <div className="action-row">
                  <button className="primary-button" disabled={submitting} onClick={() => onRespond?.("did_it")}>
                    {submitting ? "An apple is understanding you..." : "I did it"}
                  </button>
                  <button className="secondary-button" disabled={submitting} onClick={() => onRespond?.("still_hard")}>
                    {submitting ? "An apple is understanding you..." : "It is still hard"}
                  </button>
                </div>
              </>
          ) : (
            <div className="experience-empty-state">
              <div className="action-row">
                <button className="primary-button" disabled>
                  I did it
                </button>
                <button className="secondary-button" disabled>
                  It is still hard
                </button>
              </div>
            </div>
          )}
        </article>
      </div>

      <article className="panel trace-panel trace-panel-wide">
        <span className="eyebrow">Session trace</span>
        <h2>The living state trail</h2>
        <p className="muted trace-support">
          A horizontal record of how you responded to Apple&apos;s understanding and suggestion each time.
        </p>
        {detail ? (
          <div className="trace-timeline" role="list" aria-label="Session trace timeline">
            {detail.steps.map((step, index) => (
              <article className="trace-node" key={step.id} role="listitem">
                <div className="trace-node-head">
                  <MoodBadge mood={step.assistantState} />
                  <strong>{formatStepLabel(step.stepType)}</strong>
                </div>
                <p className="trace-node-copy">{getTraceCopy(detail.steps, index)}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted experience-empty-copy">
            After each response, the state trail will stretch horizontally here so the whole return path stays visible.
          </p>
        )}
      </article>
    </>
  );
}

export function MissingSessionPanel() {
  return (
    <section className="panel">
      <span className="eyebrow">Session missing</span>
      <h1>This saved experience is not available in the current browser.</h1>
      <p className="muted">
        Sessions are stored locally for now. If storage was cleared or you opened the link on a different device, start a fresh round from Experience and Apple will rebuild the path with you.
      </p>
      <div className="hero-links">
        <Link href="/experience" className="primary-link-button">
          Start again in experience
        </Link>
        <Link href="/me" className="ghost-link">
          Open my state
        </Link>
      </div>
    </section>
  );
}

function buildAssessmentFromDetail(detail: SessionDetail): AssessmentResult {
  return buildAssessmentFromStep(getLatestStep(detail));
}

function getTrailingStuckStepCount(detail: SessionDetail): number {
  return getTrailingMoodCount(detail.steps, "stuck");
}

export function SessionView({ sessionId }: { sessionId: string }) {
  const { detail, latestAssessment, loading, missingSession } = useSessionDetail(sessionId);
  const [submitting, setSubmitting] = useState(false);
  const [localDetail, setLocalDetail] = useState<SessionDetail | null>(null);
  const [localAssessment, setLocalAssessment] = useState<AssessmentResult | null>(null);

  useEffect(() => {
    setLocalDetail(detail);
  }, [detail]);

  useEffect(() => {
    setLocalAssessment(latestAssessment);
  }, [latestAssessment]);

  async function handleRespond(responseType: "did_it" | "still_hard") {
    if (!localDetail) {
      return;
    }

    setSubmitting(true);
    const anonymousId = ensureVisitorId();
    const latestStep = getLatestStep(localDetail);

    await Promise.all([
      respondToSession(sessionId, {
        anonymousId,
        responseType,
        contextTag: localDetail.session.contextTag,
        currentMoodState: localDetail.session.currentMoodState,
        lastMicroAction: latestStep.microAction,
        trailingStuckCount: getTrailingStuckStepCount(localDetail)
      }),
      wait(2000)
    ]);

    const refreshed = await getSession(anonymousId, sessionId);
    setLocalDetail(refreshed);
    setLocalAssessment(buildAssessmentFromDetail(refreshed));
    setSubmitting(false);
  }

  if (loading) {
    return <div className="panel">Apple is arranging this session for you...</div>;
  }

  if (missingSession || !localDetail || !localAssessment) {
    return <MissingSessionPanel />;
  }

  return (
    <section className="session-layout">
      <SessionHero detail={localDetail} submitting={submitting} />
      <SessionContentPanels detail={localDetail} submitting={submitting} onRespond={handleRespond} />
    </section>
  );
}
