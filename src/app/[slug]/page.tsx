"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function UrlChaseSlug() {
  const params = useParams();
  const slugParam = params.slug;
  const slug: string | null = typeof slugParam === "string" ? slugParam : null;

  const [canStop, setCanStop] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!slug) return;

    // Get the current active slug and its creation timestamp
    const activeSlug = localStorage.getItem("urlchase_active_slug");
    const createdTimeStr = localStorage.getItem(
      `urlchase_slug_created_${activeSlug}`
    );
    const createdTime = createdTimeStr ? Number(createdTimeStr) : 0;
    const now = Date.now();

    // Only allow stop if this page's slug matches the active slug and time is within 4s
    if (slug === activeSlug && now - createdTime <= 5000) {
      setCanStop(true);
    } else {
      setCanStop(false);
      setMessage("Invalid or expired slug! ⛔");
    }
  }, [slug]);

  const handleStop = () => {
    if (!slug) return;
    localStorage.setItem("urlchase_stopped_slug", slug);
    setMessage("You stopped the slug! 🎉");
    setCanStop(false);
  };

  if (!slug) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-400">
        Invalid slug!
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
      <h1 className="text-3xl font-bold text-orange-300 mb-6">Slug Page</h1>
      <p className="text-gray-300 mb-4">
        Slug: <span className="font-mono text-orange-300">{slug}</span>
      </p>

      {canStop ? (
        <button
          onClick={handleStop}
          className="px-6 py-3 bg-orange-600 hover:bg-orange-700 rounded-lg text-white font-semibold"
        >
          Stop
        </button>
      ) : (
        <p className="text-red-400 font-bold">{message}</p>
      )}
    </div>
  );
}
