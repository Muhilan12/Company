import React, { useState, useEffect } from "react";

const ProjectAnalytics: React.FC = () => {
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  const barData = [
    { day: "S", height: 70, type: "striped" },
    { day: "M", height: 90, type: "solid", color: "#1f7a4d" },
    { day: "T", height: 80, type: "solid", color: "#6fd3a3", hasTooltip: true, tooltipValue: "74%" },
    { day: "W", height: 100, type: "solid", color: "#0f4d2f" },
    { day: "T", height: 85, type: "striped" },
    { day: "F", height: 75, type: "striped" },
    { day: "S", height: 90, type: "striped" },
  ];

  const [containerWidth, setContainerWidth] = useState(420);
  const [isMobile, setIsMobile] = useState(false);

  // Handle responsiveness
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      // Adjust container width based on screen size
      if (width < 480) {
        setContainerWidth(width - 40); // Full width minus padding
      } else if (width < 768) {
        setContainerWidth(400);
      } else {
        setContainerWidth(420);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Calculate responsive values
  const barWidth = Math.max(28, containerWidth / 15);
  const barGap = isMobile ? Math.max(12, containerWidth / 35) : 24;
  const containerPadding = isMobile ? "18px" : "24px";
  const fontSize = isMobile ? "14px" : "16px";
  const barHeightMultiplier = isMobile ? 0.8 : 1;

  /* ---------- Bar Styles ---------- */
  const solidBar = (height: number, color: string) => ({
    width: `${barWidth}px`,
    height: `${height * barHeightMultiplier}px`,
    borderRadius: `${barWidth / 2}px`,
    background: color,
    minWidth: "24px",
  });

  const stripedBar = (height: number) => ({
    width: `${barWidth}px`,
    height: `${height * barHeightMultiplier}px`,
    borderRadius: `${barWidth / 2}px`,
    background: "repeating-linear-gradient(45deg, #cfd8d3, #cfd8d3 4px, #ffffff 4px, #ffffff 8px)",
    minWidth: "24px",
  });

  return (
    <div
      style={{
        width: "100%",
        maxWidth: `${containerWidth}px`,
        padding: containerPadding,
        height:'300px',
        borderRadius: "14px",
        background: "#ffffff",
        boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
        fontFamily: "Arial, sans-serif",
        boxSizing: "border-box",
      }}
    >
      {/* Title */}
      <h3
        style={{
          margin: "0 0 20px 0",
          fontSize: fontSize,
          fontWeight: "bold",
          color: "#1f2937",
        }}
      >
        Project Analytics
      </h3>

      {/* Bars Container */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: `${barGap}px`,
          height: isMobile ? "100px" : "120px",
          padding: "0 4px",
          boxSizing: "border-box",
        }}
      >
        {barData.map((bar) => (
          <div
            key={bar.day}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flex: "1 1 0",
              position: "relative",
            }}
          >
            {/* Tooltip for Tuesday */}
            {bar.hasTooltip && (
              <div
                style={{
                  position: "absolute",
                  top: "-32px",
                  background: "#e5f7ed",
                  color: "#1f7a4d",
                  fontSize: isMobile ? "10px" : "11px",
                  padding: "4px 8px",
                  borderRadius: "6px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  zIndex: 10,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
              >
                {bar.tooltipValue}
              </div>
            )}
            
            {/* Bar */}
            <div
              style={
                bar.type === "solid"
                  ? solidBar(bar.height, bar.color || "#1f7a4d")
                  : stripedBar(bar.height)
              }
            />
          </div>
        ))}
      </div>

      {/* Days Labels */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "12px",
          padding: "0 4px",
          gap: `${barGap}px`,
          color: "#6b7280",
          fontSize: isMobile ? "12px" : "13px",
          boxSizing: "border-box",
        }}
      >
        {days.map((day) => (
          <span
            key={day}
            style={{
              flex: "1 1 0",
              textAlign: "center",
              minWidth: `${barWidth}px`,
            }}
          >
            {day}
          </span>
        ))}
      </div>
    </div>
  );
};

export default ProjectAnalytics;