"use client";

import dynamic from "next/dynamic";

const Ballpit = dynamic(
  () => import("@/app/_components/ui/ballpit").then((module) => module.Ballpit),
  { ssr: false },
);

// WebGL needs hex values: these mirror the primary and secondary theme colors
const VARIANTS = {
  pile: {
    className: "inset-y-0 w-1/2 mask-l-from-50%",
    colors: ["#ffa200", "#ffc857", "#1e4fa8", "#ffa200", "#f4f8ff"],
    gravity: 0.5,
    count: 16,
  },
  float: {
    className: "top-0 h-1/2 w-3/5 mask-l-from-50%",
    colors: ["#ffa200", "#ffc857", "#0b2a66", "#fff0d1"],
    gravity: -0.3,
    count: 14,
  },
} as const;

export function HighlightSpheres({
  variant,
}: {
  variant: keyof typeof VARIANTS;
}) {
  const { className, colors, gravity, count } = VARIANTS[variant];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute right-0 -z-10 ${className}`}
    >
      <Ballpit
        colors={[...colors]}
        count={count}
        gravity={gravity}
        material="gloss"
        minSize={1}
        maxSize={2.4}
        cursorSize={1}
        wallBounce={0.5}
        bounce={0.4}
        grab={false}
        clickEffect="none"
      />
    </div>
  );
}
