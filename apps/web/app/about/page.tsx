import { FlowPreview } from "@/features/site/flow-preview";
import { UseCaseSwitcher } from "@/features/site/use-case-switcher";

const productClaims = [
  {
    title: "One clean return loop",
    detail: "Check-in, friction reading, one move, did_it or still_hard, summary, then memory."
  },
  {
    title: "still_hard belongs in the design",
    detail: "The product is built to soften the doorway again, not to punish a start that still feels too heavy."
  },
  {
    title: "The apple is part of the logic",
    detail: "Its five states are not decorative. They tell the user what kind of entrance the product believes is needed."
  }
];

const productOutcomes = [
  {
    title: "The user feels met before being corrected",
    detail: "The first emotional read lowers self-judgment, so the product starts by understanding instead of demanding."
  },
  {
    title: "The first move stays touchable",
    detail: "Micro actions are intentionally small enough to make contact feel believable, not performative."
  },
  {
    title: "Memory makes the next return gentler",
    detail: "The loop stores what kind of doorway worked, so the next session can meet the user faster."
  }
];

export default function AboutPage() {
  return (
    <main className="shell">
      <section className="me-hero-grid">
        <div className="section-copy">
          <span className="eyebrow">About</span>
          <h1>EmotiGo is a companion for the moment before momentum exists.</h1>
          <p className="muted">
            This page brings together the mechanism and the use cases: how the loop works, what kinds of stuck moments it reads well, and why the product feels different from ordinary task tools.
          </p>
        </div>

        <article className="panel soft-panel">
          <span className="eyebrow">Product shape</span>
          <h2>It is built for the hard first touch, not for the polished middle of a productive day.</h2>
          <p className="muted">
            The product is most useful in the minute when you know something matters but the doorway into it suddenly feels too heavy, too vague, or too charged.
          </p>
        </article>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">What the product is doing</span>
          <h2>It does not explain productivity from a distance. It softens a hard start step by step.</h2>
        </div>
        <div className="pathway-grid">
          {productClaims.map((item) => (
            <article className="preview-card" key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">What changes when it works</span>
          <h2>The goal is not to squeeze out output. It is to make re-entry feel warm, believable, and repeatable.</h2>
        </div>
        <div className="loop-glance-grid">
          {productOutcomes.map((item) => (
            <article className="journey-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase-section">
        <FlowPreview />
      </section>

      <section className="showcase-section">
        <div className="section-copy">
          <span className="eyebrow">Use cases</span>
          <h2>It is especially good at the moments when the doorway feels heavier than it should.</h2>
          <p className="muted">
            Heavy starts, soft restarts, vague entry points, and anxious task contact all need slightly different help.
          </p>
        </div>
        <UseCaseSwitcher />
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">Where to continue</span>
          <h2>If this picture feels right, the next useful thing is the loop itself.</h2>
          <p className="muted">
            Home shows the doorway, Experience lets you run it for real, and My state starts turning repeated sessions into remembered support.
          </p>
        </div>
        <div className="pathway-grid">
          <article className="preview-card">
            <strong>Home</strong>
            <p>See the emotional stage language and understand how the product frames the first contact.</p>
          </article>
          <article className="preview-card">
            <strong>Experience</strong>
            <p>Run the actual loop and watch the first frozen read separate from the live, ongoing state panels.</p>
          </article>
          <article className="preview-card">
            <strong>My state</strong>
            <p>See what the product can start remembering about your doorway once a few return traces exist.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
