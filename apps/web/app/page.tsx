"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppleCompanion } from "@/features/companion-avatar/apple-companion";

type DemoScene = "work" | "life" | "study" | "other";
type DemoStageMood = "proud" | "warming" | "calm" | "low" | "stuck";
type CursorStep = "idle" | "scene" | "line" | "slider" | "submit" | "reset";
type ButtonState = "idle" | "loading";

interface DemoScenario {
  scene: DemoScene;
  line: string;
  stage: DemoStageMood;
}

const mechanismHighlights = [
  {
    title: "It reads friction before it pushes action",
    detail: "EmotiGo begins by understanding why the doorway feels heavy instead of assuming you need more discipline."
  },
  {
    title: "It responds to the moment, not the ideal plan",
    detail: "Scene, honest line, and stage all shape what happens next, so the system meets the real moment."
  },
  {
    title: "It keeps the first move believable",
    detail: "The point is not dramatic motivation. It is getting you to one step you can actually do."
  }
];

const outcomeHighlights = [
  {
    title: "The first touch-point feels lighter",
    detail: "The product makes re-entry feel more possible before it asks you for more effort."
  },
  {
    title: "Returning becomes repeatable",
    detail: "A believable first move is easier to trust again tomorrow than a big burst of pressure."
  },
  {
    title: "Progress stays grounded",
    detail: "What matters is not hype. It is the feeling that you know how to begin again."
  }
];

const heroDemoScenes = [
  { id: "work" as const, label: "Work", description: "For the file you keep avoiding." },
  { id: "life" as const, label: "Life", description: "For a low-energy return." },
  { id: "study" as const, label: "Study", description: "For a gentler first move." },
  { id: "other" as const, label: "Others", description: "For a vague stuck moment." }
];

const heroDemoStages = [
  { mood: "proud" as const, label: "Proud", value: 1 },
  { mood: "warming" as const, label: "Warming", value: 2 },
  { mood: "calm" as const, label: "Calm", value: 3 },
  { mood: "low" as const, label: "Low", value: 4 },
  { mood: "stuck" as const, label: "Stuck", value: 5 }
];

const heroScenario: DemoScenario = {
  scene: "study",
  line: "I understand the topic, but opening the material still feels heavier than it should.",
  stage: "stuck"
};

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function useHeroSimulation(scenario: DemoScenario) {
  const [selectedScene, setSelectedScene] = useState<DemoScene>("other");
  const [typedLine, setTypedLine] = useState("");
  const [selectedStage, setSelectedStage] = useState<DemoStageMood>("proud");
  const [buttonState, setButtonState] = useState<ButtonState>("idle");
  const [cursorStep, setCursorStep] = useState<CursorStep>("idle");
  const [isPaused, setIsPaused] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function runSimulation() {
      while (!cancelled) {
        setIsPaused(true);
        setCursorStep("idle");
        setSelectedScene("other");
        setTypedLine("");
        setSelectedStage("proud");
        setButtonState("idle");
        await wait(1400);
        if (cancelled) {
          return;
        }

        setIsPaused(false);
        setCursorStep("scene");
        await wait(1100);
        if (cancelled) {
          return;
        }

        setSelectedScene(scenario.scene);
        await wait(850);
        if (cancelled) {
          return;
        }

        setCursorStep("line");
        await wait(760);
        if (cancelled) {
          return;
        }

        for (let index = 1; index <= scenario.line.length; index += 1) {
          setTypedLine(scenario.line.slice(0, index));
          await wait(index < 12 ? 70 : 46);
          if (cancelled) {
            return;
          }
        }

        await wait(720);
        if (cancelled) {
          return;
        }

        setCursorStep("slider");
        await wait(900);
        if (cancelled) {
          return;
        }

        for (const stage of heroDemoStages) {
          setSelectedStage(stage.mood);
          await wait(260);
          if (cancelled) {
            return;
          }
          if (stage.mood === scenario.stage) {
            break;
          }
        }

        await wait(800);
        if (cancelled) {
          return;
        }

        setCursorStep("submit");
        await wait(760);
        if (cancelled) {
          return;
        }

        setButtonState("loading");
        await wait(2200);
        if (cancelled) {
          return;
        }

        setButtonState("idle");
        setCursorStep("reset");
        setSelectedScene("other");
        setSelectedStage("proud");
        await wait(520);
        if (cancelled) {
          return;
        }

        for (let index = scenario.line.length - 1; index >= 0; index -= 1) {
          setTypedLine(scenario.line.slice(0, index));
          await wait(34);
          if (cancelled) {
            return;
          }
        }

        await wait(420);
        if (cancelled) {
          return;
        }

        setCursorStep("idle");
        setIsPaused(true);
        await wait(1300);
        if (cancelled) {
          return;
        }
      }
    }

    void runSimulation();

    return () => {
      cancelled = true;
    };
  }, [scenario]);

  return {
    selectedScene,
    typedLine,
    selectedStage,
    buttonState,
    cursorStep,
    isPaused
  };
}

function HeroSimulation() {
  const { selectedScene, typedLine, selectedStage, buttonState, cursorStep, isPaused } = useHeroSimulation(heroScenario);
  const selectedStageValue = heroDemoStages.find((item) => item.mood === selectedStage)?.value ?? 1;
  const stageTitle = selectedStage.charAt(0).toUpperCase() + selectedStage.slice(1);

  return (
    <section className="hero-sim-shell" aria-label="Homepage experience preview">
      <div className="hero-sim-frame">
        <div className="hero-sim-frame-glow hero-sim-frame-glow-left" aria-hidden="true" />
        <div className="hero-sim-frame-glow hero-sim-frame-glow-right" aria-hidden="true" />

        <div className="hero-sim-chrome" aria-hidden="true">
          <div className="hero-sim-chrome-dots">
            <span />
            <span />
            <span />
          </div>
          <div className="hero-sim-chrome-pill">Autoplay preview</div>
        </div>

        <div className={`hero-sim-panel${isPaused ? " hero-sim-panel-paused" : ""}`}>
          <div className={`hero-sim-cursor hero-sim-cursor-${cursorStep}`} aria-hidden="true" />

          <div className="hero-sim-section">
            <div className="hero-sim-label-row">
              <span className="hero-sim-label">Your scene</span>
            </div>

            <div className="hero-sim-scene-row" role="tablist" aria-label="Scene selection preview">
              {heroDemoScenes.map((scene) => {
                const isActive = scene.id === selectedScene;
                return (
                  <div
                    key={scene.id}
                    className={isActive ? "hero-sim-scene-pill hero-sim-scene-pill-active" : "hero-sim-scene-pill"}
                    role="tab"
                    aria-selected={isActive}
                  >
                    <strong>{scene.label}</strong>
                    <span>{scene.description}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="hero-sim-section">
            <div className="hero-sim-label-row">
              <span className="hero-sim-label">Your honest line</span>
            </div>

            <div className="hero-sim-textarea-shell" aria-label="Honest line preview">
              <p className={`hero-sim-typed-line${typedLine ? "" : " hero-sim-typed-line-empty"}`}>
                {typedLine || " "}
                <span className="hero-sim-caret" aria-hidden="true" />
              </p>
            </div>
          </div>

          <div className="hero-sim-section">
            <div className="hero-sim-label-row">
              <span className="hero-sim-label">Your stage</span>
              <span className="hero-sim-stage-note">{stageTitle}</span>
            </div>

            <div className="hero-sim-slider-shell" aria-label="Stage slider preview">
              <div className="hero-sim-slider-track">
                <div className="hero-sim-slider-fill" style={{ width: `${((selectedStageValue - 1) / 4) * 100}%` }} />
                <div className="hero-sim-slider-thumb" style={{ left: `calc(${((selectedStageValue - 1) / 4) * 100}% - 12px)` }} />
              </div>
              <div className="hero-sim-slider-scale" aria-hidden="true">
                {heroDemoStages.map((stage) => {
                  const isActive = stage.mood === selectedStage;
                  return (
                    <div
                      key={stage.mood}
                      className={isActive ? "hero-sim-scale-item hero-sim-scale-item-active" : "hero-sim-scale-item"}
                    >
                      <strong>{stage.value}</strong>
                      <small>{stage.label}</small>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="hero-sim-submit-row">
            <button type="button" className="primary-button hero-sim-submit" disabled>
              {buttonState === "loading" ? "An apple is understanding you..." : "Start with this line"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const description = useMemo(() => "Describe the task you are avoiding, and EmotiGo gives you one believable first step back in.", []);

  return (
    <main className="shell">
      <section className="landing-hero landing-hero-rebuilt">
        <aside className="hero-intro-rail">
          <p className="hero-intro-kicker">Emotigo, your companion</p>

          <div className="hero-intro-apple">
            <AppleCompanion mood="proud" label="Warm completion" />
          </div>

          <div className="hero-intro-copy">
            <p className="hero-intro-description">{description}</p>
            <div className="hero-links hero-intro-actions">
              <Link href="/experience" className="primary-link-button">
                Start the real experience
              </Link>
            </div>
          </div>
        </aside>

        <HeroSimulation />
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
          <h2>The result is a calmer, more believable way back into meaningful work.</h2>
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
    </main>
  );
}
