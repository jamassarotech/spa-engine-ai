const STEPS = [
  { n: "1", title: "Ask", text: "Type a product or a question in plain words." },
  { n: "2", title: "Research", text: "The agent reads reviews, videos and community threads." },
  { n: "3", title: "Compare stores", text: "It looks up price and stock at every store that sells it." },
  { n: "4", title: "Decide", text: "You get a verdict, the best price, and the sources behind it." },
] as const;

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="max-w-[1180px] mx-auto w-full px-4 sm:px-8 pt-10 pb-14">
      <h2 id="how-it-works" className="text-[26px] font-bold tracking-tight text-primary mb-5">
        How the agent works
      </h2>
      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {STEPS.map((step) => (
          <li key={step.n} className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DBE6FF] text-base font-extrabold text-[#1E3A8A]">
              {step.n}
            </span>
            <span className="block mt-4 text-lg font-bold text-primary">{step.title}</span>
            <span className="block mt-1.5 text-sm leading-normal text-[#475569]">{step.text}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 rounded-xl bg-[#E6ECFA] px-5 py-4 text-sm text-[#1E293B]">
        <strong>Stores are ranked by price, availability and reliability only.</strong>{" "}
        Some links are affiliate links and are always marked. Commission never
        changes the order.
      </p>
    </section>
  );
}
