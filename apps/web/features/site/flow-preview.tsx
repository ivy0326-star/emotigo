"use client";

import { useState } from "react";
import { MoodBadge } from "@/components/emotion/mood-badge";
import { AppleCompanion } from "@/features/companion-avatar/apple-companion";
import {
  flowSteps,
  moodSpotlights
} from "@/lib/content/site-content";

export function FlowPreview() {
  const baselineStep = flowSteps[0];
  const [activeStepId, setActiveStepId] = useState(flowSteps[1]?.id ?? flowSteps[0].id);
  const [activeMood, setActiveMood] = useState(moodSpotlights[0].mood);
  const activeStep = flowSteps.find((step) => step.id === activeStepId) ?? flowSteps[0];
  const activeMoodStory =
    moodSpotlights.find((story) => story.mood === activeMood) ?? moodSpotlights[0];

  return (
    <div className="flow-preview-layout">
      <section className="panel flow-preview-panel">
        <div className="section-copy">
          <span className="eyebrow">Loop preview</span>
          <h2>How one honest line becomes a usable next move</h2>
          <p className="muted">
            This is the core mechanism in compact form: the product reads the doorway, lowers it, and remembers what helped.
          </p>
        </div>

        <div className="flow-step-list" role="tablist" aria-label="Loop steps">
          {flowSteps.map((step, index) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={step.id === activeStep.id}
              className={step.id === activeStep.id ? "flow-step-pill flow-step-pill-active" : "flow-step-pill"}
              onClick={() => setActiveStepId(step.id)}
            >
              <span className="flow-step-pill-number">{index + 1}.</span>
              <span className="flow-step-pill-title">{step.title}</span>
            </button>
          ))}
        </div>

        <div className="flow-step-card-stack">
          <article className="flow-step-card flow-step-card-active">
            <span className="eyebrow">{activeStep.eyebrow}</span>
            <h3>{activeStep.title}</h3>
            <p>{activeStep.detail}</p>
            <p className="muted">{activeStep.outcome}</p>
          </article>

          <article className="flow-step-card flow-step-card-fixed">
            <span className="eyebrow">{baselineStep.eyebrow}</span>
            <h3>{baselineStep.title}</h3>
            <p>{baselineStep.detail}</p>
            <p className="muted">{baselineStep.outcome}</p>
          </article>
        </div>
      </section>

      <section className="panel soft-panel">
        <div className="section-copy">
          <span className="eyebrow">Apple states</span>
          <h2>The five mood states tell the system what kind of entrance is needed.</h2>
          <p className="muted">
            The apple is not decoration. It shows whether the moment needs softening, protection, or light continuation.
          </p>
        </div>

        <div className="state-pill-row mood-state-grid" role="tablist" aria-label="Mood states">
          {moodSpotlights.map((story) => (
            <button
              key={story.mood}
              type="button"
              role="tab"
              aria-selected={story.mood === activeMoodStory.mood}
              className={story.mood === activeMoodStory.mood ? "pill active-pill" : "pill"}
              onClick={() => setActiveMood(story.mood)}
            >
              {story.resistanceTitle}
            </button>
          ))}
        </div>

        <div className="mood-system-grid apple-state-layout">
          <div className="state-visual-card compact-visual-card apple-state-visual-card">
            <AppleCompanion mood={activeMoodStory.mood} label={activeMoodStory.resistanceTitle} />
            <MoodBadge mood={activeMoodStory.mood} />
          </div>
          <article className="spotlight-copy-card">
            <div className="spotlight-copy-group">
              <span className="mini-label">Your state</span>
              <h3>{activeMoodStory.title}</h3>
            </div>

            <div className="spotlight-copy-group">
              <span className="mini-label">Your honest line</span>
              <p className="quote-line">"{activeMoodStory.userLine}"</p>
            </div>

            <div className="spotlight-copy-group">
              <span className="mini-label">Apple reads your state</span>
              <p>{activeMoodStory.systemRead}</p>
            </div>

            <div className="flow-cta-row">
              <span className="mini-label">Apple offers</span>
              <p>{activeMoodStory.microAction}</p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
