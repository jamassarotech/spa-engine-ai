import Link from "next/link";
import { slugify } from "@/lib/utils/slugify";

/** Starter questions: each link starts a fresh search for that question. */
export function StarterQuestions({ questions }: { questions: string[] }) {
  if (questions.length === 0) return null;
  return (
    <section aria-labelledby="starter-questions" className="mb-10">
      <h2
        id="starter-questions"
        className="text-xs font-semibold uppercase tracking-wide text-[color:var(--cat-muted)] mb-3"
      >
        Start with a question
      </h2>
      <ul className="flex flex-wrap gap-2 sm:gap-3">
        {questions.map((q) => (
          <li key={q}>
            <Link
              href={`/q/${slugify(q)}?fresh=true`}
              className="inline-block rounded-full border border-[color:var(--cat-border)] bg-[color:var(--cat-surface)] px-4 py-2 text-sm sm:text-base text-[color:var(--cat-text)] hover:bg-[color:var(--cat-surface-hover)] hover:border-[color:var(--cat-accent)] transition-smooth"
            >
              {q}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
