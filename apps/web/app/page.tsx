"use client";

import { Suspense, useMemo, useState } from "react";
import type { CompanionMoodState } from "@emotion-friend/shared-types";
import { AppleCompanion, type CompanionUiState } from "@/features/companion-avatar/apple-companion";
import { CheckInForm } from "@/features/check-in/check-in-form";
import { getAppleGuidance } from "@/lib/content/apple-guidance-matrix";
import {
  homeHeroEntryPresets,
  homeHeroStageStates
} from "@/lib/content/site-content";

const mechanismHighlights = [
  {
    title: "It reads friction before it pushes action",
    detail: "EmotiGo starts by naming why the doorway feels heavy, instead of assuming you need more discipline."
  },
  {
    title: "It responds to the moment, not to an ideal plan",
    detail: "The first move changes with the state you are in, so the product meets the real moment instead of a productivity fantasy."
  },
  {
    title: "It shrinks the doorway on purpose",
    detail: "The next step is intentionally small enough to feel touchable, because believable motion matters more than dramatic advice."
  }
];

const outcomeHighlights = [
  {
    title: "You feel understood before you are asked to move",
    detail: "The product lowers self-judgment by making the friction legible first, which makes starting feel less like failing a test."
  },
  {
    title: "Returning becomes more repeatable",
    detail: "A lighter first step gives you a way back in that you can believe in again tomorrow, not just once under pressure."
  },
  {
    title: "Progress feels grounded, not performative",
    detail: "What you carry away is not hype. It is the calmer sense that you know how to re-enter without making the task bigger."
  }
];

export default function HomePage() {
  const [selectedStageMood, setSelectedStageMood] = useState<CompanionMoodState>(
    homeHeroStageStates.find((state) => state.mood === "proud")?.mood ?? "proud"
  );
  const [selectedPresetId, setSelectedPresetId] = useState(homeHeroEntryPresets[0]?.id ?? "");
  const [companionState, setCompanionState] = useState<CompanionUiState>("onboarding");

  const selectedStage =
    homeHeroStageStates.find((state) => state.mood === selectedStageMood) ?? homeHeroStageStates[0];
  const selectedPreset =
    homeHeroEntryPresets.find((preset) => preset.id === selectedPresetId) ??
    homeHeroEntryPresets[0];

  const presetDraft = useMemo(
    () => ({
      message: selectedPreset.message,
      frictionLevel: selectedPreset.frictionLevel,
      contextTag: selectedPreset.contextTag,
      stageMood: selectedPreset.stageMood
    }),
    [selectedPreset.contextTag, selectedPreset.frictionLevel, selectedPreset.message, selectedPreset.stageMood]
  );

  const studyStageGuidance = useMemo(
    () => getAppleGuidance("study", selectedStage.mood),
    [selectedStage.mood]
  );

  return (
    <main className="shell">
      <section className="landing-hero">
        <div className="hero-primary">
          <div className="hero-brand-block">
            <h1>EmotiGo</h1>
            <p className="hero-tagline">One stage. One honest line. One doable next move.</p>
          </div>

          <div className="hero-stage-shell">
            <div className="hero-stage-orb hero-stage-orb-left" />
            <div className="hero-stage-orb hero-stage-orb-right" />
            <div className="hero-stage-inner">
              <div className="hero-stage-visual">
                <AppleCompanion
                  mood={selectedStage.mood}
                  companionState={companionState}
                  label={selectedStage.resistanceTitle}
                />
              </div>

              <div className="hero-stage-copy">
                <div className="hero-stage-label-row">
                  <span className="eyebrow hero-stage-section-tag">Apple reacts</span>
                  <span className="hero-stage-scene-note">Study scene</span>
                </div>

                <div className="hero-stage-rail" role="tablist" aria-label="Apple emotional states">
                  {homeHeroStageStates.map((state) => {
                    const isActive = state.mood === selectedStage.mood;
                    return (
                      <button
                        key={state.mood}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={isActive ? "hero-state-button hero-state-button-active" : "hero-state-button"}
                        onClick={() => setSelectedStageMood(state.mood)}
                      >
                        <strong>{state.resistanceTitle}</strong>
                        <span>{state.mood}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="hero-stage-summary">
                  <span className="eyebrow hero-stage-section-tag">Apple reads your state</span>

                  <div className="hero-guide-note hero-stage-reading-card">
                    <p>{studyStageGuidance.appleRead}</p>
                  </div>

                  <span className="eyebrow hero-stage-section-tag">Apple offers</span>

                  <div className="hero-guide-note hero-guide-offer">
                    <p>{studyStageGuidance.appleOffer}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside id="hero-entry" className="hero-form-shell">
          <div className="hero-form-head">
            <span className="eyebrow">Start here</span>
            <h2>Choose a scene, fill in one line, choose your stage.</h2>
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
                  onClick={() => setSelectedPresetId(preset.id)}
                >
                  <strong>{preset.label}</strong>
                  <span>{preset.description}</span>
                </button>
              );
            })}
          </div>

          <Suspense fallback={<p className="muted">Preparing the homepage check-in...</p>}>
            <CheckInForm
              variant="hero"
              onCompanionStateChange={setCompanionState}
              presetDraft={presetDraft}
              showContext={false}
            />
          </Suspense>
        </aside>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">Why it works differently</span>
          <h2>It does not begin with pressure. It begins with the real friction.</h2>
        </div>
        <div className="pathway-grid">
          {mechanismHighlights.map((item) => (
            <article className="preview-card" key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">What that changes</span>
          <h2>The result is not more pressure. It is a calmer, more believable way back in.</h2>
        </div>
        <div className="loop-glance-grid">
          {outcomeHighlights.map((item) => (
            <article className="journey-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">If you want to keep exploring</span>
          <h2>The homepage is already enough to begin. The rest of the site simply opens the product from other angles.</h2>
        </div>
        <div className="pathway-grid">
          <article className="preview-card">
            <strong>Experience</strong>
            <p>Step into the full loop and feel how one honest line turns into a reading, a first move, and a warmer return.</p>
          </article>
          <article className="preview-card">
            <strong>My state</strong>
            <p>See what the product can keep remembering: your friction patterns, your gentlest entrances, and your return rhythm.</p>
          </article>
          <article className="preview-card">
            <strong>About</strong>
            <p>Read the wider product picture: how the loop works, what kinds of stuck moments it is built to meet, and why it feels different.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
