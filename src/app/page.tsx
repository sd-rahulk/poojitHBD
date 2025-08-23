"use client";

import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import NetworkBackground from "@/components/network";

export default function Home() {

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      <Navbar />

      <div className="text-center mt-20">
        <h1 className="text-5xl font-extrabold text-purple-400 drop-shadow-lg sample">
          Welcome to the Birthday Hunt 🎂
        </h1>
        <p className="text-lg text-gray-300 mt-4">
          Play the Game; *Digital craftman(Poojit)*<br />
          Prepare for the unexpected!! <br />
          <span className="text-purple-400">Some games are designed to be as a bug, but beware of the traps!</span>
        </p>
      </div>

      {/* Network Animation */}
      <NetworkBackground />
    </div>
  );
}
