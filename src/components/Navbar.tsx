"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="p-4 flex justify-between items-center bg-black/70 fixed w-full top-0 z-50">
      <h1 className="text-2xl font-bold text-purple-400 sample">Birthday Hunt 🎉</h1>
      <Link
        href="/game"
        className="cursor-pointer text-blue-400 hover:text-purple-300 transition"
      >
        Birthday Game
      </Link>
    </nav>
  );
}
