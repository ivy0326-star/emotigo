"use client";

import Link from "next/link";
import { useState } from "react";
import { MoodBadge } from "@/components/emotion/mood-badge";
import { AppleCompanion } from "@/features/companion-avatar/apple-companion";
import {
  buildExperienceHref,
  flowSteps,
  moodSpotlights
} from "@/lib/content/site-content";

export function FlowPreview() {
  const [activeStepId, setActiveStepId] = useState(flowSteps[0].id);
  const [activeMood, setActiveMood] = useState(moodSpotlights[0].mood);
  const activeStep = flowSteps.find((step) => step.id === activeStepId) ?? flowSteps[0];
  const activeMoodStory =
    moodSpotlights.find((story) => story.mood === activeMood) ?? moodSpotlights[0];

  return (
    <div className="flow-preview-layout">
      <section className="panel">
        <div className="section-copy">
          <span className="eyebrow">Loop preview</span>
          <h2>How one honest line becomes a complete return loop</h2>
          <p className="muted">
            This page does not replace the actual experience. It shows how a real line gets read,
            translated, softened, and carried into a summary the user can come back to.
          </p>
        </div>

        <div className="step-pill-row" role="tablist" aria-label="Loop steps">
          {flowSteps.map((step, index) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={step.id === activeStep.id}
              className={step.id === activeStep.id ? "pill active-pill" : "pill"}
              onClick={() => setActiveStepId(step.id)}
            >
              {index + 1}. {step.title}
            </button>
          ))}
        </div>

        <article className="flow-step-card">
          <span className="eyebrow">{activeStep.eyebrow}</span>
          <h3>{activeStep.title}</h3>
          <p>{activeStep.detail}</p>
          <p className="muted">{activeStep.outcome}</p>
        </article>
      </section>

      <section className="panel soft-panel">
        <div className="section-copy">
          <span className="eyebrow">Apple states</span>
          <h2>The five mood states are part of the judgment system</h2>
          <p className="muted">
            They are not decorative avatars. They tell the user what kind of doorway the product believes is needed right now.
          </p>
        </div>

        <div className="state-pill-row" role="tablist" aria-label="Mood states">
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

        <div className="mood-system-grid">
          <div className="state-visual-card compact-visual-card">
            <AppleCompanion mood={activeMoodStory.mood} label={activeMoodStory.resistanceTitle} />
            <MoodBadge mood={activeMoodStory.mood} />
          </div>
          <article className="spotlight-copy-card">
            <h3>{activeMoodStory.title}</h3>
            <p className="quote-line">“{activeMoodStory.userLine}”</p>
            <p>{activeMoodStory.systemRead}</p>
            <p className="muted">{activeMoodStory.validation}</p>
            <div className="flow-cta-row">
              <span className="mini-label">Likely first move</span>
              <p>{activeMoodStory.microAction}</p>
            </div>
            <Link
              href={buildExperienceHref({
                message: activeMoodStory.userLine,
                contextTag: activeMoodStory.contextTag,
                frictionLevel: activeMoodStory.frictionLevel
              })}
              className="ghost-link"
            >
              Try this state in the full experience
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}
