import * as motion from "motion/react-client";
import type { Variants } from "motion/react";
import React, { useEffect, useRef, useState } from "react";

/** ---------- Data ---------- */
const food: [string, number, number][] = [
  ["🍅", 340, 10],
  ["🍊", 20, 40],
  ["🍋", 60, 90],
  ["🍐", 80, 120],
  ["🍏", 100, 140],
  ["🫐", 205, 245],
  ["🍆", 260, 290],
  ["🍇", 290, 320],
];

/** ---------- Variants ---------- */
const cardVariants: Variants = {
  offscreen: { y: 300 },
  onscreen: {
    y: 50,
    rotate: -10,
    transition: { type: "spring", bounce: 0.4, duration: 0.8 },
  },
};

/** ---------- Helper ---------- */
const hue = (h: number) => `hsl(${h}, 100%, 50%)`;

/** ---------- Main component ---------- */
export default function ScrollTriggered() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Respect reduced motion preference
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // compute active index on scroll / resize
  useEffect(() => {
    let rafId = 0;
    let ticking = false;

    function computeActive() {
      const viewportCenter = window.innerHeight / 2;
      let bestIndex = 0;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (let i = 0; i < cardRefs.current.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + rect.height / 2;
        const dist = Math.abs(cardCenter - viewportCenter);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestIndex = i;
        }
      }

      setActiveIndex((prev) => (prev === bestIndex ? prev : bestIndex));
      ticking = false;
    }

    function onScrollOrResize() {
      if (prefersReducedMotion) return; // short-circuit: don't animate if user prefers reduced motion
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(computeActive);
      }
    }

    // initial compute
    onScrollOrResize();

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className="mx-auto my-24 max-w-[500px] w-full pb-24"
      style={{ margin: "100px auto", maxWidth: 500 }}>
      {food.map(([emoji, hueA, hueB], i) => (
        <Card
          key={emoji}
          i={i}
          emoji={emoji}
          hueA={hueA}
          hueB={hueB}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          isActive={i === activeIndex}
          prefersReducedMotion={prefersReducedMotion}
        />
      ))}
    </div>
  );
}

/** ---------- Card component (forwardRef so parent can measure) ---------- */
type CardProps = {
  emoji: string;
  hueA: number;
  hueB: number;
  i: number;
  isActive: boolean;
  prefersReducedMotion: boolean;
};

const clipPathValue = `path("M 0 303.5 C 0 292.454 8.995 285.101 20 283.5 L 460 219.5 C 470.085 218.033 480 228.454 480 239.5 L 500 430 C 500 441.046 491.046 450 480 450 L 20 450 C 8.954 450 0 441.046 0 430 Z")`;

/**
 * forwardRef type for HTMLDivElement
 */
const Card = React.forwardRef<HTMLDivElement | null, CardProps>(
  ({ emoji, hueA, hueB, i, isActive, prefersReducedMotion }, ref) => {
    const background = `linear-gradient(306deg, ${hue(hueA)}, ${hue(hueB)})`;

    // If user prefers reduced motion, never animate (always show final position)
    const finalVariant = prefersReducedMotion
      ? "onscreen"
      : isActive
      ? "onscreen"
      : "offscreen";

    return (
      <motion.div
        // container that holds splash + card; used for layout/overflow
        className={`card-container-${i} relative overflow-hidden flex justify-center items-center pt-5 -mb-[120px]`}
        style={{
          overflow: "hidden",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          paddingTop: 20,
          marginBottom: -120,
        }}>
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background,
            clipPath: clipPathValue,
          }}
        />

        <motion.div
          // this is the element we measure with the parent ref
          ref={ref}
          className="z-10 flex justify-center items-center rounded-[20px] bg-gray-50"
          style={{
            width: 300,
            height: 430,
            fontSize: 164,
            transformOrigin: "10% 60%",
            boxShadow:
              "0 0 1px hsl(0deg 0% 0% / 0.075), 0 0 2px hsl(0deg 0% 0% / 0.075), 0 0 4px hsl(0deg 0% 0% / 0.075), 0 0 8px hsl(0deg 0% 0% / 0.075), 0 0 16px hsl(0deg 0% 0% / 0.075)",
          }}
          variants={cardVariants}
          initial="offscreen"
          animate={finalVariant}>
          {emoji}
        </motion.div>
      </motion.div>
    );
  }
);
Card.displayName = "Card";

// import * as motion from "motion/react-client";
// import type { Variants } from "motion/react";

// export default function ScrollTriggered() {
//   return (
//     <div className="mx-auto my-24 max-w-[500px] w-full pb-24">
//       {food.map(([emoji, hueA, hueB], i) => (
//         <Card i={i} emoji={emoji} hueA={hueA} hueB={hueB} key={emoji} />
//       ))}
//     </div>
//   );
// }

// interface CardProps {
//   emoji: string;
//   hueA: number;
//   hueB: number;
//   i: number;
// }

// function Card({ emoji, hueA, hueB, i }: CardProps) {
//   const background = `linear-gradient(306deg, ${hue(hueA)}, ${hue(hueB)})`;

//   // clipPath kept as inline because it's a long SVG path string
//   const clip = `path("M 0 303.5 C 0 292.454 8.995 285.101 20 283.5 L 460 219.5 C 470.085 218.033 480 228.454 480 239.5 L 500 430 C 500 441.046 491.046 450 480 450 L 20 450 C 8.954 450 0 441.046 0 430 Z")`;

//   return (
//     <motion.div
//       className={`card-container-${i} relative overflow-hidden flex justify-center items-center pt-5 -mb-[120px]`}
//       initial="offscreen"
//       whileInView="onscreen"
//       viewport={{ amount: 0.8 }}>
//       {/* splash background fills the card container and uses clipPath + dynamic gradient */}
//       <div
//         className="absolute inset-0"
//         style={{
//           background,
//           clipPath: clip,
//         }}
//         aria-hidden
//       />

//       {/* main card: use Tailwind for most properties, inline for dynamic or unusual ones */}
//       <motion.div
//         className="z-10 flex justify-center items-center rounded-[20px] bg-gray-50"
//         style={{
//           width: 300, // Tailwind arbitrary size bloat can be avoided with inline for fixed px sizes
//           height: 430,
//           fontSize: 164,
//           transformOrigin: "10% 60%",
//           boxShadow:
//             "0 0 1px hsl(0deg 0% 0% / 0.075), 0 0 2px hsl(0deg 0% 0% / 0.075), 0 0 4px hsl(0deg 0% 0% / 0.075), 0 0 8px hsl(0deg 0% 0% / 0.075), 0 0 16px hsl(0deg 0% 0% / 0.075)",
//         }}
//         variants={cardVariants}>
//         {emoji}
//       </motion.div>
//     </motion.div>
//   );
// }

// const cardVariants: Variants = {
//   offscreen: {
//     y: 300,
//   },
//   onscreen: {
//     y: 50,
//     rotate: -10,
//     transition: {
//       type: "spring",
//       bounce: 0.4,
//       duration: 0.8,
//     },
//   },
// };

// const hue = (h: number) => `hsl(${h}, 100%, 50%)`;

// /** Data */
// const food: [string, number, number][] = [
//   ["🍅", 340, 10],
//   ["🍊", 20, 40],
//   ["🍋", 60, 90],
//   ["🍐", 80, 120],
//   ["🍏", 100, 140],
//   ["🫐", 205, 245],
//   ["🍆", 260, 290],
//   ["🍇", 290, 320],
// ];
