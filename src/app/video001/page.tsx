"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import dynamic from "next/dynamic";

type Vec3 = [number, number, number];

const Canvas = dynamic(
  async () => (await import("@react-three/fiber")).Canvas,
  { ssr: false }
);
const useFrame = dynamic(
  async () => (await import("@react-three/fiber")).useFrame,
  { ssr: false }
) as unknown as typeof import("@react-three/fiber").useFrame;
const PerspectiveCamera = dynamic(
  async () => (await import("@react-three/drei")).PerspectiveCamera,
  { ssr: false }
);
import { useGLTF } from "@react-three/drei";
import { useAnimations } from "@react-three/drei";
const Html = dynamic(
  async () => (await import("@react-three/drei")).Html,
  { ssr: false }
);

// ---------------- Disco Background ----------------
function DiscoBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const spots = Array.from({ length: 60 }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 50 + Math.random() * 160,
      life: Math.random() * 1,
      speed: 0.005 + Math.random() * 0.02,
      hue: Math.floor(Math.random() * 360),
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, h);

      for (const s of spots) {
        s.life += s.speed;
        const alpha = 0.04 + 0.08 * (0.5 + 0.5 * Math.sin(s.life * Math.PI * 2));
        const rr = s.r * (0.7 + 0.3 * Math.sin(s.life * 3.14));
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rr);
        grad.addColorStop(0, `hsla(${s.hue},100%,60%,${alpha})`);
        grad.addColorStop(1, "hsla(0,0%,0%,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, rr, 0, Math.PI * 2);
        ctx.fill();

        s.x += Math.sin(s.life) * 0.3;
        s.y += Math.cos(s.life * 0.9) * 0.3;

        if (s.x < -100 || s.x > w + 100 || s.y < -100 || s.y > h + 100) {
          s.x = Math.random() * w;
          s.y = Math.random() * h;
        }

        if (Math.random() < 0.01)
          s.hue = (s.hue + Math.floor(Math.random() * 120)) % 360;
      }

      raf = requestAnimationFrame(draw);
    };

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 -z-10 block" />;
}

// ---------------- 3D Rig ----------------
function ModelRig({ activeIndex }: { activeIndex: number }) {
  const targets = useMemo(
    () => [
      { pos: [0, -1.2, 6] as Vec3, rot: [0, 0.3, 0] as Vec3 },
      { pos: [1.2, -1.4, 7] as Vec3, rot: [0.2, -0.5, 0] as Vec3 },
      { pos: [-1.0, -1.3, 7] as Vec3, rot: [0.0, 0.5, 0] as Vec3 },
      { pos: [0.8, -1.0, 6.8] as Vec3, rot: [0.15, -0.35, 0] as Vec3 },
    ],
    []
  );
  const target = targets[activeIndex] ?? targets[0];
  const groupRef = useRef<any>(null);
  const _useFrame = (useFrame as any);

  interface Target {
    pos: Vec3;
    rot: Vec3;
  }

  interface Group {
    position: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
  }

  _useFrame((_: any, delta: number) => {
    const g = groupRef.current as Group | null;
    if (!g) return;
    g.position.x += (target.pos[0] - g.position.x) * delta * 3;
    g.position.y += (target.pos[1] - g.position.y) * delta * 3;
    g.position.z += (target.pos[2] - g.position.z) * delta * 3;
    g.rotation.x += (target.rot[0] - g.rotation.x) * delta * 3;
    g.rotation.y += (target.rot[1] - g.rotation.y) * delta * 3;
    g.rotation.z += (target.rot[2] - g.rotation.z) * delta * 3;
    g.position.y += Math.sin(performance.now() / 700) * 0.0008;
  });

  return <group ref={groupRef} position={[0, -1.2, 6]} />;
}
function AnimatedModel({
  url = "/poojit.glb",
  activeIndex,
  onLoaded,
}: {
  url?: string;
  activeIndex: number;
  onLoaded?: () => void;
}) {
  const gltf: any = (useGLTF as any)(url);
  const groupRef = useRef<any>(null);

  const { actions } = (useAnimations as any)(gltf.animations, groupRef);

  const animNames = useMemo(() => Object.keys(actions || {}), [actions]);
  const prevAction = useRef<any>(null);

  useEffect(() => {
    if (!actions || animNames.length === 0) return;

    let clipName: string | null = null;
    if (activeIndex === 0) clipName = animNames[0];
    else if (activeIndex === 1) clipName = animNames[1] || animNames[0];
    else if (activeIndex === 2) clipName = animNames[2] || animNames[0];

    if (clipName && actions[clipName]) {
      const action = actions[clipName];
      if (prevAction.current && prevAction.current !== action) {
        prevAction.current.fadeOut(0.3);
      }
      action.reset().fadeIn(0.4).play();
      prevAction.current = action;
    }

    onLoaded?.();
  }, [activeIndex, actions, animNames, onLoaded]);

  // disco lights
  const [hue, setHue] = useState(0);
  useFrame(() => setHue((h) => (h + 0.2) % 360));

  return (
    <>
      <group ref={groupRef} position={[0, -1.5, 0]}>
  <primitive object={gltf.scene} scale={1.2} />
</group>

      <ambientLight intensity={0.7} />
      <pointLight
        position={[-3, 2, 2]}
        intensity={1.2}
        color={`hsl(${(hue + 120) % 360},100%,60%)`}
      />
      <pointLight
        position={[3, -1, 3]}
        intensity={1.2}
        color={`hsl(${(hue + 240) % 360},100%,60%)`}
      />
    </>
  );
}

(AnimatedModel as any).preload = (useGLTF as any).preload;


// ---------------- Loader ----------------
function LoaderOverlay({ show }: { show: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.6 }}
      className={`fixed inset-0 z-40 flex items-center justify-center bg-black ${
        show ? "" : "invisible"
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-white/10 border-t-white" />
        <p className="text-white/80">loading birthday magic…</p>
      </div>
    </motion.div>
  );
}

// ---------------- Section ----------------
function Section({
  id,
  kicker,
  title,
  children,
  onEnter,
}: {
  id: string;
  kicker: string;
  title: string;
  children?: React.ReactNode;
  onEnter?: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { amount: 0.4 });

  useEffect(() => {
    if (inView) onEnter?.();
  }, [inView, onEnter]);

  return (
    <section
      id={id}
      ref={ref}
      className="relative z-10 flex min-h-screen items-center justify-center px-6 py-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 40, filter: "blur(6px)" }}
        animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
        transition={{ duration: 0.8 }}
        className="mx-auto w-full max-w-5xl text-center"
      >
        <p className="mb-2 text-xs tracking-[0.25em] text-white/60">{kicker}</p>
        <h2 className="text-5xl font-semibold md:text-7xl bg-gradient-to-b from-pink-200 to-purple-300 bg-clip-text text-transparent">
          {title}
        </h2>
        <div className="mt-6 text-lg text-white/80">{children}</div>
      </motion.div>
    </section>
  );
}

// ---------------- Gallery ----------------
function GallerySection({
  id,
  title,
  images,
  onEnter,
}: {
  id: string;
  title: string;
  images: string[];
  onEnter?: () => void;
}) {
  return (
    <Section id={id} kicker="MEMORIES" title={title} onEnter={onEnter}>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">
        {images.map((src, i) => (
          <motion.div
            key={i}
            whileHover={{ rotate: 6, scale: 1.05 }}
            className="overflow-hidden rounded-2xl border border-white/10"
          >
            <img src={src} alt="" className="w-full h-full object-cover" />
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

// ---------------- Page ----------------
export default function BirthdayPage() {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(true);

  useEffect(() => setLoaded(false), []);
  const onModelLoaded = () => setLoaded(true);

  return (
    <main className="relative min-h-screen bg-black text-white">
      <DiscoBackground />

      <div className="fixed top-1/4 left-4 z-0 w-[300px] h-[400px]">
  <Canvas gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
    <Suspense
      fallback={
        <Html center>
          <div className="text-white/70">loading 3D…</div>
        </Html>
      }
    >
      <PerspectiveCamera makeDefault fov={25} position={[0, 0, 6]} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 5, 2]} intensity={2} />
      <fog attach="fog" args={["#000", 8, 22]} />

      {/* keep model persistent, no remounts */}
      <ModelRig activeIndex={active} />
      <AnimatedModel
        key="birthday-model"   // fixed key = no remounts
        url="/poojit.glb"
        activeIndex={active}
        onLoaded={onModelLoaded}
      />
    </Suspense>
  </Canvas>
</div>


      <LoaderOverlay show={!loaded} />

      <header className="fixed top-0 z-20 w-full border-b border-white/10 bg-black/30 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="text-lg font-bold">
            🎂 Happy Birthday <span className="text-pink-400">Poojit</span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm">
          </nav>
        </div>
      </header>

      <div className="relative z-10">
        <Section
          id="hero"
          kicker="BIRTHDAY • 01"
          title="Happy Birthday Poojit 🎉"
          onEnter={() => setActive(0)}
        >
          Wishing you a year as magical and bright as these disco lights ✨
        </Section>

        <Section
          id="wishes"
          kicker="BIRTHDAY • 02"
          title="A Year of Joy Awaits"
          onEnter={() => setActive(1)}
        >
          May your days be filled with laughter, love, and unforgettable memories 💖
        </Section>

        <GallerySection
          id="gallery1"
          title="Childhood Moments"
          onEnter={() => setActive(2)}
          images={["/pics/1.jpg", "/pics/2.jpg", "/pics/3.jpg"]}
        />

        <GallerySection
          id="gallery2"
          title="Friends Forever"
          onEnter={() => setActive(2)}
          images={["/pics/4.jpg", "/pics/5.jpg", "/pics/6.jpg"]}
        />

        <GallerySection
          id="gallery3"
          title="Fun & Crazy Times"
          onEnter={() => setActive(2)}
          images={["/pics/7.jpg", "/pics/8.jpg", "/pics/9.jpg"]}
        />

        <Section
          id="closing"
          kicker="BIRTHDAY • 03"
          title="🎂 Make a Wish!"
          onEnter={() => setActive(3)}
        >
          Here’s to another year of smiles, surprises, and endless happiness 🥂
        </Section>
        <Section
          id="banner"
          kicker="BIRTHDAY • 04"
          title="🎉 Celebrate with Us!"
        >
          <button className="bg-pink-500 text-white py-2 px-4 rounded" onClick={() => {window.location.href='/photos.html'}}>
            Join the Celebration
          </button>
        </Section>

        <footer className="border-t border-white/10 bg-black/40 py-10 text-center text-white/60">
          Made with ❤️ for Poojit’s Birthday
        </footer>

      </div>
    </main>
  );
}
