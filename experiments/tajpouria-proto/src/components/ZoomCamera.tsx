import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../theme";

export type CameraKeyframe = {
  frame: number;
  scale: number;
  x: number;
  y: number;
};

export const ZoomCamera: React.FC<{
  keyframes: CameraKeyframe[];
  children: React.ReactNode;
}> = ({ keyframes, children }) => {
  const frame = useCurrentFrame();
  const frames = keyframes.map((k) => k.frame);
  const scale = interpolate(
    frame,
    frames,
    keyframes.map((k) => k.scale),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }
  );
  const x = interpolate(
    frame,
    frames,
    keyframes.map((k) => k.x),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }
  );
  const y = interpolate(
    frame,
    frames,
    keyframes.map((k) => k.y),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }
  );

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translate(${x}px, ${y}px) scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      {children}
    </div>
  );
};

export type CursorKeyframe = {
  frame: number;
  x: number;
  y: number;
};

export const Cursor: React.FC<{
  keyframes: CursorKeyframe[];
  clickFrames?: number[];
}> = ({ keyframes, clickFrames = [] }) => {
  const frame = useCurrentFrame();
  const frames = keyframes.map((k) => k.frame);
  const x = interpolate(
    frame,
    frames,
    keyframes.map((k) => k.x),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) }
  );
  const y = interpolate(
    frame,
    frames,
    keyframes.map((k) => k.y),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) }
  );

  // Expanding green ring on click frames (signature @tajpouria cursor feedback)
  const activeClick = clickFrames.find((cf) => frame >= cf && frame <= cf + 14);
  const clickProgress = activeClick !== undefined ? (frame - activeClick) / 14 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {activeClick !== undefined && (
        <div
          style={{
            position: "absolute",
            left: -20,
            top: -20,
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: `2.5px solid ${THEME.green}`,
            transform: `scale(${0.3 + clickProgress * 1.1})`,
            opacity: 1 - clickProgress,
          }}
        />
      )}
      <svg width="30" height="34" viewBox="0 0 24 28" fill="none">
        <path
          d="M3 2L20 14.5L12.5 16L16.5 24.5L13 26L9 17.5L3 22V2Z"
          fill="#ffffff"
          stroke="#000000"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
