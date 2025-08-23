"use client";

import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";

// Convenience aliases
const {
  Engine,
  Render,
  Runner,
  World,
  Bodies,
  Body,
  Composite,
  Constraint,
  Mouse,
  MouseConstraint,
  Events,
  Vector,
} = Matter;

import NetworkBackground from "@/components/network";


export default function AngryFriend2D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);

  const projectileRef = useRef<Matter.Body | null>(null);
  const slingRef = useRef<Matter.Constraint | null>(null);
  const mouseConstraintRef = useRef<Matter.MouseConstraint | null>(null);

  // Slider controls
  const [angle, setAngle] = useState(45); // degrees
  const [power, setPower] = useState(15); // multiplier

  const [pigsRemaining, setPigsRemaining] = useState(3);
  const [score, setScore] = useState(0);

  // --- CONFIG ---
  const [gameWon, setGameWon] = useState(false);
  const W = 900;
  const H = 600;
  const GROUND_H = 40;

  const SLING_ANCHOR = { x: 160, y: H - 140 };
  const PROJECTILE_RADIUS = 26;

  // Helpers
  const labelPig = "pig";
  const labelBlock = "block";
  const labelProjectile = "projectile";

  const wood = (c = "#9b6b3e") => ({
    fillStyle: c,
    strokeStyle: "#4a2c14",
    lineWidth: 1,
  });

  const spawnProjectile = (engine: Matter.Engine) => {
    if (projectileRef.current) World.remove(engine.world, projectileRef.current);

    const proj = Bodies.circle(SLING_ANCHOR.x, SLING_ANCHOR.y, PROJECTILE_RADIUS, {
      density: 0.004,
      restitution: 0.35,
      friction: 0.2,
      frictionAir: 0.005,
      label: labelProjectile,
      render: {
        sprite: {
          texture: "/friend.png",
          xScale: (PROJECTILE_RADIUS * 2) / 256,
          yScale: (PROJECTILE_RADIUS * 2) / 256,
        },
      },
    });
    projectileRef.current = proj;

    const sling = Constraint.create({
      pointA: { x: SLING_ANCHOR.x, y: SLING_ANCHOR.y },
      bodyB: proj,
      stiffness: 0.02,
      damping: 0.01,
      render: { visible: true, lineWidth: 4, strokeStyle: "#7c3aed" },
    });
    slingRef.current = sling;

    World.add(engine.world, [proj, sling]);
  };

  const buildScene = (engine: Matter.Engine) => {
    const world = engine.world;
    Composite.clear(world, false);

    const ground = Bodies.rectangle(W / 2, H - GROUND_H / 2, W + 200, GROUND_H, {
      isStatic: true,
      render: { fillStyle: "#2e2e2e" },
    });
    const leftWall = Bodies.rectangle(-50, H / 2, 100, H, { isStatic: true, render: { visible: false } });
    const rightWall = Bodies.rectangle(W + 50, H / 2, 100, H, { isStatic: true, render: { visible: false } });
    const ceiling = Bodies.rectangle(W / 2, -50, W, 100, { isStatic: true, render: { visible: false } });

    World.add(world, [ground, leftWall, rightWall, ceiling]);

    // pigs
    const pigs = [
      Bodies.rectangle(650, H - 80, 54, 54, {
        label: labelPig,
        chamfer: { radius: 6 },
        render: {
          sprite: { texture: "/pig.png", xScale: 54 / 256, yScale: 54 / 256 },
        },
      }),
      Bodies.rectangle(700, H - 80, 54, 54, {
        label: labelPig,
        chamfer: { radius: 6 },
        render: {
          sprite: { texture: "/pig.png", xScale: 54 / 256, yScale: 54 / 256 },
        },
      }),
      Bodies.rectangle(675, H - 130, 54, 54, {
        label: labelPig,
        chamfer: { radius: 6 },
        render: {
          sprite: { texture: "/pig.png", xScale: 54 / 256, yScale: 54 / 256 },
        },
      }),
    ];

    // blocks
    const blocks = [
      Bodies.rectangle(670, H - 120, 140, 18, { label: labelBlock, chamfer: { radius: 2 }, render: wood() }),
      Bodies.rectangle(670, H - 160, 18, 80, { label: labelBlock, chamfer: { radius: 2 }, render: wood() }),
      Bodies.rectangle(670, H - 200, 140, 18, { label: labelBlock, chamfer: { radius: 2 }, render: wood() }),
    ];

    World.add(world, [...pigs, ...blocks]);

    setPigsRemaining(pigs.length);

    // projectile
    spawnProjectile(engine);
  };

  const removePig = (engine: Matter.Engine, pig: Matter.Body) => {
    try {
      World.remove(engine.world, pig);
      setPigsRemaining((n) => n - 1);
      setScore((s) => s + 100);
    } catch {}
  };

  useEffect(() => {
    if (!hostRef.current) return;

    const engine = Engine.create();
    engine.gravity.y = 1.0;
    engineRef.current = engine;

    const render = Render.create({
      element: hostRef.current,
      engine,
      options: {
        width: W,
        height: H,
        wireframes: false,
        background: "#0b0b12",
        pixelRatio: typeof window !== "undefined" ? window.devicePixelRatio : 1,
      },
    });
    renderRef.current = render;

    const runner = Runner.create();
    runnerRef.current = runner;

    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.04, damping: 0.02, render: { visible: false } },
    });
    mouseConstraintRef.current = mouseConstraint;
    World.add(engine.world, mouseConstraint);

    buildScene(engine);

    Events.on(mouseConstraint, "enddrag", (event: any) => {
      if (!projectileRef.current || !slingRef.current) return;
      if (event.body && event.body.id === projectileRef.current.id) {
        World.remove(engine.world, slingRef.current!);
        slingRef.current = null;
      }
    });

    Events.on(engine, "collisionStart", (event) => {
      const pairs = event.pairs;
      for (const p of pairs) {
        const { bodyA, bodyB } = p;
        if ((bodyA.label === labelPig && bodyB.label === labelProjectile) ||
            (bodyB.label === labelPig && bodyA.label === labelProjectile)) {
          removePig(engine, bodyA.label === labelPig ? bodyA : bodyB);
        }
      }
    });

    Render.run(render);
    Runner.run(runner, engine);

    return () => {
      Render.stop(render);
      Runner.stop(runner);
      if (engine.world) Composite.clear(engine.world, false);
      Engine.clear(engine);
      render.canvas.remove();
      (render as any).textures = {};
    };
  }, []);

  // Respawn projectile
  // Respawn projectile if stopped or offscreen
useEffect(() => {
  const engine = engineRef.current;
  if (!engine) return;
  let t: any;

  const tick = () => {
    const proj = projectileRef.current;
    if (!proj) {
      // Spawn new one if pigs remain
      spawnProjectile(engine);
      t = setTimeout(tick, 500);
      return;
    }

    // Check if projectile is offscreen or almost stopped
    const offscreen =
      proj.position.x < -100 ||
      proj.position.x > W + 100 ||
      proj.position.y < -100 ||
      proj.position.y > H + 100;

    const speed = Vector.magnitude(proj.velocity);
    const resting = speed < 0.2;

    if (offscreen || resting) {
      try {
        if (slingRef.current) {
          World.remove(engine.world, slingRef.current);
          slingRef.current = null;
        }
        World.remove(engine.world, proj);
      } catch {}
      projectileRef.current = null;

      // Spawn new one at slingshot
      spawnProjectile(engine);
    }

    t = setTimeout(tick, 500);
  };

  tick();
  return () => clearTimeout(t);
}, [pigsRemaining]);
useEffect(() => {
  if (pigsRemaining <= 0) {
    setGameWon(true); // triggers popup
  }
}, [pigsRemaining]);


  const restart = () => {
    setScore(0);
    setPigsRemaining(3);
    buildScene(engineRef.current!);
  };

  // Fire projectile using slider
  const fireProjectile = () => {
    const proj = projectileRef.current;
    const engine = engineRef.current;
    if (!proj || !engine) return;

    const rad = (angle * Math.PI) / 180;
    const vel = { x: Math.cos(rad) * power, y: -Math.sin(rad) * power };
    Body.setVelocity(proj, vel);

    if (slingRef.current) {
      World.remove(engine.world, slingRef.current);
      slingRef.current = null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-black text-white sample">

      {/* <NetworkBackground /> */}
      <div className="absolute inset-0 pointer-events-none">
  <NetworkBackground />
</div>

      {/* HUD */}
      <div className="w-full max-w-[960px] flex flex-col md:flex-row items-start md:items-center justify-between px-4 py-3 gap-2 md:gap-6">
        <div className="text-xl font-semibold text-purple-300">Angry Friend Poojit</div>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-6">
          <div>Pigs: <span className="text-emerald-400">{pigsRemaining}</span></div>
          <div>Score: <span className="text-cyan-400">{score}</span></div>
          <button
            onClick={restart}
            className="px-3 py-1.5 rounded-md bg-purple-600 transition button"
          >
            Restart
          </button>
        </div>
      </div>
      {gameWon && (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 sample">
    <div className="max-w-md w-full mx-4 p-6 rounded-2xl border border-purple-500 bg-gradient-to-b from-[#0b0b12] to-[#1a1127]">
      <h2 className="text-2xl font-bold text-purple-300 mb-3 z-50">🎉 You cleared all pigs!</h2>
      <p className="text-gray-200 mb-4">Here’s your clue to the hidden page:</p>
      <div className="p-3 rounded-lg bg-black/50 border border-purple-700 mb-4">
        <p className="font-mono text-purple-200">
          <span className="opacity-75">Clue:</span> Decode this Base64 string and prepend “/” →{" "}
          <span className="underline decoration-dotted">aGlkZGVu</span>
        </p>
      </div>
      <button
        onClick={() => setGameWon(false)}
        className="w-full mt-1 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700"
      >
        Continue
      </button>
    </div>
  </div>
)}

      {/* Canvas */}
      <div
        ref={hostRef}
        className="relative w-[900px] h-[600px] rounded-xl overflow-hidden border border-orange-700"
      />

      {/* Sliders */}
      <div className="w-[900px] flex flex-col md:flex-row items-center justify-between mt-4 gap-4 px-2">
        <div className="flex flex-col items-center">
          <label>Angle ({angle}°)</label>
          <input
            type="range"
            min={10}
            max={80}
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="w-48"
          />
        </div>
        <div className="flex flex-col items-center">
          <label>Power ({power})</label>
          <input
            type="range"
            min={5}
            max={30}
            value={power}
            onChange={(e) => setPower(Number(e.target.value))}
            className="w-48"
          />
        </div>
        <button
          onClick={fireProjectile}
          className="px-4 py-2 rounded-lg bg-purple-600 button"
        >
          Launch
        </button>
      </div>

      <div className="mt-3 text-sm text-gray-400 max-w-[900px]">
        Adjust angle and power using sliders. Press "Launch" to fire the Poojit face. Knock down all pigs to score points.
      </div>
    </div>
    
  );
  
}
