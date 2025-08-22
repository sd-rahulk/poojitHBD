"use client";

import React, { useState, useEffect } from "react";
import NetworkBackground from "@/components/network";

type Question = {
  id: number;
  question: string;
  options: string[];
};

const questions: Question[] = [
  {
    id: 1,
    question: "What is your favorite color?",
    options: ["Red", "Blue", "Green", "Yellow"],
  },
  {
    id: 2,
    question: "Which animal do you like most?",
    options: ["Dog", "Cat", "Lion", "Elephant"],
  },
  {
    id: 3,
    question: "Choose a hobby",
    options: ["Reading", "Gaming", "Traveling", "Cooking"],
  },
  {
    id: 4,
    question: "What’s your favorite season?",
    options: ["Spring", "Summer", "Autumn", "Winter"],
  },
  {
    id: 5,
    question: "Pick a superpower",
    options: ["Invisibility", "Flight", "Time Travel", "Super Strength"],
  },
];

export default function QuestionsPage() {
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [typingText, setTypingText] = useState("");

  const allAnswered = questions.every((q) => answers[q.id]);

  // Typing animation effect
  useEffect(() => {
  if (!submitted) return;

  if (displayIndex >= questions.length) {
    const timeout = setTimeout(() => setShowHint(true), 1000);
    return () => clearTimeout(timeout);
  }

  const question = questions[displayIndex];
  const answer = answers[question.id] ?? "(No answer)";
  const fullText = `Q: ${question.question}\nA: ${answer}\n\n`;

  let currentIndex = 0;
  setTypingText("");

  const interval = setInterval(() => {
    if (currentIndex < fullText.length) {
      setTypingText((prev) => prev + fullText[currentIndex]);
      currentIndex++;
    } else {
      clearInterval(interval);
      setTimeout(() => {
        setDisplayIndex((prev) => prev + 1);
      }, 1500);
    }
  }, 40);

  return () => clearInterval(interval);
}, [displayIndex, submitted]);
  return (
    
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 z-50">
        <NetworkBackground />
<div className="w-full max-w-2xl space-y-8 bg-gray-800 p-6 rounded-lg shadow-xl z-50">
  <h1 className="text-3xl font-semibold text-center text-white">
    📝 Answer These Questions
  </h1>

  {questions.map((q) => (
    <div
      key={q.id}
      className="bg-gray-900 p-5 rounded-lg shadow-md border border-gray-700"
    >
      <p className="text-lg font-medium mb-3 text-white">{q.question}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {q.options.map((opt) => (
          <label
            key={opt}
            className={`flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg transition border ${
              answers[q.id] === opt
                ? "bg-blue-600 border-blue-400 text-white"
                : "bg-gray-800 border-gray-600 hover:border-blue-300"
            }`}
          >
            <input
              type="radio"
              name={`q-${q.id}`}
              value={opt}
              checked={answers[q.id] === opt}
              onChange={() =>
                setAnswers((prev) => ({ ...prev, [q.id]: opt }))
              }
              className="accent-blue-500"
            />
            {opt}
          </label>
        ))}
      </div>
      <hr className="my-6 border-gray-700" />

    </div>
  ))}

  <button
    disabled={!allAnswered}
    onClick={() => {
      setSubmitted(true);
      setDisplayIndex(0);
    }}
    className={`w-full mt-4 py-3 rounded-lg font-semibold transition ${
      allAnswered
        ? "bg-green-600 hover:bg-green-700 text-white"
        : "bg-gray-600 text-gray-300 cursor-not-allowed"
    }`}
  >
    Submit Answers
  </button>
</div>



      {/* Popup for submitted answers */}
      {submitted && !showHint && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 text-left w-full max-w-lg animate-fade-in">
            <pre className="whitespace-pre-line text-lg">{typingText}</pre>
          </div>
        </div>
      )}

      {/* Final Hint popup */}
      {showHint && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="bg-purple-900 rounded-lg p-6 text-center w-full max-w-md animate-fade-in text-white">
            <h2 className="text-2xl font-bold mb-4 animate-pulse">🎁 Here’s your hint!</h2>
            <p className="text-lg">Use your answers wisely in the next level...</p>
            <button
              onClick={() => alert("Proceeding to next page...")}
              className="mt-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
    
  );
}
