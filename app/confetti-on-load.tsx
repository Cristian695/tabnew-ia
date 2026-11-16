"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Purely decorative, so it is loaded after hydration instead of shipping in the
// initial bundle. A failed chunk load must not break the whole page.
const Confetti = dynamic(
  () =>
    import("react-confetti").catch(() => ({
      default: () => null,
    })),
  { ssr: false },
);

type ViewportSize = { width: number; height: number };

export default function ConfettiOnLoad() {
  const [size, setSize] = useState<ViewportSize | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frame = 0;

    function updateSize() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const width = window.innerWidth;
        const height = window.innerHeight;

        setSize((prev) =>
          prev && prev.width === width && prev.height === height
            ? prev
            : { width, height },
        );
      });
    }

    updateSize();
    window.addEventListener("resize", updateSize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  if (!size) {
    return null;
  }

  return (
    <Confetti
      width={size.width}
      height={size.height}
      numberOfPieces={400}
      recycle={false}
      style={{ position: "fixed", top: 0, left: 0, zIndex: 10 }}
    />
  );
}
