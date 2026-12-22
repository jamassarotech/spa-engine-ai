import { Header } from "@/components/layout/Header";

/**
 * Loading State for Query Page
 * Displayed while the saved report is fetched (a fresh search shows its own live progress)
 */
export default function Loading() {
  return (
    <>
      <Header minimal />
      <main id="main-content" className="min-h-screen bg-background py-8">
        <div
          className="flex flex-col items-center justify-center min-h-[400px] gap-4"
          role="status"
        >
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-secondary">Opening the report...</p>
        </div>
      </main>
    </>
  );
}
