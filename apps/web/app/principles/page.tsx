import { principles } from "@/lib/content/site-content";

export default function PrinciplesPage() {
  return (
    <main className="shell narrow-shell">
      <section className="panel">
        <span className="eyebrow">Principles</span>
        <h1>Why EmotiGo treats a hard start as emotional friction, not just weak execution.</h1>
        <div className="stack">
          {principles.map((item) => (
            <article key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
