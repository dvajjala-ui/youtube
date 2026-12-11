import React from "react";
import { THEME } from "../theme";

type MacWindowProps = {
  title?: string;
  url?: string;
  tabs?: { label: string; active?: boolean }[];
  width?: number;
  height?: number;
  children: React.ReactNode;
};

export const MacWindow: React.FC<MacWindowProps> = ({
  title,
  url,
  tabs,
  width = 1040,
  height = 590,
  children,
}) => {
  return (
    <div
      style={{
        width,
        height,
        backgroundColor: THEME.surface,
        border: `1.5px solid ${THEME.border}`,
        borderRadius: 14,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 28px 90px rgba(0, 0, 0, 0.85)",
        fontFamily: THEME.fontSans,
        color: THEME.text,
      }}
    >
      {/* Top window chrome */}
      <div
        style={{
          height: 44,
          backgroundColor: THEME.surfaceElevated,
          borderBottom: `1px solid ${THEME.border}`,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#ff5f56" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#ffbd2e" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27c93f" }} />
        </div>
        {tabs && tabs.length > 0 ? (
          <div style={{ display: "flex", gap: 4, marginLeft: 8 }}>
            {tabs.map((tab, i) => (
              <div
                key={i}
                style={{
                  padding: "6px 14px",
                  borderRadius: "8px 8px 0 0",
                  fontSize: 13,
                  fontWeight: tab.active ? 600 : 400,
                  backgroundColor: tab.active ? THEME.surface : "transparent",
                  color: tab.active ? THEME.text : THEME.muted,
                  border: tab.active ? `1px solid ${THEME.border}` : "none",
                  borderBottom: "none",
                }}
              >
                {tab.label}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ flex: 1, textAlign: "center", fontSize: 13, color: THEME.muted, fontWeight: 500 }}>
            {title}
          </div>
        )}
      </div>

      {/* Optional browser URL bar */}
      {url && (
        <div
          style={{
            height: 40,
            backgroundColor: "#141416",
            borderBottom: `1px solid ${THEME.border}`,
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            gap: 12,
          }}
        >
          <span style={{ color: THEME.muted, fontSize: 14, letterSpacing: 4 }}>← → ↻</span>
          <div
            style={{
              flex: 1,
              height: 28,
              borderRadius: 8,
              backgroundColor: "#0c0c0e",
              border: `1px solid ${THEME.border}`,
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              gap: 8,
              fontFamily: THEME.fontMono,
              fontSize: 13,
              color: "#d4d4d8",
            }}
          >
            <span style={{ color: THEME.amber, fontSize: 12 }}>🔒</span>
            <span>{url}</span>
          </div>
        </div>
      )}

      {/* Body */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
    </div>
  );
};
