"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";


export default function PunchPage() {
    const [timeLeft, setTimeLeft] = useState(10);
    const router = useRouter();
  const text = "🎉 Happy Birthday Poojit! 🎉";

  // Store spark positions (to avoid SSR hydration mismatch)
  const [sparks, setSparks] = useState<{ top: string; left: string }[]>([]);

  useEffect(() => {
    const positions = Array.from({ length: 30 }).map(() => ({
      top: `${50 + Math.random() * 80 - 40}%`,
      left: `${50 + Math.random() * 80 - 40}%`,
    }));
    setSparks(positions);
  }, []);
  useEffect(() => {
    if (timeLeft <= 0) {
      alert("Time's up! Redirecting...");
      router.push("/video001"); // 👈 change this to your target route
      return;
    }

    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-black overflow-hidden relative">
        <div className="absolute top-4 right-6 text-white text-lg font-semibold">
      {timeLeft}
    </div>
      {/* Spark particles */}
      <div className="absolute inset-0 pointer-events-none">
        {sparks.map((pos, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-purple-500 rounded-full"
            initial={{
              top: "50%",
              left: "50%",
              scale: 0,
              opacity: 1,
            }}
            animate={{
              top: pos.top,
              left: pos.left,
              scale: [0, 1.5, 0],
              opacity: [1, 0.8, 0],
            }}
            transition={{
              duration: 1.2,
              delay: i * 0.05,
              repeat: Infinity,
              repeatDelay: 2,
            }}
          />
        ))}
      </div>

      {/* Punch-in letters */}
      <h1 className="text-white text-5xl md:text-7xl font-bold text-center flex gap-1 flex-wrap font-sans">
        {Array.from(text).map((char, i) => (
          <motion.span
            key={i}
            initial={{ scale: 6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              duration: 0.6,
              delay: i * 0.1, // stagger effect
              ease: [0.22, 1, 0.36, 1],
            }}
            className="drop-shadow-[0_0_20px_rgba(168,85,247,0.9)]"
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </h1>
    </div>
  );
}
