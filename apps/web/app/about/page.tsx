import { FlowPreview } from "@/features/site/flow-preview";

const pageRoles = [
  {
    title: "Home",
    detail: "Shows the tone of the product and the first doorway into it."
  },
  {
    title: "Experience",
    detail: "Runs the real loop: one line, one read, one move, then the next response."
  },
  {
    title: "My state",
    detail: "Keeps the return traces, honors, and memory surface that build over time."
  }
];

const trustNotes = [
  {
    title: "Best for",
    detail: "Moments when you know the task matters but the first touch-point feels too heavy, vague, or emotionally noisy."
  },
  {
    title: "Not for",
    detail: "Deep project planning, long-term task management, or situations where a full therapeutic or clinical response is needed."
  },
  {
    title: "Current memory",
    detail: "The site remembers return patterns and session traces so the next entry can feel more familiar, not more judgmental."
  }
];

export default function AboutPage() {
  return (
    <main className="shell">
      <section className="about-hero-stack">
        <div className="section-copy">
          <span className="eyebrow">About</span>
          <h1 className="about-title">EmotiGo is a companion for the hard first touch.</h1>
          <p className="muted">
            It is built for the moment when you know what matters, but the doorway into it suddenly feels too heavy to touch directly.
          </p>
        </div>

        <article className="panel soft-panel">
          <span className="eyebrow">Product definition</span>
          <h2>It does not manage your whole life. It helps you re-enter one meaningful task.</h2>
          <p className="muted">
            The product reads friction, offers one believable move, and keeps a light memory of what helped you return.
          </p>
        </article>
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">Page roles</span>
          <h2>Each page shows one layer of the same product.</h2>
        </div>
        <div className="pathway-grid">
          {pageRoles.map((item) => (
            <article className="preview-card" key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase-section">
        <FlowPreview />
      </section>

      <section className="showcase-section compact-showcase">
        <div className="section-copy">
          <span className="eyebrow">Boundaries</span>
          <h2>It is precise on purpose.</h2>
          <p className="muted">
            The product is strongest when the problem is emotional entry friction, not when the problem needs a full planner or a deeper care system.
          </p>
        </div>
        <div className="pathway-grid">
          {trustNotes.map((item) => (
            <article className="preview-card" key={item.title}>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="showcase-section compact-showcase">
        <article className="panel soft-panel state-cta-panel">
          <span className="eyebrow">Next step</span>
          <div className="state-cta-content">
            <div className="state-cta-copy">
              <h2>If this definition feels right, the useful next page is Experience.</h2>
              <p className="muted">That is where the product stops describing itself and starts responding to a real line.</p>
            </div>
            <div className="hero-links state-cta-actions">
              <a href="/experience" className="primary-link-button">
                Open experience
              </a>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
