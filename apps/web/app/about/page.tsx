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

export default function AboutPage() {
  return (
    <main className="shell">
      <section className="page-hero">
        <div className="section-copy">
          <span className="eyebrow">About</span>
          <h1>EmotiGo is a companion for the moment before momentum exists.</h1>
          <p className="muted">
            This page brings together the mechanism and the use cases: how the loop works,
            what kinds of stuck moments it reads well, and why the product feels different from ordinary task tools.
          </p>
        </div>
      </section>

      <section className="showcase-section">
        <div className="section-copy">
          <span className="eyebrow">How it works</span>
          <h2>It does not explain productivity from a distance. It softens a hard start step by step.</h2>
        </div>
        <div className="feature-triptych">
          {productClaims.map((item) => (
            <article className="feature-panel" key={item.title}>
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
    </main>
  );
}
