import React from "react";
import { Plus, Upload } from "lucide-react";

const DashboardHeader: React.FC = () => {
  const containerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
    marginBottom: "0px",
    flexWrap: "wrap",
  };

  const titleSectionStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    maxWidth: "100%",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "clamp(22px, 6vw, 32px)",
    fontWeight: 700,
    color: "#1f2937",
    lineHeight: 1.2,
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: "clamp(12px, 3.5vw, 14px)",
    color: "#6b7280",
    maxWidth: "520px",
  };

  const buttonContainerStyle: React.CSSProperties = {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  };

  const primaryButtonStyle: React.CSSProperties = {
    backgroundColor: "#166534",
    color: "#ffffff",
    border: "none",
    padding: "clamp(10px, 3vw, 12px) clamp(14px, 4vw, 20px)",
    borderRadius: "10px",
    fontSize: "clamp(12px, 3.5vw, 14px)",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    whiteSpace: "nowrap",
  };

  const secondaryButtonStyle: React.CSSProperties = {
    backgroundColor: "transparent",
    color: "#1f2937",
    border: "1px solid #e5e7eb",
    padding: "clamp(10px, 3vw, 12px) clamp(14px, 4vw, 20px)",
    borderRadius: "10px",
    fontSize: "clamp(12px, 3.5vw, 14px)",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    whiteSpace: "nowrap",
  };

  return (
    <div style={containerStyle}>
      <div style={titleSectionStyle}>
        <h1 style={titleStyle}>Dashboard</h1>
      </div>

      
    </div>
  );
};

export default DashboardHeader;
