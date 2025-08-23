'use client';

import React, { useState, useEffect } from 'react';

// Main component for the random name picker application.
const App = () => {
  // Array of names to be picked from.
  const names = ['premmuuu', 'hari', 'rahul', 'shaxchi'];
  const questions = [
    'Do you want poojit 3d model to dance?'
  ];

  // State variables to manage the application's UI and logic.
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [question, setQuestion] = useState('');
  const [selectedName, setSelectedName] = useState('');

  // Function to handle the start button click.
  const handleStart = () => {
    if (isSpinning) return;

    // Reset states
    setShowModal(false);
    setIsSpinning(true);

    // Set a random duration for the spin.
    const spinDuration = 3000 + Math.random() * 2000; // 3 to 5 seconds

    // Calculate a random final index.
    const finalIndex = Math.floor(Math.random() * names.length);

    // This interval creates the spinning effect by cycling through the names.
    const spinInterval = setInterval(() => {
      setSelectedIndex(prevIndex => (prevIndex + 1) % names.length);
    }, 100);

    // After the spin duration, stop the spinning and reveal the result.
    setTimeout(() => {
      clearInterval(spinInterval);
      setIsSpinning(false);
      
      // Stop at the final random name.
      setSelectedIndex(finalIndex);
      setSelectedName(names[finalIndex]);

      // Pick a random question for the modal.
      const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
      setQuestion(randomQuestion);

      // Show the result modal.
      setShowModal(true);
    }, spinDuration);
  };

  // Function to handle the modal's submit button click.
  const handleSubmit = () => {
    // Redirect the user to the home page.
    window.location.href = '/punchtext';
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white p-4">
      <div className="flex w-full max-w-lg flex-col items-center gap-8 rounded-xl bg-gray-800 p-8 shadow-2xl">
        <h1 className="text-4xl font-extrabold text-blue-400">Random Picker</h1>
        
        {/* The "circular ring" name display area. */}
        <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl bg-gray-700 shadow-inner">
          {names.map((name, index) => (
            <div
              key={index}
              className={`absolute transform transition-transform duration-300 ease-in-out
                ${
                  index === selectedIndex
                    ? 'scale-125 opacity-100' // Make the selected name bigger and visible
                    : 'scale-90 opacity-20' // Make other names smaller and translucent
                }
              `}
              style={{
                // This formula positions the names around a circle
                transform: `rotate(${360 / names.length * index}deg) translateX(${isSpinning ? '0' : '0'}) scale(${index === selectedIndex ? '1.25' : '1'})`,
                transition: isSpinning ? 'all 0.1s linear' : 'all 0.5s ease-out',
                display: index === selectedIndex ? 'block' : 'none'
              }}
            >
              <span className={`text-4xl font-bold uppercase transition-all duration-300 ease-in-out
                ${isSpinning ? 'text-white animate-pulse' : 'text-blue-400'}
              `}>
                {name}
              </span>
            </div>
          ))}
        </div>

        {/* Start button. */}
        <button
          onClick={handleStart}
          disabled={isSpinning}
          className={`w-full rounded-full py-4 font-bold text-lg text-white shadow-lg transition-all duration-300
            ${isSpinning
              ? 'bg-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 active:scale-95'
            }
          `}
        >
          {isSpinning ? 'Spinning...' : 'Start'}
        </button>
      </div>

      {/* The result modal. */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
          <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-2xl bg-gray-800 p-8 shadow-2xl transition-all duration-300 animate-fade-in">
            <h2 className="text-3xl font-extrabold text-blue-300">Winner!</h2>
            <div className="h-20 w-20 flex items-center justify-center rounded-full bg-blue-500 text-white font-bold text-xl uppercase animate-pulse">
                {selectedName}
            </div>
            <p className="text-center text-lg">{question}</p>
            <div className="flex w-full items-center justify-center gap-4">
              <input
                type="checkbox"
                id="yes-option"
                readOnly
                checked
                className="form-checkbox h-6 w-6 cursor-pointer text-blue-500 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="yes-option" className="text-xl">
                Yes
              </label>
            </div>
            <button
              onClick={handleSubmit}
              className="w-full rounded-full bg-blue-500 py-3 text-lg font-bold text-white shadow-lg transition-all duration-300 hover:bg-blue-600 active:scale-95"
            >
              Submit
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
