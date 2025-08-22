"use client";
import { useEffect, useState } from "react";

export default function HiddenButtonGame() {
  const [buttons, setButtons] = useState<{x:number,y:number,vx:number,vy:number,id:number}[]>([{x:100,y:100,vx:2,vy:2,id:1}]);
  const [score, setScore] = useState(0);
  const [showRules, setShowRules] = useState(true);
  const [gameWon, setGameWon] = useState(false);

  const W = typeof window !== "undefined" ? window.innerWidth : 900;
  const H = typeof window !== "undefined" ? window.innerHeight : 600;

  function buttonscount() {
    return 100;
  }
  
  // Move buttons every tick
  useEffect(() => {
    if (gameWon) return;
    const interval = setInterval(() => {
      setButtons((prev) => {
        const newButtons = prev.map(b => {
          let {x,y,vx,vy} = b;
          x += vx;
          y += vy;
          let hit = false;
          if(x<0 || x>W-80){ vx*=-1; hit=true; }
          if(y<0 || y>H-80){ vy*=-1; hit=true; }
          return {...b,x,y,vx,vy,hit};
        });

        // Check hits to multiply buttons
        const hitAny = newButtons.find(b=>b.hit);
        if(hitAny && newButtons.length < buttonscount()) {
          const id = Math.max(...newButtons.map(b=>b.id))+1;
          newButtons.push({x:Math.random()*(W-80), y:Math.random()*(H-80), vx:2, vy:2, id, hit:false});
        }

        // reset hit flags
        return newButtons.map(b=>({...b,hit:false}));
      });
    }, 20);
    return ()=>clearInterval(interval);
  }, [gameWon]);

  // Handle background clicks
  const handleBackgroundClick = (e:any) => {
    if(e.target.id!=="bouncy-btn") setScore(s=>Math.max(0,s-1));
  }

  // Handle button click
  const handleButtonClick = () => {
    setScore(s=>s+1);
  }

  useEffect(() => {
    if(score>=10) setGameWon(true);
  }, [score]);

  return (
    <div className="w-screen h-screen relative bg-black text-white overflow-hidden" onClick={handleBackgroundClick}>
      {/* Rules overlay */}
      {showRules && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gradient-to-b from-[#0b0b12] to-[#1a1127] p-6 rounded-2xl border border-purple-500 max-w-md text-center">
            <h2 className="text-2xl font-bold text-purple-300 mb-4">🕹 Hidden Button Rules</h2>
            <p className="text-gray-200 mb-4">
              1. Only click the orange bouncing button.<br/>
              2. Each click adds 1 point.<br/>
              3. Clicking anywhere else subtracts 1 point.<br/>
              4. Reach 10 points to unlock the next hidden page.<br/>
              5. Your PC may get crashed as the buttons render.
            </p>
            <button onClick={()=>setShowRules(false)} className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700">Start Game</button>
          </div>
        </div>
      )}

      {/* Bouncing buttons */}
      {buttons.map(b=>(
        <button
          key={b.id}
          id="bouncy-btn"
          onClick={(e)=>{e.stopPropagation(); handleButtonClick();}}
          style={{position:"absolute", top:b.y, left:b.x, width:80, height:80, borderRadius:16}}
          className="bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-lg"
        >
          {score}
        </button>
      ))}

      {/* Win popup */}
      {gameWon && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="max-w-md w-full mx-4 p-6 rounded-2xl border border-purple-500 bg-gradient-to-b from-[#0b0b12] to-[#1a1127]">
            <h2 className="text-2xl font-bold text-purple-300 mb-3">🎉 You unlocked the hidden page!</h2>
            <p className="text-gray-200">Go to the next secret route now!, Decode this L3RvcGNj</p>
          </div>
        </div>
      )}
    </div>
  );
}
