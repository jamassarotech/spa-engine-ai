import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <>
      <Header minimal />
      <main
        id="main-content"
        className="min-h-[70vh] flex items-center justify-center px-4"
      >
        <SignInForm />
      </main>
    </>
  );
}
