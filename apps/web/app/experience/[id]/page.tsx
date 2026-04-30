import { ExperienceShell } from "@/features/experience/experience-shell";

export default async function ExperienceSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main className="shell">
      <ExperienceShell sessionId={id} />
    </main>
  );
}
