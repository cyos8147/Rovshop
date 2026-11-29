"use client";

import { useRef, useState, type PointerEvent } from "react";
import { LogoMark } from "@/components/Logo";

// The big OSCAR emblem on the home page: a violet disc with a light sweep,
// rings with a gold and a violet arc turning around it, a gentle float, a
// tilt that follows the pointer, and a flash when tapped.
// Everything stops for people who ask for reduced motion.
export function HeroEmblem({ art }: { art?: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [zaps, setZaps] = useState<number[]>([]);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -dy * 16, y: dx * 16 });
  }

  function zap() {
    const id = Date.now();
    setZaps((z) => [...z, id]);
    setTimeout(() => setZaps((z) => z.filter((v) => v !== id)), 800);
  }

  return (
    <div
      ref={box}
      onPointerMove={move}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      onClick={zap}
      className="relative aspect-square w-full cursor-pointer select-none [perspective:900px]"
      aria-hidden
    >
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out [transform-style:preserve-3d]"
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        {/* Soft glow behind the disc */}
        <div className="absolute inset-[12%] animate-glow rounded-full bg-violet/40 blur-3xl motion-reduce:animate-none" />

        {/* Outer ring with a turning gold arc and a spark at its head */}
        <div className="absolute inset-0 rounded-full border border-border/80" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow motion-reduce:animate-none">
          <circle cx="50" cy="50" r="49.5" fill="none" stroke="rgb(var(--gold))" strokeWidth="0.9" strokeLinecap="round" pathLength={100} strokeDasharray="22 100" />
          <circle cx="50" cy="0.5" r="1.3" fill="rgb(var(--gold))" />
        </svg>

        {/* Inner ring with a violet arc turning the other way */}
        <div className="absolute inset-[5%] rounded-full border border-border/70" />
        <svg viewBox="0 0 100 100" className="absolute inset-[5%] h-[90%] w-[90%] animate-spin-slower motion-reduce:animate-none">
          <circle cx="50" cy="50" r="49.4" fill="none" stroke="rgb(var(--violet-soft))" strokeWidth="1" strokeLinecap="round" pathLength={100} strokeDasharray="12 38" strokeOpacity="0.8" />
        </svg>

        {/* The disc */}
        <div className="absolute inset-[11%] overflow-hidden rounded-full bg-[radial-gradient(circle_at_32%_28%,#8f62ff,#5a24e0_55%,#26096f)] shadow-[0_30px_60px_-26px_rgb(var(--violet)/0.9),inset_0_2px_0_rgba(255,255,255,0.25),inset_0_-12px_30px_rgba(10,0,40,0.45)] [transform:translateZ(30px)]">
          {art ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={art} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-[19%] animate-float motion-reduce:animate-none">
              <LogoMark white className="h-full w-full drop-shadow-[0_12px_18px_rgba(20,0,80,0.5)]" />
            </div>
          )}
          {/* A band of light sweeping across, like the flash of the bolt */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 animate-shine bg-gradient-to-r from-transparent via-white/30 to-transparent motion-reduce:hidden" />
        </div>

        {/* Tap: a ring bursts out from the disc */}
        {zaps.map((id) => (
          <div key={id} className="pointer-events-none absolute inset-[11%] animate-zap rounded-full border-2 border-gold" />
        ))}
      </div>
    </div>
  );
}
