import React, { useState, useEffect } from "react";
import { Pause, Square } from "lucide-react";

const TimeTracker: React.FC = () => {
  const [time, setTime] = useState({ hours: 1, minutes: 24, seconds: 8 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        let s = prev.seconds + 1;
        let m = prev.minutes;
        let h = prev.hours;

        if (s >= 60) {
          s = 0;
          m++;
        }
        if (m >= 60) {
          m = 0;
          h++;
        }

        return { hours: h, minutes: m, seconds: s };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const containerStyle: React.CSSProperties = {
    borderRadius: "16px",
    padding: "clamp(16px, 4vw, 24px)",
    background: "linear-gradient(135deg, #166534 0%, #14532d 100%)",
    color: "#ffffff",
    position: "relative",
    overflow: "hidden",
    maxWidth: "100%",
    minHeight: "220px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "clamp(12px, 2.5vw, 14px)",
    fontWeight: 500,
    opacity: 0.9,
    marginBottom: "12px",
  };

  const timeDisplayStyle: React.CSSProperties = {
    fontSize: "clamp(28px, 8vw, 42px)",
    fontWeight: 700,
    fontFamily: "monospace",
    marginBottom: "20px",
    letterSpacing: "2px",
    wordBreak: "break-all",
  };

  const controlsStyle: React.CSSProperties = {
    display: "flex",
    gap: "clamp(8px, 3vw, 12px)",
  };

  const buttonStyle = (isStop: boolean): React.CSSProperties => ({
    width: "clamp(40px, 12vw, 48px)",
    height: "clamp(40px, 12vw, 48px)",
    borderRadius: "12px",
    backgroundColor: isStop ? "#ef4444" : "#22c55e",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  });

  const wavesStyle: React.CSSProperties = {
    position: "absolute",
    right: "-30px",
    top: "50%",
    transform: "translateY(-50%)",
    width: "clamp(80px, 25vw, 140px)",
    height: "100%",
    opacity: 0.3,
    pointerEvents: "none",
  };

  const formatTime = (num: number) => num.toString().padStart(2, "0");

  return (
    <div style={containerStyle}>
      <div style={wavesStyle}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: "100%", height: "100%" }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M${10 + i * 15},0 Q${20 + i * 15},50 ${10 + i * 15},100`}
              fill="none"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      <div style={titleStyle}>Time Tracker</div>

      <div style={timeDisplayStyle}>
        {formatTime(time.hours)}:{formatTime(time.minutes)}:{formatTime(time.seconds)}
      </div>

      <div style={controlsStyle}>
        <button style={buttonStyle(false)}>
          <Pause size={20} color="#ffffff" />
        </button>
        <button style={buttonStyle(true)}>
          <Square size={18} color="#ffffff" fill="#ffffff" />
        </button>
      </div>
    </div>
  );
};

export default TimeTracker;
