"use client";
import { useState, useEffect } from "react";

const faces = [
  "/friend.png",
  "/friend1.png",
  "/friend2.png",
  "/friend3.png",
  "/friend4.png",
  "/friend5.png",
  "/friend6.png",
  "/friend1.jpg",
];

type CardType = {
  id: number;
  face: string;
  flipped: boolean;
  matched: boolean;
};

export default function MemoryMock() {
  const [cards, setCards] = useState<CardType[]>([]);
  const [first, setFirst] = useState<CardType | null>(null);
  const [second, setSecond] = useState<CardType | null>(null);
  const [disabled, setDisabled] = useState(false);
  const [score, setScore] = useState(0);
  const [gameWon, setGameWon] = useState(false);

  useEffect(() => {
    const doubled = [...faces, ...faces]
      .map((face, idx) => ({ id: idx, face, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5);
    setCards(doubled);
  }, []);

  const handleClick = (card: CardType) => {
    if (disabled || card.flipped || card.matched) return;

    setCards((prev) =>
      prev.map((c) => (c.id === card.id ? { ...c, flipped: true } : c))
    );

    if (!first) setFirst(card);
    else if (!second) setSecond(card);
  };

  useEffect(() => {
    if (first && second) {
      setDisabled(true);
      if (first.face === second.face) {
        setCards((prev) =>
          prev.map((c) => (c.face === first.face ? { ...c, matched: true } : c))
        );
        setScore((s) => s + 1);
        setTimeout(resetTurn, 500);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === first.id || c.id === second.id
                ? { ...c, flipped: false }
                : c
            )
          );
          resetTurn();
        }, 1000);
      }
    }
  }, [first, second]);

  const resetTurn = () => {
    setFirst(null);
    setSecond(null);
    setDisabled(false);
  };

  useEffect(() => {
    if (cards.length && cards.every((c) => c.matched)) setGameWon(true);
  }, [cards]);

  function download() {
    const link = document.createElement("a");
    link.href = "/hint.txt"; // file stored in public/
    link.download = "hint.txt";
    link.click();
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
      <h1 className="text-2xl font-bold text-orange-300 mb-4">Memory Mock</h1>
      <div className="grid grid-cols-4 gap-3 perspective-1000">
        {cards.map((card) => (
          <div
            key={card.id}
            className={`w-24 h-24 cursor-pointer perspective-1000`}
            onClick={() => handleClick(card)}
          >
            <div
              className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                card.flipped || card.matched ? "rotate-y-180" : ""
              }`}
            >
              {/* Front Face */}
              <div className="absolute w-full h-full backface-hidden bg-orange-900 rounded-lg flex items-center justify-center text-white text-xl font-bold">
                ?
              </div>
              {/* Back Face */}
              <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-white rounded-lg flex items-center justify-center">
                <img
                  src={card.face}
                  className="w-20 h-20 object-cover rounded-lg"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-orange-300 text-lg font-semibold">
        Score: {score}
      </div>

      {gameWon && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="p-6 rounded-2xl border border-purple-500 bg-gradient-to-b from-[#0b0b12] to-[#1a1127]">
            <h2 className="text-2xl font-bold text-purple-300 mb-3">🎉 You won!</h2>
            <p className="text-gray-200 mb-4">
              Here’s your clue for the next hidden page:
            </p>
            <div className="p-3 rounded-lg bg-black/50 border border-purple-700">
              <p className="font-mono text-purple-200">
                <span className="opacity-75">Clue:</span> Decode this Base64 Text file →{" "}
                <span className="underline decoration-dotted" onClick={download}>Download file</span>
              </p>
            </div>
          </div>
        </div>
      )}
      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}
