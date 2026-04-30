"use client";

import Link from "next/link";
import { useState } from "react";
import { MoodBadge } from "@/components/emotion/mood-badge";
import { AppleCompanion } from "@/features/companion-avatar/apple-companion";
import {
  buildExperienceHref,
  contextLabels,
  useCaseStories
} from "@/lib/content/site-content";

export function UseCaseSwitcher() {
  const [activeId, setActiveId] = useState(useCaseStories[0].id);
  const active = useCaseStories.find((story) => story.id === activeId) ?? useCaseStories[0];

  return (
    <div className="use-case-layout">
      <aside className="panel use-case-selector">
        <span className="eyebrow">Use cases</span>
        <h2>Pick the stuck moment that feels most like yours</h2>
        <div className="use-case-list" role="tablist" aria-label="Use case switcher">
          {useCaseStories.map((story) => (
            <button
              key={story.id}
              type="button"
              role="tab"
              aria-selected={story.id === active.id}
              className={story.id === active.id ? "case-tab active-case-tab" : "case-tab"}
              onClick={() => setActiveId(story.id)}
            >
              <strong>{story.title}</strong>
              <span>{story.moment}</span>
            </button>
          ))}
        </div>
      </aside>

      <article className="panel use-case-detail">
        <div className="use-case-stage">
          <AppleCompanion mood={active.mood} label={active.moment} />
          <MoodBadge mood={active.mood} />
        </div>
        <div className="use-case-copy">
          <span className="eyebrow">Case file</span>
          <h2>{active.title}</h2>
          <p className="quote-line">“{active.userLine}”</p>
          <div className="case-detail-grid">
            <div>
              <strong>What it looks like on the surface</strong>
              <p>{active.moment}</p>
            </div>
            <div>
              <strong>What is hidden underneath</strong>
              <p>{active.hiddenResistance}</p>
            </div>
            <div>
              <strong>How the system reads it</strong>
              <p>{active.systemRead}</p>
            </div>
            <div>
              <strong>What the first move sounds like</strong>
              <p>{active.microAction}</p>
            </div>
          </div>
          <div className="case-shift-card">
            <span className="mini-label">Likely state shift</span>
            <p>{active.likelyShift}</p>
            <small>
              {contextLabels[active.contextTag]} context · Friction {active.frictionLevel}
            </small>
          </div>
          <div className="hero-actions">
            <Link
              href={buildExperienceHref({
                message: active.userLine,
                contextTag: active.contextTag,
                frictionLevel: active.frictionLevel
              })}
              className="primary-link-button"
            >
              Start from this case
            </Link>
            <Link href="/how-it-works" className="ghost-link">
              See the mechanism behind it
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
