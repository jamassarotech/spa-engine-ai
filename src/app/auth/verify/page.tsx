import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { VerifyClient } from "@/components/auth/VerifyClient";

export const metadata: Metadata = {
  title: "Signing you in",
  robots: { index: false, follow: false },
};

export default function VerifyPage() {
  return (
    <>
      <Header minimal />
      <main
        id="main-content"
        className="min-h-[70vh] flex items-center justify-center px-4"
      >
        <Suspense fallback={null}>
          <VerifyClient />
        </Suspense>
      </main>
    </>
  );
}
