"use client";

import Link from "next/link";
import { useState } from "react";
import { MoodBadge } from "@/components/emotion/mood-badge";
import { AppleCompanion } from "@/features/companion-avatar/apple-companion";
import { buildExperienceHref, moodSpotlights } from "@/lib/content/site-content";

export function HomeStateSpotlight() {
  const [selectedMood, setSelectedMood] = useState(moodSpotlights[0].mood);
  const active = moodSpotlights.find((item) => item.mood === selectedMood) ?? moodSpotlights[0];

  return (
    <div className="hero-state-module">
      <div className="state-pill-row" role="tablist" aria-label="切换不同状态">
        {moodSpotlights.slice(0, 4).map((item) => (
          <button
            key={item.mood}
            type="button"
            role="tab"
            aria-selected={item.mood === active.mood}
            className={item.mood === active.mood ? "pill active-pill" : "pill"}
            onClick={() => setSelectedMood(item.mood)}
          >
            {item.resistanceTitle}
          </button>
        ))}
      </div>

      <div className="state-spotlight-grid">
        <div className="state-visual-card">
          <AppleCompanion mood={active.mood} label={active.title} />
          <div className="state-shift-row">
            <MoodBadge mood={active.mood} />
            <span className="muted">下一步更可能走向 {active.nextMood}</span>
          </div>
        </div>

        <article className="panel spotlight-copy-card">
          <span className="eyebrow">One real stuck moment</span>
          <h2>{active.title}</h2>
          <p className="quote-line">“{active.userLine}”</p>
          <div className="spotlight-detail-list">
            <div>
              <strong>苹果会先这样理解</strong>
              <p>{active.systemRead}</p>
            </div>
            <div>
              <strong>它会先这样接住你</strong>
              <p>{active.validation}</p>
            </div>
            <div>
              <strong>然后只给这一个动作</strong>
              <p>{active.microAction}</p>
            </div>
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
              用这个状态开始 check-in
            </Link>
            <Link href="/how-it-works" className="ghost-link">
              看它怎么一步步工作
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
