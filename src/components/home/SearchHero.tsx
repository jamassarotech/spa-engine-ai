import { SearchBar } from "@/components/search/SearchBar";
import { ExampleQueries } from "./ExampleQueries";

export function SearchHero() {
  return (
    <div className="w-full max-w-[980px] mx-auto text-center px-4 sm:px-8 pt-12 sm:pt-[72px] pb-6">
      <p className="mb-4 text-[13px] font-bold tracking-[0.08em] uppercase text-accent-hover">
        Agentic shopping research
      </p>
      <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold text-primary text-balance leading-[1.08] tracking-[-0.03em]">
        Ask anything. Our agent
        <br className="hidden sm:block" /> finds the best buy.
      </h1>
      <p className="mt-5 mx-auto max-w-[620px] text-lg leading-relaxed text-[#475569]">
        It reads the reviews and videos, checks every store for the price, and
        tells you where to buy. No sponsored rankings.
      </p>

      <div className="mt-9">
        <SearchBar autoFocus />
      </div>

      <ExampleQueries />
    </div>
  );
}
