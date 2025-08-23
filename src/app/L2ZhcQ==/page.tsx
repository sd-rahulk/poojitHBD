"use client"
import React, { useState, useEffect, useRef } from "react";
import NetworkBackground from "@/components/network";

// Define the type for a question object
type Question = {
  id: number;
  question: string;
};

// The new list of questions provided by the user
const questions: Question[] = [
  { id: 1, question: "What do you think about this surprise birthday website?" },
  { id: 2, question: "Rate the website from 1–10 😎🔥" },
  { id: 3, question: "What’s your favorite memory with the Z2C gang?" },
  { id: 4, question: "If you had to describe each friend (Rahul, Prem, Hari, Shanxchi, Ninja) in one word, what would it be?" },
  { id: 5, question: "Which Zealous Gaming moment do you think was the most legendary?" },
  { id: 6, question: "What’s one funny thing about Rahul, Prem, Hari, Shanxchi, or Ninja that always makes you laugh?" },
  { id: 7, question: "If you had one superpower for a day, what would you do with it?" },
  { id: 8, question: "Enna question kekarudhu nu theriyala , so hi" },
  { id: 9, question: "What’s your message to the whole Z2C and Zealous Gaming family today?" },
];

export default function QuestionsPage() {
  // State to hold user's answers, keyed by question ID
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  // State to toggle between the form view and the animation view
  const [submitted, setSubmitted] = useState(false);
  // State to show the final hint popup
  const [showHint, setShowHint] = useState(false);
  // State to control the typing animation text
  const [typingText, setTypingText] = useState("");
  // Ref to the text container for auto-scrolling
  const textContainerRef = useRef<HTMLDivElement>(null);
  
  // Check if all answers are filled to enable the submit button
  const allAnswered = questions.every(
    (q) => answers[q.id] && answers[q.id].trim() !== ""
  );

  // useEffect hook to handle the typing animation after submission
  useEffect(() => {
    // Only run this effect if the form has been submitted
    if (!submitted) return;

    // Build the complete text string with all questions and answers
    const allQuestionsText = questions.map(q => {
      const answer = answers[q.id] && answers[q.id].trim() !== ""
        ? answers[q.id]
        : "(No answer)";
      return `Q: ${q.question}\nA: ${answer}\n\n`;
    }).join('');

    let currentIndex = 0;
    // Reset the typing text at the start of the animation
    setTypingText("");

    const interval = setInterval(() => {
      if (currentIndex < allQuestionsText.length) {
        // Append one character at a time to the typingText state
        setTypingText((prev) => (prev ?? "") + allQuestionsText[currentIndex]);
        currentIndex++;
      } else {
        // Once the text is fully typed, clear the interval and show the final hint
        clearInterval(interval);
        setTimeout(() => setShowHint(true), 1000);
      }
    }, 40); // Typing speed in milliseconds

    // Cleanup function to clear the interval if the component unmounts or state changes
    return () => clearInterval(interval);
  }, [submitted, answers]);

  // useEffect to handle auto-scrolling whenever the typing text changes
  useEffect(() => {
    if (textContainerRef.current) {
      // Scroll to the bottom of the container
      textContainerRef.current.scrollTop = textContainerRef.current.scrollHeight;
    }
  }, [typingText]);

  // The main component render
  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 z-50">
      <NetworkBackground />
      <div className="w-full max-w-2xl space-y-8 bg-gray-800 p-6 rounded-lg shadow-xl z-50">
        <h1 className="text-3xl font-semibold text-center text-white">
          📝 Answer These Questions
        </h1>

        {/* This block renders the list of questions and input fields if the form hasn't been submitted */}
        {!submitted && (
          <>
            {questions.map((q) => (
              <div
                key={q.id}
                className="bg-gray-900 p-5 rounded-lg shadow-md border border-gray-700"
              >
                <p className="text-lg font-medium mb-3 text-white">{q.question}</p>
                <input
                  type="text"
                  placeholder="Type your answer here..."
                  value={answers[q.id] || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-600 text-white focus:outline-none focus:border-blue-400"
                />
              </div>
            ))}

            {/* Submit button - only enabled if all answers are filled */}
            <button
              onClick={() => {
                setSubmitted(true);
              }}
              disabled={!allAnswered}
              className={`w-full mt-4 py-3 rounded-lg font-semibold transition ${
                allAnswered
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-gray-600 text-gray-400 cursor-not-allowed"
              }`}
            >
              Submit Answers
            </button>
          </>
        )}
      </div>

      {/* This popup appears when the form is submitted and an animation is in progress */}
      {submitted && !showHint && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div 
            ref={textContainerRef}
            className="bg-gray-800 rounded-lg p-6 text-left w-full max-w-lg animate-fade-in overflow-hidden max-h-screen"
          >
            <pre className="whitespace-pre-line text-lg">{typingText}</pre>
          </div>
        </div>
      )}

      {/* Final Hint popup */}
      {showHint && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="bg-purple-900 rounded-lg p-6 text-center w-full max-w-md animate-fade-in text-white">
            <h2 className="text-2xl font-bold mb-4 animate-pulse">
              🎁 Here’s your hint!
            </h2>
            <p className="text-lg">Encode this string and navigate to it <br />
            /real</p>
            <button
              onClick={() => {
                console.log("Proceeding to next page...");
              }}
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
