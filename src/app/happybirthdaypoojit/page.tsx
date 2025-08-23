"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const loader = new THREE.TextureLoader();

export default function HorrorGame() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"intro" | "playing" | "won" | "lost" | "rules">("intro"); // added rules state

  useEffect(() => {
    if (status !== "playing") return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(4.61, 2.74, 8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.setSize(window.innerWidth, window.innerHeight);

    if (mountRef.current) {
      mountRef.current.innerHTML = "";
      mountRef.current.appendChild(renderer.domElement);
    }

    const controls = new OrbitControls(camera, renderer.domElement);

    class Box extends THREE.Mesh {
      width: number;
      height: number;
      depth: number;
      velocity: { x: number; y: number; z: number };
      gravity: number;
      zAcceleration: boolean;
      right: number;
      left: number;
      bottom: number;
      top: number;
      front: number;
      back: number;
      isGrounded: boolean = false;

      constructor({
        width,
        height,
        depth,
        color = "#00ff00",
        velocity = { x: 0, y: 0, z: 0 },
        position = { x: 0, y: 0, z: 0 },
        zAcceleration = false,
      }: {
        width: number;
        height: number;
        depth: number;
        color?: string;
        velocity?: { x: number; y: number; z: number };
        position?: { x: number; y: number; z: number };
        zAcceleration?: boolean;
      }) {
        super(
          new THREE.BoxGeometry(width, height, depth),
          new THREE.MeshStandardMaterial({ color })
        );

        this.width = width;
        this.height = height;
        this.depth = depth;

        this.position.set(position.x, position.y, position.z);

        this.right = this.position.x + this.width / 2;
        this.left = this.position.x - this.width / 2;
        this.bottom = this.position.y - this.height / 2;
        this.top = this.position.y + this.height / 2;
        this.front = this.position.z + this.depth / 2;
        this.back = this.position.z - this.depth / 2;

        this.velocity = velocity;
        this.gravity = -0.002;
        this.zAcceleration = zAcceleration;
      }

      updateSides() {
        this.right = this.position.x + this.width / 2;
        this.left = this.position.x - this.width / 2;
        this.bottom = this.position.y - this.height / 2;
        this.top = this.position.y + this.height / 2;
        this.front = this.position.z + this.depth / 2;
        this.back = this.position.z - this.depth / 2;
      }

      update(ground: Box) {
        this.updateSides();
        if (this.zAcceleration) this.velocity.z += 0.0003;

        this.position.x += this.velocity.x;
        this.position.z += this.velocity.z;

        this.applyGravity(ground);
      }

      applyGravity(ground: Box) {
        this.velocity.y += this.gravity;

        if (boxCollision({ box1: this, box2: ground })) {
          const friction = 0.5;
          this.velocity.y *= friction;
          this.velocity.y = -this.velocity.y;

          this.position.y = ground.top + this.height / 2;
          this.isGrounded = true;
        } else {
          this.position.y += this.velocity.y;
          this.isGrounded = false;
        }
      }
    }

    function boxCollision({ box1, box2 }: { box1: Box; box2: Box }) {
      const xCollision = box1.right >= box2.left && box1.left <= box2.right;
      const yCollision =
        box1.bottom + box1.velocity.y <= box2.top &&
        box1.top >= box2.bottom;
      const zCollision = box1.front >= box2.back && box1.back <= box2.front;
      return xCollision && yCollision && zCollision;
    }

    const cubeTexture1 = loader.load("./player-face.png");
    const cube = new Box({
      width: 1,
      height: 1,
      depth: 1,
      velocity: { x: 0, y: -0.01, z: 0 },
    });
    cube.material = new THREE.MeshStandardMaterial({ map: cubeTexture1 });
    cube.castShadow = true;
    scene.add(cube);

    const ground = new Box({
      width: 10,
      height: 0.5,
      depth: 50,
      color: "#0369a1",
      position: { x: 0, y: -2, z: 0 },
    });
    ground.receiveShadow = true;
    scene.add(ground);

    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.y = 3;
    light.position.z = 1;
    light.castShadow = true;
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    const keys = {
      a: { pressed: false },
      d: { pressed: false },
      s: { pressed: false },
      w: { pressed: false },
    };

    window.addEventListener("keydown", (event) => {
      switch (event.code) {
        case "KeyA":
          keys.a.pressed = true;
          break;
        case "KeyD":
          keys.d.pressed = true;
          break;
        case "KeyS":
          keys.s.pressed = true;
          break;
        case "KeyW":
          keys.w.pressed = true;
          break;
        case "Space":
          if (cube.isGrounded) {
            cube.velocity.y = 0.08;
          }
          break;
      }
    });

    window.addEventListener("keyup", (event) => {
      switch (event.code) {
        case "KeyA":
          keys.a.pressed = false;
          break;
        case "KeyD":
          keys.d.pressed = false;
          break;
        case "KeyS":
          keys.s.pressed = false;
          break;
        case "KeyW":
          keys.w.pressed = false;
          break;
      }
    });

    const enemies: Box[] = [];
    let frames = 0;
    let spawnRate = 300;
    const startTime = performance.now();

    let animationId: number;

    function endGame(result: "won" | "lost") {
      cancelAnimationFrame(animationId);
      setStatus(result);
    }

    function animate() {
      animationId = requestAnimationFrame(animate);
      renderer.render(scene, camera);

      cube.velocity.x = 0;
      cube.velocity.z = 0;

      if (keys.a.pressed) cube.velocity.x = -0.05;
      else if (keys.d.pressed) cube.velocity.x = 0.05;
      if (keys.s.pressed) cube.velocity.z = 0.05;
      else if (keys.w.pressed) cube.velocity.z = -0.05;

      cube.update(ground);

      if (cube.position.y < -10) {
        endGame("lost");
        return;
      }

      enemies.forEach((enemy) => {
        enemy.update(ground);
        if (boxCollision({ box1: cube, box2: enemy })) {
          endGame("lost");
        }
      });

      if (frames % spawnRate === 0) {
        if (spawnRate > 20) spawnRate -= 7;
        const cubeTexture = loader.load("./face.png");
        const enemy = new Box({
          width: 1,
          height: 1,
          depth: 1,
          position: { x: (Math.random() - 0.5) * 10, y: 0, z: -20 },
          velocity: { x: 0, y: 0, z: 0.005 },
          color: "red",
          zAcceleration: true,
        });
        enemy.material = new THREE.MeshStandardMaterial({ map: cubeTexture });
        enemy.castShadow = true;
        scene.add(enemy);
        enemies.push(enemy);
      }

      // Check win condition
      const elapsed = (performance.now() - startTime) / 1000;
      if (elapsed >= 30) {
        endGame("won");
      }

      frames++;
    }

    animate();

    return () => {
      renderer.dispose();
      scene.clear();
    };
  }, [status]);

  // Rules overlay (used in intro + rules button after game)
  const RulesOverlay = (
    <div className="absolute inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center text-purple-200 text-center z-20 p-6">
      <h1 className="text-4xl font-extrabold mb-4 text-purple-400 animate-pulse">
        🕹 Survival Horror
      </h1>
      <div className="max-w-lg text-lg leading-relaxed text-orange-200 space-y-3">
        <p>
          ⚡ Survive{" "}
          <span className="text-orange-400 font-bold">30 seconds</span> without
          getting caught.
        </p>
        <p>
          🟢 <span className="text-purple-300">W A S D</span> — Move
        </p>
        <p>
          ⬆️ <span className="text-purple-300">Space</span> — Jump
        </p>
        <p>💀 Avoid enemies, don’t fall into the void.</p>
        <p className="text-sm text-purple-400">
          Move your cursor to change the camera
        </p>
      </div>
      <button
        onClick={() => setStatus("playing")}
        className="mt-8 px-6 py-3 bg-gradient-to-r from-purple-600 to-orange-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-transform"
      >
        Start Game
      </button>
    </div>
  );

  return (
    <div className="w-screen h-screen relative">
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} className="w-full h-full bg-black" />

      {/* Intro Screen */}
      {status === "intro" && RulesOverlay}

      {/* Rules screen (accessible from Game Over / Victory) */}
      {status === "rules" && RulesOverlay}

      {/* Game Over Popup */}
      {status === "lost" && (
        <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center text-white text-center z-10">
          <h1 className="text-4xl font-bold mb-4 animate-bounce">💀 Game Over</h1>
          <p className="text-xl">You were caught or fell into the void!</p>
          <div className="mt-6 flex space-x-4">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded"
            >
              Restart
            </button>
            <button
              onClick={() => setStatus("rules")}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded"
            >
              Rules
            </button>
          </div>
        </div>
      )}

      {/* Victory Popup */}
      {status === "won" && (
        <div className="absolute inset-0 bg-green-900 bg-opacity-80 flex flex-col items-center justify-center text-white text-center z-10">
          <h1 className="text-4xl font-bold mb-4 animate-pulse">🎉 You Survived!</h1>
          <p className="text-xl">
            You lasted 30 seconds. Well done! <br />
            <span className="text-lg">
              Encode this and navigate to the next challenge! ✋ <br />
            </span>
            <span className="text-lq">/faq</span>
          </p>
          <div className="mt-6 flex space-x-4">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded"
            >
              Play Again
            </button>
            <button
              onClick={() => setStatus("rules")}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded"
            >
              Rules
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
