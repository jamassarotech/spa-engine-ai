import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { SavedResearchClient } from "@/components/saved/SavedResearchClient";

export const metadata: Metadata = {
  title: "Saved Research",
  robots: { index: false, follow: false },
};

export default function SavedPage() {
  return (
    <>
      <Header minimal />
      <main id="main-content" className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-page-title font-bold text-primary mb-8">
            Saved Research
          </h1>
          <SavedResearchClient />
        </div>
      </main>
    </>
  );
}
