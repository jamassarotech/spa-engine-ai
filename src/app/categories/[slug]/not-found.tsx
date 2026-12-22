import { Header } from "@/components/layout/Header";
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <Header minimal />
      <main
        id="main-content"
        className="min-h-screen bg-background flex items-center justify-center px-4"
      >
        <div className="max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-primary mb-3">
            Category Not Found
          </h1>
          <p className="text-base text-secondary mb-8">
            We don&apos;t have a Category with this name.
          </p>
          <Link href="/" className="text-accent hover:text-accent-hover font-medium">
            Back to search
          </Link>
        </div>
      </main>
    </>
  );
}
