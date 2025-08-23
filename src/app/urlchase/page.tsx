"use client";

import { useState, useEffect } from "react";

export default function UrlChaseHome() {
  const [currentSlug, setCurrentSlug] = useState("");
  const [stoppedSlug, setStoppedSlug] = useState<string | null>(null);
  const [gameStarted, setGameStarted] = useState(false);

  const generateSlug = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let slug = "";
    for (let i = 0; i < 6; i++) slug += chars[Math.floor(Math.random() * chars.length)];
    return slug;
  };

  const startGame = () => {
    setGameStarted(true);
    const firstSlug = generateSlug();
    setCurrentSlug(firstSlug);
    localStorage.setItem("urlchase_active_slug", firstSlug);
    localStorage.setItem(`urlchase_slug_created_${firstSlug}`, Date.now().toString());
    localStorage.removeItem("urlchase_stopped_slug");

    const interval = setInterval(() => {
      if (localStorage.getItem("urlchase_stopped_slug")) {
        clearInterval(interval);
        setStoppedSlug(localStorage.getItem("urlchase_stopped_slug"));
      } else {
        const newSlug = generateSlug();
        setCurrentSlug(newSlug);
        localStorage.setItem("urlchase_active_slug", newSlug);
        localStorage.setItem(`urlchase_slug_created_${newSlug}`, Date.now().toString());
      }
    }, 5000);
  };

  useEffect(() => {
    const stopped = localStorage.getItem("urlchase_stopped_slug");
    if (stopped) setStoppedSlug(stopped);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
      <h1 className="text-3xl font-bold text-orange-300 mb-6">URL Chase Rules</h1>
      {!gameStarted ? (
        <>
          <p className="text-gray-400 mb-4 max-w-xl text-center">
            When you click Start, a new URL slug will appear every 4 seconds. 
            You must **manually navigate** to the displayed slug and click Stop. 
            Only the currently active slug is allowed — random pages will be blocked!
          </p>
          <button
            onClick={startGame}
            className="px-6 py-3 bg-orange-600 hover:bg-purple-700 rounded-lg text-white font-semibold"
          >
            Start
          </button>
        </>
      ) : (
        <div className="text-center">
          {!stoppedSlug ? (
            <>
              <p className="text-gray-300 mb-2">
                Current slug: <span className="font-mono text-orange-300">{currentSlug}</span>
              </p>
              <p className="text-gray-400">
                Navigate to <span className="font-mono">/{currentSlug}</span> and click Stop!
              </p>
            </>
          ) : (
            <p className="text-green-400 font-bold">
              You stopped the slug: /{stoppedSlug} 🎉
              <br />
              Now navigate to <span className="font-mono">/happybirthdaypoojit</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
