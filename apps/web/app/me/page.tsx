"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CompanionMoodState, HistoryOverview } from "@emotion-friend/shared-types";
import { MoodBadge } from "@/components/emotion/mood-badge";
import { ensureVisitorId } from "@/features/visitor/visitor-store";
import { getHistory } from "@/lib/api/client";

type InsightLens = "recent" | "resistance" | "trend";

export default function MePage() {
  const [history, setHistory] = useState<HistoryOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [lens, setLens] = useState<InsightLens>("recent");

  useEffect(() => {
    const anonymousId = ensureVisitorId();
    getHistory(anonymousId)
      .then(setHistory)
      .finally(() => setLoading(false));
  }, []);

  const latest = history?.recent[0] ?? null;

  const warmerCount = useMemo(
    () => history?.recent.filter((item) => item.endMood === "warming" || item.endMood === "proud").length ?? 0,
    [history]
  );

  const dominantMood = useMemo(() => {
    if (!history) {
      return null;
    }

    return (Object.entries(history.moodCounts) as [CompanionMoodState, number][])
      .sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  }, [history]);

  const suggestedSupport = useMemo(() => {
    const topResistance = history?.commonResistance[0];
    if (!topResistance) {
      return "After your first few sessions, this space will start shaping a support style that fits you better.";
    }

    if (topResistance.toLowerCase().includes("energy")) {
      return "Your recent pattern needs softer restarts, not an immediate demand for high output.";
    }

    if (topResistance.toLowerCase().includes("anx") || topResistance.toLowerCase().includes("fear")) {
      return "You respond better when the product lets you touch only the outer edge of the task first.";
    }

    return "Right now you mostly need a lighter doorway, not a more complete plan.";
  }, [history]);

  const insightPanels: Record<InsightLens, { title: string; body: string }> = {
    recent: {
      title: "Recent return traces",
      body: latest
        ? `Your last session moved from ${latest.startMood} to ${latest.endMood}. EmotiGo stores the shape of that return, not just the fact that you finished something.`
        : "This area starts forming after the first completed check-in."
    },
    resistance: {
      title: "Repeated friction is not a label. It is a clue.",
      body: history?.commonResistance.length
        ? "Patterns here tell the product how to meet you faster next time."
        : "As more sessions gather, repeated friction patterns will start becoming visible here."
    },
    trend: {
      title: "Warm return matters more than output volume",
      body:
        warmerCount > 0
          ? `In ${warmerCount} recent sessions, the loop carried you back into warming or proud. That means a return rhythm is beginning to form.`
          : "Once a few sessions exist, this panel will start showing how your return rhythm evolves."
    }
  };

  return (
    <main className="shell">
      <section className="me-hero-grid">
        <div className="section-copy">
          <span className="eyebrow">My state</span>
          <h1>This is not a record page. It is the state center where the product starts remembering you.</h1>
          <p className="muted">
            EmotiGo does not only remember what you did. It remembers how you returned from low or stuck into something you could keep moving with.
          </p>
        </div>

        <article className="status-summary-card">
          <span className="eyebrow">Latest state</span>
          {loading ? <p>Reading your latest return trace...</p> : null}
          {!loading && latest ? (
            <>
              <MoodBadge mood={latest.endMood} />
              <h3>{latest.reflectionLine}</h3>
              <p className="muted">
                Latest shift: {latest.startMood} to {latest.endMood}
              </p>
            </>
          ) : null}
          {!loading && !latest ? (
            <>
              <h3>No trace yet</h3>
              <p className="muted">Your first full check-in will start shaping this state center.</p>
            </>
          ) : null}
          <Link href="/experience" className="primary-link-button">
            Run another check-in
          </Link>
        </article>
      </section>

      <section className="me-center-grid">
        <article className="panel">
          <div className="section-copy">
            <span className="eyebrow">Insight lens</span>
            <h2>Switch the lens and see what the product has started to recognize</h2>
          </div>
          <div className="state-pill-row">
            <button
              type="button"
              className={lens === "recent" ? "pill active-pill" : "pill"}
              onClick={() => setLens("recent")}
            >
              Recent
            </button>
            <button
              type="button"
              className={lens === "resistance" ? "pill active-pill" : "pill"}
              onClick={() => setLens("resistance")}
            >
              Friction
            </button>
            <button
              type="button"
              className={lens === "trend" ? "pill active-pill" : "pill"}
              onClick={() => setLens("trend")}
            >
              Trend
            </button>
          </div>

          <article className="insight-hero-card">
            <h3>{insightPanels[lens].title}</h3>
            <p>{insightPanels[lens].body}</p>
          </article>

          {lens === "recent" ? (
            <div className="stack">
              {loading ? <p className="muted">Loading recent sessions...</p> : null}
              {!loading && history?.recent.length === 0 ? (
                <p className="muted">There is no session history yet. Start with one honest check-in.</p>
              ) : null}
              {!loading &&
                history?.recent.map((item) => (
                  <article className="history-item" key={item.sessionId}>
                    <div className="history-item-header">
                      <MoodBadge mood={item.endMood} />
                      <span className="muted">
                        {item.startMood} to {item.endMood}
                      </span>
                    </div>
                    <p>{item.reflectionLine}</p>
                    <small>{item.completedMicroSteps[0] ?? "This time, naming the friction honestly was the first real move."}</small>
                  </article>
                ))}
            </div>
          ) : null}

          {lens === "resistance" ? (
            <div className="stack">
              {history?.commonResistance.length ? (
                history.commonResistance.map((reason) => (
                  <article className="history-item" key={reason}>
                    <strong>Repeated friction</strong>
                    <p>{reason}</p>
                  </article>
                ))
              ) : (
                <p className="muted">Once a few more sessions exist, repeated friction patterns will appear here.</p>
              )}
            </div>
          ) : null}

          {lens === "trend" ? (
            <div className="stack">
              <div className="mood-grid">
                {Object.entries(history?.moodCounts ?? {}).map(([mood, count]) => (
                  <div className="mood-count-card" key={mood}>
                    <MoodBadge mood={mood as CompanionMoodState} />
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
              <p className="muted">
                {dominantMood
                  ? `The most common resting state right now is ${dominantMood}. This is not a label. It is a faster clue for how the next doorway should feel.`
                  : "As more sessions gather, this area will stabilize into a clearer trend picture."}
              </p>
            </div>
          ) : null}
        </article>

        <div className="stack">
          <article className="panel soft-panel">
            <span className="eyebrow">Suggested support</span>
            <h2>How the next check-in should probably meet you</h2>
            <p>{suggestedSupport}</p>
          </article>

          <article className="panel">
            <span className="eyebrow">Where to go next</span>
            <h2>Carry this recognition back into the loop</h2>
            <p>
              You can go straight into another check-in, or look through the mechanism and use-case pages to compare what feels most like your current doorway.
            </p>
            <div className="hero-links">
              <Link href="/experience" className="primary-link-button">
                Continue the loop
              </Link>
              <Link href="/use-cases" className="ghost-link">
                Browse use cases
              </Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
