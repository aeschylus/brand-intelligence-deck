"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

interface Props {
  brandId: string;
}

export default function GatherButton({ brandId }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleGather = async () => {
    setStatus("running");
    setMessage("");

    const res = await fetch(`/api/brands/${brandId}/gather`, { method: "POST" });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStatus("error");
      setMessage(data.error ?? "Gather failed");
      return;
    }

    setStatus("done");
    setMessage("Deck generated successfully.");
    startTransition(() => router.refresh());
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleGather}
        disabled={status === "running" || isPending}
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60 transition-colors"
      >
        {status === "running" || isPending ? (
          <>
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Gathering…
          </>
        ) : (
          "Generate this week's deck"
        )}
      </button>

      {status === "done" && (
        <span className="text-sm text-emerald-600 font-medium">{message}</span>
      )}
      {status === "error" && (
        <span className="text-sm text-red-500">{message}</span>
      )}
    </div>
  );
}
