"use client";
import dynamic from "next/dynamic";
import type { CanvasProps } from "@react-three/fiber";
import { Suspense, type ReactNode } from "react";
import { useInView, useWebGL } from "@/lib/hooks";

// Keep three.js out of the initial bundle.
const Canvas = dynamic(() => import("@react-three/fiber").then((m) => m.Canvas), { ssr: false });

/**
 * Lazy WebGL stage: mounts the canvas only once it nears the viewport, pauses
 * rendering when offscreen (frameloop "never"), caps DPR, and renders a static
 * fallback when WebGL is unavailable.
 */
export default function Stage({
  children,
  fallback,
  className = "",
  camera,
  dpr = [1, 1.75],
  ...rest
}: {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
} & Omit<CanvasProps, "children">) {
  const { ref, inView, seen } = useInView<HTMLDivElement>("300px");
  const webgl = useWebGL();
  return (
    <div ref={ref} className={`absolute inset-0 ${className}`}>
      {webgl === false && fallback}
      {webgl && seen && (
        <Canvas
          dpr={dpr}
          camera={camera}
          frameloop={inView ? "always" : "never"}
          gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
          {...rest}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      )}
    </div>
  );
}
