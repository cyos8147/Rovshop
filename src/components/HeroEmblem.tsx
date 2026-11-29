"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

// Paints a layer in the shape of the OSCAR emblem (the white SVG used as a mask).
const SHAPE: CSSProperties = {
  WebkitMask: "url(/logo-mark-white.svg) center / contain no-repeat",
  mask: "url(/logo-mark-white.svg) center / contain no-repeat",
};

// The big OSCAR emblem on the home page, free-standing (no disc): a violet
// emblem over a gold echo of itself, a soft glow, a band of light sweeping
// across it, a gentle float, a 3D tilt toward the pointer (the layers shift
// against each other) and a bright flash when tapped.
// Everything stops for people who ask for reduced motion.
export function HeroEmblem({ art }: { art?: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [flash, setFlash] = useState(0);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -dy * 18, y: dx * 18 });
  }

  return (
    <div
      ref={box}
      onPointerMove={move}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      onClick={() => setFlash(Date.now())}
      className="relative aspect-square w-full cursor-pointer select-none [perspective:900px]"
      aria-hidden
    >
      <div className="absolute inset-0 animate-float motion-reduce:animate-none">
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out [transform-style:preserve-3d]"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
          {art ? (
            // Artwork chosen in admin settings, shown as a tilted card.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={art}
              alt=""
              className="absolute inset-[6%] h-[88%] w-[88%] rounded-3xl object-cover shadow-[0_30px_60px_-24px_rgb(var(--violet)/0.8)] [transform:translateZ(30px)]"
            />
          ) : (
            <>
              {/* Glow in the emblem's shape (the blur sits on the wrapper so the mask doesn't clip it) */}
              <div className="absolute inset-[4%] animate-glow blur-2xl motion-reduce:animate-none">
                <div className="absolute inset-0 bg-violet" style={SHAPE} />
              </div>
              {/* Gold echo, set back and offset */}
              <div className="absolute inset-0 bg-gold [transform:translate3d(4%,4%,-20px)]" style={SHAPE}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-black/25" />
              </div>
              {/* The emblem, brought forward */}
              <div
                key={flash}
                className={`absolute inset-0 [transform:translateZ(40px)] ${flash ? "animate-flash" : ""}`}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-[#3d0fc4] via-[#7440ff] to-[#c9a2ff]" style={SHAPE} />
                {/* Fixed sheen on the upper edges */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-transparent to-transparent" style={SHAPE} />
                {/* Light sweeping across, like the flash of the bolt */}
                <div className="absolute inset-0 overflow-hidden" style={SHAPE}>
                  <div className="absolute inset-y-0 left-0 w-1/2 animate-shine bg-gradient-to-r from-transparent via-white/70 to-transparent motion-reduce:hidden" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
