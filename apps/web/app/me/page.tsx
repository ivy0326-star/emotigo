"use client";

import Link from "next/link";
import { useState } from "react";
import type { CompanionMoodState } from "@emotion-friend/shared-types";
import { MoodBadge } from "@/components/emotion/mood-badge";
import { AppleCompanion } from "@/features/companion-avatar/apple-companion";

type HonorFamily = "action" | "resilience";

interface HonorTier {
  title: string;
  threshold: number;
}

interface WeeklyRecord {
  time: string;
  from: CompanionMoodState;
  to: CompanionMoodState;
  didIt: number;
  stillHard: number;
  note: string;
}

interface SceneBoard {
  scene: string;
  mood: CompanionMoodState;
  records: WeeklyRecord[];
}

interface ChartDatum {
  transition: string;
  value: number;
  from: CompanionMoodState;
  to: CompanionMoodState;
}

interface ChartPoint extends ChartDatum {
  x: number;
  y: number;
  xPercent: number;
}

const showcaseTotals = {
  didIt: 48,
  stillHard: 19,
  featuredHonor: "Quiet Finisher",
  featuredSubtitle: "You do not rush the doorway. You keep returning until the motion becomes real."
};

const honorTiers: Record<HonorFamily, HonorTier[]> = {
  action: [
    { title: "First Return", threshold: 1 },
    { title: "Doorway Warmer", threshold: 12 },
    { title: "Steady Restarter", threshold: 28 },
    { title: "Quiet Finisher", threshold: 45 }
  ],
  resilience: [
    { title: "Still Here", threshold: 1 },
    { title: "Heavy-Door Holder", threshold: 6 },
    { title: "Slow Return Keeper", threshold: 12 },
    { title: "Unmoved by Friction", threshold: 18 }
  ]
};

const sceneBoards: SceneBoard[] = [
  {
    scene: "Study",
    mood: "proud",
    records: [
      {
        time: "Mon 08:40",
        from: "stuck",
        to: "warming",
        didIt: 3,
        stillHard: 1,
        note: "A heavy chapter softened after the first honest line."
      },
      {
        time: "Tue 21:10",
        from: "low",
        to: "calm",
        didIt: 2,
        stillHard: 1,
        note: "The material stayed light enough to touch again at night."
      },
      {
        time: "Thu 14:30",
        from: "calm",
        to: "proud",
        didIt: 4,
        stillHard: 0,
        note: "One clear question carried the whole session forward."
      },
      {
        time: "Sat 19:50",
        from: "warming",
        to: "proud",
        didIt: 5,
        stillHard: 1,
        note: "The return stayed warm long enough to become real progress."
      }
    ]
  },
  {
    scene: "Work",
    mood: "warming",
    records: [
      {
        time: "Mon 10:15",
        from: "stuck",
        to: "low",
        didIt: 1,
        stillHard: 3,
        note: "The task stayed heavy, but the avoidance layer broke slightly."
      },
      {
        time: "Wed 16:20",
        from: "low",
        to: "warming",
        didIt: 3,
        stillHard: 2,
        note: "A smaller entry point gave the draft somewhere to begin."
      },
      {
        time: "Fri 09:05",
        from: "calm",
        to: "proud",
        didIt: 4,
        stillHard: 0,
        note: "The next move was obvious enough to keep the morning clean."
      },
      {
        time: "Sun 11:40",
        from: "warming",
        to: "proud",
        didIt: 3,
        stillHard: 1,
        note: "The session held its shape without needing extra pressure."
      }
    ]
  },
  {
    scene: "Life",
    mood: "calm",
    records: [
      {
        time: "Tue 07:30",
        from: "low",
        to: "calm",
        didIt: 2,
        stillHard: 1,
        note: "A quiet reset made the morning feel holdable again."
      },
      {
        time: "Thu 18:10",
        from: "stuck",
        to: "warming",
        didIt: 2,
        stillHard: 2,
        note: "The first touch-point arrived later, but it arrived gently."
      },
      {
        time: "Sat 09:20",
        from: "calm",
        to: "warming",
        didIt: 3,
        stillHard: 1,
        note: "A small act of setup turned hesitation into motion."
      },
      {
        time: "Sun 20:40",
        from: "warming",
        to: "proud",
        didIt: 4,
        stillHard: 0,
        note: "The evening held enough steadiness to close the loop warmly."
      }
    ]
  },
  {
    scene: "Other",
    mood: "stuck",
    records: [
      {
        time: "Mon 23:05",
        from: "calm",
        to: "stuck",
        didIt: 0,
        stillHard: 3,
        note: "The doorway suddenly thickened once the task came into focus."
      },
      {
        time: "Wed 12:55",
        from: "stuck",
        to: "calm",
        didIt: 2,
        stillHard: 2,
        note: "Naming the blur gave the moment a cleaner outer edge."
      },
      {
        time: "Fri 20:25",
        from: "low",
        to: "warming",
        didIt: 3,
        stillHard: 1,
        note: "The return stayed modest, but it stopped feeling impossible."
      },
      {
        time: "Sun 15:35",
        from: "warming",
        to: "proud",
        didIt: 2,
        stillHard: 0,
        note: "A quiet finish proved the scene could still be carried through."
      }
    ]
  }
];

const proudPaths: ChartDatum[] = [
  { transition: "Calm -> Proud", value: 12, from: "calm", to: "proud" },
  { transition: "Warming -> Proud", value: 15, from: "warming", to: "proud" },
  { transition: "Low -> Proud", value: 8, from: "low", to: "proud" },
  { transition: "Stuck -> Proud", value: 5, from: "stuck", to: "proud" }
];

const stuckPaths: ChartDatum[] = [
  { transition: "Calm -> Stuck", value: 6, from: "calm", to: "stuck" },
  { transition: "Warming -> Stuck", value: 4, from: "warming", to: "stuck" },
  { transition: "Low -> Stuck", value: 11, from: "low", to: "stuck" },
  { transition: "Stuck -> Stuck", value: 9, from: "stuck", to: "stuck" }
];

function CounterCard({
  label,
  value,
  tone
}: {
  label: string;
  value: number;
  tone: "action" | "resilience";
}) {
  return (
    <article className={`state-counter-card state-counter-card-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function ChartCard({
  eyebrow,
  data,
  accent
}: {
  eyebrow: string;
  data: ChartDatum[];
  accent: "proud" | "stuck";
}) {
  const scaleMax = 20;
  const viewBoxWidth = 320;
  const viewBoxHeight = 250;
  const plotLeft = 14;
  const plotRight = 14;
  const plotTop = 26;
  const plotBottom = 214;
  const plotWidth = viewBoxWidth - plotLeft - plotRight;
  const plotHeight = plotBottom - plotTop;
  const pointAreaLeft = 72;
  const pointAreaRight = viewBoxWidth - 52;
  const pointAreaWidth = pointAreaRight - pointAreaLeft;
  const pointStep = data.length > 1 ? pointAreaWidth / (data.length - 1) : 0;
  const initialLabelX = 12;
  const mapValueToY = (value: number) => plotBottom - (value / scaleMax) * plotHeight;
  const chartPoints: ChartPoint[] = data.map((item, index) => {
    const x = pointAreaLeft + pointStep * index;

    return {
      ...item,
      x,
      y: mapValueToY(item.value),
      xPercent: (x / viewBoxWidth) * 100
    };
  });
  const linePoints = chartPoints.map((point) => `${point.x},${point.y}`).join(" ");
  const gridlineYs = [plotTop, plotTop + plotHeight / 2, plotBottom - plotHeight / 4, plotBottom];

  return (
    <article className={`state-chart-card state-chart-card-${accent}`}>
      <span className="eyebrow">{eyebrow}</span>
      <div className="state-chart-shell" aria-label={eyebrow}>
        <div className="state-chart-plot" role="img" aria-label={`${eyebrow} chart`}>
          <svg
            className="state-chart-svg"
            viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line className="state-chart-axis-line" x1={plotLeft} y1={plotTop} x2={plotLeft} y2={plotBottom} />
            {gridlineYs.map((gridY, index) => (
              <line
                key={`grid-${index}`}
                className="state-chart-gridline-svg"
                x1={plotLeft}
                y1={gridY}
                x2={viewBoxWidth - plotRight}
                y2={gridY}
              />
            ))}
            <text className="state-chart-cap-svg" x={plotLeft} y={plotTop - 6}>
              {scaleMax}
            </text>
            <polyline className="state-chart-polyline" points={linePoints} />
            {chartPoints.map((point) => (
              <g key={point.transition}>
                <text className="state-chart-svg-value" x={point.x} y={point.y - 12}>
                  {point.value}
                </text>
                <circle
                  className={`state-chart-dot state-chart-dot-${accent}`}
                  cx={point.x}
                  cy={point.y}
                  r="4.5"
                />
              </g>
            ))}
          </svg>
        </div>

        <div className="state-chart-label-row">
          <span className="state-chart-initial-label" style={{ left: `${(initialLabelX / viewBoxWidth) * 100}%` }}>
            Initial
          </span>
          {data.map((item) => (
            <div
              key={`${item.transition}-label`}
              className="state-chart-x-label"
              style={{ left: `${chartPoints.find((point) => point.transition === item.transition)?.xPercent ?? 0}%` }}
            >
              <span>{item.from.toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function MePage() {
  const [honorFamily, setHonorFamily] = useState<HonorFamily>("action");

  return (
    <main className="shell state-showcase-shell">
      <section className="state-showcase-hero">
        <article className="panel soft-panel state-showcase-copy">
          <span className="eyebrow">My memory</span>

          <div className="state-counter-grid">
            <CounterCard label="I did it" value={showcaseTotals.didIt} tone="action" />
            <CounterCard label="It is still hard" value={showcaseTotals.stillHard} tone="resilience" />
          </div>

          <div className="state-featured-block">
            <span className="eyebrow">My honor</span>
            <article className="state-featured-honor">
              <h2>{showcaseTotals.featuredHonor}</h2>
              <p>{showcaseTotals.featuredSubtitle}</p>
            </article>
          </div>
        </article>

        <article className="state-medal-card">
          <div className="state-medal-shell">
            <div className="state-medal-ring state-medal-ring-outer" />
            <div className="state-medal-ring state-medal-ring-middle" />
            <div className="state-medal-ring state-medal-ring-inner" />
            <div className="state-medal-spark state-medal-spark-a" />
            <div className="state-medal-spark state-medal-spark-b" />
            <div className="state-medal-spark state-medal-spark-c" />
            <div className="state-medal-core">
              <AppleCompanion mood="proud" companionState="celebration" label="My medal" />
            </div>
          </div>
        </article>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">Honor board</span>
          <h2>Recognition is split between movement and persistence.</h2>
        </div>

        <article className="state-honor-panel">
          <div className="state-honor-switch" role="tablist" aria-label="Honor families">
            <button
              type="button"
              role="tab"
              aria-selected={honorFamily === "action"}
              className={honorFamily === "action" ? "state-honor-toggle state-honor-toggle-active" : "state-honor-toggle"}
              onClick={() => setHonorFamily("action")}
            >
              Action Honors
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={honorFamily === "resilience"}
              className={honorFamily === "resilience" ? "state-honor-toggle state-honor-toggle-active" : "state-honor-toggle"}
              onClick={() => setHonorFamily("resilience")}
            >
              Resilience Honors
            </button>
          </div>

          <div className="state-honor-grid">
            {honorTiers[honorFamily].map((honor) => (
              <article className={`state-honor-chip state-honor-chip-${honorFamily}`} key={honor.title}>
                <span>{honor.threshold}+</span>
                <strong>{honor.title}</strong>
              </article>
            ))}
          </div>
        </article>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">Weekly memory board</span>
          <h2>Four scenes. Four traces each. A week of small emotional shifts.</h2>
        </div>

        <div className="state-scene-grid">
          {sceneBoards.map((board) => (
            <article className="state-scene-card" key={board.scene}>
              <div className="state-scene-head">
                <div>
                  <span className="eyebrow">{board.scene}</span>
                  <h3>{board.scene} return traces</h3>
                </div>
                <MoodBadge mood={board.mood} />
              </div>

              <div className="state-scene-rail" role="list" aria-label={`${board.scene} weekly records`}>
                {board.records.map((record) => (
                  <article className="state-scene-row" key={`${board.scene}-${record.time}`} role="listitem">
                    <div className="state-scene-marker" aria-hidden="true" />
                    <div className="state-scene-row-head">
                      <span className="state-scene-time">{record.time}</span>
                      <span className="state-scene-transition">
                        {record.from} -&gt; {record.to}
                      </span>
                    </div>
                    <p>{record.note}</p>
                    <div className="state-scene-counts">
                      <span>
                        <strong>{record.didIt}</strong> I did it
                      </span>
                      <span>
                        <strong>{record.stillHard}</strong> It is still hard
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">Long-term paths</span>
          <h2>One chart keeps the upward routes visible. The other protects the hard returns from disappearing.</h2>
        </div>

        <div className="state-charts-grid">
          <ChartCard
            eyebrow="Paths toward proud"
            data={proudPaths}
            accent="proud"
          />
          <ChartCard
            eyebrow="Paths toward stuck"
            data={stuckPaths}
            accent="stuck"
          />
        </div>
      </section>

      <section className="showcase-section compact-showcase">
        <article className="panel soft-panel state-cta-panel">
          <span className="eyebrow">Next step</span>
          <div className="state-cta-content">
            <div className="state-cta-copy">
              <h2>The board is only a memory surface. The loop itself still lives in Experience.</h2>
              <p className="muted">
                When you want to feel the doorway in real time again, step back into the loop and let Apple meet the
                next line as it actually arrives.
              </p>
            </div>
            <div className="hero-links state-cta-actions">
              <Link href="/experience" className="primary-link-button">
                Continue into experience
              </Link>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
