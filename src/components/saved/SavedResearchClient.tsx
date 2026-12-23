"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { useSignInHref } from "@/components/auth/useSignInHref";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { TrustIndicator } from "@/components/shared/TrustIndicator";
import { listSaved, savedItemHref, unsaveItem } from "@/lib/api/saved";
import { formatLastUpdated } from "@/lib/utils/formatDate";
import type { SavedItem } from "@/types/api";

function absoluteUrl(path: string): string {
  return `${window.location.origin}${path}`;
}

function SavedCard({
  item,
  onDelete,
}: {
  item: SavedItem;
  onDelete: (item: SavedItem) => void;
}) {
  const [note, setNote] = useState<string | null>(null);
  const href = savedItemHref(item);

  async function share() {
    const url = absoluteUrl(href);
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("Link copied");
    } catch {
      // Sharing cancelled or blocked: nothing to do
    }
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Badge>{item.type === "report" ? "Research Report" : "Product"}</Badge>
      </div>
      <h2 className="text-xl font-semibold text-primary leading-snug">
        <Link href={href} className="hover:text-accent transition-colors">
          {item.title}
        </Link>
      </h2>
      {item.verdict && (
        <p className="text-secondary text-sm line-clamp-3">{item.verdict}</p>
      )}
      {item.type === "report" && item.confidence && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-secondary">
          <TrustIndicator confidence={item.confidence} />
          <span className="text-border">•</span>
          <span>{item.sourceCount ?? 0} {item.sourceCount === 1 ? "source" : "sources"}</span>
          {item.lastUpdated && (
            <>
              <span className="text-border">•</span>
              <span>{formatLastUpdated(item.lastUpdated)}</span>
            </>
          )}
        </div>
      )}
      <div className="flex items-center gap-4 pt-2 border-t border-border text-sm">
        <button
          type="button"
          onClick={share}
          className="font-medium text-primary hover:text-accent transition-colors"
        >
          Share
        </button>
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="font-medium text-danger hover:underline"
        >
          Delete
        </button>
        {note && (
          <span role="status" className="text-secondary">
            {note}
          </span>
        )}
      </div>
    </Card>
  );
}

export function SavedResearchClient() {
  const { user, isLoading: authLoading } = useAuth();
  const signInHref = useSignInHref();
  const [items, setItems] = useState<SavedItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setItems(await listSaved());
    } catch {
      setError("Could not load your saved research.");
    }
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  async function remove(item: SavedItem) {
    try {
      await unsaveItem(item.type, item.slug);
      setItems((current) =>
        (current ?? []).filter((i) => !(i.type === item.type && i.slug === item.slug)),
      );
    } catch {
      setError("Could not delete that item. Try again.");
    }
  }

  if (authLoading) {
    return <p className="text-secondary">Loading...</p>;
  }

  if (!user) {
    return (
      <div className="py-16 text-center">
        <p className="text-secondary mb-4">Sign in to see your saved research.</p>
        <Link
          href={signInHref}
          className="px-6 py-3 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors font-medium"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {error}
        </p>
      )}
      {items === null && !error && <p className="text-secondary">Loading...</p>}
      {items && items.length === 0 && (
        <div className="py-16 text-center">
          <h2 className="text-2xl font-semibold text-primary mb-3">
            Nothing saved yet
          </h2>
          <p className="text-secondary mb-6">
            Save a Research Report or Product and it will show up here.
          </p>
          <Link
            href="/"
            className="px-6 py-3 bg-accent text-white rounded-xl hover:bg-accent-hover transition-colors font-medium"
          >
            Start researching
          </Link>
        </div>
      )}
      {items && items.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <SavedCard key={`${item.type}:${item.slug}`} item={item} onDelete={remove} />
          ))}
        </div>
      )}
    </>
  );
}
